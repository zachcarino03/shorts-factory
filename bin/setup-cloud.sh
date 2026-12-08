#!/bin/bash
# Make the pipeline runnable on a fresh Linux (or macOS) machine. Idempotent. Writes ~/.factory-env.
#   ffmpeg (apt or static build) · headless Chrome (system or Chrome for Testing) · uv · Python env + Kokoro + Whisper
set -u
F="$(cd "$(dirname "$0")/.." && pwd)"; B="$HOME/.local/bin"; mkdir -p "$B"; export PATH="$B:$PATH"
TO=""; command -v timeout >/dev/null && TO="timeout"
t() { local n=$1; shift; if [ -n "$TO" ]; then timeout "$n" "$@"; else "$@"; fi; }
log() { printf '[setup] %s\n' "$*"; }
SUDO=""; [ "$(id -u)" != 0 ] && sudo -n true 2>/dev/null && SUDO="sudo -n"
APT=0; command -v apt-get >/dev/null && { [ "$(id -u)" = 0 ] || [ -n "$SUDO" ]; } && APT=1
NEED=0; { command -v ffmpeg >/dev/null && command -v ffprobe >/dev/null; } || NEED=1; [ -z "${CHROME:-}" ] && ! command -v google-chrome >/dev/null && ! command -v chromium >/dev/null && NEED=1
[ $APT = 1 ] && [ $NEED = 1 ] && { t 150 $SUDO apt-get update -qq >/dev/null 2>&1 || { log "apt-get update failed or timed out: skipping apt"; APT=0; }; }

# ffmpeg
if ! command -v ffmpeg >/dev/null || ! command -v ffprobe >/dev/null; then
  if [ $APT = 1 ] && t 300 $SUDO apt-get install -y -qq ffmpeg >/dev/null 2>&1; then log "ffmpeg via apt"
  else
    A=amd64; [ "$(uname -m)" = aarch64 ] && A=arm64
    T=$(mktemp -d); curl -fsSL --max-time 300 "https://johnvansickle.com/ffmpeg/releases/ffmpeg-release-$A-static.tar.xz" | tar -xJ -C "$T" && cp "$T"/ffmpeg-*-static/ffmpeg "$T"/ffmpeg-*-static/ffprobe "$B/" && log "ffmpeg static build"
  fi
fi
command -v ffmpeg >/dev/null && log "ffmpeg ok: $(ffmpeg -version | head -1 | cut -c1-40)" || log "ffmpeg MISSING"

# Chrome
CH="${CHROME:-}"
for p in /usr/bin/google-chrome /usr/bin/google-chrome-stable /usr/bin/chromium /usr/bin/chromium-browser "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"; do [ -z "$CH" ] && [ -x "$p" ] && CH="$p"; done
if [ -z "$CH" ]; then
  if [ $APT = 1 ]; then for pk in libnss3 libatk-bridge2.0-0 libatk1.0-0 libgbm1 libxkbcommon0 libxcomposite1 libxdamage1 libxrandr2 libxfixes3 libpango-1.0-0 libcairo2 libcups2 libdrm2 libxshmfence1 fonts-liberation libasound2t64 libasound2; do t 120 $SUDO apt-get install -y -qq $pk >/dev/null 2>&1 || true; done; fi
  OUT=$(cd "$HOME" && t 600 npx -y @puppeteer/browsers install chrome@stable --path "$HOME/.cache/cft" 2>/dev/null | tail -1)
  CH=$(echo "$OUT" | awk '{print $NF}')
  [ -x "$CH" ] || CH=$(find "$HOME/.cache/cft" -type f \( -name chrome -o -name 'Google Chrome for Testing' \) 2>/dev/null | head -1)
fi
[ -n "$CH" ] && [ -x "$CH" ] && log "chrome ok: $CH" || log "chrome MISSING"

# uv + python env + models (the skill's own setup)
command -v uv >/dev/null || curl -LsSf https://astral.sh/uv/install.sh | sh >/dev/null 2>&1
command -v uv >/dev/null && log "uv ok" || log "uv MISSING"
CHROME="$CH" bash "$F/pipeline/scripts/setup.sh" 2>&1 | sed 's/^/[skill] /'

# Expressive voice (Chatterbox, MIT; added 2026-12-04). Optional: if any step fails, voice.py falls back to Kokoro.
CBX="$HOME/.faceless-shorts/cbx"; CBX_OK=0
if [ -x "$CBX/bin/python" ] && "$CBX/bin/python" -c "import chatterbox, perth; assert perth.PerthImplicitWatermarker" 2>/dev/null; then CBX_OK=1
elif command -v uv >/dev/null; then
  t 120 uv venv -q -p 3.11 "$CBX" >/dev/null 2>&1
  if [ "$(uname)" = Linux ]; then t 600 uv pip install -q -p "$CBX" torch torchaudio --index-url https://download.pytorch.org/whl/cpu >/dev/null 2>&1; fi
  t 600 uv pip install -q -p "$CBX" chatterbox-tts "setuptools<81" >/dev/null 2>&1
  t 900 "$CBX/bin/python" -c "from chatterbox.tts import ChatterboxTTS; ChatterboxTTS.from_pretrained(device='cpu')" >/dev/null 2>&1 && CBX_OK=1
fi
[ $CBX_OK = 1 ] && log "chatterbox ok ($CBX)" || log "chatterbox MISSING: videos will use the Kokoro voice"

# Emotional voice (Qwen3-TTS CustomVoice "Aiden", Apache-2.0; added 2026-12-08, owner's pick). Per-sentence emotion.
# Optional: if any step fails, voice.py falls back to Kokoro. ~3.5 GB model; CPU takes ~5 min per video.
QW="$HOME/.faceless-shorts/qwen"; QW_OK=0
if [ -x "$QW/bin/python" ] && "$QW/bin/python" -c "import qwen_tts, scipy" 2>/dev/null; then QW_OK=1
elif command -v uv >/dev/null; then
  t 120 uv venv -q -p 3.12 "$QW" >/dev/null 2>&1
  if [ "$(uname)" = Linux ]; then t 600 uv pip install -q -p "$QW" torch torchaudio --index-url https://download.pytorch.org/whl/cpu >/dev/null 2>&1; fi
  t 600 uv pip install -q -p "$QW" qwen-tts scipy >/dev/null 2>&1
  t 1200 "$QW/bin/python" -c "from qwen_tts import Qwen3TTSModel; Qwen3TTSModel.from_pretrained('Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice', device_map='cpu')" >/dev/null 2>&1 && QW_OK=1
fi
[ $QW_OK = 1 ] && log "qwen3-tts ok ($QW)" || log "qwen3-tts MISSING: videos will use the Kokoro voice"

GPU=0; [ "$(uname)" = Darwin ] && GPU=1
{
  echo "export PATH=\"$B:\$PATH\""
  echo "export CHROME=\"$CH\""
  [ $CBX_OK = 1 ] && echo "export CBX_PY=\"$CBX/bin/python\""
  [ $QW_OK = 1 ] && echo "export QWEN_PY=\"$QW/bin/python\""
  if [ $GPU = 0 ]; then echo 'export SOFTWARE_GL=1'; echo "export QS='&res=0.6&aa=0&shadow=1024'"; echo 'export FPS=24'; fi
} > "$HOME/.factory-env"
log "wrote ~/.factory-env"
