// src/lib/image.ts
import sharp from "sharp";
import { computeSha256 } from "./crypto";
import { computePhashFromPixels } from "./phash";
import type { Certificate } from "./types";

const CERT_COMMENT_PREFIX = "ORIGINALMARK_CERT:";

/**
 * Extract raw pixel data from image buffer.
 * Returns { width, height, rawBuffer, jpegBuffer }
 */
export async function processImage(inputBuffer: Buffer): Promise<{
  width: number;
  height: number;
  rawBuffer: Buffer; // uncompressed RGBA pixels
  jpegBuffer: Buffer; // JPEG for embedding
}> {
  const image = sharp(inputBuffer);
  const metadata = await image.metadata();

  const width = metadata.width!;
  const height = metadata.height!;

  // Get raw pixels for hashing (strips all metadata, forces consistent output)
 const jpegBuffer = await sharp(inputBuffer)
  .jpeg({ quality: 95, progressive: false })
  .withMetadata({})
  .toBuffer();

 const rawBuffer = await sharp(jpegBuffer)
  .removeAlpha()
  .raw()
  .toBuffer();

 return { width, height, rawBuffer, jpegBuffer };
}

/**
 * Compute SHA-256 of raw pixel buffer.
 */
export function computeImageSha256(rawBuffer: Buffer): string {
  return computeSha256(rawBuffer);
}

/**
 * Compute pHash from raw pixel buffer.
 * Resizes to 32×32 grayscale internally.
 */
export async function computeImagePhash(inputBuffer: Buffer): Promise<string> {
  const pixels = await sharp(inputBuffer)
    .resize(32, 32, { fit: "fill" })
    .grayscale()
    .raw()
    .toBuffer();

  const arr = Array.from(pixels);
  return computePhashFromPixels(arr);
}

/**
 * Embed a certificate JSON into a JPEG using the COM marker (FF FE).
 * This method writes directly into the JPEG binary — no exiftool required,
 * works in all serverless environments.
 */
export function embedCertificateInJpeg(
  jpegBuffer: Buffer,
  certificate: Certificate
): Buffer {
  const certJson = CERT_COMMENT_PREFIX + JSON.stringify(certificate);
  const commentBytes = Buffer.from(certJson, "utf-8");

  if (commentBytes.length > 65533) {
    throw new Error("Certificate too large to embed in JPEG COM marker");
  }

  // COM marker: FF FE [2-byte length including length field] [data]
  const markerLen = commentBytes.length + 2;
  const comMarker = Buffer.alloc(4 + commentBytes.length);
  comMarker[0] = 0xff;
  comMarker[1] = 0xfe;
  comMarker[2] = (markerLen >> 8) & 0xff;
  comMarker[3] = markerLen & 0xff;
  commentBytes.copy(comMarker, 4);

  // Verify it's a JPEG (starts with FF D8)
  if (jpegBuffer[0] !== 0xff || jpegBuffer[1] !== 0xd8) {
    throw new Error("Input is not a valid JPEG");
  }

  // Insert COM marker right after SOI (FF D8)
  const result = Buffer.concat([
    jpegBuffer.slice(0, 2),
    comMarker,
    jpegBuffer.slice(2),
  ]);

  return result;
}

/**
 * Extract OriginalMark certificate from a JPEG's COM marker.
 * Returns null if not found or not a valid OriginalMark cert.
 */
export function extractCertificateFromJpeg(
  jpegBuffer: Buffer
): Certificate | null {
  if (jpegBuffer[0] !== 0xff || jpegBuffer[1] !== 0xd8) return null;

  let i = 2;
  while (i < jpegBuffer.length - 3) {
    if (jpegBuffer[i] !== 0xff) break;

    const marker = jpegBuffer[i + 1];

    // COM marker
    if (marker === 0xfe) {
      const len = (jpegBuffer[i + 2] << 8) | jpegBuffer[i + 3];
      const dataEnd = i + 2 + len;
      const commentBytes = jpegBuffer.slice(i + 4, dataEnd);
      const comment = commentBytes.toString("utf-8");

      if (comment.startsWith(CERT_COMMENT_PREFIX)) {
        try {
          const certJson = comment.slice(CERT_COMMENT_PREFIX.length);
          const cert = JSON.parse(certJson) as Certificate;
          if (cert.version && cert.certificateId && cert.signature) {
            return cert;
          }
        } catch {
          return null;
        }
      }
      i = dataEnd;
      continue;
    }

    // Skip markers without length (SOI, EOI, RST)
    if (
      marker === 0xd8 ||
      marker === 0xd9 ||
      (marker >= 0xd0 && marker <= 0xd7)
    ) {
      i += 2;
      continue;
    }

    // SOS — image data starts, stop walking
    if (marker === 0xda) break;

    // Standard marker with 2-byte length
    if (i + 3 >= jpegBuffer.length) break;
    const len = (jpegBuffer[i + 2] << 8) | jpegBuffer[i + 3];
    if (len < 2) break;
    i += 2 + len;
  }

  return null;
}

/**
 * Get raw pixel buffer from an uploaded image (for re-hashing during verify).
 */
export async function getRawPixelsForVerify(inputBuffer: Buffer): Promise<{
  rawBuffer: Buffer;
  width: number;
  height: number;
}> {
  const metadata = await sharp(inputBuffer).metadata();
  const rawBuffer = await sharp(inputBuffer)
    .removeAlpha()
    .raw()
    .toBuffer();
  return {
    rawBuffer,
    width: metadata.width!,
    height: metadata.height!,
  };
}
