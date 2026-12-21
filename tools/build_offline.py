"""Bundle the static Q-play site and its local media into one offline HTML file.

Usage: python tools/build_offline.py <output.html>
"""

import argparse
import base64
from html import escape
import json
import re
import subprocess
import tempfile
from pathlib import Path

DIST = Path(__file__).resolve().parents[1] / 'dist'
FILMS = ('intro', 'qubit', 'dna', 'seed', 'weather', 'bloom', 'frost', 'path', 'maize',
         'polar', 'led', 'camera', 'solar')
MEDIA_TYPES = {'mp4': 'video/mp4', 'vtt': 'text/vtt', 'webp': 'image/webp'}
STYLESHEET = re.compile(r'<link rel="stylesheet" href="([\w.-]+\.css)(?:\?[^\"]*)?">')
SCRIPT = re.compile(r'<script src="([\w.-]+\.js)(?:\?[^\"]*)?"(?: defer)?></script>')
ART = re.compile(r'''(?P<quote>["'])(?P<file>[\w-]+\.webp)(?P=quote)''')

# Resolve assets on demand. Object URLs are seekable from file://, even without HTTP Range.
MEDIA_LOADER = '''<script>
(() => {
  const media = Object.create(null);
  for (const entry of document.querySelectorAll('script[data-qplay-file]')) {
    const path = entry.dataset.qplayFile;
    Object.defineProperty(media, path, {
      enumerable: true,
      configurable: true,
      get() {
        const decoded = atob(entry.textContent);
        const bytes = new Uint8Array(decoded.length);
        for (let i = 0; i < decoded.length; i++) bytes[i] = decoded.charCodeAt(i);
        const url = URL.createObjectURL(new Blob([bytes], { type: entry.dataset.mime }));
        Object.defineProperty(media, path, { value: url, enumerable: true });
        entry.remove();
        return url;
      }
    });
  }
  window.QPlayMedia = media;
  window.QPlayCaptionCues = __CAPTIONS__;
})();
</script>'''


def encode(path):
    return base64.b64encode(path.read_bytes()).decode('ascii')


def seconds(timestamp):
    parts = timestamp.split(':')
    if len(parts) not in (2, 3):
        raise ValueError(f'Invalid WebVTT timestamp: {timestamp}')
    elapsed = 0.0
    for part in parts:
        elapsed = elapsed * 60 + float(part)
    return elapsed


def read_cues(path):
    header, *blocks = re.split(r'\n\s*\n', path.read_text(encoding='utf-8-sig').strip())
    if header != 'WEBVTT' or not blocks:
        raise ValueError(f'Expected WebVTT cues in {path}')
    cues = []
    for block in blocks:
        times, *text = block.splitlines()
        start, end = (seconds(t) for t in times.split(' --> '))
        if not text or start >= end:
            raise ValueError(f'Invalid cue in {path}: {block}')
        cues.append([start, end, '\n'.join(text)])
    return cues


def media_loader(dist):
    assets, captions = [], {}
    for film in FILMS:
        for extension, mime in MEDIA_TYPES.items():
            name = f'media/{film}.{extension}'
            path = dist / name
            assets.append(f'<script type="application/octet-stream" data-qplay-file="{name}" '
                          f'data-mime="{mime}">{encode(path)}</script>')
            if extension == 'vtt':
                captions[film] = read_cues(path)
    cue_json = json.dumps(captions, ensure_ascii=True, separators=(',', ':')).replace('<', r'\u003c')
    return '\n'.join([*assets, MEDIA_LOADER.replace('__CAPTIONS__', cue_json)])


def build(dist, output):
    renderer = Path(__file__).with_name('render_learning.cjs')
    subprocess.run(['node', str(renderer), str(dist)], check=True)
    html = (dist / 'index.html').read_text(encoding='utf-8')
    art_urls = {}

    def artwork(match):
        name, quote = match['file'], match['quote']
        if name not in art_urls:
            art_urls[name] = 'data:image/webp;base64,' + encode(dist / name)
        return quote + art_urls[name] + quote

    def inline_style(match):
        css = (dist / match[1]).read_text(encoding='utf-8')
        css = re.sub(r'url\("(?P<path>fonts/[\w.-]+\.woff2)(?:\?v=[\w.-]+)?"\)',
                     lambda font: 'url("data:font/woff2;base64,' + encode(dist / font['path']) + '")',
                     css)
        return '<style>\n' + css + '\n</style>'

    html = STYLESHEET.sub(inline_style, html)
    license_text = (dist / 'fonts/OFL.txt').read_text(encoding='utf-8')
    html = html.replace('</body>', f'<template id="caption-font-license">{escape(license_text)}</template>\n</body>')
    # Scripts run in source order after the body is parsed. Put the asset table before the first.
    first = SCRIPT.search(html)
    if first is None:
        raise ValueError('No app scripts found in index.html')
    before_scripts, scripts = html[:first.start()], html[first.start():]

    def inline_script(match):
        body = ART.sub(artwork, (dist / match[1]).read_text(encoding='utf-8'))
        if '</script' in body.lower():
            raise ValueError(f'Unsafe closing script tag in {match[1]}')
        return f'<script>\n{body}\n</script>'

    result = ART.sub(artwork, before_scripts) + media_loader(dist) + '\n' + SCRIPT.sub(inline_script, scripts)
    if re.search(r'<script\s+src=|<link\b[^>]*\brel="stylesheet"', result, re.IGNORECASE):
        raise ValueError('External script or stylesheet remains in the offline file')
    output.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile('w', dir=output.parent, prefix='.qplay-', suffix='.tmp',
                                     encoding='utf-8', delete=False) as stream:
        temporary = Path(stream.name)
        stream.write(result)
    temporary.chmod(0o644)
    temporary.replace(output)
    print(f'{output} · {output.stat().st_size:,} bytes · {len(FILMS)} films')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('output', type=Path)
    build(DIST, parser.parse_args().output)
