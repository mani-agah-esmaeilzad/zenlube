export type ArticleHeading = { id: string; text: string; level: 2 | 3 | 4 };

export function extractArticleHeadings(content: string): ArticleHeading[] {
  const counts = new Map<string, number>();
  return content.split(/\r?\n/).flatMap((line) => {
    const match = line.trim().match(/^(#{2,4})\s+(.+)$/);
    if (!match) return [];
    const text = match[2].trim();
    const base = text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "") || "section";
    const count = counts.get(base) ?? 0; counts.set(base, count + 1);
    return [{ id: `${base}${count ? `-${count + 1}` : ""}`, text, level: match[1].length as 2 | 3 | 4 }];
  });
}

export function calculateReadingMinutes(content: string, wordsPerMinute = 220) {
  const words = content.replace(/[#*_`>-]/g, " ").trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / Math.max(80, wordsPerMinute)));
}
