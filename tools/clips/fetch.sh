#!/bin/bash
# Download one finished SJinn clip and prepare it for Remotion.
# usage: tools/clips/fetch.sh <clip-id> <result-url>
#   -> public/clips/<clip-id>.mp4   (1080x1920, 30 fps, H.264, no audio)
#   -> out/clips/sheets/<clip-id>.png (10-frame contact sheet for checking by eye)
set -e
cd "$(dirname "$0")/../.."
id="$1"; url="$2"
mkdir -p out/clips/raw public/clips out/clips/sheets
curl -sSL -o "out/clips/raw/$id.mp4" "$url"
ffmpeg -nostdin -v error -y -i "out/clips/raw/$id.mp4" -an \
  -vf "scale=1080:1920:flags=lanczos,fps=30,format=yuv420p" \
  -c:v libx264 -preset slow -crf 20 -movflags +faststart "public/clips/$id.mp4"
ffmpeg -nostdin -v error -y -i "public/clips/$id.mp4" -vf "fps=2,scale=216:-1,tile=10x1" -frames:v 1 "out/clips/sheets/$id.png"
d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "public/clips/$id.mp4")
echo "$id ok ${d}s $(du -h "public/clips/$id.mp4" | cut -f1)"
