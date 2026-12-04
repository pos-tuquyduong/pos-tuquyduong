#!/usr/bin/env python3
"""TU-THU-1 (A7) — bài thử của CHÍNH bộ tự thử: làm hỏng một màn → bộ tự thử phải ĐỎ ĐÚNG bước; gỡ (đối chứng) → xanh. Chạy ở GỐC kho:
    python3 viec/TU-THU-1/dot_bien.py [tên...]      (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/TU-THU-1/dot_bien.py --liet-ke

Khuôn viec/NAP-1/dot_bien.py: chép server/, cong_cu/gia_lap/, cong_cu/tu_thu/, client/ (trừ node_modules) ra thư mục tạm — BẢN CHÉP THẬT,
chỉ node_modules nối symlink; thay chuỗi (khớp ĐÚNG số lần ghi sẵn, không khớp = HỎNG); đột biến đụng client/src thì dựng lại client/dist
TRONG bản sao; chạy `node cong_cu/tu_thu/chay.js` TRONG bản sao. BẮT = thoát 1 VÀ có dòng `✗` khớp mẫu đúng bước. Bộ sập (không có dòng
`Tự thử: ĐẠT x / y`) hoặc đỏ sai bước = LẠC. Xanh trọn = SỐNG. Không đụng server/, client/ thật, data/, Turso.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
TT = 'client/src/pages/BanHang/ThuTien.jsx'
TTO = 'server/routes/thanh-toan.js'
HAN_GIAY = 900

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # phiếu A7: "nút Thu tiền không gọi máy chủ" — nút Đã nhận tiền bấm được mà không gửi gì
  ('BV-nut-da-nhan-tien', [(TT, "onClick={() => onThu({ cach: 'tien_mat', khachDua: dua })}>Đã nhận tiền",
                            "onClick={() => {}}>Đã nhận tiền", 1)],
   r'✗ 02_ban_hang_tien_mat \[may_tinh\] · Đã nhận tiền'),
  # máy chủ bỏ qua mọi tin báo tiền về của SePay → màn QR không bao giờ sang Đã thanh toán
  ('VS-bo-qua-tien-ve', [(TTO, "boQua: !d.vao ? 'SePay báo tiền ra'", "boQua: d.vao ? 'SePay báo tiền ra'", 1)],
   r'✗ 04_ban_hang_ck_ma_hang \[may_tinh\] · khách chuyển khoản'),
]


def ban_sao(thay):
  """Chép phần cần của kho ra thư mục tạm, áp các thay thế, dựng lại client nếu đụng client/src. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_tuthu1_')
  bo = shutil.ignore_patterns('node_modules')
  shutil.copytree(os.path.join(GOC, 'server'), os.path.join(tmp, 'server'), ignore=bo)
  shutil.copytree(os.path.join(GOC, 'cong_cu', 'gia_lap'), os.path.join(tmp, 'cong_cu', 'gia_lap'))
  shutil.copytree(os.path.join(GOC, 'cong_cu', 'tu_thu'), os.path.join(tmp, 'cong_cu', 'tu_thu'))
  shutil.copytree(os.path.join(GOC, 'client'), os.path.join(tmp, 'client'), ignore=bo)
  os.makedirs(os.path.join(tmp, 'tu_chay'))
  shutil.copyfile(os.path.join(GOC, 'tu_chay', 'cau_hinh.json'), os.path.join(tmp, 'tu_chay', 'cau_hinh.json'))   # A1 của gia_lap đọc
  os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules'))
  os.symlink(os.path.join(GOC, 'client', 'node_modules'), os.path.join(tmp, 'client', 'node_modules'))
  for f, goc, moi, n in thay:
    p = os.path.join(tmp, f)
    if not os.path.realpath(p).startswith(os.path.realpath(tmp) + os.sep):
      return tmp, f'{f}: đích ghi nằm NGOÀI thư mục tạm'   # K5
    s = open(p, encoding='utf-8').read()
    if s.count(goc) != n:
      return tmp, f'{f}: khớp {s.count(goc)} lần, cần {n}'
    open(p, 'w', encoding='utf-8').write(s.replace(goc, moi))
  if any(f.startswith('client/src/') for f, *_ in thay):
    r = subprocess.run(['npm', 'run', 'build'], cwd=os.path.join(tmp, 'client'), capture_output=True, text=True, timeout=300)
    if r.returncode:
      return tmp, 'dựng client hỏng: ' + (r.stdout + r.stderr).strip().splitlines()[-1][:160]
  return tmp, None


def chay_bo(tmp):
  r = subprocess.run(['node', os.path.join(tmp, 'cong_cu', 'tu_thu', 'chay.js'), '--ra', os.path.join(tmp, 'bao_cao')],
                     cwd=tmp, capture_output=True, text=True, timeout=HAN_GIAY)
  return r.returncode, (r.stdout or '') + (r.stderr or '')


def chay(ten, thay, mau):
  tmp, loi = ban_sao(thay)
  try:
    if loi:
      return ten, 'HỎNG', loi
    ma, ra = chay_bo(tmp)
    hong = [l.strip() for l in ra.splitlines() if l.strip().startswith('✗') and ' · ' in l]
    if not re.search(r'Tự thử: ĐẠT \d+ / \d+ bước', ra) or ma not in (0, 1):
      return ten, 'LẠC', f'bộ sập (thoát {ma}): ' + (ra.strip().splitlines()[-1][:160] if ra.strip() else '')
    if ma == 0:
      return ten, 'SỐNG', 'bộ tự thử xanh trọn'
    khop = [l for l in hong if re.search(mau, l)]
    return (ten, 'BẮT', khop[0][:160]) if khop else (ten, 'LẠC', f'đỏ nhưng không khớp {mau}: ' + ' | '.join(h[:80] for h in hong[:3]))
  except subprocess.TimeoutExpired:
    return ten, 'LẠC', f'quá hạn {HAN_GIAY} s'
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


def doi_chung():
  """Bản chép CHƯA đột biến, client dựng lại trong bản sao như đột biến client — phải xanh trọn."""
  tmp, loi = ban_sao([])
  try:
    if loi:
      return False, loi
    r = subprocess.run(['npm', 'run', 'build'], cwd=os.path.join(tmp, 'client'), capture_output=True, text=True, timeout=300)
    if r.returncode:
      return False, 'dựng client hỏng'
    ma, ra = chay_bo(tmp)
    m = re.search(r'Tự thử: ĐẠT (\d+) / (\d+) bước', ra)
    return ma == 0 and m is not None and m.group(1) == m.group(2), (m.group(0) if m else ra[-160:])
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


if __name__ == '__main__':
  if '--help' in sys.argv or '-h' in sys.argv:
    print(__doc__); sys.exit(0)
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
  with ThreadPoolExecutor(max_workers=2) as ex:
    kq = list(ex.map(lambda d: chay(*d), ds))
  for ten, tt, ghi in kq: print(f'{tt:5} {ten} — {ghi}')
  dem = {t: sum(1 for _, x, _ in kq if x == t) for t in ('BẮT', 'SỐNG', 'HỎNG', 'LẠC')}
  print(f'TỔNG {len(kq)} đột biến · BẮT {dem["BẮT"]} · SỐNG {dem["SỐNG"]} · HỎNG {dem["HỎNG"]} · LẠC {dem["LẠC"]}')
  sys.exit(0 if dem['BẮT'] == len(kq) else 1)
