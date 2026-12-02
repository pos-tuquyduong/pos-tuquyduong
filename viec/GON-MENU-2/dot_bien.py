#!/usr/bin/env python3
"""GON-MENU-2 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/GON-MENU-2/dot_bien.py [tên...]             (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/GON-MENU-2/dot_bien.py --liet-ke             (chỉ in danh sách)
    python3 viec/GON-MENU-2/dot_bien.py --cay-goc <sha>       (bằng chứng ĐỎ như cổng A11: cả cây commit sha + bài thử hiện tại; --bai <file> chỉ một bài)
    python3 viec/GON-MENU-2/dot_bien.py --so-ca <sha>         (in "SỐ CA <bài>: <N>" của mọi bài đổi, chạy trên cây hiện tại)

Khuôn viec/GON-MENU-1/dot_bien.py: chép server/ và client/src/ ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink), thay chuỗi (mỗi
chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy `node cong_cu/thu_GONMENU2.js --may-chu <bản sao>/server`.
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập (thoát 2 / "Bài thử sập") hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG.
Không đụng server/ thật, data/, Turso.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
BAI = 'cong_cu/thu_GONMENU2.js'
S = 'client/src/'
MN, QL = S + 'pages/QuanLy/menu.js', S + 'pages/QuanLy/QuanLy.jsx'
IX, CSS = S + 'pages/Kho/index.jsx', S + 'pages/Kho/kho.css'
DS, NG = S + 'pages/Kho/DanhSachMon.jsx', S + 'pages/CaiDat/NhomGiaBan.jsx'
AP, ST, TC = S + 'App.jsx', S + 'pages/Settings.jsx', S + 'pages/CaiDat/theCaiDat.js'
NUT_VE = "<button className=\"kho-tab\" onClick={() => doiTab('viec')}>← Việc hằng ngày</button>"
NUT_TL = "{quanLy && <button className=\"kho-tab\" onClick={() => doiTab('sp')}>"
TIM = "  return luoi.map((g) => ({ ...g, nut: g.nut.filter(khop) })).filter((g) => g.nut.length > 0);"

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── A1 / A2: nhóm món chỉ ở DanhSachMon ──
  ('BV-NHOM-MON-LAI-O-GIA-BAN', [(NG, "      <p style={{ color: '#6b7280', fontSize: 13, margin: '0 0 0.75rem' }}>Giá từng món", "      <NhomMon duocSua />\n      <p style={{ color: '#6b7280', fontSize: 13, margin: '0 0 0.75rem' }}>Giá từng món", 1)], r'✗ A1a '),
  ('BV-TOPPING-LAI-O-GIA-BAN', [(NG, "      <p style={{ color: '#6b7280', fontSize: 13, margin: '0 0 0.75rem' }}>Giá từng món", "      <ToppingToiDa />\n      <p style={{ color: '#6b7280', fontSize: 13, margin: '0 0 0.75rem' }}>Giá từng món", 1)], r'✗ (A1a|A2i) '),
  ('VS-CONG-TAC-SAI-TRUONG', [(DS, "{ hien_quay: bat ? 1 : 0 }", "{ hien_app: bat ? 1 : 0 }", 1)], r'✗ A2a '),
  ('VS-CONG-TAC-SAI-ROUTE', [(DS, "api.put(`/products/nhom/${nhap.ma}`, { hien_app", "api.put(`/products/nhom-x/${nhap.ma}`, { hien_app", 1)], r'✗ A2a '),
  ('VS-CONG-TAC-DONG-BUT-CHI', [(DS, "'đổi hiện ở quầy', true)", "'đổi hiện ở quầy')", 1)], r'✗ A2f '),
  ('BV-LAM-GIU-MO', [(DS, "if (!giuMo) setNhap(null);", "setNhap(null);", 1)], r'✗ A2f '),
  ('VS-CONG-TAC-KHONG-KHOA-QUYEN', [(DS, "disabled={!duocSua || dang}", "disabled={dang}", 2)], r'✗ A2g '),
  # vòng sửa 1 (soát độc lập dựng — SỐNG trên bài vòng 0): đảo giá trị, ô tick đọc sai cột, hai nhãn đổi hàm, dòng "Khách thấy trên App" không tải lại / hiện lúc chưa tải
  ('VS-CONG-TAC-DAO-GIA-TRI', [(DS, "{ hien_quay: bat ? 1 : 0 }", "{ hien_quay: bat ? 0 : 1 }", 1)], r'✗ A2j '),
  ('VS-CONG-TAC-DAO-GIA-TRI-APP', [(DS, "{ hien_app: bat ? 1 : 0 }", "{ hien_app: bat ? 0 : 1 }", 1)], r'✗ A2j '),
  ('VS-CONG-TAC-TICK-DOC-SAI-COT', [(DS, "checked={!!nhomSua.hien_quay}", "checked={!!nhomSua.hien_app}", 1)], r'✗ A2j '),
  ('VS-CONG-TAC-NHAN-DOI-HAM', [(DS, "onChange={(e) => batQuay(e.target.checked)} /> Hiện ở quầy", "onChange={(e) => batApp(e.target.checked)} /> Hiện ở quầy", 1),
    (DS, "onChange={(e) => batApp(e.target.checked)} /> Hiện trên App", "onChange={(e) => batQuay(e.target.checked)} /> Hiện trên App", 1)], r'✗ A2j '),
  ('VS-XEM-TRUOC-KHONG-TAI-LAI', [(DS, "}, [dl, quanLy]);", "}, [quanLy]);", 1)], r'✗ A2k '),
  ('VS-XEM-TRUOC-LOI-TAI-GIU-SO-CU', [(DS, "{ setXem(null); baoLoiTu('tải nhóm khách thấy trên App', e); }", "baoLoiTu('tải nhóm khách thấy trên App', e)", 1)], r'✗ A2k '),
  ('VS-XEM-TRUOC-HIEN-LUC-CHUA-TAI', [(DS, "const [xem, setXem] = useState(null);", "const [xem, setXem] = useState([]);", 1)], r'✗ A2k '),
  ('VS-BANG-GIA-TRAN-NGANG', [(NG, "<div style={{ overflowX: 'auto' }}>", "<div>", 1)], r'✗ A3e '),
  ('VS-BUT-CHI-BO-TOPPING', [(DS, "{quanLy && n.ma && <button className=\"btn btn-sm btn-outline kho-sap-nut\" aria-label={`Sửa nhóm", "{quanLy && n.ma && !n.co_dinh && <button className=\"btn btn-sm btn-outline kho-sap-nut\" aria-label={`Sửa nhóm", 1)], r'✗ A2d '),
  ('VS-TOPPING-CO-O-DOI-TEN', [(DS, "<ToppingToiDa />", "<ToppingToiDa /><input placeholder=\"Tên nhóm\" />", 1)], r'✗ A2c '),
  ('BV-TOPPING-KHONG-VE', [(DS, "<ToppingToiDa />", "", 1)], r'✗ (A2c|A2i) '),
  ('VS-TOPPING-NHAN-NHOM-THUONG', [(DS, "coDinh: !!n.co_dinh", "coDinh: false", 1)], r'✗ A2d '),
  ('VS-XEM-TRUOC-MOI-NGUOI', [(DS, "quanLy && api.get('/products/nhom/xem-truoc')", "api.get('/products/nhom/xem-truoc')", 1)], r'✗ A2h '),
  ('VS-XEM-TRUOC-DOI-CHU', [(DS, "<p className=\"kho-nho\">Khách thấy trên App:", "<p className=\"kho-nho\">Khách thấy:", 1)], r'✗ A2h '),
  ('VS-XEM-TRUOC-THIEU-SO-MON', [(DS, " (${xem.filter((x) => x.nhom === n.nhom).length})`", "`", 1)], r'✗ A2h '),
  ('BV-GIU-VIEC-NHOM-CU', [(DS, "<Pencil size={14} />", "<Check size={14} />", 1)], r'✗ A1c '),
  # ── A3: tab Giá bán ──
  ('VS-TAB-TEN-CU', [(IX, "ten: 'Giá bán', quyen: 'manage_settings'", "ten: 'Nhóm & giá bán', quyen: 'manage_settings'", 1)], r'✗ A3a '),
  ('VS-TAB-KHONG-QUYEN', [(IX, "{ ma: 'nhomgia', ten: 'Giá bán', quyen: 'manage_settings' }", "{ ma: 'nhomgia', ten: 'Giá bán' }", 1)], r'✗ A3a '),
  ('VS-TAB-DOI-MA', [(IX, "{ ma: 'nhomgia', ten: 'Giá bán'", "{ ma: 'giaban', ten: 'Giá bán'", 1)], r'✗ (A3a|C2a) '),
  ('VS-CAU-DAU-TRANG-CU', [(NG, "Giá từng món sửa ở Món & công thức; ở đây chỉnh giá hàng loạt, nhóm đặc biệt và món tặng khách mới.", "Giá sửa ở Kho › Sản phẩm; ở đây chỉnh nhóm đặc biệt và món tặng khách mới.", 1)], r'✗ A3b '),
  ('VS-DAU-TRANG-CU-LOI-THE-PRODUCTS', [(MN, "const THE_DA_DOI = { products: '/kho?muc=nhomgia',", "const THE_DA_DOI = { products: '/kho',", 1)], r'✗ A3d '),
  ('VS-HAI-NUT-LUU', [(NG, "onBo={tai} />", "onBo={tai} /><button onClick={luuTatCaThayDoi}>Lưu</button>", 1)], r'✗ A3c '),
  ('BV-TICK-VOUCHER-MAT', [(NG, "Voucher KH mới", "Voucher", 1)], r'✗ A3c '),
  ('BV-NHOM-DAC-BIET-MAT', [(NG, "SP đặc biệt", "SP khác", 1)], r'✗ A3c '),
  # ── B1 / B2: Quản lý ──
  ('BV-TRA-LOI-TAT-O-TIM', [(MN, TIM, "  return [...luoi.map((g) => ({ ...g, nut: g.nut.filter(khop) })), { ten: 'Ở Kho và Khách hàng', icon: 'LayoutGrid', mau: 'lam', nut: [{ ten: 'Món & công thức', to: '/kho', tuKhoa: ['mon', 'gia ban'] }].filter(khop) }].filter((g) => g.nut.length > 0);", 1)], r'✗ B1[ab] '),
  ('VS-O-TIM-MAT-NUT-QUAN-LY', [(MN, TIM, "  return luoi.map((g) => ({ ...g, nut: [] })).filter((g) => g.nut.length > 0);", 1)], r'✗ B1[cd] '),
  ('BV-TRA-KHOI-TIEN-BAO-CAO', [(MN, "  { ten: 'Nhân viên', icon: 'UserCog', mau: 'lam', nut: [", "  { ten: 'Tiền & báo cáo', icon: 'Wallet', mau: 'luc', nut: [ { ten: 'Báo cáo doanh thu', to: '/reports', quyen: 'view_reports', tuKhoa: ['bao cao'] } ] },\n  { ten: 'Nhân viên', icon: 'UserCog', mau: 'lam', nut: [", 1)], r'✗ B2[abdh] '),
  ('VS-LOI-HOAN-TIEN-MAT', [(MN, "orders: [{ to: '/refunds', ten: 'Hoàn tiền', quyen: 'approve_refund' }],", "orders: [],", 1)], r'✗ B2e '),
  ('VS-HOM-NAY-MAT', [(MN, "  { to: '/hom-nay', ten: 'Hôm nay', quyen: 'view_reports' },\n", "", 2)], r'✗ B2f '),
  ('VS-BO-NUT-GOI-NAP', [(MN, "    { ten: 'Gói nạp tiền', to: '/settings?the=goiNap', quyen: 'manage_products', tuKhoa: ['nap tien', 'goi nap'] },\n", "", 1)], r'✗ B2c '),
  ('VS-ROUTE-REPORTS-MAT', [(AP, "        <Route path=\"reports\" element={<Reports />} />\n", "", 1)], r'✗ B2g '),
  ('VS-ROUTE-REFUNDS-MAT', [(AP, "        <Route path=\"refunds\" element={<Refunds />} />\n", "", 1)], r'✗ B2g '),
  # ── B3: /settings trần ──
  ('VS-THE-IN-OBJECT', [(TC, "Object.prototype.hasOwnProperty.call(QUYEN_THE, the)", "the in QUYEN_THE", 1)], r'✗ B3b '),
  ('VS-THE-LUON-DUNG', [(TC, "(the) => Object.prototype.hasOwnProperty.call(QUYEN_THE, the)", "(the) => !!the", 1)], r'✗ B3b '),
  ('VS-THE-HASOWN-MOI', [(TC, "Object.prototype.hasOwnProperty.call(QUYEN_THE, the)", "Object.hasOwn(QUYEN_THE, the)", 1)], r'✗ B3i '),
  ('VS-THE-QUYEN-SAI', [(TC, "appKh: 'chi_chu_quan', pin: 'chi_chu_quan',", "appKh: 'manage_settings', pin: 'chi_chu_quan',", 1)], r'✗ B3d '),
  ('VS-THE-PACKAGES-MAT', [(TC, "packages: 'manage_users', ", "", 1)], r'✗ B3c '),
  ('VS-NUT-QUAN-LY-THE-LA', [(MN, "to: '/settings?the=tiers'", "to: '/settings?the=hang'", 1)], r'✗ B3a '),
  ('BV-APP-KHONG-CHUYEN-VE-QUAN-LY', [(AP, "return laTheCaiDat(the) ? <Settings /> : <Navigate to=\"/quan-ly\" replace />;", "return <Settings />;", 1)], r'✗ B3e '),
  ('VS-APP-THE-LA-KHONG-QUA-KHO', [(AP, "  if (moi) return <Navigate to={moi} replace />;\n", "", 1)], r'✗ B3e '),
  ('BV-SETTINGS-CON-NHOM-THE', [(ST, "  const TEN_THE = {", "  const NHOM_THE = [];\n  const TEN_THE = {", 1)], r'✗ B3f '),
  ('VS-SETTINGS-MAT-NUT-QUAN-LY', [(ST, "<div style={{ marginBottom: '0.75rem' }}><Link to=\"/quan-ly\">← Quản lý</Link></div>", "", 1)], r'✗ B3g '),
  ('VS-CONGQR-MAT', [(QL, "{hasPermission('manage_settings') && <CongQr />}", "", 1)], r'✗ B3h '),
  ('VS-CONGQR-KHONG-QUYEN', [(QL, "{hasPermission('manage_settings') && <CongQr />}", "<CongQr />", 1)], r'✗ B3h '),
  # ── C: Kho hai tầng ──
  ('BV-THIET-LAP-VAN-HIEN-HANG-CHINH', [(IX, NUT_VE, "{TAB_CHINH.map(nutTab)}\n                " + NUT_VE, 1)], r'✗ C2b '),
  ('BV-KHONG-NUT-VE', [(IX, "                " + NUT_VE + "\n", "", 1)], r'✗ C2c '),
  ('VS-NUT-VE-SAI-TAB', [(IX, "doiTab('viec')}>← Việc hằng ngày", "doiTab('pc')}>← Việc hằng ngày", 1)], r'✗ C2c '),
  ('VS-NUT-VE-BO-HOI', [(IX, "onClick={() => doiTab('viec')}>← Việc", "onClick={() => setTab('viec')}>← Việc", 1)], r'✗ C2c '),
  ('VS-NUT-VE-SAU-TAB', [(IX, "                " + NUT_VE + "\n                {TAB_THIET_LAP.filter(duoc).map(nutTab)}", "                {TAB_THIET_LAP.filter(duoc).map(nutTab)}\n                " + NUT_VE, 1)], r'✗ C2c '),
  ('VS-THIET-LAP-LOP-RIENG', [(IX, NUT_TL, "{quanLy && <button className=\"kho-tab thiet-lap\" onClick={() => doiTab('sp')}>", 1)], r'✗ C1[ab] '),
  ('VS-THIET-LAP-KHONG-QUYEN', [(IX, NUT_TL, "{<button className=\"kho-tab\" onClick={() => doiTab('sp')}>", 1)], r'✗ C1a '),
  ('VS-THIET-LAP-DAU-HANG', [(IX, "{TAB_CHINH.map(nutTab)}\n                " + NUT_TL, NUT_TL + "\n                {TAB_CHINH.map(nutTab)}\n                {false && <button className=\"kho-tab\" onClick={() => doiTab('sp')}>", 1)], r'✗ C1a '),
  ('VS-HANG-THIET-LAP-CHO-MOI-NGUOI', [(IX, "quanLy && laThietLap(tab)\n", "laThietLap(tab)\n", 1)], r'✗ C2[bc] |✗ C1a '),
  ('VS-KHO-BO-MUC', [(IX, "useState(() => (hopLe(timKiem.get('muc')) ? timKiem.get('muc') : 'viec'))", "useState('viec')", 1)], r'✗ C3a '),
  ('VS-KHO-MUC-KHONG-QUYEN', [(IX, "TAB_THIET_LAP.some((t) => t.ma === ma && duoc(t))", "TAB_THIET_LAP.some((t) => t.ma === ma)", 1)], r'✗ C3a '),
  ('VS-CSS-TAB-KHONG-CUON', [(CSS, "overflow-x: auto;", "overflow-x: visible;", 1)], r'✗ C3b '),
  ('VS-CSS-CON-LUAT-RIENG', [(CSS, ".kho-nhom-dau h3 { margin: 0; flex: 1; min-width: 0; }", ".kho-nhom-dau h3 { margin: 0; flex: 1; min-width: 0; }\n.kho-tab.thiet-lap { margin-left: auto; }", 1)], r'✗ C1b '),
  ('VS-DUOC-BO-QUYEN', [(IX, "const duoc = (t) => !t.quyen || hasPermission(t.quyen);", "const duoc = () => true;", 1)], r'✗ C3c '),
  ('VS-THEM-NHA-CUNG-CAP', [(IX, "  { ma: 'caidat', ten: 'Cài đặt kho' },", "  { ma: 'caidat', ten: 'Cài đặt kho' },\n  { ma: 'ncc', ten: 'Nhà cung cấp' },", 1)], r'✗ C2a '),
  ('VS-DOI-THU-TU-THIET-LAP', [(IX, "  { ma: 'nl', ten: 'Nguyên liệu' },\n  { ma: 'dm', ten: 'Định mức' },", "  { ma: 'dm', ten: 'Định mức' },\n  { ma: 'nl', ten: 'Nguyên liệu' },", 1)], r'✗ C2a '),
  # ── D2: không định danh thiếu / import thừa (vite build vẫn xanh) ──
  ('VS-SETTINGS-MAT-IMPORT-QUYEN-THE', [(ST, "import { QUYEN_THE, laTheCaiDat } from './CaiDat/theCaiDat';", "import { laTheCaiDat } from './CaiDat/theCaiDat';", 1)], r'✗ D2a '),
  ('VS-DANHSACH-MAT-IMPORT-AUTH', [(DS, "import { useAuth } from '../../contexts/AuthContext';\n", "", 1)], r'✗ D2a '),
]


def ban_sao(thay):
  """Chép server/ + client/src/ ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_gonmenu2_')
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
  tmp = tempfile.mkdtemp(prefix='dotbien_gonmenu2_cay_')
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
