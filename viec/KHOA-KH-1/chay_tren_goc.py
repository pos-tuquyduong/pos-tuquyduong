#!/usr/bin/env python3
"""KHOA-KH-1 — bằng chứng ĐỎ: chạy bản HEAD của MỌI bài thử việc này đổi trên code GỐC (mốc 1b681e8 — phiếu duyệt, trước mọi chỗ vá code).
Chạy ở GỐC kho:  python3 viec/KHOA-KH-1/chay_tren_goc.py      → ghi viec/KHOA-KH-1/bang_chung_do.txt
Bản gốc lấy bằng `git archive <mốc>` ra thư mục tạm (server/, client/src/, cong_cu/gia_lap/, package.json, HOP_DONG_API_KH.md, viec/ — thư App các việc cũ); bài thử chép từ cây hiện tại
(đã commit); node_modules nối symlink. Không đụng server/ thật. N của dòng SỐ CA = số ca ở dòng tổng khi chạy trên code ĐÃ VÁ (cây hiện tại — luật A16).
"""
import io, os, re, shutil, subprocess, sys, tarfile, tempfile

GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
MOC = '1b681e8'
# bài mới + 5 bài cũ khoá đúng PHIEN_BAN 66 (hợp đồng lên v67 — LUAT §6.8: bài sửa thường, phải đỏ trên gốc)
BAI = ['cong_cu/thu_KHOAKH1.js', 'cong_cu/thu_TANGTAY1.js', 'cong_cu/thu_LOINHO1.js', 'cong_cu/thu_GIOVANG1.js', 'cong_cu/thu_DIEMHESO2.js', 'cong_cu/thu_DIEMHESO3.js',
       'cong_cu/thu_QUYENRA1.js', 'cong_cu/thu_NDAPI1.js']   # NDAPI1: khoá đúng số dòng index.js thêm — việc gắn /api/pos/khoa-khach   # QUYENRA1: khoá đúng số dòng "chỉ chủ quán" — việc thêm chi_chu_khoa_khach (LUAT §6.7)
RA = os.path.join(os.path.dirname(__file__), 'bang_chung_do.txt')
TONG = r'(\d+) đạt · (\d+) hỏng'
sach = lambda s: re.sub(r'\x1b\[\d+m', '', s or '')


def tong_cuoi(ra):
  m = re.findall(TONG, ra)
  return (int(m[-1][0]), int(m[-1][1])) if m else None


tmp = tempfile.mkdtemp(prefix='goc_khoakh1_')
try:
  tar = subprocess.run(['git', 'archive', MOC, 'server', 'client/src', 'cong_cu/gia_lap', 'package.json', 'HOP_DONG_API_KH.md', 'viec'], cwd=GOC, capture_output=True, check=True).stdout
  with tarfile.open(fileobj=io.BytesIO(tar)) as t:
    for m in t.getmembers():
      if not os.path.realpath(os.path.join(tmp, m.name)).startswith(os.path.realpath(tmp) + os.sep):
        sys.exit(f'✗ {m.name}: nằm ngoài thư mục tạm')
    t.extractall(tmp)
  os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules'))
  os.symlink(os.path.join(GOC, 'client', 'node_modules'), os.path.join(tmp, 'client', 'node_modules'))   # bài dựng màn thật bằng esbuild
  head = subprocess.run(['git', 'rev-parse', '--short', 'HEAD'], cwd=GOC, capture_output=True, text=True).stdout.strip()
  dong = [f'KHOA-KH-1 — bản HEAD {head} của từng bài thử chạy trên code GỐC {MOC} (chưa vá), rồi trên code đã vá (HEAD {head})', '']
  so_ca = []
  for bai in BAI:
    shutil.copy2(os.path.join(GOC, bai), os.path.join(tmp, bai))
    r = subprocess.run(['node', os.path.join(tmp, bai)], cwd=tmp, capture_output=True, text=True, timeout=600)
    ra = sach(r.stdout) + sach(r.stderr)
    tg = tong_cuoi(ra)
    rv = subprocess.run(['node', os.path.join(GOC, bai)], cwd=GOC, capture_output=True, text=True, timeout=600)
    tv = tong_cuoi(sach(rv.stdout) + sach(rv.stderr))
    dong.append(f'## {bai}')
    dong.append(f'Gốc: thoát {r.returncode} · ' + (f'{tg[0]} đạt · {tg[1]} hỏng' if tg else 'KHÔNG có dòng tổng (bài sập)'))
    dong += ['  ' + l.strip() for l in ra.splitlines() if '✗' in l]
    dong.append(f'Đã vá: thoát {rv.returncode} · ' + (f'{tv[0]} đạt · {tv[1]} hỏng' if tv else 'KHÔNG có dòng tổng'))
    dong.append('')
    if tv:
      so_ca.append(f'SỐ CA {bai}: {tv[0] + tv[1]}')
  dong += so_ca
  open(RA, 'w', encoding='utf-8').write('\n'.join(dong) + '\n')
  print('\n'.join(l for l in dong if l.startswith(('##', 'Gốc', 'Đã vá', 'SỐ CA'))))
finally:
  shutil.rmtree(tmp, ignore_errors=True)
