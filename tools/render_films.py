"""Rebuild Q-play's animated diagrams and covers, using recorded Korean narration.

Run `python tools/render_films.py` to reuse audio already in the tracked MP4s,
or pass --audio-dir with WAVs from narrate_films.py to replace the narration.
Requires Python, Pillow, NumPy and ffmpeg/ffprobe. The bundled NanumGothic
Regular and Bold faces are from https://github.com/google/fonts/tree/main/ofl/nanumgothic
and licensed under the SIL Open Font License (tools/fonts/OFL.txt).
The tracked media, artwork and film-scenes.json supply all inputs.
"""
import argparse
import itertools
import json
import math
import os
import re
import subprocess
import tempfile
import wave
from concurrent.futures import ProcessPoolExecutor
from functools import lru_cache
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageOps

TOOLS = Path(__file__).resolve().parent
DIST = TOOLS.parent / 'dist'
MEDIA = DIST / 'media'
SCENES = json.loads((TOOLS / 'film-scenes.json').read_text(encoding='utf-8'))

# All scene geometry is in the original 960 × 540 composition. Rasterize the
# coordinates and glyphs directly at 720p to keep thin strokes in small players.
WIDTH, HEIGHT, FPS = 1280, 720, 15
SCALE = WIDTH / 960

WHITE = '#F6F5FF'
INK = '#172348'
DIM = '#D0D9EF'
RULE = '#465783'
PUR = '#B8A9FF'
COLD = '#8DB9FF'
HOT = '#FFB594'
FILL = '#242F55'
ON = '#424E86'

TOPIC_NAMES = dict(intro='개념 안내', qubit='큐비트 실험대', dna='유전형 데이터 복원 실험', seed='씨앗 한 봉지', weather='기상관측소 지도', bloom='벚꽃의 개화 달력', frost='일주일의 영하 확률', path='팬게놈의 갈림길', maize='옥수수 시험지 고르기', polar='편광 선글라스', led='LED 색과 밝기', camera='스마트폰 야간 카메라', solar='태양전지와 빛의 색')

FONT_REGULAR = TOOLS / 'fonts' / 'NanumGothic-Regular.ttf'
FONT_BOLD = TOOLS / 'fonts' / 'NanumGothic-Bold.ttf'


def px(value):
    return round(value * SCALE)


def bounds(box):
    return tuple(px(v) for v in box)


@lru_cache(180)
def font(size, bold):
    return ImageFont.truetype(FONT_BOLD if bold else FONT_REGULAR, size)


@lru_cache(2000)
def stamp(text, size, color, bold, max_width):
    face = font(px(size), bold)
    left, top, right, bottom = face.getbbox(text)
    if max_width and right - left > px(max_width):
        size = max(1, int(px(size) * px(max_width) / (right - left)))
        face = font(size, bold)
        left, top, right, bottom = face.getbbox(text)
    glyph = Image.new('RGBA', (max(1, right - left + 2), max(1, bottom - top + 2)))
    ImageDraw.Draw(glyph).text((1 - left, 1 - top), text, font=face, fill=color)
    return glyph


def label(canvas, x, y, s, size=24, c=WHITE, b=False, anchor='lc', max_width=None):
    glyph = stamp(str(s), size, c, b, max_width)
    x, y = px(x), px(y)
    w, h = glyph.size
    if anchor[0] == 'c':
        x -= w / 2
    if anchor[0] == 'r':
        x -= w
    if anchor[1] == 'c':
        y -= h / 2
    pos = (round(x), round(y))
    if canvas.mode == 'RGBA':
        # Composite once with straight alpha so Korean stroke edges aren't faded twice.
        canvas.alpha_composite(glyph, pos)
    else:
        canvas.paste(glyph, pos, glyph)


def rounded_rect(draw, box, r, fill, outline=None, n=1):
    draw.rounded_rectangle(bounds(box), px(r), fill, outline, px(n))


def circle(draw, x, y, r, fill, outline=None, w=1):
    draw.ellipse(bounds((x-r, y-r, x+r, y+r)), fill, outline, px(w))


def line(draw, xy, c=RULE, w=2):
    draw.line([bounds(point) for point in xy], fill=c, width=px(w), joint='curve')


def clamp(x):
    return min(1, max(0, x))

def ease(t):
    t = clamp(t)
    return t * t * (3 - 2 * t)

def progress(p, s=1):
    return ease(p * s)

def point(draw, x, y, t, c=HOT):
    circle(draw, x, y, 14 + 3 * math.sin(t * 5), None, c, 2)
    circle(draw, x, y, 6, c)

@lru_cache(20)
def background_pixels(k):
    photo = Image.open(DIST / (('qplay-hero' if k == 'intro' else k) + '.webp')).convert('RGB')
    side_width = px(555)
    side = ImageOps.fit(photo, (side_width, HEIGHT), centering=(0.83 if k == 'intro' else 0.49, 0.47))
    data = np.asarray(side, dtype=float)
    canvas = np.zeros((HEIGHT, WIDTH, 3))
    x = np.linspace(0, 1, WIDTH)[None, :]
    y = np.linspace(0, 1, HEIGHT)[:, None]
    blend = np.exp(-(((x - 0.79) / 0.5) ** 2 + ((y - 0.42) / 0.7) ** 2))[:, :, None]
    canvas[:] = np.array([16, 20, 44]) + (np.array([32, 44, 86]) - np.array([16, 20, 44])) * blend
    dx = np.arange(side_width)[None, :] / side_width
    dy = np.arange(HEIGHT)[:, None] / HEIGHT
    photo_opacity = 0.91 * np.clip((1.03 - dx) / 0.7, 0, 1) ** 1.4
    photo_opacity = photo_opacity * (0.16 + 0.84 * np.sin(np.pi * np.clip((dy - 0.02) / 1.0, 0, 1)) ** 0.75)
    data = data * 0.84 + np.array([10, 12, 28]) * 0.16
    canvas[:, :side_width] = canvas[:, :side_width] * (1 - photo_opacity[:, :, None]) + data * photo_opacity[:, :, None]
    bottom_shade = np.clip((y - 0.72) / 0.24, 0, 1) ** 1.2 * 0.61
    canvas = canvas * (1 - bottom_shade[:, :, None]) + np.array([11, 14, 30]) * bottom_shade[:, :, None]
    canvas = Image.fromarray(canvas.astype('uint8'))
    draw = ImageDraw.Draw(canvas)
    label(canvas, 41, 42, 'Q-play', 30, WHITE, True)
    line(draw, [(146, 30), (146, 54)], RULE, 2)
    label(canvas, 163, 43, TOPIC_NAMES[k], 24, DIM)
    return canvas.tobytes()

def new_canvas(k):
    return Image.frombytes('RGB', (WIDTH, HEIGHT), background_pixels(k))

def draw_scene_heading(canvas, draw, k, idx, t):
    label(canvas, 40, 102, SCENES[k]['cues'][idx]['heading'], 40, WHITE, True, max_width=880)
    cnt = len(SCENES[k]['cues'])
    w = 19
    start = 919 - cnt * 25
    for i in range(cnt):
        rounded_rect(draw, (start + i * 25, 41, start + i * 25 + w, 45), 2, PUR if i <= idx else RULE)

def small_label(canvas, x, y, text, color=DIM, size=27, max_width=None):
    label(canvas, x, y, text, size, color, True, 'cc', max_width)

def annotation(canvas, text, y=167):
    label(canvas, 380, y, text, 25, DIM, False, max_width=545)

def probability_bar(canvas, x, y, name, prob, t, col, detail, width=250):
    draw = ImageDraw.Draw(canvas)
    label(canvas, x, y, name, 27, WHITE, True)
    label(canvas, x + width, y, detail, 28, col, True, 'rc')
    rounded_rect(draw, (x, y + 19, x + width, y + 30), 5, RULE)
    if prob > 0:
        end = x + width * prob
        rounded_rect(draw, (x, y + 19, end, y + 30), 5, col)
        if t < 1:
            circle(draw, min(end, x + width * prob * t), y + 24.5, 3, WHITE)

def card(canvas, x, y, w, h, text, active=False, accent=PUR, sz=28, sub=None):
    draw = ImageDraw.Draw(canvas)
    rounded_rect(draw, (x, y, x + w, y + h), 10, ON if active else FILL, accent if active else RULE, 3 if active else 1)
    label(canvas, x + w / 2, y + h * (0.35 if sub else 0.5), text, sz + 5, WHITE if active else DIM, True, 'cc', w - 8)
    if sub:
        label(canvas, x + w / 2, y + h * 0.74, sub, 23, accent if active else DIM, False, 'cc', w - 8)

def draw_wave(canvas, x, y, w, h, p, phase, col, amp=1):
    draw = ImageDraw.Draw(canvas)
    line(draw, [(x, y), (x + w, y)], RULE, 1)
    pts = [(x + u, y - math.sin(u / w * math.pi * 3 + phase) * h * amp) for u in range(0, round(w * max(0.02, p)) + 1, 2)]
    if len(pts) > 1:
        line(draw, pts, col, 4)

def qubit_sphere(canvas, x, y, r, t):
    draw = ImageDraw.Draw(canvas)
    circle(draw, x, y, r, FILL, PUR, 3)
    draw.ellipse(bounds((x - r, y - r * 0.31, x + r, y + r * 0.31)), outline=RULE, width=px(2))
    draw.arc(bounds((x - r * 0.59, y - r, x + r * 0.59, y + r)), 93, 281, COLD, px(2))
    a = -1.1 + 0.13 * math.sin(t * 3)
    ex = x + math.cos(a) * r * 0.87
    ey = y + math.sin(a) * r * 0.87
    line(draw, [(x, y), (ex, ey)], COLD, 4)
    circle(draw, ex, ey, 6, COLD)
    circle(draw, x, y, 3, DIM)

def coin(canvas, x, y, r, t):
    draw = ImageDraw.Draw(canvas)
    rw = r * (0.75 + 0.25 * math.cos(t * 3))
    draw.ellipse(bounds((x - rw, y - r, x + rw, y + r)), fill='#705064', outline=HOT, width=px(4))
    draw.ellipse(bounds((x - rw + 7, y - r + 7, x + rw - 7, y + r - 7)), outline='#D99987', width=px(2))
    label(canvas, x, y, '앞', 26, WHITE, True, 'cc')

def intro(canvas, i, p, t):
    draw = ImageDraw.Draw(canvas)
    reveal = progress(p, 2.1)
    if i == 0:
        coin(canvas, 498, 254, 53, t)
        qubit_sphere(canvas, 775, 254, 55, t)
        small_label(canvas, 497, 349, '동전 · 앞 또는 뒤', HOT)
        small_label(canvas, 775, 349, '큐비트 · 0 또는 1', COLD)
    elif i == 1 or i == 4:
        if i == 1:
            for j in range(10):
                x = 392 + j * 53
                v = [1, 0, 1, 1, 0, 0, 1, 0, 0, 1][j]
                rr = j <= math.floor(10 * reveal)
                card(canvas, x, 225, 44, 62, str(v) if rr else '·', rr and v == 1, PUR if v else COLD, 28)
            annotation(canvas, '같은 상태를 새로 준비해 한 번씩 측정')
        else:
            qubit_sphere(canvas, 475, 253, 43, t)
            line(draw, [(532, 252), (843, 252)], RULE, 3)
            for j, (x, lab) in enumerate([(570, '준비'), (687, '되감기'), (809, '측정')]):
                circle(draw, x, 252, 10, COLD if reveal >= j / 3 else RULE)
                small_label(canvas, x, 304, lab, WHITE, size=33)
            point(draw, 544 + 285 * reveal, 252, t, PUR)
    elif i == 2:
        for j, (y, c, phase) in enumerate([(221, PUR, 0), (319, COLD, math.pi)]):
            small_label(canvas, 433, y, '성분 ' + str(j + 1), c)
            draw_wave(canvas, 497, y, 368, 24, reveal, phase + 0.25 * math.sin(t), c)
    else:
        for j, (phase, y, c, tag) in enumerate([(0, 223, PUR, '보강'), (math.pi, 323, COLD, '상쇄')]):
            label(canvas, 405, y, tag, 28, c, True)
            draw_wave(canvas, 479, y - 11, 126, 8, 1, 0, PUR)
            draw_wave(canvas, 479, y + 11, 126, 8, 1, phase, COLD)
            label(canvas, 649, y, '›', 28, DIM, True, 'cc')
            draw_wave(canvas, 691, y, 184, 30, reveal, 0, c, 1 if j == 0 else 0)

SCRIPTS = json.loads((TOOLS / 'film-narration.json').read_text(encoding='utf-8'))


def lab_illustration(canvas, lab, stage, t):
    """A small schematic of the physical quantity or research sample."""
    draw = ImageDraw.Draw(canvas)
    x0, y0 = 51, 184
    rounded_rect(draw, (x0, y0, 305, 366), 16, '#16203FCF', '#727B9C', 1)
    label(canvas, x0+16, y0+19, {
        'qubit':'위상과 판독', 'dna':'네 표지 · 가운데 두 칸', 'seed':'세 봉지의 변이', 'weather':'관측망 후보',
        'bloom':'기후가 닮은 해', 'frost':'일주일의 저온', 'path':'여덟 DNA 경로', 'maize':'두 시험밭의 조합',
        'polar':'빛과 두 기준', 'led':'색의 대역', 'camera':'검출된 광자', 'solar':'광자와 밴드갭'
    }[lab],18,DIM,True,max_width=210)
    if lab=='qubit':
        qubit_sphere(canvas,132,282,45,t)
        draw_wave(canvas,188,284,86,18,1,math.sin(t)*.5 if stage==2 else 0,PUR)
    elif lab=='dna':
        for row, seq in enumerate(['G ? ? A','G G T A']):
            for j, letter in enumerate(seq.split()):
                x,y=74+j*55,238+row*56
                rounded_rect(draw,(x,y,x+42,y+39),6,ON if letter=='?' else FILL,PUR if letter=='?' else RULE,2)
                label(canvas,x+21,y+19,letter,22,WHITE,True,'cc')
    elif lab=='seed':
        for j in range(3):
            x=73+72*j
            rounded_rect(draw,(x,243,x+61,326),8,FILL,(COLD,PUR,HOT)[j],2)
            line(draw,[(x+7,254),(x+54,254)],RULE,2)
            for n in range(4):
                dx,dy=(n%2)*17,(n//2)*20
                draw.ellipse(bounds((x+11+dx,264+dy,x+23+dx,281+dy)),fill=(PUR,HOT,COLD,PUR)[(n+j)%4])
    elif lab in ('weather','maize','bloom'):
        for xx in (87,125,163,201,239,277):
            line(draw,[(xx,235),(xx,329)],'#354366',1)
        for yy in (240,267,294,321):
            line(draw,[(78,yy),(278,yy)],'#354366',1)
        coords=[(96,294),(146,252),(191,302),(251,265)]
        if lab=='bloom':
            coords.extend([(172,270),(119,276),(226,306),(243,243)])
        if lab=='maize':
            for i,(xx,yy) in enumerate(coords):
                rounded_rect(draw,(xx-10,yy-8,xx+10,yy+8),2,COLD if i%3==0 else FILL,COLD if i%3==0 else DIM,2)
        else:
            for i,(xx,yy) in enumerate(coords):
                circle(draw,xx,yy,6,COLD if i%3 else HOT)
            if lab=='bloom':
                circle(draw,180,279,19,None,PUR,2)
                line(draw,[(175,279),(185,279)],WHITE,2)
                line(draw,[(180,274),(180,284)],WHITE,2)
    elif lab=='frost':
        line(draw,[(70,280),(283,280)],COLD,2)
        pts=[(76,260),(109,241),(143,269),(176,296),(210,304),(242,270),(276,252)]
        line(draw,pts,DIM,2)
        for xx,yy in pts: circle(draw,xx,yy,5,PUR if yy>280 else HOT)
        label(canvas,80,322,'0 °C',16,COLD,True)
    elif lab=='path':
        prev=[(76,285)]
        for c in range(1,4):
            next_nodes=[]
            count=2**c
            for j in range(count):
                q=(76+c*62,235+((j+.5)/count)*95)
                line(draw,[prev[j//2],q],PUR if j==0 else RULE,3 if j==0 else 2)
                circle(draw,*q,4,PUR if j==0 else DIM)
                next_nodes.append(q)
            prev=next_nodes
    elif lab=='polar':
        for j in range(2):
            xx=125+102*j
            circle(draw,xx,283,40,FILL,COLD if j==0 else PUR,2)
            for d in range(-30,31,10):
                r=math.sqrt(35**2-d**2)
                segment=[(xx+d,283-r),(xx+d,283+r)] if j==0 else [(xx-r,283+d),(xx+r,283+d)]
                line(draw,segment,COLD if j==0 else PUR,2)
    elif lab=='led':
        axis=320
        line(draw,[(76,axis),(278,axis)],DIM,2)
        colors=['#7F8FF1','#86ACF5','#83C8C1','#B3D198','#E7CB91','#EAA888','#EC8A93']
        for j,col in enumerate(colors):
            x=79+j*27
            h=(36,49,58,65,58,49,36)[j]
            rounded_rect(draw,(x,axis-h,x+17,axis-2),3,col)
        line(draw,[(238,236),(264,236),(264,242)],HOT,2)
    elif lab=='camera':
        for yy in range(4):
            for xx in range(7):
                x,y=80+29*xx,238+24*yy
                bright=(xx,yy) in ((1,2),(3,1),(4,3),(5,1))
                rounded_rect(draw,(x,y,x+22,y+18),3,PUR if bright else FILL, COLD if bright else RULE)
    elif lab=='solar':
        for j in range(4):
            x=106+48*j
            line(draw,[(x,233),(x,260 if j%2 else 287)],HOT if j%2 else COLD,3)
            circle(draw,x,247+3*math.sin(t*1.4+j),4,HOT if j%2 else COLD)
        rounded_rect(draw,(80,267,274,285),4,'#735B87',PUR,2)
        rounded_rect(draw,(80,294,274,318),4,'#334F76',COLD,2)


def method_card(canvas, x, y, w, h, item, color):
    draw=ImageDraw.Draw(canvas)
    rounded_rect(draw,(x,y,x+w,y+h),10,FILL,RULE,1)
    rounded_rect(draw,(x+6,y+9,x+10,y+h-9),2,color)
    label(canvas,x+23,y+h*.35,item[0],24,color,True,max_width=w-38)
    label(canvas,x+23,y+h*.70,item[1],24,WHITE,True,max_width=w-38)


def comparison(canvas, lab, stage, fraction, seconds):
    visual = SCRIPTS[lab]['scenes'][stage]['visual']
    draw = ImageDraw.Draw(canvas)
    lab_illustration(canvas,lab,stage,seconds)
    label(canvas,342,171,visual['note'],26,DIM,True,max_width=574)
    if visual['kind'] == 'matrix':
        # Keep the numerical columns on one scale and out of the subtitle area.
        columns, rows = visual['columns'], visual['rows']
        if len(columns) not in (2, 3) or not 1 <= len(rows) <= 3 or any(len(row) != len(columns) for row in rows):
            raise ValueError(f'Invalid comparison table for {lab}, scene {stage + 1}')
        edges = [343, 641, 913] if len(columns) == 2 else [343, 537, 723, 913]
        for row_index, row in enumerate([columns, *rows]):
            y = 213 + row_index * 44
            if row_index:
                line(draw, [(343,y-22),(913,y-22)], RULE, 1)
            for i, value in enumerate(row):
                color = (DIM if row_index == 0 else WHITE if i == 0 else COLD if i == 1 else PUR)
                align = 'lc' if i == 0 else 'cc'
                x = edges[i] + 5 if i == 0 else (edges[i]+edges[i+1])/2
                label(canvas, x, y, value, 22 if row_index == 0 else 29, color, True,
                      align, edges[i+1]-edges[i]-13)
        return
    left, right = visual['left'], visual['right']
    if visual['kind']=='bars':
        for y, item, color in ((225,left,COLD),(307,right,PUR)):
            label(canvas,346,y,item[0],25,WHITE,True,max_width=380)
            label(canvas,914,y,item[1],31,color,True,'rc',170)
            rounded_rect(draw,(346,y+24,914,y+35),5,RULE)
            if item[2]:
                end=346+568*item[2]/visual['ceiling']*ease(fraction*4+.35)
                rounded_rect(draw,(346,y+24,end,y+35),5,color)
            else:
                circle(draw,346,y+29.5,5,color)
    elif visual['kind']=='fork':
        # Both branches start from the same input marker.
        center=628
        circle(draw,center,208,6,WHITE)
        for x, color, item in ((343,COLD,left),(636,PUR,right)):
            mid=x+137
            line(draw,[(center,213),(center,228),(mid,228),(mid,247)],color,2)
            circle(draw,mid,247,4,color)
            method_card(canvas,x,255,278,91,item,color)
    else:
        method_card(canvas,343,214,570,61,left,COLD)
        method_card(canvas,343,293,570,61,right,PUR)


def draw_poster(k):
    x = new_canvas(k)
    draw = ImageDraw.Draw(x)
    title = SCENES[k]['title']
    words = title.split()
    if len(title) > 13:
        mid = min(range(1, len(words)), key=lambda z: abs(len(' '.join(words[:z])) - len(' '.join(words[z:]))))
        lines = [' '.join(words[:mid]), ' '.join(words[mid:])]
    else:
        lines = [title]
    label(x, 446, 179, '양자 기초' if k == 'intro' else '실험 미리보기', 24, PUR, True)
    for j, title_line in enumerate(lines):
        label(x, 443, 238 + j * 56, title_line, 45, WHITE, True, max_width=480)
    line(draw, [(447, 356), (847, 356)], RULE, 2)
    line(draw, [(447, 356), (515, 356)], HOT, 3)
    return x


def make_frame(name, index, seconds):
    """Paint one body layer onto a fresh background, never onto the cached bytes."""
    shot = SCENES[name]['cues'][index]
    fraction = clamp((seconds - shot['start']) / (shot['end'] - shot['start']))
    base = new_canvas(name)
    frame = base.copy()
    draw_scene_heading(frame, ImageDraw.Draw(frame), name, index, seconds)
    diagram = Image.new('RGBA', (WIDTH, HEIGHT))
    if name == 'intro':
        intro(diagram, index, fraction, seconds)
    else:
        comparison(diagram, name, index, fraction, seconds)
    # Native captions and controls can occupy the lower third on compact players.
    frame.paste(diagram, (0, -px(25)), diagram)
    opacity = clamp(min((seconds - shot['start'] + .11) / .22,
                        (shot['end'] + .12 - seconds) / .22))
    if index == 0 and seconds < shot['start'] + .11:
        return frame
    if index == len(SCENES[name]['cues']) - 1 and seconds > shot['end'] - .12:
        return frame
    return Image.blend(base, frame, .58 + .42 * opacity) if opacity < 1 else frame


def frame_count(path):
    metadata = subprocess.check_output([
        'ffprobe', '-v', 'error', '-select_streams', 'v:0',
        '-show_entries', 'stream=nb_frames,r_frame_rate', '-of', 'json', str(path)
    ])
    stream = json.loads(metadata)['streams'][0]
    if stream['r_frame_rate'] != f'{FPS}/1':
        raise ValueError(f'{path}: scene timeline expects {FPS} frames per second')
    return int(stream['nb_frames'])


def rebuild(name, output_dir, audio_dir=None):
    fresh_audio = audio_dir / f'{name}.wav' if audio_dir else None
    source = fresh_audio if fresh_audio and fresh_audio.exists() else MEDIA / f'{name}.mp4'
    if source.suffix == '.wav':
        with wave.open(str(source)) as clip:
            count = math.ceil(clip.getnframes() * FPS / clip.getframerate())
        audio_encoding = ['-af', 'loudnorm=I=-18:TP=-1.5:LRA=9', '-c:a', 'aac', '-b:a', '72k', '-ar', '44100']
    else:
        count = frame_count(source)
        audio_encoding = ['-c:a', 'copy']
    shots = SCENES[name]['cues']
    poster = draw_poster(name)
    with tempfile.TemporaryDirectory(dir=output_dir) as work:
        movie_path = Path(work) / f'{name}.mp4'
        cover_path = Path(work) / f'{name}.webp'
        poster.save(cover_path, 'WEBP', quality=94, method=5)
        command = [
            'ffmpeg', '-nostdin', '-hide_banner', '-loglevel', 'error', '-y',
            '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{WIDTH}x{HEIGHT}', '-r', str(FPS),
            '-i', 'pipe:0', '-i', str(source), '-map', '0:v:0', '-map', '1:a:0',
            '-c:v', 'libx264', '-crf', '23', '-preset', 'veryfast', '-g', str(3 * FPS),
            '-sc_threshold', '0', '-pix_fmt', 'yuv420p', '-threads', '2', *audio_encoding, '-movflags', '+faststart',
            str(movie_path),
        ]
        proc = subprocess.Popen(command, stdin=subprocess.PIPE)
        try:
            index = 0
            for number in range(count):
                seconds = number / FPS
                if index + 1 < len(shots) and seconds >= shots[index + 1]['start'] - .11:
                    index += 1
                proc.stdin.write(make_frame(name, index, seconds).tobytes())
            proc.stdin.close()
            if proc.wait():
                raise RuntimeError(f'{name}: ffmpeg encoding failed')
        finally:
            if proc.poll() is None:
                proc.kill()
                proc.wait()
        if frame_count(movie_path) != count:
            raise ValueError(f'{name}: unexpectedly changed video duration')
        os.replace(movie_path, output_dir / f'{name}.mp4')
        os.replace(cover_path, output_dir / cover_path.name)
    return f'{name}: {count} frames'


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('films', nargs='*', metavar='FILM')
    parser.add_argument('--output-dir', type=Path, default=MEDIA)
    parser.add_argument('--audio-dir', type=Path, help='WAVs generated by narrate_films.py')
    parser.add_argument('--workers', type=int, default=3)
    args = parser.parse_args()
    films = args.films or [name for name in SCENES if not args.audio_dir or (args.audio_dir / f'{name}.wav').exists()]
    unknown = set(films) - SCENES.keys()
    if unknown:
        parser.error('unknown film IDs: ' + ', '.join(sorted(unknown)))
    args.output_dir.mkdir(parents=True, exist_ok=True)
    with ProcessPoolExecutor(max_workers=min(args.workers, len(films))) as pool:
        for status in pool.map(rebuild, films, itertools.repeat(args.output_dir), itertools.repeat(args.audio_dir)):
            print(status, flush=True)
