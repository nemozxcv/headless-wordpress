
import type { ComponentType } from "react";

import type {
  WordPressContent,
  WordPressContentType,
} from "@/lib/wordpress/client";

import { PageTemplate } from "@/components/templates/PageTemplate";
import { PostTemplate } from "@/components/templates/PostTemplate";
import { ProjectTemplate } from "@/components/templates/ProjectTemplate";

type TemplateProps = {
  content: WordPressContent;
};

const templateRegistry: Record<
  WordPressContentType,
  ComponentType<TemplateProps>
> = {
  Page: PageTemplate,
  Post: PostTemplate,
  Project: ProjectTemplate,
};

export function getWordPressTemplate(
  type: WordPressContentType
) {
  return templateRegistry[type] ?? PageTemplate;
}
