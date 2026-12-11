#!/usr/bin/env python3
"""THONG-BAO-KM-2 bước 3–4 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/THONG-BAO-KM-2/dot_bien.py [tên...]      (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/THONG-BAO-KM-2/dot_bien.py --liet-ke      (chỉ in danh sách)

Khuôn viec/THONG-BAO-KM-1/dot_bien.py: chép server/ + client/src ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink; đích ghi kiểm realpath
nằm trong thư mục tạm, K5), thay chuỗi (mỗi chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy cong_cu/thu_THONGBAOKM2.js
`--may-chu <bản sao>/server --src <bản sao>/client/src`. BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập / đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG.
Không đụng server/ thật.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
TB = 'server/thong_bao/'
GUI, NK, TI, DL, DG, MO = TB + 'gui.js', TB + 'nhomKhach.js', TB + 'tinh.js', TB + 'duLieu.js', TB + 'duong.js', TB + 'mo.js'
MSS, LI, LMM, LLG, LGV = TB + 'maSanSale.js', TB + 'luat/index.js', TB + 'luat/monMoi.js', TB + 'luat/lauChuaGhe.js', TB + 'luat/gioVang.js'
N085, DC, KH, XTK = 'server/nang_cap/085_thong_bao_km_2.js', 'server/routes/discount-codes.js', 'server/routes/kh/index.js', 'server/utils/xoaTaiKhoan.js'
UTI, UIX, UMG = 'client/src/pages/ThongBaoKhach/tinh.js', 'client/src/pages/ThongBaoKhach/index.jsx', 'client/src/pages/DiscountCodes.jsx'
SOAN, BK = 'client/src/pages/ThongBaoKhach/SoanTin.jsx', 'server/routes/backup.js'

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── báo cáo tin (bước 3) ──
  ('VS-PHAN-TRAM-TRAN', [(TI, 'Math.min(100, Math.round((moDay * 100) / ok))', 'Math.round((moDay * 100) / ok)', 1)], r'✗ R3 '),
  ('VS-PHAN-TRAM-LAM-TRON', [(TI, 'Math.min(100, Math.round((moDay * 100) / ok))', 'Math.min(100, Math.floor((moDay * 100) / ok))', 1)], r'✗ R3 '),
  ('VS-BC-MO-CHIA-HOP', [(DL, "const moDay = tong(m, (r) => r.tu === 'day');", 'const moDay = tong(m, () => true);', 1)], r'✗ R1b '),
  ('BV-BC-TIN-THU', [(DL, "FROM tb_km_tin WHERE id = ? AND trang_thai <> 'thu'`, [id]);", 'FROM tb_km_tin WHERE id = ?`, [id]);', 1)], r'✗ R2 '),
  # ── gợi ý hôm nay (luat/) ──
  ('BV-GOI-Y-DA-BAO', [(LMM, " && !da.has(`mon:${p.unique_id}`)", '', 1)], r'✗ G1d '),
  ('VS-GOI-Y-TIN-HUY', [(LMM, "trang_thai IN ('dang_gui', 'xong')", "trang_thai <> 'thu'", 1)], r'✗ G1c '),
  ('BV-GOI-Y-MON-MOI', [(LMM, 'hienTrenApp(p) && nc.laMoi(p.created_at) &&', 'hienTrenApp(p) &&', 1)], r'✗ G1b '),
  ('BV-GOI-Y-KHONG-KHACH', [(LLG, 'if (!d || !d.so_khach) return [];', 'if (!d) return [];', 1)], r'✗ G2a '),
  # ── nhóm khách mới ──
  ('VS-MOI-30-BIEN', [(NK, "REPLACE(c.created_at, ' ', 'T') >= ?", "REPLACE(c.created_at, ' ', 'T') > ?", 1)], r'✗ N1 '),
  ('VS-MOI-30-GIO-CU', [(NK, "REPLACE(c.created_at, ' ', 'T') >= ?", 'c.created_at >= ?', 1)], r'✗ N1 '),
  ('VS-SINH-NHAT-NGAY', [(NK, 'substr(c.ngay_sinh, 6, 2) = ?', 'substr(c.ngay_sinh, 9, 2) = ?', 1)], r'✗ N2 '),
  ('BV-NHOM-KHONG-SO', [(NK, '((so === undefined) !== !!n.khongSo)', "((so === undefined) !== (ma === 'tat_ca'))", 1)], r'✗ N1 '),
  # ── Giờ vàng tự gửi (B10) ──
  ('BV-GIO-VANG-DANG-CHAY', [(LGV, 'if (!bat || !f.is_flash_now) return null;', 'if (!bat) return null;', 1)], r'✗ V3 '),
  ('VS-GIO-VANG-KHOA-CO-DINH', [(LGV, 'khoa: `gio_vang:${khung.mo}`', "khoa: 'gio_vang'", 1)], r'✗ V4b '),
  ('BV-KHOA-TU-DONG', [(LI, 'nd.hanMo, g.gui_cho, luc, luc, g.khoa]);', 'nd.hanMo, g.gui_cho, luc, luc, null]);', 1)], r'✗ V2 '),
  ('BV-UNIQUE-TU-DONG', [(N085, "  await tx.run('CREATE UNIQUE INDEX IF NOT EXISTS idx_tb_km_tin_tu_dong ON tb_km_tin(tu_dong)');\n", '', 1)], r'✗ V2 '),
  ('BV-LUAT-TAT', [(LI, 'const g = luat.bat ? await l.tinCanGui(csdl, luc) : null;', 'const g = await l.tinCanGui(csdl, luc);', 1)], r'✗ V4a '),
  ('BV-CONG-TAC-TU-DONG', [(GUI, '    if (cd.bat) await luat.chayTuDong(csdl, luc);', '    await luat.chayTuDong(csdl, luc);', 1)], r'✗ V5 '),
  ('BV-TU-DONG-YEN-DOI', [(GUI, '  if (yen && !t.tu_dong) {', '  if (yen) {', 1)], r'✗ V6 '),
  ('VS-TU-DONG-YEN-TRAN', [(GUI, '[t.id, luc, yen ? 0 : cd.toi_da_ngay, ...c.ts]', '[t.id, luc, cd.toi_da_ngay, ...c.ts]', 1)], r'✗ V6 '),
  ('VS-GUI-TIN-THU-TU', [(GUI, '    if (!n) break;   // hết dòng chờ', '    if (tinh.trongGioYen(bay, cd)) return;\n    if (!n) break;   // hết dòng chờ', 1)], r'✗ V6 '),
  ('VS-GIO-VANG-DONG-HO', [(KH, '  const f = await readFlashState(query, gio);', '  const f = await readFlashState(query, getNow);', 1)], r'✗ V(1a|3) '),
  ('VS-LUAT-DAI-41', [(LI, 'tinh.kiemChu(tinh.dienThe(moi[truong], l.theMau), H.GIOI_HAN[truong])', 'tinh.kiemChu(tinh.dienThe(moi[truong], l.theMau), H.GIOI_HAN[truong] + 1)', 1)], r'✗ V8a '),
  ('BV-LUAT-THE-LA', [(LI, '    if (la.length) return', '    if (false) return', 1)], r'✗ V8a '),
  ('BV-LUAT-VAI', [(DG, "  if (!H.VAI_SUA_TIN.includes(req.user.role)) return res.status(403).json({ error: 'Sửa tin tự động",
                   "  if (false) return res.status(403).json({ error: 'Sửa tin tự động", 1)], r'✗ V8c '),
  # ── mã săn sale (bước 4) ──
  ('BV-SAN-HIEN-APP', [(MSS, 'd.is_active = 1 AND d.hien_app = 1 AND NOT', 'd.is_active = 1 AND NOT', 1)], r'✗ M2 '),
  ('BV-SAN-DANG-BAT', [(MSS, 'd.is_active = 1 AND d.hien_app = 1 AND NOT', 'd.hien_app = 1 AND NOT', 1)], r'✗ M2 '),
  ('BV-SAN-VOUCHER', [(MSS, '(d.chinh_chu = 1 OR EXISTS (SELECT 1 FROM pos_voucher_grants g WHERE UPPER(g.code) = UPPER(d.code))', '(d.chinh_chu = 1 OR 0', 1)], r'✗ M2 '),
  ('BV-SAN-BILL', [(MSS, '  OR EXISTS (SELECT 1 FROM pos_signup_codes s WHERE UPPER(s.code) = UPPER(d.code)))', '  OR 0)', 1)], r'✗ M2 '),
  ('BV-SAN-CHINH-CHU', [(MSS, '(d.chinh_chu = 1 OR EXISTS', '(0 OR EXISTS', 1)], r'✗ M2 '),
  ('VS-SAN-NGAY-BIEN', [(MSS, "d.valid_to = '' OR d.valid_to >= ?)", "d.valid_to = '' OR d.valid_to > ?)", 1)], r'✗ M3 '),
  ('BV-SAN-CHUA-TOI', [(MSS, "d.valid_from = '' OR d.valid_from <= ?)", "d.valid_from = '' OR ? <> '')", 1)], r'✗ M2 '),
  ('BV-SAN-HET-LUOT', [(MSS, '\n  AND (COALESCE(d.usage_limit, 0) <= 0 OR COALESCE(d.used_count, 0) < d.usage_limit)`;', '`;', 1)], r'✗ M2 '),
  ('VS-SAN-CON-LUOT', [(MSS, 'Math.max(0, Number(d.usage_limit) - Number(d.used_count || 0))', 'Number(d.usage_limit)', 1)], r'✗ M1b '),
  ('VS-SAN-MO-TA-HSD', [(MSS, ".replace(/ · HSD .*$/, '')", '', 1)], r'✗ M1b '),
  ('BV-SAN-LOC-KY-TU', [(MSS, 'return ds.filter((d) => MAU_MA.test(d.code)).map(', 'return ds.map(', 1)], r'✗ M2 '),
  ('BV-SAN-TRAN-LUOT', [(KH, "    if (!giuLuotMenu(req.ip || '')) return bao(res, 'QUA_NHIEU_LAN');\n    return res.json({ success: true, data: await maSanSale.dsMa({ query }) });",
                        '    return res.json({ success: true, data: await maSanSale.dsMa({ query }) });', 1)], r'✗ M7 '),
  ('BV-HIEN-APP-KY-TU', [(MSS, "  if (!MAU_MA.test(c)) return 'MA_KY_TU_LA';\n", '', 1)], r'✗ M4d '),
  ('BV-HIEN-APP-POST', [(DC, '    const loiApp = hien_app ? await kiemHienApp(code) : null;', '    const loiApp = null;', 1)], r'✗ M4(a|d) '),
  ('BV-HIEN-APP-PUT', [(DC, '    const loiApp = hien_app || (hienMoi && maMoi !== existing.code) ? await kiemHienApp(maMoi, existing.chinh_chu) : null;', '    const loiApp = null;', 1)], r'✗ M4a '),
  ('BV-HIEN-APP-DOI-CHU', [(DC, 'hien_app || (hienMoi && maMoi !== existing.code) ?', 'hien_app ?', 1)], r'✗ M4e '),
  ('VS-HIEN-APP-CHINH-CHU-SUA', [(DC, 'await kiemHienApp(maMoi, existing.chinh_chu)', 'await kiemHienApp(maMoi)', 1)], r'✗ M4e '),
  ('VS-PUT-BO-HIEN-APP', [(DC, ': Number(existing.hien_app) || 0;', ': 0;', 1)], r'✗ M4b '),
  ('BV-POST-LUU-HIEN-APP', [(DC, '      getNow(),\n      hien_app ? 1 : 0\n    ]);', '      getNow(),\n      0\n    ]);', 1)], r'✗ M1a '),
  ('BV-MO-MA', [(MO, "  if (loai === 'ma') {", "  if (loai === 'ma' && false) {", 1)], r'✗ M5a '),
  ('VS-MO-MA-HAN', [(MO, 'het_han: m.het_han ? `${m.het_han}T23:59:59` : null', 'het_han: null', 1)], r'✗ M5a '),
  # ── B11 xoá tài khoản ──
  ('BV-XOA-HOP-TIN', [(XTK, "for (const goc of ['tb_thiet_bi', 'tb_km_nhan']) {", "for (const goc of ['tb_thiet_bi']) {", 1)], r'✗ X1 '),
  # ── màn quầy ──
  ('BV-UI-HIEN-APP', [(UMG, '        hien_app: formData.hien_app   //', '        //', 1)], r'✗ U2 '),
  ('BV-UI-TACH-MA', [(UTI, "  if (s.startsWith('ma:')) return { kieu: 'ma', ma: s.slice(3) };\n", '', 1)], r'✗ U3 '),
  ('BV-UI-BAO-CAO', [(UIX, 'api.get(`/thong-bao/tin/${id}/bao-cao`)', 'api.get(`/thong-bao/tin/${id}`)', 1)], r'✗ U1 '),
  # ── vòng sửa 1 (soát lần 1) ──
  ('BV-VOUCHER-DOI-TEN', [(DC, "      if (await queryOne('SELECT id FROM pos_voucher_grants WHERE UPPER(code) = UPPER(?)', [existing.code])) {",
    '      if (false) {', 1)], r'✗ M4f '),
  ('VS-VOUCHER-DOI-TEN-KHACH-MOI', [(DC, "      if (await queryOne('SELECT id FROM pos_voucher_grants WHERE UPPER(code) = UPPER(?)', [existing.code])) {",
    "      if (await queryOne(\"SELECT id FROM pos_voucher_grants WHERE nguon = 'khach_moi' AND UPPER(code) = UPPER(?)\", [existing.code])) {", 1)], r'✗ M4f '),
  ('BV-THAY-MA-CU', [(UTI, '  if (!cu || cu === moi) return s;', '  return s;', 1)], r'✗ U4 '),
  ('VS-THAY-MA-NGUYEN-CHU', [(UTI, "  return s.replace(new RegExp('(^|[^A-Za-z0-9_-])' + thoat + '(?![A-Za-z0-9_-])', 'g'), (m, dau) => dau + moi);",
    '  return s.split(thoat).join(moi);', 1)], r'✗ U4 '),
  ('BV-SOAN-THAY-MA', [(UTI, 'tieu_de: thayMa(f.tieu_de, cu, ma)', "tieu_de: f.tieu_de.split('{ma}').join(ma)", 1)], r'✗ U5 '),
  ('BV-SAO-LUU-LUAT', [(BK, "'tb_km_mo', 'tb_km_dong_y', 'tb_km_luat'];", "'tb_km_mo', 'tb_km_dong_y'];", 1)], r'✗ S2 '),
  ('BV-SAO-LUU-XUAT', [(BK, "  { name: 'tb_km_luat', label: 'App - Tin tự động', key: 'ma' },", '', 1)], r'✗ S1 '),
  # ── vòng sửa 2 (soát lần 2) ──
  ('BV-MA-TRONG-CHU', [(DL, "  if (ma && !tinh.coMaTrongChu(`${tieuDe} ${noiDung}`, ma))", '  if (false)', 1)], r'✗ M5d '),
  ('VS-MA-TRONG-CHU-CHUA', [(TI, "new RegExp(`(^|[^A-Z0-9_-])${String(ma).toUpperCase()}(?![A-Z0-9_-])`)", 'new RegExp(String(ma).toUpperCase())', 1)], r'✗ M5d '),
  ('VS-MA-TRONG-CHU-HOA', [(TI, ".test(String(chu || '').toUpperCase());", ".test(String(chu || ''));", 1)], r'✗ M5d '),
  ('VS-VOUCHER-HOA-THUONG', [(DC, '    if (code && code.trim().toUpperCase() !== String(existing.code).toUpperCase()) {',
    '    if (code && code.trim().toUpperCase() !== existing.code) {', 1)], r'✗ M4g '),
  ('VS-SOAN-CU-RONG', [(UTI, "  const cu = m.kieu === 'ma' ? m.ma : '';", "  const cu = '';", 1)], r'✗ U5 '),
  ('BV-CHON-MA-RONG', [(UTI, "  if (!ma) return { ...f, mo: 'ma:' };\n", '', 1)], r'✗ U5 '),
  ('BV-UI-THIEU-MA', [(UTI, "  if (m.kieu !== 'ma' || !m.ma) return false;", '  return false;', 1)], r'✗ U5 '),
  ('BV-UI-CHAN-THIEU-MA', [(SOAN, ' && !moThieuMa(mo) && !thieuMaTrongChu(f);', ' && !moThieuMa(mo);', 1)], r'✗ U5 '),
  # ── vòng sửa 4 (soát lần 3 — đột biến người soát S3-*) ──
  ('VS-MA-BIEN-TRAI-MAY', [(TI, "new RegExp(`(^|[^A-Z0-9_-])${String(ma).toUpperCase()}", "new RegExp(`()${String(ma).toUpperCase()}", 1)], r'✗ (M5e|U6) '),
  ('VS-MA-BIEN-TRAI-MAN', [(UTI, "new RegExp(`(^|[^A-Z0-9_-])${m.ma.toUpperCase()}", "new RegExp(`()${m.ma.toUpperCase()}", 1)], r'✗ U6 '),
  ('VS-MA-GACH-LA-BIEN-MAY', [(TI, "new RegExp(`(^|[^A-Z0-9_-])${String(ma).toUpperCase()}(?![A-Z0-9_-])`)",
    "new RegExp(`(^|[^A-Z0-9])${String(ma).toUpperCase()}(?![A-Z0-9])`)", 1)], r'✗ (M5e|U6) '),
  ('VS-MA-GACH-LA-BIEN-MAN', [(UTI, "new RegExp(`(^|[^A-Z0-9_-])${m.ma.toUpperCase()}(?![A-Z0-9_-])`)",
    "new RegExp(`(^|[^A-Z0-9])${m.ma.toUpperCase()}(?![A-Z0-9])`)", 1)], r'✗ U6 '),
  ('VS-MA-CHI-NOI-DUNG-MAY', [(DL, "tinh.coMaTrongChu(`${tieuDe} ${noiDung}`, ma)", "tinh.coMaTrongChu(`${noiDung}`, ma)", 1)], r'✗ M5e '),
  ('VS-MA-CHI-NOI-DUNG-MAN', [(UTI, ".test(`${f.tieu_de || ''} ${f.noi_dung || ''}`.toUpperCase())", ".test(`${f.noi_dung || ''}`.toUpperCase())", 1)], r'✗ U6 '),
]
BAI = 'thu_THONGBAOKM2.js'


def ban_sao(thay):
  """Chép server/ + client/src ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_thongbaokm2_')
  shutil.copytree(os.path.join(GOC, 'server'), os.path.join(tmp, 'server'), ignore=shutil.ignore_patterns('node_modules'))
  os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules'))
  shutil.copytree(os.path.join(GOC, 'client', 'src'), os.path.join(tmp, 'client', 'src'))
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
  with ThreadPoolExecutor(max_workers=4) as ex:
    kq = list(ex.map(lambda d: chay(*d), lam))
  for t, tt, ly in kq: print(f'  {tt:5} {t:28} {ly}')
  bat = sum(1 for _, tt, _ in kq if tt == 'BẮT')
  print(f'\nĐỘT BIẾN THONG-BAO-KM-2: {bat}/{len(kq)} bị bắt')
  sys.exit(0 if bat == len(kq) else 1)
