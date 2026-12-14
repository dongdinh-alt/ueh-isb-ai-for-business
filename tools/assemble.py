"""Ráp index.html từ tools/template.html + các khối tái sử dụng của landing ASIA Co-op (tools/coop-source.html).
Chỉ dùng 1 lần để dựng khung; sau đó chỉnh trực tiếp index.html."""
import re, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
coop = (root/'tools/coop-source.html').read_text(encoding='utf-8').split('\n')
def sl(a, b): return '\n'.join(coop[a-1:b])
blocks = {
  'profile': sl(3541, 3570), 'exchange': sl(3630, 3664), 'activities': sl(3665, 3687),
  'leadership': sl(3688, 3717), 'corp': sl(3718, 3743), 'admission': sl(3747, 3775),
  'form': sl(3776, 3865), 'footer': sl(3869, 3894),
}
def rep(s, a, b, n=1):
    assert s.count(a) >= 1, a
    return s.replace(a, b) if n == 0 else s.replace(a, b, n)
b = blocks
b['profile'] = rep(b['profile'], '<!-- 5 · CURRENT STUDENT PROFILE', '<!-- 7 · CURRENT STUDENT PROFILE (tái sử dụng ASIA Co-op)')
a = b['admission']
a = rep(a, '<!-- 7.5 · TUYỂN SINH (brief mục 7) -->', '<!-- 9 · TUYỂN SINH (tái sử dụng ASIA Co-op) -->')
a = rep(a, 'data-count="80">80<', 'data-count="50">50<')
a = rep(a, 'ASACoop_1', 'ISBCNTN_2')
a = rep(a, 'THPT 2026', 'THPT 2027')
a = rep(a, '<h2 class="h2" id="adm-title">Phương thức tuyển sinh <em>2027</em></h2>', '<h2 class="h2" id="adm-title">Phương thức tuyển sinh 2027</h2>')
a = rep(a, 'data-subj="Toán|Lịch sử|Tiếng Anh">D09', 'data-subj="Toán|Tin học|Tiếng Anh">X26')
b['admission'] = a
f = b['form']
f = rep(f, '<!-- 8 · FORM -->', '<!-- 10 · FORM (làm giống ASIA Co-op) -->')
f = rep(f, '<span>Rèn nội lực – Vững tương lai</span>', '<span>Vững Nội lực.<br>Sự nghiệp Bứt&nbsp;phá.</span>')
f = rep(f, 'action="ASIA-Coop-dang-ky-thanh-cong.html"', 'action="dang-ky-thanh-cong.html"')
f = rep(f, 'của ASIA Co-op.', 'của Trường Tài năng UEH.ISB.')
f = re.sub(r'\s*<!-- Form theo brief "Form đăng ký tư vấn ASIA Coop.pptx".*?-->', '', f)
f = rep(f, '<h2 class="h2 h2--light" id="reg-title">Đăng ký <em>tư vấn</em></h2>', '<h2 class="h2 h2--light" id="reg-title">Đăng ký tư vấn</h2>')
# "Nội dung cần tư vấn": không bắt buộc
f = rep(f, '<label for="f-msg">Nội dung cần tư vấn <span class="req">*</span></label>', '<label for="f-msg">Nội dung cần tư vấn</label>')
f = rep(f, ' placeholder="Bạn muốn được tư vấn về điều gì?" required></textarea>', ' placeholder="Bạn muốn được tư vấn về điều gì?"></textarea>')
f = rep(f, '\n          <p class="field__err">Vui lòng nhập nội dung cần tư vấn.</p>', '')
b['form'] = f
ft = b['footer']
ft = rep(ft, '<!-- 9 · FOOTER -->', '<!-- 11 · FOOTER -->')
ft = rep(ft, '<p class="footer__title"><span>Cử nhân</span> <span>ASIA Co-op</span></p>', '<p class="footer__title"><span>Cử nhân Tài năng</span> <span>AI for Business</span></p>')
ft = rep(ft, '<p class="footer__tagline">Bứt phá từ trải nghiệm</p>', '<p class="footer__tagline">Bứt phá từ công nghệ</p>')
ft = re.sub(r'    <div class="footer__globe-wrap".*?</canvas></div>', lambda _m: '    <div class="fviz" aria-hidden="true">\n      <div class="fviz__bars" data-fbars></div>\n      <div class="fviz__robot"><div class="aih__robot-float">\n        <span class="aih__trail"><i></i></span>\n        <img class="aih__tail" src="assets/img/hero/tail.webp" alt="" loading="lazy"><img class="aih__bot" src="assets/img/hero/robot.webp" alt="" loading="lazy">\n      </div></div>\n    </div>', ft, flags=re.S)
ft = ft.replace('.footer__contact li,.footer__globe-wrap">', '.footer__contact li,.fviz">')
b['footer'] = ft
# ảnh hồ sơ sinh viên: 3 sinh viên đồng phục (images/75.webp, cắt sát, nền trong suốt 1200×1021 + bản 720)
b['profile'] = rep(b['profile'], '<img src="assets/coop/img/c16-9149ffe6.webp" alt="Sinh viên UEH.ISB cầm máy tính bảng, đeo thẻ sinh viên" width="1049" height="2000"',
                   '<img src="assets/img/profile-students.webp" srcset="assets/img/profile-students-720.webp 720w, assets/img/profile-students.webp 1200w" sizes="(max-width: 767px) 90vw, 560px" alt="Ba sinh viên UEH.ISB mặc đồng phục, cầm máy tính xách tay và sổ tay" width="1200" height="1021"')
# số liệu hoạt động: ngắt dòng theo cụm nghĩa
for k in b:
    b[k] = b[k].replace('<p>hoạt động đa<br>dạng mỗi năm</p>', '<p>hoạt động<br>đa dạng mỗi năm</p>').replace('<p>câu lạc bộ chuyên<br>môn và sở thích</p>', '<p>câu lạc bộ<br>chuyên môn &amp; sở thích</p>')
# Leadership + Mạng lưới DN: bản gọn (ai.css › .exp-block--tight) để 2 khối lọt cùng 1 màn hình
for k in ('leadership', 'corp'):
    b[k] = rep(b[k], '<div class="exp-block">', '<div class="exp-block exp-block--tight">')
# Mạng lưới DN: dời 2 hàng logo vào box 95% (ô trắng cạnh số liệu) → bỏ hàng logo riêng bên dưới
m = re.search(r'\n[ \t]*<!-- logo doanh nghiệp[^\n]*-->\n[ \t]*(<div class="logo-marquee[^\n]*\n(?:[ \t]*<div class="logo-marquee__track[^\n]*\n)+[ \t]*</div>)', b['corp'])
assert m, 'logo-marquee'
mq = m.group(1).replace(' reveal"', '"').replace('\n        <div class="logo-marquee__track', '\n              <div class="logo-marquee__track').replace('\n      </div>', '\n            </div>')
b['corp'] = b['corp'].replace(m.group(0), '')
b['corp'] = rep(b['corp'], '''        <article class="bento__card bento__card--red spot reveal">
          <div class="bignum" data-count="95">95<sup>%</sup></div>
          <p>đại diện doanh nghiệp đánh giá cao sinh viên UEH.ISB tại Leadership Mock Interview</p>
        </article>''', '''        <article class="bento__card bento__card--red corp__hero spot reveal">
          <blockquote class="corp__quote">
            <p>“Đây là những ứng viên chúng tôi muốn tuyển ngay.”</p>
            <footer>– Khách mời doanh nghiệp tham gia Mock Interview chia sẻ.</footer>
          </blockquote>
          <div class="corp__logos">
            ''' + mq + '''
          </div>
        </article>''')
# card trắng: 96% + 5 tiêu chí (thay "3 khía cạnh")
m = re.search(r'<article class="bento__card corp__wide spot reveal">.*?</article>', b['corp'], re.S)
assert m, 'corp__wide'
CRIT = [('student', 'Kiến thức chuyên môn cập nhật'), ('cpu', 'Năng lực ứng dụng công nghệ'), ('lightbulb-filament', 'Tư duy phản biện sắc bén'),
        ('briefcase', 'Tác phong chuyên nghiệp'), ('rocket-launch', 'Bản lĩnh và sự tự tin')]
b['corp'] = b['corp'].replace(m.group(0), '<article class="bento__card corp__wide corp__crit spot reveal">\n'
    '          <div class="corp__lead"><div class="bignum" data-count="96">96<sup>%</sup></div>\n'
    '          <p>đại diện doanh nghiệp đánh giá cao năng lực sinh viên UEH.ISB nổi bật ở 5 tiêu chí:</p></div>\n'
    '          <ul class="asp3 asp5">' + ''.join(f'<li><i class="ph-bold ph-{i}" aria-hidden="true"></i><span>{t}</span></li>' for i, t in CRIT) + '</ul>\n'
    '        </article>')
b['corp'] = rep(b['corp'], '<div class="corp">', '<div class="corp corp--v2">')
# bản đồ trao đổi: 32+ trường, nhãn gốc "Việt Nam", chip theo cụm ASEAN → châu Á → châu Âu → Bắc Mỹ
x = b['exchange']
x = rep(x, '<span data-count="30">30</span>', '<span data-count="32">32</span>')
x = rep(x, 'text-anchor="start">TP.HCM</text>', 'text-anchor="start">Việt Nam</text>')
x = x.replace('Thuỵ Sĩ', 'Thụy Sĩ')
m = re.search(r'(<ul class="xmap__list"[^>]*>)(.*?)</ul>', x, re.S)
lis = {c: li for li, c in re.findall(r'(<li data-k="[a-z]+"><button[^>]*data-c="([a-z]+)".*?</li>)', m.group(2))}
ORDER = ['id', 'my', 'sg', 'th', 'tw', 'kr', 'jp', 'at', 'de', 'nl', 'fr', 'fi', 'ch', 'ca']
assert sorted(ORDER) == sorted(lis), list(lis)
allli = re.match(r'<li class="xmap__all">.*?</li>', m.group(2)).group(0)
x = x.replace(m.group(0), m.group(1) + allli + ''.join(lis[c] for c in ORDER) + '</ul>')
b['exchange'] = x
# tuyển sinh: tạm ẩn cả section (link menu cũng đã comment trong template)
b['admission'] = rep(b['admission'], 'id="tuyen-sinh" aria-labelledby="adm-title">', 'id="tuyen-sinh" aria-labelledby="adm-title" hidden>')
# gallery hoạt động: 5 nhóm theo thư mục "Hình Landingpage", ảnh không chú thích (sinh bởi tools/build-act-gallery.py)
m = re.search(r'[ \t]*<!-- Gallery tương tác[^\n]*-->\n[ \t]*<div class="actx reveal".*?\n[ \t]*</div>\n[ \t]*</div>', b['activities'], re.S)
assert m, 'actx'
b['activities'] = b['activities'].replace(m.group(0), '      <!-- Gallery tương tác: tab nhóm hoạt động + accordion ảnh (tự chuyển, dừng khi hover), không chú thích -->\n'
                                          + (root/'tools/actx-gallery.html').read_text(encoding='utf-8'))
m = re.search(r'<select id="f-city" name="city" required>(.*?)</select>', b['form'], re.S)
b['cities'] = m.group(1).replace('Chọn tỉnh/TP', 'Chọn tỉnh/thành phố')
# ảnh hoạt động: thêm bản 640px cho mobile (tạo bằng Pillow, tên <ảnh>-640.webp)
for k in b:
    b[k] = re.sub(r'<img src="(assets/coop/img/c(?:1[7-9]|2\d|3[0-8])-[0-9a-f]+)\.webp"',
                  lambda m: '<img src="%s.webp" srcset="%s-640.webp 640w, %s.webp 1200w" sizes="(max-width: 767px) 80vw, 600px"' % (m.group(1), m.group(1), m.group(1)), b[k])
html = (root/'tools/template.html').read_text(encoding='utf-8')
for k, v in b.items():
    html = rep(html, f'<!--@{k}-->', v)
assert '<!--@' not in html
(root/'index.html').write_text(html, encoding='utf-8')
print('ok', len(html))
