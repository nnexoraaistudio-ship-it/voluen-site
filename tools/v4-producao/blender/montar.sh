#!/bin/bash
set -e
cd /home/user/blender/out
S="scale=1280:720:flags=lanczos,format=gbrp"
seg(){ # nome entrada(args) dur
 :; }
# fundos do hero (24 fps)
ffmpeg -y -loglevel error -ss 3 -t 5 -i hero_d.mkv -vf "fade=t=in:st=0:d=0.35,fade=t=out:st=4.65:d=0.35,format=gbrp" -c:v libx264rgb -crf 8 -preset veryfast seg1.mkv
ffmpeg -y -loglevel error -ss 8 -t 7 -i hero_d.mkv -vf "eq=brightness=-0.12,fade=t=in:st=0:d=0.35,fade=t=out:st=6.65:d=0.35,format=gbrp" -c:v libx264rgb -crf 8 -preset veryfast seg2.mkv
ffmpeg -y -loglevel error -framerate 12 -i f_fone/f%03d.png -vf "$S,framerate=fps=24:interp_start=0:interp_end=255:scene=100,fade=t=in:st=0:d=0.35,fade=t=out:st=8.65:d=0.35" -c:v libx264rgb -crf 8 -preset veryfast seg3.mkv
ffmpeg -y -loglevel error -framerate 12 -i f_mapa/f%03d.png -vf "$S,framerate=fps=24:interp_start=0:interp_end=255:scene=100,fade=t=in:st=0:d=0.35,fade=t=out:st=9.65:d=0.35" -c:v libx264rgb -crf 8 -preset veryfast seg4.mkv
ffmpeg -y -loglevel error -framerate 12 -i f_painel/f%03d.png -vf "$S,framerate=fps=24:interp_start=0:interp_end=255:scene=100,fade=t=in:st=0:d=0.35,fade=t=out:st=7.65:d=0.35" -c:v libx264rgb -crf 8 -preset veryfast seg5.mkv
ffmpeg -y -loglevel error -ss 11 -t 6 -i hero_d.mkv -vf "eq=brightness=-0.1,fade=t=in:st=0:d=0.35,fade=t=out:st=5.65:d=0.35,format=gbrp" -c:v libx264rgb -crf 8 -preset veryfast seg6.mkv
for i in 1 2 3 4 5 6; do echo "file seg$i.mkv"; done > lista.txt
ffmpeg -y -loglevel error -f concat -i lista.txt -c copy base.mkv
ffmpeg -y -loglevel error -i base.mkv -framerate 24 -i ov/o%04d.png -filter_complex "[0][1]overlay=format=auto,format=gbrp" -c:v libx264rgb -crf 8 -preset veryfast filme_final.mkv
ffmpeg -y -loglevel error -i filme_final.mkv -c:v libvpx-vp9 -b:v 0 -crf 40 -row-mt 1 -pix_fmt yuv420p -an filme.webm
ffmpeg -y -loglevel error -i filme_final.mkv -c:v libx264 -crf 27 -preset slow -pix_fmt yuv420p -movflags +faststart -an filme.mp4
ls -la filme.webm filme.mp4
