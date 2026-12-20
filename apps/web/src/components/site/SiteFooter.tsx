import Link from "next/link";
import { getWordPressNavigation } from "@/lib/wordpress/client";

function normalizeFooterHref(url: string, path: string | null) {
  if (path?.startsWith("/")) return path;

  try {
    const target = new URL(url);
    const wordpressOrigin = new URL(
      process.env.WORDPRESS_FRONTEND_URL || "http://localhost:8080"
    ).origin;

    return target.origin === wordpressOrigin
      ? `${target.pathname}${target.search}${target.hash}`
      : url;
  } catch {
    return url || "/";
  }
}

export async function SiteFooter() {
  const navigation = await getWordPressNavigation();
  const items = navigation.footerMenu.nodes || [];
  const siteTitle = navigation.generalSettings.title || "HeadlessWP";

  return (
    <footer className="border-t border-zinc-800 bg-[#09090b] px-6 py-10 text-white md:px-10">
      <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 md:flex-row md:items-center">
        <div>
          <Link href="/" className="font-semibold tracking-tight">{siteTitle}</Link>
          <p className="mt-2 text-xs text-zinc-500">
            Powered by Full Stack Headless Core.
          </p>
        </div>

        <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-6 gap-y-3">
          {items.map((item) => {
            const href = normalizeFooterHref(item.url, item.path);
            const external = /^https?:\/\//i.test(href);

            return external || item.target === "_blank" ? (
              <a key={item.id} href={href} target={item.target || "_blank"} rel="noreferrer" className="text-sm text-zinc-400 hover:text-white">
                {item.label}
              </a>
            ) : (
              <Link key={item.id} href={href} className="text-sm text-zinc-400 hover:text-white">
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </footer>
  );
}
