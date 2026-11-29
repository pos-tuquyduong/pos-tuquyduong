#!/usr/bin/env python3
"""MATKHAU-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/MATKHAU-1/dot_bien.py [tên...]      (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/MATKHAU-1/dot_bien.py --liet-ke      (chỉ in danh sách)
    python3 viec/MATKHAU-1/dot_bien.py --help

Khuôn viec/VOUCHER-2/dot_bien.py: chép server/ + client/src/ ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink; đích ghi kiểm realpath
nằm trong thư mục tạm, K5), thay chuỗi (mỗi chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy cong_cu/thu_MATKHAU1.js
`--may-chu <bản sao>/server`. BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập / đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG.
Không đụng server/ thật.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
MK, MA, KA = 'server/utils/matKhauKhach.js', 'server/utils/maKhach.js', 'server/middleware/khachAuth.js'
RM, IX, CU = 'server/routes/kh/matKhau.js', 'server/routes/kh/index.js', 'server/routes/customers.js'
PK, DT, BK = 'server/utils/pinKhach.js', 'server/utils/donThu.js', 'server/routes/backup.js'
XJ, KJ = 'client/src/components/XoaMatKhauApp.jsx', 'client/src/pages/Customers.jsx'

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── so mật khẩu: băm giả, giữ lượt trước khi so, xoá đếm, NFC ──
  ('BV-BAM-GIA', [(MK, 'const dung = await bcrypt.compare(chuan(mk), that ? bam : BAM_GIA);', 'const dung = that && await bcrypt.compare(chuan(mk), bam);', 1)], r'✗ M2c '),
  ('VS-GIU-SAU-SO', [(MK, "  if (!(await giuLuotMatKhau(sdt, ip))) return { loi: 'QUA_NHIEU_LAN' };\n  const that = laBam(bam);\n  const dung = await bcrypt.compare(chuan(mk), that ? bam : BAM_GIA);\n",
                      "  const that = laBam(bam);\n  const dung = await bcrypt.compare(chuan(mk), that ? bam : BAM_GIA);\n  if (!(await giuLuotMatKhau(sdt, ip))) return { loi: 'QUA_NHIEU_LAN' };\n", 1)], r'✗ M2h '),
  ('BV-XOA-DEM', [(MK, '  await xoaDemMatKhau(sdt);\n', '', 1)], r'✗ M2g '),
  ('BV-NFC', [(MK, "typeof mk === 'string' ? mk.normalize('NFC') : ''", "typeof mk === 'string' ? mk : ''", 1)], r'✗ M1i '),
  # ── trần đếm sai (maKhach.js GIOI_HAN + câu giữ lượt) ──
  ('VS-SAI-6', [(MA, 'MK_SAI_SDT: 5,', 'MK_SAI_SDT: 6,', 1)], r'✗ M2e '),
  ('VS-SAI-4', [(MA, 'MK_SAI_SDT: 5,', 'MK_SAI_SDT: 4,', 1)], r'✗ M2d '),
  ('BV-IP', [(MA, 'GIOI_HAN.MK_SAI_IP]);', '1000000000]);', 1)], r'✗ M2i 20 SĐT'),
  ('VS-IP-21', [(MA, 'MK_SAI_IP: 20,', 'MK_SAI_IP: 21,', 1)], r'✗ M2i 20 SĐT'),
  ('VS-IP-19', [(MA, 'MK_SAI_IP: 20,', 'MK_SAI_IP: 19,', 1)], r'✗ M2i ngay dưới'),
  ('VS-KHOA-14', [(MA, 'MK_KHOA_PHUT: 15,', 'MK_KHOA_PHUT: 14,', 1)], r'✗ M2f 15 phút − 5'),
  ('VS-KHOA-16', [(MA, 'MK_KHOA_PHUT: 15,', 'MK_KHOA_PHUT: 16,', 1)], r'✗ M2f 15 phút \+ 5'),
  ('BV-LOAI-NHAN-BILL', [(MA, "LOAI_SAI_MAT_KHAU, sdt, now, '-1 hour', GIOI_HAN.NHAN_SDT_GIO,", "'__moi_loai__', sdt, now, '-1 hour', GIOI_HAN.NHAN_SDT_GIO,", 1)], r'✗ K5g '),
  # ── luật mật khẩu ──
  ('VS-TRUNG-SDT-0', [(MK, "[sdt, bo0, '84' + bo0, '+84' + bo0]", "[sdt, '84' + bo0, '+84' + bo0]", 1)], r'✗ M1c bỏ số 0'),
  ('VS-72', [(MK, "Buffer.byteLength(s, 'utf8') > MAT_KHAU.TOI_DA_BYTE", "Buffer.byteLength(s, 'utf8') > 1000", 1)], r'✗ M1a/b/d 73 byte'),
  ('VS-72-CHAN', [(MK, "Buffer.byteLength(s, 'utf8') > MAT_KHAU.TOI_DA_BYTE", "Buffer.byteLength(s, 'utf8') >= MAT_KHAU.TOI_DA_BYTE", 1)], r'✗ M1a–d đúng 72'),
  ('VS-YEU-LAP', [(MK, 'ky.every((c) => c === ky[0])', 'false', 1)], r'✗ M1a/b/d 111111'),
  # ── đặt / đổi mật khẩu (routes/kh/matKhau.js + datMatKhau) ──
  ('BV-MK-CU', [(RM, '    if (!lanDau && !vuaXacMinh(req.tokenKhach)) {', '    if (false) {', 1)], r'✗ M3b '),
  ('BV-LAN-DAU-DUA', [(MK, "${lanDau ? \" AND COALESCE(mat_khau_bam, '') NOT LIKE '$2%'\" : ''}", '', 1)], r'✗ M3j '),
  ('VS-SDT-THAN', [(RM, 'const b = req.body || {}, kh = req.khach;',
                    "const b = req.body || {}, kh = (b.sdt && await require('../../database').queryOne('SELECT * FROM pos_customers WHERE phone = ?', [b.sdt])) || req.khach;", 1)], r'✗ M3i '),
  ('BV-PHIEN', [(MK, 'SET mat_khau_bam = ?, phien_so = COALESCE(phien_so, 0) + 1, updated_at = ?', 'SET mat_khau_bam = ?, updated_at = ?', 1)], r'✗ M3g '),
  ('BV-PHIEN-MW', [(KA, '    if ((Number(tt.pv) || 0) !== phienSo(khach)) return tuChoi();', '', 1)], r'✗ M3g '),
  ('BV-DN-PV', [(RM, 'kyTokenKhach(kq.kh.id, { pv: phienSo(kq.kh) })', 'kyTokenKhach(kq.kh.id)', 1)], r'✗ M2a token'),
  # ── "vừa xác minh mã" (xm) ──
  ('BV-XM-KY', [(RM, 'kyTokenKhach(kh.id, { pv: phienSo(kh), xm: getNow() })', 'kyTokenKhach(kh.id, { pv: phienSo(kh) })', 1)], r'✗ M3e '),
  ('VS-XM-11', [(MK, 'XAC_MINH_PHUT: 10,', 'XAC_MINH_PHUT: 11,', 1)], r'✗ M3f xác minh cách đây 10 phút \+'),
  ('VS-XM-9', [(MK, 'XAC_MINH_PHUT: 10,', 'XAC_MINH_PHUT: 9,', 1)], r'✗ M3f xác minh cách đây 10 phút −'),
  ('BV-XM-GIA-HAN', [(IX, 'kyTokenKhach(req.khach.id, { pv: phienSo(req.khach) })', 'kyTokenKhach(req.khach.id, { pv: phienSo(req.khach), xm: req.tokenKhach.xm })', 1)], r'✗ P2c '),
  # ── token 90 ngày, /toi ──
  ('VS-HAN-30', [(KA, "const HAN_TOKEN = '90d';", "const HAN_TOKEN = '30d';", 1)], r'✗ M4a '),
  ('BV-CO-MK-TOI', [(IX, ', co_mat_khau: coMatKhau(req.khach) }', ' }', 1)], r'✗ M5a '),
  # ── đổi PIN ──
  ('BV-PIN-CU', [(RM, '    let lanDau = true;\n', '    let lanDau = false;\n', 1)], r'✗ P1b '),
  ('BV-PIN-CU-KIEM', [(RM, '      const cu = await kiemPin(phone, b.pin_cu);\n      if (cu.loi) return traPin(res, cu);\n', '', 1)], r'✗ P1c pin_cu sai'),
  ('VS-PIN-DANG-SAU', [(RM, '      if (dang) return traPin(res, dang);\n', '', 1)], r'✗ P1f '),
  ('BV-PIN-CU-CHUA-CO', [(RM, 'else if (coGui(b.pin_cu) && laBam(req.khach.pin_code)) {', 'else if (coGui(b.pin_cu)) {', 1)], r'✗ P1g '),
  ('BV-XM-PIN', [(RM, '    if (vuaXacMinh(req.tokenKhach)) lanDau = false;\n', '    if (false) lanDau = false;\n', 1)], r'✗ P2a '),
  # ── quầy xoá mật khẩu ──
  ('BV-QUYEN-XOA', [(CU, "router.post('/phone/:phone/xoa-mat-khau', authenticate, checkPermission('xoa_pin_khach'), async", "router.post('/phone/:phone/xoa-mat-khau', authenticate, async", 1)], r'✗ Q1a nhân viên'),
  ('BV-PHIEN-XOA', [(MK, 'SET mat_khau_bam = NULL, phien_so = COALESCE(phien_so, 0) + 1, updated_at = ?', 'SET mat_khau_bam = NULL, updated_at = ?', 1)], r'✗ Q2a '),
  ('VS-XOA-KHONG-CO-MK', [(MK, "WHERE phone = ? AND COALESCE(mat_khau_bam, '') LIKE '$2%'`", "WHERE phone = ?`", 1)], r'✗ Q1d '),
  # ── không lộ băm ──
  ('BV-BOMAT', [(PK, "const COT_MAT = ['password', 'pin_code', 'mat_khau_bam'];", "const COT_MAT = ['password', 'pin_code'];", 1)], r'✗ M1f '),
  ('BV-DONTHU', [(DT, "'ma_bam', 'mat_khau_bam']", "'ma_bam']", 1)], r'✗ M1h '),
  ('BV-SAOLUU', [(BK, ", boCot: ['mat_khau_bam'] },", ' },', 1)], r'✗ M1j '),
  # ── nút quầy ──
  ('BV-NUT-XAC-NHAN', [(XJ, '    if (!window.confirm(', '    if (false && !window.confirm(', 1)], r'✗ G2 '),
  ('BV-NUT-QUYEN', [(KJ, "{kh.phone && hasPermission('xoa_pin_khach') && <XoaMatKhauApp", '{kh.phone && <XoaMatKhauApp', 1)], r'✗ G5 '),
  ('VS-NUT-DA-XOA', [(XJ, 'r.da_xoa ?', 'true ?', 1)], r'✗ G4 '),
]
BAI = 'thu_MATKHAU1.js'


def ban_sao(thay):
  """Chép server/ + client/src/ ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_matkhau1_')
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


def chay_bai(tmp):
  r = subprocess.run(['node', os.path.join(GOC, 'cong_cu', BAI), '--may-chu', os.path.join(tmp, 'server')], cwd=GOC, capture_output=True, text=True, timeout=400)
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
    return ten, 'LẠC', 'quá hạn 400 s'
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
  with ThreadPoolExecutor(max_workers=4) as ex:
    kq = list(ex.map(lambda d: chay(*d), lam))
  for t, tt, ly in kq: print(f'  {tt:5} {t:22} {ly}')
  bat = sum(1 for _, tt, _ in kq if tt == 'BẮT')
  print(f'\nĐỘT BIẾN MATKHAU-1: {bat}/{len(kq)} bị bắt')
  sys.exit(0 if bat == len(kq) else 1)
