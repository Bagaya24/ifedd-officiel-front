export default function Loading() {
    return (
        <div className="px-5 pt-12 sm:px-8 md:pt-20 lg:px-12">
            <p role="status" className="sr-only">
                Chargement du projet…
            </p>
            <div aria-hidden="true" className="mx-auto max-w-6xl animate-pulse motion-reduce:animate-none">
                <div className="h-4 w-32 rounded-full bg-slate-100" />
                <div className="mt-8 h-12 w-4/5 rounded-2xl bg-slate-100" />
                <div className="mt-4 h-12 w-2/3 rounded-2xl bg-slate-100" />
                <div className="mt-8 h-4 w-full max-w-xl rounded-full bg-slate-100" />
                <div className="mt-3 h-4 w-3/4 max-w-xl rounded-full bg-slate-100" />
                <div className="mt-10 aspect-4/3 rounded-[1.75rem] bg-slate-100 sm:aspect-video md:rounded-[2.5rem] lg:aspect-2/1" />
            </div>
        </div>
    );
}