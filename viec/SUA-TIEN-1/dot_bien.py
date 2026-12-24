#!/usr/bin/env python3
"""SUA-TIEN-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá — đưa ĐÚNG lỗi cũ trở lại). Chạy ở GỐC kho:
    python3 viec/SUA-TIEN-1/dot_bien.py [tên...]           (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/SUA-TIEN-1/dot_bien.py --liet-ke           (chỉ in danh sách)
    python3 viec/SUA-TIEN-1/dot_bien.py --goc <sha> [bài]   (bài HIỆN TẠI trên code của commit sha; bài = tên sau thu_, mặc định SUATIEN1)
    python3 viec/SUA-TIEN-1/dot_bien.py --help

Khuôn viec/GIOVANG-1/dot_bien.py: chép server/ + client/src/ + cong_cu/ + HOP_DONG_API_KH.md + viec/SUA-TIEN-1/ ra thư mục tạm (BẢN CHÉP THẬT —
chỉ node_modules nối symlink), thay chuỗi (mỗi chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy `node <tạm>/cong_cu/thu_<bài>.js`
(bài tự lấy máy chủ ở <tạm>/server, giao diện ở <tạm>/client/src). Bài mặc định SUATIEN1; đột biến có phần tử thứ tư thì chạy bài đó.
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG.
Không đụng server/ thật, data/, Turso.
"""
import io, os, re, shutil, subprocess, sys, tarfile, tempfile, time
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
UD, GH, DS = 'server/utils/uuDai.js', 'server/utils/giaHang.js', 'server/utils/doiSoat.js'
DA, QC, OR = 'server/utils/donApp.js', 'server/utils/quaChaoMung.js', 'server/routes/orders.js'
DT, TD = 'server/utils/donThu.js', 'server/utils/tienDaTra.js'
DTH = 'server/utils/diemThat.js'
RP, RJ = 'server/routes/reports.js', 'client/src/pages/Reports.jsx'
TINH, GVQ = 'client/src/pages/BanHang/tinh.js', 'client/src/utils/gioVang.js'

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗[, bài])
DOT_BIEN = [
  # ── Q4 giảm hạng theo từng ly + C1 làm tròn số giảm (uuDai.js, giaHang.js) ──
  ('BV-P4-HANG-DONG', [(UD, '    if (coH) giamHang += giamLy(nen) * q;', '    if (coH) giamHang += Math.round(nen * q * h / 100);', 1)], r'✗ B1 '),
  ('VS-P4-GIA-LY-TRON', [(UD, 'const giamLy = (nen) => giamPhanTram(nen, h);', 'const giamLy = (nen) => nen - Math.round(nen * (1 - h / 100));', 1)], r'✗ A1 '),
  ('VS-C1-HAM-XUONG', [(UD, 'const giamPhanTram = (gia, pt) => Math.round(gia * pt / 100);', 'const giamPhanTram = (gia, pt) => Math.floor(gia * pt / 100);', 1)], r'✗ A1 '),
  ('VS-C1-DOT-XUONG', [(UD, 'g - giamPhanTram(g, d.dot_pt) : null;', 'g - Math.floor(g * d.dot_pt / 100) : null;', 1)], r'✗ A5 '),
  ('BV-C1-DOT', [(UD, 'g - giamPhanTram(g, d.dot_pt) : null;', 'Math.round(g * (1 - d.dot_pt / 100)) : null;', 1)], r'✗ A5 '),
  ('BV-C1-GV', [(GH, 'muc.pt > 0 ? gia - giamPhanTram(gia, muc.pt) :', 'muc.pt > 0 ? Math.round(gia * (1 - muc.pt / 100)) :', 1)], r'✗ A7 '),
  ('VS-C1-GV-XUONG', [(GH, 'muc.pt > 0 ? gia - giamPhanTram(gia, muc.pt) :', 'muc.pt > 0 ? gia - Math.floor(gia * muc.pt / 100) :', 1)], r'✗ A7 '),
  ('VS-P4-TIENDONG', [(GH, 'Number(d.flash_unit_price || d.tier_unit_price || d.unit_price || 0) * Number(d.quantity)',
                       'Number(d.unit_price || 0) * Number(d.quantity)', 1)], r'✗ B3b '),
  ('VS-P4-TIENDONG-GOI-TIENDATRA', [(TD, '  const gia = dong.map(tienDong);', '  const gia = dong.map((d) => Number(d.unit_price) * Number(d.quantity));', 1)], r'✗ B3c '),
  ('VS-P4-TIENDONG-GOI-DIEM', [(DTH, '  const gia = dongDon.map(tienDong);', '  const gia = dongDon.map((d) => Number(d.unit_price) * Number(d.quantity));', 1)], r'✗ B3d '),
  ('VS-P4-TIENDONG-GOI-DEN', [(DTH, '  const gia = tienDong;', '  const gia = (d) => Number(d.unit_price) * Number(d.quantity);', 1)], r'✗ B3e '),
  # ── C1 bản xem trước quầy ──
  ('BV-C1-QUAY', [(TINH, 'const gh = h ? g - giamPhanTram(g, h) : g;', 'const gh = h ? Math.round(g * (1 - h / 100)) : g;', 1)], r'✗ A10 '),
  ('BV-C1-QUAY-GV', [(GVQ, 'muc.pt > 0 ? gia - giamPhanTram(gia, muc.pt) :', 'muc.pt > 0 ? Math.round(gia * (1 - muc.pt / 100)) :', 1)], r'✗ A10 '),
  ('VS-C1-QUAY-LECH', [(TINH, 'const gh = h ? g - giamPhanTram(g, h) : g;', 'const gh = h ? g - Math.floor(g * h / 100) : g;', 1)], r'✗ B1 ', 'BH3'),
  # ── P1 két dọn dữ liệu thử = két Đối soát (doiSoat.js cauDongTienSo) ──
  ('BV-P1-TOPUP', [(DS, "`type = 'topup' AND order_id IS NULL AND COALESCE", "`type = 'topup' AND COALESCE", 1)], r'✗ E1 '),
  ('BV-P1-THU', [(DS, "'pos_orders o', sqlKhongThu('o'), 'o.id', null, [cach])", "'pos_orders o', '1 = 1', 'o.id', null, [cach])", 1)], r'✗ E[45] '),
  ('VS-P1-NAP-NGUOC', [(DS, "order_id IS NULL AND COALESCE(payment_method, 'cash') = '${cach}'",
                        "order_id IS NOT NULL AND COALESCE(payment_method, 'cash') = '${cach}'", 1)], r'✗ E[13] '),
  ('VS-P1-DONTHU-DAU', [(DT, "CASE WHEN loai = 'tra_ra' THEN -n ELSE n END AS n", 'n AS n', 1)], r'✗ E8 '),
  ('VS-P1-DONTHU-CACH', [(DT, "  const { sql, args } = cauDongTienSo('cash',", "  const { sql, args } = cauDongTienSo('transfer',", 1)], r'✗ E[2-6] '),
  # ── P2 báo cáo ngày / kỳ + màn ──
  ('BV-P2-LAMTRON', [(RP, "['cash', 'cash_amount + COALESCE(lam_tron, 0)'],", "['cash', 'cash_amount'],", 1)], r'✗ C1 '),
  ('VS-P2-LAMTRON-DAU', [(RP, "['cash', 'cash_amount + COALESCE(lam_tron, 0)'],", "['cash', 'cash_amount - COALESCE(lam_tron, 0)'],", 1)], r'✗ C1 '),
  ('BV-P2-VIME', [(RP, "['balance', 'balance_amount + COALESCE(parent_balance_amount, 0)'],", "['balance', 'balance_amount'],", 1)], r'✗ C2 '),
  ('VS-P2-NO-LUON-HIEN', [(RJ, "{so('debt') > 0 &&", "{so('debt') >= 0 &&", 1)], r'✗ D3 '),
  ('BV-P2-MAN-LAMTRON', [(RJ, '{lamTron !== 0 && <div', '{false && <div', 1)], r'✗ D2 '),
  # ── P3 App don_gia giá gốc (donApp.js chiTietDon) ──
  ('BV-P3-DONGIA', [(DA, 'oi.unit_price, oi.total_price, oi.notes, oi.co_ma,', 'oi.unit_price, oi.flash_unit_price, oi.tier_unit_price, oi.total_price, oi.notes, oi.co_ma,', 1),
                    (DA, 'don_gia: d.unit_price, thanh_tien: d.total_price,', 'don_gia: d.flash_unit_price || d.tier_unit_price || d.unit_price, thanh_tien: d.total_price,', 1)], r'✗ B4 '),
  ('VS-P3-TOPPING', [(DA, 'don_gia: t.unit_price, thanh_tien: t.total_price', 'don_gia: t.total_price, thanh_tien: t.total_price', 1)], r'✗ B5 '),
  # ── P10 phiên QR theo giờ tạo (orders.js) ──
  ('BV-P10-MA', [(OR, 'const today = phien?.taoLuc ? String(phien.taoLuc).slice(0, 10) : getToday();', 'const today = getToday();', 1)], r'✗ F2 '),
  ('VS-P10-LUON-TAOLUC', [(OR, 'const today = phien?.taoLuc ? String(phien.taoLuc).slice(0, 10) : getToday();', 'const today = String(phien?.taoLuc).slice(0, 10);', 1)], r'✗ F3b '),
  ('BV-P10-HANG', [(OR, 'getMembershipStatus(query, queryOne, () => String(phien?.taoLuc || getNow()), phone)', 'getMembershipStatus(query, queryOne, getNow, phone)', 1)], r'✗ F1 '),
  # ── C5 điểm dự kiến trừ quà (orders.js + quaChaoMung.js quaSeTru) ──
  ('VS-P10-HANG-KHONG-DU-PHONG', [(OR, '() => String(phien?.taoLuc || getNow()), phone)', '() => String(phien?.taoLuc), phone)', 1)], r'✗ B1 '),
  ('BV-C5-QUA', [(OR, ', qua_amount: await quaSeTru(phone, total, { khongQua: khongQuaDon }) }', ' }', 1)], r'✗ G1 '),
  ('VS-C5-BO-KHONGQUA', [(OR, 'qua_amount: await quaSeTru(phone, total, { khongQua: khongQuaDon }) }', 'qua_amount: await quaSeTru(phone, total, { khongQua: false }) }', 1)], r'✗ G6 '),
  # VS-C5-QUA-HET-HAN (kế hoạch) là đột biến TƯƠNG ĐƯƠNG: khaDungVi cũng bớt quà hết hạn khỏi số khả dụng → min(khả dụng, tổng) = 0, kết quả không đổi.
  # Thay bằng cách vá sai quan sát được: bỏ giới hạn số dư ví khả dụng (quà trừ tới hết tổng đơn dù ví không đủ).
  ('VS-C5-BO-KHA-DUNG', [(QC, 'quaKhiTru(qua.so_tien, Math.min(Math.max(0, await khaDungVi({ queryOne }, phone, { luc })), tong))', 'quaKhiTru(qua.so_tien, tong)', 1)],
   r'✗ G2 '),
]


def chep(tmp):
  for d in ('server', 'cong_cu'):
    shutil.copytree(os.path.join(GOC, d), os.path.join(tmp, d), ignore=shutil.ignore_patterns('node_modules'))
  shutil.copytree(os.path.join(GOC, 'client', 'src'), os.path.join(tmp, 'client', 'src'))
  shutil.copytree(os.path.join(GOC, 'viec', 'SUA-TIEN-1'), os.path.join(tmp, 'viec', 'SUA-TIEN-1'))
  shutil.copy(os.path.join(GOC, 'HOP_DONG_API_KH.md'), tmp)
  noi(tmp)


def noi(tmp):
  os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules'))
  os.symlink(os.path.join(GOC, 'client', 'node_modules'), os.path.join(tmp, 'client', 'node_modules'))


def ban_sao(thay):
  """Bản chép thật ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_suatien1_')
  chep(tmp)
  for f, goc, moi, n in thay:
    p = os.path.join(tmp, f)
    if not os.path.realpath(p).startswith(os.path.realpath(tmp) + os.sep):
      return tmp, f'{f}: đích ghi nằm NGOÀI thư mục tạm'   # K5
    s = open(p, encoding='utf-8').read()
    if s.count(goc) != n:
      return tmp, f'{f}: khớp {s.count(goc)} lần, cần {n}'
    open(p, 'w', encoding='utf-8').write(s.replace(goc, moi))
  return tmp, None


def lenh(tmp, bai='SUATIEN1'):
  return ['node', os.path.join(tmp, 'cong_cu', f'thu_{bai}.js')]


def chay(ten, thay, mau, bai='SUATIEN1'):
  tmp, loi = ban_sao(thay)
  try:
    if loi:
      return ten, 'HỎNG', loi
    r = subprocess.run(lenh(tmp, bai), cwd=tmp, capture_output=True, text=True, timeout=300)
    ra = re.sub(r'\x1b\[\d+m', '', (r.stdout or '') + (r.stderr or ''))
    hong = [l.strip() for l in ra.splitlines() if '✗' in l]
    if not re.search(r'\d+ đạt · \d+ hỏng', ra):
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
    r = subprocess.run(lenh(tmp, bai), cwd=tmp, capture_output=True, text=True, timeout=300)
    ra = re.sub(r'\x1b\[\d+m', '', (r.stdout or '') + (r.stderr or ''))
    m = re.search(r'(\d+) đạt · (\d+) hỏng', ra)
    return r.returncode == 0 and m is not None and m.group(2) == '0', (m.group(0) if m else ra[-200:])
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


def chay_goc(sha, bai):
  """Bài HIỆN TẠI (cong_cu/ của cây đang làm) trên TRỌN cây của commit `sha`."""
  tmp = tempfile.mkdtemp(prefix='dotbien_suatien1_goc_')
  try:
    tar = subprocess.run(['git', 'archive', sha], cwd=GOC, capture_output=True, check=True).stdout
    tarfile.open(fileobj=io.BytesIO(tar)).extractall(tmp, filter='data')
    shutil.copytree(os.path.join(GOC, 'cong_cu'), os.path.join(tmp, 'cong_cu'), dirs_exist_ok=True)
    noi(tmp)
    t0 = time.time()
    r = subprocess.run(lenh(tmp, bai), cwd=tmp, capture_output=True, text=True, timeout=600)
    giay = time.time() - t0
    ra = re.sub(r'\x1b\[\d+m', '', ((r.stdout or '') + (r.stderr or '')).strip())
    print('\n'.join(l for l in ra.splitlines() if '✗' in l or 'đạt ·' in l or 'Tổng' in l or 'sập' in l.lower()))
    print(f'GỐC {sha} · thu_{bai}.js: thoát {r.returncode} · {giay:.1f} s')
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


if __name__ == '__main__':
  if '--help' in sys.argv or '-h' in sys.argv:
    print(__doc__); sys.exit(0)
  if '--goc' in sys.argv:
    i = sys.argv.index('--goc')
    chay_goc(sys.argv[i + 1], sys.argv[i + 2] if len(sys.argv) > i + 2 else 'SUATIEN1'); sys.exit(0)
  if '--liet-ke' in sys.argv:
    for t, *_ in DOT_BIEN: print(t)
    sys.exit(0)
  chon = [a for a in sys.argv[1:] if not a.startswith('--')]
  ds = [d for d in DOT_BIEN if not chon or d[0] in chon]
  if chon and len(ds) != len(chon):
    sys.exit('tên không có trong danh sách: ' + ', '.join(set(chon) - {d[0] for d in ds}))
  for bai in sorted({d[3] if len(d) > 3 else 'SUATIEN1' for d in ds}):
    ok, dong = doi_chung(bai)
    print(f'ĐỐI CHỨNG thu_{bai}.js (bản chưa đột biến): {"XANH" if ok else "ĐỎ"} · {dong}')
    if not ok:
      sys.exit('đối chứng đỏ — không chạy đột biến (K3)')
  with ThreadPoolExecutor(max_workers=4) as ex:
    kq = list(ex.map(lambda d: chay(*d), ds))
  for ten, tt, ghi in kq: print(f'{tt:5} {ten} — {ghi}')
  dem = {t: sum(1 for _, x, _ in kq if x == t) for t in ('BẮT', 'SỐNG', 'HỎNG', 'LẠC')}
  print(f'TỔNG {len(kq)} đột biến · BẮT {dem["BẮT"]} · SỐNG {dem["SỐNG"]} · HỎNG {dem["HỎNG"]} · LẠC {dem["LẠC"]}')
  sys.exit(0 if dem['BẮT'] == len(kq) else 1)
