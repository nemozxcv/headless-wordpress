import Link from "next/link";
import { getWordPressNavigation, type WordPressMenuItem } from "@/lib/wordpress/client";

function getMenuHref(item: WordPressMenuItem): { href: string; external: boolean } {
  if (item.path?.startsWith("/")) {
    return { href: item.path, external: false };
  }

  try {
    const target = new URL(item.url);
    const wordpressOrigin = new URL(
      process.env.WORDPRESS_FRONTEND_URL || "http://localhost:8080"
    ).origin;

    if (target.origin === wordpressOrigin) {
      return {
        href: `${target.pathname}${target.search}${target.hash}`,
        external: false,
      };
    }

    return { href: item.url, external: true };
  } catch {
    return { href: item.url || "/", external: true };
  }
}

export async function SiteHeader() {
  const navigation = await getWordPressNavigation();
  const items = navigation.primaryMenu.nodes || [];
  const siteTitle = navigation.generalSettings.title || "HeadlessWP";

  return (
    <header className="sticky top-0 z-50 border-b border-zinc-800 bg-[#09090b]/95 text-white backdrop-blur-xl">
      <div className="mx-auto flex min-h-20 max-w-7xl flex-wrap items-center justify-between gap-5 px-6 md:px-10">
        <Link href="/" className="text-lg font-semibold tracking-tight">
          {siteTitle}
        </Link>

        <nav aria-label="Primary navigation" className="flex flex-wrap items-center gap-x-6 gap-y-3">
          {items.map((item) => {
            const link = getMenuHref(item);

            return link.external || item.target === "_blank" ? (
              <a
                key={item.id}
                href={link.href}
                target={item.target || "_blank"}
                rel="noreferrer"
                className="text-sm text-zinc-300 transition hover:text-white"
              >
                {item.label}
              </a>
            ) : (
              <Link
                key={item.id}
                href={link.href}
                className="text-sm text-zinc-300 transition hover:text-white"
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
