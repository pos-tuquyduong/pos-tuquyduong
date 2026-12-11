#!/usr/bin/env python3
"""DON-THU-2 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/DON-THU-2/dot_bien.py [tên...]            (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/DON-THU-2/dot_bien.py --liet-ke            (chỉ in danh sách)
    python3 viec/DON-THU-2/dot_bien.py --cay-goc <sha>      (bằng chứng ĐỎ như cổng A11: cả cây commit sha + bài thử của HEAD)

Khuôn viec/HUY-LIEN-2/dot_bien.py: chép server/ + client/src/ ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink), thay chuỗi (mỗi
chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy `node cong_cu/thu_DONTHU2.js --may-chu <bản sao>/server` (phần màn đọc
<bản sao>/client/src). BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG.
Không đụng server/ hay client/ thật.
"""
import io, os, re, shutil, subprocess, sys, tarfile, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
O, R, DS, G, DT = 'server/routes/orders.js', 'server/routes/reports.js', 'server/utils/doiSoat.js', 'server/utils/giaoHang.js', 'server/utils/danhDauThu.js'
NJ, VT, DSD = 'client/src/components/DonThu.jsx', 'client/src/components/viTuDonThu.js', 'client/src/pages/Orders/DanhSachDon.jsx'
DSJ = 'client/src/components/DoiSoat.jsx'
BAI = 'thu_DONTHU2.js'

KIEM_PIN = """    const pin = await kiemPinChuQuan(req.body?.pin);
    if (pin.loi) return res.status(pin.loi[0]).json({ error: pin.loi[2], code: pin.loi[1] });
"""
TRA_THU = '    res.json({ success: true, message: "Đã đánh dấu đơn thử", hoan: kq.hoan });\n'
CHAN_SONG = """    if (await giaoHang.donGiaoDangChay(tx, order.id)) {
      return { loi: { status: 409, body: { error: "Đơn đang có chuyến Ahamove — huỷ chuyến trước", code: "HUY_CHUYEN_TRUOC" } } };
    }
"""
KHONG_THU = "${sqlKhongThu('pos_orders')}"

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── route: chỉ chủ quán + PIN (kiểm TRƯỚC giao dịch) ──
  ('BV-CHU-QUAN', [(O, '    if (req.user.role !== "owner") return res.status(403).json({ error: "Chỉ chủ quán đánh dấu đơn thử", code: "CHI_CHU_QUAN" });\n', '', 1)], r'✗ A1 '),
  ('BV-PIN', [(O, KIEM_PIN, '', 1)], r'✗ A2 '),
  ('VS-PIN-SAU', [(O, KIEM_PIN, '', 1), (O, TRA_THU, KIEM_PIN + TRA_THU, 1)], r'✗ A2 '),
  # ── lý do: mã riêng, KHÔNG vào LY_DO_HUY ──
  ('VS-MA-HUY-THUONG', [(O, "khach_doi_y: 'Khách đổi ý', khac: 'Khác' };", "khach_doi_y: 'Khách đổi ý', khac: 'Khác', don_thu: 'Đơn thử' };", 1)], r'✗ A5 '),
  ('VS-MA-THU-KHAC', [(DT, "const LY_DO_THU = Object.freeze({ ma: MA_THU,", "const LY_DO_THU = Object.freeze({ ma: 'khac',", 1)], r'✗ (A4 |D2 |F1 )'),
  # ── hoanVi: chỉ phần ví ──
  ('BV-THU-VI', [(O, "  const ngoaiVi = huy?.thu ? 0 : chia.ngoaiVi;", "  const ngoaiVi = chia.ngoaiVi;", 1)], r'✗ (E1 |E2 |B2 )'),
  ('VS-TAI-KHOAN-BO-NGOAI', [(O, "  return { tai_khoan: me + tuVi + ngoaiVi, tien_mat: 0 };", "  return { tai_khoan: me + tuVi, tien_mat: 0 };", 1)], r'✗ K1 '),
  # ── chặn tiền qua cổng ──
  ('BV-CONG', [(O, "await danhDauThu.chanTienCong(tx, order.id) || await", "await", 1)], r'✗ H1 '),
  # ── chặn đơn đã đền (soát vòng 1) ──
  ('BV-DA-DEN', [(O, " || await danhDauThu.chanDaDen(tx, order.id) ||", " ||", 1)], r'✗ H6 '),
  ('VS-DEN-MOI-SU-CO', [(DT, "WHERE d.order_id = ? AND d.action = 'refund'\n", "WHERE d.order_id = ?\n", 1)], r'✗ K9 '),
  ('VS-DEN-MOI-CACH-TRA', [(DT, "WHERE d.order_id = ? AND d.action = 'refund'\n    AND ${coTienNgoai('o')} LIMIT 1", "WHERE d.order_id = ? AND d.action = 'refund' LIMIT 1", 1)], r'✗ K10 '),
  # ── chặn đơn mua gói đã lấy lượt + có tiền mặt / CK (soát vòng 2) ──
  ('BV-GOI-DA-LAY', [(O, " || await danhDauThu.chanGoiDaLay(tx, order.id);", ";", 1)], r'✗ H7 '),
  ('VS-GOI-CHUA-LAY', [(DT, "WHERE p.order_id = ? AND p.delivered_qty > 0\n", "WHERE p.order_id = ?\n", 1)], r'✗ B6 '),
  # ── vế "có tiền ngoài ví" (soát lần 3): đủ CK, không gồm ví mẹ ──
  ('VS-NGOAI-CHI-TIEN-MAT', [(DT, "`COALESCE(${o}.cash_amount, 0) + COALESCE(${o}.transfer_amount, 0) > 0`", "`COALESCE(${o}.cash_amount, 0) > 0`", 1)], r'✗ H6c '),
  ('VS-NGOAI-GOM-VI-ME', [(DT, "`COALESCE(${o}.cash_amount, 0) + COALESCE(${o}.transfer_amount, 0) > 0`", "`COALESCE(${o}.cash_amount, 0) + COALESCE(${o}.transfer_amount, 0) + COALESCE(${o}.parent_balance_amount, 0) > 0`", 1)], r'✗ K12 '),
  ('VS-GOI-MOI-CACH-TRA', [(DT, "WHERE p.order_id = ? AND p.delivered_qty > 0\n    AND ${coTienNgoai('o')} LIMIT 1", "WHERE p.order_id = ? AND p.delivered_qty > 0 LIMIT 1", 1)], r'✗ K11 '),
  ('VS-CONG-TAY', [(DT, "  const cong = Object.keys(TEN_CONG);", "  const cong = [...Object.keys(TEN_CONG), 'tay'];", 1)], r'✗ H2 '),
  ('BV-CONG-QR', [(DT, "(cach = 'payos' OR nguon IN", "(nguon IN", 1)], r'✗ H3 '),
  # ── giao ──
  ('BV-GIAO-SONG', [(O, CHAN_SONG, "", 1)], r'✗ G2 '),
  ('VS-GIAO-KIEM-HUY', [(O, "  huyGiao = thu ? null : await giaoHang.kiemHuyDonGiao(", "  huyGiao = await giaoHang.kiemHuyDonGiao(", 1)], r'✗ (G1 |K7 )'),
  ('BV-DONG-CHUYEN', [(O, "  if (thu) await giaoHang.dongChuyenKhiHoan(tx, order.id, now, lyDo.chu);", "", 1)], r'✗ G3 '),
  ('BV-LY-DO-CHUYEN', [(O, "giaoHang.dongChuyenKhiHoan(tx, order.id, now, lyDo.chu);", "giaoHang.dongChuyenKhiHoan(tx, order.id, now);", 1)], r'✗ G3 '),
  ('BV-PHI-THU', [(G, "  const thu = ds.filter(laDonThu);", "  const thu = ds.filter(() => false);", 1)], r'✗ G1b '),
  ('VS-PHI-THU-BO-PHI-HUY', [(G, "(daChay(x) ? Number(x.phi_that || 0) : 0) + Number(x.phi_huy || 0), 0) },", "(daChay(x) ? Number(x.phi_that || 0) : 0), 0) },", 1)], r'✗ G1b '),
  ('BV-DON-HUY-GIAO', [(G, "ds.filter((x) => !laDonThu(x) && (x.trang_thai", "ds.filter((x) => (x.trang_thai", 1)], r'✗ G5 '),
  # ── Đối soát: két / CK / thu nợ / hoàn vào tài khoản ──
  ('BV-KET-BAN', [(DS, "WHERE DATE(o.created_at) BETWEEN ? AND ? AND ${sqlKhongThu('o')}`, [cach, tu, den]),", "WHERE DATE(o.created_at) BETWEEN ? AND ?`, [cach, tu, den]),", 1)], r'✗ (D2 |D3 )'),
  ('BV-THU-NO', [(DS, "\n      AND NOT EXISTS (SELECT 1 FROM pos_orders o WHERE o.id = l.order_id AND NOT (${sqlKhongThu('o')}))`, [cach, tu, den]),", "`, [cach, tu, den]),", 1)], r'✗ D8 '),
  ('VS-THU-NO-DAO', [(DS, "AND NOT EXISTS (SELECT 1 FROM pos_orders o WHERE o.id = l.order_id AND NOT (${sqlKhongThu('o')}))", "AND NOT EXISTS (SELECT 1 FROM pos_orders o WHERE o.id = l.order_id AND (${sqlKhongThu('o')}))", 1)], r'✗ (D0 |D8 )'),
  ('BV-HOAN-TK', [(DS, "o.huy_ly_do_ma IS NOT NULL AND ${sqlKhongThu('o')} AND DATE(t.created_at)", "o.huy_ly_do_ma IS NOT NULL AND DATE(t.created_at)", 1)], r'✗ D4 '),
  ('VS-KHONG-THU-NULL', [(DT, "const sqlKhongThu = (o) => `COALESCE(${o}.huy_ly_do_ma, '') <> '${MA_THU}'`;", "const sqlKhongThu = (o) => `${o}.huy_ly_do_ma <> '${MA_THU}'`;", 1)], r'✗ D0 '),
  # ── báo cáo ──
  ('BV-BAO-CAO-NGAY', [(R, "AND NOT ${sqlDonNap('pos_orders')} AND " + KHONG_THU + "\n    `, [date]);", "AND NOT ${sqlDonNap('pos_orders')}\n    `, [date]);", 1)], r'✗ D1 '),
  ('BV-BAO-CAO-KY', [(R, "AND NOT ${sqlDonNap('pos_orders')} AND " + KHONG_THU + "\n      GROUP BY period", "AND NOT ${sqlDonNap('pos_orders')}\n      GROUP BY period", 1)], r'✗ D7 '),
  ('BV-BAO-CAO-KY-TONG', [(R, "AND NOT ${sqlDonNap('pos_orders')} AND " + KHONG_THU + "\n    `, [from, to]);", "AND NOT ${sqlDonNap('pos_orders')}\n    `, [from, to]);", 1)], r'✗ D7b '),
  ('BV-BAO-CAO-NV', [(R, "      WHERE NOT ${sqlDonNap('pos_orders')} AND " + KHONG_THU + "\n    `;", "      WHERE NOT ${sqlDonNap('pos_orders')}\n    `;", 1)], r'✗ D7c '),
  ('BV-BAO-CAO-MA-TONG', [(R, "      WHERE DATE(created_at) >= ? AND DATE(created_at) <= ? AND " + KHONG_THU + "\n    `, [from, to]);", "      WHERE DATE(created_at) >= ? AND DATE(created_at) <= ?\n    `, [from, to]);", 1)], r'✗ D7f '),
  ('BV-BAO-CAO-MA-NGAY', [(R, "AND " + KHONG_THU + "\n      GROUP BY DATE(created_at)", "\n      GROUP BY DATE(created_at)", 1)], r'✗ D7e '),
  # ── điểm: dòng trừ ghi việc ──
  ('VS-DIEM-LO-THU', [(O, 'truDiemDon(tx, order, user.username, now, "Huỷ");   // DON-THU-2', 'truDiemDon(tx, order, user.username, now, thu ? "Đánh dấu thử" : "Huỷ");   // DON-THU-2', 1)], r'✗ J1b '),
  # ── yêu cầu duyệt huỷ đang chờ: CHUNG dongYeuCauHuy của đường huỷ ──
  ('VS-THU-BO-YEU-CAU', [(O, '  await dongYeuCauHuy(tx, order.id, user.username, now, "Đơn đã huỷ ở quầy");', '  if (!thu) await dongYeuCauHuy(tx, order.id, user.username, now, "Đơn đã huỷ ở quầy");', 1)], r'✗ F4 '),
  # ── Đối soát: dòng "đơn thử tạo trong kỳ" (LUAT §5, soát vòng 1) ──
  ('BV-DOI-SOAT-THU', [(DS, "don_thu: { so_don: so(huy[0].so_don), tien_mat: so(huy[0].tien_mat), chuyen_khoan: so(huy[0].chuyen_khoan) } }", "}", 1)], r'✗ D10 '),
  ('VS-DOI-SOAT-THU-DAO', [(DS, "FROM pos_orders o WHERE NOT (${sqlKhongThu('o')}) AND DATE(o.created_at)", "FROM pos_orders o WHERE (${sqlKhongThu('o')}) AND DATE(o.created_at)", 1)], r'✗ D10 '),
  # ── chống bấm hai lần: CHUNG cổng trạng thái của đường huỷ ──
  ('VS-BO-CONG-TRANG-THAI', [(O, "          WHERE id = ? AND status = 'completed'`,", "          WHERE id = ?`,", 1)], r'✗ (I1 |F3 |K3 )'),
  # ── màn ──
  ('BV-NUT-CHU-QUAN', [(VT, "vaiTro === 'owner' && o?.status === 'completed' && !laNap;", "o?.status === 'completed' && !laNap;", 1)], r'✗ U1b '),
  ('BV-NUT-TRANG-THAI', [(VT, "vaiTro === 'owner' && o?.status === 'completed' && !laNap;", "vaiTro === 'owner' && !laNap;", 1)], r'✗ U1d '),
  ('BV-NUT-NAP', [(VT, "vaiTro === 'owner' && o?.status === 'completed' && !laNap;", "vaiTro === 'owner' && o?.status === 'completed';", 1)], r'✗ U1e '),
  ('VS-GUI-MA-DON', [(NJ, "ordersApi.danhDauThu(don.id, pin)", "ordersApi.danhDauThu(don.code, pin)", 1)], r'✗ U3 '),
  ('BV-NHAN-CHI-TIET', [(NJ, "  if (!laDonThu(don)) return null;\n  return (", "  if (laDonThu(don) || !laDonThu(don)) return null;\n  return (", 1)], r'✗ U4 '),
  ('BV-NHAN-DANH-SACH', [(DSD, "{laDonThu(o) ? ' · 🧪 Đơn thử' : ''}", "", 1)], r'✗ U5 '),
  ('BV-PHI-THU-MAN', [(NJ, "  if (!(giao?.don_thu?.so_don > 0)) return null;", "  return null;", 1)], r'✗ U6 '),
  ('BV-PHI-THU-DOI-SOAT', [(DSJ, "              <DongPhiGiaoThu giao={t.giao} />\n", "", 1)], r'✗ U6b '),
  ('BV-THU-KET-MAN', [(NJ, "  if (!(t?.so_don > 0)) return null;", "  return null;", 1)], r'✗ U7 '),
  ('BV-THU-KET-DOI-SOAT', [(DSJ, "          <DongDonThuKet huy={t?.huy_don} />\n", "", 1)], r'✗ U7b '),
]


def ban_sao(thay):
  """Chép server/ + client/src/ ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_donthu2_')
  shutil.copytree(os.path.join(GOC, 'server'), os.path.join(tmp, 'server'), ignore=shutil.ignore_patterns('node_modules'))
  shutil.copytree(os.path.join(GOC, 'client', 'src'), os.path.join(tmp, 'client', 'src'))
  shutil.copytree(os.path.join(GOC, 'cong_cu', 'gia_lap'), os.path.join(tmp, 'cong_cu', 'gia_lap'))   # bat_bien.js nạp từ <may-chu>/../cong_cu/gia_lap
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
  r = subprocess.run(['node', os.path.join(GOC, 'cong_cu', BAI), '--may-chu', os.path.join(tmp, 'server')], cwd=GOC, capture_output=True, text=True, timeout=300)
  return r.returncode, (r.stdout or '') + (r.stderr or '')


def chay(ten, thay, mau):
  tmp, loi = ban_sao(thay)
  try:
    if loi:
      return ten, 'HỎNG', loi
    ma, ra = chay_bai(tmp)
    ra = re.sub(r'\x1b\[\d+m', '', ra)
    hong = [l.strip() for l in ra.splitlines() if '✗' in l]
    if not re.search(r'\d+ đạt · \d+ hỏng', ra):
      return ten, 'LẠC', 'bài sập (không in dòng tổng): ' + (ra.strip().splitlines()[-1][:160] if ra.strip() else '')
    if ma == 0:
      return ten, 'SỐNG', 'bài xanh trọn'
    khop = [l for l in hong if re.search(mau, l)]
    return (ten, 'BẮT', khop[0][:140]) if khop else (ten, 'LẠC', f'đỏ nhưng không khớp {mau}: ' + ' | '.join(h[:60] for h in hong[:3]))
  except subprocess.TimeoutExpired:
    return ten, 'LẠC', 'quá hạn 300 s'
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


def doi_chung():
  tmp, _ = ban_sao([])
  try:
    ma, ra = chay_bai(tmp)
    m = re.search(r'(\d+) đạt · (\d+) hỏng', re.sub(r'\x1b\[\d+m', '', ra))
    return ma == 0 and m is not None and m.group(2) == '0', f'{BAI}: {m.group(0) if m else ra[-200:]}'
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


BAI_DOI = ['cong_cu/thu_DONTHU2.js']


def chay_cay_goc(sha):
  """Cả cây commit `sha` (git archive) + bài thử của HEAD đè lên — khuôn cổng A11. In mọi dòng ✗ + dòng tổng của từng bài."""
  tmp = tempfile.mkdtemp(prefix='dotbien_donthu2_goc_')
  try:
    tar = subprocess.run(['git', 'archive', sha], cwd=GOC, capture_output=True, check=True).stdout
    tarfile.open(fileobj=io.BytesIO(tar)).extractall(tmp, filter='data')
    for b in BAI_DOI:
      open(os.path.join(tmp, b), 'wb').write(subprocess.run(['git', 'show', f'HEAD:{b}'], cwd=GOC, capture_output=True, check=True).stdout)
    os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules'))
    os.symlink(os.path.join(GOC, 'client', 'node_modules'), os.path.join(tmp, 'client', 'node_modules'))   # esbuild của phần màn
    for b in BAI_DOI:
      r = subprocess.run(['node', os.path.join(tmp, b)], cwd=tmp, capture_output=True, text=True, timeout=300)
      ra = re.sub(r'\x1b\[\d+m', '', (r.stdout or '') + (r.stderr or ''))
      print(f'== CÂY GỐC {sha} · {b}: thoát {r.returncode}')
      print('\n'.join('   ' + l.strip()[:200] for l in ra.splitlines() if '✗' in l or 'đạt ·' in l or 'sập' in l.lower()))
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


if __name__ == '__main__':
  if '--help' in sys.argv or '-h' in sys.argv:
    print(__doc__); sys.exit(0)
  if '--cay-goc' in sys.argv:
    chay_cay_goc(sys.argv[sys.argv.index('--cay-goc') + 1]); sys.exit(0)
  if '--liet-ke' in sys.argv:
    for t, *_ in DOT_BIEN: print(t)
    sys.exit(0)
  chon = [a for a in sys.argv[1:] if not a.startswith('--')]
  ds = [d for d in DOT_BIEN if not chon or d[0] in chon]
  if chon and len(ds) != len(chon):
    sys.exit('tên không có trong danh sách: ' + ', '.join(set(chon) - {d[0] for d in ds}))
  ok, dong = doi_chung()
  print(f'ĐỐI CHỨNG (bản chưa đột biến): {"XANH" if ok else "ĐỎ"} · {dong}')
  if not ok:
    sys.exit('đối chứng đỏ — không chạy đột biến (K3)')
  with ThreadPoolExecutor(max_workers=4) as ex:
    kq = list(ex.map(lambda d: chay(*d), ds))
  for ten, tt, ghi in kq: print(f'{tt:5} {ten} — {ghi}')
  dem = {t: sum(1 for _, x, _ in kq if x == t) for t in ('BẮT', 'SỐNG', 'HỎNG', 'LẠC')}
  print(f'TỔNG {len(kq)} đột biến · BẮT {dem["BẮT"]} · SỐNG {dem["SỐNG"]} · HỎNG {dem["HỎNG"]} · LẠC {dem["LẠC"]}')
  sys.exit(0 if dem['BẮT'] == len(kq) else 1)
