#!/usr/bin/env python3
"""OTP-QUAY-2 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/OTP-QUAY-2/dot_bien.py [tên...]           (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/OTP-QUAY-2/dot_bien.py --liet-ke          (chỉ in danh sách)
    python3 viec/OTP-QUAY-2/dot_bien.py --help

Khuôn viec/TANG-TAY-1/dot_bien.py: chép server/ + cong_cu/ + client/src/ + HOP_DONG_API_KH.md ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối
symlink), thay chuỗi (mỗi chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy bài thử TRONG bản sao (`node <tạm>/cong_cu/<bài>`).
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG. Không đụng server/ thật, data/, Turso.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
CQ, QR, MK, TB = 'server/utils/capMaQuay.js', 'server/routes/kh/quay.js', 'server/utils/maKhach.js', 'server/utils/thongBao.js'
HD, ST, DV = 'server/thong_bao/duLieu.js', 'server/routes/settings.js', 'server/utils/dauVetKhach.js'
VT, VD, VC, NC = 'server/viec/tinh.js', 'server/viec/duLieu.js', 'server/viec/vuotCapMa.js', 'server/nang_cap/114_otp_quay.js'
B = 'thu_OTPQUAY2.js'

CHAN = "if (soCu && !duocLam(user, QT_CAP_MA_APP)) {"   # chủ quán 25.12: cổng theo quyền đích danh "Cấp mã App"
KHOI_PIN = """  if (soCu) {
    const sai = await xacNhanNguoiDuyet(user, body);
    if (sai) return loi(sai[0], sai[1], sai[2]);
  }
"""
DEM_NGUOI = "(SELECT COUNT(*) FROM pos_kh_ma_dang_nhap WHERE nguon = 'quay' AND cap_boi = ? AND tao_luc >= ?)"
DEM_SDT = "(SELECT COUNT(*) FROM pos_kh_ma_dang_nhap WHERE nguon = 'quay' AND sdt = ? AND tao_luc >= ?)"
MA_DUNG = "EXISTS (SELECT 1 FROM pos_kh_ma_dang_nhap WHERE sdt = ? AND nguon IN ('quay', 'gui') AND dung_luc IS NOT NULL)"
MAY = "[khachId]);\n      for (const may of ds) if (coKenh(may))"

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗, bài)
DOT_BIEN = [
  # ── chat ghép main 26.12: KHOA-KH-1 + NHAT-KY-1 ──
  ('BV-GHEP-KHOA', [(QR, "    if (await chanKhoa(res, sdt)) return;", "", 1)], r'✗ GM4 ', B),
  ('BV-GHEP-NK-CHAN', [('server/nhat_ky/duLieu.js', "nguon IN ('quay', 'quay_chan')", "nguon = 'quay'", 1)], r'✗ GM1 ', B),
  ('VS-GHEP-NK-GOP', [('server/nhat_ky/tinh.js', "r.nguon === 'quay_chan' ? 'Bị chặn: xin mã App cho số đã có tài khoản' : ", '', 1)], r'✗ GM1 ', B),
  ('BV-GHEP-NK-VUOT', [('server/nhat_ky/tinh.js', "r.vuot_yc_id ? 'Quá giới hạn ngày, đã được duyệt cấp thêm' : null", 'null', 1)], r'✗ GM3 ', B),
  # ── chặn vai: nhân viên + số đã có tài khoản ──
  ('BV-QUYEN', [(CQ, CHAN, 'if (false) {', 1)], r'✗ A3 ', B),
  ('VS-QUYEN-VAI', [(CQ, CHAN, 'if (soCu && !chu) {', 1)], r'✗ A7 ', B),
  ('VS-VUOT-MO-QUYEN', [(CQ, CHAN, "if (soCu && !duocLam(user, QT_CAP_MA_APP) && !(await coLuotVuot(user.username, sdt, now))) {", 1)], r'✗ C5 ', B),
  ('BV-CHAN-GHI', [(CQ, "    await run(`INSERT INTO pos_kh_ma_dang_nhap (sdt, ma_bam, nguon, cap_boi, ip, tao_luc, het_han, dung_luc, so_cu) VALUES (?, 'chan'",
                    "    if (0) await run(`INSERT INTO pos_kh_ma_dang_nhap (sdt, ma_bam, nguon, cap_boi, ip, tao_luc, het_han, dung_luc, so_cu) VALUES (?, 'chan'", 1)], r'✗ A3c ', B),
  ('VS-CHAN-SONG', [(CQ, '[sdt, user.username, ip, now, now, now]);', '[sdt, user.username, ip, now, now, null]);', 1)], r'✗ A3c ', B),
  # ── PIN: thiếu PIN không tốn lượt · PIN kiểm SAU trần · chủ quán cũng phải PIN ──
  ('BV-PIN', [(CQ, KHOI_PIN, '', 1)], r'✗ A9 ', B),
  ('BV-CAN-PIN', [(CQ, 'if (soCu && thieuPin(', 'if (false && thieuPin(', 1)], r'✗ A8 ', B),
  ('VS-PIN-TRUOC', [(CQ, KHOI_PIN, '', 1), (CQ, '  const gh = chu ? null : await docGioiHan();', KHOI_PIN + '  const gh = chu ? null : await docGioiHan();', 1)], r'✗ B5 ', B),
  ('VS-CHU-KHONG-PIN', [(CQ, 'const sai = await xacNhanNguoiDuyet(user, body);', 'const sai = chu ? null : await xacNhanNguoiDuyet(user, body);', 1),
                        (CQ, 'if (soCu && thieuPin(chu ? body?.pin : body?.pin_duyet)) {', 'if (soCu && !chu && thieuPin(body?.pin_duyet)) {', 1)], r'✗ A8c ', B),
  # ── trần ngày: người cấp · SĐT · ngay trên / ngay dưới · trong ngày · chỉ mã quầy thật · mặc định · Cài đặt ──
  ('BV-TRAN-NGUOI', [(CQ, DEM_NGUOI, "(SELECT COUNT(*) * 0 FROM pos_kh_ma_dang_nhap WHERE cap_boi = ? AND tao_luc >= ?)", 1)], r'✗ B1 ', B),
  ('BV-TRAN-SDT', [(CQ, DEM_SDT, "(SELECT COUNT(*) * 0 FROM pos_kh_ma_dang_nhap WHERE sdt = ? AND tao_luc >= ?)", 1)], r'✗ B2 ', B),
  ('VS-TRAN-LE', [(CQ, "Number(d.nguoi) >= gh.nguoi_ngay ?", "Number(d.nguoi) > gh.nguoi_ngay ?", 1),
                  (CQ, 'WHERE ${DEM_NGUOI} < ? AND', 'WHERE ${DEM_NGUOI} <= ? AND', 1)], r'✗ B1 ', B),
  ('VS-TRAN-NGAY', [(CQ, "const dauNgay = (luc) => `${luc.slice(0, 10)}T00:00:00`;", "const dauNgay = () => '0000';", 1)], r'✗ B3 ', B),
  ('VS-TRAN-DEM-CHAN', [(CQ, "WHERE nguon = 'quay' AND cap_boi = ?", "WHERE nguon LIKE 'quay%' AND cap_boi = ?", 1)], r'✗ B3 ', B),
  # đọc trần riêng rồi chèn không điều kiện + trễ 30 ms giữa đọc và ghi (như Turso qua mạng) → 20 yêu cầu cùng lúc lọt trần (tất định)
  ('VS-TRAN-DOC-RIENG', [(CQ, 'WHERE ${DEM_NGUOI} < ? AND ${DEM_SDT} < ?', 'WHERE ? IS NOT NULL AND ? IS NOT NULL AND ? IS NOT NULL AND ? IS NOT NULL AND ? IS NOT NULL AND ? IS NOT NULL', 1),
                         (CQ, '    if (du && !(await coLuotVuot(user.username, sdt, now))) return loiTran(du, gh);\n  }',
                          '    if (du && !(await coLuotVuot(user.username, sdt, now))) return loiTran(du, gh);\n    await new Promise((ok) => setTimeout(ok, 30));\n  }', 1)],
   r'✗ D1 ', B),
  ('BV-CHU-KHONG-TRAN', [(CQ, '  const gh = chu ? null : await docGioiHan();\n  if (!chu) {', '  const gh = await docGioiHan();\n  if (true) {', 1),
                         (CQ, '  if (chu) return capMaQuay(', '  if (false) return capMaQuay(', 1)], r'✗ B4 ', B),
  ('BV-GIOI-HAN-DOC', [(CQ, 'return gioiHanHopLe(v) ? Number(v) : GIOI_HAN_MA_QUAY[khoa];', 'return GIOI_HAN_MA_QUAY[khoa];', 1)], r'✗ B1 ', B),
  ('VS-MAC-DINH-NGUOI', [(CQ, 'ma_quay_nguoi_ngay: 30,', 'ma_quay_nguoi_ngay: 31,', 1)], r'✗ B0a ', B),
  ('VS-MAC-DINH-SDT', [(CQ, 'ma_quay_sdt_ngay: 5,', 'ma_quay_sdt_ngay: 6,', 1)], r'✗ B0c ', B),
  ('VS-SDT-THO', [(CQ, 'const sdt = chuanSdt(body?.sdt);', 'const sdt = body?.sdt && chuanSdt(body.sdt) ? String(body.sdt) : null;', 1)], r'✗ B6 ', B),
  # ── lượt vượt: một lần · đúng người · đúng số · duyệt hôm nay · ghi id · chỉ chủ quán duyệt · mỗi người một yêu cầu chờ ──
  ('BV-VUOT-1-LAN', [(CQ, '\n    AND NOT EXISTS (SELECT 1 FROM pos_kh_ma_dang_nhap m WHERE m.vuot_yc_id = y.id)`;', '`;', 1)], r'✗ C2b ', B),
  ('VS-VUOT-NGUOI', [(CQ, 'AND y.nguoi_xin = ? AND', 'AND ? IS NOT NULL AND', 1)], r'✗ C3 ', B),
  ('VS-VUOT-SDT', [(CQ, 'AND y.khach_sdt = ? AND', 'AND ? IS NOT NULL AND', 1)], r'✗ C3 ', B),
  ('VS-VUOT-NGAY', [(CQ, 'AND y.xu_ly_luc >= ?', 'AND ? IS NOT NULL', 1)], r'✗ C3 ', B),
  ('BV-VUOT-ID', [(CQ, "SELECT ?, ?, 'quay', ?, ?, ?, ${GIO}, ?, y.id", "SELECT ?, ?, 'quay', ?, ?, ?, ${GIO}, ?, NULL", 1)], r'✗ C2 ', B),
  ('VS-VUOT-GOP', [(CQ, 'AND y.khach_sdt = ? AND y.xu_ly_luc >= ?\n    AND NOT EXISTS', 'AND y.khach_sdt = ? AND y.xu_ly_luc >= ?\n    AND 0 = (SELECT COUNT(*) FROM pos_kh_ma_dang_nhap m WHERE m.vuot_yc_id IS NOT NULL AND m.cap_boi = y.nguoi_xin AND m.sdt = y.khach_sdt AND m.tao_luc >= y.xu_ly_luc)\n    AND NOT EXISTS', 1)],
   r'✗ C4 ', B),
  # chủ quán 25.12: khoá "Ai duyệt" của vuot_cap_ma đổi chu → ql (+ lọc đích danh). Đột biến đưa khoá CHỈ CHỦ QUÁN cũ trở lại → người được chọn duyệt bị 403
  ('BV-VUOT-KHOA-CHU', [(VT, "khoaAiDuyet: 'ql', quyenThem: 'qt_cap_ma_app',\n    macDinh: { ai_duyet: 'ql',",
                         "khoaAiDuyet: 'chu', quyenThem: 'qt_cap_ma_app',\n    macDinh: { ai_duyet: 'chu',", 1)], r'✗ Q6 ', B),
  ('BV-VUOT-CHI-MUC', [(NC, 'CREATE UNIQUE INDEX IF NOT EXISTS ux_yeu_cau_cho_vuot', 'CREATE INDEX IF NOT EXISTS ux_yeu_cau_cho_vuot', 1)], r'✗ C1 ', B),
  ('VS-VUOT-THEO-SDT', [(NC, 'ON pos_yeu_cau(loai, khach_sdt, nguoi_xin) WHERE', 'ON pos_yeu_cau(loai, khach_sdt) WHERE', 1)], r'✗ C3c ', B),
  ('BV-VUOT-THEO-NGUOI', [(VC, 'duLieu: {}, theoNguoi: true };', 'duLieu: {}, theoNguoi: false };', 1)], r'✗ C3c ', B),
  # ── vị từ "số đã có tài khoản": mỗi vế · vế loại trừ ──
  ('BV-VT-MA-DUNG', [(CQ, MA_DUNG, 'EXISTS (SELECT 1 FROM pos_kh_ma_dang_nhap WHERE sdt = ? AND 0)', 1)], r'✗ A4 .*mã quầy ĐÃ dùng', B),
  ('VS-VT-MA-GUI', [(CQ, "nguon IN ('quay', 'gui') AND dung_luc IS NOT NULL", "nguon = 'quay' AND dung_luc IS NOT NULL", 1)], r'✗ A4 .*mã App ĐÃ dùng', B),
  ('VS-VT-MA-CHUA-DUNG', [(CQ, MA_DUNG, "EXISTS (SELECT 1 FROM pos_kh_ma_dang_nhap WHERE sdt = ? AND nguon IN ('quay', 'gui'))", 1)], r'✗ A1c ', B),
  ('BV-VT-APP', [(CQ, "created_by = 'app_kh' OR COALESCE", 'COALESCE', 1)], r'✗ A4 .*hồ sơ tạo từ App', B),
  ('BV-VT-MAT-KHAU', [(CQ, " OR COALESCE(mat_khau_bam, '') <> ''", '', 1)], r'✗ A4 .*mật khẩu App', B),
  ('BV-VT-THIET-BI', [(CQ, 'OR EXISTS (SELECT 1 FROM tb_thiet_bi t JOIN', 'OR 0 AND EXISTS (SELECT 1 FROM tb_thiet_bi t JOIN', 1)], r'✗ A4 .*máy nhận thông báo', B),
  ('BV-VT-VI', [(CQ, '    OR ${VI_CO_GIA_TRI}', '    OR 0 AND ${VI_CO_GIA_TRI}', 1)], r'✗ A3 ', B),
  ('BV-VT-DAU-VET', [(CQ, '`OR EXISTS (SELECT 1 FROM ${bang} WHERE ${cot} = ?)`', '`OR 0 AND EXISTS (SELECT 1 FROM ${bang} WHERE ${cot} = ?)`', 1)], r'✗ A4 .*điểm', B),
  ('VS-VT-PIN-CODE', [(CQ, "(created_by = 'app_kh' OR", "(created_by = 'app_kh' OR COALESCE(pin_code, '') <> '' OR", 1)], r'✗ A5 ', B),
  ('VS-VT-VI-KHONG', [(DV, "WHERE phone = ?\n    AND (COALESCE(balance, 0) <> 0 OR COALESCE(total_topup, 0) <> 0 OR COALESCE(total_spent, 0) <> 0))", 'WHERE phone = ?)', 1)], r'✗ A5 ', B),
  ('VS-VT-DAU-VET-MA', [(CQ, "DAU_VET_KHACH.filter(([bang]) => bang !== 'pos_kh_ma_dang_nhap')", 'DAU_VET_KHACH', 1)], r'✗ A1c ', B),
  # ── ghi chép: so_cu đúng lúc cấp ──
  ('VS-SO-CU-QL', [(CQ, "`+${GIOI_HAN.HAN_MA_PHUT} minutes`, soCu ? 1 : 0];", "`+${GIOI_HAN.HAN_MA_PHUT} minutes`, 0];", 1)], r'✗ A7 ', B),
  ('VS-SO-CU-CHU', [(CQ, 'capMaQuay(sdt, user.username, ip, soCu ? 1 : 0)', 'capMaQuay(sdt, user.username, ip, 0)', 1)], r'✗ A7b ', B),
  # ── báo khách: hộp tin · tin đẩy · chỉ khách cũ · chỉ mã quầy · công tắc · máy cho phép · đúng câu ──
  ('BV-BAO-HOP', [(HD, 'return [...km.map(raHop), ...don, ...quay]', 'return [...km.map(raHop), ...don]', 1)], r'✗ F2b ', B),
  ('BV-BAO-DAY', [(MK, '    if (baoKhach) baoDangNhapQuay(kh.id, now);', '', 1)], r'✗ F2c ', B),
  ('VS-BAO-THEO-HO-SO', [(MK, "const baoKhach = baoQuay && dong.nguon === 'quay' && await require('./capMaQuay').daCoTaiKhoan(sdt, tx);", "const baoKhach = baoQuay && dong.nguon === 'quay' && !!khach;", 1)], r'✗ F6 ', B),
  ('VS-BAO-MOI-QUAY', [(MK, "const baoKhach = baoQuay && dong.nguon === 'quay' && await require('./capMaQuay').daCoTaiKhoan(sdt, tx);", "const baoKhach = baoQuay && dong.nguon === 'quay';", 1)], r'✗ F1b ', B),
  ('VS-BAO-GUI', [(MK, "const baoKhach = baoQuay && dong.nguon === 'quay' && await require('./capMaQuay').daCoTaiKhoan(sdt, tx);", "const baoKhach = baoQuay && await require('./capMaQuay').daCoTaiKhoan(sdt, tx);", 1)], r'✗ F3 ', B),
  ('VS-BAO-LUC-CAP', [(MK, "const baoKhach = baoQuay && dong.nguon === 'quay' && await require('./capMaQuay').daCoTaiKhoan(sdt, tx);", "const baoKhach = baoQuay && Number((await tx.queryOne('SELECT so_cu FROM pos_kh_ma_dang_nhap WHERE id = ?', [dong.id])).so_cu) === 1;", 1)], r'✗ Z2 ', B),
  ('BV-MA-KHAC-HET-HAN', [(MK, "    await tx.run('UPDATE pos_kh_ma_dang_nhap SET het_han = ? WHERE sdt = ? AND id <> ? AND dung_luc IS NULL AND het_han > ?', [now, sdt, dong.id, now]);\n", '', 1)], r'✗ Z1 ', B),
  ('VS-MA-KHAC-MOI-SDT', [(MK, "SET het_han = ? WHERE sdt = ? AND id <> ?", "SET het_han = ? WHERE ? IS NOT NULL AND id <> ?", 1)], r'✗ Z3 ', B),
  ('VS-MA-KHAC-CHI-GUI', [(MK, "SET het_han = ? WHERE sdt = ? AND id <> ? AND dung_luc IS NULL", "SET het_han = ? WHERE sdt = ? AND cap_boi IS NULL AND id <> ? AND dung_luc IS NULL", 1)], r'✗ Z1 ', B),
  ('BV-BAO-XOA-TK', [('server/routes/kh/index.js', ", { baoQuay: false });", ');', 1)], r'✗ F7 ', B),
  ('VS-BAO-MAC-DINH', [(MK, 'dongY, baoQuay = true } = {})', 'dongY, baoQuay = false } = {})', 1)], r'✗ F2b ', B),
  ('BV-BAO-TB-BAT', [(TB, '    if (!(await docCaiDat()).bat) return;\n    const tin = { title: TIN_DANG_NHAP_QUAY', '    const tin = { title: TIN_DANG_NHAP_QUAY', 1)], r'✗ F4 ', B),
  ('VS-BAO-MAY-TAT', [(TB, 'WHERE khach_id = ? AND cho_phep = 1 ORDER BY id\', ' + MAY, "WHERE khach_id = ? ORDER BY id', " + MAY, 1)], r'✗ F2d ', B),
  ('VS-BAO-CAU', [(TB, "lúc ${luc.slice(11, 16)} ${luc.slice(8, 10)}/${luc.slice(5, 7)}.`", "lúc ${luc.slice(11, 16)}.`", 1)], r'✗ F2b ', B),
  # ── Cài đặt: chỉ chủ quán · biên 1 / 999 · khoá lạ ──
  ('BV-CAI-DAT-CHU', [(ST, "if (khoaMaQuay.length && req.user.role !== 'owner') {", 'if (false) {', 1)], r'✗ E1 ', B),
  ('VS-CAI-DAT-DUOI', [(CQ, 'Number(v) >= 1 &&', 'Number(v) >= 0 &&', 1)], r'✗ E2 ', B),
  ('VS-CAI-DAT-TREN', [(CQ, 'Number(v) <= GIOI_HAN_MAX', 'Number(v) < GIOI_HAN_MAX', 1)], r'✗ E3b ', B),
  ('VS-CAI-DAT-KHOA-LA', [(ST, '!(key in GIOI_HAN_MA_QUAY) || ', '', 1)], r'✗ E2 ', B),
  # ── chủ quán 25.12: quyền đích danh "Cấp mã App" (ke_hoach mục 14.4) ──
  ('BV-QT-CAP', [(CQ, CHAN, "if (soCu && !chu && user.role !== 'manager') {", 1)], r'✗ Q1 ', B),
  ('VS-QT-MA', [(CQ, CHAN, "if (soCu && !duocLam(user, 'qt_xoa_tk_khach')) {", 1)], r'✗ Q2 ', B),
  # soát 25.12 lỗi 8: hằng có tên một chỗ (utils/quyenThem.js) — mã của loại vuot_cap_ma (tinh.js, file thuần viết chuỗi) lệch hằng → Q0
  ('VS-QT-LOAI-MA', [(VT, "quyenThem: 'qt_cap_ma_app',", "quyenThem: 'qt_cap_ma',", 1)], r'✗ Q0 ', B),
  ('BV-QT-DS', [(VD, "return ds.filter((n) => duoc[n.role] && coMaThem(n, loai))", "return ds.filter((n) => duoc[n.role])", 1)], r'✗ Q4 ', B),
  ('BV-QT-DS-CHU', [(VD, "return !ma || duocLamDong(dong, ma);", "return !ma || (dong?.role !== 'owner' && duocLamDong(dong, ma));", 1)], r'✗ Q4 ', B),
  ('BV-QT-CHON', [(VT, "'huy_hoan_ngoai_may', 'vuot_cap_ma'];", "'huy_hoan_ngoai_may'];", 1)], r'✗ Q5 ', B),
  ('BV-QT-DUYET', [(VD, "  if (!(await nguoiCoMaThem(csdl, nguoi, y.loai))) return loi(403, 'KHONG_CO_QUYEN',",
                    "  if (false) return loi(403, 'KHONG_CO_QUYEN',", 1)], r'✗ Q8 ', B),
  ('BV-QT-HOP', [(VD, "duocLoai[l] = await duocDuyetLoai(csdl, vaiTro, cd, l) && await nguoiCoMaThem(csdl, nguoi, l);",
                  "duocLoai[l] = await duocDuyetLoai(csdl, vaiTro, cd, l);", 1)], r'✗ Q8 ', B),
  ('BV-QT-CHUONG', [(VD, "if (await duocDuyetLoai(csdl, vaiTro, cd, ma) && await nguoiCoMaThem(csdl, nguoi, ma)) duoc.push(ma);",
                     "if (await duocDuyetLoai(csdl, vaiTro, cd, ma)) duoc.push(ma);", 1)], r'✗ Q8 ', B),
  ('VS-QT-TU-LAM', [(VD, "  if (tinh.LOAI[loai]?.quyenThem) return tinh.cachLam(vaiTro, cd, false);", "", 1)], r'✗ Q11 ', B),
  # hộp có <form> riêng của MaDangNhapApp lồng trong <form> ô số mới → bấm Gửi / Xác nhận làm trình duyệt gửi form ngoài (chup.js 25.12)
  ('BV-SO-MOI-LONG-FORM', [('client/src/components/MaAppSoMoi.jsx', '      </form>\n      {sdt && <MaDangNhapApp key={sdt} sdt={sdt} tuLay />}',
                            '      {sdt && <MaDangNhapApp key={sdt} sdt={sdt} tuLay />}\n      </form>', 1)], r'✗ Q12 ', B),
  ('VS-QT-DOC-CU', [(VD, "  || coMaThem(await csdl.queryOne('SELECT role, quyen_them FROM pos_users WHERE username = ? AND is_active = 1', [nguoi]), loai);",
                     "  || coMaThem({ role: 'manager', quyen_them: 'qt_cap_ma_app' }, loai);", 1)], r'✗ Q8 ', B),
  # soát 25.12 lỗi 7: màn bỏ người đã chọn → mọi yêu cầu lặng lẽ về chủ quán (Q9 vẫn xanh) — khoá bằng phép đọc nguồn Q13
  ('BV-XIN-KHONG-CHON', [('client/src/components/MaDangNhapApp.jsx', "guiXin('vuot_cap_ma', { sdt, nguoi_duyet: nguoiDuyet })", "guiXin('vuot_cap_ma', { sdt })", 1)],
   r'✗ Q13 ', B),
  # soát 25.12 nghi ngờ 2: người được trao làm thẳng (PIN duyệt ở cửa xin) → Q11b. Cổng làm thẳng có HAI lớp: cửa (quyền trước PIN, không tốn lượt gõ) và
  # xinViec trong giao dịch — gỡ riêng lớp cửa thì lớp trong vẫn chặn (lần chạy 25.12: SỐNG, đúng thiết kế) → đột biến gỡ CẢ HAI lớp
  ('VS-QT-LAM-THANG', [('server/viec/duong.js', "if (await duLieu.cachLamLoai(csdl, req.user.role, (await duLieu.docCaiDat(csdl))[loai], loai) !== tuLam) {",
                        "if (false) {", 1),
                       (VD, "  if (tuLam && cach !== tuLam) return loi(403, 'KHONG_CO_QUYEN',", "  if (false) return loi(403, 'KHONG_CO_QUYEN',", 1)], r'✗ Q11b ', B),
  # soát 25.12 vòng 2: lớp CỬA riêng (quyền trước PIN) — gỡ nó thì PIN sai ra 400 PIN_DUYET_SAI (tốn lượt) → Q11c. Lớp trong (xinViec) là code chung có từ trước,
  # chỉ đo được khi lớp cửa đã gỡ (VS-QT-LAM-THANG) — Phát hiện 25.12-h
  ('VS-QT-LAM-CUA', [('server/viec/duong.js', "if (await duLieu.cachLamLoai(csdl, req.user.role, (await duLieu.docCaiDat(csdl))[loai], loai) !== tuLam) {",
                      "if (false) {", 1)], r'✗ Q11c ', B),
  # soát 25.12 vòng 2: nút "Xin cấp thêm" gọi thẳng xinThem() — đi vòng qua hộp chọn người, mọi yêu cầu về chủ quán → Q13
  # soát 25.12 vòng 3: cổng nhận "có quyền thêm BẤT KỲ" thay "đúng mã Cấp mã App" — qlK có mọi quyền khác → Q1 (cửa cấp mã) / Q10b (người duyệt)
  ('VS-QT-BAT-KY-CAP', [(CQ, CHAN, "if (soCu && !(user.role === 'owner' || (user.role === 'manager' && (user.quyen_them || []).length > 0))) {", 1)], r'✗ Q1 ', B),
  ('VS-QT-BAT-KY-DUYET', [(VD, "return !ma || duocLamDong(dong, ma);", "return !ma || dong?.role === 'owner' || (dong?.role === 'manager' && !!dong.quyen_them);", 1)],
   r'✗ Q10b ', B),
  ('BV-NUT-BO-HOP', [('client/src/components/MaDangNhapApp.jsx', "onClick={() => setChonNguoi(true)}>Xin cấp thêm", "onClick={() => xinThem()}>Xin cấp thêm", 1)], r'✗ Q13 ', B),
]


def ban_sao(thay):
  """Chép server/ + cong_cu/ + client/src/ + HOP_DONG_API_KH.md ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_otpquay2_')
  for d in ('server', 'cong_cu', os.path.join('client', 'src')):
    shutil.copytree(os.path.join(GOC, d), os.path.join(tmp, d), ignore=shutil.ignore_patterns('node_modules'))
  shutil.copy2(os.path.join(GOC, 'HOP_DONG_API_KH.md'), os.path.join(tmp, 'HOP_DONG_API_KH.md'))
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
