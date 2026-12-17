#!/usr/bin/env python3
"""LAM-TRON-1a — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/LAM-TRON-1/dot_bien.py [tên...]           (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/LAM-TRON-1/dot_bien.py --liet-ke          (chỉ in danh sách)
    python3 viec/LAM-TRON-1/dot_bien.py --help

Khuôn viec/KENH-1/dot_bien.py: chép server/ + cong_cu/ + client/src ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink), thay chuỗi (mỗi chuỗi
phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy bài thử TRONG bản sao (`node <tạm>/cong_cu/<bài>` — bài đọc server/ cạnh nó).
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG. Không đụng server/ thật, data/, Turso.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
LT, GC, TT = 'server/utils/lamTron.js', 'server/utils/giuCho.js', 'server/routes/thanh-toan.js'
O, TD, DS = 'server/routes/orders.js', 'server/utils/tienDaTra.js', 'server/utils/doiSoat.js'
DT, HD, MK = 'server/utils/donThu.js', 'server/routes/hoaDon.js', 'server/utils/manKhach.js'
TI, WA, LS = 'server/routes/tiers.js', 'server/routes/wallets.js', 'server/utils/lichSuVi.js'
BB = 'cong_cu/gia_lap/bat_bien.js'
QT, QTT, QH, QHT = 'client/src/pages/BanHang/tinh.js', 'client/src/pages/BanHang/ThuTien.jsx', 'client/src/utils/hoaDon.js', 'client/src/pages/CaiDat/HangThe.jsx'
QBM, QIP = 'client/src/pages/BanHang/BanHangMoi.jsx', 'client/src/components/InvoicePreview.jsx'
QPR = 'client/src/components/InvoicePrint.jsx'
B = 'thu_LAMTRON1.js'

NGUONG = 'if (le <= NGUONG_TRON_XUONG) return { lam_tron: -le, trang_thai: null };'
TRON_O = 'const tron = Number(cash_amount) > 0 && !donKhongLamTron({ goi_nap_id, gift_card }) ? lamTronTienMat(Number(cash_amount), { vaoVi: !!phone }) : null;'

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗, bài)
DOT_BIEN = [
  # ── hàm làm tròn (máy chủ + bản sao quầy) ──
  ('VS-NGUONG-500-TRON-LEN', [(LT, NGUONG, NGUONG.replace('<=', '<'), 1)], r'✗ A1 ', B),
  ('VS-VAO-VI-TRON-XUONG', [(LT, 'if (vaoVi) return', 'if (vaoVi && le > NGUONG_TRON_XUONG) return', 1)], r'✗ A1 ', B),
  ('VS-MAC-DINH-VAO-VI', [(LT, '{ vaoVi = false } = {}', '{ vaoVi = true } = {}', 1)], r'✗ A2 ', B),
  ('BV-LAM-TRON-MAY-CHU', [(LT, 'if (le <= 0) return', 'if (true) return', 1)], r'✗ A1 ', B),
  ('VS-QUAY-NGUONG', [(QT, NGUONG, NGUONG.replace('<=', '<'), 1)], r'✗ A1 ', B),
  ('VS-QUAY-NAP-VAN-TRON', [(QT, '(khongTron ? 0 :', '(false ? 0 :', 1)], r'✗ A5 ', B),
  ('VS-THU-TIEN-TO-THO', [(QTT, '{danhSachTo(tm).map(', '{danhSachTo(phaiTra).map(', 1)], r'✗ A6 ', B),
  # ── phiên thanh toán ──
  ('BV-PHIEN-TIEN-MAT-THU', [(GC, 'const tienMatThu = (p) => p.con_lai + lamTronPhien(p);', 'const tienMatThu = (p) => p.con_lai;', 1)], r'✗ (B1b|B4) ', B),   # cổng taoDonGoc (vòng sửa 1) chặn trước → B1b đỏ
  ('VS-TOM-PHIEN-0', [(GC, 'lam_tron: lamTronPhien(p), het_han', 'lam_tron: 0, het_han', 1)], r'✗ B1 ', B),
  ('VS-CHOT-KHACH-DUA-THO', [(GC, 'Number(them.khachDua ?? thu)', 'Number(them.khachDua ?? phien.con_lai)', 1)], r'✗ B1c ', B),
  ('VS-TRON-MOI-CACH-TRA', [(GC, "(p.cach === 'tien_mat' && !donKhongLamTron", "(true && !donKhongLamTron", 1)], r'✗ B9 ', B),
  ('VS-PHIEN-NAP-VAN-TRON', [(GC, "p.cach === 'tien_mat' && !donKhongLamTron(JSON.parse(p.than || '{}'))", "p.cach === 'tien_mat'", 1)], r'✗ B12b ', B),
  ('VS-KHONG-TRON-BO-NAP', [(LT, 'don?.gift_card != null || don?.goi_nap_id != null', 'don?.gift_card != null', 1)], r'✗ B12b? ', B),
  ('VS-KHONG-TRON-BO-GIFT', [(LT, 'don?.gift_card != null || don?.goi_nap_id != null', 'don?.goi_nap_id != null', 1)], r'✗ B12c ', B),
  ('BV-THANH-TOAN-KIEM', [(TT, '>= tienMatThu(p)))', '>= p.con_lai))', 1)], r'✗ (B2|B4) ', B),   # B4 được cổng taoDonGoc che (cùng mã lỗi) → B2 (tròn xuống bị chặn oan) bắt
  # ── ghi đơn (taoDonGoc) ──
  ('BV-TAO-DON-TRON', [(O, TRON_O, 'const tron = null;', 1)], r'✗ B1b ', B),
  ('VS-TAO-DON-NAP-TRON', [(O, TRON_O, TRON_O.replace(' && !donKhongLamTron({ goi_nap_id, gift_card })', ''), 1)], r'✗ B12 ', B),
  ('VS-TAO-DON-VAO-VI-SAI', [(O, TRON_O, TRON_O.replace('{ vaoVi: !!phone }', '{ vaoVi: false }'), 1)], r'✗ B5 ', B),
  ('BV-GHI-VI-LE', [(O, "if (tron?.trang_thai === 'vao_vi') {", 'if (false) {', 1)], r'✗ B5 ', B),
  ('BV-MA-BILL-CHO', [(O, "if (tron?.trang_thai === 'cho') signupCode = await ghiMaBill(tx", 'if (false) signupCode = await ghiMaBill(tx', 1)], r'✗ I1 ', B),
  ('VS-TRA-LAI-THO', [(O, '? Number(cash_received) - (Number(cash_amount) + tron.lam_tron) : change_amount;', '? Number(cash_received) - Number(cash_amount) : change_amount;', 1)],
   r'✗ B11 ', B),
  ('BV-THANG-KHACH-DUA', [(O, 'if (coKiemDua && Number(cash_received) < Number(cash_amount) + tron.lam_tron)', 'if (false)', 1)], r'✗ B11b ', B),
  ('VS-THANG-SO-THO', [(O, '< Number(cash_amount) + tron.lam_tron)', '< Number(cash_amount))', 1)], r'✗ B11b ', B),
  ('VS-THANG-NGUONG-1D', [(O, '< Number(cash_amount) + tron.lam_tron)', '< Number(cash_amount) + tron.lam_tron - 1)', 1)], r'✗ B11d ', B),
  ('VS-THANG-SIET',[(O, '< Number(cash_amount) + tron.lam_tron)', '< Number(cash_amount) + Math.abs(tron.lam_tron))', 1)], r'✗ B11c ', B),
  # ── huỷ / hoàn / đơn thử ──
  ('BV-HOAN-THEO-LAM-TRON', [(O, 'tienMat = tienMatHoan(order)', "tienMat = Number(order.cash_amount || 0)", 1)], r'✗ E1 ', B),
  ('VS-HOAN-GOM-LE-VI', [(O, 'return Number(order.cash_amount || 0) + lt - (daVaoVi ? lt : 0);', 'return Number(order.cash_amount || 0) + lt;', 1)], r'✗ E3 ', B),
  ('BV-HUY-TIEN-LE', [(O, '  await huyTienLe(tx, order, { thu, nguoi: user.username, now });', '', 1)], r'✗ E1 ', B),
  ('VS-DON-THU-KHONG-THU-HOI', [(O, "if (thu && order.tien_le_trang_thai === 'vao_vi'", "if (false && order.tien_le_trang_thai === 'vao_vi'", 1)], r'✗ E5 ', B),
  ('BV-TIEN-DA-TRA', [(TD, ' + Math.min(0, Number(order.lam_tron || 0))', '', 1)], r'✗ E7 ', B),
  ('VS-TIEN-DA-TRA-CONG-LEN', [(TD, 'Math.min(0, Number(order.lam_tron || 0))', 'Number(order.lam_tron || 0)', 1)], r'✗ E8b ', B),
  # ── đối soát két + khối làm tròn ──
  ('BV-KET-THEO-LAM-TRON', [(DS, "'cash_amount + COALESCE(o.lam_tron, 0)' : 'transfer_amount'", "'cash_amount' : 'transfer_amount'", 1)], r'✗ D1 ', B),
  ('VS-QUAN-BOT-SAI-DAU', [(DS, 'COALESCE(-SUM(lam_tron), 0) FROM pos_orders o WHERE lam_tron < 0', 'COALESCE(SUM(lam_tron), 0) FROM pos_orders o WHERE lam_tron < 0', 1)],
   r'✗ D2 ', B),
  ('VS-CHO-HET-HAN-DAO', [(DS, '> ?) AS lt_cho', '<= ?) AS lt_cho', 1)], r'✗ D2 ', B),
  ('BV-DON-THU-KET', [(DT, 'DATE(o.created_at) AS ngay, o.cash_amount + COALESCE(o.lam_tron, 0)', 'DATE(o.created_at) AS ngay, o.cash_amount', 1)], r'✗ I3 ', B),
  ('VS-LT-TONG-DOI-DAU', [(DS, "(SELECT COALESCE(SUM(lam_tron), 0) FROM pos_orders o WHERE o.status = 'completed' AND DATE(o.created_at) BETWEEN ? AND ?) AS lt_tong",
    "(SELECT COALESCE(-SUM(lam_tron), 0) FROM pos_orders o WHERE o.status = 'completed' AND DATE(o.created_at) BETWEEN ? AND ?) AS lt_tong", 1)], r'✗ D2 ', B),
  ('VS-LT-TONG-GOM-HUY', [(DS, "FROM pos_orders o WHERE o.status = 'completed' AND DATE(o.created_at) BETWEEN ? AND ?) AS lt_tong",
    "FROM pos_orders o WHERE DATE(o.created_at) BETWEEN ? AND ?) AS lt_tong", 1)], r'✗ I4 ', B),
  # ── hoá đơn ──
  ('BV-DUNG-LAM-TRON', [(HD, 'const lamTron = await dungLamTron(o);', 'const lamTron = null;', 1)], r'✗ C1 ', B),
  ('VS-THANH-TOAN-THO', [(HD, 'thanh_toan: so(o.total) + lt', 'thanh_toan: so(o.total)', 1)], r'✗ C1 ', B),
  ('BV-MA-TIEN-THUA', [(HD, '...(tienThua > 0 ? { tien_thua: tienThua } : {})', '', 1)], r'✗ C1b ', B),
  ('BV-DONG-LAM-TRON-BILL', [(QH, "  if (lt) {\n    dongTien.push({ khoa: 'lam_tron'", "  if (false) {\n    dongTien.push({ khoa: 'lam_tron'", 1)], r'✗ C1b ', B),
  ('VS-TM-THO', [(QH, "(k === 'tm' && lt ? lt.so_tien : 0)", '(false ? lt.so_tien : 0)', 1)], r'✗ C1b ', B),
  ('BV-TIEN-LE-VI-BILL', [(QH, "if (lt?.trang_thai === 'vao_vi') {", 'if (false) {', 1)], r'✗ C3 ', B),
  # (vòng sửa 2) màn kết thúc: hàm thuần soDuSauDon (tinh.js) + màn gọi đúng hàm; tờ dự phòng vẽ thật từ InvoicePrint
  ('BV-KET-THUC-VI-LE', [(QT, " + (dong.tien_le_trang_thai === 'vao_vi' ? Number(dong.lam_tron || 0) : 0)", '', 1)], r'✗ I6 ', B),
  ('BV-KET-THUC-GOI-HAM', [(QBM, 'balanceAfter: soDuSauDon({ kh, soDuDung: anh.soDuDung, soDuMeDung: anh.soDuMeDung, dong })',
    'balanceAfter: kh && anh.soDuDung > 0 ? Math.max(0, kh.balance - anh.soDuDung) : undefined', 1)], r'✗ I6 ', B),
  ('VS-KET-THUC-LUON-VE', [(QT, '(kh && soDuDung + soDuMeDung > 0', '(kh', 1)], r'✗ I6b ', B),
  ('BV-IN-DU-PHONG-LAM-TRON', [(QIP, '{Number(data.lam_tron) ? (', '{false ? (', 1)], r'✗ I7 ', B),
  ('BV-IN-DU-PHONG-TRUYEN', [(QPR, '    lam_tron: order.lam_tron,\n', '', 1)], r'✗ I7 ', B),
  ('VS-IN-DU-PHONG-THIEU-TM', [(QPR, '    cash_amount: order.cash_amount,', '', 1)], r'✗ I7 ', B),
  ('VS-IN-DU-PHONG-DAU', [(QIP, "{Number(data.lam_tron) > 0 ? '+' : '−'}", "{'+'}", 1)], r'✗ I7b ', B),
  ('VS-IN-DU-PHONG-LUON-VE', [(QIP, '{Number(data.lam_tron) ? (', '{true ? (', 1)], r'✗ I7c ', B),
  # (vòng sửa 4) ca vế riêng + tờ dự phòng tiền lẻ vào ví + màn Thu tiền vẽ thật
  ('VS-KET-THUC-BO-ME', [(QT, '(kh && soDuDung + soDuMeDung > 0', '(kh && soDuDung > 0', 1)], r'✗ I6c ', B),
  ('VS-IN-DU-PHONG-TRON-SAN', [(QIP, '{Number(data.lam_tron) ? (', '{data.lam_tron != null ? (', 1)], r'✗ I7d ', B),
  ('BV-IN-DU-PHONG-TIEN-LE', [(QPR, '    tien_le_trang_thai: order.tien_le_trang_thai,', '', 1)], r'✗ I7e ', B),
  ('VS-IN-DU-PHONG-LE-MOI-TT', [(QIP, "{data.tien_le_trang_thai === 'vao_vi' && (", '{data.tien_le_trang_thai && (', 1)], r'✗ I7e ', B),
  ('BV-THU-TIEN-DUOI', [(QTT, "{lt > 0 ? (khach?.phone ? ' · vào ví khách' : ' · tiền thừa chờ nhận') : ''}", '', 1)], r'✗ I8 ', B),
  ('VS-THU-TIEN-DUOI-DAO', [(QTT, "(khach?.phone ? ' · vào ví khách'", "(!khach?.phone ? ' · vào ví khách'", 1)], r'✗ I8 ', B),
  ('VS-THU-TIEN-DUOI-TRON-XUONG', [(QTT, "{lt > 0 ? (khach?.phone", "{lt !== 0 ? (khach?.phone", 1)], r'✗ I8c ', B),
  ('VS-THU-TIEN-NAP-VAN-TRON', [(QTT, 'khongTron: laNap || laGift', 'khongTron: laGift', 1)], r'✗ I8d ', B),
  # ── màn khách · hạng thẻ · loại ví · lịch sử ví · bất biến ──
  ('BV-CAM-ON', [(MK, "cam_on: { so_tien: require('./giuCho').tienMatThu(p) }", 'cam_on: { so_tien: p.con_lai }', 1)], r'✗ F1 ', B),
  ('VS-TIERS-GHI-ROUND', [(TI, 'const { tiers } = req.body || {};',
    "const { tiers } = req.body || {}; await require('../database').run(\"UPDATE pos_settings SET value = '500' WHERE key = 'tier_round_to'\");", 1)], r'✗ G1 ', B),
  ('VS-HANG-THE-CON-O', [(QHT, '<span style={{ fontSize: 12, color: \'var(--phu)\' }}>món 50.500đ', '<span style={{ fontSize: 12, color: \'var(--phu)\' }}>Làm tròn giá · món 50.500đ', 1)],
   r'✗ G2 ', B),
  ('BV-LOAI-VI', [(WA, "'xoa_tai_khoan', 'tien_le', 'tien_thua'];", "'xoa_tai_khoan'];", 1)], r'✗ (H1|B5d) ', B),
  ('VS-LICH-SU-VI-DIEU-CHINH', [(LS, "if (t.type === 'tien_le') return { loai: 'tien_le'", "if (t.type === 'tien_le_x') return { loai: 'tien_le'", 1)], r'✗ B5d ', B),
  ('BV-I21-VI', [(BB, 'if (Math.abs(so(r.vi) - phai) > 0.5)', 'if (false)', 1)], r'✗ H4 ', B),
  ('VS-I21-CHO-TINH-VI', [(BB, "phai = r.tt === 'vao_vi' || r.tt === 'da_nhan' ? lt : 0", 'phai = r.tt ? lt : 0', 1)], r'✗ H3 ', B),
  ('VS-I21-NGUONG-1000', [(BB, 'if (Math.abs(lt) > 999)', 'if (Math.abs(lt) > 1000)', 1)], r'✗ H5 ', B),
]


def ban_sao(thay):
  """Chép server/ + cong_cu/ + client/src ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_lamtron1_')
  shutil.copytree(os.path.join(GOC, 'server'), os.path.join(tmp, 'server'), ignore=shutil.ignore_patterns('node_modules'))
  shutil.copytree(os.path.join(GOC, 'cong_cu'), os.path.join(tmp, 'cong_cu'), ignore=shutil.ignore_patterns('node_modules'))
  os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules'))
  shutil.copytree(os.path.join(GOC, 'client', 'src'), os.path.join(tmp, 'client', 'src'))
  shutil.copy(os.path.join(GOC, 'client', 'package.json'), os.path.join(tmp, 'client', 'package.json'))   # ES module cho tinh.js / hoaDon.js
  os.symlink(os.path.join(GOC, 'client', 'node_modules'), os.path.join(tmp, 'client', 'node_modules'))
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
  r = subprocess.run(['node', os.path.join(tmp, 'cong_cu', bai)], cwd=tmp, capture_output=True, text=True, timeout=300)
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
    return (ten, 'BẮT', khop[0][:140]) if khop else (ten, 'LẠC', f'đỏ nhưng không khớp {mau}: ' + ' | '.join(h[:60] for h in hong[:3]))
  except subprocess.TimeoutExpired:
    return ten, 'LẠC', 'quá hạn 300 s'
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
  with ThreadPoolExecutor(max_workers=4) as ex:
    kq = list(ex.map(lambda d: chay(*d), ds))
  for ten, tt, ghi in kq: print(f'{tt:5} {ten} — {ghi}')
  dem = {t: sum(1 for _, x, _ in kq if x == t) for t in ('BẮT', 'SỐNG', 'HỎNG', 'LẠC')}
  print(f'TỔNG {len(kq)} đột biến · BẮT {dem["BẮT"]} · SỐNG {dem["SỐNG"]} · HỎNG {dem["HỎNG"]} · LẠC {dem["LẠC"]}')
  sys.exit(0 if dem['BẮT'] == len(kq) else 1)
