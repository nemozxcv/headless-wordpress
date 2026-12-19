
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";

import { getWordPressContentByUri } from "@/lib/wordpress/client";
import { getWordPressTemplate } from "@/lib/wordpress/template-registry";

type Props = {
  params: Promise<{
    slug: string[];
  }>;
};

function getContentUri(slug: string[]) {
  return `/${slug.join("/")}/`;
}

/**
 * Generate metadata from WordPress content.
 */
export async function generateMetadata({
  params,
}: Props): Promise<Metadata> {
  const { slug } = await params;
  const uri = getContentUri(slug);

  const content = await getWordPressContentByUri(uri);

  if (!content) {
    return {
      title: "Page Not Found",
    };
  }

  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ||
    "http://localhost:3000";

  const siteName = "HeadlessWP";

  const description =
    content.excerpt
      ?.replace(/<[^>]*>/g, " ")
      .replace(/\s+/g, " ")
      .trim() || content.title;

  const canonical = new URL(
    content.uri,
    siteUrl
  ).toString();

  return {
    title: `${content.title} | ${siteName}`,
    description,

    alternates: {
      canonical,
    },

    openGraph: {
      title: content.title,
      description,
      url: canonical,
      siteName,
      type:
        content.__typename === "Post"
          ? "article"
          : "website",
    },

    twitter: {
      card: "summary_large_image",
      title: content.title,
      description,
    },
  };
}

/**
 * Automatically render WordPress content.
 */
export default async function DynamicWordPressPage({
  params,
}: Props) {
  const { slug } = await params;

  const uri = getContentUri(slug);

  const content = await getWordPressContentByUri(uri);

  if (!content) {
    notFound();
  }

  /**
   * Elementor pages remain rendered by native WordPress.
   */
  if (content.headlessRenderer === "elementor") {
    const wordpressOrigin =
      process.env.WORDPRESS_FRONTEND_URL ||
      "http://localhost:8080";

    const destination = new URL(
      content.uri,
      wordpressOrigin
    );

    redirect(destination.toString());
  }

  /**
   * React templates are selected automatically.
   */
  const Template = getWordPressTemplate(
    content.__typename
  );

  return <Template content={content} />;
}
