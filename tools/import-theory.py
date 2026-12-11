"""Import the CSGT 2025 question bank from its two published PDF documents."""

import argparse
import json
import re
import unicodedata
from collections import defaultdict
from pathlib import Path

import pdfplumber
import pypdfium2

QUESTION = re.compile(r"^Câu\s+(\d+)\s*[.:–-]\s*(.*)$", re.I)
OPTION = re.compile(r"^([1-4])\s*[.)]\s*(.*)$")
ROOT = Path(__file__).resolve().parents[1]
FIGURES = ROOT / "public/theory/csgt-2025"


def tidy(parts):
    text = unicodedata.normalize("NFC", " ".join(parts))
    return re.sub(r"\s+([.,;:!?])", r"\1", re.sub(r"\s+", " ", text)).strip()


def question_records(path):
    questions = []
    current = None
    with pdfplumber.open(path) as pdf:
        for page in pdf.pages[4:]:
            number = page.page_number
            headings = False
            marks = [rect for rect in page.rects if 0.25 < rect["height"] < 1.8]
            events = [(row["top"], "text", row) for row in page.extract_text_lines()]
            events += [(picture["top"], "image", picture) for picture in page.images]
            for _, kind, item in sorted(events, key=lambda event: event[0]):
                if kind == "image":
                    current["figures"][number].append(tuple(item[key] for key in ("x0", "top", "x1", "bottom")))
                    continue
                text = item["text"].strip()
                if item["top"] < 53 and text.isdecimal():
                    continue
                if text.startswith("CHƯƠNG "):
                    headings = True
                match = QUESTION.match(text)
                if match:
                    headings = False
                    current = dict(id=int(match[1]), page=number, prompt=[match[2]], options=[], figures=defaultdict(list))
                    questions.append(current)
                elif not headings:
                    add_line(current, number, text, item, marks)
    return questions


def add_line(question, page, text, row, marks):
    options = question["options"]
    # Question 352 prints three options side by side on a single baseline.
    if question["id"] == 352 and OPTION.match(text):
        groups = [[]]
        for char in row["chars"]:
            if groups[-1] and char["x0"] - groups[-1][-1]["x1"] > 32:
                groups.append([])
            groups[-1].append(char)
        for group in groups:
            option_text = "".join((" " if i and char["x0"] - group[i - 1]["x1"] > 2 else "") + char["text"]
                                  for i, char in enumerate(group))
            record_option(options, OPTION.match(option_text), group[0]["x0"], group[-1]["x1"], row, marks)
        return
    option = OPTION.match(text)
    if option:
        record_option(options, option, row["x0"], row["x1"], row, marks)
    elif question["id"] == 362 and text == "1 2":
        # These two labels sit beneath the adjacent embedded sign images.
        question["figures"][page].append(tuple(row[key] for key in ("x0", "top", "x1", "bottom")))
    elif options:
        options[-1]["parts"].append(text)
    else:
        question["prompt"].append(text)


def record_option(options, match, left, right, row, marks):
    underline = any(abs(rect["bottom"] - (row["bottom"] - .8)) < 1.2
                    and rect["x0"] < right and rect["x1"] > left for rect in marks)
    assert int(match[1]) == len(options) + 1, row["text"]
    options.append(dict(parts=[match[2]], correct=underline))


def critical_ids(path):
    with pdfplumber.open(path) as pdf:
        rows = pdf.pages[-1].extract_text().splitlines()
    ids = {int(number) for row in rows if re.fullmatch(r"[\d ]+", row) for number in row.split()}
    assert len(ids) == 60 and ids <= set(range(1, 601))
    return ids


def save_bank(records, critical, pdf_path):
    assert [question["id"] for question in records] == list(range(1, 601))
    assert sum(bool(question["figures"]) for question in records) == 318
    FIGURES.mkdir(parents=True, exist_ok=True)
    bank = []
    with pypdfium2.PdfDocument(pdf_path) as pdf:
        page_image = None
        rendered_number = None
        scale = 1.75
        for record in records:
            ident = record["id"]
            options = record["options"]
            answers = [i for i, option in enumerate(options) if option["correct"]]
            assert 2 <= len(options) <= 4 and len(answers) == 1, record
            question = dict(id=ident, page=record["page"], prompt=tidy(record["prompt"]),
                            options=[tidy(option["parts"]) for option in options], answer=answers[0])
            if ident in critical:
                question["critical"] = True
            for number, boxes in record["figures"].items():
                assert len(record["figures"]) == 1, record
                if rendered_number != number:
                    page_image = pdf[number - 1].render(scale=scale).to_pil().convert("RGB")
                    rendered_number = number
                left = max(0, min(box[0] for box in boxes) - 2)
                top = max(0, min(box[1] for box in boxes) - 1)
                right = max(box[2] for box in boxes) + 2
                bottom = max(box[3] for box in boxes) + 1
                crop = page_image.crop(tuple(round(value * scale) for value in (left, top, right, bottom)))
                crop.save(FIGURES / f"{ident}.webp", format="WEBP", quality=90, method=5)
                question["figure"] = True
            bank.append(question)
    data = ",\n".join(json.dumps(question, ensure_ascii=False) for question in bank)
    (ROOT / "src/theory/questions-2025.json").write_text(f"[\n{data}\n]\n", encoding="utf-8")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("questions_pdf", type=Path)
    parser.add_argument("circular_pdf", type=Path)
    arguments = parser.parse_args()
    save_bank(question_records(arguments.questions_pdf), critical_ids(arguments.circular_pdf), arguments.questions_pdf)
