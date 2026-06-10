// src/components/DropZone.tsx
"use client";
import { useCallback, useState } from "react";
import { Upload, ImageIcon } from "lucide-react";
import { cn, formatBytes } from "@/lib/utils";

interface DropZoneProps {
  onFile: (file: File) => void;
  accept?: string;
  maxSize?: number;
  disabled?: boolean;
  label?: string;
  sublabel?: string;
}

export function DropZone({
  onFile,
  accept = "image/jpeg,image/jpg,image/png,image/webp",
  maxSize = 20 * 1024 * 1024,
  disabled = false,
  label = "Drop image here or click to upload",
  sublabel = "JPG, PNG, WEBP — max 20 MB",
}: DropZoneProps) {
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = useCallback(
    (file: File) => {
      setError(null);
      const allowed = accept.split(",").map((s) => s.trim());
      if (!allowed.includes(file.type)) {
        setError(`Unsupported file type: ${file.type}`);
        return;
      }
      if (file.size > maxSize) {
        setError(`File too large. Max ${formatBytes(maxSize)}.`);
        return;
      }
      onFile(file);
    },
    [accept, maxSize, onFile]
  );

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  return (
    <div className="space-y-2">
      <label
        className={cn(
          "relative flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed p-12 text-center cursor-pointer transition-all duration-200",
          dragging
            ? "border-seal bg-seal-dim"
            : "border-border bg-surface hover:border-steel hover:bg-panel",
          disabled && "pointer-events-none opacity-50"
        )}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
      >
        <input
          type="file"
          accept={accept}
          className="absolute inset-0 opacity-0 cursor-pointer"
          disabled={disabled}
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFile(file);
            e.target.value = "";
          }}
        />
        <div
          className={cn(
            "w-12 h-12 rounded-xl flex items-center justify-center border transition-colors",
            dragging
              ? "border-seal bg-seal-dim"
              : "border-border bg-deep"
          )}
        >
          {dragging ? (
            <ImageIcon className="w-5 h-5 text-seal" />
          ) : (
            <Upload className="w-5 h-5 text-steel" />
          )}
        </div>
        <div>
          <p className="text-sm font-semibold text-light">{label}</p>
          <p className="text-xs text-steel mt-0.5">{sublabel}</p>
        </div>
      </label>
      {error && (
        <p className="text-xs text-danger font-medium px-1">{error}</p>
      )}
    </div>
  );
}
