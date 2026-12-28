#!/usr/bin/env python3
"""THUE-MAU-1 — đột biến phần phép tính (có đối chứng). Chạy ở gốc kho: python3 viec/THUE-MAU-1/dot_bien.py [TÊN…]. Bài sập (không in dòng tổng) = LẠC, không tính là BẮT."""
import os, re, shutil, subprocess, sys, tempfile
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
BAI = 'cong_cu/thu_THUEMAU1.js'
T, L, C, CT = 'server/thue/tinh.js', 'server/thue/duLieu.js', 'server/chimai/duLieu.js', 'server/chimai/tinh.js'
DB = [
  ('BV-CHIA-GIU-TONG', T, 'Math.floor((n * luy) / w), phan = m - truoc', 'Math.floor((n * x) / w), phan = m', r'✗ A1 '),
  ('BV-HOAN-DAU-AM', T, 'return dau * phan;', 'return phan;', r'✗ (A2|B2) '),
  ('BV-PHAN-CHUNG', T, 'tien: Number(total) - goi - ra', 'tien: 0 * Number(total) - 0 * goi - 0 * ra', r'✗ B1 '),
  ('BV-TIEN-BAN-GOI', T, 'Number(total) - goi -', 'Number(total) -', r'✗ B4 '),
  ('BV-HOAN-THEO-MON', T, 'return chia ? co.map', 'return false ? co.map', r'✗ B2 '),
  ('BV-MON-THANG-NHOM', T, '(dung(cd.mon?.[mon]) || dung(cd.nhom?.[nhom]))', '(dung(cd.nhom?.[nhom]) || dung(cd.mon?.[mon]))', r'✗ A4 '),
  ('BV-CHUNG-THEO-QUAN', T, 'mon !== CHUNG && ', 'true && ', r'✗ A5 '),
  ('BV-ETAX-BO-DONG-0', T, '.filter((d) => d.tien !== 0).sort((a, b) => a.san - b.san', '.sort((a, b) => a.san - b.san', r'✗ A7 '),
  ('VS-NGHE-MAC-DINH', T, "NGHE_MAC_DINH = 'n4'", "NGHE_MAC_DINH = 'n1'", r'✗ A6 '),
  ('BV-HOAN-NGAY-HOAN', L, "SELECT h.order_id, DATE(h.luc) AS ngay", "SELECT h.order_id, DATE(o.created_at) AS ngay", r'✗ (B2|C1) '),
  ('BV-KHONG-NAP', L, "AND NOT ${sqlDonNap('pos_orders')} ", '', r'✗ B10 '),
  ('BV-SAN', L, 'san: Number(o.san) ? 1 : 0', 'san: 0', r'✗ B3 '),
  ('BV-GOI-TRA-LAI', L, " && x.loai !== 'tra_lai'", '', r'✗ (B7|B8) '),
  ('BV-GOI-THEO-HO', L, ' && (ho === null || x.ho === ho)', '', r'✗ C1 '),
  ('BV-GOI-HUY', C, "thamSo, choThue)).map", 'thamSo, false)).map', r'✗ B8 '),
  ('BV-GOI-HUY-DA-HOAN', C, 'co_hoan: !!o.huy || ', 'co_hoan: ', r'✗ B8 '),
  ('BV-GOI-THU', C, " AND ${sqlKhongThu('pos_orders')}))` : DT}", "))` : DT}", r'✗ B9 '),
  ('BV-GOI-THEO-MON', CT, "l.mon === undefined ? undefined : { mon: l.mon }", 'undefined', r'✗ B(4|5) '),
]
def chay(ten=None, tep=None, a=None, b=None):
  tmp = tempfile.mkdtemp(prefix='db_thue_')
  try:
    for d in ('server', 'cong_cu'): shutil.copytree(os.path.join(GOC, d), os.path.join(tmp, d), symlinks=False)
    os.symlink(os.path.realpath(os.path.join(GOC, 'node_modules')), os.path.join(tmp, 'node_modules')); shutil.copy(os.path.join(GOC, 'package.json'), tmp)
    if tep:
      p = os.path.realpath(os.path.join(tmp, tep)); assert p.startswith(os.path.realpath(tmp))
      s = open(p, encoding='utf8').read()
      if s.count(a) != 1: return 'HỎNG', f'neo khớp {s.count(a)} lần'
      open(p, 'w', encoding='utf8').write(s.replace(a, b))
    r = subprocess.run(['node', BAI, '--hat', '20261228'], cwd=tmp, capture_output=True, text=True, timeout=200)
    ra = r.stdout
    if not re.search(r'\d+ đạt · \d+ hỏng', ra): return 'LẠC', 'bài sập'
    return ('XANH' if r.returncode == 0 else 'ĐỎ'), ra
  finally: shutil.rmtree(tmp, ignore_errors=True)
if __name__ == '__main__':
  tt, _ = chay(); print('ĐỐI CHỨNG', tt)
  if tt != 'XANH': sys.exit(1)
  chon, xau = sys.argv[1:], 0
  for ten, tep, a, b, mau in DB:
    if chon and ten not in chon: continue
    tt, ra = chay(ten, tep, a, b); bat = tt == 'ĐỎ' and any(re.search(mau, l) for l in ra.splitlines())
    xau += not bat; print('BẮT ' if bat else tt if tt != 'XANH' else 'SỐNG', ten, '' if bat else ra[:80] if tt in ('HỎNG', 'LẠC') else [l[:60] for l in ra.splitlines() if '✗' in l][:3])
  print('TỔNG', 'BẮT HẾT' if not xau else f'{xau} chưa bắt'); sys.exit(1 if xau else 0)
