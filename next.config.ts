import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  serverExternalPackages: ["pdf-parse", "pdfjs-dist", "mammoth"],
  // pdf-parse is externalized, so its PDF.js runtime files and the native canvas binary
  // (loaded dynamically for DOMMatrix) are invisible to the tracer and must be listed.
  outputFileTracingIncludes: {
    "/api/parse-file": [
      "./node_modules/pdf-parse/dist/pdf-parse/esm/**/*",
      "./node_modules/pdfjs-dist/legacy/build/**/*",
      "./node_modules/@napi-rs/canvas/**/*",
      "./node_modules/@napi-rs/canvas-linux-x64-gnu/**/*",
    ],
  },
};

export default nextConfig;
