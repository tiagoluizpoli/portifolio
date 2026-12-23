#!/usr/bin/env bash
# PROTOTYPE: derives the images from the private assets folder; output is gitignored (public repo).
set -euo pipefail
A=~/workspaces/01-personal/portfolio-assets; S=$A/screenshots; O=$(cd "$(dirname "$0")" && pwd)/assets; mkdir -p "$O"
c() { convert "$1" "${@:3}" -quality 86 "$O/$2.webp" & }
c $A/photo/chosen/looking-at-camera-wide.png portrait-wide -resize 2600x
c $A/photo/chosen/looking-at-camera-portrait.png portrait -resize 1100x
c $S/church-dark-assign-1-desktop.png church-board -resize 2200x
c $S/church-dark-assign-1-desktop.png church-board-crop -crop 2380x1400+500+400 +repage -resize 2000x
c $S/church-dark-leader-home-desktop.png church-leader -resize 2000x
c $S/church-dark-volunteer-home-phone.png church-phone
c $S/church-dark-volunteer-schedule-phone.png church-phone-2
c $S/csti-desktop.png csti -resize 2000x
c $S/csti-phone.png csti-phone
c $S/graziago-desktop.png graziago -resize 2000x
c $S/graziago-phone.png graziago-phone
# upper part only: the lower part of the full capture shows personal details
c $S/graziago-desktop-full.png graziago-printer -crop 2230x1394+250+1310 +repage -resize 2000x
wait
