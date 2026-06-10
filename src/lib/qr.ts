// src/lib/qr.ts
import QRCode from "qrcode";

/**
 * Generate a QR code as a data URL (PNG).
 * Encodes: certificateId + verifier URL.
 */
export async function generateQrCode(
  certificateId: string,
  baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
): Promise<string> {
  const content = `${baseUrl}/verify?cert=${certificateId}`;
  return QRCode.toDataURL(content, {
    errorCorrectionLevel: "M",
    width: 256,
    margin: 2,
    color: {
      dark: "#00D68F",
      light: "#07090E",
    },
  });
}
