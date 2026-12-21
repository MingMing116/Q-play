"""Build the matching web download and standalone Q-play HTML in one pass."""

import argparse
import base64
import hashlib
import json
from pathlib import Path
import re
import tempfile

from build_offline import DIST, FILMS, build

# Only remove MP4 bodies. Keep every other byte, including all subtitle cues,
# images, font, scripts, markup and original opening/closing script tags.
MOVIE = re.compile(
    rb'<script type="application/octet-stream" data-qplay-file="(media/[a-z0-9_-]+\.mp4)" '
    rb'data-mime="video/mp4">([A-Za-z0-9+/=]+)</script>'
)


def download_recipe(html, dist):
    pieces, media = [], []
    end = 0
    for match in MOVIE.finditer(html):
        path = match[1].decode('ascii')
        if base64.b64encode((dist / path).read_bytes()) != match[2]:
            raise ValueError(f'Embedded movie differs from the web asset: {path}')
        pieces.append(html[end:match.start(2)].decode('utf-8'))
        media.append(path)
        end = match.end(2)
    if media != [f'media/{film}.mp4' for film in FILMS]:
        raise ValueError('Unexpected or missing movies in the offline HTML')
    pieces.append(html[end:].decode('utf-8'))
    return {'sha256': hashlib.sha256(html).hexdigest(), 'bytes': len(html),
            'html': pieces, 'media': media}


def build_release(output):
    output = output.resolve()
    if output.is_relative_to(DIST.resolve()):
        raise ValueError('Place the standalone HTML outside dist/')
    build(DIST, output)
    recipe = download_recipe(output.read_bytes(), DIST)
    with tempfile.NamedTemporaryFile('w', dir=DIST, encoding='utf-8', delete=False) as file:
        json.dump(recipe, file, ensure_ascii=False, separators=(',', ':'))
        temp = Path(file.name)
    temp.chmod(0o644)
    temp.replace(DIST / 'offline-download.json')
    print(f'Download verified · SHA-256 {recipe["sha256"]}')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('output', type=Path)
    build_release(parser.parse_args().output)
