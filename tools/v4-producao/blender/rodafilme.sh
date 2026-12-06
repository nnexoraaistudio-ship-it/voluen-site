#!/bin/bash
cd /home/user/blender
CENA=fone venv/bin/python src/lote.py -- src/filme3d.py 960 540 28 /home/user/blender/out/f_fone 108
CENA=mapa venv/bin/python src/lote.py -- src/filme3d.py 960 540 28 /home/user/blender/out/f_mapa 120
CENA=painel venv/bin/python src/lote.py -- src/filme3d.py 960 540 28 /home/user/blender/out/f_painel 96
