"""Draw the Korean explanatory plates in the concept reader, using the bundled OFL fonts."""
from functools import lru_cache
from math import asin, atan2, cos, pi, sin, sqrt
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
SCALE = 3
WIDTH = 430
PAPER, WHITE, GRID = '#f3f4fc', '#ffffff', '#dbe0ef'
INK, MUTED = '#1e2744', '#455370'
BLUE, PALE = '#3b4cbc', '#e4e9ff'
TEAL, MINT = '#14685f', '#d4ece6'
CLAY, PEACH = '#a24732', '#ffded1'


@lru_cache
def font(size, bold):
    weight = 'Bold' if bold else 'Regular'
    return ImageFont.truetype(str(ROOT / 'tools' / 'fonts' / f'NanumGothic-{weight}.ttf'), size * SCALE)


class Plate:
    def __init__(self, height, width=WIDTH):
        self.image = Image.new('RGB', (width * SCALE, height * SCALE), PAPER)
        self.pen = ImageDraw.Draw(self.image)

    def text(self, x, y, value, size=17, color=INK, *, bold=False, anchor='mm'):
        self.pen.text((x * SCALE, y * SCALE), value, fill=color, font=font(size, bold), anchor=anchor)

    def rect(self, x0, y0, x1, y1, fill=WHITE, stroke=None, radius=0):
        box = tuple((round(v * SCALE) for v in (x0, y0, x1, y1)))
        self.pen.rounded_rectangle(box, radius=radius * SCALE, fill=fill, outline=stroke, width=SCALE)

    def dot(self, x, y, r, fill, stroke=None):
        box = tuple((round(v * SCALE) for v in (x - r, y - r, x + r, y + r)))
        self.pen.ellipse(box, fill=fill, outline=stroke, width=SCALE)

    def path(self, points, color=INK, width=2):
        coords = [(round(x * SCALE), round(y * SCALE)) for x, y in points]
        self.pen.line(coords, fill=color, width=round(width * SCALE), joint='curve')

    def arrow(self, x0, y0, x1, y1, color=BLUE, width=3, tip=7):
        angle = atan2(y1 - y0, x1 - x0)
        self.path([(x0, y0), (x1, y1)], color, width)
        arms = [(x1 - tip * cos(angle + turn), y1 - tip * sin(angle + turn)) for turn in (-pi / 5, pi / 5)]
        self.path([arms[0], (x1, y1), arms[1]], color, width)

    def cell(self, x0, y0, x1, y1, label, fill=WHITE, size=16, color=INK, border=GRID):
        self.rect(x0, y0, x1, y1, fill, border, 7)
        self.text((x0 + x1) / 2, (y0 + y1) / 2, label, size, color, bold=True)

    def export(self, slug):
        self.image.save(ROOT / 'dist' / f'learn-{slug}.webp', 'WEBP', method=6, lossless=True)


def qubit():
    p = Plate(212)
    for x, label in [(60, '준비'), (159, '하다마드'), (260, '측정'), (371, '한 번의 기록')]:
        p.text(x, 29, label, 17, bold=True)
    p.arrow(75, 80, 342, 80, MUTED, 2)
    p.dot(60, 80, 22, WHITE, GRID)
    p.text(60, 79, '0', 25, BLUE, bold=True)
    p.cell(135, 56, 183, 104, 'H', BLUE, 24, WHITE, BLUE)
    p.rect(235, 57, 285, 103, WHITE, GRID, 8)
    pts = [(260 + 17 * cos(i * pi / 50), 86 - 17 * sin(i * pi / 50)) for i in range(51)]
    p.path(pts, MUTED, 2)
    p.arrow(260, 87, 271, 72, BLUE, 2, 5)
    p.cell(345, 60, 397, 100, '1', TEAL, 24, WHITE, TEAL)
    p.rect(22, 125, 408, 194, WHITE, GRID, 10)
    p.text(41, 146, '같은 회로를 새로 준비한 8회의 기록 예', 15, MUTED, bold=True, anchor='lm')
    for i, bit in enumerate('10010111'):
        x = 47 + i * 46
        p.dot(x, 173, 10, TEAL if bit == '1' else PALE)
        p.text(x, 172, bit, 14, WHITE if bit == '1' else INK, bold=True)
    return p


def shot_intervals(width, height, compact=False):
    p = Plate(height, width)
    p.text(width / 2, 25, '반복 측정에서 관측 비율의 흔들림', 17 if compact else 19, bold=True)
    x0, x1 = ((65, 282) if compact else (93, 392))
    left, right = 0.30, 0.70

    def xpos(frequency):
        return x0 + (frequency - left) * (x1 - x0) / (right - left)

    row_y = (95, 146, 197) if compact else (87, 128, 169)
    for value in (0.3, 0.4, 0.5, 0.6, 0.7):
        x = xpos(value)
        p.path([(x, 62), (x, row_y[-1] + 15)], GRID, 1)
        p.text(x, 54, f'{value*100:g}%', 12 if compact else 14, BLUE if value == .5 else MUTED, bold=value == .5)
    for y, count in zip(row_y, (25, 100, 400)):
        p.text(x0 - 10, y, f'{count}회', 14 if compact else 16, INK, bold=True, anchor='rm')
        sd = sqrt(0.5 * (1 - 0.5) / count)
        low, high, center = xpos(.5 - sd), xpos(.5 + sd), xpos(.5)
        p.path([(low, y), (high, y)], TEAL, 5)
        for x in (low, high):
            p.path([(x, y-6), (x, y+6)], TEAL, 2)
        p.dot(center, y, 5, WHITE, TEAL)
        p.text(center, y - 15, f'±{sd*100:g}%p', 13, TEAL, bold=True)
    p.text(width/2, height - 16, '가로선은 평균에서 양쪽으로 표준편차 한 배', 13 if compact else 15, MUTED)
    return p


def shots():
    return shot_intervals(WIDTH, 218)


def superposition():
    p = Plate(218)
    p.text(124, 32, '0과 1을 반씩 섞음', 17, bold=True)
    p.text(307, 32, 'H로 준비한 플러스 상태', 16, bold=True)
    for x in (40, 223):
        p.rect(x, 54, x + 167, 192, WHITE, GRID, 10)
    for x, final in ((40, False), (223, True)):
        for i, label in enumerate(('바로 측정', '하다마드 뒤 측정')):
            y = 76 + i * 64
            p.text(x + 84, y, label, 15, MUTED, bold=True)
            p.rect(x + 12, y + 14, x + 155, y + 41, BLUE, radius=4)
            if i == 0 or not final:
                p.rect(x + 83.5, y + 14, x + 155, y + 41, TEAL, radius=4)
                p.text(x + 47, y + 27, '0', 16, WHITE, bold=True)
                p.text(x + 120, y + 27, '1', 16, WHITE, bold=True)
            else: p.text(x+84,y+27,'항상 0',16,WHITE,bold=True)
    return p


def interference():
    p = Plate(220)
    for left, opposed in [(18, False), (222, True)]:
        p.rect(left, 19, left + 190, 198, WHITE, GRID, 12)
        p.text(left + 95, 41, '두 경로의 위상차 180°' if opposed else '두 경로의 위상차 0°', 16, bold=True)
        # Contributions to the *same* final outcome 0 are drawn tip to tail.
        x = left + 35
        y = 88
        p.arrow(x, y, x + 53, y, BLUE, 5, 9)
        p.dot(x, y, 3, BLUE)
        if opposed:
            p.path([(x + 53, y + 3), (x + 53, y + 17)], GRID, 2)
            p.arrow(x + 53, y + 19, x, y + 19, CLAY, 5, 9)
            p.dot(x, y + 19, 3, CLAY)
        else: p.arrow(x+55,y,x+108,y,CLAY,5,9)
        p.text(left + 95, 133, '반대 방향 · 상쇄' if opposed else '같은 방향 · 보강', 15, MUTED, bold=True)
        p.cell(left + 15, 152, left + 175, 183, '이 검출기에서 0%' if opposed else '이 검출기에서 100%', PEACH if opposed else PALE, 15, CLAY if opposed else BLUE, None)
    return p


def basis():
    p = Plate(218)
    p.text(27, 30, '플러스 상태를 매번 새로 준비', 18, bold=True, anchor='lm')
    p.path([(85, 124), (125, 124), (125, 78), (160, 78)], MUTED, 2)
    p.path([(125, 124), (125, 169), (160, 169)], MUTED, 2)
    p.dot(61, 124, 29, BLUE)
    p.text(61, 124, '+', 36, WHITE, bold=True)
    for y, typ, bg, fg in [(78, 'Z', PALE, BLUE), (169, 'X', MINT, TEAL)]:
        p.cell(157, y - 20, 224, y + 20, typ + ' 기준', bg, 17, fg, None)
        p.arrow(228, y, 252, y, MUTED, 2, 6)
    p.cell(260, 56, 321, 99, '0', WHITE, 21)
    p.cell(336, 56, 397, 99, '1', WHITE, 21)
    p.text(290, 116, '50%', 16, MUTED)
    p.text(366, 116, '50%', 16, MUTED)
    p.cell(260, 147, 397, 188, '플러스 100%', MINT, 17, TEAL, None)
    return p


def entanglement():
    p = Plate(252)
    p.text(215, 26, '같은 기준에서 두 값이 일치할 확률', 18, bold=True)
    p.text(215, 50, 'Z에서 0과 1, X에서 +와 -를 비교', 15, MUTED)
    for left, label, x_agreement in [(19, '00·11 반반 혼합', 50), (222, '벨 플러스 상태', 100)]:
        p.rect(left, 75, left + 189, 235, WHITE, GRID, 11)
        p.text(left + 94, 97, label, 17, bold=True)
        for k, (basis_name, agreement) in enumerate([('Z 기준', 100), ('X 기준', x_agreement)]):
            y = 132 + 57 * k
            p.text(left + 17, y, basis_name, 15, MUTED, anchor='lm')
            p.text(left + 173, y, f'{agreement}%', 18, TEAL if k else BLUE, bold=True, anchor='rm')
            p.rect(left + 16, y + 15, left + 173, y + 24, PAPER, radius=4)
            p.rect(left + 16, y + 15, left + 16 + 157 * agreement / 100, y + 24, TEAL if k else BLUE, radius=4)
    return p


def search():
    p = Plate(225)
    p.text(26, 24, '후보 8개 중 표시한 한 항목을 찾을 확률', 17, bold=True, anchor='lm')
    base, top = (173, 67)
    for value in [0, 50, 100]:
        y = base - (base - top) * value / 100
        p.path([(66, y), (405, y)], GRID, 1)
        p.text(54, y, f'{value}%', 14, MUTED, anchor='rm')
    # Probabilities from ideal Grover rotations with one marked state among eight.
    theta = asin(sqrt(1 / 8))
    for k, x in enumerate([106, 189, 272, 355]):
        value = sin((2 * k + 1) * theta) ** 2
        y = base - (base - top) * value
        p.rect(x-20,y,x+20,base,BLUE if k==2 else '#899adf',radius=3)
        p.text(x, y - 13, f'{100 * value:.1f}%', 15, BLUE if k == 2 else INK, bold=True)
        p.text(x, 195, f'{k}회', 16, MUTED)
    return p


def graph_cut(width, height):
    p = Plate(height, width)
    compact = width < WIDTH
    p.text(width/2, 24, '세 점을 두 그룹에 나눌 때', 18, bold=True)
    gap = 8 if compact else 12
    panel_width = (width - 3*gap) / 2
    for idx, label in enumerate(('모두 같은 그룹', 'A만 다른 그룹')):
        left = gap + idx * (panel_width + gap)
        center = left + panel_width/2
        p.rect(left, 48, left+panel_width, 199, WHITE, GRID, 9)
        p.text(center, 66, label, 15 if compact else 17, bold=True)
        dx = 36 if compact else 49
        nodes = [(center, 95), (center-dx, 144), (center+dx, 144)]
        for a, b in ((0, 1), (0, 2), (1, 2)):
            crosses = idx == 1 and a == 0
            p.path([nodes[a], nodes[b]], CLAY if crosses else '#aab4ca', 4 if crosses else 2)
        for j, (x, y) in enumerate(nodes):
            if idx and j:
                p.rect(x-12, y-12, x+12, y+12, TEAL, None, 3)
            else:
                p.dot(x, y, 13, BLUE)
            p.text(x, y-1, 'ABC'[j], 15, WHITE, bold=True)
        p.text(center, 179, f'건너가는 선 {2*idx}개', 14 if compact else 16, CLAY if idx else MUTED, bold=True)
    p.text(width/2, height - 17, '두 그룹 사이를 잇는 선은 최대 2개', 15, MUTED)
    return p


def optimization():
    return graph_cut(WIDTH, 239)


def overlap_plate(width, height):
    p = Plate(height, width)
    compact = width < WIDTH
    p.text(width/2, 22, '기준 상태 0과의 겹침', 18, bold=True)
    p.text(width/2, 45, '화살표는 블로흐 구 위의 상태 방향', 13 if compact else 15, MUTED)
    gap = 6 if compact else 12
    panel_width = (width - 4*gap) / 3
    for idx, (label, degree, score) in enumerate((('0 상태', 0, '1'), ('플러스 상태', 90, '0.5'), ('1 상태', 180, '0'))):
        left = gap + idx * (panel_width + gap)
        cx, cy = left + panel_width/2, 121
        p.rect(left, 62, left + panel_width, height-10, WHITE, GRID, 8)
        p.text(cx, 80, label, 14 if compact else 16, bold=True)
        # Meridional section of the Bloch sphere, reference at its north pole.
        r = 23 if compact else 26
        p.dot(cx, cy, r, PAPER, GRID)
        p.path([(cx-r, cy),(cx+r, cy)], GRID, 1)
        p.path([(cx,cy-r),(cx,cy+r)], GRID, 1)
        angle = degree * pi / 180
        p.arrow(cx, cy, cx+r*sin(angle), cy-r*cos(angle), BLUE, 3, 6)
        p.dot(cx, cy, 2.5, BLUE)
        p.text(cx, 158, f'{degree}°', 14, MUTED)
        p.text(cx, height-29, f'겹침 {score}', 15 if compact else 18, TEAL, bold=True)
    return p


def kernel():
    return overlap_plate(WIDTH, 221)


def noise():
    p = Plate(215)
    p.text(27, 28, '항상 0인 신호를 읽는 판독기', 18, bold=True, anchor='lm')
    p.rect(18, 52, 195, 198, WHITE, GRID, 10)
    for r in range(10):
        for c in range(10):
            x = 40 + c * 14.7
            y = 67 + r * 12.7
            if (r, c) in [(2, 7), (8, 2)]:
                p.path([(x - 4, y - 4), (x + 4, y + 4)], CLAY, 3)
                p.path([(x - 4, y + 4), (x + 4, y - 4)], CLAY, 3)
            else:p.dot(x,y,3.2,'#6979c1')
    p.text(219, 70, '판독 오류율 2%', 18, bold=True, anchor='lm')
    for i, (count, wrong) in enumerate([(100, 2), (1000, 20)]):
        y = 108 + 46 * i
        p.text(219, y, f'{count:,}번 읽기', 15, MUTED, anchor='lm')
        p.text(406, y + 20, f'평균 {wrong}개 오류', 17, CLAY, bold=True, anchor='rm')
    return p


def place_panel(dest, source, box, x, y, width):
    # Keep wide split diagrams readable in a narrow column. Both versions use
    # the same panel artwork and values, with text still at print resolution.
    crop = source.image.crop(tuple((round(v * SCALE) for v in box)))
    h = round(crop.height * width * SCALE / crop.width)
    crop = crop.resize((width * SCALE, h), Image.Resampling.LANCZOS)
    dest.image.paste(crop, (x * SCALE, y * SCALE))
    return h / SCALE


def mobile(slug, source):
    w = 300
    panels = {
        'superposition': ([(33,13,212,199),(216,13,397,199)], 245),
        'interference': ([(11,12,215,204),(215,12,419,204)], 260),
        'entanglement': ([(13,71,214,242),(216,71,417,242)], 248),
    }
    if slug in panels:
        boxes, panel_width = panels[slug]
        heading = slug == 'entanglement'
        pad = 10
        outer = 56 if heading else pad
        total = int(outer + sum((panel_width * (b[3] - b[1]) / (b[2] - b[0]) + pad for b in boxes)))
        p = Plate(total, w)
        if heading:
            p.text(150, 17, '두 값이 일치할 확률', 17, bold=True)
            p.text(150, 39, '두 큐비트를 같은 기준에서 측정', 15, MUTED)
        y = outer
        for b in boxes:
            y += round(place_panel(p, source, b, (w - panel_width) // 2, y, panel_width)) + pad
        return p
    if slug == 'shots':
        return shot_intervals(w, 243, compact=True)
    if slug == 'qubit':
        p = Plate(187, w)
        for i, label in enumerate(('준비', '하다마드', '측정', '기록')):
            p.text(39 + i * 74, 25, label, 16, bold=True)
        p.arrow(55, 67, 245, 67, MUTED, 2)
        p.dot(39, 67, 19, WHITE, GRID)
        p.text(39, 67, '0', 21, BLUE, bold=True)
        p.cell(96, 49, 131, 85, 'H', BLUE, 19, WHITE, None)
        place_panel(p, source, (234, 56, 286, 104), 167, 48, 40)
        p.cell(242, 50, 279, 84, '1', TEAL, 20, WHITE, None)
        p.rect(10, 112, 290, 176, WHITE, GRID, 9)
        p.text(21, 130, '새로 준비한 8회의 기록 예', 14, MUTED, bold=True, anchor='lm')
        for i, bit in enumerate('10010111'):
            x = 29 + i * 34
            p.dot(x, 155, 10, TEAL if bit == '1' else PALE)
            p.text(x, 155, bit, 15, WHITE if bit == '1' else INK, bold=True)
        return p
    if slug == 'basis':
        p = Plate(235, w)
        p.text(150, 24, '플러스 상태를 매번 새로 준비', 17, bold=True)
        p.dot(150, 63, 17, BLUE)
        p.text(150, 63, '+', 22, WHITE, bold=True)
        p.path([(150, 80), (150, 94), (74, 94), (74, 109)], MUTED)
        p.path([(150, 94), (226, 94), (226, 109)], MUTED)
        for x, typ, bg, fg in [(74, 'Z', PALE, BLUE), (226, 'X', MINT, TEAL)]:
            p.cell(x - 48, 109, x + 48, 142, typ + ' 기준', bg, 16, fg, None)
            p.arrow(x, 145, x, 160, MUTED, 2, 5)
        p.cell(13, 168, 76, 205, '0', WHITE, 19)
        p.cell(79, 168, 142, 205, '1', WHITE, 19)
        p.text(44, 218, '50%', 14, MUTED)
        p.text(110, 218, '50%', 14, MUTED)
        p.cell(165, 168, 286, 205, '플러스 100%', MINT, 16, TEAL, None)
        return p
    if slug == 'search':
        p = Plate(204, w)
        p.text(13, 21, '후보 8개 중 한 정답을 읽을 확률', 16, bold=True, anchor='lm')
        base, top = (159, 62)
        for value in (0, 50, 100):
            y = base - (base - top) * value / 100
            p.path([(45, y), (287, y)], GRID, 1)
            p.text(37, y, f'{value}%', 12, MUTED, anchor='rm')
        for k, x in enumerate((71, 131, 191, 251)):
            value = sin((2 * k + 1) * asin(sqrt(1 / 8))) ** 2
            y = base - (base - top) * value
            p.rect(x-14,y,x+14,base,BLUE if k==2 else '#899adf',radius=2)
            p.text(x, y - 13, f'{100 * value:.1f}%', 14, BLUE if k == 2 else INK, bold=True)
            p.text(x, 180, f'{k}회', 15, MUTED)
        return p
    if slug == 'optimization':
        return graph_cut(w, 238)
    if slug == 'kernel':
        return overlap_plate(w, 210)
    if slug == 'noise':
        p = Plate(280, w)
        p.text(150, 21, '항상 0인 신호를 읽는 판독기', 17, bold=True)
        place_panel(p, source, (18, 52, 195, 198), 61, 43, 178)
        p.text(150, 208, '판독 오류율 2%', 17, bold=True)
        for x, n, e in [(78, '100', '2'), (222, '1,000', '20')]:
            p.text(x, 235, n + '번 읽기', 15, MUTED)
            p.text(x, 257, '평균 ' + e + '개 오류', 16, CLAY, bold=True)
        return p
    raise ValueError(slug)


if __name__ == '__main__':
    for render in (qubit, shots, superposition, interference, basis, entanglement, search, optimization, kernel, noise):
        slug = render.__name__
        wide = render()
        wide.export(slug)
        mobile(slug, wide).export(slug + '-small')
