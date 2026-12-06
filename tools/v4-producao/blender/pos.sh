#!/bin/bash
# uso: pos.sh pasta fpsEntrada largura altura saida.mkv
ffmpeg -y -loglevel error -framerate $2 -i $1/f%03d.png -vf "scale=$3:$4:flags=lanczos,framerate=fps=24:interp_start=0:interp_end=255:scene=100,format=gbrp,split[a][b];[b]curves=all='0/0 0.5/0 1/1',gblur=sigma=14[g];[a][g]blend=all_mode=screen:all_opacity=0.55,vignette=PI/6,format=gbrp" -c:v libx264rgb -crf 6 -preset veryfast $5
