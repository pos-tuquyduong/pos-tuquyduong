#!/usr/bin/env python3
"""DT-LUI-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/DT-LUI-1/dot_bien.py [tên...]             (không tên = chạy hết; có ĐỐI CHỨNG trước: bản chưa đột biến phải XANH)
    python3 viec/DT-LUI-1/dot_bien.py --liet-ke            (chỉ in danh sách)
    python3 viec/DT-LUI-1/dot_bien.py --cay-goc <sha>      (bằng chứng ĐỎ như cổng A11: cả cây commit sha + bài thử HIỆN TẠI; --bai <file> chỉ một bài)
    python3 viec/DT-LUI-1/dot_bien.py --so-ca <sha>        (in "SỐ CA <bài>: <N>" của mọi bài đổi, chạy trên cây hiện tại)

Chép client/src + client/index.html + kiem_tra_truoc_khi_giao.js ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink; esbuild của bài lấy từ
client/node_modules của kho thật), thay chuỗi (mỗi chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy `node cong_cu/thu_DTLUI1.js --goc <bản sao>`.
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG. Không đụng server/ thật, data/, Turso.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
BAI = 'cong_cu/thu_DTLUI1.js'
S = 'client/src/'
KT = 'kiem_tra_truoc_khi_giao.js'
CSS, NL, APP, HTML = S + 'index.css', S + 'components/NutLui.jsx', S + 'App.jsx', 'client/index.html'
KHO, QL, DON, TRAM, REP = S + 'pages/Kho/index.jsx', S + 'pages/QuanLy/QuanLy.jsx', S + 'pages/DonApp.jsx', S + 'pages/TramIn/index.jsx', S + 'pages/Reports.jsx'
ORD, GH = S + 'pages/Orders.jsx', S + 'pages/GiaoHang/index.jsx'
N = lambda den, cuoi='': f'<NutLui den="{den}" ten="màn trước" veTruoc{cuoi} />'
NDT = ' chiDienThoai'
QD_GOC = "truoc && (veTruoc || boGachCuoi(truoc) === boGachCuoi(den)) ? -1 : den"
O16 = "input, select, textarea, .input, .select, .form-input { font-size: 16px !important; }"

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── A: nút ← ở từng màn ──
  ('BV-BO-NUTLUI-KHO', [(KHO, N('/', NDT) + '<TieuDeMan icon={Package}', '<TieuDeMan icon={Package}', 1)], r'✗ A2 Kho'),
  ('BV-BO-NUTLUI-QUAN-LY', [(QL, N('/', NDT) + '<TieuDeMan icon={LayoutGrid}', '<TieuDeMan icon={LayoutGrid}', 1)], r'✗ A2 Quản lý'),
  ('BV-BO-NUTLUI-DON-APP', [(DON, N('/', NDT), '', 1)], r'✗ A2 Đơn App'),
  ('BV-BO-NUTLUI-TRAM-IN-BINH-THUONG', [(TRAM, N('/') + '<h2', '<h2', 1)], r'✗ A2d '),
  ('BV-BO-NUTLUI-TRAM-IN-CHUA-BAT', [(TRAM, 'marginBottom: 12 }}>' + N('/') + '</div>', 'marginBottom: 12 }}></div>', 1)], r'✗ A2d '),
  ('BV-BO-NUTLUI-BAO-CAO', [(REP, "{pathname === '/reports' && " + N('/hom-nay') + '}', '', 1)], r'✗ A2 Báo cáo'),
  ('VS-NUTLUI-BAO-CAO-LUON-HIEN-O-HOM-NAY', [(REP, "{pathname === '/reports' && " + N('/hom-nay') + '}', N('/hom-nay'), 1)], r'✗ A2e '),
  ('VS-NUTLUI-KHO-DEN-DICH-CUNG', [(KHO, N('/', NDT), '<NutLui den="/" ten="Bán hàng" chiDienThoai />', 1)], r'✗ A2 Kho'),
  ('VS-NUTLUI-KHO-DEN-CHINH-MAN-KHO', [(KHO, N('/', NDT), '<NutLui den="/kho" ten="màn trước" veTruoc chiDienThoai />', 1)], r'✗ A2 Kho: MỌI nút có den'),
  ('VS-NUTLUI-QUAN-LY-DEN-CHINH-MAN-QUAN-LY', [(QL, N('/', NDT), '<NutLui den="/quan-ly" ten="màn trước" veTruoc chiDienThoai />', 1)], r'✗ A2 Quản lý: MỌI nút có den'),
  ('VS-NUTLUI-DON-APP-DEN-CHINH-MAN-DON-APP', [(DON, N('/', NDT), '<NutLui den="/don-app" ten="màn trước" veTruoc chiDienThoai />', 1)], r'✗ A2 Đơn App: MỌI nút có den'),
  ('VS-NUTLUI-TRAM-IN-DEN-CHINH-MAN-TRAM-IN', [(TRAM, N('/') + '<h2', '<NutLui den="/tram-in" ten="màn trước" veTruoc /><h2', 1)], r'✗ A2 Trạm in: MỌI nút có den'),
  ('VS-NUTLUI-TRAM-IN-CHUA-BAT-DEN-SAI', [(TRAM, 'marginBottom: 12 }}>' + N('/') + '</div>', 'marginBottom: 12 }}>' + N('/tram-in') + '</div>', 1)], r'✗ A2 Trạm in: MỌI nút có den'),
  ('VS-NUTLUI-BAO-CAO-DEN-CHINH-MAN-BAO-CAO', [(REP, N('/hom-nay'), N('/reports'), 1)], r'✗ A2 Báo cáo \(/reports\): MỌI nút có den'),
  ('VS-NUTLUI-KHO-HIEN-O-MAY-TINH', [(KHO, N('/', NDT), N('/'), 1)], r'✗ A2 Kho: có chiDienThoai'),
  ('VS-NUTLUI-TRAM-IN-CHI-DIEN-THOAI', [(TRAM, N('/') + '<h2', N('/', NDT) + '<h2', 1)], r'✗ A2 Trạm in: KHÔNG'),
  ('VS-NUTLUI-O-MAN-TREN-THANH-DUOI', [(ORD, '<TieuDeMan icon={Receipt} ten="Đơn hàng" />', N('/') + '<TieuDeMan icon={Receipt} ten="Đơn hàng" />', 1)], r'✗ A2f '),
  ('VS-NUTLUI-MAN-CU-DUNG-VE-TRUOC', [(GH, '<NutLui den="/" ten="Bán hàng" />', '<NutLui den="/" ten="Bán hàng" veTruoc />', 1)], r'✗ A1d '),
  ('VS-ROUTE-MOI-CHUA-XEP-LOAI', [(APP, '<Route path="kho" element={<Kho />} />', '<Route path="kho" element={<Kho />} /><Route path="moi-thu" element={<Kho />} />', 1)], r'✗ A1a '),
  # ── A: quyetDinhLui + NutLui + CSS ──
  ('VS-LUI-VE-TRUOC-KHONG-KIEM-CO-TRUOC', [(NL, QD_GOC, "(veTruoc || (truoc && boGachCuoi(truoc) === boGachCuoi(den))) ? -1 : den", 1)], r'✗ A0b '),
  ('VS-LUI-VE-TRUOC-MAC-DINH-BAT', [(NL, 'den, veTruoc = false)', 'den, veTruoc = true)', 1)], r'✗ A0a '),
  ('VS-LUI-LUON-DI-THANG-DEN', [(NL, QD_GOC, "truoc && (false && veTruoc || boGachCuoi(truoc) === boGachCuoi(den)) ? -1 : den", 1)], r'✗ A0b '),
  ('VS-LUI-BO-VE-TRUOC-KHOI-NUT', [(NL, 'quyetDinhLui(duongTruoc, den, veTruoc)', 'quyetDinhLui(duongTruoc, den)', 1)], r'✗ A0d '),
  ('VS-NUT-DT-THIEU-LOP', [(NL, "className={`nut-lui${chiDienThoai ? ' nut-lui-dt' : ''}`}", 'className="nut-lui"', 1)], r'✗ A0e '),
  ('VS-NUT-DT-HIEN-O-MAY-TINH', [(CSS, '.nut-lui.nut-lui-dt { display: none; }', '.nut-lui.nut-lui-dt { display: inline-flex; }', 1)], r'✗ A0f '),
  ('VS-NUT-DT-AN-O-DIEN-THOAI', [(CSS, '  .nut-lui.nut-lui-dt { display: inline-flex; }', '  .nut-lui.nut-lui-dt { display: none; }', 1)], r'✗ A0f '),
  # ── B: ô nhập ≥ 16 px ──
  ('BV-O-NHAP-TRA-0.85REM', [(CSS, '  ' + O16, '  .input, .select { font-size: 0.85rem; }', 1)], r'✗ B1 '),
  ('VS-O-NHAP-15PX', [(CSS, O16, O16.replace('16px', '15px'), 1)], r'✗ B1 '),
  ('VS-O-NHAP-THIEU-IMPORTANT', [(CSS, O16, O16.replace(' !important', ''), 1)], r'✗ B1 '),
  ('VS-O-NHAP-THIEU-SELECT-TRAN', [(CSS, O16, O16.replace('input, select, textarea', 'input, textarea'), 1)], r'✗ B1 .* "select"'),
  ('VS-O-NHAP-THIEU-TEXTAREA', [(CSS, O16, O16.replace('textarea, ', ''), 1)], r'✗ B1 .* "textarea"'),
  ('VS-O-NHAP-THIEU-FORM-INPUT', [(CSS, O16, O16.replace(', .form-input', ''), 1)], r'✗ B1 .* "\.form-input"'),
  ('VS-O-NHAP-CON-LUAT-CU-0.85REM', [(CSS, '  .input, .select { padding: 0.4rem 0.6rem; }', '  .input, .select { padding: 0.4rem 0.6rem; font-size: 0.85rem; }', 1)], r'✗ B2 '),
  ('VS-O-NHAP-RO-RA-MAY-TINH', [(CSS, 'html { -webkit-text-size-adjust: 100%; text-size-adjust: 100%; }', 'html { -webkit-text-size-adjust: 100%; text-size-adjust: 100%; }\ninput { font-size: 16px !important; }', 1)], r'✗ B3 '),
  ('VS-KHOA-PHONG-TAY', [(HTML, 'maximum-scale=5.0', 'maximum-scale=1.0, user-scalable=no', 1)], r'✗ B4 '),
  # ── nối vào bộ kiểm ──
  ('BV-BO-CHAY-BAI-KHOI-BO-KIEM', [(KT, "chayBaiThat('cong_cu/thu_DTLUI1.js');", "// chayBaiThat('cong_cu/thu_DTLUI1.js');", 1)], r'✗ Da '),
]


def ban_sao(thay):
  """Chép client/src + client/index.html + kiem_tra_truoc_khi_giao.js ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_dtlui1_')
  shutil.copytree(os.path.join(GOC, 'client', 'src'), os.path.join(tmp, 'client', 'src'))
  shutil.copy(os.path.join(GOC, 'client', 'index.html'), os.path.join(tmp, 'client', 'index.html'))
  shutil.copy(os.path.join(GOC, KT), os.path.join(tmp, KT))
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


def lenh(tmp, bai=BAI):
  return ['node', os.path.join(GOC, bai), '--goc', tmp]


def sach(ra):
  return re.sub(r'\x1b\[[0-9;]*m', '', ra)


def chay(ten, thay, mau):
  tmp, loi = ban_sao(thay)
  try:
    if loi:
      return ten, 'HỎNG', loi
    r = subprocess.run(lenh(tmp), cwd=GOC, capture_output=True, text=True, timeout=300)
    ra = sach((r.stdout or '') + (r.stderr or ''))
    hong = [l.strip() for l in ra.splitlines() if '✗' in l]
    if r.returncode == 2 or 'bài thử sập' in ra or 'Bài thử sập' in ra:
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
    ra = sach((r.stdout or '') + (r.stderr or ''))
    m = re.search(r'(\d+) đạt · (\d+) hỏng', ra)
    return r.returncode == 0 and m is not None and m.group(2) == '0', (m.group(0) if m else ra[-200:])
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


def bai_doi(sha):
  ra = subprocess.run(['git', 'diff', '--name-only', '--no-renames', sha, 'HEAD', '--', 'cong_cu'], cwd=GOC, capture_output=True, text=True, check=True).stdout
  return [f for f in ra.split() if re.match(r'^cong_cu/thu_[^/]*\.js$', f) and os.path.exists(os.path.join(GOC, f))]


def so_ca(ra):
  m = re.findall(r'(\d+) đạt · (\d+) hỏng', sach(ra))
  return int(m[-1][0]) + int(m[-1][1]) if m else None


def chay_cay_goc(sha, bai):
  """Như cổng A11: cả cây của commit `sha` (git archive, KHÔNG .git) + chép đè `bai` HIỆN TẠI, chạy `bai` trong cây đó."""
  import io, tarfile
  tmp = tempfile.mkdtemp(prefix='dotbien_dtlui1_cay_')
  try:
    tar = subprocess.run(['git', 'archive', sha], cwd=GOC, capture_output=True, check=True).stdout
    tarfile.open(fileobj=io.BytesIO(tar)).extractall(tmp, filter='data')
    shutil.copy(os.path.join(GOC, bai), os.path.join(tmp, bai))
    os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules'))
    if os.path.isdir(os.path.join(GOC, 'client', 'node_modules')):
      os.symlink(os.path.join(GOC, 'client', 'node_modules'), os.path.join(tmp, 'client', 'node_modules'))
    r = subprocess.run(['node', bai], cwd=tmp, capture_output=True, text=True, timeout=300)
    ra = sach(((r.stdout or '') + (r.stderr or '')).strip())
    dong = [l.strip() for l in ra.splitlines() if '✗' in l or 'đạt ·' in l or 'sập' in l.lower() or 'Cannot find module' in l]
    print(f'== CÂY GỐC {sha} · {bai}: thoát {r.returncode}')
    for l in dong[:8]: print('   ' + l[:200])
    if len(dong) > 8: print(f'   … (+{len(dong) - 8} dòng)')
    tong = [l.strip() for l in ra.splitlines() if 'đạt ·' in l]
    print('   TỔNG: ' + (tong[-1] if tong else 'không có dòng tổng'))
  except subprocess.TimeoutExpired:
    print(f'== CÂY GỐC {sha} · {bai}: QUÁ GIỜ 300 s')
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


if __name__ == '__main__':
  if '--help' in sys.argv or '-h' in sys.argv:
    print(__doc__); sys.exit(0)
  if '--cay-goc' in sys.argv:
    sha = sys.argv[sys.argv.index('--cay-goc') + 1]
    ds = [sys.argv[sys.argv.index('--bai') + 1]] if '--bai' in sys.argv else bai_doi(sha)
    for b in ds: chay_cay_goc(sha, b)
    sys.exit(0)
  if '--so-ca' in sys.argv:
    for b in bai_doi(sys.argv[sys.argv.index('--so-ca') + 1]):
      r = subprocess.run(['node', b], cwd=GOC, capture_output=True, text=True, timeout=600)
      print(f'SỐ CA {b}: {so_ca((r.stdout or "") + (r.stderr or ""))}' + ('' if r.returncode == 0 else f'   (thoát {r.returncode})'))
    sys.exit(0)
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
  print(f"TỔNG: {len(kq)} đột biến · BẮT {dem['BẮT']} · SỐNG {dem['SỐNG']} · HỎNG {dem['HỎNG']} · LẠC {dem['LẠC']}")
  sys.exit(0 if dem['BẮT'] == len(kq) else 1)
