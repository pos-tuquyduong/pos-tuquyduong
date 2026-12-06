#!/usr/bin/env python3
"""BAN-THU-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/BAN-THU-1/dot_bien.py [tên...]      (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/BAN-THU-1/dot_bien.py --liet-ke      (chỉ in danh sách)

Khuôn viec/TOPPING-2/dot_bien.py: chép server/ và client/src/ ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink),
thay chuỗi (mỗi chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy `node cong_cu/thu_BANTHU1.js --may-chu <bản sao>/server`.
BẮT = thoát 1 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập (thoát 2) hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG.
Không đụng server/ thật, data/, Turso.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
BAI = 'cong_cu/thu_BANTHU1.js'
BH, P, GC, ST = 'server/kho/banHang.js', 'server/routes/products.js', 'server/utils/giuCho.js', 'server/routes/settings.js'
OR = 'server/routes/orders.js'   # không vá — đột biến canh đường XOÁ đơn đi theo phiếu, không theo công tắc (soát vòng 2)
BM, KI, TC = 'client/src/pages/BanHang/BanHangMoi.jsx', 'client/src/pages/Kho/index.jsx', 'client/src/pages/CaiDat/BanKhongKiemKho.jsx'

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── A1: một hàm đọc, giá trị mặc định ──
  ('VS-mac-dinh-bat', [(BH, "?.value === '1';", "?.value !== '0';", 1)], r'✗ T01 '),
  ('VS-doc-truthy', [(BH, "?.value === '1';", "?.value ? true : false;", 1)], r"✗ T01b|✗ T02 chủ quán gửi '0'"),
  # ── A1: cổng chủ quán, chỉ nhận 0 / 1 ──
  ('BV-bo-cong-chu-quan', [(ST, "if (KHOA_BAN_KHONG_KIEM in settings && req.user.role !== 'owner')", "if (false && KHOA_BAN_KHONG_KIEM in settings)", 1)], r'✗ T02 quản lý'),
  ('VS-cong-cho-quan-ly', [(ST, "if (KHOA_BAN_KHONG_KIEM in settings && req.user.role !== 'owner')",
    "if (KHOA_BAN_KHONG_KIEM in settings && !['owner', 'manager'].includes(req.user.role))", 1)], r'✗ T02 quản lý'),
  ('VS-cong-chi-chan-bat', [(ST, "if (KHOA_BAN_KHONG_KIEM in settings && req.user.role !== 'owner')",
    "if (String(settings[KHOA_BAN_KHONG_KIEM]) === '1' && req.user.role !== 'owner')", 1)], r'✗ T02c'),
  ('BV-bo-kiem-0-1', [(ST, '|| key === KHOA_HOA_DON_HIEN || key === KHOA_BAN_KHONG_KIEM)', '|| key === KHOA_HOA_DON_HIEN)', 1)], r'✗ T02 chủ quán gửi'),
  # ── A2: tonMenu ──
  ('BV-menu-bo-cong-tac', [(BH, '  if (theoCongTac && await dangBanKhongKiem(csdl)) {\n', '  if (false) {\n', 1)], r'✗ T03 '),
  ('VS-menu-chi-mon-chua-san', [(BH, 'for (const p of ctx.mon) ra.set(p.id, { stock_quantity: null, khong_quan_kho: true',
    'for (const p of ctx.mon) if (chuaSan(p, ctx.bang)) ra.set(p.id, { stock_quantity: null, khong_quan_kho: true', 1)], r'✗ T03 menu quầy: món làm sẵn'),
  ('VS-menu-mac-dinh-theo-cong-tac', [(BH, 'async function tonMenu(csdl, bayGio, { theoCongTac = false } = {})',
    'async function tonMenu(csdl, bayGio, { theoCongTac = true } = {})', 1)], r'✗ T08 bật: Việc hôm nay'),
  ('BV-products-khong-truyen', [(P, 'getNow(), { theoCongTac: true });', 'getNow());', 1)], r'✗ T03 '),
  # ── A2: kiemDuHang (giữ hàng phiên chờ trả) ──
  ('BV-kiem-bo-cong-tac', [(BH, '(theoCongTac && await dangBanKhongKiem(csdl) ? null', '(false ? null', 1)], r'✗ T05 '),
  ('VS-kiem-mac-dinh-theo-cong-tac', [(BH, '{ bayGio, theoCongTac = false }) =>', '{ bayGio, theoCongTac = true }) =>', 1)], r'✗ T08 bật: Việc hôm nay'),
  ('BV-giu-cho-khong-truyen', [(GC, '{ bayGio: now, theoCongTac: true });', '{ bayGio: now });', 1)], r'✗ T05 '),
  # ── A2: truKhoDon ──
  ('BV-tru-kho-bo-cong-tac', [(BH, 'if (await dangBanKhongKiem(tx)) return { bo_qua_kho: true };', 'if (false) return { bo_qua_kho: true };', 1)], r'✗ T04 '),
  ('VS-tru-kho-chi-bo-chan', [(BH, 'if (await dangBanKhongKiem(tx)) return { bo_qua_kho: true };', 'if (false) return { bo_qua_kho: true };', 1),
    (BH, '  if (thieu) return { loi: thieu };', '  if (thieu && !(await dangBanKhongKiem(tx))) return { loi: thieu };', 1)], r'✗ T04 kho KHÔNG đổi|✗ T04 không có phiếu'),
  ('VS-tru-kho-dau-sai', [(BH, 'return { bo_qua_kho: true };', 'return {};', 1)], r'✗ T04b'),
  # ── A4: giao diện ──
  ('BV-dai-luon-an', [(TC, 'return bat ? <div className="dai-ban-khong-kiem"', 'return false ? <div className="dai-ban-khong-kiem"', 1)], r'✗ T20 bật'),
  ('VS-dai-doc-truthy', [(TC, "r?.data?.[KHOA] === '1'", '!!r?.data?.[KHOA]', 1)], r'✗ T21 '),
  ('VS-sai-khoa', [(TC, "const KHOA = 'ban_khong_kiem_kho';", "const KHOA = 'ban_khong_kiem';", 1)], r'✗ T20 bật|✗ T23 '),
  ('BV-bo-hoi-lai', [(TC, 'if (!bat && !window.confirm(CAU_HOI_BAT)) return;', '', 1)], r'✗ T22 bấm Bật'),
  ('VS-hoi-ca-khi-tat', [(TC, 'if (!bat && !window.confirm(CAU_HOI_BAT))', 'if (!window.confirm(CAU_HOI_BAT))', 1)], r'✗ T23 bấm Tắt'),
  ('VS-gui-dao-gia-tri', [(TC, "[KHOA]: bat ? '0' : '1'", "[KHOA]: bat ? '1' : '0'", 1)], r'✗ T23 '),
  ('VS-nut-cho-moi-nguoi', [(TC, ': chuQuan ? <button', ': true ? <button', 1)], r'✗ T24 quản lý'),
  ('BV-bo-cau-dan', [(TC, '{CAU_DAN}</p>', '</p>', 1)], r'✗ T22b'),
  ('VS-cau-dan-sai', [(TC, 'Tắt khi không có khách đang chờ quét QR.', 'Tắt bất cứ lúc nào.', 1)], r'✗ T22b'),
  ('VS-hai-trang-thai', [(TC, '  return [bat, baoTatCa];', '  return [bat, setBat];', 1)], r'✗ T25'),
  ('VS-nuot-loi-put', [(TC, "await api.put('/settings', { settings: { [KHOA]: bat ? '0' : '1' } });",
    "api.put('/settings', { settings: { [KHOA]: bat ? '0' : '1' } }).catch(() => {});", 1)], r'✗ T26'),
  ('VS-mac-dinh-tat', [(TC, '  const [bat, setBat] = useState(null);', '  const [bat, setBat] = useState(false);', 1)], r'✗ T27'),
  ('VS-xoa-theo-cong-tac', [(OR, "        await banHang.huyPhieuBan(tx, order.id, { nguoi: req.user.username, luc: now, lyDo: `Xoá đơn ${order.code}` });",
    "        if (!(await banHang.dangBanKhongKiem(tx))) await banHang.huyPhieuBan(tx, order.id, { nguoi: req.user.username, luc: now, lyDo: `Xoá đơn ${order.code}` });", 1)], r'✗ T13 '),
  ('VS-bo-doc-lai', [(TC, '    const h = setInterval(doc, NHIP_DOC_MS);', '    const h = 0;', 1)], r'✗ T28'),
  ('VS-nhip-sai', [(TC, 'const NHIP_DOC_MS = 60000;', 'const NHIP_DOC_MS = 600000;', 1)], r'✗ T28'),
  ('VS-loi-xoa-trang-thai', [(TC, ".catch((e) => console.warn('BAN-THU-1: chưa đọc được công tắc', e?.message));",
    '.catch(() => setBat(null));', 1)], r'✗ T29'),
  ('VS-loi-ve-tat', [(TC, ".catch((e) => console.warn('BAN-THU-1: chưa đọc được công tắc', e?.message));",
    '.catch(() => setBat(false));', 1)], r'✗ T29'),
  ('BV-dai-ban-hang', [(BM, '      <DaiBanKhongKiem />\n      <ThanhKhach', '      <ThanhKhach', 1)], r'✗ T24 màn Bán hàng'),
  ('BV-dai-kho', [(KI, '        <DaiBanKhongKiem />\n        {!phieuMo', '        {!phieuMo', 1)], r'✗ T24 màn Kho'),
  ('BV-the-kho', [(KI, "        {tab === 'caidat' && quanLy && <BanKhongKiemKho chuQuan={vaiTro === 'owner'} />}\n", '', 1)], r'✗ T24 màn Kho'),
  ('VS-the-quan-ly-co-nut', [(KI, "<BanKhongKiemKho chuQuan={vaiTro === 'owner'} />", '<BanKhongKiemKho chuQuan={quanLy} />', 1)], r'✗ T24 màn Kho'),
]


def ban_sao(thay):
  """Chép server/ + client/src/ ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_banthu1_')
  shutil.copytree(os.path.join(GOC, 'server'), os.path.join(tmp, 'server'), ignore=shutil.ignore_patterns('node_modules'))
  shutil.copytree(os.path.join(GOC, 'client', 'src'), os.path.join(tmp, 'client', 'src'))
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


def lenh(tmp):
  return ['node', os.path.join(GOC, BAI), '--may-chu', os.path.join(tmp, 'server')]


def chay(ten, thay, mau):
  tmp, loi = ban_sao(thay)
  try:
    if loi:
      return ten, 'HỎNG', loi
    r = subprocess.run(lenh(tmp), cwd=GOC, capture_output=True, text=True, timeout=600)
    ra = (r.stdout or '') + (r.stderr or '')
    hong = [l.strip() for l in ra.splitlines() if '✗' in l]
    if r.returncode == 2 or 'LỖI CHẠY BÀI' in ra:
      return ten, 'LẠC', 'bài sập: ' + (hong[-1] if hong else ra.strip().splitlines()[-1][:160] if ra.strip() else '')
    if r.returncode == 0:
      return ten, 'SỐNG', 'bài xanh trọn'
    khop = [l for l in hong if re.search(mau, l)]
    return (ten, 'BẮT', khop[0][:140]) if khop else (ten, 'LẠC', f'đỏ nhưng không khớp {mau}: ' + ' | '.join(h[:60] for h in hong[:3]))
  except subprocess.TimeoutExpired:
    return ten, 'LẠC', 'quá hạn 600 s'
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


def doi_chung():
  tmp, _ = ban_sao([])
  try:
    r = subprocess.run(lenh(tmp), cwd=GOC, capture_output=True, text=True, timeout=600)
    ra = (r.stdout or '') + (r.stderr or '')
    m = re.search(r'(\d+) đạt · (\d+) hỏng', ra)
    return r.returncode == 0 and m is not None and m.group(2) == '0', (m.group(0) if m else ra[-200:])
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


if __name__ == '__main__':
  if '--help' in sys.argv or '-h' in sys.argv:
    print(__doc__); sys.exit(0)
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
  with ThreadPoolExecutor(max_workers=3) as ex:
    kq = list(ex.map(lambda d: chay(*d), ds))
  for ten, tt, ghi in kq: print(f'{tt:5} {ten} — {ghi}')
  dem = {t: sum(1 for _, x, _ in kq if x == t) for t in ('BẮT', 'SỐNG', 'HỎNG', 'LẠC')}
  print(f"TỔNG: {len(kq)} đột biến · BẮT {dem['BẮT']} · SỐNG {dem['SỐNG']} · HỎNG {dem['HỎNG']} · LẠC {dem['LẠC']}")
  sys.exit(0 if dem['BẮT'] == len(kq) else 1)
