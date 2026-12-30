#!/usr/bin/env python3
"""BAN-THAT-1b — đột biến: dải đầu màn ở phần đơn thật, nút Quay lại test. Sửa trên bản chép trong thư mục tạm, chạy bài thử thật bằng --goc.
Chạy ở GỐC kho: python3 viec/BAN-THAT-1b/dot_bien.py [TÊN…]"""
import os, re, shutil, subprocess, sys, tempfile
sys.dont_write_bytecode = True
GOC = os.path.realpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
DT = 'client/src/components/DaiTest.jsx'; P = DT; BAI = 'cong_cu/thu_BANTHAT1.js'
# (tên, tệp, chuỗi cũ, chuỗi mới, bài thử, mẫu dòng đỏ)
DOT_BIEN = [
  ('BV-DAI-XANH-TRO-LAI', DT, "  if (khoNay() === 'that') return null;", "  if (khoNay() === 'that') return <div className=\"dai-test\"><span>ĐƠN THẬT</span></div>;", BAI, r'✗ K12'),
  ('BV-GIU-DAI-VANG', DT, "  if (khoNay() === 'that') return null;", "", BAI, r'✗ K12'),
  ('BV-MENU-MAT-NUT', 'client/src/components/Layout.jsx', "        <NutVeTest xong={chon} />", "        ", BAI, r'✗ K13'),
  ('BV-DIEN-THOAI-MAT-NUT', 'client/src/components/Layout.jsx', "        <NutVeTest xong={chon} />", "        {!chon && <NutVeTest xong={chon} />}", BAI, r'✗ K13'),
  ('BV-NGAN-KHONG-DONG', 'client/src/components/Layout.jsx', "<NutVeTest xong={chon} />", "<NutVeTest />", BAI, r'✗ K13'),
  ('BV-TRANG-MAT-NUT', 'client/src/pages/BanThat/BanThat.jsx', "<NutVeTest lop=\"btn btn-outline\" />", "", BAI, r'✗ K13b'),
  ('BV-NUOT-LOI-MANG', DT, "baoLoiTu('quay lại test', e);", "", BAI, r'✗ K14b'),
  ('BV-BO-HOI-CHUA-LUU', DT, "diHoacHoi(ve);", "ve();", BAI, r'✗ K14c'),
  ('BV-TU-TAT-IM-LANG', DT, "      if (!r.phien) { doiKho('0'); baoXong('Test đã tắt, quầy đang bán thật'); return; }", "", BAI, r'✗ K15b'),
  ('BV-BO-CHAN-QR', DT, "r.qr_cho > 0", "false", BAI, r'✗ K14'),
  ('VS-CHAN-MAI', DT, "r.qr_cho > 0", "r.qr_cho >= 0", BAI, r'✗ K15'),
  ('VS-NUT-HIEN-LUC-TEST', DT, "  if (khoNay() !== 'that') return null;", "  if (khoNay() === '0') return null;", BAI, r'✗ K16'),
  ('VS-NUT-HIEN-NGAY-THUONG', DT, "  if (khoNay() !== 'that') return null;", "", BAI, r'✗ K1[67]'),
]
def chay(kho, bai):
  r = subprocess.run(['node', os.path.join(GOC, bai), '--goc', kho], cwd=GOC, capture_output=True, text=True, timeout=300)
  return r.returncode, re.sub(r'\x1b\[[0-9;]*m', '', r.stdout + r.stderr)
if __name__ == '__main__':
  chon = [d for d in DOT_BIEN if len(sys.argv) < 2 or d[0] in sys.argv[1:]]
  tam = tempfile.mkdtemp(prefix='db_bt1b_'); kho = os.path.join(tam, 'kho'); ok = True
  try:
    os.makedirs(kho)
    for d in ('server', 'client', 'cong_cu', 'app_kh'):
      if os.path.isdir(os.path.join(GOC, d)): shutil.copytree(os.path.join(GOC, d), os.path.join(kho, d), ignore=shutil.ignore_patterns('node_modules'))
    for f in os.listdir(GOC):
      if os.path.isfile(os.path.join(GOC, f)): shutil.copy(os.path.join(GOC, f), kho)
    os.symlink(os.path.realpath(os.path.join(GOC, 'node_modules')), os.path.join(kho, 'node_modules'))
    assert os.path.realpath(os.path.join(kho, P)).startswith(os.path.realpath(tempfile.gettempdir())), 'bản chép không nằm trong thư mục tạm'
    for bai in sorted({d[4] for d in chon}):
      rc, ra = chay(kho, bai); ok &= rc == 0
      print('ĐỐI CHỨNG', bai, 'XANH' if rc == 0 else 'ĐỎ ' + ' | '.join(x.strip()[:200] for x in ra.split('\n') if '✗' in x)[:800], flush=True)
    bat = 0
    for ten, tep, a, b, bai, mau in chon:
      f = os.path.join(kho, tep); goc = open(f, encoding='utf8').read()
      assert goc.count(a) == 1, f'{ten}: mẫu lạc ({goc.count(a)})'
      open(f, 'w', encoding='utf8').write(goc.replace(a, b)); rc, ra = chay(kho, bai); open(f, 'w', encoding='utf8').write(goc)
      x = rc != 0 and re.search(mau, ra) is not None and re.search(r'\d+ đạt', ra) is not None; bat += x
      print(f"  {'BẮT' if x else 'SỐNG':5} {ten}" + ('' if x else ' — ' + ' | '.join(l.strip()[:120] for l in ra.split('\n') if '✗' in l)[:300]), flush=True)
    print(f'ĐỘT BIẾN BAN-THAT-1b: {bat}/{len(chon)} bị bắt'); ok &= bat == len(chon)
  finally: shutil.rmtree(tam, ignore_errors=True)
  sys.exit(0 if ok else 1)
