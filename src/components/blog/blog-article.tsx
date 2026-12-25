type BlogArticleProps = {
  content: string;
};

type Block =
  | { type: "heading"; text: string; level: 2 | 3 | 4; id: string }
  | { type: "paragraph"; text: string }
  | { type: "list"; items: string[] }
  | { type: "product"; slug: string };

function parseMarkdown(content: string): Block[] {
  const blocks: Block[] = [];
  const counts = new Map<string, number>();
  const lines = content.split("\n").map((line) => line.trim());
  let buffer: string[] = [];
  let listBuffer: string[] = [];

  const flushParagraph = () => {
    if (buffer.length) {
      blocks.push({ type: "paragraph", text: buffer.join(" ") });
      buffer = [];
    }
  };

  const flushList = () => {
    if (listBuffer.length) {
      blocks.push({ type: "list", items: listBuffer });
      listBuffer = [];
    }
  };

  for (const line of lines) {
    if (!line.length) {
      flushParagraph();
      flushList();
      continue;
    }

    const headingMatch = line.match(/^(#{2,4})\s+(.+)$/);
    if (headingMatch) {
      flushParagraph();
      flushList();
      const text = headingMatch[2].trim();
      const base = text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "") || "section";
      const count = counts.get(base) ?? 0; counts.set(base, count + 1);
      blocks.push({ type: "heading", text, level: headingMatch[1].length as 2 | 3 | 4, id: `${base}${count ? `-${count + 1}` : ""}` });
      continue;
    }

    const productMatch = line.match(/^\[product-card:([^\]]+)\]$/);
    if (productMatch) {
      flushParagraph(); flushList(); blocks.push({ type: "product", slug: productMatch[1].trim() }); continue;
    }

    if (line.startsWith("- ")) {
      flushParagraph();
      listBuffer.push(line.replace("- ", ""));
      continue;
    }

    if (line.startsWith("* ")) {
      flushParagraph();
      listBuffer.push(line.replace("* ", ""));
      continue;
    }

    buffer.push(line);
  }

  flushParagraph();
  flushList();

  return blocks;
}

export function BlogArticle({ content, products = [] }: BlogArticleProps & { products?: Array<{ id: string; slug: string; name: string; imageUrl: string | null; price: unknown; stock: number; brand: { name: string }; category: { name: string }; promotion?: unknown; carMappings?: unknown[] }> }) {
  const blocks = parseMarkdown(content);

  return (
    <article className="flex flex-col gap-6 text-[#475467] leading-8">
      {blocks.map((block, index) => {
        if (block.type === "product") {
          const product = products.find((item) => item.slug === block.slug);
          return product ? <div key={`${block.type}-${index}`} className="my-2 max-w-sm"><ProductCard product={product as never} /></div> : null;
        }
        if (block.type === "heading") {
          const Heading = `h${block.level}` as "h2" | "h3" | "h4";
          return <Heading id={block.id} key={`${block.type}-${index}`} className={block.level === 2 ? "text-2xl font-extrabold text-[#171B23]" : "text-xl font-extrabold text-[#171B23]"}>{block.text}</Heading>;
        }

        if (block.type === "list") {
          return (
            <ul key={`${block.type}-${index}`} className="list-disc space-y-2 pr-6 text-[#475467]">
              {block.items.map((item, itemIndex) => (
                <li key={itemIndex}>{item}</li>
              ))}
            </ul>
          );
        }

        return (
          <p key={`${block.type}-${index}`} className="text-base leading-8">
            {block.text}
          </p>
        );
      })}
    </article>
  );
}
import { ProductCard } from "@/components/product/product-card";
