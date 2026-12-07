#!/usr/bin/env python3
"""GIAM-CHO-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/GIAM-CHO-1/dot_bien.py [tên...]          (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/GIAM-CHO-1/dot_bien.py --liet-ke          (chỉ in danh sách)
    python3 viec/GIAM-CHO-1/dot_bien.py --goc <sha>        (bằng chứng ĐỎ: bài hiện tại trên server/ + HOP_DONG_API_KH.md của commit sha)

Khuôn viec/DON-GOP-1/dot_bien.py: chép server/ + HOP_DONG_API_KH.md ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink), thay chuỗi (mỗi chuỗi phải
khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy `node cong_cu/thu_GIAMCHO1.js --goc <bản sao>`.
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập (thoát 2) hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG. Không đụng server/ thật, data/, Turso.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
D = 'server/utils/donApp.js'
CT = 'return tinhGiam({ subtotal: tam, shipping_fee: phi, total: than.tong }).tong;'
PHI = 'const nguyen = Number.isInteger, phi = than.giao ? than.giao.phi : 0;'
TONG = 'if (!nguyen(than.tong) || !nguyen(phi)) return null;'
TP_DONG = 'tam += d.thanh_tien + tp.reduce((s, t) => s + t.thanh_tien, 0);'
TP_KIEM = 'if (!nguyen(d.thanh_tien) || !tp.every((t) => nguyen(t.thanh_tien))) return null;'

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── công thức ──
  ('VS-tra-0-cung-trong-ham', [(D, CT, 'return 0;', 1)], r'✗ G2 '),
  ('BV-bo-goi-ham-tra-0', [(D, 'giam: giamCuaThan(than) };', 'giam: 0 };', 1)], r'✗ G2 '),
  ('VS-bo-phi-giao', [(D, CT, 'return tinhGiam({ subtotal: tam, shipping_fee: 0, total: than.tong }).tong;', 1)], r'✗ G5 '),
  ('VS-cong-ma-aha-vao-giam', [(D, PHI, 'const nguyen = Number.isInteger, phi = than.giao ? than.giao.phi + (than.giao.phi === 20000 ? 5000 : 0) : 0;', 1)], r'✗ G6 '),
  ('VS-cong-voucher-ship-vao-giam', [(D, PHI, 'const nguyen = Number.isInteger, phi = than.giao ? than.giao.phi + (than.giao.phi === 15000 ? 10000 : 0) : 0;', 1)], r'✗ G5 '),
  ('VS-khong-chan-am', [(D, CT, 'return tam + phi - than.tong;', 1)], r'✗ B tong lớn hơn'),
  ('VS-bo-topping', [(D, TP_DONG, 'tam += d.thanh_tien;', 1)], r'✗ G8 '),
  # ── null, không đoán ──
  ('VS-tong-chuoi-van-tinh', [(D, TONG, 'if (!Number.isFinite(Number(than.tong)) || !nguyen(phi)) return null;', 1)], r'✗ B tong là chuỗi'),
  ('VS-giao-thieu-phi-tinh-0', [(D, PHI, 'const nguyen = Number.isInteger, phi = than.giao ? (than.giao.phi || 0) : 0;', 1)], r'✗ B giao có nhưng thiếu phi'),
  ('VS-so-le-van-nhan', [(D, PHI, 'const nguyen = Number.isFinite, phi = than.giao ? than.giao.phi : 0;', 1)], r'✗ B giao\.phi lẻ'),
  ('BV-bo-kiem-topping-hong', [(D, TP_KIEM, 'if (!nguyen(d.thanh_tien)) return null;', 1)], r'✗ B thanh_tien của topping hỏng'),
  ('BV-bo-kiem-thanh-tien-ly', [(D, TP_KIEM, 'if (!tp.every((t) => nguyen(t.thanh_tien))) return null;', 1)], r'✗ B thanh_tien hỏng'),
  ('VS-thieu-giao-thanh-null', [(D, PHI, 'const nguyen = Number.isInteger, phi = than.giao.phi;', 1)], r'✗ B0 '),
]


def ban_sao(thay):
  """Chép server/ + HOP_DONG_API_KH.md ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_giamcho1_')
  shutil.copytree(os.path.join(GOC, 'server'), os.path.join(tmp, 'server'), ignore=shutil.ignore_patterns('node_modules'))
  shutil.copy(os.path.join(GOC, 'HOP_DONG_API_KH.md'), os.path.join(tmp, 'HOP_DONG_API_KH.md'))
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
  return ['node', os.path.join(GOC, 'cong_cu', 'thu_GIAMCHO1.js'), '--goc', tmp]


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
  """Bằng chứng ĐỎ trên code chưa vá: bài HIỆN TẠI với server/ + HOP_DONG_API_KH.md của commit `sha` (git archive, bản chép thật)."""
  import io, tarfile
  tmp = tempfile.mkdtemp(prefix='dotbien_giamcho1_goc_')
  try:
    tar = subprocess.run(['git', 'archive', sha, 'server', 'HOP_DONG_API_KH.md'], cwd=GOC, capture_output=True, check=True).stdout
    tarfile.open(fileobj=io.BytesIO(tar)).extractall(tmp, filter='data')
    os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules'))
    r = subprocess.run(lenh(tmp), cwd=GOC, capture_output=True, text=True, timeout=300)
    ra = re.sub(r'\x1b\[[0-9;]*m', '', ((r.stdout or '') + (r.stderr or '')).strip())
    print('\n'.join(l for l in ra.splitlines() if '✗' in l or 'đạt ·' in l or 'SẬP' in l or 'SỐ CA' in l))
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
