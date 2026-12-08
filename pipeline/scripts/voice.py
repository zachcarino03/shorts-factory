"""Narration for $0 on this computer: Kokoro-82M text-to-speech (Apache-2.0) via kokoro-onnx. No account, no API.

  scripts/py scripts/voice.py <project>          script.json -> data/narration.wav + data/lines.json (exact line times)
  scripts/py scripts/voice.py --list             voices that narrate well
  scripts/py scripts/voice.py --download         only fetch the model files (~340 MB, once)

script.json: { "voice": "am_michael", "speed": 1.05, "lead": 0.45, "outro": 0.9, "gap": 0.32,
               "lines": [ { "text": "What if you swallow gum?", "caps": "...", "gap": 0.3 }, ... ] }
One line = one CUT, not one sentence: a sentence can run across several lines ("It slides down your throat and lands
in your stomach," / "where acid gets to work on it."). Lines are grouped into whole sentences and each sentence is
spoken in ONE pass, so the intonation flows naturally; then every cut inside a sentence is found in the audio (snapped
to the nearest pause, else placed by length). "gap" (on a sentence's last line) = the pause after that sentence.
Write numbers the way they're SAID. Then run words.py for the word timings.

Expressive engine (2026-12-04): "engine": "chatterbox" in script.json re-voices every sentence with Chatterbox, cloning
the Kokoro "voice" as the channel's timbre. Energy per sentence: "energy_high" (default 0.9) for the first and last
sentence (hook + payoff) and any line marked "energy": "high"; "energy_low" (default 0.5) for the rest or lines marked
"energy": "calm" (a number also works). Needs $CBX_PY (or ~/.faceless-shorts/cbx/bin/python) with chatterbox-tts; if it
is missing or fails, it falls back to Kokoro and says so in lines.json ("engine": "kokoro-fallback").

Emotional engine (2026-12-08, channel default): "engine": "qwen3", "speaker": "Aiden" voices each sentence with Qwen3-TTS
CustomVoice, acting out the "emotion" direction on its lines (e.g. "Deadpan, trying not to laugh"). Needs $QWEN_PY (or
~/.faceless-shorts/qwen/bin/python) with qwen-tts (or mlx-audio on Apple Silicon); falls back to Kokoro like Chatterbox.
"""
import argparse, json, os, re, subprocess, sys, tempfile, urllib.request
from pathlib import Path
import numpy as np
from scipy.io import wavfile

HOME = Path(os.environ.get('FACELESS_HOME', Path.home() / '.faceless-shorts'))
KDIR = HOME / 'kokoro'
FILES = {
    'kokoro-v1.0.onnx': 'https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx',
    'voices-v1.0.bin': 'https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin',
}
GOOD = {
    'am_michael': 'US male, steady explainer (default)', 'am_puck': 'US male, lively, playful', 'am_fenrir': 'US male, deeper',
    'am_onyx': 'US male, low', 'af_heart': 'US female, warm (best overall)', 'af_bella': 'US female, bright',
    'af_nicole': 'US female, soft and close', 'bm_george': 'UK male, documentary', 'bm_fable': 'UK male, storyteller',
    'bf_emma': 'UK female, calm',
}
SR = 24000


def ensure_models():
    KDIR.mkdir(parents=True, exist_ok=True)
    for name, url in FILES.items():
        p = KDIR / name
        if p.exists() and p.stat().st_size > 1_000_000: continue
        print(f'downloading {name} (once)...', flush=True)
        tmp = p.with_suffix('.part'); urllib.request.urlretrieve(url, tmp); tmp.rename(p)


def trim(x, thr=0.008):
    """cut leading/trailing silence so line start/end times are exact"""
    idx = np.where(np.abs(x) > thr)[0]
    if not len(idx): return x
    a = max(0, idx[0] - int(0.01 * SR)); b = min(len(x), idx[-1] + int(0.03 * SR)); return x[a:b]


def silences(x, thr=0.012, min_len=0.06):
    """pauses inside speech: [(start_s, end_s)] where the 10 ms RMS stays under thr for >= min_len"""
    hop = int(0.01 * SR); n = len(x) // hop
    rms = np.sqrt(np.mean(x[:n * hop].reshape(n, hop) ** 2, axis=1)); quiet = rms < thr * np.abs(x).max()
    out, st = [], None
    for f, q in enumerate(quiet):
        if q and st is None: st = f
        if (not q or f == n - 1) and st is not None:
            if (f - st) * 0.01 >= min_len: out.append((st * 0.01, f * 0.01))
            st = None
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('project', nargs='?'); ap.add_argument('--list', action='store_true'); ap.add_argument('--download', action='store_true')
    ap.add_argument('--voice'); ap.add_argument('--speed', type=float)
    a = ap.parse_args()
    if a.list:
        for k, v in GOOD.items(): print(f'{k:12s} {v}')
        return
    ensure_models()
    if a.download: return
    if not a.project: ap.error('project folder missing')
    from kokoro_onnx import Kokoro
    P = Path(a.project); S = json.loads((P / 'script.json').read_text())
    voice = a.voice or S.get('voice', 'am_michael'); speed = a.speed or S.get('speed', 1.0)
    k = Kokoro(str(KDIR / 'kokoro-v1.0.onnx'), str(KDIR / 'voices-v1.0.bin'))
    lang = 'en-gb' if voice.startswith('b') else 'en-us'
    say = lambda text: trim(np.asarray(k.create(text, voice=voice, speed=speed, lang=lang)[0], dtype=np.float64))
    # group the lines into whole sentences (a line ending in . ? ! closes one; "break": true forces a close)
    groups, cur = [], []
    for i, ln in enumerate(S['lines']):
        cur.append(i)
        if re.search(r'[.?!]["\')]*$', ln['text'].strip()) or ln.get('break') or i == len(S['lines']) - 1: groups.append(cur); cur = []
    engine = S.get('engine', 'kokoro'); hi, lo = float(S.get('energy_high', 0.9)), float(S.get('energy_low', 0.5))
    def energy(gi, g):
        marks = [S['lines'][i].get('energy') for i in g if S['lines'][i].get('energy') is not None]
        val = lambda e: hi if e == 'high' else lo if e in ('calm', 'low') else float(e)
        if marks: return max(val(e) for e in marks)
        return hi if gi in (0, len(groups) - 1) else lo
    takes = {}
    if engine == 'chatterbox':
        py = os.environ.get('CBX_PY') or str(HOME / 'cbx/bin/python')
        ref = KDIR / f'ref_{voice}.wav'
        if not ref.exists():                               # a neutral 8-10 s sample of the base voice = the timbre to clone
            r = trim(np.asarray(k.create('Every day, millions of people walk past things they never really think about. '
                                         "But once you know how they work, you can't stop noticing them.", voice=voice, speed=1.0, lang=lang)[0], dtype=np.float64))
            wavfile.write(ref, SR, (r / (np.abs(r).max() + 1e-9) * 0.9 * 32767).astype(np.int16))
        with tempfile.TemporaryDirectory() as td:
            items = []
            for gi, g in enumerate(groups):
                e = energy(gi, g); items.append({'text': ' '.join(S['lines'][i]['text'] for i in g), 'exaggeration': e, 'cfg': 0.35 if e >= 0.8 else 0.5})
            Path(td, 'job.json').write_text(json.dumps({'ref': str(ref), 'items': items}))
            try:
                if not Path(py).exists(): raise FileNotFoundError(py)
                subprocess.run([py, str(Path(__file__).with_name('cbx_batch.py')), str(Path(td, 'job.json')), td], check=True, timeout=int(os.environ.get('CBX_TIMEOUT', 1800)))
                for gi in range(len(groups)):
                    sr, w = wavfile.read(Path(td, f'{gi}.wav'))
                    w = w.astype(np.float64) / (32768.0 if w.dtype.kind == 'i' else 1.0)
                    if w.ndim > 1: w = w.mean(axis=1)
                    takes[gi] = trim(w)
                print(f'chatterbox: {len(groups)} sentences, energy {hi}/{lo}', flush=True)
            except Exception as ex:
                print(f'WARNING chatterbox failed ({ex}); falling back to Kokoro', flush=True); engine = 'kokoro-fallback'; takes = {}
    if engine == 'qwen3':
        py = os.environ.get('QWEN_PY') or str(HOME / 'qwen/bin/python')
        base = S.get('emotion_base', 'Telling a story to a friend, natural and conversational, like a real person, not a narrator.')
        with tempfile.TemporaryDirectory() as td:
            items = []
            for gi, g in enumerate(groups):
                emo = [S['lines'][i]['emotion'] for i in g if S['lines'][i].get('emotion')]
                if not emo: emo = ['Excited and hyped, hooking the listener.' if gi == 0 else 'Amused, landing the punchline.' if gi == len(groups) - 1 else '']
                items.append({'text': ' '.join(S['lines'][i]['text'] for i in g), 'instruct': (' '.join(emo) + ' ' + base).strip()})
            Path(td, 'job.json').write_text(json.dumps({'speaker': S.get('speaker', 'Aiden'), 'items': items}))
            try:
                if not Path(py).exists(): raise FileNotFoundError(py)
                subprocess.run([py, str(Path(__file__).with_name('qwen_batch.py')), str(Path(td, 'job.json')), td], check=True, timeout=int(os.environ.get('QWEN_TIMEOUT', 2400)))
                for gi in range(len(groups)):
                    sr, w = wavfile.read(Path(td, f'{gi}.wav')); takes[gi] = trim(w.astype(np.float64) / 32768.0)
                print(f'qwen3: {len(groups)} sentences, speaker {S.get("speaker", "Aiden")}', flush=True)
            except Exception as ex:
                print(f'WARNING qwen3 failed ({ex}); falling back to Kokoro', flush=True); engine = 'kokoro-fallback'; takes = {}
    out = [np.zeros(int(S.get('lead', 0.4) * SR))]; t = len(out[0]) / SR; lines = [None] * len(S['lines'])
    for gi, g in enumerate(groups):
        x = takes[gi] if gi in takes else say(' '.join(S['lines'][i]['text'] for i in g))
        cuts = [0.0]
        if len(g) > 1:                                    # find each cut inside the sentence
            lens = np.array([len(say(S['lines'][i]['text'])) for i in g], dtype=float)
            pauses = silences(x)
            for c in np.cumsum(lens)[:-1] / lens.sum() * len(x) / SR:
                near = [p for p in pauses if abs((p[0] + p[1]) / 2 - c) < 0.4]
                if near: p = min(near, key=lambda p: abs((p[0] + p[1]) / 2 - c)); cuts.append((p[0], p[1]))
                else: cuts.append((c, c))
        n = len(x) / SR
        for j, i in enumerate(g):
            a = 0.0 if j == 0 else cuts[j][1]; b = n if j == len(g) - 1 else cuts[j + 1][0]
            lines[i] = {'i': i, 'text': S['lines'][i]['text'], 'start': round(t + a, 3), 'end': round(t + b, 3)}
            print(f'{i:2d} {lines[i]["start"]:6.2f}-{lines[i]["end"]:6.2f}  {S["lines"][i]["text"]}', flush=True)
        gap = np.zeros(int(float(S['lines'][g[-1]].get('gap', S.get('gap', 0.3))) * SR))
        out += [x, gap]; t += (len(x) + len(gap)) / SR
    outro = np.zeros(int(float(S.get('outro', 0.9)) * SR)); out.append(outro)
    y = np.concatenate(out); y = y / (np.abs(y).max() + 1e-9) * 0.9
    (P / 'data').mkdir(exist_ok=True)
    wavfile.write(P / 'data/narration.wav', SR, (y * 32767).astype(np.int16))
    dur = len(y) / SR
    (P / 'data/lines.json').write_text(json.dumps({'duration': round(dur, 3), 'voice': voice, 'speed': speed, 'engine': engine, 'lines': lines}, indent=1))
    print(f'data/narration.wav ({dur:.2f} s, {voice} x{speed}) + data/lines.json. Next: words.py')


if __name__ == '__main__':
    main()
