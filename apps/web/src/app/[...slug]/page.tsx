import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";

import { getWordPressContentByUri } from "@/lib/wordpress/client";
import { PageTemplate } from "@/components/templates/PageTemplate";
import { PostTemplate } from "@/components/templates/PostTemplate";
import { ProjectTemplate } from "@/components/templates/ProjectTemplate";
import { ContentTypeTemplate } from "@/components/templates/ContentTypeTemplate";

type Props = {
  params: Promise<{ slug: string[] }>;
};

function getContentUri(slug: string[]) {
  return `/${slug.join("/")}/`;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const content = await getWordPressContentByUri(getContentUri(slug));

  if (!content) {
    return {
      title: "Page Not Found",
      robots: { index: false, follow: false },
    };
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const description = (content.excerpt || content.title)
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const canonical = new URL(content.uri, siteUrl).toString();

  return {
    title: content.title,
    description,
    alternates: { canonical },
    openGraph: {
      title: content.title,
      description,
      url: canonical,
      siteName: "HeadlessWP",
      type: content.type === "post" ? "article" : "website",
      images: content.featuredImage ? [{ url: content.featuredImage }] : undefined,
    },
    twitter: {
      card: content.featuredImage ? "summary_large_image" : "summary",
      title: content.title,
      description,
      images: content.featuredImage ? [content.featuredImage] : undefined,
    },
  };
}

/** Keep URL-dependent work inside Suspense for Next.js 16 navigation. */
export default function DynamicWordPressPage({ params }: Props) {
  return (
    <Suspense fallback={<DynamicPageLoading />}>
      <ResolvedWordPressPage params={params} />
    </Suspense>
  );
}

async function ResolvedWordPressPage({ params }: Props) {
  const { slug } = await params;
  const content = await getWordPressContentByUri(getContentUri(slug));

  if (!content) notFound();

  if (content.renderer === "elementor") {
    const wordpressOrigin = process.env.WORDPRESS_FRONTEND_URL || "http://localhost:8080";
    redirect(new URL(content.uri, wordpressOrigin).toString());
  }

  switch (content.type) {
    case "page":
      return <PageTemplate content={content} />;
    case "post":
      return <PostTemplate content={content} />;
    case "project":
      return <ProjectTemplate content={content} />;
    default:
      return <ContentTypeTemplate content={content} />;
  }
}

function DynamicPageLoading() {
  return (
    <main className="flex min-h-[60vh] items-center justify-center bg-[#09090b] text-white">
      <div className="text-center">
        <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-zinc-700 border-t-blue-400" />
        <p className="mt-5 text-sm text-zinc-400">Loading WordPress content...</p>
      </div>
    </main>
  );
}
