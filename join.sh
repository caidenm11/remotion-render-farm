#!/bin/bash
# join.sh <project dir> <out.mp4> <frames> part_000.mp4 ... : stream-copy concat the silent chunks, then mux the
# project's single audio track (mix.wav) once so chunk seams carry no audio edges.
set -e; P=$1; OUT=$2; N=$3; shift 3
for f in "$@"; do echo "file '$PWD/$f'"; done > list.txt
ffmpeg -v error -y -f concat -safe 0 -i list.txt -c copy video.mp4
GOT=$(ffprobe -v error -count_packets -select_streams v:0 -show_entries stream=nb_read_packets -of csv=p=0 video.mp4)
echo "joined $GOT frames (expected $N)"; [ "$GOT" = "$N" ] || { echo "frame count mismatch"; exit 1; }
A=$(ls "$P"/mix.wav "$P"/audio.* 2>/dev/null | head -1 || true)
if [ -n "$A" ]; then
  D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 video.mp4)
  ffmpeg -v error -y -i video.mp4 -i "$A" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -ar 48000 -t "$D" -movflags +faststart "$OUT"
else mv video.mp4 "$OUT"; fi
ffprobe -v error -show_entries stream=codec_name,nb_frames:format=duration -of compact "$OUT"
