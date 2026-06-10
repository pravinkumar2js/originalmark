// src/app/api/stamp/route.ts
import { NextRequest, NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import { z } from "zod";
import {
  processImage,
  computeImageSha256,
  computeImagePhash,
  embedCertificateInJpeg,
} from "@/lib/image";
import { signCertificate } from "@/lib/crypto";
import type { Certificate, StampResult } from "@/lib/types";

const MAX_FILE_SIZE = 20 * 1024 * 1024; // 20 MB
const ALLOWED_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

export async function POST(req: NextRequest) {
  try {
    // ── Parse multipart form data
    const formData = await req.formData();
    const file = formData.get("image") as File | null;
    const creatorRaw = formData.get("creator") as string | null;

    if (!file) {
      return NextResponse.json({ error: "No image provided" }, { status: 400 });
    }

    // ── Validate file
    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json(
        { error: `Unsupported file type: ${file.type}. Use JPG, PNG, or WEBP.` },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: `File too large. Maximum is 20 MB.` },
        { status: 400 }
      );
    }

    // ── Validate creator field
    const creator = z
      .string()
      .max(128)
      .default("anonymous")
      .parse(creatorRaw ?? "anonymous");

    // ── Read file buffer
    const arrayBuffer = await file.arrayBuffer();
    const inputBuffer = Buffer.from(arrayBuffer);

    // ── Process image (server-side, never trust client)
    const { width, height, rawBuffer, jpegBuffer } =
      await processImage(inputBuffer);

    // ── Compute hashes server-side
    const sha256 = computeImageSha256(rawBuffer);
    const phash = await computeImagePhash(inputBuffer);

    // ── Build certificate
    const certId = uuidv4();
    const timestamp = new Date().toISOString();
    const issuer = process.env.OM_ISSUER ?? "OriginalMark";

    const certWithoutSig: Omit<Certificate, "signature"> = {
      version: "2.0",
      certificateId: certId,
      creator,
      timestamp,
      width,
      height,
      sha256,
      phash,
      issuer,
    };

    // ── Sign certificate
    const signature = signCertificate(certWithoutSig);
    const certificate: Certificate = { ...certWithoutSig, signature };

    // ── Embed certificate into JPEG
    const certifiedBuffer = embedCertificateInJpeg(jpegBuffer, certificate);

    // ── Return result
    const result: StampResult = {
      certificateId: certId,
      timestamp,
      sha256,
      phash,
      width,
      height,
      certifiedImageBase64: certifiedBuffer.toString("base64"),
    };

    return NextResponse.json(result);
  } catch (err) {
    console.error("[STAMP ERROR]", err);
    const message =
      err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
