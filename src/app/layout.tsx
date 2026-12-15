import type { Metadata, Viewport } from "next";
import { Mona_Sans } from "next/font/google";
import type { ReactNode } from "react";
import { SITE_FULL_NAME, SITE_NAME } from "@/lib/constants";
import { publicEnv } from "@/lib/env";
import "./globals.css";
import "quill/dist/quill.snow.css";
import { Providers } from "./providers";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";

const monaSans = Mona_Sans({
  subsets: ["latin"],
  variable: "--font-mona-sans",
  display: "swap"
});

export const metadata: Metadata = {
  metadataBase: new URL(publicEnv.siteUrl),
  title: {
    default: `${SITE_NAME} — ${SITE_FULL_NAME}`,
    template: `%s | ${SITE_NAME}`,
  },
  description:
    "ONG congolaise dédiée au développement durable, à la bonne gouvernance des ressources naturelles et à l'autonomisation des communautés en République démocratique du Congo.",
  applicationName: SITE_NAME,
  icons: { icon: "/IFEDD.svg" },
  openGraph: { siteName: SITE_NAME, locale: "fr_FR", type: "website" },
};

export const viewport: Viewport = {
  themeColor: "#1769aa",
};

export default function RootLayout({ children }: { readonly children: ReactNode }) {
  return (
    <html suppressHydrationWarning lang="fr" className={monaSans.variable}>
      <body suppressHydrationWarning className="flex min-h-dvh flex-col">
        <a
          href="#contenu"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-60 focus:rounded-full focus:bg-white focus:px-5 focus:text-sm focus:font-medium focus:text-brand-700 focus:shadow-lg"
        >
          Aller au contenu principal
        </a>
        <Providers>
          <Header />
          <main id="contenu" tabIndex={-1} className="flex-1 outline-none">
            {children}
          </main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
