#!/usr/bin/env python3
"""THONG-BAO-POS-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/THONG-BAO-POS-1/dot_bien.py [tên...]      (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/THONG-BAO-POS-1/dot_bien.py --liet-ke      (chỉ in danh sách)

Khuôn viec/THONG-BAO-1/dot_bien.py: chép server/ + client/ ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink; đích ghi kiểm realpath
nằm trong thư mục tạm, K5), thay chuỗi (mỗi chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy cong_cu/thu_THONGBAOPOS1.js
`--may-chu <bản sao>/server --src <bản sao>/client`. BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập / đỏ không khớp mẫu = LẠC.
Xanh trọn = SỐNG. Không đụng server/ client/ thật.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
DL, DG, TI = 'server/thong_bao_nv/duLieu.js', 'server/thong_bao_nv/duong.js', 'server/thong_bao_nv/tinh.js'
DA, IX, TBI = 'server/utils/donApp.js', 'server/index.js', 'server/routes/kh/thietBi.js'
SW, HOP, TT, LAY = 'client/public/sw.js', 'client/src/components/BaoDienThoai.jsx', 'client/src/components/baoDienThoaiTinh.js', 'client/src/components/Layout.jsx'
NC = 'server/nang_cap/076_thong_bao_nv.js'
BK = 'server/routes/backup.js'
MOC = "app.use('/api', require('./thong_bao_nv/duong').quetSau);\n"
VIEC = "app.use('/api/pos/viec', require('./viec/duong'));"

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── giành sự kiện / người nhận ──
  ('BV-DOC-TRUOC-GIANH', [(DG, "  const chua = await duLieu.chuaGui(await duLieu.suKien(luc, truGiay(tinh.NV.CUA_SO_PHUT * 60)));",
    "  const chua = [];\n  for (const s of await duLieu.chuaGui(await duLieu.suKien(luc, truGiay(tinh.NV.CUA_SO_PHUT * 60)))) if (await duLieu.gianh(s.ma, luc)) chua.push(s);", 1),
    (DG, "    if (!(await duLieu.gianh(s.ma, luc))) continue;   // lượt khác đã giành\n", "", 1)], r'✗ N14 đọc người duyệt hỏng'),
  ('BV-GIANH-TUNG', [(DG, "  for (const s of chua) {\n    if (!(await duLieu.gianh(s.ma, luc))) continue;   // lượt khác đã giành\n",
    "  const lo = [];\n  for (const s of chua) if (await duLieu.gianh(s.ma, luc)) lo.push(s);\n  for (const s of lo) {\n", 1)], r'✗ N14 lô hai sự kiện'),
  ('BV-QUETLAI', [(DG, "    if (quetLai) { quetLai = false; quet(); }\n", "", 1)], r'✗ N20 lần ghi tới lúc ĐANG quét'),
  ('BV-HEN-RESET', [(DG, "hen = setTimeout(() => { hen = null; quet(); }", "hen = setTimeout(() => { quet(); }", 1)], r'✗ N20 lượt bù THỨ HAI'),
  ('BV-DON-HUY', [(DA, " AND ${DON_CON} ORDER BY a.id`;", " ORDER BY a.id`;", 1)], r'✗ N13 đơn App đã huỷ'),
  ('VS-CHI-MUC-SQL-APP', [(DA, "AND p.luc_chot >= ? AND a.tien_trinh_quay = '' AND", "AND (p.luc_chot || '') >= ? AND a.tien_trinh_quay = '' AND", 1)],
    r'✗ N1 lượt quét đọc phiên đã thu'),
  ('BV-GIANH', [(DL, "[ma, luc])).changes === 1;", "[ma, luc])).changes >= 0;", 1)], r'✗ N14 ba lượt quét'),
  ('BV-NGUOI-DUYET', [(TI, "(s.loai !== 'can_duyet' || !!tt?.[s.nhom]?.includes(s.id))", "true", 1)], r'✗ N10 KHÔNG tới'),
  ('VS-VAI-TRO-CHU', [(DG, "vaiTro: m.role, luc })", "vaiTro: 'owner', luc })", 1)], r'✗ N11 '),
  ('VS-NV-CAN-DUYET', [(TI, ".filter((m) => !LOAI_TIN[m].chiNguoiDuyet || laNguoiDuyet(vaiTro));", ".filter(() => true);", 1)], r'✗ N7 nhân viên'),
  ('BV-LOAI-TIN', [(TI, "loaiTin.includes(s.loai) && ", "", 1)], r'✗ N13 đơn App mới đã trả'),
  ('BV-NGUOI-KHOA', [(DL, " WHERE u.is_active = 1 ORDER BY m.id", " ORDER BY m.id", 1)], r'✗ N13 tài khoản đã khoá'),
  # ── sự kiện ──
  ('BV-PHIEU-KHO', [(DL, "    ...pk.map((p) =>", "    ...[].map((p) =>", 1)], r'✗ N12 '),
  ('BV-DON-DANG-LAM', [(DA, " AND a.tien_trinh_quay = '' AND ", " AND ", 1)], r'✗ N13 đơn đã bấm'),
  ('VS-DON-CHUA-TRA', [(DA, "WHERE p.trang_thai = 'da_thu' AND p.luc_chot >= ? AND a.tien_trinh_quay = ''",
                        "WHERE p.trang_thai IN ('da_thu', 'cho') AND IFNULL(p.luc_chot, a.tao_luc) >= ? AND a.tien_trinh_quay = ''", 1)], r'✗ N13 đơn đã bấm'),
  ('VS-CUA-SO-16', [(TI, 'CUA_SO_PHUT: 15,', 'CUA_SO_PHUT: 16,', 1)], r'✗ N17 .*15 phút 30'),
  ('VS-CUA-SO-14', [(TI, 'CUA_SO_PHUT: 15,', 'CUA_SO_PHUT: 14,', 1)], r'✗ N17 .*14 phút 30'),
  ('BV-CUA-SO-PK', [(DL, "WHERE trang_thai = 'cho_duyet' AND tao_luc >= ? ORDER BY id\";", "WHERE trang_thai = 'cho_duyet' AND (tao_luc >= ? OR 1) ORDER BY id\";", 1)],
    r'✗ N17 phiếu kho tạo / đơn App chốt 15 phút 30'),
  ('BV-CUA-SO-APP', [(DA, "AND p.luc_chot >= ? AND a.tien_trinh_quay = ''", "AND (p.luc_chot >= ? OR 1) AND a.tien_trinh_quay = ''", 1)],
    r'✗ N17 phiếu kho tạo / đơn App chốt 15 phút 30'),
  ('BV-CHI-MUC-PK', [(NC, "  await tx.run('CREATE INDEX IF NOT EXISTS idx_kho_phieu_cho ON kho_phieu(trang_thai, tao_luc)');\n", "", 1)], r'✗ N1 lượt quét đọc phiếu kho'),
  ('BV-CHI-MUC-APP', [(NC, "    await tx.run('CREATE INDEX IF NOT EXISTS idx_phien_chot ON pos_phien_thanh_toan(trang_thai, luc_chot)');\n", "", 1)],
    r'✗ N1 lượt quét đọc phiên đã thu'),
  ('VS-NOI-DUNG-MA', [(TI, "noi_dung: `Đơn App mới #${s.so}`", "noi_dung: `Đơn App mới #${s.ma}`", 1)], r'✗ N15 tin đơn App'),
  ('VS-URL-DUYET', [(TI, "url: '/viec?tab=can-duyet'", "url: '/viec'", 1)], r'✗ N15 tin Cần duyệt'),
  # ── gửi / gỡ máy ──
  ('BV-GO-MAY', [(DG, "    if (kq.go) await duLieu.goMay(m.id, m.dia_chi);", "", 1)], r'✗ N16 .*gỡ máy'),
  ('VS-GO-MOI-LOI', [(DG, "    if (kq.go) await duLieu.goMay(", "    if (!kq.ok) await duLieu.goMay(", 1)], r'✗ N16 .*GIỮ máy'),
  ('VS-LOG-MAY', [(DG, "lỗi ' + loi.join(' ')", "lỗi ' + loi.join(' ') + ' ' + ds.map((m) => m.dia_chi).join(' ')", 1)], r'✗ N16 log'),
  # ── cửa máy ──
  ('BV-CHU-XOA', [(DL, "DELETE FROM nv_tb_may WHERE id = ? AND user_id = ?", "DELETE FROM nv_tb_may WHERE id = ? AND ? > 0", 1)], r'✗ N4 người khác'),
  ('BV-CHU-DS', [(DL, "FROM nv_tb_may WHERE user_id = ? ORDER BY id", "FROM nv_tb_may WHERE ? > 0 ORDER BY id", 1)], r'✗ N5 '),
  ('BV-CHUYEN-CHU', [(DL, "DO UPDATE SET user_id = excluded.user_id, ", "DO UPDATE SET ", 1)], r'✗ N3 người khác'),
  ('BV-KIEM-ENDPOINT', [(DG, "const w = docWebPush(b.subscription);",
                         "const w = b.subscription && { dia_chi: b.subscription.endpoint, p256dh: b.subscription.keys?.p256dh, auth: b.subscription.keys?.auth };", 1)], r'✗ N6 endpoint lạ'),
  ('VS-TEN-MAY-41', [(TI, 'TEN_MAY_TOI_DA: 40,', 'TEN_MAY_TOI_DA: 41,', 1)], r'✗ N7 loại tin lạ'),
  ('BV-SAP-CO', [(TI, " || LOAI_TIN[m].sapCo)) return null;", ")) return null;", 1)], r'✗ N7 loại tin lạ'),
  ('VS-TOI-DA-11', [(TI, 'TOI_DA_MAY: 10,', 'TOI_DA_MAY: 11,', 1)], r'✗ N7b '),
  ('BV-TOI-DA', [(DL, "    await tx.run(`DELETE FROM nv_tb_may WHERE id IN (SELECT id FROM nv_tb_may WHERE user_id = ? AND id <> ?\n      ORDER BY luc_dung DESC, id DESC LIMIT -1 OFFSET ?)`, [userId, id, NV.TOI_DA_MAY - 1]);\n", "", 1)], r'✗ N7b '),
  ('BV-LOAI-VAI-TRO', [(TI, "duoc: !l.sapCo && (!l.chiNguoiDuyet || laNguoiDuyet(vaiTro))", "duoc: !l.sapCo", 1)], r'✗ N2 loại tin'),
  # ── móc quét ──
  ('BV-MOC-400', [(DG, "if (res.statusCode < 400) quet();", "quet();", 1)], r'✗ N20 GET thường'),
  ('VS-MOC-GET', [(DG, "if (['GET', 'HEAD', 'OPTIONS'].includes(req.method) && !nhip) return next();", "if (false && !nhip) return next();", 1)], r'✗ N20 GET thường'),
  ('BV-NHIP-TOMTAT', [(DG, "const nhip = req.method === 'GET' && req.originalUrl.startsWith('/api/pos/viec/tom-tat');", "const nhip = false;", 1)],
    r'✗ N20 nhịp GET /api/pos/viec/tom-tat'),
  ('BV-GIAN', [(DG, "  if (con > 0) {\n", "  if (false) {\n", 1)], r'✗ N20 lần ghi / nhịp tom-tat dày'),
  ('VS-GIAN-CHI-TOMTAT', [(DG, "  if (con > 0) {\n", "  if (con > 0 && quetSau.tomTat) {\n", 1),
    (DG, "  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method) && !nhip) return next();", "  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method) && !nhip) return next();\n  quetSau.tomTat = nhip;", 1)],
    r'✗ N20 lần ghi / nhịp tom-tat dày'),
  ('BV-HEN-BU', [(DG, "    if (!hen) hen = setTimeout(() => { hen = null; quet(); }, con).unref();\n", "", 1)], r'✗ N20 hết khoảng giãn'),
  ('VS-GIAN-14', [(TI, 'QUET_NHIP_MS: 15000,', 'QUET_NHIP_MS: 14000,', 1)], r'✗ N20 khoảng giãn mặc định'),
  ('BV-MOC-INDEX', [(IX, MOC, "", 1)], r'✗ N18 '),
  ('VS-MOC-SAU-ROUTE', [(IX, MOC, "", 1), (IX, VIEC, VIEC + "\n" + MOC.strip(), 1)], r'✗ N18 '),
  ('BV-DOC-WEBPUSH-CHUNG', [(TBI, "    const w = docWebPush(b.subscription);\n    return w && { ...chung, loai: 'webpush', ...w };",
    "    const s = b.subscription;\n    if (!s || typeof s !== 'object' || !endpointHopLe(s.endpoint) || !s.keys || typeof s.keys !== 'object') return null;\n"
    "    return { ...chung, loai: 'webpush', dia_chi: s.endpoint, p256dh: s.keys.p256dh, auth: s.keys.auth };", 1)], r'✗ N9 kiểm subscription'),
  # ── Service Worker ──
  ('BV-SW-PUSH', [(SW, "self.addEventListener('push',", "self.addEventListener('push-cu',", 1)], r'✗ N19 có push'),
  ('VS-SW-GOC', [(SW, "u.startsWith('/') && !u.startsWith('//') && ", "u.startsWith('/') && ", 1)], r'✗ N19 url khác gốc'),
  ('VS-SW-TAG', [(SW, "    tag: d.tag || undefined,\n", "", 1)], r'✗ N19 push → showNotification'),
  ('BV-SW-FOCUS', [(SW, "    if (cua) return cua.focus()", "    if (false) return cua.focus()", 1)], r'✗ N19 POS đang mở'),
  ('BV-SW-NAV-LOI', [(SW, ".catch(() => self.clients.openWindow(dich));", ";", 1)], r'✗ N19 \(ném lỗi\)  — cửa sổ không do'),
  ('VS-LOI-MUON-KH', [(DG, "error: 'Không tìm thấy máy này trong danh sách của bạn'", "error: 'Không có chức năng này'", 1)], r'✗ N4 lời lỗi'),
  # ── màn ──
  ('BV-IPHONE-STANDALONE', [(TT, ") && !standalone;", ");", 1)], r'✗ N21 iPhone đã mở'),
  ('VS-IPAD-CHAM', [(TT, "cham > 1)", "cham >= 0)", 1)], r'✗ N21 iPad'),
  ('BV-LOAI-HIEN', [(TT, ".filter((l) => l.duoc || l.sap_co)", ".filter(() => true)", 1)], r'✗ N21 loaiHien'),
  ('BV-HOP-LAYOUT', [(LAY, "      {baoMo && <BaoDienThoai dong={() => setBaoMo(false)} />}\n", "", 1)], r'✗ N20 menu'),
  ('BV-TAT-UNSUB', [(HOP, "    if (sub) await sub.unsubscribe();\n", "", 1)], r'✗ N20 Tắt'),
  # ── sao lưu Excel (backup.js) ──
  ('BV-SAOLUU-BANG', [(BK, "  { name: 'nv_tb_may', label: 'POS - Máy NV nhận thông báo', key: 'id', boCot: ['dia_chi', 'p256dh', 'auth'] },\n", "", 1),
    (BK, "  { name: 'nv_tb_da_gui', label: 'POS - Tin đã báo nhân viên', key: 'su_kien' }\n", "", 1),
    (BK, "  { name: 'tb_da_gui', label: 'App - Tin đã gửi', key: 'id' },\n", "  { name: 'tb_da_gui', label: 'App - Tin đã gửi', key: 'id' }\n", 1)],
    r'✗ N23 sao lưu Excel xuất được bảng máy nhân viên'),
  ('BV-SAOLUU-BOCOT', [(BK, "label: 'POS - Máy NV nhận thông báo', key: 'id', boCot: ['dia_chi', 'p256dh', 'auth'] }", "label: 'POS - Máy NV nhận thông báo', key: 'id' }", 1)],
    r'✗ N23 tệp sao lưu KHÔNG mang endpoint'),
  ('VS-SAOLUU-NHAN-DAI', [(BK, "label: 'POS - Máy NV nhận thông báo'", "label: 'POS - Máy nhân viên nhận thông báo'", 1)],
    r'✗ N23 khôi phục bằng tệp trang máy nhân viên'),
  ('BV-SAOLUU-KHONG-KP', [(BK, "  'nv_tb_may', 'nv_tb_da_gui',   // THONG-BAO-POS-1", "  // THONG-BAO-POS-1", 1)],
    r'✗ N23 khôi phục bằng tệp trang máy nhân viên'),
  ('VS-SAOLUU-THIEU-TIN', [(BK, "  'nv_tb_may', 'nv_tb_da_gui',   // THONG-BAO-POS-1", "  'nv_tb_may',   // THONG-BAO-POS-1", 1)],
    r'✗ N23 khôi phục bằng tệp trang tin đã báo'),
]
BAI = 'thu_THONGBAOPOS1.js'


def ban_sao(thay):
  """Chép server/ + client/ (không node_modules) ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_tbpos1_')
  bo = shutil.ignore_patterns('node_modules')
  shutil.copytree(os.path.join(GOC, 'server'), os.path.join(tmp, 'server'), ignore=bo)
  shutil.copytree(os.path.join(GOC, 'client'), os.path.join(tmp, 'client'), ignore=bo)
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


def chay_bai(tmp):
  r = subprocess.run(['node', os.path.join(GOC, 'cong_cu', BAI), '--may-chu', os.path.join(tmp, 'server'), '--src', os.path.join(tmp, 'client')],
                     cwd=GOC, capture_output=True, text=True, timeout=300)
  return r, re.sub(r'\x1b\[\d+m', '', (r.stdout or '') + (r.stderr or ''))


TONG = r'(\d+) đạt · (\d+) hỏng'


def chay(ten, thay, mau):
  tmp, loi = ban_sao(thay)
  try:
    if loi:
      return ten, 'HỎNG', loi
    r, ra = chay_bai(tmp)
    hong = [l.strip() for l in ra.splitlines() if '✗' in l]
    if not re.search(TONG, ra):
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
    r, ra = chay_bai(tmp)
    m = re.search(TONG, ra)
    return r.returncode == 0 and m is not None and m.group(2) == '0', (m.group(0) if m else ra[-200:])
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


if __name__ == '__main__':
  if '--help' in sys.argv or '-h' in sys.argv:
    print(__doc__); sys.exit(0)
  if '--liet-ke' in sys.argv:
    for d in DOT_BIEN: print(f'{d[0]:22} · mẫu {d[2]}')
    sys.exit(0)
  ten = [a for a in sys.argv[1:] if not a.startswith('--')]
  lam = [d for d in DOT_BIEN if not ten or d[0] in ten]
  if ten and len(lam) != len(set(ten)):
    print('✗ tên lạ: ' + ', '.join(sorted(set(ten) - {d[0] for d in lam}))); sys.exit(2)
  ok, tom = doi_chung()
  print(f'ĐỐI CHỨNG {BAI} (bản sao chưa đột biến): {"xanh" if ok else "ĐỎ"} — {tom}')
  if not ok:
    print('✗ đối chứng đỏ — kết quả đột biến vô nghĩa'); sys.exit(2)
  with ThreadPoolExecutor(max_workers=3) as ex:
    kq = list(ex.map(lambda d: chay(*d), lam))
  for t, tt, ly in kq: print(f'  {tt:5} {t:22} {ly}')
  bat = sum(1 for _, tt, _ in kq if tt == 'BẮT')
  print(f'\nĐỘT BIẾN THONG-BAO-POS-1: {bat}/{len(kq)} bị bắt')
  sys.exit(0 if bat == len(kq) else 1)
