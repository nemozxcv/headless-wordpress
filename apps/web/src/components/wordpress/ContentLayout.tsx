
import type { ReactNode } from "react";
import type { WordPressContent } from "@/lib/wordpress/client";

type ContentLayoutProps = {
  content: WordPressContent;
  eyebrow: string;
  children?: ReactNode;
};

export function ContentLayout({
  content,
  eyebrow,
  children,
}: ContentLayoutProps) {
  return (
    <main className="min-h-screen bg-[#09090b] px-6 py-20 text-white">
      <article className="mx-auto max-w-5xl">

        <div className="mb-10">
          <span className="inline-flex rounded-full border border-blue-900 bg-blue-950/40 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-blue-400">
            {eyebrow}
          </span>
        </div>

        <h1 className="text-5xl font-bold leading-[1.1] tracking-tight md:text-7xl">
          {content.title}
        </h1>

        {content.excerpt && (
          <div
            className="mt-8 max-w-3xl text-xl leading-9 text-zinc-400"
            dangerouslySetInnerHTML={{
              __html: content.excerpt,
            }}
          />
        )}

        <div
          className="wordpress-content mt-16 text-base leading-8 text-zinc-300
            [&_h2]:mb-5 [&_h2]:mt-14 [&_h2]:text-3xl [&_h2]:font-semibold [&_h2]:text-white
            [&_h3]:mb-4 [&_h3]:mt-10 [&_h3]:text-2xl [&_h3]:font-semibold [&_h3]:text-white
            [&_p]:mb-6
            [&_a]:text-blue-400 [&_a]:underline [&_a]:underline-offset-4
            [&_img]:my-10 [&_img]:h-auto [&_img]:max-w-full [&_img]:rounded-2xl
            [&_figure]:my-10
            [&_ul]:my-6 [&_ul]:list-disc [&_ul]:pl-8
            [&_ol]:my-6 [&_ol]:list-decimal [&_ol]:pl-8
            [&_blockquote]:my-8 [&_blockquote]:border-l-2 [&_blockquote]:border-blue-500 [&_blockquote]:pl-6"
          dangerouslySetInnerHTML={{
            __html: content.content || "",
          }}
        />

        {children}

        <footer className="mt-24 border-t border-zinc-800 pt-8">
          <div className="flex flex-wrap justify-between gap-4 text-xs text-zinc-500">
            <span>Full Stack Digitals</span>
            <span>Powered by HeadlessWP</span>
          </div>
        </footer>

      </article>
    </main>
  );
}
