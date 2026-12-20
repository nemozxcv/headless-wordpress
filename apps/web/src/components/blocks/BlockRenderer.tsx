import type { WordPressBlock } from "@/lib/wordpress/client";

function BlockHtml({ block, className = "" }: { block: WordPressBlock; className?: string }) {
  if (!block.html) return null;

  return (
    <div
      className={className}
      dangerouslySetInnerHTML={{ __html: block.html }}
    />
  );
}

function renderBlock(block: WordPressBlock, index: number) {
  const attributes = block.attributes || {};

  switch (block.name) {
    case "core/heading": {
      const levelValue = Number(attributes.level || 2);
      const level = Number.isInteger(levelValue) && levelValue >= 1 && levelValue <= 6 ? levelValue : 2;
      const headingClasses: Record<number, string> = {
        1: "text-4xl md:text-5xl",
        2: "text-3xl md:text-4xl",
        3: "text-2xl md:text-3xl",
        4: "text-xl md:text-2xl",
        5: "text-lg",
        6: "text-base",
      };

      return (
        <div key={`${block.name}-${index}`} className="my-8">
          {level === 1 ? <h1 className={`${headingClasses[level]} font-semibold tracking-tight text-white`}>{block.text}</h1> : null}
          {level === 2 ? <h2 className={`${headingClasses[level]} font-semibold tracking-tight text-white`}>{block.text}</h2> : null}
          {level === 3 ? <h3 className={`${headingClasses[level]} font-semibold tracking-tight text-white`}>{block.text}</h3> : null}
          {level === 4 ? <h4 className={`${headingClasses[level]} font-semibold tracking-tight text-white`}>{block.text}</h4> : null}
          {level === 5 ? <h5 className={`${headingClasses[level]} font-semibold tracking-tight text-white`}>{block.text}</h5> : null}
          {level === 6 ? <h6 className={`${headingClasses[level]} font-semibold tracking-tight text-white`}>{block.text}</h6> : null}
        </div>
      );
    }

    case "core/paragraph":
      return (
        <p key={`${block.name}-${index}`} className="my-5 text-base leading-8 text-zinc-300">
          {block.text}
        </p>
      );

    case "core/separator":
      return <hr key={`${block.name}-${index}`} className="my-10 border-zinc-800" />;

    case "core/spacer": {
      const heightValue = Number(attributes.height || 32);
      const height = Number.isFinite(heightValue) ? Math.min(Math.max(heightValue, 8), 240) : 32;
      return <div key={`${block.name}-${index}`} aria-hidden="true" style={{ height }} />;
    }

    default:
      return (
        <BlockHtml
          key={`${block.name}-${index}`}
          block={block}
          className="my-6 [&_a]:text-blue-400 [&_img]:h-auto [&_img]:max-w-full [&_img]:rounded-2xl [&_p]:my-4"
        />
      );
  }
}

export function BlockRenderer({ blocks }: { blocks: WordPressBlock[] }) {
  if (!blocks?.length) return null;

  return (
    <div className="wordpress-blocks">
      {blocks.map((block, index) => renderBlock(block, index))}
    </div>
  );
}
