#!/usr/bin/env python3
"""BH-GON-1 — đột biến cho khung màn bán hàng, hàng nhóm món + chương trình, nút 🔔. Chép kho sang thư mục tạm (không nối vào kho thật), sửa bản chép, chạy bài thử thật.
Chạy ở GỐC kho: python3 viec/BH-GON-1/dot_bien.py [TÊN…]"""
import os, re, shutil, subprocess, sys, tempfile
sys.dont_write_bytecode = True
GOC = os.path.realpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
CSS = 'client/src/pages/BanHang/banHang.css'; CHUNG = 'client/src/index.css'; NUT = 'client/src/pages/BanHang/NutChuongTrinh.jsx'; TINH = 'client/src/pages/BanHang/tinh.js'; KHUNG = 'client/src/components/Layout.jsx'; DAI = 'client/src/components/DaiHo.jsx'
def doi(a, b): return lambda s: s.replace(a, b, 1)
# (tên, tệp, hàm sửa, bài thử, mẫu dòng đỏ)
DOT_BIEN = [
  ('BV-KHUNG-100VH', CSS, doi(' height: calc(100dvh - env(safe-area-inset-top));', ''), 'thu_HIENTHI1.js', r'✗ A2'),
  ('BV-TRANG-100VH', CHUNG, lambda s: re.sub(r'(\.app-layout \{[^}]*?)min-height: calc\(100dvh[^;]*;', r'\1', s, count=1), 'thu_HIENTHI1.js', r'✗ A13'),
  ('VS-TRU-CUNG', CSS, doi('min-height: 480px;', 'min-height: 480px; height: calc(100vh - 90px);'), 'thu_HIENTHI1.js', r'✗ A7'),
  ('VS-BANG-DUNG', TINH, doi('CO_THANH_BEN = 768', 'CO_THANH_BEN = 99999'), 'thu_BH1.js', r'✗ B[78] '),
  ('VS-BIEN-768', TINH, doi('CO_THANH_BEN = 768', 'CO_THANH_BEN = 767'), 'thu_BH1.js', r'✗ B7 '),
  ('VS-RONG-BEN', TINH, doi('RONG_THANH_BEN = 240', 'RONG_THANH_BEN = 241'), 'thu_BH1.js', r'✗ B8 '),
  ('VS-KEO-NGANG', CSS, lambda s: s.replace('flex-wrap: nowrap; overflow-x: auto;', 'flex-wrap: wrap;'), 'thu_GIAODIEN4b.js', r'✗ B2a '),
  ('BV-HAI-HANG', NUT, lambda s: s.replace('        {children}\n', '', 1).replace('      <div className="bh-hang-tren" ref={hang}>', '      <div className="bh-hang-tren">{children}</div>\n      <div className="bh-hang-tren" ref={hang}>', 1), 'thu_CT1c.js', r'✗.* A7 '),
  ('VS-DANG-BAT-O-CUOI', NUT, lambda s: s.replace('        {hien.filter((c) => c.id === dangId).map(nut)}\n', '', 1).replace('{hien.filter((c) => c.id !== dangId).map(nut)}', '{hien.map(nut)}', 1), 'thu_CT1c.js', r'✗.* A8 '),
  ('VS-KHONG-CT-MAT-NHOM', NUT, doi('!hien.length && !children && !sau', '!hien.length'), 'thu_CT1c.js', r'✗.* A9 '),
  ('VS-CHUA-KHAI-52', CSS, doi('width: min(380px, 52%)', 'width: 380px'), 'thu_GIAODIEN4.js', r'✗ D5b '),
  ('VS-CHUONG-MOI-MAN', KHUNG, doi('laManBanHang(location.pathname) && <NutChuong lop="chuong-dai" />', '<NutChuong lop="chuong-dai" />'), 'thu_DONVI1bUI.js', r'✗.* N9 '),
  ('VS-DAI-QUEN-CHUONG', DAI, doi('{chuong}', ''), 'thu_DONVI1bUI.js', r'✗.* N10 '),
]
def chay(kho, bai):
  r = subprocess.run(['node', f'cong_cu/{bai}'], cwd=kho, capture_output=True, text=True, timeout=300)
  return r.returncode, r.stdout + r.stderr
def chep(dich):
  shutil.copytree(GOC, dich, ignore=lambda d, ds: [x for x in ds if x in ('.git', 'node_modules')])
  for d in ('node_modules', 'client/node_modules'): os.symlink(os.path.realpath(os.path.join(GOC, d)), os.path.join(dich, d))
  assert os.path.realpath(os.path.join(dich, CSS)).startswith(os.path.realpath(tempfile.gettempdir())), 'bản chép không nằm trong thư mục tạm'
if __name__ == '__main__':
  chon = [d for d in DOT_BIEN if len(sys.argv) < 2 or d[0] in sys.argv[1:]]
  tam = tempfile.mkdtemp(prefix='db_bhgon_'); kho = os.path.join(tam, 'kho'); ok = True
  try:
    chep(kho)
    for bai in sorted({d[3] for d in chon}):
      rc, ra = chay(kho, bai); ok &= rc == 0; print(f'ĐỐI CHỨNG {bai}:', 'XANH' if rc == 0 else 'ĐỎ ' + ' | '.join(x.strip()[:200] for x in ra.split(chr(10)) if '✗' in x)[:600])
    bat = 0
    for ten, tep, sua, bai, mau in chon:
      f = os.path.join(kho, tep); goc = open(f, encoding='utf8').read()
      moi = sua(goc); assert moi != goc, f'{ten}: mẫu lạc'
      open(f, 'w', encoding='utf8').write(moi); rc, ra = chay(kho, bai); open(f, 'w', encoding='utf8').write(goc)
      b = rc != 0 and re.search(mau, ra) is not None and re.search(r'\d+ đạt', ra) is not None; bat += b
      print(f"  {'BẮT' if b else 'SỐNG':5} {ten} — {bai}")
    print(f'ĐỘT BIẾN BH-GON-1: {bat}/{len(chon)} bị bắt'); ok &= bat == len(chon)
  finally: shutil.rmtree(tam, ignore_errors=True)
  sys.exit(0 if ok else 1)
