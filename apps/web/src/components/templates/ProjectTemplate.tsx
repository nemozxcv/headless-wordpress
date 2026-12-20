import type { WordPressContent } from "@/lib/wordpress/client";
import { HeroSection } from "@/components/sections/HeroSection";
import { ContentLayout } from "@/components/wordpress/ContentLayout";

type Props = { content: WordPressContent };

export function ProjectTemplate({ content }: Props) {
  const hero = content.sections?.hero;
  const hasHero = Boolean(hero?.title || hero?.description || hero?.imageUrl);

  return (
    <>
      <HeroSection section={hero} />
      <ContentLayout
        content={content}
        eyebrow="Portfolio / Project"
        showTitle={!hasHero}
      />
    </>
  );
}
