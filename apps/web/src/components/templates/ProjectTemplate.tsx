
import type { WordPressContent } from "@/lib/wordpress/client";
import { ContentLayout } from "@/components/wordpress/ContentLayout";

type Props = {
  content: WordPressContent;
};

export function ProjectTemplate({ content }: Props) {
  return (
    <ContentLayout
      content={content}
      eyebrow="Portfolio / Project"
    >
      <div className="mt-12 rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
        <p className="text-sm text-zinc-400">
          Project URL
        </p>

        <p className="mt-2 break-all text-blue-400">
          {content.uri}
        </p>
      </div>
    </ContentLayout>
  );
}
