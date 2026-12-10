#!/bin/bash
# Assemble the Gravity Well demo video from real gameplay screenshots
# and Helio male-voice narration segments.
# All visuals are real frames of the game running in a browser (2026-12-10);
# no mockups. Segment durations = narration durations (measured with ffprobe).
set -e
cd /home/hatch/workspace/hackathons/opengame/video
FPS=25
V=libx264

python3 make_cards.py

zoompan() { # $1=png $2=dur $3=out
  ffmpeg -hide_banner -loglevel error -y -loop 1 -framerate $FPS -i "$1" \
    -vf "zoompan=z='1+0.00012*on':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=1920x1080:fps=$FPS,format=yuv420p" \
    -t "$2" -an -c:v $V -preset medium -crf 20 -r $FPS "$3"
}

zoompan title.png 7.12 seg1.mp4
zoompan ../public/screenshots/01-menu.png 7.00 seg2.mp4
zoompan ../public/screenshots/03-aiming.png 9.16 seg3.mp4
zoompan ../public/screenshots/07-slingshot-aim.png 7.16 seg4.mp4
zoompan ../public/screenshots/08-slingshot-flight.png 8.68 seg5.mp4
zoompan end.png 8.24 seg6.mp4

printf "file 'seg1.mp4'\nfile 'seg2.mp4'\nfile 'seg3.mp4'\nfile 'seg4.mp4'\nfile 'seg5.mp4'\nfile 'seg6.mp4'\n" > vlist.txt
ffmpeg -hide_banner -loglevel error -y -f concat -safe 0 -i vlist.txt -c copy video-only.mp4

# Full narration: segments joined with 0.35s silence between them.
# NOTE: do NOT use a filter_complex concat with a shared anullsrc [sil]
# label — reusing one anullsrc output silently inflates the result.
# Join via the concat demuxer with a real 0.35s silence file instead.
ffmpeg -hide_banner -loglevel error -y -f lavfi -i "anullsrc=r=44100:cl=stereo" -t 0.35 -c:a libmp3lame -b:a 128k sil.mp3
printf "file 'narr-1.mp3'\nfile 'sil.mp3'\nfile 'narr-2.mp3'\nfile 'sil.mp3'\nfile 'narr-3.mp3'\nfile 'sil.mp3'\nfile 'narr-4.mp3'\nfile 'sil.mp3'\nfile 'narr-5.mp3'\nfile 'sil.mp3'\nfile 'narr-6.mp3'\n" > join-list.txt
ffmpeg -hide_banner -loglevel error -y -f concat -safe 0 -i join-list.txt -c:a libmp3lame -b:a 128k narration-full.mp3
cp narration-full.mp3 ../narration.mp3

# Video-only is 47.36s, narration 49.11s — pad the last frame so -shortest
# does not clip the final words.
ffmpeg -hide_banner -loglevel error -y -i video-only.mp4 -i narration-full.mp3 \
  -vf "tpad=stop_duration=1.8:stop_mode=clone,ass=captions.ass,format=yuv420p" \
  -c:v $V -preset medium -crf 20 -pix_fmt yuv420p -r $FPS \
  -c:a aac -b:a 128k -ar 44100 -ac 2 -movflags +faststart -shortest ../demo-video.mp4

ffprobe -v error -show_entries format=duration,size -show_entries stream=codec_name,width,height -of default=nw=1 ../demo-video.mp4
echo "build done"
