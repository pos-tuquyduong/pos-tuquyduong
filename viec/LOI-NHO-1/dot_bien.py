#!/usr/bin/env python3
"""LOI-NHO-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/LOI-NHO-1/dot_bien.py [tên...]           (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/LOI-NHO-1/dot_bien.py --liet-ke          (chỉ in danh sách)

Khuôn viec/DIEM-HESO-3/dot_bien.py: chép server/ + cong_cu/ + client/src ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink), thay chuỗi
(mỗi chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy bài thử TRONG bản sao (`node <tạm>/cong_cu/<bài>` — bài đọc server/ + client/src cạnh nó).
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG. Không đụng server/ thật, data/, Turso.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
MG, HD, IP, BH = 'client/src/pages/ManKhach/MaGhep.jsx', 'client/src/utils/hoaDon.js', 'client/src/components/InvoicePreview.jsx', 'client/src/pages/BanHang/BanHangMoi.jsx'
OD, RP, RJ, TK = 'server/routes/orders.js', 'server/routes/reports.js', 'client/src/pages/Reports.jsx', 'client/src/components/TangKhach.jsx'
OJ, AP, VK = 'client/src/pages/Orders.jsx', 'client/src/utils/api.js', 'client/src/components/ViKhach.jsx'
B = 'thu_LOINHO1.js'

NHIP = 'const h = setInterval(() => { if (Date.now() > choDen) setChoDen(0); else lamMoi(); }, NHIP_CHO_GHEP_MS);'
CHO = 'const choGhep = choDen > 0 && (mo || soMay === 0);'
THAN = 'if (Date.now() > choDen) setChoDen(0); else lamMoi();'
MO_HAN = 'useEffect(() => { if (mo) setChoDen(Date.now() + CHO_GHEP_MS); }, [mo, moKhi]);'
DOC_TRAN = 'setTran(Number.isInteger(r.tran_diem) ? r.tran_diem : null);'
VUOT = "const vuotTran = nhap.kieu === 'diem' && tran != null && Number(nhap.so_diem) > tran;"
RW, DM, WL = 'server/routes/rewards.js', 'server/routes/damages.js', 'server/routes/wallets.js'
ND, HK = 'server/utils/nhanDiem.js', 'HOP_DONG_API_KH.md'   # Câu hỏi 1 duyệt 22.12
C871 = 'error: "Đang Giờ vàng — chỉ dùng được voucher/giảm giá kiểu TIỀN, không dùng kiểu %.",'
C1638 = '["VOUCHER_PHAN_TRAM_FLASH", "Đang Giờ vàng — chỉ dùng được voucher giảm tiền, không dùng voucher %"]'
CDIEM = "loi(400, 'DON_FLASH_KHONG_DIEM', 'Đơn có giảm Giờ vàng không được cộng điểm.')"
DQ, CU, DA, TB = 'client/src/components/DoiQua.jsx', 'client/src/pages/Customers.jsx', 'server/utils/donApp.js', 'cong_cu/thu_LOINHO1.js'   # soát vòng 2
SO_DIEM = "const soDiem = (n) => dinhDangSo(n).replace('−', '-');"
SACH = "const sach = (s) => s.replace(/(^|[\\s;,{}()=[])\\/\\*[\\s\\S]*?\\*\\//g, (m, truoc) => truoc + m.slice(truoc.length).replace(/[^\\n]/g, ''))\n  .replace(/^\\s*\\/\\/.*$/gm, '').replace(/(^|[ \\t;,{}()])\\/\\/.*$/gm, '$1');"
SACH_CU = "const sach = (s) => s.replace(/\\/\\*[\\s\\S]*?\\*\\//g, '').replace(/^\\s*\\/\\/.*$/gm, '').replace(/(^|[ \\t;,{}()])\\/\\/.*$/gm, '$1');"
V2 = 'thu_VOUCHER2.js'

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗, bài)
DOT_BIEN = [
  # ── A · MaGhep.jsx: nhịp chờ ghép ──
  ('BV-A-NHIP', [(MG, NHIP, 'const h = 0;', 1)], r'✗ A1 ', B),                                          # bỏ nhịp hỏi mau
  ('VS-A-NHIP-CHAM', [(MG, 'const NHIP_CHO_GHEP_MS = 4000;', 'const NHIP_CHO_GHEP_MS = 6000;', 1)], r'✗ (A1|A10) ', B),   # nhịp > 5 s
  ('VS-A-CHI-KHI-MO', [(MG, CHO, 'const choGhep = choDen > 0 && mo;', 1)], r'✗ (A2|A6) ', B),          # đóng khung là thôi hỏi
  ('BV-A-MO-HAN', [(MG, MO_HAN, '', 1)], r'✗ (A1|A10|A11) ', B),   # mở khung (nút / menu Thêm) không đặt hạn
  ('VS-A-MO-HAN-MENU', [(MG, MO_HAN, 'useEffect(() => { if (mo && !moKhi) setChoDen(Date.now() + CHO_GHEP_MS); }, [mo, moKhi]);', 1)], r'✗ A10 ', B),   # quên đường menu Thêm
  ('VS-A-BO-SO-MAY', [(MG, CHO, 'const choGhep = choDen > 0;', 1)], r'✗ A5 ', B),                      # đã ghép vẫn hỏi mau sau khi đóng
  ('VS-A-LUON-HOI', [(MG, CHO, 'const choGhep = true;', 1)], r'✗ A5 ', B),   # bỏ cổng: thân nhịp vẫn thôi khi choDen = 0 (A4/A7 không thấy) — đã ghép mà đóng khung thì hỏi mau (A5)
  ('VS-A-HOI-MAI', [(MG, CHO, 'const choGhep = true;', 1), (MG, THAN, 'lamMoi();', 1)], r'✗ (A4|A7) ', B),   # hỏi mau mọi lúc
  ('VS-A-KHONG-HAN', [(MG, THAN, 'lamMoi();', 1)], r'✗ (A6|A11) ', B),   # không thôi sau hạn mã
  ('VS-A-MO-VO-HAN', [(MG, CHO, 'const choGhep = mo || (choDen > 0 && soMay === 0);', 1)], r'✗ A11 ', B),   # khung để mở → hỏi mau mãi (bản vòng 0)
  ('VS-A-HAN-NGAN', [(MG, 'const CHO_GHEP_MS = 10 * 60 * 1000;', 'const CHO_GHEP_MS = 10 * 1000;', 1)], r'✗ A2 ', B),
  ('BV-A-DON', [(MG, 'return () => clearInterval(h);\n  }, [choGhep', 'return undefined;\n  }, [choGhep', 1)], r'✗ (A3|A3b) ', B),   # rò setInterval
  # ── B · chữ "Giờ vàng" ──
  ('BV-B-MAC-DINH', [(HD, "giam_flash: 'Giảm Giờ vàng', giam_ma:", "giam_flash: 'Giảm Flash sale', giam_ma:", 1)], r'✗ (B1|B2) ', B),
  ('BV-B-DOC-CU', [(HD, '    if (v === CHU_MAC_DINH_CU[k]) v = CHU_MAC_DINH[k];\n', '', 1)], r'✗ B5 ', B),
  ('VS-B-DOC-RONG', [(HD, 'if (v === CHU_MAC_DINH_CU[k]) v = CHU_MAC_DINH[k];', 'if (CHU_MAC_DINH_CU[k] && /flash/i.test(v)) v = CHU_MAC_DINH[k];', 1)], r'✗ B6 ', B),   # đè chữ chủ quán gõ
  ('BV-B-NHAN', [(HD, "['giam_flash', 'Dòng giảm Giờ vàng']", "['giam_flash', 'Dòng giảm Flash']", 1)], r'✗ (B3|B4) ', B),
  ('BV-B-MAU', [(HD, "nhan: 'Đơn Giờ vàng'", "nhan: 'Đơn Flash'", 1)], r'✗ (B3|B4) ', B),
  ('BV-B-XEM-TRUOC', [(IP, '>⚡ Giờ vàng</div>', '>⚡ Flash</div>', 1)], r'✗ B4 ', B),
  ('BV-B-GIO', [(BH, '<span>Giảm Giờ vàng</span>', '<span>Giảm Flash</span>', 1)], r'✗ B4 ', B),
  ('BV-B-JSX', [(BH, '<span>Giảm Giờ vàng</span>', '<span>Giảm Flash {1}</span>', 1)], r'✗ B4 ', B),   # chữ JSX cạnh biểu thức (soát vòng 1)
  ('BV-B-LOI-QUAY', [(OD, "' — đang áp dụng Giờ vàng, vui lòng", "' — đang áp dụng Flash sale, vui lòng", 1)], r'✗ B7 ', B),
  # ── B (Câu hỏi 1 duyệt 22.12) · ba câu máy chủ + hợp đồng v66 ──
  ('BV-B-CAU-871', [(OD, C871, C871.replace('Đang Giờ vàng', 'Đang flash sale'), 1)], r'✗ B9 ', B),
  ('BV-B-CAU-1638', [(OD, C1638, C1638.replace('Đang Giờ vàng', 'Đang flash sale'), 1)], r'✗ B9 ', B),
  ('BV-B-CAU-DIEM', [(ND, CDIEM, CDIEM.replace('Giờ vàng', 'Flash sale'), 1)], r'✗ B13 ', B),
  ('VS-B-DOI-MA-VOUCHER', [(OD, C1638, C1638.replace('VOUCHER_PHAN_TRAM_FLASH', 'VOUCHER_PHAN_TRAM_GIO_VANG'), 1)], r'✗ B10 ', B),   # đổi mã nội bộ — Cấm
  ('VS-B-DOI-MA-DIEM', [(ND, CDIEM, CDIEM.replace('DON_FLASH_KHONG_DIEM', 'DON_GIO_VANG_KHONG_DIEM'), 1)], r'✗ B13 ', B),   # đổi mã nội bộ — Cấm
  ('VS-B-871-MAT-VOUCHER', [(OD, C871, C871.replace('voucher/giảm giá', 'giảm giá'), 1)], r'✗ B12 ', B),   # App mất lời ngắn đúng loại (donApp LY_DO_NGAN)
  ('BV-B-HOP-DONG-CAU', [(HK, '`DON_FLASH_KHONG_DIEM` "Đơn có giảm Giờ vàng không', '`DON_FLASH_KHONG_DIEM` "Đơn có giảm Flash sale không', 1)], r'✗ B11 ', B),
  ('VS-B-PHIEN-BAN-MOT-CHO', [(HK, 'PHIEN_BAN: 66\n', 'PHIEN_BAN: 65\n', 1)], r'✗ B11 ', B),   # tăng khối máy đọc, quên dòng đầu
  ('VS-B-NHAT-KY', [(HK, '- v66 · 22.12.2026 · LOI-NHO-1', '- v66 · 22.12.2026 · DOI-CHU', 1)], r'✗ B11 ', B),
  # ── soát vòng 2 · App nhận NGUYÊN câu ~871 ở ma_giam_loi (báo giá thật) · lyDoNgan thật · hàm bỏ chú thích của bài ──
  ('BV-B-CAU-871-APP', [(OD, C871, C871.replace('Đang Giờ vàng', 'Đang flash sale'), 1)], r'✗ H3-GV ', V2),
  ('BV-B-XUAT-LYDO', [(DA, '  lyDoNgan,   // LOI-NHO-1', '  // LOI-NHO-1', 1)], r'✗ B12 ', B),
  ('VS-S-SACH-CU', [(TB, SACH, SACH_CU, 1)], r'✗ S1 ', B),   # hàm cũ nuốt chuỗi 'image/*' và đoạn code sau nó
  # ── C · một kiểu số tiền ──
  ('BV-C-ORDERS', [(OJ, 'const formatPrice = dinhDangTien;', "const formatPrice = (p) => (p || 0).toLocaleString() + 'đ';", 1)], r'✗ (C1|C3) ', B),
  ('VS-C-HAM-RIENG', [(OJ, 'const formatPrice = dinhDangTien;', "const formatPrice = (p) => (p || 0).toLocaleString('vi-VN') + 'đ';", 1)], r'✗ C3 ', B),   # đúng chữ nhưng hàm thứ hai
  ('BV-C-API', [(AP, '` Số dư: ${dinhDangTien(soDu)}.`', '` Số dư: ${Number(soDu).toLocaleString()}đ.`', 1)], r'✗ (C1|C3) ', B),
  # ── C (soát vòng 2) · số điểm qua dinhDangSo ──
  ('BV-C-DIEM-DOIQUA', [(DQ, '{dinhDangSo(q.diem)} điểm</span>', '{q.diem} điểm</span>', 1)], r'✗ C5 ', B),
  ('VS-C-DIEM-MAY', [(DQ, 'khách có {dinhDangSo(ds.diem)} điểm', 'khách có {Number(ds.diem).toLocaleString()} điểm', 1)], r'✗ C1 ', B),   # theo ngôn ngữ máy
  ('BV-C-DIEM-KHACH', [(CU, '{dinhDangSo(kh.points)}</b>', '{kh.points || 0}</b>', 1)], r'✗ C6 ', B),
  ('BV-C-DIEM-BILL', [(HD, SO_DIEM, 'const soDiem = (n) => String(Math.round(Number(n) || 0));', 1)], r'✗ C7 ', B),
  ('VS-C-DIEM-DAU-TRU', [(HD, SO_DIEM, 'const soDiem = (n) => dinhDangSo(n);', 1)], r'✗ C7 ', B),   # bill đổi dấu trừ "-" cũ sang "−"
  ('VS-C-DIEM-MA', [(HD, "diem: hd?.ma_nhan_diem?.diem == null ? '' : soDiem(hd.ma_nhan_diem.diem),", "diem: hd?.ma_nhan_diem?.diem ?? '',", 1)], r'✗ C7 ', B),
  # ── vòng sửa 4 (soát vòng 3) · Kho quà "Giá điểm" · import dinhDangSo ──
  ('BV-C-DIEM-KHOQUA', [('client/src/pages/Settings.jsx', '{dinhDangSo(r.points_cost)} điểm</td>', '{r.points_cost} đ</td>', 1)], r'✗ (C5|C8) ', B),
  ('VS-C-DIEM-KHOQUA-DON-VI', [('client/src/pages/Settings.jsx', '{dinhDangSo(r.points_cost)} điểm</td>', '{dinhDangSo(r.points_cost)} đ</td>', 1)], r'✗ (C5|C8) ', B),   # số có dấu chấm mà vẫn đơn vị tiền
  ('VS-C-SO-TU-VIET', [(DQ, "import { dinhDangSo } from '../utils/hoaDon';", "const dinhDangSo = (n) => String(n);", 1)], r'✗ C5b ', B),   # hàm cùng tên tự viết = marker suông
  ('BV-C-VI-NHAP', [(VK, '`= ${tien(parseInt(nhap.amount || 0))}`', '`= ${parseInt(nhap.amount || 0).toLocaleString()}đ`', 1)], r'✗ (C1|C3) ', B),
  ('BV-C-MAY-CHU', [(DM, "finalRefund.toLocaleString('vi-VN')}đ vào số dư khách", "finalRefund.toLocaleString()}đ vào số dư khách", 1)], r'✗ C4 ', B),
  ('VS-C-MAY-CHU-MAY', [(WL, "r.khaDung.toLocaleString('vi-VN')", 'r.khaDung.toLocaleString(undefined)', 1)], r'✗ C4 ', B),   # ngôn ngữ theo máy
  # ── D · đơn vị món ──
  ('BV-D-UNIT', [(RP, '        MIN(oi.unit) as unit,', '', 1)], r'✗ D1 ', B),
  ('VS-D-UNIT-CUNG', [(RP, '        MIN(oi.unit) as unit,', "        'ly' as unit,", 1)], r'✗ D1 ', B),   # đơn vị viết cứng
  ('VS-D-TUI-MAC-DINH', [(RJ, "{p.unit || 'phần'}", "{p.unit || 'túi'}", 1)], r'✗ (D2|D3) ', B),
  ('BV-D-GOI', [(RJ, '{pkgStats.con} phần</div>', '{pkgStats.con} túi</div>', 1)], r'✗ D2 ', B),
  # ── E · trần tặng điểm ──
  ('BV-E-DOC', [(TK, DOC_TRAN, '', 1)], r'✗ (E1|E5) ', B),
  ('VS-E-TRAN-CUNG', [(TK, DOC_TRAN, 'setTran(50);', 1)], r'✗ E7 ', B),   # trần viết cứng, không theo Cài đặt
  ('BV-E-MAY-CHU', [(RW, ',\n      tran_diem: await tranTang({ queryOne })', '', 1)], r'✗ E8 ', B),
  ('VS-E-VI-TU-RIENG', [(RW, 'tran_diem: await tranTang({ queryOne })', "tran_diem: Number((await queryOne(\"SELECT value FROM pos_settings WHERE key = 'tang_tay_diem_toi_da'\"))?.value) || 100", 1)], r'✗ E8 ', B),   # vị từ thứ hai
  ('BV-E-KHOA-NUT', [(TK, 'disabled={dang || !cach || vuotTran}>', 'disabled={dang || !cach}>', 1)], r'✗ (E1|E5) ', B),
  ('BV-E-GUI', [(TK, '    if (vuotTran) return;\n', '', 1)], r'✗ (E1|E5) ', B),   # Enter vẫn mở PIN / gửi duyệt
  ('BV-E-CHU', [(TK, '<LoiO loi={vuotTran && `Mỗi lần tặng tối đa ${dinhDangSo(tran)} điểm (Cài đặt › Điểm thưởng)`} />', '', 1)], r'✗ (E1|E5) ', B),
  ('VS-E-BANG-TRAN', [(TK, VUOT, "const vuotTran = nhap.kieu === 'diem' && tran != null && Number(nhap.so_diem) >= tran;", 1)], r'✗ E2 ', B),
  ('VS-E-VOUCHER', [(TK, VUOT, "const vuotTran = tran != null && Number(nhap.so_diem) > tran;", 1)], r'✗ E6 ', B),
  ('VS-E-DOC-LOI-KHOA', [(TK, "(e) => baoLoiTu('tải mẫu voucher', e));", "(e) => { setTran(0); baoLoiTu('tải mẫu voucher', e); });", 1)], r'✗ E3 ', B),   # đọc hỏng mà khoá oan
]


def ban_sao(thay):
  """Chép server/ + cong_cu/ + client/src + HOP_DONG_API_KH.md ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_loinho1_')
  shutil.copytree(os.path.join(GOC, 'server'), os.path.join(tmp, 'server'), ignore=shutil.ignore_patterns('node_modules'))
  shutil.copytree(os.path.join(GOC, 'cong_cu'), os.path.join(tmp, 'cong_cu'), ignore=shutil.ignore_patterns('node_modules'))
  os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules'))
  shutil.copytree(os.path.join(GOC, 'client', 'src'), os.path.join(tmp, 'client', 'src'))
  shutil.copy(os.path.join(GOC, 'HOP_DONG_API_KH.md'), os.path.join(tmp, 'HOP_DONG_API_KH.md'))   # B11 đọc hợp đồng cạnh cong_cu/
  shutil.copy(os.path.join(GOC, 'client', 'package.json'), os.path.join(tmp, 'client', 'package.json'))   # ES module cho hoaDon.js
  os.symlink(os.path.join(GOC, 'client', 'node_modules'), os.path.join(tmp, 'client', 'node_modules'))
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
    ids = ' '.join(dict.fromkeys(re.findall(r'✗ (\S+)', '\n'.join(hong))))   # in MỌI ca đỏ — bảng ghi đúng ca thật sự đỏ
    return (ten, 'BẮT', f'{khop[0][:90]} · đỏ: {ids}') if khop else (ten, 'LẠC', f'đỏ nhưng không khớp {mau}: ' + ' | '.join(h[:60] for h in hong[:3]))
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
