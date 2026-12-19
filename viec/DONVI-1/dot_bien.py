#!/usr/bin/env python3
"""DONVI-1 (phần 1a) — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/DONVI-1/dot_bien.py [tên...]           (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/DONVI-1/dot_bien.py --liet-ke          (chỉ in danh sách)
    python3 viec/DONVI-1/dot_bien.py --help

Khuôn viec/HOAN-TIEN-2/dot_bien.py: chép server/ + cong_cu/ ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink), thay chuỗi (mỗi chuỗi phải
khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy bài thử TRONG bản sao (`node <tạm>/cong_cu/<bài>` — bài đọc server/ cạnh nó).
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG. Không đụng server/ thật, data/, Turso.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
HT, HL, HR = 'server/ho/tinh.js', 'server/ho/duLieu.js', 'server/ho/duong.js'
O, GC, KD = 'server/routes/orders.js', 'server/utils/giuCho.js', 'server/kenh/duLieu.js'
W, TT, ST, BK = 'server/routes/wallets.js', 'server/routes/thanh-toan.js', 'server/routes/settings.js', 'server/routes/backup.js'
IX = 'server/index.js'
B = 'thu_DONVI1a.js'
NKF, N = 'server/utils/nhatKyCaiDat.js', 'thu_NHATKYCAIDAT1.js'

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗, bài)
DOT_BIEN = [
  # ── gắn hộ vào tiền vào ──
  ('BV-HO-DON', [(O, '          hoDon,\n', '          null,\n', 1)], r'✗ D1 ', B),
  ('VS-HO-GIO-CHOT', [(O, 'const hoDon = phien?.id ? phien.hoId : await hoLuc({ query }, now);', 'const hoDon = await hoLuc({ query }, now);', 1)], r'✗ D2b ', B),
  ('VS-HO-PHIEN-NULL', [(GC, 'hoId: hoCuaPhien(phien),', 'hoId: phien.ho_id ?? await hoLuc({ query }, getNow()),', 1)], r'✗ D5 ', B),
  ('BV-PHIEN-HO', [(GC, 'nguoi, now, maGui, ho]);', 'nguoi, now, maGui, null]);', 1)], r'✗ D2 ', B),
  ('BV-SAN-HO', [(KD, 'nguoi, now, ho]);', 'nguoi, now, null]);', 1)], r'✗ D7 ', B),
  ('VS-NAP-TAY-HO', [(W, ', ho: await hoLuc(tx, luc) });', ' });', 1)], r'✗ D4 ', B),
  ('BV-VI-HO-COT', [(W, 'nguoi, luc, ho]);', 'nguoi, luc, null]);', 1)], r'✗ D4 ', B),
  ('BV-VAO-VI-HO', [(TT, 'soCot: t.soTien, ho: hoCuaPhien(x),', 'soCot: t.soTien,', 1)], r'✗ D4b ', B),
  ('VS-VAO-VI-HO-GIO', [(TT, 'soCot: t.soTien, ho: hoCuaPhien(x),', 'soCot: t.soTien, ho: 2,', 1)], r'✗ D4b ', B),
  ('BV-HOAN-TAY-HO', [(TT, 'soCot: soTien, ho: hoCuaPhien(p),', 'soCot: soTien,', 1)], r'✗ D9 ', B),
  # ── khung giờ (server/ho/tinh.js) ──
  ('VS-KHUNG-BIEN', [(HT, 'const khungLuc = (lich, gio) => lich.find((x) => x.tu <= gio && gio < x.den);', 'const khungLuc = (lich, gio) => lich.find((x) => x.tu <= gio && gio <= x.den);', 1)], r'✗ B2 ', B),
  ('VS-KHUNG-TU', [(HT, 'const khungLuc = (lich, gio) => lich.find((x) => x.tu <= gio && gio < x.den);', 'const khungLuc = (lich, gio) => lich.find((x) => x.tu < gio && gio < x.den);', 1)], r'✗ B2 ', B),   # 12:00:00 rơi khỏi khung 2 → mặc định 1 (B4: mặc định cũng 1, không bắt được)
  ('BV-MAC-DINH', [(HT, "{ ho: Number(macDinh) || 1, theo: 'mac_dinh' }", "{ ho: 1, theo: 'mac_dinh' }", 1)], r'✗ B4 ', B),
  ('BV-LICH-HO', [(HT, 'if (sau.tu > truoc.den) {', 'if (false) {', 1)], r'✗ B5 ', B),
  ('BV-LICH-CHONG', [(HT, "if (sau.tu < truoc.den) return loi('LICH_HO_CHONG'", "if (false) return loi('LICH_HO_CHONG'", 1)], r'✗ B6 ', B),
  ('BV-QUA-DEM', [(HT, "if (k.tu >= k.den) return loi('LICH_HO_QUA_DEM'", "if (k.tu > k.den) return loi('LICH_HO_QUA_DEM'", 1)], r'✗ B7 ', B),
  ('BV-MOT-HO', [(HT, "if (sach.length && hoDung.size < 2) return", "if (false) return", 1)], r'✗ B9 ', B),
  ('VS-MOT-HO-RONG', [(HT, "if (sach.length && hoDung.size < 2) return", "if (hoDung.size < 2) return", 1)], r'✗ B9 ', B),
  ('BV-HO-KHONG-DUNG', [(HT, "if (!hoDung.has(Number(k.ho))) return", 'if (false) return', 1)], r'✗ B7b ', B),
  # ── đổi tay ──
  ('VS-HAN-DOI-TAY', [(HT, ' && doiTay.het_luc && now < doiTay.het_luc);', ' && doiTay.het_luc);', 1)], r'✗ C4 ', B),
  ('VS-HAN-HET-KHUNG', [(HT, '  if (dang) return `${ngay}T${dang.den}:00`;\n', '', 1)], r'✗ C5 ', B),
  ('VS-HAN-KHUNG-KE', [(HT, 'return ke ? `${ngay}T${ke.tu}:00` :', 'return ke && false ? `${ngay}T${ke.tu}:00` :', 1)], r'✗ C4 ', B),
  ('VS-HAN-HET-NGAY', [(HT, '`${addDaysToDateString(ngay, 1)}T00:00:00`', '`${ngay}T23:59:00`', 1)], r'✗ C4b ', B),
  ('BV-PIN-DOI-TAY', [(HR, "    if (!(await quaPin(req, res))) return undefined;\n    const kq = await nk.ghi(req, nkKhoa([duLieu.KHOA_DOI_TAY])",
                      "    const kq = await nk.ghi(req, nkKhoa([duLieu.KHOA_DOI_TAY])", 1)], r'✗ C0 ', B),
  ('BV-NHAT-KY-DOI-TAY', [(HR, 'nkKhoa([duLieu.KHOA_DOI_TAY])', "{ cua: 'ho_kd', man: MAN, chup: () => ({}) }", 1)], r'✗ C3 ', B),
  # ── PIN / quyền / dữ liệu (server/ho/duong.js) ──
  ('VS-PIN-RONG', [(HR, "if (pin === undefined || pin === null || String(pin).trim() === '') {", 'if (false) {', 1)], r'✗ A2b ', B),
  ('BV-CHI-CHU-QUAN', [(HR, "(req.user.role === 'owner' ? next()", '(true ? next()', 1)], r'✗ A2a ', B),
  ('BV-PIN-THEM-HO', [(HR, "    if (!(await quaPin(req, res))) return undefined;\n    const o = {", "    const o = {", 1)], r'✗ A2[bf] ', B),
  ('BV-PIN-LICH', [(HR, "    if (!(await quaPin(req, res))) return undefined;\n    const kq = await nk.ghi(req, nkKhoa([duLieu.KHOA_LICH",
                   "    const kq = await nk.ghi(req, nkKhoa([duLieu.KHOA_LICH", 1)], r'✗ B11 ', B),
  ('BV-TEN-HO-TRONG', [(HR, 'if (coTen && !sach.ten_ho_kd) return', 'if (false) return', 1)], r'✗ A2c ', B),
  ('VS-KIEM-O-BO-QUA', [(HR, '  if (kq.loi) return kq;\n  const sach = Object', '  const sach = Object', 1)], r'✗ A2c ', B),
  ('BV-HO-DANG-DUNG', [(HR, "const dangDung = tat && await hoDangDuocDung(csdl, id);", 'const dangDung = null;', 1),
                       (HR, 'const lai = tat && await hoDangDuocDung(tx, id);', 'const lai = null;', 1)], r'✗ A5 ', B),
  ('BV-HO-1-RIENG', [(HR, "if (id === 1) return loi(res, 400, 'HO_1_SUA_O_THONG_TIN_QUAN'", "if (false) return loi(res, 400, 'HO_1_SUA_O_THONG_TIN_QUAN'", 1)], r'✗ A5b ', B),
  ('BV-HO-1-TU-QUAN', [(HL, "TRUONG_HO.map((t) => [t, v[KHOA_QUAN[t]] ?? ''])", "TRUONG_HO.map((t) => [t, ''])", 1)], r'✗ A1 ', B),
  # ── cửa khác không lách PIN · QR · sao lưu ──
  ('BV-KHOA-RIENG', [(ST, 'if (KHOA_HO.some((key) => key in settings)) {', 'if (false) {', 1)], r'✗ A4 ', B),
  ('BV-QR-HO', [(GC, "if (cach === 'payos' && ho !== 1) return loi(503", 'if (false) return loi(503', 1)], r'✗ E1 ', B),
  ('VS-QR-HO-MA-RIENG', [(GC, "return loi(503, 'PAYOS_CHUA_CAU_HINH', 'Hộ kinh doanh", "return loi(503, 'HO_CHUA_CAI_QR', 'Hộ kinh doanh", 1)], r'✗ E3 ', B),
  ('VS-QR-HO-MOI-CACH', [(GC, "if (cach === 'payos' && ho !== 1) return loi(503", 'if (ho !== 1) return loi(503', 1)], r'✗ E1b ', B),
  ('BV-SAO-LUU-LOC-HO', [(BK, ' && (soTien || !KHOA_HO.includes(d.key)));', ');', 1)], r'✗ F1 ', B),
  ('VS-SO-TIEN-LOC-HO', [(BK, ' && (soTien || !KHOA_HO.includes(d.key)));', ' && !KHOA_HO.includes(d.key));', 1)], r'✗ G10 ', B),
  ('BV-SAO-LUU-GIU-HO', [(BK, '      : await query(`SELECT key, value, updated_at FROM pos_settings WHERE key IN', '      : [] || await query(`SELECT key, value, updated_at FROM pos_settings WHERE key IN', 1)], r'✗ F1 ', B),
  ('VS-SO-TIEN-GIU-HO', [(BK, '...(soTien ? []\n', '...(false ? []\n', 1)], r'✗ G10 ', B),
  # ── vòng sửa 1 (soát độc lập): mỗi cổng của /api/pos/ho một đột biến ──
  ('BV-PIN-SUA-HO', [(HR, "    if (!(await quaPin(req, res))) return undefined;\n    const kq = await nk.ghi(req, nkHo(id)", "    const kq = await nk.ghi(req, nkHo(id)", 1)], r'✗ G1 ', B),
  ('BV-CHI-CHU-QUAN-SUA', [(HR, "router.put('/:id', authenticate, chiChuQuan,", "router.put('/:id', authenticate,", 1)], r'✗ G1 ', B),
  ('BV-TAT-HO-MAC-DINH', [(HR, 'if (c.macDinh === id) return', 'if (false) return', 1)], r'✗ G3 ', B),
  ('BV-TAT-HO-DOI-TAY', [(HR, 'if (doiTayConHan(c.doiTay, getNow()) && Number(c.doiTay.ho) === id) return', 'if (false) return', 1)], r'✗ G4 ', B),
  ('BV-DOI-TAY-HO-LA', [(HR, "    if (!(await hoDangDung(csdl)).has(ho)) return loi(res, 400, 'HO_KHONG_DUNG'", "    if (false) return loi(res, 400, 'HO_KHONG_DUNG'", 1),
                        (HR, '      if (!(await hoDangDung(tx)).has(ho)) return { loi:', '      if (false) return { loi:', 1)], r'✗ G6 ', B),
  ('VS-DANG-DUNG-TAT-CA', [(HR, "'SELECT id FROM pos_ho_kd WHERE dang_dung = 1'", "'SELECT id FROM pos_ho_kd'", 1)], r'✗ G6 ', B),
  ('BV-MAC-DINH-TAT', [(HR, 'if (!dung.has(macDinh)) return', 'if (false) return', 1)], r'✗ G7 ', B),
  ('VS-LICH-MAC-DINH-1', [(HR, '(await duLieu.docCauHinh(q)).macDinh : Number(b.mac_dinh)', '1 : Number(b.mac_dinh)', 1)], r'✗ G8 ', B),
  ('BV-GAN-HO', [(IX, "app.use('/api/pos/ho', require('./ho/duong'));", "app.use('/api/pos/hoo', require('./ho/duong'));", 1)], r'✗ G9 ', B),
  ('BV-SAO-LUU-BANG-HO', [(BK, "  'pos_ho_kd'];", '  ];', 1)], r'✗ F2 ', B),
  # ── vòng sửa 2 (soát độc lập): mỗi chỗ vá có một ca riêng phân biệt được ──
  ('VS-HOAN-TAY-HO-1', [(TT, 'soCot: soTien, ho: hoCuaPhien(p),', 'soCot: soTien, ho: 1,', 1)], r'✗ D9b ', B),
  ('VS-KHOA-RIENG-BO-MAC-DINH', [(ST, 'if (KHOA_HO.some((key) => key in settings)) {', "if (KHOA_HO.filter((x) => x !== 'ho_mac_dinh').some((key) => key in settings)) {", 1)], r'✗ A4c ', B),
  ('VS-SO-TIEN-BO-BANG-HO', [(BK, "const LUON_BO_SO_TIEN = ['pos_pin_chu_quan',", "const LUON_BO_SO_TIEN = ['pos_ho_kd', 'pos_pin_chu_quan',", 1)], r'✗ G10 ', B),
  ('BV-DOI-TAY-KIEM-NGOAI', [(HR, "    if (!(await hoDangDung(csdl)).has(ho)) return loi(res, 400, 'HO_KHONG_DUNG'", "    if (false) return loi(res, 400, 'HO_KHONG_DUNG'", 1)], r'✗ G6b ', B),
  ('BV-LICH-XEP', [(HT, '  sach.sort((a, b) => (a.tu < b.tu ? -1 : 1));\n', '', 1)], r'✗ B12 ', B),
  # ── vòng sửa 3 (soát độc lập): đơn chốt từ phiên hộ 2 · nhật ký sửa hộ / hộ mặc định · bật lại hộ · GET cần quyền · QR mọi hộ ≠ 1 ──
  ('VS-CHOT-HO-1', [(GC, 'hoId: hoCuaPhien(phien),', 'hoId: 1,', 1)], r'✗ D10 ', B),
  ('VS-DON-PHIEN-1', [(O, 'const hoDon = phien?.id ? phien.hoId :', 'const hoDon = phien?.id ? 1 :', 1)], r'✗ D10 ', B),
  ('BV-NK-SUA-HO', [(HR, '    const kq = await nk.ghi(req, nkHo(id), async (tx) => {', "    const kq = await nk.ghi(req, { cua: 'ho_kd', man: MAN, chup: () => ({}) }, async (tx) => {", 1)], r'✗ A5c ', B),
  ('BV-NK-MAC-DINH', [(HR, 'nkKhoa([duLieu.KHOA_LICH, duLieu.KHOA_MAC_DINH])', 'nkKhoa([duLieu.KHOA_LICH])', 1)], r'✗ G8a ', B),
  ('VS-BAT-LAI-HO', [(HR, 'const bat = b.dang_dung === true || b.dang_dung === 1;', 'const bat = false;', 1)], r'✗ G7b ', B),
  ('BV-GET-QUYEN', [(HR, "router.get('/', authenticate, checkPermission('manage_settings'), async", "router.get('/', authenticate, async", 1)], r'✗ G0 ', B),
  ('VS-QR-CHI-HO-2', [(GC, "if (cach === 'payos' && ho !== 1) return loi(503", "if (cach === 'payos' && ho === 2) return loi(503", 1)], r'✗ G7c ', B),
  ('BV-NK-TEN-COT-HO', [(NKF, "  ten_ho_kd: 'tên hộ kinh doanh', ", '  ', 1)], r'✗ T15a ', N),
  # ── vòng sửa 4 (lần soát cuối, chat soát thay): quản lý có quyền Cài đặt · dạng giờ "Đến" / 24:00 / trần khung · tên trống khi sửa ──
  ('VS-DOI-TAY-CHI-CHU', [(HR, "router.post('/doi-tay', authenticate, checkPermission('manage_settings'),", "router.post('/doi-tay', authenticate, chiChuQuan,", 1)], r'✗ G0b ', B),
  ('VS-GET-CHI-CHU', [(HR, "router.get('/', authenticate, checkPermission('manage_settings'), async", "router.get('/', authenticate, chiChuQuan, async", 1)], r'✗ G0b ', B),
  ('BV-DEN-DANG', [(HT, ' || !MAU_GIO.test(String(k.den))', '', 1)], r'✗ B13 ', B),
  ('VS-MAU-GIO-24', [(HT, r'const MAU_GIO = /^([01]\d|2[0-3]):[0-5]\d$/;', r'const MAU_GIO = /^([01]\d|2[0-9]):[0-5]\d$/;', 1)], r'✗ B13 ', B),
  ('BV-KHUNG-TOI-DA', [(HT, 'lich.length > KHUNG_TOI_DA)', 'lich.length > 99)', 1)], r'✗ B13 ', B),
  ('VS-KHUNG-TOI-DA-BANG', [(HT, 'lich.length > KHUNG_TOI_DA)', 'lich.length >= KHUNG_TOI_DA)', 1)], r'✗ B13 ', B),
  ('VS-SUA-TEN-RONG', [(HR, 'const k = kiemO(b, b.ten_ho_kd !== undefined);', 'const k = kiemO(b, false);', 1)], r'✗ A5d ', B),
  ('BV-NK-DOI-TAY-DAU', [(HR, 'const kq = await nk.ghi(req, nkKhoa([duLieu.KHOA_DOI_TAY]), async (tx) => {', 'const kq = await csdl.trongGiaoDich(async (tx) => {', 1)], r'✗ T1b ', N),
]


def ban_sao(thay):
  """Chép server/ + cong_cu/ + client/src ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_donvi1_')
  shutil.copytree(os.path.join(GOC, 'server'), os.path.join(tmp, 'server'), ignore=shutil.ignore_patterns('node_modules'))
  shutil.copytree(os.path.join(GOC, 'cong_cu'), os.path.join(tmp, 'cong_cu'), ignore=shutil.ignore_patterns('node_modules'))
  os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules'))
  # thu_NHATKYCAIDAT1.js đọc cả client/src (màn Nhật ký) — chép thật (chỉ đọc, không đột biến)
  shutil.copytree(os.path.join(GOC, 'client', 'src'), os.path.join(tmp, 'client', 'src'))
  for f, goc, moi, n in thay:
    p = os.path.join(tmp, f)
    if not os.path.realpath(p).startswith(os.path.realpath(tmp) + os.sep):
      return tmp, f'{f}: đích ghi nằm NGOÀI thư mục tạm'   # K5
    s = open(p, encoding='utf-8').read()
    if s.count(goc) != n:
      return tmp, f'{f}: khớp {s.count(goc)} lần, cần {n}'
    open(p, 'w', encoding='utf-8').write(s.replace(goc, moi))
  return tmp, None


def chay_bai(tmp, bai):
  r = subprocess.run(['node', os.path.join(tmp, 'cong_cu', bai)], cwd=tmp, capture_output=True, text=True, timeout=400)
  return r.returncode, re.sub(r'\x1b\[\d+m', '', (r.stdout or '') + (r.stderr or ''))


def chay(ten, thay, mau, bai):
  tmp, loi = ban_sao(thay)
  try:
    if loi:
      return ten, 'HỎNG', loi
    ma, ra = chay_bai(tmp, bai)
    hong = [l.strip() for l in ra.splitlines() if '✗' in l]
    if not re.search(r'\d+ đạt · \d+ hỏng', ra):
      return ten, 'LẠC', 'bài sập (không in dòng tổng): ' + (ra.strip().splitlines()[-1][:160] if ra.strip() else '')
    if ma == 0:
      return ten, 'SỐNG', 'bài xanh trọn'
    khop = [l for l in hong if re.search(mau, l)]
    return (ten, 'BẮT', khop[0][:140]) if khop else (ten, 'LẠC', f'đỏ nhưng không khớp {mau}: ' + ' | '.join(h[:60] for h in hong[:3]))
  except subprocess.TimeoutExpired:
    return ten, 'LẠC', 'quá hạn 400 s'
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


def doi_chung(bai):
  tmp, _ = ban_sao([])
  try:
    ma, ra = chay_bai(tmp, bai)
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
  chon = [a for a in sys.argv[1:] if not a.startswith('--')]
  ds = [d for d in DOT_BIEN if not chon or d[0] in chon]
  if chon and len(ds) != len(chon):
    sys.exit('tên không có trong danh sách: ' + ', '.join(set(chon) - {d[0] for d in ds}))
  for bai in sorted({d[3] for d in ds}):
    ok, dong = doi_chung(bai)
    print(f'ĐỐI CHỨNG {bai} (bản chưa đột biến): {"XANH" if ok else "ĐỎ"} · {dong}')
    if not ok:
      sys.exit('đối chứng đỏ — không chạy đột biến (K3)')
  with ThreadPoolExecutor(max_workers=4) as ex:
    kq = list(ex.map(lambda d: chay(*d), ds))
  for ten, tt, ghi in kq: print(f'{tt:5} {ten} — {ghi}')
  dem = {t: sum(1 for _, x, _ in kq if x == t) for t in ('BẮT', 'SỐNG', 'HỎNG', 'LẠC')}
  print(f'TỔNG {len(kq)} đột biến · BẮT {dem["BẮT"]} · SỐNG {dem["SỐNG"]} · HỎNG {dem["HỎNG"]} · LẠC {dem["LẠC"]}')
  sys.exit(0 if dem['BẮT'] == len(kq) else 1)
