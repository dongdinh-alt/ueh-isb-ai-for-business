#!/bin/sh
# Gộp + nén CSS/JS cho bản chạy thật, gắn mã phiên bản (?v=hash) vào HTML.
# Sửa file nguồn dễ đọc (assets/css/base.css, ai.css, icons.css · assets/js/base.js, ai.js) rồi chạy:
#     sh tools/build.sh
# Cần Node (esbuild tải qua npx lần đầu). Thêm/bỏ icon → chạy tools/build-icons.py trước.
# (Dựa trên tools/build.sh của landing ISP.)
set -e
cd "$(dirname "$0")/.."
ESBUILD="npx --yes esbuild@0.25.10"

# CSS: trang chính = icons + base + ai ; trang cảm ơn = icons + base
cat assets/css/icons.css assets/css/base.css assets/css/ai.css > assets/css/.app.css
cat assets/css/icons.css assets/css/base.css > assets/css/.site.css
# lọc rule không dùng (tools/purgecss.config.cjs) rồi nén
mkdir -p assets/css/.purged
npx --yes purgecss@6.0.0 --config tools/purgecss.config.cjs --css assets/css/.app.css assets/css/.site.css --output assets/css/.purged/
$ESBUILD assets/css/.purged/.app.css  --minify --log-level=warning --outfile=assets/css/app.min.css
$ESBUILD assets/css/.purged/.site.css --minify --log-level=warning --outfile=assets/css/site.min.css
rm -rf assets/css/.app.css assets/css/.site.css assets/css/.purged

$ESBUILD assets/js/base.js --minify --log-level=warning --outfile=assets/js/base.min.js
$ESBUILD assets/js/ai.js   --minify --log-level=warning --outfile=assets/js/ai.min.js

v() { shasum "$1" | cut -c1-8; }
A=$(v assets/css/app.min.css); S=$(v assets/css/site.min.css); B=$(v assets/js/base.min.js); J=$(v assets/js/ai.min.js)
sed -i.bak -E \
  -e "s#assets/css/app\.min\.css(\?v=[^\"]*)?\"#assets/css/app.min.css?v=$A\"#" \
  -e "s#assets/js/base\.min\.js(\?v=[^\"]*)?\"#assets/js/base.min.js?v=$B\"#" \
  -e "s#assets/js/ai\.min\.js(\?v=[^\"]*)?\"#assets/js/ai.min.js?v=$J\"#" \
  index.html
sed -i.bak -E -e "s#assets/css/site\.min\.css(\?v=[^\"]*)?\"#assets/css/site.min.css?v=$S\"#" dang-ky-thanh-cong.html
rm -f index.html.bak dang-ky-thanh-cong.html.bak

for f in css/base.css css/ai.css css/app.min.css css/site.min.css js/base.js js/base.min.js js/ai.js js/ai.min.js; do
  printf '%-22s %7s bytes\n' "$f" "$(wc -c < assets/$f | tr -d ' ')"
done
