import type { Metadata } from "next";
import { publicEnv } from "./env";
import { SITE_NAME } from "./constants";

export function absoluteUrl(path = "/"): string {
  return new URL(path, `${publicEnv.siteUrl}/`).toString();
}

interface PageMetadataInput {
  title?: string;
  description?: string;
  /** Chemin canonique, ex. `/article/12`. */
  path?: string;
  image?: string | null;
  type?: "website" | "article";
  publishedTime?: string | null;
  noIndex?: boolean;
}

/** Métadonnées cohérentes (title, canonical, Open Graph, Twitter) pour `generateMetadata`. */
export function buildMetadata({
  title,
  description,
  path = "/",
  image,
  type = "website",
  publishedTime,
  noIndex = false,
}: PageMetadataInput): Metadata {
  const url = absoluteUrl(path);
  const imageUrl = image ?? absoluteUrl("/images/og-default.png");
  const images = [{ url: imageUrl }];

  return {
    ...(title ? { title } : {}),
    ...(description ? { description } : {}),
    alternates: { canonical: url },
    openGraph: {
      type,
      url,
      siteName: SITE_NAME,
      locale: "fr_FR",
      ...(title ? { title } : {}),
      ...(description ? { description } : {}),
      images,
      ...(type === "article" && publishedTime ? { publishedTime } : {}),
    },
    twitter: {
      card: "summary_large_image",
      ...(title ? { title } : {}),
      ...(description ? { description } : {}),
      images: [imageUrl],
    },
    ...(noIndex ? { robots: { index: false, follow: false } } : {}),
  };
}
