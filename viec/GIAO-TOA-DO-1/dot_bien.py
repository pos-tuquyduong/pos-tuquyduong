#!/usr/bin/env python3
"""GIAO-TOA-DO-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/GIAO-TOA-DO-1/dot_bien.py [tên...]          (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/GIAO-TOA-DO-1/dot_bien.py --liet-ke          (chỉ in danh sách)

Khuôn viec/GIAO-4/dot_bien.py: chép server/, HOP_DONG_API_KH.md và bài thử ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink),
thay chuỗi (mỗi chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy bài thử TRONG bản sao.
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
GH, KH = 'server/utils/giaoHang.js', 'server/routes/kh/giao.js'
BAI = {'gtd': 'cong_cu/thu_GIAOTOADO1.js'}
CHEP = ['HOP_DONG_API_KH.md']

TRA = "      toa_do: toaDo };"
KHUNG = "const trongKhung = (x, [a, b]) => x >= a && x <= b;"
XEM = "const toaDoXem = (lat, lng) => (trongKhung(lat, KHUNG_VN.lat) && trongKhung(lng, KHUNG_VN.lng) ? { lat, lng } : null);"
LOG = "    console.log(`[GIAO] toa_do ${toaDo ? 'co' : 'khong'}`);"
LUU = "      [ma, d.dia_chi, lat, lng, bp.km,"

# (tên, bài, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  ('VS-tra-bp-lat', 'gtd', [(GH, TRA, "      toa_do: toaDoXem(bp.lat, bp.lng) };", 1)], r'✗ T8 gợi ý'),
  ('VS-luu-bp-lat', 'gtd', [(GH, LUU, "      [ma, d.dia_chi, bp.lat, bp.lng, bp.km,", 1)], r'✗ T8 gợi ý'),
  ('BV-khung', 'gtd', [(GH, XEM, "const toaDoXem = (lat, lng) => (lat != null && lng != null ? { lat, lng } : null);", 1)], r'✗ T7 lat 7\.99'),
  ('VS-khung-mot-phia', 'gtd', [(GH, KHUNG, KHUNG.replace(' && x <= b', ''), 1)], r'✗ T7 lat 24\.01'),
  ('VS-khung-mo-can', 'gtd', [(GH, KHUNG, KHUNG.replace('x >= a', 'x > a'), 1)], r'✗ T7 sát khung dưới'),
  ('VS-chi-kiem-lat', 'gtd', [(GH, XEM, XEM.replace(" && trongKhung(lng, KHUNG_VN.lng)", ''), 1)], r'✗ T7 lng 101\.99'),
  ('BV-kh-truong', 'gtd', [(KH, ", toa_do: kq.toa_do });", " });", 1)], r'✗ T10 App'),
  ('BV-quay-truong', 'gtd', [(GH, ",\n" + TRA, " };", 1)], r'✗ T1 quầy'),
  ('BV-log', 'gtd', [(GH, LOG + "   // cả khi quá km (ghim bị đẩy ra xa) — chỉ có / không, không in toạ độ / địa chỉ\n", '', 1)], r'✗ T11 log'),
  # vòng sửa 1 (soát: log chỉ chạy khi báo phí lưu được) — đưa ĐÚNG lỗi cũ trở lại: dời dòng log xuống sau chặn quá km
  ('VS-log-sau-qua-km', 'gtd', [(GH, LOG + "   // cả khi quá km (ghim bị đẩy ra xa) — chỉ có / không, không in toạ độ / địa chỉ\n", '', 1),
    (GH, "    const ma = crypto.randomBytes(16)", LOG + "\n    const ma = crypto.randomBytes(16)", 1)], r'✗ T12 quá km'),
  # vòng sửa 2 (soát vòng 2: đột biến tự dựng SỐNG) — quá km thì luôn log 'khong'
  ('VS-qua-km-log-khong', 'gtd', [(GH, LOG, "    console.log(`[GIAO] toa_do ${toaDo && bp.km <= cd.km_toi_da ? 'co' : 'khong'}`);", 1)], r'✗ T12b quá km'),
  ('VS-log-lo-toa-do', 'gtd', [(GH, LOG, "    console.log(`[GIAO] toa_do ${toaDo ? 'co' : 'khong'} ${lat},${lng}`);", 1)], r'✗ T11 log'),
]


def ban_sao(thay):
  tmp = tempfile.mkdtemp(prefix='dotbien_gtd1_')
  shutil.copytree(os.path.join(GOC, 'server'), os.path.join(tmp, 'server'), ignore=shutil.ignore_patterns('node_modules'))
  os.makedirs(os.path.join(tmp, 'cong_cu'))
  for f in list(BAI.values()) + CHEP:
    shutil.copyfile(os.path.join(GOC, f), os.path.join(tmp, f))
  os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules'))
  for f, goc, moi, n in thay:
    p = os.path.join(tmp, f)
    if not os.path.realpath(p).startswith(os.path.realpath(tmp) + os.sep):
      return tmp, f'{f}: đích ghi nằm NGOÀI thư mục tạm'   # K5
    s = open(p, encoding='utf-8').read()
    if s.count(goc) != n:
      return tmp, f'{f}: khớp {s.count(goc)} lần, cần {n}'
    open(p, 'w', encoding='utf-8').write(s.replace(goc, moi))
  return tmp, None


def chay_bai(tmp, bai):
  r = subprocess.run(['node', os.path.join(tmp, BAI[bai])], cwd=tmp, capture_output=True, text=True, timeout=300)
  return r.returncode, re.sub(r'\x1b\[[0-9;]*m', '', (r.stdout or '') + (r.stderr or ''))


def chay(ten, bai, thay, mau):
  tmp, loi = ban_sao(thay)
  try:
    if loi:
      return ten, 'HỎNG', loi
    ma, ra = chay_bai(tmp, bai)
    hong = [l.strip() for l in ra.splitlines() if '✗' in l]
    if not re.search(r'\d+ đạt · \d+ hỏng', ra) or 'SẬP:' in ra:
      return ten, 'LẠC', 'bài sập: ' + (ra.strip().splitlines()[-1][:160] if ra.strip() else '')
    if ma == 0:
      return ten, 'SỐNG', 'bài xanh trọn'
    khop = [l for l in hong if re.search(mau, l)]
    return (ten, 'BẮT', khop[0][:140]) if khop else (ten, 'LẠC', f'đỏ nhưng không khớp {mau}: ' + ' | '.join(h[:60] for h in hong[:3]))
  except subprocess.TimeoutExpired:
    return ten, 'LẠC', 'quá hạn 300 s'
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


def doi_chung():
  tmp, _ = ban_sao([])
  try:
    ma, ra = chay_bai(tmp, 'gtd')
    m = re.search(r'(\d+) đạt · (\d+) hỏng', ra)
    return ma == 0 and m is not None and m.group(2) == '0', (m.group(0) if m else ra[-160:])
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


if __name__ == '__main__':
  chon = [a for a in sys.argv[1:] if not a.startswith('--')]
  if '--liet-ke' in sys.argv:
    for t, *_ in DOT_BIEN: print(t)
    sys.exit(0)
  ds = [d for d in DOT_BIEN if not chon or d[0] in chon]
  if chon and len(ds) != len(chon):
    sys.exit('tên không có trong danh sách: ' + ', '.join(set(chon) - {d[0] for d in ds}))
  ok, dong = doi_chung()
  print(f'ĐỐI CHỨNG (bản chưa đột biến): {"XANH" if ok else "ĐỎ"} · {dong}')
  if not ok:
    sys.exit('đối chứng đỏ — không chạy đột biến (K3)')
  with ThreadPoolExecutor(max_workers=4) as ex:
    kq = list(ex.map(lambda d: chay(*d), ds))
  for ten, tt, ghi in kq: print(f'{tt:5} {ten} — {ghi}')
  dem = {t: sum(1 for _, x, _ in kq if x == t) for t in ('BẮT', 'SỐNG', 'HỎNG', 'LẠC')}
  print(f'TỔNG {len(kq)} đột biến · BẮT {dem["BẮT"]} · SỐNG {dem["SỐNG"]} · HỎNG {dem["HỎNG"]} · LẠC {dem["LẠC"]}')
  sys.exit(0 if dem['BẮT'] == len(kq) else 1)
