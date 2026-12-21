"""Rebuild the subtitle webfont with fontTools and Brotli after editing film text."""

from pathlib import Path
from shutil import copyfile

from fontTools import subset
from fontTools.ttLib import TTFont

TOOLS = Path(__file__).resolve().parent
DIST = TOOLS.parent / 'dist'
SOURCE = TOOLS / 'fonts'
OUTPUT = DIST / 'fonts'


def build():
    text = (DIST / 'film.js').read_text(encoding='utf-8')
    for captions in sorted((DIST / 'media').glob('*.vtt')):
        text += captions.read_text(encoding='utf-8')
    chars = {ord(c) for c in text} | set(range(32, 127))

    with TTFont(SOURCE / 'NanumGothic-Regular.ttf', recalcTimestamp=False) as font:
        options = subset.Options()
        options.name_IDs = ['*']
        options.name_languages = ['*']
        subsetter = subset.Subsetter(options=options)
        subsetter.populate(unicodes=chars)
        subsetter.subset(font)

        # The original family has a reserved name. Rename this subset in every locale.
        names = {1: 'QPlay Caption', 3: 'QPlayCaption-Regular-1',
                 4: 'QPlay Caption Regular', 6: 'QPlayCaption-Regular',
                 16: 'QPlay Caption', 20: 'QPlayCaption-Regular'}
        for record in font['name'].names:
            if record.nameID in names:
                record.string = names[record.nameID].encode(record.getEncoding())
        font['name'].setName((SOURCE / 'OFL.txt').read_text(encoding='utf-8'), 13, 3, 1, 1033)
        font.flavor = 'woff2'
        OUTPUT.mkdir(exist_ok=True)
        font.save(OUTPUT / 'qplay-caption.woff2')
    copyfile(SOURCE / 'OFL.txt', OUTPUT / 'OFL.txt')


if __name__ == '__main__':
    build()
