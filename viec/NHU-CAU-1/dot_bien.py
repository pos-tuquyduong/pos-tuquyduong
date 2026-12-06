#!/usr/bin/env python3
"""NHU-CAU-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/NHU-CAU-1/dot_bien.py [tên...]             (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/NHU-CAU-1/dot_bien.py --liet-ke             (chỉ in danh sách)
    python3 viec/NHU-CAU-1/dot_bien.py --cay-goc <sha>       (bằng chứng ĐỎ như cổng A11: cả cây commit sha + bài thử hiện tại; --bai <file> chỉ một bài)
    python3 viec/NHU-CAU-1/dot_bien.py --so-ca <sha>         (in "SỐ CA <bài>: <N>" của mọi bài đổi, chạy trên cây hiện tại)

Khuôn viec/HUONG-DAN-PHA-1/dot_bien.py: chép server/ và client/src/ ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink), thay chuỗi (mỗi chuỗi phải
khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy `node cong_cu/thu_NHUCAU1.js --may-chu <bản sao>/server` (màn đọc <bản sao>/client/src).
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG. Không đụng server/ thật, data/, Turso.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
BAI = 'cong_cu/thu_NHUCAU1.js'
U, MG, TM = 'server/utils/nhuCau.js', 'server/nang_cap/068_nhu_cau.js', 'server/utils/thongTinMon.js'
P, K, S, B = 'server/routes/products.js', 'server/routes/kh/index.js', 'server/routes/settings.js', 'server/routes/backup.js'
NC, AK = 'client/src/pages/CaiDat/NhuCau.jsx', 'client/src/pages/CaiDat/AppKhachHang.jsx'
TT, BT, CT = 'client/src/components/ThongTinMon.jsx', 'client/src/components/BieuTuongNhuCau.jsx', 'client/src/utils/thongTinMon.js'
CSS = 'client/src/index.css'

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── Bước 068 ──
  ('BV-068-GIEO', [(MG, "    await tx.run('INSERT INTO pos_nhu_cau", "    if (0) await tx.run('INSERT INTO pos_nhu_cau", 1)], r'✗ A1a '),
  ('VS-068-SAI-BIEU-TUONG', [(MG, "['ngu_ngon', 'Ngủ ngon', 'moon']", "['ngu_ngon', 'Ngủ ngon', 'sun']", 1)], r'✗ A4c '),
  # ── utils/nhuCau.js · lưu danh sách ──
  ('VS-TEN-NOI-LONG', [(U, "n <= TEN_TOI_DA ? s : null", "n <= TEN_TOI_DA + 1 ? s : null", 1)], r'✗ A2a2 tên 25 '),
  ('VS-TEN-SIET', [(U, "n <= TEN_TOI_DA ? s : null", "n < TEN_TOI_DA ? s : null", 1)], r'✗ A2a '),
  ('BV-DS-DU-MA', [(U, "if (maGui.length !== cu.length || ", "if (", 1)], r'✗ A2a2 thiếu một mã cũ '),
  ('BV-DS-TRUNG-MA', [(U, " || new Set(maGui).size !== maGui.length || ", " || ", 1)], r'✗ A2a2 trùng mã '),
  ('VS-ICON-BAT-KY', [(U, "if (!BIEU_TUONG.includes(d.icon) || ", "if (", 1)], r'✗ A2a2 biểu tượng lạ '),
  ('VS-THU-TU-GOC', [(U, "['thu_tu', i + 1]", "['thu_tu', c.thu_tu]", 1)], r'✗ A2d '),
  ('BV-NHAT-KY-DS', [(U, "for (const [cot, v] of doi) await nk(", "for (const [cot, v] of []) await nk(", 1)], r'✗ A7e '),
  ('VS-BIEU-TUONG-MAY-CHU', [(U, "const BIEU_TUONG = ['moon', 'blossom',", "const BIEU_TUONG = ['blossom', 'moon',", 1)], r'✗ A4a '),
  # ── xoá ──
  ('BV-XOA-GO-MON', [(U, "[con.length ? JSON.stringify(con) : null, luc, m.id]", "[JSON.stringify(cu), luc, m.id]", 1)], r'✗ A2e '),
  ('VS-NGOAI-GIAO-DICH', [(P, "await trongGiaoDich((tx) => lam(tx, req, req.user.username))", "await lam({ query, queryOne, run }, req, req.user.username)", 1)], r'✗ A2f '),
  ('BV-XOA-ANH', [(U, "  await tx.run('DELETE FROM pos_anh_nhu_cau WHERE ma = ?', [ma]);\n  await tx.run('DELETE FROM pos_nhu_cau", "  await tx.run('DELETE FROM pos_nhu_cau", 1)], r'✗ A2e4 '),
  # ── vòng sửa 1: mã rác không ra màn (bảng tick không kẹt) ──
  ('BV-CAI-DAT-LOC-RAC', [(U, "nhu_cau: docMang(m.nhu_cau).filter((x) => co.has(x))", "nhu_cau: docMang(m.nhu_cau)", 1)], r'✗ A3i '),
  ('BV-XOA-NHAT-KY', [(U, "  await nk('nhu_cau', Number(r.id), r.ten, 'xoa', r.ten, null);\n", "", 1)], r'✗ A2e2 '),
  # ── bảng tick ──
  ('BV-BANG-MA-CO', [(U, "d.nhu_cau.some((m) => !maCo.has(m)) || ", "", 1)], r'✗ A3(b|h) '),
  ('BV-BANG-MON-CO', [(U, "if (id.some((x) => !mon.has(x))) return", "if (false) return", 1)], r'✗ A3b '),
  ('BV-BANG-TRUNG-MA', [(U, " || new Set(d.nhu_cau).size !== d.nhu_cau.length", "", 1)], r'✗ A3b trùng mã '),
  ('BV-BANG-TRUNG-MON', [(U, " || new Set(id).size !== id.length) return loi(400", ") return loi(400", 1)], r'✗ A3b món lặp '),
  ('VS-BANG-GHI-TRUOC-KIEM', [(U, "  const mon = new Map((await tx.query(`SELECT id, name, nhu_cau FROM pos_products WHERE id IN",
    "  for (const d of ds) if (Array.isArray(d.nhu_cau) && Number.isInteger(Number(d.id))) await tx.run('UPDATE pos_products SET nhu_cau = ? WHERE id = ?', [JSON.stringify(d.nhu_cau), Number(d.id)]);\n"
    "  const mon = new Map((await tx.query(`SELECT id, name, nhu_cau FROM pos_products WHERE id IN", 1),
    (P, "    const kq = await trongGiaoDich((tx) => lam(tx, req, req.user.username));\n    if (kq.loi)", "    const kq = await trongGiaoDich(async (tx) => { const r = await lam(tx, req, req.user.username); return r.loi ? { ...r, huy: false } : r; });\n    if (kq.loi)", 1)], r'✗ A3b2 '),
  ('BV-BANG-NHAT-KY', [(U, "    await nk('mon', Number(m.id), m.name, 'nhu_cau', JSON.stringify(cu), JSON.stringify(d.nhu_cau));\n", "", 1)], r'✗ A3a2 '),
  # ── ảnh ──
  ('BV-ANH-KIEU', [(U, "Buffer.isBuffer(buf) ? loaiAnh(buf) : null", "'image/png'", 1)], r'✗ A2g3 '),
  ('BV-ANH-TRAN', [(P, "limit: GIOI_HAN_ANH_NGUYEN_LIEU });", "limit: GIOI_HAN_ANH });", 1)], r'✗ A2g4 '),
  ('VS-ANH-DOC-CAN-DANG-NHAP', [(P, "router.get('/nhu-cau/anh/:ma/:phienBan', async", "router.get('/nhu-cau/anh/:ma/:phienBan', authenticate, async", 1)], r'✗ A2g2 '),
  ('VS-ANH-PHIEN-BAN-CU', [(U, "WHERE ma = ? AND phien_ban = ?', [ma, phienBan]", "WHERE ma = ? AND ? != \\'\\'', [ma, phienBan]", 1)], r'✗ A2g6 '),
  ('BV-ANH-MA-CO', [(U, "async function ghiAnh(tx, ma, buf, ai) {\n  const r = await timNhuCau(tx, ma);\n  if (!r) return", "async function ghiAnh(tx, ma, buf, ai) {\n  const r = (await timNhuCau(tx, ma)) || { id: 0, ten: '' };\n  if (!r) return", 1)], r'✗ A2g8 '),
  # ── quyền ──
  ('BV-QUYEN-CHU', [(P, "const CHI_CHU = [authenticate, checkPermission('chi_chu_quan')];", "const CHI_CHU = [authenticate];", 1)], r'✗ A7a '),
  ('VS-QUYEN-QUAN-LY', [(P, "const CHI_CHU = [authenticate, checkPermission('chi_chu_quan')];", "const CHI_CHU = [authenticate, checkPermission('manage_settings')];", 1)], r'✗ A7a '),
  ('VS-DOC-CAN-QUYEN', [(P, "router.get('/nhu-cau', authenticate,", "router.get('/nhu-cau', ...CHI_CHU,", 1)], r'✗ A7d '),
  ('VS-THONG-TIN-MA-CU', [(P, "chuanThongTin(b, await nhuCau.dsMa({ query }))", "chuanThongTin(b)", 1)], r'✗ A1c '),
  # ── /api/kh/menu ──
  ('BV-MENU-LOC-AN', [(U, "loc: (maMon) => (maMon || []).filter((m) => hien.has(m)),", "loc: (maMon) => maMon || [],", 1)], r'✗ A6b '),
  ('BV-MENU-CHI-HIEN', [(U, "docDs(csdl, { chiHien: true })", "docDs(csdl)", 1)], r'✗ A6a '),
  ('VS-MENU-KHOA-THUA', [(U, "ds: ds.map((x) => ({ id: x.ma, ten: x.ten, anh: x.anh, icon: x.icon, thu_tu: x.thu_tu })),", "ds: ds.map((x) => ({ ...x, id: x.ma })),", 1)], r'✗ A6a2 '),
  ('BV-MENU-MOI', [(K, "  moi: nc.laMoi(p.created_at),\n", "", 1)], r'✗ A(5a|6c) '),
  ('VS-MOI-LECH-MOC', [(U, "truGiay(soNgay * 86400)", "truGiay(soNgay * 86400 + 120)", 1)], r'✗ A5[ab] '),
  ('VS-MOI-MAC-DINH', [(U, "?? SO_NGAY_MAC_DINH;", "?? 0;", 1)], r'✗ A5a '),
  ('VS-MOI-KHONG-TAT', [(U, "const moc = soNgay > 0 ? truGiay(soNgay * 86400) : null;", "const moc = truGiay(Math.max(soNgay, 1) * 86400);", 1)], r'✗ A5c '),
  ('BV-MOI-NULL', [(U, "!!moc && !!tao && ", "!!moc && ", 1)], r'✗ A5d2 '),
  # ── số ngày "Mới" (PUT /settings) ──
  ('BV-SO-NGAY-TRAN', [(U, " && Number(v) <= SO_NGAY_TOI_DA ? ", " ? ", 1)], r'✗ A5e2 giá trị "366" '),
  ('BV-CAI-DAT-CHU', [(S, "if (req.user.role !== 'owner') return res.status(403).json({ success: false, error: 'Chỉ chủ quán đổi nhãn", "if (false) return res.status(403).json({ success: false, error: 'Chỉ chủ quán đổi nhãn", 1)], r'✗ A5e '),
  ('BV-CAI-DAT-KIEM', [(S, "if (chuanSoNgay(settings[KHOA_SO_NGAY]) === null) {", "if (false) {", 1)], r'✗ A5e2 '),
  # ── sao lưu ──
  ('BV-SAO-LUU-ANH', [(B, "{ name: 'pos_anh_nhu_cau', label: 'Ảnh nhu cầu', key: 'ma' },", "", 1)], r'✗ SL1 '),
  # ── Màn · danh sách ──
  ('VS-UI-DOI-CHO-SAI', [(NC, "onClick={() => doiCho(i, i + 1)}", "onClick={() => doiCho(i, i - 1)}", 1)], r'✗ A2h2 '),
  ('VS-UI-AN-NGUOC', [(NC, "{Number(r.hien) ? 'Ẩn' : 'Hiện'}", "{Number(r.hien) ? 'Hiện' : 'Ẩn'}", 1)], r'✗ A2h3 '),
  ('BV-UI-SO-MON', [(NC, "<>{soMon(r.ma)} món đang gắn</>", "<>món đang gắn</>", 1)], r'✗ A2h '),
  ('VS-UI-LUU-THIEU-DONG-MOI', [(NC, "nhuCauApi.luu(ds.map(", "nhuCauApi.luu(ds.filter((r) => r.ma).map(", 1)], r'✗ A2h6 '),
  ('BV-UI-CHON-BIEU-TUONG', [(NC, "onClick={() => { suaDong(dongAnh.k, { icon: ic }); setMoAnh(null); }}", "onClick={() => { setMoAnh(null); }}", 1)], r'✗ A2i2 '),
  ('VS-UI-HOI-XOA', [(NC, "onClick={() => (r.ma ? setHoiXoa(r.k) :", "onClick={() => (r.ma ? xacNhanXoa(r) :", 1)], r'✗ A2j '),
  ('BV-UI-XOA-KHOI-MAN', [(NC, "    setDs(bo(ds)); setGoc(bo(goc));", "    setGoc(bo(goc));", 1)], r'✗ A2j3 '),
  ('BV-UI-TAI-ANH', [(NC, "const kq = await nhuCauApi.guiAnh(r.ma, khoi);", "const kq = { anh: null };", 1)], r'✗ A2i3 '),
  ('VS-UI-TAI-ANH-THO', [(NC, "const khoi = await thuNhoAnh(tep, ANH_NGUYEN_LIEU);", "const khoi = tep;", 1)], r'✗ A2i3 '),
  # ── Màn · bảng tick ──
  ('VS-O-TICK-32', [(CSS, ".nc-o { height: 40px;", ".nc-o { height: 32px;", 1)], r'✗ A3i3 '),
  ('BV-O-TICK-DIEN-THOAI', [(CSS, "min-height: 40px; ", "", 1)], r'✗ A3i3 '),
  ('VS-UI-GUI-TUNG-MON', [(NC, "const kq = await nhuCauApi.luuBang(monDoi.map((m) => ({ id: m.id, nhu_cau: doi[m.id] })));",
    "let kq; for (const m of monDoi) kq = await nhuCauApi.luuBang([{ id: m.id, nhu_cau: doi[m.id] }]);", 1)], r'✗ A3d4 '),
  ('VS-UI-GUI-CA-MON-KHONG-DOI', [(NC, "nhuCauApi.luuBang(monDoi.map(", "nhuCauApi.luuBang(mon.filter((m) => doi[m.id]).map(", 1)], r'✗ A3d4 '),
  ('VS-UI-CHAM-SAI', [(NC, "{monDoi.includes(m) && <span", "{doi[m.id] && <span", 1)], r'✗ A3d3 '),
  ('VS-UI-LOI-MAT-THAY-DOI', [(NC, "const kq = await nhuCauApi.luuBang(", "setDoi({}); const kq = await nhuCauApi.luuBang(", 1)], r'✗ A3d7 '),
  ('BV-UI-BO-THAY-DOI', [(NC, "onClick={() => setDoi({})}>Bỏ thay đổi", "onClick={() => {}}>Bỏ thay đổi", 1)], r'✗ A3d6 '),
  ('BV-UI-MO-CUOI', [(NC, ".sort((a, b) => Number(!!Number(b.is_active)) - Number(!!Number(a.is_active)))", "", 1)], r'✗ A3e '),
  ('VS-UI-TIM-CO-DAU', [(NC, "boDau(m.name).includes(q)", "m.name.toLowerCase().includes(q)", 1)], r'✗ A3e4 '),
  ('BV-UI-NHAN-O-TICK', [(NC, "<span className=\"nc-nhan\">{c.ten}</span>", "", 1)], r'✗ A3f '),
  # ── Màn · App khách hàng ──
  ('VS-UI-SO-NGAY-MAC-DINH', [(AK, "e.status === 404 ? setSoNgay(SO_NGAY_MAC_DINH)", "e.status === 404 ? setSoNgay('')", 1)], r'✗ A5f '),
  ('BV-UI-GAN-MAN', [(AK, "      <NhuCau />\n", "", 1)], r'✗ A5f '),
  ('VS-UI-SO-NGAY-SO', [(AK, "settings: { so_ngay_mon_moi: soNgay.trim() }", "settings: { so_ngay_mon_moi: Number(soNgay) }", 1)], r'✗ A5f2 '),
  # ── Form Nhập ──
  ('VS-FORM-GUI-KHI-LOI', [(TT, "dsNc.some((x) => x.ma === ma)) } : {};", "dsNc.some((x) => x.ma === ma)) } : { nhu_cau: nhuCau };", 1)], r'✗ L3b '),
  ('VS-FORM-BO-MA-AN', [(TT, "dsNc.some((x) => x.ma === ma)) } : {};", "dsNc.some((x) => x.ma === ma && x.hien)) } : {};", 1)], r'✗ L3 '),
  ('VS-FORM-GIU-MA-RAC', [(TT, "{ nhu_cau: nhuCau.filter((ma) => dsNc.some((x) => x.ma === ma)) } : {};", "{ nhu_cau: nhuCau } : {};", 1)], r'✗ L3 '),
  ('BV-FORM-DS-BANG', [(TT, "nhomNut('Nhu cầu', dsNc, nhuCau, setNhuCau)", "nhomNut('Nhu cầu', dsNc.filter((x) => x.ma.length < 7), nhuCau, setNhuCau)", 1)], r'✗ A3g '),
  # ── Thẻ ⓘ quầy ──
  ('BV-QUAY-NHU-CAU', [(TT, "const nhuCau = dsNc ? ", "const nhuCau = null ? ", 1)], r'✗ A3j2 '),
  ('VS-QUAY-MA-THO', [(TT, "(mon.nhu_cau || []).filter((ma) => dsNc.some((x) => x.ma === ma)).map(", "(mon.nhu_cau || []).map(", 1)], r'✗ A3j2 '),
  ('VS-QUAY-DOC-LAI', [(TT, "(hua = hua || nhuCauApi.doc()", "(hua = nhuCauApi.doc()", 1)], r'✗ A3j3 '),
  ('VS-CLIENT-CHEP-MA', [(CT, "export const GIOI_HAN =", "export const NHU_CAU_CU = ['ngu_ngon'];\nexport const GIOI_HAN =", 1)], r'✗ A1d '),
  # ── Biểu tượng ──
  ('BV-BIEU-TUONG-NULL', [(BT, "  return (\n    <svg width", "  return null && (\n    <svg width", 1)], r'✗ A4b3 '),
  ('VS-BIEU-TUONG-TRUNG', [(BT, "  tea: <>", "  tea: <path d=\"M12 3s6 6.4 6 11a6 6 0 0 1-12 0c0-4.6 6-11 6-11z\" />, teaCu: <>", 1)], r'✗ A4b3 '),
  ('VS-BIEU-TUONG-ANH-SAU', [(BT, "if (anh) return <img", "if (anh && !icon) return <img", 1)], r'✗ A4b4 '),
  # ── Vòng sửa 2 (soát vòng 2: 14 đột biến tự chế SỐNG) ──
  ('BV-NHAT-KY-THEM', [(U, "      await nk('nhu_cau', Number(r.lastInsertRowid), d.ten, 'them', null, ma);\n", "", 1)], r'✗ A7f '),
  ('BV-NHAT-KY-ANH', [(U, "  await moNhatKy(tx, ai, luc)('nhu_cau', Number(r.id), r.ten, 'anh', null, phienBan);\n", "", 1)], r'✗ A7g '),
  ('BV-NHAT-KY-BO-ANH', [(U, "if (x.changes) await moNhatKy(", "if (false) await moNhatKy(", 1)], r'✗ A7h '),
  ('VS-NHAT-KY-BO-ANH-LUON', [(U, "if (x.changes) await moNhatKy(", "if (true) await moNhatKy(", 1)], r'✗ A7h2 '),
  ('BV-MENU-SONG', [(U, "try { ds = await docDs(csdl, { chiHien: true }); } catch (e) { console.error('nhu cầu (menu vẫn trả, không nhu cầu):', e.message); }",
    "ds = await docDs(csdl, { chiHien: true });", 1)], r'✗ A6g '),
  ('VS-HIEN-BAT-KY', [(U, " || ![0, 1, true, false].includes(d.hien)) return loi(", ") return loi(", 1)], r'✗ A2a2 ẩn/hiện lạ'),
  ('VS-MOI-HIEN-1', [(U, "[ma, d.ten, d.icon, i + 1, d.hien, luc, luc]", "[ma, d.ten, d.icon, i + 1, 1, luc, luc]", 1)], r'✗ A2a4 '),
  ('BV-LOC-TOPPING', [(U, "\n    WHERE COALESCE(la_topping, 0) = 0 OR COALESCE(gia_ban_rieng, 0) > 0 ORDER BY sort_order, name`)", "\n    ORDER BY sort_order, name`)", 1)], r'✗ A3e3 '),
  ('VS-LOC-TOPPING-HET', [(U, "\n    WHERE COALESCE(la_topping, 0) = 0 OR COALESCE(gia_ban_rieng, 0) > 0 ORDER BY", "\n    WHERE COALESCE(la_topping, 0) = 0 ORDER BY", 1)], r'✗ A3e3 '),
  ('VS-BANG-GHI-KHONG-DOI', [(U, "if (JSON.stringify(cu) === JSON.stringify(d.nhu_cau)) continue;", "if (false) continue;", 1)], r'✗ A3a4 '),
  ('BV-UI-DON-DOI', [(NC, "    setDoi(Object.fromEntries(Object.entries(doi).map(([id, nc]) => [id, nc.filter((x) => x !== r.ma)])));\n", "", 1)], r'✗ A2j5 '),
  ('BV-UI-SUA-MON-SAU-XOA', [(NC, "    setMon(mon.map((m) => ({ ...m, nhu_cau: (m.nhu_cau || []).filter((x) => x !== r.ma) })));\n", "", 1)], r'✗ A2j5 '),
  ('BV-UI-QUEN-LUU', [(NC, "setDs(d); setGoc(d); setMoAnh(null); quenNhuCau();", "setDs(d); setGoc(d); setMoAnh(null);", 1)], r'✗ A2h10 '),
  ('BV-UI-QUEN-XOA', [(NC, "setHoiXoa(null); setMoAnh(null); quenNhuCau();", "setHoiXoa(null); setMoAnh(null);", 1)], r'✗ A2j4 '),
  ('BV-UI-QUEN-ANH', [(NC, "setGoc(f(goc)); quenNhuCau(); };", "setGoc(f(goc)); };", 1)], r'✗ A2i4 '),
  ('BV-UI-KHOA-LUU-TEN-TRONG', [(NC, "disabled={dang || !dsDoi || tenSai}", "disabled={dang || !dsDoi}", 1)], r'✗ A2h8 '),
  ('BV-UI-COT-AN', [(NC, "className={Number(c.hien) ? '' : 'nc-an'}", "className=\"\"", 1)], r'✗ A3e5 '),
  # ── Vòng sửa 4 (soát vòng 3) ──
  ('BV-UI-KHOA-O-TICK', [(NC, "disabled={dang} onClick={() => tick(m, c.ma)}", "onClick={() => tick(m, c.ma)}", 1)], r'✗ A3d8 '),
  ('BV-UI-KHOA-O-TEN', [(NC, 'data-viec="ten" disabled={dang} value', 'data-viec="ten" value', 1)], r'✗ A3d8 '),
  ('BV-UI-KHOA-CHON-BIEU-TUONG', [(NC, "data-icon={ic} disabled={dang}", "data-icon={ic}", 1)], r'✗ A2h11 '),
  ('BV-UI-KHOA-AN-THAY-XOA', [(NC, 'data-viec="an-thay-xoa" disabled={dang}', 'data-viec="an-thay-xoa"', 1)], r'✗ A2h11 '),
  ('BV-UI-BO-ANH', [(NC, "await nhuCauApi.xoaAnh(r.ma); doiAnh(r.ma, null);", "doiAnh(r.ma, null);", 1)], r'✗ A2i5 '),
  ('BV-UI-AN-THAY-XOA', [(NC, "onClick={() => { suaDong(r.k, { hien: 0 }); setHoiXoa(null); }}", "onClick={() => { setHoiXoa(null); }}", 1)], r'✗ A2j6 '),
  ('VS-UI-XOA-DONG-MOI', [(NC, "onClick={() => (r.ma ? setHoiXoa(r.k) : setDs(ds.filter((x) => x.k !== r.k)))}", "onClick={() => setHoiXoa(r.k)}", 1)], r'✗ A2j7 '),
  ('BV-QUEN-NHU-CAU-THAT', [(TT, "export const quenNhuCau = () => { hua = null; };", "export const quenNhuCau = () => {};", 1)], r'✗ A3j4 '),
  ('BV-NHO-LOI', [(TT, ".catch((e) => { hua = null; throw e; })", ".catch((e) => { throw e; })", 1)], r'✗ A3j5 '),
  ('BV-XOA-NHAT-KY-MON', [(U, "    await nk('mon', Number(m.id), m.name, 'nhu_cau', JSON.stringify(cu), JSON.stringify(con));\n", "", 1)], r'✗ A2e2 '),
  ('VS-TEN-KHONG-CAT', [(U, "return n >= 1 && n <= TEN_TOI_DA ? s : null;", "return n >= 1 && n <= TEN_TOI_DA ? t : null;", 1)], r'✗ A2a5 '),
]


def ban_sao(thay):
  """Chép server/ + client/src/ ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_nhucau1_')
  shutil.copytree(os.path.join(GOC, 'server'), os.path.join(tmp, 'server'), ignore=shutil.ignore_patterns('node_modules'))
  shutil.copytree(os.path.join(GOC, 'client', 'src'), os.path.join(tmp, 'client', 'src'))
  os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules'))
  os.symlink(os.path.join(GOC, 'client', 'node_modules'), os.path.join(tmp, 'client', 'node_modules'))
  for f, goc, moi, n in thay:
    p = os.path.join(tmp, f)
    if not os.path.realpath(p).startswith(os.path.realpath(tmp) + os.sep):
      return tmp, f'{f}: đích ghi nằm NGOÀI thư mục tạm'   # K5
    s = open(p, encoding='utf-8').read()
    if s.count(goc) != n:
      return tmp, f'{f}: khớp {s.count(goc)} lần, cần {n}'
    open(p, 'w', encoding='utf-8').write(s.replace(goc, moi))
  return tmp, None


def lenh(tmp, bai=BAI):
  return ['node', os.path.join(GOC, bai), '--may-chu', os.path.join(tmp, 'server')]


def sach(ra):
  return re.sub(r'\x1b\[[0-9;]*m', '', ra)


def chay(ten, thay, mau, bai=BAI):
  tmp, loi = ban_sao(thay)
  try:
    if loi:
      return ten, 'HỎNG', loi
    r = subprocess.run(lenh(tmp, bai), cwd=GOC, capture_output=True, text=True, timeout=300)
    ra = sach((r.stdout or '') + (r.stderr or ''))
    hong = [l.strip() for l in ra.splitlines() if '✗' in l]
    if r.returncode == 2 or 'BÀI SẬP' in ra or not re.search(r'TỔNG: \d+ đạt · \d+ hỏng', ra):
      return ten, 'LẠC', 'bài sập: ' + (hong[-1] if hong else ra.strip().splitlines()[-1][:160] if ra.strip() else '')
    if r.returncode == 0:
      return ten, 'SỐNG', 'bài xanh trọn'
    khop = [l for l in hong if re.search(mau, l)]
    return (ten, 'BẮT', khop[0][:140]) if khop else (ten, 'LẠC', f'đỏ nhưng không khớp {mau}: ' + ' | '.join(h[:60] for h in hong[:3]))
  except subprocess.TimeoutExpired:
    return ten, 'LẠC', 'quá hạn 300 s'
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


def doi_chung(bai=BAI):
  tmp, _ = ban_sao([])
  try:
    r = subprocess.run(lenh(tmp, bai), cwd=GOC, capture_output=True, text=True, timeout=300)
    ra = sach((r.stdout or '') + (r.stderr or ''))
    m = re.findall(r'(\d+) đạt · (\d+) hỏng', ra)
    return r.returncode == 0 and bool(m) and m[-1][1] == '0', (' · '.join(m[-1]) if m else ra[-200:])
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


def bai_doi(sha):
  ra = subprocess.run(['git', 'diff', '--name-only', '--no-renames', sha, 'HEAD', '--', 'cong_cu'], cwd=GOC, capture_output=True, text=True, check=True).stdout
  return [f for f in ra.split() if re.match(r'^cong_cu/thu_[^/]*\.js$', f) and os.path.exists(os.path.join(GOC, f))]


def so_ca(ra):
  m = re.findall(r'(\d+) đạt · (\d+) hỏng', sach(ra))
  return int(m[-1][0]) + int(m[-1][1]) if m else None


def chay_cay_goc(sha, bai):
  """Như cổng A11: cả cây của commit `sha` (git archive, KHÔNG .git) + chép đè `bai` HIỆN TẠI, chạy `bai` trong cây đó."""
  import io, tarfile
  tmp = tempfile.mkdtemp(prefix='dotbien_nhucau1_cay_')
  try:
    tar = subprocess.run(['git', 'archive', sha], cwd=GOC, capture_output=True, check=True).stdout
    tarfile.open(fileobj=io.BytesIO(tar)).extractall(tmp, filter='data')
    shutil.copy(os.path.join(GOC, bai), os.path.join(tmp, bai))
    os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules'))
    if os.path.isdir(os.path.join(GOC, 'client', 'node_modules')):
      os.symlink(os.path.join(GOC, 'client', 'node_modules'), os.path.join(tmp, 'client', 'node_modules'))
    r = subprocess.run(['node', bai], cwd=tmp, capture_output=True, text=True, timeout=300)
    ra = sach(((r.stdout or '') + (r.stderr or '')).strip())
    dong = [l.strip() for l in ra.splitlines() if '✗' in l or 'đạt ·' in l or 'sập' in l.lower() or 'Cannot find module' in l]
    print(f'== CÂY GỐC {sha} · {bai}: thoát {r.returncode}')
    for l in dong[:8]: print('   ' + l[:200])
    if len(dong) > 8: print(f'   … (+{len(dong) - 8} dòng)')
    tong = [l.strip() for l in ra.splitlines() if 'đạt ·' in l]
    print('   TỔNG: ' + (tong[-1] if tong else 'không có dòng tổng'))
  except subprocess.TimeoutExpired:
    print(f'== CÂY GỐC {sha} · {bai}: QUÁ GIỜ 300 s')
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


if __name__ == '__main__':
  if '--help' in sys.argv or '-h' in sys.argv:
    print(__doc__); sys.exit(0)
  if '--cay-goc' in sys.argv:
    sha = sys.argv[sys.argv.index('--cay-goc') + 1]
    ds = [sys.argv[sys.argv.index('--bai') + 1]] if '--bai' in sys.argv else bai_doi(sha)
    for b in ds: chay_cay_goc(sha, b)
    sys.exit(0)
  if '--so-ca' in sys.argv:
    for b in bai_doi(sys.argv[sys.argv.index('--so-ca') + 1]):
      r = subprocess.run(['node', b], cwd=GOC, capture_output=True, text=True, timeout=600)
      print(f'SỐ CA {b}: {so_ca((r.stdout or "") + (r.stderr or ""))}' + ('' if r.returncode == 0 else f'   (thoát {r.returncode})'))
    sys.exit(0)
  chon = [a for a in sys.argv[1:] if not a.startswith('--')]
  if '--liet-ke' in sys.argv:
    for t, *_ in DOT_BIEN: print(t)
    sys.exit(0)
  ds = [d for d in DOT_BIEN if not chon or d[0] in chon]
  if chon and len(ds) != len(chon):
    sys.exit('tên không có trong danh sách: ' + ', '.join(set(chon) - {d[0] for d in ds}))
  for bai in sorted({(d[3] if len(d) > 3 else BAI) for d in ds}):
    ok, dong = doi_chung(bai)
    print(f'ĐỐI CHỨNG {bai} (bản chưa đột biến): {"XANH" if ok else "ĐỎ"} · {dong}')
    if not ok:
      sys.exit('đối chứng đỏ — không chạy đột biến (K3)')
  with ThreadPoolExecutor(max_workers=4) as ex:
    kq = list(ex.map(lambda d: chay(*d), ds))
  for ten, tt, ghi in kq: print(f'{tt:5} {ten} — {ghi}')
  dem = {t: sum(1 for _, x, _ in kq if x == t) for t in ('BẮT', 'SỐNG', 'HỎNG', 'LẠC')}
  print(f"TỔNG: {len(kq)} đột biến · BẮT {dem['BẮT']} · SỐNG {dem['SỐNG']} · HỎNG {dem['HỎNG']} · LẠC {dem['LẠC']}")
  sys.exit(0 if dem['BẮT'] == len(kq) else 1)
