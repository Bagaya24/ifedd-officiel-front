import Image from "next/image";
import { cn } from "@/lib/cn";

/**
 * Le fichier du logo contient la signature « Initiative des femmes… » sous le sigle, illisible
 * à petite taille. On recadre sur le sigle + « IFEDD » (ratio ci-dessous) ; le nom complet
 * est écrit en texte là où il compte (footer, SEO).
 * Si le logo change de proportions, ajustez uniquement `CROPPED_ASPECT`.
 */
const CROPPED_ASPECT = "aspect-[1161/300]";

interface LogoProps {
    /** `light` : logo blanc, pour les fonds sombres. */
   readonly tone?: "color" | "light";
   readonly alt?: string;
   readonly sizes?: string;
    /** Définit la taille, par exemple `w-36`. */
   readonly className?: string;
}

export function Logo({ tone = "color", alt = "IFEDD", sizes = "160px", className }: LogoProps) {
    let src: string
    if (tone === "color") {
        src = "/images/Logo.png"
    }
    else {
        src = "/images/logo-light.png"
    }
    return (
        <span className={cn("relative block overflow-hidden", CROPPED_ASPECT, className)}>
            <Image
                src={src}
                alt={alt}
                fill
                sizes={sizes}
                className={cn("object-top", tone === "color" && "object-cover")}
            />
        </span>
    );
}