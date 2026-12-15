import Image from "next/image";
import { AsteriskIcon } from "@phosphor-icons/react/dist/ssr";
import { aboutPillars, aboutStatement } from "@/config/home";
import { pillarIcons } from "./icons";
import { Reveal } from "./reveal";
import { ScrollRevealText } from "./scroll-reveal-text";

export function About() {
    return (
        <section
            id="a-propos"
            aria-labelledby="about-title"
            className="scroll-mt-28 px-5 pb-24 pt-28 sm:px-8 md:pt-36 lg:px-12"
        >
            <div className="mx-auto max-w-6xl">
                <h2 id="about-title" className="flex items-center gap-2 text-base font-semibold text-brand-600">
                    <AsteriskIcon size={18} weight="bold" className="text-sun" aria-hidden="true" />
                    Qui sommes-nous ?
                </h2>

                <ScrollRevealText
                    segments={aboutStatement}
                    className="mt-6 max-w-5xl text-[clamp(1.65rem,3.6vw,3.25rem)] font-medium leading-[1.18] tracking-tight text-navy-950"
                />

                <Reveal
                    variant="image"
                    className="mt-14 overflow-hidden rounded-[1.75rem] md:mt-20 md:rounded-[2.5rem]"
                >
                    <Image
                        src="/images/image_a_propos.jpg"
                        alt="Trois hommes discutent devant un bâtiment ; l’un d’eux porte un polo au logo de l’IFEDD."
                        width={2560}
                        height={1729}
                        sizes="(min-width: 1152px) 1152px, 100vw"
                        className="aspect-4/3 w-full object-cover object-[35%_50%] md:aspect-2/1"
                    />
                </Reveal>

                {/* Panneau à filets fins qui chevauche la photo */}
                <Reveal className="relative z-10 mt-6 md:-mt-16 md:px-10" delay={120}>
                    <ul className="grid gap-px overflow-hidden rounded-[1.75rem] bg-slate-200 shadow-2xl shadow-navy-950/10 ring-1 ring-slate-200 md:grid-cols-3 md:rounded-4xl">
                        {aboutPillars.map(({ key, title, text }) => {
                            const Icon = pillarIcons[key];
                            return (
                                <li
                                    key={key}
                                    className="group bg-white p-7 transition-colors duration-300 hover:bg-brand-50 motion-reduce:transition-none md:p-9"
                                >
                                    <span className="inline-flex size-12 items-center justify-center rounded-full bg-brand-50 text-brand-600 transition-colors duration-300 group-hover:bg-brand-600 group-hover:text-white motion-reduce:transition-none">
                                        <Icon size={24} weight="duotone" aria-hidden="true" />
                                    </span>
                                    <h3 className="mt-6 text-xl font-semibold text-navy-900">{title}</h3>
                                    <p className="mt-3 text-[15px] leading-relaxed text-slate-600">{text}</p>
                                </li>
                            );
                        })}
                    </ul>
                </Reveal>
            </div>
        </section>
    );
}