import type { ReactNode } from "react";
import type { WordPressContent } from "@/lib/wordpress/client";
import { BlockRenderer } from "@/components/blocks/BlockRenderer";

type Props = {
  content: WordPressContent;
  eyebrow: string;
  showTitle?: boolean;
  children?: ReactNode;
};

export function ContentLayout({
  content,
  eyebrow,
  showTitle = true,
  children,
}: Props) {
  const hasBlocks = content.blocks?.length > 0;

  return (
    <main className="min-h-screen bg-[#09090b] px-6 py-16 text-white md:px-10">
      <article className="mx-auto max-w-5xl">
        <div className="mb-8">
          <span className="inline-flex rounded-full border border-blue-900 bg-blue-950/40 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-blue-400">
            {eyebrow}
          </span>
        </div>

        {showTitle && (
          <h1 className="text-5xl font-semibold leading-[1.1] tracking-tight text-white md:text-7xl">
            {content.title}
          </h1>
        )}

        {content.excerpt && (
          <p className="mt-8 max-w-3xl text-xl leading-9 text-zinc-400">
            {content.excerpt.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim()}
          </p>
        )}

        <div className="wordpress-content mt-14 text-base leading-8 text-zinc-300">
          {hasBlocks ? (
            <BlockRenderer blocks={content.blocks} />
          ) : (
            <div
              className="[&_a]:text-blue-400 [&_a]:underline [&_a]:underline-offset-4 [&_h2]:mb-5 [&_h2]:mt-14 [&_h2]:text-3xl [&_h2]:font-semibold [&_h2]:text-white [&_h3]:mb-4 [&_h3]:mt-10 [&_h3]:text-2xl [&_h3]:font-semibold [&_h3]:text-white [&_img]:my-8 [&_img]:h-auto [&_img]:max-w-full [&_img]:rounded-2xl [&_li]:my-2 [&_ol]:my-6 [&_ol]:list-decimal [&_ol]:pl-8 [&_p]:mb-6 [&_ul]:my-6 [&_ul]:list-disc [&_ul]:pl-8"
              dangerouslySetInnerHTML={{ __html: content.content || "" }}
            />
          )}
        </div>

        {children}

        <footer className="mt-20 border-t border-zinc-800 pt-7 text-xs text-zinc-500">
          <span>Rendered by HeadlessWP · Full Stack Digitals</span>
        </footer>
      </article>
    </main>
  );
}
