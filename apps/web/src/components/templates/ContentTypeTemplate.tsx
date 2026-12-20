import type { WordPressContent } from "@/lib/wordpress/client";
import { HeroSection } from "@/components/sections/HeroSection";
import { IntroSection } from "@/components/sections/IntroSection";
import { ContentLayout } from "@/components/wordpress/ContentLayout";

type Props = { content: WordPressContent };

export function ContentTypeTemplate({ content }: Props) {
  const hero = content.sections?.hero;
  const intro = content.sections?.intro;
  const hasHero = Boolean(hero?.title || hero?.description || hero?.imageUrl);

  return (
    <>
      <HeroSection section={hero} />
      <IntroSection section={intro} />
      <ContentLayout
        content={content}
        eyebrow={content.typeLabel || "Website Content"}
        showTitle={!hasHero}
      />
    </>
  );
}
