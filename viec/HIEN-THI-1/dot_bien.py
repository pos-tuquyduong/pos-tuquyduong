#!/usr/bin/env python3
"""HIEN-THI-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá), kèm đối chứng K5 (đổi vô hại → bài PHẢI xanh). Chạy ở GỐC kho:
    python3 viec/HIEN-THI-1/dot_bien.py [tên...]        (không tên = chạy hết; ĐỐI CHỨNG trước: bản chưa đột biến phải XANH)
    python3 viec/HIEN-THI-1/dot_bien.py --liet-ke       (chỉ in danh sách)

Khuôn viec/DON-HOP-1/dot_bien.py: chép client/dist + cả cây client/src + bộ kiểm ra thư mục tạm (BẢN CHÉP THẬT — không nối symlink), thay chuỗi (mỗi chuỗi
phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy `node cong_cu/thu_HIENTHI1.js --goc <bản sao>` (có --goc thì phần D — Chromium — không chạy;
phần A / B bắt). File css build có tên băm → đọc từ dist/index.html ('CSS' bên dưới).
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập (không có dòng SỐ CA) hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG.
Không đụng client/ thật, server/, data/.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
BAI = 'cong_cu/thu_HIENTHI1.js'
KT = 'kiem_tra_truoc_khi_giao.js'
BHCSS = 'client/src/pages/BanHang/banHang.css'
LAY = 'client/src/components/Layout.jsx'

KHUNG = '.o-ban-hang .main-content{display:flex;flex-direction:column;height:calc(100vh - env(safe-area-inset-top));height:calc(100dvh - env(safe-area-inset-top));overflow-y:auto}'
BH = '.bh{flex:1;min-height:0;height:auto;padding:0 10px}'
XONG = '.bh-hai-trang .bh-xong{height:100%;overflow-y:auto;justify-content:flex-start}'   # màn kết thúc một cột (vòng sửa 1–2)
TL = 'padding:10px 16px calc(10px + env(safe-area-inset-bottom))'   # .thanh-luu (Cài đặt) — vòng sửa 1
IDX = 'client/src/index.css'
HOME = '.bh-khung:not(.bh-noi){padding-bottom:calc(1rem + env(safe-area-inset-bottom))}'
HET_MEDIA = '}.bh-giao{display:flex;'   # dấu } đóng @media điện thoại của banHang.css, ngay trước luật .bh-giao

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗ — None = đối chứng ngược, bài phải XANH)
DOT_BIEN = [
  # ── .bh co giãn (CSS đã build) ──
  ('BV-quay-lai-phep-tru-co-dinh', [('CSS', BH, '.bh{height:calc(100dvh - var(--chua-duoi));height:calc(100dvh - var(--chua-duoi) - env(safe-area-inset-top) - env(safe-area-inset-bottom));padding:0 10px}', 1)], r'✗ A5a '),
  ('BV-bo-flex-1', [('CSS', BH, '.bh{min-height:0;height:auto;padding:0 10px}', 1)], r'✗ A3a '),
  ('VS-flex-0-khong-gian', [('CSS', BH, '.bh{flex:0 1 auto;min-height:0;height:auto;padding:0 10px}', 1)], r'✗ A3a '),
  ('VS-bo-min-height-0', [('CSS', BH, '.bh{flex:1;height:auto;padding:0 10px}', 1)], r'✗ A4a '),
  ('VS-giu-them-phep-tru-sau-flex', [('CSS', BH, '.bh{flex:1;min-height:0;height:calc(100dvh - var(--chua-duoi));padding:0 10px}', 1)], r'✗ A5a '),
  # ── khung chính cột flex cao đúng màn ──
  ('BV-bo-khung-cot-flex', [('CSS', KHUNG, '', 1)], r'✗ A1a '),
  ('VS-khung-cot-ngang', [('CSS', KHUNG, KHUNG.replace('flex-direction:column', 'flex-direction:row'), 1)], r'✗ A1a '),
  ('VS-khung-chi-100vh-khong-dvh', [('CSS', KHUNG, KHUNG.replace(';height:calc(100dvh - env(safe-area-inset-top))', ''), 1)], r'✗ A2a '),
  ('VS-khung-dvh-khong-tru-thanh-gio', [('CSS', KHUNG, KHUNG.replace('height:calc(100dvh - env(safe-area-inset-top))', 'height:100dvh'), 1)], r'✗ A2a '),
  ('VS-khung-min-height-khong-chot-cao', [('CSS', KHUNG, KHUNG.replace('height:calc(100vh', 'min-height:calc(100vh').replace(';height:calc(100dvh', ';min-height:calc(100dvh'), 1)], r'✗ A2a '),
  ('VS-khung-ro-ra-may-tinh', [('CSS', HET_MEDIA, '}.o-ban-hang .main-content{display:flex;flex-direction:column}.bh-giao{display:flex;', 1)], r'✗ A7a '),
  ('VS-cho-day-hai-lan', [('CSS', KHUNG, KHUNG.replace('env(safe-area-inset-top));overflow', 'env(safe-area-inset-top) - var(--chua-duoi));overflow'), 1)], r'✗ A2a '),
  # ── khung cuộn dự phòng (vòng sửa 1 — màn báo lỗi dài hơn khung) ──
  ('BV-bo-cuon-du-phong', [('CSS', KHUNG, KHUNG.replace(';overflow-y:auto', ''), 1)], r'✗ A9a '),
  ('VS-cuon-an-hidden', [('CSS', KHUNG, KHUNG.replace('overflow-y:auto', 'overflow-y:hidden'), 1)], r'✗ A9a '),
  # ── thanh "Có thay đổi chưa lưu" chừa vạch Home (vòng sửa 1) ──
  ('BV-thanh-luu-bo-env', [('CSS', TL, 'padding:10px 16px', 1)], r'✗ A10a '),
  ('VS-thanh-luu-env-o-canh-tren', [('CSS', TL, 'padding:calc(10px + env(safe-area-inset-bottom)) 16px 10px', 1)], r'✗ A10a '),
  ('BV-thanh-luu-cho-khong-cong-env', [('CSS', '.thanh-luu-cho{height:72px;height:calc(72px + env(safe-area-inset-bottom))}', '.thanh-luu-cho{height:72px}', 1)], r'✗ A10a '),
  ('BV-nguon-thanh-luu-bo-env', [(IDX, 'padding: 10px 16px calc(10px + env(safe-area-inset-bottom));', 'padding: 10px 16px;', 1)], r'✗ A10b '),
  # ── màn kết thúc một cột cuộn trong khung (vòng sửa 1 — D8) ──
  ('BV-xong-bo-cuon', [('CSS', XONG, XONG.replace('overflow-y:auto;', ''), 1)], r'✗ A11a '),
  ('BV-xong-bo-cao-100', [('CSS', XONG, XONG.replace('height:100%;', ''), 1)], r'✗ A11a '),
  ('VS-xong-de-con-co-lai', [('CSS', '.bh-hai-trang .bh-xong>*{flex-shrink:0}', '', 1)], r'✗ A11a '),
  ('VS-xong-giu-center-trong-khung-cuon', [('CSS', XONG, XONG.replace('justify-content:flex-start', 'justify-content:center'), 1)], r'✗ A11a '),
  ('VS-xong-bo-le-tu-dong', [('CSS', '.bh-hai-trang .bh-xong>:first-child{margin-top:auto}', '', 1)], r'✗ A11a '),
  ('VS-xong-bo-le-tu-dong-cuoi', [('CSS', '.bh-hai-trang .bh-xong>:last-child{margin-bottom:auto}', '', 1)], r'✗ A11a '),
  ('VS-xong-ro-ra-may-tinh', [('CSS', HET_MEDIA, '}.bh-hai-trang .bh-xong{overflow-y:auto}.bh-giao{display:flex;', 1)], r'✗ A11a '),
  ('BV-nguon-xong-bo-cuon', [(BHCSS, '  .bh-hai-trang .bh-xong { height: 100%; overflow-y: auto; justify-content: flex-start; }', '', 1)], r'✗ A11b '),
  # ── KHOÁ A12: thanh cố định sát đáy mới mà quên vạch Home ──
  ('BV-them-thanh-co-dinh-day-thieu-env', [('CSS', HET_MEDIA, '}.thanh-moi{position:fixed;bottom:0;padding:8px}.bh-giao{display:flex;', 1)], r'✗ A12a '),
  ('VS-a12-env-o-canh-tren', [('CSS', HET_MEDIA, '}.thanh-moi{position:fixed;bottom:0;padding:calc(8px + env(safe-area-inset-bottom)) 8px 8px}.bh-giao{display:flex;', 1)], r'✗ A12a '),
  ('K5-thanh-co-dinh-day-co-env', [('CSS', HET_MEDIA, '}.thanh-moi{position:fixed;bottom:0;padding:8px 8px calc(8px + env(safe-area-inset-bottom))}.bh-giao{display:flex;', 1)], None),
  # ── tấm chọn món chừa vạch Home ──
  ('BV-bo-cho-vach-home', [('CSS', HOME, '', 1)], r'✗ A8a '),
  ('VS-cho-vach-home-thieu-env', [('CSS', HOME, '.bh-khung:not(.bh-noi){padding-bottom:1rem}', 1)], r'✗ A8a '),
  ('VS-dien-thoai-dat-lai-padding-khung', [('CSS', HET_MEDIA, '.bh-khung{padding:1rem}' + HET_MEDIA, 1)], r'✗ A8a '),
  # ── nguồn (build không tụt hậu) ──
  ('BV-nguon-quay-lai-phep-tru', [(BHCSS, '  .bh { flex: 1; min-height: 0; height: auto; padding: 0 10px; }', '  .bh { height: calc(100dvh - var(--chua-duoi)); padding: 0 10px; }', 1)], r'✗ A3b '),
  ('BV-nguon-bo-cuon-du-phong', [(BHCSS, ' overflow-y: auto; }   /* cuộn dự phòng', ' }   /* cuộn dự phòng', 1)], r'✗ A9b '),
  ('BV-nguon-bo-cho-vach-home', [(BHCSS, '.bh-khung:not(.bh-noi) { padding-bottom: calc(1rem + env(safe-area-inset-bottom)); }', '', 1)], r'✗ A8b '),
  # ── nối khung + bộ kiểm ──
  ('BV-layout-bo-lop-o-ban-hang', [(LAY, "laManBanHang(location.pathname) ? 'app-layout o-ban-hang' : 'app-layout'", "'app-layout'", 1)], r'✗ B1 '),
  ('BV-bo-chay-bai-khoi-bo-kiem', [(KT, "chayBaiThat('cong_cu/thu_HIENTHI1.js', MT_SACH);", "// chayBaiThat('cong_cu/thu_HIENTHI1.js', MT_SACH);", 1)], r'✗ B3 '),
  # ── ĐỐI CHỨNG NGƯỢC (K5): đổi vô hại thì bài PHẢI XANH ──
  ('K5-flex-viet-day-du', [('CSS', BH, '.bh{flex:1 1 0%;min-height:0;height:auto;padding:0 10px}', 1)], None),
  ('K5-doi-thu-tu-khai-bh', [('CSS', BH, '.bh{padding:0 10px;height:auto;min-height:0;flex:1}', 1)], None),
  ('K5-them-luat-vo-hai', [('CSS', HET_MEDIA, '.lop-khong-ai-dung{height:10px}' + HET_MEDIA, 1)], None),
]


def ban_sao(thay, goc=GOC):
  """Chép client/dist + cả cây client/src + bộ kiểm ra thư mục tạm (bản chép thật), áp thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_hienthi1_')
  shutil.copytree(os.path.join(goc, 'client', 'dist'), os.path.join(tmp, 'client', 'dist'))
  shutil.copytree(os.path.join(goc, 'client', 'src'), os.path.join(tmp, 'client', 'src'))
  shutil.copy(os.path.join(goc, KT), os.path.join(tmp, KT))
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


def chay(tmp):
  r = subprocess.run(['node', BAI, '--goc', tmp], cwd=GOC, capture_output=True, text=True, timeout=120)
  return r.returncode, r.stdout + r.stderr


def mot(db):
  ten, thay, mau = db
  tmp, loi = ban_sao(thay)
  try:
    if loi:
      return ten, 'HỎNG', loi
    rc, out = chay(tmp)
    if 'SỐ CA' not in out:
      return ten, 'LẠC', 'bài sập / không in dòng SỐ CA'
    if mau is None:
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
  rc, out = chay(GOC)
  print(f'ĐỐI CHỨNG (bản chưa đột biến): {"XANH" if rc == 0 else "ĐỎ — dừng"}  ·  ' + str([x for x in out.splitlines() if 'đạt ·' in x][-1:]))
  if rc != 0:
    print(out); return 1
  dk = [d for d in DOT_BIEN if not a or d[0] in a]
  with ThreadPoolExecutor(4) as ex:
    kq = list(ex.map(mot, dk))
  for ten, tt, ghi in kq:
    print(f'  {tt:5} {ten}  — {ghi}')
  bat = sum(1 for k in kq if k[1] in ('BẮT', 'XANH-ĐÚNG'))
  print(f'\nĐỘT BIẾN: {bat}/{len(kq)} ĐÚNG (BẮT hoặc, với đối chứng ngược K5, XANH-ĐÚNG)')
  return 0 if bat == len(kq) else 1


if __name__ == '__main__':
  sys.exit(main())
