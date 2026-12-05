#!/usr/bin/env python3
"""GIOI-THIEU-1 — chạy bài thử (bản HEAD) trên server/ của GỐC ea3f0db1 (bằng chứng đỏ cho bài cũ sửa — LUAT §6.8–9). Chạy ở GỐC kho:
    python3 viec/GIOI-THIEU-1/chay_goc.py cong_cu/thu_KH1.js [cong_cu/thu_ANHMON2.js …]
Chép kho (trừ .git, node_modules) ra thư mục tạm — BẢN CHÉP THẬT, chỉ node_modules nối symlink (K5) — rồi đưa MỌI file server/ mà nhánh đổi về
nội dung gốc (`git show GOC:<file>`), xoá file server/ nhánh thêm. In kết quả từng bài. Không đụng kho thật.
"""
import os, re, shutil, subprocess, sys, tempfile

GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
MOC = 'ea3f0db1'


def git(*a):
  return subprocess.run(['git', *a], cwd=GOC, capture_output=True, text=True, check=True).stdout


def dung_goc():
  tmp = tempfile.mkdtemp(prefix='goc_gioithieu1_')
  bo = shutil.ignore_patterns('.git', 'node_modules')
  for ten in os.listdir(GOC):
    if ten in ('.git', 'node_modules'):
      continue
    nguon, dich = os.path.join(GOC, ten), os.path.join(tmp, ten)
    if os.path.isdir(nguon) and not os.path.islink(nguon):
      shutil.copytree(nguon, dich, ignore=bo, symlinks=True)
    else:
      shutil.copy2(nguon, dich, follow_symlinks=False)
  os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules'))
  if os.path.isdir(os.path.join(GOC, 'client', 'node_modules')):   # bài dựng giao diện (thu_ANHMON2) cần esbuild của client
    os.symlink(os.path.join(GOC, 'client', 'node_modules'), os.path.join(tmp, 'client', 'node_modules'))
  for dong in git('diff', '--name-status', MOC, 'HEAD', '--', 'server').splitlines():
    tt, f = dong.split('\t')[0], dong.split('\t')[-1]
    dich = os.path.join(tmp, f)
    if not os.path.realpath(dich).startswith(os.path.realpath(tmp) + os.sep):
      sys.exit(f'{f}: đích ghi nằm NGOÀI thư mục tạm')
    if tt.startswith('A'):
      os.remove(dich)
    else:
      open(dich, 'w', encoding='utf-8').write(git('show', f'{MOC}:{f}'))
  return tmp


if __name__ == '__main__':
  bai = [a for a in sys.argv[1:] if a.startswith('cong_cu/thu_') and a.endswith('.js')]
  if not bai:
    print(__doc__); sys.exit(2)
  tmp = dung_goc()
  try:
    for b in bai:
      r = subprocess.run(['node', os.path.join(tmp, b)], cwd=tmp, capture_output=True, text=True, timeout=400)
      ra = re.sub(r'\x1b\[\d+m', '', (r.stdout or '') + (r.stderr or ''))
      print(f'== {b} trên server/ GỐC {MOC} (thoát {r.returncode})')
      for l in ra.splitlines():
        if '✗' in l or re.search(r'\d+ đạt · \d+ hỏng', l) or 'SẬP' in l:
          print('  ' + l.strip()[:260])
      if not re.search(r'\d+ đạt · \d+ hỏng', ra):
        print('  (không có dòng tổng — 5 dòng cuối:) ' + ' | '.join(x.strip()[:160] for x in ra.strip().splitlines()[-5:]))
  finally:
    shutil.rmtree(tmp, ignore_errors=True)
