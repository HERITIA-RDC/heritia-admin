"""Vérifie la conservation des paragraphes source et la parité des traductions.

Usage : python scripts/verify-admin-documents.py <dossier-des-six-docx>
"""

import json
import re
import sys
from pathlib import Path

from importlib.util import module_from_spec, spec_from_file_location

root = Path(__file__).resolve().parents[1]
spec = spec_from_file_location("import_docs", root / "scripts" / "import-admin-documents.py")
module = module_from_spec(spec)
spec.loader.exec_module(module)


def markdown_paragraphs(path: Path) -> list[str]:
    content = path.read_text(encoding="utf-8").strip()
    values = []
    for block in re.split(r"\n\s*\n", content):
        if block.startswith("- "):
            values.extend(re.sub(r"^- ", "", line) for line in block.splitlines())
        else:
            values.append(re.sub(r"^#{1,4} ", "", block))
    return values


def faq_paragraphs(path: Path) -> list[str]:
    faq = json.loads(path.read_text(encoding="utf-8"))
    values = [faq["title"], faq["intro"]]
    for category in faq["categories"]:
        values.append(category["title"])
        for question in category["questions"]:
            values.extend([question["question"], *question["answer"]])
    return values


def heading_counts(path: Path) -> tuple[int, int]:
    text = path.read_text(encoding="utf-8")
    return len(re.findall(r"^## ", text, re.M)), len(re.findall(r"^### ", text, re.M))


source = Path(sys.argv[1]) if len(sys.argv) > 1 else None
if source is None or not source.is_dir():
    raise SystemExit(__doc__)
for filename, target in module.SOURCES.items():
    original, _ = module.paragraphs(source / filename)
    fr_path = root / "src" / "content" / "fr" / target
    en_path = root / "src" / "content" / "en" / target
    if target.endswith(".json"):
        source_faq = module.faq(original)
        original = [re.sub(r"^\d{2}\. ", "", value) for value in original]
        actual = faq_paragraphs(fr_path)
        translated = faq_paragraphs(en_path)
        actual_faq = json.loads(fr_path.read_text(encoding="utf-8"))
        english_faq = json.loads(en_path.read_text(encoding="utf-8"))
        assert len(source_faq["categories"]) == len(actual_faq["categories"]) == len(english_faq["categories"]) == 21
        assert [c["id"] for c in actual_faq["categories"]] == [c["id"] for c in english_faq["categories"]]
        assert sum(len(c["questions"]) for c in actual_faq["categories"]) == 139
    else:
        actual = markdown_paragraphs(fr_path)
        translated = markdown_paragraphs(en_path)
    assert original == actual, f"Paragraphe français manquant ou modifié : {target}"
    assert len(original) == len(translated), f"Nombre de paragraphes anglais différent : {target}: {len(original)} vs {len(translated)}"
    if target == "documentation.md":
        assert heading_counts(fr_path) == heading_counts(en_path) == (7, 29)
    if target == "terms.md":
        assert heading_counts(fr_path)[0] == heading_counts(en_path)[0] == 29
    if target == "privacy.md":
        assert heading_counts(fr_path)[0] == heading_counts(en_path)[0] == 27
    print(f"OK {target}: {len(original)} paragraphes, français exact, anglais aligné")
