
import type { WordPressContent } from "@/lib/wordpress/client";
import { ContentLayout } from "@/components/wordpress/ContentLayout";

type Props = {
  content: WordPressContent;
};

export function PostTemplate({ content }: Props) {
  const publishedDate = content.date
    ? new Date(content.date).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : null;

  return (
    <ContentLayout
      content={content}
      eyebrow="Journal / Blog"
    >
      {publishedDate && (
        <p className="mt-10 text-xs text-zinc-500">
          Published on {publishedDate}
        </p>
      )}
    </ContentLayout>
  );
}
