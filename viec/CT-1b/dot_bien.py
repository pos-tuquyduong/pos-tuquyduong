#!/usr/bin/env python3
"""CT-1b — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/CT-1b/dot_bien.py [tên...]           (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/CT-1b/dot_bien.py --liet-ke          (chỉ in danh sách)
    python3 viec/CT-1b/dot_bien.py --help

Khuôn viec/DIEM-HESO-3/dot_bien.py: chép server/ + cong_cu/ + client/src ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink), thay chuỗi
(mỗi chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy bài thử TRONG bản sao (`node <tạm>/cong_cu/<bài>` — bài đọc server/ cạnh nó).
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG. Không đụng server/ thật, data/, Turso.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
UD, CT, O = 'server/utils/uuDai.js', 'server/utils/chuongTrinh.js', 'server/routes/orders.js'
RC, AT, GC = 'server/routes/chuong-trinh.js', 'server/utils/anhThe.js', 'server/utils/giuCho.js'
BB, DS, TD = 'cong_cu/gia_lap/bat_bien.js', 'server/utils/doiSoat.js', 'server/utils/tienDaTra.js'
KM, BK, XT, NK = 'server/kho/mon.js', 'server/routes/backup.js', 'server/utils/xoaTaiKhoan.js', 'server/utils/nhatKyCaiDat.js'
HD = 'HOP_DONG_API_KH.md'
B = 'thu_CT1b.js'

GIAM = 'const giam = (g) => Math.round((g * (100 - ct.giam_pt)) / 100);'
HOP_LE = 'const hopLe = (d) => !d.khong_vao_ct && d.unit_price > 0 && d.gia_goc <= toiDa'
DIEU_KIEN_LUOT = 'WHERE ? IS NULL OR ? = 1 OR ${chuongTrinh.SQL_LUOT} < ?`'

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗, bài)
DOT_BIEN = [
  # ── phép tính giá chương trình (utils/uuDai.js tinhChuongTrinh) ──
  ('VS-CT-LAM-TRON-XUONG', [(UD, GIAM, 'const giam = (g) => Math.floor((g * (100 - ct.giam_pt)) / 100);', 1)], r'✗ A6 ', B),   # 6.172,5 → 6.172
  ('VS-CT-MIEN-BO-TOI-DA', [(UD, 'gia[i] = Math.max(0, d.unit_price - toiDa);', 'gia[i] = 0;', 1)], r'✗ B10 ', B),   # cỡ lớn vượt tối đa: phần vượt không thu
  ('VS-CT-TOPPING-NGOAI-TOI-DA', [(UD, 'const tong = d.unit_price * d.quantity, con = phu.get(d.cha), tru = Math.min(con, tong);',
    'const tong = d.unit_price * d.quantity, con = Infinity, tru = tong;', 1)], r'✗ B4 ', B),   # topping miễn trọn, vượt tối đa
  ('VS-CT-TOPPING-GIAM-PT', [(UD, "} else gia[i] = phan[i] === 'giam' ? giam(d.unit_price) : d.unit_price;", '} else gia[i] = d.unit_price;', 1)],
   r'✗ B9 ', B),   # topping người đi cùng không giảm % (Q1)
  ('VS-CT-DUNG-DAU-SAI', [(UD, 'if (!hopLe(d)) {', 'if (false) {', 1)], r'✗ (B1|B8|K2|K6) ', B),
  ('BV-CT-BO-KIEM-KHONG-VAO-CT', [(UD, HOP_LE, 'const hopLe = (d) => d.unit_price > 0 && d.gia_goc <= toiDa', 1),
    (UD, "} else if (d.khong_vao_ct) {", '} else if (false) {', 1)], r'✗ (K2|K3|K4|K6) ', B),
  ('VS-CT-KHONG-VAO-CT-GIAM', [(UD, "} else if (d.khong_vao_ct) {", '} else if (false) {', 1)], r'✗ (K3|K4) ', B),   # món bật vẫn bị giảm %
  ('VS-CT-DS-BO-QUA', [(UD, 'const coDs = ct.mien_nhom.length > 0 || ct.mien_mon.length > 0;', 'const coDs = false;', 1)], r'✗ B8 ', B),
  # ── cửa đơn chương trình (utils/chuongTrinh.js kiemDonCt) ──
  ('BV-CT-NGUOI-CHO-APP', [(CT, "if (phien?.kenh === 'app') return loiCt(", "if (false) return loiCt(", 1)], r'✗ C5 ', B),
  ('BV-CT-BO-GIAY-TO', [(CT, 'if (ct.can_xem_giay_to && body.da_xem_giay_to !== true)', 'if (false)', 1)], r'✗ A3 ', B),
  ('VS-CT-GIAY-TO-TRUTHY', [(CT, 'body.da_xem_giay_to !== true', '!body.da_xem_giay_to', 1)], r'✗ A3b ', B),   # "true" chữ lọt
  ('BV-CT-BO-KHONG-GOP', [(CT, "return loiCt('CT_KHONG_GOP',", "if (false) return loiCt('CT_KHONG_GOP',", 1)], r'✗ C4 ', B),
  ('BV-CT-BO-MOT-UU-DAI', [(CT, 'if (coVoucher && !ct.cho_voucher)', 'if (false)', 1)], r'✗ C1 ', B),
  ('BV-CT-BO-LUOT-TRUOC', [(CT, 'if (sdt && await demLuot(q, ct, sdt, getNow(), phien?.id) >= ct.gioi_han_so) {', 'if (false) {', 1)], r'✗ (E1|E3|F2) ', B),
  ('VS-CT-DOC-GIA-MAN', [(CT, "  const ct = phien?.ctChup ? (Number(phien.ctChup.id) === Number(body.chuong_trinh_id) ? phien.ctChup : null)",
    "  const ct0 = phien?.ctChup ? (Number(phien.ctChup.id) === Number(body.chuong_trinh_id) ? phien.ctChup : null)", 1),
    (CT, "    : phien && !phien.chiTinh ? null : await docChuongTrinhChay(q, body.chuong_trinh_id, ngay);",
     "    : phien && !phien.chiTinh ? null : await docChuongTrinhChay(q, body.chuong_trinh_id, ngay);\n  const ct = ct0 && { ...ct0, giam_pt: Number(body.giam_pt) || ct0.giam_pt };", 1)],
   r'✗ A2b ', B),   # tin % màn hình gửi
  ('BV-CT-TACH-DONG', [(CT, 'while (con > 0 && Number.isInteger(sl) && sl > 1) {', 'while (false) {', 1)], r'✗ B5 ', B),
  # ── đường tạo đơn (routes/orders.js) ──
  ('BV-CT-LUOT-KHONG-DIEU-KIEN', [(O, DIEU_KIEN_LUOT, 'WHERE ? IS NULL OR ? = 1 OR 1 OR ${chuongTrinh.SQL_LUOT} < ?`', 1)], r'✗ E6 ', B),   # hai quầy cùng lượt cuối (ca tất định)
  ('VS-CT-LUOT-DEM-HUY', [(CT, "AND o.status <> 'cancelled'", '', 1)], r'✗ E3 ', B),
  ('BV-CT-XOA-DON-SOT-SO-LUOT', [(O, 'await tx.run("DELETE FROM pos_don_ct WHERE order_id = ?", [order.id]);', '', 1)], r'✗ E5 ', B),
  ('BV-CT-GIO-VANG', [(O, 'if (!ct && flashState.is_flash_now && flashState.co_giam) {', 'if (flashState.is_flash_now && flashState.co_giam) {', 1)], r'✗ C3 ', B),
  ('BV-CT-HANG-KHONG-CONG-TAC', [(O, '      if (tier && ct.cong_hang) {', '      if (tier) {', 1),
    (CT, 'return ct.cong_hang && Number.isInteger(v) && v > 0', 'return Number.isInteger(v) && v > 0', 1)], r'✗ C2b ', B),
  ('VS-CT-HANG-PT-THUONG', [(O, 'for (const it of orderItems) tiLeHang.set(it, chuongTrinh.ptHangCt(ct, idHangKhach));',
    'for (const it of orderItems) tiLeHang.set(it, tiLeKhach(it));', 1)], r'✗ C6 ', B),   # dùng % hạng thường (10) thay % chương trình (5)
  ('BV-CT-BO-CHAN-PT', [(O, 'if (ct && (discountCodeId && finalDiscountType === "percent" || dsVoucher.some((v) => v.loai === "percent"))) {', 'if (false) {', 1)],
   r'✗ C8 ', B),
  ('BV-CT-DIEM-KHONG-TAT', [(O, 'const ctKhongDiem = !!ct && !ct.tich_diem;', 'const ctKhongDiem = false;', 1)], r'✗ (D1|D2) ', B),
  ('VS-CT-TONG-BO-GIAM', [(O, '      subtotal - giamCt - flashDiscountAmount - giamDot - tierDiscountAmount - finalDiscountAmount - giamVoucher + phiKhachTra,',
    '      subtotal - flashDiscountAmount - giamDot - tierDiscountAmount - finalDiscountAmount - giamVoucher + phiKhachTra,', 1)], r'✗ A1 ', B),
  ('VS-CT-MA-0D-VAN-TIEU', [(O, 'it.gia_ct != null ? it.gia_ct * it.quantity : it.total_price), 0);', 'it.total_price), 0);', 1)],
   r'✗ C9 ', B),   # tiền món thường theo giá gốc → mã 0đ trên đơn chỉ món miễn vẫn tiêu lượt
  # ── phiên thanh toán (utils/giuCho.js) ──
  ('BV-CT-PHIEN-BO-CHUP', [(GC, 'ctChup: phien.ct_chup ? JSON.parse(phien.ct_chup) : null,', 'ctChup: null,', 1)], r'✗ F3 ', B),
  ('BV-CT-PHIEN-KHONG-GIU-LUOT', [(CT, "WHERE p.trang_thai = 'cho' AND p.het_han > ?", "WHERE 0 AND p.het_han > ?", 1)], r'✗ F2 ', B),
  # ── ảnh bắt buộc (routes/chuong-trinh.js + utils/anhThe.js) ──
  ('BV-CT-BO-KIEM-ANH', [(RC, "  if (g.dang_bat) return traLoi(res, thanLoi('CT_THIEU_ANH'));", '', 1)], r'✗ I1 ', B),
  ('VS-CT-XOA-ANH-KHI-BAT', [(AT, 'const chan = truocXoa ? await truocXoa(Number(goc.id)) : null;', 'const chan = null;', 1)], r'✗ I3 ', B),
  ('VS-CT-KHONG-HAN-BO-KIEM', [(RC, "khongHan !== false || ngayHoacTrong(g.ket_thuc) !== null,", 'true,', 1)], r'✗ I6 ', B),
  ('VS-CT-HANG-PT-TRAN', [(RC, 'so(x, 0, ctLuat.PT_HANG_TOI_DA))', 'so(x, 0, 100))', 1)], r'✗ I7 ', B),
  # ── Đối soát + bất biến I23 ──
  ('BV-CT-I23-BO-PHEP', [(BB, "if (r.d_id == null) return [`${d}có ${so(r.n_dong)} dòng giá chương trình mà không có dòng sổ chương trình`];", 'if (r.d_id == null) return [];', 1),
    (BB, 'if (so(r.giam_dong) !== so(r.giam_ct) || so(r.giam_ct) !== so(r.tien_mien) + so(r.tien_giam)) {', 'if (false) {', 1)], r'✗ H3 ', B),
  ('VS-CT-I23-BO-DIEM', [(BB, 'if (!so(r.tich_diem) && (so(r.tien_hang_diem) !== 0 || so(r.n_diem) > 0)) {', 'if (false) {', 1)], r'✗ D5 ', B),
  ('VS-CT-DOI-SOAT-TINH-DON-HUY', [(DS, "JOIN pos_orders o ON o.id = d.order_id WHERE o.status = 'completed' AND DATE(o.created_at) BETWEEN ? AND ?",
    "JOIN pos_orders o ON o.id = d.order_id WHERE DATE(o.created_at) BETWEEN ? AND ?", 1)], r'✗ H1 ', B),
  # ── tiền đã trả từng dòng (hoàn / đền / điểm thật) ──
  ('BV-CT-DA-TRA-GIA-GOC', [(TD, 'const giaDongDaTra = (d) => Number(d.flash_unit_price || d.tier_unit_price || (d.gia_ct ?? d.unit_price) || 0);',
    'const giaDongDaTra = (d) => Number(d.flash_unit_price || d.tier_unit_price || d.unit_price || 0);', 1)], r'✗ G1 ', B),
  # ── công tắc món ở Kho ──
  ('BV-KHO-BO-GHI-KHONG-VAO-CT', [(KM, "  if ('khong_vao_ct' in b) doi.khong_vao_ct =", "  if (false) doi.khong_vao_ct =", 1)], r'✗ K1 ', B),
  ('VS-KHO-KHONG-VAO-CT-NHAN-LA', [(KM, '[0, 1, true, false].includes(b.khong_vao_ct) ? Number(b.khong_vao_ct) : null;', 'Number(b.khong_vao_ct) ? 1 : 0;', 1)], r'✗ K1 ', B),
  # ── sao lưu / ẩn danh / nhãn / hợp đồng ──
  ('BV-CT-BACKUP-KHOI-PHUC', [(BK, "  'pos_don_ct',   // CT-1b: file cũ", "  // 'pos_don_ct',   // CT-1b: file cũ", 1)], r'✗ L1 ', B),
  ('BV-CT-AN-DANH', [(XT, "  { bang: 'pos_don_ct', sdt: ['sdt'] },", '', 1)], r'✗ L2 ', B),
  ('BV-CT-DON-THU', [('server/utils/donThu.js', "  'pos_don_ct',   // CT-1b:", "  // 'pos_don_ct',   // CT-1b:", 1)], r'✗ L5 ', B),
  ('BV-CT-NHAN-COT', [(NK, "giam_pt: '% giảm các món còn lại', ", '', 1)], r'✗ L3 ', B),
  ('BV-CT-HOP-DONG', [(HD, '"data[].kieu", "data[].kenh", "data[].anh", "data[].bat_dau", "data[].ket_thuc"', '', 1)], r'✗ J2 ', B),
]


def ban_sao(thay):
  """Chép server/ + cong_cu/ + client/src ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_ct1b_')
  shutil.copytree(os.path.join(GOC, 'server'), os.path.join(tmp, 'server'), ignore=shutil.ignore_patterns('node_modules'))
  shutil.copytree(os.path.join(GOC, 'cong_cu'), os.path.join(tmp, 'cong_cu'), ignore=shutil.ignore_patterns('node_modules'))
  os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules'))
  shutil.copytree(os.path.join(GOC, 'client', 'src'), os.path.join(tmp, 'client', 'src'))
  shutil.copy(os.path.join(GOC, 'client', 'package.json'), os.path.join(tmp, 'client', 'package.json'))
  os.symlink(os.path.join(GOC, 'client', 'node_modules'), os.path.join(tmp, 'client', 'node_modules'))
  shutil.copy(os.path.join(GOC, HD), os.path.join(tmp, HD))   # ca J2 đọc hợp đồng cạnh cong_cu/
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
  r = subprocess.run(['node', os.path.join(tmp, 'cong_cu', bai)], cwd=tmp, capture_output=True, text=True, timeout=600)
  return r.returncode, re.sub(r'\x1b\[\d+m', '', (r.stdout or '') + (r.stderr or ''))


def chay(ten, thay, mau, bai):
  tmp, loi = ban_sao(thay)
  try:
    if loi:
      return ten, 'HỎNG', loi
    ma, ra = chay_bai(tmp, bai)
    hong = [l.strip() for l in ra.splitlines() if '✗' in l]
    if not re.search(r'\d+ đạt · \d+ hỏng', ra):
      return ten, 'LẠC', 'bài sập (không in dòng tổng): ' + (ra.strip().splitlines()[-1][:160] if ra.strip() else '')
    if ma == 0:
      return ten, 'SỐNG', 'bài xanh trọn'
    khop = [l for l in hong if re.search(mau, l)]
    ids = ' '.join(dict.fromkeys(re.findall(r'✗ (\S+)', '\n'.join(hong))))   # in MỌI ca đỏ — bảng ghi đúng ca thật sự đỏ
    return (ten, 'BẮT', f'{khop[0][:110]} · đỏ: {ids}') if khop else (ten, 'LẠC', f'đỏ nhưng không khớp {mau}: ' + ' | '.join(h[:60] for h in hong[:3]))
  except subprocess.TimeoutExpired:
    return ten, 'LẠC', 'quá hạn 600 s'
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


def doi_chung(bai):
  tmp, _ = ban_sao([])
  try:
    ma, ra = chay_bai(tmp, bai)
    m = re.search(r'(\d+) đạt · (\d+) hỏng', ra)
    return ma == 0 and m is not None and m.group(2) == '0', (m.group(0) if m else ra[-200:])
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


if __name__ == '__main__':
  if '--help' in sys.argv or '-h' in sys.argv:
    print(__doc__); sys.exit(0)
  if '--liet-ke' in sys.argv:
    for t, *_ in DOT_BIEN: print(t)
    sys.exit(0)
  chon = [a for a in sys.argv[1:] if not a.startswith('--')]
  ds = [d for d in DOT_BIEN if not chon or d[0] in chon]
  if chon and len(ds) != len(chon):
    sys.exit('tên không có trong danh sách: ' + ', '.join(set(chon) - {d[0] for d in ds}))
  for bai in sorted({d[3] for d in ds}):
    ok, dong = doi_chung(bai)
    print(f'ĐỐI CHỨNG {bai} (bản chưa đột biến): {"XANH" if ok else "ĐỎ"} · {dong}')
    if not ok:
      sys.exit('đối chứng đỏ — không chạy đột biến (K3)')
  with ThreadPoolExecutor(max_workers=3) as ex:
    kq = list(ex.map(lambda d: chay(*d), ds))
  for ten, tt, ghi in kq: print(f'{tt:5} {ten} — {ghi}')
  dem = {t: sum(1 for _, x, _ in kq if x == t) for t in ('BẮT', 'SỐNG', 'HỎNG', 'LẠC')}
  print(f'TỔNG {len(kq)} đột biến · BẮT {dem["BẮT"]} · SỐNG {dem["SỐNG"]} · HỎNG {dem["HỎNG"]} · LẠC {dem["LẠC"]}')
  sys.exit(0 if dem['BẮT'] == len(kq) else 1)
