import { loadEnvConfig } from "@next/env";
import type { NextConfig } from "next";

// Charger les variables d'environnement
loadEnvConfig(process.cwd());

interface FilesPattern {
  protocol: "http" | "https";
  hostname: string;
  port: string;
  pathname: string;
}

function filesRemotePatterns(): FilesPattern[] {
  const raw = process.env.NEXT_PUBLIC_FILES_URL;

  if (!raw) return [];

  try {
    const url = new URL(raw);

    if (!["http:", "https:"].includes(url.protocol)) {
      return [];
    }

    return [
      {
        protocol: url.protocol.replace(":", "") as "http" | "https",
        hostname: url.hostname,
        port: url.port,
        pathname: "/**",
      },
    ];
  } catch {
    return [];
  }
}

const remotePatterns = filesRemotePatterns();

console.info(
  remotePatterns.length > 0
    ? `[next.config] Images distantes autorisées : ${remotePatterns.map((p) => `${p.protocol}://${p.hostname}`).join(", ")}`
    : "[next.config] NEXT_PUBLIC_FILES_URL absente ou invalide.",
);

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,

  poweredByHeader: false,

  trailingSlash: true,

  images: {
    remotePatterns,
  },

  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;
