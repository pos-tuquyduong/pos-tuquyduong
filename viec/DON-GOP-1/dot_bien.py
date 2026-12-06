#!/usr/bin/env python3
"""DON-GOP-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/DON-GOP-1/dot_bien.py [tên...]          (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/DON-GOP-1/dot_bien.py --liet-ke          (chỉ in danh sách)
    python3 viec/DON-GOP-1/dot_bien.py --goc <sha>        (bằng chứng ĐỎ: bài hiện tại trên server/ + client/src/ của commit sha)

Khuôn viec/KH-THE-1/dot_bien.py: chép server/ và client/src/ + client/package.json ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink),
thay chuỗi (mỗi chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy `node cong_cu/thu_DONGOP1.js --goc <bản sao>`.
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập (thoát 2) hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG.
Không đụng server/ thật, data/, Turso.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
G = 'client/src/pages/Orders/donGop.js'
DS = 'client/src/pages/Orders/DanhSachDon.jsx'
PB = 'client/src/pages/Orders/PhanBuoc.jsx'
OR = 'client/src/pages/Orders.jsx'
MENU = 'client/src/pages/QuanLy/menu.js'
APP = 'client/src/App.jsx'
Q = 'server/utils/donQuay.js'
R = 'server/routes/orders.js'

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── donGop.js: bước ──
  ('VS-buoc-app-doi-thu-tu', [(G, "const TIEN_TRINH_APP = ['', 'dang_lam', 'xong'];", "const TIEN_TRINH_APP = ['', 'xong', 'dang_lam'];", 1)], r'✗ A1 '),
  ('VS-buoc-giao-bo-tim-tai-xe', [(G, "export const MA_BUOC_GIAO = ['cho_quan_nhan', 'dang_pha', 'tim_tai_xe', 'co_tai_xe', 'dang_giao', 'da_giao'];",
                                   "export const MA_BUOC_GIAO = ['cho_quan_nhan', 'dang_pha', 'co_tai_xe', 'dang_giao', 'da_giao'];", 1)], r'✗ A2 '),
  ('BV-buoc-giao-tu-the', [(G, "  if (d.giao) {\n    const i = MA_BUOC_GIAO", "  if (false) {\n    const i = MA_BUOC_GIAO", 1)], r'✗ A3 '),
  ('VS-cho-giao-loi-het-cho', [(G, "d.giao.buoc !== 'da_giao' && d.giao.buoc !== 'da_huy' && !d.giao.dong;", "d.giao.buoc !== 'da_giao' && d.giao.buoc !== 'da_huy' && d.giao.buoc !== 'giao_loi' && !d.giao.dong;", 1)], r'✗ A7 '),
  ('VS-nhan-giao-theo-tien-trinh', [(G, "(d.giao ? d.giao.buoc === 'cho_quan_nhan' : !d.tien_trinh_quay)", "!d.tien_trinh_quay", 1)], r'✗ A11 '),
  # ── donGop.js: lọc · đếm · tổng · chữ nút · hành động ──
  ('VS-loc-app-bo-giao', [(G, "(loc === 'app' && d.nguon === 'app')", "(loc === 'app' && d.nguon === 'app' && !d.giao)", 1)], r'✗ A8 '),
  ('VS-loc-quay-gom-app', [(G, "(loc === 'quay' && d.nguon !== 'app')", "(loc === 'quay')", 1)], r'✗ A8 '),
  ('BV-loc-bo-chi-cho', [(G, "(!chiCho || dangCho(d))", "(!chiCho || true)", 1)], r'✗ A10 '),
  ('VS-tong-cong-don-huy', [(G, "!laHuy(d) && !Number(d.la_don_nap)", "!Number(d.la_don_nap)", 1)], r'✗ A14 '),
  ('VS-tong-cong-don-nap', [(G, "!laHuy(d) && !Number(d.la_don_nap)", "!laHuy(d)", 1)], r'✗ A14 '),
  ('BV-tong-tu-truoc', [(G, "const homNay = ds.filter((d) => !d.tu_truoc);", "const homNay = ds;", 1)], r'✗ A14 '),
  ('VS-chu-nut-tam-dung-bo', [(G, "if (tt?.bat && tt.tam_dung_app)", "if (false)", 1)], r'✗ A12 '),
  ('BV-chu-nut-nhan-in', [(G, "chu: tt?.bat ? 'Nhận + In' : 'Nhận'", "chu: 'Nhận'", 1)], r'✗ A12 '),
  ('VS-hanh-dong-co-nut-thu', [(G, "return ['mo_ban_hang'];", "return ['mo_ban_hang', 'thu'];", 1)], r'✗ A13 '),
  # ── giao diện: DanhSachDon · PhanBuoc ──
  ('VS-ui-dong-co-nut-thu', [(DS, ">Mở ở Bán hàng</button>}", ">Mở ở Bán hàng</button>}\n                      {hd === 'mo_ban_hang' && <button className=\"btn btn-primary\">Thu tiền</button>}", 1)], r'✗ D4 '),
  ('BV-ui-ghi-chu-tam-dung', [(DS, "{hd === 'nhan' && ghiChu && <div className=\"dg-ghi-chu\">{ghiChu}</div>}", "", 1)], r'✗ D3 '),
  ('VS-ui-tong-cong-don-huy', [(DS, "{tong.n} đơn · {tien(tong.tien)}", "{tong.n} đơn · {tien(ds.reduce((s, x) => s + Number(x.total || 0), 0))}", 1)], r'✗ D5 '),
  ('BV-ui-bo-do-hang-cho', [(DS, "${choNhan(o) ? ' dg-cho' : ''}", "", 1)], r'✗ D2 '),
  ('BV-ui-nut-nhan', [(DS, "{hd === 'nhan' && <button", "{false && <button", 1)], r'✗ D2 '),
  ('VS-ui-chu-nut-nhan-cung', [(DS, "const { chu, ghiChu } = chuNutNhan(tt);", "const { chu, ghiChu } = { chu: 'Nhận + In', ghiChu: null };", 1)], r'✗ D3 '),
  ('BV-ui-theo-doi-giao', [(PB, "{d.giao && (\n        <div id=\"theo-doi-giao\"", "{false && (\n        <div id=\"theo-doi-giao\"", 1)], r'✗ D10 '),
  ('VS-ui-goi-tai-xe-sai-so', [(PB, "href={`tel:${xe.sdt}`}", "href={`tel:${d.giao.sdt_nhan}`}", 1)], r'✗ D10 '),
  ('VS-ui-gio-buoc-lech', [(PB, "return [d.created_at, m.nhan_luc, m.goi_luc, m.co_xe_luc, m.lay_hang_luc, m.xong_luc];", "return [m.nhan_luc, m.goi_luc, m.co_xe_luc, m.lay_hang_luc, m.xong_luc, d.created_at];", 1)], r'✗ D10 '),
  # ── Orders.jsx: nối việc ──
  ('VS-orders-xong-goi-nham-buoc', [(OR, "xong={(o) => doiBuoc(o, 'xong')}", "xong={(o) => doiBuoc(o, 'dang-lam')}", 1)], r'✗ D16 '),
  ('BV-orders-xin-don-cho-cu', [(OR, "if (dateFrom <= today && today <= dateTo) params.cho_cu = 1;", "", 1)], r'✗ D16 '),
  # ── máy chủ: orders.js ──
  ('BV-orders-bo-gan-thong-tin', [(R, "    await donQuay.ganThongTinDon(orders);\n", "", 1)], r'✗ C1 '),
  ('BV-orders-bo-cho-cu', [(R, 'if (cho_cu === "1" && tuNgay)', 'if (false && cho_cu === "1" && tuNgay)', 1)], r'✗ C12 '),
  ('VS-orders-cho-cu-luon-bat', [(R, 'if (cho_cu === "1" && tuNgay)', 'if (tuNgay)', 1)], r'✗ C11 '),
  # ── máy chủ: donQuay.js ──
  ('VS-gan-cot-nap-luon-0', [(Q, "`(${sqlDonNap(bi)}) AS la_don_nap`", "`0 AS la_don_nap`", 1)], r'✗ C10 '),
  ('BV-gan-bo-nguon-app', [(Q, "o.nguon = a ? 'app' : 'quay';", "o.nguon = 'quay';", 1)], r'✗ C2 '),
  ('VS-gan-tai-xe-som', [(Q, "CO_TAI_XE.includes(c.trang_thai) && (c.tai_xe_ten || c.tai_xe_sdt)", "(c.tai_xe_ten || c.tai_xe_sdt)", 1)], r'✗ C8 '),
  ('VS-gan-lo-cot-the-giao', [(Q, "o.giao = c ? {\n      buoc:", "o.giao = c ? {\n      ...c, buoc:", 1)], r'✗ C9 '),
  ('VS-cho-cu-lay-ca-xong', [(Q, "WHERE p.trang_thai = 'da_thu' AND a.tien_trinh_quay <> 'xong')))", "WHERE p.trang_thai = 'da_thu')))", 1)], r'✗ C14 '),
  ('VS-cho-cu-giao-theo-tien-trinh', [(Q, "o.id NOT IN (SELECT order_id FROM pos_giao_chuyen) AND ", "", 1)], r'✗ C15 '),
  ('VS-cho-cu-the-da-dong-van-cho', [(Q, "const TRANG_THAI_GIAO_XONG = \"('xong', 'da_dong', 'huy')\";", "const TRANG_THAI_GIAO_XONG = \"('xong')\";", 1)], r'✗ C14 '),
  ('BV-gan-n-cong-1-truy-van', [(Q, "  const ids = orders.map((o) => o.id);\n  const app = new Map();", "  const ids = orders.map((o) => o.id);\n  for (const o of orders) await query('SELECT 1', []);\n  const app = new Map();", 1)], r'✗ C20 '),
  # ── menu · chuyển hướng ──
  ('VS-menu-ten-don-hang', [(MENU, "{ to: '/orders', ten: 'Đơn' },   // DON-GOP-1", "{ to: '/orders', ten: 'Đơn hàng' },   // DON-GOP-1", 1)], r'✗ B1 '),
  ('VS-menu-them-con-don-app', [(MENU, "const THEM_DIEN_THOAI = [\n  { to: '/kho', ten: 'Kho' },", "const THEM_DIEN_THOAI = [\n  { to: '/don-app', ten: 'Đơn App' },\n  { to: '/kho', ten: 'Kho' },", 1)], r'✗ B2 '),
  ('BV-so-do-van-o-don-app', [(MENU, "to === '/orders' && Number(so?.donApp) > 0", "to === '/don-app' && Number(so?.donApp) > 0", 1)], r'✗ B3 '),
  ('BV-app-bo-chuyen-huong', [(APP, 'path="don-app" element={<Navigate to="/orders?loc=app" replace />}', 'path="don-app-cu" element={<Navigate to="/orders?loc=app" replace />}', 1)], r'✗ B4 '),
  ('VS-app-chuyen-huong-mat-loc', [(APP, 'Navigate to="/orders?loc=app" replace', 'Navigate to="/orders" replace', 1)], r'✗ B4 '),
  # ── vòng sửa 1 (soát độc lập lần 1): khung giao lỗi · giao.dong · mon_tom · cách trả · dải lỗi tải · nút lạ · nối Orders.jsx ──
  ('VS-cho-giao-dong-van-cho', [(G, "d.giao.buoc !== 'da_huy' && !d.giao.dong;", "d.giao.buoc !== 'da_huy';", 1)], r'✗ A7b '),
  ('VS-buoc-dong-bo-nhan', [(G, "(d.giao.dong ? 'Giao lỗi · đã đóng' : 'Giao lỗi')", "'Giao lỗi'", 1)], r'✗ A7b '),
  ('BV-giao-bo-co-dong', [(Q, "dong: c.trang_thai === 'da_dong', ", "", 1)], r'✗ C28 '),
  ('VS-giao-dong-luon-true', [(Q, "dong: c.trang_thai === 'da_dong'", "dong: true", 1)], r'✗ C28 '),
  ('BV-ui-khung-giao-loi-roi', [(PB, "if (!b.n && !d.giao) return null;", "if (!b.n) return null;", 1)], r'✗ D17 '),
  ('VS-ui-khung-buoc-luon-ve', [(PB, "{b.n > 0 && (\n        <div id=\"khung-buoc\">", "{true && (\n        <div id=\"khung-buoc\">", 1)], r'✗ D17 '),
  ('BV-cach-tra', [(G, "NHAN_CACH_TRA[d.payment_method] || ''", "''", 1)], r'✗ A15 '),
  ('VS-cach-tra-ca-chua-thu', [(G, " || d.payment_status !== 'paid' ? ''", " ? ''", 1)], r'✗ A15 '),
  ('VS-cach-tra-ca-app', [(G, "(d.nguon === 'app' || d.giao || laHuy(d)", "(d.giao || laHuy(d)", 1)], r'✗ A15 '),
  ('BV-ui-cach-tra', [(PB, """{ct && <small className="dg-cach-tra">{ct}</small>}""", "", 1)], r'✗ D5b '),
  ('BV-ui-dai-loi-tai', [(DS, """{loiTai && <div id="loi-tai\"""", """{false && <div id="loi-tai\"""", 1)], r'✗ D18 '),
  ('BV-ui-mon', [(DS, "{o.mon_tom ? <small", "{false ? <small", 1)], r'✗ D19 '),
  ('BV-mon-tom-cho-cu', [(Q, "${COT_DON_NAP('o')}, ${COT_MON('o')}", "${COT_DON_NAP('o')}", 1)], r'✗ C16b '),
  ('BV-mon-tom-route', [(R, ",\n        ${COT_MON(\"o\")}", "", 1)], r'✗ C27 '),
  ('VS-mon-tom-lay-ca-topping', [(Q, "AND dong_cha_id IS NULL ORDER BY id)) AS mon_tom", "ORDER BY id)) AS mon_tom", 1)], r'✗ C27 '),
  ('VS-mon-tom-bo-ghi-chu', [(Q, "|| CASE WHEN COALESCE(notes, '') <> '' THEN ' (' || notes || ')' ELSE '' END AS mon", "AS mon", 1)], r'✗ C27 '),
  ('VS-ui-dong-nut-xac-nhan-tt', [(DS, ">Mở ở Bán hàng</button>}", ">Mở ở Bán hàng</button>}\n                      {hd === 'mo_ban_hang' && <button className=\"btn btn-outline\">Xác nhận TT</button>}", 1)], r'✗ D4 '),
  ('BV-orders-bo-khung-buoc', [(OR, "<KhungBuoc d={selectedOrder} />", "", 1)], r'✗ D20 '),
  ('BV-orders-bo-nut-chi-tiet', [(OR, "hanhDong(selectedOrder).map(", "[].map(", 1)], r'✗ D20 '),
  ('VS-orders-cho-cu-luon-gui', [(OR, "if (dateFrom <= today && today <= dateTo) params.cho_cu = 1;", "params.cho_cu = 1;", 1)], r'✗ D20 '),
  ('BV-orders-bo-bao-loi-tai', [(OR, "setLoiTai({ luc: gioTaiOk.current || '—' });", "", 1)], r'✗ D20 '),
  ('VS-orders-loi-tai-khong-xoa', [(OR, "      setLoiTai(null);\n", "", 1)], r'✗ D20 '),
  # ── vòng sửa 2 (soát lần 2): từng dây nối của Orders.jsx ──
  ('VS-orders-chi-tiet-mat-nguon', [(OR, "setSelectedOrder({ ...order, ...data });", "setSelectedOrder(data);", 1)], r'✗ D21 '),
  ('BV-orders-bo-nhip-15-giay', [(OR, "setInterval(() => loadOrders(true), 15000)", "setInterval(() => {}, 15000)", 1)], r'✗ D21 '),
  ('BV-orders-bo-limit-500', [(OR, "params.limit = 500;", "", 1)], r'✗ D21 '),
  ('BV-orders-bo-tai-lai-sau-nhan', [(OR, "finally { setDangBam(null); loadOrders(true); }", "finally { setDangBam(null); }", 1)], r'✗ D21 '),
  ('BV-orders-bo-tom-tat-tram-in', [(OR, "inTramApi.tomTat().then(setTt)", "Promise.resolve(null).then(setTt)", 1)], r'✗ D21 '),
  ('BV-orders-bo-gio-tai-ok', [(OR, "gioTaiOk.current = hienGio(", "void hienGio(", 1)], r'✗ D21 '),
  # ── Q4 (chủ quán 06.12): gỡ nút thu ở chi tiết đơn ──
  ('VS-orders-nut-xac-nhan-tt-tro-lai', [(OR, "{/* Nút xử lý sự cố - chỉ Manager/Owner */}", "<button>Xác nhận TT</button>\n              {/* Nút xử lý sự cố - chỉ Manager/Owner */}", 1)], r'✗ D22 '),
  ('VS-orders-goi-pay-debt-tro-lai', [(OR, "const doiBuoc = async (o, buoc) => {", "const thuNo = (o) => ordersApi.payDebt(o.id, {});\n  const doiBuoc = async (o, buoc) => {", 1)], r'✗ D22 '),
  ('VS-orders-nut-thu-no-api-post', [(OR, "{/* Nút xử lý sự cố - chỉ Manager/Owner */}", "<button onClick={() => api.post(`/orders/${selectedOrder.id}/pay-debt`, {})}>Thu nợ</button>\n              {/* Nút xử lý sự cố - chỉ Manager/Owner */}", 1)], r'✗ D22 '),
  ('BV-orders-bo-hien-con-no', [(OR, "{selectedOrder.debt_amount > 0 && (", "{false && (", 1)], r'✗ D22 '),
]


def ban_sao(thay):
  """Chép server/ + client/src/ + client/package.json ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_dongop1_')
  shutil.copytree(os.path.join(GOC, 'server'), os.path.join(tmp, 'server'), ignore=shutil.ignore_patterns('node_modules'))
  shutil.copytree(os.path.join(GOC, 'client', 'src'), os.path.join(tmp, 'client', 'src'))
  shutil.copy(os.path.join(GOC, 'client', 'package.json'), os.path.join(tmp, 'client', 'package.json'))   # "type": "module" — nhập donGop.js
  os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules'))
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


def lenh(tmp):
  return ['node', os.path.join(GOC, 'cong_cu', 'thu_DONGOP1.js'), '--goc', tmp]


def chay(ten, thay, mau):
  tmp, loi = ban_sao(thay)
  try:
    if loi:
      return ten, 'HỎNG', loi
    r = subprocess.run(lenh(tmp), cwd=GOC, capture_output=True, text=True, timeout=300)
    ra = (r.stdout or '') + (r.stderr or '')
    hong = [re.sub(r'\x1b\[[0-9;]*m', '', l).strip() for l in ra.splitlines() if '✗' in l]
    if r.returncode == 2 or 'BÀI THỬ SẬP' in ra:
      return ten, 'LẠC', 'bài sập: ' + (hong[-1] if hong else ra.strip().splitlines()[-1][:160] if ra.strip() else '')
    if r.returncode == 0:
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
    r = subprocess.run(lenh(tmp), cwd=GOC, capture_output=True, text=True, timeout=300)
    ra = (r.stdout or '') + (r.stderr or '')
    m = re.search(r'(\d+) đạt · (\d+) hỏng', re.sub(r'\x1b\[[0-9;]*m', '', ra))
    return r.returncode == 0 and m is not None and m.group(2) == '0', (m.group(0) if m else ra[-200:])
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


def chay_goc(sha):
  """Bằng chứng ĐỎ trên code chưa vá: bài HIỆN TẠI với server/ + client/src/ của commit `sha` (git archive, bản chép thật)."""
  import io, tarfile
  tmp = tempfile.mkdtemp(prefix='dotbien_dongop1_goc_')
  try:
    tar = subprocess.run(['git', 'archive', sha, 'server', 'client/src', 'client/package.json'], cwd=GOC, capture_output=True, check=True).stdout
    tarfile.open(fileobj=io.BytesIO(tar)).extractall(tmp, filter='data')
    os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules'))
    os.symlink(os.path.join(GOC, 'client', 'node_modules'), os.path.join(tmp, 'client', 'node_modules'))
    r = subprocess.run(lenh(tmp), cwd=GOC, capture_output=True, text=True, timeout=300)
    ra = re.sub(r'\x1b\[[0-9;]*m', '', ((r.stdout or '') + (r.stderr or '')).strip())
    print('\n'.join(l for l in ra.splitlines() if '✗' in l or '✓' in l or 'đạt ·' in l or 'SẬP' in l))
    print(f'GỐC {sha}: thoát {r.returncode}')
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


if __name__ == '__main__':
  if '--help' in sys.argv or '-h' in sys.argv:
    print(__doc__); sys.exit(0)
  if '--goc' in sys.argv:
    chay_goc(sys.argv[sys.argv.index('--goc') + 1]); sys.exit(0)
  chon = [a for a in sys.argv[1:] if not a.startswith('--')]
  if '--liet-ke' in sys.argv:
    for t, *_ in DOT_BIEN: print(t)
    sys.exit(0)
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
