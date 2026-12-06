import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { parseMarkdown, makeSections } from "../src/features/institutional/markdown.ts";

const root = fileURLToPath(new URL("../src/content/", import.meta.url));
const read = (language, name) => readFileSync(`${root}${language}/${name}`, "utf8");

test("le Markdown Windows produit de vrais titres et conserve les blocs", () => {
  const blocks = parseMarkdown("# Titre\r\n\r\n## Section\r\n\r\n- Un\r\n- Deux\r\n\r\n1. Premier\r\n2. Second\r\n\r\n| A | B |\r\n| --- | --- |\r\n| 1 | 2 |\r\n\r\n---");
  assert.deepEqual(blocks.map((block) => block.kind), ["heading", "heading", "list", "ordered-list", "table", "rule"]);
  assert.equal(blocks[0].text, "Titre");
  assert.equal(blocks[1].text, "Section");
  assert.deepEqual(blocks[2].items, ["Un", "Deux"]);
});

test("les six documents conservent leur structure dans les deux langues", () => {
  for (const language of ["fr", "en"]) {
    for (const name of ["about", "mission", "documentation", "terms", "privacy"]) {
      const blocks = parseMarkdown(read(language, `${name}.md`));
      assert.equal(blocks[0].kind, "heading", `${language}/${name}`);
      assert.equal(blocks[0].level, 1, `${language}/${name}`);
      assert.ok(!blocks[0].text.startsWith("#"), `${language}/${name}`);
    }
    const documentation = parseMarkdown(read(language, "documentation.md"));
    const parts = documentation.filter((block) => block.kind === "heading" && block.level === 2);
    const chapters = makeSections(documentation, 3, "chapter");
    assert.equal(parts.length, 7);
    assert.equal(chapters.length, 29);
    assert.ok(chapters.every((chapter) => chapter.blocks.some((block) => block.kind === "paragraph")));
    chapters.forEach((chapter, index) => assert.match(chapter.title, new RegExp(`^(?:Chapitre|Chapter) ${index + 1}\\.`)));
    assert.equal(makeSections(parseMarkdown(read(language, "terms.md")), 2, "terms").length, 29);
    assert.equal(makeSections(parseMarkdown(read(language, "privacy.md")), 2, "privacy").length, 27);
    const faq = JSON.parse(read(language, "faq.json"));
    assert.equal(faq.categories.length, 21);
    assert.equal(faq.categories.reduce((sum, category) => sum + category.questions.length, 0), 139);
  }
});

test("les identifiants de la FAQ restent stables en changeant de langue", () => {
  const french = JSON.parse(read("fr", "faq.json"));
  const english = JSON.parse(read("en", "faq.json"));
  assert.deepEqual(
    french.categories.map((category) => [category.id, ...category.questions.map((question) => question.id)]),
    english.categories.map((category) => [category.id, ...category.questions.map((question) => question.id)]),
  );
});
