// src/app/stamp/page.tsx
"use client";
import { useState, useCallback } from "react";
import { Nav } from "@/components/Nav";
import { DropZone } from "@/components/DropZone";
import { CertCard } from "@/components/CertCard";
import { StepIndicator, type Step } from "@/components/StepIndicator";
import { cn, formatBytes } from "@/lib/utils";
import type { StampResult, Certificate } from "@/lib/types";
import {
  Download,
  User,
  CheckCircle2,
  X,
  ImageIcon,
} from "lucide-react";

const STAMP_STEPS: Step["label"][] = [
  "Reading image file",
  "Extracting pixel data",
  "Computing SHA-256",
  "Computing perceptual hash",
  "Building certificate",
  "Signing with RSA-2048",
  "Embedding in JPEG metadata",
];

function buildCertFromResult(result: StampResult): Certificate {
  return {
    version: "2.0",
    certificateId: result.certificateId,
    creator: "—",
    timestamp: result.timestamp,
    width: result.width,
    height: result.height,
    sha256: result.sha256,
    phash: result.phash,
    issuer: "OriginalMark",
    signature: "",
  };
}

export default function StampPage() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [creator, setCreator] = useState("");
  const [steps, setSteps] = useState<Step[]>([]);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<StampResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFile = useCallback((f: File) => {
    setFile(f);
    setResult(null);
    setError(null);
    setSteps([]);
    const reader = new FileReader();
    reader.onload = (e) => setPreview(e.target?.result as string);
    reader.readAsDataURL(f);
  }, []);

  async function runSteps(totalMs: number) {
    const perStep = totalMs / STAMP_STEPS.length;
    for (let i = 0; i < STAMP_STEPS.length; i++) {
      setSteps(
        STAMP_STEPS.map((label, j) => ({
          label,
          status: j < i ? "done" : j === i ? "active" : "pending",
        }))
      );
      await new Promise((r) => setTimeout(r, perStep));
    }
  }

  async function doStamp() {
    if (!file) return;
    setLoading(true);
    setResult(null);
    setError(null);

    const stepsPromise = runSteps(1800);

    try {
      const form = new FormData();
      form.append("image", file);
      form.append("creator", creator.trim() || "anonymous");

      const res = await fetch("/api/stamp", { method: "POST", body: form });
      const data = await res.json();

      await stepsPromise;

      if (!res.ok) {
        setError(data.error ?? "Stamping failed");
        setSteps(
          STAMP_STEPS.map((label) => ({ label, status: "error" as const }))
        );
      } else {
        setResult(data as StampResult);
        setSteps(
          STAMP_STEPS.map((label) => ({ label, status: "done" as const }))
        );
      }
    } catch (e) {
      await stepsPromise;
      setError("Network error. Is the server running?");
    } finally {
      setLoading(false);
    }
  }

  function downloadCertifiedImage() {
    if (!result) return;
    const binary = atob(result.certifiedImageBase64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    const blob = new Blob([bytes], { type: "image/jpeg" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${file?.name?.replace(/\.[^.]+$/, "") ?? "image"}_certified.jpg`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="min-h-screen bg-void">
      <div className="fixed inset-0 bg-grid-void bg-grid opacity-40 pointer-events-none" />
      <Nav />

      <main className="relative z-10 max-w-5xl mx-auto px-6 py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight">Stamp Image</h1>
          <p className="text-fog mt-1.5 text-sm">
            Embed a cryptographically signed certificate inside your image. The
            output is a standard JPEG that opens everywhere.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Left column — upload + controls */}
          <div className="lg:col-span-2 space-y-5">
            {!file ? (
              <DropZone onFile={handleFile} disabled={loading} />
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
                <div className="p-4 space-y-1">
                  <div className="flex items-center gap-2">
                    <ImageIcon className="w-4 h-4 text-steel" />
                    <span className="text-sm font-medium text-light truncate">
                      {file.name}
                    </span>
                  </div>
                  <div className="flex gap-3">
                    <span className="text-xs text-steel font-mono">
                      {formatBytes(file.size)}
                    </span>
                    <span className="text-xs text-steel font-mono">
                      {file.type}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Creator field */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-widest text-steel mb-2">
                Creator Identity
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-steel" />
                <input
                  type="text"
                  value={creator}
                  onChange={(e) => setCreator(e.target.value)}
                  placeholder="name, @handle, or organization"
                  maxLength={128}
                  disabled={loading}
                  className="w-full pl-9 pr-4 py-2.5 bg-deep border border-border rounded-lg text-sm text-light placeholder:text-steel focus:outline-none focus:border-seal transition-colors disabled:opacity-50"
                />
              </div>
            </div>

            {/* Stamp button */}
            <button
              onClick={doStamp}
              disabled={!file || loading}
              className={cn(
                "w-full py-3 rounded-xl font-bold text-sm tracking-wide flex items-center justify-center gap-2 transition-all",
                file && !loading
                  ? "bg-seal text-void hover:bg-seal-bright shadow-[0_0_24px_#00D68F30] hover:shadow-[0_0_40px_#00D68F50]"
                  : "bg-surface text-steel cursor-not-allowed border border-border"
              )}
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-void/30 border-t-void rounded-full animate-spin" />
                  Sealing…
                </>
              ) : result ? (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  Sealed
                </>
              ) : (
                "Stamp & Seal Image"
              )}
            </button>

            {/* Download button */}
            {result && (
              <button
                onClick={downloadCertifiedImage}
                className="w-full py-3 rounded-xl font-semibold text-sm border border-seal text-seal flex items-center justify-center gap-2 hover:bg-seal-dim transition-colors"
              >
                <Download className="w-4 h-4" />
                Download Certified JPEG
              </button>
            )}
          </div>

          {/* Right column — steps + result */}
          <div className="lg:col-span-3 space-y-5">
            {steps.length > 0 && <StepIndicator steps={steps} />}

            {error && (
              <div className="bg-danger-dim border border-danger rounded-xl p-4">
                <p className="text-sm text-danger font-medium">{error}</p>
              </div>
            )}

            {result && (
              <div className="animate-fade-up">
                <CertCard certificate={buildCertFromResult(result)} />
                <p className="text-xs text-steel mt-3 leading-relaxed">
                  The certificate above is embedded inside your certified JPEG.
                  Anyone can verify this image using the Verify page.
                </p>
              </div>
            )}

            {!steps.length && !result && (
              <div className="flex flex-col items-center justify-center h-48 rounded-xl border border-dashed border-border text-center p-6">
                <div className="w-10 h-10 rounded-lg border border-border flex items-center justify-center mb-3">
                  <ImageIcon className="w-5 h-5 text-steel" />
                </div>
                <p className="text-sm text-steel">
                  Upload an image to begin the stamping process
                </p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
