#!/usr/bin/env python3
"""GIAO-DIEN-6 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/GIAO-DIEN-6/dot_bien.py [tên...]        (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/GIAO-DIEN-6/dot_bien.py --liet-ke        (chỉ in danh sách)
    python3 viec/GIAO-DIEN-6/dot_bien.py --cay-goc <sha>  (bằng chứng ĐỎ như cổng A11: cây commit sha + bài thử hiện tại)

Chép client/src/ + client/dist/ + client/index.html + server/ + kiem_tra_truoc_khi_giao.js ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối
symlink), thay chuỗi (mỗi chuỗi phải khớp ĐÚNG 1 lần — không khớp là HỎNG, K3), chạy cong_cu/thu_GIAODIEN6.js --goc <bản sao>.
Đối chứng: bản sao chưa đột biến phải xanh. BẮT = thoát 1 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập / đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG.
Đột biến CSS đo bằng Chromium (…-CHO-TRUOT-TUYET-DOI) chỉ BẮT khi máy có Chromium. Không đụng file thật.
"""
import glob, os, re, shutil, subprocess, sys, tempfile

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
BAI = 'cong_cu/thu_GIAODIEN6.js'
P = 'client/src/pages/'
MENU, QL, ST = P + 'QuanLy/menu.js', P + 'QuanLy/QuanLy.jsx', P + 'Settings.jsx'
INV, DISC, TBAO, DTHU, NKY = P + 'InvoiceSettings.jsx', P + 'DiscountCodes.jsx', P + 'ThongBaoKhach/index.jsx', P + 'DonThu.jsx', P + 'NhatKyCaiDat/index.jsx'
KHO, TBK, NC, LAY = P + 'Kho/CaiDatKho.jsx', P + 'CaiDat/ThongBaoKhach.jsx', P + 'CaiDat/NhuCau.jsx', 'client/src/components/Layout.jsx'
C, KT = 'client/src/index.css', 'kiem_tra_truoc_khi_giao.js'
NUT_MOI, NUT_CU = '<NutLui den="/quan-ly" ten="Cài đặt" />', '<NutLui den="/quan-ly" ten="Quản lý" />'
MT_MOI = "{ to: '/quan-ly', ten: 'Cài đặt' },   // GIAO-DIEN-6: tab đổi chữ, đường dẫn /quan-ly GIỮ"
GIO = "{ ten: 'Thông tin quán & giờ mở cửa', to: '/settings?the=gioHoatDong', quyen: 'manage_settings', tuKhoa: ['thong tin quan', 'ten quan', 'ho kinh doanh', 'gio hoat dong', 'dong cua'] },"
STICKY = '.nc-bang { position: sticky; top: 0; top: env(safe-area-inset-top);'
AFTER = '.nc-goc::after { content: ""; display: block; height: var(--nc-dinh); }'

# (tên, [(file, chuỗi gốc, chuỗi thay)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # A — tab Quản lý → Cài đặt
  ('BV-MENU-MAY-TINH', [(MENU, MT_MOI, "{ to: '/quan-ly', ten: 'Quản lý' },")], r'✗ A1 '),
  ('BV-MENU-NGAN-THEM', [(MENU, "  { to: null, hanhDong: 'man-khach', ten: 'Màn khách' },\n  { to: '/quan-ly', ten: 'Cài đặt' },", "  { to: null, hanhDong: 'man-khach', ten: 'Màn khách' },\n  { to: '/quan-ly', ten: 'Quản lý' },")], r'✗ A2 '),
  ('VS-MENU-DOI-DUONG', [(MENU, MT_MOI, "{ to: '/cai-dat', ten: 'Cài đặt' },")], r'✗ A1 '),
  ('BV-TIEU-DE-TRANG', [(QL, '<TieuDeMan icon={LayoutGrid} ten="Cài đặt" />', '<TieuDeMan icon={LayoutGrid} ten="Quản lý" />')], r'✗ A3 '),
  ('BV-NUTLUI-SETTINGS', [(ST, NUT_MOI, NUT_CU)], r'✗ A4 '),
  ('BV-NUTLUI-HOA-DON', [(INV, NUT_MOI, NUT_CU)], r'✗ A4 '),
  ('BV-NUTLUI-MA-GIAM-GIA', [(DISC, NUT_MOI, NUT_CU)], r'✗ A4 '),
  ('BV-NUTLUI-THONG-BAO', [(TBAO, NUT_MOI, NUT_CU)], r'✗ A4 '),
  ('BV-NUTLUI-DON-THU', [(DTHU, NUT_MOI, NUT_CU)], r'✗ A4 '),
  ('BV-NUTLUI-NHAT-KY', [(NKY, NUT_MOI, NUT_CU)], r'✗ A4 '),
  ('BV-CHI-DUONG-KHO', [(KHO, '>Cài đặt › Ai được làm gì</Link>', '>Quản lý › Ai được làm gì</Link>')], r'✗ A5 '),
  ('BV-CHI-DUONG-THONG-BAO', [(TBK, 'Tin quán gửi từ Cài đặt › Thông báo cho khách.', 'Tin quán gửi từ Quản lý › Thông báo cho khách.')], r'✗ A5 '),
  ('VS-DOI-NHAM-VAI-TRO-LAYOUT', [(LAY, "manager: 'Quản lý', staff:", "manager: 'Cài đặt', staff:")], r'✗ A6 '),
  ('VS-DOI-NHAM-VAI-TRO-SETTINGS', [(ST, "const TEN_VAI = { owner: 'Chủ quán', manager: 'Quản lý',", "const TEN_VAI = { owner: 'Chủ quán', manager: 'Cài đặt',")], r'✗ A6 '),
  ('VS-TIEU-DE-LAP-HOA-DON', [(INV, 'ten="In bill & tem" />', 'ten="Cài đặt Hóa đơn" />')], r'✗ (A8|B4) '),
  ('VS-TIEU-DE-LAP-DU-PHONG', [(ST, "TEN_THE[tab] || 'Chưa có mục nào'", "TEN_THE[tab] || 'Cài đặt'")], r'✗ A8 '),
  # B — nút Thông tin quán & giờ mở cửa + nút ↔ tiêu đề
  ('BV-NHAN-GIO-MO-CUA', [(MENU, GIO, GIO.replace('Thông tin quán & giờ mở cửa', 'Giờ mở cửa'))], r'✗ B1 '),
  ('BV-TEN-THE-GIO', [(ST, "gioHoatDong: 'Thông tin quán & giờ mở cửa'", "gioHoatDong: 'Thông tin quán · Giờ mở cửa'")], r'✗ B2 '),
  ('BV-TUKHOA-MOI', [(MENU, "'thong tin quan', 'ten quan', 'ho kinh doanh', 'gio hoat dong'", "'thong tin quan', 'gio hoat dong'")], r'✗ B3a '),
  ('VS-TUKHOA-MAT-CU', [(MENU, "'ten quan', 'ho kinh doanh', 'gio hoat dong', 'dong cua']", "'ten quan', 'ho kinh doanh']")], r'✗ B3b '),
  ('VS-MA-GIAM-GIA-LECH-TIEU-DE', [(DISC, 'ten="Mã giảm giá" />', 'ten="Mã chiết khấu" />')], r'✗ B4 nút "Mã giảm giá"'),
  # C — bảng nhu cầu
  ('BV-STICKY-KHUNG', [(C, STICKY, '.nc-bang {')], r'✗ C1 '),
  ('VS-STICKY-BOTTOM', [(C, STICKY, '.nc-bang { position: sticky; bottom: 0;')], r'✗ C1 '),
  ('BV-CHO-TRUOT', [(C, AFTER + '\n', '')], r'✗ C2b '),
  ('VS-CHO-TRUOT-TUYET-DOI', [(C, AFTER, '.nc-goc::after { content: ""; display: block; height: var(--nc-dinh); position: absolute; }')], r'✗ C4a '),
  ('BV-LE-AM-KHOI-CHA', [(C, ' margin-bottom: calc(-1 * var(--nc-dinh)); }', ' }')], r'✗ C2b '),
  ('BV-LOP-KHOI-CHA', [(NC, '<div className="nc-goc" style={{ marginTop', '<div style={{ marginTop')], r'✗ C2b '),
  ('VS-KHUNG-100VH', [(C, '.nc-goc { --nc-dinh: 65vh;', '.nc-goc { --nc-dinh: 100vh;')], r'✗ C2 '),
  ('VS-KHUNG-HET-CUON', [(C, ' top: env(safe-area-inset-top); overflow: auto;', ' top: env(safe-area-inset-top);')], r'✗ C2 '),
  ('BV-NEN-KHUNG', [(C, ' max-height: var(--nc-dinh); background: var(--trang);', ' max-height: var(--nc-dinh);')], r'✗ (C2c|C4f) '),
  ('VS-NEN-KHUNG-TRONG-SUOT', [(C, ' max-height: var(--nc-dinh); background: var(--trang);', ' max-height: var(--nc-dinh); background: var(--trang); background: rgba(0, 0, 0, 0);')], r'✗ C4f '),
  ('BV-DINH-DAU-COT',[(C, '.nc-bang thead th { position: sticky; top: 0;', '.nc-bang thead th {')], r'✗ C3 '),
  ('BV-DINH-TEN', [(C, '.nc-ten-mon { position: sticky; left: 0; z-index: 1; }', '.nc-ten-mon { }')], r'✗ C3 '),
  # bộ kiểm
  ('BV-BO-KIEM', [(KT, "chayBaiThat('cong_cu/thu_GIAODIEN6.js');", '')], r'✗ Z1 '),
]


def ban_sao(tam):
  for d in ['client/src', 'client/dist', 'server']:
    shutil.copytree(os.path.join(GOC, d), os.path.join(tam, d), ignore=shutil.ignore_patterns('node_modules'))
  for d in ['client', '.']:
    os.symlink(os.path.join(GOC, d, 'node_modules'), os.path.join(tam, d, 'node_modules'))
  for f in [KT, 'client/index.html']:
    shutil.copy(os.path.join(GOC, f), os.path.join(tam, f))
  if not os.path.realpath(os.path.join(tam, 'client', 'src')).startswith(os.path.realpath(tam) + os.sep): raise SystemExit('bản sao không nằm trong thư mục tạm')


def chay(goc_ban_sao):
  r = subprocess.run(['node', os.path.join(GOC, BAI), '--goc', goc_ban_sao], cwd=GOC, capture_output=True, text=True, timeout=200)
  return r.returncode, r.stdout + r.stderr


def mot(ten, cap, mau):
  tam = tempfile.mkdtemp(prefix='giaodien6_db_')
  try:
    ban_sao(tam)
    for f, a, b in cap:
      ds = glob.glob(os.path.join(tam, f))
      if len(ds) != 1: return 'HỎNG', [f'{f}: {len(ds)} file (phải 1)']
      p = ds[0]
      s = open(p, encoding='utf-8').read()
      if s.count(a) != 1: return 'HỎNG', [f'chuỗi khớp {s.count(a)} lần (phải 1): {a[:60]}']
      open(p, 'w', encoding='utf-8').write(s.replace(a, b))
    ma, ra = chay(tam)
    do = [l.strip() for l in ra.splitlines() if l.strip().startswith('✗ ')]
    if ma == 2 or 'bài sập' in ra or not re.search(r'\d+ đạt · \d+ hỏng', ra): return 'HỎNG', ['bài thử sập'] + do
    if ma == 1 and any(re.search(mau, l) for l in do): return 'BẮT', do
    return ('SỐNG' if ma == 0 else 'LẠC'), do
  finally:
    shutil.rmtree(tam, ignore_errors=True)


def cay_goc(sha):
  tam = tempfile.mkdtemp(prefix='giaodien6_goc_')
  try:
    a = subprocess.run(['git', 'archive', sha], cwd=GOC, capture_output=True, check=True)
    subprocess.run(['tar', '-x', '-C', tam], input=a.stdout, check=True)
    shutil.copy(os.path.join(GOC, BAI), os.path.join(tam, BAI))
    for d in ['.', 'client']:
      nm = os.path.join(GOC, d, 'node_modules')
      if os.path.exists(nm) and not os.path.exists(os.path.join(tam, d, 'node_modules')): os.symlink(nm, os.path.join(tam, d, 'node_modules'))
    r = subprocess.run(['node', BAI], cwd=tam, capture_output=True, text=True, timeout=200)
    print(f'== CÂY GỐC {sha} · {BAI}: thoát {r.returncode}')
    for l in (r.stdout + r.stderr).splitlines():
      if re.match(r'\s*(✗|CHƯA KIỂM|SỐ CA)|.*\d+ đạt · \d+ hỏng', l): print('   ' + l.strip()[:220])
    sys.exit(0 if r.returncode == 1 else 1)
  finally:
    shutil.rmtree(tam, ignore_errors=True)


if __name__ == '__main__':
  if '--liet-ke' in sys.argv:
    for t, _, m in DOT_BIEN: print(f'{t}  (/{m}/)')
    sys.exit(0)
  if '--cay-goc' in sys.argv: cay_goc(sys.argv[sys.argv.index('--cay-goc') + 1])
  ten = dict((d[0], (d[1], d[2])) for d in DOT_BIEN)
  if len(ten) != len(DOT_BIEN): print('tên đột biến trùng'); sys.exit(2)
  la = [a for a in sys.argv[1:] if a not in ten]
  chon = [d for d in DOT_BIEN if len(sys.argv) < 2 or d[0] in sys.argv[1:]]
  if la or not chon: print(f'tên đột biến lạ: {la} / chọn 0 đột biến'); sys.exit(2)
  tam = tempfile.mkdtemp(prefix='giaodien6_dc_')
  try:
    ban_sao(tam)
    ma, ra = chay(tam)
    dong_tong = [l for l in ra.splitlines() if re.search(r'\d+ đạt · \d+ hỏng', l)]
    print(('  ✓ ' if ma == 0 else '  ✗ ') + f'đối chứng {BAI} (bản sao chưa đột biến phải xanh): ' + (dong_tong[-1].strip() if dong_tong else ra[-200:]))
    if ma != 0: print('\n  DỪNG — bài thử đỏ trên bản chưa đột biến (K3)'); sys.exit(4)
  finally:
    shutil.rmtree(tam, ignore_errors=True)
  kq = [(d[0], *mot(*d)) for d in chon]
  for t, k, do in kq:
    print(f'  {k:5} {t} (mẫu /{ten[t][1]}/)')
    for l in do: print(f'          {l[:200]}')
  dem = {x: sum(k == x for _, k, _ in kq) for x in ('BẮT', 'SỐNG', 'HỎNG', 'LẠC')}
  print(f'\n  tổng {len(kq)} · ' + ' · '.join(f'{x} {v}' for x, v in dem.items()))
  sys.exit(0 if dem['BẮT'] == len(kq) else 1)
