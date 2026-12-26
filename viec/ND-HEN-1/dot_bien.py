#!/usr/bin/env python3
"""ND-HEN-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/ND-HEN-1/dot_bien.py [tên...]      (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/ND-HEN-1/dot_bien.py --phan i/n    (phần thứ i trong n phần — chia để chạy nhanh)
    python3 viec/ND-HEN-1/dot_bien.py --liet-ke     (chỉ in danh sách)

Khuôn viec/ND-API-1/dot_bien.py: chép server/ + client/src/ ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink), thay chuỗi (khớp ĐÚNG số
lần, không khớp là HỎNG), chạy bài thử với --goc <bản sao>. BẮT = thoát ≠ 0, có dòng tổng, VÀ dòng `✗` đúng ca phải bắt (dòng "— sập" không tính).
Cả bài sập / đỏ không đúng ca = LẠC. Xanh trọn = SỐNG. Không đụng server/ thật, data/, Turso.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
DU, TI, DL, HE = 'server/nd/duong.js', 'server/nd/tinh.js', 'server/nd/duLieu.js', 'server/nd/hen.js'
NC, IX, BK, DT = 'server/nang_cap/116_nd_hen.js', 'server/index.js', 'server/routes/backup.js', 'server/utils/donThu.js'
HEN1, NDAPI1 = 'thu_NDHEN1.js', 'thu_NDAPI1.js'
UTC = "new Date().toISOString().slice(0, 19)"

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mã ca phải đỏ[, bài thử])
DOT_BIEN = [
  # ── bước 116, khởi động, sao lưu, dọn thử ──
  ('BV-NC-CHECK', [(NC, " CHECK (trang_thai IN ('cho', 'xong', 'huy', 'loi'))", '', 1)], 'N3'),
  ('VS-NC-KHONG-IF', [(NC, 'CREATE TABLE IF NOT EXISTS nd_hen (', 'CREATE TABLE nd_hen (', 1)], 'N3'),
  ('VS-VIEC-VAO-CHECK-CU', [(TI, "'xuat', 'nhap'];", "'xuat', 'nhap', 'hen', 'huy_hen', 'dang_hen', 'hen_loi'];", 1)], 'N2'),
  ('BV-BAT-NHIP', [(IX, "require('./nd/hen').batNhip();", '', 1)], 'B1'),
  ('BV-SAO-LUU-HEN', [(BK, "label: 'Nội dung App - Lịch hẹn', key: 'id', nd: true }", "label: 'Nội dung App - Lịch hẹn', key: 'id' }", 1)], 'K9'),
  ('BV-SAO-LUU-NK-HEN', [(BK, "label: 'Nội dung App - Nhật ký hẹn', key: 'id', nd: true }", "label: 'Nội dung App - Nhật ký hẹn', key: 'id' }", 1)], 'K9'),
  ('BV-DON-THU', [(DT, "'nd_hen', 'nd_nhat_ky_hen',", '', 1)], 'K10'),
  # ── giờ hẹn ──
  ('VS-GIO-BANG-BAY-GIO', [(TI, 'luc > bay &&', 'luc >= bay &&', 1)], 'G1'),
  ('BV-GIO-DA-QUA', [(TI, 'gioHopLe(luc) && luc > bay &&', 'gioHopLe(luc) &&', 1)], 'G1'),
  ('VS-GIO-367', [(TI, 'luc <= congNgay(bay, GIOI_HAN.hen_ngay_toi_da)', 'luc <= congNgay(bay, GIOI_HAN.hen_ngay_toi_da + 1)', 1)], 'G2'),
  ('VS-GIO-365', [(TI, 'luc <= congNgay(bay, GIOI_HAN.hen_ngay_toi_da)', 'luc <= congNgay(bay, GIOI_HAN.hen_ngay_toi_da - 1)', 1)], 'G2'),
  ('BV-GIO-DANG-CHUAN', [(TI, " && congNgay(x, 0) === x;", ';', 1)], 'G3'),
  ('BV-GIO-NAN', [(TI, "!Number.isNaN(Date.parse(x + 'Z')) && ", '', 1)], 'G3'),
  ('BV-KIEM-GIO', [(DU, "  if (luc !== undefined && !T.gioHenDuoc(luc, getNow())) return guiLoi(res, 'GIO_HEN_SAI');\n", '', 1)], 'G4'),
  ('VS-GIO-RONG-DANG-NGAY', [(DU, 'if (luc !== undefined && !T', 'if (luc && !T', 1), (DU, 'banGoc, ghiChu, luc));', 'banGoc, ghiChu, luc || undefined));', 1)], 'G4'),
  ('VS-GIO-UTC', [(DU, 'T.gioHenDuoc(luc, getNow())', f'T.gioHenDuoc(luc, {UTC})', 1)], 'Z1'),
  # ── tạo lịch ──
  ('BV-TAO-HEN', [(DL, '  if (luc !== undefined) return taoHen(tx, cu, nhap, { nguoi, ghiChu, luc });\n', '', 1)], 'H1'),
  ('VS-HEN-BO-BAN-GOC', [(DL, "const capNhat = (nguoi, banGoc, ghiChu, luc) => trongGd(async (tx) => {\n  const cu = await banDangChay(tx);\n  if (cu.so_ban !== banGoc)",
                              "const capNhat = (nguoi, banGoc, ghiChu, luc) => trongGd(async (tx) => {\n  const cu = await banDangChay(tx);\n  if (luc === undefined && cu.so_ban !== banGoc)", 1)], 'H5'),
  ('VS-HEN-BO-KHONG-NHAP', [(DL, 'if (!nhap.length) return', 'if (luc === undefined && !nhap.length) return', 1)], 'H5'),
  ('BV-HEN-1MB', [(DL, "  if (T.soByte({ ...cu.gia_tri, ...giaTri }) > T.GIOI_HAN.ban_toi_da_byte) return { loi: 'QUA_LON' };\n", '', 1)], 'H6'),
  ('VS-HEN-1MB-CHI-NHAP', [(DL, 'T.soByte({ ...cu.gia_tri, ...giaTri })', 'T.soByte(giaTri)', 1)], 'H6'),
  ('VS-HEN-1MB-BANG', [(DL, 'T.soByte({ ...cu.gia_tri, ...giaTri }) >', 'T.soByte({ ...cu.gia_tri, ...giaTri }) >=', 1)], 'H6'),
  ('VS-HEN-21', [(DL, '>= T.GIOI_HAN.hen_toi_da) return', '> T.GIOI_HAN.hen_toi_da) return', 1)], 'H7'),
  ('VS-HEN-19', [(DL, '>= T.GIOI_HAN.hen_toi_da) return', '>= T.GIOI_HAN.hen_toi_da - 1) return', 1)], 'H7'),
  ('VS-HEN-DEM-CA-DA-HUY', [(DL, """FROM nd_hen WHERE trang_thai = 'cho'")).n)""", """FROM nd_hen")).n)""", 1)], 'H7'),
  ('VS-HEN-XOA-NHAP', [(DL, "  await ghiNhatKy(tx, nguoi, 'hen', cu.so_ban, nhap.length);\n", "  await ghiNhatKy(tx, nguoi, 'hen', cu.so_ban, nhap.length);\n  await tx.run('DELETE FROM nd_nhap');\n", 1)], 'H3'),
  ('BV-NK-HEN', [(DL, "  await ghiNhatKy(tx, nguoi, 'hen', cu.so_ban, nhap.length);\n", '', 1)], 'H4'),
  ('VS-NK-BANG-CU', [(DL, "T.VIEC_HEN.includes(viec) ? 'nd_nhat_ky_hen' : 'nd_nhat_ky'", "'nd_nhat_ky'", 1)], 'Z1'),
  ('VS-NK-VIEC-CU-SANG-BANG-MOI', [(DL, "T.VIEC_HEN.includes(viec) ? 'nd_nhat_ky_hen' : 'nd_nhat_ky'", "'nd_nhat_ky_hen'", 1)], 'P1b'),
  # ── giành lịch, tới giờ ──
  ('BV-GIANH-DIEU-KIEN', [(DL, """WHERE id = ? AND trang_thai = 'cho'", [trangThai""", """WHERE id = ?", [trangThai""", 1)], 'D1b'),
  ('BV-GIANH-CHANGES', [(DL, 'return r.changes === 1 ? tx', 'return r.changes >= 0 ? tx', 1)], 'D1b'),
  ('VS-DANG-DE-CA-BAN', [(DL, "{ ...cu.gia_tri, ...giaTri },\n    { nguoi: h.nguoi", "giaTri,\n    { nguoi: h.nguoi", 1)], 'T4'),
  ('VS-DANG-DE-NGUOC', [(DL, "{ ...cu.gia_tri, ...giaTri },\n    { nguoi: h.nguoi", "{ ...giaTri, ...cu.gia_tri },\n    { nguoi: h.nguoi", 1)], 'T2'),
  ('VS-DANG-NHAP-MOI', [(DL, "  const giaTri = JSON.parse(h.gia_tri);\n", "  const giaTri = JSON.parse(h.gia_tri);\n  for (const n of await dsNhap(tx)) if (n.khoa in giaTri) giaTri[n.khoa] = n.gia_tri;\n", 1)], 'T5b'),
  ('VS-DANG-GIO-MAY', [(DL, "viec: 'dang_hen', soKhoa: h.so_muc, luc }", "viec: 'dang_hen', soKhoa: h.so_muc }", 1)], 'T2'),
  ('BV-DANG-SO-BAN', [(DL, "  await tx.run('UPDATE nd_hen SET so_ban = ? WHERE id = ?', [kq.so_ban, id]);\n", '', 1)], 'T2b'),
  ('VS-DANG-QUA-LON-VAN-XONG', [(DL, "  if (kq.loi) return kq;\n  await tx.run('UPDATE nd_hen", "  if (kq.loi) return {};\n  await tx.run('UPDATE nd_hen", 1)], 'L3'),
  ('BV-XOA-NHAP-GIONG', [(DL, '  if (xoa.length) await tx.run(`DELETE FROM nd_nhap WHERE khoa IN', '  if (false) await tx.run(`DELETE FROM nd_nhap WHERE khoa IN', 1)], 'T5'),
  ('VS-XOA-NHAP-CUNG-KHOA', [(DL, 'daDang.get(n.khoa) === JSON.stringify(n.gia_tri)', 'daDang.has(n.khoa)', 1)], 'T5'),
  ('VS-XOA-MOI-NHAP', [(DL, '.filter((n) => daDang.get(n.khoa) === JSON.stringify(n.gia_tri))', '', 1)], 'T5'),
  ('VS-NHIP-SAU-GIO', [(DL, "trang_thai = 'cho' AND luc <= ? ORDER", "trang_thai = 'cho' AND luc < ? ORDER", 1)], 'T2'),
  ('BV-NHIP-GIO', [(DL, "trang_thai = 'cho' AND luc <= ? ORDER", "trang_thai = 'cho' AND ? <> '' ORDER", 1)], 'T1'),
  ('VS-NHIP-THEO-SO', [(DL, 'luc <= ? ORDER BY luc, id`', 'luc <= ? ORDER BY id`', 1)], 'T7'),
  ('VS-NHIP-SO-NGUOC', [(DL, 'luc <= ? ORDER BY luc, id`', 'luc <= ? ORDER BY luc, id DESC`', 1)], 'T7'),
  # ── nhịp ──
  ('BV-KIEM-KHOA-TK', [(HE, '!u || !Number(u.is_active) ||', '!u ||', 1)], 'L1'),
  ('BV-KIEM-QUYEN', [(HE, " || !(await cauNoi.coQuyen(u.role, 'nd_cap_nhat'))", '', 1)], 'L2'),
  ('VS-KIEM-QUYEN-KHAC', [(HE, "coQuyen(u.role, 'nd_cap_nhat')", "coQuyen(u.role, 'nd_xem')", 1)], 'L2'),
  ('BV-KIEM-TK-CON', [(HE, 'if (!u || !Number', 'if (!Number', 1)], 'L2b'),
  ('VS-DOC-NGUOI-HONG-THANH-KHOA', [(HE, 'await cauNoi.timNguoiDung(h.nguoi);', 'await cauNoi.timNguoiDung(h.nguoi).catch(() => null);', 1)], 'L6'),
  ('VS-DOC-QUYEN-HONG-THANH-MAT', [(HE, "(await cauNoi.coQuyen(u.role, 'nd_cap_nhat'))", "(await cauNoi.coQuyen(u.role, 'nd_cap_nhat').catch(() => false))", 1)], 'L6'),
  ('VS-QUA-LON-CHO-MAI', [(HE, "return kq.loi === 'QUA_LON' ? D.henLoi(h.id, T.LY_DO_HEN.qua_lon, bay) : kq;", 'return kq;', 1)], 'L3'),
  ('VS-LOI-MANG-THANH-LOI', [(HE, 'catch (e) { console.error(`', "catch (e) { await D.henLoi(h.id, 'x', gio()); console.error(`", 1)], 'L4'),
  ('BV-MOT-LICH-LOI-CHAN-HET', [(HE, 'try { await dangMot(h, gio()); xong = true; } catch (e) {', 'await dangMot(h, gio()); xong = true; try { } catch (e) {', 1)], 'L4'),
  ('BV-KHOA-CHO', [(HE, 'if (!h.khoa.some((k) => khoaCho.has(k))) {', '{', 1)], 'L4b'),
  ('VS-KHOA-CHO-KHONG-BAC-CAU', [(HE, 'let xong = false;', 'let xong = false, thu = false;', 1), (HE, 'try { await dangMot', 'try { thu = true; await dangMot', 1), (HE, 'if (!xong) h.khoa', 'if (!xong && thu) h.khoa', 1)], 'L4b'),
  ('BV-NHIP-NEM', [(HE, "    console.error('Hẹn giờ nội dung App: lỗi nhịp —', e && e.message);\n", '    throw e;\n', 1)], 'L5'),
  ('VS-NHIP-GIO-UTC', [(HE, 'async function chayNhip(gio = getNow)', f'async function chayNhip(gio = () => {UTC})', 1)], 'B1'),
  ('BV-NHIP-CHAY-NGAY', [(HE, '  chayNhip();\n  henNhip', '  henNhip', 1)], 'B2'),
  ('BV-NHIP-HAI-LAN', [(HE, '  if (henNhip) return;\n', '', 1)], 'B2'),
  ('VS-NHIP-10-PHUT', [(HE, 'NHIP_MS = 60000', 'NHIP_MS = 600000', 1)], 'B2'),
  # ── danh sách + huỷ ──
  ('VS-DS-8-NGAY', [(DL, '-T.GIOI_HAN.hen_loi_ngay)', '-T.GIOI_HAN.hen_loi_ngay - 1)', 1)], 'X1'),
  ('VS-DS-6-NGAY', [(DL, '-T.GIOI_HAN.hen_loi_ngay)', '-T.GIOI_HAN.hen_loi_ngay + 1)', 1)], 'X1'),
  ('VS-DS-CA-DA-XONG', [(DL, "(trang_thai = 'loi' AND xong_luc >= ?)", 'xong_luc >= ?', 1)], 'X1'),
  ('VS-DS-THEO-SO', [(DL, 'ORDER BY trang_thai, luc, id`', 'ORDER BY trang_thai, id`', 1)], 'X1'),
  ('VS-DS-LOI-TRUOC', [(DL, 'ORDER BY trang_thai, luc, id`', 'ORDER BY luc, id`', 1)], 'X1'),
  ('BV-DS-KHOA', [(DL, 'const henRa = (r) => ({ ...r, khoa: JSON.parse(r.khoa) });', 'const henRa = (r) => r;', 1)], 'X2'),
  ('VS-DS-LO-GIA-TRI', [(DL, 'SELECT ${COT_HEN}, ghi_chu, trang_thai, ly_do FROM', 'SELECT ${COT_HEN}, ghi_chu, trang_thai, ly_do, gia_tri FROM', 1)], 'X2'),
  ('VS-HUY-NHU-DA-DANG', [(DL, "gianhHen(tx, id, 'huy', getNow())", "gianhHen(tx, id, 'xong', getNow())", 1)], 'X3'),
  ('BV-HUY-404', [(DL, "  if (!h) return { loi: 'KHONG_TIM_THAY' };\n  await ghiNhatKy(tx, nguoi, 'huy_hen'", "  if (!h) return { id };\n  await ghiNhatKy(tx, nguoi, 'huy_hen'", 1)], 'X4'),
  ('BV-HUY-SO-LA', [(DU, 'return id >= 1 ? tra(', 'return true ? tra(', 1)], 'X4'),
  ('BV-NK-HUY', [(DL, "  await ghiNhatKy(tx, nguoi, 'huy_hen', null, h.so_muc);\n", '', 1)], 'X3b'),
  ('VS-NK-HUY-NGUOI-HEN', [(DL, "ghiNhatKy(tx, nguoi, 'huy_hen'", "ghiNhatKy(tx, h.nguoi, 'huy_hen'", 1)], 'X3b'),
  ('VS-LOI-XOA-NHAP', [(DL, "  if (h) await ghiNhatKy(tx, h.nguoi, 'hen_loi', null, h.so_muc, luc);\n", "  if (h) await ghiNhatKy(tx, h.nguoi, 'hen_loi', null, h.so_muc, luc);\n  if (h) await tx.run('DELETE FROM nd_nhap');\n", 1)], 'L1d'),
  ('BV-NK-LOI', [(DL, "  if (h) await ghiNhatKy(tx, h.nguoi, 'hen_loi', null, h.so_muc, luc);\n", '', 1)], 'L1b'),
  # ── quyền ──
  ('VS-QUYEN-XEM', [(DU, "router.get('/hen', canQuyen('nd_xem')", "router.get('/hen', canQuyen('nd_cap_nhat')", 1)], 'Q1'),
  ('BV-QUYEN-XEM', [(DU, "router.get('/hen', canQuyen('nd_xem'), ", "router.get('/hen', ", 1)], 'Q1'),
  ('VS-QUYEN-HUY', [(DU, "router.delete('/hen/:id', canQuyen('nd_cap_nhat')", "router.delete('/hen/:id', canQuyen('nd_xem')", 1)], 'Q1'),
  ('BV-QUYEN-HUY', [(DU, "router.delete('/hen/:id', canQuyen('nd_cap_nhat'), ", "router.delete('/hen/:id', ", 1)], 'Q1'),
  # ── xuất / nhập ──
  ('VS-XUAT-MOI-LICH', [(DL, "SELECT id FROM nd_hen WHERE trang_thai = 'cho' ORDER BY id", 'SELECT id FROM nd_hen ORDER BY id', 1)], 'K1'),
  ('BV-XUAT-HEN', [(DL, 'nhat_ky: nhatKy, hen };', 'nhat_ky: nhatKy };', 1)], 'K1'),
  ('BV-XUAT-NK-HEN', [(DL, ', ...await query(`${COT_NK} nd_nhat_ky_hen ORDER BY id`)]', ']', 1)], 'K2'),
  ('VS-XUAT-HEN-SAU-BAN', [(DL, '  for (const { id } of await query("SELECT id FROM nd_hen', '  const docHen = async () => { for (const { id } of await query("SELECT id FROM nd_hen', 1),
                             (DL, '    hen.push({ ...h, gia_tri: JSON.parse(h.gia_tri) });\n  }\n', '    hen.push({ ...h, gia_tri: JSON.parse(h.gia_tri) });\n  } };\n', 1),
                             (DL, '  return { dinh_dang: 1,', '  await docHen();\n  return { dinh_dang: 1,', 1)], 'K11'),
  ('BV-NHAP-DEM-HEN', [(DL, "\n    + (SELECT COUNT(*) FROM nd_hen WHERE trang_thai = 'cho') AS n`", ' AS n`', 1)], 'K7'),
  ('VS-NHAP-DEM-CA-DA-HUY', [(DL, "+ (SELECT COUNT(*) FROM nd_hen WHERE trang_thai = 'cho') AS n`", '+ (SELECT COUNT(*) FROM nd_hen) AS n`', 1)], 'K7'),
  ('BV-NHAP-TRE', [(DL, 'if (h.luc <= bay && (await gianhHen', 'if (false && (await gianhHen', 1)], 'K5'),
  ('VS-NHAP-TRE-HET', [(DL, 'if (h.luc <= bay && (await gianhHen', 'if ((await gianhHen', 1)], 'K5'),
  ('VS-NHAP-TRE-NK-NGUOI-NHAP', [(DL, "ghiNhatKy(tx, h.nguoi ?? null, 'hen_loi', null, soMuc, bay)", "ghiNhatKy(tx, nguoi, 'hen_loi', null, soMuc, bay)", 1)], 'K5'),
  ('VS-NHAP-TRE-BANG', [(DL, 'if (h.luc <= bay && (await gianhHen', 'if (h.luc < bay && (await gianhHen', 1)], 'K5b'),
  ('BV-NHAP-TRE-NK', [(DL, "T.LY_DO_HEN.nhap_tre))) await ghiNhatKy(tx, h.nguoi ?? null, 'hen_loi', null, soMuc, bay);", 'T.LY_DO_HEN.nhap_tre))) continue;', 1)], 'K5'),
  ('VS-NHAP-NK-GIO-NAY', [(DL, 'n.so_khoa ?? null, n.luc);', 'n.so_khoa ?? null);', 1)], 'K4'),
  ('VS-NHAP-HEN-NGUOI-NHAP', [(DL, 'h.ghi_chu ?? null, h.nguoi ?? null, h.tao_luc]', 'h.ghi_chu ?? null, nguoi, h.tao_luc]', 1)], 'K4'),
  ('VS-NHAP-HEN-TAO-LUC-NAY', [(DL, 'h.ghi_chu ?? null, h.nguoi ?? null, h.tao_luc]', 'h.ghi_chu ?? null, h.nguoi ?? null, bay]', 1)], 'K4'),
  ('BV-NHAP-VIEC-HEN', [(TI, '![...VIEC, ...VIEC_HEN].includes(n.viec)', '!VIEC.includes(n.viec)', 1)], 'K4'),
  ('BV-NHAP-TEP-CU', [(TI, 'nhat_ky = [], hen = [] } = t;', 'nhat_ky = [], hen } = t;', 1)], 'K6'),
  ('BV-NHAP-HEN-MANG', [(TI, '[ban, nhap, anh, nhat_ky, hen].every(Array.isArray)', '[ban, nhap, anh, nhat_ky].every(Array.isArray)', 1)], 'K8'),
  ('BV-NHAP-HEN-DONG', [(TI, '!laObject(h) || !gioHopLe(h.luc) ||', '!gioHopLe(h.luc) ||', 1)], 'K8'),
  ('BV-NHAP-HEN-GIO', [(TI, '!laObject(h) || !gioHopLe(h.luc) ||', '!laObject(h) ||', 1)], 'K8'),
  ('BV-NHAP-HEN-TAO-LUC', [(TI, " || typeof h.tao_luc !== 'string'", '', 1)], 'K8'),
  ('VS-NHAP-HEN-BO-NGUOI', [(TI, '![h.nguoi, h.ghi_chu].every(chuHoacTrong)', '![h.ghi_chu].every(chuHoacTrong)', 1)], 'K8'),
  ('VS-NHAP-HEN-BO-GHI-CHU', [(TI, '![h.nguoi, h.ghi_chu].every(chuHoacTrong)', '![h.nguoi].every(chuHoacTrong)', 1)], 'K8'),
  ('BV-NHAP-HEN-GIA-TRI-MANG', [(TI, 'every(chuHoacTrong) || !laObject(h.gia_tri)\n', 'every(chuHoacTrong)\n', 1)], 'K8'),
  ('BV-NHAP-HEN-RONG', [(TI, '|| !Object.keys(h.gia_tri).length || !Object', '|| !Object', 1)], 'K8'),
  ('BV-NHAP-HEN-KHOA', [(TI, '.every(([kh, v]) => khoaHopLe(kh) && giaTriHopLe(v)))', '.every(([, v]) => giaTriHopLe(v)))', 1)], 'K8'),
  ('BV-NHAP-HEN-GIA-TRI', [(TI, '.every(([kh, v]) => khoaHopLe(kh) && giaTriHopLe(v)))', '.every(([kh]) => khoaHopLe(kh)))', 1)], 'K8'),
  ('BV-NHAP-HEN-1MB', [(TI, "    if (soByte(h.gia_tri) > GIOI_HAN.ban_toi_da_byte) return sai('QUA_LON', `Lịch hẹn ${h.luc} quá 1 MB`);\n", '', 1)], 'K8'),
  ('VS-NHAP-HEN-1MB-BANG', [(TI, 'if (soByte(h.gia_tri) > GIOI_HAN', 'if (soByte(h.gia_tri) >= GIOI_HAN', 1)], 'K8c'),
  ('BV-NHAP-HEN-21', [(TI, "  if (hen.length > GIOI_HAN.hen_toi_da) return sai('QUA_NHIEU_HEN', `Tệp có hơn ${GIOI_HAN.hen_toi_da} lịch hẹn`);\n", '', 1)], 'K8'),
  ('VS-NHAP-HEN-19', [(TI, 'if (hen.length > GIOI_HAN.hen_toi_da)', 'if (hen.length >= GIOI_HAN.hen_toi_da)', 1)], 'K8b'),
  # ── thay cho 3 đột biến của viec/ND-API-1 mà neo cũ bị đổi chữ (VS-KHO-TRONG-CHI-BAN, BV-NHATKY-VIEC, VS-SAO-LUU-BO-ANH) — bài thu_NDAPI1 ──
  ('VS-CU-KHO-TRONG-CHI-BAN', [(DL, 'nd_ban) + (SELECT COUNT(*) FROM nd_nhap) + (SELECT COUNT(*) FROM nd_anh)', 'nd_ban)', 1)], 'I2b', NDAPI1),
  ('BV-CU-NHATKY-VIEC', [(TI, 'if (!laObject(n) || ![...VIEC, ...VIEC_HEN].includes(n.viec) ||', 'if (!laObject(n) ||', 1)], 'I3h', NDAPI1),
  ('VS-CU-XUAT-BO-ANH', [(DL, 'nhap: await dsNhap(), anh, nhat_ky: nhatKy, hen };', 'nhap: await dsNhap(), anh: [], nhat_ky: nhatKy, hen };', 1)], '(C1b|I1)', NDAPI1),
]


def ban_sao(thay):
  """Chép server/ + client/src/ ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_ndhen1_')
  shutil.copytree(os.path.join(GOC, 'server'), os.path.join(tmp, 'server'), ignore=shutil.ignore_patterns('node_modules'))
  shutil.copytree(os.path.join(GOC, 'client', 'src'), os.path.join(tmp, 'client', 'src'))
  os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules'))
  for f, goc, moi, n in thay:
    p = os.path.join(tmp, f)
    if not os.path.realpath(p).startswith(os.path.realpath(tmp) + os.sep):
      return tmp, f'{f}: đích ghi nằm NGOÀI thư mục tạm'   # K5
    s = open(p, encoding='utf-8').read()
    if s.count(goc) != n:
      return tmp, f'{f}: khớp {s.count(goc)} lần, cần {n}: {goc[:60]}'
    open(p, 'w', encoding='utf-8').write(s.replace(goc, moi))
  return tmp, None


def chay_bai(tmp, bai):
  r = subprocess.run(['node', os.path.join(GOC, 'cong_cu', bai), '--goc', tmp], cwd=GOC, capture_output=True, text=True, timeout=300)
  ra = (r.stdout or '') + (r.stderr or '')
  return r.returncode, ra, re.search(r'(\d+) đạt · (\d+) hỏng', ra)


def chay(ten, thay, ca, bai=HEN1):
  tmp, loi = ban_sao(thay)
  try:
    if loi:
      return ten, 'HỎNG', loi
    ma, ra, tong = chay_bai(tmp, bai)
    hong = [l.strip() for l in ra.splitlines() if '✗' in l]
    if not tong or any('bài sập' in l for l in hong):
      return ten, 'LẠC', 'cả bài sập: ' + (ra.strip().splitlines()[-1][:160] if ra.strip() else '')
    if ma == 0:
      return ten, 'SỐNG', 'bài xanh trọn'
    khop = [l for l in hong if re.search(rf'✗ {ca} ', l) and '— sập' not in l]
    return (ten, 'BẮT', khop[0][:120]) if khop else (ten, 'LẠC', f'đỏ nhưng không phải ca {ca}: ' + ' | '.join(h[:90] for h in hong[:4]))
  except subprocess.TimeoutExpired:
    return ten, 'LẠC', 'quá hạn 300 s'
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


def doi_chung(bai):
  tmp, _ = ban_sao([])
  try:
    ma, ra, m = chay_bai(tmp, bai)
    return ma == 0 and m is not None and m.group(2) == '0', (m.group(0) if m else ra[-200:])
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


if __name__ == '__main__':
  if '--help' in sys.argv or '-h' in sys.argv:
    print(__doc__); sys.exit(0)
  if '--liet-ke' in sys.argv:
    for t, *_ in DOT_BIEN: print(t)
    sys.exit(0)
  if '--phan' in sys.argv:
    i, n = map(int, sys.argv[sys.argv.index('--phan') + 1].split('/'))
    ds = DOT_BIEN[i - 1::n]
  else:
    chon = sys.argv[1:]
    ds = [d for d in DOT_BIEN if not chon or d[0] in chon]
    if chon and len(ds) != len(chon):
      sys.exit('tên không có trong danh sách: ' + ', '.join(set(chon) - {d[0] for d in ds}))
  for bai in sorted({d[3] if len(d) > 3 else HEN1 for d in ds}):
    ok, dong = doi_chung(bai)
    print(f'ĐỐI CHỨNG {bai} (bản chưa đột biến): {"XANH" if ok else "ĐỎ"} · {dong}')
    if not ok:
      sys.exit('đối chứng đỏ — không chạy đột biến (K3)')
  with ThreadPoolExecutor(max_workers=max(2, min(4, os.cpu_count() or 2))) as ex:
    kq = list(ex.map(lambda d: chay(*d), ds))
  for ten, tt, ghi in kq: print(f'{tt:5} {ten} — {ghi}')
  dem = {t: sum(1 for _, x, _ in kq if x == t) for t in ('BẮT', 'SỐNG', 'HỎNG', 'LẠC')}
  print(f'TỔNG {len(kq)} đột biến · BẮT {dem["BẮT"]} · SỐNG {dem["SỐNG"]} · HỎNG {dem["HỎNG"]} · LẠC {dem["LẠC"]}')
  sys.exit(0 if dem['BẮT'] == len(kq) else 1)
