"""Expressive narration with Chatterbox (Resemble AI, MIT), run in its own venv ($CBX_PY) by voice.py.

  $CBX_PY pipeline/scripts/cbx_batch.py <job.json> <outdir>
job.json: {"ref": "<reference wav of the channel voice>", "items": [{"text": "...", "exaggeration": 0.9, "cfg": 0.35}, ...]}
Writes <outdir>/<n>.wav (24 kHz mono) per item and prints one line per item. One model load for the whole job.
"""
import json, sys, time
import torch, torchaudio
from chatterbox.tts import ChatterboxTTS

job = json.load(open(sys.argv[1])); out = sys.argv[2]
dev = 'cuda' if torch.cuda.is_available() else 'mps' if torch.backends.mps.is_available() else 'cpu'
t0 = time.time(); m = ChatterboxTTS.from_pretrained(device=dev)
print(f'chatterbox loaded on {dev} in {time.time() - t0:.0f}s', flush=True)
for n, it in enumerate(job['items']):
    t0 = time.time()
    torch.manual_seed(1234 + n)                       # repeatable takes
    wav = m.generate(it['text'], audio_prompt_path=job['ref'], exaggeration=float(it['exaggeration']),
                     cfg_weight=float(it.get('cfg', 0.5)))
    if m.sr != 24000: wav = torchaudio.functional.resample(wav, m.sr, 24000)
    torchaudio.save(f'{out}/{n}.wav', wav, 24000)
    print(f'{n} ex={it["exaggeration"]} {wav.shape[-1] / 24000:.1f}s in {time.time() - t0:.0f}s', flush=True)
