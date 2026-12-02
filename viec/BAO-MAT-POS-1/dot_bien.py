#!/usr/bin/env python3
"""BAO-MAT-POS-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/BAO-MAT-POS-1/dot_bien.py [tên...]      (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/BAO-MAT-POS-1/dot_bien.py --liet-ke
    python3 viec/BAO-MAT-POS-1/dot_bien.py --goc [thu_X.js]   (chạy bài thử — mặc định thu_BAOMATPOS1.js — trên code GỐC mốc PHIEU: bằng chứng đỏ)

Khuôn viec/DANG-NHAP-2/dot_bien.py: chép server/ + cong_cu/ + bộ kiểm ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink),
thay chuỗi (mỗi chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy cong_cu/thu_BAOMATPOS1.js TRONG bản sao.
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập (không in dòng tổng) hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG.
Không đụng server/ thật.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
MOC = 'b8a9cbd'   # commit PHIEU: BAO-MAT-POS-1 — code gốc
GM, GH = 'server/utils/gioiHanMatKhau.js', 'server/utils/gioiHanDangNhap.js'
AU, MW = 'server/routes/auth.js', 'server/middleware/auth.js'
US, PC = 'server/routes/users.js', 'server/utils/pinChuQuan.js'
BK, KT = 'server/routes/backup.js', 'kiem_tra_truoc_khi_giao.js'
BAI = 'thu_BAOMATPOS1.js'
FILE_DOI = [AU, MW, US, PC, BK]
FILE_MOI = [GM, 'server/nang_cap/045_phien_nhan_vien.js']
GIU = "  const luot = giuLuot(khoa(id), '');\n  if (luot.chan) return { loi: [429, 'QUA_NHIEU_LAN', `Gõ sai quá nhiều lần — thử lại sau ${luot.phut} phút`] };\n"
SO_SAI = "return { loi: [400, 'MAT_KHAU_SAI', 'Mật khẩu đăng nhập không đúng'] };"
DIEU_KIEN = "(dich?.role !== 'owner' && vaiTroMoi !== 'owner')"
TANG = 'doiVaiTro || doiBat ? 1 : 0'
SO_PV = 'if ((Number(decoded.pv) || 0) !== (Number(dong.phien_so) || 0)) {'

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── A1 / A2: bộ đếm theo tài khoản (gioiHanMatKhau + gioiHanDangNhap) ──
  ('BV-GIU-LUOT', [(GM, GIU, '', 1)], r'✗ A1\.1b '),
  ('VS-GIU-SAU-SO', [(GM, GIU, '', 1), (GM, SO_SAI, "{ const l = giuLuot(khoa(id), ''); return { loi: l.chan ? [429, 'QUA_NHIEU_LAN', 'x'] : [400, 'MAT_KHAU_SAI', 'x'] }; }", 1)], r'✗ A1\.(1c|4b?) '),
  ('VS-NGUONG-6', [(GH, 'const SAI_TOI_DA_CAP = 5;', 'const SAI_TOI_DA_CAP = 6;', 1)], r'✗ A1\.1b '),
  ('VS-TRAN-20-THANH-21', [(GH, 'const SAI_TOI_DA_IP = 20;', 'const SAI_TOI_DA_IP = 21;', 1)], r'✗ A1\.2c '),
  ('BV-DAT-LAI-DEM', [(GM, "  dangNhapDung(khoa(id), '');\n", '', 1)], r'✗ A1\.2b '),
  ('VS-DEM-CHUNG-MOI-NGUOI', [(GM, 'const khoa = (id) => `nv#${id}`;', "const khoa = (id) => 'nv#chung';", 1)], r'✗ A1\.8 '),
  ('VS-HET-HAN-16', [(GH, 'const KHOA_PHUT = 15;', 'const KHOA_PHUT = 16;', 1)], r'✗ A1\.3b '),
  ('BV-KIEU-CHUOI-CU', [(AU, "if (typeof cu !== 'string' || !cu) return", 'if (!cu) return', 1)], r'✗ A1\.5 '),
  ('BV-KIEU-CHUOI-MOI', [(GM, "if (typeof mk !== 'string') return", 'if (mk === undefined) return', 1)], r'✗ A1\.5c '),
  ('VS-72-KY-TU', [(GM, 'Buffer.byteLength(mk) > MAT_KHAU_TOI_DA_BYTE', 'mk.length > MAT_KHAU_TOI_DA_BYTE', 1)], r'✗ A1\.5d '),
  ('VS-TOI-THIEU-7', [(GM, 'mk.length < MAT_KHAU_TOI_THIEU', 'mk.length <= MAT_KHAU_TOI_THIEU', 1)], r'✗ A1\.5f '),
  ('BV-LO-LOI-DOI-MK', [(AU, "loiMayChu(res, err, 'đổi mật khẩu');", "res.status(500).json({ error: err.message });", 1)], r'✗ A1\.6 '),
  ('BV-LO-LOI-XAC-THUC', [(MW, "return loiMayChu(res, err, 'xác thực');", "return res.status(500).json({ error: err.message });", 1)], r'✗ A1\.6b '),
  ('BV-LO-LOI-KIEM-QUYEN', [(MW, "return loiMayChu(res, err, 'kiểm quyền');", "return res.status(500).json({ error: err.message });", 1)], r'✗ A1\.6c '),
  ('BV-LO-LOI-ME', [(AU, "loiMayChu(res, err, 'đọc người dùng');", "res.status(500).json({ error: err.message });", 1)], r'✗ A1\.6c '),
  ('VS-LOI-CHUNG-LO-CHU', [(MW, "  return res.status(500).json({ error: 'Lỗi máy chủ — thử lại sau', code: 'LOI_MAY_CHU' });", "  return res.status(500).json({ error: err.message, code: 'LOI_MAY_CHU' });", 1)], r'✗ A(1\.6|3\.9) '),
  ('BV-LO-LOI-SAO-LUU', [(BK, "loiMayChu(res, err, 'sao lưu');", "res.status(500).json({ error: err.message });", 3)], r'✗ B3 '),
  ('BV-PIN-DEM-RIENG', [(PC, "  const so = await soMatKhauNhanVien(user.id, String(matKhau ?? ''));\n  if (so.loi) return so;\n",
                         "  const u = await queryOne('SELECT password FROM pos_users WHERE id = ?', [user.id]);\n"
                         "  if (!u || !(await bcrypt.compare(String(matKhau ?? ''), String(u.password || '')))) return { loi: [400, 'MAT_KHAU_SAI', 'sai'] };\n", 1)], r'✗ A2\.1 '),
  # ── A3: users.js ──
  ('BV-CHI-CHU-QUAN-TAO', [(US, '    if (chanChamChuQuan(req, res, null, role)) return;\n', '', 1)], r'✗ A3\.1 '),
  ('BV-CHI-CHU-QUAN-SUA', [(US, '    if (chanChamChuQuan(req, res, user, vaiTroMoi)) return;\n', '', 1)], r'✗ A3\.2b '),
  ('BV-CHI-CHU-QUAN-DAT-LAI', [(US, '    if (chanChamChuQuan(req, res, user, null)) return;\n\n    const hashedPassword', '\n    const hashedPassword', 1)], r'✗ A3\.3 '),
  ('BV-CHI-CHU-QUAN-XOA', [(US, '    if (chanChamChuQuan(req, res, user, null)) return;\n\n    // Không cho tự xóa', '\n    // Không cho tự xóa', 1)], r'✗ A3\.3c '),
  ('VS-CHI-XET-DICH', [(US, DIEU_KIEN, "(dich?.role !== 'owner')", 1)], r'✗ A3\.(1|2b) '),
  ('VS-CHI-XET-VAI-TRO-MOI', [(US, DIEU_KIEN, "(vaiTroMoi !== 'owner')", 1)], r'✗ A3\.(2c|3) '),
  ('BV-VAI-TRO-LA-TAO', [(US, 'if (!VAI_TRO.includes(role)) return', 'if (false) return', 1)], r'✗ A3\.4 '),
  ('BV-VAI-TRO-LA-SUA', [(US, 'if (doiVaiTro && !VAI_TRO.includes(vaiTroMoi)) return', 'if (false) return', 1)], r'✗ A3\.4b '),
  ('VS-KIEM-VAI-TRO-CA-KHI-GIU', [(US, 'if (doiVaiTro && !VAI_TRO.includes(vaiTroMoi)) return', 'if (vaiTroMoi !== null && !VAI_TRO.includes(vaiTroMoi)) return', 1)], r'✗ A3\.4c '),
  ('BV-KIEU-TEN-DANG-NHAP', [(US, "if (typeof username !== 'string' || !username.trim() ||", 'if (!username ||', 1)], r'✗ A3\.12 '),
  ('BV-KIEU-TEN-HIEN-THI', [(US, "if (display_name !== undefined && display_name !== null && typeof display_name !== 'string') {", 'if (false) {', 1)], r'✗ A3\.12 '),
  ('BV-KIEU-TEN-HIEN-THI-TAO', [(US, "(typeof display_name === 'string' && display_name) || username", 'display_name || username', 1)], r'✗ A3\.12 '),
  ('VS-CHAN-CA-CHU-QUAN', [(US, "if (req.user.role === 'owner' || (dich?.role", "if ((dich?.role", 1)], r'✗ A3\.7 '),
  ('BV-TU-DOI-VAI-TRO', [(US, 'if (doiVaiTro && Number(user.id) === Number(req.user.id)) {', 'if (false) {', 1)], r'✗ A3\.5 '),
  ('VS-TU-DOI-CHAN-CA-GIU-NGUYEN', [(US, 'if (doiVaiTro && Number(user.id) === Number(req.user.id)) {', 'if (vaiTroMoi !== null && Number(user.id) === Number(req.user.id)) {', 1)], r'✗ A3\.5b '),
  ('BV-OWNER-CUOI-SO-0', [(US, "if (user.role === 'owner' && (doiVaiTro || batMoi === 0)) {", "if (user.role === 'owner' && (doiVaiTro || req.body.is_active === false)) {", 1)], r'✗ A3\.8 '),
  ('VS-CHUOI-FALSE-LA-BAT', [(US, "[false, 0, '0', 'false', ''].includes(v)", "[false, 0, '0', ''].includes(v)", 1)], r'✗ A3\.8 '),
  ('VS-CHUOI-RONG-LA-BAT', [(US, "[false, 0, '0', 'false', ''].includes(v)", "[false, 0, '0', 'false'].includes(v)", 1)], r'✗ A3\.8 '),
  ('VS-CHUOI-0-LA-BAT', [(US, "[false, 0, '0', 'false', ''].includes(v)", '[false, 0].includes(v)', 1)], r'✗ A3\.8 '),
  ('BV-LO-LOI-USERS', [(US, "loiMayChu(res, err, 'quản lý nhân viên');", "res.status(500).json({ error: err.message });", 6)], r'✗ A3\.9 '),
  ('VS-BAM-DONG-BO', [(US, 'const hashedPassword = await bcrypt.hash(password, 10);', 'const hashedPassword = bcrypt.hashSync(password, 10);', 1)], r'✗ A(1\.9|3\.6) '),
  # ── A4: số phiên ──
  ('BV-SO-PHIEN', [(MW, SO_PV, 'if (false) {', 1)], r'✗ A4\.1 '),
  ('VS-PV-THIEU-LA-LOI', [(MW, SO_PV, 'if ((decoded.pv === undefined ? -1 : Number(decoded.pv)) !== (Number(dong.phien_so) || 0)) {', 1)], r'✗ A4\.5 '),
  ('VS-CHON-COT', [(MW, "query('SELECT * FROM pos_users WHERE id = ?', [decoded.userId])",
                   "query('SELECT id, username, display_name, role, is_active, phien_so FROM pos_users WHERE id = ?', [decoded.userId])", 1)], r'✗ A4\.6 '),
  ('BV-KY-PV', [(AU, '{ userId: user.id, role: user.role, pv },', '{ userId: user.id, role: user.role },', 1)], r'✗ A4\.(1b|9) '),
  ('BV-TANG-DOI-MK', [(AU, 'const pv = so.phien + 1;', 'const pv = so.phien;', 1)], r'✗ A4\.1 '),
  ('BV-TANG-DAT-LAI', [(US, 'phien_so = phien_so + 1 WHERE id = ?', 'phien_so = phien_so WHERE id = ?', 1)], r'✗ A4\.2 '),
  ('BV-TANG-VAI-TRO', [(US, TANG, 'doiBat ? 1 : 0', 1)], r'✗ A4\.3 '),
  ('BV-TANG-TAT-BAT', [(US, TANG, 'doiVaiTro ? 1 : 0', 1)], r'✗ A4\.3b '),
  ('VS-TANG-MOI-LAN-SUA', [(US, TANG, '1', 1)], r'✗ A4\.4 '),
  ('BV-GHI-CO-DIEU-KIEN', [(AU, 'if (ghi.changes !== 1) return', 'if (false) return', 1)], r'✗ A4\.10 '),
  ('VS-PV-SAU-GHI', [(AU, "'UPDATE pos_users SET password = ?, phien_so = ? WHERE id = ? AND phien_so = ?',\n      [await bcrypt.hash(moi, 10), pv, req.user.id, so.phien]);",
                      "'UPDATE pos_users SET password = ?, phien_so = phien_so + 1 WHERE id = ? AND ? >= 0',\n      [await bcrypt.hash(moi, 10), req.user.id, so.phien]);", 1)], r'✗ A4\.10 '),
  # ── B: sao lưu (Q7) + nối bộ kiểm ──
  ('BV-XUAT-BAM-MAT-KHAU', [(BK, "key: 'id', boCot: ['password'] },   // BAO-MAT-POS-1", "key: 'id' },   // BAO-MAT-POS-1", 1)], r'✗ B1 '),
  ('BV-KHOI-PHUC-NHAN-VIEN', [(BK, "if (m.table === 'pos_users' && m.status === 'se_khoi_phuc') {", 'if (false) {', 1)], r'✗ B2 '),
  ('BV-NOI-BO-KIEM', [(KT, "chayBaiThat('cong_cu/thu_BAOMATPOS1.js');", '', 1)], r'✗ I1 '),
]


def ban_sao(thay, goc=False):
  """Chép server/ + cong_cu/ + bộ kiểm ra thư mục tạm, áp các thay thế (goc=True: đưa code server về mốc PHIEU). Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_baomatpos1_')
  for d in ('server', 'cong_cu'):
    shutil.copytree(os.path.join(GOC, d), os.path.join(tmp, d), ignore=shutil.ignore_patterns('node_modules'))
  shutil.copy(os.path.join(GOC, KT), os.path.join(tmp, KT))
  os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules'))
  if goc:
    for f in FILE_DOI:
      noi_dung = subprocess.run(['git', 'show', f'{MOC}:{f}'], cwd=GOC, capture_output=True, check=True).stdout
      open(os.path.join(tmp, f), 'wb').write(noi_dung)
    for f in FILE_MOI:
      os.remove(os.path.join(tmp, f))
  for f, cu, moi, n in thay:
    p = os.path.join(tmp, f)
    if not os.path.realpath(p).startswith(os.path.realpath(tmp) + os.sep):
      return tmp, f'{f}: đích ghi nằm NGOÀI thư mục tạm'   # K5
    s = open(p, encoding='utf-8').read()
    if s.count(cu) != n:
      return tmp, f'{f}: khớp {s.count(cu)} lần, cần {n} — {cu[:50]!r}'
    open(p, 'w', encoding='utf-8').write(s.replace(cu, moi))
  return tmp, None


def chay_bai(tmp, bai=BAI):
  r = subprocess.run(['node', os.path.join(tmp, 'cong_cu', bai)], cwd=tmp, capture_output=True, text=True, timeout=300)
  return r.returncode, re.sub(r'\x1b\[[0-9;]*m', '', (r.stdout or '') + (r.stderr or ''))


def chay(ten, thay, mau):
  tmp, loi = ban_sao(thay)
  try:
    if loi:
      return ten, 'HỎNG', loi
    ma, ra = chay_bai(tmp)
    hong = [l.strip() for l in ra.splitlines() if '✗' in l]
    if not re.search(r'\d+ đạt · \d+ hỏng', ra):
      return ten, 'LẠC', 'bài sập (không in dòng tổng): ' + (ra.strip().splitlines()[-1][:160] if ra.strip() else '')
    if ma == 0:
      return ten, 'SỐNG', 'bài xanh trọn'
    khop = [l for l in hong if re.search(mau, l)]
    return (ten, 'BẮT', khop[0][:120]) if khop else (ten, 'LẠC', f'đỏ nhưng không khớp {mau}: ' + ' | '.join(h[:60] for h in hong[:3]))
  except subprocess.TimeoutExpired:
    return ten, 'LẠC', 'quá hạn 300 s'
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


def doi_chung():
  tmp, _ = ban_sao([])
  try:
    ma, ra = chay_bai(tmp)
    m = re.search(r'(\d+) đạt · (\d+) hỏng', ra)
    return ma == 0 and m is not None and m.group(2) == '0', (m.group(0) if m else ra[-200:])
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


if __name__ == '__main__':
  if '--help' in sys.argv or '-h' in sys.argv:
    print(__doc__); sys.exit(0)
  if '--liet-ke' in sys.argv:
    for t, *_ in DOT_BIEN: print(t)
    sys.exit(0)
  if '--goc' in sys.argv:
    tmp, _ = ban_sao([], goc=True)
    try:
      bai = next((a for a in sys.argv[1:] if a.startswith('thu_') and a.endswith('.js')), BAI)
      ma, ra = chay_bai(tmp, bai)
      print(ra.replace(tmp, '<tạm>'))
      print(f'MÃ THOÁT trên code gốc {MOC}: {ma}')
    finally:
      shutil.rmtree(tmp, ignore_errors=True)
    sys.exit(0)
  chon = [a for a in sys.argv[1:] if not a.startswith('--')]
  ds = [d for d in DOT_BIEN if not chon or d[0] in chon]
  if chon and len(ds) != len(chon):
    sys.exit('tên không có trong danh sách: ' + ', '.join(set(chon) - {d[0] for d in ds}))
  ok, dong = doi_chung()
  print(f'ĐỐI CHỨNG {BAI} (bản chưa đột biến): {"XANH" if ok else "ĐỎ"} · {dong}')
  if not ok:
    sys.exit('đối chứng đỏ — không chạy đột biến (K3)')
  with ThreadPoolExecutor(max_workers=4) as ex:
    kq = list(ex.map(lambda d: chay(*d), ds))
  for ten, tt, ghi in kq: print(f'{tt:5} {ten} — {ghi}')
  dem = {t: sum(1 for _, x, _ in kq if x == t) for t in ('BẮT', 'SỐNG', 'HỎNG', 'LẠC')}
  print(f'TỔNG {len(kq)} đột biến · BẮT {dem["BẮT"]} · SỐNG {dem["SỐNG"]} · HỎNG {dem["HỎNG"]} · LẠC {dem["LẠC"]}')
  sys.exit(0 if dem['BẮT'] == len(kq) else 1)
