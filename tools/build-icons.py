#!/usr/bin/env python3
"""
Rút gọn font icon Phosphor (Bold + Fill) chỉ còn các icon trang thật sự dùng (~150 KB/bộ → vài KB),
tự host thay cho 2 file CSS + font tải từ unpkg (chặn render, Lighthouse trừ điểm).

Quét *.html và assets/js/*.js tìm class `ph-<tên>` đi kèm `ph-bold` / `ph-fill`, rồi:
  - ghi assets/fonts/phosphor-bold.woff2, assets/fonts/phosphor-fill.woff2
  - ghi assets/css/icons.css (@font-face + mã glyph của từng icon)

Chạy lại mỗi khi thêm/bỏ icon:   python3 tools/build-icons.py
Cần fontTools + brotli (pip install fonttools brotli). Nguồn tải từ unpkg (@phosphor-icons/web@2.1.1).
(Dựa trên tools/build-icons.py của landing ISP.)
"""
import io, os, re, sys, urllib.request
from fontTools import subset
from fontTools.ttLib import TTFont

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
CDN = 'https://unpkg.com/@phosphor-icons/web@2.1.1/src/'
WEIGHTS = {'bold': ('Phosphor-Bold', 'Phosphor-Bold.woff2'), 'fill': ('Phosphor-Fill', 'Phosphor-Fill.woff2')}
NON_ICON = {'ph-bold', 'ph-light', 'ph-fill', 'ph-thin', 'ph-duotone', 'ph-regular'}

def get(url):
    return urllib.request.urlopen(url).read()

# 1) gom icon theo bộ: tìm trong từng class="..." / chuỗi JS có 'ph-bold' hoặc 'ph-fill'
files = [os.path.join(ROOT, f) for f in os.listdir(ROOT) if f.endswith('.html')]
files += [os.path.join(ROOT, 'assets/js', f) for f in os.listdir(os.path.join(ROOT, 'assets/js')) if f.endswith('.js') and not f.endswith('.min.js')]
used = {w: set() for w in WEIGHTS}
for f in files:
    txt = open(f, encoding='utf-8').read()
    for chunk in re.findall(r'(?:class="|\')([^"\']*\bph-(?:bold|fill)\b[^"\']*)', txt):
        names = set(re.findall(r'\bph-[a-z0-9-]+', chunk)) - NON_ICON
        for w in WEIGHTS:
            if re.search(r'\bph-' + w + r'\b', chunk):
                used[w] |= names

css_out = ['/* ICONS — sinh bởi tools/build-icons.py, không sửa tay */']
for w, (family, fname) in WEIGHTS.items():
    if not used[w]:
        continue
    css_src = get(CDN + w + '/style.css').decode()
    codes = dict(re.findall(r'\.ph-' + w + r'\.(ph-[a-z0-9-]+):before\s*\{\s*content:\s*"\\([0-9a-f]+)"', css_src))
    missing = sorted(n for n in used[w] if n not in codes)
    if missing:
        sys.exit(f'icon không có trong bộ {w}: {missing}')
    names = sorted(used[w])
    font = TTFont(io.BytesIO(get(CDN + w + '/' + fname)))
    opts = subset.Options(); opts.flavor = 'woff2'; opts.layout_features = []; opts.name_IDs = []; opts.notdef_outline = True
    sub = subset.Subsetter(opts); sub.populate(unicodes=[int(codes[n], 16) for n in names]); sub.subset(font)
    out = os.path.join(ROOT, 'assets/fonts', 'phosphor-' + w + '.woff2')
    os.makedirs(os.path.dirname(out), exist_ok=True)
    font.flavor = 'woff2'; font.save(out)
    css_out.append(f'@font-face{{font-family:"{family}";src:url("../fonts/phosphor-{w}.woff2") format("woff2");font-weight:normal;font-style:normal;font-display:block}}')
    css_out.append(f'.ph-{w}{{font-family:"{family}"!important;speak:never;font-style:normal;font-weight:normal;font-variant:normal;text-transform:none;line-height:1;letter-spacing:0;-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale}}')
    css_out += [f'.ph-{w}.{n}:before{{content:"\\{codes[n]}"}}' for n in names]
    print(f'{w}: {len(names)} icon → {out} ({os.path.getsize(out)} B)')

open(os.path.join(ROOT, 'assets/css/icons.css'), 'w', encoding='utf-8').write('\n'.join(css_out) + '\n')
print('→ assets/css/icons.css')
