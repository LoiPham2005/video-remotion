#!/bin/bash
# Generate Vietnamese narration per scene with macOS "Linh" voice, write durations to src/voice.json
set -e
cd "$(dirname "$0")"
declare -a IDS=(intro r5 r4 r3 r2 r1 outro)
declare -a TEXTS=(
"Top 5 động vật nhanh nhất thế giới. Cùng xem nhé!"
"Hạng năm, sư tử. Tám mươi ki lô mét một giờ, nhưng chỉ chạy nước rút được vài trăm mét."
"Hạng tư, ngựa đua. Tám mươi tám ki lô mét một giờ trên đường đua."
"Hạng ba, cá cờ. Khoảng một trăm mười ki lô mét một giờ, kẻ bơi nhanh nhất đại dương."
"Hạng hai, báo săn. Một trăm mười hai ki lô mét một giờ, tăng tốc từ không lên một trăm chỉ trong ba giây."
"Và hạng nhất, chim cắt lớn! Ba trăm tám mươi chín ki lô mét một giờ khi lao bổ xuống săn mồi."
"Bạn đoán đúng mấy con? Theo dõi để xem thêm nhé!"
)
echo "{" > src/voice.json
for i in "${!IDS[@]}"; do
  id=${IDS[$i]}
  say -v Linh -r 185 -o "public/voice/$id.aiff" "${TEXTS[$i]}"
  afconvert -f WAVE -d LEI16@44100 "public/voice/$id.aiff" "public/voice/$id.wav" && rm "public/voice/$id.aiff"
  dur=$(afinfo "public/voice/$id.wav" | awk '/estimated duration/ {print $3}')
  sep=$([ $i -lt $((${#IDS[@]}-1)) ] && echo "," || echo "")
  echo "  \"$id\": $dur$sep" >> src/voice.json
done
echo "}" >> src/voice.json
