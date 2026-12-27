#!/usr/bin/env python3
"""CT-1c — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/CT-1c/dot_bien.py [tên...]           (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/CT-1c/dot_bien.py --liet-ke          (chỉ in danh sách)

Khuôn viec/CT-1b/dot_bien.py: chép kho ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink), thay chuỗi (mỗi chuỗi phải khớp ĐÚNG số lần ghi
sẵn — không khớp là HỎNG, K3), chạy bài TRONG bản sao. BẮT = bài thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập hoặc đỏ không khớp mẫu = LẠC.
Xanh trọn = SỐNG. Bài: B = thu_CT1c.js · B1 = thu_CT1b.js · KT = khớp tiền các đơn CT… · KB = dựng lại client rồi bấm thật trên trình duyệt (kịch bản
20_chuong_trinh, ~1 phút mỗi cái). Không đụng server/ thật, data/, Turso.
"""
import json, os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
O, RH, CT = 'server/routes/orders.js', 'server/routes/hoaDon.js', 'server/utils/chuongTrinh.js'
MK, DQ, DH = 'server/utils/manKhach.js', 'server/utils/donQuay.js', 'server/utils/dongHoaDon.js'
C, TI, NUT = 'client/src/pages/BanHang/chuongTrinh.js', 'client/src/pages/BanHang/tinh.js', 'client/src/pages/BanHang/NutChuongTrinh.jsx'
BH, HD = 'client/src/pages/BanHang/BanHangMoi.jsx', 'client/src/utils/hoaDon.js'
B, B1, KT, KB = 'thu_CT1c.js', 'thu_CT1b.js', 'khop', 'kich_ban'

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗, bài)
DOT_BIEN = [
  # ── mục 8: phiên chờ chốt theo bản chụp (routes/orders.js) ──
  ('BV-CT1C-PHIEN-THEO-CONG-TAC-MOI', [(O, 'if (ct.mon_khong) for (const it of orderItems)', 'if (false) for (const it of orderItems)', 1)], r'✗ D1 ', B),
  ('BV-CT1C-PHIEN-KHOP-TIEN', [(O, 'if (ct.mon_khong) for (const it of orderItems)', 'if (false) for (const it of orderItems)', 1)], r'✗ CT20 ', KT),
  ('VS-CT1C-PHIEN-CHI-MON-KHONG-TOPPING', [(O, 'if (ct.mon_khong) for (const it of orderItems) it.ct_khong =', 'if (ct.mon_khong) for (const it of orderItems) if (it.cha == null) it.ct_khong =', 1)], r'✗ D2 ', B),
  ('VS-CT1C-PHIEN-CHI-MOT-CHIEU', [(O, 'it.ct_khong = ct.mon_khong.includes(it.product_id);', 'it.ct_khong = it.ct_khong && ct.mon_khong.includes(it.product_id);', 1)], r'✗ D3 ', B),
  ('BV-CT1C-BAN-CHUP-KHONG-GHI-MON', [(O, 'ct = { ...ct, mon_khong: orderItems.filter((it) => it.ct_khong).map((it) => it.product_id) };', '', 1)], r'✗ (D1|D4) ', B),
  ('VS-CT1C-PHIEN-CU-COI-NHU-RONG', [(O, 'if (ct.mon_khong) for (const it of orderItems) it.ct_khong = ct.mon_khong.includes(it.product_id);',
    'if (phien?.ctChup) for (const it of orderItems) it.ct_khong = (ct.mon_khong || []).includes(it.product_id);', 1)], r'✗ D5 ', B),
  # ── hoá đơn máy chủ (routes/hoaDon.js, utils/dongHoaDon.js) ──
  ('BV-CT1C-VAN-MOI-KHACH-MOI', [(RH, 'const uuDai = !ctTatDiem && (', 'const uuDai = (', 1)], r'✗ E5 ', B),
  ('VS-CT1C-MOI-CT-KHONG-MOI-KHACH', [(RH, 'WHERE order_id = ? AND COALESCE(tich_diem, 0) = 0', 'WHERE order_id = ?', 1)], r'✗ E5c ', B),
  ('BV-CT1C-AN-DUOC-DONG-TIEN', [(RH, "'ct_dong_mien', 'ct_dong_giam',   // CT-1c", '  // CT-1c', 1)], r'✗ E12 ', B),
  ('VS-CT1C-SO-MIEN-THEO-CAI-DAT', [(RH, "so_mien: items.filter((m) => m.ct_phan === 'mien' && m.dong_cha_id == null).reduce((t, m) => t + so(m.quantity), 0)",
    "so_mien: items.filter((m) => m.ct_phan === 'mien').reduce((t, m) => t + so(m.quantity), 0)", 1)], r'✗ E1 ', B),   # đếm cả topping
  ('BV-CT1C-DONG-BILL-GIA-THUONG', [(RH, 'thanh_tien_ct: (hang ?? so(m.gia_ct)) * sl', 'thanh_tien_ct: (hang ?? so(m.unit_price)) * sl', 1)], r'✗ (E1|E3) ', B),
  ('VS-CT1C-DONG-BILL-BO-GIAM-HANG', [(RH, 'thanh_tien_ct: (hang ?? so(m.gia_ct)) * sl', 'thanh_tien_ct: so(m.gia_ct) * sl', 1)], r'✗ CT1[23] ', KT),
  ('VS-CT1C-LUON-GHI-DA-XEM', [(RH, 'da_xem: !!so(dct.da_xem_giay_to)', 'da_xem: false', 1)], r'✗ E2 ', B),
  ('BV-CT1C-BILL-APP-DOI-BO-CUC', [(DH, 'gom: true, ctGon: true })', 'gom: true })', 1)], r'✗ E13 ', B),
  # ── nhãn đơn + màn khách (utils/donQuay.js, utils/manKhach.js) ──
  ('BV-CT1C-NHAN-MAN-DON', [(DQ, 'const COT_MON = (bi) => `${NHAN_CT(bi)} || (', 'const COT_MON = (bi) => `(', 1)], r'✗ F3 ', B),
  ('BV-CT1C-NHAN-THE-KHACH', [(DQ, 'const COT_MON_THE = (bi) => `${NHAN_CT(bi)} || (', 'const COT_MON_THE = (bi) => `(', 1)], r'✗ F4 ', B),
  ('VS-CT1C-NHAN-LAM-DON-THUONG-NULL', [(DQ, "`COALESCE((SELECT '🎓 ' || ten_ct || ' · ' FROM pos_don_ct WHERE order_id = ${bi}.id), '')`",
    "`(SELECT '🎓 ' || ten_ct || ' · ' FROM pos_don_ct WHERE order_id = ${bi}.id)`", 1)], r'✗ F3 ', B),
  ('BV-CT1C-MAN-KHACH-VAN-CHAM-VOUCHER', [(MK, "ct?.cho_voucher ? 'chi_tien' : 'khong';", "'thuong';", 1)], r'✗ G2 ', B),
  ('VS-CT1C-MAN-KHACH-MOI-LOAI-VOUCHER', [(MK, "luatVc === 'thuong' || (v.kieu === 'tien' && (!v.ap_dung || v.ap_dung === 'tat_ca'))", 'true', 1)], r'✗ G4 ', B),
  ('VS-CT1C-MAN-KHACH-GIU-DANH-SACH-CU', [(MK, 'if (!S || S.phone !== phone || S.luatVc !== luatVc) {', 'if (!S || S.phone !== phone) {', 1)], r'✗ G2 ', B),
  # ── phép thuần của giỏ (BanHang/chuongTrinh.js) ──
  ('VS-CT1C-VI-TRI-LY-MIEN', [(C, 'vt += mien * soDongCua(m); }', 'vt += soDongCua(m); }', 1)], r'✗ (B2|B6b) ', B),
  ('VS-CT1C-DONG-KHONG-CAT-NGANG', [(C, 'const mien = Math.min(con, m.quantity);', 'const mien = con >= m.quantity ? m.quantity : 0;', 1)], r'✗ (B2|B3) ', B),
  ('VS-CT1C-SO-DONG-KHONG-TACH', [(C, '(x.mien ? x.sl : 1) * soDongCua(x.m)', 'soDongCua(x.m)', 1)], r'✗ (B2|B6b) ', B),
  ('BV-CT1C-MIEN-BO-CONG-TAC', [(C, 'if (monKhong.includes(sp.id) || (', 'if ((', 1)], r'✗ B7 ', B),
  ('VS-CT1C-MIEN-GIA-SIET', [(C, 'sp.price > ct.mien_gia_toi_da)', 'sp.price >= ct.mien_gia_toi_da)', 1)], r'✗ B7b ', B),
  ('BV-CT1C-MIEN-BO-GIA-TOI-DA', [(C, '(ct.mien_gia_toi_da != null && sp.price > ct.mien_gia_toi_da)', 'false', 1)], r'✗ B7 ', B),
  ('BV-CT1C-MIEN-BO-DANH-SACH', [(C, 'return ct.mien_nhom.length || ct.mien_mon.length ?', 'return false ?', 1)], r'✗ B7 ', B),
  ('BV-CT1C-MIEN-CA-TOPPING', [(C, ': !sp.la_topping;', ': true;', 1)], r'✗ B7 ', B),
  ('VS-CT1C-LEN-DAU-XUONG-CUOI', [(C, "[...gio.filter((m) => m.key === key), ...gio.filter((m) => m.key !== key)]", "[...gio.filter((m) => m.key !== key), ...gio.filter((m) => m.key === key)]", 1)], r'✗ B8 ', B),
  ('BV-CT1C-GOP-VAO-DONG-MIEN', [(C, 'const ngoai = ct ? gio.filter(', 'const ngoai = false ? gio.filter(', 1)], r'✗ B10 ', B),
  ('VS-CT1C-CON-THIEU-DEM-DONG', [(C, 'gio.reduce((s, m) => s + m.quantity, 0));', 'gio.length);', 1)], r'✗ B6c ', B),
  ('BV-CT1C-DON-SAN-VAN-BAT', [(C, "  if (coKenh) return 'Đơn sàn không dùng chương trình';\n", '', 1)], r'✗ A1 ', B),
  ('BV-CT1C-DON-GIAO-VAN-BAT', [(C, "  if (coGiao) return 'Đơn giao không dùng chương trình — bỏ giao hàng trước';\n", '', 1)], r'✗ A1 ', B),
  ('BV-CT1C-DON-NAP-VAN-BAT', [(C, "  if (layGoiNap(gio)) return 'Đơn nạp tiền không dùng chương trình';\n", '', 1)], r'✗ A1 ', B),
  ('BV-CT1C-DON-GIFT-VAN-BAT', [(C, "  if (layGift(gio)) return 'Đơn gift card không dùng chương trình';\n", '', 1)], r'✗ A1 ', B),
  ('BV-CT1C-DON-THE-VAN-BAT', [(C, "  if (layThe(gio)) return 'Đơn có thẻ thành viên — bỏ thẻ trước';\n", '', 1)], r'✗ A1 ', B),
  ('BV-CT1C-DON-COMBO-VAN-BAT', [(C, "  if (gio.some(laCombo)) return 'Đơn có combo — bỏ combo trước';\n", '', 1)], r'✗ A1 ', B),
  ('BV-CT1C-VOUCHER-KHONG-LOC', [(C, '!ct ? vi : !ct.cho_voucher ? [] :', '!ct ? vi : !ct.cho_voucher ? vi :', 1)], r'✗ C5 ', B),
  ('VS-CT1C-VOUCHER-PT-VAN-HIEN', [(C, "vi.filter((v) => v.kieu === 'tien' && (", "vi.filter((v) => (", 1)], r'✗ C5 ', B),
  ('VS-CT1C-VOUCHER-THEO-MON-VAN-HIEN', [(C, "v.kieu === 'tien' && (!v.ap_dung || v.ap_dung === 'tat_ca')", "v.kieu === 'tien'", 1)], r'✗ C5 ', B),
  # ── nút chương trình (BanHang/NutChuongTrinh.jsx) ──
  ('BV-CT1C-KHONG-CT-VAN-VE-HANG', [(NUT, '  if (!hien.length) return null;\n', '', 1)], r'✗ A3 ', B),
  ('BV-CT1C-NUT-KHONG-MO', [(NUT, 'disabled={!!lyDo && dang?.id !== c.id}', 'disabled={false}', 1)], r'✗ A5 ', B),
  ('BV-CT1C-CT-VUA-TAT-MAT-NUT', [(NUT, 'const hien = dang && !ds.some((c) => c.id === dang.id) ? [...ds, dang] : ds;', 'const hien = ds;', 1)], r'✗ A6 ', B),
  ('BV-CT1C-NUT-BO-HOI-GIAY-TO', [(NUT, 'else if (c.can_xem_giay_to) setHoiId(c.id);', 'else if (false) setHoiId(c.id);', 1)], r'✗ N1: nút', KB),
  # ── thân gửi máy chủ (BanHang/tinh.js, BanHangMoi.jsx) ──
  ('BV-CT1C-THAN-KHONG-GUI-CT', [(TI, '...(ct ? { chuong_trinh_id: ct.id, da_xem_giay_to: ct.da_xem === true } : {}),', '', 1)], r'✗ C1 ', B),
  ('VS-CT1C-LUON-KHAI-DA-XEM', [(TI, 'da_xem_giay_to: ct.da_xem === true', 'da_xem_giay_to: true', 1)], r'✗ C2 ', B),
  ('BV-CT1C-PHIEN-THIEU-CT', [(TI, 'const don = thanTinhThu(gio, khach, ma, giao, vouchers, ct);', 'const don = thanTinhThu(gio, khach, ma, giao, vouchers);', 1)], r'✗ C1 ', B),
  ('BV-CT1C-MAN-KHACH-THIEU-CT', [(TI, 'const than = thanTinhThu(gio, khach, ma, giao, vouchers, ct);', 'const than = thanTinhThu(gio, khach, ma, giao, vouchers);', 1)], r'✗ C1 ', B),
  ('BV-CT1C-DAO-MON-KHONG-HOI-LAI', [(TI, '...(ct ? { ct: [ct, gio.map((m) => [m.product_id, m.co || null, m.quantity, m.topping?.length || 0])] } : {}),', '...(ct ? { ct: [ct] } : {}),', 1)], r'✗ C4 ', B),
  ('VS-CT1C-DOI-MUC-KHONG-HOI-LAI', [(TI, '{ ct: [ct, gio.map(', '{ ct: [ct.id, gio.map(', 1)], r'✗ C4 ', B),
  ('BV-CT1C-HOI-GIA-THIEU-CT', [(BH, 'ordersApi.tinhThu(thanTinhThu(gio, khach, ma, giaoThan, vcGui, ct))', 'ordersApi.tinhThu(thanTinhThu(gio, khach, ma, giaoThan, vcGui))', 1)], r'✗ C6 ', B),
  ('BV-CT1C-DON-MOI-GIU-CT', [(BH, "setMa(''); setMaGo(''); boVoucher(); setCtBat(null);\n", "setMa(''); setMaGo(''); boVoucher();\n", 1)], r'✗ C7 ', B),
  ('BV-CT1C-GIO-BO-GIA-CT', [(BH, 'm.tier_unit_price ?? m.gia_ct ?? m.unit_price', 'm.tier_unit_price ?? m.unit_price', 1)], r'✗ L4b ', B1),
  ('VS-CT1C-GIA-0-THANH-GIA-GOC', [(BH, 'm.tier_unit_price ?? m.gia_ct ?? m.unit_price', 'm.tier_unit_price ?? (m.gia_ct || m.unit_price)', 1)], r'✗ N1: giỏ hai phần', KB),
  ('BV-CT1C-THUC-DON-KHONG-MO', [(BH, 'const khongMien = (id) => conThieuMien > 0 && !duocMienId(id);', 'const khongMien = (id) => false;', 1)], r'✗ N1: chưa đủ món miễn', KB),
  ('BV-CT1C-VAN-MOI-O-MA', [(BH, 'const anVoucher = !!ct && (', 'const anVoucher = false && (', 1)], r'✗ N1: giỏ hai phần', KB),
  ('BV-CT1C-BO-NHAN-DO', [(BH, '{mien && !duoc && <div className="bh-ct-sai">', '{false && <div className="bh-ct-sai">', 1)], r'✗ N1: xoá món miễn', KB),
  ('BV-CT1C-BAM-LAI-KHONG-BO', [(BH, 'onBo={() => setCtBat(null)}', 'onBo={() => {}}', 1)], r'✗ bật rồi bấm lại', KB),
  # — soát lần 1: các vế người soát phá mà bài vẫn xanh → thêm bước bấm thật —
  ('BV-CT1C-BO-KHACH-GIU-CT', [(BH, 'setKhach(null); setHang(null); datLaiCach(); boVoucher(); setCtBat(null);   // CT-1c: giấy tờ', 'setKhach(null); setHang(null); datLaiCach(); boVoucher();   // CT-1c: giấy tờ', 1)], r'✗ khách lẻ bật chương trình', KB),
  ('VS-CT1C-CHON-KHACH-BO-CT', [(BH, "setKhach(c); setLoi(''); datLaiCach(); setHang(null); boVoucher();", "setKhach(c); setCtBat(null); setLoi(''); datLaiCach(); setHang(null); boVoucher();", 1)], r'✗ khách lẻ bật chương trình', KB),
  ('BV-CT1C-DOI-KENH-GIU-CT', [(BH, 'batDauDonMoi(); setKenhId(id);', 'const giu = ctBat; batDauDonMoi(); setCtBat(giu); setKenhId(id);', 1)], r'✗ đổi sang kênh sàn', KB),
  ('BV-CT1C-BAT-KHONG-GO-MA', [(BH, "    if (!c.cho_voucher) { setMa(''); setMaGo(''); }\n", '', 1)], r'✗ bật rồi bấm lại', KB),
  ('BV-CT1C-BAT-KHONG-GO-VOUCHER', [(BH, '    setVcChon((ds) => ds.filter((x) => duoc.includes(x)));\n', '', 1)], r'✗ voucher đang chọn', KB),
  ('BV-CT1C-CAM-MA-GIUA-CHUNG', [(BH, "const ma = ct && !ct.cho_voucher ? '' : maNhap;", 'const ma = maNhap;', 1)], r'✗ chủ quán tắt "cho voucher"', KB),
  ('BV-CT1C-CAM-VOUCHER-GIUA-CHUNG', [(BH, '(ct && !ct.cho_voucher ? [] : vcChon)', 'vcChon', 1)], r'✗ chủ quán tắt "cho voucher"', KB),
  ('BV-CT1C-DON-0D-VAN-MOI-MA', [(BH, '(!ct.cho_voucher || (coSo && tong === 0 && !vcGui.length && !maGo))', '(!ct.cho_voucher)', 1)], r'✗ tổng 0đ', KB),
  ('BV-CT1C-DOAN-GIA-DONG', [(BH, 'const coGiaDong = !ct || dongMayChu;', 'const coGiaDong = true;', 1)], r'✗ N1: xoá món miễn', KB),
  ('BV-CT1C-VAN-MOI-GIAO', [(BH, '{!donRieng && !ct && <KhungGiao', '{!donRieng && <KhungGiao', 1)], r'✗ N1: giỏ hai phần', KB),
  # — soát lần 2: chỗ màn GỌI hàm (hàm thuần đã có ca) —
  ('BV-CT1C-MO-NUT-QUEN-GIO', [(BH, 'lyDoMoCt({ coKenh: !!kenh, coGiao: cheDoGiao, gio })', 'lyDoMoCt({ coKenh: !!kenh, coGiao: cheDoGiao, gio: [] })', 1)], r'✗ giỏ có combo', KB),
  ('BV-CT1C-THUC-DON-QUEN-MON-TAT', [(BH, 'duocMien(sp.find((p) => p.id === id), ct, monKhongCt)', 'duocMien(sp.find((p) => p.id === id), ct, [])', 1)], r'✗ món chủ quán tắt', KB),
  ('BV-CT1C-MOI-VOUCHER-PHAN-TRAM', [(BH, 'vi={voucherCuaCt(viVoucher, ct)}', 'vi={viVoucher}', 1)], r'✗ voucher 10 %', KB),
  ('VS-CT1C-CHO-VOUCHER-GIU-PHAN-TRAM', [(BH, '    setVcChon((ds) => ds.filter((x) => duoc.includes(x)));\n', '    if (!c.cho_voucher) setVcChon((ds) => ds.filter((x) => duoc.includes(x)));\n', 1)], r'✗ voucher 10 %', KB),
  ('BV-CT1C-DANG-BAT-CON-TAB-COMBO', [(BH, '{!kenh && !ct && dsCombo.length > 0', '{!kenh && dsCombo.length > 0', 1)], r'✗ giỏ có combo', KB),
  ('BV-CT1C-DANG-BAT-CON-TAB-NAP', [(BH, '{!kenh && !ct && dsGoiNap.length > 0', '{!kenh && dsGoiNap.length > 0', 1)], r'✗ giỏ có combo', KB),
  ('BV-CT1C-DANG-BAT-CON-TAB-GIFT', [(BH, '{!kenh && !ct && dsGift.length > 0', '{!kenh && dsGift.length > 0', 1)], r'✗ giỏ có combo', KB),
  ('BV-CT1C-DANG-BAT-CON-TAB-THE', [(BH, '{!kenh && !ct && (dsGoiThe(', '{!kenh && (dsGoiThe(', 1)], r'✗ giỏ có combo', KB),
  ('BV-CT1C-CHI-TIET-DON-THIEU-NHAN', [('client/src/pages/Orders.jsx', '{phiGiao?.id === selectedOrder.id && phiGiao.ct && <> · <Gift className="ic" size="1em" /> {phiGiao.ct.ten}</>}', '', 1)], r'✗ 📦 Đơn', KB),
  # ── tờ bill (utils/hoaDon.js) ──
  ('BV-CT1C-BILL-MOT-PHAN', [(HD, 'if (ct && !ctGon) to.mon = monHaiPhan(hd.mon, to.mon, ct, chu);', '', 1)], r'✗ E1 ', B),
  ('VS-CT1C-TOPPING-RA-PHAN-KHAC', [(HD, "(x.topping_cua == null ? x : monGoc[x.topping_cua]).ct_phan === 'mien'", "x.ct_phan === 'mien' && x.topping_cua == null", 1)], r'✗ E1 ', B),
  ('VS-CT1C-BILL-GIAM-0-PT', [(HD, "ct.pt > 0 ? chu.ct_tieu_de_giam : chu.ct_tieu_de_giam.split(' — ')[0]", 'chu.ct_tieu_de_giam', 1)], r'✗ E9 ', B),
  ('BV-CT1C-BILL-DONG-TIEN-0D', [(HD, 'if (ct.tien_giam > 0) dongTien.push(', 'if (true) dongTien.push(', 1)], r'✗ E9 ', B),
  ('BV-CT1C-BILL-BO-DONG-MIEN', [(HD, "if (ct.tien_mien > 0) dongTien.push(", "if (false) dongTien.push(", 1)], r'✗ E3 ', B),
  ('VS-CT1C-BILL-SN-SAI-CHU', [(HD, "ct.so_mien > 0 ? 'ct_dong_giam' : 'ct_tieu_de_ca_don'", "'ct_dong_giam'", 1)], r'✗ E7 ', B),
  ('BV-CT1C-BILL-BO-O-CT', [(HD, "ct_o: d('ct_o'), ct_da_xem:", "ct_o: '', ct_da_xem:", 1)], r'✗ E2 ', B),
  ('VS-CT1C-BILL-DA-XEM-KHONG-GIAY', [(HD, "ct.da_xem && ct.giay_to && hien('ct_da_xem')", "hien('ct_da_xem')", 1)], r'✗ E7 ', B),
  ('BV-CT1C-BILL-KHONG-AN-DUOC-DA-XEM', [(HD, "ct.da_xem && ct.giay_to && hien('ct_da_xem')", 'ct.da_xem && ct.giay_to', 1)], r'✗ E11 ', B),
  ('BV-CT1C-BILL-KHONG-AN-DUOC-DIEM', [(HD, "if (ctGon || hien('ct_khong_diem')) dg.push(", 'if (true) dg.push(', 1)], r'✗ E11 ', B),
  ('BV-CT1C-CHI-TIET-DON-GIA-GOC', [(HD, "(x.gia_ct == null ? x : {", "(true ? x : {", 1)], r'✗ F1 ', B),
  ('VS-CT1C-CHI-TIET-BO-GIAM-HANG', [(HD, 'const giaCtDong = (x) => x.tier_unit_price ?? x.gia_ct;', 'const giaCtDong = (x) => x.gia_ct;', 1)], r'✗ F1b ', B),
  ('BV-CT1C-BILL-DU-PHONG-GIA-DONG', [('client/src/components/InvoicePrint.jsx', 'item.tier_unit_price ?? item.gia_ct ?? null', 'item.tier_unit_price ?? null', 1)], r'✗ E16 ', B),
  ('BV-CT1C-BILL-DU-PHONG-CHEP-THIEU', [('client/src/components/InvoicePrint.jsx', '    giam_ct: order.giam_ct || 0,   // CT-1c\n', '', 1)], r'✗ E17 ', B),
  ('VS-CT1C-BILL-DU-PHONG-NHAN-HANG', [('client/src/components/InvoicePreview.jsx', "item.la_ct ? '🎓 Giá chương trình' : <>", 'false ? null : <>', 1)], r'✗ E16 ', B),
  ('BV-CT1C-BILL-DU-PHONG', [(HD, ' + so(d?.giam_ct);   // CT-1c', ';   // CT-1c', 1)], r'✗ E15 ', B),
]


def ban_sao(thay, kb):
  """Chép kho ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None). kb: chép cả client để dựng lại dist."""
  tmp = tempfile.mkdtemp(prefix='dotbien_ct1c_')
  bo = shutil.ignore_patterns('node_modules')
  for d in ('server', 'cong_cu', 'tu_chay'):
    shutil.copytree(os.path.join(GOC, d), os.path.join(tmp, d), ignore=bo)
  if kb:
    shutil.copytree(os.path.join(GOC, 'client'), os.path.join(tmp, 'client'), ignore=shutil.ignore_patterns('node_modules', 'dist'))
  else:
    shutil.copytree(os.path.join(GOC, 'client', 'src'), os.path.join(tmp, 'client', 'src'))
    shutil.copy(os.path.join(GOC, 'client', 'package.json'), os.path.join(tmp, 'client', 'package.json'))
  os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules'))
  os.symlink(os.path.join(GOC, 'client', 'node_modules'), os.path.join(tmp, 'client', 'node_modules'))
  for f in ('HOP_DONG_API_KH.md', 'package.json'):
    shutil.copy(os.path.join(GOC, f), os.path.join(tmp, f))
  for f, goc, moi, n in thay:
    p = os.path.join(tmp, f)
    if not os.path.realpath(p).startswith(os.path.realpath(tmp) + os.sep):
      return tmp, f'{f}: đích ghi nằm NGOÀI thư mục tạm'   # K5
    s = open(p, encoding='utf-8').read()
    if s.count(goc) != n:
      return tmp, f'{f}: khớp {s.count(goc)} lần, cần {n}'
    open(p, 'w', encoding='utf-8').write(s.replace(goc, moi))
  return tmp, None


def chay_lenh(lenh, cwd):
  r = subprocess.run(lenh, cwd=cwd, capture_output=True, text=True, timeout=600)
  return r.returncode, re.sub(r'\x1b\[\d+m', '', (r.stdout or '') + (r.stderr or ''))


def chay_bai(tmp, bai):
  """→ (mã thoát, các dòng ✗, có dòng tổng không, dòng tổng)."""
  if bai == KT:
    ma, ra = chay_lenh(['node', os.path.join(tmp, 'cong_cu', 'khop', 'chay.js'), '--chi', 'CT'], tmp)
    tong = re.search(r'Khớp tiền: .*', ra)
  elif bai == KB:
    ma, ra = chay_lenh(['node', os.path.join(tmp, 'client', 'node_modules', 'vite', 'bin', 'vite.js'), 'build'], os.path.join(tmp, 'client'))
    if ma:
      return ma, [], False, 'dựng client hỏng: ' + ra[-200:]
    kq = os.path.join(tmp, 'bs')
    ma, ra = chay_lenh(['node', os.path.join(tmp, 'cong_cu', 'ban_sao', 'chay.js'), '--chi', '20_chuong_trinh', '--ra', kq], tmp)
    tong = re.search(r'Bản sao: \d+ tình huống.*', ra)
    if tong:
      muc = json.load(open(os.path.join(kq, 'ket_qua.json'), encoding='utf-8'))['muc']
      ra = '\n'.join(f'✗ {b["ten"]} — {b.get("lyDo", "")} {" ".join(b.get("lech") or [])[:200]}' for m in muc for b in m['buoc'] if not b['dat'] or b.get('lech'))
  else:
    ma, ra = chay_lenh(['node', os.path.join(tmp, 'cong_cu', bai)], tmp)
    tong = re.search(r'\d+ đạt · \d+ hỏng.*', ra)
  return ma, [l.strip() for l in ra.splitlines() if '✗' in l], bool(tong), tong.group(0) if tong else ra.strip()[-200:]


def chay(ten, thay, mau, bai):
  tmp, loi = ban_sao(thay, bai == KB)
  try:
    if loi:
      return ten, 'HỎNG', loi
    ma, hong, co_tong, tong = chay_bai(tmp, bai)
    if not co_tong:
      return ten, 'LẠC', 'bài sập (không in dòng tổng): ' + tong
    if ma == 0:
      return ten, 'SỐNG', 'bài xanh trọn'
    khop = [l for l in hong if re.search(mau, l)]
    ids = ' '.join(dict.fromkeys(re.findall(r'✗ (\S+)', '\n'.join(hong))))   # MỌI ca đỏ
    return (ten, 'BẮT', f'{khop[0][:110]} · đỏ: {ids}') if khop else (ten, 'LẠC', f'đỏ nhưng không khớp {mau}: ' + ' | '.join(h[:90] for h in hong[:4]))
  except subprocess.TimeoutExpired:
    return ten, 'LẠC', 'quá hạn 600 s'
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


def doi_chung(bai):
  tmp, _ = ban_sao([], bai == KB)
  try:
    ma, hong, co_tong, tong = chay_bai(tmp, bai)
    return ma == 0 and co_tong and not hong, tong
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
    print(f'ĐỐI CHỨNG {bai} (bản chưa đột biến): {"XANH" if ok else "ĐỎ"} · {dong}', flush=True)
    if not ok:
      sys.exit('đối chứng đỏ — không chạy đột biến (K3)')
  kq = []
  with ThreadPoolExecutor(max_workers=3) as ex:
    for r in ex.map(lambda d: chay(*d), ds):
      kq.append(r)
      print(f'{r[1]:5} {r[0]} — {r[2]}', flush=True)
  dem = {t: sum(1 for _, x, _ in kq if x == t) for t in ('BẮT', 'SỐNG', 'HỎNG', 'LẠC')}
  print(f'TỔNG {len(kq)} đột biến · BẮT {dem["BẮT"]} · SỐNG {dem["SỐNG"]} · HỎNG {dem["HỎNG"]} · LẠC {dem["LẠC"]}')
  sys.exit(0 if dem['BẮT'] == len(kq) else 1)
