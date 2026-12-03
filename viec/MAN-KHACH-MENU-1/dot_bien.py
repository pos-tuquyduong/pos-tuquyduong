#!/usr/bin/env python3
"""MAN-KHACH-MENU-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/MAN-KHACH-MENU-1/dot_bien.py [tên...]             (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/MAN-KHACH-MENU-1/dot_bien.py --liet-ke             (chỉ in danh sách)
    python3 viec/MAN-KHACH-MENU-1/dot_bien.py --cay-goc <sha>       (bằng chứng ĐỎ như cổng A11: cả cây commit sha + bài thử hiện tại; --bai <file> chỉ một bài)
    python3 viec/MAN-KHACH-MENU-1/dot_bien.py --so-ca <sha>         (in "SỐ CA <bài>: <N>" của mọi bài đổi, chạy trên cây hiện tại)

Khuôn viec/KHO-SUA-LOAT-1/dot_bien.py: chép server/ và client/src/ ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink), thay chuỗi (mỗi
chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy `node <bài> --may-chu <bản sao>/server` (mặc định cong_cu/thu_MANKHACHMENU1.js;
đột biến có phần tử thứ 4 = bài khác). BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập (thoát 2 / "Bài thử sập") hoặc đỏ không
khớp mẫu = LẠC. Xanh trọn = SỐNG. Không đụng server/ thật, data/, Turso.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
BAI = 'cong_cu/thu_MANKHACHMENU1.js'
M = 'server/utils/manKhach.js'
T, CT, CSS = 'client/src/pages/ManKhach/TrangRanh.jsx', 'client/src/pages/ManKhach/chiaTrang.js', 'client/src/pages/ManKhach/manKhach.css'
LOC = "(await menuQuay()).filter((p) => p.sellable && (!p.la_topping || p.gia_ban_rieng > 0))"
LOC_MOI = "(await menuQuay()).filter((p) => p.sellable && p.stock_quantity !== 0 && (!p.la_topping || p.gia_ban_rieng > 0))"

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗[, bài khác])
DOT_BIEN = [
  # ── A1 máy chủ: tên nhóm · ảnh · bỏ topping · ẩn hết · thứ tự · không lộ trường ──
  ('BV-TEN-NHOM', [(M, "nhom: tenNhom.get(p.category) ?? '',", "nhom: p.category,", 1)], r'✗ M(2|3|8|9) '),
  ('VS-NHOM-LA-LO-MA', [(M, "nhom: tenNhom.get(p.category) ?? '',", "nhom: tenNhom.get(p.category) ?? p.category,", 1)], r'✗ M3 '),
  ('BV-ANH', [(M, "anh: p.anh ?? null,", "anh: null,", 1)], r'✗ M4 '),
  ('BV-BO-TOPPING', [(M, "menu.filter((m) => !m.la_topping && !m.het)", "menu.filter((m) => !m.het)", 1)], r'✗ M5 '),
  ('VS-TOPPING-BAN-RIENG', [(M, "menu.filter((m) => !m.la_topping && !m.het)", "menu.filter((m) => (!m.la_topping || m.gia > 0) && !m.het)", 1)], r'✗ M5 '),
  ('BV-AN-HET', [(M, "menu.filter((m) => !m.la_topping && !m.het)", "menu.filter((m) => !m.la_topping)", 1)], r'✗ M6 '),
  ('VS-HET-CA-NULL', [(M, "het: !p.khong_quan_kho && p.stock_quantity === 0,", "het: !(p.stock_quantity > 0),", 1)], r'✗ K2 '),
  ('VS-AN-HET-O-LAY-MENU', [(M, LOC, LOC_MOI, 1)], r'✗ K3 '),
  ('BV-THU-TU', [(M, "    .sort((a, b) => a.hang - b.hang);", "    ;", 1)], r'✗ M8 '),
  ('VS-THU-TU-MA-LA-DAU', [(M, "hang.get(p.category) ?? nhom.length", "hang.get(p.category) ?? -1", 1)], r'✗ M8 '),
  ('VS-LO-TRUONG', [(M, "map(({ ten: t, gia, nhom, anh }) => ({ ten: t, gia, nhom, anh }))", "map(({ key, ...m }) => m)", 1)], r'✗ M1 '),
  # ── A2 / A4 giao diện: chia trang ──
  ('BV-CHIA-12', [(CT, "export const MON_MOI_TRANG = 8;", "export const MON_MOI_TRANG = 12;", 1)], r'✗ U(1|2|3) '),
  ('VS-CHIA-9', [(CT, "export const MON_MOI_TRANG = 8;", "export const MON_MOI_TRANG = 9;", 1)], r'✗ U1 '),
  ('VS-TRON-NHOM', [(CT, "theoNhom.set(m.nhom || '', [...(theoNhom.get(m.nhom || '') || []), m])", "theoNhom.set('', [...(theoNhom.get('') || []), m])", 1)], r'✗ U(2|4) '),
  # ── nhánh vẽ ──
  ('VS-VE-NULL', [(T, "{cur.mon.map((m) => <OMon key={`${m.ten}|${m.anh || ''}`} m={m} />)}", "{null}", 1)], r'✗ V1 '),
  ('BV-ANH-IMG', [(T, "m.anh && !hong ?", "false ?", 1)], r'✗ V3 '),
  ('VS-ANH-DE-LUON', [(T, "m.anh && !hong ?", "m.anh ?", 1)], r'✗ S2 '),
  ('VS-ANH-KHONG-LUOI', [(T, ' loading="lazy"', '', 1)], r'✗ V3 '),
  ('VS-BO-ONERROR', [(T, ' onError={() => setHong(true)}', '', 1)], r'✗ S2 '),
  ('VS-CHU-CAI-RONG', [(T, "const chuCaiDau = (ten) => Array.from(String(ten).trim())[0]?.toLocaleUpperCase('vi') || '';", "const chuCaiDau = () => '';", 1)], r'✗ V4 '),
  ('VS-TIEU-DE-CUNG', [(T, "{cur.nhom || 'Thực đơn'}", "Thực đơn", 1)], r'✗ V2 '),
  ('VS-TIEU-DE-KHONG-DU-PHONG', [(T, "{cur.nhom || 'Thực đơn'}", "{cur.nhom}", 1)], r'✗ V7 '),
  ('BV-BANG-TEN-NHOM', [(T, "const vnd = (n) => (Number(n) || 0).toLocaleString('vi-VN') + 'đ';", "const vnd = (n) => String(n);", 1)], r'✗ V5 '),
  # ── vòng sửa 1 (soát độc lập): đưa ĐÚNG lỗi người soát báo trở lại ──
  ('BV-THU-TU-SQL', [(M, "FROM pos_nhom_mon ORDER BY thu_tu, id'", "FROM pos_nhom_mon ORDER BY id'", 1)], r'✗ M8b '),
  ('VS-KEY-CHI-SO', [(T, "cur.mon.map((m) => <OMon key={`${m.ten}|${m.anh || ''}`} m={m} />)", "cur.mon.map((m, j) => <OMon key={j} m={m} />)", 1)], r'✗ S6 '),
  ('VS-KEY-CHI-TEN', [(T, "<OMon key={`${m.ten}|${m.anh || ''}`} m={m} />", "<OMon key={m.ten} m={m} />", 1)], r'✗ S6 '),
  ('VS-HEX-TIEU-DE', [(CSS, ".mk-trang-menu .mk-to { color: var(--vang); }", ".mk-trang-menu .mk-to { color: #f59e0b; }", 1)], r'✗ S4 '),
  ('BV-LOP-TRANG-MENU', [(T, "'mk-trang mk-trang-menu'", "'mk-trang'", 1)], r'✗ S7 '),
  ('BV-MIN-HEIGHT-TEN', [(CSS, " min-height: 2.4em; box-sizing: content-box;", "", 1)], r'✗ S7 '),
  ('VS-LINE-CLAMP-9', [(CSS, "-webkit-line-clamp: 2;", "-webkit-line-clamp: 9;", 1)], r'✗ S7 '),
  ('VS-KEY-KEM-CHI-SO', [(T, "cur.mon.map((m) => <OMon key={`${m.ten}|${m.anh || ''}`} m={m} />)", "cur.mon.map((m, j) => <OMon key={`${m.ten}|${m.anh || ''}|${j}`} m={m} />)", 1)], r'✗ S6 '),
  ('VS-SAP-THEO-TEN', [(M, ".sort((a, b) => a.hang - b.hang);", ".sort((a, b) => a.hang - b.hang || a.ten.localeCompare(b.ten, 'vi'));", 1)], r'✗ M8 '),
  ('VS-CHU-CAI-THO', [(T, "const chuCaiDau = (ten) => Array.from(String(ten).trim())[0]?.toLocaleUpperCase('vi') || '';", "const chuCaiDau = (ten) => String(ten)[0] || '';", 1)], r'✗ V4b '),
  ('VS-CHU-CAI-KHONG-TRIM', [(T, "Array.from(String(ten).trim())[0]?.toLocaleUpperCase('vi')", "Array.from(String(ten))[0]?.toLocaleUpperCase('vi')", 1)], r'✗ V4b '),
  # ── CSS ──
  ('VS-LUOI-NGANG-3', [(CSS, "grid-template-columns: repeat(4, minmax(0, 1fr)); grid-template-rows: repeat(2, minmax(0, 1fr));", "grid-template-columns: repeat(3, minmax(0, 1fr)); grid-template-rows: repeat(3, minmax(0, 1fr));", 1)], r'✗ S3 '),
  ('BV-LUOI-DOC', [(CSS, "@media (orientation: portrait) { .mk-luoi { grid-template-columns: repeat(2, minmax(0, 1fr)); grid-template-rows: repeat(4, minmax(0, 1fr)); } }\n", "", 1)], r'✗ S3 '),
  ('VS-OBJECT-FIT', [(CSS, "object-fit: cover;", "object-fit: fill;", 1)], r'✗ S3 '),
  ('VS-HEX-MOI', [(CSS, ".mk-mon { display: flex; flex-direction: column; min-height: 0; background: var(--kem);", ".mk-mon { display: flex; flex-direction: column; min-height: 0; background: #fff7ed;", 1)], r'✗ S4 '),
]


def ban_sao(thay):
  """Chép server/ + client/src/ ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_mankhachmenu1_')
  shutil.copytree(os.path.join(GOC, 'server'), os.path.join(tmp, 'server'), ignore=shutil.ignore_patterns('node_modules'))
  shutil.copytree(os.path.join(GOC, 'client', 'src'), os.path.join(tmp, 'client', 'src'))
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


def lenh(tmp, bai=BAI):
  return ['node', os.path.join(GOC, bai), '--may-chu', os.path.join(tmp, 'server')]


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
  ra = subprocess.run(['git', 'diff', '--name-only', '--no-renames', sha, 'HEAD', '--', 'cong_cu'], cwd=GOC, capture_output=True, text=True, check=True).stdout
  return [f for f in ra.split() if re.match(r'^cong_cu/thu_[^/]*\.js$', f) and os.path.exists(os.path.join(GOC, f))]


def so_ca(ra):
  m = re.findall(r'(\d+) đạt · (\d+) hỏng', sach(ra))
  return int(m[-1][0]) + int(m[-1][1]) if m else None


def chay_cay_goc(sha, bai):
  """Như cổng A11: cả cây của commit `sha` (git archive, KHÔNG .git) + chép đè `bai` HIỆN TẠI, chạy `bai` trong cây đó."""
  import io, tarfile
  tmp = tempfile.mkdtemp(prefix='dotbien_mankhachmenu1_cay_')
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
