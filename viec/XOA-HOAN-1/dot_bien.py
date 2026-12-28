#!/usr/bin/env python3
"""XOA-HOAN-1 — đột biến có đối chứng. Chạy ở gốc kho: python3 viec/XOA-HOAN-1/dot_bien.py [TÊN…]. Bài sập (không in dòng tổng) = LẠC."""
import os, re, shutil, subprocess, sys, tempfile
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
BAI = 'cong_cu/thu_XOAHOAN1.js'
H, O, C = 'server/hoan/duLieu.js', 'server/routes/orders.js', 'client/src/pages/Orders.jsx'
DB = [
  ('BV-SO-DUYET', H, 'EXISTS (SELECT 1 FROM pos_hoan_tien WHERE order_id = ?)', '(? IS NULL)', r'✗ A1 '),
  ('BV-SO-TIEN-MAT', H, 'EXISTS (SELECT 1 FROM pos_hoan_tien_mat WHERE order_id = ?)', '(? IS NULL)', r'✗ A2 '),
  ('BV-VAO-VI', H, "WHERE order_id = ? AND type = 'refund' AND amount > 0)", "WHERE order_id = ? AND type = 'refund' AND amount < 0)", r'✗ A3 '),
  ('VS-DON-KHAC', H, 'FROM pos_hoan_tien WHERE order_id = ?)', 'FROM pos_hoan_tien WHERE ? > 0)', r'✗ B(1|2|5) '),
  ('VS-DON-THU', H, 'if (o.huy_ly_do_ma === MA_THU) return null;', '', r'✗ B4 '),
  ('VS-MOI-DONG-VI', H, "AND type = 'refund' AND amount > 0) AS co", "OR amount > 0) AS co", r'✗ B(1|2|5) '),
  ('BV-LOI-DON-HOAN-HET', H, "o.status === 'completed' ? 'Muốn bỏ đơn thì dùng Huỷ đơn.'", "o.status !== 'cancelled' ? 'Muốn bỏ đơn thì dùng Huỷ đơn.'", r'✗ A5 '),
  ('BV-GO-PHEP', O, 'if (chanHoan) {', 'if (false) {', r'✗ A1 '),
  ('BV-MAN-TRONG-HOP', C, "'DON_DA_HOAN_TIEN', 'DON_GOI_DA_LAY']", "'DON_GOI_DA_LAY']", r'✗ C1 '),
  ('BV-MAN-GOI', C, "'DON_DA_HOAN_TIEN', 'DON_GOI_DA_LAY']", "'DON_DA_HOAN_TIEN']", r'✗ C1 '),
  ('BV-GOI-GO', H, 'return chanXoaGoi(tx, o);', 'return null;', r'✗ G1 '),
  ('BV-GOI-MOT-LUOT', H, 'delivered_qty > 0 LIMIT', 'delivered_qty > 1 LIMIT', r'✗ G1 '),
  ('VS-GOI-CHUA-LAY', H, 'delivered_qty > 0 LIMIT', 'delivered_qty >= 0 LIMIT', r'✗ G2 '),
  ('VS-GOI-DON-KHAC', H, 'WHERE order_id = ? AND delivered_qty', 'WHERE order_id >= ? * 0 AND delivered_qty', r'✗ G2 '),
]
def chay(tep=None, a=None, b=None):
  tmp = tempfile.mkdtemp(prefix='db_xh_')
  try:
    for d in ('server', 'cong_cu', 'client/src'): shutil.copytree(os.path.join(GOC, d), os.path.join(tmp, d), symlinks=False)
    os.symlink(os.path.realpath(os.path.join(GOC, 'node_modules')), os.path.join(tmp, 'node_modules')); shutil.copy(os.path.join(GOC, 'package.json'), tmp)
    if tep:
      p = os.path.realpath(os.path.join(tmp, tep)); assert p.startswith(os.path.realpath(tmp))
      s = open(p, encoding='utf8').read()
      if s.count(a) != 1: return 'HỎNG', f'neo khớp {s.count(a)} lần'
      open(p, 'w', encoding='utf8').write(s.replace(a, b))
    r = subprocess.run(['node', BAI], cwd=tmp, capture_output=True, text=True, timeout=200)
    if not re.search(r'\d+ đạt · \d+ hỏng', r.stdout): return 'LẠC', 'bài sập'
    return ('XANH' if r.returncode == 0 else 'ĐỎ'), r.stdout
  finally: shutil.rmtree(tmp, ignore_errors=True)
if __name__ == '__main__':
  tt, _ = chay(); print('ĐỐI CHỨNG', tt)
  if tt != 'XANH': sys.exit(1)
  chon, xau = sys.argv[1:], 0
  for ten, tep, a, b, mau in DB:
    if chon and ten not in chon: continue
    tt, ra = chay(tep, a, b); bat = tt == 'ĐỎ' and any(re.search(mau, l) for l in ra.splitlines())
    xau += not bat; print('BẮT ' if bat else 'SỐNG' if tt == 'XANH' else tt, ten, '' if bat else ra[:80] if tt in ('HỎNG', 'LẠC') else [l[:60] for l in ra.splitlines() if '✗' in l][:3])
  print('TỔNG', 'BẮT HẾT' if not xau else f'{xau} chưa bắt'); sys.exit(1 if xau else 0)
