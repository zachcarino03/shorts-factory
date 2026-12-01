#!/bin/bash
# bin/new-video.sh <style> <id>  →  videos/<id>/  (a working copy of the style's example; rewrite script.json + src/shots.js)
set -eu
F="$(cd "$(dirname "$0")/.." && pwd)"
bash "$F/pipeline/scripts/new_video.sh" "${1:?style}" "${2:?id}" --dir "$F/videos"
