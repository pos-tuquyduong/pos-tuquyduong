#!/usr/bin/env python3
"""THUE-MAU-1 — đột biến phần phép tính (có đối chứng). Chạy ở gốc kho: python3 viec/THUE-MAU-1/dot_bien.py [TÊN…]. Bài sập (không in dòng tổng) = LẠC, không tính là BẮT."""
import os, re, shutil, subprocess, sys, tempfile
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
BAI = ['cong_cu/thu_THUEMAU1.js', 'cong_cu/thu_SOTHUE1.js', 'cong_cu/thu_SOTHUE1UI.js']   # đột biến từ BV-GIO-CHOT trở đi chạy bài sổ
T, L, C, CT = 'server/thue/tinh.js', 'server/thue/duLieu.js', 'server/chimai/duLieu.js', 'server/chimai/tinh.js'
S, D, BK, TO = 'server/thue/soThue.js', 'server/thue/duong.js', 'server/routes/backup.js', 'server/thue/to.js'
HEN = 'server/thue/hen.js'
DB = [
  ('BV-CHIA-GIU-TONG', T, 'Math.floor((n * luy) / w), phan = m - truoc', 'Math.floor((n * x) / w), phan = m', r'✗ A1 '),
  ('BV-HOAN-DAU-AM', T, 'return dau * phan;', 'return phan;', r'✗ (A2|B2) '),
  ('BV-PHAN-CHUNG', T, 'tien: Number(total) - goi - ra', 'tien: 0 * Number(total) - 0 * goi - 0 * ra', r'✗ B1 '),
  ('BV-TIEN-BAN-GOI', T, 'Number(total) - goi -', 'Number(total) -', r'✗ B4 '),
  ('BV-HOAN-THEO-MON', T, 'return chia ? co.map', 'return false ? co.map', r'✗ B2 '),
  ('BV-MON-THANG-NHOM', T, '(dung(cd.mon?.[mon]) || dung(cd.nhom?.[nhom]))', '(dung(cd.nhom?.[nhom]) || dung(cd.mon?.[mon]))', r'✗ A4 '),
  ('BV-CHUNG-THEO-QUAN', T, 'mon !== CHUNG && ', 'true && ', r'✗ A5 '),
  ('BV-HAN-NOP', T, '[0, 6].includes(d.getUTCDay())', 'false', r'✗ A10 '),
  ('BV-ETAX-BO-DONG-0', T, '.filter((d) => d.tien !== 0).sort((a, b) => a.san - b.san', '.sort((a, b) => a.san - b.san', r'✗ A7 '),
  ('VS-NGHE-MAC-DINH', T, "NGHE_MAC_DINH = 'n4'", "NGHE_MAC_DINH = 'n1'", r'✗ A6 '),
  ('BV-HOAN-NGAY-HOAN', L, "SELECT h.order_id, DATE(h.luc) AS ngay", "SELECT h.order_id, DATE(o.created_at) AS ngay", r'✗ (B2|C1) '),
  ('BV-KHONG-NAP', L, "AND NOT ${sqlDonNap('pos_orders')} ", '', r'✗ B10 '),
  ('BV-SAN', L, 'san: Number(o.san) ? 1 : 0', 'san: 0', r'✗ B3 '),
  ('BV-GOI-TRA-LAI', L, " && x.loai !== 'tra_lai'", '', r'✗ (B7|B8) '),
  ('BV-GOI-THEO-HO', L, ' && (ho === null || x.ho === ho)', '', r'✗ C1 '),
  ('BV-GOI-HUY', C, "thamSo, choThue)).map", 'thamSo, false)).map', r'✗ B8 '),
  ('BV-GOI-HUY-DA-HOAN', C, 'co_hoan: !!o.huy || ', 'co_hoan: ', r'✗ B8 '),
  ('BV-GOI-THU', C, " AND ${sqlKhongThu('pos_orders')}))` : DT}", "))` : DT}", r'✗ B9 '),
  ('BV-GOI-LAY-NGAY-DON-HUY', C, '${choThue ? layTuGoiKeCaDonMuaHuy : dieuKienLayTuGoi(\'g.id\')} AND', "${dieuKienLayTuGoi('g.id')} AND", r'✗ B8a '),
  ('BV-GOI-THEO-MON', CT, "l.mon === undefined ? undefined : { mon: l.mon }", 'undefined', r'✗ B(4|5) '),
  # soát lần 2 (28.12): các vế người soát thấy SỐNG
  ('BV2-HOAN-SAN', L, "them(h.ngay, o.san, x.mon, 'hoan'", "them(h.ngay, 0, x.mon, 'hoan'", r'✗ B3b '),
]
DB_SO = [
  ('BV2-CUA-SO', D, "router.get('/so', authenticate, xem,", "router.get('/so', authenticate,", r'✗ C1b '),
  ('BV2-CUA-EXCEL', D, "router.get('/so/excel', authenticate, xem,", "router.get('/so/excel', authenticate,", r'✗ C1b '),
  ('BV2-CUA-LOAI-HINH', D, "router.get('/loai-hinh', authenticate, xem,", "router.get('/loai-hinh', authenticate,", r'✗ C1b '),
  ('BV2-NOP-GIU-ETAX', S, 'JSON.stringify({ etax: x.etax })', 'JSON.stringify({ etax: [] })', r'✗ C14 '),
  ('BV2-DOC-NOP-HO', S, 'FROM pos_thue_nop WHERE ho_id = ? AND nam', 'FROM pos_thue_nop WHERE ho_id >= ? * 0 AND nam', r'✗ H3b '),
  ('BV2-BO-NOP-HO', S, "huy_nguoi = ? WHERE ho_id = ? AND nam", "huy_nguoi = ? WHERE ho_id >= ? * 0 AND nam", r'✗ H3b '),
  ('BV2-NHIP-MO-MAY', HEN, "  chayNhip();\n  henNhip", '  henNhip', r'✗ L2 '),
  ('BV2-NHIP-DEU', HEN, 'setInterval(() => { chayNhip(); }', 'setInterval(() => { }', r'✗ L2 '),
  ('BV2-CHOT-MO-MAN', D, "xem, cua(async (req, res) => { await S.chotBu(csdl);", 'xem, cua(async (req, res) => {', r'✗ L3 '),
  ('BV2-CHOT-MO-SO', D, 'const laySo = async (req) => { await S.chotBu(csdl);', 'const laySo = async (req) => {', r'✗ L3 '),
  ('BV2-CHOT-NOP', D, "  await S.chotBu(csdl);\n  await S.kiemNop", '  await S.kiemNop', r'✗ L3 '),
  ('BV2-CHOT-DRIVE', D, "  await S.chotBu(csdl);\n  const { ds, con_nua }", '  const { ds, con_nua }', r'✗ L3 '),
  ('BV2-GHI-DO-DANG', S, 'catch (e) { await tx.rollback(); throw e; }', 'catch (e) { await tx.commit(); throw e; }', r'✗ L1 '),
  ('BV2-COT-HOAN', S, 'd[4] -= x.tien', 'd[4] += x.tien', r'✗ N3b '),
  ('BV2-DOI-MON-0-DONG', T, '}).filter((d) => d.phan.length);', '}).filter((d) => d.tien !== 0);', r'✗ S12b '),
  ('BV2-DAU-TRU-PDF', TO, "n < 0 ? '-' : ''", "''", r'✗ T4b '),
  ('BV2-DUNG-GIO-CHOT', S, 'now.slice(11) < GIO_CHOT', 'now.slice(11) <= GIO_CHOT', r'✗ S3b '),
  ('BV2-DAU-TO-DAI', TO, 'while (cDau > 6 &&', 'while (false &&', r'✗ T4c '),
  ('BV2-XEM-HO-KHAC', D, 'if (id !== dangBan && !xemKhac)', 'if (false)', r'✗ H6 '),
  ('VS2-XEM-HO-DANG-BAN', D, 'if (id !== dangBan && !xemKhac)', 'if (!xemKhac)', r'✗ (C1|H6) '),
  ('BV2-DUONG-SANG-HO-TAT', D, '(h) => xemKhac && !h.dang_dung', '(h) => !h.dang_dung', r'✗ H6 '),
  ('BV-GIO-CHOT', S, " && now.slice(11) < GIO_CHOT ? -2 : -1", ' ? -2 : -1', r'✗ S3 '),
  ('VS-GIO-CHOT-SOM', S, "now.slice(8, 10) === '01' && now.slice(11) < GIO_CHOT ? -2 : -1", '-1', r'✗ S2 '),
  ('BV-CHENH-TRU-SO', T, '[k.noi_dung.phan, -1]', '[k.noi_dung.phan, 0]', r'✗ (S3|S7|S10) '),
  ('BV-CHENH-TRU-DA-GHI', T, '.map((d) => [d.phan, -1]))]', '.map((d) => [d.phan, 0]))]', r'✗ (S10|S11|N1) '),
  ('BV-CHENH-VAO-TONG', S, 'tong: s.tong + dieu_chinh.reduce((t, d) => t + d.tien, 0)', 'tong: s.tong', r'✗ S7 '),
  ('BV-CHOT-BU-NHIEU-THANG', S, 't <= cuoi; t = congThang(t, 1)', 't <= dau; t = congThang(t, 1)', r'✗ S10 '),
  ('BV-CHOT-GHI-VAO-MANG', S, '      so0.push({ thang: t, noi_dung: x.noi_dung });\n', '', r'✗ S(10|11) '),
  ('BV-CHOT-MOT-LAN', S, "ON CONFLICT(ho_id, thang) DO NOTHING'", "ON CONFLICT(ho_id, thang) DO UPDATE SET tong = excluded.tong'", r'✗ S(14|: bài)'),
  ('BV-CHOT-XET-MOI-SO', S, 'const so0 = await docSo(csdl, ho.id), song', 'const so0 = await docSo(csdl, ho.id, congThang(dau, -12)), song', r'✗ N6 '),
  ('BV-DOC-TUNG-DOAN', S, 't = congThang(t, 1)) {   // từng', "t = '9999-01') {   // từng", r'✗ N'),
  ('BV-DONG-0-TREN-TO', S, '.filter((d) => d.tien !== 0).map((d) => ({ thang', '.map((d) => ({ thang', r'✗ S12 '),
  ('BV-SO-CUA-HO', S, "'ho_id = ? AND thang BETWEEN", "'ho_id >= ? * 0 AND thang BETWEEN", r'✗ N'),
  ('BV-LOC-HO', S, 'loc: ds.length > 1 ? h.id : null', 'loc: null', r'✗ N'),
  ('BV-MA-CO-NGAY', T, '[ho, thang, tong, n.ngay,', '[ho, thang, tong, 0,', r'✗ S6 '),
  ('BV-O-TRONG-LAY-NAY', S, '[c, v || ho[c]]', '[c, v]', r'✗ S6b '),
  ('BV-TEN-GIU-LUC-CHOT', S, '[c, v || ho[c]]', '[c, ho[c] || v]', r'✗ S6b '),
  ('BV-MA-CO-DIEU-CHINH', T, 'n.dieu_chinh.filter((d) => d.tien !== 0).map((d) => [d.thang, d.tien])', '0', r'✗ S6 '),
  ('BV-LUAT-THEO-NAM', T, 'l.tu_nam <= nam', 'true', r'✗ C8 '),
  ('BV-MOC-QUA', S, 'vuot: tong > luat.moc', 'vuot: tong >= luat.moc', r'✗ C10b '),
  ('BV-NGHE-THEO-HO', S, "SELECT loai, khoa, nghe FROM pos_thue_nghe WHERE ho_id = ?'", "SELECT loai, khoa, nghe FROM pos_thue_nghe WHERE ho_id >= ? * 0'", r'✗ N5 '),
  ('BV-NOP-GIU-SO', S, 'const etax = nop ? nop.etax : ', 'const etax = ', r'✗ C14b? '),
  ('BV-NOP-TONG-KHOP', S, '!Number.isSafeInteger(tong) || tong !== x.tong', '!Number.isSafeInteger(tong)', r'✗ C13 '),
  ('BV-NOP-DA-CHOT', S, "du = ds.every((s) => s.trang_thai === 'chot') && ", 'du = ', r'✗ S10b '),
  ('BV-NOP-DU-THANG-12', S, " && (!ds.length || ds.at(-1).thang === `${nam}-12`)", '', r'✗ S10b '),
  ('BV-NOP-NGAY', S, " || ngay_nop > now.slice(0, 10)", '', r'✗ C13 '),
  ('BV-NOP-LUAT-KHOA', S, 'tuNam <= so(x.nam)', 'tuNam < so(x.nam)', r'✗ C15 '),
  ('BV-NOP-BO-GIU-VET', S, 'AND nam = ? AND huy_luc IS NULL\', [hoId, nam]', "AND nam = ?', [hoId, nam]", r'✗ C16 '),
  ('BV-MA-LOAI-MOI', S, 'ma: n.ma ?? `m${++m}`', "ma: n.ma ?? 'n2'", r'✗ C8 '),
  ('BV-CUA-CHU', D, "router.put('/loai-hinh', authenticate, chiChu,", "router.put('/loai-hinh', authenticate,", r'✗ C1 '),
  ('BV-CUA-XEM', D, "router.get('/', authenticate, xem,", "router.get('/', authenticate,", r'✗ C1 '),
  ('BV-CUA-PIN', D, '  return !sai;', '  return true;', r'✗ C3 '),
  ('BV-KIEM-TRUOC-PIN', D, '  await S.kiemNghe(csdl, b);\n', '', r'✗ C6 '),
  ('BV-TO-MOT-TRANG', TO, 'Math.min(HANG, (DAY_BANG - DAU_BANG) / (ds.length + 3))', 'HANG', r'✗ T4 '),
  ('BV-TO-DIEU-CHINH', TO, '...so.dieu_chinh.map(', '...[].map(', r'✗ T1 '),
  ('BV-TO-CHI-HOAN', TO, 'if (!don && hoan && so === -hoan)', 'if (false)', r'✗ T2 '),
  ('BV-TO-BAN-TAM', TO, "so.trang_thai === 'chot' ? '' : '_TAM'", "''", r'✗ T3 '),
  ('BV-EXCEL-TONG', TO, "['', 'Tổng cộng', so.tong]", "['', 'Tổng cộng', String(so.tong)]", r'✗ T7 '),
  ('BV-PDF-QUYEN', D, "router.get('/so/pdf', authenticate, xem,", "router.get('/so/pdf', authenticate,", r'✗ T6 '),
  ('BV-CON-NO', S, 'nam === dangXem || await docNop(q, ho.id, nam)', 'await docNop(q, ho.id, nam)', r'✗ T8 '),
  ('BV-GOI-TRONG-SO', S, 'for (const x of kh) { const d', "for (const x of kh) if (x.loai !== 'goi') { const d", r'✗ N1 '),
  ('BV-GOI-HO-2-TRONG-SO', S, 'for (const x of kh) { const d', "for (const x of kh) if (x.loai !== 'goi' || ho.id !== 2) { const d", r'✗ N1 '),
  ('BV-HOAN-TRONG-SO', S, 'for (const x of kh) { const d', "for (const x of kh) if (x.loai !== 'hoan') { const d", r'✗ N1 '),
  ('BV-DC-GHI-KEM', S, 'if (r.changes === 1) for (const d of dieu_chinh)', 'if (false) for (const d of dieu_chinh)', r'✗ (S1|N)'),
  ('BV-SO-CHOT-TRA-THANG', S, "const s = chot ? { ...chot, trang_thai: 'chot' } : ", 'const s = ', r'✗ H5 '),
  ('BV-MA-DANG-GAN', S, '[...cu, ...dangGan].map(', '[...cu].map(', r'✗ C12b '),
  ('BV-HO-GUI-KEM', D, 'const gui = req.query.ho ?? req.body?.ho,', 'const gui = undefined,', r'✗ H(1|2|3) '),
  ('BV-NOP-KIEM-LAI', S, 'const x = await kiemNop(tx, ho, b, now);', 'const x = await namThue(tx, ho, b.nam, now);', r'✗ C14b? '),
  ('BV-LUAT-CHU', D, "router.put('/luat', authenticate, chiChu,", "router.put('/luat', authenticate,", r'✗ C5b '),
  ('BV-BO-LUAT-CHU', D, "router.delete('/luat/:nam', authenticate, chiChu,", "router.delete('/luat/:nam', authenticate,", r'✗ C5b '),
  ('BV-NOP-CHU', D, "router.post('/nop', authenticate, chiChu,", "router.post('/nop', authenticate,", r'✗ C5b '),
  ('BV-BO-NOP-CHU', D, "router.delete('/nop/:nam', authenticate, chiChu,", "router.delete('/nop/:nam', authenticate,", r'✗ C5b '),
  ('BV-LUAT-PIN', D, "  await S.kiemLuat(csdl, b);\n  if (!(await quaPin(req, res))) return;", '  await S.kiemLuat(csdl, b);', r'✗ C5b '),
  ('BV-BO-LUAT-PIN', D, "chiChu, cua(async (req, res) => {\n  if (!(await quaPin(req, res))) return;\n  await nk.ghi(req, { cua: 'thue_luat'", "chiChu, cua(async (req, res) => {\n  await nk.ghi(req, { cua: 'thue_luat'", r'✗ C5b '),
  ('BV-NOP-PIN', D, "  await S.kiemNop(csdl, ho, b);\n  if (!(await quaPin(req, res))) return;", '  await S.kiemNop(csdl, ho, b);', r'✗ C5b '),
  ('BV-BO-NOP-PIN', D, "  const ho = await hoCua(req);\n  if (!(await quaPin(req, res))) return;", '  const ho = await hoCua(req);', r'✗ C5b '),
  ('BV-DRIVE-LUOT-RIENG', D, 'chanLuot(`thue:${req.ip}`)', 'chanLuot(req.ip)', r'✗ D5 '),
  ('BV-DRIVE-KHOA', D, '!m || !(await khoaTuDong.khoaDung(m[1]))', '!m', r'✗ D3 '),
  ('BV-DRIVE-CON-NUA', S, 'con_nua: r.length > n', 'con_nua: false', r'✗ D1 '),
  ('BV-DRIVE-TRAN', D, 'if (khoaTuDong.chanLuot(`thue:${req.ip}`)) return', 'if (false) return', r'✗ D4 '),
  ('BV-KHONG-DE-MAY-BAN', BK, "'pos_thue_so', 'pos_thue_so_dc', 'pos_thue_nop',   // THUE", "// THUE", r'✗ K2 '),
]
CH, ET, SD, LH = ('client/src/pages/Thue/' + x for x in ('chung.js', 'Etax.jsx', 'SoDoanhThu.jsx', 'LoaiHinh.jsx'))
DB_MAN = [
  ('MAN-DAU-THEO-SO', CH, 'daGo[khoaSo(x)] === x.tien);', 'khoaSo(x) in daGo);', r'✗ E'),
  ('MAN-DAU-HIEN-THEO-SO', ET, 'roi = daGo[k] === x.tien', 'roi = k in daGo', r'✗ E9 '),
  ('MAN-DAU-THEO-HO', CH, 'thue_da_go:${d.ho.id}:', 'thue_da_go:', r'✗ E10 '),
  ('MAN-DU-DAU', CH, "if (!daGoDu(d, daGo)) return 'Đánh dấu đủ các số ở trên trước';", '', r'✗ E6 '),
  ('MAN-TONG-KHOP', CH, "tongGo === d.tong ? ''", "true ? ''", r'✗ E7 '),
  ('MAN-CHEP-SO-TRAN', ET, 'writeText(String(n))', 'writeText(so(n))', r'✗ E5 '),
  ('MAN-NOP-CHU-QUAN', ET, '{chuQuan && <div className="thue-buoc thue-hang">', '{<div className="thue-buoc thue-hang">', r'✗ E13 '),
  ('MAN-SO-AM', ET, 'x.tien < 0) &&', 'false) &&', r'✗ E16 '),
  ('MAN-HO-TAT', 'client/src/pages/Thue/Thue.jsx', 'thueApi.nam(nam, hoXem)', 'thueApi.nam(nam)', r'✗ E'),
  ('MAN-HO-GUI-KEM', LH, 'ho: d.ho.id, nam: d.nam, pin', 'nam: d.nam, pin', r'✗ L2 '),
  ('MAN-VUOT-MOC', ET, '{d.vuot ? <p', '{false ? <p', r'✗ E14 '),
  ('MAN-TIM-NGAY', SD, "k.ngay ? String(k.ngay).padStart(2, '0') : ''", "''", r'✗ S2 '),
  ('MAN-IN', SD, 'window.print();', '', r'✗ S6 '),
  ('MAN-THEO-NHOM', LH, 'nghe: e.target.value || null', 'nghe: e.target.value', r'✗ L3 '),
  ('MAN-CHIA-LAI', LH, 'tổng không đổi\'); daDoi(); }', "tổng không đổi'); }", r'✗ L2 '),
  ('MAN-LUAT-NAM', LH, 'if (n < namDau) {', 'if (false) {', r'✗ L4 '),
  ('MAN-QUAN-LY-KHOA', LH, 'disabled={!chuQuan}', 'disabled={false}', r'✗ L7 '),
]
def chay(ten=None, tep=None, a=None, b=None, bai=0):
  tmp = tempfile.mkdtemp(prefix='db_thue_')
  try:
    for d in ('server', 'cong_cu', 'client/src'): shutil.copytree(os.path.join(GOC, d), os.path.join(tmp, d), symlinks=False)
    os.symlink(os.path.realpath(os.path.join(GOC, 'node_modules')), os.path.join(tmp, 'node_modules')); os.symlink(os.path.realpath(os.path.join(GOC, 'client', 'node_modules')), os.path.join(tmp, 'client', 'node_modules')); shutil.copy(os.path.join(GOC, 'package.json'), tmp)
    if tep:
      p = os.path.realpath(os.path.join(tmp, tep)); assert p.startswith(os.path.realpath(tmp))
      s = open(p, encoding='utf8').read()
      if s.count(a) != 1: return 'HỎNG', f'neo khớp {s.count(a)} lần'
      open(p, 'w', encoding='utf8').write(s.replace(a, b))
    r = subprocess.run(['node', BAI[bai], '--hat', '20261228'], cwd=tmp, capture_output=True, text=True, timeout=200)
    ra = r.stdout
    if not re.search(r'\d+ đạt · \d+ hỏng', ra): return 'LẠC', 'bài sập'
    return ('XANH' if r.returncode == 0 else 'ĐỎ'), ra
  finally: shutil.rmtree(tmp, ignore_errors=True)
if __name__ == '__main__':
  for i in (0, 1, 2):
    tt, _ = chay(bai=i); print('ĐỐI CHỨNG', BAI[i], tt)
    if tt != 'XANH': sys.exit(1)
  chon, xau = sys.argv[1:], 0
  for ten, tep, a, b, mau, bai in [(*x, 0) for x in DB] + [(*x, 1) for x in DB_SO] + [(*x, 2) for x in DB_MAN]:
    if chon and ten not in chon: continue
    tt, ra = chay(ten, tep, a, b, bai); bat = tt == 'ĐỎ' and any(re.search(mau, l) for l in ra.splitlines())
    xau += not bat; print('BẮT ' if bat else tt if tt != 'XANH' else 'SỐNG', ten, '' if bat else ra[:80] if tt in ('HỎNG', 'LẠC') else [l[:60] for l in ra.splitlines() if '✗' in l][:3])
  print('TỔNG', 'BẮT HẾT' if not xau else f'{xau} chưa bắt'); sys.exit(1 if xau else 0)
