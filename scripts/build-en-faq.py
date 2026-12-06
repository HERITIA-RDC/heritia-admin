"""Construit le JSON FAQ anglais depuis les paragraphes traduits alignés."""

import json
from pathlib import Path

root = Path(__file__).resolve().parents[1] / "src" / "content"
source = json.loads((root / "fr" / "faq.json").read_text(encoding="utf-8"))
translation_lines = (root / "en" / "faq-lines.txt").read_text(encoding="utf-8").splitlines()
translated = []
for expected, line in enumerate(translation_lines):
    number, separator, text = line.partition(" ")
    if not separator or int(number) != expected or not text:
        raise ValueError(f"Ligne anglaise manquante ou désordonnée : {expected}")
    translated.append(text)

index = 0
source["title"] = translated[index]
index += 1
source["intro"] = translated[index]
index += 1
for category in source["categories"]:
    category["title"] = translated[index]
    index += 1
    for question in category["questions"]:
        question["question"] = translated[index]
        index += 1
        question["answer"] = translated[index:index + len(question["answer"])]
        index += len(question["answer"])

if index != len(translated):
    raise ValueError(f"{index} paragraphes attendus, {len(translated)} traductions")
(root / "en" / "faq.json").write_text(json.dumps(source, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print(f"FAQ anglaise : {len(source['categories'])} catégories, {index} paragraphes")
