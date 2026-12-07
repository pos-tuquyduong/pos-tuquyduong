#!/usr/bin/env python3
"""IN-CHU-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/IN-CHU-1/dot_bien.py [tên...]        (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/IN-CHU-1/dot_bien.py --liet-ke        (chỉ in danh sách)
    python3 viec/IN-CHU-1/dot_bien.py --cay-goc <sha>  (bằng chứng ĐỎ như cổng A11: cây commit sha + bài thử hiện tại)

Chép client/src/ + kiem_tra_truoc_khi_giao.js ra thư mục tạm (BẢN CHÉP THẬT — chỉ client/node_modules nối symlink), thay chuỗi (mỗi chuỗi
phải khớp ĐÚNG 1 lần — không khớp là HỎNG, K3), chạy `node cong_cu/thu_INCHU1.js --goc <bản sao>` (phần A tĩnh + dựng thật; D / S không chạy).
BẮT = thoát 1 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập / đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG. Không đụng file thật.
"""
import os, re, shutil, subprocess, sys, tempfile

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
BAI = 'cong_cu/thu_INCHU1.js'
IS, KT, IP = 'client/src/pages/InvoiceSettings.jsx', 'kiem_tra_truoc_khi_giao.js', 'client/src/components/InvoicePreview.jsx'
DUOI = '{title.includes(" — ") && <> <span style={{ whiteSpace: "nowrap" }}>— {title.split(" — ")[1]}</span></>}'

# (tên, [(file, chuỗi gốc, chuỗi thay)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  ('VS-DUOI-GAY', [(IS, '<span style={{ whiteSpace: "nowrap" }}>', '<span>')], r'✗ A3b '),
  ('VS-CACH-TRONG-SPAN', [(IS, '<> <span style={{ whiteSpace: "nowrap" }}>— ', '<><span style={{ whiteSpace: "nowrap" }}> — ')], r'✗ A3b '),
  ('VS-TACH-SAI', [(IS, '<span>{title.split(" — ")[0]}', '<span>{title.split("—")[0]}')], r'✗ A3a '),
  ('VS-DUOI-RONG', [(IS, '{title.includes(" — ") && <>', '{true && <>')], r'✗ A3c '),
  ('VS-HEADER-CU-CON', [(IS, 'title="Đầu bill — in trên bill"', 'title="HEADER — in trên bill"')], r'✗ A4 '),
  ('VS-DOI-KHOA', [(IS, 'id="order_info"', 'id="orderInfo"')], r'✗ A2 '),
  ('BV-TIEU-DE-CU', [(IS, 'title="Cuối bill — in trên bill"', 'title="FOOTER"')], r'✗ A1g '),
  ('BV-CHU-THICH-CU', [(IS, '{/* Khối Đơn hàng */}', '{/* ORDER INFO Section */}')], r'✗ A5a '),
  ('BV-DUOI-BO', [(IS, '<span>{title.split(" — ")[0]}' + DUOI + '</span>', '<span>{title}</span>')], r'✗ A3b '),
  ('BV-BO-KIEM', [(KT, "chayBaiThat('cong_cu/thu_INCHU1.js', MT_SACH);", '')], r'✗ A6 '),
  ('VS-FOOTER-FILE-KHAC', [(IP, "getAlign('footer')", "getAlign('FOOTER')")], r'✗ A4 '),   # A4 quét cả client/src: mẫu cấm ở file KHÁC, không ca so bằng nào khác bắt
]


def ban_sao(tam):
  shutil.copytree(os.path.join(GOC, 'client', 'src'), os.path.join(tam, 'client', 'src'))
  os.symlink(os.path.join(GOC, 'client', 'node_modules'), os.path.join(tam, 'client', 'node_modules'))
  shutil.copy(os.path.join(GOC, KT), os.path.join(tam, KT))
  if not os.path.realpath(os.path.join(tam, 'client', 'src')).startswith(os.path.realpath(tam) + os.sep): raise SystemExit('bản sao không nằm trong thư mục tạm')


def chay(goc_ban_sao):
  r = subprocess.run(['node', os.path.join(GOC, BAI), '--goc', goc_ban_sao], cwd=GOC, capture_output=True, text=True, timeout=120)
  return r.returncode, r.stdout + r.stderr


def mot(ten, cap, mau):
  tam = tempfile.mkdtemp(prefix='inchu1_db_')
  try:
    ban_sao(tam)
    for f, a, b in cap:
      p = os.path.join(tam, f)
      s = open(p, encoding='utf-8').read()
      if s.count(a) != 1: return 'HỎNG', [f'chuỗi khớp {s.count(a)} lần (phải 1): {a[:60]}']
      open(p, 'w', encoding='utf-8').write(s.replace(a, b))
    ma, ra = chay(tam)
    do = [l.strip() for l in ra.splitlines() if l.strip().startswith('✗ ')]
    if ma == 2 or 'SẬP' in ra or not re.search(r'\d+ đạt · \d+ hỏng', ra): return 'HỎNG', ['bài thử sập'] + do
    if ma == 1 and any(re.search(mau, l) for l in do): return 'BẮT', do
    return ('SỐNG' if ma == 0 else 'LẠC'), do
  finally:
    shutil.rmtree(tam, ignore_errors=True)


def cay_goc(sha):
  tam = tempfile.mkdtemp(prefix='inchu1_goc_')
  try:
    a = subprocess.run(['git', 'archive', sha], cwd=GOC, capture_output=True, check=True)
    subprocess.run(['tar', '-x', '-C', tam], input=a.stdout, check=True)
    shutil.copy(os.path.join(GOC, BAI), os.path.join(tam, BAI))
    for d in ['.', 'client']:
      nm = os.path.join(GOC, d, 'node_modules')
      if os.path.exists(nm) and not os.path.exists(os.path.join(tam, d, 'node_modules')): os.symlink(nm, os.path.join(tam, d, 'node_modules'))
    r = subprocess.run(['node', BAI], cwd=tam, capture_output=True, text=True, timeout=200)
    print(f'== CÂY GỐC {sha} · {BAI}: thoát {r.returncode}')
    for l in (r.stdout + r.stderr).splitlines():
      if re.match(r'\s*(✗|SỐ CA|CHƯA KIỂM)|.*\d+ đạt · \d+ hỏng', l): print('   ' + l.strip()[:220])
    sys.exit(0 if r.returncode == 1 else 1)
  finally:
    shutil.rmtree(tam, ignore_errors=True)


if __name__ == '__main__':
  if '--liet-ke' in sys.argv:
    for t, _, m in DOT_BIEN: print(f'{t}  (/{m}/)')
    sys.exit(0)
  if '--cay-goc' in sys.argv: cay_goc(sys.argv[sys.argv.index('--cay-goc') + 1])
  ten = dict((t, (c, m)) for t, c, m in DOT_BIEN)
  if len(ten) != len(DOT_BIEN): print('tên đột biến trùng'); sys.exit(2)
  la = [a for a in sys.argv[1:] if a not in ten]
  chon = [d for d in DOT_BIEN if len(sys.argv) < 2 or d[0] in sys.argv[1:]]
  if la or not chon: print(f'tên đột biến lạ: {la} / chọn 0 đột biến'); sys.exit(2)
  tam = tempfile.mkdtemp(prefix='inchu1_dc_')
  try:
    ban_sao(tam)
    ma, ra = chay(tam)
  finally:
    shutil.rmtree(tam, ignore_errors=True)
  dong_tong = [l for l in ra.splitlines() if re.search(r'\d+ đạt · \d+ hỏng', l)]
  print(('  ✓ ' if ma == 0 else '  ✗ ') + 'đối chứng (bản sao chưa đột biến phải xanh): ' + (dong_tong[-1].strip() if dong_tong else ra[-200:]))
  if ma != 0: print('\n  DỪNG — bài thử đỏ trên bản chưa đột biến (K3)'); sys.exit(4)
  kq = [(t, *mot(t, c, m)) for t, c, m in chon]
  for t, k, do in kq:
    print(f'  {k:5} {t} (mẫu /{ten[t][1]}/)')
    for l in do: print(f'          {l[:200]}')
  dem = {x: sum(k == x for _, k, _ in kq) for x in ('BẮT', 'SỐNG', 'HỎNG', 'LẠC')}
  print(f'\n  tổng {len(kq)} · ' + ' · '.join(f'{x} {v}' for x, v in dem.items()))
  sys.exit(0 if dem['BẮT'] == len(kq) else 1)
