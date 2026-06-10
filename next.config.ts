import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverComponentsExternalPackages: ["sharp", "exiftool-vendored"],
  },
  api: {
    bodyParser: false,
  },
};

export default nextConfig;
