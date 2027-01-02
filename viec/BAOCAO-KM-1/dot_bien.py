#!/usr/bin/env python3
"""BAOCAO-KM-1 — đột biến: khung giờ tự sửa, lịch Giờ vàng, kỳ so, kết luận, tiền / ly hai bên, hai hộ, ba cửa Linh Mai, màn. Sửa trên bản chép trong thư mục tạm, chạy bài thử thật ngay trong bản chép.
Chạy ở GỐC kho: python3 viec/BAOCAO-KM-1/dot_bien.py [TÊN…]"""
import os, re, shutil, subprocess, sys, tempfile
sys.dont_write_bytecode = True
GOC = os.path.realpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
T = 'server/bao_cao/tinh.js'; D = 'server/bao_cao/duLieu.js'; G = 'server/bao_cao/khungGio.js'; K = 'server/bao_cao/khuyenMai.js'; R = 'server/routes/reports.js'; S = 'server/routes/settings.js'; L = 'server/chimai/baoCaoBan.js'
C = 'client/src/pages/BaoCao/chuKhuyenMai.js'; M = 'client/src/pages/BaoCao/KhuyenMai.jsx'; P = 'client/src/pages/BaoCao/SuaKhung.jsx'; N = 'client/src/pages/BaoCao/MonNguoiBan.jsx'; B = 'cong_cu/thu_BAOCAOKM1.js'
# (tên, tệp, chuỗi cũ, chuỗi mới, bài thử, mẫu dòng đỏ)
DOT_BIEN = [
  ('BV-TRUNG-GIO', G, "x.tu < ra[n - 1].den", "false", B, r'✗ A[28] '),
  ('VS-LIEN-NHAU-LA-TRUNG', G, "x.tu < ra[n - 1].den", "x.tu <= ra[n - 1].den", B, r'✗ A[13] '),
  ('BV-GIO-NGUOC', G, " || x.tu >= x.den)", ")", B, r'✗ A2 '),
  ('BV-GIO-LE', G, "!Number.isInteger(x.tu) || ", "", B, r'✗ A2 '),
  ('BV-TEN-TRONG', G, "if (!ten) return", "if (false) return", B, r'✗ A2 '),
  ('BV-TEN-TRUNG', G, "if (ra.some(", "if (false && ra.some(", B, r'✗ A2 '),
  ('BV-KHUNG-HONG-SAP', G, "(ds && kiemKhung(ds).khung) || KHUNG_GIO", "ds || KHUNG_GIO", B, r'✗ A9 |tới cuối'),
  ('BV-MAN-KHUNG-CU', D, "T.xepMon(dong, K)", "T.xepMon(dong)", B, r'✗ A5 |tới cuối'),
  ('BV-AI-CUNG-SUA', R, "if (req.user.role !== 'owner') return res.status(403).json({ error: 'Chỉ chủ quán sửa khung giờ'", "if (false) return res.status(403).json({ error: 'Chỉ chủ quán sửa khung giờ'", B, r'✗ A7 '),
  ('BV-CUA-CHUNG-LOT', S, "if (KHOA_KHUNG_GIO in settings) return", "if (false) return", B, r'✗ A8 '),
  ('BV-KM-KHONG-QUYEN', R, "router.get('/khuyen-mai', authenticate, checkPermission('view_reports'),", "router.get('/khuyen-mai', authenticate,", B, r'✗ C12 '),
  ('BV-LICH-BO-TAT', K, "if (!bat || ", "if (", B, r'✗ B[12] '),
  ('BV-TAT-BAT-CUNG-NGAY', K, "if (sau && sau.start === x.start &&", "if (false && sau.start === x.start &&", B, r'✗ (B2|F1) '),
  ('BV-NGAY-DO-DANG-DAU', K, "gioCua(x.tu_luc) <= x.start ? 0 : 1)", "0)", B, r'✗ B3 '),
  ('BV-NGAY-DO-DANG-CUOI', K, "!quaDem && gioCua(x.den_luc) >= x.end ? 0 : -1)", "0)", B, r'✗ B3 '),
  ('BV-HOM-NAY-VAO-KY', K, ": congNgay(homNay, -1);\n  return { tu, den };", ": homNay;\n  return { tu, den };", B, r'✗ B3 '),
  ('BV-KHONG-TRON-TUAN', K, "Math.floor(Math.min(SO_NGAY_TOI_DA, so_ngay, sach) / TUAN) * TUAN", "Math.min(SO_NGAY_TOI_DA, so_ngay, sach)", B, r'✗ B4 '),
  ('BV-KHONG-TRAN-28', K, "Math.min(SO_NGAY_TOI_DA, so_ngay", "Math.min(999, so_ngay", B, r'✗ B4 '),
  ('VS-TRUOC-KHONG-LIEN', K, "truoc: { tu: congNgay(tu, -k), den: congNgay(tu, -1) }", "truoc: { tu: congNgay(tu, -k - 1), den: congNgay(tu, -2) }", B, r'✗ B4 '),
  ('BV-NGUONG-3', K, "CHENH_DANG_KE = 0.03;", "CHENH_DANG_KE = 0.029;", B, r'✗ B6 |tới'),
  ('BV-NGUONG-3-LECH', K, "doi >= CHENH_DANG_KE ?", "doi > CHENH_DANG_KE ?", B, r'✗ B6 '),
  ('BV-NGUONG-3-GIAM', K, "doi <= -CHENH_DANG_KE ?", "doi < -CHENH_DANG_KE ?", B, r'✗ B6 '),
  ('BV-DOI-GIO-LA-TOT', K, "['xau', !dong ? 'khong_dong' :", "[dong ? 'tot' : 'xau', !dong ? 'khong_dong' :", B, r'✗ C6 '),
  ('BV-NGAY-BAN-IT', K, "if (!du(truoc)) return { ket_luan: 'cho', ly_do: 'truoc_it' };", "", B, r'✗ B7 '),
  ('BV-SAU-IT', K, "if (!du(sau)) return { ket_luan: 'cho', ly_do: 'sau_it' };", "", B, r'✗ B7 '),
  ('BV-CHIA-NGAY-LICH', K, "tien: x.tien / x.ngay_ban })", "tien: x.tien / k.n })", B, r'✗ B8 '),
  ('BV-LY-KHONG-TRON', K, "const dong = them >= LY_DANG_KE && them >= a.ly * TI_LE_LY;", "const dong = b.ly > a.ly;", B, r'✗ (B5|F4) '),
  ('BV-NHAN-DIEM-LA-GIAM', K, "WHERE he_so_diem IS NULL AND tu_ngay < ?", "WHERE tu_ngay < ?", B, r'✗ C1 '),
  ('BV-DOT-CHUA-TOI', K, "WHERE he_so_diem IS NULL AND tu_ngay < ?", "WHERE he_so_diem IS NULL AND tu_ngay <> ?", B, r'✗ C1 '),
  ('BV-DOT-TAT-SOM', K, "if (c < den) den = c;", "", B, r'✗ C8 '),
  ('BV-GIO-VANG-GOM-CUOI', K, "(${gio} >= ? AND ${gio} < ?)", "(${gio} >= ? AND ${gio} <= ?)", B, r'✗ C3 '),
  ('BV-GIO-VANG-BO-DAU', K, "(${gio} >= ? AND ${gio} < ?)", "(${gio} > ? AND ${gio} < ?)", B, r'✗ C3 '),
  ('BV-TIEN-GOM-GOI', K, "if (x.mon > 0) ra.set(", "ra.set(", B, r'✗ C4 '),
  ('BV-GIAM-BO-HOM-NAY', K, "x.den_luc || XA_NHAT]", "x.den_luc || homNay]", B, r'✗ C5 '),
  ('BV-GIAM-DOT-BO-SL', K, "(oi.unit_price - oi.dot_unit_price) * oi.quantity", "(oi.unit_price - oi.dot_unit_price)", B, r'✗ C8 '),
  ('BV-CHAY-CHUNG', K, "x.tu <= kq.sau.den && x.den >= kq.truoc.tu", "true", B, r'✗ C9 '),
  ('BV-LUOT-DON-HUY', K, "JOIN pos_orders o ON o.id = t.don WHERE ${DT_O} AND", "JOIN pos_orders o ON o.id = t.don WHERE", B, r'✗ C10 '),
  ('BV-LUOT-GOM-SHIP', K, "o.total - COALESCE(o.shipping_fee, 0) AS mon", "o.total AS mon", B, r'✗ C10 '),
  ('BV-HAI-VOUCHER-HAI-LAN', K, "SUM(tang) AS tang FROM (${nguon}) GROUP BY don)", "tang FROM (${nguon}) GROUP BY don, tang, random())", B, r'✗ C11 '),
  ('BV-KHACH-CU-LA-MOI', K, "AND c.created_at < y.luc)", "AND c.created_at < '2000')", B, r'✗ C10 '),
  ('BV-HO-LY', K, "  return doc(`SELECT DATE(o.created_at) AS ngay, SUM(oi.quantity) AS ly_ngay", "  return require('../database').query(`SELECT DATE(o.created_at) AS ngay, SUM(oi.quantity) AS ly_ngay", B, r'✗ D[23] '),
  ('BV-HO-TIEN', K, "khoanThue(csdl, doc, ho, { tu, den })", "khoanThue(csdl, csdl.query, ho, { tu, den })", B, r'✗ D[23] '),
  ('BV-HO-GIAM', K, "? await doc(`SELECT ${TRONG('o.flash_discount')}", "? await csdl.query(`SELECT ${TRONG('o.flash_discount')}", B, r'✗ D2 '),
  ('BV-HO-GIAM-DOT', K, ": await doc(`SELECT ${TRONG('(oi.unit", ": await csdl.query(`SELECT ${TRONG('(oi.unit", B, r'✗ D2 '),
  ('BV-HO-LUOT', K, "  const [r] = await doc(`SELECT COUNT(*)", "  const [r] = await require('../database').query(`SELECT COUNT(*)", B, r'✗ D2 '),
  ('BV-LINH-MAI-MOT-HO', L, "hos.length > 1 ? hos.map((h) => so(h.id)) : [null]", "[null]", B, r'✗ D3 '),
  ('BV-BAN-GIO-GOM-HO', L, "${HO} AS ho, ${GIO}", "1 AS ho, ${GIO}", B, r'✗ D4 '),
  ('BV-BAN-GIO-DEM-GOI', L, "WHERE ${DK_LY} AND", "WHERE o.status <> 'x' AND", B, r'✗ D4 '),
  ('BV-KHUNG-LINH-MAI-CU', L, "(await docKhung(csdl))", "require('../bao_cao/tinh').KHUNG_GIO", B, r'✗ D5 '),
  ('BV-CHU-CHIA-0', C, "x.da_giam > 0 ? `Cứ tặng", "true ? `Cứ tặng", B, r'✗ E3 '),
  ('BV-CHU-XAU-LA-TOT', C, "doi_gio: ['xau'", "doi_gio: ['tot'", B, r'✗ E1 '),
  ('BV-VE-MAT-KET-LUAN', M, "<b>{kl.dau}</b>{kl.chu}", "{kl.chu}", B, r'✗ E6 '),
  ('BV-VE-SO-KHI-CHUA-DU', M, "{x.ly && <div className=\"km-hai\">", "{<div className=\"km-hai\">", B, r'✗ E[78] |tới cuối'),
  ('BV-VE-MAT-NHAC-NGUYEN-LIEU', M, "{x.ly && <div className=\"mn-nho\">{cauCoSo(x)}</div>}", "", B, r'✗ E6 '),
  ('BV-VE-SUA-GIO-CHO-MOI-NGUOI', N, "{taiLai && !sua && <button", "{!sua && <button", B, r'✗ E8 '),
  # ── soát lần 1: đưa đúng lỗi cũ trở lại
  ('BV-BAM-NHAM-TACH-DOI', K, "if (t.tu > t.den) continue; }", "}", B, r'✗ F[16] '),
  ('BV-NGHI-MOT-NGAY-VAN-NOI', K, "congNgay(chamCuoi(x), 1) >= chamDau(sau)", "congNgay(chamCuoi(x), 2) >= chamDau(sau)", B, r'✗ F[27] '),
  ('BV-CHAM-DAU', K, "(gioCua(x.tu_luc) < x.end ? 0 : 1)", "0", B, r'✗ F2 '),
  ('BV-CHAM-CUOI', K, "gioCua(x.den_luc) > x.start ? 0 : -1)", "0)", B, r'✗ F2 '),
  ('BV-CHAM-QUA-DEM', K, "gioCua(x.tu_luc) < x.end ? -1 : 0)", "1)", B, r'✗ F1 '),
  ('BV-TRUOC-DA-GIAM', K, "km.den, km.sach)", "km.den)", B, r'✗ F(7|8|14)'),
  ('BV-TRUOC-DA-GIAM-CAU', K, "if (!k.n && k.so_ngay >= TUAN) kl =", "if (false) kl =", B, r'✗ F7 '),
  ('BV-SACH-LECH-MOT', K, "soNgay(y.den, x.tu) - 2)", "soNgay(y.den, x.tu) - 1)", B, r'✗ F7b '),
  ('BV-SACH-LECH-HAI', K, "soNgay(y.den, x.tu) - 2)", "soNgay(y.den, x.tu) - 3)", B, r'✗ F7b '),
  ('BV-SACH-TINH-CA-SAU', K, "y.tu < x.tu && cung(x, y)", "cung(x, y)", B, r'✗ F7 '),
  ('BV-CHUNG-GIO', K, "(x, y) => chungGio(x.gio, y.gio)", "(x, y) => x.gio.join() === y.gio.join()", B, r'✗ F8 '),
  ('VS-CHUNG-GIO-SAT-BIEN', K, "x < v && u < y", "x <= v && u <= y", B, r'✗ F3 '),
  ('BV-CHUNG-MON', K, "x.mon.some((m) => y.mon.includes(m))", "true", B, r'✗ F14 '),
  ('BV-DOI-GIO-NOI-BUA', K, ": -ngoai >= them / 2 ? 'doi_gio' : 'giam_nhieu']", ": 'doi_gio']", B, r'✗ F5 '),
  ('VS-DOI-GIO-NUA', K, "-ngoai >= them / 2", "-ngoai > them / 2", B, r'✗ F5 '),
  ('BV-KHEN-NHAM-GIO-KHAC', K, ": ngoai > them ? ['ngang', 'khac_nhieu'] :", ":", B, r'✗ F4 '),
  ('VS-KHAC-NHIEU-BANG', K, "ngoai > them ?", "ngoai >= them ?", B, r'✗ F4 '),
  ('BV-NUA-LY', K, "LY_DANG_KE = 0.5,", "LY_DANG_KE = 0.1,", B, r'✗ F4 '),
  ('BV-NAM-PHAN-TRAM', K, "TI_LE_LY = 0.05;", "TI_LE_LY = 0.04;", B, r'✗ F4 '),
  ('BV-CHUA-GIAM-VAN-KHEN', K, "if (k.n && !(n(giam?.trong) > 0))", "if (false)", B, r'✗ F10 '),
  ('BV-CHUA-GIAM-DEM-CA-LAN', K, "!(n(giam?.trong) > 0)", "!(n(giam?.n) > 0)", B, r'✗ F10 '),
  ('BV-GIAM-DON-HUY', K, "FROM pos_orders o WHERE ${DT_O} AND o.created_at >= ?", "FROM pos_orders o WHERE o.created_at >= ?", B, r'✗ F10 '),
  ('BV-HOAN-KHONG-TRU', K, "SUM(y.mon - y.hoan) AS tra", "SUM(y.mon) AS tra", B, r'✗ F17 '),
  ('BV-HOAN-HET-VAN-DEM', K, "WHERE y.hoan = 0 OR y.hoan < y.mon", "WHERE 1", B, r'✗ F17 '),
  ('BV-DON-0-DONG-MAT', K, "WHERE y.hoan = 0 OR y.hoan < y.mon", "WHERE y.hoan < y.mon", B, r'✗ F17 '),
  ('BV-KHACH-MOI-MOT-HO', K, "FROM main.pos_orders c", "FROM pos_orders c", B, r'✗ F17 '),
  ('BV-KHACH-MOI-DON-HUY', K, " AND c.status <> 'cancelled' AND", " AND", B, r'✗ F17 '),
  ('BV-HO-DS-CT', K, "    doc(`SELECT d.chuong_trinh_id", "    csdl.query(`SELECT d.chuong_trinh_id", B, r'✗ F18 '),
  ('BV-HO-DS-VC', K, "    doc(`SELECT g.mau_id", "    csdl.query(`SELECT g.mau_id", B, r'✗ F18 '),
  ('BV-LM-AN-HO-TAT', L, "hos.map((h) => so(h.id))", "hos.filter((h) => h.dang_dung).map((h) => so(h.id))", B, r'✗ F19 '),
  ('BV-LM-DOC-LAI', L, "KM.danhSach(doc, csdl, chung)", "KM.danhSach(doc, csdl)", B, r'✗ F19 '),
  ('BV-LM-NOI-DUOI', L, "cungLuc(viec, CUNG_LUC,", "cungLuc(viec, 1,", B, r'✗ F19 '),
  ('BV-CUNG-LUC-KHONG-TRAN', L, "Math.min(toiDa, ds.length)", "ds.length", B, r'✗ F20 '),
  ('BV-NGAY-DAU-DON-HUY', K, "o.flash_discount > 0 AND ${DT_O} AND", "o.flash_discount > 0 AND", B, r'✗ F11 '),
  ('BV-NHAP-DAY-DOT-THAT', K, "ORDER BY tu_ngay DESC, id DESC', [homNay])", "ORDER BY tu_ngay DESC, id DESC LIMIT 6', [homNay])", B, r'✗ F13 '),
  ('BV-GIAM-HAI-LAN', K, "luc: [x.tu_luc || t.tu, x.den_luc || XA_NHAT]", "luc: [t.tu, x.den_luc ? congNgay(t.den, 1) : XA_NHAT]", B, r'✗ F9 '),
  ('BV-QUA-DEM-SAI', K, "`(${gio} >= ? OR ${gio} < ?)`", "`(${gio} >= ? AND ${gio} < ?)`", B, r'✗ F12 '),
  ('BV-LY-GOM-TOPPING', K, "WHERE ${DK_LY} AND DATE", "WHERE ${DK_LY.replace(' AND oi.dong_cha_id IS NULL', '')} AND DATE", B, r'✗ F12 '),
  ('BV-GOI-KHONG-TINH', K, "if (x.mon > 0) ra.set(", "if (x.mon > 0 && x.loai !== 'goi') ra.set(", B, r'✗ F16 '),
  ('BV-TEN-VO-HINH', G, ".replace(KHONG_THAY, '')", "", B, r'✗ F21 '),
  ('BV-TRUOC-0-GIO', T, "K[k].tu > 0 && ", "", B, r'✗ F22 '),
  ('BV-GOI-Y-KHUNG-CU', D, "T.chuanBi({ K, mai", "T.chuanBi({ mai", B, r'✗ F23 '),
  ('BV-VANG-KHUNG-CU', D, "T.buoiVang({ K, dong", "T.buoiVang({ dong", B, r'✗ F23 '),
  ('BV-LUOT-LUON-XANH', C, "kieu: x.khach_tra > 0 ? 'tot' : 'cho'", "kieu: 'tot'", B, r'✗ F24 '),
  ('BV-O-LUON-XANH', M, "className={`km-kl ${kl.kieu}`}", "className={`km-kl tot`}", B, r'✗ F24 '),
  ('BV-CHU-IT-THEM', C, "const itThem = tang > 0 ?", "const itThem = false ?", B, r'✗ F25 '),
  ('BV-CHU-DOT-DA-XONG', C, "!x.dang_chay ?", "false ?", B, r'✗ F15 '),
  ('BV-RONG-MAT-NUT', N, "{dauKhung}Khoảng này", "Khoảng này", B, r'✗ F26 '),
  ('BV-LUU-GUI-TRONG', P, "onClick={() => luu(ds.map(({ ten, tu, den }) => ({ ten, tu, den })))}", "onClick={() => luu(null)}", B, r'✗ F27 '),
  ('BV-MAN-MAT-THE', N, "<KhuyenMai key={doiHo} />", "", B, r'✗ F28 '),
  ('BV-QUAN-LY-THAY-NUT', N, "role === 'owner'", "role !== 'x'", B, r'✗ F28 '),
  ('BV-TAI-DE-TRONG', M, "Đang tải…", "", B, r'✗ F29 '),
]
def chay(kho, bai):
  r = subprocess.run(['node', os.path.join(kho, bai)], cwd=kho, capture_output=True, text=True, timeout=300)
  return r.returncode, re.sub(r'\x1b\[[0-9;]*m', '', r.stdout + r.stderr)
if __name__ == '__main__':
  chon = [d for d in DOT_BIEN if len(sys.argv) < 2 or d[0] in sys.argv[1:]]
  tam = tempfile.mkdtemp(prefix='db_km1_'); kho = os.path.join(tam, 'kho'); ok = True
  try:
    os.makedirs(kho)
    for d in ('server', 'client', 'cong_cu', 'tu_chay'):
      if os.path.isdir(os.path.join(GOC, d)): shutil.copytree(os.path.join(GOC, d), os.path.join(kho, d), ignore=shutil.ignore_patterns('node_modules'))
    for f in os.listdir(GOC):
      if os.path.isfile(os.path.join(GOC, f)): shutil.copy(os.path.join(GOC, f), kho)
    os.symlink(os.path.realpath(os.path.join(GOC, 'node_modules')), os.path.join(kho, 'node_modules'))
    os.symlink(os.path.realpath(os.path.join(GOC, 'client', 'node_modules')), os.path.join(kho, 'client', 'node_modules'))
    assert os.path.realpath(os.path.join(kho, T)).startswith(os.path.realpath(tempfile.gettempdir())), 'bản chép không nằm trong thư mục tạm'
    for bai in sorted({d[4] for d in chon}):
      rc, ra = chay(kho, bai); ok &= rc == 0
      print('ĐỐI CHỨNG', bai, 'XANH' if rc == 0 else 'ĐỎ ' + ' | '.join(x.strip()[:200] for x in ra.split('\n') if '✗' in x)[:800], flush=True)
    bat = 0
    for ten, tep, a, b, bai, mau in chon:
      f = os.path.join(kho, tep); goc = open(f, encoding='utf8').read()
      assert goc.count(a) == 1, f'{ten}: mẫu lạc ({goc.count(a)})'
      open(f, 'w', encoding='utf8').write(goc.replace(a, b)); rc, ra = chay(kho, bai); open(f, 'w', encoding='utf8').write(goc)
      x = rc != 0 and re.search(mau, ra) is not None and re.search(r'\d+ đạt', ra) is not None; bat += x
      print(f"  {'BẮT' if x else 'SỐNG':5} {ten}" + ('' if x else ' — ' + ' | '.join(l.strip()[:120] for l in ra.split('\n') if '✗' in l)[:300]), flush=True)
    print(f'ĐỘT BIẾN BAOCAO-KM-1: {bat}/{len(chon)} bị bắt'); ok &= bat == len(chon)
  finally: shutil.rmtree(tam, ignore_errors=True)
  sys.exit(0 if ok else 1)
