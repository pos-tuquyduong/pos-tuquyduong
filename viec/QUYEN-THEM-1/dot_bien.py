#!/usr/bin/env python3
"""QUYEN-THEM-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/QUYEN-THEM-1/dot_bien.py [tên...]      (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/QUYEN-THEM-1/dot_bien.py --liet-ke      (chỉ in danh sách)

Khuôn viec/XOA-TK-1/dot_bien.py: chép server/ + client/src/ + cong_cu/gia_lap/ + bài thử + kiem_tra_truoc_khi_giao.js + package.json ra thư mục tạm
(BẢN CHÉP THẬT — chỉ node_modules nối symlink; đích ghi kiểm realpath nằm trong thư mục tạm, K5), thay chuỗi (mỗi chuỗi phải khớp ĐÚNG số lần ghi sẵn —
không khớp là HỎNG, K3), chạy <bản sao>/cong_cu/thu_QUYENTHEM1.js (bài đọc máy chủ + màn theo thư mục của chính nó). BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp
mẫu ĐÚNG ca phải bắt. Bài sập / đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG. Không đụng server/ thật.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
QT, AU, US = 'server/utils/quyenThem.js', 'server/middleware/auth.js', 'server/routes/users.js'
RA, XD, ST = 'server/routes/auth.js', 'server/utils/xacNhanDuyet.js', 'server/routes/settings.js'
VD, VL, IN = 'server/viec/duong.js', 'server/viec/duLieu.js', 'server/routes/in.js'
GN, GC, HO, KE = 'server/routes/goi-nap.js', 'server/routes/gift-card.js', 'server/ho/duong.js', 'server/kenh/duong.js'
NK, NR, DG = 'server/utils/nhatKyCaiDat.js', 'server/routes/nhat-ky-cai-dat.js', 'server/routes/dotGiam.js'
CV, TB, HN = 'server/routes/customers-v2.js', 'server/thong_bao/duong.js', 'server/hoan/duong.js'
LL, BK, NC, DS = 'server/kho/lamLai.js', 'server/routes/backup.js', 'server/nang_cap/103_quyen_them.js', 'server/utils/danhSachQuyen.js'
SJ, QL, MN = 'client/src/pages/Settings.jsx', 'client/src/pages/QuanLy/QuanLy.jsx', 'client/src/pages/QuanLy/menu.js'
LP, XN, XI, AP = 'client/src/components/loiPin.js', 'client/src/components/xinDuyet.js', 'client/src/components/HopXinIn.jsx', 'client/src/utils/api.js'
HH, TI, HP = 'client/src/pages/Orders/HopHoan.jsx', 'client/src/pages/TramIn/index.jsx', 'client/src/components/HoiPin.jsx'
GD, VK, GK = 'client/src/components/HopGuiDuyet.jsx', 'client/src/components/ViKhach.jsx', 'client/src/components/GiftCardKhach.jsx'
DGG, VT, GH = 'client/src/pages/CaiDat/DanhGiaGoogle.jsx', 'server/viec/tinh.js', 'server/utils/gioiHanDangNhap.js'
CN = 'client/src/components/chonNguoiDuyet.jsx'   # vòng sửa 4: phần chọn người duyệt dùng chung
CDV = 'client/src/pages/Viec/CaiDatViec.jsx'   # vòng sửa 5 (soát bảo mật lần 1)

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── vị từ chung (utils/quyenThem.js) ──
  ('VS-DUOC-LAM-MOI-MA', [(QT, "MA_HOP_LE.has(ma) && (user.quyen_them || []).includes(ma));", "MA_HOP_LE.has(ma) && (user.quyen_them || []).length > 0);", 1)], r'✗ D '),
  ('BV-DUOC-LAM-CHU', [(QT, "const duocLam = (user, ma) => user?.role === 'owner' || (", "const duocLam = (user, ma) => (", 1)], r'✗ D qt_'),   # vế owner (soát vòng 1)
  ('BV-DUOC-LAM', [(QT, "(user?.role === 'manager' && MA_HOP_LE.has(ma)", "(false && MA_HOP_LE.has(ma)", 1)], r'✗ D '),
  ('VS-PIN-CHU-CHO-QUAN-LY', [(QT, "  if (user?.role === 'owner') return (await kiemPinChuQuan(pin)).loi || null;", "  if (true) return (await kiemPinChuQuan(pin)).loi || null;", 1)], r'✗ D-PIN '),
  ('BV-PIN-DUYET-DEM', [(QT, "if (luot.chan) return [429,", "if (false) return [429,", 1)], r'✗ C5 '),
  ('BV-PIN-DUYET-CHUA-DAT', [(QT, "if (!String(u?.pin_duyet_bam || '').startsWith('$2')) return", "if (false) return", 1)], r'✗ C1 '),
  ('VS-DAT-PIN-GHI-DE', [(QT, "WHERE id = ? AND role = 'manager' AND pin_duyet_bam IS NULL\"", "WHERE id = ? AND role = 'manager'\"", 1)], r'✗ C3 '),
  ('BV-MAU-PIN', [(QT, "if (!MAU_PIN_DUYET.test(", "if (false && !MAU_PIN_DUYET.test(", 1)], r'✗ C2 '),
  ('VS-DAT-PIN-BO-MAT-KHAU', [(QT, "  if (so.loi) return so.loi;\n", "", 1)], r'✗ C2 '),
  # ── middleware/auth.js ──
  ('BV-MO-O', [(AU, "!!(MO_O[permission] && duocLam(user, MO_O[permission])) || ", "", 1)], r'✗ D'),   # vòng sửa 2: vị từ quaO
  ('VS-MO-O-MOI-QUYEN', [(AU, "MO_O[permission] && duocLam(user, MO_O[permission])", "MO_O[permission] && (user?.quyen_them || []).length > 0", 1)], r'✗ D'),
  ('BV-QUA-O-VAI', [(AU, "|| coQuyen(csdl, user?.role, permission);", "|| false;", 1)], r'✗ D'),   # vòng sửa 2: vế ô theo vai của quaO
  ('BV-REQ-USER-QT', [(AU, "quyen_them: docQuyenThem(dong) };", "quyen_them: [] };", 1)], r'✗ D'),
  # ── routes/users.js ──
  ('BV-LOC-USERS', [(US, "const thay = chu ? users : users.filter((u) => Number(u.id) === Number(req.user.id) || !qt.has(u.role));", "const thay = users;", 1)], r'✗ F1 '),
  ('VS-LOC-BO-MINH', [(US, "users.filter((u) => Number(u.id) === Number(req.user.id) || !qt.has(u.role))", "users.filter((u) => !qt.has(u.role))", 1)], r'✗ F1 '),
  ('BV-QT-CHI-CHU', [(US, "...(chu && role === 'manager' ? {", "...(role === 'manager' ? {", 1)], r'✗ B3 '),
  ('BV-TRAO-CHI-CHU', [(US, "router.put('/:id/quyen-them', authenticate, chiChu,", "router.put('/:id/quyen-them', authenticate,", 1)], r'✗ A3 |✗ E trao'),
  ('VS-TRAO-CHO-NHAN-VIEN', [(US, "if (u.role !== 'manager') return bao(res, [400, 'CHI_TRAO_QUAN_LY'", "if (false) return bao(res, [400, 'CHI_TRAO_QUAN_LY'", 1)], r'✗ A4 '),
  ('VS-TRAO-GHI-DE', [(US, "WHERE id = ? AND role = 'manager' AND quyen_them = ?\", [moi, u.id, cu]", "WHERE id = ? AND role = 'manager' AND ? IS NOT NULL\", [moi, u.id, cu]", 1)], r'✗ A7 '),
  ('BV-NHAT-KY-TRAO', [(US, "      await ghiNkQuyenThem(tx, u, ma, bat, req.user.username);\n", '', 1)], r'✗ A2 '),
  ('BV-NK-DAT-LAI-PIN', [(US, "      await ghiNkQuyenThem(tx, u, 'pin_duyet', false, req.user.username);\n", '', 1)], r'✗ C10 '),
  ('BV-NK-TU-DAT-PIN', [(QT, "    await ghiNkQuyenThem(tx, user, 'pin_duyet', true, user.username);\n", '', 1)], r'✗ C10 '),   # vòng sửa 1: nhật ký trong giao dịch của datPinDuyet
  # vòng sửa 1 (soát lỗi 6): thu ngầm cũng ghi nhật ký · (lỗi 9) không trao cho tài khoản tắt · (nghi ngờ) đặt lại PIN xoá đếm sai
  ('BV-NK-DOI-VAI', [(US, "      if (doiVaiTro && vaiTroMoi !== 'manager') for (const ma of docQuyenThem(user)) await ghiNkQuyenThem(tx, user, ma, false, req.user.username);\n", '', 1)], r'✗ F7b '),
  ('VS-NK-DOI-VAI-BAT', [(US, "for (const ma of docQuyenThem(user)) await ghiNkQuyenThem(tx, user, ma, false, req.user.username);\n      return kq;", "for (const ma of docQuyenThem(user)) await ghiNkQuyenThem(tx, user, ma, true, req.user.username);\n      return kq;", 1)], r'✗ F7b '),
  ('BV-NK-XOA-TK', [(US, "      for (const ma of docQuyenThem(user)) await ghiNkQuyenThem(tx, user, ma, false, req.user.username);   // QUYEN-THEM-1: xoá", "      // xoá", 1)], r'✗ F7c '),
  ('BV-TRAO-TAT', [(US, "      if (bat && !Number(u.is_active)) return", "      if (false) return", 1)], r'✗ A4b '),
  ('VS-TRAO-TAT-CHAN-THU', [(US, "      if (bat && !Number(u.is_active)) return", "      if (!Number(u.is_active)) return", 1)], r'✗ A4b '),
  ('BV-DAT-LAI-XOA-DEM', [(US, "    xoaDemCap(`nv#${u.id}`, 'pin_duyet');", "    // bỏ", 1)], r'✗ C8b '),
  ('VS-DAT-LAI-TRA-IP', [(US, "const { xoaDemCap } = require('../utils/gioiHanDangNhap');", "const { dangNhapDung: xoaDemCap } = require('../utils/gioiHanDangNhap');", 1)], r'✗ C8c '),   # lỗi cũ vòng 2
  ('BV-XOA-DEM-CAP', [(GH, "function xoaDemCap(ip, tenDangNhap) {\n  cap.delete(khoaCap(ip, chuanTen(tenDangNhap)));\n}", "function xoaDemCap() {}", 1)], r'✗ C8b '),
  ('VS-TRAO-TAT-MA-CU', [(US, "[400, 'TK_DANG_TAT',", "[400, 'CHI_TRAO_QUAN_LY',", 1)], r'✗ A4b '),
  ('BV-PERM-CHI-CHU', [(US, "router.get('/permissions', authenticate, chiChu,", "router.get('/permissions', authenticate,", 1)], r'✗ E xem '),
  ('BV-DAT-LAI-CHI-CHU', [(US, "router.delete('/:id/pin-duyet', authenticate, chiChu,", "router.delete('/:id/pin-duyet', authenticate,", 1)], r'✗ C7 |✗ E đặt lại'),
  ('BV-ROI-VAI-XOA-QT', [(US, "${doiVaiTro && vaiTroMoi !== 'manager' && cot.has('quyen_them') ? \", quyen_them = ''\" : ''}", "", 1)], r'✗ F'),
  # ── routes/auth.js · xacNhanDuyet ──
  ('BV-ME-QT', [(RA, "quyen_them: tenQuyenThem(req.user.quyen_them) },", "quyen_them: [] },", 1)], r'✗ B4 '),
  # vòng sửa 1 (soát lỗi 1): ô MO_O tới quầy
  ('BV-ME-MO-O', [(RA, "  ...Object.fromEntries(Object.entries(MO_O).filter(([, m]) => ma.includes(m)).map(([o]) => [o, true])),\n", "", 1)], r'✗ B4[bc] '),
  ('VS-ME-MO-O-MOI-O', [(RA, "Object.entries(MO_O).filter(([, m]) => ma.includes(m))", "Object.entries(MO_O).filter(() => ma.length > 0)", 1)], r'✗ B4b '),
  ('BV-ME-QUYEN-MA', [(RA, "  ...Object.fromEntries(ma.map((m) => [m, true])),\n", "", 1)], r'✗ B[47] '),
  ('BV-XN-PIN-DUYET', [(XD, "return kiemPinDuyet(user?.id, body?.pin_duyet);",
                        "return (await require('./gioiHanMatKhau').soMatKhauNhanVien(user?.id, String(body?.mat_khau ?? ''))).loi || null;", 1)], r'✗ C[14] |✗ G7 '),
  # ── settings.js: mỗi khoá đúng mã của nó ──
  ('BV-ST-TBKM', [(ST, "if (khoaTbkm.length && !duocLam(req.user, 'qt_thong_bao'))", "if (khoaTbkm.length && req.user.role !== 'owner')", 1)], r'✗ D qt_thong_bao · Cài đặt tbkm'),
  ('BV-ST-TANG', [(ST, "if (khoaTang.length && !duocLam(req.user, 'qt_qua'))", "if (khoaTang.length && req.user.role !== 'owner')", 1)], r'✗ D qt_qua · trần tặng'),
  ('VS-ST-XOA-TK-NHAM', [(ST, "if (KHOA_XOA_TK in settings && !duocLam(req.user, 'qt_xoa_tk_khach'))", "if (KHOA_XOA_TK in settings && !duocLam(req.user, 'qt_qua'))", 1)], r'✗ D qt_xoa_tk_khach · công tắc'),
  ('BV-ST-BKK', [(ST, "if (KHOA_BAN_KHONG_KIEM in settings && !duocLam(req.user, 'qt_ban_khong_kiem'))", "if (KHOA_BAN_KHONG_KIEM in settings && req.user.role !== 'owner')", 1)], r'✗ D qt_ban_khong_kiem · bán không'),
  ('VS-ST-HOA-DON-NHAM', [(ST, "if (KHOA_HOA_DON_HIEN in settings && !duocLam(req.user, 'qt_hoa_don'))", "if (KHOA_HOA_DON_HIEN in settings && !duocLam(req.user, 'qt_qua'))", 1)], r'✗ D qt_hoa_don · công tắc'),
  ('BV-ST-DOI-QUA', [(ST, "if (KHOA_DOI_QUA in settings && !duocLam(req.user, 'qt_ban_khong_kiem'))", "if (KHOA_DOI_QUA in settings && req.user.role !== 'owner')", 1)], r'✗ D qt_ban_khong_kiem · đổi điểm'),
  ('BV-ST-THE-VI', [(ST, "if (KHOA_THE_VI in settings && !duocLam(req.user, 'qt_ban_khong_kiem'))", "if (KHOA_THE_VI in settings && req.user.role !== 'owner')", 1)], r'✗ D qt_ban_khong_kiem · thẻ Ví'),
  ('BV-ST-SO-NGAY', [(ST, "      if (!duocLam(req.user, 'qt_hoa_don')) return res.status(403).json({ success: false, error: 'Chỉ chủ quán đổi nhãn",
                      "      if (req.user.role !== 'owner') return res.status(403).json({ success: false, error: 'Chỉ chủ quán đổi nhãn", 1)], r'✗ D qt_hoa_don · số ngày'),
  ('BV-ST-DANH-GIA', [(ST, "key.startsWith('danh_gia_')) && !duocLam(req.user, 'qt_hoa_don'))", "key.startsWith('danh_gia_')) && req.user.role !== 'owner')", 1)], r'✗ D qt_hoa_don · Cài đặt đánh giá'),
  ('BV-ST-QUA-CHAO', [(ST, "      if (!duocLam(req.user, 'qt_qua')) return res.status(403).json({ success: false, error: 'Chỉ chủ quán đổi quà chào mừng'",
                       "      if (req.user.role !== 'owner') return res.status(403).json({ success: false, error: 'Chỉ chủ quán đổi quà chào mừng'", 1)], r'✗ D qt_qua · quà chào'),
  ('BV-ST-GIOI-THIEU', [(ST, "      if (!duocLam(req.user, 'qt_qua')) return res.status(403).json({ success: false, error: 'Chỉ chủ quán đổi cài đặt giới",
                         "      if (req.user.role !== 'owner') return res.status(403).json({ success: false, error: 'Chỉ chủ quán đổi cài đặt giới", 1)], r'✗ D qt_qua · giới thiệu'),
  # ── cửa có PIN (Q3) ──
  ('BV-IN', [(IN, "chiChuHoac('qt_may_in',", "chiChuHoac('qt_khong_co',", 1)], r'✗ D qt_may_in '),
  ('VS-IN-NHAM-MA', [(IN, "chiChuHoac('qt_may_in',", "chiChuHoac('qt_giao_viec',", 1)], r'✗ D qt_may_in '),
  ('VS-IN-PIN-CHU', [(IN, "const sai = await xacNhanPin(req.user, req.body?.pin);", "const sai = (await require('../utils/pinChuQuan').kiemPinChuQuan(req.body?.pin)).loi;", 1)], r'✗ D qt_may_in · (tạo|thu)'),
  ('BV-GOI-NAP', [(GN, "chiChuHoac('qt_goi_nap',", "chiChuHoac('qt_khong_co',", 1)], r'✗ D qt_goi_nap · thêm gói|✗ D-PIN '),
  ('BV-GIFT', [(GC, "chiChuHoac('qt_goi_nap', 'Chỉ chủ quán sửa gift card')", "chiChuHoac('qt_khong_co', 'Chỉ chủ quán sửa gift card')", 1)], r'✗ D qt_goi_nap · (Cài đặt gift|thêm mệnh|huỷ gift)'),
  ('BV-GIFT-IN', [(GC, "if (coPin && !duocLam(req.user, 'qt_goi_nap'))", "if (coPin && req.user.role !== 'owner')", 1)], r'✗ D qt_goi_nap · in lại'),
  ('BV-HO', [(HO, "chiChuHoac('qt_ho_kenh', 'Chỉ chủ quán thêm / sửa hộ", "chiChuHoac('qt_khong_co', 'Chỉ chủ quán thêm / sửa hộ", 1)], r'✗ D qt_ho_kenh · (thêm hộ|lịch)'),
  ('VS-HO-PIN-CHU', [(HO, "quaPin(req, res, true)", "quaPin(req, res)", 3)], r'✗ D-PIN quản lý được trao hộ'),
  ('BV-KENH', [(KE, "chiChuHoac('qt_ho_kenh', 'Chỉ chủ quán thêm / sửa kênh", "chiChuHoac('qt_khong_co', 'Chỉ chủ quán thêm / sửa kênh", 1)], r'✗ D qt_ho_kenh · (thêm kênh|giá riêng)'),
  ('VS-KENH-PIN-CHU', [(KE, "const sai = await xacNhanPin(req.user, req.body?.pin);", "const sai = (await require('../utils/pinChuQuan').kiemPinChuQuan(req.body?.pin)).loi;", 1)], r'✗ D-PIN quản lý được trao hộ'),
  ('BV-CAI-DAT-VIEC', [(VD, "chiChuHoac('qt_giao_viec', 'Chỉ chủ quán sửa Cài đặt việc')", "checkRole('owner')", 1)], r'✗ D qt_giao_viec '),
  ('VS-CAI-DAT-VIEC-PIN-CHU', [(VD, "    const pin = await xacNhanPin(req.user, req.body?.pin);\n    if (pin) return traLoi(res, pin);",
                                "    const pin = (await require('../utils/pinChuQuan').kiemPinChuQuan(req.body?.pin)).loi;\n    if (pin) return traLoi(res, pin);", 1)], r'✗ D qt_giao_viec '),
  # vòng sửa 5 (soát bảo mật lần 1): "Cài đặt giao việc" không mở loại việc có tiền
  ('BV-VIEC-TIEN', [(VD, "  if (tien.length && !duocLam(req.user, CHI_CHU)) {", "  if (false && tien.length && !duocLam(req.user, CHI_CHU)) {", 1)], r'✗ S2 '),
  ('VS-VIEC-TIEN-CHI-AI-DUYET', [(VD, ".filter((ma) => tinh.LOAI[ma].tien);", ".filter((ma) => tinh.LOAI[ma].tien && 'ai_duyet' in k.thay[ma]);", 1)], r'✗ S3 '),
  ('VS-VIEC-TIEN-VI-TU-QUYEN', [(VD, "  if (tien.length && !duocLam(req.user, CHI_CHU)) {", "  if (tien.length && !duocLam(req.user, 'qt_giao_viec')) {", 1)], r'✗ S2 '),
  ('VS-VIEC-TIEN-CHAN-HET', [(VD, ".filter((ma) => tinh.LOAI[ma].tien);", ".filter(() => true);", 1)], r'✗ S4 '),
  ('BV-LOAI-TIEN-CHINH-VI', [(VT, "am: 'duyet_tien', tien: true, macDinh: { ai_duyet: 'chu', de_biet: 1, het_han_phut: 240, im_ngoai_gio: 0 } },\n  kim_cuong",
                             "am: 'duyet_tien', macDinh: { ai_duyet: 'chu', de_biet: 1, het_han_phut: 240, im_ngoai_gio: 0 } },\n  kim_cuong", 1)], r'✗ S[12] '),
  ('VS-LOAI-TIEN-LAM-LAI', [(VT, "lam_lai: { ten: 'Làm lại ly (vượt hạn mức nội bộ)', am: 'duyet_kho', macDinh:", "lam_lai: { ten: 'Làm lại ly (vượt hạn mức nội bộ)', am: 'duyet_kho', tien: true, macDinh:", 1)], r'✗ S[14] '),
  ('BV-CDV-KHOA-TIEN', [(CDV, "const khoaTien = pinDuyet && !!l.tien;", "const khoaTien = false;", 1)], r'✗ S6 '),
  ('VS-CDV-KHOA-THIEU-O', [(CDV, "style={{ width: 90 }} disabled={!laChu} min=", "style={{ width: 90 }} disabled={!laChuTong} min=", 1)], r'✗ S6 '),
  ('VS-CDV-KHOA-SUONG', [(CDV, "const laChu = laChuTong && !khoaTien;", "const laChu = laChuTong;", 1)], r'✗ S6 '),
  # ── cửa một dòng ──
  ('BV-NK-KHOI-PHUC', [(NK, "if (!nguoiKhoiPhucDuoc(req.user, cua)) return", "if (req.user?.role !== 'owner') return", 1)], r'✗ D qt_khoi_phuc · khôi phục'),   # vòng sửa 1: cổng dùng vị từ chung
  ('BV-NK-DUNG', [(NR, "    if (!duocLam(req.user, 'qt_khoi_phuc')) return res.status(403)", "    if (req.user.role !== 'owner') return res.status(403)", 1)], r'✗ D qt_khoi_phuc · dựng'),
  ('BV-DOT-GIAM', [(DG, "const chuQuan = (req) => duocLam(req.user, 'qt_giam_gia');", "const chuQuan = (req) => req.user.role === 'owner';", 1)], r'✗ D qt_giam_gia '),
  ('BV-DA-XOA', [(CV, '!duocLam(req.user, "qt_xoa_tk_khach")', 'req.user.role !== "owner"', 1)], r'✗ D qt_xoa_tk_khach · danh sách'),
  ('BV-TB-GUI-THU', [(TB, "if (!duocLam(req.user, 'qt_thong_bao')) return res.status(403)", "if (req.user.role !== 'owner') return res.status(403)", 1)], r'✗ D qt_thong_bao · gửi thử'),
  ('VS-TB-CO-VAI', [(TB, "la_chu_quan: duocLam(req.user, 'qt_thong_bao'),", "la_chu_quan: req.user.role === 'owner',", 1)], r'✗ D-Q4 '),
  ('BV-HOAN', [(HN, "const lamThang = duocLam(req.user, 'qt_hoan_tien');", "const lamThang = req.user.role === 'owner';", 1)], r'✗ D qt_hoan_tien'),
  ('BV-KHOI-TAO-TRUONG', [(TB, "la_chu_quan: duocLam(req.user, 'qt_thong_bao'), duoc_sua: H.VAI_SUA_TIN.includes(req.user.role), sdt_quan: await sdtQuan(),",
                           "la_chu_quan: duocLam(req.user, 'qt_thong_bao'),", 1)], r'✗ D-Q4 K5 khoi-tao'),
  ('BV-LOI-TU-LAM', [('server/viec/duLieu.js', "'Bạn làm thẳng được — gõ PIN duyệt của bạn, không cần xin'", "'Bạn làm thẳng được — gõ mật khẩu đăng nhập, không cần xin'", 1)], r'✗ I9 '),
  ('BV-BUOC-103-THIEU-BANG', [(NC, "  if (await coBang('pos_users')) {", "  if (true) {", 1)], r'✗ H4 '),
  ('BV-LAM-LAI', [(LL, "const vuot = !duocLam(user, 'qt_lam_lai') && ", "const vuot = user.role !== 'owner' && ", 1)], r'✗ D qt_lam_lai'),
  # ── luật 12: xin in gift đích danh ──
  ('BV-CHON-NGUOI-DUYET', [(VL, "tinh.congPhut(luc, phut), nd.chon.username]);", "tinh.congPhut(luc, phut), null]);", 1)], r'✗ G[236] '),
  ('BV-CHON-XIN-VIEC', [(VL, "tuLam ? luc : null, nd ? nd.chon.username : null]);", "tuLam ? luc : null, null]);", 1)], r'✗ G1[013] '),   # vòng sửa 2: luật 12 Chỉnh ví / Huỷ gift
  ('VS-LOAI-CHON-THIEU', [(VT, "const LOAI_CHON = ['in_gift', 'chinh_vi', 'huy_gift'];", "const LOAI_CHON = ['in_gift', 'chinh_vi'];", 1)], r'✗ G(8|13) '),
  ('BV-LOAI-CHON-ROUTE', [(VD, "if (!tinh.LOAI_CHON.includes(req.query?.loai)) return { data: [] };", "if (req.query?.loai !== 'in_gift') return { data: [] };", 1)], r'✗ G9 '),
  ('VS-CHON-XIN-LAM-THANG', [(VL, "const nd = !tuLam && tinh.LOAI_CHON.includes(loai)", "const nd = tinh.LOAI_CHON.includes(loai)", 1)], r'✗ (D|G)'),
  ('VS-CHON-SAI-KHONG-CHAN', [(VL, "const chon = nguoiDuyet === undefined || nguoiDuyet === null ? ds[0] : ds.find((n) => n.username === nguoiDuyet);",
                               "const chon = ds.find((n) => n.username === nguoiDuyet) || ds[0];", 1)], r'✗ G5 '),
  ('BV-NGUOI-DUYET-CUA', [(VD, "router.get('/nguoi-duyet', doc(", "router.get('/nguoi-duyet-cu', doc(", 1)], r'✗ G1 '),
  # ── sao lưu · bước 103 · danh sách ô ──
  ('BV-BACKUP-PIN', [(BK, "boCot: ['password', 'pin_duyet_bam'] }", "boCot: ['password'] }", 1)], r'✗ H3 '),
  ('BV-BACKUP-NHAT-KY', [(BK, "  { name: 'pos_quyen_them_nk', label: 'Nhật ký trao quyền thêm', key: 'id' },", "", 1)], r'✗ H3 '),
  ('BV-BUOC-103-TAT', [(NC, "  if (await coBang('pos_permissions')) await tx.run(\"UPDATE pos_permissions SET allowed = 0 WHERE permission = 'manage_permissions' AND role <> 'owner'\");\n", "", 1)], r'✗ H2 '),
  ('BV-DS-QUYEN', [(DS, "  q('manage_users', 'Nhân viên & cài đặt',",
                    "  q('manage_permissions', 'Nhân viên & cài đặt', 'Xem \"Ai được làm gì\"', 'Quản lý › Ai được làm gì (lưu: chỉ chủ quán)', 0, 0),\n  q('manage_users', 'Nhân viên & cài đặt',", 1)], r'✗ E ô '),
  # ── màn hình ──
  ('BV-KHOI-CHU', [(SJ, "return laChuQuan && sua?.role === 'manager' && (", "return sua?.role === 'manager' && (", 1)], r'✗ I1 '),
  ('BV-NHAN-SO-QUYEN', [(SJ, " +{u.quyen_them.length} quyền</span>", " quyền</span>", 1)], r'✗ I1 '),
  ('BV-DONG-NHO', [(QL, "{user?.quyen_them?.length > 0 && (", "{true && (", 1)], r'✗ I3 '),
  ('BV-MENU-PERM', [(MN, "to: '/settings?the=permissions', quyen: 'chi_chu_quan',", "to: '/settings?the=permissions', quyen: 'manage_permissions',", 1)], r'✗ I4 '),
  ('BV-LOI-PIN-DUYET', [(LP, "PIN_DUYET_SAI|", "", 1)], r'✗ I5 '),
  ('BV-XIN-GUI-PIN', [(XN, "pin_duyet: pinDuyet", "mat_khau: pinDuyet", 1)], r'✗ I6 '),
  ('BV-XIN-IN-CHON', [(XI, "  const nd = useNguoiDuyet('in_gift');", "  const nd = { ds: [], nguoi: '', setNguoi() {}, loiTai: '' };", 1)], r'✗ I(7|18) '),
  ('VS-XIN-IN-BO-NGUOI', [(XI, "await viecApi.xinIn(the.id, ma, chu.trim(), nd.nguoi);", "await viecApi.xinIn(the.id, ma, chu.trim());", 1)], r'✗ I18 '),   # vòng sửa 4
  ('BV-VAN-TAY-PIN', [(AP, " || k === 'pin_duyet' ? undefined : v));", " ? undefined : v));", 1)], r'✗ I8 '),
  # vòng sửa 1 (soát lỗi 2): khôi phục ở cửa tự đòi PIN chủ quán — chỉ chủ quán, cờ + cổng + dựng yêu cầu CÙNG vị từ
  ('BV-KP-CHI-CHU', [(NK, "(duocLam(user, CHI_CHU) || !CUA_CHI_CHU_KHOI_PHUC.has(cua))", "true", 1)], r'✗ D-KP '),
  ('VS-KP-CO-BO-CUA', [(NR, "    if (!nk.nguoiKhoiPhucDuoc(req.user, d.cua)) return res.status(403)", "    if (!nk.nguoiKhoiPhucDuoc(req.user, 'x')) return res.status(403)", 1)], r'✗ D-KP '),
  ('BV-KP-CONG-CUA', [(NK, "  if (!ma || !nguoiKhoiPhucDuoc(user, d.cua) || (rieng && !duocLam(user, rieng))) return false;\n  return ma === CHI_CHU || ma.startsWith('qt_') ? duocLam(user, ma) : require('../middleware/auth').quaO(csdl, user, ma);",
    "  if (!ma || !nguoiKhoiPhucDuoc(user, d.cua)) return false;\n  return true;", 1)], r'✗ D-KP2 '),   # vòng sửa 2: luật 5
  ('VS-KP-QT-KHOA', [(NK, "const QT_KHOA = { cai_dat: { doi_qua_bat: 'qt_ban_khong_kiem' } };", "const QT_KHOA = { cai_dat: {} };", 1)], r'✗ D-KP[24] '),
  ('VS-KP-CONG-LECH', [(NK, "mon: 'sua_mon_gia', gia_loat", "mon: 'manage_settings', gia_loat", 1)], r'✗ D-KP4 '),
  ('VS-KP-CO-BO-CONG', [(NR, "khoi_phuc_duoc: nk.khoiPhucDuoc(d) && await duoc(d)", "khoi_phuc_duoc: nk.khoiPhucDuoc(d) && nk.nguoiKhoiPhucDuoc(req.user, d.cua)", 1)], r'✗ D-(KP2|Q4) '),   # lỗi cũ vòng 2
  ('BV-KP-DUNG-CONG', [(NR, "    if (!(await nk.nguoiKhoiPhucDong({ query }, req.user, d))) return res.status(403)", "    if (false) return res.status(403)", 1)], r'✗ D-KP2 '),
  ('BV-KP-DUNG-YC', [(NR, "    if (!nk.nguoiKhoiPhucDuoc(req.user, d.cua)) return", "    if (false) return", 1)], r'✗ D-KP '),
  # vòng sửa 1 (soát lỗi 3): huỷ thẳng gift card chỉ chủ quán
  ('BV-HUY-GIFT-CHI-CHU', [(GC, "router.post('/:id/huy', authenticate, chiChuHoac(CHI_CHU, 'Chỉ chủ quán sửa gift card'),", "router.post('/:id/huy', authenticate, chiChuQuan,", 1)], r'✗ E huỷ thẳng'),
  # vòng sửa 1 (soát lỗi 7): sổ chỉ-thêm không khôi phục bằng tệp · /backup/info chỉ owner thấy
  ('BV-BK-KHONG-KP', [(BK, "  'pos_quyen_them_nk',   // QUYEN-THEM-1: nhật ký trao quyền chỉ-thêm", "  // QUYEN-THEM-1: nhật ký trao quyền chỉ-thêm", 1)], r'✗ H5 '),
  ('BV-BK-INFO-AN', [(BK, "      if (BANG_CHI_CHU_XEM.includes(t.name) && !duocLam(req.user, CHI_CHU)) continue;", "", 1)], r'✗ H6 '),
  ('VS-BK-INFO-AN-CA-CHU', [(BK, "      if (BANG_CHI_CHU_XEM.includes(t.name) && !duocLam(req.user, CHI_CHU)) continue;", "      if (BANG_CHI_CHU_XEM.includes(t.name)) continue;", 1)], r'✗ H6 '),
  # vòng sửa 1 (soát lỗi 5): ô PIN nằm trên màn — đường đặt PIN lần đầu
  ('BV-HOAN-DAT-PIN', [(HH, "  const lyDo = (e) => { if (e?.code === 'CAN_DAT_PIN_DUYET') setCanDat(true); return lyDoLoi(e); };", "  const lyDo = lyDoLoi;", 1)], r'✗ I11 '),
  ('VS-HOAN-HOIPIN-TRONG-NEN', [(HH, "      </NenHoan>\n      {/* ngoài NenHoan", "      {/* ngoài NenHoan", 1), (HH, "loiKhac={(e) => baoLoi('Chưa đặt được PIN duyệt', lyDoLoi(e))} />\n    </>", "loiKhac={(e) => baoLoi('Chưa đặt được PIN duyệt', lyDoLoi(e))} />\n      </NenHoan>\n    </>", 1)], r'✗ I11 '),
  ('BV-TRAM-DAT-PIN', [(TI, "if (e?.code === 'CAN_DAT_PIN_DUYET') setCanDat(true); else baoLoi", "baoLoi", 1)], r'✗ I1[23] '),
  ('BV-HOIPIN-DAT-NGAY', [(HP, "setDat(datNgay ? { mat_khau: '', pin_lai: '' } : null);", "setDat(null);", 1)], r'✗ I10 '),
  # ── vòng sửa 2: màn dựng THẬT (HoiPin 409, hộp chọn người, Đánh giá Google) + nối tĩnh ──
  ('BV-HOIPIN-409', [(HP, "          if (e?.code === 'PIN_DUYET_DA_CO') { setDat(null);", "          if (false) { setDat(null);", 1)], r'✗ I10c '),
  ('BV-GD-MAC-DINH', [(CN, "setNguoi(r.data?.[0]?.username || '');", "setNguoi('');", 1)], r'✗ I1[58] '),   # vòng sửa 4: neo dời sang phần chung
  ('VS-GD-RONG-VAN-GUI', [(GD, "    if (!nd.nguoi) { setLoi(CHUA_CO_NGUOI); return; }\n", "", 1)], r'✗ I15b '),
  ('VS-GD-GUI-SAI-NGUOI', [(GD, "    await guiDi(nd.nguoi);", "    await guiDi(nd.ds?.[0]?.username);", 1)], r'✗ I15 '),
  ('BV-VI-GUI-NGUOI', [(VK, "guiXin('chinh_vi', { ...duVi(), nguoi_duyet: n })", "guiXin('chinh_vi', duVi())", 1)], r'✗ I16a '),
  ('BV-GIFT-GUI-NGUOI', [(GK, "guiXin('huy_gift', { ...guiDuyet.du, nguoi_duyet: n })", "guiXin('huy_gift', guiDuyet.du)", 1)], r'✗ I16b '),
  # ── vòng sửa 4 (soát vòng 3) ──
  ('BV-VI-NUT-XIN', [(VK, "  const xinVi = () => setGuiDuyet(true);", "  const xinVi = () => {};", 1)], r'✗ I16a '),   # đột biến tay của người soát vòng 3 (SỐNG trước vòng 4)
  ('BV-GIFT-NUT-XIN', [(GK, "    if (!laChu && cachHuy === 'xin') { setGuiDuyet({ du, ma: t.ma_the }); return; }", "    if (!laChu && cachHuy === 'xin') { return; }", 1)], r'✗ I16b '),   # như trên
  ('BV-GD-MOT-NGUOI-HOI', [(GD, "  useEffect(() => { if (motNguoi) guiDi(motNguoi); }, [motNguoi]);", "", 1), (GD, "(motNguoi && !loi)", "false", 1)], r'✗ I15c '),   # luôn vẽ hộp (lỗi vòng 3)
  ('VS-GD-MOT-NGUOI-KHONG-GUI', [(GD, "  useEffect(() => { if (motNguoi) guiDi(motNguoi); }, [motNguoi]);", "", 1)], r'✗ I15c '),   # ẩn hộp mà không gửi
  ('BV-CHON-MOT-NGUOI-O', [(CN, "  if (ds?.length === 1) return <div style={{ marginTop: 8 }}>Gửi {tenNguoi(ds[0])} duyệt</div>;\n", "", 1)], r'✗ I18 '),
  ('BV-SAO-TAT-KHOA', [(SJ, "disabled={dang || (!Number(sua.is_active) && !co.includes(q.ma))}", "disabled={dang}", 1)], r'✗ I17 '),
  ('VS-HOAN-PIN-RONG', [(HH, "chay={async (p) => { doi('pin', p);", "chay={async (p) => { doi('pin', '');", 1)], r'✗ I11 '),
  ('BV-DG-QL-GUI-TRONG', [(DGG, "...(chu || String(sauGio).trim() ?", "...(true ?", 1), (DGG, "...(chu || String(cachNgay).trim() ?", "...(true ?", 1)], r'✗ I14b '),
  ('VS-DG-CHU-BO-TRONG', [(DGG, "...(chu || String(sauGio).trim() ?", "...(String(sauGio).trim() ?", 1)], r'✗ I14a '),
  ('BV-DG-QL-DOC-NHAT-KY', [(DGG, "chu ? api.get('/kh/danh-gia/nhat-ky') : {}", "api.get('/kh/danh-gia/nhat-ky')", 1)], r'✗ I14b '),
]
BAI = 'thu_QUYENTHEM1.js'
CHEP_TEP = ['cong_cu/' + BAI, 'kiem_tra_truoc_khi_giao.js', 'package.json']


def ban_sao(thay):
  """Chép server/ + client/src/ + cong_cu/gia_lap/ + CHEP_TEP ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_quyenthem1_')
  shutil.copytree(os.path.join(GOC, 'server'), os.path.join(tmp, 'server'), ignore=shutil.ignore_patterns('node_modules'))
  shutil.copytree(os.path.join(GOC, 'client', 'src'), os.path.join(tmp, 'client', 'src'))
  shutil.copytree(os.path.join(GOC, 'cong_cu', 'gia_lap'), os.path.join(tmp, 'cong_cu', 'gia_lap'))
  for f in CHEP_TEP:
    shutil.copy2(os.path.join(GOC, f), os.path.join(tmp, f))
  os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules'))
  os.symlink(os.path.join(GOC, 'client', 'node_modules'), os.path.join(tmp, 'client', 'node_modules'))   # vòng sửa 2: esbuild dựng màn THẬT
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
  r = subprocess.run(['node', os.path.join(tmp, 'cong_cu', BAI)], cwd=tmp, capture_output=True, text=True, timeout=400)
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
  ten = [a for a in sys.argv[1:] if not a.startswith('--')]
  lam = [d for d in DOT_BIEN if not ten or d[0] in ten]
  if ten and len(lam) != len(set(ten)):
    print('✗ tên lạ: ' + ', '.join(sorted(set(ten) - {d[0] for d in lam}))); sys.exit(2)
  ok, tom = doi_chung()
  print(f'ĐỐI CHỨNG {BAI} (bản sao chưa đột biến): {"xanh" if ok else "ĐỎ"} — {tom}')
  if not ok:
    print('✗ đối chứng đỏ — kết quả đột biến vô nghĩa'); sys.exit(2)
  with ThreadPoolExecutor(max_workers=3) as ex:
    kq = list(ex.map(lambda d: chay(*d), lam))
  for t, tt, ly in kq: print(f'  {tt:5} {t:28} {ly}')
  bat = sum(1 for _, tt, _ in kq if tt == 'BẮT')
  print(f'\nĐỘT BIẾN QUYEN-THEM-1: {bat}/{len(kq)} bị bắt')
  sys.exit(0 if bat == len(kq) else 1)
