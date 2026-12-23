# setzt Teile und Ton zusammen: HD (Seite/Chat) und Fassung unter 7 MB (Drive)
S=/tmp/claude-0/s/891963722750/scratchpad/s2; i=$1; id=$2; T=$3
V="-colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -pix_fmt yuv420p -threads 1"
ls $S/teil/${i}_*.mkv | sed "s/.*/file '&'/" > $S/$i.txt
ffmpeg -y -v error -f concat -safe 0 -i $S/$i.txt -i $S/ton/$i.wav -map 0:v -map 1:a -c:v libx264 -preset medium -crf 18 -maxrate 9M -bufsize 14M -g 60 $V -c:a aac -b:a 192k -t $T -movflags +faststart $S/hd/$id.mp4 || exit 1
if [ $(stat -c %s $S/hd/$id.mp4) -lt 6900000 ]; then cp $S/hd/$id.mp4 $S/drive/$id.mp4; else
R=$(python3 -c "print(min(6000,int(6600000*8/$T/1000-135)))"); for p in 1 2; do ffmpeg -y -v error -f concat -safe 0 -i $S/$i.txt $([ $p = 2 ] && echo "-i $S/ton/$i.wav -map 0:v -map 1:a -c:a aac -b:a 128k") -c:v libx264 -preset medium -b:v ${R}k -maxrate $((R*2))k -bufsize $((R*3))k -g 90 $V -pass $p -passlogfile $S/p$i -t $T $([ $p = 1 ] && echo "-an -f null -" || echo "-movflags +faststart $S/drive/$id.mp4"); done; fi
ffmpeg -v error -i $S/hd/$id.mp4 -f null - && ffmpeg -v error -i $S/drive/$id.mp4 -f null - && echo "$id HD $(stat -c %s $S/hd/$id.mp4) Drive $(stat -c %s $S/drive/$id.mp4) $(ffprobe -v error -show_entries format=duration -of csv=p=0 $S/hd/$id.mp4) Bilder $(ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets,width,height -of csv=p=0 $S/hd/$id.mp4) $(ffmpeg -i $S/hd/$id.mp4 -af ebur128 -vn -f null - 2>&1 | grep 'I:' | tail -1)"
