// src/app/verify/page.tsx
"use client";
import { useState, useCallback } from "react";
import { Nav } from "@/components/Nav";
import { DropZone } from "@/components/DropZone";
import { CertCard } from "@/components/CertCard";
import { TrustBadge } from "@/components/TrustBadge";
import { StepIndicator, type Step } from "@/components/StepIndicator";
import { cn } from "@/lib/utils";
import type { VerifyResult } from "@/lib/types";
import { generateQrCode } from "@/lib/qr";
import { X, ImageIcon, FileDown, QrCode } from "lucide-react";

const VERIFY_STEPS: Step["label"][] = [
  "Reading image file",
  "Extracting certificate from JPEG",
  "Verifying RSA-2048 signature",
  "Recomputing SHA-256",
  "Recomputing perceptual hash",
  "Comparing hashes",
];

export default function VerifyPage() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [steps, setSteps] = useState<Step[]>([]);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<VerifyResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);

  const handleFile = useCallback((f: File) => {
    setFile(f);
    setResult(null);
    setError(null);
    setSteps([]);
    setQrDataUrl(null);
    const reader = new FileReader();
    reader.onload = (e) => setPreview(e.target?.result as string);
    reader.readAsDataURL(f);
  }, []);

  async function runSteps(totalMs: number) {
    const perStep = totalMs / VERIFY_STEPS.length;
    for (let i = 0; i < VERIFY_STEPS.length; i++) {
      setSteps(
        VERIFY_STEPS.map((label, j) => ({
          label,
          status: j < i ? "done" : j === i ? "active" : "pending",
        }))
      );
      await new Promise((r) => setTimeout(r, perStep));
    }
  }

  async function doVerify() {
    if (!file) return;
    setLoading(true);
    setResult(null);
    setError(null);

    const stepsPromise = runSteps(1600);

    try {
      const form = new FormData();
      form.append("image", file);

      const res = await fetch("/api/verify", { method: "POST", body: form });
      const data = (await res.json()) as VerifyResult;

      await stepsPromise;

      if (!res.ok) {
        setError((data as { error?: string }).error ?? "Verification failed");
        setSteps(
          VERIFY_STEPS.map((label) => ({ label, status: "error" as const }))
        );
      } else {
        setResult(data);
        setSteps(
          VERIFY_STEPS.map((label) => ({ label, status: "done" as const }))
        );

        // Generate QR code if certificate found
        if (data.certificate) {
          const qr = await generateQrCode(data.certificate.certificateId);
          setQrDataUrl(qr);
        }
      }
    } catch {
      await stepsPromise;
      setError("Network error. Is the server running?");
    } finally {
      setLoading(false);
    }
  }

  async function downloadReport() {
    if (!result) return;
    const { generateVerificationReport } = await import("@/lib/pdf");
    await generateVerificationReport(result, qrDataUrl ?? "", preview ?? "");
  }

  return (
    <div className="min-h-screen bg-void">
      <div className="fixed inset-0 bg-grid-void bg-grid opacity-40 pointer-events-none" />
      <Nav />

      <main className="relative z-10 max-w-5xl mx-auto px-6 py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight">Verify Image</h1>
          <p className="text-fog mt-1.5 text-sm">
            Upload any JPEG to check if it carries a valid OriginalMark
            certificate and whether it has been modified.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Left */}
          <div className="lg:col-span-2 space-y-5">
            {!file ? (
              <DropZone
                onFile={handleFile}
                disabled={loading}
                label="Drop image to verify"
                sublabel="Any JPEG — certified or not"
                accept="image/jpeg,image/jpg,image/png,image/webp"
              />
            ) : (
              <div className="bg-panel border border-border rounded-xl overflow-hidden">
                <div className="relative">
                  {preview && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={preview}
                      alt="Preview"
                      className="w-full h-48 object-cover"
                    />
                  )}
                  <button
                    onClick={() => {
                      setFile(null);
                      setPreview(null);
                      setResult(null);
                      setSteps([]);
                      setError(null);
                    }}
                    className="absolute top-2 right-2 w-7 h-7 rounded-full bg-deep/80 border border-border flex items-center justify-center hover:bg-surface transition-colors"
                    disabled={loading}
                  >
                    <X className="w-3.5 h-3.5 text-fog" />
                  </button>
                </div>
                <div className="p-4">
                  <p className="text-sm font-medium text-light truncate">
                    {file.name}
                  </p>
                </div>
              </div>
            )}

            <button
              onClick={doVerify}
              disabled={!file || loading}
              className={cn(
                "w-full py-3 rounded-xl font-bold text-sm tracking-wide flex items-center justify-center gap-2 transition-all",
                file && !loading
                  ? "bg-seal text-void hover:bg-seal-bright shadow-[0_0_24px_#00D68F30]"
                  : "bg-surface text-steel cursor-not-allowed border border-border"
              )}
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-void/30 border-t-void rounded-full animate-spin" />
                  Verifying…
                </>
              ) : (
                "Verify Image"
              )}
            </button>

            {/* QR code */}
            {qrDataUrl && result?.certificate && (
              <div className="bg-panel border border-border rounded-xl p-4">
                <div className="flex items-center gap-2 mb-3">
                  <QrCode className="w-4 h-4 text-steel" />
                  <span className="text-xs font-bold uppercase tracking-widest text-steel">
                    Certificate QR
                  </span>
                </div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={qrDataUrl}
                  alt="Certificate QR Code"
                  className="w-full rounded-lg"
                />
                <p className="text-xs text-steel mt-2 text-center font-mono">
                  {result.certificate.certificateId.slice(0, 18)}…
                </p>
              </div>
            )}

            {/* Download report */}
            {result && (
              <button
                onClick={downloadReport}
                className="w-full py-2.5 rounded-xl font-semibold text-sm border border-border text-fog flex items-center justify-center gap-2 hover:border-steel hover:text-light transition-colors"
              >
                <FileDown className="w-4 h-4" />
                Download Verification Report (PDF)
              </button>
            )}
          </div>

          {/* Right */}
          <div className="lg:col-span-3 space-y-5">
            {steps.length > 0 && <StepIndicator steps={steps} />}

            {error && (
              <div className="bg-danger-dim border border-danger rounded-xl p-4">
                <p className="text-sm text-danger font-medium">{error}</p>
              </div>
            )}

            {result && (
              <div className="space-y-5 animate-fade-up">
                <TrustBadge
                  level={result.trustLevel}
                  phashSimilarity={result.phashSimilarity}
                />

                {result.certificate ? (
                  <CertCard
                    certificate={result.certificate}
                    sha256Match={result.sha256Match}
                    phashSimilarity={result.phashSimilarity}
                    signatureValid={result.signatureValid}
                    recomputedSha256={result.recomputedSha256}
                    recomputedPhash={result.recomputedPhash}
                  />
                ) : (
                  <div className="bg-panel border border-border rounded-xl p-5">
                    <p className="text-sm text-fog">
                      {result.error ?? "No certificate found in this image."}
                    </p>
                    <div className="mt-3 space-y-1">
                      <p className="text-xs text-steel font-mono">
                        SHA-256: {result.recomputedSha256}
                      </p>
                      <p className="text-xs text-steel font-mono">
                        pHash: {result.recomputedPhash}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {!steps.length && !result && (
              <div className="flex flex-col items-center justify-center h-48 rounded-xl border border-dashed border-border text-center p-6">
                <div className="w-10 h-10 rounded-lg border border-border flex items-center justify-center mb-3">
                  <ImageIcon className="w-5 h-5 text-steel" />
                </div>
                <p className="text-sm text-steel">
                  Upload an image to begin verification
                </p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
