
import Link from "next/link";
import { wordpressQuery } from "@/lib/wordpress/client";

type WordPressContent = {
  id: string;
  title: string;
  uri: string;
  headlessRenderer: "react" | "gutenberg" | "elementor" | null;
};

type HeadlessData = {
  generalSettings: {
    title: string;
    description: string;
    url: string;
  };

  pages: {
    nodes: WordPressContent[];
  };

  posts: {
    nodes: WordPressContent[];
  };
};

const HOME_QUERY = `
  query HeadlessWPHome {
    generalSettings {
      title
      description
      url
    }

    pages(first: 20) {
      nodes {
        id
        title
        uri
        headlessRenderer
      }
    }

    posts(first: 20) {
      nodes {
        id
        title
        uri
        headlessRenderer
      }
    }
  }
`;

function RendererBadge({
  renderer,
}: {
  renderer: WordPressContent["headlessRenderer"];
}) {
  const mode = renderer || "react";

  const labels = {
    react: "React",
    gutenberg: "Gutenberg",
    elementor: "Elementor",
  };

  const colors = {
    react: "border-blue-900 bg-blue-950/40 text-blue-400",
    gutenberg: "border-emerald-900 bg-emerald-950/40 text-emerald-400",
    elementor: "border-purple-900 bg-purple-950/40 text-purple-400",
  };

  return (
    <span
      className={`shrink-0 rounded-full border px-3 py-1 text-[10px] font-semibold uppercase tracking-wider ${colors[mode]}`}
    >
      {labels[mode]}
    </span>
  );
}

export default async function HomePage() {
  const data = await wordpressQuery<HeadlessData>(HOME_QUERY);

  return (
    <main className="min-h-screen bg-[#09090b] px-6 py-16 text-white md:px-10">

      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <header className="mb-16 flex flex-wrap items-center justify-between gap-5 border-b border-zinc-800 pb-7">

          <Link href="/" className="text-xl font-bold tracking-tight">
            Headless<span className="text-blue-400">WP</span>
          </Link>

          <div className="flex items-center gap-3">
            <span className="rounded-full border border-emerald-800 bg-emerald-950/40 px-4 py-2 text-xs text-emerald-400">
              CMS Connected
            </span>

            <Link
              href="http://localhost:8080/wp-admin"
              target="_blank"
              rel="noreferrer"
              className="rounded-full border border-zinc-700 px-4 py-2 text-xs transition hover:bg-zinc-800"
            >
              WordPress Admin ↗
            </Link>
          </div>

        </header>

        {/* Hero */}
        <section className="mb-16">

          <span className="text-xs font-bold uppercase tracking-[0.3em] text-blue-400">
            Reusable Hybrid CMS Framework
          </span>

          <h1 className="mt-6 max-w-5xl text-5xl font-bold tracking-tight md:text-7xl">
            {data.generalSettings.title}
          </h1>

          <p className="mt-5 max-w-2xl text-lg leading-8 text-zinc-400">
            {data.generalSettings.description ||
              "A reusable WordPress and React framework."}
          </p>

          <div className="mt-8 inline-flex items-center gap-3 rounded-full border border-emerald-800 bg-emerald-950/40 px-5 py-3 text-sm text-emerald-400">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            WordPress connected successfully
          </div>

        </section>

        {/* Architecture Cards */}
        <section className="mb-12 grid gap-5 md:grid-cols-3">

          {[
            {
              title: "WordPress CMS",
              description: "Content, media, users, custom fields and publishing.",
              number: "01",
            },
            {
              title: "React Engine",
              description: "Custom templates, dynamic pages and reusable components.",
              number: "02",
            },
            {
              title: "Elementor Engine",
              description: "Native visual page building for additional pages.",
              number: "03",
            },
          ].map((item) => (
            <div
              key={item.number}
              className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-6"
            >
              <span className="text-xs font-bold text-blue-400">
                MODULE {item.number}
              </span>

              <h2 className="mt-5 text-xl font-semibold">
                {item.title}
              </h2>

              <p className="mt-3 text-sm leading-7 text-zinc-400">
                {item.description}
              </p>
            </div>
          ))}

        </section>

        {/* Content */}
        <section className="grid gap-6 md:grid-cols-2">

          {/* Pages */}
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-7">

            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-semibold">
                WordPress Pages
              </h2>

              <span className="rounded-full bg-zinc-800 px-3 py-1 text-xs text-zinc-400">
                {data.pages.nodes.length}
              </span>
            </div>

            <p className="mt-2 text-sm text-zinc-400">
              Dynamically retrieved through WPGraphQL.
            </p>

            <div className="mt-8 space-y-5">

              {data.pages.nodes.map((page) => (
                <div
                  key={page.id}
                  className="flex items-center justify-between gap-4 border-b border-zinc-800 pb-5"
                >

                  <div className="min-w-0">
                    <Link
                      href={page.uri}
                      className="font-medium transition hover:text-blue-400"
                    >
                      {page.title}
                    </Link>

                    <p className="mt-2 truncate font-mono text-xs text-zinc-500">
                      {page.uri}
                    </p>
                  </div>

                  <RendererBadge renderer={page.headlessRenderer}/>

                </div>
              ))}

              {data.pages.nodes.length === 0 && (
                <p className="text-sm text-zinc-500">
                  No published pages found.
                </p>
              )}

            </div>
          </div>

          {/* Posts */}
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-7">

            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-semibold">
                WordPress Posts
              </h2>

              <span className="rounded-full bg-zinc-800 px-3 py-1 text-xs text-zinc-400">
                {data.posts.nodes.length}
              </span>
            </div>

            <p className="mt-2 text-sm text-zinc-400">
              Published blog content.
            </p>

            <div className="mt-8 space-y-5">

              {data.posts.nodes.map((post) => (
                <div
                  key={post.id}
                  className="flex items-center justify-between gap-4 border-b border-zinc-800 pb-5"
                >

                  <div className="min-w-0">
                    <Link
                      href={post.uri}
                      className="font-medium transition hover:text-blue-400"
                    >
                      {post.title}
                    </Link>

                    <p className="mt-2 truncate font-mono text-xs text-zinc-500">
                      {post.uri}
                    </p>
                  </div>

                  <RendererBadge renderer={post.headlessRenderer}/>

                </div>
              ))}

              {data.posts.nodes.length === 0 && (
                <p className="text-sm text-zinc-500">
                  No published posts found.
                </p>
              )}

            </div>
          </div>

        </section>

        {/* Footer */}
        <footer className="mt-20 flex flex-wrap items-center justify-between gap-4 border-t border-zinc-800 pt-8 text-xs text-zinc-500">

          <span>
            Full Stack Digitals · HeadlessWP v0.2.0
          </span>

          <span>
            WordPress · WPGraphQL · Next.js · React
          </span>

        </footer>

      </div>
    </main>
  );
}
