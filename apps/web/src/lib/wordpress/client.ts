import { cacheLife, cacheTag } from "next/cache";

const GRAPHQL_URL = process.env.WORDPRESS_GRAPHQL_URL;
const REST_URL = process.env.WORDPRESS_REST_URL;

export type RendererMode = "react" | "gutenberg" | "elementor";

export type WordPressBlock = {
  name: string;
  attributes: Record<string, unknown>;
  text: string;
  html: string;
  innerBlocks: WordPressBlock[];
};

export type WordPressSections = {
  hero?: {
    eyebrow?: string;
    title?: string;
    description?: string;
    imageUrl?: string;
    buttonText?: string;
    buttonUrl?: string;
  };
  intro?: {
    title?: string;
    content?: string;
  };
};

export type WordPressContent = {
  id: number | string;
  type: string;
  typeLabel: string;
  title: string;
  uri: string;
  content: string | null;
  excerpt: string | null;
  date: string | null;
  modified: string | null;
  renderer: RendererMode;
  featuredImage: string | null;
  blocks: WordPressBlock[];
  sections: WordPressSections;
};

export type WordPressContentSummary = {
  id: string;
  title: string;
  uri: string;
  headlessRenderer: RendererMode | null;
};

export type WordPressHomeData = {
  generalSettings: {
    title: string;
    description: string;
    url: string;
  };
  pages: { nodes: WordPressContentSummary[] };
  posts: { nodes: WordPressContentSummary[] };
};

export type WordPressMenuItem = {
  id: string;
  databaseId: number;
  label: string;
  url: string;
  path: string | null;
  target: string | null;
  parentId: number | null;
};

export type WordPressNavigation = {
  generalSettings: { title: string };
  primaryMenu: { nodes: WordPressMenuItem[] };
  footerMenu: { nodes: WordPressMenuItem[] };
};

type GraphQLError = { message: string };
type GraphQLResponse<T> = { data?: T; errors?: GraphQLError[] };

export async function wordpressQuery<T>(
  query: string,
  variables: Record<string, unknown> = {}
): Promise<T> {
  if (!GRAPHQL_URL) {
    throw new Error("WORDPRESS_GRAPHQL_URL is missing from apps/web/.env.local");
  }

  const response = await fetch(GRAPHQL_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({ query, variables }),
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`WordPress GraphQL returned HTTP ${response.status}: ${detail.slice(0, 500)}`);
  }

  const result = (await response.json()) as GraphQLResponse<T>;

  if (result.errors?.length) {
    throw new Error(result.errors.map((error) => error.message).join("\n"));
  }

  if (!result.data) {
    throw new Error("WordPress returned no GraphQL data.");
  }

  return result.data;
}

/** Cached homepage content from WPGraphQL. */
export async function getWordPressHomeData(): Promise<WordPressHomeData> {
  "use cache";
  cacheLife("minutes");
  cacheTag("wordpress", "wordpress:home");

  const query = `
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

  return wordpressQuery<WordPressHomeData>(query);
}

/** Cached primary and footer menus. Assign menus to these locations in WordPress. */
export async function getWordPressNavigation(): Promise<WordPressNavigation> {
  "use cache";
  cacheLife("minutes");
  cacheTag("wordpress", "wordpress:navigation");

  const query = `
    query HeadlessWPNavigation {
      generalSettings {
        title
      }
      primaryMenu: menuItems(where: { location: PRIMARY_MENU }, first: 100) {
        nodes {
          id
          databaseId
          label
          url
          path
          target
          parentId
        }
      }
      footerMenu: menuItems(where: { location: FOOTER }, first: 100) {
        nodes {
          id
          databaseId
          label
          url
          path
          target
          parentId
        }
      }
    }
  `;

  return wordpressQuery<WordPressNavigation>(query);
}

/** Fetch content through the framework REST endpoint. This supports arbitrary public CPTs. */
export async function getWordPressContentByUri(
  uri: string
): Promise<WordPressContent | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("wordpress", `wordpress:route:${uri}`);

  if (!REST_URL) {
    throw new Error("WORDPRESS_REST_URL is missing from apps/web/.env.local");
  }

  const endpoint = new URL(`${REST_URL.replace(/\/$/, "")}/headless/v1/content`);
  endpoint.searchParams.set("uri", uri);

  const response = await fetch(endpoint, {
    headers: { Accept: "application/json" },
  });

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`Headless Core content API returned HTTP ${response.status}: ${detail.slice(0, 500)}`);
  }

  return (await response.json()) as WordPressContent;
}

/** Return discovered public post types from Headless Core. */
export async function getWordPressContentTypes() {
  "use cache";
  cacheLife("minutes");
  cacheTag("wordpress", "wordpress:content-types");

  if (!REST_URL) {
    throw new Error("WORDPRESS_REST_URL is missing from apps/web/.env.local");
  }

  const response = await fetch(`${REST_URL.replace(/\/$/, "")}/headless/v1/content-types`, {
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error(`Headless Core content-types API returned HTTP ${response.status}`);
  }

  return (await response.json()) as {
    count: number;
    contentTypes: Array<{
      name: string;
      label: string;
      singularLabel: string;
      hierarchical: boolean;
      graphqlEnabled: boolean;
      hasArchive: boolean;
    }>;
  };
}
