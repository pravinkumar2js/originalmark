// src/app/api/verify/route.ts
import { NextRequest, NextResponse } from "next/server";
import {
  extractCertificateFromJpeg,
  computeImageSha256,
  computeImagePhash,
  getRawPixelsForVerify,
} from "@/lib/image";
import { verifyCertificateSignature } from "@/lib/crypto";
import { phashSimilarity } from "@/lib/phash";
import type { VerifyResult } from "@/lib/types";

const MAX_FILE_SIZE = 20 * 1024 * 1024;

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("image") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No image provided" }, { status: 400 });
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json({ error: "File too large" }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const inputBuffer = Buffer.from(arrayBuffer);

    // ── Recompute hashes server-side (never trust client)
    const { rawBuffer } = await getRawPixelsForVerify(inputBuffer);
    const recomputedSha256 = computeImageSha256(rawBuffer);
    const recomputedPhash = await computeImagePhash(inputBuffer);

    // ── Extract certificate from JPEG metadata
    const certificate = extractCertificateFromJpeg(inputBuffer);

    if (!certificate) {
      const result: VerifyResult = {
        trustLevel: "UNVERIFIED",
        certificate: null,
        sha256Match: false,
        phashMatch: false,
        phashSimilarity: 0,
        signatureValid: false,
        recomputedSha256,
        recomputedPhash,
        error: "No OriginalMark certificate found in this image.",
      };
      return NextResponse.json(result);
    }

    // ── Verify RSA signature
    const signatureValid = verifyCertificateSignature(certificate);

    if (!signatureValid) {
      const result: VerifyResult = {
        trustLevel: "UNVERIFIED",
        certificate,
        sha256Match: false,
        phashMatch: false,
        phashSimilarity: 0,
        signatureValid: false,
        recomputedSha256,
        recomputedPhash,
        error: "Certificate signature is invalid — certificate may be forged.",
      };
      return NextResponse.json(result);
    }

    // ── Compare hashes
    const sha256Match = recomputedSha256 === certificate.sha256;
    const similarity = phashSimilarity(recomputedPhash, certificate.phash);
    const phashMatch = similarity >= 90;

    // ── Determine trust level
    let trustLevel: VerifyResult["trustLevel"];
    if (sha256Match) {
      trustLevel = "VERIFIED";
    } else if (phashMatch) {
      trustLevel = "MODIFIED";
    } else {
      trustLevel = "UNVERIFIED";
    }

    const result: VerifyResult = {
      trustLevel,
      certificate,
      sha256Match,
      phashMatch,
      phashSimilarity: similarity,
      signatureValid,
      recomputedSha256,
      recomputedPhash,
    };

    return NextResponse.json(result);
  } catch (err) {
    console.error("[VERIFY ERROR]", err);
    const message =
      err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
