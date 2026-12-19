
import type { WordPressContent } from "@/lib/wordpress/client";
import { ContentLayout } from "@/components/wordpress/ContentLayout";

type Props = {
  content: WordPressContent;
};

export function PageTemplate({ content }: Props) {
  return (
    <ContentLayout
      content={content}
      eyebrow="Website Page"
    />
  );
}
