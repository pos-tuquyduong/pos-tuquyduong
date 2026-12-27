#!/usr/bin/env python3
"""KHOP-TIEN-2b — đột biến: làm SAI máy chủ / màn (VS-) xem bộ khớp mới có bắt không, và gỡ từng chỗ vá của bộ kiểm (BV-). Chạy ở GỐC kho:
    python3 viec/KHOP-TIEN-2b/dot_bien.py [tên...]     (không tên = chạy hết, có ĐỐI CHỨNG trước) · --liet-ke
Khuôn viec/COMBO-1d/dot_bien.py. Bài thử chạy với --chi E,SN,D05,D09,D13,D45 (đủ đơn chạm mọi chỗ vá, ~10 s mỗi bản). BẮT = thoát 1, có dòng tổng, có ✗ khớp mẫu."""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
CHI = 'E0,E1,SN,D05,D09,D13'
KT, KD, DS, GC, O, KH, TT, TS, SO, BN, BB, HK = ('server/kenh/tinh.js', 'server/kenh/duLieu.js', 'server/utils/doiSoat.js', 'server/utils/giuCho.js', 'server/routes/orders.js', 'server/routes/kh/index.js',
  'cong_cu/khop/trong_tai.js', 'cong_cu/khop/trong_tai_san.js', 'cong_cu/khop/so.js', 'cong_cu/khop/bang_noi.js', 'cong_cu/gia_lap/bat_bien.js', 'client/src/utils/hoaDon.js')
DOT_BIEN = [
  # máy chủ / màn làm sai → bộ khớp phải đỏ
  ('VS-SAN-PHI-SAU-GIAM', KT, 'const phi = phanNghin(tongGiaKenh, phiPn);', 'const phi = phanNghin(tongGiaKenh - Number(giam), phiPn);', r'C1'),
  ('VS-SAN-VE-QUEN-THUE', KT, 'du_kien_ve: tong - phi - thue }', 'du_kien_ve: tong - phi }', r'C1'),
  ('VS-SAN-DOI-SOAT', DS, 'SUM(o.total) AS tong, SUM(dk.du_kien_ve) AS ve FROM pos_don_kenh', 'SUM(o.total) AS tong, SUM(o.total) AS ve FROM pos_don_kenh', r'C1'),
  ('VS-SAN-CHENH-GIA-QUAY', KT, 'chenh: giaKenh(d.chenh, congPn)', 'chenh: d.chenh', r'C1'),
  ('VS-QR-SAI-TIEN', GC, 'soTien: phien.con_lai, noiDung', 'soTien: phien.tong, noiDung', r'C1'),
  ('VS-APP-SO-DU', KH, 'so_du_vi: await soDuVi(phone), qua_chao_mung', 'so_du_vi: await soDuVi(phone) + 1, qua_chao_mung', r'C1'),
  ('VS-VOUCHER-QUA-SO', O, 'dem.so >= dem.toiDa ?', 'dem.so > dem.toiDa ?', r'C1'),
  ('VS-DIEM-DU-KIEN-QUEN-QUA', O, 'qua_amount: await quaSeTru(phone, total, { khongQua: khongQuaDon })', 'qua_amount: 0', r'C1'),
  ('VS-ME-CHIA-SAI', GC, 'parent_balance_amount: phien.giu_vi_me,', 'parent_balance_amount: phien.giu_vi_me - 1000,', r'C1'),
  # gỡ chỗ vá của bộ kiểm
  ('BV-HANG-THEO-DONG', TT, 'pt(gia, h) * sl : 0', 'pt(gia * sl, h) : 0', r'C1'),
  ('BV-GIA-NIEM-YET', SO, '  m._noi = giaTrenBill(m);', '  if (tt.combo_mon > 0) m._noi = giaTrenBill(m);', r'M6'),
  ('BV-TO-LUU-GIA', SO, "'cây tờ lưu': ba, ", '', r'M6'),
  ('BV-DIEM-DU-KIEN', TT, 'quaDung: coChiTienThat ? 0 : quaSeTru(khach, tong)', 'quaDung: c.quaDung', r'M1'),
  ('BV-TRA-LAI', TT, "const traLai = tra.cach === 'tien_mat' && tra.khach_dua != null && c.conLai > 0 ?", "const traLai = tra.cach === 'tien_mat' && tra.khach_dua != null ?", r'M2'),
  ('BV-VOUCHER-TOI-DA', TT, 'vouchers.length > (don.voucher_toi_da ?? 3)', 'vouchers.length > (don.voucher_toi_da ?? 4)', r'M5'),
  ('BV-I20-DOT', BB, ' - so(r.giam_ct) - so(r.giam_dot);', ' - so(r.giam_ct);', r'C1'),
  ('VS-QR-DO-CHUOI', BN, "    if (s.slice(i, i + 2) === '54') return", "    if (/54/.test(s.slice(i))) return Number(/54\\d\\d(\\d+)/.exec(s)[1]);\n    if (s.slice(i, i + 2) === '54') return", r'Q1'),
  ('VS-TT-SAN-LE-MON-CUOI', TS, 'le.forEach((x, i) => { if (x > le[cao]) cao = i; });', 'le.forEach((x, i) => { if (x >= le[cao]) cao = i; });', r'S5'),
  ('VS-TT-SAN-TRON-XUONG', TS, '(2n * tu + mau) / (2n * mau)', 'tu / mau', r'S1'),
]
def ban_sao(thay):
  tmp = tempfile.mkdtemp(prefix='dotbien_khop2b_')
  for d in ('server', 'cong_cu', 'client', 'tu_chay'):
    shutil.copytree(os.path.join(GOC, d), os.path.join(tmp, d), ignore=shutil.ignore_patterns('node_modules', 'dist'))
  for d in ('node_modules', 'client/node_modules'): os.symlink(os.path.realpath(os.path.join(GOC, d)), os.path.join(tmp, d))
  if thay:
    f, cu, moi = thay; p = os.path.join(tmp, f)
    if not os.path.realpath(p).startswith(os.path.realpath(tmp) + os.sep): return tmp, 'đích nằm ngoài thư mục tạm'
    s = open(p, encoding='utf-8').read()
    if s.count(cu) != 1: return tmp, f'{f}: khớp {s.count(cu)} lần, cần 1'
    open(p, 'w', encoding='utf-8').write(s.replace(cu, moi))
  return tmp, None
def chay(ten, thay=None, mau=None):
  tmp, loi = ban_sao(thay)
  try:
    if loi: return ten, 'HỎNG', loi
    r = subprocess.run(['node', 'cong_cu/thu_KHOPTIEN2B.js', '--chi', CHI], cwd=tmp, capture_output=True, text=True, timeout=400)
    do = [l.strip() for l in r.stdout.splitlines() if l.strip().startswith('✗')]; tong = re.search(r'\d+ đạt · \d+ hỏng', r.stdout)
    if not tong: return ten, 'LẠC', 'bài sập: ' + ' '.join(do)[-160:]
    if thay is None: return ten, "XANH" if r.returncode == 0 and not do else "ĐỎ", tong.group(0) 
    if r.returncode == 0: return ten, 'SỐNG', 'bài xanh trọn'
    khop = [l for l in do if re.search(f'^✗ ({mau})', l)]
    return (ten, 'BẮT', khop[0][:100]) if khop else (ten, 'LẠC', ' | '.join(x[:80] for x in do[:3]))
  finally: shutil.rmtree(tmp, ignore_errors=True)
if __name__ == '__main__':
  if '--liet-ke' in sys.argv: print('\n'.join(t[0] for t in DOT_BIEN)); sys.exit(0)
  ds = [t for t in DOT_BIEN if not sys.argv[1:] or t[0] in sys.argv[1:]]
  dc = chay('ĐỐI CHỨNG'); print(*dc, sep=' · ', flush=True)
  if dc[1] != 'XANH': sys.exit(2)
  hong = 0
  with ThreadPoolExecutor(2) as ex:
    for t, kq, ct in ex.map(lambda x: chay(x[0], x[1:4], x[4]), ds):
      print(f'{kq:5} {t} · {ct}', flush=True); hong += kq != 'BẮT'
  print(f'TỔNG: {len(ds)} đột biến · BẮT {len(ds) - hong} · KHÔNG BẮT {hong}'); sys.exit(1 if hong else 0)
