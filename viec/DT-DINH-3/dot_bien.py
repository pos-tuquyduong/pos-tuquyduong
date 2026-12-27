#!/usr/bin/env python3
"""DT-DINH-3 — đột biến cho dải thật #dinh-trang. Dùng lại khung của viec/DT-DINH-1/dot_bien.py. Chạy ở GỐC kho: python3 viec/DT-DINH-3/dot_bien.py"""
import glob, importlib.util, os, sys
sys.dont_write_bytecode = True
_p = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'DT-DINH-1', 'dot_bien.py')
_s = importlib.util.spec_from_file_location('dtdinh1', _p); K = importlib.util.module_from_spec(_s); _s.loader.exec_module(K)
CSS = os.path.relpath(max(glob.glob(os.path.join(K.GOC, 'client/dist/assets/index-*.css')), key=os.path.getsize), K.GOC)
DIV = '<div id="dinh-trang" aria-hidden="true"></div>'
H = lambda cu, moi: [('client/index.html', cu, moi, 1), ('client/dist/index.html', cu, moi, 1)]
C = lambda cu, moi: [(CSS, cu, moi, 1)]
DOT_BIEN = [
  ('BV-BO-DAI', H(DIV, ''), r'✗ D1 '),
  ('VS-QUEN-BUILD', [('client/dist/index.html', DIV, '', 1)], r'✗ D1 '),
  ('VS-DAI-KHONG-DUNG-DAU', [(f, DIV, '<i></i>' + DIV, 1) for f in ('client/index.html', 'client/dist/index.html')], r'✗ D1 '),
  ('VS-CAO-10', C('right:0;height:12px;background-color', 'right:0;height:10px;background-color'), r'✗ D2 '),
  ('VS-KHONG-NEN', C('height:12px;background-color:var(--kem);', 'height:12px;'), r'✗ D2 '),
  ('VS-KHONG-FIXED', C('#dinh-trang{display:block;position:fixed', '#dinh-trang{display:block;position:absolute'), r'✗ D2 '),
  ('VS-HIEN-MOI-MAY', C('#dinh-trang{display:none}@media', '#dinh-trang{display:block}@media'), r'✗ D3 '),
  ('VS-CA-SAFARI', C('@media(display-mode:standalone){@supports', '@media(min-width:1px){@supports'), r'✗ D4 '),
  ('BV-KIEU-CU-KHONG-LUI', C('{padding-top:max(12px,min(env(safe-area-inset-top),28px))}', '{padding-top:12px}'), r'✗ D5 '),
  ('VS-DAI-CHE-TEN-HO', C('{padding-top:max(12px,min(env(safe-area-inset-top),28px))}', '{padding-top:min(env(safe-area-inset-top),28px)}'), r'✗ D5 '),
  ('VS-DE-MAN-KHACH', C('body:has(.mk) #dinh-trang{display:none}', ''), r'✗ D6 '),
]
if __name__ == '__main__':
  rc, out = K.chay(K.GOC)
  print('ĐỐI CHỨNG:', 'XANH' if rc == 0 else 'ĐỎ')
  kq = [K.mot(d) for d in DOT_BIEN]
  for t, tt, g in kq: print(f'  {tt:5} {t} — {g}')
  bat = sum(1 for k in kq if k[1] == 'BẮT')
  print(f'ĐỘT BIẾN DT-DINH-3: {bat}/{len(kq)} bị bắt'); sys.exit(0 if rc == 0 and bat == len(kq) else 1)
