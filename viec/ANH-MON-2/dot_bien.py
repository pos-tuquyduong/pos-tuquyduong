#!/usr/bin/env python3
"""ANH-MON-2 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/ANH-MON-2/dot_bien.py [tên...]      (không tên = chạy hết; có ĐỐI CHỨNG — bản chưa đột biến — trước)
    python3 viec/ANH-MON-2/dot_bien.py --liet-ke
    python3 viec/ANH-MON-2/dot_bien.py --goc <sha> [--bai cong_cu/thu_X.js]   (bằng chứng ĐỎ: chép server/ + client/src/ của commit <sha> + bài thử HIỆN TẠI, chạy)

Khuôn viec/ANH-MON-1/dot_bien.py: chép server/ và client/src/ ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink), thay chuỗi (mỗi chuỗi
phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy bài thử bằng `--may-chu <bản sao>/server`.
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập (thoát 2 / "Bài thử sập") hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG.
Không đụng server/ thật, data/, Turso.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
B2, B1 = 'cong_cu/thu_ANHMON2.js', 'cong_cu/thu_ANHMON1.js'
A, K, P = 'server/utils/anhMon.js', 'server/routes/kh/index.js', 'server/routes/products.js'
AN, SP = 'client/src/pages/Kho/anh.js', 'client/src/pages/Kho/SanPham.jsx'

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗ [, bài thử — mặc định B2])
DOT_BIEN = [
  # ── A1: cỡ 1000 + không phóng ──
  ('BV-CO-ANH-ve-400', [(AN, 'export const CO_ANH = 1000;', 'export const CO_ANH = 400;', 1)], r'✗ A[145] '),
  ('BV-CO-ANH-ve-400-bai-cu', [(AN, 'export const CO_ANH = 1000;', 'export const CO_ANH = 400;', 1)], r'✗ H1 ', B1),
  ('VS-bo-khong-phong', [(AN, 'export const coDich = (rong, cao, canh) => Math.min(canh, rong, cao);', 'export const coDich = (rong, cao, canh) => canh;', 1)], r'✗ A[35] '),
  ('VS-khong-phong-chi-mot-canh', [(AN, 'export const coDich = (rong, cao, canh) => Math.min(canh, rong, cao);', 'export const coDich = (rong, cao, canh) => Math.min(canh, rong);', 1)], r'✗ A[235] '),
  ('VS-khong-phong-lay-canh-dai', [(AN, 'export const coDich = (rong, cao, canh) => Math.min(canh, rong, cao);', 'export const coDich = (rong, cao, canh) => Math.min(canh, Math.max(rong, cao));', 1)], r'✗ A[35] '),
  ('VS-khong-phong-nguong-lech', [(AN, 'export const coDich = (rong, cao, canh) => Math.min(canh, rong, cao);', 'export const coDich = (rong, cao, canh) => Math.min(canh - 1, rong, cao);', 1)], r'✗ A[234] '),
  ('VS-ve-khong-cat-giua', [(AN, '(bm.width - c) / 2, (bm.height - c) / 2, c, c, 0, 0, d, d', '0, 0, c, c, 0, 0, d, d', 1)], r'✗ A[45] '),
  ('VS-hoa-don-bi-doi-canh', [(AN, 'export const CANH_HOA_DON = 1280;', 'export const CANH_HOA_DON = 1000;', 1)], r'✗ A6 '),
  ('VS-hoa-don-bi-vong-ha', [(AN, 'export const ANH_HOA_DON = { canh: CANH_HOA_DON, vuong: false, chatLuong: CHAT_LUONG_HOA_DON, webp: false };',
     'export const ANH_HOA_DON = { canh: CANH_HOA_DON, vuong: false, chatLuong: CHAT_LUONG_HOA_DON, webp: false, tran: GIOI_HAN_ANH_MON, ha: CHAT_LUONG_HA };', 1)], r'✗ A6 '),
  # ── A2: vòng hạ chất lượng ──
  ('BV-bo-vong-ha-chat-luong', [(AN, 'for (const q of [chatLuong, ...ha])', 'for (const q of [chatLuong])', 1)], r'✗ B[356] '),
  ('VS-ha-khong-dung-som', [(AN, 'if (!b || b.size <= tran) return b;', 'if (!b || (b.size <= tran && q === ha[ha.length - 1])) return b;', 1)], r'✗ B[2345] '),
  ('VS-tran-so-chat', [(AN, 'if (!b || b.size <= tran) return b;', 'if (!b || b.size < tran) return b;', 1)], r'✗ B[45] '),
  ('VS-ha-thieu-muc-cuoi', [(AN, 'export const CHAT_LUONG_HA = [0.6, 0.5, 0.4];', 'export const CHAT_LUONG_HA = [0.6, 0.5];', 1)], r'✗ B[16] '),
  ('VS-ha-bo-qua-loi-tra-anh-to', [(AN, "throw new Error(`Ảnh vẫn lớn hơn ${kb(tran)} sau khi thu nhỏ — chọn ảnh khác`);", 'return null;', 1)], r'✗ B6 '),
  ('VS-ha-moi-muc-thu-lai-webp', [(AN, "{ kieu = 'image/jpeg'; return ra(kieu, q); }", "{ return ra('image/jpeg', q); }", 1)], r'✗ B7 '),
  ('BV-tran-client-ve-120', [(AN, 'export const GIOI_HAN_ANH_MON = 200 * 1024;', 'export const GIOI_HAN_ANH_MON = 120 * 1024;', 1)], r'✗ B[1356] '),
  ('VS-SanPham-so-cung-400', [(SP, '`Ảnh được thu về tối đa ${CO_ANH}×${CO_ANH}`', '`Ảnh được thu về 400×400`', 1)], r'✗ B8 '),
  # ── B1: trần máy chủ ──
  ('BV-tran-may-chu-ve-120', [(A, 'const GIOI_HAN_ANH = 200 * 1024;', 'const GIOI_HAN_ANH = 120 * 1024;', 1)], r'✗ (S1|B1) '),
  ('BV-tran-may-chu-ve-120-bai-cu', [(A, 'const GIOI_HAN_ANH = 200 * 1024;', 'const GIOI_HAN_ANH = 120 * 1024;', 1)], r'✗ C(1|4b) ', B1),
  ('VS-tran-may-chu-thap-mot', [(A, 'const GIOI_HAN_ANH = 200 * 1024;', 'const GIOI_HAN_ANH = 200 * 1024 - 1;', 1)], r'✗ C1 ', B1),
  ('VS-tran-may-chu-khong-gioi-han', [(A, 'const GIOI_HAN_ANH = 200 * 1024;', 'const GIOI_HAN_ANH = 64 * 1024 * 1024;', 1)], r'✗ C[245] ', B1),
  ('VS-tran-may-chu-cao-mot', [(A, 'const GIOI_HAN_ANH = 200 * 1024;', 'const GIOI_HAN_ANH = 200 * 1024 + 1;', 1)], r'✗ C2 ', B1),
  ('VS-tran-hoa-don-bi-doi', [(A, 'const GIOI_HAN_ANH_PHIEU = 400 * 1024;', 'const GIOI_HAN_ANH_PHIEU = 200 * 1024;', 1)], r'✗ S1 '),
  ('VS-loi-bao-ve-120', [(P, '(tối đa ${GIOI_HAN_ANH / 1024} KB)', '(tối đa 120 KB)', 1)], r'✗ C2[bc] ', B1),
  ('VS-loi-bao-so-cung-200', [(P, '(tối đa ${GIOI_HAN_ANH / 1024} KB)', '(tối đa 200 KB)', 1)], r'✗ C2c ', B1),
  # ── E: co_pin ở GET /toi ──
  ('BV-co-pin-bo', [(K, ', co_mat_khau: coMatKhau(req.khach), co_pin: laBam(req.khach.pin_code) }', ', co_mat_khau: coMatKhau(req.khach) }', 1)], r'✗ E[1256] '),
  ('VS-co-pin-luon-true', [(K, 'co_pin: laBam(req.khach.pin_code)', 'co_pin: true', 1)], r'✗ E[1348] '),
  ('VS-co-pin-luon-false', [(K, 'co_pin: laBam(req.khach.pin_code)', 'co_pin: false', 1)], r'✗ E[25] '),
  ('VS-co-pin-khong-dung-laBam', [(K, 'co_pin: laBam(req.khach.pin_code)', 'co_pin: !!req.khach.pin_code', 1)], r'✗ E7 '),
  ('VS-co-pin-khach-khac-dau-tien', [(K, 'co_pin: laBam(req.khach.pin_code)',
     "co_pin: laBam((await queryOne('SELECT pin_code FROM pos_customers WHERE pin_code IS NOT NULL AND pin_code != \\'\\' ORDER BY id LIMIT 1'))?.pin_code)", 1)], r'✗ E[1345] '),
  ('VS-co-pin-theo-tham-so', [(K, 'co_pin: laBam(req.khach.pin_code)',
     "co_pin: laBam((await queryOne('SELECT pin_code FROM pos_customers WHERE phone = ?', [req.query.sdt || req.khach.phone]))?.pin_code)", 1)], r'✗ E4 '),
  ('VS-co-pin-lo-bam', [(K, 'co_pin: laBam(req.khach.pin_code)', 'co_pin: laBam(req.khach.pin_code), pin_code: req.khach.pin_code', 1)], r'✗ E6 '),
  ('VS-co-pin-vao-ho-so-chung', [(K, "ngay_sinh: kh.ngay_sinh ?? null });", "ngay_sinh: kh.ngay_sinh ?? null, co_pin: laBam(kh.pin_code) });", 1)], r'✗ E10 '),
]


def ban_sao(thay, goc_sha=None):
  """Chép server/ + client/src/ (bản hiện tại, hoặc của commit goc_sha) ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_anhmon2_')
  if goc_sha:
    ra = subprocess.run(['git', 'archive', goc_sha, 'server', 'client/src'], cwd=GOC, capture_output=True, check=True).stdout
    subprocess.run(['tar', '-x', '-C', tmp], input=ra, check=True)
  else:
    shutil.copytree(os.path.join(GOC, 'server'), os.path.join(tmp, 'server'), ignore=shutil.ignore_patterns('node_modules'))
    shutil.copytree(os.path.join(GOC, 'client', 'src'), os.path.join(tmp, 'client', 'src'))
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


def lenh(tmp, bai=B2):
  return ['node', os.path.join(GOC, bai), '--may-chu', os.path.join(tmp, 'server')]


def sach(ra):
  return re.sub(r'\x1b\[[0-9;]*m', '', ra)


def chay(ten, thay, mau, bai=B2):
  tmp, loi = ban_sao(thay)
  try:
    if loi:
      return ten, 'HỎNG', loi
    r = subprocess.run(lenh(tmp, bai), cwd=GOC, capture_output=True, text=True, timeout=300)
    ra = sach((r.stdout or '') + (r.stderr or ''))
    hong = [l.strip() for l in ra.splitlines() if '✗' in l]
    if r.returncode == 2 or 'Bài thử sập' in ra:
      return ten, 'LẠC', 'bài sập: ' + (hong[-1] if hong else ra.strip().splitlines()[-1][:160] if ra.strip() else '')
    if r.returncode == 0:
      return ten, 'SỐNG', 'bài xanh trọn'
    khop = [l for l in hong if re.search(mau, l)]
    return (ten, 'BẮT', khop[0][:140]) if khop else (ten, 'LẠC', f'đỏ nhưng không khớp {mau}: ' + ' | '.join(h[:60] for h in hong[:3]))
  except subprocess.TimeoutExpired:
    return ten, 'LẠC', 'quá hạn 300 s'
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


def doi_chung(bai=B2):
  tmp, _ = ban_sao([])
  try:
    r = subprocess.run(lenh(tmp, bai), cwd=GOC, capture_output=True, text=True, timeout=300)
    ra = sach((r.stdout or '') + (r.stderr or ''))
    m = re.search(r'(\d+) đạt · (\d+) hỏng', ra)
    return r.returncode == 0 and m is not None and m.group(2) == '0', (m.group(0) if m else ra[-200:])
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


if __name__ == '__main__':
  if '--help' in sys.argv or '-h' in sys.argv:
    print(__doc__); sys.exit(0)
  if '--goc' in sys.argv:
    sha = sys.argv[sys.argv.index('--goc') + 1]
    bai = sys.argv[sys.argv.index('--bai') + 1] if '--bai' in sys.argv else B2
    tmp, loi = ban_sao([], sha)
    try:
      r = subprocess.run(lenh(tmp, bai), cwd=GOC, capture_output=True, text=True, timeout=300)
      ra = sach((r.stdout or '') + (r.stderr or ''))
      for l in ra.splitlines():
        if '✗' in l or re.search(r'\d+ đạt · \d+ hỏng', l): print(l.rstrip()[:200])
      print(f'THOÁT {r.returncode} (trên cây {sha})')
    finally:
      shutil.rmtree(tmp, ignore_errors=True)
    sys.exit(0)
  chon = [a for a in sys.argv[1:] if not a.startswith('--')]
  if '--liet-ke' in sys.argv:
    for t, *_ in DOT_BIEN: print(t)
    sys.exit(0)
  ds = [d for d in DOT_BIEN if not chon or d[0] in chon]
  if chon and len(ds) != len(chon):
    sys.exit('tên không có trong danh sách: ' + ', '.join(set(chon) - {d[0] for d in ds}))
  for b in dict.fromkeys(d[3] if len(d) > 3 else B2 for d in ds):
    ok, dong = doi_chung(b)
    print(f'ĐỐI CHỨNG {b} (bản chưa đột biến): {"XANH" if ok else "ĐỎ"} · {dong}')
    if not ok:
      sys.exit('đối chứng đỏ — không chạy đột biến (K3)')
  with ThreadPoolExecutor(max_workers=4) as ex:
    kq = list(ex.map(lambda d: chay(*d), ds))
  for ten, tt, ghi in kq: print(f'{tt:5} {ten} — {ghi}')
  dem = {t: sum(1 for _, x, _ in kq if x == t) for t in ('BẮT', 'SỐNG', 'HỎNG', 'LẠC')}
  print(f"TỔNG: {len(kq)} đột biến · BẮT {dem['BẮT']} · SỐNG {dem['SỐNG']} · HỎNG {dem['HỎNG']} · LẠC {dem['LẠC']}")
  sys.exit(0 if dem['BẮT'] == len(kq) else 1)
