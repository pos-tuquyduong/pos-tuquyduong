#!/usr/bin/env python3
"""KHACH-TQ-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/KHACH-TQ-1/dot_bien.py [tên...]      (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/KHACH-TQ-1/dot_bien.py --phan 1/3    (chạy phần 1 trong 3 phần)
    python3 viec/KHACH-TQ-1/dot_bien.py --liet-ke     (chỉ in danh sách)

Khuôn viec/THONG-BAO-KM-2/dot_bien.py: chép server/ + client/src ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink; đích ghi kiểm realpath
nằm trong thư mục tạm, K5), thay chuỗi (mỗi chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy cong_cu/thu_KHACHTQ1.js
`--may-chu <bản sao>/server --src <bản sao>/client/src`. BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập / đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG.
Không đụng server/ thật.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
IDX, TIEN, TINH, DL, DUONG = 'server/index.js', 'server/khach/tien.js', 'server/khach/tinh.js', 'server/khach/duLieu.js', 'server/khach/duong.js'
V2, V1, DOC = 'server/routes/customers-v2.js', 'server/routes/customers.js', 'server/utils/docKhach.js'
GOI, NHOM, TBDL, TBDG, GUI = 'server/thong_bao/loiGoi.js', 'server/thong_bao/nhomKhach.js', 'server/thong_bao/duLieu.js', 'server/thong_bao/duong.js', 'server/thong_bao/gui.js'
KT, KD, KS, KC = 'client/src/pages/Khach/tinh.js', 'client/src/pages/Khach/DanhSach.jsx', 'client/src/pages/Khach/SoanTin.jsx', 'client/src/pages/Customers.jsx'
BH, TK, BHT = 'client/src/pages/BanHang/BanHangMoi.jsx', 'client/src/pages/BanHang/ThanhKhach.jsx', 'client/src/pages/BanHang/tinh.js'

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── D · không lộ tiền ──
  ('BV-TIEN-V2-DS', [(V2, 'await theoQuyen(req.user, await docKhach());', 'await docKhach();', 1)], r'✗ D1 '),
  ('BV-TIEN-V2-TIM', [(V2, 'await theoQuyen(req.user, await docKhach({ dangKy: "tat_ca", sdt: khop }))', 'await docKhach({ dangKy: "tat_ca", sdt: khop })', 1)], r'✗ D2 '),
  ('BV-TIEN-V1-DS', [(V1, 'customers: await theoQuyen(req.user, customers),', 'customers,', 1)], r'✗ D3 '),
  ('BV-TIEN-V1-TIM', [(V1, 'res.json(await theoQuyen(req.user, customers));', 'res.json(customers);', 1)], r'✗ D4 '),
  ('BV-TIEN-V1-STATS', [(V1, 'const [stats] = await theoQuyen(req.user, statsResult);', 'const [stats] = statsResult;', 1)], r'✗ D5 '),
  ('BV-TIEN-V1-CON', [(V1, 'res.json(await theoQuyen(req.user, children));', 'res.json(children);', 1)], r'✗ D6 '),
  ('BV-TIEN-DS-MOI', [(DUONG, '? Number(req.query.tu) : 0 }, getNow(), xem);', '? Number(req.query.tu) : 0 }, getNow(), true);', 1)], r'✗ D7 '),
  ('BV-TIEN-TONG-QUAN', [(DUONG, 'getNow(), await xemTien(req.user)))', 'getNow(), true))', 1)], r'✗ D7b '),
  ('BV-TIEN-MOI-VI', [(IDX, "congMoiVi, walletsRoutes", 'walletsRoutes', 1)], r'✗ D8 '),
  ('VS-CONG-KHOP-DUONG-KHAC', [(IDX, "app.use('/api/pos/wallets', congMoiVi, walletsRoutes);", "const _a = require('./middleware/auth'); app.get('/api/pos/wallets', _a.authenticate, _a.checkPermission('view_reports')); app.use('/api/pos/wallets', walletsRoutes);", 1)], r'✗ D8b '),
  ('VS-TIEN-CHI-BO-BALANCE', [(TIEN, "['balance', 'total_topup', 'total_spent', 'parent_balance', 'total_balance', 'total_debt', 'current_balance']", "['balance']", 1)], r'✗ D[1-7]b? '),
  ('VS-TIEN-CHAN-CA-MOT-KHACH', [(V2, 'sdt: [phone] }))[0] || null;', "sdt: [phone] })).map((c) => ({ ...c, balance: undefined }))[0] || null;", 1)], r'✗ D9 '),
  ('VS-TIEN-AN-CA-CHU', [(TIEN, '((await xemTien(user)) ? ds : boTien(ds))', 'boTien(ds)', 1)], r'✗ D10 '),
  ('BV-NHOM-VI-CAN-QUYEN', [(DUONG, 'if (canTien(nhom) && !xem)', 'if (false)', 1)], r'✗ D11 '),
  ('BV-CUA-MOI-DANG-NHAP', [(DUONG, 'router.use(authenticate);', 'router.use((req, res, next) => { req.user = { role: "staff" }; next(); });', 1)], r'✗ D12 '),
  ('BV-HOAN-TIEN-LO-VI', [(IDX, "congHoan, refundRoutes", 'refundRoutes', 1)], r'✗ D7c '),
  ('VS-TONG-VI-TRU-AM', [(DL, '})) WHERE du > 0`, [luc])', '}))`, [luc])', 1)], r'✗ O'),
  # ── T · tổng quan ──
  ('VS-TUAN-SO-CA-TUAN', [(DL, 'nay, truoc, congNgay(luc, -7), tuan[0]]', 'nay, truoc, nay, tuan[0]]', 1)], r'✗ T1 '),
  ('VS-GHE-DEM-DON-HUY', [(NHOM, "const DON_GHE = (a) => `${a}.status <> 'cancelled'`;", "const DON_GHE = (a) => `${a}.status <> ''`;", 1)], r'✗ T1 '),
  ('VS-TUAN-TU-CHU-NHAT', [(TINH, '-((thu + 6) % 7)', '-thu', 1)], r'✗ T2 '),
  ('VS-CHIEU-NGUOC', [(TINH, "nay > truoc ? 'len' : nay < truoc ? 'xuong'", "nay > truoc ? 'xuong' : nay < truoc ? 'len'", 1)], r'✗ T1 '),
  ('BV-CHUA-DU-SO', [(TINH, 'mau < MAU_IT_NHAT ? null : ', 'mau < 1 ? null : ', 1)], r'✗ T6 '),
  ('BV-QUAN-MOI-MO', [(TINH, "!duSo ? 'chua_du' : ", '', 1)], r'✗ T5 '),
  ('VS-QUAY-LAI-CUNG-NGAY', [(DL, 'AND substr(o.created_at, 1, 10) > d.dau', 'AND substr(o.created_at, 1, 10) >= d.dau', 1)], r'✗ T7 '),
  # ── O · sáu ô ──
  ('VS-RUOT-DEM-DON', [(NHOM, 'HAVING COUNT(DISTINCT substr(o.created_at, 1, 10)) >= ?', 'HAVING COUNT(*) >= ?', 1)], r'✗ O1 '),
  ('VS-RUOT-61-NGAY', [(NHOM, 'tinh.congNgay(luc, 1 - H.KHACH_RUOT.trong)', 'tinh.congNgay(luc, -H.KHACH_RUOT.trong)', 1)], r'✗ O1 '),
  ('BV-NHAN-HET-HAN', [(DL, "(isTierUsable(hang[c.phone].status) ? '' : ' (hết hạn)')", "''", 1)], r'✗ O3b '),
  ('VS-DANG-KY-TRANG-LAP', [(DL, 'dkCho.slice(Math.max(0, tu - tongKhach), Math.max(0, tu + tinh.TRANG - tongKhach))', 'dkCho.slice(0, tinh.TRANG)', 1)], r'✗ M6 '),
  ('VS-SINH-NHAT-6-NGAY', [(NHOM, 'con <= soNgay; con++', 'con < soNgay || con === 0; con++', 1)], r'✗ O2 '),
  ('BV-SINH-29-02', [(NHOM, "    if (md === '02-28' && tinh.congNgay(luc, con + 1).slice(5, 10) !== '02-29') ra.push({ md: '02-29', con });\n", '', 1)], r'✗ O9 '),
  ('VS-THE-SAP-HET-CA-HET', [(NHOM, "m.status === 'expiring_soon'", "m.status !== 'active'", 1)], r'✗ O3 '),
  ('VS-VI-CA-QUA-HET-HAN', [(NHOM, 'WHERE ${SO_DU_DUNG} > 0)`, ts: [luc] }', 'WHERE balance > 0)`, ts: [] }', 1)], r'✗ O4 '),
  ('BV-KHACH-DA-XOA', [(DL, """const CON = "c.phone NOT LIKE 'XOA-%'";""", """const CON = "1 = 1";""", 1)], r'✗ O(2|10) '),
  ('VS-TRANG-LECH', [(DL, '...dk.ts, tinh.TRANG, tu]', '...dk.ts, tinh.TRANG, tu ? tu + 1 : 0]', 1)], r'✗ O10 '),
  ('VS-NHOM-LA-TAT-CA', [(DL, '  if (!dk) return null;', "  if (!dk) dk = { sql: '1 = 1', ts: [] };", 1)], r'✗ O12 '),
  # ── M · tìm ──
  ('BV-TIM-KHONG-DAU', [(DOC, ' || (!coDau && tenKhongDau(ten).includes(s))', '', 1)], r'✗ M1 '),
  ('VS-TIM-CO-DAU-BO-DAU', [(DOC, '(!coDau && tenKhongDau(ten).includes(s))', 'tenKhongDau(ten).includes(tenKhongDau(s))', 1)], r'✗ M2 '),
  ('BV-TIM-SO-CACH', [(DOC, "? s.replace(/\\D/g, '') : s;", '? s : s;', 1)], r'✗ M3 '),
  ('BV-TIM-84', [(DOC, "  if (/^84\\d{9,}$/.test(so)) so = '0' + so.slice(2);\n", '', 1)], r'✗ M3b '),
  # ── N · tin mang tên ──
  ('BV-GUI-THAY-TEN', [(GUI, 'const chu = goi.coTen(t.noi_dung) ?', 'const chu = false ?', 1)], r'✗ N3'),
  ('VS-TEN-THAY-CHUOI', [(GOI, '(coTen(chu) ? `${goiKhach(kh)} ${loiViet(chu)}` : chu)', '(coTen(chu) ? chu.replace(H.LOI_GOI.dau, goiKhach(kh)) : chu)', 1)], r'✗ N3\.8 '),
  ('BV-TEN-MAC-DINH', [(GOI, ' || TEN_MAC_DINH.has(ten.toLowerCase())', '', 1)], r'✗ N3\.5 '),
  ('BV-XUNG-HO-SAN', [(GOI, "const daCo = ten.includes(' ') &&", 'const daCo = false &&', 1)], r'✗ N3\.6 '),
  ('BV-TEN-DAI', [(GOI, 'if (demKyTu(goi) <= H.LOI_GOI.toi_da) return goi;', 'return goi;', 1)], r'✗ N3\.7 '),
  ('BV-CHI-NGUOI-NHAN', [(GUI, "${goi.coTen(t.noi_dung) ? ' WHERE co_may' : ''}", '', 1)], r'✗ N4 '),
  ('BV-HOP-THAY-TEN', [(TBDL, '...km.map((t) => raHop(t, khach))', '...km.map((t) => raHop(t, null))', 1)], r'✗ N5 '),
  ('BV-GUI-HAI-LAN', [(TBDL, 'goi.coTen(nd.noi_dung) ? 1 : 0, ...tsTrung', '0, ...tsTrung', 1)], r'✗ N2 '),
  ('VS-CHAN-LAP-TIN-THUONG', [(TBDL, 'goi.coTen(nd.noi_dung) ? 1 : 0, ...tsTrung', '1, ...tsTrung', 1)], r'✗ N17 '),
  ('BV-CONG-TAC-TAT', [(TBDL, 'if (goi.coTen(nd.noi_dung) && !cd.bat)', 'if (false)', 1)], r'✗ N11 '),
  ('BV-NHOM-VI-GUI', [(TBDG, "router.post('/tin', boc('tao', async (req, res) => {\n  if (await thieuQuyenTien(req, res, req.body?.gui_cho)) return undefined;", "router.post('/tin', boc('tao', async (req, res) => {", 1)], r'✗ N13 '),
  ('BV-NHOM-CHI-XEM', [(TBDL, '!nhom.guiDuoc(b.gui_cho) || ', '', 1)], r'✗ N14 '),
  ('BV-LOI-DAI', [(TBDL, 'if (goi.coTen(noiDung) && !tinh.kiemChu(goi.loiViet(noiDung), H.LOI_GOI.loi_toi_da))', 'if (false)', 1)], r'✗ N1[56] '),
  # mở lại tin một khách / nhóm tiền ví ở màn Thông báo (lỗi soát 1.3)
  ('VS-MA-KHACH-THAY-CHU', [(TBDL, "const cheNhom = (xemTien) => (t) => (xemTien || !nhom.canTien(t.gui_cho) ?", "const cheNhom = (xemTien) => (t) => (!/^(khach_|co_tien_vi)/.test(t.gui_cho) ?", 1)], r'✗ N19 '),
  ('BV-MUC-MOT-KHACH', [(TBDG, ', ...await duLieu.nhomMotKhach(csdl)]', ']', 1)], r'✗ N19 '),
  ('VS-NHOM-VI-GIAU-CHU', [(TBDG, 'nhom.dsNhom(csdl, await xemTien(req.user))', 'nhom.dsNhom(csdl)', 1)], r'✗ N19 '),
  ('BV-NHOM-VI-LO-O-GUI', [(NHOM, '&& (xemTien || !n.canTien)', '', 1)], r'✗ N20 '),
  ('BV-NHOM-VI-LO-MA', [(TBDL, '!nhom.canTien(t.gui_cho) ? t :', 'true ? t :', 1)], r'✗ N20 '),
  # nhóm chỉ gửi trong ngày (lỗi soát 1.2)
  ('BV-SINH-NHAT-QUA-DEM', [(NHOM, "khongSo: true, trongNgay: true,", 'khongSo: true,', 1)], r'✗ N21 '),
  ('VS-CHI-CHAN-HEN-NGAY-KHAC', [(TBDL, 'if (nhom.trongNgay(b.gui_cho) && !cungNgay(tinh.hetGioYen(luc, cd), luc))', 'if (false)', 1)], r'✗ N21 '),
  ('VS-CHI-CHAN-GIO-YEN', [(TBDL, 'if (nhom.trongNgay(b.gui_cho) && !cungNgay(hen, luc))', 'if (false)', 1)], r'✗ N21 '),
  ('BV-LO-QUA-NGAY', [(GUI, '  if (quaNgay(t, guiLuc)) return loGio(t, H.LO_QUA_NGAY);\n', '', 1)], r'✗ N22 '),
  ('VS-QUA-NGAY-CHI-LUC-NHIP', [(GUI, 'if (quaNgay(t, guiLuc))', 'if (quaNgay(t, luc))', 1)], r'✗ N22 '),
  ('BV-GUI-NOT-QUA-NGAY', [(GUI, " : quaNgay(t, bay) ? H.LO_QUA_NGAY : null", ' : null', 1)], r'✗ N22b '),
  ('VS-QUA-NGAY-MOI-NHOM', [(GUI, 'nhom.trongNgay(t.gui_cho) && bay.slice', 'bay.slice', 1)], r'✗ N22b? '),
  ('BV-CAU-TRUNG-DANG-HEN', [(TBDL, "cu.trang_thai === 'hen' ? `Lời này", "false ? `Lời này", 1)], r'✗ N23 '),
  ('BV-CAU-TRUNG', [(TBDL, "canh_bao: [{ ma: 'trung', chu }]", 'canh_bao: []', 1)], r'✗ N(6|23) '),
  ('BV-BAO-CAO-LO-MA', [(TBDL, 'tin: cheNhom(xemTien)(tin), may,', 'tin, may,', 1)], r'✗ N20 '),
  ('VS-BAO-CAO-CHE-CA-CHU', [(TBDG, 'duLieu.baoCao(csdl, idCua(req), await xemTien(req.user))', 'duLieu.baoCao(csdl, idCua(req))', 1)], r'✗ N20 '),
  ('VS-TRUNG-THEO-NGAY-TAO', [(TBDL, 'substr(hen_luc, 1, 10) = ? AND trang_thai IN', 'substr(tao_luc, 1, 10) = ? AND trang_thai IN', 1)], r'✗ N23 '),
  # ── G · bán hàng bằng ví ──
  ('BV-CHON-DOC-VI', [(BH, '    if (c.balance == null) docVi(c, luot);\n', '', 1)], r'✗ G1 '),
  ('BV-VI-NGUOI-THAN', [(BH, 'balance: moi.balance, parent_balance: moi.parent_balance } : k', 'balance: moi.balance } : k', 1)], r'✗ G1 '),
  ('BV-DOI-KENH-CON-KHACH', [(BH, '    luotKhach.current++;                                   // KHACH-TQ-1', '    // KHACH-TQ-1', 1), (BH, 'if (luotKhach.current !== luot) return;\n      if (c.khoa)', 'if (c.khoa)', 1)], r'✗ G2c '),
  ('BV-DON-MOI-KHONG-TANG-LUOT', [(BH, '    luotKhach.current++;                                   // KHACH-TQ-1', '    // KHACH-TQ-1', 1)], r'✗ G2c '),
  ('BV-CHON-SAN-CHEN-NGANG', [(BH, 'if (luotKhach.current !== luot) return;\n      if (c.khoa)', 'if (c.khoa)', 1)], r'✗ G2c '),
  # lỗi soát 1.1 đưa trở lại: đọc ví xong mới gắn, gắn vào bất cứ đơn nào đang mở
  ('VS-GAN-SAU-KHI-DOC', [(BH, 'if (luotKhach.current === luot) ganVi({ ...moi, phone: c.phone });', 'setKhach({ ...c, ...moi });', 1)], r'✗ G2b? '),
  ('VS-DOC-VI-HONG-GAN-THIEU', [(BH, '    boKhach(); setLoi(`Chưa đọc được tài khoản', '    ganVi({ phone: c.phone, balance: 0, parent_balance: 0 }); setLoi(`Chưa đọc được tài khoản', 1)], r'✗ G3 '),
  ('BV-VI-HONG-MUON-BO-KHACH', [(BH, '    if (luotKhach.current !== luot) return;\n    if (e.status === 404)', '    if (e.status === 404)', 1)], r'✗ G3a '),
  ('BV-CHON-SAN-HONG-MUON', [(BH, 'if (luotKhach.current === luot) setLoi(\'Chưa mở được', 'setLoi(\'Chưa mở được', 1)], r'✗ G3a '),
  ('BV-DONG-QUET-CON-GAN', [(TK, 'onClose={() => { lan.current++; setMoQuet(false); }}', 'onClose={() => setMoQuet(false)}', 1)], r'✗ G4d '),
  ('BV-SDT-CU-404', [(BH, 'if (e.status === 404) {', 'if (false) {', 1)], r'✗ G3b '),
  ('BV-THU-KHI-CHUA-BIET-VI', [(BH, ' && !(khach && khach.balance == null);', ';', 1)], r'✗ G9 '),
  ('BV-CHU-DANG-DOC', [(BHT, "  if (khach.balance == null) return 'Đang đọc số dư của khách';", '  ', 1)], r'✗ G9 '),
  ('BV-QUET-MUON-DE', [(TK, '      if (lan.current !== luot) return undefined;\n', '', 1)], r'✗ G4b '),
  ('VS-QUET-GAN-THANG', [(TK, '      chon(dong);', '      chon(kh);', 1)], r'✗ G4c '),
  ('BV-CHON-SAN-KHOA', [(BH, '      if (c.khoa) { setLoi(`${c.name || c.phone}: Tài khoản đang khoá — bán như khách lẻ`); return; }\n      chonKhach(c, hangQuan);', '      chonKhach(c, hangQuan);', 1)], r'✗ G7 '),
  ('BV-CHON-SAN-NHOM', [(BH, '      if (nhomMo) setNhom(nhomMo);\n', '', 1)], r'✗ G5 '),
  ('VS-CHON-SAN-HANG-TRONG', [(BH, 'chonKhach(c, hangQuan);', 'chonKhach(c, []);', 1)], r'✗ G6 '),
  ('VS-LAM-MOI-QUA-TIM', [(BH, 'ganVi(await customersV2Api.get(khach.phone));', 'ganVi(((await customersV2Api.search(khach.phone)).results || [])[0]);', 1)], r'✗ G8 '),
  ('BV-LAM-MOI-SAI-KHACH', [(BH, 'k && k.phone === moi.phone ? {', 'k ? {', 1)], r'✗ G8 '),
  # ── H · tab Khách ──
  ('BV-GHI-CHU-CHUA-DOC', [(KC, 'className="kq-gchu" disabled={!du}', 'className="kq-gchu"', 1)], r'✗ H5b '),
  ('VS-GHI-CHU-MO-TRONG', [(KC, "setDetailForm({ discount_note: kh.discount_note || '' }); setPanel(", "setDetailForm({ discount_note: '' }); setPanel(", 1)], r'✗ H5b '),
  ('BV-XUNG-HO-MAN-KHACH', [(KC, '{XUNG_HO[kh.xung_ho] && `${XUNG_HO[kh.xung_ho]} `}', '', 1)], r'✗ H5c '),
  ('BV-MO-KHACH-CAU-MUON', [(KC, 'if (dangTai.current === sdt) setSelectedCustomer({ ...du, so_ghe', 'setSelectedCustomer({ ...du, so_ghe', 1)], r'✗ H2 '),
  ('BV-SO-LA-TREO', [(KC, 'if (e.status !== 404) {', 'if (true) {', 1)], r'✗ H3 '),
  ('BV-XEM-THEM-TRUNG', [(KD, 'r.khach.filter((k) => !co.has(k.phone))', 'r.khach', 1)], r'✗ H10 '),
  ('VS-SO-GUI-CA-7-NGAY', [(KD, '(sinhNhat ? ds.hom_nay : ds.tong)', 'ds.tong', 1)], r'✗ S1 '),
  # ── S · ngăn soạn ──
  ('BV-HOI-LAI', [(KS, 'if (!khach && !window.confirm(', 'if (false && !window.confirm(', 1)], r'✗ S2 '),
  ('VS-ZALO-MO-TRUOC', [(KT, '  try { await chep(loi); } catch { return { chep: false, duong }; }\n  mo(duong);', '  mo(duong);\n  try { await chep(loi); } catch { return { chep: false, duong }; }', 1)], r'✗ S[45] '),
  ('VS-ZALO-LOI-KHONG-TEN', [(KS, 'nhanZalo({ loi: loiNhan,', 'nhanZalo({ loi: chu,', 1)], r'✗ S4 '),
  ('BV-TAT-UU-DAI', [(KS, 'const trongApp = tt && !van;', 'const trongApp = !!tt;', 1)], r'✗ S[46] '),
  ('BV-LOI-XUONG-DONG', [(KS, "e.target.value.replace(/[\\r\\n]+/g, ' ')", 'e.target.value', 1)], r'✗ S8 '),
  # ── C · chữ ──
  ('VS-DANG-KY-CHUA-MUA', [(KT, "  if (k.cho_duyet) return 'Đăng ký App, chưa có trong sổ khách';\n", '', 1)], r'✗ C3 '),
  ('VS-CAU-MAU-DAI', [(KT, 'nhiều sức khoẻ và niềm vui.', 'nhiều sức khoẻ và niềm vui, gia đình bình an, công việc hanh thông, vạn sự như ý.', 1)], r'✗ C5 '),
  # ── ca thêm theo soát lần 3 ──
  ('VS-TRUNG-BAO-DANG-GUI', [(KS, 'baoXong(r.trung ? r.canh_bao[0].chu\n        : henLuc', 'baoXong(henLuc', 1)], r'✗ S9 '),
  ('VS-TIN-HUY-VAN-CHAN', [(TBDL, "('hen', 'dang_gui', 'xong')\";", "('hen', 'dang_gui', 'xong', 'huy')\";", 1)], r'✗ N24 '),
  ('VS-TIN-LO-GIO-VAN-CHAN', [(TBDL, "('hen', 'dang_gui', 'xong')\";", "('hen', 'dang_gui', 'xong', 'lo_gio')\";", 1)], r'✗ N24 '),
  ('BV-NUT-NHAN-QUYEN', [(KD, "&& hasPermission('gui_thong_bao_khach')", '', 1)], r'✗ H1b '),
  ('BV-O-VE-MUON', [(KD, 'if (luot.current !== l) return;', '', 1)], r'✗ H2b '),
  ('BV-HANG-VE-MUON', [(KC, 'result.success && dangTai.current === phone', 'result.success', 1)], r'✗ H2c '),
  ('BV-VOUCHER-VE-MUON', [(KC, 'if (dangTai.current === sdt) setVouchers', 'setVouchers', 1)], r'✗ H2c '),
  ('VS-SO-8-CHU', [(KT, '/^\\d{9,11}$/', '/^\\d{8,11}$/', 1)], r'✗ C4 '),
]
BAI = 'thu_KHACHTQ1.js'


def ban_sao(thay):
  """Chép server/ + client/src ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_khachtq1_')
  shutil.copytree(os.path.join(GOC, 'server'), os.path.join(tmp, 'server'), ignore=shutil.ignore_patterns('node_modules'))
  os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules'))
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


def chay_bai(tmp):
  r = subprocess.run(['node', os.path.join(GOC, 'cong_cu', BAI), '--may-chu', os.path.join(tmp, 'server'), '--src', os.path.join(tmp, 'client', 'src')], cwd=GOC, capture_output=True, text=True, timeout=400)
  return r, re.sub(r'\x1b\[\d+m', '', (r.stdout or '') + (r.stderr or ''))


TONG = r'(\d+) đạt · (\d+) hỏng'


def chay(ten, thay, mau):
  tmp, loi = ban_sao(thay)
  try:
    if loi:
      return ten, 'HỎNG', loi
    r, ra = chay_bai(tmp)
    hong = [l.strip() for l in ra.splitlines() if '✗' in l]
    if not re.search(TONG, ra):
      return ten, 'LẠC', 'bài sập (không in dòng tổng): ' + (ra.strip().splitlines()[-1][:160] if ra.strip() else '')
    if r.returncode == 0:
      return ten, 'SỐNG', 'bài xanh trọn'
    khop = [l for l in hong if re.search(mau, l)]
    return (ten, 'BẮT', khop[0][:140]) if khop else (ten, 'LẠC', f'đỏ nhưng không khớp {mau}: ' + ' | '.join(h[:60] for h in hong[:3]))
  except subprocess.TimeoutExpired:
    return ten, 'LẠC', 'quá hạn 400 s'
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


def doi_chung():
  tmp, _ = ban_sao([])
  try:
    r, ra = chay_bai(tmp)
    m = re.search(TONG, ra)
    return r.returncode == 0 and m is not None and m.group(2) == '0', (m.group(0) if m else ra[-200:])
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


if __name__ == '__main__':
  if '--help' in sys.argv or '-h' in sys.argv:
    print(__doc__); sys.exit(0)
  if '--liet-ke' in sys.argv:
    for d in DOT_BIEN: print(f'{d[0]:28} · mẫu {d[2]}')
    sys.exit(0)
  doi = sys.argv[1:]
  lam = DOT_BIEN
  if '--phan' in doi:
    i = doi.index('--phan'); k, n = map(int, doi[i + 1].split('/')); del doi[i:i + 2]
    lam = lam[k - 1::n]
  ten = [a for a in doi if not a.startswith('--')]
  if ten:
    lam = [d for d in DOT_BIEN if d[0] in ten]
    if len(lam) != len(set(ten)):
      print('✗ tên lạ: ' + ', '.join(sorted(set(ten) - {d[0] for d in lam}))); sys.exit(2)
  ok, tom = doi_chung()
  print(f'ĐỐI CHỨNG {BAI} (bản sao chưa đột biến): {"xanh" if ok else "ĐỎ"} — {tom}')
  if not ok:
    print('✗ đối chứng đỏ — kết quả đột biến vô nghĩa'); sys.exit(2)
  with ThreadPoolExecutor(max_workers=4) as ex:
    kq = list(ex.map(lambda d: chay(*d), lam))
  for t, tt, ly in kq: print(f'  {tt:5} {t:28} {ly}')
  bat = sum(1 for _, tt, _ in kq if tt == 'BẮT')
  print(f'\nĐỘT BIẾN KHACH-TQ-1: {bat}/{len(kq)} bị bắt')
  sys.exit(0 if bat == len(kq) else 1)
