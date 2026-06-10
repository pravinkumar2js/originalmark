// src/components/Nav.tsx
import Link from "next/link";
import { ShieldCheck } from "lucide-react";

export function Nav() {
  return (
    <nav className="relative z-10 flex items-center justify-between px-6 py-5 max-w-6xl mx-auto border-b border-border">
      <Link href="/" className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg border border-seal flex items-center justify-center shadow-[0_0_12px_#00D68F40]">
          <ShieldCheck className="w-4 h-4 text-seal" />
        </div>
        <span className="font-mono text-sm font-bold tracking-widest text-snow">
          ORIGINAL<span className="text-seal">MARK</span>
        </span>
      </Link>
      <div className="flex items-center gap-1">
        <Link
          href="/stamp"
          className="text-sm text-fog hover:text-snow transition-colors px-4 py-2 rounded-lg hover:bg-surface"
        >
          Stamp
        </Link>
        <Link
          href="/verify"
          className="text-sm text-fog hover:text-snow transition-colors px-4 py-2 rounded-lg hover:bg-surface"
        >
          Verify
        </Link>
      </div>
    </nav>
  );
}
