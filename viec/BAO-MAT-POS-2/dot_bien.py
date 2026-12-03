#!/usr/bin/env python3
"""BAO-MAT-POS-2 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/BAO-MAT-POS-2/dot_bien.py [tên...]      (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/BAO-MAT-POS-2/dot_bien.py --liet-ke
    python3 viec/BAO-MAT-POS-2/dot_bien.py --goc [thu_X.js]   (chạy bài thử — mặc định thu_BAOMATPOS2.js — trên code GỐC mốc PHIEU: bằng chứng đỏ)

Khuôn viec/BAO-MAT-POS-1/dot_bien.py: chép server/ + cong_cu/ + bộ kiểm ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink),
thay chuỗi (mỗi chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy cong_cu/thu_BAOMATPOS2.js TRONG bản sao.
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập (không in dòng tổng) hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG.
Không đụng server/ thật.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
MOC = '9c28a58'   # commit PHIEU: BAO-MAT-POS-2 — code gốc
DB, IX, KT = 'server/database.js', 'server/index.js', 'kiem_tra_truoc_khi_giao.js'
BAI = 'thu_BAOMATPOS2.js'
FILE_DOI = [DB, IX]
DEM = "const soNguoiDung = await query('SELECT COUNT(*) as count FROM pos_users');"
DIEU_KIEN = 'if (soNguoiDung[0]?.count === 0) {'
NEM = "    throw Object.assign(new Error('Dữ liệu gửi lên không hợp lệ'), { code: 'THAM_SO_SQL_SAI', status: 400 });\n"
NGAY = '    if (isDate(v)) { const t = Date.prototype.getTime.call(v); return Number.isNaN(t) ? null : t; }\n'
AB = '    if (isArrayBuffer(v)) return new Uint8Array(v);\n'
VACH = "      console.log('══════════════════════════════════════════════════');\n      console.log('');\n    });"

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── A1: gieo tài khoản đầu ──
  ('BV-BO-DIEU-KIEN-RONG', [(DB, DIEU_KIEN, 'if (true) {', 1)], r'✗ S2 '),
  ('VS-SO-USERNAME', [(DB, DEM, "const soNguoiDung = await query(\"SELECT COUNT(*) as count FROM pos_users WHERE username = 'admin'\");", 1)], r'✗ S[23] '),
  ('VS-DEM-THEO-OWNER', [(DB, DEM, "const soNguoiDung = await query(\"SELECT COUNT(*) as count FROM pos_users WHERE role = 'owner'\");", 1)], r'✗ S4 '),
  ('BV-IN-MAT-KHAU-KHOI-DONG', [(IX, VACH, VACH.replace("console.log('');\n    });", "console.log('');\n      console.log('  Default login: admin / admin123');\n    });"), 1)], r'✗ S2b '),
  # ── A2: chặn kiểu tham số SQL ──
  ('BV-BO-CHAN-OBJECT', [(DB, NEM, '    return v;\n', 1)], r'✗ T1 '),
  ('VS-CHI-CHAN-MANG', [(DB, NEM, '    if (Array.isArray(v)) ' + NEM.lstrip() + '    return v;\n', 1)], r'✗ T1 '),
  ('VS-NEM-KHONG-CODE', [(DB, "{ code: 'THAM_SO_SQL_SAI', status: 400 }", '{}', 1)], r'✗ T1 '),
  ('VS-CHAN-CA-BUFFER', [(DB, ' || isUint8Array(v)) return v;', ') return v;', 1)], r'✗ K2 '),
  ('VS-NOI-ISVIEW', [(DB, 'isUint8Array(v)) return v;', 'ArrayBuffer.isView(v)) return v;', 1)], r'✗ T1b '),   # soát vòng 1: TypedArray / DataView qua → SIGABRT
  ('VS-INSTANCEOF', [(DB, 'isUint8Array(v)) return v;', 'v instanceof Uint8Array) return v;', 1)], r'✗ T1c '),   # soát vòng 2: vật giả khuôn mẫu / Proxy → SIGABRT
  ('BV-BO-CHUAN-HOA-NGAY', [(DB, NGAY, '    if (isDate(v)) return v;\n', 1)], r'✗ T1d '),   # soát vòng 3: Date khuôn mẫu lạ / valueOf đè xuống libsql → SIGABRT
  ('BV-BO-CHUAN-HOA-AB', [(DB, AB, '    if (isArrayBuffer(v)) return v;\n', 1)], r'✗ T1d '),   # soát vòng 3: ArrayBuffer khuôn mẫu null / vm → SIGABRT
  ('VS-NGAY-HONG-NEM', [(DB, 'return Number.isNaN(t) ? null : t;', 'return t;', 1)], r'✗ K1b '),   # ngày hỏng phải NULL như cũ, không thành lỗi
  ('VS-CHAN-CA-ARRAYBUFFER', [(DB, AB, '', 1)], r'✗ K2 '),
  ('VS-CHAN-CA-DATE', [(DB, NGAY, '', 1)], r'✗ K1b '),
  ('VS-CHAN-CA-BIGINT', [(DB, "['string', 'number', 'bigint']", "['string', 'number']", 1)], r'✗ K1 '),
  ('VS-CHAN-CA-NULL', [(DB, 'v === null || ', '', 1)], r'✗ K1 '),
]


def ban_sao(thay, goc=False):
  """Chép server/ + cong_cu/ + bộ kiểm ra thư mục tạm, áp các thay thế (goc=True: đưa code server về mốc PHIEU). Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_baomatpos2_')
  for d in ('server', 'cong_cu'):
    shutil.copytree(os.path.join(GOC, d), os.path.join(tmp, d), ignore=shutil.ignore_patterns('node_modules'))
  shutil.copy(os.path.join(GOC, KT), os.path.join(tmp, KT))
  os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules'))
  if goc:
    for f in FILE_DOI:
      noi_dung = subprocess.run(['git', 'show', f'{MOC}:{f}'], cwd=GOC, capture_output=True, check=True).stdout
      open(os.path.join(tmp, f), 'wb').write(noi_dung)
  for f, cu, moi, n in thay:
    p = os.path.join(tmp, f)
    if not os.path.realpath(p).startswith(os.path.realpath(tmp) + os.sep):
      return tmp, f'{f}: đích ghi nằm NGOÀI thư mục tạm'   # K5
    s = open(p, encoding='utf-8').read()
    if s.count(cu) != n:
      return tmp, f'{f}: khớp {s.count(cu)} lần, cần {n} — {cu[:50]!r}'
    open(p, 'w', encoding='utf-8').write(s.replace(cu, moi))
  return tmp, None


def chay_bai(tmp, bai=BAI):
  r = subprocess.run(['node', os.path.join(tmp, 'cong_cu', bai)], cwd=tmp, capture_output=True, text=True, timeout=300)
  return r.returncode, re.sub(r'\x1b\[[0-9;]*m', '', (r.stdout or '') + (r.stderr or ''))


def chay(ten, thay, mau):
  tmp, loi = ban_sao(thay)
  try:
    if loi:
      return ten, 'HỎNG', loi
    ma, ra = chay_bai(tmp)
    hong = [l.strip() for l in ra.splitlines() if '✗' in l]
    if not re.search(r'\d+ đạt · \d+ hỏng', ra):
      return ten, 'LẠC', 'bài sập (không in dòng tổng): ' + (ra.strip().splitlines()[-1][:160] if ra.strip() else '')
    if ma == 0:
      return ten, 'SỐNG', 'bài xanh trọn'
    khop = [l for l in hong if re.search(mau, l)]
    return (ten, 'BẮT', khop[0][:120]) if khop else (ten, 'LẠC', f'đỏ nhưng không khớp {mau}: ' + ' | '.join(h[:60] for h in hong[:3]))
  except subprocess.TimeoutExpired:
    return ten, 'LẠC', 'quá hạn 300 s'
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


def doi_chung():
  tmp, _ = ban_sao([])
  try:
    ma, ra = chay_bai(tmp)
    m = re.search(r'(\d+) đạt · (\d+) hỏng', ra)
    return ma == 0 and m is not None and m.group(2) == '0', (m.group(0) if m else ra[-200:])
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


if __name__ == '__main__':
  if '--help' in sys.argv or '-h' in sys.argv:
    print(__doc__); sys.exit(0)
  if '--liet-ke' in sys.argv:
    for t, *_ in DOT_BIEN: print(t)
    sys.exit(0)
  if '--goc' in sys.argv:
    tmp, _ = ban_sao([], goc=True)
    try:
      bai = next((a for a in sys.argv[1:] if a.startswith('thu_') and a.endswith('.js')), BAI)
      ma, ra = chay_bai(tmp, bai)
      print(ra.replace(tmp, '<tạm>'))
      print(f'MÃ THOÁT trên code gốc {MOC}: {ma}')
    finally:
      shutil.rmtree(tmp, ignore_errors=True)
    sys.exit(0)
  chon = [a for a in sys.argv[1:] if not a.startswith('--')]
  ds = [d for d in DOT_BIEN if not chon or d[0] in chon]
  if chon and len(ds) != len(chon):
    sys.exit('tên không có trong danh sách: ' + ', '.join(set(chon) - {d[0] for d in ds}))
  ok, dong = doi_chung()
  print(f'ĐỐI CHỨNG {BAI} (bản chưa đột biến): {"XANH" if ok else "ĐỎ"} · {dong}')
  if not ok:
    sys.exit('đối chứng đỏ — không chạy đột biến (K3)')
  with ThreadPoolExecutor(max_workers=3) as ex:
    kq = list(ex.map(lambda d: chay(*d), ds))
  for ten, tt, ghi in kq: print(f'{tt:5} {ten} — {ghi}')
  dem = {t: sum(1 for _, x, _ in kq if x == t) for t in ('BẮT', 'SỐNG', 'HỎNG', 'LẠC')}
  print(f'TỔNG {len(kq)} đột biến · BẮT {dem["BẮT"]} · SỐNG {dem["SỐNG"]} · HỎNG {dem["HỎNG"]} · LẠC {dem["LẠC"]}')
  sys.exit(0 if dem['BẮT'] == len(kq) else 1)
