import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const monorepoRoot = path.join(__dirname, "../..");

const apiOrigin = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api")
  .replace(/\/+$/, "")
  .replace(/\/api$/, "");

/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ["@forma/shared"],
  outputFileTracingRoot: monorepoRoot,
  turbopack: {
    root: monorepoRoot,
  },
  experimental: {
    // Limit native image-processing threads on small Render instances.
    imgOptConcurrency: 1,
    imgOptMaxInputPixels: 16_000_000,
  },
  images: {
    maximumResponseBody: 6_000_000,
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "lh3.googleusercontent.com" },
      { protocol: "http", hostname: "localhost", port: "5000", pathname: "/uploads/**" },
      { protocol: "http", hostname: "127.0.0.1", port: "5000", pathname: "/uploads/**" },
    ],
  },
  async rewrites() {
    return [
      {
        source: "/uploads/:path*",
        destination: `${apiOrigin}/uploads/:path*`,
      },
    ];
  },
};

export default nextConfig;
