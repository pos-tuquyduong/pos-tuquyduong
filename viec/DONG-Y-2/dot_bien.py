#!/usr/bin/env python3
"""DONG-Y-2 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/DONG-Y-2/dot_bien.py [tên...]      (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/DONG-Y-2/dot_bien.py --liet-ke      (chỉ in danh sách)
    python3 viec/DONG-Y-2/dot_bien.py --help

Khuôn viec/DONG-Y-1/dot_bien.py: chép server/ + client/src ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink; đích ghi kiểm realpath
nằm trong thư mục tạm, K5), thay chuỗi (mỗi chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy bài của đột biến đó
`--may-chu <bản sao>/server` (thu_NHUCAU1.js đọc màn ở <bản sao>/client/src). BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt.
Bài sập / đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG. Không đụng server/ hay client/ thật.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
DY, MA = 'server/utils/dongY.js', 'server/utils/maKhach.js'
IX, LO, ST = 'server/routes/kh/index.js', 'server/routes/kh/loi.js', 'server/routes/settings.js'
CL = 'client/src/pages/CaiDat/AppKhachHang.jsx'
CHAN = "    if (await canDongY({ queryOne }, dy ?? null)) return { loi: 'CHUA_DONG_Y' };   // dy: undefined | số (lỗi kiểu đã trả ở trên)\n"
GIU = "  if (giu.changes !== 1) return { loi: 'MA_HET_HAN' };\n"
DQ = 'server/utils/doiQua.js'
CONG = 'chanChuaDongY, '   # phần 2: cổng chung gắn làm đối số thứ hai của 5 route
NHAN_HAM = '  return ham(quaToken(req), res);\n};\n'
GC, SC = 'server/utils/giftCard.js', 'server/routes/signup-codes.js'
GC_DAU = 'async function nhapCoGioiHan({ noi, sdt, ma, nguoi }) {\n'
GC_GIU = "  if (gioiHan.giuLuot(noi, sdt).chan) return { loi: [429, 'QUA_NHIEU_LAN', 'Thử quá nhiều lần — đợi một lúc rồi thử lại'] };\n"
CHAN_SDT = ("  { const dy = require('../utils/dongY'); const kh = await queryOne('SELECT id FROM pos_customers WHERE phone = ?', [phone]);\n"
            "    if (kh && await dy.canDongY({ queryOne }, await dy.docDongY({ queryOne }, kh.id))) return res.status(403).json({ error: 'x', code: 'CHUA_DONG_Y' }); }\n")
CHAN_GC = ("  { const dy = require('./dongY'); const kh = await queryOne('SELECT id FROM pos_customers WHERE phone = ?', [sdt]);\n"
           "    if (kh && await dy.canDongY({ queryOne }, await dy.docDongY({ queryOne }, kh.id))) return { loi: [403, 'CHUA_DONG_Y', 'x'] }; }\n")
DQ_DAU = 'async function doiQua({ phone, rewardId, pin, canPin, maBam, chiVoucher, nguoi }) {\n'
SO = 'return batBuoc > 0 && !(so >= batBuoc);'
QUYEN = "      if (req.user.role !== 'owner') return res.status(403).json({ success: false, error: 'Chỉ chủ quán đổi bắt buộc đồng ý chính sách', code: 'CHI_CHU_QUAN' });\n"
S2, NC = 'thu_DONGY2.js', 'thu_NHUCAU1.js'

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗, bài chạy)
DOT_BIEN = [
  # ── chặn đăng ký khách MỚI (maKhach.js) ──
  ('BV-CHAN-DANG-KY', [(MA, CHAN, '', 1)], r'✗ D1 bắt buộc 2', S2),
  ('VS-CHAN-SAU-LUOT', [(MA, CHAN, '', 1), (MA, GIU, GIU + "  if (dung && !khach && await canDongY({ queryOne }, dy ?? null)) return { loi: 'CHUA_DONG_Y' };\n", 1)],
   r'✗ D1 chưa tạo khách', S2),
  ('VS-CHAN-TRUOC-MA', [(MA, CHAN, '', 1), (MA, '  if (dung && !khach) {\n',
                         "  if (!khach && await canDongY({ queryOne }, typeof dy === 'number' ? dy : null)) return { loi: 'CHUA_DONG_Y' };\n  if (dung && !khach) {\n", 1)],
   r'✗ D6 ', S2),
  ('VS-CHAN-KHACH-CU', [(MA, GIU, "  if (dung && khach && await canDongY({ queryOne }, typeof dy === 'number' ? dy : null)) return { loi: 'CHUA_DONG_Y' };\n" + GIU, 1)],
   r'✗ (C1|C9) ', S2),
  ('VS-DONG-Y-TRUOC-TEN', [(MA, CHAN, '', 1), (MA, '    if (!tenMoi || !xhMoi) {\n', CHAN + '    if (!tenMoi || !xhMoi) {\n', 1)], r'✗ D7 ', S2),
  # ── chặn đặt đơn khách CŨ (routes/kh/index.js) ──
  ('BV-CHAN-DAT-DON', [(IX, "router.post('/don', " + CONG, "router.post('/don', ", 1)], r'✗ C2 ', S2),
  # ── phần 2: cổng chanChuaDongY ở 4 cửa thêm (chủ quán 10.12 18:52) ──
  ('BV-CHAN-NHAN-DIEM', [(IX, "router.post('/nhan-diem', " + CONG, "router.post('/nhan-diem', ", 1)], r'✗ E1a ', S2),
  ('BV-CHAN-NHAN-MA-BILL', [(IX, "router.post('/nhan-ma-bill', " + CONG, "router.post('/nhan-ma-bill', ", 1)], r'✗ E2a ', S2),
  ('BV-CHAN-DOI-QUA', [(IX, "router.post('/qua/:id/doi', " + CONG, "router.post('/qua/:id/doi', ", 1)], r'✗ E3a ', S2),
  ('BV-CHAN-GIFT-NHAP', [(IX, "router.post('/gift-card/nhap', " + CONG, "router.post('/gift-card/nhap', ", 1)], r'✗ E4a ', S2),
  # cổng dời vào nhanQuaToken SAU giữ lượt — vẫn 403 nhưng tốn lượt nhận mã
  ('VS-CHAN-SAU-GIU-LUOT', [(IX, "router.post('/nhan-diem', " + CONG, "router.post('/nhan-diem', ", 1),
                            (IX, "router.post('/nhan-ma-bill', " + CONG, "router.post('/nhan-ma-bill', ", 1),
                            (IX, NHAN_HAM, '  return chanChuaDongY(req, res, () => ham(quaToken(req), res));\n};\n', 1)], r'✗ E[12]a ', S2),
  # chặn đặt nhầm vào hàm DÙNG CHUNG với quầy (doiQua) — quầy cũng bị chặn
  ('VS-CHAN-CA-QUAY', [(DQ, DQ_DAU, DQ_DAU + "  { const dy = require('./dongY'); const kh = (await query('SELECT id FROM pos_customers WHERE phone = ?', [phone]))[0];\n"
                        "    if (kh && await dy.canDongY({ queryOne: async (q, p) => (await query(q, p))[0] }, await dy.docDongY({ queryOne: async (q, p) => (await query(q, p))[0] }, kh.id)))"
                        " return { status: 403, body: { error: 'x', code: 'CHUA_DONG_Y' } }; }\n", 1)], r'✗ E6 ', S2),
  # ── một hàm quyết "chặn" (dongY.js canDongY / chuanBatBuoc) ──
  ('VS-BANG-LA-THIEU', [(DY, SO, 'return batBuoc > 0 && !(so > batBuoc);', 1)], r'✗ (D3|C4) ', S2),
  # 0 hiểu nhầm thành 'bắt buộc tối thiểu bản 1' (bản `>= 0` thuần là đột biến TƯƠNG ĐƯƠNG: null >= 0 đúng trong JS — không dùng)
  ('VS-TAT-VAN-CHAN', [(DY, SO, 'return batBuoc >= 0 && !(so >= Math.max(batBuoc, 1));', 1)], r'✗ (D9|C5|C7) ', S2),
  ('VS-NULL-LA-DU', [(DY, SO, 'return batBuoc > 0 && !((so ?? Infinity) >= batBuoc);', 1)], r'✗ (C2|D1) ', S2),
  ('VS-SO-CUNG', [(DY, 'const batBuoc = chuanBatBuoc(', 'const batBuoc = 2; void chuanBatBuoc(', 1)], r'✗ (D9|C5|C7) ', S2),   # vẫn đọc CSDL, bỏ số
  ('VS-MAC-DINH-BAT', [(DY, "?.value) ?? 0;", "?.value) ?? 1;", 1)], r'✗ D9 ', S2),
  ('VS-NHAN-SO-AM', [(DY, "/^\\d{1,4}$/.test(String(v).trim())", "/^-?\\d{1,4}$/.test(String(v).trim())", 1)], r'✗ S3 sai', S2),
  # ── mã lỗi (loi.js) ──
  # vòng sửa 1 phần 2 (soát): cổng nhét vào hàm DÙNG CHUNG với quầy — gift card, nhận điểm, nhận mã bill
  ('VS-GIFT-CA-QUAY', [(GC, GC_DAU, GC_DAU + CHAN_GC, 1)], r'✗ E7 ', S2),
  ('VS-DIEM-CA-QUAY', [(SC, "    if (!phone) return res.status(400).json({ success: false, error: 'Số điện thoại không hợp lệ', code: 'SDT_KHONG_HOP_LE' });\n\n    const ch = await docCauHinhNhanDiem();\n",
                        "    if (!phone) return res.status(400).json({ success: false, error: 'Số điện thoại không hợp lệ', code: 'SDT_KHONG_HOP_LE' });\n" + CHAN_SDT
                        + "\n    const ch = await docCauHinhNhanDiem();\n", 1)], r'✗ E8 ', S2),
  ('VS-MA-BILL-CA-QUAY', [(SC, "      return res.status(400).json({ success: false, error: 'Số điện thoại không hợp lệ', code: 'SDT_KHONG_HOP_LE' });\n    }\n",
                           "      return res.status(400).json({ success: false, error: 'Số điện thoại không hợp lệ', code: 'SDT_KHONG_HOP_LE' });\n    }\n" + CHAN_SDT, 1)], r'✗ E8 ', S2),
  # vòng sửa 2 (soát): cổng đặt SÂU trong hàm chung — sau khi tìm thấy thẻ / mã, cấu hình đã bật → ca quầy đi tới bước ghi thật phải bắt
  ('VS-GIFT-SAU-TIM', [(GC, "nhap_sdt, ${sqlTrangThai} AS tt FROM pos_gift_card WHERE ma = ?`, [luc, m]);\n  if (!t) return loi('GIFT_KHONG_CO');\n",
                        "nhap_sdt, ${sqlTrangThai} AS tt FROM pos_gift_card WHERE ma = ?`, [luc, m]);\n  if (!t) return loi('GIFT_KHONG_CO');\n" + CHAN_GC, 1)], r'✗ E7 ', S2),
  ('VS-DIEM-SAU-TIM', [(SC, "    if (!dong) return res.status(404).json({ success: false, error: 'Mã không tồn tại', code: 'MA_KHONG_TON_TAI' });\n",
                        "    if (!dong) return res.status(404).json({ success: false, error: 'Mã không tồn tại', code: 'MA_KHONG_TON_TAI' });\n" + CHAN_SDT, 1)], r'✗ E8 ', S2),
  ('VS-MA-BILL-SAU-TIM', [(SC, "    if (signupRow.claimed_at) {\n", CHAN_SDT + "    if (signupRow.claimed_at) {\n", 1)], r'✗ E8 ', S2),
  # vòng sửa 4 (soát phần 2 vòng 3): cổng gắn nhầm vào cửa huỷ đơn — khách chưa đồng ý kẹt tiền trong đơn
  ('VS-CHAN-HUY-DON', [(IX, "router.post('/don/:ma/huy', ", "router.post('/don/:ma/huy', " + CONG, 1)], r'✗ C9b ', S2),
  # cổng gift card dời vào nhapCoGioiHan SAU giữ lượt (chỉ đường App 'gift#') — vẫn 403 nhưng tốn lượt sai
  ('VS-GIFT-SAU-GIU-LUOT', [(IX, "router.post('/gift-card/nhap', " + CONG, "router.post('/gift-card/nhap', ", 1),
                            (GC, GC_GIU, GC_GIU + "  if (noi.startsWith('gift#'))" + CHAN_GC.replace('  { ', ' { ', 1), 1)], r'✗ E4d ', S2),
  ('VS-MA-400', [(LO, "  CHUA_DONG_Y: [403,", "  CHUA_DONG_Y: [400,", 1)], r'✗ (D1|C2) ', S2),
  ('VS-LOI-CU', [(LO, "'Để tiếp tục, bạn cần đọc và đồng ý Chính sách của quán'", "'Cần đồng ý Chính sách riêng tư mới của quán để tiếp tục'", 1)], r'✗ E5 ', S2),
  # ── Cài đặt (settings.js) ──
  ('BV-QUYEN-CHU', [(ST, QUYEN, '', 1)], r'✗ S2 ', S2),
  ('BV-KIEM-SO', [(ST, '      if (chuanBatBuoc(settings[KHOA_DONG_Y]) === null) {\n', '      if (false) {\n', 1)], r'✗ S3 sai', S2),
  # ── màn Cài đặt › App khách hàng (AppKhachHang.jsx) ──
  ('BV-O-SO', [(CL, '      {dongY !== null && (\n', '      {false && dongY !== null && (\n', 1)], r'✗ U1 ', NC),
  ('VS-SAI-KHOA', [(CL, "{ settings: { dong_y_bat_buoc: v } }", "{ settings: { dong_y: v } }", 1)], r'✗ U2 ', NC),
  ('VS-NUT-KHONG-KHOA', [(CL, "disabled={!/^\\d{1,4}$/.test(dongY.trim())}", 'disabled={false}', 1)], r'✗ U3 ', NC),
  ('VS-LOI-LA-0', [(CL, ": baoLoiTu('tải số bản bắt buộc đồng ý', e)));", ": setDongY('0')));", 1)], r'✗ U4 ', NC),
]


def ban_sao(thay):
  """Chép server/ + client/src ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_dongy2_')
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


def chay_bai(tmp, bai):
  r = subprocess.run(['node', os.path.join(GOC, 'cong_cu', bai), '--may-chu', os.path.join(tmp, 'server')], cwd=GOC, capture_output=True, text=True, timeout=500)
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
    return ten, 'LẠC', 'quá hạn 500 s'
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


def doi_chung(bai):
  tmp, _ = ban_sao([])
  try:
    r, ra = chay_bai(tmp, bai)
    m = re.search(TONG, ra)
    return r.returncode == 0 and m is not None and m.group(2) == '0', (m.group(0) if m else ra[-200:])
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


if __name__ == '__main__':
  if '--help' in sys.argv or '-h' in sys.argv:
    print(__doc__); sys.exit(0)
  if '--liet-ke' in sys.argv:
    for d in DOT_BIEN: print(f'{d[0]:22} · {d[3]:15} · mẫu {d[2]}')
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
  with ThreadPoolExecutor(max_workers=4) as ex:
    kq = list(ex.map(lambda d: chay(*d), lam))
  for t, tt, ly in kq: print(f'  {tt:5} {t:22} {ly}')
  bat = sum(1 for _, tt, _ in kq if tt == 'BẮT')
  print(f'\nĐỘT BIẾN DONG-Y-2: {bat}/{len(kq)} bị bắt')
  sys.exit(0 if bat == len(kq) else 1)
