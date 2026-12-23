#!/usr/bin/env bash
set -euo pipefail
mkdir -p renders
dir=animation/big-other
if [[ ! -f renders/master.mp4 || "$dir/render.cjs" -nt renders/master.mp4 ]]; then
node "$dir/render.cjs" | ffmpeg -loglevel error -y -f rawvideo -pixel_format rgba -video_size 1920x1080 -framerate 30 -i - -vf 'scale=out_color_matrix=bt709,format=yuv420p' -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:v libx264 -preset veryfast -threads 5 -crf 15 -bf 0 -force_key_frames 'expr:eq(n,400)+eq(n,577)+eq(n,626)+eq(n,693)' renders/temp-$$.mp4
mv renders/temp-$$.mp4 renders/master.mp4
fi
node "$dir/sound.cjs" | ffmpeg -loglevel error -y -f s16le -ar 48000 -ac 1 -i - renders/foley.wav
cd renders
mkdir -p cuts
cut_clip(){
  local name=$1 start=$2 end=$3
  local ss=$(awk "BEGIN{printf \"%.7f\", $start/30}")
  ffmpeg -loglevel error -y -ss "$ss" -i master.mp4 -frames:v "$((end-start))" -c:v copy -an "cuts/${name}_silent.mp4"
  ffmpeg -loglevel error -y -i foley.wav -af "atrim=start_sample=$((start*1600)):end_sample=$((end*1600)),asetpts=PTS-STARTPTS" "cuts/$name.wav"
  ffmpeg -loglevel error -y -i "cuts/${name}_silent.mp4" -i "cuts/$name.wav" -c:v copy -c:a aac -b:a 192k -movflags +faststart "cuts/$name.mp4"
}
cut_clip 01_big_other 0 400
cut_clip 02_first 400 577
cut_clip 03_second 577 626
cut_clip 04_third 626 693
cut_clip 05_mirror_in 693 752
cut_clip joined 0 577
cut_clip demo 0 752
