# Landing AI for Business — Trường Tài năng UEH.ISB (CIRCLE 26-27)

Trang tĩnh, mở `index.html` qua một static server bất kỳ (vd. `python3 -m http.server`). Deploy Vercel: project `ueh-isb-ai-for-business` (team dongdinhdesign-2910s-projects) → https://ueh-isb-ai-for-business.vercel.app — chạy `sh tools/build.sh` rồi `npx vercel deploy --prod`. `vercel.json` đặt cache 1 năm cho `/assets/` (giống ISP); `.vercelignore` loại tools/, README, .env*.

## Build (bắt buộc sau khi sửa CSS/JS)
HTML dùng bản nén: `assets/css/app.min.css` (= icons + base + ai), `site.min.css` (trang cảm ơn), `assets/js/base.min.js`, `ai.min.js`.
Sửa file nguồn rồi chạy:
Class gắn bằng JS mà không có nguyên văn trong mã (ghép chuỗi) → thêm vào safelist của `tools/purgecss.config.cjs`, nếu không sẽ bị lọc mất.
```
sh tools/build.sh                 # PurgeCSS lọc rule không dùng (tools/purgecss.config.cjs) → esbuild nén → gắn ?v=hash vào HTML
python3 tools/build-icons.py      # chỉ khi thêm/bỏ icon Phosphor (cần: pip install fonttools brotli)
```

```
index.html                 toàn bộ nội dung (copy theo brief "[CIRCLE 26-27] UEH.ISB LP.xlsx")
dang-ky-thanh-cong.html    trang đăng ký thành công (form chính + popup chuyển tới đây)
assets/css/base.css        design system của landing ASIA Co-op (token, header, slider, form, footer…) — giữ nguyên
assets/css/ai.css          header kiểu isp-landing-2026 + hero + các section mới
assets/css/icons.css       icon Phosphor rút gọn (sinh bởi tools/build-icons.py) + assets/fonts/phosphor-*.woff2
assets/js/base.js          JS của ASIA Co-op (menu, reveal, count-up, slider, map, gallery, leadership, form)
assets/js/ai.js            entrance hero (GSAP), parallax, robot + tia sáng, glitch, 3 trụ cột (three.js + ScrollTrigger ghim khung), tab ứng dụng, mạng nơ-ron, donut cấu trúc chương trình, popup video YouTube, thanh data footer, popup form
assets/vendor/             GSAP 3.12.5 + ScrollTrigger (copy từ isp-landing-2026)
assets/img/hero/           layer xuất từ AI_16-9.psd + Element/ (bg, fin, model, robot, tail; title-ai chỉ còn làm mẫu — chữ AI FOR BUSINESS giờ là text thật + glitch CSS .gtx)
assets/coop/img/           ảnh tách từ ASIA-Coop-LP.html (gallery, logo DN, icon GIF)
assets/fonts/              Mona Sans (variable, đã cắt trục) + icon Phosphor rút gọn
assets/logo/               UEHISB-white.svg (header/nền tối), UEHISB-color.svg
tools/assemble.py          script đã dùng để ráp khung từ template + các section ASIA Co-op (chỉ chạy lại nếu muốn dựng lại từ đầu)
```

## Hero
Stage 1920×1080 đơn vị PSD, co giãn bằng `--u` (desktop/tablet ≥768) — vị trí từng layer lấy đúng bbox trong PSD.
≤767px dùng stage dọc 1080 đơn vị ngang (chữ trên, model dưới). Icon Phosphor tự host, chỉ gồm icon đang dùng.
QA: `__heroTL.progress(1)` trong console để nhảy tới cuối entrance; `__pv.state.m = 0..4; __pv.render()` để xem từng hình của 3 trụ cột.
three.js 0.149 tải từ jsDelivr, chỉ khi cuộn tới gần khối 3 trụ cột (không có WebGL → hiện lõi tĩnh + chú thích cuối).
Ảnh model: `<picture>` — mobile dùng `model-m.webp` (đã cắt đúng vùng hiển thị), desktop `model-800/1200/1569.webp`. Ảnh hoạt động có bản `-640.webp` cho mobile.

## Lighthouse (2026-11-16, server mô phỏng Vercel: gzip + cache)
Mobile: Performance 91–94 · Accessibility 100 · Best Practices 100 · SEO 100 (trước tối ưu: 63 · 97 · 100 · 100)
Desktop: 100 · 100 · 100 · 100 (trước: 85 · 97 · 100 · 100)
Font Mona Sans (variable) đã cắt trục còn wght 500–800 · wdth 100–125% → `assets/fonts/mona-latin|mona-latin-ext|mona-viet.woff2` (2 file trang tải: 108 → 73 KB).
Quy ước chữ: độ đậm chỉ 500 (thường) · 700 (tiêu đề/nút/nhãn) · 800 (chữ lớn); độ rộng chỉ 100% hoặc 125%. Giá trị ngoài khoảng này trình duyệt sẽ ép về biên.
Chữ nhỏ nhất 12px (Lighthouse trừ điểm nếu nhiều chữ < 12px).
Carousel chia sẻ + dải ảnh hoạt động chỉ nhân bản thẻ khi cuộn tới gần (`whenNear` trong base.js) → DOM lúc tải 1.459 phần tử (trước 2.048).

## Còn chờ nội dung / asset (đánh dấu `TODO` trong code)
- **Ứng dụng AI**: đang minh hoạ bằng bảng điều khiển SVG; có thể thay ảnh bối cảnh thật.
- Gửi form về CRM/Google Sheet (`base.js`, mục form validation); link Chính sách bảo mật / Điều khoản.
