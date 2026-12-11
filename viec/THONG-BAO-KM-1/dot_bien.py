#!/usr/bin/env python3
"""THONG-BAO-KM-1 bước 1–2 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/THONG-BAO-KM-1/dot_bien.py [tên...]      (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/THONG-BAO-KM-1/dot_bien.py --liet-ke      (chỉ in danh sách)

Khuôn viec/THONG-BAO-1/dot_bien.py: chép server/ (+ client/src, client/package.json — bước 2) ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink; đích ghi kiểm realpath nằm trong
thư mục tạm, K5), thay chuỗi (mỗi chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy cong_cu/thu_THONGBAOKM1.js
`--may-chu <bản sao>/server --src <bản sao>/client/src`. BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập / đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG.
Không đụng server/ thật.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
GUI, NK, TI, DL = 'server/thong_bao/gui.js', 'server/thong_bao/nhomKhach.js', 'server/thong_bao/tinh.js', 'server/thong_bao/duLieu.js'
DG, CK, HS = 'server/thong_bao/duong.js', 'server/thong_bao/cuaKhach.js', 'server/thong_bao/hangSo.js'
TB, TBI, ST, BK, IDX = 'server/utils/thongBao.js', 'server/routes/kh/thietBi.js', 'server/routes/settings.js', 'server/routes/backup.js', 'server/index.js'
MO, N077 = 'server/thong_bao/mo.js', 'server/nang_cap/084_tin_sua_han.js'
UMN, UAPP, UAPI = 'client/src/pages/QuanLy/menu.js', 'client/src/App.jsx', 'client/src/utils/api.js'
UTI, UIX, USO = 'client/src/pages/ThongBaoKhach/tinh.js', 'client/src/pages/ThongBaoKhach/index.jsx', 'client/src/pages/ThongBaoKhach/SoanTin.jsx'

SO_DOI = "    else if (Number(cu.cho_phep) !== m.cho_phep || Number(cu.uu_dai) !== m.uu_dai) await ghiSo(tx, moi, 'doi_cong_tac', now);\n"
LAU_CUOI = "\n        AND NOT EXISTS (SELECT 1 FROM pos_orders o WHERE o.customer_phone = c.phone AND o.status <> 'cancelled' AND o.created_at > ?)`"

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── trần tin / ngày (B5, chủ quán câu 2) ──
  ('BV-TRAN-NGAY', [(NK, "CASE WHEN co_may AND da_day < ? THEN 'cho'", "CASE WHEN co_may AND ? > 0 THEN 'cho'", 1)], r'✗ G5k '),   # từ vòng sửa 1 lúc đẩy kiểm lại daDay → G5a không phân biệt; G5k bắt (trần xếp lúc lập)
  ('VS-TRAN-KHONG-CHAN-TREN', [(NK, 'n2.luc >= ? AND n2.luc < ? AND', "n2.luc >= ? AND ? <> '' AND", 1)], r'✗ G5g cài'),
  # ── chọn máy / khách (luật 3 — một vị từ) ──
  ('BV-MAY-UU-DAI', [(NK, "m.uu_dai = 1 AND (? = '' OR m.luc_dung > ?)", "1 = 1 AND (? = '' OR m.luc_dung > ?)", 1)], r'✗ (G4a|G1a) '),
  ('BV-BAT-LAI', [(NK, "m.uu_dai = 1 AND (? = '' OR m.luc_dung > ?)", "m.uu_dai = 1 AND (? = '' OR m.luc_dung > ? OR 1)", 1)], r'✗ G11d '),
  ('BV-XOA-KHACH', [(NK, "c.phone NOT LIKE 'XOA-%' AND ", '', 1)], r'✗ (G4a|G1a|G13a) '),
  ('BV-LAU-DON-CUOI', [(NK, LAU_CUOI, "\n        AND ? <> ''`", 1)], r'✗ G4c lâu'),
  # ── giờ yên lặng + hẹn giờ (chủ quán câu 2–3) ──
  ('BV-GIO-YEN-GUI-NGAY', [(DL, '  } else if (tinh.trongGioYen(luc, cd)) {', '  } else if (false) {', 1)], r'✗ G5c '),
  ('BV-DOI-HEN', [(DL, '    if (tinh.trongGioYen(hen, cd)) hen = tinh.hetGioYen(hen, cd);\n', '', 1)], r'✗ G5d '),
  ('BV-HEN-QUA-KHU', [(DL, 'hen < tinh.congGiay(luc, -H.HEN_QUA_KHU_GIAY)', "hen < '0'", 1)], r'✗ G6g '),
  ('BV-YEN-TRONG-VONG', [(GUI, '    if (tinh.trongGioYen(bay, cd)) return;', '    if (false) return;', 1)], r'✗ G6c đang gửi'),
  ('BV-YEN-BAT-DAU', [(GUI, '  if (tinh.trongGioYen(luc, cd)) {\n    return csdl.run(`UPDATE tb_km_tin SET hen_luc', '  if (false) {\n    return csdl.run(`UPDATE tb_km_tin SET hen_luc', 1)], r'✗ G5f '),
  ('VS-YEN-BIEN', [(TI, 't >= tu || t < den;', 't > tu || t < den;', 1)], r'✗ Tg giờ'),
  ('BV-BO-GIO-YEN', [(TI, '  if (cd.bo_gio_yen) return false;\n', '', 1)], r'✗ G5g(″| bo_gio_yen)'),
  ('VS-TOI-DA-6', [(TI, 'Number(s) <= H.TOI_DA_NGAY.max', 'Number(s) <= H.TOI_DA_NGAY.max + 1', 1)], r'✗ G16b '),
  # ── lỡ giờ / công tắc / chỗ mở lúc tới giờ (câu 3, Q5) ──
  ('BV-LO-GIO-VONG', [(GUI, "t.het_han && t.het_han <= bay ? 'uu_dai_het'", "false ? 'uu_dai_het'", 1)], r'✗ G6c‴ '),
  ('BV-LO-GIO-BAT-DAU', [(GUI, "  if (t.het_han && t.het_han <= luc) return loGio(t, 'uu_dai_het');\n", '', 1)], r'✗ G6b′ '),
  ('BV-CONG-TAC-NHIP', [(GUI, "  if (!cd.bat) return loGio(t, 'cong_tac_tat');\n", '', 1)], r'✗ G6i '),
  ('BV-KIEM-MO-NHIP', [(GUI, "  if (!(await kiemMo(csdl, t.mo, luc))) return loGio(t, 'cho_mo_khong_con');\n", '', 1)], r'✗ G3k '),
  # ── chống gửi đôi / làn chết ──
  ('BV-GIANH-NHAN', [(GUI, "WHERE id = ? AND trang_thai = 'cho'\", [bay, n.id])).changes !== 1) continue;", "WHERE id = ? AND trang_thai = 'cho'\", [bay, n.id])).changes < 0) continue;", 1)], r'✗ G6l '),
  ('BV-NHIP-CU', [(GUI, 'nhip_luc <= ? ORDER BY id", [tinh.congGiay(luc, -H.NHIP_CU_GIAY)]', 'nhip_luc <= ? ORDER BY id", [luc]', 1)], r'✗ G6d nhịp_luc mới'),
  ('BV-XOA-HOP-30', [(GUI, "    await csdl.run('DELETE FROM tb_km_nhan WHERE luc < ?', [tinh.congNgay(luc, -H.GIU_HOP_NGAY)]);\n", '', 1)], r'✗ G8k '),
  ('BV-NHIP-INDEX', [(IDX, "    require('./thong_bao/gui').batNhip();", '    // nhịp tắt', 1)], r'✗ T5 '),
  # ── thân tin (Apple 4.5.4, luật chữ giống hệt) ──
  ('VS-APNS-BADGE', [(GUI, "sound: 'default' }, ...rieng }", "sound: 'default', badge: 1 }, ...rieng }", 1)], r'✗ G3g APNs'),
  ('VS-TIEU-DE-41', [(HS, 'tieu_de: 40,', 'tieu_de: 41,', 1)], r'✗ G3a '),
  ('VS-NEN-TANG', [(HS, "NEN_TANG_CHUA_BAO: { apns: 'ios', webpush: 'web' }", "NEN_TANG_CHUA_BAO: { apns: 'web', webpush: 'web' }", 1)], r'✗ (G8j|G13c) '),
  ('VS-NEN-TANG-RIENG', [(DL, 'const nen = (t) => dem(`${tinh.NEN_TANG_SQL} = ?`, [t]);', 'const nen = (t) => dem(\'m.nen_tang = ?\', [t]);', 1)], r'✗ G13c '),
  # ── quyền ──
  ('BV-QUYEN-BANG', [(DG, "router.use(authenticate, checkPermission('gui_thong_bao_khach'));", 'router.use(authenticate);', 1)], r'✗ G10a '),
  ('BV-THU-CHU-QUAN', [(DG, "  if (req.user.role !== 'owner') return res.status(403).json({ error: 'Chỉ chủ quán gửi thử được'", "  if (false) return res.status(403).json({ error: 'Chỉ chủ quán gửi thử được'", 1)], r'✗ G9c '),
  # ── hộp tin / cửa chung / chạm (B12, khách chỉ thấy của mình) ──
  ('BV-HOP-CUA-MINH', [(DL, 'WHERE n.khach_id = ? AND t.trang_thai', 'WHERE ? > 0 AND t.trang_thai', 1)], r'✗ G8a A thấy'),
  ('BV-HOP-DON-SDT', [(DL, 'WHERE a.phone = ? AND g.luc >= ?', "WHERE ? <> '' AND g.luc >= ?", 1)], r'✗ G8a khách B'),
  ('BV-CHUNG-TAT-CA', [(DL, "WHERE t.gui_cho = 'tat_ca' AND t.trang_thai IN", 'WHERE 1 = 1 AND t.trang_thai IN', 1)], r'✗ G12b '),
  ('BV-CHUNG-HET-HAN', [(DL, 'AND (t.het_han IS NULL OR t.het_han > ?) ORDER', "AND (t.het_han IS NULL OR ? <> '') ORDER", 1)], r'✗ G12c '),
  ('BV-CHUNG-GIOI-HAN', [(CK, "data: await duLieu.hopChung(csdl, getNow()) }), { gioiHan: true });", "data: await duLieu.hopChung(csdl, getNow()) }), { gioiHan: false });", 1)], r'✗ G8i/G12f '),
  ('BV-CONG-TAC-HOP', [(CK, "    if (!(await duLieu.docCaiDatKm(csdl)).bat) return bao(res, 'KHONG_TIM_THAY');\n", '', 1)], r'✗ G8l/G12e '),
  ('BV-CHAM-30', [(DL, "AND trang_thai IN ('dang_gui', 'xong') AND bat_dau_luc >= ?\",", "AND trang_thai IN ('dang_gui', 'xong') AND ? <> ''\",", 1)], r'✗ G8m '),
  # ── sổ đồng ý (B9) + hai công tắc ──
  ('BV-SO-GO-MAY', [(TB, "  await ghiSo(csdl, may, 'go_may');\n", '', 1)], r'✗ G14[dfgh] '),
  ('BV-SO-DOI', [(TBI, SO_DOI, '', 1)], r'✗ G2b '),
  ('VS-SO-DOI-LUON', [(TBI, SO_DOI, "    else await ghiSo(tx, moi, 'doi_cong_tac', now);\n", 1)], r'✗ G14c '),
  ('VS-UU-DAI-MAC-DINH', [(TBI, 'uu_dai: cp && cp.uu_dai === true ? 1 : 0', 'uu_dai: cp && cp.uu_dai === false ? 0 : 1', 1)], r'✗ G2[cde] '),
  # ── cài đặt (Q9, chủ quán câu 2: chỉ chủ quán) ──
  ('BV-KHOA-RIENG', [(ST, '    if (KHOA_TB_BAT_LAI in settings) {', '    if (false) {', 1)], r'✗ G11c '),
  ('BV-TBKM-CHU', [(ST, "if (khoaTbkm.length && req.user.role !== 'owner') {", 'if (false) {', 1)], r'✗ G16a '),
  ('BV-TBKM-HOP-LE', [(ST, 'if (khoaTbkm.some((key) => !kiemCaiDatKm(key, settings[key]))) {', 'if (false) {', 1)], r'✗ G16b '),
  ('BV-MOC-BAT-LAI', [(ST, '      settings[KHOA_TB_BAT_LAI] = getNow();', '      void 0;', 1)], r'✗ G11a '),
  # ── sao lưu (chủ quán câu 10: khôi phục không ghi đè) ──
  ('BV-KHOI-PHUC-BO-QUA', [(BK, "    if (BANG_TIN_KM.includes(m.table) && m.status === 'se_khoi_phuc') {", '    if (false) {', 1)], r'✗ G15b '),
  ('VS-KHOI-PHUC-CHAN', [(BK, "  'tb_thiet_bi', 'tb_da_gui',   // THONG-BAO-1:",
                           "  'tb_thiet_bi', 'tb_da_gui', 'tb_km_loai', 'tb_km_tin', 'tb_km_nhan', 'tb_km_gui', 'tb_km_mo', 'tb_km_dong_y',   // THONG-BAO-1:", 1)], r'✗ G15b '),
  # ── bước 2: Sửa tin hẹn (chủ quán câu 12) + nhịp không ghi theo bản đã đọc ──
  ('BV-SUA-VAI', [(DG, '  if (!H.VAI_SUA_TIN.includes(req.user.role)) return res.status(403)', '  if (false) return res.status(403)', 1)], r'✗ G17b '),
  ('VS-SUA-VAI-NV', [(HS, "VAI_SUA_TIN: ['owner', 'manager'],", "VAI_SUA_TIN: ['owner', 'manager', 'staff'],", 1)], r'✗ G17[bi] '),
  ('BV-SUA-KIEM', [(DL, "async function suaTin(csdl, id, b, ai, luc) {\n  const k = await kiemTin(csdl, b, luc);\n  if (k.loi) return k;",
                    "async function suaTin(csdl, id, b, ai, luc) {\n  const k = await kiemTin(csdl, b, luc);\n  if (k.loi && 0) return k;", 1)], r'✗ G17c '),
  ('BV-SUA-HEN', [(DL, "so_sua = so_sua + 1 WHERE id = ? AND trang_thai = 'hen'`", 'so_sua = so_sua + 1 WHERE id = ?`', 1)], r'✗ G17d '),
  ('BV-SUA-AI', [(DL, 'k.hetHan, k.hanTuDat, b.gui_cho, k.hen, ai.nguoi, luc, id]', 'k.hetHan, k.hanTuDat, b.gui_cho, k.hen, null, luc, id]', 1)], r'✗ G17a '),
  ('BV-SO-SUA', [(DL, 'so_sua = so_sua + 1 WHERE', 'so_sua = so_sua WHERE', 1)], r'✗ G17[fgh] '),
  ('VS-KHONG-CON-HEN-THU', [(DL, "const khongConHen = async (csdl, id, viec) => ((await csdl.queryOne(\"SELECT 1 AS c FROM tb_km_tin WHERE id = ? AND trang_thai <> 'thu'\"",
                             "const khongConHen = async (csdl, id, viec) => ((await csdl.queryOne(\"SELECT 1 AS c FROM tb_km_tin WHERE id = ?\"", 1)], r'✗ G17e '),
  ('BV-CAS-GIANH', [(GUI, "bat_dau_luc = ? WHERE ${CON_BAN_DOC} AND hen_luc <= ?`", "bat_dau_luc = ? WHERE id = ? AND trang_thai = 'hen' AND ? >= 0 AND hen_luc <= ?`", 1)], r'✗ G17f '),
  ('BV-CAS-LO-GIO', [(GUI, "ly_do = ? WHERE ${CON_BAN_DOC}`, [lyDo, t.id, t.so_sua]", "ly_do = ? WHERE id = ? AND trang_thai = 'hen' AND ? >= 0`, [lyDo, t.id, t.so_sua]", 1)], r'✗ G17g '),
  ('BV-CAS-DOI-GIO', [(GUI, "SET hen_luc = ? WHERE ${CON_BAN_DOC}`", "SET hen_luc = ? WHERE id = ? AND trang_thai = 'hen' AND ? >= 0`", 1)], r'✗ G17h '),
  ('BV-DUOC-SUA', [(DG, 'duoc_sua: H.VAI_SUA_TIN.includes(req.user.role)', 'duoc_sua: true', 1)], r'✗ G17i '),
  ('BV-TRAN-NGAY-KT', [(DG, '    tran_ngay: H.TOI_DA_NGAY, ', '    ', 1)], r'✗ G17i '),
  # ── vòng sửa 1 (soát độc lập lần 1) ──
  ('BV-DUNG-CONG-TAC', [(GUI, "(!cd.bat ? 'cong_tac_tat' :", "(false ? 'cong_tac_tat' :", 1)], r'✗ G18a '),
  ('BV-MO-GUI-NOT', [(GUI, '(dau && !(await kiemMo(csdl, t.mo, bay))', '(false && !(await kiemMo(csdl, t.mo, bay))', 1)], r'✗ G18b '),
  ('BV-DA-DAY', [(GUI, 'if ((await nhom.daDay(csdl, n.khach_id, bay, n.id)) >= cd.toi_da_ngay) {', 'if (false) {', 1)], r'✗ G18c '),
  ('VS-DA-DAY-NGAY-TAO', [(GUI, "SET trang_thai = 'dang', luc = ? WHERE id = ? AND trang_thai = 'cho'\", [bay, n.id]", "SET trang_thai = 'dang' WHERE id = ? AND trang_thai = 'cho'\", [n.id]", 1)], r'✗ G18e '),
  ('BV-THU-CONG-TAC', [(DG, "  if (!cd.bat) return res.status(409).json({ error: 'Công tắc", "  if (false) return res.status(409).json({ error: 'Công tắc", 1)], r'✗ G9f '),
  ('BV-HAN-GIO-GUI', [(DL, 'let hetHan = hen === luc ? nd.hanMo : ((await kiemMo(csdl, nd.mo, hen)) || { het_han: nd.hanMo }).het_han;', 'let hetHan = nd.hanMo;', 1)], r'✗ G18d '),
  ('VS-GIO-VANG-QUA-DEM', [(MO, '  return kt > luc ? kt : tinh.congNgay(kt, 1);', '  return kt;', 1)], r'✗ G18d '),
  ('VS-TAT-30-VI-TU', [(DL, 'AND ${m.sql})`, [tinh.congNgay(luc, -H.GIU_HOP_NGAY), ...m.ts]', 'AND m.uu_dai = 1)`, [tinh.congNgay(luc, -H.GIU_HOP_NGAY)]', 1)], r'✗ G13e '),
  ('VS-DON-UU-DAI', [(TB, "WHERE khach_id = ? AND cho_phep = 1 ORDER BY id', [khachId]", "WHERE khach_id = ? AND cho_phep = 1 AND uu_dai = 1 ORDER BY id', [khachId]", 1)], r'✗ G1′ '),
  ('VS-DEM-MAY', [(DL, 'COUNT(DISTINCT m.khach_id) AS n FROM tb_thiet_bi m JOIN', 'COUNT(*) AS n FROM tb_thiet_bi m JOIN', 1)], r'✗ G13a '),
  ('BV-THU-SDT', [(DG, '? normalizePhone(String(b.sdt)) :', '? String(b.sdt) :', 1)], r'✗ G9a′ '),
  ('BV-CHAM-GIOI-HAN', [(CK, '  return res.json({ success: true });\n}, { gioiHan: true });', '  return res.json({ success: true });\n}, { gioiHan: false });', 1)], r'✗ G8i′ '),
  ('BV-KT-BAT', [(DG, 'cai_dat: { bat: cd.bat, ', 'cai_dat: { ', 1)], r'✗ G17j '),
  # ── màn quầy bước 2 (bản sao client/src, bài chạy --src) ──
  ('BV-UI-MENU-QUYEN', [(UMN, "to: '/thong-bao', quyen: 'gui_thong_bao_khach',", "to: '/thong-bao', quyen: 'manage_settings',", 1)], r'✗ U1 '),
  ('BV-UI-ROUTE', [(UAPP, '<CanQuyen quyen="gui_thong_bao_khach"><ThongBaoKhach /></CanQuyen>', '<ThongBaoKhach />', 1)], r'✗ U2 '),
  ('VS-UI-NHOM-SO', [(UTI, "  return /^\\d+$/.test(s) ? `${nhom.ma}:${s}` : '';", "  return `${nhom.ma}:${s}`;", 1)], r'✗ U3a '),
  ('BV-UI-SUA-QUYEN', [(UIX, '{kt?.duoc_sua && <button type="button" className="btn btn-outline" data-viec="sua"', '{true && <button type="button" className="btn btn-outline" data-viec="sua"', 1)], r'✗ U4 '),
  ('BV-UI-THU-CHU', [(USO, 'data-viec="gui-thu" disabled={!kt.la_chu_quan || dang', 'data-viec="gui-thu" disabled={dang', 1)], r'✗ U5 '),
  ('BV-UI-GOI-Y', [(UAPI, '  err.goi_y = data && data.goi_y;', '', 1)], r'✗ U6 '),
  # ── vòng sửa 2 (soát độc lập lần 2) ──
  ('BV-077-SO-SUA', [(N077, "  await themCot('tb_km_tin', 'so_sua INTEGER NOT NULL DEFAULT 0');\n", '', 1)], r'✗ G19 '),
  ('BV-HAN-TU-DAT-UI', [(UTI, 'giuGio && Number(t.han_tu_dat) === 1 ? raO(t.het_han)', 'giuGio ? raO(t.het_han)', 1)], r'✗ (G17k|U3d) '),
  ('VS-HAN-TU-DAT-LUON', [(DL, 'k.hetHan, k.hanTuDat, b.gui_cho, k.hen, ai.nguoi, luc]);', 'k.hetHan, 1, b.gui_cho, k.hen, ai.nguoi, luc]);', 1)], r'✗ G17[kl] '),
  ('BV-DS-HAN-TU-DAT', [(DL, 't.het_han, t.han_tu_dat, t.gui_cho,', 't.het_han, t.gui_cho,', 1)], r'✗ G17l '),
  ('BV-MON-APP', [(MO, 'p.unique_id === ma && hienTrenApp(p)', 'p.unique_id === ma', 1)], r'✗ G3f '),
  ('BV-TRY-GUI-NOT', [(GUI, "} catch (e) { console.error(`Thông báo ưu đãi: lỗi gửi nốt tin ${t.id} —`, e && e.message); }", '} catch (e) { throw e; }', 1)], r'✗ G6m '),
  # ── vòng sửa 4 (soát độc lập lần 3 — chat soát thay) ──
  ('BV-SUA-HAN-TU-DAT', [(DL, 'het_han = ?, han_tu_dat = ?, gui_cho = ?', 'het_han = ?, gui_cho = ?', 1),
                         (DL, 'k.hetHan, k.hanTuDat, b.gui_cho, k.hen, ai.nguoi, luc, id]);', 'k.hetHan, b.gui_cho, k.hen, ai.nguoi, luc, id]);', 1)], r'✗ G17m '),
  ('VS-SUA-HAN-TU-DAT-0', [(DL, 'k.hetHan, k.hanTuDat, b.gui_cho, k.hen, ai.nguoi, luc, id]);', 'k.hetHan, 0, b.gui_cho, k.hen, ai.nguoi, luc, id]);', 1)], r'✗ G17m '),
  ('VS-UI-RONG-CUNG', [(USO, "style={{ width: 150 }} value={sdtThu}", "style={{ width: 420 }} value={sdtThu}", 1)], r'✗ U10 '),
]
BAI = 'thu_THONGBAOKM1.js'


def ban_sao(thay):
  """Chép server/ ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_thongbaokm1_')
  shutil.copytree(os.path.join(GOC, 'server'), os.path.join(tmp, 'server'), ignore=shutil.ignore_patterns('node_modules'))
  os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules'))
  shutil.copytree(os.path.join(GOC, 'client', 'src'), os.path.join(tmp, 'client', 'src'))   # bước 2: màn quầy (hàm thuần + mã tĩnh)
  shutil.copy(os.path.join(GOC, 'client', 'package.json'), os.path.join(tmp, 'client', 'package.json'))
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
    for d in DOT_BIEN: print(f'{d[0]:26} · mẫu {d[2]}')
    sys.exit(0)
  ten = [a for a in sys.argv[1:] if not a.startswith('--')]
  lam = [d for d in DOT_BIEN if not ten or d[0] in ten]
  if ten and len(lam) != len(set(ten)):
    print('✗ tên lạ: ' + ', '.join(sorted(set(ten) - {d[0] for d in lam}))); sys.exit(2)
  ok, tom = doi_chung()
  print(f'ĐỐI CHỨNG {BAI} (bản sao chưa đột biến): {"xanh" if ok else "ĐỎ"} — {tom}')
  if not ok:
    print('✗ đối chứng đỏ — kết quả đột biến vô nghĩa'); sys.exit(2)
  with ThreadPoolExecutor(max_workers=4) as ex:
    kq = list(ex.map(lambda d: chay(*d), lam))
  for t, tt, ly in kq: print(f'  {tt:5} {t:26} {ly}')
  bat = sum(1 for _, tt, _ in kq if tt == 'BẮT')
  print(f'\nĐỘT BIẾN THONG-BAO-KM-1: {bat}/{len(kq)} bị bắt')
  sys.exit(0 if bat == len(kq) else 1)
