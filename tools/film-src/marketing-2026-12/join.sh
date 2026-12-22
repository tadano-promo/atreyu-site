cd /home/claude/mkfilm/out; for i in 0 1 2 3 4 5 6 7 8; do echo "file s$i.mp4"; done > l.txt
ffmpeg -v error -y -i audio.wav -af loudnorm=I=-16:TP=-1.5:LRA=9,aresample=48000 -c:a aac -b:a 192k a.m4a
ffmpeg -v error -y -f concat -safe 0 -i l.txt -c copy v.mp4
ffmpeg -v error -y -i v.mp4 -i a.m4a -map 0:v -map 1:a -c copy -shortest -movflags +faststart master.mp4
ffprobe -v error -show_entries format=duration,size:stream=codec_name,width,height,nb_frames -of default=nw=1 master.mp4
