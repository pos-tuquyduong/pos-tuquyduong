#!/usr/bin/env python3
"""DT-DINH-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/DT-DINH-1/dot_bien.py [tên...]        (không tên = chạy hết; ĐỐI CHỨNG trước: bản chưa đột biến phải XANH)
    python3 viec/DT-DINH-1/dot_bien.py --liet-ke       (chỉ in danh sách)
    python3 viec/DT-DINH-1/dot_bien.py --cay-goc <sha> (bằng chứng ĐỎ: dist + index.css + bộ kiểm của commit sha, chạy bài thử HIỆN TẠI)

Chép client/dist + client/index.html + client/src/index.css + kiem_tra_truoc_khi_giao.js ra thư mục tạm (BẢN CHÉP THẬT), thay chuỗi (mỗi chuỗi phải khớp ĐÚNG
số lần ghi sẵn — không khớp là HỎNG, K3), chạy `node cong_cu/thu_DTDINH1.js --goc <bản sao>`. File css build có tên băm → đọc từ dist/index.html ('CSS' bên dưới).
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập (không có dòng SỐ CA) hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
BAI = 'cong_cu/thu_DTDINH1.js'
KT, HTML, SRC = 'kiem_tra_truoc_khi_giao.js', 'client/index.html', 'client/src/index.css'
DAI = 'body:before{content:"";position:fixed;top:0;left:0;right:0;height:env(safe-area-inset-top);background:var(--kem);pointer-events:none;z-index:40}'
MK = 'body:has(.mk):before{display:none}'
SB = 'height:100vh;top:env(safe-area-inset-top);left:env(safe-area-inset-left);height:calc(100vh - env(safe-area-inset-top))'
D = lambda a, b: [('CSS', DAI, DAI.replace(a, b), 1)]   # đổi MỘT mẩu trong dải
MED = lambda x: '@media (max-width:768px){' + x + '}'
TH = lambda x: D('pointer-events', x + ';pointer-events')                          # thêm MỘT khai báo vào trong luật dải
SAU = lambda x: [('CSS', DAI, DAI + 'body:before{' + x + '}', 1)]                  # thêm luật `body:before{…}` đặt sau dải

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  ('BV-BO-DAI', [('CSS', DAI, '', 1)], r'✗ A1a '),
  ('BV-BO-PADDING-BODY', [('CSS', 'min-height:100vh;padding-top:env(safe-area-inset-top);', 'min-height:100vh;', 1)], r'✗ A3a '),
  ('BV-BO-LUAT-AN-MAN-KHACH', [('CSS', MK, '', 1)], r'✗ A2d '),
  ('BV-BO-CHAY-BAI-KHOI-BO-KIEM', [(KT, "chayBaiThat('cong_cu/thu_DTDINH1.js');", "// chayBaiThat('cong_cu/thu_DTDINH1.js');", 1)], r'✗ B1 '),
  ('VS-NEN-RGBA-NUA-TRONG', D('background:var(--kem)', 'background:rgba(254,247,237,.5)'), r'✗ A1e '),
  ('VS-NEN-TRANSPARENT', D('background:var(--kem)', 'background:transparent'), r'✗ A1e '),
  ('VS-NEN-BLUR', D('pointer-events', 'backdrop-filter:blur(8px);pointer-events'), r'✗ A1e '),
  ('VS-NEN-OPACITY-NUA', D('pointer-events', 'opacity:.5;pointer-events'), r'✗ A1e '),
  ('VS-NEN-TRANG', D('background:var(--kem)', 'background:#fff'), r'✗ A1d '),
  ('VS-THEME-COLOR-LECH', [(HTML, 'content="#FEF7ED"', 'content="#FFFFFF"', 1)], r'✗ A1d '),
  ('VS-CAO-0-CUNG', D('height:env(safe-area-inset-top)', 'height:0'), r'✗ A1a '),
  ('VS-CAO-THEM-10PX', D('height:env(safe-area-inset-top)', 'height:calc(env(safe-area-inset-top) + 10px)'), r'✗ A1a '),
  ('VS-LECH-TOP-1PX', D('top:0;left', 'top:1px;left'), r'✗ A1b '),
  ('VS-CHI-O-DIEN-THOAI', [('CSS', DAI, MED(DAI), 1)], r'✗ A1c '),
  ('VS-THIEU-CONTENT', D('content:"";', ''), r'✗ A1g '),
  ('VS-THIEU-POINTER-EVENTS', D('pointer-events:none;', ''), r'✗ A1f '),
  # ── làm dải TÀNG HÌNH bằng cách khác (người soát vòng 1 dựng 19 cách, 11 lọt): khai báo thêm trong luật dải → A1h; luật đè sau lưng / luật ẩn rộng → A1i ──
  # (tên viết NGUYÊN VĂN từng dòng, không sinh bằng vòng lặp — cổng A17 đọc tên ở đầu dòng)
  ('VS-TANG-HINH-DISPLAY-NONE', TH('display:none'), r'✗ A1h '),
  ('VS-TANG-HINH-VISIBILITY', TH('visibility:hidden'), r'✗ A1h '),
  ('VS-TANG-HINH-TRANSFORM', TH('transform:translateY(-100%)'), r'✗ A1h '),
  ('VS-TANG-HINH-MARGIN-TOP', TH('margin-top:-50px'), r'✗ A1h '),
  ('VS-TANG-HINH-WIDTH-0', TH('width:0'), r'✗ A1h '),
  ('VS-TANG-HINH-CLIP-PATH', TH('clip-path:inset(100%)'), r'✗ A1h '),
  ('VS-TANG-HINH-MIX-BLEND', TH('mix-blend-mode:multiply'), r'✗ A1h '),
  ('VS-LUAT-DE-SAU-LUNG-DISPLAY-NONE', SAU('display:none'), r'✗ A1i '),
  ('VS-LUAT-DE-SAU-LUNG-HEIGHT-0', SAU('height:0'), r'✗ A1i '),
  ('VS-LUAT-DE-SAU-LUNG-NEN-TRONG-SUOT', SAU('background:transparent'), r'✗ A1i '),
  ('VS-LUAT-DE-SAU-LUNG-Z-5', SAU('z-index:5'), r'✗ A1i '),
  ('VS-MK-AN-RONG-QUA', [('CSS', MK, 'body:has(div):before{display:none}' + MK, 1)], r'✗ A1i '),
  ('VS-MK-THEM-KHAI-BAO', [('CSS', MK, MK.replace('display:none', 'display:none;height:0'), 1)], r'✗ A1i '),
  # ── vòng 2 (người soát lần 2 dựng 31 cách, 29 lọt): @-rule, khai trùng / !important, luật lồng, --kem, phần tử giả khác, gốc trang, padding, lớp phủ mới, viewport-fit ──
  ('VS-SUPPORTS-AN-DAI', [('CSS', DAI, DAI + '@supports (display:block){body:before{display:none}}', 1)], r'✗ A1i '),
  ('VS-LAYER-AN-DAI', [('CSS', DAI, DAI + '@layer x{body:before{display:none!important}}', 1)], r'✗ A1i '),
  ('VS-LONG-AN-DAI', [('CSS', MK, MK + 'body{&:before{display:none}}', 1)], r'✗ A1j '),
  ('VS-TRUNG-CAO-0-IMPORTANT', D('height:env(safe-area-inset-top)', 'height:0!important;height:env(safe-area-inset-top)'), r'✗ A1h '),
  ('VS-TRUNG-NEN-TRONG-IMPORTANT', D('background:var(--kem)', 'background:transparent!important;background:var(--kem)'), r'✗ A1h '),
  ('VS-TRUNG-POINTER-IMPORTANT', D('pointer-events:none', 'pointer-events:auto!important;pointer-events:none'), r'✗ A1h '),
  ('VS-TRUNG-Z-5-IMPORTANT', D('z-index:40', 'z-index:5!important;z-index:40'), r'✗ A1h '),
  ('VS-Z-40.0', D('z-index:40', 'z-index:40.0'), r'✗ A2a '),
  ('VS-Z-4E1', D('z-index:40', 'z-index:4e1'), r'✗ A2a '),
  ('VS-CONTENT-NONE', D('content:""', 'content:none'), r'✗ A1g '),
  ('VS-KEM-DINH-NGHIA-LAI-O-ROOT', [('CSS', MK, MK + ':root{--kem:transparent}', 1)], r'✗ A1d '),
  ('VS-KEM-DINH-NGHIA-LAI-O-BODY', [('CSS', MK, MK + 'body{--kem:transparent}', 1)], r'✗ A1d '),
  ('VS-SAO-BEFORE-AN-DAI', [('CSS', MK, MK + '*:before{display:none}', 1)], r'✗ A1i '),
  ('VS-DAI-O-AFTER-KHONG-KHOP-LUAT-AN', [('CSS', DAI, DAI.replace('body:before', 'body:after'), 1)], r'✗ A1i '),
  ('VS-BODY-TRANSFORM', [('CSS', MK, MK + 'body{transform:translateZ(0)}', 1)], r'✗ A1j '),
  ('VS-HTML-FILTER', [('CSS', MK, MK + 'html{filter:none}', 1)], r'✗ A1j '),
  ('VS-BODY-DISPLAY-NONE-CHI-TRINH-DUYET-BAT', [('CSS', MK, MK + 'body{display:none}', 1)], r'✗ C1 '),
  ('VS-PADDING-BODY-VIET-GON-0', [('CSS', MK, MK + 'body{padding:0}', 1)], r'✗ A3a '),
  ('VS-PADDING-HTML-BODY-0', [('CSS', MK, MK + 'html body{padding-top:0}', 1)], r'✗ A3a '),
  ('VS-LOP-PHU-MOI-BON-CANH-Z-THAP', [('CSS', MK, MK + '.lop-moi{position:fixed;top:0;left:0;right:0;bottom:0;z-index:10}', 1)], r'✗ A2b '),
  ('VS-LOP-PHU-MOI-KHONG-Z', [('CSS', MK, MK + '.lop-moi{position:fixed;inset:0 0 0 0}', 1)], r'✗ A2b '),
  ('VS-BO-VIEWPORT-FIT-COVER', [('client/dist/index.html', 'viewport-fit=cover', 'width=device-width', 1)], r'✗ A1k '),
  # ── vòng 3 (người soát lần 3, đo điểm ảnh thật): z-index không phải số, thanh khác dính top:0, luật ẩn gắn class của body ──
  ('VS-Z-CALC-NOI-DUNG', [('CSS', MK, MK + '.main-content{position:relative;z-index:calc(40 + 1)}', 1)], r'✗ A2e '),
  ('VS-THANH-FIXED-TOP-0-Z-100', [('CSS', MK, MK + '.thanh-moi{position:fixed;top:0;z-index:100}', 1)], r'✗ A2f '),
  ('VS-HEADER-STICKY-TOP-0', [('CSS', MK, MK + '.hd{position:sticky;top:0;z-index:10}', 1)], r'✗ A2f '),
  ('VS-BODY-CLASS-AN-DAI', [('CSS', MK, MK + 'body.no-scroll:before{display:none}', 1)], r'✗ A1i '),
  # ── ĐỐI CHỨNG NGƯỢC (K5/K2): đổi vô hại thì bài PHẢI XANH — mẫu None = phải xanh ──
  ('K5-RESET-SAO-BEFORE-AFTER', [('CSS', MK, MK + '*,*:before,*:after{box-sizing:border-box}', 1)], None),
  ('K5-BODY-AFTER-KHAC-PHAN-TU-GIA', [('CSS', MK, MK + 'body:after{content:""}', 1)], None),
  ('K5-HAU-DUE-CUA-BODY-HOP-LE', [('CSS', MK, MK + 'body.dang-in .the:before{content:""}', 1)], None),
  ('K2-HAI-CHAM-BUILD-DOI-KIEU', [('CSS', DAI, DAI.replace('body:before', 'body::before'), 1), ('CSS', MK, MK.replace(':before', '::before'), 1)], None),
  ('VS-Z-DUOI-NOI-DUNG', D('z-index:40', 'z-index:5'), r'✗ A2a '),
  ('VS-Z-NGANG-NOI-DUNG-30', D('z-index:40', 'z-index:30'), r'✗ A2a '),
  ('VS-Z-KHONG-PHAI-SO', D('z-index:40', 'z-index:auto'), r'✗ A2a '),
  ('VS-Z-NGANG-LOP-PHU-NHO-50', D('z-index:40', 'z-index:50'), r'✗ A2b '),
  ('VS-Z-TREN-LOP-PHU-NHO-55', D('z-index:40', 'z-index:55'), r'✗ A2b '),
  ('VS-Z-900-BAN-DAU', D('z-index:40', 'z-index:900'), r'✗ A2b '),
  ('VS-Z-TREN-THANH-DUOI-1000', D('z-index:40', 'z-index:1000'), r'✗ A2c '),
  ('VS-MAN-KHACH-TRONG-MEDIA', [('CSS', MK, MED(MK), 1)], r'✗ A2d '),
  ('VS-MAN-KHACH-SAI-LOP', [('CSS', MK, MK.replace('.mk)', '.mk-x)'), 1)], r'✗ A2d '),
  ('VS-MAN-KHACH-KHONG-AN', [('CSS', MK, MK.replace('none', 'block'), 1)], r'✗ A2d '),
  ('VS-THANH-TRAI-MAT-CHO', [('CSS', SB, SB.replace('top:env(safe-area-inset-top);', ''), 1)], r'✗ A3b '),
  ('VS-NGUON-TUT-HAU-SO-VOI-BUILD', [(SRC, 'height: env(safe-area-inset-top); background: var(--kem);', 'height: 0; background: var(--kem);', 1)], r'✗ B2 '),
]


def ban_sao(thay, goc=GOC, ten_css=None):
  """Chép dist + index.html + index.css + bộ kiểm ra thư mục tạm, áp thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_dtdinh1_')
  shutil.copytree(os.path.join(goc, 'client', 'dist'), os.path.join(tmp, 'client', 'dist'))
  os.makedirs(os.path.join(tmp, 'client', 'src'))
  for f in (HTML, SRC, KT):
    shutil.copy(os.path.join(goc, f), os.path.join(tmp, f))
  html = open(os.path.join(tmp, 'client', 'dist', 'index.html'), encoding='utf-8').read()
  css = 'client/dist/assets/' + re.search(r'href="/?assets/([^"]+\.css)"', html).group(1)
  for f, cu, moi, n in thay:
    f = css if f == 'CSS' else f
    p = os.path.join(tmp, f)
    if not os.path.realpath(p).startswith(os.path.realpath(tmp) + os.sep):
      return tmp, f'{f}: đích ghi nằm NGOÀI thư mục tạm'   # K5
    s = open(p, encoding='utf-8').read()
    if s.count(cu) != n:
      return tmp, f'{f}: khớp {s.count(cu)} lần, cần {n}'
    open(p, 'w', encoding='utf-8').write(s.replace(cu, moi))
  return tmp, None


def chay(tmp, moi_truong=None):
  mt = None   # có biến riêng → môi trường TỐI THIỂU tự dựng (PATH + HOME + biến đó), không sao chép biến của máy
  if moi_truong:
    mt = {'PATH': os.path.dirname(shutil.which('node')) + ':/usr/bin:/bin', 'HOME': os.path.expanduser('~'), **moi_truong}
  r = subprocess.run(['node', BAI, '--goc', tmp], cwd=GOC, capture_output=True, text=True, timeout=120, env=mt)
  return r.returncode, r.stdout + r.stderr


def khong_chromium():
  """Đối chứng K7: có gói playwright mà thiếu Chromium → bài in CHƯA KIỂM và vẫn xanh (không sập, không đỏ oan). Lưu ý: ở máy như vậy các đột biến chỉ phần C bắt
  (VS-BODY-DISPLAY-NONE-…) sẽ ra LẠC / SỐNG — đó là giới hạn đã nói, không phải lỗi."""
  tmp = tempfile.mkdtemp(prefix='dtdinh1_khongcr_')
  try:
    rc, out = chay(GOC, {'PLAYWRIGHT_BROWSERS_PATH': tmp})
    _, co = chay(GOC)   # cùng cây, MÁY CÓ Chromium
    so_ca = lambda s: (re.findall(r'^SỐ CA: (\d+)$', s, re.M) or [None])[-1]
    ok = rc == 0 and 'không khởi động được Chromium' in out and 'bài thử sập' not in out and so_ca(out) is not None and so_ca(out) == so_ca(co)   # đúng nhánh launch; SỐ CA TẤT ĐỊNH (cổng A16)
    return 'K7-CO-PLAYWRIGHT-THIEU-CHROMIUM', ('XANH-ĐÚNG' if ok else 'ĐỎ-OAN'), f'in CHƯA KIỂM, thoát 0, SỐ CA {so_ca(out)} = {so_ca(co)} (có Chromium)' if ok else out[-300:]
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


def mot(db):
  ten, thay, mau = db
  tmp, loi = ban_sao(thay)
  try:
    if loi:
      return ten, 'HỎNG', loi
    rc, out = chay(tmp)
    if 'SỐ CA' not in out:
      return ten, 'LẠC', 'bài sập / không in dòng SỐ CA'
    if mau is None:   # đối chứng ngược: đổi vô hại, bài phải XANH (không đỏ oan)
      return (ten, 'XANH-ĐÚNG', 'đổi vô hại, bài vẫn xanh') if rc == 0 else (ten, 'ĐỎ-OAN', ' | '.join(x.strip()[:80] for x in out.splitlines() if '✗' in x))
    if rc == 0:
      return ten, 'SỐNG', 'bài xanh trọn dù đã đột biến'
    d = [x for x in out.splitlines() if re.search(mau, x)]
    return (ten, 'BẮT', d[0].strip()[:110]) if d else (ten, 'LẠC', 'đỏ nhưng không khớp mẫu ' + mau)
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


def main():
  a = sys.argv[1:]
  if a[:1] == ['--liet-ke']:
    print('\n'.join(d[0] for d in DOT_BIEN)); return 0
  if a[:1] == ['--cay-goc']:   # bằng chứng ĐỎ: cây của commit a[1] + bài thử hiện tại
    tmp = tempfile.mkdtemp(prefix='dtdinh1_goc_')
    subprocess.run(f'git archive {a[1]} client/dist client/index.html client/src/index.css {KT} | tar -x -C {tmp}', shell=True, cwd=GOC, check=True)
    rc, out = chay(tmp)
    print(out, end=''); shutil.rmtree(tmp, ignore_errors=True)
    return 0 if rc != 0 else 1   # trên bản chưa vá bài PHẢI đỏ
  rc, out = chay(GOC)
  print(f'ĐỐI CHỨNG (bản chưa đột biến): {"XANH" if rc == 0 else "ĐỎ — dừng"}  ·  ' + [x for x in out.splitlines() if 'đạt ·' in x][-1:][0:1].__str__())
  if rc != 0:
    print(out); return 1
  dk = [d for d in DOT_BIEN if not a or d[0] in a]
  with ThreadPoolExecutor(4) as ex:
    kq = list(ex.map(mot, dk))
  if not a or 'K7-CO-PLAYWRIGHT-THIEU-CHROMIUM' in a:
    kq.append(khong_chromium())
  for ten, tt, ghi in kq:
    print(f'  {tt:5} {ten}  — {ghi}')
  bat = sum(1 for k in kq if k[1] in ('BẮT', 'XANH-ĐÚNG'))
  print(f'\nĐỘT BIẾN: {bat}/{len(kq)} ĐÚNG (BẮT hoặc, với đối chứng ngược K5/K2, XANH-ĐÚNG)')
  return 0 if bat == len(kq) else 1


if __name__ == '__main__':
  sys.exit(main())
