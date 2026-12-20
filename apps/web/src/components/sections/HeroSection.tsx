type HeroSectionData = {
  eyebrow?: string;
  title?: string;
  description?: string;
  imageUrl?: string;
  buttonText?: string;
  buttonUrl?: string;
};

export function HeroSection({ section }: { section?: HeroSectionData }) {
  if (!section?.title && !section?.description && !section?.imageUrl) {
    return null;
  }

  return (
    <section className="relative isolate overflow-hidden border-b border-zinc-800 bg-[#101014]">
      <div className="mx-auto grid min-h-[480px] max-w-7xl items-center gap-10 px-6 py-20 md:grid-cols-2 md:px-10">
        <div className="relative z-10">
          {section.eyebrow && (
            <p className="mb-5 text-xs font-bold uppercase tracking-[0.28em] text-blue-400">
              {section.eyebrow}
            </p>
          )}

          {section.title && (
            <h1 className="max-w-3xl text-4xl font-semibold leading-[1.08] tracking-tight text-white md:text-6xl">
              {section.title}
            </h1>
          )}

          {section.description && (
            <p className="mt-6 max-w-2xl text-base leading-8 text-zinc-300 md:text-lg">
              {section.description}
            </p>
          )}

          {section.buttonText && section.buttonUrl && (
            <a
              href={section.buttonUrl}
              className="mt-8 inline-flex rounded-full bg-white px-7 py-3.5 text-sm font-semibold text-black transition hover:bg-zinc-200"
            >
              {section.buttonText}
            </a>
          )}
        </div>

        {section.imageUrl && (
          <div
            role="img"
            aria-label={section.title || "Hero image"}
            className="min-h-[280px] rounded-3xl border border-white/10 bg-cover bg-center shadow-2xl md:min-h-[390px]"
            style={{ backgroundImage: `url(${JSON.stringify(section.imageUrl)})` }}
          />
        )}
      </div>
    </section>
  );
}
