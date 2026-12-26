#!/usr/bin/env python3
"""DOC-BAO-CAO-3 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/DOC-BAO-CAO-3/dot_bien.py [tên...]      (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/DOC-BAO-CAO-3/dot_bien.py --liet-ke      (chỉ in danh sách)

Khuôn viec/DOC-BAO-CAO-2/dot_bien.py: chép server/ + HOP_DONG_CHI_MAI.md ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink; đích ghi kiểm
realpath, K5), thay chuỗi (mỗi chuỗi khớp ĐÚNG số lần ghi sẵn, không thì HỎNG), chạy cong_cu/thu_DOCBAOCAO3.js `--may-chu <bản sao>/server --hat 7`.
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập / đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
DL, TI, HD = 'server/chimai/duLieu.js', 'server/chimai/tinh.js', 'HOP_DONG_CHI_MAI.md'

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── /tien ──
  ('BV-TIEN-CUA', [(DL, "'/tien': tien, ", '', 1)], r'✗ T1 '),
  ('VS-TIEN-HO-DANG-BAN', [(DL, "`(SELECT h.ho_id FROM pos_orders h WHERE h.id = ${cotDon})`", "`(SELECT CASE WHEN h.ho_id IS NULL THEN 1 ELSE 3 - h.ho_id END FROM pos_orders h WHERE h.id = ${cotDon})`", 1)], r'✗ T1 '),
  ('VS-TIEN-HOAN-VE-HO-MOT', [(DL, "${cotDon ? `(SELECT h.ho_id", "${cotDon && cotDon !== 'order_id' ? `(SELECT h.ho_id", 1), (DL, "})` : 'ho_id'}, 1) = ?`", "})` : cotDon ? '1' : 'ho_id'}, 1) = ?`", 1)], r'✗ T9 '),
  ('VS-TIEN-THU-NO-VE-HO-MOT', [(DL, "${cotDon ? `(SELECT h.ho_id", "${cotDon && cotDon !== 'l.order_id' ? `(SELECT h.ho_id", 1), (DL, "})` : 'ho_id'}, 1) = ?`", "})` : cotDon ? '1' : 'ho_id'}, 1) = ?`", 1)], r'✗ T4 '),
  ('VS-TIEN-NAP-TAY-VE-HO-MOT', [(DL, "})` : 'ho_id'}, 1) = ?`", "})` : '1'}, 1) = ?`", 1)], r'✗ T4 '),
  ('BV-TIEN-HO-NULL', [(DL, "sql: `COALESCE(${cotDon ?", "sql: `COALESCE(NULL, ${cotDon ?", 1), (DL, "})` : 'ho_id'}, 1) = ?`", "})` : 'ho_id'}) = ?`", 1)], r'✗ T8 '),
  ('VS-TIEN-DON-XOA-ROI-MAT', [(DL, "`(SELECT h.ho_id FROM pos_orders h WHERE h.id = ${cotDon})`", "`(SELECT COALESCE(h.ho_id, 1) FROM pos_orders h WHERE h.id = ${cotDon})`", 1), (DL, "})` : 'ho_id'}, 1) = ?`", "})` : 'COALESCE(ho_id, 1)'}, NULL) = ?`", 1)], r'✗ T9b '),
  ('VS-TIEN-CHI-HO-MOT', [(DL, 'of await dsHo(csdl)', 'of (await dsHo(csdl)).slice(0, 1)', 1)], r'✗ T3 '),
  ('VS-TIEN-THIEU-CACH-CK', [(DL, "[['cash', 'tien_mat'], ['transfer', 'chuyen_khoan']]", "[['cash', 'tien_mat']]", 1)], r'✗ T2 '),
  ('VS-TIEN-DON-NAP-O-BAN', [(DL, "WHEN t.loai = 'nap_vi' OR (t.loai = 'ban' AND ${sqlDonNap('t')}) THEN 'nap'", "WHEN t.loai = 'nap_vi' THEN 'nap'", 1)], r'✗ T1 '),
  ('VS-TIEN-CHI-GIFT-LA-NAP', [(DL, "(t.loai = 'ban' AND ${sqlDonNap('t')})", "(t.loai = 'ban' AND ${sqlDonGift('t')})", 1)], r'✗ T1 '),
  ('VS-TIEN-HOAN-DON-NAP-LA-NAP', [(DL, "(t.loai = 'ban' AND ${sqlDonNap('t')})", "${sqlDonNap('t')}", 1)], r'✗ T13 '),
  ('VS-TIEN-BO-DONG-CHI-RA', [(DL, "return [...theo.values()].map((g) => ({ ...g, rong", "return [...theo.values()].filter((g) => g.ban || g.nap || g.thu_no).map((g) => ({ ...g, rong", 1)], r'✗ T9 '),
  ('VS-TIEN-DONG-RONG', [(DL, 'ds.filter((x) => so(x.n))', 'ds', 1)], r'✗ T7 '),
  ('VS-TIEN-RONG-CONG-TRA-RA', [(DL, 'g.nap - g.tra_ra', 'g.nap + g.tra_ra', 1)], r'✗ T1 '),
  ('VS-TIEN-BO-CHAN-DEN', [(DL, '`${cotNgay} BETWEEN ? AND ? AND ${h.sql}`', '`${cotNgay} >= ? AND ? > 0 AND ${h.sql}`', 1)], r'✗ T12 '),
  # ── /san-ve ──
  ('BV-SAN-VE-CUA', [(DL, "'/san-ve': sanVe, ", '', 1)], r'✗ S1 '),
  ('VS-SAN-VE-TUAN-DEN', [(DL, "tuan_den: tinhKy('tuan', c.tuan_tu).den", 'tuan_den: c.tuan_tu', 1)], r'✗ S1 '),
  ('VS-SAN-VE-BO-SO-0', [(DL, 'await chuyenTrongKhoang(csdl, tu, den)).map', 'await chuyenTrongKhoang(csdl, tu, den)).filter((c) => Number(c.so_tien)).map', 1)], r'✗ S3 '),
  ('VS-SAN-VE-MA-KHONG-KENH', [(DL, '`sv:${c.tien_to}:${c.tuan_tu}`', '`sv:${c.tuan_tu}`', 1)], r'✗ S1 '),
  ('VS-SAN-VE-BO-KHOANG', [(DL, 'chuyenTrongKhoang(csdl, tu, den)', "chuyenTrongKhoang(csdl, '2000-01-01', den)", 1)], r'✗ S3 '),
  # ── /giu-khach ──
  ('BV-GIU-CUA', [(DL, "'/giu-khach': giuKhach, ", '', 1)], r'✗ G1 '),
  ('VS-GIU-NGAY-UTC', [(DL, 'const nay = getNow().slice(0, 10), CON', 'const nay = new Date(Date.now() - 864e5).toISOString().slice(0, 10), CON', 1)], r'✗ G1 '),
  ('VS-GIU-TIEN-CA-THUONG', [(DL, 'tien_nap: giu.tien_nap', 'tien_nap: giu.tong', 1)], r'✗ G2 '),
  ('VS-GIU-GIFT-VAO-TK', [(DL, '.chua_nhap.khach_tra', '.chua_nhap.vao_tk', 1)], r'✗ G4 '),
  ('VS-GIU-GIFT-CA-THE-DA-NHAP', [(DL, '.chua_nhap.khach_tra', '.ban.khach_tra', 1), (DL, 'giftCard.soLieu(nay, nay, csdl.query)', "giftCard.soLieu('2000-01-01', nay, csdl.query)", 1)], r'✗ G4 '),
  ('VS-GIU-GOI-DA-KET-THUC', [(DL, '.filter(({ g }) => Number(g.con_dung) === 1)\n', '\n', 1), (DL, "WHERE ${DK_GOI_CON_DUNG('cp')})`", 'WHERE 1 = 1)`', 1)], r'✗ G5 '),
  ('VS-GIU-GOI-THIEU-GOI-CUNG-DON', [(DL, 'FROM pos_customer_packages WHERE order_id ${CON} ORDER BY id', 'FROM pos_customer_packages WHERE order_id ${CON} AND ${DK_GOI_CON_DUNG()} ORDER BY id', 1)], r'✗ G5 '),
  ('VS-GIU-GOI-DON-HUY', [(DL, 'FROM pos_orders WHERE ${DT} AND ${dk}', 'FROM pos_orders WHERE ${dk}', 1)], r'✗ G5 '),
  ('VS-GIU-GOI-DON-GIA', [(TI, 'tien - chiaGoi({ tien, tong, luot: [{ sl: daGiao }], het: null }).reduce((s, x) => s + x.gia_tri, 0)', 'Math.floor(tien / tong) * (tong - daGiao)', 1)], r'✗ G5 '),
  ('VS-GIU-GOI-KHONG-KEP', [(TI, 'Math.min(den, tong)', 'den', 1)], r'✗ G7 '),
  # ── /mon-bo ──
  ('BV-MON-BO-CUA', [(DL, ", '/mon-bo': monBo", '', 1)], r'✗ M1 '),
  ('VS-MON-BO-SOT-DO-VO', [(DL, "WHEN p.su_co IN ('hong', 'do_vo') THEN 'hong'", "WHEN p.su_co IN ('hong') THEN 'hong'", 1)], r'✗ M1 '),
  ('VS-MON-BO-GOP-KHAC', [(DL, "WHEN p.su_co IN ('het_han', 'noi_bo') THEN p.su_co ELSE 'khac'", "ELSE 'khac'", 1)], r'✗ M2 '),
  ('VS-MON-BO-CA-PHIEU-XUAT', [(DL, "p.loai IN ('PS', 'KK') AND d.loai IN ('ban', 'phat_sinh', 'kiem_ke')", "p.loai IN ('PS', 'KK', 'PX') AND d.loai IN ('ban', 'phat_sinh', 'kiem_ke', 'xuat')", 1)], r'✗ M2 '),
  ('VS-MON-BO-CA-BAN', [(DL, 'AND (p.su_co IS NOT ? OR ${lamLai.SQL_DO_PHA_BO})', 'AND (p.su_co IS NOT ? OR 1 = 1)', 1)], r'✗ M3 '),
  ('BV-MON-BO-DO-PHA-BO', [(DL, 'AND (p.su_co IS NOT ? OR ${lamLai.SQL_DO_PHA_BO})', 'AND p.su_co IS NOT ?', 1)], r'✗ M3 '),
  ('VS-MON-BO-SOT-NULL', [(DL, 'AND (p.su_co IS NOT ? OR', 'AND (p.su_co <> ? OR', 1)], r'✗ M4 '),
  ('VS-MON-BO-LAM-LAI-LA-KHAC', [(DL, '[banHang.SU_CO_BAN, lamLai.SU_CO, banHang.SU_CO_BAN, tu, den]', "[banHang.SU_CO_BAN, 'x', banHang.SU_CO_BAN, tu, den]", 1)], r'✗ M3 '),
  ('VS-MON-BO-DAU-NGUOC', [(DL, '-SUM(d.so_luong) AS n\n', 'SUM(d.so_luong) AS n\n', 1)], r'✗ M1 '),
  ('VS-MON-BO-TRI-TUYET-DOI', [(DL, '-SUM(d.so_luong) AS n\n', 'ABS(SUM(d.so_luong)) AS n\n', 1)], r'✗ M4 '),
  ('VS-MON-BO-NGAY-XIN', [(DL, 'SELECT substr(p.duyet_luc, 1, 10) AS ngay, d.san_pham_id', 'SELECT substr(p.tao_luc, 1, 10) AS ngay, d.san_pham_id', 1)], r'✗ M5 '),
  ('VS-MON-BO-CHUA-DUYET', [(DL, "WHERE ${DA_DUYET} AND p.loai IN ('PS', 'KK')", "WHERE p.loai IN ('PS', 'KK')", 1)], r'✗ M5 '),
  ('VS-MON-BO-BO-CHAN-DEN', [(DL, 'OR ${lamLai.SQL_DO_PHA_BO}) AND substr(p.duyet_luc, 1, 10) BETWEEN ? AND ?', 'OR ${lamLai.SQL_DO_PHA_BO}) AND substr(p.duyet_luc, 1, 10) >= ? AND ? > 0', 1)], r'✗ M7 '),
  # ── câu trả lời cho Chi Mai + hợp đồng ──
  ('VS-CONG-THUC-NUA-LUONG', [(DL, "{ ma: `ct:${p.id}:${c ?? '-'}:${nl}`, mon_id: so(p.id), mon: p.name, co: c, ma_nl: nl, luong }", "{ ma: `ct:${p.id}:${c ?? '-'}:${nl}`, mon_id: so(p.id), mon: p.name, co: c, ma_nl: nl, luong: luong / 2 }", 1)], r'✗ Q2 '),
  ('BV-HOP-DONG-TIEN', [(HD, '## Tiền mặt và tiền tài khoản', '## Khác', 1)], r'✗ C2 '),
  ('BV-HOP-DONG-DEM-HAI-LAN', [(HD, 'Coi chừng đếm hai lần', 'Ghi chú', 1)], r'✗ C3 '),
]
BAI = 'thu_DOCBAOCAO3.js'


def ban_sao(thay):
  """Chép server/ + HOP_DONG_CHI_MAI.md ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_docbaocao3_')
  shutil.copytree(os.path.join(GOC, 'server'), os.path.join(tmp, 'server'), ignore=shutil.ignore_patterns('node_modules'))
  shutil.copy(os.path.join(GOC, 'HOP_DONG_CHI_MAI.md'), os.path.join(tmp, 'HOP_DONG_CHI_MAI.md'))
  shutil.copytree(os.path.join(GOC, 'cong_cu', 'gia_lap'), os.path.join(tmp, 'cong_cu', 'gia_lap'))   # utils/doiSoat.js nạp ../../cong_cu/gia_lap/bat_bien.js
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
  r = subprocess.run(['node', os.path.join(GOC, 'cong_cu', BAI), '--may-chu', os.path.join(tmp, 'server'), '--hat', '7'], cwd=GOC, capture_output=True, text=True, timeout=400)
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
    for d in DOT_BIEN: print(f'{d[0]:32} · mẫu {d[2]}')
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
  for t, tt, ly in kq: print(f'  {tt:5} {t:32} {ly}')
  bat = sum(1 for _, tt, _ in kq if tt == 'BẮT')
  print(f'\nĐỘT BIẾN DOC-BAO-CAO-3: {bat}/{len(kq)} bị bắt')
  sys.exit(0 if bat == len(kq) else 1)
