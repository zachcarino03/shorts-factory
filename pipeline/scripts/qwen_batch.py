"""Emotional narration with Qwen3-TTS CustomVoice (Alibaba, Apache-2.0), run in its own venv ($QWEN_PY) by voice.py.

  $QWEN_PY pipeline/scripts/qwen_batch.py <job.json> <outdir>
job.json: {"speaker": "Aiden", "items": [{"text": "...", "instruct": "shocked, gasping, then whispering"}, ...]}
Each sentence gets its own acting direction. Writes <outdir>/<n>.wav (24 kHz mono). One model load for the whole job.
Backend: mlx-audio on Apple Silicon (fast), else the official qwen-tts package (PyTorch, CPU/GPU).
"""
import json, os, platform, sys, time
import numpy as np
from scipy.io import wavfile
from scipy.signal import resample_poly

job = json.load(open(sys.argv[1])); out = sys.argv[2]; spk = job.get('speaker', 'Aiden')
MLX = platform.system() == 'Darwin' and platform.machine() == 'arm64' and os.environ.get('QWEN_BACKEND') != 'torch'
t0 = time.time()
if MLX:
    from mlx_audio.tts.utils import load_model
    m = load_model(job.get('mlx_model', 'mlx-community/Qwen3-TTS-12Hz-1.7B-CustomVoice-bf16'))
    def say(text, ins, seed):
        import mlx.core as mx; mx.random.seed(seed)
        parts = [np.asarray(r.audio, dtype=np.float32) for r in m.generate(text=text, voice=spk, instruct=ins, lang_code='en')]
        return np.concatenate(parts), m.sample_rate
else:
    import torch
    from qwen_tts import Qwen3TTSModel
    dev = 'cuda:0' if torch.cuda.is_available() else 'cpu'
    m = Qwen3TTSModel.from_pretrained(job.get('hf_model', 'Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice'), device_map=dev,
                                      dtype=torch.bfloat16 if dev != 'cpu' else torch.float32)
    def say(text, ins, seed):
        torch.manual_seed(seed)
        wavs, sr = m.generate_custom_voice(text=text, language='English', speaker=spk, instruct=ins)
        return np.asarray(wavs[0], dtype=np.float32), sr
print(f'qwen3-tts loaded ({"mlx" if MLX else "torch"}) in {time.time() - t0:.0f}s', flush=True)
for n, it in enumerate(job['items']):
    t0 = time.time()
    w, sr = say(it['text'], it.get('instruct', ''), 1234 + n)
    if sr != 24000: w = resample_poly(w, 24000, sr)
    wavfile.write(f'{out}/{n}.wav', 24000, (np.clip(w, -1, 1) * 32767).astype(np.int16))
    print(f'{n} [{it.get("instruct", "")[:40]}] {len(w) / 24000:.1f}s in {time.time() - t0:.0f}s', flush=True)
