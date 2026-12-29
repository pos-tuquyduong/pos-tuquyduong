#!/usr/bin/env python3
"""CHIMAI-4 — đột biến cho hệ số cỡ ở /ban. Chép server/ + client/src/ sang thư mục tạm (không nối vào kho thật), sửa bản chép, chạy bài thử thật bằng --goc.
Chạy ở GỐC kho: python3 viec/CHIMAI-4/dot_bien.py [TÊN…]"""
import os, re, shutil, subprocess, sys, tempfile
sys.dont_write_bytecode = True
GOC = os.path.realpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
D = 'server/chimai/duLieu.js'; T = 'server/chimai/tinh.js'; B = D
BAI = 'cong_cu/thu_DOCBAOCAO1.js'
# (tên, tệp, chuỗi cũ, chuỗi mới, mẫu dòng đỏ)
DOT_BIEN = [
  ('BV-HE-SO', D, "he_so_co: d.he_so_co === null ? 1 : so(d.he_so_co)", "he_so_co: 1", r'✗ E1d'),
  ('VS-TRONG-LA-KHONG', D, "d.he_so_co === null ? 1 : so(d.he_so_co)", "so(d.he_so_co)", r'✗ (E1d|C3)'),
  ('VS-HE-SO-CO-KHAC', D, "mc.san_pham_id = oi.product_id AND mc.co_ma = oi.co_ma)", "mc.san_pham_id = oi.product_id)", r'✗ (E1d|C3)'),
  ('VS-QUEN-MOT-NGUON', T, "'doanh_thu', 'he_so_co'] }", "'doanh_thu'] }", r'✗ (F5|B1)'),
]
def chay(kho):
  r = subprocess.run(['node', os.path.join(GOC, BAI), '--goc', kho], cwd=GOC, capture_output=True, text=True, timeout=300)
  return r.returncode, r.stdout + r.stderr
if __name__ == '__main__':
  chon = [d for d in DOT_BIEN if len(sys.argv) < 2 or d[0] in sys.argv[1:]]
  tam = tempfile.mkdtemp(prefix='db_cm4_'); kho = os.path.join(tam, 'kho'); ok = True
  try:
    os.makedirs(os.path.join(kho, 'client'))
    shutil.copytree(os.path.join(GOC, 'server'), os.path.join(kho, 'server')); shutil.copytree(os.path.join(GOC, 'cong_cu'), os.path.join(kho, 'cong_cu')); shutil.copytree(os.path.join(GOC, 'client', 'src'), os.path.join(kho, 'client', 'src'))
    shutil.copytree(os.path.join(GOC, 'client', 'dist'), os.path.join(kho, 'client', 'dist'))
    for f in os.listdir(GOC):
      if os.path.isfile(os.path.join(GOC, f)): shutil.copy(os.path.join(GOC, f), kho)
    os.symlink(os.path.realpath(os.path.join(GOC, 'node_modules')), os.path.join(kho, 'node_modules'))
    assert os.path.realpath(os.path.join(kho, B)).startswith(os.path.realpath(tempfile.gettempdir())), 'bản chép không nằm trong thư mục tạm'
    rc, ra = chay(kho); ok &= rc == 0
    print('ĐỐI CHỨNG:', 'XANH' if rc == 0 else 'ĐỎ ' + ' | '.join(x.strip()[:200] for x in ra.split('\n') if '✗' in x)[:800], flush=True)
    bat = 0
    for ten, tep, a, b, mau in chon:
      f = os.path.join(kho, tep); goc = open(f, encoding='utf8').read()
      assert goc.count(a) >= 1, f'{ten}: mẫu lạc'
      open(f, 'w', encoding='utf8').write(goc.replace(a, b, 1)); rc, ra = chay(kho); open(f, 'w', encoding='utf8').write(goc)
      x = rc != 0 and re.search(mau, ra) is not None and re.search(r'\d+ đạt', ra) is not None; bat += x
      print(f"  {'BẮT' if x else 'SỐNG':5} {ten}" + ('' if x else ' — ' + ' | '.join(l.strip()[:120] for l in ra.split('\n') if '✗' in l)[:300]), flush=True)
    print(f'ĐỘT BIẾN CHIMAI-4: {bat}/{len(chon)} bị bắt'); ok &= bat == len(chon)
  finally: shutil.rmtree(tam, ignore_errors=True)
  sys.exit(0 if ok else 1)
