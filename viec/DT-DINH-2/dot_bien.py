#!/usr/bin/env python3
"""DT-DINH-2 — đột biến cho thẻ status-bar-style. Dùng lại khung của viec/DT-DINH-1/dot_bien.py (bản sao thật, đối chứng, BẮT / SỐNG / LẠC).
Chạy ở GỐC kho: python3 viec/DT-DINH-2/dot_bien.py"""
import importlib.util, os, sys
sys.dont_write_bytecode = True
_p = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'DT-DINH-1', 'dot_bien.py')
_s = importlib.util.spec_from_file_location('dtdinh1', _p); K = importlib.util.module_from_spec(_s); _s.loader.exec_module(K)
CU, TRONG = 'status-bar-style" content="default"', 'status-bar-style" content="black-translucent"'
DOT_BIEN = [
  ('BV-TRONG-SUOT', [('client/index.html', CU, TRONG, 1), ('client/dist/index.html', CU, TRONG, 1)], r'✗ A1l '),
  ('VS-QUEN-BUILD', [('client/dist/index.html', CU, TRONG, 1)], r'✗ A1l '),
  ('VS-KIEU-DEN', [('client/index.html', CU, CU.replace('default', 'black'), 1), ('client/dist/index.html', CU, CU.replace('default', 'black'), 1)], r'✗ A1l '),
]
if __name__ == '__main__':
  rc, out = K.chay(K.GOC)
  print('ĐỐI CHỨNG:', 'XANH' if rc == 0 else 'ĐỎ')
  kq = [K.mot(d) for d in DOT_BIEN]
  for t, tt, g in kq: print(f'  {tt:5} {t} — {g}')
  bat = sum(1 for k in kq if k[1] == 'BẮT')
  print(f'ĐỘT BIẾN DT-DINH-2: {bat}/{len(kq)} bị bắt'); sys.exit(0 if rc == 0 and bat == len(kq) else 1)
