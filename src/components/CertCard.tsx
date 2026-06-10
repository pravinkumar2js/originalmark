// src/components/CertCard.tsx
import { cn, truncateHash } from "@/lib/utils";
import type { Certificate } from "@/lib/types";

interface CertCardProps {
  certificate: Certificate;
  sha256Match?: boolean;
  phashSimilarity?: number;
  signatureValid?: boolean;
  recomputedSha256?: string;
  recomputedPhash?: string;
}

function Field({
  label,
  value,
  mono = false,
  status,
}: {
  label: string;
  value: string;
  mono?: boolean;
  status?: "ok" | "warn" | "bad" | null;
}) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-[10px] font-bold tracking-widest uppercase text-steel">
        {label}
      </span>
      <div className="flex items-center gap-2">
        <span
          className={cn(
            "text-xs break-all",
            mono ? "font-mono text-slate" : "text-light",
            status === "ok" && "text-seal",
            status === "warn" && "text-warn",
            status === "bad" && "text-danger"
          )}
        >
          {value}
        </span>
        {status === "ok" && (
          <span className="text-[10px] font-bold text-seal shrink-0">✓</span>
        )}
        {status === "bad" && (
          <span className="text-[10px] font-bold text-danger shrink-0">✗</span>
        )}
        {status === "warn" && (
          <span className="text-[10px] font-bold text-warn shrink-0">~</span>
        )}
      </div>
    </div>
  );
}

export function CertCard({
  certificate,
  sha256Match,
  phashSimilarity,
  signatureValid,
  recomputedSha256,
  recomputedPhash,
}: CertCardProps) {
  const showVerify =
    sha256Match !== undefined || signatureValid !== undefined;

  return (
    <div className="bg-panel border border-border rounded-xl overflow-hidden">
      <div className="flex items-center gap-2.5 px-5 py-3 border-b border-border bg-deep">
        <div className="w-2 h-2 rounded-full bg-seal shadow-[0_0_6px_#00D68F]" />
        <span className="text-xs font-mono font-bold tracking-widest text-fog uppercase">
          Certificate Details
        </span>
      </div>

      <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Certificate ID" value={certificate.certificateId} mono />
        <Field label="Issuer" value={certificate.issuer} />
        <Field
          label="Timestamp"
          value={new Date(certificate.timestamp).toLocaleString()}
        />
        <Field label="Creator" value={certificate.creator} />
        <Field
          label="Dimensions"
          value={`${certificate.width} × ${certificate.height}px`}
        />
        <Field label="Version" value={certificate.version} mono />

        {showVerify && (
          <>
            <Field
              label="Signature"
              value={signatureValid ? "Valid" : "Invalid"}
              status={signatureValid ? "ok" : "bad"}
            />
            <Field
              label="pHash Similarity"
              value={`${phashSimilarity ?? 0}%`}
              status={
                (phashSimilarity ?? 0) >= 90
                  ? "ok"
                  : (phashSimilarity ?? 0) >= 70
                  ? "warn"
                  : "bad"
              }
            />
          </>
        )}
      </div>

      {/* Hash rows */}
      <div className="border-t border-border px-5 py-4 space-y-3 bg-deep/50">
        <div>
          <span className="text-[10px] font-bold tracking-widest uppercase text-steel block mb-1">
            SHA-256 (stored)
          </span>
          <span className="font-mono text-xs text-slate break-all">
            {certificate.sha256}
          </span>
        </div>

        {recomputedSha256 && (
          <div>
            <span className="text-[10px] font-bold tracking-widest uppercase text-steel block mb-1">
              SHA-256 (recomputed)
            </span>
            <span
              className={cn(
                "font-mono text-xs break-all",
                sha256Match ? "text-seal" : "text-danger"
              )}
            >
              {recomputedSha256}
            </span>
          </div>
        )}

        <div>
          <span className="text-[10px] font-bold tracking-widest uppercase text-steel block mb-1">
            pHash (stored)
          </span>
          <span className="font-mono text-xs text-slate">{certificate.phash}</span>
        </div>

        {recomputedPhash && (
          <div>
            <span className="text-[10px] font-bold tracking-widest uppercase text-steel block mb-1">
              pHash (recomputed)
            </span>
            <span
              className={cn(
                "font-mono text-xs",
                (phashSimilarity ?? 0) >= 90 ? "text-seal" : "text-warn"
              )}
            >
              {recomputedPhash}
            </span>
          </div>
        )}

        <div>
          <span className="text-[10px] font-bold tracking-widest uppercase text-steel block mb-1">
            Signature (RSA-2048)
          </span>
          <span className="font-mono text-xs text-muted break-all">
            {truncateHash(certificate.signature, 48)}
          </span>
        </div>
      </div>
    </div>
  );
}
