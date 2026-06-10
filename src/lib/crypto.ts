// src/lib/crypto.ts
import {
  createSign,
  createVerify,
  createHash,
} from "crypto";
import type { Certificate } from "./types";

function getPrivateKey(): string {
  const b64 = process.env.OM_PRIVATE_KEY_B64;
  if (!b64) throw new Error("OM_PRIVATE_KEY_B64 not set in environment");
  return Buffer.from(b64, "base64").toString("utf-8");
}

function getPublicKey(): string {
  const b64 = process.env.OM_PUBLIC_KEY_B64;
  if (!b64) throw new Error("OM_PUBLIC_KEY_B64 not set in environment");
  return Buffer.from(b64, "base64").toString("utf-8");
}

/**
 * Create a canonical string from certificate fields (excluding signature).
 * Order is deterministic so signature is reproducible.
 */
export function buildSigningPayload(cert: Omit<Certificate, "signature">): string {
  return JSON.stringify({
    version: cert.version,
    certificateId: cert.certificateId,
    creator: cert.creator,
    timestamp: cert.timestamp,
    width: cert.width,
    height: cert.height,
    sha256: cert.sha256,
    phash: cert.phash,
    issuer: cert.issuer,
  });
}

/**
 * Sign certificate data with RSA-2048 private key.
 * Returns base64-encoded signature.
 */
export function signCertificate(cert: Omit<Certificate, "signature">): string {
  const payload = buildSigningPayload(cert);
  const sign = createSign("SHA256");
  sign.update(payload);
  sign.end();
  return sign.sign(getPrivateKey(), "base64");
}

/**
 * Verify an RSA signature against a certificate.
 */
export function verifyCertificateSignature(cert: Certificate): boolean {
  try {
    const { signature, ...rest } = cert;
    const payload = buildSigningPayload(rest);
    const verify = createVerify("SHA256");
    verify.update(payload);
    verify.end();
    return verify.verify(getPublicKey(), signature, "base64");
  } catch {
    return false;
  }
}

/**
 * Compute SHA-256 hash of a buffer.
 */
export function computeSha256(buffer: Buffer): string {
  return createHash("sha256").update(buffer).digest("hex");
}

/**
 * Expose public key as PEM (safe to send to client).
 */
export function getPublicKeyPem(): string {
  return getPublicKey();
}
