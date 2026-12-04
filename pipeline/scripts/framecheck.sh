#!/usr/bin/env bash
# Brightness gate for a finished or draft render (added 2026-12-04 after comparing with top channels).
# Usage: pipeline/scripts/framecheck.sh <video.mp4>   -> prints numbers, exits 1 if it fails the gate.
# Top competitors measured: avg luma 88-128, dark frames 0-1%. Mary Celeste (ours, too dark): 45 and 70%.
set -euo pipefail
f="$1"
ffmpeg -v error -i "$f" -vf "fps=2,signalstats,metadata=print:file=-" -an -f null - 2>/dev/null | awk -F= '
  /YAVG/{a+=$2;c++; if($2<50)d++} /SATAVG/{s+=$2}
  END{ if(!c){print "no frames"; exit 1}
       avg=a/c; dark=100*d/c; sat=s/c
       printf "avg_luma %.0f (need >= 75)  dark_frames %.0f%% (need <= 10%%)  saturation %.0f\n", avg, dark, sat
       if (avg < 75 || dark > 10) { print "FAIL: too dark. Raise exposure / add key+rim light / brighter background, then re-check."; exit 1 }
       print "PASS" }'
