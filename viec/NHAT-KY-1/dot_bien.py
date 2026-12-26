#!/usr/bin/env python3
"""NHAT-KY-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/NHAT-KY-1/dot_bien.py [tên...]      (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/NHAT-KY-1/dot_bien.py --liet-ke      (chỉ in danh sách)

Khuôn viec/QUYEN-THEM-1/dot_bien.py: chép server/ + client/src/ + cong_cu/gia_lap/ + bài thử + kiem_tra_truoc_khi_giao.js + package.json ra thư mục tạm
(BẢN CHÉP THẬT — chỉ node_modules nối symlink; đích ghi kiểm realpath nằm trong thư mục tạm, K5), thay chuỗi (mỗi chuỗi phải khớp ĐÚNG số lần ghi sẵn —
không khớp là HỎNG, K3), chạy <bản sao>/cong_cu/thu_NHATKY1.js (bài đọc máy chủ + màn theo thư mục của chính nó). BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp
mẫu ĐÚNG ca phải bắt. Bài sập / đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG. Không đụng server/ thật.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
DG, DL, TI = 'server/nhat_ky/duong.js', 'server/nhat_ky/duLieu.js', 'server/nhat_ky/tinh.js'
AU, CU, CV, RG = 'server/routes/auth.js', 'server/routes/customers.js', 'server/routes/customers-v2.js', 'server/routes/registrations.js'
SD, HS, BK = 'server/utils/soDiaChi.js', 'server/utils/hoSoKhach.js', 'server/routes/backup.js'
XT, DT, QT = 'server/utils/xoaTaiKhoan.js', 'server/utils/donThu.js', 'server/utils/quyenThem.js'
MN, AP, MH = 'client/src/pages/QuanLy/menu.js', 'client/src/App.jsx', 'client/src/pages/QuanLy/NhatKyHoatDong.jsx'
# cửa sửa khách "không bọc" = gọi thẳng lam(csdl) với module CSDL — câu ghi như gốc, không chụp, không dòng nhật ký
KHONG_BOC_CU, KHONG_BOC_CV = "((r, k, f) => f(require('../database')))", '((r, k, f) => f(require("../database")))'

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── cửa màn: chỉ chủ quán, không trao được, chỉ đọc ──
  ('BV-CONG', [(DG, "authenticate, chiChuHoac(CHI_CHU, 'Chỉ chủ quán xem nhật ký hoạt động'), ", "authenticate, ", 1)], r'✗ Q[234] '),
  ('VS-CONG-QUYEN-THEM', [(DG, "chiChuHoac(CHI_CHU, 'Chỉ chủ quán xem nhật ký hoạt động')", "chiChuHoac('qt_tai_khoan', 'Chỉ chủ quán xem nhật ký hoạt động')", 1)], r'✗ Q3 '),
  ('VS-CONG-O-QUYEN', [(DG, "chiChuHoac(CHI_CHU, 'Chỉ chủ quán xem nhật ký hoạt động')", "require('../middleware/auth').checkPermission('xem_nhat_ky_cai_dat')", 1)], r'✗ Q[23] '),
  ('VS-CUA-XOA', [(DG, "\nmodule.exports = router;", "\nrouter.delete('/:id', authenticate, async (req, res) => { await require('../database').run('DELETE FROM pos_nhat_ky_hoat_dong WHERE id = ?', [req.params.id]); res.json({ success: true }); });\nmodule.exports = router;", 1)], r'✗ Q6 '),
  # ── đọc: LIMIT, con trỏ, mặc định hôm nay, lọc, tìm ──
  # ── FACEID-1: chữ cho ba việc passkey (chat ghép 26.12) ──
  ('BV-CHU-FACEID', [(TI, "\n  passkey_bat: 'Khách bật Face ID / vân tay', passkey_tat: 'Khách tắt Face ID / vân tay', passkey_go: 'Quán gỡ máy Face ID / vân tay' };", " };", 1)], r'✗ S11b '),
  ('VS-CHU-FACEID-DOI', [(TI, "passkey_tat: 'Khách tắt Face ID / vân tay'", "passkey_tat: 'Quán gỡ máy Face ID / vân tay'", 1)], r'✗ S11b '),
  ('BV-LIMIT', [(DL, " LIMIT ${TRANG + 1}`, ts };", "`, ts };", 1)], r'✗ T3 '),
  ('VS-CON-TRO-CUNG-ID', [(TI, "${cotId} < ?))`, ts: [ct.luc, ct.luc, ct.id] };", "${cotId} <= ?))`, ts: [ct.luc, ct.luc, ct.id] };", 1)], r'✗ T1 '),
  ('VS-CON-TRO-HANG', [(TI, "if (h < ct.hang) return { sql: `${cotLuc} <= ?`", "if (h < ct.hang) return { sql: `${cotLuc} < ?`", 1)], r'✗ T1 '),
  ('VS-SAP-XEP-HANG', [(TI, "b.hang - a.hang || b.id - a.id", "a.hang - b.hang || b.id - a.id", 1)], r'✗ T1 '),
  ('BV-NGAY-MAC-DINH', [(DL, ": coDen ? q.den : getNow().slice(0, 10);", ": coDen ? q.den : '2000-01-01';", 1),
                        (DL, "? q.den : tu;", "? q.den : getNow().slice(0, 10);", 1)], r'✗ T4 '),
  ('VS-S7-HUY-BO-GIO', [(DL, " AND o.cancelled_at IS r.processed_at", "", 1)], r'✗ S7c '),
  ('VS-S7-HUY-BO-NGUOI', [(DL, " AND o.cancelled_by IS r.processed_by", "", 1)], r'✗ S7c '),
  ('VS-S7-HOAN-BO-GIO', [(DL, " AND h.luc = r.processed_at", "", 1)], r'✗ S7c '),
  ('VS-S7-HOAN-BO-NGUOI', [(DL, " AND h.nguoi = r.processed_by", "", 1)], r'✗ S7c '),
  ('VS-NGUOI-TRONG-LA-KHACH', [(TI, ": coCotNguoi ? KHONG_RO : KHACH_APP);", ": KHACH_APP);", 1)], r'✗ S15 '),
  ('BV-TIM-TEN-NHAN-VIEN', [(DL, "    if (n.ai && loc.tkTheoTen.length) {", "    if (false) {", 1)], r'✗ T17 '),
  ('VS-MAN-LOI-GIU-CU', [(MH, "      if (!them) setKq({ ...kq, data: [], con_nua: false, sau: null, ngay: null });", "", 1)], r'✗ M6 '),
  ('VS-MAN-LUOT-CU-DE', [(MH, "      if (so !== luot.current) return;\n      setKq(", "      setKq(", 1)], r'✗ M7 '),
  ('VS-NGAY-CHI-DEN', [(DL, "const tu = coTu ? q.tu : coDen ? q.den : getNow().slice(0, 10);", "const tu = coTu ? q.tu : getNow().slice(0, 10);", 1)], r'✗ T15 '),
  ('BV-NGAY-SAI', [(DL, "  if (tu > den) return { loi: 'NGAY_SAI' };\n", "", 1)], r'✗ T16 '),
  ('BV-NHOM-SAI', [(DL, "  if (q.nhom && !NHOM_MA.has(q.nhom)) return { loi: 'NHOM_SAI' };\n", "", 1)], r'✗ T13 '),
  ('VS-TIM-KHONG-THOAT', [(DL, "`%${s.replace(/[\\\\%_]/g, (c) => '\\\\' + c)}%`", "`%${s}%`", 1)], r'✗ T11b '),
  ('BV-TIM-TEN-KHACH', [(DL, "if (n.sdt && loc.sdtTheoTen.length) {", "if (false) {", 1)], r'✗ T9 '),
  ('BV-TIM-MA-DON', [(DL, "const cotTim = (n) => [n.ai, n.sdt, n.maDon, ", "const cotTim = (n) => [n.ai, n.sdt, ", 1)], r'✗ T7 '),
  ('BV-TRANG-DAU-NGUOI', [(DL, "...(loc.sau ? {} : { nguoi:", "...(false ? {} : { nguoi:", 1)], r'✗ T14 '),
  # ── gom sổ: lọc đúng dòng của từng sổ ──
  ('BV-NGUON-S3-QUAY', [(DL, "dk: \"nguon = 'quay'\",", "", 1)], r'✗ S3 '),
  ('VS-MA-APP', [(DL, "cot: 'id, sdt, cap_boi, tao_luc',", "cot: 'id, sdt, cap_boi, tao_luc, ma_bam',", 1),
                 (TI, "doi: doiKhach(r.sdt), chi_tiet: null });", "doi: doiKhach(r.sdt), chi_tiet: r.ma_bam ?? null });", 1)], r'✗ S3 '),
  ('VS-S7-MAY-TU-CHOI', [(DL, "(r.rejection_reason IS 'Đơn đã huỷ' AND", "(0 AND", 1)], r'✗ S7b '),
  ('VS-S7-HUY-CHI-THEO-CHU', [(DL, " AND o.status IS 'cancelled' AND o.cancelled_at IS r.processed_at AND o.cancelled_by IS r.processed_by)", ")", 1)], r'✗ S7b '),
  ('VS-S7-HOAN-CHI-THEO-CHU', [(DL, " AND EXISTS (SELECT 1 FROM pos_hoan_tien h WHERE h.order_id = r.order_id AND h.luc = r.processed_at AND h.nguoi = r.processed_by)", "", 1)], r'✗ S7b '),
  ('VS-S9-CONG-TIEN-VE', [(DL, " AND created_by NOT IN (${ds(Object.keys(TEN_CONG))})", "", 1)], r'✗ S9 '),
  ('VS-S10-HET-HIEU-LUC', [(DL, "dk: \"trang_thai IN ('duyet', 'tu_choi')", "dk: \"trang_thai IN ('duyet', 'tu_choi', 'het_han', 'het_hieu_luc')", 1)], r'✗ S10 '),
  ('VS-S10-HAI-DONG', [(DL, " AND NOT (trang_thai = 'duyet' AND loai IN ('chinh_vi', 'hoan_tien', 'huy_hoan_ngoai_may'))", "", 1)], r'✗ S10 '),
  ('BV-GOM-KHONG-CHEP', [(QT, "const ghiNkQuyenThem = (tx, u, quyen, bat, ai) => tx.run(", "const ghiNkQuyenThem = (tx, u, quyen, bat, ai) => require('../nhat_ky/duLieu').ghi(tx, { username: ai }, { loai: 'dang_nhap' }).then(() => tx.run(", 1),
                         (QT, "  [u.id, u.username, quyen, bat ? 1 : 0, ai, getNow()]);", "  [u.id, u.username, quyen, bat ? 1 : 0, ai, getNow()]));", 1)], r'✗ S13 '),
  # ── che bí mật ──
  ('BV-CHE-KHOA', [(TI, "  else if (biMat) chiTiet = DA_DOI;", "  else if (false) chiTiet = DA_DOI;", 1)], r'✗ S1b |✗ S14 '),
  ('VS-KHOA-TK-CHU-THO', [(TI, "    doi = doiChu(String(r.ten_muc || '').replace(DUOI_DANG_BAT, ''));\n    chiTiet = null;\n", "", 1)], r'✗ S1b dòng khoá'),
  ('BV-CHE-PHAN', [(TI, "return i < 0 || !laBiMat(p.slice(0, i), null, p.slice(i + 2));", "return true;", 1)], r'✗ S1b |✗ S14 '),
  # ── ghi: 9 cửa sửa khách + đăng nhập ──
  ('BV-GHI-PUT-KHACH', [(CU, "    // NHAT-KY-1: cùng giao dịch với dòng \"Sửa thông tin khách · <tên ô đổi>\" (không đổi gì → không ghi)\n    await nhatKy.suaKhach(req, { id: req.params.id }, (tx) => tx.run(`",
                         "    await " + KHONG_BOC_CU + "(req, { id: req.params.id }, (tx) => tx.run(`", 1)], r'✗ D1 '),
  ('BV-GHI-CK-KHACH', [(CU, "    await nhatKy.suaKhach(req, { id: req.params.id }, (tx) => tx.run(`\n      UPDATE pos_customers SET\n        discount_type",
                        "    await " + KHONG_BOC_CU + "(req, { id: req.params.id }, (tx) => tx.run(`\n      UPDATE pos_customers SET\n        discount_type", 1)], r'✗ D2 '),
  ('BV-GHI-NGUOI-NHAN', [(CU, "      if (k.khach && !k.trung) await nhatKy.ghi(tx, req.user, { loai: 'sua_khach', khach_sdt: parent.phone, chi_tiet: 'thêm người nhận' });\n", "", 1)], r'✗ D3 '),
  ('VS-GHI-NGUOI-NHAN-TRUNG', [(CU, "if (k.khach && !k.trung) await nhatKy.ghi(", "if (true) await nhatKy.ghi(", 1)], r'✗ D3c '),
  ('BV-GHI-DIA-CHI-CU', [(CV, ", { sauKhi: nhatKy.sauKhiSuaKhach(req, phone, 'địa chỉ') }", "", 1)], r'✗ D4 '),
  ('BV-GHI-CK-V2', [(CV, "await nhatKy.suaKhach(req, { phone }, (tx) => tx.run(`UPDATE pos_customers SET discount_type", "await " + KHONG_BOC_CV + "(req, { phone }, (tx) => tx.run(`UPDATE pos_customers SET discount_type", 1)], r'✗ D5 '),
  ('BV-GHI-HO-SO', [(CV, "await nhatKy.suaKhach(req, { phone }, async (tx) => {", "await " + KHONG_BOC_CV + "(req, { phone }, async (tx) => {", 1)], r'✗ D6 '),
  ('BV-GHI-HO-SO-HOA-DON', [(CV, "}, { hoaDon: hs.hoaDon !== undefined });", "});", 1)], r'✗ D6c? '),
  ('BV-CSDL-HOA-DON', [(HS, "  if (hd === null) return csdl.run(", "  if (hd === null) return run(", 1), (HS, "  return csdl.run(`INSERT INTO pos_khach_hoa_don", "  return run(`INSERT INTO pos_khach_hoa_don", 1)], r'✗ D6'),
  ('BV-GHI-THEM-DIA-CHI', [(CV, "{ sauKhi: nhatKy.sauKhiSuaKhach(req, normalizePhone(req.params.phone), 'thêm địa chỉ') }", "{}", 1)], r'✗ D7 '),
  ('BV-GHI-SUA-DIA-CHI', [(CV, "{ sauKhi: nhatKy.sauKhiSuaKhach(req, normalizePhone(req.params.phone), 'sửa địa chỉ') }", "{}", 1)], r'✗ D8 '),
  ('BV-SAU-KHI-SO-DIA-CHI', [(SD, "    if (sauKhi) await sauKhi(tx);\n", "", 3)], r'✗ D[478] '),
  ('VS-SAU-KHI-KHI-GIU', [(SD, "    if (t.giu) return { address: hienTai };", "    if (t.giu) { if (sauKhi) await sauKhi(tx); return { address: hienTai }; }", 1)], r'✗ D4c '),
  ('BV-GHI-DANG-KY', [(RG, "      await nhatKy.ghiSuaKhach(tx, req.user, truoc, await nhatKy.chupKhach(tx, { phone: existing.phone }));\n", "", 1)], r'✗ D9 '),
  ('VS-GHI-KHONG-DOI', [(DL, "  if (doi.length) await ghi(tx, nguoi,", "  if (true) await ghi(tx, nguoi,", 1)], r'✗ D2b |✗ D4b '),
  ('VS-TEN-O-GIA-TRI', [(TI, "&& !ra.includes(ten)) ra.push(ten);", "&& !ra.includes(ten)) ra.push(`${ten}: ${b[cot] ?? ''}`);", 1)], r'✗ D[1-9] '),
  ('BV-GHI-DANG-NHAP', [(AU, "      await nhatKy.ghi(tx, user, { loai: 'dang_nhap' });\n", "", 1)], r'✗ D11 '),
  ('VS-GHI-DANG-NHAP-SAI', [(AU, "    if (!user || !validPassword) {", "    if (user) await nhatKy.ghi({ run: require('../database').run }, user, { loai: 'dang_nhap' });\n    if (!user || !validPassword) {", 1)], r'✗ D12 '),
  # ── nâng cấp hỏng / cùng giao dịch (soát vòng 1) ──
  ('BV-NANG-CAP-HONG-GHI', [(DL, "  if (!(await coBang(tx))) return;\n", "", 1)], r'✗ N2 '),
  ('BV-NANG-CAP-HONG-DOC', [(DL, "const c = co && !bangCua(n).every((b) => co.has(b)) ? null : cauDoc(n, h, loc);", "const c = cauDoc(n, h, loc);", 1)], r'✗ (N2|S16d) '),
  ('BV-BANG-THIEU-CHI-BANG', [(DL, "`${n.bang} ${n.dk || ''} ${Object.values(n.nhom).filter(Boolean).join(' ')}`", "`${n.bang}`", 1)], r'✗ S16d '),
  # ── nguồn khoá tài khoản khách (KHOA-KH-1) ──
  ('BV-NGUON-KHOA-KH', [(DL, "{ ma: 'khoa_kh', bang:", "{ ma: 'khoa_kh', dk: '0', bang:", 1)], r'✗ S16a '),
  ('VS-XOA-TK-TRUNG', [(DL, "    dk: \"NOT EXISTS (SELECT 1 FROM pos_khoa_khach k WHERE k.khach_id = pos_xoa_tai_khoan.khach_id AND k.viec = 'xoa')\" },", "  },", 1)], r'✗ S16b '),
  ('VS-DINH-CHI-NHU-KHOA', [(TI, "(den ? 'Đình chỉ tài khoản khách' : 'Khoá tài khoản khách')", "'Khoá tài khoản khách'", 1)], r'✗ S16a '),
  ('VS-XOA-KHACH-QUA-SDT', [(TI, "doi: r.viec === 'xoa' ? doiChu(`Khách #${r.khach_id}`) : doiKhach(r.sdt, r.ten)", "doi: doiKhach(r.sdt, r.ten)", 1)], r'✗ S16a '),
  ('BV-KHOA-KH-KHONG-LOC-NGUOI', [(DL, "luc: 'k.luc', id: 'k.id', ai: 'k.nguoi', sdt: 'c.phone',", "luc: 'k.luc', id: 'k.id', sdt: 'c.phone',", 1)], r'✗ S16(a|c) '),
  ('VS-NANG-CAP-HONG-BO-HET', [(DL, "  if (!db.layNangCapHong()) return true;\n", "  if (db.layNangCapHong()) return false;\n", 1)], r'✗ N3 '),
  ('VS-GHI-NUOT-LOI', [(DL, "  if (!(await coBang(tx))) return;\n", "  if (!(await coBang(tx)) || !(await tx.queryOne(\"SELECT 1 AS c FROM sqlite_master WHERE type = 'table' AND name = ?\", [BANG]))) return;\n", 1)], r'✗ N1 '),
  # ── sao lưu, ẩn danh, dọn thử ──
  ('BV-CHI-CHU-XEM', [(BK, "const BANG_CHI_CHU_XEM = ['pos_quyen_them_nk', 'pos_nhat_ky_hoat_dong'];", "const BANG_CHI_CHU_XEM = ['pos_quyen_them_nk'];", 1)], r'✗ K4 '),
  ('BV-KHONG-KHOI-PHUC', [(BK, "  'pos_nhat_ky_hoat_dong',   // NHAT-KY-1 (Q6)", "  // bỏ (Q6)", 1)], r'✗ K5 '),
  ('BV-AN-DANH', [(XT, "  { bang: 'pos_nhat_ky_hoat_dong', sdt: ['khach_sdt'] },", "", 1)], r'✗ K7 '),
  ('BV-DON-THU', [(DT, "  'pos_nhat_ky_hoat_dong',   // NHAT-KY-1", "  // bỏ", 1)], r'✗ K6 '),
  # ── màn ──
  ('BV-MENU-CHI-CHU', [(MN, "to: '/nhat-ky-hoat-dong', quyen: 'chi_chu_quan'", "to: '/nhat-ky-hoat-dong', quyen: 'xem_nhat_ky_cai_dat'", 1)], r'✗ M1 '),
  ('BV-DUONG-CAN-QUYEN', [(AP, 'element={<CanQuyen quyen="chi_chu_quan"><NhatKyHoatDong /></CanQuyen>}', 'element={<NhatKyHoatDong />}', 1)], r'✗ M2 '),
  ('VS-MAN-FETCH', [(MH, "const moi = await api.get(`/nhat-ky-hoat-dong", "const moi = await fetch(`/nhat-ky-hoat-dong", 1)], r'✗ M[34] '),
  ('VS-MAN-GUI-NGAY', [(MH, "const [loc, setLoc] = useState(TRONG);", "const [loc, setLoc] = useState({ ...TRONG, tu: new Date().toISOString().slice(0, 10) });", 1)], r'✗ M4 '),
  ('VS-DUONG-DON-BO-NGAY', [(MH, "${doi.ngay ? `&ngay=${doi.ngay}` : ''}", "", 1)], r'✗ M4 '),
  ('BV-XEM-THEM-HET-TRANG', [(MH, "{kq.con_nua && <button", "{true && <button", 1)], r'✗ M5 '),
]

BAI = 'thu_NHATKY1.js'
CHEP_TEP = ['cong_cu/' + BAI, 'kiem_tra_truoc_khi_giao.js', 'package.json']


def ban_sao(thay):
  """Chép server/ + client/src/ + cong_cu/gia_lap/ + CHEP_TEP ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_nhatky1_')
  shutil.copytree(os.path.join(GOC, 'server'), os.path.join(tmp, 'server'), ignore=shutil.ignore_patterns('node_modules'))
  shutil.copytree(os.path.join(GOC, 'client', 'src'), os.path.join(tmp, 'client', 'src'))
  shutil.copytree(os.path.join(GOC, 'cong_cu', 'gia_lap'), os.path.join(tmp, 'cong_cu', 'gia_lap'))
  for f in CHEP_TEP:
    shutil.copy2(os.path.join(GOC, f), os.path.join(tmp, f))
  os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules'))
  os.symlink(os.path.join(GOC, 'client', 'node_modules'), os.path.join(tmp, 'client', 'node_modules'))   # esbuild dựng màn THẬT (M4 / M5)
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
  if len({d[0] for d in DOT_BIEN}) != len(DOT_BIEN):
    print('✗ trùng tên đột biến'); sys.exit(2)
  ok, tom = doi_chung()
  print(f'ĐỐI CHỨNG {BAI} (bản sao chưa đột biến): {"xanh" if ok else "ĐỎ"} — {tom}')
  if not ok:
    print('✗ đối chứng đỏ — kết quả đột biến vô nghĩa'); sys.exit(2)
  with ThreadPoolExecutor(max_workers=3) as ex:
    kq = list(ex.map(lambda d: chay(*d), lam))
  for t, tt, ly in kq: print(f'  {tt:5} {t:28} {ly}')
  bat = sum(1 for _, tt, _ in kq if tt == 'BẮT')
  print(f'\nĐỘT BIẾN NHAT-KY-1: {bat}/{len(kq)} bị bắt')
  sys.exit(0 if bat == len(kq) else 1)
