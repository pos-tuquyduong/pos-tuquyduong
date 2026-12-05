#!/usr/bin/env python3
"""TRAM-IN-TEM-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/TRAM-IN-TEM-1/dot_bien.py [tên...]             (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/TRAM-IN-TEM-1/dot_bien.py --liet-ke             (chỉ in danh sách)
    python3 viec/TRAM-IN-TEM-1/dot_bien.py --cay-goc <sha>       (bằng chứng ĐỎ như cổng A11: cả cây commit sha + bài thử hiện tại; --bai <file> chỉ một bài)
    python3 viec/TRAM-IN-TEM-1/dot_bien.py --so-ca <sha>         (in "SỐ CA <bài>: <N>" của mọi bài đổi, chạy trên cây hiện tại)

Khuôn viec/HUONG-DAN-PHA-1/dot_bien.py: chép server/, client/src/, tram_in/ ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink), thay chuỗi (mỗi chuỗi
phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy `node cong_cu/thu_TRAMINTEM1.js --goc <bản sao>`.
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG. Không đụng cây thật, data/, Turso.
Phần chỉ chạy được qua trình duyệt thật (vẽ tem 480 × 320 chấm, lệnh TSPL tới máy in giả) là tram_in/thu_tram.js [E] — cần client/dist build lại, không nằm trong bộ này.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
BAI = 'cong_cu/thu_TRAMINTEM1.js'
IP, IPX, VT = 'client/src/utils/inPhieu.js', 'client/src/components/InPhieu.jsx', 'client/src/pages/TramIn/VeTrang.jsx'
IS, TI, MI, VE = 'client/src/pages/InvoiceSettings.jsx', 'client/src/pages/TramIn/index.jsx', 'tram_in/may_in.js', 'tram_in/ve.js'
HAN = "export const KHO_TEM_HAN = { rong: [20, 110], cao: [15, 100], khe: [0, 10] };"


def han(moi):
  return [(IP, HAN, f"export const KHO_TEM_HAN = {moi};", 1)]


# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── inPhieu.js · mặc định ──
  ('BV-MAC-DINH-RONG-40', [(IP, "KHO_TEM_MAC_DINH = { rong: 50, cao: 30, khe: 2 };", "KHO_TEM_MAC_DINH = { rong: 40, cao: 30, khe: 2 };", 1)], r'✗ C[12] '),
  ('VS-MAC-DINH-KHE-3', [(IP, "KHO_TEM_MAC_DINH = { rong: 50, cao: 30, khe: 2 };", "KHO_TEM_MAC_DINH = { rong: 50, cao: 30, khe: 3 };", 1)], r'✗ C[12] '),
  # ── giới hạn: mỗi biên nới và siết một nấc (K3: ngay trên + ngay dưới) ──
  ('VS-RONG-DUOI-NOI-LONG', han("{ rong: [19, 110], cao: [15, 100], khe: [0, 10] }"), r'✗ C9 rong = 19 '),
  ('VS-RONG-DUOI-SIET', han("{ rong: [21, 110], cao: [15, 100], khe: [0, 10] }"), r'✗ C9 rong = 20 '),
  ('VS-RONG-TREN-NOI-LONG', han("{ rong: [20, 111], cao: [15, 100], khe: [0, 10] }"), r'✗ C9 rong = 111 '),
  ('VS-RONG-TREN-SIET', han("{ rong: [20, 109], cao: [15, 100], khe: [0, 10] }"), r'✗ C9 rong = 110 '),
  ('VS-CAO-DUOI-NOI-LONG', han("{ rong: [20, 110], cao: [14, 100], khe: [0, 10] }"), r'✗ C9 cao = 14 '),
  ('VS-CAO-DUOI-SIET', han("{ rong: [20, 110], cao: [16, 100], khe: [0, 10] }"), r'✗ C9 cao = 15 '),
  ('VS-CAO-TREN-NOI-LONG', han("{ rong: [20, 110], cao: [15, 101], khe: [0, 10] }"), r'✗ C9 cao = 101 '),
  ('VS-CAO-TREN-SIET', han("{ rong: [20, 110], cao: [15, 99], khe: [0, 10] }"), r'✗ C9 cao = 100 '),
  ('VS-KHE-DUOI-NOI-LONG', han("{ rong: [20, 110], cao: [15, 100], khe: [-1, 10] }"), r'✗ C9 khe = -1 '),
  ('VS-KHE-DUOI-SIET', han("{ rong: [20, 110], cao: [15, 100], khe: [1, 10] }"), r'✗ C9 khe = 0 '),
  ('VS-KHE-TREN-NOI-LONG', han("{ rong: [20, 110], cao: [15, 100], khe: [0, 11] }"), r'✗ C9 khe = 11 '),
  ('VS-KHE-TREN-SIET', han("{ rong: [20, 110], cao: [15, 100], khe: [0, 9] }"), r'✗ C9 khe = 10 '),
  # ── một vị từ soKhoTem cho cả đọc lẫn kiểm ──
  ('VS-NHAN-SO-LE', [(IP, "return Number.isInteger(n) && n >= thap && n <= cao ? n : null;", "return n >= thap && n <= cao ? n : null;", 1)], r'✗ (C11|K7) '),
  ('VS-CHUOI-SO-KHONG-NHAN', [(IP, "typeof v === 'string' && /^\\d+$/.test(v.trim()) ? Number(v) : NaN", "NaN", 1)], r'✗ (C10|K2) '),
  ('VS-KHE-0-THANH-MAC-DINH', [(IP, "soKhoTem(tem?.khe, 'khe') ?? D.khe", "soKhoTem(tem?.khe, 'khe') || D.khe", 1)], r'✗ (C14|C9 khe = 0) '),
  ('VS-CAO-MAC-DINH-LOI', [(IP, "soKhoTem(tem?.cao, 'cao') ?? D.cao", "soKhoTem(tem?.cao, 'cao') ?? D.rong", 1)], r'✗ (C2|C13) '),
  ('VS-KHO-RONG-CAO-NGUOC', [(IP, "kho: `${rong}x${cao}` };", "kho: `${cao}x${rong}` };", 1)], r'✗ (C2|C5|A1|A2) '),
  ('BV-DOC-BO-KHO-TEM-DA-LUU', [(IP, "...docKhoTem(luu.tem) },", "...docKhoTem({}) },", 1)], r'✗ (C5|C9) '),
  # ── kiểm ô nhập ──
  ('BV-KIEM-LUON-QUA', [(IP, "if (soKhoTem(tem?.[ten], ten) === null) return `Khổ tem:", "if (false) return `Khổ tem:", 1)], r'✗ K[4-7] '),
  ('VS-KIEM-BO-O-KHE', [(IP, "for (const ten of Object.keys(KHO_TEM_HAN)) {", "for (const ten of ['rong', 'cao']) {", 1)], r'✗ K[67] '),
  ('VS-KIEM-NHAN-RONG-SAI', [(IP, "rong: 'rộng', cao: 'cao', khe: 'khe' };", "rong: 'dài', cao: 'cao', khe: 'khe' };", 1)], r'✗ K4 '),
  # ── bộ in mang khổ tới tờ tem ──
  ('BV-TEM-BO-RONG-CAO', [(IP, "kieu: 'tem', rong, cao, ten:", "kieu: 'tem', ten:", 1)], r'✗ (A1|A2|A3) '),
  ('BV-DUNGTEM-DOC-CFG-TEM-THANG', [(IP, "const { rong, cao } = docKhoTem(cfg?.tem);", "const { rong, cao } = cfg.tem;", 1)], r'✗ A3b '),
  ('VS-TEM-RONG-CAO-CHEO', [(IP, "kieu: 'tem', rong, cao, ten:", "kieu: 'tem', rong: cao, cao: rong, ten:", 1)], r'✗ (A1|A2|A3) '),
  ('BV-KHO-GIAY-TEM', [(IP, "return m ? `${m[1]}mm ${m[2]}mm` : null;", "return null;", 1)], r'✗ A6 '),
  ('VS-KHO-GIAY-BO-NEO', [(IP, "/^(\\d{1,3})x(\\d{1,3})$/.exec(String(kho ?? ''))", "/(\\d{1,3})x(\\d{1,3})/.exec(String(kho ?? ''))", 1)], r'✗ A7 '),
  # ── tờ tem vẽ (InPhieu.jsx) ──
  ('BV-TEM-VIET-CUNG-40MM', [(IPX, "width: `${t.rong}mm`, height: `${t.cao - CHUA_MEP_TEM_MM}mm`", "width: '40mm', height: '29.5mm'", 1)], r'✗ (S1|S4) '),
  ('VS-TEM-RONG-THEO-CAO', [(IPX, "width: `${t.rong}mm`, height: `${t.cao - CHUA_MEP_TEM_MM}mm`", "width: `${t.cao}mm`, height: `${t.rong - CHUA_MEP_TEM_MM}mm`", 1)], r'✗ S4 '),
  ('BV-PAGE-TEM-KHONG-THEO-KHO', [(IPX, "size: ${KHO_GIAY[kho] || khoGiayTem(kho) || 'auto'};", "size: ${KHO_GIAY[kho] || 'auto'};", 1)], r'✗ S4b '),
  ('VS-PAGE-TEM-LE-2MM', [(IPX, "margin: ${khoGiayTem(kho) ? '0' : '2mm'};", "margin: ${'2mm'};", 1)], r'✗ S4b '),
  # ── trang vẽ của trạm ──
  ('BV-VETRANG-KHO-CUNG', [(VT, "rong: khoTem.rong * CHAM_MOI_MM, cao: khoTem.cao * CHAM_MOI_MM", "rong: 400, cao: 240", 1)], r'✗ S5b '),
  ('VS-VETRANG-NHAN-7', [(VT, "const CHAM_MOI_MM = 8;", "const CHAM_MOI_MM = 7;", 1)], r'✗ S5b '),
  ('VS-VETRANG-BO-KHE', [(VT, "h: r.height, rong, cao, khe };", "h: r.height, rong, cao };", 1)], r'✗ S5c '),
  ('VS-VETRANG-KHE-CUNG', [(VT, "khe: khoTem.khe };", "khe: 2 };", 1)], r'✗ S5c '),
  ('BV-VETRANG-PAGE-40X30', [(VT, "taiLieuIn(`Tem ${ma}`, than, viec.kho)", "taiLieuIn(`Tem ${ma}`, than, '40x30')", 1)], r'✗ (S1|S5) '),
  ('BV-VE-BO-KHE', [(VE, "khe: v.khe, ", "", 1)], r'✗ S9 '),
  # ── lệnh TSPL ──
  ('BV-TSPL-SIZE-40X30', [(MI, "SIZE ${anh.rong / CHAM_MOI_MM} mm,${anh.cao / CHAM_MOI_MM} mm", "SIZE 40 mm,30 mm", 1)], r'✗ T[12] '),
  ('VS-TSPL-NHAN-7', [(MI, "const CHAM_MOI_MM = 8;", "const CHAM_MOI_MM = 7;", 1)], r'✗ T[12] '),
  ('VS-TSPL-SIZE-RONG-CAO-NGUOC', [(MI, "SIZE ${anh.rong / CHAM_MOI_MM} mm,${anh.cao / CHAM_MOI_MM} mm", "SIZE ${anh.cao / CHAM_MOI_MM} mm,${anh.rong / CHAM_MOI_MM} mm", 1)], r'✗ T[125] '),
  ('BV-TSPL-GAP-CUNG', [(MI, "GAP ${anh.khe ?? KHE_TEM_MAC_DINH_MM} mm", "GAP ${KHE_TEM_MAC_DINH_MM} mm", 1)], r'✗ T2 '),
  ('VS-TSPL-GAP-0-THANH-MAC-DINH', [(MI, "anh.khe ?? KHE_TEM_MAC_DINH_MM", "anh.khe || KHE_TEM_MAC_DINH_MM", 1)], r'✗ T4 '),
  ('VS-TSPL-GAP-MAC-DINH-3', [(MI, "const KHE_TEM_MAC_DINH_MM = 2;", "const KHE_TEM_MAC_DINH_MM = 3;", 1)], r'✗ T3 '),
  # ── Cài đặt hoá đơn (một chỗ sửa) + dòng chỉ xem ở Trạm in ──
  ('BV-CAIDAT-KHONG-KIEM', [(IS, 'const loiKhoTem = boInDaNap ? kiemKhoTem(boIn.tem) : null;', 'const loiKhoTem = null;', 1)], r'✗ S6 '),
  ('VS-CAIDAT-BAO-LOI-VAN-LUU', [(IS, 'baoLoi("Chưa lưu được", loiKhoTem); return; }', 'baoLoi("Chưa lưu được", loiKhoTem); }', 1)], r'✗ S6 '),
  ('BV-CAIDAT-BO-O-NHAP-TEM', [(IS, '{l === "tem" ? (', '{false ? (', 1)], r'✗ S6b '),
  ('VS-CAIDAT-GIOI-HAN-O-NGUOC', [(IS, 'min={KHO_TEM_HAN[k][0]} max={KHO_TEM_HAN[k][1]}', 'min={KHO_TEM_HAN[k][1]} max={KHO_TEM_HAN[k][0]}', 1)], r'✗ S6b '),
  ('VS-CAIDAT-LUU-CHUOI', [(IS, 'rong: Number(boIn.tem.rong), cao:', 'rong: boIn.tem.rong, cao:', 1)], r'✗ S6c '),
  ('BV-CAIDAT-GUI-BAN-CU', [(IS, 'saveConfig(config, boInLuu,', 'saveConfig(config, boIn,', 1)], r'✗ S6c '),
  ('BV-TRAMIN-BO-DONG-KHO-TEM', [(TI, "Khổ tem: {khoTem.rong} × {khoTem.cao} mm · sửa ở", "Khổ tem · sửa ở", 1)], r'✗ S7 '),
  ('VS-TRAMIN-CO-O-NHAP', [(TI, '<Link to="/invoice-settings">Cài đặt hoá đơn</Link>', '<input type="number" />', 1)], r'✗ S7 '),
]


def ban_sao(thay):
  """Chép server/ + client/src/ + tram_in/ ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_tramintem1_')
  for d in ('server', os.path.join('client', 'src'), 'tram_in'):
    shutil.copytree(os.path.join(GOC, d), os.path.join(tmp, d), ignore=shutil.ignore_patterns('node_modules'))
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


def chay(ten, thay, mau, bai=BAI):
  tmp, loi = ban_sao(thay)
  try:
    if loi:
      return ten, 'HỎNG', loi
    r = subprocess.run(lenh(tmp, bai), cwd=GOC, capture_output=True, text=True, timeout=300)
    ra = sach((r.stdout or '') + (r.stderr or ''))
    hong = [l.strip() for l in ra.splitlines() if '✗' in l]
    if r.returncode == 2 or 'Bài thử sập' in ra:
      return ten, 'LẠC', 'bài sập: ' + (hong[-1] if hong else ra.strip().splitlines()[-1][:160] if ra.strip() else '')
    if r.returncode == 0:
      return ten, 'SỐNG', 'bài xanh trọn'
    khop = [l for l in hong if re.search(mau, l)]
    return (ten, 'BẮT', khop[0][:140]) if khop else (ten, 'LẠC', f'đỏ nhưng không khớp {mau}: ' + ' | '.join(h[:60] for h in hong[:3]))
  except subprocess.TimeoutExpired:
    return ten, 'LẠC', 'quá hạn 300 s'
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


def doi_chung(bai=BAI):
  tmp, _ = ban_sao([])
  try:
    r = subprocess.run(lenh(tmp, bai), cwd=GOC, capture_output=True, text=True, timeout=300)
    ra = sach((r.stdout or '') + (r.stderr or ''))
    m = re.findall(r'(\d+) đạt · (\d+) hỏng', ra)
    return r.returncode == 0 and bool(m) and m[-1][1] == '0', (' · '.join(m[-1]) if m else ra[-200:])
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


def bai_doi(sha):
  ra = subprocess.run(['git', 'diff', '--name-only', '--no-renames', sha, 'HEAD', '--', 'cong_cu', 'tram_in'], cwd=GOC, capture_output=True, text=True, check=True).stdout
  return [f for f in ra.split() if re.match(r'^(cong_cu|tram_in)/thu_[^/]*\.js$', f) and os.path.exists(os.path.join(GOC, f))]


def so_ca(ra):
  m = re.findall(r'(\d+) đạt · (\d+) hỏng', sach(ra))
  return int(m[-1][0]) + int(m[-1][1]) if m else None


def chay_cay_goc(sha, bai):
  """Như cổng A11: cả cây của commit `sha` (git archive, KHÔNG .git) + chép đè `bai` HIỆN TẠI, chạy `bai` trong cây đó."""
  import io, tarfile
  tmp = tempfile.mkdtemp(prefix='dotbien_tramintem1_cay_')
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
  for bai in sorted({(d[3] if len(d) > 3 else BAI) for d in ds}):
    ok, dong = doi_chung(bai)
    print(f'ĐỐI CHỨNG {bai} (bản chưa đột biến): {"XANH" if ok else "ĐỎ"} · {dong}')
    if not ok:
      sys.exit('đối chứng đỏ — không chạy đột biến (K3)')
  with ThreadPoolExecutor(max_workers=4) as ex:
    kq = list(ex.map(lambda d: chay(*d), ds))
  for ten, tt, ghi in kq: print(f'{tt:5} {ten} — {ghi}')
  dem = {t: sum(1 for _, x, _ in kq if x == t) for t in ('BẮT', 'SỐNG', 'HỎNG', 'LẠC')}
  print(f"TỔNG: {len(kq)} đột biến · BẮT {dem['BẮT']} · SỐNG {dem['SỐNG']} · HỎNG {dem['HỎNG']} · LẠC {dem['LẠC']}")
  sys.exit(0 if dem['BẮT'] == len(kq) else 1)
