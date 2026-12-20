type IntroSectionData = {
  title?: string;
  content?: string;
};

export function IntroSection({ section }: { section?: IntroSectionData }) {
  if (!section?.title && !section?.content) {
    return null;
  }

  return (
    <section className="mx-auto max-w-5xl px-6 py-16 md:px-10 md:py-24">
      {section.title && (
        <h2 className="max-w-3xl text-3xl font-semibold tracking-tight text-white md:text-4xl">
          {section.title}
        </h2>
      )}

      {section.content && (
        <p className="mt-6 max-w-4xl whitespace-pre-line text-lg leading-9 text-zinc-400">
          {section.content}
        </p>
      )}
    </section>
  );
}
