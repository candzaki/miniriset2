#!/usr/bin/env bash
# Gabungkan rekaman suara dubbing manusia asli Anda ke public/assets/video/explainer.mp4
# Pemakaian: bash scripts/mux_human_dubbing.sh /path/to/voice-recording.m4a
set -euo pipefail

VOICE_FILE="${1:-}"
if [[ -z "$VOICE_FILE" || ! -f "$VOICE_FILE" ]]; then
  echo "Pemakaian: bash scripts/mux_human_dubbing.sh /path/ke/rekaman-suara.m4a"
  exit 1
fi

VIDEO="public/assets/video/explainer.mp4"
OUT_TMP="public/assets/video/explainer.dubbed.tmp.mp4"

# Mix suara manusia (loudnorm, jelas di depan) dengan musik latar asli yang diturunkan -18 dB
ffmpeg -y \
  -i "$VIDEO" \
  -i "$VOICE_FILE" \
  -filter_complex "[0:a]volume=0.22[bgm];[1:a]aresample=44100,loudnorm=I=-16:TP=-1.5:LRA=11[vox];[bgm][vox]amix=inputs=2:duration=first:dropout_transition=2[aout]" \
  -map 0:v:0 -map "[aout]" \
  -c:v copy -c:a aac -b:a 192k -movflags +faststart \
  "$OUT_TMP"

mv "$OUT_TMP" "$VIDEO"
echo "Selesai! Dubbing suara manusia sudah digabungkan ke $VIDEO"
