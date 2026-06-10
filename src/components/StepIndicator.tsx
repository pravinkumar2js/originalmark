// src/components/StepIndicator.tsx
import { cn } from "@/lib/utils";
import { CheckCircle2, Circle, Loader2 } from "lucide-react";

export interface Step {
  label: string;
  status: "pending" | "active" | "done" | "error";
}

export function StepIndicator({ steps }: { steps: Step[] }) {
  return (
    <div className="space-y-2">
      {steps.map((step, i) => (
        <div
          key={i}
          className={cn(
            "flex items-center gap-3 px-4 py-2.5 rounded-lg border text-sm transition-all duration-300",
            step.status === "done" &&
              "border-seal-mid bg-seal-dim text-seal",
            step.status === "active" &&
              "border-border bg-panel text-light animate-pulse",
            step.status === "pending" && "border-transparent text-steel",
            step.status === "error" &&
              "border-danger-mid bg-danger-dim text-danger"
          )}
        >
          {step.status === "done" && (
            <CheckCircle2 className="w-4 h-4 shrink-0 text-seal" />
          )}
          {step.status === "active" && (
            <Loader2 className="w-4 h-4 shrink-0 animate-spin text-seal" />
          )}
          {step.status === "pending" && (
            <Circle className="w-4 h-4 shrink-0 text-steel" />
          )}
          {step.status === "error" && (
            <Circle className="w-4 h-4 shrink-0 text-danger" />
          )}
          <span className="font-mono text-xs">{step.label}</span>
        </div>
      ))}
    </div>
  );
}
