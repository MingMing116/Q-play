"""Synthesize the 12 lab narrations, subtitles and scene timings.

Install numpy and supertonic. Provide a Supertonic-2 model directory with
voice_styles/M1.json from https://huggingface.co/Supertone/supertonic-2.
python tools/narrate_films.py --model-dir /path/to/model --audio-dir /tmp/qplay-voice
python tools/render_films.py --audio-dir /tmp/qplay-voice
python tools/build_caption_font.py
The model is used only at authoring time. The site serves the resulting media.
"""
import argparse
import json
import math
import re
import wave
from pathlib import Path

import numpy as np
from supertonic import TTS

TOOLS = Path(__file__).resolve().parent
DIST = TOOLS.parent / 'dist'
RATE = 1.04
FPS = 15


def timestamp(seconds):
    ms = round(seconds * 1000)
    minutes, ms = divmod(ms, 60000)
    seconds, ms = divmod(ms, 1000)
    return f'00:{minutes:02d}:{seconds:02d}.{ms:03d}'


def wrap(text):
    # Prefer word breaks and balance two short lines for narrow players.
    words = text.split()
    if len(text) < 26 or len(words) < 2:
        return text
    def weight(s):
        return sum(.43 if c == ' ' else .65 if c.isascii() else 1 for c in s)
    place = min(range(1, len(words)), key=lambda i: abs(weight(' '.join(words[:i])) - weight(' '.join(words[i:]))))
    return ' '.join(words[:place])+'\n'+' '.join(words[place:])


def synth_film(tts, style, id_, film, output):
    sr = tts.model.sample_rate
    silence = lambda secs: np.zeros(round(sr * secs), dtype=np.float32)
    pieces = [silence(.22)]
    cursor = len(pieces[0])
    cues, scenes = [], []
    for scene_idx, scene in enumerate(film['scenes']):
        start = cursor / sr
        for entry in scene['lines']:
            lines = re.split(r'(?<=[.?!])\s+', entry['text'])
            spoken = re.split(r'(?<=[.?!])\s+', entry.get('spoken', entry['text']))
            if len(lines) != len(spoken):
                raise ValueError(entry)
            for text, speech in zip(lines, spoken):
                np.random.seed(202612 + len(cues) + sum(map(ord, id_)))
                raw, duration = tts.synthesize(speech, voice_style=style, total_steps=7,
                                               speed=RATE, lang='ko', verbose=False)
                voice = np.asarray(raw[0, :round(float(duration.ravel()[0]) * sr)], dtype=np.float32)
                peak = float(np.max(np.abs(voice)))
                if not np.isfinite(peak) or peak < .01:
                    raise RuntimeError(f'Silent narration in {id_}: {text}')
                pieces.append(voice/max(1., peak/.94))
                end = cursor + len(voice)
                cues.append(f'{timestamp(cursor/sr)} --> {timestamp(end/sr)}\n{wrap(text)}')
                gap = silence(.15)
                pieces.append(gap)
                cursor = end + len(gap)
        scenes.append(dict(heading=scene['heading'], start=round(start,3), end=round(end/sr,3)))
        if scene_idx != len(film['scenes'])-1:
            gap = silence(.16)
            pieces.append(gap)
            cursor += len(gap)
    pieces.append(silence(.28))
    data = np.concatenate(pieces)
    with wave.open(str(output / f'{id_}.wav'), 'wb') as stream:
        stream.setparams((1, 2, sr, 0, 'NONE', 'not compressed'))
        stream.writeframes(np.round(data * 32767).astype('<i2').tobytes())
    (DIST/'media'/f'{id_}.vtt').write_text('WEBVTT\n\n'+'\n\n'.join(cues)+'\n',encoding='utf-8')
    length = math.ceil(len(data)/sr * FPS)/FPS
    print(f'{id_:8} {len(cues):2} captions · {length:.2f}s',flush=True)
    return dict(title=film['title'],cues=scenes), dict(title=film['title'],duration=round(length,3),goal=film['goal'])


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--model-dir',type=Path,required=True)
    parser.add_argument('--audio-dir',type=Path,required=True)
    parser.add_argument('films',nargs='*',help='Only regenerate the selected lab IDs')
    args = parser.parse_args()
    args.audio_dir.mkdir(exist_ok=True,parents=True)
    api = TTS(model='supertonic-2', model_dir=str(args.model_dir.resolve()), auto_download=False,
              intra_op_num_threads=3, inter_op_num_threads=1)
    voice = api.get_voice_style_from_path(args.model_dir/'voice_styles'/'M1.json')
    scripts = json.loads((TOOLS/'film-narration.json').read_text())
    timeline = TOOLS/'film-scenes.json'
    scenes = json.loads(timeline.read_text())
    player = DIST/'film.js'
    body = player.read_text()
    a, b = body.index('  const films = '), body.index('\n\n  function escapeHtml')
    if args.films:
        films = json.loads(body[a + len('  const films = '):b].strip().rstrip(';'))
    else:
        films = {'intro': dict(title=scenes['intro']['title'], duration=45.8)}
    for id_ in args.films or list(scripts):
        scenes[id_], films[id_] = synth_film(api,voice,id_,scripts[id_],args.audio_dir)
    timeline.write_text(json.dumps(scenes,ensure_ascii=False,indent=2)+'\n')
    player.write_text(body[:a]+'  const films = '+json.dumps(films,ensure_ascii=False,indent=2).replace('\n','\n  ')+';'+body[b:])


if __name__ == '__main__':
    main()
