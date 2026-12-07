#!/usr/bin/env python3
"""IN-THU-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/IN-THU-1/dot_bien.py [tên...]      (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/IN-THU-1/dot_bien.py --liet-ke

Khuôn viec/VI-ME-1/dot_bien.py: chép server/ + client/src/ + client/dist/ ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink), thay chuỗi
(mỗi chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy `node cong_cu/thu_INTHU1.js --goc <bản sao>`.
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG.
Đột biến phía quầy (client/src) chỉ được các ca TĨNH [C] bắt — client/dist trong bản sao KHÔNG dựng lại (ca [V] vẽ thật chạy trên dist hiện có).
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
H, R = 'server/utils/hangDoiIn.js', 'server/routes/in.js'
TRAM, VE, API = 'client/src/pages/TramIn/index.jsx', 'client/src/pages/TramIn/VeTrang.jsx', 'client/src/utils/api.js'
XEM, CD, INP = 'client/src/pages/Kho/XemPhieu.jsx', 'client/src/pages/CaiDat/InPhieu.jsx', 'client/src/utils/inPhieu.js'
KHONG_DANG = "WHERE NOT EXISTS (SELECT 1 FROM pos_lenh_in WHERE order_id = ? AND loai = ? AND trang_thai IN ('cho', 'dang_in'))"
THAM_SO = "ID_THU, loai, ID_THU, loai, getNow(), nguoi, ID_THU, loai]"
DEM_THU = "(SELECT COALESCE(MAX(lan), 0) + 1 FROM pos_lenh_in WHERE order_id = ? AND loai = ? AND to_so = 0), 0, 'thu'"

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── hangDoiIn.js · themThu (giới hạn một lệnh chờ / loại) ──
  ('BV-1-bo-gioi-han', [(H, "\n    " + KHONG_DANG + "`,\n  [" + THAM_SO + ");", "`,\n  [ID_THU, loai, ID_THU, loai, getNow(), nguoi]);", 1)], r'✗ G1 '),
  ('VS-2-dang-in-khong-tinh', [(H, "AND trang_thai IN ('cho', 'dang_in'))`,\n  [" + THAM_SO, "AND trang_thai IN ('cho'))`,\n  [" + THAM_SO, 1)], r'✗ G2 '),
  ('VS-3-gioi-han-chung-moi-loai', [(H, "WHERE NOT EXISTS (SELECT 1 FROM pos_lenh_in WHERE order_id = ? AND loai = ? AND", "WHERE NOT EXISTS (SELECT 1 FROM pos_lenh_in WHERE order_id = ? AND ? IS NOT NULL AND", 1)], r'✗ G1 '),
  ('VS-4-noi-gioi-han-hai-lenh', [(H, "WHERE NOT EXISTS (SELECT 1 FROM pos_lenh_in WHERE order_id = ? AND loai = ? AND trang_thai IN ('cho', 'dang_in'))",
    "WHERE 2 > (SELECT COUNT(*) FROM pos_lenh_in WHERE order_id = ? AND loai = ? AND trang_thai IN ('cho', 'dang_in'))", 1)], r'✗ G1 '),
  ('VS-5-lenh-thu-in-lai', [(H, DEM_THU, DEM_THU.replace(", 0, 'thu'", ", 1, 'thu'"), 1)], r'✗ T2 '),
  # ── hạn chờ 300 s ──
  ('BV-6-bo-han-cho', [(H, "nguon = 'thu' AND trang_thai = 'cho' AND tao_luc < ?", "nguon = 'thu' AND trang_thai = 'khong_co' AND tao_luc < ?", 1)], r'✗ G6 '),
  ('VS-7-han-qua-ngan', [(H, "const THU_CHO_TOI_DA_GIAY = 300;", "const THU_CHO_TOI_DA_GIAY = 30;", 1)], r'✗ G5 '),
  ('VS-8-han-qua-dai', [(H, "const THU_CHO_TOI_DA_GIAY = 300;", "const THU_CHO_TOI_DA_GIAY = 3000;", 1)], r'✗ G6 '),
  ('VS-9-khong-don-hang-truoc-khi-dem', [(H, "  await donHang();   // lệnh thử chờ quá hạn phải được bỏ TRƯỚC khi đếm \"đang chờ\"\n", "", 1)], r'✗ G6 '),
  # ── donHang · đơn đã xoá ──
  ('BV-10-thu-bi-bo-nhu-don-xoa', [(H, " AND nguon <> 'thu'\n    AND NOT EXISTS (SELECT 1 FROM pos_orders o", "\n    AND NOT EXISTS (SELECT 1 FROM pos_orders o", 1)], r'✗ T1 '),
  ('VS-11-chi-bo-lenh-thu', [(H, " AND nguon <> 'thu'\n    AND NOT EXISTS (SELECT 1 FROM pos_orders o", " AND nguon = 'thu'\n    AND NOT EXISTS (SELECT 1 FROM pos_orders o", 1)], r'✗ K5 '),
  # ── thứ tự nhận ──
  ('BV-12-bo-xep-thu-sau', [(H, "ORDER BY (l.nguon = 'thu') ASC, EXISTS", "ORDER BY EXISTS", 1)], r'✗ K2 '),
  ('VS-13-xep-thu-sau-khong-o-khoa-dau', [(H, "ORDER BY (l.nguon = 'thu') ASC, EXISTS", "ORDER BY EXISTS", 1),
    (H, "        (l.nguon = 'app') ASC, l.id ASC LIMIT 1", "        (l.nguon = 'thu') ASC, (l.nguon = 'app') ASC, l.id ASC LIMIT 1", 1)], r'✗ K3 '),
  # ── tramXong · không ghi nhật ký hoá đơn ──
  ('VS-14-tram-xong-ghi-nhat-ky-thu', [(H, "o.invoice_number FROM pos_lenh_in l JOIN pos_orders o ON", "o.invoice_number FROM pos_lenh_in l LEFT JOIN pos_orders o ON", 1)], r'✗ N1 '),
  # ── duLieuThu ──
  ('BV-15-bo-nhanh-du-lieu-thu', [(H, "  if (orderId === ID_THU) return duLieuThu();\n", "", 1)], r'✗ T[23] '),
  ('VS-16-thieu-khoa-hoa-don', [(H, "so_lan_in: 0, giao: null,\n  };", "so_lan_in: 0,\n  };", 1)], r'✗ T3 '),
  ('VS-17-khong-co-thu-true', [(H, "nhom: {}, thu: true };", "nhom: {} };", 1)], r'✗ T2 '),
  ('VS-18-tien-mau-lech', [(H, "thanh_toan: [{ loai: 'tien_mat', so_tien: tong }]", "thanh_toan: [{ loai: 'tien_mat', so_tien: tong - 1 }]", 1)], r'✗ T5 '),
  # ── quayGuiThu / inLaiLenh ──
  ('VS-19-bo-kiem-loai', [(H, "  if (!LOAI.includes(loai)) return { loi: [400, 'LOAI_TO_SAI', 'Chọn một loại tờ:", "  if (false) return { loi: [400, 'LOAI_TO_SAI', 'Chọn một loại tờ:", 1)], r'✗ G7 '),
  ('VS-20-in-lai-thu-sinh-lenh-don', [(H, "l.nguon === 'thu' ? await themThu(l.loai, nguoi)", "false ? await themThu(l.loai, nguoi)", 1)], r'✗ L2 '),
  # ── routes/in.js · POST /thu ──
  ('BV-21-bo-kiem-tram-bat', [(R, "  if (!(await H.docTram()).ma_bam) return res.status(409).json({ error: 'Chưa bật trạm in — in qua trình duyệt', code: 'TRAM_CHUA_BAT' });\n  const kq = await H.quayGuiThu",
    "  const kq = await H.quayGuiThu", 1)], r'✗ T0 '),
  ('VS-22-thu-khong-xac-thuc', [(R, "router.post('/thu', authenticate,", "router.post('/thu',", 1)], r'✗ Q1 '),
  ('VS-23-thu-chi-chu-quan', [(R, "router.post('/thu', authenticate, lam(", "router.post('/thu', authenticate, chiChuQuan, lam(", 1)], r'✗ Q2 '),
  ('VS-33-in-lai-thu-bao-200-khong-lenh', [(H, "  if (!moi && l.nguon === 'thu') return { loi: DANG_CHO_THU };", "", 1)], r'✗ K7 '),
  ('VS-34-thu-bi-giu-nhu-lenh-app', [(H, "AND (? = 0 OR l.nguon <> 'app')\n      ORDER BY", "AND (? = 0 OR l.nguon NOT IN ('app', 'thu'))\n      ORDER BY", 1)], r'✗ K6 '),
  # ── quầy (chỉ ca TĨNH [C] bắt) ──
  ('BV-24-bo-api-thu', [(API, "  thu: (loai) => api.post('/in/thu', { loai }),   // IN-THU-1: in thử một loại tờ — không tạo đơn\n", "", 1)], r'✗ C1 '),
  ('VS-25-viet-cung-ba-loai', [(TRAM, "Object.keys(TEN_LOAI).map((loai) =>", "['bill', 'tem', 'pha_che'].map((loai) =>", 1)], r'✗ C2 '),
  ('BV-26-don-cho-gom-lenh-thu', [(TRAM, " && l.nguon !== 'thu').map(", ").map(", 1)], r'✗ C3 '),
  ('VS-27-ve-tem-khong-dong-dau', [(VE, "if (lenh.loai === 'tem') t.dau = CHU_IN_THU; else t.ma = CHU_IN_THU;", "t.ma = CHU_IN_THU;", 1)], r'✗ C4 '),
  ('BV-28-ve-bill-khong-khung', [(VE, "<div class=\"lien\">${khung}${html(", "<div class=\"lien\">${html(", 1)], r'✗ C4 '),
  ('VS-29-xemphieu-van-dem-lan-in', [(XEM, "onClick={() => (mau ? setKho(k) : inRa(k))}", "onClick={() => inRa(k)}", 1)], r'✗ C5 '),
  ('BV-30-xemphieu-bo-css-in', [(XEM, "import './inPhieuKho.css';", "import './khongCo.css';", 1)], r'✗ C5 '),
  ('BV-31-cai-dat-khong-dung-phieu-mau', [(CD, "<XemPhieu id={0} mau={PHIEU_MAU}", "<XemPhieu id={0}", 1)], r'✗ C6 '),
  ('BV-35-thieu-nhan-thu-qua-han', [(TRAM, ", THU_QUA_HAN: 'tờ in thử chờ quá lâu — đã bỏ, bấm In thử lại'", "", 1)], r'✗ C9 '),
  ('BV-36-nut-may-nay-het-xanh', [(TRAM, "style={{ ...nut(), background: 'var(--success)' }} disabled={ban} onClick={() => inBangMayNay", "style={nut('#64748b')} disabled={ban} onClick={() => inBangMayNay", 1)], r'✗ C10 '),
  ('VS-37-nut-may-nay-ma-mau-cung', [(TRAM, "style={{ ...nut(), background: 'var(--success)' }} disabled={ban} onClick={() => inBangMayNay", "style={nut('#059669')} disabled={ban} onClick={() => inBangMayNay", 1)], r'✗ C10 '),
  ('VS-32-phieu-mau-het-chu-in-thu', [(INP, "so_phieu: 'IN THỬ — KHÔNG PHẢI PHIẾU'", "so_phieu: 'PX-0001'", 1)], r'✗ C7 '),
]


def ban_sao(thay):
  """Chép server/ + client/src/ + client/dist/ ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_inthu1_')
  shutil.copytree(os.path.join(GOC, 'server'), os.path.join(tmp, 'server'), ignore=shutil.ignore_patterns('node_modules'))
  shutil.copytree(os.path.join(GOC, 'client', 'src'), os.path.join(tmp, 'client', 'src'))
  shutil.copytree(os.path.join(GOC, 'client', 'dist'), os.path.join(tmp, 'client', 'dist'))
  shutil.copytree(os.path.join(GOC, 'cong_cu', 'gia_lap'), os.path.join(tmp, 'cong_cu', 'gia_lap'))   # server/utils/doiSoat.js nạp ../../cong_cu/gia_lap/bat_bien.js — thiếu thì /reports/doi-soat trả 500 (N1)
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


def lenh(tmp):
  return ['node', os.path.join(GOC, 'cong_cu', 'thu_INTHU1.js'), '--goc', tmp]


def chay(ten, thay, mau):
  tmp, loi = ban_sao(thay)
  try:
    if loi:
      return ten, 'HỎNG', loi
    r = subprocess.run(lenh(tmp), cwd=GOC, capture_output=True, text=True, timeout=300)
    ra = (r.stdout or '') + (r.stderr or '')
    hong = [l.strip() for l in ra.splitlines() if '✗' in l]
    if not re.search(r'\d+ đạt · \d+ hỏng', ra):
      return ten, 'LẠC', 'bài sập (không in dòng tổng): ' + (ra.strip().splitlines()[-1][:160] if ra.strip() else '')
    if r.returncode == 0:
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
    r = subprocess.run(lenh(tmp), cwd=GOC, capture_output=True, text=True, timeout=300)
    ra = (r.stdout or '') + (r.stderr or '')
    m = re.search(r'(\d+) đạt · (\d+) hỏng', ra)
    return r.returncode == 0 and m is not None and m.group(2) == '0', (m.group(0) if m else ra[-200:])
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
