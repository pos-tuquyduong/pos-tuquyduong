#!/usr/bin/env python3
"""QUYEN-RA-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/QUYEN-RA-1/dot_bien.py [tên...]           (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/QUYEN-RA-1/dot_bien.py --liet-ke           (chỉ in danh sách)
    python3 viec/QUYEN-RA-1/dot_bien.py --cay-goc <sha>     (bằng chứng ĐỎ như cổng A11: cả cây commit sha + MỘT bài thử hiện tại; --bai <file> chỉ một bài)
    python3 viec/QUYEN-RA-1/dot_bien.py --so-ca <sha>       (in "SỐ CA <bài>: <N>" của mọi bài đổi từ sha, chạy trên cây hiện tại)

Khuôn viec/VOUCHER-2 + BO-MAN-CU-1: chép server/ + client/src/ ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink), thay chuỗi (mỗi chuỗi
phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy bài của đột biến:
  QR — `node cong_cu/thu_QUYENRA1.js --goc <bản sao>`;
  A8 — `node viec/QUYEN-RA-1/a8.js <gốc>/server --moi <bản sao>/server` (gốc = server/ của commit GOC_A8, dựng một lần bằng cong_cu/ban_sao_goc.py).
BẮT = thoát ≠ 0 VÀ có dòng `✗` (A8: dòng KHÁC) khớp mẫu ĐÚNG ca phải bắt. Bài sập / đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG. Không đụng server/ thật.
"""
import io, os, re, shutil, subprocess, sys, tarfile, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
GOC_A8 = '3848f804^'   # code gốc của việc (cha của commit PHIEU) — server/ y như lúc chủ quán duyệt
N69, DS, US = 'server/nang_cap/069_tach_quyen.js', 'server/utils/danhSachQuyen.js', 'server/routes/users.js'
PR, CV2, KD = 'server/routes/products.js', 'server/routes/customers-v2.js', 'server/kho/duong.js'
LY, ST = 'server/routes/loyalty.js', 'server/routes/settings.js'
MN, TCD, DSM = 'client/src/pages/QuanLy/menu.js', 'client/src/pages/CaiDat/theCaiDat.js', 'client/src/pages/Kho/DanhSachMon.jsx'
SE, APP, KH = 'client/src/pages/Settings.jsx', 'client/src/App.jsx', 'client/src/pages/Customers.jsx'
OR, GH, MV = 'client/src/pages/Orders.jsx', 'client/src/pages/CaiDat/GiaoHang.jsx', 'client/src/pages/CaiDat/MauVoucher.jsx'
SP, DM = 'client/src/pages/Kho/SanPham.jsx', 'client/src/pages/Kho/DinhMuc.jsx'
NG, PK, KDT = 'client/src/pages/CaiDat/NhomGiaBan.jsx', 'server/routes/packages.js', 'server/kho/duongThe.js'
KI, TM = 'client/src/pages/Kho/index.jsx', 'client/src/pages/Kho/ToppingMon.jsx'

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗ / dòng KHÁC, bài)
DOT_BIEN = [
  # ── 069: tách quyền, chép giá trị cũ (A5) ──
  ('VS-069-CHEP-NHAM', [(N69, "['sua_khach', 'manage_users']", "['sua_khach', 'manage_settings']", 1)], r'✗ G3', 'QR'),
  ('VS-069-MAC-DINH-1', [(N69, 'SELECT role, ?, allowed, ? FROM pos_permissions', 'SELECT role, ?, 1, ? FROM pos_permissions', 1)], r'✗ G3', 'QR'),
  ('BV-069', [(N69, 'for (const [moi, cu] of TACH) {', 'for (const [moi, cu] of []) {', 1)], r'✗ G3', 'QR'),
  # ── danhSachQuyen.js: một nguồn (A2–A4, A7) ──
  ('VS-DS-THIEU-QUYEN', [(DS, "  q('cap_hang', ", "  // q('cap_hang', ", 1)], r'✗ T1c ', 'QR'),
  ('VS-DS-O-CHET', [(DS, "  q('view_reports', ", "  q('view_all_orders', 'Báo cáo & sao lưu', 'Xem mọi đơn', 'cũ', 1, 0),\n  q('view_reports', ", 1)], r'✗ T1c ', 'QR'),
  ('VS-MAC-DINH', [(DS, "'Hôm nay, Báo cáo, Đối soát, Sổ sách', 1, 0)", "'Hôm nay, Báo cáo, Đối soát, Sổ sách', 1, 1)", 1)], r'✗ G2a ', 'QR'),
  # ── máy chủ đổi khoá (L4, L5, Q5) ──
  ('VS-PRODUCTS-SOT', [(PR, "router.post('/', authenticate, checkPermission('sua_mon_gia'),", "router.post('/', authenticate, checkPermission('manage_settings'),", 1)], r'✗ T2d ', 'QR'),
  ('VS-KHACH-SOT', [(CV2, 'router.put("/:phone/address", authenticate, checkPermission(\'sua_khach\'),', 'router.put("/:phone/address", authenticate, checkPermission(\'manage_users\'),', 1)], r'✗ T2c ', 'QR'),
  ('VS-KHO-MON-SOT', [(KD, "const QUYEN_MON = checkPermission('sua_mon_gia');", "const QUYEN_MON = checkPermission('manage_settings');", 1)], r'✗ T2d ', 'QR'),
  ('VS-TICH-DIEM', [(LY, "router.get('/tich-diem', authenticate, checkPermission('manage_promotions'),", "router.get('/tich-diem', authenticate, checkPermission('manage_settings'),", 1)], r'✗ G5e ', 'QR'),
  ('BV-LOGO-POST', [(ST, "router.post('/logo', authenticate, checkPermission('manage_settings'), upload", "router.post('/logo', authenticate, upload", 1)], r'✗ G4a ', 'QR'),
  ('BV-LOGO-DELETE', [(ST, "router.delete('/logo', authenticate, checkPermission('manage_settings'), async", "router.delete('/logo', authenticate, async", 1)], r'✗ G4a ', 'QR'),
  # ── màn quầy (L1–L22) ──
  ('VS-MENU-MA-GIAM', [(MN, "{ ten: 'Mã giảm giá', to: '/discount-codes', quyen: 'manage_promotions'", "{ ten: 'Mã giảm giá', to: '/discount-codes', quyen: 'manage_users'", 1)], r'✗ T3d ', 'QR'),
  ('VS-THE-GOI', [(TCD, "packages: 'sua_khach',", "packages: 'manage_users',", 1)], r'✗ T3c ', 'QR'),
  ('VS-APP-CANQUYEN', [(APP, '<Route path="refunds" element={<CanQuyen quyen="approve_refund"><Refunds /></CanQuyen>} />', '<Route path="refunds" element={<Refunds />} />', 1)], r'✗ T3e ', 'QR'),
  ('VS-KHACH-NUT', [(KH, "{hasPermission('sua_khach') && <button type=\"button\" className=\"btn btn-primary\" onClick={handleSaveDetail}", "{<button type=\"button\" className=\"btn btn-primary\" onClick={handleSaveDetail}", 1)], r'✗ T3f ', 'QR'),
  ('BV-DON-SU-CO', [(OR, "(user?.role === 'owner' || user?.role === 'manager') && hasPermission('manage_orders') && (", "(user?.role === 'owner' || user?.role === 'manager') && (", 1)], r'✗ T3g ', 'QR'),
  ('BV-GIAO-HANG', [(GH, "{quanLy ? <>", "{true ? <>", 1)], r'✗ T3h ', 'QR'),
  ('VS-MAU-VOUCHER', [(MV, "const duocLuuCaiDat = duocSua && hasPermission('manage_settings');", "const duocLuuCaiDat = duocSua;", 1)], r'✗ T3i ', 'QR'),
  ('VS-SAN-PHAM', [(SP, "const duocSua = useAuth().hasPermission('sua_mon_gia');", "const duocSua = useAuth().hasPermission('manage_settings');", 1)], r'✗ T3j ', 'QR'),
  ('VS-NUT-MON', [(DSM, "{duocSua && <button className=\"btn btn-primary\" onClick={onThem}>+ Thêm món</button>}", "{quanLy && <button className=\"btn btn-primary\" onClick={onThem}>+ Thêm món</button>}", 1)], r'✗ V6b ', 'QR'),
  ('BV-DINH-MUC', [(DM, "{duocSuaLech && <button className=\"btn btn-sm btn-outline\"", "{<button className=\"btn btn-sm btn-outline\"", 1)], r'✗ V7 ', 'QR'),
  ('VS-BACKUP-NUT', [(SE, '{isAdmin ? <button \n', '{true ? <button \n', 1)], r'✗ V2b ', 'QR'),
  ('VS-USERS-DONG-CHU', [(SE, "{u.role === 'owner' && !isAdmin ? <div", "{false ? <div", 1)], r'✗ V3a ', 'QR'),
  ('VS-O-CHON-VAI', [(SE, "{(isAdmin || userForm.role === 'owner') && <option value=\"owner\">", "{<option value=\"owner\">", 1)], r'✗ V3d ', 'QR'),
  ('VS-TEN-VAI', [(SE, "const TEN_VAI = { owner: 'Chủ quán', manager: 'Quản lý', staff: 'Nhân viên' };", "const TEN_VAI = { owner: 'Owner', manager: 'Quản lý', staff: 'Nhân viên' };", 1)], r'✗ V3c ', 'QR'),
  ('VS-KHONG-THE', [(SE, "find(t => hasPermission(QUYEN_THE[t])) || '';", "find(t => hasPermission(QUYEN_THE[t])) || 'users';", 1)], r'✗ V4 ', 'QR'),
  ('BV-HANG-LUU', [(SE, "{hasPermission('manage_settings') && <div style={{ marginTop: '0.5rem' }}>", "{<div style={{ marginTop: '0.5rem' }}>", 1)], r'✗ V5a ', 'QR'),
  ('BV-LOYALTY-LUU', [(SE, "{hasPermission('manage_settings') && <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>", "{<div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>", 1)], r'✗ V5b ', 'QR'),
  # ── vòng sửa 1 (soát lần 1) ──
  ('BV-NHOM-KM', [(NG, 'const okNhom = duocNhom ? await saveNhomKM() : true;', 'const okNhom = await saveNhomKM();', 1)], r'✗ V8a ', 'QR'),
  ('VS-NHOM-O-TICH', [(NG, ' disabled={!duocNhom} onClick', ' onClick', 1)], r'✗ V8a ', 'QR'),
  ('VS-NHOM-QUYEN', [(NG, "const duocNhom = useAuth().hasPermission('manage_settings');", "const duocNhom = useAuth().hasPermission('sua_mon_gia');", 1)], r'✗ V8a ', 'QR'),
  ('VS-BAO-CAO', [(APP, "const QUYEN_BAO_CAO = ['view_reports', 'sua_khach', 'refund_package'];", "const QUYEN_BAO_CAO = ['view_reports'];", 1)], r'✗ T3e2 ', 'QR'),
  ('VS-CANQUYEN-MOT', [(APP, 'return [].concat(quyen).some((q) => hasPermission(q)) ? children', 'return hasPermission(quyen) ? children', 1)], r'✗ T3e ', 'QR'),
  # ── người soát lần 1 nêu: chỗ vá chưa có đột biến riêng ──
  ('VS-GOI-XOA-SOT', [(PK, "router.delete('/:id', authenticate, checkPermission('sua_khach'),", "router.delete('/:id', authenticate, checkPermission('manage_users'),", 1)], r'✗ T2c ', 'QR'),
  ('VS-TRANG-THAI-MON', [(KDT, "router.get('/mon/:id/trang-thai', checkPermission('sua_mon_gia'),", "router.get('/mon/:id/trang-thai', checkPermission('manage_settings'),", 1)], r'✗ T2d ', 'QR'),
  ('VS-THE-GIA-BAN', [(KI, "{ ma: 'nhomgia', ten: 'Giá bán', quyen: 'sua_mon_gia' }", "{ ma: 'nhomgia', ten: 'Giá bán', quyen: 'manage_settings' }", 1)], r'✗ T3b ', 'QR'),
  ('BV-CHEP-NHOM', [(TM, '{spId && tenNhom && duocSua && (', '{spId && tenNhom && (', 1)], r'✗ T3j ', 'QR'),
  ('VS-USERS-DS-CHI-CHU', [(US, "...CHI_CHU_QUAN.filter((x) => x.nhom === nhom)", "...CHI_CHU_QUAN.filter((x) => x.nhom === 'không nhóm nào')", 1)], r'✗ G1', 'QR'),
  ('VS-LOI-THE-DIEM', [(SE, "[['loyalty', 'Điểm thưởng', 'manage_promotions'],", "[['loyalty', 'Điểm thưởng', 'manage_settings'],", 1)], r'✗ T3b ', 'QR'),
  # ── vòng sửa 2 (soát lần 2) ──
  ('VS-MO-TA-CAI-DAT', [(DS, "Kho › In phiếu kho, số phần topping tối đa, ", "", 1)], r'✗ T1j ', 'QR'),
  ('VS-MO-TA-MON', [(DS, "Kho › Giá bán (cột \"Voucher KH mới\" cần thêm ô \"Cài đặt quán\")", "Kho › Giá bán", 1)], r'✗ T1k ', 'QR'),
  ('BV-NHOM-LOI', [(NG, "title={duocNhom ? 'Món này được phép áp voucher khách-mới (giảm 50% 1 món)' : 'Đổi cột này cần thêm quyền \"Cài đặt quán\"'}", "title='Món này được phép áp voucher khách-mới (giảm 50% 1 món)'", 1)], r'✗ V8c ', 'QR'),
  # ── vòng sửa 4 (soát lần 3 — chat soát thay) ──
  ('VS-MO-TA-HANG', [(DS, "'Khách › Cấp / thu hồi hạng \"chỉ cấp\" — mỗi lần cần PIN chủ quán'", "'Khách › Hạng thẻ (Kim Cương: chỉ chủ quán)'", 1)], r'✗ T1l ', 'QR'),
  ('VS-MO-TA-LECH', [(DS, "Kho › Định mức (% lệch); ", "", 1)], r'✗ T1m ', 'QR'),
  ('VS-MO-TA-NAP', [(DS, "Khách › Ví › Nạp tay: chỉ chủ quán'", "Khách › Ví › Nạp tay'", 1)], r'✗ T1n ', 'QR'),
  ('VS-MO-TA-KM', [(DS, ". Nút Lưu Điểm thưởng / Hạng / Mẫu voucher cần thêm ô \"Cài đặt quán\"'", "'", 1)], r'✗ T1o ', 'QR'),
  ('BV-COT-LOI', [(NG, "{duocNhom ? 'bấm để bật hoặc tắt' : 'Voucher KH mới: cần thêm quyền \"Cài đặt quán\"'}", "bấm để bật hoặc tắt", 1)], r'✗ V8d ', 'QR'),
  ('BV-MAU-LOI', [(MV, "{duocSua && !duocLuuCaiDat ? ' Hai ô dưới cần thêm quyền \"Cài đặt quán\" để lưu.' : ''}", "", 1)], r'✗ V9 ', 'QR'),
  ('BV-LUU-LOI', [(SE, "              {!hasPermission('manage_settings') && <div style={{ fontSize: 13, color: 'var(--phu)', marginTop: '0.5rem' }}>Nút Lưu phần này cần thêm quyền \"Cài đặt quán\".</div>}\n              <TichDiem />", "              <TichDiem />", 1)], r'✗ V5c ', 'QR'),
  # ── a8: PUT "Ai được làm gì" chỉ chủ quán — bỏ dòng chặn thì quản lý có manage_permissions đi qua (GỐC 403 → MỚI 400) ──
  ('VS-PUT-QUYEN', [(US, "  if (req.user.role !== 'owner') return res.status(403).json({ error: 'Chỉ chủ quán lưu \"Ai được làm gì\"', code: 'CHI_CHU_QUAN' });\n", '', 1)],
   r'bat_het/manager PUT /api/pos/users/permissions/:role: 403 → 400', 'A8'),
]

BAI = {'QR': 'cong_cu/thu_QUYENRA1.js', 'A8': 'viec/QUYEN-RA-1/a8.js'}
sach = lambda s: re.sub(r'\x1b\[[0-9;]*m', '', s)
_goc_a8 = None


def goc_a8():
  """server/ của GOC_A8 (một lần, dưới thư mục tạm) — cho bài A8."""
  global _goc_a8
  if _goc_a8 is None:
    d = tempfile.mkdtemp(prefix='dotbien_quyenra1_goc_')
    os.rmdir(d)
    subprocess.run(['python3', os.path.join(GOC, 'cong_cu', 'ban_sao_goc.py'), GOC_A8, d], cwd=GOC, check=True, capture_output=True)
    _goc_a8 = d
  return _goc_a8


def ban_sao(thay):
  """Chép server/ + client/src/ ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_quyenra1_')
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


def lenh(tmp, bai):
  if bai == 'A8':
    return ['node', os.path.join(GOC, BAI[bai]), os.path.join(goc_a8(), 'server'), '--moi', os.path.join(tmp, 'server')]
  return ['node', os.path.join(GOC, BAI[bai]), '--goc', tmp]


def chay_bai(tmp, bai):
  r = subprocess.run(lenh(tmp, bai), cwd=GOC, capture_output=True, text=True, timeout=900)
  return r, sach((r.stdout or '') + (r.stderr or ''))


TONG = {'QR': r'TỔNG: \d+ đạt · \d+ hỏng', 'A8': r'A8 [^\n]*: (ĐẠT|KHÔNG ĐẠT) — '}


def chay(ten, thay, mau, bai):
  tmp, loi = ban_sao(thay)
  try:
    if loi:
      return ten, 'HỎNG', loi
    r, ra = chay_bai(tmp, bai)
    if not re.search(TONG[bai], ra):
      return ten, 'LẠC', 'bài sập (không in dòng tổng): ' + (ra.strip().splitlines()[-1][:160] if ra.strip() else '')
    if r.returncode == 0:
      return ten, 'SỐNG', 'bài xanh trọn'
    hong = [l.strip() for l in ra.splitlines() if ('✗' in l if bai == 'QR' else re.search(r': \S+ → \S+$', l))]
    khop = [l for l in hong if re.search(mau, l)]
    return (ten, 'BẮT', khop[0][:140]) if khop else (ten, 'LẠC', f'đỏ nhưng không khớp {mau}: ' + ' | '.join(h[:70] for h in hong[:3]))
  except subprocess.TimeoutExpired:
    return ten, 'LẠC', 'quá hạn 900 s'
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


def doi_chung(bai):
  tmp, _ = ban_sao([])
  try:
    r, ra = chay_bai(tmp, bai)
    m = re.search(TONG[bai], ra)
    return r.returncode == 0 and m is not None, (m.group(0) if m else ra[-200:])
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
  tmp = tempfile.mkdtemp(prefix='dotbien_quyenra1_cay_')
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
    print(f'== CÂY GỐC {sha} · {bai}: thoát {r.returncode} · {so_ca(ra)} ca in ra')
    tran = 60 if '--het' in sys.argv else 8
    for l in dong[:tran]: print('   ' + l[:200])
    if len(dong) > tran: print(f'   … (+{len(dong) - tran} dòng)')
    tong = [l for l in dong if 'đạt ·' in l]   # dòng TỔNG luôn in (vòng 4: đúng 60 dòng ✗ → TỔNG bị cắt mất)
    if tong and tong[-1] not in dong[:tran]: print('   ' + tong[-1][:200])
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
  if '--liet-ke' in sys.argv:
    for d in DOT_BIEN: print(f'{d[0]:22} → {BAI[d[3]]} · mẫu {d[2]}')
    sys.exit(0)
  chon = [a for a in sys.argv[1:] if not a.startswith('--')]
  lam = [d for d in DOT_BIEN if not chon or d[0] in chon]
  if chon and len(lam) != len(set(chon)):
    print('✗ tên lạ: ' + ', '.join(sorted(set(chon) - {d[0] for d in lam}))); sys.exit(2)
  try:
    for bai in sorted({d[3] for d in lam}):
      ok, tom = doi_chung(bai)
      print(f'ĐỐI CHỨNG {BAI[bai]} (bản sao chưa đột biến): {"xanh" if ok else "ĐỎ"} — {tom}')
      if not ok:
        print('✗ đối chứng đỏ — kết quả đột biến vô nghĩa (K3)'); sys.exit(2)
    with ThreadPoolExecutor(max_workers=3) as ex:
      kq = list(ex.map(lambda d: chay(*d), lam))
  finally:
    if _goc_a8: shutil.rmtree(_goc_a8, ignore_errors=True)
  for t, tt, ly in kq: print(f'  {tt:5} {t:22} {ly}')
  dem = {t: sum(1 for _, x, _ in kq if x == t) for t in ('BẮT', 'SỐNG', 'HỎNG', 'LẠC')}
  print(f"\nĐỘT BIẾN QUYEN-RA-1: {dem['BẮT']}/{len(kq)} bị bắt · SỐNG {dem['SỐNG']} · HỎNG {dem['HỎNG']} · LẠC {dem['LẠC']}")
  sys.exit(0 if dem['BẮT'] == len(kq) else 1)
