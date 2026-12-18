#!/usr/bin/env python3
"""DIEM-HESO-2 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/DIEM-HESO-2/dot_bien.py [tên...]           (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/DIEM-HESO-2/dot_bien.py --liet-ke          (chỉ in danh sách)
    python3 viec/DIEM-HESO-2/dot_bien.py --help

Khuôn viec/LAM-TRON-1b/dot_bien.py: chép server/ + cong_cu/ + client/src ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink), thay chuỗi
(mỗi chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy bài thử TRONG bản sao (`node <tạm>/cong_cu/<bài>` — bài đọc server/ cạnh nó).
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG. Không đụng server/ thật, data/, Turso.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
DT, O, TP = 'server/utils/diemThat.js', 'server/routes/orders.js', 'server/utils/topping.js'
KM, KD, NK = 'server/kho/mon.js', 'server/kho/duLieu.js', 'server/utils/nhatKyCaiDat.js'
KI, DA, NC = 'server/routes/kh/index.js', 'server/utils/donApp.js', 'server/nang_cap/097_he_so_diem.js'
BB = 'cong_cu/gia_lap/bat_bien.js'
QC, QS = 'client/src/pages/Kho/chung.js', 'client/src/pages/Kho/SanPham.jsx'
B = 'thu_DIEMHESO2.js'

LAM_TRON_MOT = 'if (!du.some(Boolean)) return tong > 0 ? Math.floor((bat * tienHang) / tong) : 0;'
LAM_TRON_DONG = ('if (!du.some(Boolean)) return tong > 0 ? gia.reduce((t, g, i) => t + Math.floor((g * heSoDong(dongDon[i]) * tienHang) / tong / 10000) * 10000, 0)'
                 ' : 0;')   # làm tròn điểm (bậc 10.000đ = 1 điểm của bài) TỪNG dòng rồi cộng
DU_KIEN = 'tien_hang_diem: tienHangDiemDon }), await docCauHinhDiem(), getNow())'
TRAN_MOI = 'return Math.min(Math.max(0, tienHang), batDu) + (tongMon > 0 ? Math.floor(((bat - batDu) * traMon) / tongMon) : 0);'
TRAN_CU = 'return Math.min(Math.max(0, tienHang), batDu + (tongMon > 0 ? Math.floor(((bat - batDu) * traMon) / tongMon) : 0));'

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗, bài)
DOT_BIEN = [
  # ── tính tiền hàng tính điểm theo hệ số dòng (utils/diemThat.js) ──
  ('BV-HE-SO-TIEN-HANG', [(DT, 'bat = cong((i) => heSoDong(dongDon[i]));', 'bat = cong((i) => (batDiem(dongDon[i]) ? 1 : 0));', 1),
                          (DT, 'batDu = cong((i) => (du[i] ? heSoDong(dongDon[i]) : 0));', 'batDu = cong((i) => (du[i] && batDiem(dongDon[i]) ? 1 : 0));', 1)],
   r'✗ (D8|D1) ', B),
  ('VS-HE-SO-DONG-TAT', [(DT, 'const heSoDong = (d) => (!batDiem(d) ? 0 :', 'const heSoDong = (d) => (false ? 0 :', 1)], r'✗ (D8|D3) ', B),
  ('VS-NULL-HE-SO', [(DT, 'heSoDiemHopLe(Number(d.tich_diem)) ? Number(d.tich_diem) : 1);', 'heSoDiemHopLe(Number(d.tich_diem)) ? Number(d.tich_diem) : 0);', 1)], r'✗ D8 ', B),
  ('VS-TRAN-CU', [(DT, TRAN_MOI, TRAN_CU, 1)], r'✗ D5 ', B),
  ('VS-LAM-TRON-TUNG-DONG', [(DT, LAM_TRON_MOT, LAM_TRON_DONG, 1)], r'✗ D2 ', B),   # soát 1: kế hoạch mục 5 hứa — D2 ra 8 thay 9
  ('BV-HE-SO-DEN', [(DT, 'const denBat = den - Math.min(den, denTat) + denThem;', 'const denBat = den - Math.min(den, denTat);', 1)], r'✗ M5b? ', B),
  # ── kiểm giá trị hệ số (vị từ chung heSoDiemHopLe + kho/mon.js kiemMon) ──
  ('VS-KIEM-HE-SO-6', [(DT, 'x >= 1 && x <= HE_SO_DIEM_TOI_DA;', 'x >= 1 && x <= HE_SO_DIEM_TOI_DA + 1;', 1)], r'✗ H3a ', B),
  ('VS-KIEM-HE-SO-LE', [(DT, 'const heSoDiemHopLe = (x) => Number.isInteger(x)', 'const heSoDiemHopLe = (x) => Number.isFinite(x)', 1)], r'✗ H3a ', B),
  ('VS-KIEM-HE-SO-EP-CHUOI', [(KM, 'if (!heSoDiemHopLe(b.he_so_diem))', 'if (!heSoDiemHopLe(Number(b.he_so_diem)))', 1)], r'✗ H3a ', B),
  ('BV-KIEM-HE-SO', [(KM, 'if (!heSoDiemHopLe(b.he_so_diem)) return loi(', 'if (false) return loi(', 1)], r'✗ H3a ', B),
  # soát 1: tên cũ BV-NHAT-KY-HE-SO sai việc — danh sách `than` của kiemLuuMon là các cột GHI vào món (bỏ → không lưu, H1 đỏ)
  ('BV-GHI-HE-SO', [(KM, "'topping_cho_mon', 'he_so_diem'].filter", "'topping_cho_mon'].filter", 1)], r'✗ H1 ', B),
  ('BV-CHUP-MON-HE-SO', [(KM, 'ghi_chu_nhanh, topping_cho_mon, he_so_diem FROM pos_products', 'ghi_chu_nhanh, topping_cho_mon FROM pos_products', 1)], r'✗ H5 ', B),
  ('BV-TEN-NHAT-KY', [(NK, " he_so_diem: 'hệ số điểm',", '', 1)], r'✗ H5 ', B),
  ('BV-DOC-HE-SO-KHO', [(KD, 'p.ghi_chu_nhanh, p.he_so_diem', 'p.ghi_chu_nhanh', 1)], r'✗ H6 ', B),
  ('BV-097', [(NC, "    await themCot('pos_products', 'he_so_diem INTEGER NOT NULL DEFAULT 1');\n", '', 1)], r'✗ O1a ', B),
  # ── ghi hệ số lúc bán vào dòng đơn (orders.js · topping.js) ──
  ('BV-CHUP-HE-SO-DONG', [(O, 'tich_diem: batDiem(product) ? heSoMon(product) : 0,', 'tich_diem: batDiem(product) ? 1 : 0,', 1)], r'✗ D1 ', B),
  ('BV-HE-SO-TOPPING', [(TP, 'tich_diem: batDiem(p) ? heSoMon(p) : 0,', 'tich_diem: batDiem(p) ? 1 : 0,', 1)], r'✗ D6 ', B),
  # ── /api/kh: /menu he_so_diem · báo giá diem_du_kien ──
  ('BV-MENU-HE-SO', [(KI, 'he_so_diem: batDiem(p) ? heSoMon(p) : 1,', '', 1)], r'✗ A1 ', B),
  ('VS-MENU-TAT-THEO-HE-SO', [(KI, 'he_so_diem: batDiem(p) ? heSoMon(p) : 1,', 'he_so_diem: heSoMon(p),', 1)], r'✗ A1 ', B),
  ('BV-DIEM-DU-KIEN', [(DA, 'diem_du_kien: ct.diem_du_kien ?? 0,', '', 1)], r'✗ A2 ', B),
  # vị từ donCoDiem (orders.js — MỘT vị từ cho báo giá và lúc bán): mỗi vế một đột biến (soát 1)
  ('VS-DU-KIEN-FLASH', [(O, 'phone && !flashApplied && !goiNap', 'phone && !goiNap', 1)], r'✗ (A2|D4) ', B),
  ('BV-DU-KIEN-SDT', [(O, 'const donCoDiem = !!phone && ', 'const donCoDiem = ', 1)], r'✗ A2b ', B),
  ('BV-DU-KIEN-NAP', [(O, '!flashApplied && !goiNap && !giftBan;', '!flashApplied && !giftBan;', 1)], r'✗ A2 ', B),
  ('BV-DU-KIEN-GIFT', [(O, '!goiNap && !giftBan;', '!goiNap;', 1)], r'✗ A2b ', B),
  ('BV-DU-KIEN-CAI-DAT', [(O, DU_KIEN, DU_KIEN.replace('await docCauHinhDiem()', '{ per: 10000 }'), 1)], r'✗ A2 ', B),
  # ── bất biến I8 (trọng tài riêng, cũng là phép Đối soát) ──
  ('VS-I8-TRAN-LECH', [(BB, 'const HE_SO_DIEM_TRAN = 5;', 'const HE_SO_DIEM_TRAN = 6;', 1)], r'✗ M11e ', B),   # soát 2: trọng tài lệch trần máy chủ
  ('BV-I8-HE-SO-LA', [(BB, "      if (so(r.hs_la) > 0) return", "      if (false) return", 1)], r'✗ M11c ', B),
  ('BV-I8-TRAN-THD', [(BB, "      if (r.thd != null && so(r.thd) > HE_SO_DIEM_TRAN", "      if (false && so(r.thd) > HE_SO_DIEM_TRAN", 1)], r'✗ M11d ', B),
  ('VS-I8-TRAN-BIEN', [(BB, 'so(r.thd) > HE_SO_DIEM_TRAN * Math.max(0, hang)', 'so(r.thd) >= HE_SO_DIEM_TRAN * Math.max(0, hang)', 1)], r'✗ M11d ', B),
  ('BV-I8-HE-SO-DEN', [(BB, 'const denBat = den - Math.min(den, so(r.den_tat)) + so(r.den_them);', 'const denBat = den - Math.min(den, so(r.den_tat));', 1)], r'✗ M11a ', B),
  # ── ô Kho › Món (client/src) ──
  ('BV-O-KHO-DOC', [(QC, 'he_so_diem: Number(sp?.he_so_diem) || 1,', '', 1)], r'✗ H8 ', B),
  ('BV-O-KHO-GUI', [(QS, "    if (khac('he_so_diem')) b.he_so_diem = f.he_so_diem;   // DIEM-HESO-2\n", '', 1)], r'✗ H8 ', B),
]


def ban_sao(thay):
  """Chép server/ + cong_cu/ + client/src ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_diemheso2_')
  shutil.copytree(os.path.join(GOC, 'server'), os.path.join(tmp, 'server'), ignore=shutil.ignore_patterns('node_modules'))
  shutil.copytree(os.path.join(GOC, 'cong_cu'), os.path.join(tmp, 'cong_cu'), ignore=shutil.ignore_patterns('node_modules'))
  os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules'))
  shutil.copytree(os.path.join(GOC, 'client', 'src'), os.path.join(tmp, 'client', 'src'))
  shutil.copy(os.path.join(GOC, 'client', 'package.json'), os.path.join(tmp, 'client', 'package.json'))   # ES module cho chung.js
  os.symlink(os.path.join(GOC, 'client', 'node_modules'), os.path.join(tmp, 'client', 'node_modules'))
  shutil.copy(os.path.join(GOC, 'HOP_DONG_API_KH.md'), os.path.join(tmp, 'HOP_DONG_API_KH.md'))   # ca A4 đọc hợp đồng cạnh cong_cu/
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
  r = subprocess.run(['node', os.path.join(tmp, 'cong_cu', bai)], cwd=tmp, capture_output=True, text=True, timeout=300)
  return r.returncode, re.sub(r'\x1b\[\d+m', '', (r.stdout or '') + (r.stderr or ''))


def chay(ten, thay, mau, bai):
  tmp, loi = ban_sao(thay)
  try:
    if loi:
      return ten, 'HỎNG', loi
    ma, ra = chay_bai(tmp, bai)
    hong = [l.strip() for l in ra.splitlines() if '✗' in l]
    if not re.search(r'\d+ đạt · \d+ hỏng', ra):
      return ten, 'LẠC', 'bài sập (không in dòng tổng): ' + (ra.strip().splitlines()[-1][:160] if ra.strip() else '')
    if ma == 0:
      return ten, 'SỐNG', 'bài xanh trọn'
    khop = [l for l in hong if re.search(mau, l)]
    ids = ' '.join(dict.fromkeys(re.findall(r'✗ (\S+)', '\n'.join(hong))))   # soát 2: in MỌI ca đỏ — bảng ghi đúng ca thật sự đỏ
    return (ten, 'BẮT', f'{khop[0][:110]} · đỏ: {ids}') if khop else (ten, 'LẠC', f'đỏ nhưng không khớp {mau}: ' + ' | '.join(h[:60] for h in hong[:3]))
  except subprocess.TimeoutExpired:
    return ten, 'LẠC', 'quá hạn 300 s'
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


def doi_chung(bai):
  tmp, _ = ban_sao([])
  try:
    ma, ra = chay_bai(tmp, bai)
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
  chon = [a for a in sys.argv[1:] if not a.startswith('--')]
  ds = [d for d in DOT_BIEN if not chon or d[0] in chon]
  if chon and len(ds) != len(chon):
    sys.exit('tên không có trong danh sách: ' + ', '.join(set(chon) - {d[0] for d in ds}))
  for bai in sorted({d[3] for d in ds}):
    ok, dong = doi_chung(bai)
    print(f'ĐỐI CHỨNG {bai} (bản chưa đột biến): {"XANH" if ok else "ĐỎ"} · {dong}')
    if not ok:
      sys.exit('đối chứng đỏ — không chạy đột biến (K3)')
  with ThreadPoolExecutor(max_workers=4) as ex:
    kq = list(ex.map(lambda d: chay(*d), ds))
  for ten, tt, ghi in kq: print(f'{tt:5} {ten} — {ghi}')
  dem = {t: sum(1 for _, x, _ in kq if x == t) for t in ('BẮT', 'SỐNG', 'HỎNG', 'LẠC')}
  print(f'TỔNG {len(kq)} đột biến · BẮT {dem["BẮT"]} · SỐNG {dem["SỐNG"]} · HỎNG {dem["HỎNG"]} · LẠC {dem["LẠC"]}')
  sys.exit(0 if dem['BẮT'] == len(kq) else 1)
