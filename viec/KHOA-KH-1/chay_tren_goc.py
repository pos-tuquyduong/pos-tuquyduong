#!/usr/bin/env python3
"""KHOA-KH-1 — bằng chứng ĐỎ: chạy bản HEAD của cong_cu/thu_KHOAKH1.js trên code GỐC (mốc 1b681e8 — phiếu duyệt, trước mọi chỗ vá code).
Chạy ở GỐC kho:  python3 viec/KHOA-KH-1/chay_tren_goc.py      → ghi viec/KHOA-KH-1/bang_chung_do.txt
Bản gốc lấy bằng `git archive <mốc>` ra thư mục tạm (server/, client/src/, cong_cu/gia_lap/, package.json, HOP_DONG_API_KH.md); bài thử chép từ cây hiện tại
(đã commit); node_modules nối symlink. Không đụng server/ thật.
"""
import io, os, re, shutil, subprocess, sys, tarfile, tempfile

GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
MOC = '1b681e8'
BAI = 'cong_cu/thu_KHOAKH1.js'
RA = os.path.join(os.path.dirname(__file__), 'bang_chung_do.txt')

tmp = tempfile.mkdtemp(prefix='goc_khoakh1_')
try:
  tar = subprocess.run(['git', 'archive', MOC, 'server', 'client/src', 'cong_cu/gia_lap', 'package.json', 'HOP_DONG_API_KH.md'], cwd=GOC, capture_output=True, check=True).stdout
  with tarfile.open(fileobj=io.BytesIO(tar)) as t:
    for m in t.getmembers():
      dich = os.path.realpath(os.path.join(tmp, m.name))
      if not dich.startswith(os.path.realpath(tmp) + os.sep):
        sys.exit(f'✗ {m.name}: nằm ngoài thư mục tạm')
    t.extractall(tmp)
  shutil.copy2(os.path.join(GOC, BAI), os.path.join(tmp, BAI))
  os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules'))
  head = subprocess.run(['git', 'rev-parse', '--short', 'HEAD'], cwd=GOC, capture_output=True, text=True).stdout.strip()
  r = subprocess.run(['node', os.path.join(tmp, BAI)], cwd=tmp, capture_output=True, text=True, timeout=600)
  ra = re.sub(r'\x1b\[\d+m', '', (r.stdout or '') + (r.stderr or ''))
  hong = [l.rstrip() for l in ra.splitlines() if '✗' in l]
  tong = re.search(r'(\d+) đạt · (\d+) hỏng · tổng (\d+) ca', ra)
  dong = [f'KHOA-KH-1 — bài thử bản HEAD {head} chạy trên code GỐC {MOC} (chưa vá) — {"thoát " + str(r.returncode)}',
          f'Kết quả: {tong.group(0) if tong else "KHÔNG có dòng tổng (bài sập)"}', '', 'Các ca ĐỎ trên gốc:'] + hong + ['']
  # A16: N = số ca ở dòng tổng khi chạy trên code ĐÃ VÁ (cây hiện tại) — gốc có mục bỏ dở (ca "bài chạy hết mục") nên tổng nhỏ hơn
  rv = subprocess.run(['node', os.path.join(GOC, BAI)], cwd=GOC, capture_output=True, text=True, timeout=600)
  tv = re.search(r'(\d+) đạt · (\d+) hỏng · tổng (\d+) ca', re.sub(r'\x1b\[\d+m', '', rv.stdout or ''))
  dong.append(f'Trên code đã vá (HEAD {head}): {tv.group(0) if tv else "KHÔNG có dòng tổng"}')
  if tv:
    dong.append(f'SỐ CA {BAI}: {tv.group(3)}')
  open(RA, 'w', encoding='utf-8').write('\n'.join(dong) + '\n')
  print('\n'.join(dong[:2] + dong[-2:]))
finally:
  shutil.rmtree(tmp, ignore_errors=True)
