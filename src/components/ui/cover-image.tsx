import Image from "next/image";
import { AsteriskIcon } from "@phosphor-icons/react/dist/ssr";
import { cn } from "@/lib/cn";

interface CoverImageProps {
  /** URL de l'image, ou `null` : un motif de marque prend alors le relais. */
  readonly src: string | null;
  readonly alt: string;
  readonly sizes: string;
  /** Classes de l'image (zoom au survol, par exemple). */
  readonly className?: string;
}

/** Image qui remplit son parent (qui doit être `relative` et avoir une taille). */
export function CoverImage({ src, alt, sizes, className }: CoverImageProps) {
  if (!src) {
    return (
      <div
        aria-hidden="true"
        className="absolute inset-0 grid place-items-center bg-linear-to-br from-brand-600 to-navy-950"
      >
        <AsteriskIcon size={72} weight="bold" className="text-sun/80" />
      </div>
    );
  }
  return <Image src={src} alt={alt} fill sizes={sizes} className={cn("object-cover", className)} />;
}