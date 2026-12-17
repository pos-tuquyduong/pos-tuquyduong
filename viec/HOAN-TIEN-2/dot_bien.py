#!/usr/bin/env python3
"""HOAN-TIEN-2 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/HOAN-TIEN-2/dot_bien.py [tên...]           (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/HOAN-TIEN-2/dot_bien.py --liet-ke          (chỉ in danh sách)
    python3 viec/HOAN-TIEN-2/dot_bien.py --help

Khuôn viec/LAM-TRON-1/dot_bien.py: chép server/ + cong_cu/ ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink), thay chuỗi (mỗi chuỗi phải khớp
ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy bài thử TRONG bản sao (`node <tạm>/cong_cu/<bài>` — bài đọc server/ cạnh nó).
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG. Không đụng server/ thật, data/, Turso.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
HT, HD, HR = 'server/hoan/tinh.js', 'server/hoan/duLieu.js', 'server/hoan/duong.js'
VD, TD, DT = 'server/viec/duLieu.js', 'server/utils/tienDaTra.js', 'server/utils/diemThat.js'
O, DM, DS, RP = 'server/routes/orders.js', 'server/routes/damages.js', 'server/utils/doiSoat.js', 'server/routes/reports.js'
DA, DTH, XT, BK = 'server/utils/donApp.js', 'server/utils/donThu.js', 'server/utils/xoaTaiKhoan.js', 'server/routes/backup.js'
HDN, RF = 'server/routes/hoaDon.js', 'server/routes/refunds.js'
HP, AU = 'server/utils/helpers.js', 'server/middleware/auth.js'
BB = 'cong_cu/gia_lap/bat_bien.js'
B ='thu_HOANTIEN2.js'

TRAN = 'Math.min(me + con, tienMatHoan(o) + Number(o.transfer_amount || 0) - await hoanNgoaiDaGhi(tx, o.id))'
HOAN_CHO = "+ (SELECT COUNT(*) FROM pos_yeu_cau WHERE khach_sdt = ? AND loai = 'hoan_tien' AND trang_thai = 'cho' AND het_han > ?)"
KET_DT = "UNION ALL SELECT 'd' || order_id, DATE(luc), -so_tien FROM pos_hoan_tien WHERE cach = 'tien_mat' AND order_id IN ${trong(idDon)}\n"
KET_DS = '+ (SELECT COALESCE(SUM(so_tien), 0) FROM pos_hoan_tien WHERE cach = ? AND DATE(luc) BETWEEN ? AND ?) AS n'
APP_Q = "SELECT order_id, so_tien, cach, luc FROM pos_hoan_tien WHERE cach <> 'vao_vi' AND order_id IN"
APP_PUSH = 'push({ so_tien: Number(h.so_tien), cach: h.cach, luc: h.luc })'

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗, bài)
DOT_BIEN = [
  # ── thân yêu cầu (hoan/tinh.js kiemThan) · đường ──
  ('VS-SO-TIEN-0', [(HT, 'soTien <= 0) return', 'soTien < 0) return', 1)], r'✗ H3d ', B),
  ('BV-CK-BAT-BUOC-TK', [(HT, "if (b.cach === 'chuyen_khoan') {", 'if (false) {', 1)], r'✗ H7a ', B),
  ('VS-IN-LAI-LAN-1', [(HT, '(lan > 1 ? `IN LẠI', '(lan >= 1 ? `IN LẠI', 1)], r'✗ H9a ', B),
  ('BV-MA-GUI-BAT-BUOC', [(HR, "MAU_MA_GUI.test(b.ma_gui))) return", "MAU_MA_GUI.test(b.ma_gui)) && false) return", 1)], r'✗ H28b ', B),
  ('BV-PIN-CHU-QUAN', [(HR, 'const sai = await xacNhanNguoiDuyet(req.user, b);', 'const sai = null;', 1)], r'✗ H6c ', B),
  ('VS-QUAN-LY-LAM-THANG', [(HR, "const lamThang = req.user.role === 'owner';", "const lamThang = req.user.role !== 'staff';", 1)], r'✗ H(1c|1d|4|5|6a|6b) ', B),
  ('BV-ANH-KIEU-THAT', [(HR, '? loaiAnh(req.body) : null;', "? 'image/jpeg' : null;", 1)], r'✗ H8b ', B),
  # ── chặn đơn · trần (hoan/duLieu.js) ──
  ('BV-TRAN-HOAN', [(HD, TRAN, 'me + con', 1)], r'✗ H22a ', B),
  ('VS-TRAN-BO-HOAN-TRUOC', [(HD, '- await hoanNgoaiDaGhi(tx, o.id))), conLai', '- 0)), conLai', 1)], r'✗ H22c ', B),
  ('VS-CACH-VAO-VI-KHACH-LE', [(HD, "...(coTaiKhoan(o.customer_phone) ? ['vao_vi'] : [])", "...['vao_vi']", 1)], r'✗ H7f ', B),
  ('BV-VAO-VI-KHONG-TK', [(HD, "if (!cachCua(o).includes(k.cach)) return", 'if (false) return', 1),
                          (HD, "if (!cachCua(o).includes(d.cach)) return", 'if (false) return', 1)], r'✗ H7f ', B),
  ('BV-VUOT-TRAN-LUC-XIN', [(HD, 'if (k.soTien > tran) return', 'if (false) return', 1)], r'✗ H3b ', B),
  ('VS-VUOT-TRAN-BANG', [(HD, 'if (k.soTien > tran) return', 'if (k.soTien >= tran) return', 1)], r'✗ H3c ', B),
  ('BV-VUOT-TRAN-LUC-DUYET', [(HD, 'if (!(d.so_tien > 0) || d.so_tien > tran) return', 'if (false) return', 1)], r'✗ H18c ', B),
  ('BV-NGUOI-DUYET-CHON', [(HD, "if (!lamThang && !chon) return loi(400, 'NGUOI_DUYET_SAI'", "if (false) return loi(400, 'NGUOI_DUYET_SAI'", 1)], r'✗ H6a ', B),
  ('VS-BO-NGUOI-DUYET-CHON', [(HD, 'duLieu, duyetBoi,', 'duLieu, null,', 1)], r'✗ H4a ', B),
  ('BV-CHU-DANG-CHO', [(HD, 'if (lamThang && await tx.queryOne("SELECT 1 AS c FROM pos_yeu_cau', 'if (false && await tx.queryOne("SELECT 1 AS c FROM pos_yeu_cau', 1)],
   r'✗ H16b ', B),
  ('BV-MOT-YEU-CAU-CHO', [(HD, "if (r.changes !== 1) return loi(409, 'DANG_CHO_DUYET'", "if (false) return loi(409, 'DANG_CHO_DUYET'", 1)], r'✗ H16 ', B),
  # ── làm khoản hoàn lúc duyệt (thucHien) ──
  ('BV-DUYET-CHAN-DON', [(HD, '  if (chan) return chan;\n  // LAM-TRON-1: tiền thừa', '  // LAM-TRON-1: tiền thừa', 1)], r'✗ H18d ', B),
  ('BV-HUY-TIEN-LE', [(HD, "if (o.tien_le_trang_thai === 'cho') await O().huyTienLe(", 'if (false) await O().huyTienLe(', 1)], r'✗ H21d ', B),
  ('BV-VAO-VI-GHI-VI', [(HD, '    await ghiHoan(tx, o, {', '    if (0) await ghiHoan(tx, o, {', 1)], r'✗ H7d ', B),
  ('BV-DIEM-HOAN', [(HD, 'const diem = await truDiemHoan(', 'const diem = 0 && await truDiemHoan(', 1)], r'✗ H10a ', B),
  ('VS-DIEM-AM', [(HD, '{ khongAm: true, duoi:', '{ khongAm: false, duoi:', 1)], r'✗ H11b ', B),
  ('VS-DIEM-DUOI-TAI-KHOAN', [(HD, 'duoi: `trừ điểm phần ${tinh.DUOI_DIEM[d.cach]}`', 'duoi: undefined', 1)], r'✗ H11[ce] ', B),
  ('VS-HET-THEO-TRAN', [(HD, 'const het = conLai - d.so_tien === 0;', 'const het = tran - d.so_tien === 0;', 1)], r'✗ H22[bc] ', B),
  ('BV-HET-REFUNDED', [(HD, "SET status = 'refunded' WHERE id = ? AND status = 'completed'", "SET status = status WHERE id = ? AND status = 'completed'", 1)], r'✗ H2a ', B),
  ('BV-TRA-LUOT-MA-KHI-HET', [(HD, '    await traLuotMa(tx, o);\n    await dongChuyenKhiHoan', '    await dongChuyenKhiHoan', 1)], r'✗ H13c ', B),
  ('BV-ANH-MOT-LAN', [(HD, 'WHERE id = ? AND anh IS NULL', 'WHERE id = ?', 1)], r'✗ H8a ', B),
  ('BV-ANH-CHI-CK', [(HD, "if (h.cach !== 'chuyen_khoan') return", 'if (false) return', 1)], r'✗ H8c ', B),
  ('BV-PHIEU-CHI-TIEN-MAT', [(HD, "if (h.cach !== 'tien_mat') return", 'if (false) return', 1)], r'✗ H9c ', B),
  # ── mục Việc (duyệt chung) ──
  ('BV-VIEC-NHANH-HOAN', [(VD, 'if (y.loai === HOAN) {', 'if (false) {', 1)], r'✗ H1d ', B),
  ('VS-HET-HIEU-LUC-NUOT', [(VD, 'if (HOAN_DA_DOI.includes(r.loi?.[1])) return', 'if (false) return', 1)], r'✗ H18c? ', B),
  ('BV-DONG-YEU-CAU-HOAN', [(VD, "dk: 'doi_tuong_id = ? AND het_han > ?', thamSo: [orderId, luc]", "dk: 'doi_tuong_id = ? AND het_han > ? AND 0', thamSo: [orderId, luc]", 1)], r'✗ H18b ', B),
  # ── đường song song: huỷ / đền / đơn thử / mã giảm ──
  ('BV-HUY-SAU-HOAN', [(TD, 'if (sau != null) tong = Math.min(tong, sau);', '', 1)], r'✗ H2[23]b? ', B),
  ('VS-DA-TRA-SAU-HOAN-BO-HOAN', [(TD, '- Number(order.cash_amount || 0) - hoanNgoai : null', '- Number(order.cash_amount || 0) : null', 1)], r'✗ H2[234]b? ', B),
  ('BV-DEN-SAU-HOAN', [(DM, 'if (finalRefund > tranDon) return', 'if (false) return', 1)], r'✗ H24 ', B),
  ('BV-DON-THU-DA-HOAN', [(O, '|| await danhDauThu.chanDaHoan(tx, order.id)', '', 1)], r'✗ H25 ', B),
  ('BV-LUU-MA-ID', [(O, 'discountCodeId || null,   // MA-GIAM-2', 'null,   // MA-GIAM-2', 1)], r'✗ H13b ', B),
  ('BV-TRA-MA-THEO-ID', [(TD, 'if (order.discount_code_id) {', 'if (false) {', 1)], r'✗ (H13c|H15) ', B),
  ('BV-DIEM-TINH-HOAN-NGOAI', [(DT, 'const hoan = Number(so?.hoan || 0) + ngoai,', 'const hoan = Number(so?.hoan || 0),', 1)], r'✗ H(10b|12b|30a) ', B),
  ('VS-KHONG-AM-MAC-DINH', [(DT, '{ khongAm = false, duoi', '{ khongAm = true, duoi', 1)], r'✗ H11f ', B),
  # ── két · Đối soát · báo cáo (Q13 cách B) ──
  ('BV-KET-HOAN', [(DS, KET_DS, '+ (SELECT 0 WHERE ? IS NOT NULL AND ? IS NOT NULL AND ? IS NOT NULL) AS n', 1)], r'✗ H1f ', B),
  ('VS-KET-HOAN-DOI-CACH', [(DS, "tu, den, cach === 'cash' ? 'tien_mat' : 'chuyen_khoan', tu, den, tu, den]", "tu, den, cach === 'cash' ? 'chuyen_khoan' : 'tien_mat', tu, den, tu, den]", 1)],
   r'✗ H(1f|7c|20b) ', B),
  ('BV-TONG-HOP-HOAN-CK', [(DS, "COALESCE(SUM(CASE WHEN cach = 'chuyen_khoan'\n", "COALESCE(SUM(CASE WHEN cach = 'x'\n", 1)], r'✗ H20a ', B),
  ('BV-SO-SACH-HOAN', [(DS, 'doanh_thu_that: tongBan - daDung - quaDung - hoanTra', 'doanh_thu_that: tongBan - daDung - quaDung', 1)], r'✗ Q13e ', B),
  ('BV-DOANH-THU-NGAY-BAN', [(HT, "OR (${o}.status = 'refunded' AND EXISTS", 'OR (0 AND EXISTS', 1)], r'✗ Q13a ', B),
  ('VS-DOANH-THU-MOI-DON-HOAN', [(HT, "OR (${o}.status = 'refunded' AND EXISTS", "OR (${o}.status = 'refunded' OR EXISTS", 1)], r'✗ Q13f ', B),
  ('BV-BAO-CAO-HOAN-TRA', [(RP, 'doanh_thu_thuan: Number(orderStats?.total_revenue || 0) - tongHoan,', 'doanh_thu_thuan: Number(orderStats?.total_revenue || 0),', 1)], r'✗ Q13b ', B),
  ('BV-SALES-HOAN-TRA', [(RP, 'hoan_tra: hoanKy.get(r.period) || 0, doanh_thu_thuan', 'hoan_tra: 0, doanh_thu_thuan', 1)], r'✗ Q13c ', B),
  ('BV-STAFF-HOAN-TRA', [(RP, 'hoan_tra: hoanNguoi.get(r.staff) || 0,', 'hoan_tra: 0,', 1)], r'✗ Q13d ', B),
  # ── App KH (Q12) ──
  ('BV-APP-HOAN-NGOAI', [(DA, 'hoan_ngoai: ext?.hoanNgoai ?? [],', 'hoan_ngoai: [],', 1)], r'✗ H31 ', B),
  ('VS-APP-HOAN-NGOAI-CO-VAO-VI', [(DA, "WHERE cach <> 'vao_vi' AND order_id IN (${cho}) ORDER BY id", 'WHERE order_id IN (${cho}) ORDER BY id', 1)], r'✗ H31 ', B),
  ('VS-APP-LO-SO-TK', [(DA, APP_Q, APP_Q.replace('luc FROM', 'luc, tai_khoan FROM'), 1), (DA, APP_PUSH, APP_PUSH.replace('luc: h.luc', 'luc: h.luc, tai_khoan: h.tai_khoan'), 1)],
   r'✗ H31 ', B),
  # ── dọn dữ liệu thử · xoá tài khoản · sao lưu ──
  ('BV-DON-THU-BANG-HOAN', [(DTH, "  'pos_hoan_tien'];   // HOAN-TIEN-2", '  ];   // HOAN-TIEN-2', 1)], r'✗ H32a ', B),
  ('BV-KET-HOAN-DON-THU', [(DTH, '  ' + KET_DT, '', 1)], r'✗ H32b ', B),
  ('VS-KET-HOAN-DON-THU-CK', [(DTH, KET_DT, KET_DT.replace("cach = 'tien_mat'", "cach = 'chuyen_khoan'"), 1)], r'✗ H32b ', B),
  ('BV-XOA-TK-CHAN-HOAN-CHO', [(XT, HOAN_CHO, '+ (SELECT 0 WHERE ? IS NOT NULL AND ? IS NOT NULL)', 1)], r'✗ H33a ', B),
  ('VS-XOA-TK-CHO-HET-HAN', [(XT, HOAN_CHO, HOAN_CHO.replace('AND het_han > ?)', 'AND ? IS NOT NULL)'), 1)], r'✗ H33b ', B),
  ('BV-XOA-TK-AN-DANH-HOAN', [(XT, "  { bang: 'pos_hoan_tien', sdt: ['khach_sdt'], xoa: ['tai_khoan'] },", '', 1)], r'✗ H33b ', B),
  ('VS-XOA-TK-GIU-SO-TK', [(XT, "sdt: ['khach_sdt'], xoa: ['tai_khoan'] },", "sdt: ['khach_sdt'] },", 1)], r'✗ H33b ', B),
  ('BV-SAO-LUU-KHONG-KHOI-PHUC', [(BK, "  'pos_hoan_tien',   // HOAN-TIEN-2", '  // HOAN-TIEN-2', 1)], r'✗ H34 ', B),
  ('VS-SAO-LUU-XUAT-ANH', [(BK, "key: 'id', boCot: ['anh'] },", "key: 'id' },", 1)], r'✗ H34 ', B),
  # ── in lại hoá đơn · ảnh chụp dọn đơn thử · duyệt hoàn ví cũ ──
  ('BV-HOA-DON-DIEM-HOAN', [(HDN, ' UNION ALL SELECT 1 FROM pos_hoan_tien WHERE order_id = ? LIMIT 1",\n    [o.id, o.id]', ' LIMIT 1",\n    [o.id]', 1)], r'✗ H12c ', B),
  ('BV-DON-THU-CHUP-MA-ID', [(DTH, '\n        OR id IN ${trong(traMa.map((o) => o.discount_code_id).filter((x) => x != null))}`', '`', 1)], r'✗ H32c ', B),
  ('BV-DUYET-HOAN-CU-DONG-YEU-CAU', [(RF, "await require('../viec/duLieu').dongYeuCauHuy(tx, refund.order_id,", "0 && await require('../viec/duLieu').dongYeuCauHuy(tx, refund.order_id,", 1)],
   r'✗ H35 ', B),
  # ── bất biến (cong_cu/gia_lap/bat_bien.js) — I19 gỡ phần sổ hoàn → bỏ lọt dòng vượt (H30c); I8 gỡ phần dung sai → đỏ oan trên dữ liệu đúng (H30a) ──
  ('BV-I19-HOAN-NGOAI', [(BB, "${coHoan ? \"+ (SELECT COALESCE(SUM(h.so_tien), 0) FROM pos_hoan_tien h WHERE h.order_id = o.id AND h.cach <> 'vao_vi')\" : ''}", '', 1)],
   r'✗ H30c ', B),
  ('BV-I8-HOAN-NGOAI', [(BB, 'if (so(r.diem) <= dungBan - truKhong) return [];', '', 1)], r'✗ H30a ', B),
  # ══ soát vòng 1 (17.12) — mỗi chỗ vá mới một VS + một BV ══
  # ── lỗi 3: mỗi vế chặn của chanDon ──
  ('BV-CHAN-NAP', [(HD, 'if (await laDonNap(tx, o.id)) return', 'if (false) return', 1)], r'✗ H27b ', B),
  ('VS-CHAN-NAP-SAI-COT', [(HD, 'laDonNap(tx, o.id))', 'laDonNap(tx, o.code))', 1)], r'✗ H27b ', B),
  ('BV-CHAN-SAN', [(HD, 'if (await laDonKenh(tx, o.id)) return', 'if (false) return', 1)], r'✗ H27c ', B),
  ('VS-CHAN-SAN-SAI-COT', [(HD, 'laDonKenh(tx, o.id))', 'laDonKenh(tx, -o.id))', 1)], r'✗ H27c ', B),
  ('BV-CHAN-GOI', [(HD, "if (await coGoi(tx, o.id)) return loi(400, 'DON_CO_GOI'", "if (false) return loi(400, 'DON_CO_GOI'", 1)], r'✗ H27[de] ', B),
  ('VS-GOI-BO-THE', [(TD, ' UNION ALL SELECT 1 FROM pos_membership_purchases WHERE order_id = ? LIMIT 1`,\n  [orderId, orderId]', ' LIMIT 1`,\n  [orderId]', 1)], r'✗ H27d ', B),
  ('BV-CHAN-CHUA-THU-PS', [(HD, " || (o.payment_status && o.payment_status !== 'paid')) return", ') return', 1)], r'✗ H27f ', B),
  ('VS-CHUA-THU-CHI-UNPAID', [(HD, "o.payment_status !== 'paid')) return", "o.payment_status === 'unpaid')) return", 1)], r'✗ H27f ', B),
  # ── lỗi 4: quyền gắn ảnh (Q10) ──
  ('BV-ANH-QUYEN', [(HD, "  if (!duocAnh(user, h)) return loi(...KHONG_QUYEN_ANH, 'Chỉ người duyệt khoản hoàn, quản lý hoặc chủ quán gắn", "  if (false) return loi(...KHONG_QUYEN_ANH, 'Chỉ người duyệt khoản hoàn, quản lý hoặc chủ quán gắn", 1)], r'✗ H8d ', B),
  ('VS-ANH-QUYEN-NHAN-VIEN', [(HD, "const QUYEN_ANH = ['owner', 'manager'];", "const QUYEN_ANH = ['owner', 'manager', 'staff'];", 1)], r'✗ H8d ', B),
  ('BV-ANH-NGUOI-DUYET', [(HD, ' || h.nguoi === user.username;', ';', 1)], r'✗ H8e ', B),
  # ── lỗi 2: đơn đi cả hai đường hoàn ──
  ('BV-DON-DA-HOAN-TIEN-TAO', [(RF, '      if (await hoanNgoaiDaGhi(tx, order.id) > 0) return DON_DA_HOAN_TIEN;\n', '', 1)], r'✗ H36a ', B),
  ('VS-DON-DA-HOAN-TIEN-MOI-DON', [(RF, 'hoanNgoaiDaGhi(tx, order.id) > 0) return DON_DA_HOAN_TIEN', 'hoanNgoaiDaGhi(tx, order.id) >= 0) return DON_DA_HOAN_TIEN', 1)], r'✗ H36d ', B),
  ('BV-DON-DA-HOAN-TIEN-DUYET', [(RF, '      if (await hoanNgoaiDaGhi(tx, refund.order_id) > 0) return DON_DA_HOAN_TIEN;\n', '', 1)], r'✗ H36c ', B),
  # ── lỗi 6: khoản hoàn mới từ chối yêu cầu hoàn ví cũ đang chờ ──
  ('BV-TU-CHOI-HOAN-VI-CU', [(HD, "await tx.run(`UPDATE pos_refund_requests SET status = 'rejected'", "0 && await tx.run(`UPDATE pos_refund_requests SET status = 'rejected'", 1)], r'✗ H36b ', B),
  ('VS-TU-CHOI-HOAN-VI-CU-SAI-DON', [(HD, "AND status = 'pending'`, [nguoi, luc, o.id]);", "AND status = 'pending'`, [nguoi, luc, -o.id]);", 1)], r'✗ H36b ', B),
  # ── lỗi 13: đơn trả bằng ví — lời đúng ──
  ('BV-LOI-TRA-BANG-VI', [(HD, "return await hoanNgoaiDaGhi(tx, o.id) > 0 ? loi(409, 'DON_DA_HOAN_HET'", "return true ? loi(409, 'DON_DA_HOAN_HET'", 1)], r'✗ H36e ', B),
  ('VS-LOI-TRA-BANG-VI-DAO', [(HD, "hoanNgoaiDaGhi(tx, o.id) > 0 ? loi(409, 'DON_DA_HOAN_HET'", "hoanNgoaiDaGhi(tx, o.id) === 0 ? loi(409, 'DON_DA_HOAN_HET'", 1)], r'✗ H(22c|36e) ', B),
  # ── lỗi 1: xoá tài khoản ẩn pos_yeu_cau ──
  ('BV-XOATK-YEU-CAU', [(XT, "  { bang: 'pos_yeu_cau', sdt: ['khach_sdt'], json: ['du_lieu', [['$.tai_khoan', null]]] },\n", '', 1)], r'✗ H33c ', B),
  ('VS-XOATK-YEU-CAU-GIU-SO-TK', [(XT, "sdt: ['khach_sdt'], json: ['du_lieu', [['$.tai_khoan', null]]] },", "sdt: ['khach_sdt'] },", 1)], r'✗ H33c ', B),
  # ── lỗi 5: nhật ký đơn mọi bước ──
  ('BV-NHAT-KY-TU-CHOI', [(VD, 'if (k.y.loai === HOAN) {', 'if (false) {', 1)], r'✗ H29b ', B),
  ('BV-NHAT-KY-HET-HAN', [(VD, "  await roiChoHoan(csdl, { dk: 'het_han <= ?'", "  0 && await roiChoHoan(csdl, { dk: 'het_han <= ?'", 1)], r'✗ H29b ', B),
  ('BV-NHAT-KY-DONG-YEU-CAU', [(VD, "  await roiChoHoan(tx, { dk: 'doi_tuong_id = ? AND het_han > ?'", "  0 && await roiChoHoan(tx, { dk: 'doi_tuong_id = ? AND het_han > ?'", 1)], r'✗ H29b ', B),
  ('BV-NHAT-KY-HET-HIEU-LUC', [(VD, "  await roiChoHoan(csdl, { dk: 'id = ?'", "  0 && await roiChoHoan(csdl, { dk: 'id = ?'", 1)], r'✗ H18d ', B),
  ('VS-NHAT-KY-SAI-LOAI', [(VD, "AND ${dk}`, [HOAN, ...thamSo]);", "AND ${dk}`, [HUY, ...thamSo]);", 1)], r'✗ H(18d|29b) ', B),
  # ── lỗi 7: I1 lúc hoàn của sổ mới (Q9) ──
  ('BV-I1-LUC-HOAN-MOI', [(BB, "const lucMoi = coHoan ? '(SELECT MAX(h.luc) FROM pos_hoan_tien h WHERE h.order_id = o.id)' : 'NULL';", "const lucMoi = 'NULL';", 1)], r'✗ H30d ', B),
  ('VS-I1-NULL-CHO-QUA', [(BB, "r.luc_hoan != null && String(r.luc_hoan)", 'String(r.luc_hoan)', 1)], r'✗ H30d ', B),
  # ── lỗi 8: báo cáo món / sản phẩm / chiết khấu theo vị từ doanh thu (Q13) ──
  ('BV-TOP-MON-DT', [(RP, 'AND ${DT_O} AND (o.customer_package_id IS NULL', "AND o.status = 'completed' AND (o.customer_package_id IS NULL", 1)], r'✗ Q13g ', B),
  ('BV-SAN-PHAM-DT', [(RP, 'WHERE ${DT_O} AND oi.product_id > ${ID_NAP_TU}', "WHERE o.status = 'completed' AND oi.product_id > ${ID_NAP_TU}", 1)], r'✗ Q13g ', B),
  ('BV-CHIET-KHAU-DT', [(RP, 'SUM(CASE WHEN ${DT} THEN discount ELSE 0 END) as total_discount_amount', "SUM(CASE WHEN status = 'completed' THEN discount ELSE 0 END) as total_discount_amount", 1)],
   r'✗ Q13g ', B),
  ('BV-CHIET-KHAU-MA-DT', [(RP, '        AND discount_code IS NOT NULL\n        AND ${DT}\n', "        AND discount_code IS NOT NULL\n        AND status = 'completed'\n", 1)], r'✗ Q13g ', B),
  ('VS-DT-O-SAI-BANG', [(RP, "const DT_O = sqlTinhDoanhThu('o');", "const DT_O = sqlTinhDoanhThu('pos_orders');", 1)], r'✗ Q13g ', B),
  # ══ soát vòng 2 (17.12) ══
  # ── lỗi 1: I8 nới "không âm" cho CẢ 3 cách (vào tài khoản) · ca PHẢI lệch ──
  ('BV-I8-VAO-VI', [(BB, 'SUM(so_tien) AS duyet', "SUM(CASE WHEN cach <> 'vao_vi' THEN so_tien ELSE 0 END) AS duyet", 1)], r'✗ H11g ', B),
  ('VS-I8-NOI-HET', [(BB, 'if (so(r.diem) <= dungBan - truKhong) return [];', 'if (true) return [];', 1)], r'✗ H11i ', B),
  # ── lỗi 2: khách đã xoá tài khoản (khoá XOA-) không có "vào tài khoản" — vị từ · lúc xin · lúc duyệt · duyệt → hết hiệu lực ──
  ('VS-COTK-CHI-XET-RONG', [(HP, "const coTaiKhoan = (sdt) => !!sdt && !String(sdt).startsWith(TIEN_TO_XOA_TK);", 'const coTaiKhoan = (sdt) => !!sdt;', 1)],
   r'✗ H33d ', B),
  ('BV-VAO-VI-LUC-XIN', [(HD, "if (!cachCua(o).includes(k.cach)) return", 'if (false) return', 1)], r'✗ H33d ', B),
  ('BV-VAO-VI-LUC-DUYET', [(HD, "if (!cachCua(o).includes(d.cach)) return", 'if (false) return', 1)], r'✗ H33e ', B),
  ('BV-VAO-VI-HET-HIEU-LUC', [(VD, "'DON_CHUA_THU', 'VAO_VI_KHONG_DUOC'];", "'DON_CHUA_THU'];", 1)], r'✗ H33e ', B),
  # ── C2 (chủ quán 17.12): quyền "Duyệt hoàn tiền" — danh sách + cổng một vị từ ──
  ('BV-C2-QUYEN-HOAN', [(VD, ", [HOAN]: ['approve_refund', 'Duyệt hoàn tiền'] };", ' };', 1)], r'✗ H37a ', B),
  ('VS-C2-SAI-MA-QUYEN', [(VD, "[HOAN]: ['approve_refund',", "[HOAN]: ['cancel_order',", 1)], r'✗ H37a ', B),
  ('BV-C2-DANH-SACH', [(VD, 'duoc[vt] = await duocDuyetLoai(csdl, vt, cd, loai);', 'duoc[vt] = tinh.duocDuyet(vt, cd[loai]);', 1)], r'✗ H37a ', B),
  ('BV-C2-CONG-DUYET', [(VD, 'if (!(await coQuyenLoai(csdl, vaiTro, y.loai))) {', 'if (false) {', 1)], r'✗ H37c ', B),
  ('VS-C2-LOI-SAI-QUYEN', [(VD, 'const [ma, ten] = QUYEN_LOAI[y.loai];', 'const [ma, ten] = QUYEN_LOAI[HUY];', 1)], r'✗ H37c ', B),
  # ── lỗi 3: Đối soát — khoản vào tài khoản của đơn huỷ sau đó không đếm hai lần; đơn chưa huỷ không bị trừ ──
  ('BV-DOI-SOAT-TRU-VAO-VI', [(DS, "WHERE h.cach = 'vao_vi' AND o.status = 'cancelled'", "WHERE h.cach = 'vao_vi' AND 0 AND o.status = 'cancelled'", 1)], r'✗ H22d ', B),
  ('VS-DOI-SOAT-TRU-MOI-DON', [(DS, "WHERE h.cach = 'vao_vi' AND o.status = 'cancelled'\n        AND o.huy_ly_do_ma IS NOT NULL AND ${sqlKhongThu('o')} AND DATE(h.luc)",
    "WHERE h.cach = 'vao_vi' AND DATE(h.luc)", 1)], r'✗ H22d ', B),
  # ── lỗi 4: nhật ký rời "chờ" chỉ cho dòng đổi thật · ngoài giao dịch nhật ký hỏng không làm hỏng hộp / duyệt ──
  ('VS-NHAT-KY-KHONG-XET-DOI', [(VD, '[...datThamSo, y.id])).changes !== 1) continue;', '[...datThamSo, y.id])).changes !== 1 && false) continue;', 1)], r'✗ H38a ', B),
  ('BV-NHAT-KY-NGOAI-GD', [(VD, '      ngoaiGd ? undefined : csdl);', '      csdl);', 1)], r'✗ H38b ', B),
  ('BV-HOP-NGOAI-GD', [(VD, '  await ghiHetHan(csdl, luc, true);', '  await ghiHetHan(csdl, luc);', 1)], r'✗ H38b ', B),
  ('BV-HET-HIEU-LUC-NGOAI-GD', [(VD, '    ngoaiGd: true });   // nơi gọi', '    ngoaiGd: false });   // nơi gọi', 1)], r'✗ H38c ', B),
  # ── lỗi 5: vế chặn còn thiếu tên — trạng thái · nợ · chuyến giao lúc xin · đổi refunded không đổi dòng ──
  ('BV-CHAN-TRANG-THAI', [(HD, "if (o.status !== 'completed') return loi(409, 'DON_KHONG_HOAN_DUOC'", "if (false) return loi(409, 'DON_KHONG_HOAN_DUOC'", 1)], r'✗ H(3a|14c) ', B),
  ('VS-CHAN-CHI-HUY', [(HD, "if (o.status !== 'completed') return loi(409, 'DON_KHONG_HOAN_DUOC'", "if (o.status === 'cancelled') return loi(409, 'DON_KHONG_HOAN_DUOC'", 1)],
   r'✗ H3a ', B),
  ('BV-CHAN-NO', [(HD, 'Number(o.debt_amount || 0) > 0 || ', '', 1)], r'✗ H27g ', B),
  ('VS-CHAN-NO-NGUONG', [(HD, 'Number(o.debt_amount || 0) > 0 ||', 'Number(o.debt_amount || 0) > 1 ||', 1)], r'✗ H27g ', B),
  ('BV-CHAN-GIAO', [(HD, 'if (await donGiaoDangChay(tx, o.id)) return', 'if (false) return', 1)], r'✗ H27h ', B),
  ('VS-CHAN-GIAO-SAI-COT', [(HD, 'donGiaoDangChay(tx, o.id))', 'donGiaoDangChay(tx, -o.id))', 1)], r'✗ H27h ', B),
  ('BV-DOI-REFUNDED-CHANGES', [(HD, "if (u.changes !== 1) return loi(409, 'DON_KHONG_HOAN_DUOC'", "if (false) return loi(409, 'DON_KHONG_HOAN_DUOC'", 1)], r'✗ H19b ', B),
  # ── soát vòng 2 (nghi ngờ "lộ thông tin"): "Đã xử lý hôm nay" — yêu cầu hoàn chỉ người được chọn + chủ quán thấy ──
  ("BV-DA-XU-LY-CHON", [(VD, "(loai <> '${HOAN}' OR ${CHON})", "(loai <> '${HOAN}' OR ${CHON} OR 1)", 1)], r'✗ H37f ', B),
  ("VS-DA-XU-LY-SAI-LOAI", [(VD, "(loai <> '${HOAN}' OR ${CHON})", "(loai <> '${HUY}' OR ${CHON})", 1)], r'✗ H37f ', B),
  # ── soát vòng 3 / vòng sửa 4: C4 chủ quán làm thẳng → người duyệt = chủ quán · C5 người xem ảnh = người được gắn ──
  ('BV-LAM-THANG-CHON-RONG', [(HD, 'const duyetBoi = lamThang ? user.username : chon.username;', 'const duyetBoi = lamThang ? null : chon.username;', 1)], r'✗ H37g ', B),
  ('VS-LAM-THANG-CHON-VAI-TRO', [(HD, 'const duyetBoi = lamThang ? user.username : chon.username;', 'const duyetBoi = lamThang ? user.role : chon.username;', 1)], r'✗ H37g ', B),
  ('BV-XEM-ANH-QUYEN', [(HD, '  if (h && !duocAnh(user, h)) return', '  if (false) return', 1)], r'✗ H8f ', B),
  ('VS-XEM-ANH-CHI-VAI-TRO', [(HD, '  if (h && !duocAnh(user, h)) return', '  if (h && !QUYEN_ANH.includes(user.role)) return', 1)], r'✗ H8f ', B),
  ('VS-DOI-REFUNDED-CHANGES', [(HD, "if (u.changes !== 1) return loi(409, 'DON_KHONG_HOAN_DUOC'", "if (u.changes > 1) return loi(409, 'DON_KHONG_HOAN_DUOC'", 1)], r'✗ H19b ', B),
]


def ban_sao(thay):
  """Chép server/ + cong_cu/ ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_hoantien2_')
  shutil.copytree(os.path.join(GOC, 'server'), os.path.join(tmp, 'server'), ignore=shutil.ignore_patterns('node_modules'))
  shutil.copytree(os.path.join(GOC, 'cong_cu'), os.path.join(tmp, 'cong_cu'), ignore=shutil.ignore_patterns('node_modules'))
  os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules'))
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
