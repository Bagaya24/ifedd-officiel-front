import { loadEnvConfig } from "@next/env";
import type { NextConfig } from "next";

// Garantit que les fichiers .env sont lus avant d'évaluer cette configuration
// (sans effet si Next.js les a déjà chargés).
loadEnvConfig(process.cwd());

interface FilesPattern {
  protocol: "http" | "https";
  hostname: string;
  port: string;
  pathname: string;
}

/**
 * Hôte des fichiers (images, PDF) servis par le stockage cloud.
 * Il doit être déclaré ici pour que `next/image` accepte de les optimiser.
 */
function filesRemotePatterns(): FilesPattern[] {
  const raw = process.env.NEXT_PUBLIC_FILES_URL;
  if (!raw) return [];
  try {
    const url = new URL(raw);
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

// Visible au démarrage de `yarn dev` : indique ce que Next.js autorisera pour les images distantes.
// eslint-disable-next-line no-console
console.info(
  remotePatterns.length > 0
    ? `[next.config] images distantes autorisées : ${remotePatterns.map((p) => `${p.protocol}://${p.hostname}`).join(", ")}`
    : "[next.config] ⚠ NEXT_PUBLIC_FILES_URL est absente ou invalide : aucune image distante ne sera autorisée.",
);

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), interest-cohort=()",
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    remotePatterns,
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;