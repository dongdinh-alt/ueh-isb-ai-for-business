// Lọc rule CSS không dùng (phần lớn là của các section ASIA Co-op không có trên trang này).
// Quét HTML + JS nguồn: class nào xuất hiện (kể cả trong chuỗi JS) thì giữ.
// Class do JS ghép chuỗi động mà không có nguyên văn trong mã → thêm vào safelist.
module.exports = {
  content: ['index.html', 'dang-ky-thanh-cong.html', 'assets/js/base.js', 'assets/js/ai.js'],
  safelist: {
    standard: [/^is-/, /^has-/, 'js', 'aih-go', 'is-ready-fallback', 'pin-spacer'],
    greedy: [/data-/, /aria-/],
  },
  keyframes: false,
  fontFace: false,
  variables: false,
};
