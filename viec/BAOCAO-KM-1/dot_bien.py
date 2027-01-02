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
  ('BV-KHONG-TRAN-28', K, "Math.min(SO_NGAY_TOI_DA, so_ngay", "Math.min(999, so_ngay", B, r'✗ B4 '),
  ('BV-NGUONG-3', K, "CHENH_DANG_KE = 0.03;", "CHENH_DANG_KE = 0.029;", B, r'✗ B6 |tới'),
  ('BV-NGUONG-3-LECH', K, "doi >= CHENH_DANG_KE ?", "doi > CHENH_DANG_KE ?", B, r'✗ B6 '),
  ('BV-NGUONG-3-GIAM', K, "doi <= -CHENH_DANG_KE ?", "doi < -CHENH_DANG_KE ?", B, r'✗ B6 '),
  ('BV-NGAY-BAN-IT', K, "if (!du(truoc)) return { ket_luan: 'cho', ly_do: 'truoc_it' };", "", B, r'✗ B7 '),
  ('BV-SAU-IT', K, "if (!du(sau)) return { ket_luan: 'cho', ly_do: 'sau_it' };", "", B, r'✗ B7 '),
  ('BV-CHIA-NGAY-LICH', K, "tien: x.tien / x.ngay_ban })", "tien: x.tien / k.n })", B, r'✗ B8 '),
  ('BV-NHAN-DIEM-LA-GIAM', K, "WHERE he_so_diem IS NULL AND tu_ngay < ?", "WHERE tu_ngay < ?", B, r'✗ C1 '),
  ('BV-DOT-CHUA-TOI', K, "WHERE he_so_diem IS NULL AND tu_ngay < ?", "WHERE he_so_diem IS NULL AND tu_ngay <> ?", B, r'✗ C1 '),
  ('BV-DOT-TAT-SOM', K, "if (c < den) den = c;", "", B, r'✗ C8 '),
  ('BV-GIO-VANG-GOM-CUOI', K, "(${gio} >= ? AND ${gio} < ?)", "(${gio} >= ? AND ${gio} <= ?)", B, r'✗ C3 '),
  ('BV-GIO-VANG-BO-DAU', K, "(${gio} >= ? AND ${gio} < ?)", "(${gio} > ? AND ${gio} < ?)", B, r'✗ C3 '),
  ('BV-TIEN-GOM-GOI', K, "if (x.mon > 0) ra.set(", "ra.set(", B, r'✗ C4 '),
  ('BV-GIAM-DOT-BO-SL', K, "(oi.unit_price - oi.dot_unit_price) * oi.quantity", "(oi.unit_price - oi.dot_unit_price)", B, r'✗ C8 '),
  ('BV-LUOT-DON-HUY', K, "JOIN pos_orders o ON o.id = t.don WHERE ${DT_O} AND", "JOIN pos_orders o ON o.id = t.don WHERE", B, r'✗ C10 '),
  ('BV-LUOT-GOM-SHIP', K, "o.total - COALESCE(o.shipping_fee, 0) AS mon", "o.total AS mon", B, r'✗ C10 '),
  ('BV-HAI-VOUCHER-HAI-LAN', K, "SUM(tang) AS tang FROM (${nguon}) GROUP BY don)", "tang FROM (${nguon}) GROUP BY don, tang, random())", B, r'✗ C11 '),
  ('BV-KHACH-CU-LA-MOI', K, "AND c.created_at < y.luc)", "AND c.created_at < '2000')", B, r'✗ C10 '),
  ('BV-HO-LY', K, "  return doc(`SELECT DATE(o.created_at) AS ngay, SUM(oi.quantity) AS ly_ngay", "  return require('../database').query(`SELECT DATE(o.created_at) AS ngay, SUM(oi.quantity) AS ly_ngay", B, r'✗ D[23] '),
  ('BV-HO-TIEN', K, "khoanThue(csdl, doc, ho, { tu, den })", "khoanThue(csdl, csdl.query, ho, { tu, den })", B, r'✗ D[23] '),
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
  ('BV-TRUOC-DA-GIAM-CAU', K, "if (!k.n && k.so_ngay >= TUAN) kl =", "if (false) kl =", B, r'✗ F7 '),
  ('BV-SACH-TINH-CA-SAU', K, "y.tu < x.tu && cung(x, y)", "cung(x, y)", B, r'✗ F7 '),
  ('BV-CHUNG-GIO', K, "(x, y) => chungGio(x.gio, y.gio)", "(x, y) => x.gio.join() === y.gio.join()", B, r'✗ F8 '),
  ('VS-CHUNG-GIO-SAT-BIEN', K, "x < v && u < y", "x <= v && u <= y", B, r'✗ F3 '),
  ('BV-CHUNG-MON', K, "x.mon.some((m) => y.mon.includes(m))", "true", B, r'✗ F14 '),
  ('BV-KHEN-NHAM-GIO-KHAC', K, ": ngoai > them ? ['ngang', 'khac_nhieu'] :", ":", B, r'✗ F4 '),
  ('VS-KHAC-NHIEU-BANG', K, "ngoai > them ?", "ngoai >= them ?", B, r'✗ F4 '),
  ('BV-NUA-LY', K, "LY_DANG_KE = 0.5,", "LY_DANG_KE = 0.1,", B, r'✗ F4 '),
  ('BV-NAM-PHAN-TRAM', K, "TI_LE_LY = 0.05;", "TI_LE_LY = 0.04;", B, r'✗ F4 '),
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
  ('BV-QUA-DEM-SAI', K, "`(${gio} >= ? OR ${gio} < ?)`", "`(${gio} >= ? AND ${gio} < ?)`", B, r'✗ F12 '),
  ('BV-LY-GOM-TOPPING', K, "WHERE ${DK_LY} AND DATE", "WHERE ${DK_LY.replace(' AND oi.dong_cha_id IS NULL', '')} AND DATE", B, r'✗ F12 '),
  ('BV-GOI-KHONG-TINH', K, "if (x.mon > 0) ra.set(", "if (x.mon > 0 && x.loai !== 'goi') ra.set(", B, r'✗ F16 '),
  ('BV-TEN-VO-HINH', G, ".replace(KHONG_THAY, '')", "", B, r'✗ F21 '),
  ('BV-TRUOC-0-GIO', T, "K[k].tu > 0 && ", "", B, r'✗ F22 '),
  ('BV-GOI-Y-KHUNG-CU', D, "T.chuanBi({ K, mai", "T.chuanBi({ mai", B, r'✗ F23 '),
  ('BV-VANG-KHUNG-CU', D, "T.buoiVang({ K, dong", "T.buoiVang({ dong", B, r'✗ F23 '),
  ('BV-O-LUON-XANH', M, "className={`km-kl ${kl.kieu}`}", "className={`km-kl tot`}", B, r'✗ F24 '),
  ('BV-CHU-IT-THEM', C, "const itThem = tang > 0 ?", "const itThem = false ?", B, r'✗ F25 '),
  ('BV-CHU-DOT-DA-XONG', C, "!x.dang_chay ?", "false ?", B, r'✗ F15 '),
  ('BV-RONG-MAT-NUT', N, "{dauKhung}Khoảng này", "Khoảng này", B, r'✗ F26 '),
  ('BV-LUU-GUI-TRONG', P, "onClick={() => luu(ds.map(({ ten, tu, den }) => ({ ten, tu, den })))}", "onClick={() => luu(null)}", B, r'✗ F27 '),
  ('BV-MAN-MAT-THE', N, "<KhuyenMai key={doiHo} />", "", B, r'✗ F28 '),
  ('BV-QUAN-LY-THAY-NUT', N, "role === 'owner'", "role !== 'x'", B, r'✗ F28 '),
  ('BV-TAI-DE-TRONG', M, "Đang tải…", "", B, r'✗ F29 '),
  ('BV-LICH-BO-TAT', K, "tu && st.flash_enabled === 'true' && GIO_DUNG", "tu && GIO_DUNG", B, r'✗ B[12] '),
  ('BV-MAT-DOAN-KHONG-RO', K, "if (doanGioVang(nk, hienTai, homNay).length > doan.length)", "if (false)", B, r'✗ F11 '),
  ('BV-NGAY-TRON-8', K, "NGAY_TRON = 0.8,", "NGAY_TRON = 0.81,", B, r'✗ B3 '),
  ('BV-NGAY-TRON-NOI', K, "NGAY_TRON = 0.8,", "NGAY_TRON = 0.79,", B, r'✗ B3 '),
  ('BV-NGAY-CHAM-2', K, "NGAY_CHAM = 0.2;", "NGAY_CHAM = 0.21;", B, r'✗ B3 '),
  ('BV-NGAY-CHAM-NOI', K, "NGAY_CHAM = 0.2;", "NGAY_CHAM = 0.19;", B, r'✗ B3 '),
  ('BV-BAM-THU-LA-NGAY-GIAM', K, "NGAY_CHAM = 0.2;", "NGAY_CHAM = 0;", B, r'✗ (B3|F1|F31) '),
  ('BV-HOM-NAY-VAO-KY', K, "m.get(d) >= NGAY_TRON && d <= homQua)", "m.get(d) >= NGAY_TRON && d <= homNay)", B, r'✗ B[123] '),
  ('BV-KHONG-CONG-DON', K, "(m.get(d) || 0) + chung / (dong - mo)", "chung / (dong - mo)", B, r'✗ B3b '),
  ('BV-NGAY-HUT-VAN-NOI', K, "congNgay(g[g.length - 1], 1) === d) g.push(d)", "congNgay(g[g.length - 1], 2) >= d) g.push(d)", B, r'✗ F[27] '),
  ('BV-MOI-NGAY-MOT-LAN', K, "if (g && congNgay(", "if (false && congNgay(", B, r'✗ (B1|F1) '),
  ('BV-QUA-DEM-NGAY', K, "${x.start < x.end ? d : congNgay(d, 1)}T${x.end}", "${d}T${x.end}", B, r'✗ (B3|F1) |tới cuối'),
  ('BV-KHONG-TRON-TUAN', K, "Math.floor(Math.min(SO_NGAY_TOI_DA, so_ngay, Math.max(0, sach)) / TUAN) * TUAN", "Math.min(SO_NGAY_TOI_DA, so_ngay, Math.max(0, sach))", B, r'✗ B4 '),
  ('VS-TRUOC-KHONG-LIEN', K, "truoc: { tu: congNgay(moc, -k), den: congNgay(moc, -1) }", "truoc: { tu: congNgay(moc, -k - 1), den: congNgay(moc, -2) }", B, r'✗ B4 '),
  ('BV-TRUOC-LAN-NGAY-DO', K, "km.tron_den, moc, km.chan", "km.tron_den, km.tron_tu, km.chan", B, r'✗ F30 '),
  ('BV-KHONG-CHAN', K, "km.chan ? soNgay(km.chan, moc) - 2 : Infinity", "Infinity", B, r'✗ F(7|8|14|31|37)'),
  ('BV-SACH-LECH-MOT', K, "soNgay(km.chan, moc) - 2", "soNgay(km.chan, moc) - 1", B, r'✗ F(7b|31) '),
  ('BV-SACH-LECH-HAI', K, "soNgay(km.chan, moc) - 2", "soNgay(km.chan, moc) - 3", B, r'✗ F(7b|31) '),
  ('BV-CHAN-CHI-SAU-DONG', K, "ds.map((x) => ({ ...x, chan: ds.reduce(", "ds.slice(0, SO_DOT_TOI_DA).map((x, i_, ds) => ({ ...x, chan: ds.reduce(", B, r'✗ F37 '),
  ('BV-SAU-DONG', K, "SO_DOT_TOI_DA = 6;", "SO_DOT_TOI_DA = 7;", B, r'✗ F37 '),
  ('BV-KHEN-CA-NGAY-CHUA-GIAM', K, "km.tron_tu && dau > km.tron_tu ? dau : km.tron_tu", "km.tron_tu", B, r'✗ F(10|33) '),
  ('BV-NUA-NGAY-GIAM', K, "if (kl.ly && co.length < sau.ngay_ban * TI_LE_NGAY_GIAM)", "if (false)", B, r'✗ F34 '),
  ('VS-NUA-NGAY-GIAM', K, "co.length < sau.ngay_ban * TI_LE_NGAY_GIAM", "co.length <= sau.ngay_ban * TI_LE_NGAY_GIAM", B, r'✗ F34 '),
  ('BV-MO-TUAN-CHUA-AI-MUA', K, "k.n ? !dau : !k.so_ngay &&", "false && !k.so_ngay &&", B, r'✗ F10 '),
  ('BV-NGUONG-7-PHAN', K, "TI_LE_NGAY_BAN = 0.7;", "TI_LE_NGAY_BAN = 0.65;", B, r'✗ (B7|F35) '),
  ('BV-90-NGAY', K, "SO_NGAY_LUOT = 90;", "SO_NGAY_LUOT = 91;", B, r'✗ F39 '),
  ('BV-LO-TRUONG', K, "tron_tu, tron_den, chan, ngay_chung, cuaMinh, ...x }", "...x }", B, r'✗ F40 '),
  ('BV-DEN-NGAY-TUONG-LAI', K, "x.dang_chay ? (x.tu <= homQua ? homQua : null) : x.den", "x.dang_chay ? homQua : x.den", B, r'✗ F36 '),
  ('BV-DOI-GIO-LA-TOT', K, "['xau', doiCho ? 'doi_gio' : 'giam_nhieu']", "['tot', doiCho ? 'doi_gio' : 'giam_nhieu']", B, r'✗ (C6|F5) '),
  ('BV-DOI-GIO-NOI-BUA', K, "doiCho ? 'doi_gio' : 'giam_nhieu'", "'doi_gio'", B, r'✗ F5 '),
  ('VS-DOI-GIO-NUA', K, "mat >= them / 2", "mat > them / 2", B, r'✗ F5 '),
  ('VS-DOI-GIO-GAP-DOI', K, "mat > them * 2 ||", "mat >= them * 2 ||", B, r'✗ F5b '),
  ('BV-DO-GIAM-GIA', K, "|| !doGiam ?", "?", B, r'✗ F5b '),
  ('BV-DO-DOI-GIO', K, "mat > them * 2 || !doGiam", "!doGiam", B, r'✗ F5b '),
  ('BV-DOI-GIO-TIEN-NHU-CU', K, ": doiCho ? ['xau', 'doi_gio'] :", ":", B, r'✗ B6b '),
  ('BV-LY-KHONG-TRON', K, "const dong = them >= LY_DANG_KE && them + 1e-9 >= a.ly * TI_LE_LY,", "const dong = b.ly > a.ly,", B, r'✗ (B5|F4) '),
  ('BV-5-PHAN-TRAM-SO-LE', K, "them + 1e-9 >= a.ly", "them >= a.ly", B, r'✗ F4 '),
  ('BV-MAU-SAI', K, "['ngang', 'khac_nhieu']", "['tot', 'khac_nhieu']", B, r'✗ F4 '),
  ('BV-GIAM-BO-HOM-NAY', K, "const den = km.dang_chay ? getNow().slice(0, 10) : km.den,", "const den = km.den,", B, r'✗ (C5|F38) '),
  ('BV-GIAM-HAI-LAN', K, "if (chung.length) {", "if (false) {", B, r'✗ F9 '),
  ('BV-GIAM-DON-HUY', K, "FROM pos_orders o WHERE ${DT_O} AND DATE(o.created_at) BETWEEN ? AND ? GROUP BY 1`, [km.tu, den]", "FROM pos_orders o WHERE DATE(o.created_at) BETWEEN ? AND ? GROUP BY 1`, [km.tu, den]", B, r'✗ F10 '),
  ('BV-HO-GIAM', K, "for (const g of await doc(`SELECT DATE(o.created_at) AS ngay, SUM(o.flash_discount)", "for (const g of await require('../database').query(`SELECT DATE(o.created_at) AS ngay, SUM(o.flash_discount)", B, r'✗ D2 '),
  ('BV-HO-GIAM-DOT', K, "for (const g of await doc(`SELECT DATE(o.created_at) AS ngay, SUM((oi.unit_price", "for (const g of await require('../database').query(`SELECT DATE(o.created_at) AS ngay, SUM((oi.unit_price", B, r'✗ D2 '),
  ('BV-CHAY-CHUNG', K, "x.tu <= kq.sau.den && (x.dang_chay || x.den >= kq.truoc.tu)", "true", B, r'✗ C9 '),
  ('BV-HOAN-KHONG-TRU', K, "y.mon - ROUND(y.hoan * 1.0 * y.mon / y.total)", "y.mon", B, r'✗ F17 '),
  ('BV-HOAN-TRU-CA-PHI-GIAO', K, "y.mon - ROUND(y.hoan * 1.0 * y.mon / y.total)", "y.mon - y.hoan", B, r'✗ F17 '),
  ('BV-HOAN-HET-VAN-DEM', K, "WHERE y.hoan = 0 OR y.hoan < y.total", "WHERE 1", B, r'✗ F17 '),
  ('BV-DON-0-DONG-MAT', K, "WHERE y.hoan = 0 OR y.hoan < y.total", "WHERE y.hoan < y.total", B, r'✗ F17 '),
  ('BV-LUOT-LUON-XANH', C, "kieu: x.khach_tra > x.da_giam ? 'tot' : 'cho'", "kieu: 'tot'", B, r'✗ F24 '),
  ('BV-LM-TIEN-MON', L, "tien_mon: so(d.tien_mon)", "tien_mon: 0", B, r'✗ D4 '),
  ('BV-LM-GIO-NGUOC', L, "gio_tu: cap(km.gio, 0)", "gio_tu: cap(km.gio, 1)", B, r'✗ D1 '),
  ('BV-BO-NHAM-BUOI', P, "ds.filter((_, j) => j !== i)", "ds.filter((_, j) => j === i)", B, r'✗ F27b '),
  ('BV-LUU-KHONG-TAI-LAI', P, "dong(); await xong();", "dong();", B, r'✗ F27b '),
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
