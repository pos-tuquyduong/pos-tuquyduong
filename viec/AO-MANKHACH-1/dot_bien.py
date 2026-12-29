#!/usr/bin/env python3
"""AO-MANKHACH-1 — đột biến có đối chứng. Chạy ở gốc kho: python3 viec/AO-MANKHACH-1/dot_bien.py [TÊN…]. Bài sập = LẠC, không tính là BẮT."""
import os, re, shutil, subprocess, sys, tempfile
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')); BAI = 'cong_cu/thu_AOMANKHACH1.js'
A, M, T, D, CT = 'server/ao/aoHomNay.js', 'server/utils/manKhach.js', 'client/src/pages/ManKhach/TrangRanh.jsx', 'client/src/pages/ManKhach/AoDip.jsx', 'client/src/pages/ManKhach/chiaTrang.js'
DB = [
  ('BV-CHEP-SUA-TAY', 'server/ao/aoApp.gen.js', 'TRUOC_TOI_DA=7', 'TRUOC_TOI_DA=6', r'✗ A1 '),
  ('BV-BAN-CHU-QUAN', A, 'gia_tri: giaTri });', 'gia_tri: {} });', r'✗ (B3|C2) '),
  ('BV-GIO-POS', A, 'A.datGio(now);', "A.datGio('2026-12-30');", r'✗ B1 '),
  ('BV-HINH-DOC', A, 'anh_doc: diaChi(ao.mo)', "anh_doc: ''", r'✗ B2 '),
  ('BV-HINH-KHACH', A, 'diaChi(khach) || diaChi(ao.ngang)', 'diaChi(ao.ngang)', r'✗ B8 '),
  ('BV-HINH-NGANG', A, 'diaChi(khach) || diaChi(ao.ngang)', 'diaChi(khach)', r'✗ B(3|6) '),
  ('BV-MAU-THEM', A, 'A.ndAnh(`${goc}.anhMo`) === h.ao.mo ? null', 'true ? null', r'✗ B8 '),
  ('BV-AO-TU-LAM', A, 'return { khach: x.anhKhach, nho: x.nho };', "return { khach: '', nho: '' };", r'✗ B5 '),
  ('BV-NHO-HO-GUOM', A, "h.ao.chao.split(' — ')[1]", "''", r'✗ B2 '),
  ('BV-NHO-DO-SON', A, "return { khach: '', nho: '' };\n  if", "return { khach: '', nho: 'x' };\n  if", r'✗ B3 '),
  ('BV-ANH-GOC-APP', A, '? GOC_ANH + u', '? u', r'✗ B2 '),
  ('BV-TAT-MAN-MO', A, "trang_chao: A.tetCo('manMo')", 'trang_chao: true', r'✗ B9 '),
  ('BV-TAT-GOC', A, "A.tetCo('goc') ? diaChi(ao.goc) : ''", 'diaChi(ao.goc)', r'✗ B9 '),
  ('BV-TAT-ROI', A, "A.tetCo('roi') && ", '', r'✗ B9 '),
  ('BV-DO-SON-GIUA', A, '|| !ao.cd', '', r'✗ B3 '),
  ('BV-NEN-TOI-SAI', A, 'toi: !ao.nenSang', 'toi: false', r'✗ B3 '),
  ('BV-NHO-MAI', A, 'if (nho?.so_ban !== so)', 'if (!nho)', r'✗ C(2|3) '),
  ('BV-DOC-LAI-MAI', A, 'if (nho?.so_ban !== so)', 'if (true)', r'✗ C5 '),
  ('BV-LOI-THI-SAP', A, "    return null;\n  }\n}\n\nmodule", "    throw e;\n  }\n}\n\nmodule", r'✗ C5 '),
  ('BV-CUA-KHONG-GUI', M, 'ao: await aoHomNay(), ', '', r'✗ C1 '),
  ('BV-DAU-VONG', CT, 'nd?.ao?.trang_chao ? [', 'false ? [', r'✗ D1 '),
  ('VS-KHONG-AO', CT, 'nd?.ao?.trang_chao ? [', 'true ? [', r'✗ D1 '),
  ('BV-TAT-VAN-CHAO', CT, 'nd?.ao?.trang_chao ? [', 'nd?.ao ? [', r'✗ D4b '),
  ('BV-VE-CHAO', T, "{cur.loai === 'chao' && ", '{false && ', r'✗ D2 '),
  ('BV-GOC-THUC-DON', T, '<HinhGoc ao={nd?.ao} />', '', r'✗ D4b '),
  ('BV-MAU-TIEU-DE', T, 'data-ao={nd?.ao?.mau} ', '', r'✗ D4b '),
  ('BV-NEN-TOI', D, "ao.toi && !nenHong ? ' mk-chao-toi' : ''", "''", r'✗ D3 '),
  ('BV-CHU-GIUA', D, "ao.giua || chiDoc ? ' mk-chao-giua' : ''", "chiDoc ? ' mk-chao-giua' : ''", r'✗ D5c '),
  ('BV-CHI-DOC', D, 'if (ao.anh_nen) return', 'if (true) return', r'✗ D5c '),
  ('BV-GOC', D, '(ao ? <Anh u={ao.anh_goc}', '(false ? <Anh u={ao.anh_goc}', r'✗ D4 '),
  ('BV-BANG-DAI', D, 'ao.chuc.length > BANG_RON_TOI_DA', 'false', r'✗ D5 '),
  ('BV-BANG-MAT-CHU', D, 'Math.floor(BANG[kieu].rong / rong1)', '60', r'✗ D5b '),
  ('BV-BAY-THIEU-HINH', D, '(!ao.anh_roi && !KIEU_VE.includes(ao.cd))', 'false', r'✗ D6 '),
  ('BV-ANH-HONG', D, 'setLoi(true); hong?.();', '', r'✗ D8 '),
  ('BV-QUEN-NAP-KIEU', 'client/src/pages/ManKhach/index.jsx', "import './aoDip.css';", '', r'✗ D8 '),
]
def chay(tep=None, a=None, b=None):
  tmp = tempfile.mkdtemp(prefix='db_ao_')
  try:
    for d in ('server', 'cong_cu', 'client/src'): shutil.copytree(os.path.join(GOC, d), os.path.join(tmp, d), symlinks=False)
    os.symlink(os.path.realpath(os.path.join(GOC, 'node_modules')), os.path.join(tmp, 'node_modules')); os.symlink(os.path.realpath(os.path.join(GOC, 'client', 'node_modules')), os.path.join(tmp, 'client', 'node_modules')); shutil.copy(os.path.join(GOC, 'package.json'), tmp)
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
    xau += not bat; print('BẮT ' if bat else 'SỐNG' if tt == 'XANH' else tt, ten, '' if bat else ra[:80] if tt in ('HỎNG', 'LẠC') else [l[:90] for l in ra.splitlines() if '✗' in l][:3])
  print('TỔNG', 'BẮT HẾT' if not xau else f'{xau} chưa bắt'); sys.exit(1 if xau else 0)
