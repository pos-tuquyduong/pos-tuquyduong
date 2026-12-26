#!/usr/bin/env python3
"""FACEID-1 — đột biến cho mỗi chỗ vá: VS- (vá sai cách), BV- (bỏ vá). Chạy ở GỐC kho:  python3 viec/FACEID-1/dot_bien.py [tên...]
Chép thật server/ + client/src/ + cong_cu/ + tệp gốc cần đọc ra thư mục tạm (chỉ node_modules nối symlink), thay chuỗi (phải khớp ĐÚNG một lần), chạy cong_cu/thu_FACEID1.js.
BẮT = thoát 1, có dòng tổng VÀ có dòng ✗ khớp mẫu ca phải bắt. Bài sập / đỏ ca khác = LẠC. Xanh = SỐNG. Đối chứng (không đột biến) phải xanh."""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
K, D, T, Q = 'server/routes/kh/passkey.js', 'server/passkey/duLieu.js', 'server/passkey/tinh.js', 'server/passkey/duong.js'
X, B, F = 'server/utils/xoaTaiKhoan.js', 'server/routes/backup.js', 'client/src/components/FaceIdKhach.jsx'
DOT_BIEN = [
  ('BV-XAC-NHAN-NGUOI', K, "requireUserVerification: true", "requireUserVerification: false", r'A10|B10'),
  ('VS-ORIGIN', K, "expectedOrigin: PASSKEY.ORIGIN", "expectedOrigin: [...PASSKEY.ORIGIN, 'http://tuquyduong.com']", r'B8'),
  ('VS-ORIGIN-LUA', T, "ORIGIN: ['https://tuquyduong.com']", "ORIGIN: ['https://tuquyduong.com', 'https://lua.vn']", r'B7'),
  ('BV-KHOA-TK', K, "  if (khoa) return traKhoaApp(res, khoa);\n", "", r'C3'),
  ('VS-KHOA-TRUOC-CHU-KY', K, "  if (!thach) return bao(res, 'PASSKEY_HET_HAN');\n  if (!kq) return bao(res, 'PASSKEY_SAI');\n  const khoa = await khoaTaiKhoan(kh.id);   // KHOA-KH-1: chữ ký đúng rồi mới báo khoá, như mật khẩu / mã\n  if (khoa) return traKhoaApp(res, khoa);\n",
    "  const khoa = await khoaTaiKhoan(kh.id);\n  if (khoa) return traKhoaApp(res, khoa);\n  if (!thach) return bao(res, 'PASSKEY_HET_HAN');\n  if (!kq) return bao(res, 'PASSKEY_SAI');\n", r'C4'),
  ('BV-MOT-LAN-BAT', K, "!giuLuotBoNho(`passkey_thach:${req.khach.id}:${thach.luc}`, 1, PASSKEY.HAN_MS)", "false", r'A7'),
  ('BV-MOT-LAN-VAO', D, " WHERE id = ? AND thach_luc < ?', [dem, thachLuc, getNow(), id, thachLuc]", " WHERE id = ?', [dem, thachLuc, getNow(), id]", r'B5'),
  ('VS-MOT-LAN-BANG', D, "AND thach_luc < ?'", "AND thach_luc <= ?'", r'B5'),
  ('BV-TRAN-VAO', K, "!giuLuotBoNho(`passkey_vao:${req.ip || ''}`, PASSKEY.THU_IP, PASSKEY.CUA_SO_MS)", "false", r'B19'),
  ('VS-TRAN-CHUNG', K, "passkey_vao:${req.ip || ''}", "passkey_vao:", r'B19'),
  ('BV-TRAN-BAT', K, "!giuLuotBoNho(`passkey_bat:${kh.id}`, PASSKEY.BAT_KHACH, PASSKEY.CUA_SO_MS)", "false", r'A17'),
  ('BV-10-MAY', D, "(SELECT COUNT(*) FROM pos_kh_passkey WHERE khach_id = ?) < ?", "(? > 0 OR ?)", r'A15'),
  ('VS-XM', K, "{ pv: phienSo(kh) }", "{ pv: phienSo(kh), xm: require('../../utils/helpers').getNow() }", r'B3'),
  ('VS-LOAI', T, "than.readUInt8(0) !== loai || ", "", r'B20'),
  ('VS-KHACH', T, " || Number(than.readBigUInt64BE(1)) !== Number(khachId)", "", r'A5'),
  ('BV-CHU-KY-THACH', T, "  if (!crypto.timingSafeEqual(b.subarray(DAI_THAN), ky(than))) return null;\n", "", r'B13'),
  ('VS-HAN', T, "<= PASSKEY.HAN_MS", "<= PASSKEY.HAN_MS + 1", r'B16'),
  ('BV-CUA-KHACH-TAT', D, "'SELECT ma_khoa, ten_may FROM pos_kh_passkey WHERE id = ? AND khach_id = ?', [id, khachId]);\n  if (!m || (await tx.run('DELETE FROM pos_kh_passkey WHERE id = ? AND khach_id = ?', [id, khachId])).changes !== 1)",
    "'SELECT ma_khoa, ten_may FROM pos_kh_passkey WHERE id = ?', [id]);\n  if (!m || (await tx.run('DELETE FROM pos_kh_passkey WHERE id = ?', [id])).changes !== 1)", r'D2'),
  ('VS-LO-KHOA', D, "'SELECT id, ten_may, bat_luc, dung_luc FROM pos_kh_passkey WHERE khach_id = ? ORDER BY id'", "'SELECT * FROM pos_kh_passkey WHERE khach_id = ? ORDER BY id'", r'D1|E1'),
  ('BV-SO', D, "  await ghiSo(tx, khachId, viec, m.ten_may, nguoi, getNow());\n", "", r'D3|E7'),
  ('BV-SO-BAT', D, "  await ghiSo(tx, khachId, 'passkey_bat', tenMay, 'app_kh', now);\n", "", r'A3'),
  ('BV-PIN', Q, "    if (pin.loi) return res.status(pin.loi[0]).json({ error: pin.loi[2], code: pin.loi[1] });\n", "", r'E4'),
  ('BV-QUYEN', Q, "authenticate, checkPermission('xoa_pin_khach')", "authenticate", r'E3'),
  ('BV-XOA-TK', X, ", 'pos_kh_passkey']) {", "]) {", r'C6'),
  ('BV-SAO-LUU', B, "boCot: ['ma_khoa', 'khoa_cong_khai']", "boCot: []", r'F1'),
  ('VS-TRUNG-KHOA', D, "      AND NOT EXISTS (SELECT 1 FROM pos_kh_passkey WHERE ma_khoa = ?)\n", "      AND ? <> ''\n", r'A13'),
  ('VS-KHOI-LUON-VE', F, "  if (!ds.length) return null;\n", "", r'F4'),
  ('VS-KHOI-NULL', F, "  if (!ds.length) return null;\n", "  return null;\n", r'F5'),
  ('BV-NUT-QUYEN', F, "{hasPermission('xoa_pin_khach') && <button", "{<button", r'F6'),
  # soát vòng 1
  ('BV-PHIEN', D, " AND COALESCE(phien_so, 0) = ?)`,", " AND ? >= 0)`,", r'A24'),
  ('BV-XOA-GIUA-CHUNG', D, " AND phone NOT LIKE ?", " AND ? <> ''", r'A24'),
  ('BV-GO-HET-PIN', 'server/routes/customers.js', "      if (pin.loi) return res.status(pin.loi[0]).json({ error: pin.loi[2], code: pin.loi[1] });\n    }\n    const kq = await xoaMatKhau", "    }\n    const kq = await xoaMatKhau", r'E10'),
  ('VS-LUON-GO', 'server/routes/customers.js', "const goMay = req.body?.go_may === true;", "const goMay = true;", r'E14'),
  ('VS-GO-HET-KHACH', D, "FROM pos_kh_passkey WHERE khach_id = ? ORDER BY id', [khachId]);\n  for", "FROM pos_kh_passkey WHERE ? > 0 ORDER BY id', [khachId]);\n  for", r'E1[235]'),
  ('BV-GO-HET-SO', D, "    await ghiSo(tx, khachId, 'passkey_go', m.ten_may, nguoi, getNow());\n", "", r'E12'),
  ('BV-HOI-GO-MAY', 'client/src/components/XoaMatKhauApp.jsx', "if (ds?.length) {", "if (false) {", r'H1'),
  ('VS-DOC-LOI-CHAN', 'client/src/components/XoaMatKhauApp.jsx', "(e) => { console.error('đọc máy Face ID', e); return null; }", "(e) => { throw e; }", r'H7|sập'),
  ('BV-TAI-LAI-KHOI', 'client/src/components/XoaMatKhauApp.jsx', "    if (khiGo) khiGo();\n", "", r'H3'),
  ('BV-GO-PHIEN', D, "  if (viec === 'passkey_go') await dangXuatHet(tx, khachId);\n", "", r'E8b'),
  ('VS-TAT-DANG-XUAT', D, "if (viec === 'passkey_go') await", "await", r'D3|D4|\[|E'),
  ('BV-GO-HET-PHIEN', D, "  if (ds.length) await dangXuatHet(tx, khachId);", "", r'E16'),
  ('VS-HAI-GIAO-DICH', 'server/utils/matKhauKhach.js', "    const soMay = goMay ? await", "    if (goMay) { await tx.commit(); return { daXoa: r.changes === 1, soMay: await (async () => { const t2 = await beginTransaction(); try { const n = await require('../passkey/duLieu').goHetMay(t2, (await t2.queryOne('SELECT id FROM pos_customers WHERE phone = ?', [phone])).id, nguoi); await t2.commit(); return n; } catch (e) { await t2.rollback(); throw e; } })() }; }\n    const soMay = goMay ? await", r'E17'),
  ('BV-BAO-CHUA-KIEM', 'client/src/components/XoaMatKhauApp.jsx', "ds ? '' :", "true ? '' :", r'H7'),
  ('BV-VAO-TK-XOA', K, " || String(kh.phone).startsWith(TIEN_TO_XOA_TK)", "", r'A25'),
  ('BV-KHOI-PHUC', B, "          await boMayDoiChu(tx, chuKhoa);\n", "", r'T13f', 'cong_cu/thu_KHOIPHUC1.js'),
  ('BV-KHOI-PHUC-DM', B, "          await boMayDoiChu(tx, chuKhoa);\n", "          if (soTien) await boMayDoiChu(tx, chuKhoa);\n", r'F8'),
  ('VS-XOA-SACH', D, " AND NOT EXISTS (SELECT 1 FROM pos_customers WHERE id = ? AND phone = ?)', [k.id, k.khach_id, k.phone]", "', [k.id]", r'F8'),
  ('VS-THEO-ID', D, "WHERE id = ? AND phone = ?)', [k.id, k.khach_id, k.phone]", "WHERE id = ?)', [k.id, k.khach_id]", r'F8'),
]

def chay(muc):
  tmp = tempfile.mkdtemp(prefix='db_faceid1_')
  try:
    for d in ('server', 'client/src', 'cong_cu'): shutil.copytree(os.path.join(GOC, d), os.path.join(tmp, d))
    shutil.copy2(os.path.join(GOC, 'package.json'), tmp)
    os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules')); os.symlink(os.path.join(GOC, 'client', 'node_modules'), os.path.join(tmp, 'client', 'node_modules'))
    if muc:
      f = os.path.join(tmp, muc[1])
      assert os.path.realpath(f).startswith(os.path.realpath(tmp) + os.sep)
      s = open(f, encoding='utf8').read()
      if s.count(muc[2]) != 1: return muc[0], f'HỎNG — neo khớp {s.count(muc[2])} lần'
      open(f, 'w', encoding='utf8').write(s.replace(muc[2], muc[3]))
    r = subprocess.run(['node', (muc or [])[5:6][0] if (muc or [])[5:6] else 'cong_cu/thu_FACEID1.js'], cwd=tmp, capture_output=True, text=True, timeout=300)
    do = [l.strip() for l in r.stdout.splitlines() if '✗' in l]
    if not re.search(r'\d+ đạt · \d+ hỏng', r.stdout): return (muc or ['ĐỐI CHỨNG'])[0], 'LẠC — bài sập ' + r.stderr[-200:]
    if not muc: return 'ĐỐI CHỨNG', 'XANH' if r.returncode == 0 else 'ĐỎ ' + ' / '.join(do)
    if r.returncode == 0: return muc[0], 'SỐNG'
    return muc[0], ('BẮT — ' if any(re.search(r'✗ (' + muc[4] + r') ', l) for l in do) else 'LẠC — ') + do[0][:110]
  finally: shutil.rmtree(tmp, ignore_errors=True)

chon = [m for m in DOT_BIEN if not sys.argv[1:] or m[0] in sys.argv[1:]]
dc = chay(None); print(*dc)
if dc[1] != 'XANH': sys.exit(2)
with ThreadPoolExecutor(2) as ex: kq = list(ex.map(chay, chon))
for t, r in kq: print(f'{t}: {r}')
bat = sum(r.startswith('BẮT') for _, r in kq); print(f'{bat}/{len(kq)} BẮT'); sys.exit(bat != len(kq))
