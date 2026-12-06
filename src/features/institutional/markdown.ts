/** Blocs Markdown utilisés par les documents publics validés. */
export interface ContentBlock {
  kind: "heading" | "paragraph" | "list" | "ordered-list" | "table" | "rule";
  level?: number;
  text?: string;
  items?: string[];
  rows?: string[][];
}

export function parseMarkdown(source: string): ContentBlock[] {
  return source
    .replace(/\r\n?/g, "\n")
    .trim()
    .split(/\n\s*\n/)
    .flatMap((part): ContentBlock[] => {
      const lines = part.split("\n");
      const heading = /^(#{1,6})\s+(.+)$/.exec(part);
      if (heading) return [{ kind: "heading", level: heading[1].length, text: heading[2].trim() }];
      if (lines.every((line) => /^[-*+]\s+/.test(line))) {
        return [{ kind: "list", items: lines.map((line) => line.replace(/^[-*+]\s+/, "")) }];
      }
      if (lines.every((line) => /^\d+[.)]\s+/.test(line))) {
        return [{ kind: "ordered-list", items: lines.map((line) => line.replace(/^\d+[.)]\s+/, "")) }];
      }
      if (/^(?:-{3,}|\*{3,}|_{3,})$/.test(part.trim())) return [{ kind: "rule" }];
      if (lines.length >= 2 && /^\|?\s*:?-{3,}/.test(lines[1])) {
        const rows = lines.filter((_, index) => index !== 1).map((line) => line.replace(/^\||\|$/g, "").split("|").map((cell) => cell.trim()));
        return [{ kind: "table", rows }];
      }
      return [{ kind: "paragraph", text: part }];
    });
}

export function normalize(value: string): string {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase().trim();
}

export function makeSections(blocks: ContentBlock[], headingLevel: number, prefix: string): { id: string; title: string; blocks: ContentBlock[] }[] {
  const sections: { id: string; title: string; blocks: ContentBlock[] }[] = [];
  let current: (typeof sections)[number] | null = null;
  for (const block of blocks) {
    if (block.kind === "heading" && block.level === headingLevel) {
      current = { id: `${prefix}-${sections.length + 1}`, title: block.text ?? "", blocks: [block] };
      sections.push(current);
    } else if (current) current.blocks.push(block);
  }
  return sections;
}
