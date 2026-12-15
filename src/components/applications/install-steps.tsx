import { Reveal } from "@/components/home/reveal";
import { installSteps } from "@/config/applications";

/** Les applications sont des fichiers APK : trois étapes pour les installer sur Android. */
export function InstallSteps() {
    return (
        <section aria-labelledby="install-title" className="px-3 pb-6 sm:px-4 sm:pb-8">
            <div className="mx-auto max-w-6xl rounded-4xl bg-brand-50 px-6 py-16 sm:px-10 md:rounded-[2.5rem] md:px-14 md:py-20">
                <Reveal className="max-w-2xl">
                    <h2
                        id="install-title"
                        className="text-[clamp(1.75rem,3.6vw,3rem)] font-semibold leading-[1.1] tracking-tight text-navy-950"
                    >
                        Comment installer une application
                    </h2>
                    <p className="mt-4 text-lg text-slate-600">Trois étapes, directement depuis votre téléphone Android.</p>
                </Reveal>

                <Reveal delay={100}>
                    <ol className="mt-12 grid gap-6 md:grid-cols-3 md:gap-8">
                        {installSteps.map((step, index) => (
                            <li key={step.title} className="flex gap-5 md:flex-col md:gap-6">
                                <span
                                    aria-hidden="true"
                                    className="inline-flex size-12 shrink-0 items-center justify-center rounded-full bg-navy-950 text-lg font-semibold text-sun"
                                >
                                    {index + 1}
                                </span>
                                <div>
                                    <h3 className="text-xl font-semibold text-navy-950">{step.title}</h3>
                                    <p className="mt-2 leading-relaxed text-slate-600">{step.text}</p>
                                </div>
                            </li>
                        ))}
                    </ol>
                </Reveal>
            </div>
        </section>
    );
}