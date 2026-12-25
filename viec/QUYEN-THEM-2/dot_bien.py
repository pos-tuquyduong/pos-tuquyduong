#!/usr/bin/env python3
"""QUYEN-THEM-2 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/QUYEN-THEM-2/dot_bien.py [tên...]      (không tên = chạy hết; có ĐỐI CHỨNG trước, mỗi bài một lần)
    python3 viec/QUYEN-THEM-2/dot_bien.py --liet-ke      (chỉ in danh sách)

Khuôn viec/QUYEN-THEM-1/dot_bien.py: chép server/ + client/src/ + cong_cu/gia_lap/ + bài thử + kiem_tra_truoc_khi_giao.js + package.json ra thư mục tạm
(BẢN CHÉP THẬT — chỉ node_modules nối symlink; đích ghi kiểm realpath nằm trong thư mục tạm, K5), thay chuỗi (mỗi chuỗi phải khớp ĐÚNG số lần ghi sẵn —
không khớp là HỎNG, K3), chạy <bản sao>/cong_cu/<bài> (bài đọc máy chủ + màn theo thư mục của chính nó). BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca
phải bắt. Bài sập / đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG. Không đụng server/ thật. Bài mặc định thu_QUYENTHEM2.js; hộp Huỷ đơn (màn) đo bằng
thu_HUYLIEN2.js (ca E10 / E10g — bài đã dựng hộp thật).
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
VT, VL, VD = 'server/viec/tinh.js', 'server/viec/duLieu.js', 'server/viec/duong.js'
KL, KD, NC = 'server/kho/duLieu.js', 'server/kho/duong.js', 'server/nang_cap/106_chon_duyet_phieu.js'
GP, XP, IX = 'client/src/pages/Kho/guiPhieu.jsx', 'client/src/pages/Kho/XemPhieu.jsx', 'client/src/pages/Kho/index.jsx'
PC, HH = 'client/src/pages/Kho/PhaChe.jsx', 'client/src/components/HopHuyDon.jsx'
B2, HL = 'thu_QUYENTHEM2.js', 'thu_HUYLIEN2.js'

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗, bài)
DOT_BIEN = [
  # ── vị từ chung + danh sách loại (viec/tinh.js) ──
  ('BV-LOAI-CHON', [(VT, "'huy_gift', 'phieu_kho', 'huy_hoan_ngoai_may'];", "'huy_gift'];", 1)], r'✗ N1a ', B2),
  ('VS-CHON-CHU', [(VT, "OR nguoi_duyet_chon = ? OR ? = 'owner')\";", "OR nguoi_duyet_chon = ? OR ? = 'khong_ai')\";", 1)], r'✗ N4c |✗ \[K5\] K5-4-H ', B2),
  ('VS-CHON-NGUOI', [(VT, "OR nguoi_duyet_chon = ? OR ? = 'owner')\";", "OR (nguoi_duyet_chon = ? AND 0) OR ? = 'owner')\";", 1)], r'✗ N4d |✗ N4e |✗ N4-H4 ', B2),   # vế NGƯỜI ĐƯỢC CHỌN (soát vòng 1)
  ('VS-CHON-NULL', [(VT, "\"(nguoi_duyet_chon IS NULL OR nguoi_duyet_chon = ?", "\"(nguoi_duyet_chon = ?", 1)], r'✗ K5-3 ', B2),
  # ── nâng cấp dữ liệu ──
  ('BV-NANG-CAP', [(NC, "await themCot('kho_phieu', 'nguoi_duyet_chon TEXT');", "null;", 1)], r'✗ N2-PS ', B2),
  # ── phiếu kho: gắn người lúc tạo (kho/duong.js ganNguoiDuyet + kemDienBien) ──
  ('BV-PK-GAN', [(KD, "  const l = await ganNguoiDuyet(req, tx, r.id);\n  if (l) return l;\n", "", 1)], r'✗ N2-PS ', B2),
  ('BV-PK-MACDINH', [(KD, "viecDuLieu.chonNguoiDuyet(tx, 'phieu_kho', req.user.username, muon);", "viecDuLieu.chonNguoiDuyet(tx, 'phieu_kho', req.user.username, muon ?? '');", 1)], r'✗ N2-PS ', B2),
  ('BV-PK-KIEM', [(KD, "  if (nd.loi) return { loi: [nd.loi[0], { error: nd.loi[2], code: nd.loi[1] }] };", "  if (nd.loi) nd.chon = { username: muon, role: 'manager' };", 1)], r'✗ N3 ', B2),
  ('VS-PK-RONG', [(KD, "viecDuLieu.chonNguoiDuyet(tx, 'phieu_kho', req.user.username, muon);", "viecDuLieu.chonNguoiDuyet(tx, 'phieu_kho', req.user.username, muon === '' ? undefined : muon);", 1)], r'✗ N3g ', B2),
  ('BV-PK-TRANG-THAI', [(KD, "  if (p?.trang_thai !== 'cho_duyet') return null;\n  const chiChu", "  const chiChu", 1)], r'✗ K5-2a ', B2),
  ('BV-PK-HOI', [(KD, "if (muon == null && req.body?.hoi_nguoi_duyet && !chiChu &&", "if (false &&", 1)], r'✗ N2f1 ', B2),
  ('VS-PK-HOI-LUON', [(KD, "!chiChu && nd.ds.length > 1) {", "!chiChu && nd.ds.length > 0) {", 1)], r'✗ \[K5\] N2f4 ', B2),
  ('VS-PK-DH-HOI', [(KD, "req.body?.hoi_nguoi_duyet && !chiChu &&", "req.body?.hoi_nguoi_duyet &&", 1)], r'✗ N3c ', B2),
  ('VS-PK-DH-CHU', [(KD, "  if (chiChu && nd.chon.role !== 'owner') return", "  if (false) return", 1)], r'✗ N3b ', B2),
  # ── phiếu kho: duyệt / từ chối / hộp (kho/duLieu.js) ──
  ('BV-PK-DUYET-CHON', [(KL, "  if (p && p.nguoi_tao !== nguoi) { const l = await guiNguoiKhac(tx, id, nguoi, vaiTro); if (l) return l; }\n", "", 1)], r'✗ N2-PSb ', B2),
  ('VS-PK-DUYET-SAU-KHO', [(KL, "  if (p && p.nguoi_tao !== nguoi) { const l = await guiNguoiKhac(tx, id, nguoi, vaiTro); if (l) return l; }\n", "", 1),
    (KL, "  if (!kq.changes) return viSaoKhongDoi(tx, id, nguoi, vaiTro);\n  return (await ghiKhoTheoLoai",
     "  if (!kq.changes) return viSaoKhongDoi(tx, id, nguoi, vaiTro);\n  { const l = await guiNguoiKhac(tx, id, nguoi, vaiTro); if (l) return l; }\n  return (await ghiKhoTheoLoai", 1)],
   r'✗ K5-4b ', B2),   # kiểm SAU phép thiếu kho / sau câu ghi: minh thấy 409 thiếu kho
  ('VS-PK-CHU-BI-CHAN', [(KL, "AND trang_thai = 'cho_duyet'`, [nguoi, vaiTro, id]);", "AND trang_thai = 'cho_duyet'`, [nguoi, 'manager', id]);", 1)], r'✗ \[K5\] N4g ', B2),
  ('VS-PK-VAI-NULL', [(KL, "AND trang_thai = 'cho_duyet'`, [nguoi, vaiTro, id]);", "AND trang_thai = 'cho_duyet'`, [nguoi, null, id]);", 1)], r'✗ \[K5\] N4g ', B2),   # soát vòng 2: thiếu vai → cổng phải CHẶN (không mở), chủ quán cũng bị chặn
  ('VS-PK-NULL-MO', [(KL, "AND trang_thai = 'cho_duyet'`, [nguoi, vaiTro, id]);\n  return p && Number(p.duoc) !== 1 ?", "AND trang_thai = 'cho_duyet'`, [nguoi, null, id]);\n  return p && p.duoc == 0 ?", 1)], r'✗ N2-PSb |✗ N4b ', B2),   # dạng mở khi NULL (như NOT CHON) phải bị bắt
  ('VS-PK-DA-XONG', [(KL, "FROM kho_phieu WHERE id = ? AND trang_thai = 'cho_duyet'`, [nguoi, vaiTro, id]);", "FROM kho_phieu WHERE id = ?`, [nguoi, vaiTro, id]);", 1)], r'✗ \[K5\] N4i ', B2),
  ('VS-PK-TU-DUYET', [(KL, "  if (p && p.nguoi_tao !== nguoi) { const l = await guiNguoiKhac(", "  if (p) { const l = await guiNguoiKhac(", 1)], r'✗ K5-7b ', B2),   # soát vòng 1
  ('BV-PK-TUCHOI-CHON', [(KL, "AND trang_thai = 'cho_duyet' AND nguoi_tao <> ? AND ${CHON}`, [lyDo, nguoi, luc, id, nguoi, nguoi, vaiTro]);",
    "AND trang_thai = 'cho_duyet' AND nguoi_tao <> ?`, [lyDo, nguoi, luc, id, nguoi]);", 1)], r'✗ N4b ', B2),
  ('VS-PK-VISAO-409', [(KL, "  return (await guiNguoiKhac(tx, id, nguoi, vaiTro)) || { loi: [409,", "  return { loi: [409,", 1)], r'✗ N4b ', B2),
  ('BV-PK-HOP', [(KL, "WHERE trang_thai = 'cho_duyet' AND ${CHON}\n    ORDER BY id`, [nguoi, vaiTro]);", "WHERE trang_thai = 'cho_duyet'\n    ORDER BY id`);", 1)], r'✗ N4c ', B2),
  ('BV-PK-TUCHOI-VAI', [(KD, "lyDoCua(req), luc, req.user.role);", "lyDoCua(req), luc);", 1)], r'✗ \[K5\] N4f2 ', B2),
  # ── huỷ đơn giao khách chưa tài khoản (viec/duLieu.js xinHuy) ──
  ('BV-HUY-CHON', [(VL, "    nd.chon.username]);", "    null]);", 1)], r'✗ N2e ', B2),
  ('BV-HUY-KIEM', [(VL, "body.nguoi_duyet);   // QUYEN-THEM-2: ĐÚNG MỘT người duyệt (không gửi → chủ quán)\n  if (nd.loi) return nd;\n",
    "body.nguoi_duyet);   // QUYEN-THEM-2: ĐÚNG MỘT người duyệt (không gửi → chủ quán)\n  if (nd.loi) nd.chon = { username: body.nguoi_duyet };\n", 1)], r'✗ N3-H ', B2),
  ('VS-HUY-BO-NGUOI', [(VL, "await chonNguoiDuyet(tx, HUY, user.username, body.nguoi_duyet);", "await chonNguoiDuyet(tx, HUY, user.username, undefined);", 1)], r'✗ N4-H1 ', B2),
  # ── danh sách người duyệt huỷ chỉ cho người có quyền Huỷ đơn (viec/duong.js) ──
  ('BV-NGUOIDUYET-QUYEN', [(VD, "  if (req.query.loai === 'huy_hoan_ngoai_may' && !(await coQuyen(csdl, req.user.role, 'cancel_order'))) return { data: [] };\n", "", 1)], r'✗ N1d ', B2),
  # ── màn Kho ──
  ('BV-UI-HOI', [(GP, "api.post(duong, { ...than, hoi_nguoi_duyet: 1 })", "api.post(duong, { ...than })", 1)], r'✗ UI1 ', B2),
  ('VS-UI-GUI-LAI-HOI', [(GP, "ok(await api.post(duong, { ...than, nguoi_duyet: n }))", "ok(await api.post(duong, { ...than, hoi_nguoi_duyet: 1, nguoi_duyet: n }))", 1)], r'✗ UI3 ', B2),
  ('BV-UI-HUY-NULL', [(GP, "dong: () => { setHoi(null); ok(null); } });", "dong: () => { setHoi(null); } });", 1)], r'✗ UI4 ', B2),
  ('BV-UI-HOP', [(GP, "if (e?.code !== 'CAN_CHON_NGUOI_DUYET') { loi(e); return; }", "{ loi(e); return; }", 1)], r'✗ UI2 ', B2),
  ('BV-UI-DUYET-DUOC', [(GP, "p.nguoi_duyet_chon === user?.username || user?.role === 'owner';", "true;", 1)], r'✗ UI6 ', B2),
  ('BV-UI-PHA-CHE', [(PC, "await guiPhieu('/kho/phieu-xuat',", "await api.post('/kho/phieu-xuat',", 1)], r'✗ UI7 ', B2),
  ('BV-UI-XEM-NUT', [(XP, "duyetDuocPhieu(p, nguoiXem) && p.nguoi_tao !== tenDangNhap", "p.nguoi_tao !== tenDangNhap", 1)], r'✗ UI8 ', B2),
  ('BV-UI-SO-TAB', [(IX, "\n      && duyetDuocPhieu(p, { username: tenMinh, role: vaiTro })))).catch", "))).catch", 1)], r'✗ UI8 ', B2),
  # ── hộp Huỷ đơn (màn — đo bằng bài HUY-LIEN-2 E10 / E10g) ──
  ('BV-UI-HUY-NGUOI', [(HH, "...thanHoan({ nguoi_duyet: nd.nguoi || undefined })", "...thanHoan({})", 1)], r'✗ E10 |✗ E10g ', HL),
  ('BV-UI-HUY-O', [(HH, "            {xinDuyet && !yeuCau && <div style={{ marginBottom: 8 }}>{oChonNguoiDuyet(nd)}</div>}\n", "", 1)], r'✗ B6 |✗ E10g ', HL),
  ('VS-UI-HUY-TAI-LUON', [(HH, "useNguoiDuyet(xinDuyet && !yeuCau ? 'huy_hoan_ngoai_may' : null)", "useNguoiDuyet('huy_hoan_ngoai_may')", 1)], r'✗ E10d ', HL),
]
CHEP_TEP = ['cong_cu/' + B2, 'cong_cu/' + HL, 'kiem_tra_truoc_khi_giao.js', 'package.json']


def ban_sao(thay):
  """Chép server/ + client/src/ + cong_cu/gia_lap/ + CHEP_TEP ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_quyenthem2_')
  shutil.copytree(os.path.join(GOC, 'server'), os.path.join(tmp, 'server'), ignore=shutil.ignore_patterns('node_modules'))
  shutil.copytree(os.path.join(GOC, 'client', 'src'), os.path.join(tmp, 'client', 'src'))
  shutil.copytree(os.path.join(GOC, 'cong_cu', 'gia_lap'), os.path.join(tmp, 'cong_cu', 'gia_lap'))
  for f in CHEP_TEP:
    shutil.copy2(os.path.join(GOC, f), os.path.join(tmp, f))
  os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules'))
  os.symlink(os.path.join(GOC, 'client', 'node_modules'), os.path.join(tmp, 'client', 'node_modules'))   # esbuild dựng màn THẬT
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
  r = subprocess.run(['node', os.path.join(tmp, 'cong_cu', bai)], cwd=tmp, capture_output=True, text=True, timeout=400)
  return r, re.sub(r'\x1b\[\d+m', '', (r.stdout or '') + (r.stderr or ''))


TONG = r'(\d+) đạt · (\d+) hỏng'


def chay(ten, thay, mau, bai):
  tmp, loi = ban_sao(thay)
  try:
    if loi:
      return ten, 'HỎNG', loi
    r, ra = chay_bai(tmp, bai)
    hong = [l.strip() for l in ra.splitlines() if '✗' in l]
    if not re.search(TONG, ra):
      return ten, 'LẠC', 'bài sập (không in dòng tổng): ' + (ra.strip().splitlines()[-1][:160] if ra.strip() else '')
    if r.returncode == 0:
      return ten, 'SỐNG', 'bài xanh trọn'
    khop = [l for l in hong if re.search(mau, l)]
    return (ten, 'BẮT', khop[0][:140]) if khop else (ten, 'LẠC', f'đỏ nhưng không khớp {mau}: ' + ' | '.join(h[:60] for h in hong[:3]))
  except subprocess.TimeoutExpired:
    return ten, 'LẠC', 'quá hạn 400 s'
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


def doi_chung(bai):
  tmp, _ = ban_sao([])
  try:
    r, ra = chay_bai(tmp, bai)
    m = re.search(TONG, ra)
    hong = '\n    '.join(l.strip()[:220] for l in ra.splitlines() if '✗' in l)
    return r.returncode == 0 and m is not None and m.group(2) == '0', (m.group(0) if m else ra[-300:]) + ('\n    ' + hong if hong else '')
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


if __name__ == '__main__':
  if '--help' in sys.argv or '-h' in sys.argv:
    print(__doc__); sys.exit(0)
  if '--liet-ke' in sys.argv:
    for d in DOT_BIEN: print(f'{d[0]:24} · {d[3]:18} · mẫu {d[2]}')
    sys.exit(0)
  ten = [a for a in sys.argv[1:] if not a.startswith('--')]
  lam = [d for d in DOT_BIEN if not ten or d[0] in ten]
  if ten and len(lam) != len(set(ten)):
    print('✗ tên lạ: ' + ', '.join(sorted(set(ten) - {d[0] for d in lam}))); sys.exit(2)
  for bai in sorted({d[3] for d in lam}):
    ok, tom = doi_chung(bai)
    print(f'ĐỐI CHỨNG {bai} (bản sao chưa đột biến): {"xanh" if ok else "ĐỎ"} — {tom}')
    if not ok:
      print('✗ đối chứng đỏ — kết quả đột biến vô nghĩa'); sys.exit(2)
  with ThreadPoolExecutor(max_workers=3) as ex:
    kq = list(ex.map(lambda d: chay(*d), lam))
  for t, tt, ly in kq: print(f'  {tt:5} {t:24} {ly}')
  bat = sum(1 for _, tt, _ in kq if tt == 'BẮT')
  print(f'\nĐỘT BIẾN QUYEN-THEM-2: {bat}/{len(kq)} bị bắt')
  sys.exit(0 if bat == len(kq) else 1)
