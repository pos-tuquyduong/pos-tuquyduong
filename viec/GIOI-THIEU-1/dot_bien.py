#!/usr/bin/env python3
"""GIOI-THIEU-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/GIOI-THIEU-1/dot_bien.py [tên...]      (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/GIOI-THIEU-1/dot_bien.py --liet-ke      (chỉ in danh sách)
    python3 viec/GIOI-THIEU-1/dot_bien.py --help

Khuôn viec/VI-QUA-1/dot_bien.py: chép server/ + cong_cu/gia_lap/ ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink), thay chuỗi (mỗi
chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy bài với `--may-chu <bản sao>/server`. BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu
ĐÚNG ca phải bắt. Bài sập hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG. Không đụng server/ thật.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
G, MK, O = 'server/utils/gioiThieu.js', 'server/utils/maKhach.js', 'server/routes/orders.js'
ST, CV2, DS = 'server/routes/settings.js', 'server/routes/customers-v2.js', 'server/utils/doiSoat.js'
BK, KH = 'server/routes/backup.js', 'server/routes/kh/index.js'

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗, bài)
DOT_BIEN = [
  # ── nối vào đường có sẵn ──
  ('BV-dang-ky-khong-goi', [(MK, '        await ghiKhiDangKy(tx, sdt, maGioiThieu, now);', '', 1)], r'✗ B1a ', 'GT1'),
  ('VS-dang-ky-nuot-loi', [(MK, 'await ghiKhiDangKy(tx, sdt, maGioiThieu, now);', 'await ghiKhiDangKy(tx, sdt, maGioiThieu, now).catch(() => null);', 1)], r'✗ B1j ', 'GT1'),
  ('BV-xac-minh-khong-truyen-ma', [(KH, ', maGioiThieu: b.ma_gioi_thieu });', ' });', 1)], r'✗ B1a ', 'GT1'),
  ('BV-don-khong-chot', [(O, '    if (phone) await chotDonDau(orderId);', '', 1)], r'✗ B2a ', 'GT1'),
  ('BV-pay-debt-khong-chot', [(O, '    if (newPaymentStatus === "paid") await chotDonDau(Number(id));', '', 1)], r'✗ B2l ', 'GT1'),
  ('BV-toi-khong-gioi-thieu', [(KH, ', gioi_thieu: await gioiThieu.choKhach(phone) }, phone) });', ' }, phone) });', 1)], r'✗ C1a ', 'GT1'),
  ('BV-quay-khong-hien', [(CV2, ',\n    gioi_thieu: await gioiThieu.choQuay(phone) });', ' });', 1)], r'✗ B3a ', 'GT1'),
  ('BV-backup-khong-khoa', [(BK, "  'pos_gioi_thieu',   // GIOI-THIEU-1", '  // GIOI-THIEU-1', 1)], r'✗ M3 ', 'GT1'),
  # ── cài đặt ──
  ('VS-settings-khong-chi-chu', [(ST, "      if (req.user.role !== 'owner') return res.status(403).json({ success: false, error: 'Chỉ chủ quán đổi cài đặt giới thiệu",
                                  "      if (false) return res.status(403).json({ success: false, error: 'Chỉ chủ quán đổi cài đặt giới thiệu", 1)], r'✗ A1d ', 'GT1'),
  ('BV-settings-khong-kiem', [(ST, '      if (loiGT) return', '      if (false) return', 1)], r'✗ A1b ', 'GT1'),
  ('VS-mau-tat-van-dung', [(G, "SELECT * FROM pos_mau_voucher WHERE id = ? AND bat = 1", "SELECT * FROM pos_mau_voucher WHERE id = ?", 1)], r'✗ A1b ', 'GT1'),
  ('VS-tran-4-chu-so', [(G, r"/^\d{1,3}$/.test", r"/^\d{1,4}$/.test", 1)], r'✗ A1c ', 'GT1'),
  ('VS-tran-mac-dinh', [(G, 'const TRAN_MAC_DINH = 10;', 'const TRAN_MAC_DINH = 5;', 1)], r'✗ A1a ', 'GT1'),
  # ── mã ──
  ('VS-ma-la-sdt', [(G, '[sinhMa(), phone]', '[phone.slice(-8), phone]', 1)], r'✗ A2a ', 'GT1'),
  # ── B1 đăng ký ──
  ('VS-bo-khach-moi-that', [(G, ' || await coDonChuaHuy(sdt, null, tx)', '', 1)], r'✗ B1f ', 'GT1'),
  ('VS-tu-moi', [(G, ' || nguoi.phone === sdt', '', 1)], r'✗ B1h ', 'GT1'),
  ('VS-bo-kiem-changes-dang-ky', [(G, '  if (chiem.changes !== 1) return null;\n  const id', '  const id', 1)], r'✗ B1i ', 'GT1'),
  ('VS-ma-phan-biet-hoa', [(G, "v.trim().toUpperCase()", "v.trim()", 1)], r'✗ B1b ', 'GT1'),
  ('VS-ma-dai-khong-chan', [(G, 'ma && ma.length <= DAI_NHAP_TOI_DA && ', 'ma && ', 1)], r'✗ B1k ', 'GT1'),
  ('VS-ma-dai-chan-16', [(G, 'ma.length <= DAI_NHAP_TOI_DA', 'ma.length < DAI_NHAP_TOI_DA', 1)], r'✗ B1k ', 'GT1'),
  # ── B2 đơn đầu ──
  ('VS-bo-kiem-changes-chot', [(G, '      if (chiem.changes !== 1) { await tx.rollback(); return null; }\n', '', 1)], r'✗ B2g ', 'GT1'),
  ('VS-kiem-roi-ghi', [(G, "WHERE id = ? AND don_id IS NULL', [orderId, luc, ql.id]", "WHERE id = ?', [orderId, luc, ql.id]", 1)], r'✗ B2g ', 'GT1'),
  ('VS-do-som-khong-loc', [(G, '      WHERE o.id = ? AND g.don_id IS NULL`, [orderId]);', '      WHERE o.id = ?`, [orderId]);', 1)], r'✗ B2s ', 'GT1'),
  ('VS-quen-null-tien-hang-diem', [(G, 'tienTinhDiem({ ...o, tien_hang_diem: null }) > 0', 'tienTinhDiem(o) > 0', 1)], r'✗ B2r ', 'GT1'),
  ('VS-tien-that-tinh-qua', [(G, 'tienTinhDiem({ ...o, tien_hang_diem: null }) > 0', 'tienTinhDiem({ ...o, tien_hang_diem: null, qua_amount: 0 }) > 0', 1)], r'✗ B2c ', 'GT1'),
  ('VS-bo-tai-khoan-khoi-tien-that', [(G, 'tienTinhDiem({ ...o, tien_hang_diem: null }) > 0',
                                      'tienTinhDiem({ ...o, tien_hang_diem: null, balance_amount: 0, parent_balance_amount: 0 }) > 0', 1)], r'✗ B2o ', 'GT1'),
  ('VS-tinh-phi-giao', [(G, 'tienTinhDiem({ ...o, tien_hang_diem: null }) > 0', 'tienTinhDiem({ ...o, tien_hang_diem: null, shipping_fee: 0 }) > 0', 1)], r'✗ B2q ', 'GT1'),
  ('VS-bo-da-thu-du', [(G, "o.status = 'completed' AND o.payment_status = 'paid'`, [orderId]", "o.status = 'completed'`, [orderId]", 1)], r'✗ B2p ', 'GT1'),
  ('VS-bo-dieu-kien-co-mon', [(G, 'Number(o.co_mon) === 1 && ', '', 1)], r'✗ B2c ', 'GT1'),
  ('VS-tran-lon-hon-bang', [(G, 'luc.slice(0, 7))) >= cd.tran', 'luc.slice(0, 7))) > cd.tran', 1)], r'✗ B2e ', 'GT1'),
  ('VS-tran-khong-theo-thang', [(G, "AND ket_qua = 'da_phat' AND SUBSTR(chot_luc, 1, 7) = ?`, [sdt, thang]", "AND ket_qua = 'da_phat'`, [sdt]", 1)], r'✗ B2f ', 'GT1'),
  ('VS-cong-tac-tat-van-phat', [(G, '      if (cd.bat) {\n        ketQua =', '      if (true) {\n        ketQua =', 1)], r'✗ B2k ', 'GT1'),
  ('VS-chot-nem-ra-don', [(G, "    console.error('⚠️ GIOI-THIEU-1: lỗi chốt thưởng giới thiệu (bỏ qua, đơn vẫn xong — đơn sau tự chốt):', err.message);\n    return null;",
                           '    throw err;', 1)], r'✗ B2m ', 'GT1'),
  # ── C1 /toi ──
  ('VS-toi-them-truong', [(G, 'tran_thang: cd.tran,\n    bat: cd.bat };', 'tran_thang: cd.tran,\n    bat: cd.bat, sdt: phone };', 1)], r'✗ C1a ', 'GT1'),
  ('VS-toi-theo-tham-so', [(KH, 'gioiThieu.choKhach(phone)', 'gioiThieu.choKhach(req.query.sdt || phone)', 1)], r'✗ C1d ', 'GT1'),
  ('VS-toi-tat-van-ma', [(G, 'return { ma: cd.bat ? await layMa(phone) : null, da_moi: await daMoi(phone), da_thuong_thang',
                          'return { ma: await layMa(phone), da_moi: await daMoi(phone), da_thuong_thang', 1)], r'✗ C1c ', 'GT1'),
  # ── D1 đối soát ──
  ('VS-doisoat-tinh-don-huy', [(DS, "WHERE g.nguon = 'gioi_thieu' AND o.status = 'completed'\n        AND DATE(o.created_at) BETWEEN ? AND ?) AS gt_dung",
                                "WHERE g.nguon = 'gioi_thieu'\n        AND DATE(o.created_at) BETWEEN ? AND ?) AS gt_dung", 1)], r'✗ D1c ', 'GT1'),
  ('BV-doisoat-tien-giam', [(DS, 'tien_giam: so(vc[0].gt_giam)', 'tien_giam: 0', 1)], r'✗ D1a ', 'GT1'),
]

BAI = {'GT1': 'thu_GIOITHIEU1.js'}
TONG = r'\d+ đạt · \d+ hỏng'


def ban_sao(thay):
  """Chép server/ + cong_cu/gia_lap/ ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_gioithieu1_')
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
    for d in DOT_BIEN: print(f'{d[0]:30} → {BAI[d[3]]} · mẫu {d[2]}')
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
  for t, tt, ly in kq: print(f'  {tt:5} {t:30} {ly}')
  bat = sum(1 for _, tt, _ in kq if tt == 'BẮT')
  print(f'\nĐỘT BIẾN GIOI-THIEU-1: {bat}/{len(kq)} bị bắt')
  sys.exit(0 if bat == len(kq) else 1)
