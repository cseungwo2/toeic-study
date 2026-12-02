# -*- coding: utf-8 -*-
# 사용: python md2docx.py part1.md [part2.md ...]
# 바탕화면 워드 파일이 있으면 끝에 새 쪽으로 이어 붙이고, 없으면 새로 만든다.
import os, re, sys
from docx import Document
from docx.shared import Pt, Cm
from docx.oxml.ns import qn
from docx.oxml import OxmlElement

FONT = "맑은 고딕"
OUT = os.path.join(os.path.expanduser("~"), "Desktop", "토익 문법 정리 (서아쌤 6시간).docx")
SIZE = {1: 18, 2: 14, 3: 12}


def runs(p, text, size=10, bold=False):
    for i, part in enumerate(re.split(r"\*\*", text)):
        if not part:
            continue
        r = p.add_run(part)
        r.font.name = FONT
        r._element.get_or_add_rPr().get_or_add_rFonts().set(qn("w:eastAsia"), FONT)
        r.font.size = Pt(size)
        r.bold = bold or i % 2 == 1


def para(doc, text, size=10, bold=False, indent=0, before=0):
    p = doc.add_paragraph()
    f = p.paragraph_format
    f.space_after, f.space_before = Pt(2), Pt(before)
    f.left_indent = Cm(indent)
    runs(p, text, size, bold)


def table(doc, rows):
    t = doc.add_table(rows=len(rows), cols=len(rows[0]))
    t.style = "Table Grid"
    for i, row in enumerate(rows):
        for j, v in enumerate(row):
            c = t.cell(i, j)
            c.paragraphs[0].paragraph_format.space_after = Pt(0)
            runs(c.paragraphs[0], v, 10, i == 0)
            if i == 0:
                shd = OxmlElement("w:shd")
                for k, val in (("val", "clear"), ("color", "auto"), ("fill", "D9D9D9")):
                    shd.set(qn("w:" + k), val)
                c._element.get_or_add_tcPr().append(shd)
    para(doc, "", 4)


def add(doc, path):
    buf = []
    for line in open(path, encoding="utf-8").read().splitlines() + [""]:
        if line.startswith("|"):
            cells = [c.strip() for c in line.strip().strip("|").split("|")]
            if not all(re.fullmatch(r":?-+:?", c) for c in cells):
                buf.append(cells)
            continue
        if buf:
            table(doc, buf)
            buf = []
        m = re.match(r"(#{1,3}) (.*)", line)
        if m:
            n = len(m.group(1))
            para(doc, m.group(2), SIZE[n], True, before=0 if n == 1 else 8)
        elif line.startswith("  - "):
            para(doc, "- " + line[4:], indent=1.0)
        elif line.startswith("- "):
            para(doc, "• " + line[2:], indent=0.4)
        elif line.strip():
            para(doc, line.strip())


if os.path.exists(OUT):
    doc = Document(OUT)
    first = False
else:
    doc = Document()
    sec = doc.sections[0]
    sec.page_width, sec.page_height = Cm(21.0), Cm(29.7)
    for side in ("left_margin", "right_margin", "top_margin", "bottom_margin"):
        setattr(sec, side, Cm(1.8))
    first = True
for path in sys.argv[1:]:
    if not first:
        doc.add_page_break()
    first = False
    add(doc, path)
doc.save(OUT)
print("saved", len(doc.paragraphs), len(doc.tables))
