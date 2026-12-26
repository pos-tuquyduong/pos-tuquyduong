#!/usr/bin/env python3
"""DOC-BAO-CAO-2 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/DOC-BAO-CAO-2/dot_bien.py [tên...]      (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/DOC-BAO-CAO-2/dot_bien.py --liet-ke      (chỉ in danh sách)

Khuôn viec/DOC-BAO-CAO-1/dot_bien.py: chép server/ + HOP_DONG_CHI_MAI.md ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink; đích ghi kiểm
realpath, K5), thay chuỗi (mỗi chuỗi khớp ĐÚNG số lần ghi sẵn, không thì HỎNG), chạy cong_cu/thu_DOCBAOCAO2.js `--may-chu <bản sao>/server`.
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập / đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
DL, TI, HD = 'server/chimai/duLieu.js', 'server/chimai/tinh.js', 'HOP_DONG_CHI_MAI.md'

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── /pha-che ──
  ('BV-PC-CUA', [(DL, "'/pha-che': phaChe, ", '', 1)], r'✗ P2 '),
  ('VS-PC-CHUA-DUYET', [(DL, "WHERE ${DA_DUYET} AND p.loai = 'PX' AND d.loai = 'xuat'", "WHERE p.loai = 'PX' AND d.loai = 'xuat'", 1)], r'✗ P5 '),
  ('VS-PC-NGAY-LAM', [(DL, 'SELECT p.id, p.so_phieu, substr(p.duyet_luc, 1, 10) AS ngay', 'SELECT p.id, p.so_phieu, substr(p.tao_luc, 1, 10) AS ngay', 1)], r'✗ P2 '),
  ('VS-PC-MOI-LO-MOT-DONG', [(DL, 'GROUP BY p.id, d.cho_mon_id, d.nguyen_lieu_id, d.san_pham_id', 'GROUP BY d.id', 1)], r'✗ (đọc|P2) '),
  ('VS-PC-SO-RA-CA-PHIEU', [(DL, 'WHERE r.phieu_id = p.id AND r.san_pham_id = d.cho_mon_id AND r.loai', 'WHERE r.phieu_id = p.id AND r.loai', 1)], r'✗ P4 '),
  ('BV-PC-KET-QUA', [(DL, "r.loai IN ('thanh_pham', 'ket_qua')", "r.loai IN ('thanh_pham')", 1)], r'✗ P2 '),
  ('VS-PC-CA-DONG-RA', [(DL, "AND p.loai = 'PX' AND d.loai = 'xuat'", "AND p.loai = 'PX'", 1)], r'✗ P5 '),
  ('VS-PC-BO-MON-LAM-SAN', [(DL, "AND p.loai = 'PX' AND d.loai = 'xuat'", "AND p.loai = 'PX' AND d.loai = 'xuat' AND d.nguyen_lieu_id IS NOT NULL", 1)], r'✗ P3 '),
  # ── /doanh-thu ──
  ('VS-PHI-CHUA-CHAY', [(DL, "daChay(c) ? Number(c.phi_that || 0) : 0", "Number(c.phi_that || 0)", 1)], r'✗ G1 '),
  ('BV-PHI-HUY', [(DL, " cong(c, 'phi_huy_giao', Number(c.phi_huy || 0));", '', 1)], r'✗ G1 '),
  ('VS-PHI-HUY-CHI-CHUYEN-DA-CHAY', [(DL, "cong(c, 'phi_huy_giao', Number(c.phi_huy || 0))", "cong(c, 'phi_huy_giao', daChay(c) ? Number(c.phi_huy || 0) : 0)", 1)], r'✗ G1 '),
  ('VS-PHI-BO-DON-THU', [(DL, 'JOIN pos_orders o ON o.id = c.order_id WHERE DATE(o.created_at)', "JOIN pos_orders o ON o.id = c.order_id WHERE o.status = 'completed' AND DATE(o.created_at)", 1)], r'✗ G2 '),
  ('BV-NGAY-CHI-PHI-GIAO', [(DL, 'for (const [k, g] of moi) if', 'for (const [k, g] of []) if', 1)], r'✗ G2 '),
  ('BV-GIAM-SAN', [(DL, "  for (const s of san) cong(s, 'giam_san', Number(s.n || 0));\n", '', 1)], r'✗ D1 '),
  ('VS-GIAM-SAN-DON-HUY', [(DL, 'BETWEEN ? AND ? AND ${DT} AND ${DK_TONG_DON}', 'BETWEEN ? AND ? AND ${DK_TONG_DON}', 1)], r'✗ D1 '),
  ('VS-TIEN-GOI-CA-THE', [(DL, 'product_id < 0 AND product_id > ${ID_THE_TU}', 'product_id < 0', 1), (DL, ' && Number(d.product_id) > ID_THE_TU', '', 1)], r'✗ D3 '),
  ('VS-TIEN-GOI-GIA-NIEM-YET', [(DL, 't + g.da_tra', 't + g.unit_price * g.quantity', 1)], r'✗ D3 '),
  ('VS-TIEN-GOI-DON-HUY', [(DL, 'FROM pos_orders WHERE ${DT} AND ${dk}', 'FROM pos_orders WHERE ${dk}', 1)], r'✗ D4 '),
  ('VS-TIEN-GOI-THIEU-CO-MON', [(DL, 'shipping_fee, lam_tron, giam_mon_thuong ${loc}', 'shipping_fee, lam_tron ${loc}', 1)], r'✗ D4b '),
  ('VS-TIEN-GOI-THIEU-SHIP', [(DL, 'shipping_fee, lam_tron, giam_mon_thuong ${loc}', 'lam_tron, giam_mon_thuong ${loc}', 1)], r'✗ D4b '),
  ('VS-TIEN-GOI-THIEU-LAM-TRON', [(DL, 'shipping_fee, lam_tron, giam_mon_thuong ${loc}', 'shipping_fee, giam_mon_thuong ${loc}', 1)], r'✗ D4b '),
  # ── /goi ──
  ('VS-GOI-HOAN-KHONG-SO-GIO', [(DL, '`${h.order_id}|${h.created_at}`', '`${h.order_id}`', 1), (DL, '`${g.order_id}|${g.updated_at}`', '`${g.order_id}`', 1)], r'✗ L7b '),
  ('BV-GOI-KEP-TONG-LUOT', [(TI, 'Math.min(den, tong)', 'den', 1)], r'✗ L11 '),
  ('BV-GOI-CUA', [(DL, "'/goi': goi,", '', 1)], r'✗ L1 '),
  ('VS-GOI-LAM-TRON-XUONG', [(TI, 'Math.ceil((tien * n) / tong)', 'Math.floor((tien * n) / tong)', 1)], r'✗ L1 '),
  ('VS-GOI-TINH-TUNG-LAN', [(TI, 'gia_tri: moc(m) - moc(k)', 'gia_tri: moc(m - k)', 1)], r'✗ L2 '),
  ('VS-GOI-HO-BAN', [(TI, "l.ngay, l.ho, 'giao'", "l.ngay, hoBan, 'giao'", 1)], r'✗ L2 '),
  ('BV-GOI-TRA-LAI', [(TI, "het.co_hoan ? 'tra_lai' : 'het_quyen'", "'het_quyen'", 1)], r'✗ L3 '),
  ('VS-GOI-LUON-TRA-LAI', [(TI, "het.co_hoan ? 'tra_lai' : 'het_quyen'", "'tra_lai'", 1)], r'✗ L4 '),
  ('BV-GOI-LUOT-MAT', [(TI, "    them(daGiao, het.ngay, hoBan, 'het_quyen');\n", '', 1)], r'✗ L6b '),
  ('VS-GOI-DEM-DON-LAY-HUY', [(DL, "WHERE ${dieuKienLayTuGoi('g.id')} AND", 'WHERE oi.unit_price = 0 AND', 1)], r'✗ L2 '),
  ('VS-GOI-CHIA-DEU-LAM-TRON', [(DL, 'tien: moc(i + 1) - moc(i)', 'tien: moc(1)', 1)], r'✗ L7 '),
  ('VS-GOI-LUY-KE-TU-DAU-KHOANG', [(DL, '(luot.get(Number(g.id)) || []).map(', '(luot.get(Number(g.id)) || []).filter((l) => l.ngay >= tu).map(', 1)], r'✗ L9 '),
  ('BV-GOI-LOC-KHOANG', [(DL, 'khoan.filter((y) => y.ngay >= tu && y.ngay <= den)', 'khoan', 1)], r'✗ L9 '),
  # ── /vi ──
  ('VS-VI-GIFT-BO-CHUYEN-KHOAN', [(DL, 'COALESCE(o.cash_amount, 0) + COALESCE(o.transfer_amount, 0)', 'COALESCE(o.cash_amount, 0)', 1)], r'✗ V4b '),
  ('VS-VI-CA-THUONG', [(DL, 't.amount - COALESCE(t.thuong, 0) - COALESCE(t.qua, 0)', 't.amount - COALESCE(t.qua, 0)', 1)], r'✗ V1 '),
  ('VS-VI-CA-QUA', [(DL, 't.amount - COALESCE(t.thuong, 0) - COALESCE(t.qua, 0)', 't.amount - COALESCE(t.thuong, 0)', 1)], r'✗ V10 '),
  ('VS-VI-GIFT-LUC-NHAP', [(TI, 'gift_card: null', "gift_card: 'vao'", 1)], r'✗ V4 '),
  ('BV-VI-GIFT-BAN', [(DL, "[gift, 'vao_that'], ", '', 1)], r'✗ V4 '),
  ('VS-VI-GIFT-DON-HUY', [(DL, "WHERE ${sqlDonGift('o')} AND o.status = 'completed' AND", "WHERE ${sqlDonGift('o')} AND", 1)], r'✗ V12b '),
  ('BV-VI-HOAN-GOI', [(TI, "['hoan_goi', 'huy_tien_mat', 'huy_ck']", "['huy_tien_mat', 'huy_ck']", 1)], r'✗ V7 '),
  ('BV-VI-HUY-TIEN-MAT', [(TI, "['hoan_goi', 'huy_tien_mat', 'huy_ck']", "['hoan_goi', 'huy_ck']", 1)], r'✗ V9 '),
  ('BV-VI-HUY-CK', [(TI, "['hoan_goi', 'huy_tien_mat', 'huy_ck']", "['hoan_goi', 'huy_tien_mat']", 1)], r'✗ V9 '),
  ('VS-VI-HOAN-LA-VAO', [(TI, "refund: 'hoan'", "refund: 'vao'", 1)], r'✗ V3 '),
  ('VS-VI-TRU-KHONG-DON', [(TI, "(xep === 'ra' && coDon)", "xep === 'ra'", 1)], r'✗ V11 '),
  ('VS-VI-DIEU-CHINH', [(TI, 'adjust: null', "adjust: 'vao'", 1)], r'✗ V11 '),
  ('VS-VI-XOA-TAI-KHOAN', [(TI, 'xoa_tai_khoan: null', "xoa_tai_khoan: 'vao'", 1)], r'✗ V7 '),
  ('BV-VI-DEN-BU', [(TI, "compensation: 'vao'", 'compensation: null', 1)], r'✗ V6 '),
  ('BV-VI-TIEN-LE', [(TI, "tien_le: 'vao'", 'tien_le: null', 1)], r'✗ V8 '),
  ('BV-VI-TIEN-THUA', [(TI, "tien_thua: 'vao'", 'tien_thua: null', 1)], r'✗ V10 '),
  ('BV-VI-XEP-SOT-LOAI', [(TI, ', qua_het_han: null', '', 1)], r'✗ V14 '),
  ('VS-VI-HO-GHI-TREN-DONG', [(DL, '(SELECT o.ho_id FROM pos_orders o WHERE o.id = t.order_id), t.ho_id, 1)', 't.ho_id, 1)', 1)], r'✗ V3 '),
  # ── kéo hẹp, hộ NULL, hộ 2 ──
  ('VS-GIAO-BO-LOC-NGAY', [(DL, 'c.order_id WHERE DATE(o.created_at) BETWEEN ? AND ?', 'c.order_id WHERE ? <= ?', 1)], r'✗ U1 /doanh-thu'),
  ('VS-SAN-BO-LOC-NGAY', [(DL, 'DATE(created_at) BETWEEN ? AND ? AND ${DT}', '? <= ? AND ${DT}', 1)], r'✗ U1 /doanh-thu'),
  ('VS-TIEN-GOI-BO-CHAN-DEN', [(DL, "donMuaGoi(csdl, 'DATE(created_at) BETWEEN ? AND ?'", "donMuaGoi(csdl, 'DATE(created_at) >= ? AND ? > 0'", 1)], r'✗ U1 /doanh-thu'),
  ('VS-PC-BO-CHAN-DEN', [(DL, "d.loai = 'xuat' AND substr(p.duyet_luc, 1, 10) BETWEEN ? AND ?", "d.loai = 'xuat' AND substr(p.duyet_luc, 1, 10) >= ? AND ? > 0", 1)], r'✗ U1 /pha-che'),
  ('VS-VI-THAT-BO-LOC-NGAY', [(DL, "join(', ')}) AND DATE(t.created_at) BETWEEN ? AND ?", "join(', ')}) AND ? <= ?", 1)], r'✗ U1 /vi'),
  ('VS-GIFT-BO-LOC-NGAY', [(DL, "${sqlDonGift('o')} AND o.status = 'completed' AND DATE(o.created_at) BETWEEN ? AND ?", "${sqlDonGift('o')} AND o.status = 'completed' AND ? <= ?", 1)], r'✗ U1 /vi'),
  ('VS-HO-NULL-GIAO', [(DL, '${HO} AS ho, c.lay_hang_luc', 'o.ho_id AS ho, c.lay_hang_luc', 1)], r'✗ U2 '),
  ('VS-HO-NULL-SAN', [(DL, 'SELECT COALESCE(ho_id, 1) AS ho, DATE(created_at) AS ngay', 'SELECT ho_id AS ho, DATE(created_at) AS ngay', 1)], r'✗ U2 '),
  ('VS-HO-NULL-GOI-MUA', [(DL, 'COALESCE(ho_id, 1) AS ho, total', 'ho_id AS ho, total', 1)], r'✗ U3 '),
  ('VS-HO-NULL-LUOT-LAY', [(DL, '${HO} AS ho, SUM(oi.quantity) AS sl', 'o.ho_id AS ho, SUM(oi.quantity) AS sl', 1)], r'✗ U3 '),
  ('VS-HO-NULL-GIFT', [(DL, '${HO} AS ho, SUM(COALESCE(o.cash_amount', 'o.ho_id AS ho, SUM(COALESCE(o.cash_amount', 1)], r'✗ U4 '),
  ('VS-HO-MOT-SAN', [(DL, 'SELECT COALESCE(ho_id, 1) AS ho, DATE(created_at) AS ngay', 'SELECT 1 AS ho, DATE(created_at) AS ngay', 1)], r'✗ U5 '),
  ('VS-HO-MOT-GIFT', [(DL, '${HO} AS ho, SUM(COALESCE(o.cash_amount', '1 AS ho, SUM(COALESCE(o.cash_amount', 1)], r'✗ U6 '),
  ('VS-HO-MOT-KET-THUC', [(TI, 'them(tong, het.ngay, hoBan', 'them(tong, het.ngay, 1', 1)], r'✗ U7 '),
  ('VS-HO-MOT-LUOT-MAT', [(TI, 'them(daGiao, het.ngay, hoBan', 'them(daGiao, het.ngay, 1', 1)], r'✗ L12 '),
  ('VS-PC-MON-NULL-THANH-0', [(DL, "`pc:${d.id}:${d.mon_id ?? '-'}", "`pc:${d.id}:${d.mon_id ?? 0}", 1)], r'✗ U8 '),
  # ── hợp đồng ──
  ('VS-HOP-DONG-NGUOC-DAU', [(HD, '866.790 + 5.000 − 3.000', '866.790 − 5.000 − 3.000', 1)], r'✗ V16b '),
  ('BV-HOP-DONG-BU-TRU', [(HD, '## Bù trừ hai hộ', '## Khác', 1)], r'✗ C2 '),
]
BAI = 'thu_DOCBAOCAO2.js'


def ban_sao(thay):
  """Chép server/ + HOP_DONG_CHI_MAI.md ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_docbaocao2_')
  shutil.copytree(os.path.join(GOC, 'server'), os.path.join(tmp, 'server'), ignore=shutil.ignore_patterns('node_modules'))
  shutil.copy(os.path.join(GOC, 'HOP_DONG_CHI_MAI.md'), os.path.join(tmp, 'HOP_DONG_CHI_MAI.md'))
  shutil.copytree(os.path.join(GOC, 'cong_cu', 'gia_lap'), os.path.join(tmp, 'cong_cu', 'gia_lap'))   # utils/doiSoat.js nạp ../../cong_cu/gia_lap/bat_bien.js (ca V16)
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


def chay_bai(tmp):
  r = subprocess.run(['node', os.path.join(GOC, 'cong_cu', BAI), '--may-chu', os.path.join(tmp, 'server')], cwd=GOC, capture_output=True, text=True, timeout=400)
  return r, (r.stdout or '') + (r.stderr or '')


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
    for d in DOT_BIEN: print(f'{d[0]:30} · mẫu {d[2]}')
    sys.exit(0)
  ten = [a for a in sys.argv[1:] if not a.startswith('--')]
  lam = [d for d in DOT_BIEN if not ten or d[0] in ten]
  if ten and len(lam) != len(set(ten)):
    print('✗ tên lạ: ' + ', '.join(sorted(set(ten) - {d[0] for d in lam}))); sys.exit(2)
  ok, tom = doi_chung()
  print(f'ĐỐI CHỨNG {BAI} (bản sao chưa đột biến): {"xanh" if ok else "ĐỎ"} — {tom}')
  if not ok:
    print('✗ đối chứng đỏ — kết quả đột biến vô nghĩa'); sys.exit(2)
  with ThreadPoolExecutor(max_workers=3) as ex:
    kq = list(ex.map(lambda d: chay(*d), lam))
  for t, tt, ly in kq: print(f'  {tt:5} {t:30} {ly}')
  bat = sum(1 for _, tt, _ in kq if tt == 'BẮT')
  print(f'\nĐỘT BIẾN DOC-BAO-CAO-2: {bat}/{len(kq)} bị bắt')
  sys.exit(0 if bat == len(kq) else 1)
