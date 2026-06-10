// src/components/TrustBadge.tsx
import { ShieldCheck, ShieldAlert, ShieldX } from "lucide-react";
import { cn } from "@/lib/utils";
import type { TrustLevel } from "@/lib/types";

interface TrustBadgeProps {
  level: TrustLevel;
  phashSimilarity?: number;
  className?: string;
}

const CONFIG = {
  VERIFIED: {
    icon: ShieldCheck,
    label: "VERIFIED ORIGINAL",
    desc: "Signature valid. Pixel data unchanged since certification.",
    bg: "bg-seal-dim",
    border: "border-seal",
    text: "text-seal",
    glow: "shadow-[0_0_32px_#00D68F30]",
    iconBg: "bg-seal-dim border-seal",
  },
  MODIFIED: {
    icon: ShieldAlert,
    label: "MODIFIED COPY",
    desc: "Certificate is authentic but pixel data has changed since certification.",
    bg: "bg-warn-dim",
    border: "border-warn",
    text: "text-warn",
    glow: "shadow-[0_0_32px_#F0A50030]",
    iconBg: "bg-warn-dim border-warn",
  },
  UNVERIFIED: {
    icon: ShieldX,
    label: "UNVERIFIED",
    desc: "No valid OriginalMark certificate found, or certificate signature is invalid.",
    bg: "bg-danger-dim",
    border: "border-danger",
    text: "text-danger",
    glow: "shadow-[0_0_32px_#FF3B5C30]",
    iconBg: "bg-danger-dim border-danger",
  },
};

export function TrustBadge({ level, phashSimilarity, className }: TrustBadgeProps) {
  const c = CONFIG[level];
  const Icon = c.icon;

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center text-center rounded-2xl border p-8 gap-4",
        c.bg,
        c.border,
        c.glow,
        className
      )}
    >
      <div
        className={cn(
          "w-16 h-16 rounded-full border-2 flex items-center justify-center",
          c.iconBg
        )}
      >
        <Icon className={cn("w-8 h-8", c.text)} />
      </div>

      <div>
        <p className={cn("text-2xl font-bold tracking-tight", c.text)}>
          {c.label}
        </p>
        <p className="text-sm text-fog mt-2 max-w-xs leading-relaxed">
          {c.desc}
        </p>
      </div>

      {level === "MODIFIED" && phashSimilarity !== undefined && (
        <div className="flex items-center gap-2 bg-deep rounded-lg px-4 py-2">
          <span className="text-xs text-steel font-mono">pHash similarity</span>
          <div className="w-24 h-1.5 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full bg-warn rounded-full transition-all duration-700"
              style={{ width: `${phashSimilarity}%` }}
            />
          </div>
          <span className="text-sm font-bold text-warn font-mono">
            {phashSimilarity}%
          </span>
        </div>
      )}
    </div>
  );
}
