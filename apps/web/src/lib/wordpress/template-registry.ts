import { createElement, type ReactNode } from "react";
import type { WordPressContent, WordPressContentType } from "@/lib/wordpress/client";
import { PageTemplate } from "@/components/templates/PageTemplate";
import { PostTemplate } from "@/components/templates/PostTemplate";
import { ProjectTemplate } from "@/components/templates/ProjectTemplate";

type TemplateRenderer = (content: WordPressContent) => ReactNode;

// Store render functions rather than dynamically creating component types.
const templateRegistry: Record<WordPressContentType, TemplateRenderer> = {
  Page: (content) => createElement(PageTemplate, { content }),
  Post: (content) => createElement(PostTemplate, { content }),
  Project: (content) => createElement(ProjectTemplate, { content }),
};

export function renderWordPressContent(content: WordPressContent): ReactNode {
  return templateRegistry[content.__typename](content);
}
