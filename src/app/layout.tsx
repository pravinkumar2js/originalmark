// src/app/layout.tsx
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "OriginalMark — Certify Authentic Media",
  description:
    "OriginalMark embeds tamper-evident cryptographic certificates directly inside your images. Prove authenticity. Detect tampering.",
  openGraph: {
    title: "OriginalMark",
    description: "Certify authentic media with cryptographic certificates.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${inter.variable} font-sans bg-void text-snow antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
