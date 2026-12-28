#!/usr/bin/env python3
"""DONVI-1c — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/DONVI-1c/dot_bien.py [tên...]          (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/DONVI-1c/dot_bien.py --liet-ke          (chỉ in danh sách)

Khuôn viec/DONVI-1b/dot_bien.py: chép server/, client/src/, bài thử ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink), thay chuỗi (phải
khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy bài thử TRONG bản sao.
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
LO, TH, KE, CM = 'server/ho/loc.js', 'server/ho/thue.js', 'server/ho/ket.js', 'server/chimai/duLieu.js'
RP, OR, MR, PK = 'server/routes/reports.js', 'server/routes/orders.js', 'server/routes/don-mo-rong.js', 'server/routes/packages.js'
DS, KT, KD = 'server/utils/doiSoat.js', 'server/kenh/tinh.js', 'server/kenh/duong.js'
HQ, KM, MD, SS = 'client/src/components/hoQuay.js', 'client/src/components/KetHo.jsx', 'client/src/components/DoiSoat.jsx', 'client/src/components/SoSach.jsx'
BS = 'client/src/pages/Kenh/BaoCaoSan.jsx'
BK, BT, MR2, MO, DD = 'client/src/pages/Kenh/BaoCaoKenh.jsx', 'client/src/components/BaoCaoThue.jsx', 'client/src/pages/Reports.jsx', 'client/src/pages/Orders.jsx', 'client/src/pages/Orders/DanhSachDon.jsx'
M, U = 'cong_cu/thu_DONVI1c.js', 'cong_cu/thu_DONVI1cUI.js'
N = 'cong_cu/thu_DOISOATNHANH.js'   # bài CŨ bắt được: câu hỏi hộ nằm ngoài hạn giờ của lượt Đối soát
CHEP = [M, U, N]

# (tên, bài thử, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── một chỗ quyết hộ + kính lọc (ho/loc.js) ──
  ('BV-LOC-DON', M, [(LO, '  pos_orders: hoDong(),\n', '', 1)], r'✗ (S3|C1) '),
  ('BV-LOC-VI', M, [(LO, "  pos_balance_transactions: hoVi('main.pos_balance_transactions.', GOC),\n", '', 1)], r'✗ (S3|C3) '),
  ('BV-LOC-NHAT-KY-DON', M, [(LO, "  pos_order_log: hoCuaDon('order_id', GOC),\n", '', 1)], r'✗ (S3|C3) '),
  ('BV-LOC-HOAN', M, [(LO, "  pos_hoan_tien: hoCuaDon('order_id', GOC),\n", '', 1)], r'✗ (S3|C2|C5) '),
  ('BV-LOC-HOAN-TIEN-MAT', M, [(LO, "  pos_hoan_tien_mat: hoCuaDon('order_id', GOC),\n", '', 1)], r'✗ (S3|C2|C5|C6) '),
  ('BV-LOC-GOI', M, [(LO, "  pos_customer_packages: hoCuaDon('order_id', GOC),\n", '', 1)], r'✗ S3 .*package_s'),
  ('VS-VI-KHONG-DOC-HO-TREN-DONG', M, [(LO, 'h.id = ${bi}order_id), ${bi}ho_id, 1)`', 'h.id = ${bi}order_id), 1)`', 1)], r'✗ C3 '),
  ('BV-QUAN-MOT-HO', M, [(LO, "  if (!(await q.query('SELECT 1 AS co FROM pos_ho_kd LIMIT 1')).length) return null;\n", '', 1)], r'✗ S1 '),
  ('VS-TAT-HO-LA-GOP-TIEN', M, [(LO, 'FROM pos_ho_kd LIMIT 1', 'FROM pos_ho_kd WHERE dang_dung = 1 LIMIT 1', 1)], r'✗ S9 '),
  ('VS-LUON-XEM-HO-1', M, [(LO, 'const id = await duLieu.hoLuc(q, getNow());', 'const id = 1;', 1)], r'✗ S4 '),
  ('VS-KINH-BOC-CA-MOT-HO', M, [(LO, '  if (ho === null) return doc;', '  if (ho === null) return async (...a) => doc(...a);', 1)], r'✗ K1 '),
  ('BV-KINH-HO-LA', M, [(LO, "  if (!Number.isInteger(ho) || ho < 1) throw new Error(`Hộ không hợp lệ: ${ho}`);\n", '', 1)], r'✗ K2 '),
  ('BV-KINH-CAU-WITH', M, [(LO, "    if (/^\\s*WITH\\b/i.test(sql)) throw", "    if (false) throw", 1)], r'✗ K3 '),
  ('BV-XEM-HO-KHAC-QUYEN', M, [(LO, 'if (chon.id !== dangBan.id && !duoc) return', 'if (false) return', 1)], r'✗ O5 '),
  ('VS-LO-DANH-SACH-HO', M, [(LO, '...(duoc ? { cac_ho: ds } : {})', 'cac_ho: ds', 1)], r'✗ O5 '),
  ('BV-HO-KHONG-CO', M, [(LO, "  if (!chon) return { loi: [400, 'HO_KHONG_CO', 'Không có hộ kinh doanh này'] };\n", '', 1)], r'✗ O6b '),
  ('BV-NHAN-HO-KHAC', M, [(LO, 'o.ten_ho_khac = duLieu.tenHo(', 'o.ten_ho_x = duLieu.tenHo(', 1)], r'✗ O3 '),
  # ── Báo cáo ngày / doanh thu / sản phẩm / nhân viên / chiết khấu: mỗi câu một đột biến ──
  ('BV-NGAY-TONG-DON', M, [(RP, 'const [orderStats] = await doc(', 'const [orderStats] = await query(', 1)], r'✗ (S3|C1) '),
  ('BV-NGAY-GOI', M, [(RP, 'const [packageStats] = await doc(', 'const [packageStats] = await query(', 1)], r'✗ S3 '),
  ('BV-NGAY-VI', M, [(RP, 'const [balanceStats] = await doc(', 'const [balanceStats] = await query(', 1)], r'✗ S3 '),
  ('BV-NGAY-MON-BAN-CHAY', M, [(RP, 'const topProducts = await doc(', 'const topProducts = await query(', 1)], r'✗ S3 '),
  ('BV-NGAY-DANH-SACH', M, [(RP, 'const orders = !motNgay ? undefined : await doc(', 'const orders = !motNgay ? undefined : await query(', 1)], r'✗ (S3|C4) '),
  ('BV-NGAY-HOAN', M, [(RP, 'const hoanTra = await doc(', 'const hoanTra = await query(', 1)], r'✗ (S3|C2) '),
  ('BV-NGAY-THUC-THU', M, [(RP, 'await doiSoat.soSach(tu, den, ho && ho.id);', 'await doiSoat.soSach(tu, den);', 1)], r'✗ (S3|C1) '),
  ('BV-DOANH-THU-KY', M, [(RP, 'await doanhThuKy(doc, {', 'await doanhThuKy(query, {', 1)], r'✗ S3 '),
  ('BV-SAN-PHAM', M, [(RP, 'const products = await doc(', 'const products = await query(', 1)], r'✗ S3 '),
  ('BV-NHAN-VIEN', M, [(RP, 'const staffStats = await doc(', 'const staffStats = await query(', 1)], r'✗ S3 '),
  ('BV-NHAN-VIEN-HOAN', M, [(RP, 'const hoan = await doc(`SELECT o.created_by', 'const hoan = await query(`SELECT o.created_by', 1)], r'✗ S3 '),
  ('BV-CHIET-KHAU-TONG', M, [(RP, 'const [summary] = await doc(', 'const [summary] = await query(', 1)], r'✗ S3 '),
  ('BV-CHIET-KHAU-MA', M, [(RP, 'const byCode = await doc(', 'const byCode = await query(', 1)], r'✗ S3 '),
  ('BV-CHIET-KHAU-VOUCHER', M, [(RP, 'const byVoucher = await doc(', 'const byVoucher = await query(', 1)], r'✗ S3 '),
  ('BV-CHIET-KHAU-NGAY', M, [(RP, 'const byDate = await doc(', 'const byDate = await query(', 1)], r'✗ S3 '),
  ('BV-SO-SACH-HO', M, [(RP, "await doiSoat.soSach(tu, req.query.den || tu, ho && ho.id)", "await doiSoat.soSach(tu, req.query.den || tu)", 1)], r'✗ S3 '),
  ('BV-DOI-SOAT-HO', M, [(RP, 'tinHieu: bo.signal, theoHo: true })', 'tinHieu: bo.signal })', 1)], r'✗ (S3|S4) '),
  # ── Đối soát / Sổ sách (utils/doiSoat.js) ──
  ('BV-DS-TIEN-MAT', M, [(DS, "tienTheoSo(tu, den, 'cash', doc), tienTheoSo(tu, den, 'transfer', doc),\n    doc(", "tienTheoSo(tu, den, 'cash'), tienTheoSo(tu, den, 'transfer', doc),\n    doc(", 1)], r'✗ (S3|C3) '),
  ('BV-DS-CHUYEN-KHOAN', M, [(DS, "tienTheoSo(tu, den, 'cash', doc), tienTheoSo(tu, den, 'transfer', doc),\n    doc(", "tienTheoSo(tu, den, 'cash', doc), tienTheoSo(tu, den, 'transfer'),\n    doc(", 1)], r'✗ (S3|C3) '),
  ('BV-DS-NAP-VI', M, [(DS, "    doc(`SELECT COALESCE(SUM(amount), 0) AS n FROM pos_balance_transactions WHERE type = 'topup' AND DATE", "    chiDoc(`SELECT COALESCE(SUM(amount), 0) AS n FROM pos_balance_transactions WHERE type = 'topup' AND DATE", 1)], r'✗ S3 '),
  ('BV-DS-CHI-VI', M, [(DS, "    doc(`SELECT COALESCE(SUM(COALESCE(balance_amount, 0)", "    chiDoc(`SELECT COALESCE(SUM(COALESCE(balance_amount, 0)", 1)], r'✗ S3 '),
  ('BV-DS-GIAO', M, [(DS, 'await doiSoatGiao(doc, tu, den)', 'await doiSoatGiao(chiDoc, tu, den)', 1)], r'✗ S3 '),
  ('VS-DS-GIFT-THEO-HO', M, [(DS, 'await giftCard.soLieu(tu, den, chiDoc)', 'await giftCard.soLieu(tu, den, doc)', 1)], r'✗ D4 '),
  ('VS-DS-SAN-CHUYEN-THEO-HO', M, [(DS, "sanTuan(ho ? await buoc(l, 'san_ca_quan', () => donSanCaQuan(ky)) : kq.tien.don_san, chuyen)", 'sanTuan(kq.tien.don_san, chuyen)', 1)], r'✗ D5 '),
  ('BV-LECH-DON-SO', M, [(DS, 'đơn #(\\d+)/', 'zz(\\d+)/', 1)], r'✗ D2b '),
  ('BV-LECH-GOI-SO', M, [(DS, '/^gói #(\\d+)/, \'SELECT cp.id AS k, o', '/zz(\\d+)/, \'SELECT cp.id AS k, o', 1)], r'✗ D2b '),
  ('BV-LECH-SO-VI', M, [(DS, '/\\(sổ ví #(\\d+)\\)$/', '/zz(\\d+)/', 1)], r'✗ D2b '),
  ('VS-LECH-SO-VI-XET-SAU', M, [(DS, '/\\(sổ ví #(\\d+)\\)$/', '/^(?!.*đơn [A-Z]).*\\(sổ ví #(\\d+)\\)$/', 1)], r'✗ D2b '),
  ('VS-LECH-MA-DON-CUOI-CAU', M, [(DS, '/^(?:mã \\S+ đã dùng trên )?đơn (?:mua', '/.*đơn (?:mua', 1)], r'✗ D2b '),
  ('VS-LECH-MA-DON-KHONG-NEO', M, [(DS, '/^(?:mã \\S+ đã dùng trên )?đơn (?:mua', '/đơn (?:mua', 1)], r'✗ D2b '),
  ('VS-LECH-DON-SO-KHONG-NEO', M, [(DS, '/^(?:(?:phiếu bán|dòng mua thẻ|yêu cầu hoàn|sổ chương trình) #\\d+(?: của |: | \\())?đơn #', '/đơn #', 1)], r'✗ D2b '),
  ('VS-LECH-DON-SO-CHI-DAU-CAU', M, [(DS, '(?:(?:phiếu bán|dòng mua thẻ|yêu cầu hoàn|sổ chương trình) #\\d+(?: của |: | \\())?đơn #', 'đơn #', 1)], r'✗ D2b '),
  ('VS-LECH-GOI-KHONG-NEO', M, [(DS, '/^gói #(\\d+)/, \'SELECT cp.id AS k, o', '/gói #(\\d+)/, \'SELECT cp.id AS k, o', 1)], r'✗ D2b '),
  ('BV-LECH-PHIEN-CUOI-CAU', M, [(DS, '|\\(phiên #(?=\\d+\\)$)', '', 1)], r'✗ D2b '),
  ('VS-LECH-PHIEN-KHONG-NEO', M, [(DS, '/(?:^phiên #|\\(phiên #(?=\\d+\\)$))(', '/phiên #(', 1)], r'✗ D2b '),
  ('BV-LECH-PHIEN', M, [(DS, '/(?:^phiên #|', '/(?:^zz #|', 1)], r'✗ D2b '),
  ('BV-LECH-MUA-GOI-THE', M, [(DS, ')?đơn (?:mua gói |mua thẻ )?(', ')?đơn (', 1)], r'✗ D2b '),
  ('BV-LECH-PAYOS', M, [(DS, "ON p.ma_payos = s.ma_payos AND p.cach = 'payos' WHERE s.id\"", "ON p.ma_payos = s.ma_payos AND p.cach = 'zz' WHERE s.id\"", 1)], r'✗ D2c '),
  ('BV-LECH-TINGEE', M, [(DS, "FROM pos_payos_su_kien WHERE khoa LIKE 'tingee:%' AND", "FROM pos_payos_su_kien WHERE khoa LIKE 'zz:%' AND", 1)], r'✗ D2c '),
  ('VS-LECH-TINGEE-LUON-HO-1', M, [(DS, 'THEN CAST(SUBSTR(khoa, 10) AS INTEGER)', 'THEN 1', 1)], r'✗ D2c '),
  ('VS-LECH-TINGEE-TIN-LA', M, [(DS, " AND khoa NOT LIKE 'tingee:tin-la:%' AND id`", ' AND id`', 1)], r'✗ D2c '),
  ('VS-VI-THEO-HO-DANG-BAN', M, [(LO, '(bi, bang = \'pos_orders\') => `COALESCE((SELECT h.ho_id FROM ${bang} h WHERE h.id = ${bi}order_id), ${bi}ho_id, 1)`', '(bi) => `COALESCE(${bi}ho_id, 1)`', 1)], r'✗ (D2b|X1) '),
  ('BV-KENH-DONG-TRONG', M, [(KT, '  for (const d of (donVe || []).filter(coDong)) lay(d, kyCua(d.ngay));', '  ', 1)], r'✗ D6b '),
  ('BV-DS-LECH-GHI-HO', M, [(DS, "await buoc(l, 'gan_ho', () => ganHo(Object.values(dong).flat())); ", '', 1)], r'✗ D2 '),
  ('VS-DS-LECH-GHI-HO-DANG-BAN', M, [(DS, 'const id = Number(ho.get(k)) || 1;', 'const id = 1;', 1)], r'✗ D2 '),
  ('VS-DS-HOI-HO-NGOAI-LUOT', N, [(RP, 'tinHieu: bo.signal, theoHo: true })', 'tinHieu: bo.signal, theoHo: !!(await hoDangXem(csdl)) || true })', 1)], r'✗ B3 '),
  ('BV-SS-NAP', M, [(DS, 'tienNap(doc, tu, den),', 'tienNap(chiDoc, tu, den),', 1)], r'✗ (S3|S8) '),
  ('BV-SS-BAN', M, [(DS, '    doc(`SELECT COALESCE(SUM(o.total), 0) AS n, COALESCE(SUM(COALESCE(o.san_tra', '    chiDoc(`SELECT COALESCE(SUM(o.total), 0) AS n, COALESCE(SUM(COALESCE(o.san_tra', 1)], r'✗ S3 '),
  ('BV-SS-THUONG', M, [(DS, '    doc(`SELECT COALESCE(-SUM(thuong), 0) AS n', '    chiDoc(`SELECT COALESCE(-SUM(thuong), 0) AS n', 1)], r'✗ S3 '),
  # ── Kênh bán, gói ──
  ('BV-KENH-HO', M, [(KD, 'duLieu.donBaoCao({ query: doc }, kyTu', 'duLieu.donBaoCao(csdl, kyTu', 1)], r'✗ S3 '),
  ('VS-KENH-LECH-THEO-HO', M, [(KT, 'for (const d of (donVe || don).filter(vaoTien))', 'for (const d of don.filter(vaoTien))', 1)], r'✗ D6 '),
  ('BV-GOI-HO', M, [(PK, 'doc: kinhHo(query, ho && ho.id, [', 'doc: kinhHo(query, null, [', 1)], r'✗ S5 '),
  ('VS-GOI-CUA-KHACH-BI-GIAU', M, [(PK, 'phone ? { doc: query, kem: {} } : await docGoi()', 'await docGoi()', 1)], r'✗ S7 '),
  # ── màn Đơn (máy chủ) ──
  ('BV-DON-LOC-HO', M, [(OR, 'if (xem && !customer_phone) {', 'if (false) {', 1)], r'✗ O1 '),
  ('VS-DON-GIAU-BILL-CHUA-THU', M, [(OR, ' OR ${donQuay.sqlBillChoThu("o")}', '', 1)], r'✗ O2 '),
  ('VS-DON-GIAU-DON-CHO-LAM', M, [(OR, ' OR ${donQuay.sqlConViec("o")}', '', 1)], r'✗ O2 '),
  ('VS-DON-CHON-HO-VAN-LAN', M, [(OR, '${xem.chat ? "" : ` OR', '${false ? "" : ` OR', 1)], r'✗ O6 '),
  ('BV-DON-SO-DEM', M, [(OR, 'await kinhHo(query, xem && xem.id)(statsSql', 'await kinhHo(query, null)(statsSql', 1)], r'✗ O4 '),
  ('VS-DON-LICH-SU-KHACH', M, [(OR, 'if (xem && !customer_phone) {', 'if (xem) {', 1)], r'✗ O9 '),
  ('BV-CHO-THU-NHAN', M, [(MR, '    await ganTenHoKhac({ query }, dangBan, ds);\n', '', 1)], r'✗ O10 '),
  # ── Thuế ──
  ('BV-THUE-HO', M, [(TH, 'await doanhThuKy(doc, { tu, den, dang })', 'await doanhThuKy(q.query, { tu, den, dang })', 1)], r'✗ T1 '),
  ('BV-THUE-NAP', M, [(TH, 'await tienNap(doc, tu, den, dang)', 'await tienNap(q.query, tu, den, dang)', 1)], r'✗ (T3|T6) '),
  ('BV-THUE-GOI', M, [(TH, 'await donMuaGoi({ query: doc }', 'await donMuaGoi({ query: q.query }', 1)], r'✗ (T3|T6) '),
  ('VS-THUE-TINH-CA-TIEN-THUA', M, [(TH, 'so(r.cash) - so(r.lam_tron) - so(r.tien_thoi)', 'so(r.cash)', 1)], r'✗ T1 '),
  ('VS-THUE-KHONG-TRU-HOAN', M, [(TH, 'doanh_thu: so(r.revenue) - so(r.hoan_tra)', 'doanh_thu: so(r.revenue)', 1)], r'✗ T2 '),
  ('VS-NGUONG-TREN-80', M, [(TH, 'n * 100 >= NGUONG', 'n * 100 > NGUONG', 1)], r'✗ T8 '),
  ('VS-NGUONG-VUOT-KHI-BANG', M, [(TH, "n > NGUONG_DOANH_THU_NAM ? 'vuot'", "n >= NGUONG_DOANH_THU_NAM ? 'vuot'", 1)], r'✗ T8 '),
  ('VS-NGUONG-LAM-TRON-LEN', M, [(TH, 'Math.floor((n * 1000)', 'Math.round((n * 1000)', 1)], r'✗ T8 '),
  ('BV-EXCEL-HO', M, [(TH, "await doanhThuKy(doc, { tu: ky.tu", "await doanhThuKy(q.query, { tu: ky.tu", 1)], r'✗ T13 '),
  ('VS-EXCEL-TOI-HET-THANG', M, [(TH, '(nay < ky.den ? nay : ky.den)', 'ky.den', 1)], r'✗ T15 '),
  ('BV-THUE-QUYEN', M, [(RP, "router.get('/thue', authenticate, checkPermission('view_reports'),", "router.get('/thue', authenticate,", 1)], r'✗ T10 '),
  ('BV-EXCEL-QUYEN', M, [(RP, "router.get('/thue/xuat', authenticate, checkPermission('view_reports'),", "router.get('/thue/xuat', authenticate,", 1)], r'✗ T10 '),
  ('BV-EXCEL-THANG-SAI', M, [(TH, " || thang > nay.slice(0, 7)", '', 1)], r'✗ T11 '),
  # ── đếm két ──
  ('VS-KET-DEM-MOI-VAN-DOAN', M, [(KE, 'coChon = coChon || !!g.lan_dem;', 'coChon = false;', 1)], r'✗ Q1 '),
  ('VS-KET-SUA-NHU-DEM-MOI', M, [(KE, "o = g.lan_dem === 'sua' && lanTruoc ? lanTruoc.o : ganNhat;", 'o = ganNhat;', 1)], r'✗ Q2 '),
  ('BV-KET-SUA-CHOT-LAN-TRUOC', M, [(KE, "g.lan_dem === 'sua' && truoc.has(g.ky) ? truoc.get(g.ky) : chotCua(g, moc)", 'chotCua(g, moc)', 1)], r'✗ (Q2|Q3) '),
  ('BV-KET-SUA-TRUOC-KHI-RUT', M, [(KE, "(k.dem.lan_dem === 'sua' ? k.dem.chot : k.dem.luc)", 'k.dem.luc', 1)], r'✗ Q11 '),
  ('BV-KET-SUA-DUNG-LAN', M, [(DS, 'sua ? `WHERE ? = (SELECT', 'sua ? `WHERE ? IS NOT (SELECT', 1)], r'✗ (Q2|Q7) '),
  ('BV-KET-CHU-LA', M, [(DS, "if (![undefined, null, 'sua', 'moi'].includes(b.lan_dem)) throw", 'if (false) throw', 1)], r'✗ Q7 '),
  ('VS-KET-DIEN-DONG-CU', M, [('server/nang_cap/122_ket_lan_dem.js', "'lan_dem TEXT'", "\"lan_dem TEXT DEFAULT 'moi'\"", 1), (DS, 'lanDem = b.lan_dem || null;', "lanDem = b.lan_dem || 'moi';", 1)], r'✗ Q9 '),
  # ── màn hình ──
  ('BV-MAN-DOI-HO', U, [(HQ, 'if (cu !== null && moi !== null && cu !== moi) ngheDoi', 'if (false) ngheDoi', 1)], r'✗ H2 '),
  ('VS-MAN-TAI-MOI-NHIP', U, [(HQ, 'if (cu !== null && moi !== null && cu !== moi) ngheDoi', 'if (moi !== null) ngheDoi', 1)], r'✗ H1 '),
  ('VS-MAN-TAI-KHI-VE-MOT-HO', U, [(HQ, 'if (cu !== null && moi !== null && cu !== moi) ngheDoi', 'if (cu !== null && cu !== moi) ngheDoi', 1)], r'✗ H3 '),
  ('BV-HAI-NUT-DEM', U, [(KM, 'lanTruoc={k.mot_khay === false ? k.lich_su[0] : null}', 'lanTruoc={null}', 1)], r'✗ Q1 '),
  ('VS-NUT-SUA-GUI-MOI', U, [(KM, "{ lan_dem: 'sua', sua_lan: k.lich_su[0].id }", "{ lan_dem: 'moi' }", 1)], r'✗ Q3 '),
  ('BV-NUT-SUA-NOI-LAN-NAO', U, [(KM, ", sua_lan: k.lich_su[0].id }", ' }', 1)], r'✗ Q3 '),
  ('VS-HAI-NUT-NGAY-MOT-KHAY', U, [(KM, 'lanTruoc={k.mot_khay === false ?', 'lanTruoc={true ?', 1)], r'✗ Q7 '),
  ('BV-MAN-DS-CA-QUAN', U, [('client/src/components/NhanHo.jsx', "(ho ? ' (cả quán)' : '')", "''", 1)], r'✗ D2 '),
  ('VS-MAN-CA-QUAN-KHI-MOT-HO', U, [('client/src/components/NhanHo.jsx', "(ho ? ' (cả quán)' : '')", "' (cả quán)'", 1)], r'✗ D5 '),
  ('BV-MAN-DS-LECH-HO', U, [(MD, "{kq.ho && <small", '{false && <small', 1)], r'✗ D3 '),
  ('BV-MAN-DS-VE-MUON', U, [(MD, 'if (l !== luot.current) return;', '', 1)], r'✗ D9 '),
  ('VS-MAN-DS-MO-NUT-SOM', U, [(MD, 'if (l === luot.current) datDangChay(v);', 'datDangChay(v);', 1)], r'✗ D13 '),
  ('VS-MAN-DS-BAO-LOI-CU', U, [(MD, "if (l === luot.current) setLoi(e.code", "setLoi(e.code", 1)], r'✗ D13 '),
  ('BV-MAN-DS-GIU-O', U, [(MD, 'if (giuO && ky === kyO.current) return;', '', 1)], r'✗ D8 '),
  ('VS-MAN-DS-GIU-O-KY-KHAC', U, [(MD, 'if (giuO && ky === kyO.current) return;', 'if (giuO) return;', 1)], r'✗ D11 '),
  ('VS-MAN-DS-GIU-O-MOI-LUC', U, [(MD, 'if (giuO && ky === kyO.current) return;', 'if (kq) return;', 1)], r'✗ D8b '),
  ('VS-MAN-DS-GIU-O-THEO-DANG-CHAY', U, [(MD, 'chay(kieu, ngay, true);', 'chay(kieu, ngay, !dangChay);', 1)], r'✗ D12 '),
  ('VS-MAN-DS-GIU-O-QUEN-NHO-KY', U, [(MD, 'kyO.current = ky;', '', 1)], r'✗ D8 '),
  ('VS-MAN-KENH-BAO-LOI-CU', U, [(BK, 'catch (e) { if (l === luot.current) {', 'catch (e) { {', 1)], r'✗ D14 '),
  ('VS-MAN-BAO-CAO-BAO-LOI-CU', U, [(MR2, 'if (l === luot.current) { ve(null);', '{ ve(null);', 1)], r'✗ B5 '),
  ('VS-MAN-BAO-CAO-HET-TAI-SOM', U, [(MR2, 'if (l === luot.current) setLoading(false);', 'setLoading(false);', 1)], r'✗ B5 '),
  ('BV-MAN-DON-VE-MUON', U, [(MO, "if (!conXem()) return;\n      setOrders", 'setOrders', 1)], r'✗ O9b '),
  ('VS-MAN-DON-BAO-LOI-CU', U, [(MO, "if (!conXem()) return;\n      setLoiTai", 'setLoiTai', 1)], r'✗ O9 '),
  ('VS-MAN-DON-HET-TAI-SOM', U, [(MO, 'if (conXem()) setLoading(false);', 'setLoading(false);', 1)], r'✗ O9 '),
  ('VS-MAN-DON-DEM-LUOT', U, [(MO, 'const conXem = () => khoaXem === dangXem.current;', 'const l = (dangXem.n = (dangXem.n || 0) + 1); const conXem = () => l === dangXem.n;', 1)], r'✗ O12 '),
  ('VS-MAN-DON-TAI-THEO-LUC-BAM', U, [(MO, 'banTai.current(im)', 'taiDon(im)', 1)], r'✗ O14b? '),
  ('VS-MAN-DON-KHOA-THIEU-NGAY', U, [(MO, '`${dateFrom}|${dateTo}|${xemHo.ho}', '`${xemHo.ho}', 1)], r'✗ O13 '),
  ('VS-MAN-DON-KHOA-THIEU-HO-CHON', U, [(MO, '|${xemHo.ho}|${doiHo}`', '|${doiHo}`', 1)], r'✗ O13b '),
  ('VS-MAN-DON-KHOA-THIEU-HO', U, [(MO, '|${xemHo.ho}|${doiHo}`', '|${xemHo.ho}`', 1)], r'✗ O9b? '),
  ('BV-MAN-KENH-VE-MUON', U, [(BK, 'if (l === luot.current) { setKq(r);', '{ setKq(r);', 1)], r'✗ D10 '),
  ('BV-MAN-BAO-CAO-VE-MUON', U, [(MR2, 'if (l === luot.current) ve(data);', 've(data);', 1)], r'✗ B4 '),
  ('BV-MAN-DS-DOI-HO', U, [(MD, 'if (doiHo) chay(kieu, ngay, true);', 'void doiHo;', 1)], r'✗ D4 '),
  ('BV-MAN-SO-SACH-CA-QUAN', U, [(SS, '{caQuan(kq.ho)}', '', 1)], r'✗ D6 '),
  ('BV-MAN-KENH-CA-QUAN', U, [(BK, 'd.ve_ca_quan !== undefined &&', 'false &&', 1)], r'✗ D7 '),
  # ── ghép main 28.12 (BAOCAO-KHOANG-1 + COMBO-1d) ──
  ('BV-KHOANG-THUC-THU', M, [(RP, 'doiSoat.soSach(tu, den, ho && ho.id)', 'doiSoat.soSach(tu, den, tu === den ? ho && ho.id : null)', 1)], r'✗ S3 .*ngay_khoang'),
  ('BV-KHOANG-TONG-DON', M, [(RP, 'const [orderStats] = await doc(', 'const [orderStats] = await (motNgay ? doc : query)(', 1)], r'✗ S3 .*ngay_khoang'),
  ('BV-KHOANG-HOAN', M, [(RP, 'const hoanTra = await doc(', 'const hoanTra = await (motNgay ? doc : query)(', 1)], r'✗ S3 .*ngay_khoang'),
  ('BV-SAN-GHI-HO', U, [(BS, '<SoCuaHo ho={kq?.ho} />', '', 1)], r'✗ D15 '),
  ('BV-SAN-DOI-HO', U, [(BS, '[ky, kenh.id, doiHo]', '[ky, kenh.id]', 1)], r'✗ D15 '),
  ('BV-SAN-CA-QUAN', U, [(BS, 'd.ve_ca_quan !== undefined &&', 'false &&', 1)], r'✗ D15 '),
  ('VS-SAN-CA-QUAN-MOT-HO', U, [(BS, '{caQuan(kq.ho)}', ' (cả quán)', 1)], r'✗ D16 '),
  ('BV-GOI-HONG-SAP', U, [(MR2, 'if (data?.success)', 'if (data.success)', 1)], r'✗ B6r '),
  ('BV-TAB-THUE-LINK', U, [(MR2, "'kenh', 'thue'].includes", "'kenh'].includes", 1)], r'✗ T1 '),
  ('VS-THANH-DO-SAI-DAI', U, [(BT, 'Math.min(100, d.phan_tram)', 'Math.min(100, d.phan_tram / 2)', 1)], r'✗ T2 '),
  ('BV-NHAC-NGUONG', U, [(BT, '{nhac && <div role="alert"', '{false && <div role="alert"', 1)], r'✗ T8 '),
  ('BV-XAC-NHAN-KE-TOAN', U, [(BT, ' — chủ quán xác nhận với kế toán', '', 1)], r'✗ T3 '),
  ('VS-EXCEL-LUON-THANG-NAY', U, [(BT, 'reportsApi.xuatThue(thang)', 'reportsApi.xuatThue(thangNay)', 1)], r'✗ T7 '),
  ('BV-MAN-DON-NHAN-HO', U, [(DD, '!loading && hoKia.map', '!loading && [].map', 1)], r'✗ O1 '),
  ('VS-MAN-DON-CONG-CA-HO-KIA', U, [(DD, 'const cuaHo = (d) => !!xemHo || !d.ten_ho_khac;', 'const cuaHo = () => true;', 1)], r'✗ O2 '),
  ('VS-MAN-DON-CHON-HO-DEM-0', U, [(DD, '!!xemHo || !d.ten_ho_khac', '!d.ten_ho_khac', 1)], r'✗ O4 '),
  ('BV-MAN-DON-TACH-KHU', U, [(DD, 'ds = locDuoc.filter(cuaHo);', 'ds = locDuoc;', 1)], r'✗ O1 '),
  ('BV-MAN-DON-TIEN-HO-NAO', U, [(DD, 'không vào số của {tenDai(ho?.dangBan?.ten)}.', '', 1)], r'✗ O1 '),
  ('VS-MAN-DON-NOI-THUA', U, [(DD, 'tim && !hoKia.length && <div>', 'tim && <div>', 1)], r'✗ O7b '),
  ('BV-MAN-DON-GUI-HO', U, [(MO, '      if (xemHo.ho) params.ho = xemHo.ho;\n', '', 1)], r'✗ O4 '),
  ('BV-MAN-DON-DOI-HO', U, [(MO, "if (doiHo) setXemHo({ ho: '' });", 'void doiHo;', 1)], r'✗ O5 '),
  ('BV-MAN-DON-HO-KHAC-CAU', U, [(DD, '{ho && !xemHo && tim && !hoKia.length && <div>', '{false && <div>', 1)], r'✗ O7 '),
  ('BV-MAN-BAO-CAO-HO', U, [(MR2, 'ho={{ daily: report?.ho, discount', 'ho={{ discount', 1)], r'✗ B1 '),
  ('BV-MAN-BAO-CAO-DOI-HO', U, [(MR2, 'goiLoc, sdtLoc, doiHo]', 'goiLoc, sdtLoc]', 1)], r'✗ B1 '),
]


def ban_sao(thay):
  """Chép server/ + client/src/ + bài thử ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_donvi1c_')
  shutil.copytree(os.path.join(GOC, 'server'), os.path.join(tmp, 'server'), ignore=shutil.ignore_patterns('node_modules'))
  shutil.copytree(os.path.join(GOC, 'client', 'src'), os.path.join(tmp, 'client', 'src'))
  shutil.copytree(os.path.join(GOC, 'cong_cu', 'gia_lap'), os.path.join(tmp, 'cong_cu', 'gia_lap'))
  for f in CHEP:
    shutil.copyfile(os.path.join(GOC, f), os.path.join(tmp, f))
  os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules'))
  os.symlink(os.path.join(GOC, 'client', 'node_modules'), os.path.join(tmp, 'client', 'node_modules'))
  for f, goc, moi, n in thay:
    p = os.path.join(tmp, f)
    if not os.path.realpath(p).startswith(os.path.realpath(tmp) + os.sep):
      return tmp, f'{f}: đích ghi nằm NGOÀI thư mục tạm'   # K5
    s = open(p, encoding='utf-8').read()
    if s.count(goc) != n:
      return tmp, f'{f}: khớp {s.count(goc)} lần, cần {n}: {goc[:70]}'
    open(p, 'w', encoding='utf-8').write(s.replace(goc, moi))
  return tmp, None


def chay_bai(tmp, bai):
  r = subprocess.run(['node', os.path.join(tmp, bai)], cwd=tmp, capture_output=True, text=True, timeout=300)
  return r.returncode, re.sub(r'\x1b\[[0-9;]*m', '', (r.stdout or '') + (r.stderr or ''))


def chay(ten, bai, thay, mau):
  tmp, loi = ban_sao(thay)
  try:
    if loi:
      return ten, 'HỎNG', loi
    ma, ra = chay_bai(tmp, bai)
    hong = [l.strip() for l in ra.splitlines() if '✗' in l]
    if not re.search(r'\d+ đạt · \d+ hỏng', ra) or 'Bài thử sập' in ra:
      return ten, 'LẠC', 'bài sập: ' + (hong[-1] if hong else ra.strip()[-160:])
    if ma == 0:
      return ten, 'SỐNG', 'bài xanh trọn'
    khop = [l for l in hong if re.search(mau, l)]
    return (ten, 'BẮT', khop[0][:140]) if khop else (ten, 'LẠC', f'đỏ nhưng không khớp {mau}: ' + ' | '.join(h[:60] for h in hong[:4]))
  except subprocess.TimeoutExpired:
    return ten, 'LẠC', 'quá hạn 300 s'
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


def doi_chung(bai):
  tmp, _ = ban_sao([])
  try:
    ma, ra = chay_bai(tmp, bai)
    m = re.search(r'(\d+) đạt · (\d+) hỏng', ra)
    return ma == 0 and m is not None and m.group(2) == '0', (m.group(0) if m else ra[-160:]) + ''.join(' | ' + l.strip()[:140] for l in ra.splitlines() if '✗' in l)
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


if __name__ == '__main__':
  if '--help' in sys.argv or '-h' in sys.argv:
    print(__doc__); sys.exit(0)
  chon = [a for a in sys.argv[1:] if not a.startswith('--')]
  if '--liet-ke' in sys.argv:
    for t, *_ in DOT_BIEN: print(t)
    sys.exit(0)
  ds = [d for d in DOT_BIEN if not chon or d[0] in chon]
  if chon and len(ds) != len(chon):
    sys.exit('tên không có trong danh sách: ' + ', '.join(set(chon) - {d[0] for d in ds}))
  for bai in CHEP:
    if not any(d[1] == bai for d in ds): continue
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
