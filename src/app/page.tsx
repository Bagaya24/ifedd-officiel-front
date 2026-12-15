import { About } from "@/components/home/about";
import { ArticlesSection } from "@/components/home/articles-section";
import { AxesShowcase } from "@/components/home/axes-showcase";
import { Hero } from "@/components/home/hero";
import { PartnersSection } from "@/components/home/partners-section";
import { ProjectsSection } from "@/components/home/projects-section";
import { RapportsSection } from "@/components/home/rapports-section";
import { SeamBadge } from "@/components/home/seam-badge";
import { interventionAxes } from "@/config/home";
import { contact, socialLinks } from "@/config/site";
import { getLatestArticles } from "@/data/articles";
import { getPartenaires } from "@/data/partenaires";
import { getOngoingProjects } from "@/data/projects";
import { getRapports } from "@/data/rapports";
import { SITE_FULL_NAME, SITE_NAME } from "@/lib/constants";
import { toJsonLd } from "@/lib/json-ld";
import { absoluteUrl, buildMetadata } from "@/lib/seo";
import { type Metadata } from "next";

const HOME_DESCRIPTION =
  "ONG congolaise dédiée au développement durable, à la bonne gouvernance des ressources naturelles et à l'autonomisation des communautés en République démocratique du Congo.";
/** Régénération périodique de l'accueil (les lectures de données sont déjà mises en cache). */
export const revalidate = 300;

export const metadata: Metadata = buildMetadata({
  title: SITE_FULL_NAME,
  description: HOME_DESCRIPTION,
  path: "/",
});


const organizationJsonLd = toJsonLd({
  "@context": "https://schema.org",
  "@type": "NGO",
  name: SITE_FULL_NAME,
  alternateName: SITE_NAME,
  url: absoluteUrl("/"),
  logo: absoluteUrl("/images/Logo.png"),
  image: absoluteUrl("/images/og-default.png"),
  description: HOME_DESCRIPTION,
  email: contact.email,
  telephone: contact.phone.tel,
  areaServed: { "@type": "Country", name: "République démocratique du Congo" },
  address: contact.addresses.map((address) => ({
    "@type": "PostalAddress",
    streetAddress: address.text,
    addressLocality: address.city,
    addressCountry: "CD",
  })),
  sameAs: socialLinks.map((link) => link.href),
});

export default async function HomePage() {
  const [projects, articles, rapports, partenaires] = await Promise.all([
    getOngoingProjects(),
    getLatestArticles(5),
    getRapports(),
    getPartenaires(),
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: organizationJsonLd }}
      />
      <Hero />

      {/* Feuille blanche qui glisse par-dessus le hero (resté collé) ; le badge marque la couture. */}
      <div className="relative z-10 -mt-12 rounded-t-[2.5rem] bg-white shadow-[0_-24px_60px_-24px_rgb(2_29_58/0.45)] md:-mt-16 md:rounded-t-[4rem]">
        <SeamBadge />
        <About />
        <AxesShowcase axes={interventionAxes} />
        <ProjectsSection projects={projects} />
        <ArticlesSection articles={articles} />
        <RapportsSection rapports={rapports} />
        <PartnersSection partenaires={partenaires} />
      </div>
    </>
  );
}