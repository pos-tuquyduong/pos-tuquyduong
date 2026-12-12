#!/usr/bin/env python3
"""KH-CO-2 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/KH-CO-2/dot_bien.py [tên...]      (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/KH-CO-2/dot_bien.py --liet-ke      (chỉ in danh sách)
    python3 viec/KH-CO-2/dot_bien.py --goc          (gỡ CẢ bản vá → chạy bài trên code gốc, in nguyên kết quả — bằng chứng đỏ)

Khuôn viec/CO-LY-1/dot_bien.py: chép server/ ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink), thay chuỗi (mỗi chuỗi phải khớp
ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy `node cong_cu/thu_KHCO2.js --may-chu <bản sao>/server`. BẮT = thoát ≠ 0 VÀ có dòng `✗`
khớp mẫu ĐÚNG ca phải bắt. Bài sập (thoát 2) hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG. Không đụng server/ thật, data/, Turso.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
BAI = 'cong_cu/thu_KHCO2.js'
KH, A = 'server/routes/kh/index.js', 'server/utils/donApp.js'
LOI, APPKH = 'server/routes/kh/loi.js', 'client/src/pages/CaiDat/AppKhachHang.jsx'   # việc thêm 12.12 (nghiệm thu 5–6)
B_DY, B_NC = 'cong_cu/thu_DONGY2.js', 'cong_cu/thu_NHUCAU1.js'
NHAN_MOI = 'Số phiên bản App bắt buộc (Chính sách riêng tư bản 3 = số 2) — 0 là tắt</span>'
CAU_MOI = 'Để tiếp tục, bạn cần đọc và đồng ý Chính sách riêng tư và Điều kiện giao dịch chung của quán'
CO_UU_DAI = ',\n    uu_dai: uuDaiKhach({ ...p, price: c.gia }, dsHang, gv) })) : null,'
DONG_THAT = 'co: d.co_ma ?? null, so_luong: d.quantity,'
DONG_THAN = 'ten: d.ten, co: d.co ?? null, so_luong: d.so_luong,'

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗[, bài thử — mặc định thu_KHCO2.js])
DOT_BIEN = [
  ('VS-CO-GIA-MON', [(KH, 'uu_dai: uuDaiKhach({ ...p, price: c.gia }, dsHang, gv)', 'uu_dai: uuDaiKhach(p, dsHang, gv)', 1)], r'✗ (M|D)[1-4]'),
  ('VS-CO-BO-GV', [(KH, 'uu_dai: uuDaiKhach({ ...p, price: c.gia }, dsHang, gv)', 'uu_dai: uuDaiKhach({ ...p, price: c.gia }, dsHang, null)', 1)], r'✗ (M|C|D)2'),
  ('BV-CO-UUDAI', [(KH, CO_UU_DAI, ' })) : null,', 1)], r'✗ (M|C|D)[1-5]'),
  ('BV-DON-CO-THAT', [(A, DONG_THAT, 'co: null, so_luong: d.quantity,', 1)], r'✗ O1 '),
  ('BV-DON-CO-THAN', [(A, DONG_THAN, 'ten: d.ten, co: null, so_luong: d.so_luong,', 1)], r'✗ O4 '),
  ('VS-DON-CO-AN-NULL', [(A, DONG_THAT, '...(d.co_ma ? { co: d.co_ma } : {}), so_luong: d.quantity,', 1)], r'✗ O(2|5b) '),
  ('VS-TOPPING-CO', [(A, 'ma: maDong(t), ten: t.product_name, so_phan,', 'ma: maDong(t), ten: t.product_name, co: t.co_ma ?? null, so_phan,', 1)], r'✗ O3 '),
  # ── việc thêm 12.12: nhãn ô dong_y_bat_buoc (NHUCAU1 U5), câu CHUA_DONG_Y (DONGY2 E5) ──
  ('BV-NHAN-DONG-Y', [(APPKH, NHAN_MOI, 'Bắt buộc đồng ý <b>Chính sách riêng tư</b> từ bản số</span>', 1)], r'✗ U5 ', B_NC),
  ('VS-NHAN-DONG-Y-SOT', [(APPKH, 'onChange={(e) => setDongY(e.target.value)} />\n', 'onChange={(e) => setDongY(e.target.value)} />\n            <span>(0 = tắt)</span>\n', 1)], r'✗ U5 ', B_NC),
  ('VS-HUONG-DAN-CU', [(APPKH, 'Gõ SỐ PHIÊN BẢN App đang hiện (hỏi App KH — Chính sách riêng tư bản 3 = số 2), không gõ số bản chính sách — gõ số lớn hơn số App có', 'Gõ ĐÚNG số bản chính sách App đang hiện (hỏi App KH) — gõ số lớn hơn bản App có', 1)], r'✗ U6 ', B_NC),   # soát vòng 2
  ('BV-BAO-LUU-CU', [(APPKH, '`Khách cần đồng ý chính sách — số phiên bản App ${v}`', '`Khách cần đồng ý Chính sách riêng tư từ bản ${v}`', 1)], r'✗ U6 ', B_NC),   # soát vòng 2
  ('BV-CAU-DONG-Y', [(LOI, CAU_MOI, 'Để tiếp tục, bạn cần đọc và đồng ý Chính sách của quán', 1)], r'✗ E5 ', B_DY),
  ('VS-CAU-DONG-Y-THIEU', [(LOI, CAU_MOI, 'Để tiếp tục, bạn cần đọc và đồng ý Chính sách riêng tư của quán', 1)], r'✗ E5 ', B_DY),
]
# Gỡ CẢ bản vá (bằng chứng đỏ trên gốc) — đúng ba chỗ vá của việc này.
GO_VA = [(KH, CO_UU_DAI, ' })) : null,', 1), (A, 'oi.notes, oi.co_ma,', 'oi.notes,', 1), (A, DONG_THAT, 'so_luong: d.quantity,', 1),
         (A, DONG_THAN, 'ten: d.ten, so_luong: d.so_luong,', 1)]


def ban_sao(thay):
  """Chép server/ ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_khco2_')
  shutil.copytree(os.path.join(GOC, 'server'), os.path.join(tmp, 'server'), ignore=shutil.ignore_patterns('node_modules'))
  shutil.copytree(os.path.join(GOC, 'client', 'src'), os.path.join(tmp, 'client', 'src'))   # NHUCAU1 đọc client/src cạnh server của bản sao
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


def lenh(tmp, bai=BAI):
  return ['node', os.path.join(GOC, bai), '--may-chu', os.path.join(tmp, 'server')]


def sach(ra):
  return re.sub(r'\x1b\[[0-9;]*m', '', ra)


def chay(ten, thay, mau, bai=BAI):
  tmp, loi = ban_sao(thay)
  try:
    if loi:
      return ten, 'HỎNG', loi
    r = subprocess.run(lenh(tmp, bai), cwd=GOC, capture_output=True, text=True, timeout=600)
    ra = sach((r.stdout or '') + (r.stderr or ''))
    hong = [l.strip() for l in ra.splitlines() if '✗' in l]
    if r.returncode == 2 or 'BÀI SẬP' in ra:
      return ten, 'LẠC', 'bài sập: ' + (hong[-1] if hong else ra.strip().splitlines()[-1][:160] if ra.strip() else '')
    if r.returncode == 0:
      return ten, 'SỐNG', 'bài xanh trọn'
    if not re.search(r'TỔNG: \d+ đạt · \d+ hỏng', ra):
      return ten, 'LẠC', 'không in dòng tổng'
    khop = [l for l in hong if re.search(mau, l + ' ')]
    return (ten, 'BẮT', khop[0][:140]) if khop else (ten, 'LẠC', f'đỏ nhưng không khớp {mau}: ' + ' | '.join(h[:60] for h in hong[:3]))
  except subprocess.TimeoutExpired:
    return ten, 'LẠC', 'quá hạn 600 s'
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


def doi_chung(bai_ds):
  tmp, _ = ban_sao([])
  try:
    ok, dong = True, []
    for bai in bai_ds:
      r = subprocess.run(lenh(tmp, bai), cwd=GOC, capture_output=True, text=True, timeout=600)
      ra = sach((r.stdout or '') + (r.stderr or ''))
      m = re.search(r'(\d+) đạt · (\d+) hỏng', ra)
      ok = ok and r.returncode == 0 and m is not None and m.group(2) == '0'
      dong.append(f"{bai}: {m.group(0) if m else ra[-200:]}")
    return ok, ' · '.join(dong)
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


if __name__ == '__main__':
  if '--help' in sys.argv or '-h' in sys.argv:
    print(__doc__); sys.exit(0)
  if '--liet-ke' in sys.argv:
    for t, *_ in DOT_BIEN: print(t)
    sys.exit(0)
  if '--goc' in sys.argv:
    tmp, loi = ban_sao(GO_VA)
    try:
      if loi:
        sys.exit('gỡ vá HỎNG: ' + loi)
      r = subprocess.run(lenh(tmp), cwd=GOC, capture_output=True, text=True, timeout=600)
      print(sach((r.stdout or '') + (r.stderr or '')).rstrip()); print(f'MÃ THOÁT: {r.returncode}')
      sys.exit(0)
    finally:
      shutil.rmtree(tmp, ignore_errors=True)
  chon = [a for a in sys.argv[1:] if not a.startswith('--')]
  ds = [d for d in DOT_BIEN if not chon or d[0] in chon]
  if chon and len(ds) != len(chon):
    sys.exit('tên không có trong danh sách: ' + ', '.join(set(chon) - {d[0] for d in ds}))
  ok, dong = doi_chung(sorted({(d[3] if len(d) > 3 else BAI) for d in ds}))
  print(f'ĐỐI CHỨNG (bản chưa đột biến): {"XANH" if ok else "ĐỎ"} · {dong}')
  if not ok:
    sys.exit('đối chứng đỏ — không chạy đột biến (K3)')
  with ThreadPoolExecutor(max_workers=3) as ex:
    kq = list(ex.map(lambda d: chay(*d), ds))
  for ten, tt, ghi in kq: print(f'{tt:5} {ten} — {ghi}')
  dem = {t: sum(1 for _, x, _ in kq if x == t) for t in ('BẮT', 'SỐNG', 'HỎNG', 'LẠC')}
  print(f"TỔNG: {len(kq)} đột biến · BẮT {dem['BẮT']} · SỐNG {dem['SỐNG']} · HỎNG {dem['HỎNG']} · LẠC {dem['LẠC']}")
  sys.exit(0 if dem['BẮT'] == len(kq) else 1)
