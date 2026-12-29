#!/usr/bin/env python3
"""TEN-BAOCAO-1 — đột biến cho tên mục "Báo cáo". Chép kho sang thư mục tạm (không nối vào kho thật), sửa bản chép, chạy bài thử thật.
Chạy ở GỐC kho: python3 viec/TEN-BAOCAO-1/dot_bien.py [TÊN…]"""
import os, re, shutil, subprocess, sys, tempfile
sys.dont_write_bytecode = True
GOC = os.path.realpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
MENU = 'client/src/pages/QuanLy/menu.js'
MUC = "{ to: '/hom-nay', ten: 'Báo cáo', quyen: 'view_reports' }"
CU = MUC.replace('Báo cáo', 'Hôm nay')
# (tên, hàm sửa menu, bài thử, mẫu dòng đỏ)
DOT_BIEN = [
  ('BV-TEN-CU', lambda s: s.replace(MUC, CU), 'thu_BH2.js', r'✗ F1 '),
  ('VS-SOT-DIEN-THOAI', lambda s: CU.join(s.rsplit(MUC, 1)), 'thu_BH2.js', r'✗ F2 '),
  ('VS-SOT-MAY-TINH', lambda s: s.replace(MUC, CU, 1), 'thu_DONGOP1.js', r'✗ B1 '),
  ('VS-DOI-DUONG', lambda s: s.replace(MUC, MUC.replace('/hom-nay', '/reports')), 'thu_BH2.js', r'✗ F5 '),
  ('VS-MAT-QUYEN', lambda s: s.replace(MUC, MUC.replace(", quyen: 'view_reports'", '')), 'thu_GIAODIEN5.js', r'✗ D1b '),
]
def chay(kho, bai):
  r = subprocess.run(['node', f'cong_cu/{bai}'], cwd=kho, capture_output=True, text=True, timeout=300)
  return r.returncode, r.stdout + r.stderr
def chep(dich):
  shutil.copytree(GOC, dich, ignore=lambda d, ds: [x for x in ds if x in ('.git', 'node_modules')])
  for d in ('node_modules', 'client/node_modules'): os.symlink(os.path.realpath(os.path.join(GOC, d)), os.path.join(dich, d))
  assert os.path.realpath(os.path.join(dich, MENU)).startswith(os.path.realpath(tempfile.gettempdir())), 'bản chép không nằm trong thư mục tạm'
if __name__ == '__main__':
  chon = [d for d in DOT_BIEN if len(sys.argv) < 2 or d[0] in sys.argv[1:]]
  tam = tempfile.mkdtemp(prefix='db_tenbc_'); kho = os.path.join(tam, 'kho'); ok = True
  try:
    chep(kho); f = os.path.join(kho, MENU); goc = open(f, encoding='utf8').read()
    for bai in sorted({d[2] for d in chon}):
      rc, ra = chay(kho, bai); ok &= rc == 0; print(f'ĐỐI CHỨNG {bai}:', 'XANH' if rc == 0 else 'ĐỎ ' + ' | '.join(x.strip()[:200] for x in ra.split(chr(10)) if '✗' in x)[:600])
    bat = 0
    for ten, sua, bai, mau in chon:
      moi = sua(goc); assert moi != goc, f'{ten}: mẫu lạc'
      open(f, 'w', encoding='utf8').write(moi); rc, ra = chay(kho, bai); open(f, 'w', encoding='utf8').write(goc)
      b = rc != 0 and re.search(mau, ra) is not None and re.search(r'\d+ đạt', ra) is not None; bat += b
      print(f"  {'BẮT' if b else 'SỐNG':5} {ten} — {bai}")
    print(f'ĐỘT BIẾN TEN-BAOCAO-1: {bat}/{len(chon)} bị bắt'); ok &= bat == len(chon)
  finally: shutil.rmtree(tam, ignore_errors=True)
  sys.exit(0 if ok else 1)
