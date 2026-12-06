"""Importe les paragraphes validés des DOCX dans les contenus français.

Usage : python scripts/import-admin-documents.py <dossier-des-six-docx>
Les fichiers source restent intacts. Le script ne traduit pas leur contenu.
"""

from __future__ import annotations

import json
import re
import sys
import unicodedata
import zipfile
from pathlib import Path
from xml.etree import ElementTree as ET


ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "src" / "content" / "fr"
NS = {"w": "http://schemas.openxmlformats.org/wordprocessingml/2006/main"}

SOURCES = {
    "À propos de HERITIA Admin.docx": "about.md",
    "Notre mission.docx": "mission.md",
    "Documentation HERITIA Admin.docx": "documentation.md",
    "Conditions générales d'utilisation.docx": "terms.md",
    "Politique de confidentialité de HERITIA Admin.docx": "privacy.md",
    "Questions fréquemment posées.docx": "faq.json",
}

ABOUT_HEADINGS = {
    "Qui sommes-nous ?", "Pourquoi HERITIA Admin ?",
    "À qui s'adresse HERITIA Admin ?", "Un environnement de collaboration",
    "Notre écosystème", "Notre vision",
}
MISSION_HEADINGS = {"Nos valeurs", "Notre engagement"}
MISSION_VALUES = {
    "Authenticité", "Responsabilité", "Collaboration", "Transmission",
    "Intégrité", "Respect", "Innovation",
}


def paragraphs(path: Path) -> tuple[list[str], list[bool]]:
    with zipfile.ZipFile(path) as archive:
        document = ET.fromstring(archive.read("word/document.xml"))
    body = document.find("w:body", NS)
    if body is None:
        raise ValueError(f"Corps absent : {path}")
    result: list[str] = []
    list_flags: list[bool] = []
    for paragraph in body.iterfind(".//w:p", NS):
        pieces: list[str] = []
        for node in paragraph.iter():
            kind = node.tag.rsplit("}", 1)[-1]
            if kind == "t":
                pieces.append(node.text or "")
            elif kind == "tab":
                pieces.append("\t")
            elif kind in {"br", "cr"}:
                pieces.append("\n")
        value = "".join(pieces).strip()
        if value:
            result.append(value)
            list_flags.append(paragraph.find("w:pPr/w:numPr", NS) is not None)
    return result, list_flags


def heading_level(name: str, value: str, index: int) -> int:
    if index == 0:
        return 1
    if name == "about.md" and value in ABOUT_HEADINGS:
        return 2
    if name == "mission.md":
        if value in MISSION_HEADINGS or re.match(r"^0[1-6]\. ", value):
            return 2
        if value in MISSION_VALUES:
            return 3
    if name == "documentation.md":
        if value.startswith("Partie "):
            return 2
        if re.match(r"^Chapitre \d+\. ", value):
            return 3
        if value in {"Inscription", "Vérification"}:
            return 4
    if name == "terms.md" and re.match(r"^Article \d+\. ", value):
        return 2
    if name == "privacy.md" and re.match(r"^\d+\. ", value):
        return 2
    return 0


def markdown(name: str, values: list[str], list_flags: list[bool]) -> str:
    lines = []
    for index, value in enumerate(values):
        level = heading_level(name, value, index)
        rendered = f"{'#' * level} {value}" if level else f"- {value}" if list_flags[index] else value
        separator = "\n" if list_flags[index] and index > 0 and list_flags[index - 1] else "\n\n"
        lines.append((separator if index else "") + rendered)
    return "".join(lines) + "\n"


def slug(value: str) -> str:
    folded = unicodedata.normalize("NFD", value)
    plain = "".join(char for char in folded if unicodedata.category(char) != "Mn")
    return re.sub(r"-+", "-", re.sub(r"[^a-z0-9]+", "-", plain.lower())).strip("-")


def faq(values: list[str]) -> dict:
    categories: list[dict] = []
    category: dict | None = None
    question: dict | None = None
    for value in values[2:]:
        if re.match(r"^\d{2}\. ", value):
            number, title = value.split(". ", 1)
            category = {"id": f"category-{number}", "title": title, "questions": []}
            categories.append(category)
            question = None
        elif value.endswith("?"):
            if category is None:
                raise ValueError(f"Question hors catégorie : {value}")
            question = {
                "id": f"{category['id']}-{len(category['questions']) + 1:02d}",
                "question": value,
                "answer": [],
            }
            category["questions"].append(question)
        elif question is None:
            raise ValueError(f"Réponse sans question : {value}")
        else:
            question["answer"].append(value)
    return {"title": values[0], "intro": values[1], "categories": categories}


def main() -> None:
    source = Path(sys.argv[1]) if len(sys.argv) > 1 else None
    if source is None or not source.is_dir():
        raise SystemExit(__doc__)
    OUT.mkdir(parents=True, exist_ok=True)
    for filename, target in SOURCES.items():
        values, list_flags = paragraphs(source / filename)
        content = json.dumps(faq(values), ensure_ascii=False, indent=2) + "\n" if target.endswith(".json") else markdown(target, values, list_flags)
        (OUT / target).write_text(content, encoding="utf-8")
        print(f"{target}: {len(values)} paragraphes")


if __name__ == "__main__":
    main()
