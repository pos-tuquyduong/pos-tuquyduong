#!/usr/bin/env python3
"""P17 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/P17/dot_bien.py [tên...]      (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/P17/dot_bien.py --liet-ke      (chỉ in danh sách)
    python3 viec/P17/dot_bien.py --help

Khuôn viec/VOUCHER-2/dot_bien.py: chép server/ + client/src/ + tram_in/ + client/dist/ ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối
symlink), thay chuỗi (mỗi chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy bài của đột biến:
  P17  → node cong_cu/thu_P17.js --goc <bản sao>          (máy chủ thật của bản sao + tĩnh client/src của bản sao)
  TRAM → node <bản sao>/tram_in/thu_tram.js               (trạm của bản sao; dist / src / routes/in.js cũng của bản sao)
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG. Không đụng kho thật.
Giới hạn: trang vẽ của trạm (client/src/pages/TramIn/VeTrang.jsx) chạy từ client/dist đã dựng — đột biến src không tới được bản dựng,
nên VeTrang chỉ được canh bằng [E] (trọn vòng, chấm đen thật) + C7 (tĩnh), không có đột biến riêng.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
H, R, K = 'server/utils/hangDoiIn.js', 'server/routes/in.js', 'server/utils/khoaTramIn.js'
BK, DT, AT = 'server/routes/backup.js', 'server/utils/donThu.js', 'server/utils/amThanh.js'
TI, IP, LY, AP, PH = 'client/src/utils/tramIn.js', 'client/src/components/InvoicePrint.jsx', 'client/src/components/Layout.jsx', 'client/src/App.jsx', 'client/src/utils/inPhieu.js'
VT, TM = 'client/src/pages/TramIn/VeTrang.jsx', 'client/src/pages/TramIn/index.jsx'
MI, VE, TR, CMD = 'tram_in/may_in.js', 'tram_in/ve.js', 'tram_in/tram_in.js', 'tram_in/cai_tram_in.cmd'

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗, bài)
DOT_BIEN = [
  # ── hàng đợi (utils/hangDoiIn.js) ──
  ('VS-THU-TU-APP-TRUOC', [(H, "(l.nguon = 'app') ASC", "(l.nguon = 'app') DESC", 1)], r'✗ B5b ', 'P17'),
  ('VS-LOI-TU-IN-LAI', [(H, "[ok ? 'da_in' : 'loi',", "[ok ? 'da_in' : 'cho',", 1)], r'✗ B9 ', 'P17'),
  ('VS-IN-TAY-KHONG-DANH-DAU', [(H, "SET trang_thai = 'in_tay', xu_ly_boi = ?", "SET trang_thai = 'cho', xu_ly_boi = ?", 1)], r'✗ B13 ', 'P17'),
  ('VS-TAM-DUNG-CHAN-CA-QUAY', [(H, "AND (? = 0 OR l.nguon <> 'app')", "AND (? = 0)", 1)], r'✗ B15 ', 'P17'),
  ('VS-NHAN-KHONG-KIEM-CHANGES', [(H, "[getNow(), l.id])).changes !== 1) continue;", "[getNow(), l.id])).changes !== 1 && false) continue;", 1)], r'✗ C9 ', 'P17'),
  ('VS-LAN-KHONG-TANG', [(H, 'const lan = cu + 1;', 'const lan = 1;', 1)], r'✗ B10 ', 'P17'),
  ('BV-DANG-IN-QUA-HAN', [(H, "WHERE trang_thai = 'dang_in' AND nhan_luc < ?", "WHERE 0 AND trang_thai = 'dang_in' AND nhan_luc < ?", 1)], r'✗ B11 ', 'P17'),
  ('VS-QUA-HAN-SAI-MOC', [(H, 'truGiay(DANG_IN_TOI_DA_GIAY)', 'truGiay(30)', 1)], r'✗ B11b ', 'P17'),
  ('BV-BO-DA-XU-LY', [(H, "  if (l.trang_thai === 'bo') return { loi: [409, 'DA_XU_LY', 'Lệnh này đã có người in lại'] };\n", '', 1)], r'✗ B10f ', 'P17'),
  ('BV-DON-APP-SAU-BAT', [(H, 'AND p.luc_chot >= ?', 'AND (p.luc_chot >= ? OR 1)', 1)], r'✗ B6b ', 'P17'),
  ('BV-DON-APP-HUY', [(H, 'AND ${DON_CON} AND NOT EXISTS', 'AND NOT EXISTS', 1)], r'✗ B6b ', 'P17'),
  ('BV-LOG-HOA-DON', [(H, "if (ok && l?.loai === 'bill') {", 'if (false) {', 1)], r'✗ B4 ', 'P17'),
  ('BV-TEM-SAI', [(H, '|| k < 0 || k > soLy)', '|| k < 0)', 1)], r'✗ B1 ', 'P17'),
  ('BV-LOC-CAI-DAT', [(H, " WHERE key LIKE 'invoice", " WHERE 1 OR key LIKE 'invoice", 1)], r'✗ B18 ', 'P17'),
  ('BV-LOI-GIU-DO', [(H, "`UPDATE pos_lenh_in SET xu_ly_boi = ? WHERE id = ?", "`UPDATE pos_lenh_in SET trang_thai = 'bo', xu_ly_boi = ? WHERE id = ?", 1)], r'✗ B10 ', 'P17'),
  ('BV-XU-LY-HAI-LAN', [(H, "AND trang_thai = ? AND xu_ly_boi IS NULL\n      AND NOT", "AND trang_thai = ?\n      AND NOT", 1)], r'✗ B10g ', 'P17'),
  ('BV-LAN-CHOT', [(H, "inLai: !!inLai, nguon: 'quay', nguoi, soLanIn });", "inLai: !!inLai, nguon: 'quay', nguoi });", 1)], r'✗ B20 ', 'P17'),
  ('BV-LAN-CHOT-TRAM', [(H, 'so_lan_in: l.so_lan_in === null || l.so_lan_in === undefined ? null : so(l.so_lan_in)', 'so_lan_in: null', 1)], r'✗ B20 ', 'P17'),
  ('BV-LICH-SU-DON', [(H, "AND l.xu_ly_boi IS NULL AND NOT ${lenhSauCungTo('l')}) AS loi_chua", 'AND l.xu_ly_boi IS NULL) AS loi_chua', 1)], r'✗ B21 ', 'P17'),
  ('VS-TO-KHAC-THAY', [(H, '(m.to_so = ${L}.to_so OR m.to_so = 0)', '1', 1)], r'✗ B21b ', 'P17'),
  ('BV-TEM-CA-DON', [(H, '(m.to_so = ${L}.to_so OR m.to_so = 0)', '(m.to_so = ${L}.to_so)', 1)], r'✗ B21d ', 'P17'),
  ('BV-IN-LAI-KHI-CO-SAU', [(H, "xu_ly_boi IS NULL\n      AND NOT ${lenhSauCungTo('pos_lenh_in')}`", 'xu_ly_boi IS NULL`', 1)], r'✗ B21c ', 'P17'),
  ('BV-CO-LENH-SAU', [(H, 'co_lenh_sau: so(l.co_lenh_sau) === 1', 'co_lenh_sau: false', 1)], r'✗ B21c ', 'P17'),
  ('BV-LAN-IN-LAI-NUT', [(H, "nguoi, soLanIn: await demLanIn(l.order_id) });", 'nguoi });', 1)], r'✗ B22 ', 'P17'),
  ('BV-DANG-IN-LAI', [(TI, '(!!l.xu_ly_boi || !!l.co_lenh_sau)', '!!l.xu_ly_boi', 1)], r'✗ D18 ', 'P17'),
  ('BV-MAN-NUT-IN-LAI', [(TM, '&& !dangInLai(l) && (', "&& !(l.trang_thai === 'loi' && l.xu_ly_boi) && (", 1)], r'✗ C14 ', 'P17'),
  ('BV-IN-TAY-DANH-SACH', [(H, "AND id IN (${ids.map(() => '?').join(',')})`", "AND (id IN (${ids.map(() => '?').join(',')}) OR 1)`", 1)], r'✗ B13c ', 'P17'),
  ('BV-IN-TAY-CHI-DON', [(H, "WHERE order_id = ? AND trang_thai IN ('cho', 'loi')", "WHERE ? IS NOT NULL AND trang_thai IN ('cho', 'loi')", 1)], r'✗ B13c ', 'P17'),
  ('BV-DON-HANG-SAU-THU-HOI', [(H, '  await donHang();\n  if (t.ma_bam) await themDonApp(t);', '  if (t.ma_bam) { await donHang(); await themDonApp(t); }', 1)], r'✗ B19f ', 'P17'),
  ('BV-DONG-LOI-CU', [(H, "UPDATE pos_lenh_in SET trang_thai = 'bo' WHERE trang_thai = 'loi'\n", "UPDATE pos_lenh_in SET trang_thai = 'bo' WHERE 0 AND trang_thai = 'loi'\n", 1)], r'✗ B10d ', 'P17'),
  ('VS-DONG-LOI-SOM', [(H, "m.trang_thai NOT IN ('cho', 'dang_in')", "m.trang_thai NOT IN ('dang_in')", 1)], r'✗ B10c ', 'P17'),
  ('BV-IN-LAI-NGUON-QUAY', [(H, "inLai: true, nguon: 'quay', nguoi, soLanIn", 'inLai: true, nguon: l.nguon, nguoi, soLanIn', 1)], r'✗ B15e ', 'P17'),
  ('BV-MAY-CHAN', [(H, "if (n > 0 && tt !== 'san_sang')", 'if (false)', 1)], r'✗ B10c ', 'P17'),
  ('BV-TAT-HET-LOAI', [(H, "if (!loaiIn.length) { await run('UPDATE pos_tram_in SET bat_tu = ? WHERE id = 1', [getNow()]); return; }", 'if (!loaiIn.length) return;', 1)], r'✗ B16c ', 'P17'),
  ('BV-CON-LENH-SAU-THU-HOI', [(H, 'if (!t.ma_bam) return { bat: false, ...soDem };', 'if (!t.ma_bam) return { bat: false };', 1)], r'✗ B19c ', 'P17'),
  ('BV-DON-XOA-LOI', [(H, "xong_luc = ? WHERE trang_thai IN ('cho', 'loi')\n", "xong_luc = ? WHERE trang_thai IN ('cho')\n", 1)], r'✗ B17c ', 'P17'),
  ('BV-DON-XOA', [(H, 'AND NOT EXISTS (SELECT 1 FROM pos_orders o WHERE o.id = pos_lenh_in.order_id)', 'AND 0', 1)], r'✗ B17b ', 'P17'),
  ('VS-CHE-DO-LUON-3-MAY', [(H, "(cheDo === 3 ? LOAI : ['bill', 'tem'])", 'LOAI', 1)], r'✗ B1 ', 'P17'),
  # ── cửa (routes/in.js) ──
  ('VS-KHOA-VE-NHAN-VIEN-MO-CUA-TRAM', [(R, "router.post('/may/nhan', xacThucTram,", "router.post('/may/nhan', authenticate,", 1)], r'✗ A4 ', 'P17'),
  ('BV-TRAM-401', [(R, 'if (!m || !(await K.khoaDung(m[1]))) {', 'if (!m) {', 1)], r'✗ A4 ', 'P17'),
  ('BV-CHAN-SAI-NHIEU-LAN', [(R, 'if (K.dangBiChan(ip)) return', 'if (false) return', 1)], r'✗ A7 ', 'P17'),
  ('BV-CHI-CHU-QUAN', [(R, "(req.user.role === 'owner' ? next()", '(true ? next()', 1)], r'✗ A1 ', 'P17'),
  ('BV-PIN-TAO-KHOA', [(R, "  if (!(await quaPin(req, res))) return undefined;\n  return res.json({ success: true, khoa:", "  return res.json({ success: true, khoa:", 1)], r'✗ A2 ', 'P17'),
  ('BV-IP-SAI', [(R, 'if (v && !net.isIPv4(v))', 'if (false)', 1)], r'✗ B0 ', 'P17'),
  ('BV-TRAM-CHUA-BAT', [(R, 'if (!(await H.docTram()).ma_bam) return res.status(409)', 'if (false) return res.status(409)', 1)], r'✗ A0 ', 'P17'),
  ('BV-TAM-DUNG-KIEU', [(R, "typeof req.body?.tam_dung !== 'boolean'", 'false', 1)], r'✗ B15d ', 'P17'),
  # ── khoá (utils/khoaTramIn.js) ──
  ('VS-LUU-KHOA-THO', [(K, '[bam(khoa), now, nguoi, now]', '[khoa, now, nguoi, now]', 1)], r'✗ A3 ', 'P17'),
  ('BV-BAT-TU-SAU-THU-HOI', [(K, 'CASE WHEN pos_tram_in.ma_bam IS NULL THEN excluded.bat_tu ELSE pos_tram_in.bat_tu END', 'pos_tram_in.bat_tu', 1)], r'✗ B19d ', 'P17'),
  ('VS-BAT-TU-LUON-MOI', [(K, 'CASE WHEN pos_tram_in.ma_bam IS NULL THEN excluded.bat_tu ELSE pos_tram_in.bat_tu END', 'excluded.bat_tu', 1)], r'✗ B19e ', 'P17'),
  ('BV-THU-HOI', [(K, 'SET ma_bam = NULL WHERE id = 1', 'SET tao_luc = tao_luc WHERE id = 1', 1)], r'✗ B19 ', 'P17'),
  # ── sao lưu, xoá đơn, tiếng báo ──
  ('BV-SAO-LUU-BO-BAM', [(BK, ", boCot: ['ma_bam'] },   // P17", ' },   // P17', 1)], r'✗ C1 ', 'P17'),
  ('BV-KHONG-KHOI-PHUC', [(BK, "  'pos_lenh_in', 'pos_tram_in',   // P17:", '  // P17:', 1)], r'✗ C1b ', 'P17'),
  ('BV-XOA-DON-LENH-IN', [(DT, "  'pos_lenh_in',   // P17", '  // P17', 1)], r'✗ C3 ', 'P17'),
  ('BV-TIENG-IN-LOI', [(AT, "  { ma: 'in_loi', ten: 'Máy in báo lỗi', tienTo: 'am_thanh_in_loi', batMacDinh: true },", '', 1)], r'✗ C2 ', 'P17'),
  # ── quầy (client/src) ──
  ('BV-THANH-DO', [(TI, 'if (tt.so_loi > 0 || chan.length) {', 'if (chan.length) {', 1)], r'✗ D2 ', 'P17'),
  ('BV-MAY-CHAN-THANH', [(TI, 'if (tt.so_loi > 0 || chan.length) {', 'if (tt.so_loi > 0) {', 1)], r'✗ D9 ', 'P17'),
  ('BV-DANG-IN-LAI-CHU', [(TI, '(tt.so_loi_chua !== 0 ?', '(true ?', 1)], r'✗ D10 ', 'P17'),
  ('BV-THANH-SAU-THU-HOI', [(TI, 'return con > 0 ?', 'return false ?', 1)], r'✗ D11 ', 'P17'),
  ('VS-KEU-CA-DA-XU-LY', [(TI, '(Number(tt.so_loi_chua) || 0)', '(Number(tt.so_loi) || 0)', 1)], r'✗ D12 ', 'P17'),
  ('BV-TEM-CHON-LY', [(TI, '.filter((k) => !lyBo.has(k))', '', 1)], r'✗ D14 ', 'P17'),
  ('VS-GUI-IN-LAI-SAI', [(TI, 'in_lai: !!inLai };', 'in_lai: false };', 1)], r'✗ D14 ', 'P17'),
  ('BV-LAN-MOT-CONG-THUC', [('client/src/utils/hoaDon.js', 'export const soLanInLai = (hd) => Math.max(2,', 'export const soLanInLai = (hd) => Math.max(1,', 1)], r'✗ D13 ', 'P17'),
  ('BV-VE-LAN', [(VT, 'lan: lenh.in_lai ? soLanInLai(hd) : null', 'lan: lenh.in_lai ? soLanInLai(d.hoa_don) : null', 1)], r'✗ C10 ', 'P17'),
  ('BV-VE-BILL-HD', [(VT, 'danhSachTo(hd, st,', 'danhSachTo(d.hoa_don, st,', 1)], r'✗ C10 ', 'P17'),
  ('BV-LAN-CUA-LENH', [(TI, '  return { ...hd, so_lan_in: lenh.so_lan_in };', '  return hd;', 1)], r'✗ D15 ', 'P17'),
  ('BV-DA-IN-THEO-LY', [(TI, '!lyBo.has(Number(l.to_so))', 'true', 1)], r'✗ D16 ', 'P17'),
  ('BV-LY-CUA-LENH', [(TI, 'tem.some((l) => !(Number(l.to_so) > 0))', 'false', 1)], r'✗ D17 ', 'P17'),
  ('BV-HOI-XONG', [(TM, 'onPrintComplete={(_ma, _kho, daIn) => setHoiXong(', 'onPrintComplete={(_ma, _kho, daIn) => inTramApi.inTay(inMay.order.id) && setHoiXong(', 1)], r'✗ C12 ', 'P17'),
  ('BV-CHI-LY', [(IP, '  useEffect(() => { if (chiLy) setLyBo(lyBoTuChiLy(chiLy, soTemMotBan)); }, [chiLy, soTemMotBan]);\n', '', 1)], r'✗ C12b ', 'P17'),
  ('BV-BAO-DA-IN', [(IP, '      if (ok && onPrintComplete) onPrintComplete(order.code, paperSize, { loai: viec.map((v) => v.loai), lyBo });', '      if (ok && onPrintComplete) onPrintComplete(order.code, paperSize);', 1)], r'✗ C12b ', 'P17'),
  ('BV-BILL-BAN', [(VT, 'motBan.repeat(docBoIn(st).bill.ban)', 'motBan', 1)], r'✗ C13 ', 'P17'),
  ('BV-CHI-LOAI', [(IP, 'chiLoai ? chiLoai.includes(l) : boIn[l].bat', 'boIn[l].bat', 1)], r'✗ C13 ', 'P17'),
  ('BV-GUI-LOI-VE-TRINH-DUYET', [(IP, '      setTram(null);\n', '', 1)], r'✗ C11 ', 'P17'),
  ('BV-IN-TAY-SAU', [(TM, '    const cho = ds.filter(', '    await inTramApi.inTay(orderId, []);\n    const cho = ds.filter(', 1)], r'✗ C12 ', 'P17'),
  ('VS-KEU-MOI-LAN', [(TI, 'nay > (truoc ?? 0)', 'nay > 0', 1)], r'✗ D7 ', 'P17'),
  ('BV-LAYOUT-THANH', [(LY, '        <ThanhTramIn />\n', '', 1)], r'✗ C4 ', 'P17'),
  ('BV-GUI-TRAM', [(IP, '    if (dungTram) {', '    if (false) {', 1)], r'✗ C6 ', 'P17'),
  ('BV-ROUTE-VE', [(AP, '      <Route path="/tram-in/ve" element={<VeTrang />} />', '', 1)], r'✗ C5 ', 'P17'),
  ('BV-TEM-LAN', [(PH, "'IN LẠI', lan), dau, chan,", "'IN LẠI', null), dau, chan,", 1)], r'✗ D8 ', 'P17'),
  ('BV-PHIEU-LAN', [(PH, 'inLai, ...(lan ? { lan } : {}) };', 'inLai };', 1)], r'✗ D8 ', 'P17'),
  # ── trạm (tram_in/) ──
  ('BV-CAT-TUNG-LIEN', [(MI, '  phan.push(Buffer.from([0x1d, 0x56, 0x42, 0x00]));             // GS V B 0', '  //', 1)], r'✗ M2 ', 'TRAM'),
  ('VS-TSPL-KHONG-DAO', [(MI, 'const TSPL_BIT_DEN = 0;', 'const TSPL_BIT_DEN = 1;', 1)], r'✗ M7 ', 'TRAM'),
  ('VS-HET-GIAY-NHAM', [(MI, "if (n4 & 0x60) return 'het_giay';", "if (n4 & 0x0c) return 'het_giay';", 1)], r'✗ M4 ', 'TRAM'),
  ('BV-HOI-SAU-IN', [(TR, "return sau === 'san_sang' ? { ok: true } : { ok: false, ma_loi: sau };", 'return { ok: true };', 1)], r'✗ E7 ', 'TRAM'),
  ('VS-IN-HAI-LAN', [(TR, '!(await M.gui(lenh.may, ip, dsAnh, CONG_MAY))', '!(await M.gui(lenh.may, ip, dsAnh, CONG_MAY)) || !(await M.gui(lenh.may, ip, dsAnh, CONG_MAY))', 1)], r'✗ E3 ', 'TRAM'),
  ('BV-NHIP-KEP', [(TR, 'Math.min(NHIP_TOI_DA_GIAY, Math.max(1, Number(cauHinh.nhip_giay) || NHIP_MAC_DINH_GIAY))', 'Math.max(1, Number(cauHinh.nhip_giay) || NHIP_MAC_DINH_GIAY)', 1)], r'✗ T2 ', 'TRAM'),
  ('VS-MO-CONG', [(VE, "'--remote-debugging-pipe',", "'--remote-debugging-port=9222',", 1)], r'✗ T1 ', 'TRAM'),
  ('BV-BAO-XONG-GOI-LAI', [(TR, '    if (r.ma !== 0 && r.ma < 500) break;', '    break;', 1)], r'✗ E12 ', 'TRAM'),
  ('BV-KHOA-SAI-BAO', [(TR, "  if (r.ma === 401) { ghiTrangThai({ tram: 'khoa_sai', may }); return false; }\n", '', 1)], r'✗ E1 ', 'TRAM'),
  ('BV-KIEM-BAM-NODE', [(CMD, "if (-not $dung -or $dung.Trim().ToLower() -ne $that) { Remove-Item (Join-Path $d 'node.exe'); throw 'node.exe SAI ma bam - khong cai' };", '', 1)], r'✗ T3 ', 'TRAM'),
]

BAI = {'P17': 'cong_cu/thu_P17.js', 'TRAM': 'tram_in/thu_tram.js'}


def ban_sao(thay):
  """Chép server/ + client/src/ + client/dist/ + tram_in/ ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_p17_')
  shutil.copytree(os.path.join(GOC, 'server'), os.path.join(tmp, 'server'), ignore=shutil.ignore_patterns('node_modules'))
  for d in ('client/src', 'client/dist', 'tram_in', 'cong_cu/gia_lap'):
    shutil.copytree(os.path.join(GOC, d), os.path.join(tmp, d))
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


def lenh(tmp, bai):
  if bai == 'TRAM':
    return ['node', os.path.join(tmp, BAI[bai])]
  return ['node', os.path.join(GOC, BAI[bai]), '--goc', tmp]


def chay_bai(tmp, bai):
  r = subprocess.run(lenh(tmp, bai), cwd=GOC, capture_output=True, text=True, timeout=300)
  return r, re.sub(r'\x1b\[\d+m', '', (r.stdout or '') + (r.stderr or ''))


TONG = r'\d+ đạt · \d+ hỏng'


def chay(ten, thay, mau, bai):
  tmp, loi = ban_sao(thay)
  try:
    if loi:
      return ten, 'HỎNG', loi
    r, ra = chay_bai(tmp, bai)
    hong = [l.strip() for l in ra.splitlines() if '✗' in l]
    if not re.search(TONG, ra):
      return ten, 'LẠC', 'bài sập (không in dòng tổng): ' + (ra.strip().splitlines()[-1][:160] if ra.strip() else '')
    if r.returncode == 0:
      return ten, 'SỐNG', 'bài xanh trọn'
    khop = [l for l in hong if re.search(mau, l)]
    return (ten, 'BẮT', khop[0][:140]) if khop else (ten, 'LẠC', f'đỏ nhưng không khớp {mau}: ' + ' | '.join(h[:60] for h in hong[:3]))
  except subprocess.TimeoutExpired:
    return ten, 'LẠC', 'quá hạn 300 s'
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


def doi_chung(bai):
  tmp, _ = ban_sao([])
  try:
    r, ra = chay_bai(tmp, bai)
    m = re.search(r'(\d+) đạt · (\d+) hỏng', ra)
    ok = r.returncode == 0 and m is not None and m.group(2) == '0' and ('CHƯA KIỂM' not in ra)
    return ok, (m.group(0) if m else ra[-200:]) + (' · có CHƯA KIỂM' if 'CHƯA KIỂM' in ra else '')
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


if __name__ == '__main__':
  if '--help' in sys.argv or '-h' in sys.argv:
    print(__doc__); sys.exit(0)
  if '--liet-ke' in sys.argv:
    for d in DOT_BIEN: print(f'{d[0]:34} → {BAI[d[3]]} · mẫu {d[2]}')
    sys.exit(0)
  ten = [a for a in sys.argv[1:] if not a.startswith('--')]
  lam = [d for d in DOT_BIEN if not ten or d[0] in ten]
  if ten and len(lam) != len(set(ten)):
    print('✗ tên lạ: ' + ', '.join(sorted(set(ten) - {d[0] for d in lam}))); sys.exit(2)
  for bai in sorted({d[3] for d in lam}):
    ok, tom = doi_chung(bai)
    print(f'ĐỐI CHỨNG {BAI[bai]} (bản sao chưa đột biến): {"xanh" if ok else "ĐỎ"} — {tom}')
    if not ok:
      print('✗ đối chứng đỏ — kết quả đột biến vô nghĩa'); sys.exit(2)
  with ThreadPoolExecutor(max_workers=3) as ex:
    kq = list(ex.map(lambda d: chay(*d), lam))
  for t, tt, ly in kq: print(f'  {tt:5} {t:34} {ly}')
  bat = sum(1 for _, tt, _ in kq if tt == 'BẮT')
  print(f'\nĐỘT BIẾN P17: {bat}/{len(kq)} bị bắt')
  sys.exit(0 if bat == len(kq) else 1)
