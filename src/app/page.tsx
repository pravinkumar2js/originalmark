// src/app/page.tsx
import Link from "next/link";
import { ShieldCheck, ScanSearch, Lock, Zap, ArrowRight } from "lucide-react";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-void overflow-hidden">
      {/* Grid background */}
      <div
        className="fixed inset-0 bg-grid-void bg-grid opacity-40 pointer-events-none"
        aria-hidden
      />
      {/* Radial glow */}
      <div
        className="fixed inset-0 bg-radial-seal pointer-events-none"
        aria-hidden
      />

      {/* Nav */}
      <nav className="relative z-10 flex items-center justify-between px-6 py-5 max-w-6xl mx-auto">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg border border-seal flex items-center justify-center shadow-[0_0_12px_#00D68F40]">
            <ShieldCheck className="w-4 h-4 text-seal" />
          </div>
          <span className="font-mono text-sm font-bold tracking-widest text-snow">
            ORIGINAL<span className="text-seal">MARK</span>
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/stamp"
            className="text-sm text-fog hover:text-snow transition-colors px-4 py-2"
          >
            Stamp
          </Link>
          <Link
            href="/verify"
            className="text-sm text-fog hover:text-snow transition-colors px-4 py-2"
          >
            Verify
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <main className="relative z-10 flex flex-col items-center justify-center min-h-[calc(100vh-80px)] text-center px-6 pb-20">
        <div className="inline-flex items-center gap-2 bg-seal-dim border border-seal-mid rounded-full px-4 py-1.5 mb-8">
          <div className="w-1.5 h-1.5 rounded-full bg-seal animate-pulse" />
          <span className="text-xs font-mono text-seal tracking-widest">
            VERSION 2.0 — PRODUCTION
          </span>
        </div>

        <h1 className="text-5xl sm:text-7xl font-bold tracking-tight leading-[1.02] mb-6 max-w-3xl">
          Certify{" "}
          <span className="text-seal text-seal-glow">Authentic</span> Media
        </h1>

        <p className="text-lg text-fog max-w-xl leading-relaxed mb-10">
          OriginalMark embeds a cryptographically signed certificate directly
          inside your image. Anyone can verify its authenticity — no accounts,
          no servers, no trust required.
        </p>

        <div className="flex flex-col sm:flex-row gap-3">
          <Link
            href="/stamp"
            className="inline-flex items-center gap-2 bg-seal text-void font-bold px-7 py-3.5 rounded-xl text-sm tracking-wide hover:bg-seal-bright transition-colors shadow-[0_0_32px_#00D68F40] hover:shadow-[0_0_48px_#00D68F60]"
          >
            <ShieldCheck className="w-4 h-4" />
            Stamp Image
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/verify"
            className="inline-flex items-center gap-2 border border-border bg-surface text-light font-semibold px-7 py-3.5 rounded-xl text-sm tracking-wide hover:border-steel transition-colors"
          >
            <ScanSearch className="w-4 h-4" />
            Verify Image
          </Link>
        </div>

        {/* Feature cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-20 max-w-3xl w-full">
          {[
            {
              icon: <Lock className="w-5 h-5 text-seal" />,
              title: "RSA-2048 Signed",
              desc: "Every certificate is digitally signed. Forgery is cryptographically impossible.",
            },
            {
              icon: <ShieldCheck className="w-5 h-5 text-seal" />,
              title: "Pixel-Level Integrity",
              desc: "SHA-256 and perceptual hash detect any edit — crops, filters, AI inpainting.",
            },
            {
              icon: <Zap className="w-5 h-5 text-seal" />,
              title: "Inside the JPEG",
              desc: "The certificate lives in the file itself. No external registry. Works offline.",
            },
          ].map((f) => (
            <div
              key={f.title}
              className="bg-panel border border-border rounded-xl p-5 text-left"
            >
              <div className="w-9 h-9 rounded-lg bg-seal-dim border border-seal-mid flex items-center justify-center mb-3">
                {f.icon}
              </div>
              <div className="text-sm font-semibold text-snow mb-1">
                {f.title}
              </div>
              <div className="text-xs text-fog leading-relaxed">{f.desc}</div>
            </div>
          ))}
        </div>

        {/* Trust disclaimer */}
        <p className="mt-10 text-xs text-steel max-w-md leading-relaxed">
          OriginalMark does not claim an image is real. It certifies that an
          image was stamped at a specific time and has or has not changed since.
        </p>
      </main>
    </div>
  );
}
