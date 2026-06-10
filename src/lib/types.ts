// src/lib/types.ts

export interface Certificate {
  version: "2.0";
  certificateId: string;
  creator: string;
  timestamp: string;
  width: number;
  height: number;
  sha256: string;
  phash: string;
  issuer: string;
  signature: string;
}

export type TrustLevel = "VERIFIED" | "MODIFIED" | "UNVERIFIED";

export interface VerifyResult {
  trustLevel: TrustLevel;
  certificate: Certificate | null;
  sha256Match: boolean;
  phashMatch: boolean;
  phashSimilarity: number; // 0–100
  signatureValid: boolean;
  recomputedSha256: string;
  recomputedPhash: string;
  error?: string;
}

export interface StampResult {
  certificateId: string;
  timestamp: string;
  sha256: string;
  phash: string;
  width: number;
  height: number;
  certifiedImageBase64: string; // base64 JPEG
}
