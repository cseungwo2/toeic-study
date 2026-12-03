import os
import sys

from docx import Document
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Pt, RGBColor

FONT = "맑은 고딕"
NAVY = RGBColor(0x1F, 0x2A, 0x6B)
RED = RGBColor(0xC0, 0x39, 0x2B)
GRAY = RGBColor(0x55, 0x55, 0x55)

doc = Document()
for s in doc.sections:
    s.left_margin = s.right_margin = Cm(2)
    s.top_margin = s.bottom_margin = Cm(1.8)


def set_font(run, size=10.5, bold=False, color=None, italic=False):
    run.font.name = FONT
    run._element.rPr.rFonts.set(qn("w:eastAsia"), FONT)
    run.font.size = Pt(size)
    run.font.bold = bold
    run.font.italic = italic
    if color is not None:
        run.font.color.rgb = color


def para(text="", size=10.5, bold=False, color=None, align=None, after=4, before=0):
    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(after)
    p.paragraph_format.space_before = Pt(before)
    if align:
        p.alignment = align
    if text:
        set_font(p.add_run(text), size, bold, color)
    return p


def rich(parts, after=4, indent=0):
    """parts: list of (text, style) where style in '', 'b', 'r', 'g'"""
    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(after)
    if indent:
        p.paragraph_format.left_indent = Cm(indent)
    for text, style in parts:
        r = p.add_run(text)
        if style == "b":
            set_font(r, bold=True)
        elif style == "r":
            set_font(r, bold=True, color=RED)
        elif style == "g":
            set_font(r, size=9.5, color=GRAY)
        else:
            set_font(r)
    return p


def part_title(text):
    para(text, size=18, bold=True, color=NAVY, after=8, before=6)


def h(text):
    para(text, size=13, bold=True, color=NAVY, after=5, before=12)


def bullet(parts):
    if isinstance(parts, str):
        parts = [(parts, "")]
    return rich([("•  ", "")] + parts, after=2, indent=0.4)


def shade(cell, hex_color):
    tcPr = cell._element.get_or_add_tcPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:val"), "clear")
    shd.set(qn("w:color"), "auto")
    shd.set(qn("w:fill"), hex_color)
    tcPr.append(shd)


def table(headers, rows, widths=None, first_col_bold=True, first_col_shade=True):
    t = doc.add_table(rows=0, cols=len(rows[0]) if rows else len(headers))
    t.style = "Table Grid"
    t.alignment = WD_TABLE_ALIGNMENT.CENTER
    if headers:
        cells = t.add_row().cells
        for i, text in enumerate(headers):
            cells[i].text = ""
            set_font(cells[i].paragraphs[0].add_run(text), size=10, bold=True)
            cells[i].paragraphs[0].alignment = WD_ALIGN_PARAGRAPH.CENTER
            shade(cells[i], "D9E2F3")
    for row in rows:
        cells = t.add_row().cells
        for i, text in enumerate(row):
            cells[i].text = ""
            lines = text.split("\n")
            for li, line in enumerate(lines):
                p = cells[i].paragraphs[0] if li == 0 else cells[i].add_paragraph()
                p.paragraph_format.space_after = Pt(0)
                set_font(p.add_run(line), size=10, bold=(i == 0 and first_col_bold))
            if i == 0 and first_col_shade:
                shade(cells[i], "EEF2FA")
    if widths:
        for row in t.rows:
            for i, w in enumerate(widths):
                row.cells[i].width = Cm(w)
    para("", after=2)
    return t


def banner(text):
    p = para(text, size=12, bold=True, color=RGBColor(0xFF, 0xFF, 0xFF), after=6, before=8)
    pPr = p._element.get_or_add_pPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:val"), "clear")
    shd.set(qn("w:color"), "auto")
    shd.set(qn("w:fill"), "1F2A6B")
    pPr.append(shd)


def auto_widths(headers, rows, total=17.0):
    n = len(headers)
    lens = []
    for i in range(n):
        longest = len(headers[i])
        for r in rows:
            for line in str(r[i]).split("\n"):
                # 한글은 폭이 넓으므로 가중
                w = sum(2 if ord(ch) > 0x2E80 else 1 for ch in line)
                longest = max(longest, w)
        lens.append(min(max(longest, 8), 60))
    s = float(sum(lens))
    return [max(2.2, total * x / s) for x in lens]


def render_notes(path):
    import io
    import json
    data = json.load(io.open(path, encoding="utf-8-sig"))
    for n, sec in enumerate(data["sections"], 1):
        import re
        title = re.sub(r"^\s*\d+\s*[.)]\s*", "", str(sec["heading"]))
        h(f"{n}. {title}")
        for b in sec.get("blocks", []):
            kind = b.get("type")
            if kind == "table" and b.get("rows"):
                headers = [str(x) for x in b["headers"]]
                rows = [[str(c) for c in r] + [""] * (len(headers) - len(r)) for r in b["rows"]]
                rows = [r[: len(headers)] for r in rows]
                table(headers, rows, widths=auto_widths(headers, rows))
            elif kind == "bullets":
                for item in b.get("items", []):
                    bullet(str(item))
                para("", after=2)
            elif kind == "para" and b.get("text"):
                para(str(b["text"]), after=5)


NOTES = sys.argv[2]

# ───────────────────────── 제목 ─────────────────────────
para("토익 문법 정리", size=22, bold=True, color=NAVY,
     align=WD_ALIGN_PARAGRAPH.CENTER, after=2)
para("PART 5 & 6  |  교재 표 · 필기 + 서아쌤 토익 문법 강의(6시간) 챕터별 정리", size=10.5, color=GRAY,
     align=WD_ALIGN_PARAGRAPH.CENTER, after=6)
table(
    ["PART", "내용", "출처"],
    [
        ["1", "명사 · 대명사", "교재 + 강의"],
        ["2", "수일치 · 능동/수동 · 시제", "강의"],
        ["3", "형용사 · 부사", "교재 + 강의"],
        ["4", "전치사 · 등위접속사 · 부사절 접속사", "강의"],
        ["5", "명사절 접속사 · 형용사절 접속사", "강의"],
        ["6", "접속부사 · 전접부 총정리", "강의"],
        ["7", "to부정사 · 동명사 · 분사", "강의"],
        ["8", "분사구문 · 비교구문", "강의"],
    ],
    widths=[2.0, 10.5, 4.5],
)
doc.add_page_break()

# ═════════════════════════ PART 1 명사 ═════════════════════════
part_title("PART 1. 명사 · 대명사")
banner("  A. 교재 정리")

h("1. 명사 자리는 무조건 주 · 목 · 보")
table(
    ["자리", "예문"],
    [
        ["주어", "The department supervisor evaluates performance."],
        ["목적어 (동사 뒤)", "The application provides information about transportation."],
        ["목적어 (전치사 뒤)", "The theater reduced ticket prices for local residents."],
        ["보어 (주로 be동사 뒤)", "The Barston Group is a manufacturer of mobile phones.\n바스턴 그룹은 휴대폰 제조업체이다."],
    ],
    widths=[4.2, 12.8],
)

h("2. 한눈에 알아보는 명사 자리")
table(
    ["형태", "예시 1", "예시 2"],
    [
        ["관사(a/an/the) + 명사", "an applicant 지원자", "the decision 결정"],
        ["소유격(one's) + 명사", "your participation 당신의 참여", "his retirement 그의 은퇴"],
        ["형용사 + 명사", "a qualified applicant 자격을 갖춘 지원자", "his right decision 그의 올바른 결정"],
    ],
    widths=[4.6, 6.6, 5.8],
)
bullet([("소유격: ", "b"), ("my, our, your, his, her, its, their", "")])
bullet([("순서: ", "b"), ("관사/소유격 + 형용사 + 명사", "")])
bullet([("예문: ", "b"), ("Our ", ""), ("team", "r"), (" will launch a new ", ""), ("campaign", "r"),
        (" soon.  우리 팀은 곧 새로운 캠페인을 시작할 것이다.", "g")])

h("3. 명사 자리 공식 (암기)")
table(
    ["공식", "구조", "예시"],
    [
        ["관 · 명 · 전", "관사 + [명사] + 전치사", "the price of an item\nthe importance of safety"],
        ["전 · 명 · 전", "전치사 + [명사] + 전치사", "for information about transportation\nwithout permission from the manager"],
        ["명 · 명", "명사 + [명사] (복합명사)", "safety regulations\nsales representative"],
        ["관 · 부 · 형 · 명", "관사 + 부사 + 형용사 + [명사]", "a highly qualified applicant"],
        ["소 · 부 · 형 · 명", "소유격 + 부사 + 형용사 + [명사]", "your very kind assistance"],
    ],
    widths=[3.4, 6.0, 7.6],
)

h("4. 명사의 형태 (끝말)")
table(
    ["끝말", "예시 1", "예시 2", "예시 3"],
    [
        ["-tion, -sion", "location 지점, 위치", "revision 수정", "division 부서"],
        ["-ment", "employment 고용", "equipment 장비", "requirement (자격) 요건"],
        ["-ship, -sm", "membership 회원 (자격)", "readership 독자층, 독자 수", "tourism 관광업"],
        ["-ance, -ence", "appliance 가전제품", "importance 중요성", "experience 경력"],
        ["-al, -ty", "approval 승인", "rental 임대", "safety 안전"],
        ["-ness", "awareness 인식", "effectiveness 효과, 유효성", "willingness 의향"],
        ["-er, -or, -ant, -ent\n(주로 사람 명사)", "recruiter 채용 담당자\nconsultant 상담가",
         "supplier 공급업체, 공급업자\nparticipant 참가자", "author 작가\nresident 거주자, 주민"],
    ],
    widths=[3.6, 4.4, 4.8, 4.2],
)
bullet([("주의: ", "r"), ("-al, -ant, -ent는 형용사 끝말이기도 함 (regional, significant, efficient). "
                        "끝말만 보지 말고 자리로 확인.", "")])

h("5. 복합명사 (명사 + 명사 → 한 덩어리로 암기)")
table(
    None,
    [
        ["job openings 일자리 공석", "assembly line 조립 라인", "staff assembly 직원 총회"],
        ["customer satisfaction 고객 만족", "benefits package 복리 후생 제도", "expiration date 만기일"],
        ["sales representative 영업 사원", "safety regulations 안전 규정", "warranty certificate 품질 보증서"],
    ],
    widths=[5.8, 5.8, 5.4],
    first_col_bold=False,
    first_col_shade=False,
)
bullet([("We observe strict ", ""), ("safety regulations", "r"), (".  우리는 엄격한 안전 규정을 준수한다.", "g")])
bullet([("Starletic, Inc. has posted ", ""), ("job openings", "r"),
        (" on its Web site.  스타레틱 사는 자사 웹사이트에 채용 공고를 냈다.", "g")])

h("6. 가산명사와 불가산명사")
table(
    ["구분", "형태", "예시 1", "예시 2", "예시 3"],
    [
        ["가산명사", "단수형 (a/an 필요)", "a customer 고객", "a price 가격", "an item 물건"],
        ["가산명사", "복수형 (a/an 불가)", "customers 고객들", "prices 가격들", "items 물건들"],
        ["불가산명사", "항상 단수 취급\n(a/an X, 복수형 X)", "information 정보", "access 접근", "merchandise 상품"],
    ],
    widths=[2.6, 4.0, 3.6, 3.2, 3.6],
)
bullet([("A customer", "r"), (" asked me ", ""), ("the price", "r"), (" of ", ""), ("an item", "r"),
        (".  한 고객이 나에게 어떤 물건의 가격을 물었다.", "g")])
rich([("→ 단수 가산명사는 관사 없이 못 씀: Customer (X) / price (X) / item (X)", "")], after=2, indent=1.0)
bullet([("A variety of ", ""), ("merchandise", "r"), (" is on sale now.  다양한 상품이 지금 할인 판매 중이다.", "g")])
rich([("→ 불가산명사: a merchandise (X) / merchandises (X)", "")], after=2, indent=1.0)
bullet([("복수 가산명사는 a 없이 씀: ", "b"), ("We are offering special ", ""), ("discounts", "r"),
        (" on the opening day.", "")])

h("7. 혼동하기 쉬운 가산명사 vs 불가산명사")
table(
    ["가산명사", "불가산명사", "불가산명사", "불가산명사"],
    [
        ["a fund / funds 자금", "funding 자금 조달", "staffing 직원 채용", "planning 계획"],
        ["a permit / permits 허가증", "permission 허가", "furniture 가구", "baggage 수화물"],
        ["a product / products 제품", "merchandise 상품", "equipment 장비", "information 정보"],
        ["a benefit / benefits 혜택", "assistance 도움, 지원", "advice 충고", "support 지지"],
        ["a discount / discounts 할인", "damage 손해", "expertise 전문성", "access 이용, 접근"],
    ],
    widths=[4.8, 4.2, 4.0, 4.0],
)

h("8. 대명사 수일치")
table(
    ["표현", "동사", "예문"],
    [
        ["This / That (+ 단수명사)", "단수동사", "This product is on sale.\nThat is our main office."],
        ["These / Those (+ 복수명사)", "복수동사", "These products are on sale.\nThose are our new items."],
        ["Those who ~ (~하는 사람들)", "복수동사", "Those who wish to attend are required to register."],
        ["Anyone who ~ (~하는 누구든지)", "단수동사", "Anyone who wishes to attend is required to register."],
    ],
    widths=[5.4, 2.4, 9.2],
)
bullet([("who 뒤 동사도 같이 맞춤: ", "b"), ("Those who ", ""), ("wish", "r"), (" / Anyone who ", ""), ("wishes", "r")])

h("9. CHECK UP (명사)")
table(
    ["문제", "정답", "이유"],
    [
        ["The department [supervisor / supervise] evaluates performance.", "supervisor", "주어 자리 (명·명)"],
        ["The application provides [inform / information] about transportation.", "information", "동사 뒤 목적어"],
        ["We appreciate your kind [assist / assistance] regarding the issue.", "assistance", "소유격 + 형용사 + 명사"],
        ["Ms. Keegan is awaiting a quick [respond / response] from the office.", "response", "관사 + 형용사 + 명사"],
        ["... reduced ticket prices for local [residents / residential].", "residents", "전치사 + 형용사 + 명사"],
        ["Cardona Inn will close its downtown [locate / location] next month.", "location", "소유격 + 형용사 + 명사"],
        ["Just present this coupon to a sales [representation / representative] ...", "representative", "복합명사 (영업 사원)"],
        ["Customers can download a new warranty [certify / certificate] ...", "certificate", "복합명사 (품질 보증서)"],
        ["As a member, you will have [access / accesses] to the database.", "access", "불가산명사"],
        ["The festival has attracted [tourist / tourists] from across the country.", "tourists", "가산명사, 관사 없음 → 복수"],
        ["The logo may not be used without [permit / permission].", "permission", "관사 없음 → 불가산"],
        ["We are offering special [discounts / discount] on the opening day.", "discounts", "가산명사, 관사 없음 → 복수"],
    ],
    widths=[10.4, 2.8, 3.8],
    first_col_bold=False,
    first_col_shade=False,
)

banner("  B. 강의 정리")
render_notes(os.path.join(NOTES, "notes_ch1.json"))
doc.add_page_break()

part_title("PART 2. 수일치 · 능동/수동 · 시제")
render_notes(os.path.join(NOTES, "notes_ch2.json"))
doc.add_page_break()

# ═════════════════════════ PART 3 형용사 ═════════════════════════
part_title("PART 3. 형용사 · 부사")
banner("  A. 교재 정리")

h("1. 형용사 자리 공식 (암기)")
table(
    ["공식", "구조", "예시"],
    [
        ["관 · 부 · 형 · 명", "관사 + 부사 + [형용사] + 명사", "a highly qualified applicant"],
        ["소 · 부 · 형 · 명", "소유격 + 부사 + [형용사] + 명사", "their extremely helpful staff"],
    ],
    widths=[3.4, 6.4, 7.2],
)
para("빈칸 위치별 정답 품사", bold=True, after=3)
table(
    ["빈칸 위치", "정답 품사", "예시"],
    [
        ["관사/소유격 + ____ + 명사", "형용사", "an introductory workshop"],
        ["관사/소유격 + ____ + 형용사 + 명사", "부사", "a highly qualified applicant"],
        ["관사/소유격 + (부사) + 형용사 + ____", "명사", "a quick response"],
    ],
    widths=[7.0, 2.8, 7.2],
)

h("2. 2형식 동사 + 형용사 (주격 보어)")
rich([("be,  become,  remain,  seem,  stay", "r"), ("   + 형용사", "b")], after=4)
table(
    ["동사", "예문"],
    [
        ["be", "The new system is efficient."],
        ["become", "The service became available last month."],
        ["remain", "Prices remain stable."],
        ["seem", "The plan seems reasonable."],
        ["stay", "The store will stay open until 10 P.M."],
    ],
    widths=[3.2, 13.8],
)
bullet([("주의: ", "r"), ("보어 자리에 부사는 못 옴 — remain stably (X) → remain stable (O)", "")])

h("3. 5형식 동사 + 목적어 + 형용사 (목적격 보어)")
rich([("keep,  find,  consider,  make,  leave", "r"), ("   + 목적어 + 형용사", "b")], after=4)
table(
    ["동사", "예문"],
    [
        ["make", "We make our services available for online customers."],
        ["keep", "Please keep your receipt safe."],
        ["find", "Customers found the guide helpful."],
        ["consider", "The manager considered the proposal acceptable."],
        ["leave", "Please leave the door open."],
    ],
    widths=[3.2, 13.8],
)
bullet([("목적어 뒤 빈칸 → 형용사 (부사 X): ", "b"), ("make it possibly (X) → make it possible (O)", "")])

h("4. 형용사의 형태 (끝말)")
table(
    ["끝말", "예시 1", "예시 2", "예시 3"],
    [
        ["-able / -ible", "affordable (가격이) 적당한", "considerable 상당한", "accessible 접근할 수 있는"],
        ["-ant / -ent", "significant 상당한", "relevant 관련 있는", "efficient 효율적인"],
        ["-tive / -sive", "informative 유익한", "productive 생산적인", "extensive 폭넓은"],
        ["-ful / -ous", "helpful 도움이 되는", "useful 유용한", "various 다양한"],
        ["-al", "regional 지역의", "additional 추가적인", "operational 작동하는"],
        ["-ry", "complimentary 무료의", "introductory 입문용의", "supplementary 보충의"],
        ["명사 + -y / -ly", "lengthy 너무 긴", "timely 시기적절한", "friendly 친절한"],
    ],
    widths=[3.4, 4.8, 4.4, 4.4],
)
bullet([("주의: ", "r"), ("-ly로 끝나도 '명사 + ly'는 형용사 (friendly, timely, costly). "
                        "'형용사 + ly'가 부사 (quickly, highly).", "")])
bullet([("주의: ", "r"), ("-al, -ant, -ent는 명사일 때도 있음 (approval, rental, consultant, resident).", "")])

h("5. CHECK UP (형용사)")
table(
    ["문제", "정답", "이유"],
    [
        ["The program begins with an [introductory / introduction] workshop.", "introductory", "관사 + 형용사 + 명사"],
        ["Dr. Westin donated a [significance / significant] amount of money ...", "significant", "관사 + 형용사 + 명사"],
    ],
    widths=[10.4, 2.8, 3.8],
    first_col_bold=False,
    first_col_shade=False,
)

banner("  B. 강의 정리")
render_notes(os.path.join(NOTES, "notes_ch3.json"))

for num, title in [
    (4, "전치사 · 등위접속사 · 부사절 접속사"),
    (5, "명사절 접속사 · 형용사절 접속사"),
    (6, "접속부사 · 전접부 총정리"),
    (7, "to부정사 · 동명사 · 분사"),
    (8, "분사구문 · 비교구문"),
]:
    doc.add_page_break()
    part_title(f"PART {num}. {title}")
    render_notes(os.path.join(NOTES, f"notes_ch{num}.json"))

out = sys.argv[1]
doc.save(out)
print("saved:", out, os.path.getsize(out), "bytes")
