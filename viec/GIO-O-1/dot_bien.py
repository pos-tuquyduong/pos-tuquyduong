#!/usr/bin/env python3
"""GIO-O-1 — đột biến cho chỗ vá (luật CSS ô giờ): VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/GIO-O-1/dot_bien.py [tên...]   (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/GIO-O-1/dot_bien.py --liet-ke
Chép client/src/index.css + client/dist/assets/*.css (BẢN CHÉP THẬT) ra thư mục tạm, thay chuỗi (mỗi chuỗi khớp ĐÚNG 1 lần — không khớp là HỎNG),
chạy cong_cu/thu_GIOO1.js --goc <bản sao>. BẮT = thoát 1 VÀ có dòng ✗ khớp mẫu đúng ca. Đỏ khác ca = LẠC. Xanh = SỐNG. Không đụng file thật.
"""
import glob, os, re, shutil, subprocess, sys, tempfile

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
BAI = 'cong_cu/thu_GIOO1.js'
C = 'client/src/index.css'
D = 'client/dist/assets/*.css'
LUAT = 'input[type=time] { min-width: 9.5em; }'

DOT_BIEN = [
  ('BV-LUAT-SRC', [(C, LUAT, '')], r'✗ G1 '),
  ('VS-MIN-NHO', [(C, LUAT, 'input[type=time] { min-width: 6em; }')], r'✗ G1 '),
  ('VS-WIDTH-THAY-MIN', [(C, LUAT, 'input[type=time] { width: 9.5em; }')], r'✗ G1 '),
  ('VS-SAI-O-DATE', [(C, LUAT, 'input[type=date] { min-width: 9.5em; }')], r'✗ G1 '),
  ('BV-QUEN-BUILD', [(D, 'input[type=time]{min-width:9.5em}', '')], r'✗ G2 '),
]


def ban_sao(tam):
  os.makedirs(os.path.join(tam, 'client/src'))
  shutil.copy(os.path.join(GOC, C), os.path.join(tam, C))
  shutil.copytree(os.path.join(GOC, 'client/dist/assets'), os.path.join(tam, 'client/dist/assets'))
  if not os.path.realpath(os.path.join(tam, C)).startswith(os.path.realpath(tam) + os.sep): raise SystemExit('bản sao không nằm trong thư mục tạm')


def chay(goc_ban_sao):
  r = subprocess.run(['node', os.path.join(GOC, BAI), '--goc', goc_ban_sao], cwd=GOC, capture_output=True, text=True, timeout=60)
  return r.returncode, r.stdout + r.stderr


def mot(ten, cap, mau):
  tam = tempfile.mkdtemp(prefix='gioo1_db_')
  try:
    ban_sao(tam)
    for f, a, b in cap:
      ds = [p for p in glob.glob(os.path.join(tam, f)) if a in open(p, encoding='utf-8').read()]
      if len(ds) != 1: return 'HỎNG', [f'{f}: {len(ds)} file chứa chuỗi (phải 1)']
      s = open(ds[0], encoding='utf-8').read()
      if s.count(a) != 1: return 'HỎNG', [f'chuỗi khớp {s.count(a)} lần (phải 1): {a[:60]}']
      open(ds[0], 'w', encoding='utf-8').write(s.replace(a, b))
    ma, ra = chay(tam)
    do = [l.strip() for l in ra.splitlines() if l.strip().startswith('✗ ')]
    if not re.search(r'\d+ đạt · \d+ hỏng', ra): return 'HỎNG', ['bài thử sập'] + do
    if ma == 1 and any(re.search(mau, l) for l in do): return 'BẮT', do
    return ('SỐNG' if ma == 0 else 'LẠC'), do
  finally:
    shutil.rmtree(tam, ignore_errors=True)


if __name__ == '__main__':
  if '--liet-ke' in sys.argv:
    for t, _, m in DOT_BIEN: print(f'{t}  (/{m}/)')
    sys.exit(0)
  ten = {d[0] for d in DOT_BIEN}
  la = [a for a in sys.argv[1:] if a not in ten]
  chon = [d for d in DOT_BIEN if len(sys.argv) < 2 or d[0] in sys.argv[1:]]
  if la or not chon: print(f'tên đột biến lạ: {la} / chọn 0 đột biến'); sys.exit(2)
  tam = tempfile.mkdtemp(prefix='gioo1_dc_')
  try:
    ban_sao(tam)
    ma, ra = chay(tam)
    print(('  ✓ ' if ma == 0 else '  ✗ ') + 'đối chứng (bản sao chưa đột biến phải xanh)')
    if ma != 0: print('  DỪNG — bài thử đỏ trên bản chưa đột biến (K3)'); sys.exit(4)
  finally:
    shutil.rmtree(tam, ignore_errors=True)
  kq = [(d[0], *mot(*d)) for d in chon]
  for t, k, do in kq: print(f'  {k:5} {t}  {do[0] if do else ""}')
  dem = {k: sum(1 for _, x, _ in kq if x == k) for k in ['BẮT', 'SỐNG', 'HỎNG', 'LẠC']}
  print(f"tổng {len(kq)} · BẮT {dem['BẮT']} · SỐNG {dem['SỐNG']} · HỎNG {dem['HỎNG']} · LẠC {dem['LẠC']}")
  sys.exit(0 if dem['BẮT'] == len(kq) else 1)
