#!/usr/bin/env python3
"""DANH-GIA-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/DANH-GIA-1/dot_bien.py [tên...]      (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/DANH-GIA-1/dot_bien.py --liet-ke
    python3 viec/DANH-GIA-1/dot_bien.py --goc          (chạy thu_DANHGIA1.js trên code GỐC mốc PHIEU: bằng chứng đỏ)

Khuôn viec/BAO-MAT-POS-2/dot_bien.py: chép server/ + client/src/ + cong_cu/ + bộ kiểm ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink),
thay chuỗi (mỗi chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy cong_cu/thu_DANHGIA1.js --may-chu <tạm>/server.
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập (không in dòng tổng) hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG.
Không đụng server/ thật.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
MOC = '9371d6d'   # commit PHIEU: DANH-GIA-1 — code gốc
BAI = 'thu_DANHGIA1.js'
DG, ST, QY, IX = 'server/utils/danhGia.js', 'server/routes/settings.js', 'server/routes/kh/quay.js', 'server/routes/kh/index.js'
BK, N063 = 'server/routes/backup.js', 'server/nang_cap/063_danh_gia.js'
JSX, HAM = 'client/src/pages/CaiDat/DanhGiaGoogle.jsx', 'client/src/pages/CaiDat/danhGia.js'
TCD, MENU, SET = 'client/src/pages/CaiDat/theCaiDat.js', 'client/src/pages/QuanLy/menu.js', 'client/src/pages/Settings.jsx'
KT = 'kiem_tra_truoc_khi_giao.js'
LAN_DAU = "WHERE customer_phone = ? AND status = 'completed' AND payment_status = 'paid' AND created_at <= ?"

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── A1: link Google + công tắc "cần link" (laLinkGoogle, kiemCaiDat) ──
  ('BV-LINK-TUY-Y', [(DG, "if (KHOA.LINK in gui && gui[KHOA.LINK] !== '' && !laLinkGoogle(gui[KHOA.LINK])) {", 'if (false) {', 1)], r'✗ S2 '),
  ('VS-LINK-CHUA-CHUOI', [(DG, "if (u.protocol !== 'https:' || u.username || u.password || u.port) return false;", "if (!/g\\.page|search\\.google\\.com/.test(s)) return false;", 1)], r'✗ S2 '),
  ('VS-LINK-HOST-DUOI', [(DG, "if (u.hostname === 'g.page') return", "if (u.hostname.endsWith('g.page')) return", 1)], r'✗ S2 '),
  ('VS-LINK-GPAGE-TRONG', [(DG, 'return u.pathname.length > 1;', 'return true;', 1)], r'✗ S2 '),
  ('VS-LINK-WRITEREVIEW-TIEN-TO', [(DG, "u.pathname === '/local/writereview'", "u.pathname.startsWith('/local/writereview')", 1)], r'✗ S2 '),
  ('BV-BAT-KHONG-LINK', [(DG, "if (gop[KHOA.BAT] === '1' && !laLinkGoogle(gop[KHOA.LINK]))", 'if (false)', 1)], r'✗ S(1|1b|4b|4d) '),
  ('VS-BAT-CHI-YEU-CAU', [(DG, 'const gop = { ...(await docTho()), ...gui };', 'const gop = { ...gui };', 1)], r'✗ S4e '),
  ('BV-BO-KIEM-TAT-CA', [(ST, 'const loiDanhGia = await danhGia.kiemCaiDat(settings);', 'const loiDanhGia = null;', 1)], r'✗ S(1|2|5a|5b|5c|6|7) '),
  ('VS-GIO-KHONG-BIEN', [(DG, 'return `Số giờ phải là số nguyên từ 1 đến ${GIOI_HAN.SAU_GIO_TOI_DA}`;', 'return null;', 1)], r'✗ S5a '),
  ('VS-NGAY-BIEN-TREN', [(DG, 'Number(v) <= tran', 'Number(v) <= tran + 1', 1)], r'✗ S5[ab] '),
  ('VS-CAU-QUA-DAI', [(DG, 'gui[KHOA.CAU_MOI].length > GIOI_HAN.CAU_MOI_TOI_DA', 'gui[KHOA.CAU_MOI].length > GIOI_HAN.CAU_MOI_TOI_DA + 1', 1)], r'✗ S6 '),
  ('BV-BO-KIEM-KHOANG-TRANG', [(DG, 'if (bay) return', 'if (false) return', 1)], r'✗ S9 '),
  ('VS-KIEM-QUEN-NULL-MANG', [(DG, "!['string', 'number'].includes(typeof settings[x]) || ", '', 1)], r'✗ S9 '),
  ('VS-KIEM-CHI-TRIM-DAU', [(DG, 'String(settings[x]) !== String(settings[x]).trim()', 'String(settings[x]) !== String(settings[x]).trimEnd()', 1)], r'✗ S9 '),
  ('VS-KIEM-LAI-LOI-CU', [(DG, 'if (bay) return', 'if (false) return', 1), (DG, 'String(settings[x])]));', 'String(settings[x]).trim()]));', 1)], r'✗ S9c '),   # đúng lỗi vòng soát 1: kiểm trên bản trim, ghi bản thô
  ('VS-KHOA-LA-LOT', [(DG, "const la = co.find((x) => !Object.values(KHOA).includes(x));", 'const la = null;', 1)], r'✗ S7 '),
  ('BV-BO-CHI-CHU-QUAN-SETTINGS', [(ST, "&& req.user.role !== 'owner') {\n      return res.status(403).json({ success: false, error: 'Chỉ chủ quán đổi cài đặt đánh giá Google'", "&& false) {\n      return res.status(403).json({ success: false, error: 'Chỉ chủ quán đổi cài đặt đánh giá Google'", 1)], r'✗ S8 '),
  # ── A2: tắt thì không có gì ──
  ('BV-TAT-VAN-MOI', [(DG, "const cd = await docCaiDat();\n  if (!cd.bat) return null;\n  const nay", 'const cd = await docCaiDat();\n  const nay', 1)], r'✗ T[1-5] '),
  ('BV-TAT-VAN-GHI', [(DG, "if (!cd.bat) return null;\n  const g = await conSong", 'const g = await conSong', 1)], r'✗ (T3|M19) '),
  ('VS-BAT-KHONG-KIEM-LINK-KHO', [(DG, "bat: t[KHOA.BAT] === '1' && laLinkGoogle(t[KHOA.LINK]), link", "bat: t[KHOA.BAT] === '1', link", 1)], r'✗ M21 '),
  ('VS-TAT-THEO-LINK', [(DG, "bat: t[KHOA.BAT] === '1' && laLinkGoogle(t[KHOA.LINK]), link", "bat: laLinkGoogle(t[KHOA.LINK]), link", 1)], r'✗ T4 '),
  # ── A3: điều kiện mời (đơn, mốc giờ, mốc ngày, luật "tối đa 1 lần") ──
  ('VS-MOC-GIO-SOM', [(DG, 'dich(nay, -cd.sauGio * GIAY.GIO)', 'dich(nay, -cd.sauGio * GIAY.GIO + 60)', 1)], r'✗ (M1|M8) '),
  ('VS-MOC-GIO-TRE', [(DG, 'dich(nay, -cd.sauGio * GIAY.GIO)', 'dich(nay, -cd.sauGio * GIAY.GIO - 60)', 1)], r'✗ (M2|M8) '),
  ('BV-DON-HUY-VAN-MOI', [(DG, LAN_DAU, "WHERE customer_phone = ? AND payment_status = 'paid' AND created_at <= ?", 1)], r'✗ M6 '),
  ('BV-DON-CHUA-THU', [(DG, LAN_DAU, "WHERE customer_phone = ? AND status = 'completed' AND created_at <= ?", 1)], r'✗ M6 '),
  ('VS-DON-THEO-KHACH-DAT', [(DG, 'WHERE customer_phone = ? AND', 'WHERE (customer_phone = ? OR (SELECT COUNT(*) FROM pos_danh_gia_moi) > 0 AND customer_phone IS NOT NULL) AND', 1)], r'✗ M6 '),
  ('VS-MOC-NGAY-LECH', [(DG, 'han = dich(nay, -cd.cachNgay * GIAY.NGAY)', 'han = dich(nay, -cd.cachNgay * GIAY.NGAY - 60)', 1)], r'✗ M(7|14b) '),
  ('BV-MOI-LAI-TRONG-HAN', [(DG, '(moi_luc > ? OR mo_luc', '(moi_luc > ? AND 0 OR mo_luc', 1)], r'✗ M18c '),
  ('VS-MO-LINK-MOI-LAI', [(DG, ' OR mo_luc IS NOT NULL', '', 1)], r'✗ M16 '),
  ('VS-DA-DG-MOI-LAI', [(DG, ' OR da_danh_gia_luc IS NOT NULL)', ')', 1)], r'✗ M17 '),
  ('VS-MO-AN-THE', [(DG, 'AND g.da_danh_gia_luc IS NULL AND o.status', 'AND g.da_danh_gia_luc IS NULL AND g.mo_luc IS NULL AND o.status', 1)], r'✗ M11 '),
  ('BV-THE-DON-HUY', [(DG, " AND o.status = 'completed' ORDER BY g.id DESC", ' ORDER BY g.id DESC', 1)], r'✗ M18'),
  ('VS-DA-DG-KHONG-AN-THE', [(DG, 'AND g.da_danh_gia_luc IS NULL AND o.status', 'AND o.status', 1)], r'✗ M12 '),
  ('VS-MAC-DINH-GIO', [(DG, 'SAU_GIO: 2,', 'SAU_GIO: 3,', 1)], r'✗ M[0-2] '),
  ('VS-MAC-DINH-NGAY', [(DG, 'CACH_NGAY: 90,', 'CACH_NGAY: 60,', 1)], r'✗ M(0|3|7|7b|14) '),
  ('VS-MO-GHI-DE', [(DG, 'WHERE id = ? AND ${cot} IS NULL', 'WHERE id = ?', 1)], r'✗ M10 '),
  ('VS-CAU-MOI-BO-QUA', [(DG, ".trim().slice(0, GIOI_HAN.CAU_MOI_TOI_DA) || MAC_DINH.CAU_MOI", ".trim().slice(0, GIOI_HAN.CAU_MOI_TOI_DA) || ''", 1)], r'✗ M22 '),
  ('VS-LINK-MO-CU', [(DG, 'return cd;\n}\nconst ghiMo', "return { ...cd, link: '' };\n}\nconst ghiMo", 1)], r'✗ M(10|24) '),
  # ── A4: khách chỉ là khách của token ──
  ('VS-KHACH-TU-THAN', [(IX, 'const cd = await ham(req.khach);', "const cd = await ham({ ...req.khach, id: req.body.id ?? req.query.id ?? req.khach.id });", 1)], r'✗ C[23] '),
  ('VS-DOC-KHACH-TU-QUERY', [(IX, 'moi: await danhGia.loiMoiCua(req.khach)', 'moi: await danhGia.loiMoiCua({ ...req.khach, id: req.query.id ?? req.khach.id, phone: req.query.sdt ?? req.khach.phone })', 1)], r'✗ C1b '),
  ('BV-BO-CHI-CHU-QUAN-NHAT-KY', [(QY, "router.get('/danh-gia/nhat-ky', authenticate, checkPermission('chi_chu_quan'), ", "router.get('/danh-gia/nhat-ky', authenticate, ", 1)], r'✗ Q4 '),
  ('BV-NHAT-KY-LO-TRUONG', [(DG, 'SELECT c.name AS ten, c.phone AS sdt,', 'SELECT g.khach_id, c.name AS ten, c.phone AS sdt,', 1)], r'✗ Q2 '),
  ('VS-NHAT-KY-CU-TRUOC', [(DG, 'ORDER BY g.moi_luc DESC, g.id DESC LIMIT', 'ORDER BY g.moi_luc ASC, g.id ASC LIMIT', 1)], r'✗ Q3 '),
  # ── bảng, sao lưu ──
  ('BV-BO-UNIQUE-DON', [(N063, 'don_id INTEGER NOT NULL UNIQUE,', 'don_id INTEGER NOT NULL,', 1)], r'✗ B3 '),
  ('BV-BO-SAO-LUU', [(BK, "  { name: 'pos_danh_gia_moi', label: 'Đánh giá Google - Lời mời', key: 'id' },", '', 1)], r'✗ B4 '),
  ('BV-LUOT-MOI-KHONG-CHAN-DUA', [(DG, "WHERE NOT EXISTS\n      (SELECT 1 FROM pos_danh_gia_moi WHERE khach_id = ? AND (moi_luc > ? OR mo_luc IS NOT NULL OR da_danh_gia_luc IS NOT NULL))", "WHERE ? IS NOT NULL AND ? IS NOT NULL", 1)], r'✗ M(5|5b|16|17|18c) '),
  # ── quầy (giao diện) ──
  ('BV-CONG-TAC-KHONG-KHOA', [(JSX, 'disabled={!bat && !chiBatDuoc(link)}', 'disabled={false}', 1)], r'✗ G6 '),
  ('VS-CONG-TAC-CHI-TAT', [(JSX, 'disabled={!bat && !chiBatDuoc(link)}', 'disabled={bat && !chiBatDuoc(link)}', 1)], r'✗ G6 '),
  ('VS-CONG-TAC-HOAN-VI', [(JSX, 'disabled={!bat && !chiBatDuoc(link)}', 'disabled={!bat || !chiBatDuoc(link)}', 1)], r'✗ G6 '),
  ('BV-LUU-BAT-LUON-1', [(JSX, "danh_gia_bat: bat ? '1' : '0'", "danh_gia_bat: '1'", 1)], r'✗ G8 '),
  ('VS-LUU-LINK-KHONG-TRIM', [(JSX, 'danh_gia_link: link.trim()', 'danh_gia_link: link', 1)], r'✗ G8 '),
  ('VS-LUU-GIO-KHONG-TRIM', [(JSX, 'danh_gia_sau_gio: String(sauGio).trim()', 'danh_gia_sau_gio: String(sauGio)', 1)], r'✗ G8 '),
  ('VS-HAM-KHONG-TRIM', [(HAM, "String(link ?? '').trim() !== ''", "String(link ?? '') !== ''", 1)], r'✗ G5 '),
  ('VS-MENU-AI-CUNG-THAY', [(MENU, "to: '/settings?the=danhGia', quyen: 'chi_chu_quan'", "to: '/settings?the=danhGia', quyen: 'manage_settings'", 1)], r'✗ G2 '),
  ('VS-THE-QUYEN-QUAN-LY', [(TCD, "danhGia: 'chi_chu_quan'", "danhGia: 'manage_settings'", 1)], r'✗ G3 '),
  ('BV-BO-NHANH-TAB-DANHGIA', [(SET, "tab === 'danhGia' ? (\n            <DanhGiaGoogle />\n          ) :", "tab === 'danhGia' ? (\n            null\n          ) :", 1)], r'✗ G4 '),
]


def ban_sao(thay, goc=False):
  """Chép server/ + client/src/ + cong_cu/ + bộ kiểm ra thư mục tạm, áp các thay thế (goc=True: server/ và client/src/ về mốc PHIEU). Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_danhgia1_')
  for d in ('server', 'cong_cu', 'client/src'):
    shutil.copytree(os.path.join(GOC, d), os.path.join(tmp, d), ignore=shutil.ignore_patterns('node_modules'))
  shutil.copy(os.path.join(GOC, KT), os.path.join(tmp, KT))
  os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules'))
  os.symlink(os.path.join(GOC, 'client', 'node_modules'), os.path.join(tmp, 'client', 'node_modules'))   # esbuild dựng hàm thuần của quầy
  if goc:
    for d in ('server', 'client/src'):
      shutil.rmtree(os.path.join(tmp, d))
    tar = subprocess.run(['git', 'archive', MOC, 'server', 'client/src'], cwd=GOC, capture_output=True, check=True).stdout
    subprocess.run(['tar', '-x', '-C', tmp], input=tar, check=True)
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
  r = subprocess.run(['node', os.path.join(tmp, 'cong_cu', bai), '--may-chu', os.path.join(tmp, 'server')], cwd=tmp, capture_output=True, text=True, timeout=300)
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
      ma, ra = chay_bai(tmp)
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
  with ThreadPoolExecutor(max_workers=3) as ex:
    kq = list(ex.map(lambda d: chay(*d), ds))
  for ten, tt, ghi in kq: print(f'{tt:5} {ten} — {ghi}')
  dem = {t: sum(1 for _, x, _ in kq if x == t) for t in ('BẮT', 'SỐNG', 'HỎNG', 'LẠC')}
  print(f'TỔNG {len(kq)} đột biến · BẮT {dem["BẮT"]} · SỐNG {dem["SỐNG"]} · HỎNG {dem["HỎNG"]} · LẠC {dem["LẠC"]}')
  sys.exit(0 if dem['BẮT'] == len(kq) else 1)
