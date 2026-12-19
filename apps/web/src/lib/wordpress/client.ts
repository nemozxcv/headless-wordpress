
import { cache } from "react";

const GRAPHQL_URL = process.env.WORDPRESS_GRAPHQL_URL;

export type RendererMode =
  | "react"
  | "gutenberg"
  | "elementor";

export type WordPressContentType =
  | "Page"
  | "Post"
  | "Project";

export type WordPressContent = {
  __typename: WordPressContentType;
  id: string;
  title: string;
  uri: string;
  content: string | null;
  excerpt: string | null;
  date: string | null;
  modified: string | null;
  headlessRenderer: RendererMode | null;
};

type GraphQLError = {
  message: string;
};

type GraphQLResponse<T> = {
  data?: T;
  errors?: GraphQLError[];
};

export async function wordpressQuery<T>(
  query: string,
  variables: Record<string, unknown> = {}
): Promise<T> {
  if (!GRAPHQL_URL) {
    throw new Error(
      "WORDPRESS_GRAPHQL_URL is missing from .env.local"
    );
  }

  let response: Response;

  try {
    response = await fetch(GRAPHQL_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        query,
        variables,
      }),
      cache: "no-store",
    });
  } catch (error) {
    throw new Error(
      `Cannot connect to WordPress: ${
        error instanceof Error ? error.message : "Unknown error"
      }`
    );
  }

  if (!response.ok) {
    throw new Error(
      `WordPress GraphQL returned HTTP ${response.status}`
    );
  }

  const result =
    (await response.json()) as GraphQLResponse<T>;

  if (result.errors?.length) {
    throw new Error(
      result.errors.map((error) => error.message).join("\n")
    );
  }

  if (!result.data) {
    throw new Error("WordPress returned no GraphQL data.");
  }

  return result.data;
}

/**
 * Fetch a WordPress page, post or project by URI.
 */
export const getWordPressContentByUri = cache(
  async (uri: string): Promise<WordPressContent | null> => {
    const query = `
      query GetWordPressContent($uri: String!) {
        nodeByUri(uri: $uri) {
          __typename

          ... on Page {
            id
            title
            uri
            content
            excerpt
            date
            modified
            headlessRenderer
          }

          ... on Post {
            id
            title
            uri
            content
            excerpt
            date
            modified
            headlessRenderer
          }

          ... on Project {
            id
            title
            uri
            content
            excerpt
            date
            modified
            headlessRenderer
          }
        }
      }
    `;

    const data = await wordpressQuery<{
      nodeByUri: WordPressContent | null;
    }>(query, { uri });

    return data.nodeByUri;
  }
);
