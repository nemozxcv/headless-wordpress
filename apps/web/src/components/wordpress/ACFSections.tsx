
import Link from "next/link";
import type { HeadlessPageFields } from "@/lib/wordpress/client";

type Props = {
  fields: HeadlessPageFields | null | undefined;
  fallbackTitle: string;
};

export function ACFSections({
  fields,
  fallbackTitle,
}: Props) {
  if (!fields) {
    return null;
  }

  const hasHero = Boolean(
    fields.heroEyebrow ||
    fields.heroTitle ||
    fields.heroDescription ||
    fields.heroImageUrl
  );

  const hasIntro = Boolean(
    fields.introTitle ||
    fields.introContent
  );

  if (!hasHero && !hasIntro) {
    return null;
  }

  const buttonIsInternal =
    fields.heroButtonUrl?.startsWith("/");

  return (
    <div className="space-y-24">

      {/* Hero Section */}
      {hasHero && (
        <section className="grid items-center gap-12 lg:grid-cols-2">

          <div>
            {fields.heroEyebrow && (
              <p className="mb-6 text-xs font-bold uppercase tracking-[0.25em] text-blue-400">
                {fields.heroEyebrow}
              </p>
            )}

            <h1 className="text-5xl font-bold leading-tight tracking-tight md:text-7xl">
              {fields.heroTitle || fallbackTitle}
            </h1>

            {fields.heroDescription && (
              <p className="mt-7 max-w-xl text-lg leading-8 text-zinc-400">
                {fields.heroDescription}
              </p>
            )}

            {fields.heroButtonText &&
              fields.heroButtonUrl && (
                <div className="mt-9">
                  {buttonIsInternal ? (
                    <Link
                      href={fields.heroButtonUrl}
                      className="inline-flex rounded-full bg-white px-7 py-4 font-semibold text-black transition hover:bg-zinc-200"
                    >
                      {fields.heroButtonText}
                    </Link>
                  ) : (
                    <a
                      href={fields.heroButtonUrl}
                      className="inline-flex rounded-full bg-white px-7 py-4 font-semibold text-black transition hover:bg-zinc-200"
                    >
                      {fields.heroButtonText}
                    </a>
                  )}
                </div>
              )}
          </div>

          {fields.heroImageUrl && (
            <div
              role="img"
              aria-label={fields.heroTitle || fallbackTitle}
              className="aspect-[4/5] overflow-hidden rounded-3xl border border-zinc-800 bg-cover bg-center"
              style={{
                backgroundImage: `url("${fields.heroImageUrl}")`,
              }}
            />
          )}

        </section>
      )}

      {/* Introduction Section */}
      {hasIntro && (
        <section className="max-w-4xl border-t border-zinc-800 pt-16">

          {fields.introTitle && (
            <h2 className="text-3xl font-semibold tracking-tight md:text-5xl">
              {fields.introTitle}
            </h2>
          )}

          {fields.introContent && (
            <div
              className="wordpress-content mt-8 text-lg leading-9 text-zinc-400 [&_p]:mb-6 [&_a]:text-blue-400 [&_ul]:list-disc [&_ul]:pl-8"
              dangerouslySetInnerHTML={{
                __html: fields.introContent,
              }}
            />
          )}

        </section>
      )}

    </div>
  );
}
