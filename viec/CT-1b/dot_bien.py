#!/usr/bin/env python3
"""CT-1b — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/CT-1b/dot_bien.py [tên...]           (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/CT-1b/dot_bien.py --liet-ke          (chỉ in danh sách)
    python3 viec/CT-1b/dot_bien.py --help

Khuôn viec/DIEM-HESO-3/dot_bien.py: chép server/ + cong_cu/ + client/src ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink), thay chuỗi
(mỗi chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy bài thử TRONG bản sao (`node <tạm>/cong_cu/<bài>` — bài đọc server/ cạnh nó).
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG. Không đụng server/ thật, data/, Turso.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
UD, CT, O = 'server/utils/uuDai.js', 'server/utils/chuongTrinh.js', 'server/routes/orders.js'
RC, AT, GC = 'server/routes/chuong-trinh.js', 'server/utils/anhThe.js', 'server/utils/giuCho.js'
BB, DS, TD = 'cong_cu/gia_lap/bat_bien.js', 'server/utils/doiSoat.js', 'server/utils/tienDaTra.js'
KM, BK, XT, NK = 'server/kho/mon.js', 'server/routes/backup.js', 'server/utils/xoaTaiKhoan.js', 'server/utils/nhatKyCaiDat.js'
HD = 'HOP_DONG_API_KH.md'
B = 'thu_CT1b.js'

GIAM = 'const giam = (g) => g - giamPhanTram(g, ct.giam_pt);'   # chat ghép 25.12: C1 làm tròn SỐ GIẢM (SUA-TIEN-1)
GH, DTH = 'server/utils/giaHang.js', 'server/utils/diemThat.js'
HOP_LE = 'const hopLe = (d) => !d.khong_vao_ct && d.unit_price > 0 && d.gia_goc <= toiDa'
DIEU_KIEN_LUOT = 'WHERE ? IS NULL OR ? = 1 OR ${chuongTrinh.SQL_LUOT} < ?`'

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗, bài)
DOT_BIEN = [
  # ── phép tính giá chương trình (utils/uuDai.js tinhChuongTrinh) ──
  ('VS-CT-LAM-TRON-XUONG', [(UD, GIAM, 'const giam = (g) => g - Math.floor((g * ct.giam_pt) / 100);', 1)], r'✗ A6 ', B),   # số giảm 6.172,5 → 6.172 (C1: 6.173)
  ('VS-CT-GHEP-LAM-TRON-GIA-SAU-GIAM', [(UD, GIAM, 'const giam = (g) => Math.round((g * (100 - ct.giam_pt)) / 100);', 1)], r'✗ A6 ', B),   # công thức CŨ của CT-1b (làm tròn giá) → 6.173
  ('VS-CT-MIEN-BO-TOI-DA', [(UD, 'gia[i] = Math.max(0, d.unit_price - toiDa);', 'gia[i] = 0;', 1)], r'✗ B10 ', B),   # cỡ lớn vượt tối đa: phần vượt không thu
  ('VS-CT-TOPPING-NGOAI-TOI-DA', [(UD, 'const tong = d.unit_price * d.quantity, con = phu.get(d.cha), tru = Math.min(con, tong);',
    'const tong = d.unit_price * d.quantity, con = Infinity, tru = tong;', 1)], r'✗ B4 ', B),   # topping miễn trọn, vượt tối đa
  ('VS-CT-TOPPING-GIAM-PT', [(UD, "} else gia[i] = phan[i] === 'giam' ? giam(d.unit_price) : d.unit_price;", '} else gia[i] = d.unit_price;', 1)],
   r'✗ B9 ', B),   # topping người đi cùng không giảm % (Q1)
  ('VS-CT-DUNG-DAU-SAI', [(UD, 'if (!hopLe(d)) {', 'if (false) {', 1)], r'✗ (B1|B8|K2|K6) ', B),
  ('BV-CT-BO-KIEM-KHONG-VAO-CT', [(UD, HOP_LE, 'const hopLe = (d) => d.unit_price > 0 && d.gia_goc <= toiDa', 1),
    (UD, "} else if (d.khong_vao_ct) {", '} else if (false) {', 1)], r'✗ (K2|K3|K4|K6) ', B),
  ('VS-CT-KHONG-VAO-CT-GIAM', [(UD, "} else if (d.khong_vao_ct) {", '} else if (false) {', 1)], r'✗ (K3|K4) ', B),   # món bật vẫn bị giảm %
  ('VS-CT-DS-BO-QUA', [(UD, 'const coDs = ct.mien_nhom.length > 0 || ct.mien_mon.length > 0;', 'const coDs = false;', 1)], r'✗ B8 ', B),
  # ── cửa đơn chương trình (utils/chuongTrinh.js kiemDonCt) ──
  ('BV-CT-NGUOI-CHO-APP', [(CT, "if (phien?.kenh === 'app') return loiCt(", "if (false) return loiCt(", 1)], r'✗ C5 ', B),
  ('BV-CT-BO-GIAY-TO', [(CT, 'if (ct.can_xem_giay_to && body.da_xem_giay_to !== true)', 'if (false)', 1)], r'✗ A3 ', B),
  ('VS-CT-GIAY-TO-TRUTHY', [(CT, 'body.da_xem_giay_to !== true', '!body.da_xem_giay_to', 1)], r'✗ A3b ', B),   # "true" chữ lọt
  ('BV-CT-BO-KHONG-GOP', [(CT, "return loiCt('CT_KHONG_GOP',", "if (false) return loiCt('CT_KHONG_GOP',", 1)], r'✗ C4 ', B),
  ('BV-CT-BO-MOT-UU-DAI', [(CT, 'if (coVoucher && !ct.cho_voucher)', 'if (false)', 1)], r'✗ C1 ', B),
  ('BV-CT-BO-LUOT-TRUOC', [(CT, "  if (sdt && !phien?.muon && await demLuot(", "  if (false && await demLuot(", 1)], r'✗ (E1|E3|F2) ', B),
  ('VS-CT-DOC-GIA-MAN', [(CT, "  const ct = phien?.ctChup ? (Number(phien.ctChup.id) === Number(body.chuong_trinh_id) ? phien.ctChup : null)",
    "  const ct0 = phien?.ctChup ? (Number(phien.ctChup.id) === Number(body.chuong_trinh_id) ? phien.ctChup : null)", 1),
    (CT, "    : phien && !phien.chiTinh ? null : await docChuongTrinhChay(q, body.chuong_trinh_id, ngay);",
     "    : phien && !phien.chiTinh ? null : await docChuongTrinhChay(q, body.chuong_trinh_id, ngay);\n  const ct = ct0 && { ...ct0, giam_pt: Number(body.giam_pt) || ct0.giam_pt };", 1)],
   r'✗ A2b ', B),   # tin % màn hình gửi
  ('BV-CT-TACH-DONG', [(CT, 'while (con > 0 && Number.isInteger(sl) && sl > 1) {', 'while (false) {', 1)], r'✗ B5 ', B),
  # ── đường tạo đơn (routes/orders.js) ──
  ('BV-CT-LUOT-KHONG-DIEU-KIEN', [(O, DIEU_KIEN_LUOT, 'WHERE ? IS NULL OR ? = 1 OR 1 OR ${chuongTrinh.SQL_LUOT} < ?`', 1)], r'✗ E6 ', B),   # hai quầy cùng lượt cuối (ca tất định)
  ('VS-CT-LUOT-DEM-HUY', [(CT, "AND o.status <> 'cancelled'", '', 1)], r'✗ E3 ', B),
  ('BV-CT-XOA-DON-SOT-SO-LUOT', [(O, 'await tx.run("DELETE FROM pos_don_ct WHERE order_id = ?", [order.id]);', '', 1)], r'✗ E5 ', B),
  ('BV-CT-GIO-VANG', [(O, 'if (!ct && flashState.is_flash_now && flashState.co_giam) {', 'if (flashState.is_flash_now && flashState.co_giam) {', 1)], r'✗ C3 ', B),
  ('BV-CT-HANG-KHONG-CONG-TAC', [(O, '      if (tier && ct.cong_hang) {', '      if (tier) {', 1),
    (CT, 'return ct.cong_hang && Number.isInteger(v) && v > 0', 'return Number.isInteger(v) && v > 0', 1)], r'✗ C2b ', B),
  ('VS-CT-HANG-PT-THUONG', [(O, 'for (const it of orderItems) tiLeHang.set(it, chuongTrinh.ptHangCt(ct, idHangKhach));',
    'for (const it of orderItems) tiLeHang.set(it, tiLeKhach(it));', 1)], r'✗ C6 ', B),   # dùng % hạng thường (10) thay % chương trình (5)
  ('BV-CT-BO-CHAN-PT', [(O, 'if (ct && (discountCodeId && finalDiscountType === "percent" || dsVoucher.some((v) => v.loai === "percent"))) {', 'if (false) {', 1)],
   r'✗ C8 ', B),
  ('BV-CT-DIEM-KHONG-TAT', [(O, 'const ctKhongDiem = !!ct && !ct.tich_diem;', 'const ctKhongDiem = false;', 1)], r'✗ (D1|D2) ', B),
  ('VS-CT-TONG-BO-GIAM', [(O, '      subtotal - giamCt - flashDiscountAmount - giamDot - tierDiscountAmount - finalDiscountAmount - giamVoucher + phiKhachTra,',
    '      subtotal - flashDiscountAmount - giamDot - tierDiscountAmount - finalDiscountAmount - giamVoucher + phiKhachTra,', 1)], r'✗ A1 ', B),
  ('VS-CT-MA-0D-VAN-TIEU', [(O, 'it.gia_ct != null ? it.gia_ct * it.quantity : it.total_price), 0);', 'it.total_price), 0);', 1)],
   r'✗ C9 ', B),   # tiền món thường theo giá gốc → mã 0đ trên đơn chỉ món miễn vẫn tiêu lượt
  # ── phiên thanh toán (utils/giuCho.js) ──
  ('BV-CT-PHIEN-BO-CHUP', [(GC, 'ctChup: phien.ct_chup ? JSON.parse(phien.ct_chup) : null,', 'ctChup: null,', 1)], r'✗ (F3|F6) ', B),   # % (F3) và công tắc (F6) cùng bản chụp
  ('BV-CT-PHIEN-KHONG-GIU-LUOT', [(CT, "WHERE p.trang_thai = 'cho' AND p.het_han > ?", "WHERE 0 AND p.het_han > ?", 1)], r'✗ F2 ', B),
  # ── ảnh bắt buộc (routes/chuong-trinh.js + utils/anhThe.js) ──
  ('BV-CT-BO-KIEM-ANH', [(RC, "  if (g.dang_bat) return traLoi(res, thanLoi('CT_THIEU_ANH'));", '', 1)], r'✗ I1 ', B),
  ('VS-CT-XOA-ANH-KHI-BAT', [(AT, 'const chan = truocXoa ? await truocXoa(Number(goc.id)) : null;', 'const chan = null;', 1)], r'✗ I3 ', B),
  ('VS-CT-KHONG-HAN-BO-KIEM', [(RC, "khongHan !== false || ngayHoacTrong(g.ket_thuc) !== null,", 'true,', 1)], r'✗ I6 ', B),
  ('VS-CT-HANG-PT-TRAN', [(RC, 'so(x, 0, ctLuat.PT_HANG_TOI_DA))', 'so(x, 0, 100))', 1)], r'✗ I7 ', B),
  # ── Đối soát + bất biến I23 ──
  ('BV-CT-I23-BO-PHEP', [(BB, "if (r.d_id == null) return [`${d}có ${so(r.n_dong)} dòng giá chương trình mà không có dòng sổ chương trình`];", 'if (r.d_id == null) return [];', 1),
    (BB, 'if (so(r.giam_dong) !== so(r.giam_ct) || so(r.giam_ct) !== so(r.tien_mien) + so(r.tien_giam)) {', 'if (false) {', 1)], r'✗ H3 ', B),
  ('VS-CT-I23-BO-DIEM', [(BB, 'if (!so(r.tich_diem) && (so(r.tien_hang_diem) !== 0 || so(r.n_diem) > 0)) {', 'if (false) {', 1)], r'✗ D5 ', B),
  ('VS-CT-DOI-SOAT-TINH-DON-HUY', [(DS, "JOIN pos_orders o ON o.id = d.order_id WHERE o.status = 'completed' AND DATE(o.created_at) BETWEEN ? AND ?",
    "JOIN pos_orders o ON o.id = d.order_id WHERE DATE(o.created_at) BETWEEN ? AND ?", 1)], r'✗ H1 ', B),
  # ── tiền đã trả từng dòng (hoàn / đền / điểm thật) ──
  ('BV-CT-DA-TRA-GIA-GOC', [(TD, '  const gia = dong.map(tienDong);',
    '  const gia = dong.map((d) => Number(d.flash_unit_price || d.tier_unit_price || d.unit_price || 0) * Number(d.quantity));', 1)], r'✗ G1 ', B),
  ('BV-CT-GHEP-DIEM-BO-GIA-CT', [(DTH, '  const gia = dongDon.map(tienDong);',
    '  const gia = dongDon.map((d) => Number(d.flash_unit_price || d.tier_unit_price || d.unit_price || 0) * Number(d.quantity));', 1)], r'✗ G9 ', B),
  # ── công tắc món ở Kho ──
  ('BV-KHO-BO-GHI-KHONG-VAO-CT', [(KM, "  if ('khong_vao_ct' in b) doi.khong_vao_ct =", "  if (false) doi.khong_vao_ct =", 1)], r'✗ K1 ', B),
  ('VS-KHO-KHONG-VAO-CT-NHAN-LA', [(KM, '[0, 1, true, false].includes(b.khong_vao_ct) ? Number(b.khong_vao_ct) : null;', 'Number(b.khong_vao_ct) ? 1 : 0;', 1)], r'✗ K1 ', B),
  # ── sao lưu / ẩn danh / nhãn / hợp đồng ──
  ('BV-CT-BACKUP-KHOI-PHUC', [(BK, "  'pos_don_ct',   // CT-1b: file cũ", "  // 'pos_don_ct',   // CT-1b: file cũ", 1)], r'✗ L1 ', B),
  ('BV-CT-AN-DANH', [(XT, "  { bang: 'pos_don_ct', sdt: ['sdt'] },", '', 1)], r'✗ L2 ', B),
  # — soát vòng 1 —
  ('VS-CT-CHOT-MUON-VAN-CHAN', [(CT, "  if (sdt && !phien?.muon && await demLuot(", "  if (sdt && await demLuot(", 1)], r'✗ F4 ', B),
  ('BV-CT-CHOT-MUON-KHONG-NHAT-KY', [(O, "        if (vuotLuot) {", "        if (false) {", 1)], r'✗ F4 ', B),
  # Soát vòng 2: vượt lượt quyết từ câu ghi trong giao dịch — đưa lại lỗi cũ (quyết theo số đếm TRƯỚC giao dịch: chốt muộn luôn ghi bỏ điều kiện) → F4c
  ('VS-CT-VUOT-LUOT-DEM-TRUOC', [(O, "        let ghiCt = await ghiSo(0);", "        let ghiCt = await ghiSo(phien?.muon ? 1 : 0);", 1)], r'✗ F4c ', B),
  ('BV-CT-P4-DUNG-CHUNG', [(O, "    if (discountCodeId && !ct) {", "    if (discountCodeId) {", 1)], r'✗ C11 ', B),
  ('BV-CT-BO-DOT-NHAN-DIEM', [(O, "    for (const it of orderItems) if (Number(it.product_id) > 0) it.tich_diem = heSoBan(",
     "    if (!ct) for (const it of orderItems) if (Number(it.product_id) > 0) it.tich_diem = heSoBan(", 1)], r'✗ D6 ', B),
  ('BV-CT-I20-BO-GIAM-CT', [(BB, " - so(r.tier_discount) - so(r.giam_ct);", " - so(r.tier_discount);", 1)], r'✗ C12 ', B),
  ('BV-CT-DA-TRA-MA-MON-BO-GIAM-CT', [(TD, " - Number(order.giam_dot || 0)   // GIAM-DOT-1: đợt đã nằm trong giá dòng\n      - Number(order.giam_ct || 0);", " - Number(order.giam_dot || 0);", 1)], r'✗ G2 ', B),
  ('BV-CT-BILL-DOC-CAI-DAT-MOI', [('server/routes/hoaDon.js', "SELECT ten_ct, ten_nguoi, giay_to, mien_so_mon,",
     "SELECT (SELECT c.ten FROM pos_chuong_trinh c WHERE c.id = chuong_trinh_id) AS ten_ct, ten_nguoi, giay_to, mien_so_mon,", 1)], r'✗ M3 ', B),
  ('BV-CT-BILL-BO-GIA-DONG', [('server/routes/hoaDon.js', "        ...(m.gia_ct != null ? { gia_ct: so(m.gia_ct), ct_phan: m.ct_phan } : {}),", "", 1)], r'✗ M3b ', B),
  ('VS-CT-BILL-DOI-BO-CUC-DON-THUONG', [('server/routes/hoaDon.js', "...(dct ? { giam_ct: giamCt } : {}),", "giam_ct: giamCt,", 1)], r'✗ M3c ', B),
  # — bù ca kế hoạch (mục P) —
  ('BV-CT-BO-KIEM-NGAY-SINH', [(CT, "    if (kh?.ngay_sinh && !laSinhNhat(kh.ngay_sinh, ngay)) return loiCt(", "    if (false) return loiCt(", 1)], r'✗ P5 ', B),
  ('VS-CT-29-02-KHONG-LUI', [(CT, "const md = ngaySinh.slice(5) === '02-29' && !nhuan ? '02-28' : ngaySinh.slice(5);", "const md = ngaySinh.slice(5);", 1)], r'✗ P6 ', B),
  ('VS-CT-NAM-HOC-LECH-THANG', [(CT, "`nh${thang >= 9 ? nam : nam - 1}`", "`nh${thang >= 8 ? nam : nam - 1}`", 1)], r'✗ P7 ', B),
  ('BV-CT-BO-TAT-DOT', [(O, "(ct ? null : dotMon.get(Number(it.product_id)) || null)", "(dotMon.get(Number(it.product_id)) || null)", 1)], r'✗ P8 ', B),
  ('VS-CT-HOAN-TRA-LUOT', [(CT, "AND o.status <> 'cancelled')", "AND o.status NOT IN ('cancelled', 'refunded'))", 1)], r'✗ P9 ', B),
  ('BV-CT-GIA-DONG-BO-GIA-CT', [(GH, '(d.gia_ct ?? d.unit_price) || 0);', 'd.unit_price || 0);', 1)], r'✗ G9 ', B),
  ('VS-CT-SDT-THO', [(CT, "  const sdt = normalizePhone(body.customer_phone) || null;", "  const sdt = String(body.customer_phone || '').trim() || null;", 1)], r'✗ P12 ', B),
  ('BV-CT-MA-BILL-CO-DIEM', [(O, 'const ctKhongDiem = !!ct && !ct.tich_diem;', 'const ctKhongDiem = false;', 1)], r'✗ P13 ', B),
  ('BV-102-BO-GOP-PT', [('server/nang_cap/102_chuong_trinh_don.js', "SET giam_pt = CASE WHEN giam_con_lai_pt > 0 THEN giam_con_lai_pt ELSE giam_ca_don_pt END,", "SET giam_pt = giam_ca_don_pt,", 1)], r'✗ P14 ', B),
  ('VS-102-HAI-PT-VAN-BAT', [('server/nang_cap/102_chuong_trinh_don.js', "AND giam_ca_don_pt > 0 THEN 0 ELSE dang_bat END", "AND giam_ca_don_pt > 0 THEN dang_bat ELSE dang_bat END", 1)], r'✗ P14 ', B),
  ('VS-102-CHAY-LAI-DOI', [('server/nang_cap/102_chuong_trinh_don.js', "    if (!coGiamPt) {", "    if (true) {", 1)], r'✗ P14 ', B),
  ('BV-CT-QUYEN-SUA', [(RC, "router.put('/:id', ...quyen, bao(", "router.put('/:id', authenticate, bao(", 1)], r'✗ I5 ', B),
  ('VS-CT-DANG-CHAY-CAN-QUYEN', [(RC, "router.get('/dang-chay', authenticate, bao(", "router.get('/dang-chay', ...quyen, bao(", 1)], r'✗ I5 ', B),
  ('BV-CT-SO-TIEN-BO-DON-CT', [(BK, "const LUON_BO_SO_TIEN = ['pos_pin_chu_quan',", "const LUON_BO_SO_TIEN = ['pos_don_ct', 'pos_pin_chu_quan',", 1)], r'✗ L6 ', B),
  ('BV-CT-FORM-MIEN-CO-MON-TAT', [('client/src/pages/CaiDat/ChuongTrinh.jsx', ".filter((p) => !p.la_topping && !Number(p.khong_vao_ct))", ".filter((p) => !p.la_topping)", 1)], r'✗ K8 ', B),
  ('BV-CT-BO-CHU-PHU-MT2', [('client/src/pages/Kho/SanPham.jsx', "<small>Giờ vàng, đợt giảm giá và giá hạng vẫn áp bình thường</small>", "", 1)], r'✗ K7b ', B),   # MT2 23.12
  # Soát vòng 3 — 5 đột biến người soát cài thấy SỐNG + đường nhanh "bấm In hai lần" (mỗi cái một ca mới bắt)
  ('VS-CT-TOPPING-LAM-TRON-LEN', [(UD, 'gia[i] = Math.floor((tong - tru) / d.quantity);', 'gia[i] = Math.ceil((tong - tru) / d.quantity);', 1)], r'✗ B4b ', B),
  ('VS-CT-NGAY-PHIEN-THEO-GIO-CHOT', [(CT, 'const ngay = String(phien?.taoLuc || getNow()).slice(0, 10);', 'const ngay = String(getNow()).slice(0, 10);', 1)], r'✗ F8 ', B),
  ('VS-CT-SO-LUOT-SDT-THO', [(O, 'const sdtCt = phone || null;', 'const sdtCt = req.body.customer_phone || null;', 1)], r'✗ E1b ', B),
  ('VS-CT-TRONG-TAI-NULLIF-GIA-CT', [(BB, "so(ctMon.gc) ? 'i.gia_ct, ' : ''}i.unit_price", "so(ctMon.gc) ? 'NULLIF(i.gia_ct, 0), ' : ''}i.unit_price", 1)], r'✗ D7b ', B),
  ('VS-CT-CHOT-DOI-CT-CON-CHAY', [(CT, '(Number(phien.ctChup.id) === Number(body.chuong_trinh_id) ? phien.ctChup : null)',
    '(Number(phien.ctChup.id) === Number(body.chuong_trinh_id) && (phien.muon || await docChuongTrinhChay(q, body.chuong_trinh_id, ngay)) ? phien.ctChup : null)', 1)],
    r'✗ F7b? ', B),
  ('BV-CT-IN-HAI-LAN-BO-DUONG-NHANH', [(GC, '  if (daCo) return daCo;', '  if (false) return daCo;', 1)], r'✗ F9 ', B),
  # ── vòng sửa 4 (soát vòng 4 + chủ quán 24.12 câu 1 = a) ──
  ('VS-CT-TOPPING-MOI-LOAI-DU-TOI-DA', [(UD, 'phu.set(d.cha, con - tru);', 'phu.set(d.cha, con);', 1)], r'✗ B14 ', B),   # X1: mỗi loại topping lại thấy đủ phần tối đa
  ('BV-CT-TOPPING-BO-CONG-TAC', [(UD, "phan[i] = d.khong_vao_ct ? 'thuong' : phan[d.cha];", 'phan[i] = phan[d.cha];', 1)], r'✗ B15 ', B),
  ('BV-CT-TOPPING-KHONG-MANG-CONG-TAC', [('server/utils/topping.js', 'ct_khong: Number(p.khong_vao_ct) === 1,', '', 1)], r'✗ B15 ', B),
  ('VS-CT-TOPPING-CONG-TAC-CHI-LY-GIAM', [(UD, "phan[i] = d.khong_vao_ct ? 'thuong' : phan[d.cha];",
    "phan[i] = d.khong_vao_ct && phan[d.cha] !== 'mien' ? 'thuong' : phan[d.cha];", 1)], r'✗ B15 ', B),   # công tắc chỉ áp trên ly giảm, ly miễn vẫn trừ tối đa
  ('BV-CT-PHIEN-BO-DEM-LAI', [(GC, 'if (ct && phone && await demLuot(tx, ct, phone, now, 0) >= ct.gioi_han_so) {', 'if (false) {', 1)], r'✗ F10 ', B),   # X2
  ('VS-CT-LUOT-DEM-PHIEN-HUY', [(CT, "p.trang_thai = 'cho'", "(p.trang_thai = 'cho' OR 1)", 1)], r'✗ E9 ', B),   # X5
  ('VS-CT-LUOT-BO-KY', [(CT, 'AND d.ky = ? AND', 'AND (d.ky = ? OR 1) AND', 1)], r'✗ E7 ', B),   # X20
  ('VS-CT-LUOT-BO-CHUONG-TRINH', [(CT, 'WHERE d.chuong_trinh_id = ? AND', 'WHERE (d.chuong_trinh_id = ? OR 1) AND', 1)], r'✗ E8 ', B),   # X21
  ('VS-CT-LUOT-PHIEN-BO-ID', [(CT, "AND json_extract(p.ct_chup, '$.id') = ?", "AND (json_extract(p.ct_chup, '$.id') = ? OR 1)", 1)], r'✗ E10 ', B),   # X23
  ('VS-CT-LUOT-PHIEN-BO-KY', [(CT, "AND json_extract(p.ct_chup, '$.ky') = ?", "AND (json_extract(p.ct_chup, '$.ky') = ? OR 1)", 1)], r'✗ E10 ', B),   # X24
  # — chỗ ghép main 196cf8a2f (chat 25.12, LUAT §9.6): (c) App xem đơn chương trình — don_gia GỐC, giảm chương trình nằm trong `giam`
  ('VS-CT-GHEP-APP-DON-GIA-SAU-GIAM', [('server/utils/donApp.js', 'oi.quantity, oi.unit_price, oi.total_price, oi.notes,', 'oi.quantity, oi.unit_price, oi.gia_ct, oi.total_price, oi.notes,', 1),
    ('server/utils/donApp.js', '      don_gia: d.unit_price, thanh_tien: d.total_price, ghi_chu: d.notes,', '      don_gia: d.gia_ct ?? d.unit_price, thanh_tien: (d.gia_ct ?? d.unit_price) * d.quantity, ghi_chu: d.notes,', 1)], r'✗ M4 ', B),
  ('VS-CT-GHEP-APP-GIAM-BO-CT', [('server/utils/donApp.js', '    giam: coTien ? tinhGiam(o).tong : null,', '    giam: coTien ? tinhGiam(o).tong - tinhGiam(o).giamCt : null,', 1)], r'✗ M4 ', B),
  # (d) KHOP-TIEN-2 danh sách trắng (cong_cu/khop/bang_noi.js): trường chương trình gỡ khỏi bảng → 'Trường chưa xếp' → K5 (KHOPTIEN1) đỏ
  ('BV-CT-GHEP-BANG-NOI-BO-GIAM-CT', [('cong_cu/khop/bang_noi.js', "san_tra: cho('2c', 'đơn sàn'), giam_ct: CT_TIEN,", "san_tra: cho('2c', 'đơn sàn'),", 1)], r'✗ K5 ', 'thu_KHOPTIEN1.js'),
  ('BV-CT-GHEP-BANG-NOI-BO-GIA-CT', [('cong_cu/khop/bang_noi.js', "      ['gia_ct', CT_TIEN], ['ct_phan', CHU]", "      ['ct_phan', CHU]", 1)], r'✗ K5 ', 'thu_KHOPTIEN1.js'),
  # (e) soát phần chat ghép 25.12: bill / hoa_don[] App đơn chương trình — dòng giảm chương trình, 'không tích điểm'; Orders.jsx giá đã trả có gia_ct
  ('BV-CT-BILL-BO-DONG-CT', [('client/src/utils/hoaDon.js', "  if (ct && tien.giam_ct > 0) dongTien.push(", "  if (false) dongTien.push(", 1)], r'✗ M5 ', B),
  ('VS-CT-BILL-DONG-CT-TIEN-GIAM', [('client/src/utils/hoaDon.js', "tien: '−' + dinhDangTien(tien.giam_ct), dam: false });", "tien: '−' + dinhDangTien(ct.tien_giam), dam: false });", 1)], r'✗ M5 ', B),
  ('BV-CT-BILL-VAN-IN-DIEM', [('client/src/utils/hoaDon.js', "  if (ct && !ct.tich_diem) dg.push(", "  if (false) dg.push(", 1)], r'✗ M6 ', B),
  ('VS-CT-BILL-KHONG-DIEM-MOI-CT', [('client/src/utils/hoaDon.js', "  if (ct && !ct.tich_diem) dg.push(", "  if (ct) dg.push(", 1)], r'✗ M6b ', B),
  ('BV-CT-BILL-THIEU-CO-TICH-DIEM', [('server/routes/hoaDon.js', 'giam: giamCt, tich_diem: !!so(dct.tich_diem) } }', 'giam: giamCt } }', 1)], r'✗ M6b ', B),
  ('BV-CT-ORDERS-GIA-DA-TRA-BO-GIA-CT', [('client/src/pages/Orders.jsx', '(it?.gia_ct ?? it?.unit_price)', 'it?.unit_price', 1)], r'✗ L4b ', B),
  # — chat soát thay (soát lần cuối lỗi 4): sổ lượt qua sao lưu → khôi phục máy trống (thu_CT1b_khoiphuc.js)
  ('BV-CT-SAOLUU-BO-SO-LUOT', [('server/routes/backup.js', "  { name: 'pos_don_ct', label:", "  // { name: 'pos_don_ct', label:", 1)], r'✗ K2 ', 'thu_CT1b_khoiphuc.js'),
  ('BV-CT-TRONG-TAI-GIA-GOC', [(BB, "${so(ctMon.gc) ? 'i.gia_ct, ' : ''}i.unit_price, 0)", "i.unit_price, 0)", 1)], r'✗ D7 ', B),   # vòng 2: ca chạy thật
  ('BV-CT-BILL-HE-SO-KHI-TAT-DIEM', [('server/routes/hoaDon.js', " && !(dct && !so(dct.tich_diem));", ";", 1)], r'✗ M3d ', B),
  ('BV-CT-DON-THU', [('server/utils/donThu.js', "  'pos_don_ct',   // CT-1b:", "  // 'pos_don_ct',   // CT-1b:", 1)], r'✗ L5 ', B),
  ('BV-CT-NHAN-COT', [(NK, "giam_pt: '% giảm các món còn lại', ", '', 1)], r'✗ L3 ', B),
  ('BV-CT-HOP-DONG', [(HD, '"data[].kieu", "data[].kenh", "data[].anh", "data[].bat_dau", "data[].ket_thuc"', '', 1)], r'✗ J2 ', B),
  # — soát vòng 2: 4 đột biến người soát cài thấy SỐNG (dot_bien_soat.py) + VS cho chỗ vá vòng sửa 1 —
  ('VS-CT-CHI-KIEM-MON-DAU-TIEN', [(UD, 'if (!hopLe(d)) {', 'if (!hopLe(d) && conMien === ct.mien_so_mon) {', 1)], r'✗ B11 ', B),   # tên kế hoạch §5
  ('VS-CT-TOI-DA-TRONG-KHONG-MIEN', [(UD, 'ct.mien_gia_toi_da == null ? Infinity : ct.mien_gia_toi_da', 'ct.mien_gia_toi_da == null ? 0 : ct.mien_gia_toi_da', 1)],
   r'✗ B12 ', B),   # tên kế hoạch §5
  ('VS-CT-NHAT-KY-MOI-LAN-CHOT-MUON', [(O, "        if (vuotLuot) {", "        if (phien?.muon) {", 1)], r'✗ F4b ', B),
  ('BV-CT-MAN-KHACH-BO-CHUP', [('server/utils/manKhach.js', "ctChup: phien.ct_chup ? JSON.parse(phien.ct_chup) : null })", "ctChup: null })", 1)], r'✗ F5 ', B),
  ('VS-CT-P4-CHI-MA-PT', [(O, "    if (discountCodeId && !ct) {", '    if (discountCodeId && (!ct || finalDiscountType !== "percent")) {', 1)], r'✗ C11 ', B),
  # — soát vòng 2 lỗi 7: tên kế hoạch §5 / §9.8 / §10 còn thiếu (ánh xạ đủ ở trang_thai.md "Tên đột biến kế hoạch") —
  ('BV-CT-BO-KIEM-DANG-BAT', [(CT, "const SQL_DANG_CHAY = 'dang_bat = 1 AND", "const SQL_DANG_CHAY = '1 = 1 AND", 1)], r'✗ A4 ', B),
  ('VS-CT-KET-THUC-LECH-NGAY', [(CT, "ket_thuc IS NULL OR ket_thuc >= ?)", "ket_thuc IS NULL OR ket_thuc > ?)", 1)], r'✗ A4b ', B),
  ('VS-CT-BAT-DAU-BO-KIEM', [(CT, "(bat_dau IS NULL OR bat_dau <= ?)", "(bat_dau IS NULL OR bat_dau <= ? OR 1 = 1)", 1)], r'✗ A4b ', B),
  ('VS-CT-KHONG-HAN-VAN-HET', [(CT, "(ket_thuc IS NULL OR ket_thuc >= ?)", "(ket_thuc >= ?)", 1)], r'✗ (A1|A2) ', B),
  ('VS-CT-GIA-TOI-DA-SIET', [(UD, "&& d.gia_goc <= toiDa", "&& d.gia_goc < toiDa", 1)], r'✗ B7 ', B),
  ('VS-CT-GHI-GIA-0-THANH-NULL', [(O, "item.gia_ct ?? null, item.ct_phan ?? null],", "item.gia_ct || null, item.ct_phan ?? null],", 1)], r'✗ (A1|B5) ', B),
  ('BV-CT-GIAM-LAN-VAO-MA', [('server/routes/hoaDon.js', "const giamCt = so(o.giam_ct);", "const giamCt = 0;", 1)], r'✗ M3 ', B),
  ('VS-CT-CHUP-TU-THAN', [(CT, "const ct = phien?.ctChup ? (Number(phien.ctChup.id) === Number(body.chuong_trinh_id) ? phien.ctChup : null)",
    "const ct = (phien?.ctChup || body.ct_chup) ? (body.ct_chup || phien.ctChup)", 1)], r'✗ A10 ', B),
  ('BV-CT-DOC-CONG-TAC-MAN-HINH', [(CT, "  if (!ct) return loiCt('CT_KHONG_HOP_LE',",
    "  if (ct && body.cong_hang) Object.assign(ct, { cong_hang: true, hang_pt: body.hang_pt || {} });\n  if (!ct) return loiCt('CT_KHONG_HOP_LE',", 1)], r'✗ C10 ', B),
  ('BV-CT-ANH-QUYEN', [(AT, "router.put(`${tien}/:ma/anh`, ...chuQuan, nhanAnh,", "router.put(`${tien}/:ma/anh`, authenticate, nhanAnh,", 1)], r'✗ I4 ', B),
  ('VS-CT-KH-LO-UU-DAI', [(RC, "SELECT id, ma, ten, mo_ta, loai, kieu, kenh, bat_dau, ket_thuc FROM pos_chuong_trinh", "SELECT * FROM pos_chuong_trinh", 1),
    (RC, "({ ma: r.ma, ten: r.ten,", "({ giam_pt: r.giam_pt, ma: r.ma, ten: r.ten,", 1)], r'✗ J1 ', B),   # đọc cả hàng + trả thêm mức giảm
  ('VS-CT-KHONG-VAO-CT-DOC-THAN', [(O, "ct_khong: Number(product.khong_vao_ct) === 1 });", "ct_khong: Number(item.khong_vao_ct ?? product.khong_vao_ct) === 1 });", 1)],
   r'✗ K4 ', B),
]


def ban_sao(thay):
  """Chép server/ + cong_cu/ + client/src ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_ct1b_')
  shutil.copytree(os.path.join(GOC, 'server'), os.path.join(tmp, 'server'), ignore=shutil.ignore_patterns('node_modules'))
  shutil.copytree(os.path.join(GOC, 'cong_cu'), os.path.join(tmp, 'cong_cu'), ignore=shutil.ignore_patterns('node_modules'))
  os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules'))
  shutil.copytree(os.path.join(GOC, 'client', 'src'), os.path.join(tmp, 'client', 'src'))
  shutil.copy(os.path.join(GOC, 'client', 'package.json'), os.path.join(tmp, 'client', 'package.json'))
  os.symlink(os.path.join(GOC, 'client', 'node_modules'), os.path.join(tmp, 'client', 'node_modules'))
  shutil.copy(os.path.join(GOC, HD), os.path.join(tmp, HD))   # ca J2 đọc hợp đồng cạnh cong_cu/
  os.makedirs(os.path.join(tmp, 'tu_chay'), exist_ok=True)   # thu_KHOPTIEN1/2 chạy giả lập: giả lập đọc ten_mien_production (từ chối nếu thiếu)
  shutil.copy(os.path.join(GOC, 'tu_chay', 'cau_hinh.json'), os.path.join(tmp, 'tu_chay', 'cau_hinh.json'))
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
  r = subprocess.run(['node', os.path.join(tmp, 'cong_cu', bai)], cwd=tmp, capture_output=True, text=True, timeout=600)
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
    ids = ' '.join(dict.fromkeys(re.findall(r'✗ (\S+)', '\n'.join(hong))))   # in MỌI ca đỏ — bảng ghi đúng ca thật sự đỏ
    return (ten, 'BẮT', f'{khop[0][:110]} · đỏ: {ids}') if khop else (ten, 'LẠC', f'đỏ nhưng không khớp {mau}: ' + ' | '.join(h[:60] for h in hong[:3]))
  except subprocess.TimeoutExpired:
    return ten, 'LẠC', 'quá hạn 600 s'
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
  with ThreadPoolExecutor(max_workers=3) as ex:
    kq = list(ex.map(lambda d: chay(*d), ds))
  for ten, tt, ghi in kq: print(f'{tt:5} {ten} — {ghi}')
  dem = {t: sum(1 for _, x, _ in kq if x == t) for t in ('BẮT', 'SỐNG', 'HỎNG', 'LẠC')}
  print(f'TỔNG {len(kq)} đột biến · BẮT {dem["BẮT"]} · SỐNG {dem["SỐNG"]} · HỎNG {dem["HỎNG"]} · LẠC {dem["LẠC"]}')
  sys.exit(0 if dem['BẮT'] == len(kq) else 1)
