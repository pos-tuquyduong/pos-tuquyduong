#!/usr/bin/env python3
"""BAOCAO-KHOANG-1 — đột biến cho MỖI chỗ vá. Chạy ở GỐC kho: python3 viec/BAOCAO-KHOANG-1/dot_bien.py [tên...] (không tên = hết, ĐỐI CHỨNG trước).
Dùng lại khung viec/COMBO-1b: chép thật server/ + cong_cu/ + client/src ra thư mục tạm, thay chuỗi khớp ĐÚNG 1 lần, chạy bài. BẮT = thoát 1, có dòng tổng, có ✗ khớp mẫu; bài sập = LẠC."""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
RP, MAN, CK, AP, BH = 'server/routes/reports.js', 'client/src/pages/Reports.jsx', 'client/src/components/ChonKy.jsx', 'client/src/utils/api.js', 'client/src/components/BaoCaoHoan.jsx'
S, G = 'cong_cu/thu_BAOCAOKHOANG1.js', 'cong_cu/thu_GIAO3.js'
DOT_BIEN = [
  ('BV-TONG-DON', S, RP, 'FROM pos_orders WHERE DATE(created_at) BETWEEN ? AND ? AND ${DK_TONG_DON}`, khoang', 'FROM pos_orders WHERE DATE(created_at) = ? AND ${DK_TONG_DON}`, [den]', r'A2|A3'),
  ('VS-SOT-NGAY-DAU', S, RP, 'FROM pos_orders WHERE DATE(created_at) BETWEEN ? AND ? AND ${DK', 'FROM pos_orders WHERE DATE(created_at) > ? AND DATE(created_at) <= ? AND ${DK', r'A2|A3'),
  ('VS-SO-GIO-THO', S, RP, 'FROM pos_orders WHERE DATE(created_at) BETWEEN ? AND ? AND ${DK', 'FROM pos_orders WHERE created_at BETWEEN ? AND ? AND ${DK', r'A2|A3'),
  ('BV-GIAO-GOI', S, RP, "BETWEEN ? AND ? AND status = 'completed' AND customer_package_id", "BETWEEN ? AND date(?, '-1 day') AND status = 'completed' AND customer_package_id", r'A8'),
  ('BV-GOI-BAN', S, RP, 'FROM pos_customer_packages WHERE DATE(created_at) BETWEEN ? AND ?)', "FROM pos_customer_packages WHERE DATE(created_at) BETWEEN date(?, '+1 day') AND ?)", r'A8'),
  ('BV-NAP', S, RP, 'FROM pos_balance_transactions\n      WHERE DATE(created_at) BETWEEN ? AND ?', "FROM pos_balance_transactions\n      WHERE DATE(created_at) BETWEEN date(?, '+1 day') AND ?", r'A7'),
  ('BV-BAN-CHAY', S, RP, 'WHERE DATE(o.created_at) BETWEEN ? AND ? AND ${DT_O} AND (o.customer_package_id IS NULL', "WHERE DATE(o.created_at) BETWEEN date(?, '+1 day') AND ? AND ${DT_O} AND (o.customer_package_id IS NULL", r'A9'),
  ('BV-HOAN', S, RP, 'DATE(h.luc) BETWEEN ? AND ?', "DATE(h.luc) BETWEEN ? AND date(?, '-1 day')", r'A3|A10'),
  ('VS-HOAN-NGAY-BAN', S, RP, 'DATE(h.luc) BETWEEN ? AND ?', 'h.ngay_ban BETWEEN ? AND ?', r'B3'),
  ('BV-THUC-THU', S, RP, 'doiSoat.soSach(tu, den)', 'doiSoat.soSach(den, den)', r'A6|D1'),
  ('BV-TRAN-NGAY', S, RP, 'if (den > addDaysToDateString(tu, BAO_CAO_TOI_DA_NGAY - 1))', 'if (false)', r'D3'),
  ('VS-TRAN-LECH', S, RP, 'BAO_CAO_TOI_DA_NGAY - 1))', 'BAO_CAO_TOI_DA_NGAY - 2))', r'D2'),
  ('VS-TRAN-LECH-TREN', S, RP, 'BAO_CAO_TOI_DA_NGAY - 1))', 'BAO_CAO_TOI_DA_NGAY))', r'D3'),
  ('BV-DATE-CU', S, RP, 'tu = date, den = tu', 'tu = getToday(), den = tu', r'C1'),
  ('VS-DEN-HOM-NAY', S, RP, 'tu = date, den = tu', 'tu = date, den = getToday()', r'C1'),
  ('VS-THEM-TRUONG-CU', S, RP, '...(req.query.tu !== undefined ? { tu, den } : {}),', 'tu, den,', r'C1b?'),
  ('VS-BO-DS-DON', S, RP, '!motNgay ? undefined : await', 'motNgay ? undefined : await', r'A11|C2'),
  ('VS-TRA-DS-DON-KHOANG', S, RP, '!motNgay ? undefined : await', 'false ? undefined : await', r'A11'),
  ('BV-MAN-GUI-KHOANG', G, AP, 'daily?tu=${tu}&den=${den}`', 'daily?tu=${den}&den=${den}`', r'BK2'),
  ('VS-MAN-KHONG-TAI-LAI', G, MAN, '[kyNgay.tu, kyNgay.den, kyCK.tu, kyCK.den, activeTab', '[kyNgay.den, kyCK.tu, kyCK.den, activeTab', r'BK2'),
  ('VS-MAC-DINH', G, MAN, "kyCua('today')", "kyCua('7days')", r'BK1'),
  ('VS-CK-MAC-DINH', G, MAN, "kyCua('thisMonth')", "kyCua('today')", r'BK9'),
  ('BV-LUOT-VE', G, MAN, 'if (l === luot.current) ve(data);', 've(data);', r'BK6'),
  ('BV-HONG-GIU-SO-CU', G, MAN, 'setLoiTai(lyDoLoi(err)); baoHong(err);', 'baoHong(err);', r'BK7'),
  ('VS-LOI-KHONG-TAT', G, MAN, "setLoading(true); setLoiTai('');", 'setLoading(true);', r'BK8'),
  ('BV-KHOANG-NGUOC', G, CK, 'return m.tu <= m.den ? m : { ...m, tu: v, den: v };', 'return m;', r'BK4'),
  ('BV-O-TRONG', G, CK, '  if (!v) return ky;\n', '', r'BK5'),
  ('VS-CHON-NGAY-MAT-KHOANG', G, CK, "doi({ ...ky, nut: 'custom' })", "doi({ ...kyCua('today'), nut: 'custom' })", r'BK3'),
  ('VS-NUT-SAI-CHON', G, CK, 'aria-pressed={ky.nut === nut}', 'aria-pressed={false}', r'BK1'),
  ('BV-DANG-XEM', G, CK, '`${hienNgay(ky.tu)} – ${hienNgay(ky.den)}`', 'hienNgay(ky.den)', r'BK2'),
]
def ban_sao(thay):
  tmp = tempfile.mkdtemp(prefix='dotbien_bck1_')
  for d in ('server', 'cong_cu', 'client'):
    shutil.copytree(os.path.join(GOC, d), os.path.join(tmp, d), ignore=shutil.ignore_patterns('node_modules', 'dist'))
  for d in ('node_modules', 'client/node_modules'): os.symlink(os.path.realpath(os.path.join(GOC, d)), os.path.join(tmp, d))
  if thay:
    f, cu, moi = thay; p = os.path.join(tmp, f)
    if not os.path.realpath(p).startswith(os.path.realpath(tmp) + os.sep): return tmp, 'đích nằm ngoài thư mục tạm'
    s = open(p, encoding='utf-8').read()
    if s.count(cu) != 1: return tmp, f'{f}: khớp {s.count(cu)} lần, cần 1'
    open(p, 'w', encoding='utf-8').write(s.replace(cu, moi))
  return tmp, None
def chay(ten, bai, thay=None, mau=None):
  tmp, loi = ban_sao(thay)
  try:
    if loi: return ten, 'HỎNG', loi
    r = subprocess.run(['node', bai], cwd=tmp, capture_output=True, text=True, timeout=400)
    ra = re.sub(r'\x1b\[\d+m', '', r.stdout)
    do = [l.strip() for l in ra.splitlines() if l.strip().startswith('✗')]; tong = re.search(r'\d+ đạt · \d+ hỏng', ra)
    if not tong: return ten, 'LẠC', 'bài sập: ' + ' '.join(do)[-160:]
    if thay is None: return ten, 'XANH' if r.returncode == 0 and not do else 'ĐỎ', tong.group(0)
    if r.returncode == 0: return ten, 'SỐNG', 'bài xanh trọn'
    khop = [l for l in do if re.search(f'^✗ ({mau})', l)]
    return (ten, 'BẮT', khop[0][:100]) if khop else (ten, 'LẠC', ' | '.join(x[:80] for x in do[:3]))
  finally: shutil.rmtree(tmp, ignore_errors=True)
if __name__ == '__main__':
  if '--liet-ke' in sys.argv: print('\n'.join(t[0] for t in DOT_BIEN)); sys.exit(0)
  ds = [t for t in DOT_BIEN if not sys.argv[1:] or t[0] in sys.argv[1:]]
  for b in sorted({t[1] for t in ds}):
    dc = chay(f'ĐỐI CHỨNG {b}', b); print(*dc, sep=' · ', flush=True)
    if dc[1] != 'XANH': sys.exit(2)
  hong = 0
  with ThreadPoolExecutor(2) as ex:
    for t, kq, ct in ex.map(lambda x: chay(x[0], x[1], x[2:5], x[5]), ds):
      print(f'{kq:5} {t} · {ct}', flush=True); hong += kq != 'BẮT'
  print(f'TỔNG: {len(ds)} đột biến · BẮT {len(ds) - hong} · KHÔNG BẮT {hong}'); sys.exit(1 if hong else 0)
