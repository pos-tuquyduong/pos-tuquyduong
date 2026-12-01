#!/usr/bin/env python3
"""GON-MENU-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/GON-MENU-1/dot_bien.py [tên...]             (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/GON-MENU-1/dot_bien.py --liet-ke             (chỉ in danh sách)
    python3 viec/GON-MENU-1/dot_bien.py --cay-goc <sha>       (bằng chứng ĐỎ như cổng A11: cả cây commit sha + bài thử hiện tại; --bai <file> chỉ một bài)
    python3 viec/GON-MENU-1/dot_bien.py --so-ca <sha>         (in "SỐ CA <bài>: <N>" của mọi bài đổi, chạy trên cây hiện tại)

Khuôn viec/HAO-HUT-1/dot_bien.py: chép server/ và client/src/ ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink), thay chuỗi (mỗi
chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy `node cong_cu/thu_GONMENU1.js --may-chu <bản sao>/server`.
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập (thoát 2 / "Bài thử sập") hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG.
Không đụng server/ thật, data/, Turso.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
BAI = 'cong_cu/thu_GONMENU1.js'
PR = 'server/routes/products.js'
MN, QL = 'client/src/pages/QuanLy/menu.js', 'client/src/pages/QuanLy/QuanLy.jsx'
CH, IX, CD = 'client/src/pages/Kho/chung.js', 'client/src/pages/Kho/index.jsx', 'client/src/pages/Kho/CaiDatKho.jsx'
DS, NG = 'client/src/pages/Kho/DanhSachMon.jsx', 'client/src/pages/CaiDat/NhomGiaBan.jsx'
AP, ST = 'client/src/App.jsx', 'client/src/pages/Settings.jsx'
XEP = "[...ban, ...thuong.filter((g) => so(g) <= 0), ...nhom.filter((g) => g.co_dinh)]"

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── A: Quản lý ──
  ('BV-TRA-KHOI-MON-GIA', [(MN, "  { ten: 'Khách & thẻ', icon: 'Users', mau: 'lam', nut: [",
    "  { ten: 'Món & giá', icon: 'Coffee', mau: 'vang', nut: [ { ten: 'Giá bán & nhóm món', to: '/settings?the=products', quyen: 'manage_settings', tuKhoa: [] } ] },\n  { ten: 'Khách & thẻ', icon: 'Users', mau: 'lam', nut: [", 1)], r'✗ A3a '),
  ('VS-GOI-NAP-DAU-KHOI', [(MN, "    { ten: 'Hạng thành viên', to: '/settings?the=tiers', quyen: 'manage_promotions', tuKhoa: ['hang vang', 'kim cuong', 'the thanh vien', 'goi hang'] },\n",
    "    { ten: 'Gói nạp tiền', to: '/settings?the=goiNap', quyen: 'manage_products', tuKhoa: ['nap tien', 'goi nap'] },\n    { ten: 'Hạng thành viên', to: '/settings?the=tiers', quyen: 'manage_promotions', tuKhoa: ['hang vang', 'kim cuong', 'the thanh vien', 'goi hang'] },\n", 1),
    (MN, "    { ten: 'Điểm & quà', to: '/settings?the=loyalty', quyen: 'manage_settings', tuKhoa: ['tich diem', 'doi qua', 'kho qua', 'khach moi'] },\n    { ten: 'Gói nạp tiền', to: '/settings?the=goiNap', quyen: 'manage_products', tuKhoa: ['nap tien', 'goi nap'] },\n",
     "    { ten: 'Điểm & quà', to: '/settings?the=loyalty', quyen: 'manage_settings', tuKhoa: ['tich diem', 'doi qua', 'kho qua', 'khach moi'] },\n", 1)], r'✗ A3b '),
  ('VS-LOI-TAT-HIEN-O-LUOI', [(MN, "  if (!q) return luoi;", "  if (!q) return [...luoi, { ten: 'Ở Kho và Khách hàng', icon: 'LayoutGrid', mau: 'lam', nut: LOI_TAT }];", 1)], r'✗ A3g '),
  ('VS-TIM-LOI-CU', [(MN, "to: THE_DA_DOI.inPhieu, quyen: 'manage_settings', tuKhoa: ['may in'", "to: '/settings?the=inPhieu', quyen: 'manage_settings', tuKhoa: ['may in'", 1)], r'✗ A4 gõ "in phiếu kho"'),
  ('VS-TIM-GIA-BAN-LOI-CU', [(MN, "to: THE_DA_DOI.products, quyen: 'manage_settings', tuKhoa: ['nhom mon'", "to: '/settings?the=products', quyen: 'manage_settings', tuKhoa: ['nhom mon'", 1)], r'✗ A4 gõ "(nhóm món|giá bán)"'),
  ('VS-TIM-KHONG-QUYEN', [(MN, "to: THE_DA_DOI.inPhieu, quyen: 'manage_settings', tuKhoa", "to: THE_DA_DOI.inPhieu, tuKhoa", 1)], r'✗ A4e '),
  ('VS-TIM-BO-TU-KHOA-CU', [(MN, "'nhom dac biet', 'mon tang khach moi', ", "", 1)], r'✗ A4c '),
  ('VS-TIM-MON-MAT', [(MN, "  { ten: 'Món & công thức', to: '/kho',", "  { ten: 'Món & công thức', to: '/customers',", 1)], r'✗ A4d '),
  ('VS-LOI-TAT-KHACH-MAT', [(MN, "  { ten: 'Danh sách khách', to: '/customers', tuKhoa: ['khach hang', 'vi', 'so du', 'diem', 'sinh nhat', 'nap tien'] },\n];", "];", 1)], r'✗ A4 gõ "danh sách khách"'),
  # ── B3: lối cũ ──
  ('BV-DONG-THE-CU', [(MN, "export const duongMoiCuaThe = (the) => (Object.prototype.hasOwnProperty.call(THE_DA_DOI, the) ? THE_DA_DOI[the] : null);", "export const duongMoiCuaThe = () => null;", 1)], r'✗ B3a '),
  ('VS-CHUYEN-NHAM-THE-KHAC', [(MN, "(Object.prototype.hasOwnProperty.call(THE_DA_DOI, the) ? THE_DA_DOI[the] : null)", "(THE_DA_DOI[the] ?? null)", 1)], r'✗ B3b '),
  # vòng sửa 2 (soát lần 2 dựng — SỐNG trên bài vòng 1): API trình duyệt mới làm sập /settings trên máy cũ
  ('VS-HASOWN-MOI', [(MN, "Object.prototype.hasOwnProperty.call(THE_DA_DOI, the)", "Object.hasOwn(THE_DA_DOI, the)", 1)], r'✗ B3f '),
  ('BV-KHONG-CHUYEN-ROUTE', [(AP, "return moi ? <Navigate to={moi} replace /> : <Settings />;", "return <Settings />;", 1)], r'✗ B3c '),
  ('VS-KHO-BO-MUC', [(IX, "useState(() => (hopLe(timKiem.get('muc')) ? timKiem.get('muc') : 'viec'))", "useState('viec')", 1)], r'✗ B3d '),
  ('VS-KHO-MUC-KHONG-QUYEN', [(IX, "TAB_THIET_LAP.some((t) => t.ma === ma && duoc(t))", "TAB_THIET_LAP.some((t) => t.ma === ma)", 1)], r'✗ B3d '),
  # ── B1 / B2 / B4: Kho ──
  ('VS-TAB-SAI-CHO', [(IX, "  { ma: 'sp', ten: 'Món & công thức' },\n  { ma: 'nhomgia', ten: 'Nhóm & giá bán', quyen: 'manage_settings' },", "  { ma: 'nhomgia', ten: 'Nhóm & giá bán', quyen: 'manage_settings' },\n  { ma: 'sp', ten: 'Món & công thức' },", 1)], r'✗ B1a '),
  ('VS-NHOM-GIA-KHONG-QUYEN', [(IX, ", ten: 'Nhóm & giá bán', quyen: 'manage_settings' }", ", ten: 'Nhóm & giá bán' }", 1)], r'✗ B1b '),
  ('BV-KHO-KHONG-VE-NHOM-GIA', [(IX, "{tab === 'nhomgia' && quanLy && <NhomGiaBan />}", "", 1)], r'✗ B1c '),
  ('VS-IN-PHIEU-KHONG-QUYEN', [(CD, "{hasPermission('manage_settings') && <InPhieu />}", "{true && <InPhieu />}", 1)], r'✗ B2a '),
  ('VS-IN-PHIEU-LEN-DAU', [(CD, "      <h4 className=\"kho-muc\">Số ca</h4>", "      {hasPermission('manage_settings') && <InPhieu />}\n      <h4 className=\"kho-muc\">Số ca</h4>", 1),
    (CD, "      {hasPermission('manage_settings') && <InPhieu />}   {/* GON-MENU-1: dời từ Cài đặt › In phiếu kho, nguyên vẹn (khối tự có tiêu đề \"In phiếu kho\") */}\n", "", 1)], r'✗ B2b '),
  ('VS-TAB-CHINH-CU', [(IX, "  { ma: 'ton', ten: 'Tồn kho' },\n  { ma: 'nh', ten: 'Nhận hàng' },", "  { ma: 'nh', ten: 'Nhận hàng' },\n  { ma: 'ton', ten: 'Tồn kho' },", 1)], r'✗ B4 '),
  ('VS-SETTINGS-CON-BANG-GIA', [(ST, "  const getUniqueId = (p) =>", "  const bangGia = 'Quản lý giá bán';\n  const getUniqueId = (p) =>", 1)], r'✗ B1[dg] '),
  ('VS-SIGNUP-MAT-DS', [(ST, "{products.map(p => {", "{[].map(p => {", 1)], r'✗ B1j '),
  # ── B5 ──
  ('VS-CO-DINH-THIEU', [(PR, "co_dinh: MA_NHOM_CO_DINH.includes(g.ma) })) });", "co_dinh: false })) });", 1)], r'✗ B5h '),
  ('VS-SO-MON-NHOM-BO-AN', [(CH, "dl.san_pham.filter((p) => p.category === ma).length", "dl.san_pham.filter((p) => p.category === ma && Number(p.is_active) === 1).length", 1)], r'✗ B5a '),
  ('VS-XOA-BO-DIEU-KIEN-RONG', [(DS, "disabled={dang || con > 0} onClick={() => setNhap({ ...nhap, xoa: true })}", "disabled={dang} onClick={() => setNhap({ ...nhap, xoa: true })}", 1)], r'✗ B5d '),
  ('VS-XOA-TRUNG-DEM-AN', [(DS, "const con = nhap?.ma ? soMonNhom(dl, nhap.ma) : 0;", "const con = nhap?.ma ? dl.san_pham.filter((p) => p.category === nhap.ma && p.is_active).length : 0;", 1)], r'✗ B5d '),
  ('VS-CO-DINH-CHU-MAT', [(DS, "{n.co_dinh && <span className=\"kho-nho\">nhóm cố định</span>}", "", 1)], r'✗ B5c '),
  ('VS-NHOM-MON-CO-CONG-TAC', [(NG, "{g.co_dinh ? <td colSpan={2}>", "{false ? <td colSpan={2}>", 1)], r'✗ B5g '),
  ('VS-NHOM-MON-CO-THUNG-RAC', [(NG, "{!g.co_dinh && (<>", "{true && (<>", 1)], r'✗ B5g '),
  ('VS-XOA-KHONG-HOI', [(DS, "onClick={() => setNhap({ ...nhap, xoa: true })}>Xoá nhóm<", "onClick={xoaNhom}>Xoá nhóm<", 1)], r'✗ B5f '),
  # ── B6 máy chủ ──
  ('BV-DUONG-BAN-CHAY', [(PR, "router.get('/nhom/ban-chay',", "router.get('/nhom/ban-chay-x',", 1)], r'✗ B6i '),
  ('VS-DEM-TINH-DON-HUY', [(PR, "o.status NOT IN ('cancelled', 'refunded') AND", "o.status NOT IN ('refunded') AND", 1)], r'✗ B6j '),
  ('VS-DEM-TINH-DON-HOAN', [(PR, "o.status NOT IN ('cancelled', 'refunded') AND", "o.status NOT IN ('cancelled') AND", 1)], r'✗ B6j '),
  ('VS-DEM-BO-TRANG-THAI', [(PR, "WHERE o.status NOT IN ('cancelled', 'refunded') AND DATE(o.created_at) >= ?", "WHERE DATE(o.created_at) >= ?", 1)], r'✗ B6j '),
  ('VS-NGAY-30-CHAN', [(PR, "addDaysToDateString(getNow().slice(0, 10), 1 - SO_NGAY_BAN_CHAY)", "addDaysToDateString(getNow().slice(0, 10), 0 - SO_NGAY_BAN_CHAY)", 1)], r'✗ B6k '),
  ('VS-NGAY-28-CHAN', [(PR, "addDaysToDateString(getNow().slice(0, 10), 1 - SO_NGAY_BAN_CHAY)", "addDaysToDateString(getNow().slice(0, 10), 2 - SO_NGAY_BAN_CHAY)", 1)], r'✗ B6k '),
  ('VS-BAN-CHAY-BO-MON-AN', [(PR, "LEFT JOIN pos_products p ON p.category = g.ma\n", "LEFT JOIN pos_products p ON p.category = g.ma AND p.is_active = 1\n", 1)], r'✗ B6j '),
  ('VS-DEM-BO-NHOM-0', [(PR, "      LEFT JOIN pos_products p ON p.category = g.ma", "      JOIN pos_products p ON p.category = g.ma", 1)], r'✗ B6i '),
  ('VS-DEM-KHONG-QUYEN', [(PR, "router.get('/nhom/ban-chay', authenticate, checkPermission('manage_settings'),", "router.get('/nhom/ban-chay', authenticate,", 1)], r'✗ B6o '),
  ('VS-DEM-GHI-THU-TU', [(PR, "res.json({ success: true, tu_ngay: tuNgay,", "await run('UPDATE pos_nhom_mon SET thu_tu = -thu_tu'); res.json({ success: true, tu_ngay: tuNgay,", 1)], r'✗ B6n '),
  # ── B6 màn ──
  ('VS-XEP-TOPPING-KHONG-CUOI', [(CH, XEP, "[...ban, ...thuong.filter((g) => so(g) <= 0)]", 1)], r'✗ B6(a|f) '),
  ('VS-XEP-TOPPING-THEO-SO', [(CH, "const thuong = nhom.filter((g) => !g.co_dinh);", "const thuong = nhom;", 1)], r'✗ B6(a|f) '),
  ('VS-XEP-0-PHAN-DAO', [(CH, "...thuong.filter((g) => so(g) <= 0), ...nhom", "...thuong.filter((g) => so(g) <= 0).reverse(), ...nhom", 1)], r'✗ B6(a|c|d) '),
  ('VS-XEP-SAP-TANG', [(CH, ".sort((a, b) => so(b) - so(a))", ".sort((a, b) => so(a) - so(b))", 1)], r'✗ B6a '),
  ('VS-XEP-HOA-DAO', [(CH, ".sort((a, b) => so(b) - so(a));   // sort ổn định: hoà giữ thứ tự cũ", ".sort((a, b) => so(b) - so(a) || -1);", 1)], r'✗ B6(b|c) '),
  ('VS-XEP-0-LEN-TRUOC', [(CH, XEP, "[...thuong.filter((g) => so(g) <= 0), ...ban, ...nhom.filter((g) => g.co_dinh)]", 1)], r'✗ B6a '),
  ('VS-XEP-NHIEU-PUT', [(DS, "await datThuTuNhom(xepBanChay(nhom, d));", "await api.put('/products/nhom-thu-tu', { ma: xepBanChay(nhom, d) });", 1)], r'✗ B6g '),
  ('VS-NUT-NGOAI-SAP', [(DS, "{sapXep && quanLy && <button className=\"btn btn-outline\" disabled={dang} onClick={xepBan}>", "{quanLy && <button className=\"btn btn-outline\" disabled={dang} onClick={xepBan}>", 1)], r'✗ B6g '),
  ('VS-KHONG-HIEN-SO-PHAN', [(DS, "{sapXep && dem[n.ma] != null && <span", "{false && dem[n.ma] != null && <span", 1)], r'✗ B6h '),
  # ── nhóm khách mới dùng chung ──
  ('VS-KHACH-MOI-CHEP-O-SETTINGS', [(ST, "const loadSignupGroup = async () => setSignupGroupMembers(await taiNhomKhachMoi());", "const loadSignupGroup = async () => { await pkgApi('GET', '/api/pos/product-groups/khach_moi/members'); setSignupGroupMembers(await taiNhomKhachMoi()); };", 1)], r'✗ B1h '),
  ('VS-KHACH-MOI-TACH-KHOA', [(os.path.join('client', 'src', 'pages', 'CaiDat', 'nhomKhachMoi.js'), "key.slice(0, cuoi)", "key.split('_')[0]", 1)], r'✗ KM1 '),
  ('VS-KHACH-MOI-CONG-DON', [(os.path.join('client', 'src', 'pages', 'CaiDat', 'nhomKhachMoi.js'), "const moi = new Set(tap);", "const moi = tap;", 1)], r'✗ KM3 '),
  # vòng sửa 1 (soát độc lập dựng — SỐNG trên bài vòng 0): gỡ import dùng chung của Settings · màn Quản lý trống · số phần hiện trước khi lưu
  ('VS-SETTINGS-MAT-IMPORT-API', [(ST, "import { productsApi, usersApi, api } from '../utils/api';", "import { productsApi, usersApi } from '../utils/api';", 1)], r'✗ B7a '),
  ('VS-QUAN-LY-TRONG-CAU-CU', [(QL, "? 'Tài khoản này chưa có mục nào ở đây. Khách hàng, Đơn hàng và Kho mở ở menu chính.' : ", "? 'Không có mục khớp' : ", 1)], r'✗ B7b '),
  ('VS-SO-PHAN-TRUOC-LUU', [(DS, "    await datThuTuNhom(xepBanChay(nhom, d));\n    setDem(d);", "    setDem(d);\n    await datThuTuNhom(xepBanChay(nhom, d));", 1)], r'✗ B6t '),
]


def ban_sao(thay):
  """Chép server/ + client/src/ ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_gonmenu1_')
  shutil.copytree(os.path.join(GOC, 'server'), os.path.join(tmp, 'server'), ignore=shutil.ignore_patterns('node_modules'))
  shutil.copytree(os.path.join(GOC, 'client', 'src'), os.path.join(tmp, 'client', 'src'))
  os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules'))
  for f, goc, moi, n in thay:
    p = os.path.join(tmp, f)
    if not os.path.realpath(p).startswith(os.path.realpath(tmp) + os.sep):
      return tmp, f'{f}: đích ghi nằm NGOÀI thư mục tạm'   # K5
    s = open(p, encoding='utf-8').read()
    if s.count(goc) != n:
      return tmp, f'{f}: khớp {s.count(goc)} lần, cần {n}'
    open(p, 'w', encoding='utf-8').write(s.replace(goc, moi))
  return tmp, None


def lenh(tmp, bai=BAI):
  return ['node', os.path.join(GOC, bai), '--may-chu', os.path.join(tmp, 'server')]


def sach(ra):
  return re.sub(r'\x1b\[[0-9;]*m', '', ra)


def chay(ten, thay, mau):
  tmp, loi = ban_sao(thay)
  try:
    if loi:
      return ten, 'HỎNG', loi
    r = subprocess.run(lenh(tmp), cwd=GOC, capture_output=True, text=True, timeout=300)
    ra = sach((r.stdout or '') + (r.stderr or ''))
    hong = [l.strip() for l in ra.splitlines() if '✗' in l]
    if r.returncode == 2 or 'Bài thử sập' in ra:
      return ten, 'LẠC', 'bài sập: ' + (hong[-1] if hong else ra.strip().splitlines()[-1][:160] if ra.strip() else '')
    if r.returncode == 0:
      return ten, 'SỐNG', 'bài xanh trọn'
    khop = [l for l in hong if re.search(mau, l)]
    return (ten, 'BẮT', khop[0][:140]) if khop else (ten, 'LẠC', f'đỏ nhưng không khớp {mau}: ' + ' | '.join(h[:60] for h in hong[:3]))
  except subprocess.TimeoutExpired:
    return ten, 'LẠC', 'quá hạn 300 s'
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


def doi_chung():
  tmp, _ = ban_sao([])
  try:
    r = subprocess.run(lenh(tmp), cwd=GOC, capture_output=True, text=True, timeout=300)
    ra = sach((r.stdout or '') + (r.stderr or ''))
    m = re.search(r'(\d+) đạt · (\d+) hỏng', ra)
    return r.returncode == 0 and m is not None and m.group(2) == '0', (m.group(0) if m else ra[-200:])
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


def bai_doi(sha):
  ra = subprocess.run(['git', 'diff', '--name-only', '--no-renames', sha, 'HEAD', '--', 'cong_cu'], cwd=GOC, capture_output=True, text=True, check=True).stdout
  return [f for f in ra.split() if re.match(r'^cong_cu/thu_[^/]*\.js$', f) and os.path.exists(os.path.join(GOC, f))]


def so_ca(ra):
  m = re.findall(r'(\d+) đạt · (\d+) hỏng', sach(ra))
  return int(m[-1][0]) + int(m[-1][1]) if m else None


def chay_cay_goc(sha, bai):
  """Như cổng A11: cả cây của commit `sha` (git archive, KHÔNG .git) + chép đè `bai` HIỆN TẠI, chạy `bai` trong cây đó."""
  import io, tarfile
  tmp = tempfile.mkdtemp(prefix='dotbien_gonmenu1_cay_')
  try:
    tar = subprocess.run(['git', 'archive', sha], cwd=GOC, capture_output=True, check=True).stdout
    tarfile.open(fileobj=io.BytesIO(tar)).extractall(tmp, filter='data')
    shutil.copy(os.path.join(GOC, bai), os.path.join(tmp, bai))
    os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules'))
    if os.path.isdir(os.path.join(GOC, 'client', 'node_modules')):
      os.symlink(os.path.join(GOC, 'client', 'node_modules'), os.path.join(tmp, 'client', 'node_modules'))
    r = subprocess.run(['node', bai], cwd=tmp, capture_output=True, text=True, timeout=300)
    ra = sach(((r.stdout or '') + (r.stderr or '')).strip())
    dong = [l.strip() for l in ra.splitlines() if '✗' in l or 'đạt ·' in l or 'sập' in l.lower() or 'Cannot find module' in l]
    print(f'== CÂY GỐC {sha} · {bai}: thoát {r.returncode}')
    for l in dong[:8]: print('   ' + l[:200])
    if len(dong) > 8: print(f'   … (+{len(dong) - 8} dòng)')
    tong = [l.strip() for l in ra.splitlines() if 'đạt ·' in l]
    print('   TỔNG: ' + (tong[-1] if tong else 'không có dòng tổng'))
    print('   XANH TRÊN GỐC: ' + ' · '.join(l.strip()[2:].split(' ')[0] for l in ra.splitlines() if l.strip().startswith('✓')))
  except subprocess.TimeoutExpired:
    print(f'== CÂY GỐC {sha} · {bai}: QUÁ GIỜ 300 s')
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


if __name__ == '__main__':
  if '--help' in sys.argv or '-h' in sys.argv:
    print(__doc__); sys.exit(0)
  if '--cay-goc' in sys.argv:
    sha = sys.argv[sys.argv.index('--cay-goc') + 1]
    ds = [sys.argv[sys.argv.index('--bai') + 1]] if '--bai' in sys.argv else bai_doi(sha)
    for b in ds: chay_cay_goc(sha, b)
    sys.exit(0)
  if '--so-ca' in sys.argv:
    for b in bai_doi(sys.argv[sys.argv.index('--so-ca') + 1]):
      r = subprocess.run(['node', b], cwd=GOC, capture_output=True, text=True, timeout=600)
      print(f'SỐ CA {b}: {so_ca((r.stdout or "") + (r.stderr or ""))}' + ('' if r.returncode == 0 else f'   (thoát {r.returncode})'))
    sys.exit(0)
  chon = [a for a in sys.argv[1:] if not a.startswith('--')]
  if '--liet-ke' in sys.argv:
    for t, *_ in DOT_BIEN: print(t)
    sys.exit(0)
  ds = [d for d in DOT_BIEN if not chon or d[0] in chon]
  if chon and len(ds) != len(chon):
    sys.exit('tên không có trong danh sách: ' + ', '.join(set(chon) - {d[0] for d in ds}))
  ok, dong = doi_chung()
  print(f'ĐỐI CHỨNG (bản chưa đột biến): {"XANH" if ok else "ĐỎ"} · {dong}')
  if not ok:
    sys.exit('đối chứng đỏ — không chạy đột biến (K3)')
  with ThreadPoolExecutor(max_workers=4) as ex:
    kq = list(ex.map(lambda d: chay(*d), ds))
  for ten, tt, ghi in kq: print(f'{tt:5} {ten} — {ghi}')
  dem = {t: sum(1 for _, x, _ in kq if x == t) for t in ('BẮT', 'SỐNG', 'HỎNG', 'LẠC')}
  print(f"TỔNG: {len(kq)} đột biến · BẮT {dem['BẮT']} · SỐNG {dem['SỐNG']} · HỎNG {dem['HỎNG']} · LẠC {dem['LẠC']}")
  sys.exit(0 if dem['BẮT'] == len(kq) else 1)
