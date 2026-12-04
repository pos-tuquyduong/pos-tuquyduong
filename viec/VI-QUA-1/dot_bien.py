#!/usr/bin/env python3
"""VI-QUA-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/VI-QUA-1/dot_bien.py [tên...]      (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/VI-QUA-1/dot_bien.py --liet-ke      (chỉ in danh sách)
    python3 viec/VI-QUA-1/dot_bien.py --help

Khuôn viec/VOUCHER-2/dot_bien.py: chép server/ + cong_cu/gia_lap/ ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink; thu_VIQUA1.js nạp
bat_bien.js từ <may-chu>/../cong_cu/gia_lap), thay chuỗi (mỗi chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy bài của đột biến
với `--may-chu <bản sao>/server`. BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG.
Không đụng server/ thật.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
W, VK, O = 'server/routes/wallets.js', 'server/utils/viKhach.js', 'server/routes/orders.js'
Q, DT, DS = 'server/utils/quaChaoMung.js', 'server/utils/diemThat.js', 'server/utils/doiSoat.js'
ST, MK, KM = 'server/routes/settings.js', 'server/utils/maKhach.js', 'server/utils/khachMoi.js'
KH, SC, BK = 'server/routes/kh/index.js', 'server/routes/signup-codes.js', 'server/routes/backup.js'
N61, LS = 'server/nang_cap/061_qua_chao_mung.js', 'server/utils/lichSuVi.js'
BB = 'cong_cu/gia_lap/bat_bien.js'

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗, bài)
DOT_BIEN = [
  # ── wallets.js ghiVi: chia ngăn quà ──
  ('VS-QUA-SAU', [(W, 'soTien < 0 ? -(khoaQua ? 0 : Math.min(quaVi, -soTien))',
                   'soTien < 0 ? -(khoaQua ? 0 : Math.max(0, Math.min(quaVi, -soTien - (truoc - quaVi))))', 1)], r'✗ B2a ', 'VIQUA1'),
  ('VS-KHOA-QUA-CHI-GOI', [(W, "soTien < 0 && (loai !== 'purchase' || khongQua) ? quaVi : 0", 'soTien < 0 && khongQua ? quaVi : 0', 1)], r'✗ B6a ', 'VIQUA1'),
  ('VS-KHONG-AM-CO-QUA', [(W, 'if (khongAm && sau - giu - khoaQua < 0)', 'if (khongAm && sau - giu < 0)', 1)], r'✗ B6a ', 'VIQUA1'),
  ('VS-HOAN-TRAN', [(W, 'Math.min(await thuongKhiHoan(tx, phone, orderId, soTien), soTien - phanQua)', 'await thuongKhiHoan(tx, phone, orderId, soTien)', 1)],
   r'✗ B4d ', 'VIQUA1'),
  ('VS-HOAN-QUA-NGAN-THUONG', [(W, "phanKhiHoan(tx, phone, orderId, soTien, 'qua')", "phanKhiHoan(tx, phone, orderId, soTien, 'thuong')", 1)], r'✗ B4a ', 'VIQUA1'),
  ('BV-HOAN-QUA', [(W, "await phanKhiHoan(tx, phone, orderId, soTien, 'qua')", '0', 1)], r'✗ B4[ab] ', 'VIQUA1'),
  ('BV-HET-HAN-DAU-GHI', [(W, "  if (loai !== 'qua_het_han') await chotQuaHetHan(tx, phone, luc);", '', 1)], r'✗ B1e ', 'VIQUA1'),
  ('BV-HET-HAN-CUOI-GHI', [(W, '  if (phanQua > 0 && qua == null) await chotQuaHetHan(tx, phone, luc);', '', 1)], r'✗ B4c ', 'VIQUA1'),
  ('BV-HET-HAN-DOC', [(W, '    await chotQuaHetHanVi(phone);   // VI-QUA-1 (B1)', '    // VI-QUA-1 (B1)', 1)], r'✗ B1b ', 'VIQUA1'),
  ('BV-KHA-DUNG', [(W, 'khongQua || !quaConHan(w, luc) ? Number(w?.qua || 0) : 0', 'khongQua ? Number(w?.qua || 0) : 0', 1)], r'✗ B1a ', 'VIQUA1'),
  ('BV-DOI-SOAT-QUA', [(W, 'const quaSum = Number(row?.qua_sum || 0);', 'const quaSum = 0;', 1)], r'✗ C1c ', 'VIQUA1'),
  # ── viKhach.js ──
  ('VS-QUA-HAN-LE', [(VK, 'String(w.qua_het_han) > String(luc)', 'String(w.qua_het_han) >= String(luc)', 1)], r'✗ B1a ', 'VIQUA1'),
  ('VS-GOI-QUA', [(VK, 'don.package_buy || don.membership_buy || don.goi_nap_id != null', 'don.membership_buy || don.goi_nap_id != null', 1)], r'✗ B3a ', 'VIQUA1'),
  # ── orders.js: đơn gói không dùng quà (hai lớp: kiểm trước + ghiVi khongQua — gỡ CẢ HAI mới lọt; từng lớp riêng xem trang_thai.md) ──
  ('BV-GOI-QUA-HAI-LOP', [(O, 'const khongQuaDon = donKhongDungQua({ package_buy, membership_buy, goi_nap_id });',
                           'const khongQuaDon = false;', 1)], r'✗ B3a ', 'VIQUA1'),
  ('BV-QUA-DON-CONG', [(O, '        quaDon -= r.qua || 0;', '', 1)], r'✗ B2b ', 'VIQUA1'),
  ('BV-QUA-DON-GHI', [(O, 'customer_package_id || null, tienHangDiemDon, giamShip, quaDon,', 'customer_package_id || null, tienHangDiemDon, giamShip, 0,', 1)],
   r'✗ B2b ', 'VIQUA1'),
  # ── điểm (B5) ──
  ('VS-DIEM-QUA', [(DT, "- (Number(dong.qua_amount) || 0);", ';', 1)], r'✗ B5a ', 'VIQUA1'),
  ('VS-DIEM-HOAN-QUA', [(DT, 'SUM(amount - qua), 0) AS n', 'SUM(amount), 0) AS n', 1),
                         (DT, "THEN amount - qua ELSE 0 END", "THEN amount ELSE 0 END", 1)], r'✗ B5b ', 'VIQUA1'),
  ('BV-DIEM-BILL', [(SC, 'tien_hang_diem, qua_amount FROM pos_orders', 'tien_hang_diem FROM pos_orders', 1)], r'✗ B5d ', 'VIQUA1'),
  # ── phát quà (A2) ──
  ('BV-PHAT', [(MK, '      if (!t.trung) await phatQua(tx, sdt, now);', '', 1)], r'✗ A2a ', 'VIQUA1'),
  ('BV-PHAT-TRUNG', [(MK, 'if (!t.trung) await phatQua(', 'if (t.khach) await phatQua(', 1)], r'✗ A2i ', 'VIQUA1'),   # soát vòng 2: đưa ĐÚNG lỗi cũ trở lại
  ('BV-KHACH-DA-MUA', [(Q, 'if (!cd.bat || await coDonChuaHuy(sdt, null, tx)) return 0;', 'if (!cd.bat) return 0;', 1)], r'✗ A2b ', 'VIQUA1'),
  ('VS-DON-HUY-TINH', [(KM, " AND status IS NOT 'cancelled' LIMIT 1", ' LIMIT 1', 1)], r'✗ A2c ', 'VIQUA1'),
  ('VS-DAU-CHANGES', [(Q, '  if (chiem.changes !== 1) return 0;\n', '', 1)], r'✗ A2[ef] ', 'VIQUA1'),
  ('BV-TAT', [(Q, "return { bat: (await doc(KHOA.bat)) === '1' && !!soTien && !!soNgay, soTien, soNgay };",
               'return { bat: !!soTien && !!soNgay, soTien, soNgay };', 1)], r'✗ A2h ', 'VIQUA1'),
  ('VS-HAN-NGAY', [(Q, 'addDaysToDateString(luc.slice(0, 10), cd.soNgay)', 'addDaysToDateString(luc.slice(0, 10), cd.soNgay + 1)', 1)], r'✗ A2a ', 'VIQUA1'),
  # ── cài đặt (A1) ──
  ('BV-CAI-DAT-OWNER', [(ST, "if (req.user.role !== 'owner') return res.status(403).json({ success: false, error: 'Chỉ chủ quán đổi quà chào mừng'",
                         "if (false) return res.status(403).json({ success: false, error: 'Chỉ chủ quán đổi quà chào mừng'", 1)], r'✗ A1c ', 'VIQUA1'),
  ('BV-CAI-DAT-BAT-THIEU', [(ST, "\n        || (String(await sau(KHOA_QUA.bat)) === '1' && !(soDuong(await sau(KHOA_QUA.soTien)) && soDuong(await sau(KHOA_QUA.soNgay))));",
                             ';', 1)], r'✗ A1[bd] ', 'VIQUA1'),
  # ── sổ sách (C1) ──
  ('VS-DOANH-THU', [(DS, 'doanh_thu_that: tongBan - daDung - quaDung', 'doanh_thu_that: tongBan - daDung', 1)], r'✗ C1a ', 'VIQUA1'),
  ('VS-SO-SACH-HET', [(DS, 'const tong = so(giu[0].tong) - het, th = so(giu[0].thuong), qua = so(giu[0].qua) - het;',
                       'const tong = so(giu[0].tong), th = so(giu[0].thuong), qua = so(giu[0].qua);', 1)], r'✗ C1b ', 'VIQUA1'),
  ('VS-SO-SACH-KY-CU', [(DS, "chiDoc(`SELECT COALESCE(SUM(t.qua), 0) AS n FROM pos_balance_transactions t JOIN pos_wallets w ON w.phone = t.customer_phone\n"
                              "      WHERE ${sqlQuaHetHan('w.')} AND t.qua <> 0 AND t.type IN (${loai.map(() => '?').join(', ')}) AND DATE(t.created_at) <= ?`, [mocHet, ...loai, den]),",
                         "chiDoc('SELECT COALESCE(SUM(qua), 0) AS n FROM pos_wallets WHERE qua > 0 AND qua_het_han <= ?', [mocHet]),", 1)], r'✗ C1e ', 'VIQUA1'),
  # ── soát vòng 2: mốc kỳ cũ (số tuyệt đối), hạn NULL, đối soát toàn bộ đếm ngăn quà ──
  ('VS-MOC-KY-CU-KHONG-BOT', [(DS, "const mocHet = [den + 'T23:59:59', getNow()].sort()[0];",
                               "const mocHet = den === getNow().slice(0, 10) ? getNow() : '0000';", 1)], r'✗ C1f ', 'VIQUA1'),
  ('VS-MOC-BO-DEN', [(DS, "const mocHet = [den + 'T23:59:59', getNow()].sort()[0];", 'const mocHet = getNow();', 1)], r'✗ C1g ', 'VIQUA1'),
  ('VS-HAN-NULL', [(VK, '(${b}qua_het_han IS NULL OR ${b}qua_het_han <= ?)', '(${b}qua_het_han <= ?)', 1)], r'✗ C1h ', 'VIQUA1'),
  ('BV-DEM-DOI-SOAT-QUA', [(W, ' || r.qua_before !== r.qua_after).length', ').length', 1)], r'✗ C1i ', 'VIQUA1'),
  # ── soát vòng 3 → vòng sửa 4: đường điểm mã bill, bất biến I4 / I8, từng vế cài đặt, chốt hết hạn ở /vi và /toi ──
  ('BV-DIEM-MA-BILL-QUA', [(SC, 'tienDiem: tienTinhDiem(don)', 'tienDiem: tienTinhDiem({ ...don, qua_amount: 0 })', 1)], r'✗ B5d ', 'VIQUA1'),
  ('BV-BB-I8-QUA', [(BB, ' - so(r.qua);   // VI-QUA-1', ';   // VI-QUA-1', 1)], r'✗ B5e ', 'VIQUA1'),
  ('BV-BB-I4-QUA', [(BB, "if (Math.abs(so(r.qua) - so(r.qua_so)) > 0.5 || ", "if (false && Math.abs(so(r.qua) - so(r.qua_so)) > 0.5 || ", 1)], r'✗ C1j ', 'VIQUA1'),
  ('VS-CD-SO-SAI', [(ST, "soDuong(settings[k]) === null)", "soDuong(settings[k]) === null && false)", 1)], r'✗ A1e ', 'VIQUA1'),
  ('VS-CD-BAT-01', [(ST, "!['0', '1'].includes(String(settings[KHOA_QUA.bat]))", "false", 1)], r'✗ A1e ', 'VIQUA1'),
  ('BV-VI-CHOT', [(KH, '    await chotQuaHetHanVi(req.khach.phone);', '   ', 1)], r'✗ D1d ', 'VIQUA1'),
  ('BV-TOI-CHOT', [(KH, '  await chotQuaHetHanVi(phone);\n  return khaDungVi(', '  return khaDungVi(', 1)], r'✗ D1e ', 'VIQUA1'),
  # ── lớp ngoài (soát vòng 1): phiên giữ ví + số dư màn quầy ──
  ('BV-GIU-CHO', [('server/utils/giuCho.js', 'await khaDungVi(tx, sdt, { khongQua: donKhongDungQua(don) })',
                   "Number((await tx.queryOne('SELECT balance FROM pos_wallets WHERE phone = ?', [sdt]))?.balance || 0)", 1)], r'✗ G1a ', 'VIQUA1'),
  ('BV-DOC-KHACH', [('server/utils/docKhach.js', 'balance - CASE WHEN qua > 0 AND ${sqlQuaHetHan()} THEN qua ELSE 0 END AS balance,',
                     'balance + 0 * ? AS balance,', 1)], r'✗ G2a ', 'VIQUA1'),
  # ── App (D1), sao lưu + nâng cấp (M) ──
  ('BV-KH-TOI', [(KH, 'qua_chao_mung: await quaCuaKhach(phone), co_mat_khau', 'co_mat_khau', 1)], r'✗ D1a ', 'VIQUA1'),
  ('BV-KH-VI-LOAI', [(LS, "  if (t.type === 'qua_chao_mung') return { loai: 'qua_chao_mung', ghi_chu: 'Quà chào mừng' };", '', 1)], r'✗ D1b ', 'VIQUA1'),
  ('BV-SAO-LUU-KHOI-PHUC', [(BK, "  'pos_qua_da_nhan',   // VI-QUA-1", '  // VI-QUA-1', 1)], r'✗ M3 ', 'VIQUA1'),
  ('BV-061-DON', [(N61, "  if (await coBang('pos_orders')) await themCot('pos_orders', 'qua_amount INTEGER NOT NULL DEFAULT 0');\n", '', 1)], r'✗ M1 ', 'VIQUA1'),
]

BAI = {'VIQUA1': 'thu_VIQUA1.js'}
TONG = r'\d+ đạt · \d+ hỏng'


def ban_sao(thay):
  """Chép server/ + cong_cu/gia_lap/ ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_viqua1_')
  shutil.copytree(os.path.join(GOC, 'server'), os.path.join(tmp, 'server'), ignore=shutil.ignore_patterns('node_modules'))
  shutil.copytree(os.path.join(GOC, 'cong_cu', 'gia_lap'), os.path.join(tmp, 'cong_cu', 'gia_lap'))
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
  r = subprocess.run(['node', os.path.join(GOC, 'cong_cu', BAI[bai]), '--may-chu', os.path.join(tmp, 'server')], cwd=GOC,
                     capture_output=True, text=True, timeout=400)
  return r, re.sub(r'\x1b\[\d+m', '', (r.stdout or '') + (r.stderr or ''))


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
    return ten, 'LẠC', 'quá hạn 400 s'
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


def doi_chung(bai):
  tmp, _ = ban_sao([])
  try:
    r, ra = chay_bai(tmp, bai)
    m = re.search(r'(\d+) đạt · (\d+) hỏng', ra)
    return r.returncode == 0 and m is not None and m.group(2) == '0', (m.group(0) if m else ra[-200:])
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


if __name__ == '__main__':
  if '--help' in sys.argv or '-h' in sys.argv:
    print(__doc__); sys.exit(0)
  if '--liet-ke' in sys.argv:
    for d in DOT_BIEN: print(f'{d[0]:28} → {BAI[d[3]]} · mẫu {d[2]}')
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
  with ThreadPoolExecutor(max_workers=4) as ex:
    kq = list(ex.map(lambda d: chay(*d), lam))
  for t, tt, ly in kq: print(f'  {tt:5} {t:28} {ly}')
  bat = sum(1 for _, tt, _ in kq if tt == 'BẮT')
  print(f'\nĐỘT BIẾN VI-QUA-1: {bat}/{len(kq)} bị bắt')
  sys.exit(0 if bat == len(kq) else 1)
