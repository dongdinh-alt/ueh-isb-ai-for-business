"""Gallery "Hoạt động sinh viên": chuyển ảnh từ thư mục ../Hình Landingpage/<nhóm>/ sang webp
(bản 1200px + bản 640px cho mobile) vào assets/img/act/, rồi ghi tools/actx-gallery.html
(tab + dải ảnh, không chú thích) để tools/assemble.py chèn vào index.html.
Cần Pillow:  python3 tools/build-act-gallery.py   (chọn ảnh: sửa danh sách GROUPS bên dưới)."""
import html, pathlib, unicodedata
from PIL import Image, ImageOps
Image.MAX_IMAGE_PIXELS = None
root = pathlib.Path(__file__).resolve().parent.parent
src = root.parent / 'Hình Landingpage'
out = root / 'assets/img/act'; out.mkdir(parents=True, exist_ok=True)

# (slug, tên tab = tên thư mục, [(tiền tố tên file, mô tả ảnh cho alt)])
GROUPS = [
  ('ket-noi', 'Tài năng Kết nối', [
    ('1789931673389_', 'Sinh viên tạo dáng tại sự kiện Đối thoại tài năng – Hack nội lực'),
    ('WD 2026', 'Tân sinh viên trên sân khấu chương trình chào đón UEH.ISB'),
    ('club 1', 'Nhóm sinh viên chụp ảnh vui nhộn tại hoạt động câu lạc bộ'),
    ('KO_1789931673436_', 'Sinh viên tại gian hàng giới thiệu câu lạc bộ'),
    ('701896109_', 'Sinh viên và giảng viên chụp ảnh tập thể trong lớp học'),
    ('diy 2', 'Sinh viên cùng làm đồ thủ công tại workshop DIY'),
    ('kem', 'Sinh viên tại gian hàng kem trong ngày hội trải nghiệm'),
  ]),
  ('hoc-thuat', 'Cuộc thi Học thuật', [
    ('542932878_', 'Đội thi sinh viên nhận giải tại cuộc thi do Deloitte tổ chức'),
    ('674261237_', 'Sinh viên đạt giải Vàng Vietnam Young Lions'),
    ('898509525_', 'Đội thi sinh viên thuyết trình trước ban giám khảo'),
    ('ẢNH CHÚC MỪNG SINH VIÊN ĐẠT GIẢI (1)', 'Sinh viên nhận giải Nhất cuộc thi Chinh phục nhà tuyển dụng 2025'),
    ('ẢNH CHÚC MỪNG SINH VIÊN ĐẠT GIẢI (2)', 'Đội thi sinh viên tại vòng chung kết Hackathon Digiport Logistics 2025'),
    ('ẢNH CHÚC MỪNG SINH VIÊN ĐẠT GIẢI.png', 'Sinh viên nhận hoa và giải thưởng tại đêm chung kết cuộc thi'),
    ('ZAN_1061', 'Sinh viên nhận giải Nhất vòng chung kết cuộc thi Chinh phục nhà tuyển dụng 2026'),
  ]),
  ('nghe-thuat', 'Nghệ thuật', [
    ('476827473_', 'Tiết mục nhảy hiện đại của sinh viên trên sân khấu'),
    ('476613136_', 'Nhóm nhảy sinh viên biểu diễn trước màn hình LED'),
    ('DSC03766', 'Sinh viên hát và chơi guitar trên sân khấu'),
    ('494371072_', 'Tiết mục biểu diễn với hiệu ứng pháo giấy trên sân khấu'),
    ('904938800_', 'Tiết mục múa truyền thống của sinh viên'),
    ('DSC09473', 'Sinh viên biểu diễn tại đêm nhạc Innervate'),
    ('Hát - LOM', 'Sinh viên biểu diễn tại chương trình The Breakthrough'),
  ]),
  ('the-thao', 'Thể thao', [
    ('476099364_', 'Sinh viên thi đấu bóng rổ'),
    ('476234507_', 'Sinh viên dẫn bóng trên sân bóng rổ ngoài trời'),
    ('476445011_', 'Sinh viên thi đấu bóng đá trên sân cỏ'),
    ('476162256_', 'Vận động viên sinh viên chụp ảnh cùng linh vật ISB Games'),
    ('669773396_', 'Đội bóng sinh viên cổ vũ nhau trước trận đấu'),
    ('910835383_', 'Đội bóng sinh viên nhận cúp vô địch 2026'),
    ('games 2', 'Sinh viên tham gia trò chơi vận động trong nhà'),
  ]),
  ('tinh-nguyen', 'Tình nguyện', [
    ('627650842_', 'Sinh viên tình nguyện cùng các em nhỏ và đoàn lân'),
    ('482093102_', 'Sinh viên tình nguyện gói bánh cùng người dân'),
    ('625022951_', 'Sinh viên tình nguyện gói bánh tại chương trình thiện nguyện'),
    ('843884053_', 'Sinh viên tình nguyện dắt tay em nhỏ đến lớp'),
    ('844965725_', 'Sinh viên tình nguyện làm đồ trang trí cùng các em nhỏ'),
    ('845257618_', 'Sinh viên tình nguyện biểu diễn tại chương trình kỷ niệm'),
    ('482303133_', 'Đoàn sinh viên tình nguyện chụp ảnh tập thể'),
  ]),
]

def save(im, path, w):
    if im.width > w: im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    im.save(path, 'WEBP', quality=78, method=6)

tabs, decks = [], []
for gi, (slug, label, items) in enumerate(GROUPS):
    folder = next(d for d in src.iterdir() if d.is_dir() and unicodedata.normalize('NFC', d.name) == label)
    files = sorted(f for f in folder.iterdir() if f.suffix.lower() in ('.jpg', '.jpeg', '.png'))
    on = gi == 0
    tabs.append(f'<button type="button" class="xmap__tab actx__tab" data-cat="{slug}" aria-pressed="{str(on).lower()}">{html.escape(label)}</button>')
    panels = []
    for i, (pre, alt) in enumerate(items):
        nfc = lambda t: unicodedata.normalize('NFC', t)   # tên file macOS dạng NFD
        hit = [f for f in files if nfc(f.name).startswith(nfc(pre))]
        assert len(hit) == 1, (label, pre, [f.name for f in hit])
        im = ImageOps.exif_transpose(Image.open(hit[0])).convert('RGB')
        base = f'{slug}-{i + 1:02d}'
        save(im, out / f'{base}.webp', 1200); save(im, out / f'{base}-640.webp', 640)
        a = html.escape(alt, quote=True); act = i == 0
        panels.append(
            f'<button type="button" class="actx__panel{" is-active" if act else ""}" style="--i:{i}" aria-expanded="{str(act).lower()}" aria-label="{a}">'
            f'<img src="assets/img/act/{base}.webp" srcset="assets/img/act/{base}-640.webp 640w, assets/img/act/{base}.webp 1200w" '
            f'sizes="(max-width: 767px) 80vw, 600px" alt="{a}" loading="lazy">'
            f'<span class="actx__num">{i + 1:02d}</span><span class="actx__bar" aria-hidden="true"></span></button>')
        print(base, hit[0].name, im.size)
    decks.append(f'          <div class="actx__deck" data-cat="{slug}"{"" if on else " hidden"}>' + ''.join(panels) + '</div>')

snippet = (f'      <div class="actx reveal" data-cat="{GROUPS[0][0]}">\n'
           f'        <div class="actx__tabs" role="group" aria-label="Lọc theo nhóm hoạt động">' + ''.join(tabs) + '</div>\n'
           f'        <div class="actx__stage">\n' + '\n'.join(decks) + '\n        </div>\n      </div>')
(root / 'tools/actx-gallery.html').write_text(snippet, encoding='utf-8')
print('ok')
