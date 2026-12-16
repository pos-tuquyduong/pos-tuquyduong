#!/usr/bin/env python3
"""KENH-1a — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/KENH-1/dot_bien.py [tên...]           (không tên = chạy hết; có ĐỐI CHỨNG trước cho từng bài)
    python3 viec/KENH-1/dot_bien.py --liet-ke          (chỉ in danh sách)
    python3 viec/KENH-1/dot_bien.py --help

Khuôn viec/HUY-1/dot_bien.py: chép server/ + cong_cu/ + client/src ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink), thay chuỗi (mỗi chuỗi phải khớp
ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy bài thử TRONG bản sao (`node <tạm>/cong_cu/<bài>` — bài đọc server/ cạnh nó).
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG. Không đụng server/ thật, data/, Turso.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
KD, KL, KT = 'server/kenh/duong.js', 'server/kenh/duLieu.js', 'server/kenh/tinh.js'
NC, O, H = 'server/nang_cap/089_ban_kenh.js', 'server/routes/orders.js', 'server/routes/hoaDon.js'
DM, DS, RP = 'server/routes/damages.js', 'server/utils/doiSoat.js', 'server/routes/reports.js'
BK, DT, DQ = 'server/routes/backup.js', 'server/utils/donThu.js', 'server/utils/donQuay.js'
B = 'thu_KENH1a.js'
QH, QI, QK, QG = 'client/src/utils/hoaDon.js', 'client/src/utils/inPhieu.js', 'client/src/pages/BanHang/kenh.js', 'client/src/pages/Orders/donGop.js'
B2 = 'thu_DONGOP1.js'
QY, QM = 'client/src/components/HopHuyDon.jsx', 'client/src/pages/QuanLy/menu.js'
HI, QDS = 'server/utils/hangDoiIn.js', 'client/src/components/DoiSoat.jsx'
QDF, QSS = 'client/src/components/doiSoatSan.js', 'client/src/components/SoSach.jsx'
QBH = 'client/src/pages/BanHang/BanHangMoi.jsx'
TAT = "if (!kenh || Number(kenh.bat) !== 1) return { huy: true, status: 400"
GIAM = 'if (giam > tien.tong_gia_kenh) {'
DS_LY_DO = 'docLyDoHuy(body, donSan ? { ...LY_DO_HUY, ...LY_DO_SAN_HUY } : LY_DO_HUY)'

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗, bài)
DOT_BIEN = [
  # ── mã sàn: UNIQUE trong câu ghi + chuẩn hoá ──
  ('BV-MA-TRUNG', [(NC, ',\n    UNIQUE (kenh_id, ma_san_chuan))`);', ')`);', 1)], r'✗ K15 ', B),
  ('VS-MA-KHONG-CHUAN', [(KL, '[orderId, kenh.id, maSan, maSanChuan, tenKhach', '[orderId, kenh.id, maSan, maSan, tenKhach', 1)], r'✗ K15 ', B),
  # ── kênh tắt ──
  ('BV-KENH-TAT', [(KD, TAT, 'if (false) return { huy: true, status: 400', 1)], r'✗ K2b ', B),
  ('VS-KENH-TAT-CHI-KIEM-TON-TAI', [(KD, TAT, 'if (!kenh) return { huy: true, status: 400', 1)], r'✗ K2b ', B),
  # ── sửa giá chỉ đơn sàn ──
  ('VS-GIA-SUA-AM', [(KD, "if (d.gia_sua !== undefined && !tinh.soNguyenKhongAm(d.gia_sua))", "if (d.gia_sua !== undefined && !Number.isInteger(d.gia_sua))", 1)],
   r'✗ K8c gia_sua −1 ', B),
  ('BV-GIA-SUA-BO-NGUOI', [(KL, 'total_price: giaSua * d.quantity, sua_gia_boi: nguoi });', 'total_price: giaSua * d.quantity, sua_gia_boi: null });', 1)], r'✗ K8 ', B),
  ('VS-QUAY-NHAN-GIA-SUA', [(O, 'const unitPrice = layTuGoi ? 0 : rieng ? rieng.gia : co.gia;', 'const unitPrice = layTuGoi ? 0 : rieng ? rieng.gia : (item.gia_sua ?? co.gia);', 1)],
   r'✗ K9 ', B),
  # ── danh sách trắng ──
  ('VS-KENH-TRANG-THEM-PHONE', [(KD, "const KHOA_THAN = ['kenh_id', 'ma_san',", "const KHOA_THAN = ['customer_phone', 'kenh_id', 'ma_san',", 1)],
   r'✗ K19 thân kèm customer_phone ', B),
  ('BV-KENH-KHONG-NHAN', [(KD, "if (la.length) return [400, 'KENH_KHONG_NHAN'", "if (false) return [400, 'KENH_KHONG_NHAN'", 1)], r'✗ K19 ', B),
  # ── giảm quán chịu ≤ tổng giá kênh ──
  ('VS-GIAM-LON-HON-TONG', [(KD, GIAM, 'if (giam >= tien.tong_gia_kenh) {', 1)], r'✗ K8d ', B),
  ('VS-GIAM-TONG-CONG-1', [(KD, GIAM, 'if (giam > tien.tong_gia_kenh + 1) {', 1)], r'✗ K8e giảm quán chịu 31\.001 ', B),
  ('BV-GIAM-QUAN', [(KD, GIAM, 'if (false) {', 1)], r'✗ K8e ', B),
  # ── phép tính ──
  ('VS-PHI-TREN-TONG-SAU-GIAM', [(KT, 'const phi = phanNghin(tongGiaKenh, phiPn);', 'const phi = phanNghin(tongGiaKenh - Number(giam), phiPn);', 1)], r'✗ K7c ', B),
  ('VS-LAM-TRON-XUONG', [(KT, 'Math.round((Number(giaQuay) * (1000 + Number(congPn)))', 'Math.floor((Number(giaQuay) * (1000 + Number(congPn)))', 1)], r'✗ K6 ', B),
  ('VS-SAN-TRA-0', [(KL, '[code, tenKhach || kenh.ten, tien.tong_gia_kenh, tien.tong, tien.tong, nguoi, now]', '[code, tenKhach || kenh.ten, tien.tong_gia_kenh, tien.tong, 0, nguoi, now]', 1)],
   r'✗ K7b ', B),
  ('BV-TRU-KHO', [(KL, 'await banHang.truKhoDon(tx, { orderId, items: dong, nguoi, luc: now })', '({})', 1)], r'✗ K21 ', B),
  # ── chủ quán + PIN + nhật ký ──
  ('VS-CHU-QUAN-CHO-QUAN-LY', [(KD, "const chiChuQuan = (req, res, next) => (req.user.role === 'owner' ? next()",
    "const chiChuQuan = (req, res, next) => (['owner', 'manager'].includes(req.user.role) ? next()", 1)], r'✗ K4 ', B),
  ('BV-PIN', [(KD, '  if (!pin.loi) return true;', '  return true;', 1)], r'✗ K4 ', B),
  ('VS-NHAT-KY-SAI-CUA', [(KD, "const nkKenh = (id) => ({ cua: 'kenh',", "const nkKenh = (id) => ({ cua: 'cai_dat',", 1)], r'✗ K5 ', B),
  # ── "Sàn huỷ" chỉ đơn sàn; đã pha / chưa pha ──
  ('VS-SAN-HUY-MOI-DON', [(O, DS_LY_DO, 'docLyDoHuy(body, { ...LY_DO_HUY, ...LY_DO_SAN_HUY })', 1)], r'✗ K12 ', B),
  ('VS-SAN-HUY-VAO-LY-DO-CHUNG', [(O, "const LY_DO_HUY = { pha_nham: 'Pha nhầm món',", "const LY_DO_HUY = { san_huy: 'Sàn huỷ', pha_nham: 'Pha nhầm món',", 1)], r'✗ K12b ', B),
  ('BV-SAN-HUY', [(O, DS_LY_DO, 'docLyDoHuy(body, LY_DO_HUY)', 1)], r'✗ K10 ', B),
  ('BV-SAN-HUY-TRA-KHO', [(O, 'if (donSan && !huyGiao) huyGiao = {', 'if (false) huyGiao = {', 1)], r'✗ K11 ', B),
  ('BV-XOA-DON-SAN', [(O, 'if (await kenhDuLieu.laDonKenh(tx, order.id)) {   // KENH-1a: đơn sàn là sổ', 'if (false) {   // KENH-1a: đơn sàn là sổ', 1)], r'✗ K36 ', B),
  ('BV-DEN-DON-SAN', [(DM, "if (await laDonKenh(tx, order.id)) return loi(400, 'Đơn sàn", "if (false) return loi(400, 'Đơn sàn", 1)], r'✗ K33 ', B),
  # ── chống bấm hai lần ──
  ('VS-MA-GUI-KHONG-BAT-BUOC', [(KD, "if (b.ma_gui === undefined || b.ma_gui === null) return [400, 'KHOA_GUI_SAI'", "if (false) return [400, 'KHOA_GUI_SAI'", 1)],
   r'✗ K18c ', B),
  ('BV-MA-GUI', [(KD, "await motLan({ ma: b.ma_gui, duong: 'kenh/don'", "await motLan({ ma: undefined, duong: 'kenh/don'", 1)], r'✗ K18 ', B),
  # ── hoá đơn ──
  ('VS-HD-THEO-PAYMENT-METHOD', [(H, 'const dk = await laDonKenh({ queryOne }, o.id);',
    "const dk = o.payment_method === 'san' ? { kenh_ten: 'X', tien_to: 'X', ma_san_chuan: '' } : await laDonKenh({ queryOne }, o.id);", 1)], r'✗ K24b ', B),
  ('VS-HD-DON-TIEN-MAT', [(H, "if (dk) return tong > 0 ? [{ loai: 'san'", "if (false) return tong > 0 ? [{ loai: 'san'", 1)], r'✗ K24a ', B),
  ('BV-KHOI-KENH', [(H, '    ...(dk ? { kenh: khoiKenh(dk, items) } : {}),\n', '', 1)], r'✗ K24 ', B),
  # ── báo cáo · Đối soát · sổ sách ──
  ('VS-DOI-SOAT-DEM-DON-HUY', [(DS, "JOIN pos_orders o ON o.id = dk.order_id JOIN pos_kenh k ON k.id = dk.kenh_id WHERE o.status = 'completed' AND DATE",
    "JOIN pos_orders o ON o.id = dk.order_id JOIN pos_kenh k ON k.id = dk.kenh_id WHERE DATE", 1)], r'✗ K13b ', B),
  ('BV-SO-SACH-SAN', [(DS, 'trong_do_san: so(ban[0].san),', 'trong_do_san: 0,', 1)], r'✗ K26b ', B),
  ('BV-BAO-CAO-SAN', [(RP, "SUM(CASE WHEN status = 'completed' THEN COALESCE(san_tra, 0) ELSE 0 END) as san_revenue", '0 as san_revenue', 1)], r'✗ K13 ', B),
  # ── sao lưu · dọn đơn thử · danh sách đơn ──
  ('BV-SAO-LUU-KHONG-KHOI-PHUC', [(BK, "  'pos_kenh', 'pos_gia_kenh', 'pos_don_kenh',   // KENH-1a", "  // KENH-1a", 1)], r'✗ K28a ', B),
  ('BV-DON-THU-KENH', [(DT, "  'pos_don_kenh',   // KENH-1a", "  // KENH-1a", 1)], r'✗ K28b ', B),
  ('BV-DON-KENH-KHONG-ID', [(NC, '    id INTEGER PRIMARY KEY AUTOINCREMENT,   -- cột id như mọi bảng theo đơn: dọn dữ liệu thử (donThu) gom dòng theo id\n    order_id INTEGER NOT NULL UNIQUE,',
    '    order_id INTEGER PRIMARY KEY,', 1)], r'✗ K28c ', B),
  ('BV-NGUON-SAN', [(DQ, "o.nguon = a ? 'app' : sk ? 'san' : 'quay';", "o.nguon = a ? 'app' : 'quay';", 1)], r'✗ K38 ', B),
  # ── quầy (client/src): bill túi · bill nội bộ · ô số · số hiển thị · thân gửi · lọc Sàn ──
  ('BV-BILL-TUI-TIEN', [(QH, 'if (kenh) dongTien.splice(0, dongTien.length,', 'if (false) dongTien.splice(0, dongTien.length,', 1)], r'✗ K24d ', B),
  ('VS-NOI-BO-CA-TO-KHACH', [(QH, 'noi_bo: laKhach ? null : dongNoiBo(kenh)', 'noi_bo: dongNoiBo(kenh)', 1)], r'✗ K24d ', B),
  ('BV-NHAN-NOI-BO', [(QH, 'nhan: kenh && !laKhach ? NHAN_NOI_BO :', 'nhan: false ? NHAN_NOI_BO :', 1)], r'✗ K24e ', B),
  ('VS-NHAN-NOI-BO-MOI-DON', [(QH, 'nhan: kenh && !laKhach ? NHAN_NOI_BO :', 'nhan: !laKhach ? NHAN_NOI_BO :', 1)], r'✗ K24f ', B),
  ('BV-O-SO-TEM', [(QI, 'ma: oSoDon(don) || rutGonMa(don.code),', 'ma: rutGonMa(don.code),', 1)], r'✗ K23c ', B),
  ('VS-PHI-SAU-GIAM-QUAY', [(QK, 'const phi = Math.round((tongKenh * ', 'const phi = Math.round(((tongKenh - (giam || 0)) * ', 1)], r'✗ K7e ', B),
  ('VS-THAN-GUI-GIA', [(QK, 'sx_product_id: d.sx_product_id, quantity: d.quantity,\n', 'sx_product_id: d.sx_product_id, quantity: d.quantity, unit_price: d.unit_price,\n', 1)], r'✗ K19c ', B),
  ('VS-QUAY-GOM-SAN', [(QG, "(loc === 'quay' && d.nguon !== 'app' && d.nguon !== 'san')", "(loc === 'quay' && d.nguon !== 'app')", 1)], r'✗ A9 ', B2),
  ('BV-CACH-TRA-SAN', [(QG, "d.nguon === 'san' && !laHuy(d) ? ", 'false ? ', 1)], r'✗ A9b ', B2),
  ('VS-HUY-SAN-KHONG-BAT-DO', [(QY, ' && (!laSan || !!doDaPha);', ';', 1)], r'✗ H9a ', 'thu_HUYLIEN1.js'),
  ('VS-SAN-HUY-CA-DON-QUAY', [(QY, 'const dsHien = laSan ? [LY_DO_SAN, ...dsLyDo] : dsLyDo;', 'const dsHien = [LY_DO_SAN, ...dsLyDo];', 1)], r'✗ H9c ', 'thu_HUYLIEN1.js'),
  ('BV-MENU-KENH', [(QM, "    { ten: 'Kênh bán', to: '/settings?the=kenh',", "    { ten: 'Kênh bán (bỏ)', to: '/settings?the=kenh',", 1)], r'✗ A3c ', 'thu_GONMENU1.js'),
  # ── vòng sửa 1 (soát độc lập): trạm in · màn Đối soát / Sổ sách · trần giá sửa · mã kênh sai · tờ In bảng giá · đơn quầy (K5) ──
  ('BV-TRAM-KENH', [(HI, '...(hoaDon.kenh ? { kenh: hoaDon.kenh } : {})', '', 1)], r'✗ K23d ', B),
  ('VS-TRAM-KENH-THIEU-MA', [(HI, '...(hoaDon.kenh ? { kenh: hoaDon.kenh } : {})', '...(hoaDon.kenh ? { kenh: { ten: hoaDon.kenh.ten } } : {})', 1)], r'✗ K23d ', B),
  ('BV-DOI-SOAT-SAN-MAN', [(QDS, '{dongDonSan(t.don_san).map((s) => <div key={s}>{s}</div>)}', '{null}', 1)], r'✗ K26d ', B),
  ('VS-DOI-SOAT-SAN-VE-LA-TONG', [(QDF, 'dự kiến về ${tien(d.du_kien_ve)}', 'dự kiến về ${tien(d.tong)}', 1)], r'✗ K26d ', B),
  ('BV-SO-SACH-SAN-MAN', [(QSS, '<Dong ten="Trong đó sàn thu hộ (trả sau)" so={vnd(kq.ban_hang.trong_do_san)} phu />', '', 1)], r'✗ K26e ', B),
  ('VS-GIA-SUA-KHONG-TRAN', [(KT, 'Number.isSafeInteger(x)', 'Number.isInteger(x)', 1)], r'✗ K8c gia_sua 1e21 ', B),
  ('VS-KENH-ID-LA-TAT', [(KD, "Number.isInteger(b.kenh_id)) return [400, 'KENH_SAI', 'Kênh không hợp lệ — chọn lại kênh']",
    "Number.isInteger(b.kenh_id)) return [400, 'KENH_TAT', 'Chọn kênh đang bật']", 1)], r'✗ K2d ', B),
  ('VS-BANG-GIA-KHONG-THOAT', [(QK, '<td style="padding:2mm 0">${thoat(p.name)}</td>', '<td style="padding:2mm 0">${p.name}</td>', 1)], r'✗ K6d ', B),
  ('BV-BANG-GIA-LOC', [(QK, '.filter((p) => kenh.bang_gia?.mon?.[p.id] != null)', '', 1)], r'✗ K6d ', B),
  ('VS-DON-QUAY-TAT-DIEM', [(O, "if (phone && finalPaymentStatus === 'paid' && !flashApplied) coDiem = !goiNap && !giftBan;",
    "if (false) coDiem = !goiNap && !giftBan;", 1)], r'✗ K30 ', B),
  # ── vòng sửa 2 (soát độc lập vòng 2): chốt màn kết thúc ở chip kênh · khoá UNIQUE mã sàn · nhánh vẽ màn Đối soát / Sổ sách ──
  ('BV-DOI-KENH-CHOT', [(QBH, '    if (xong && !daIn) return;\n    batDauDonMoi(); setKenhId(id);', '    batDauDonMoi(); setKenhId(id);', 1)], r'✗ K40 ', B),
  ('VS-DOI-KENH-CHOT-SAU', [(QBH, '    if (xong && !daIn) return;\n    batDauDonMoi(); setKenhId(id);', '    batDauDonMoi(); setKenhId(id);\n    if (xong && !daIn) return;', 1)], r'✗ K40 ', B),
  ('VS-MA-TRUNG-CHI-KIEM-TRUOC', [(NC, ',\n    UNIQUE (kenh_id, ma_san_chuan))`);', ')`);', 1),
    (KL, '  try {   // UNIQUE (kenh_id, ma_san_chuan)', '  if (await donCuaMaSan(tx, kenh.id, maSanChuan)) return { trung: true };\n  try {   // UNIQUE (kenh_id, ma_san_chuan)', 1)], r'✗ K17b ', B),
  ('VS-DOI-SOAT-SAN-AN-THE', [(QDS, '{dongDonSan(t?.don_san).length > 0 && (', '{false && dongDonSan(t?.don_san).length > 0 && (', 1)], r'✗ K26d ', B),
  ('VS-DOI-SOAT-SAN-LUON-HIEN', [(QDS, '{dongDonSan(t?.don_san).length > 0 && (', '{(dongDonSan(t?.don_san).length > 0 || true) && (', 1)], r'✗ K26d ', B),
  ('VS-SO-SACH-SAN-AN', [(QSS, '<Dong ten="Trong đó sàn thu hộ (trả sau)" so={vnd(kq.ban_hang.trong_do_san)} phu />',
    '{false && <Dong ten="Trong đó sàn thu hộ (trả sau)" so={vnd(kq.ban_hang.trong_do_san)} phu />}', 1)], r'✗ K26e ', B),
  ('VS-SO-SACH-SAN-SAI-SO', [(QSS, 'so={vnd(kq.ban_hang.trong_do_san)}', 'so={vnd(kq.ban_hang.tong_ban)}', 1)], r'✗ K26e ', B),
  # vòng sửa 4 (soát vòng 3: K40 dò chữ — chốt chết vẫn xanh): K40 chạy thật thân hàm
  ('VS-DOI-KENH-CHOT-CHET', [(QBH, '    if (xong && !daIn) return;\n    batDauDonMoi(); setKenhId(id);', '    if (false) { if (xong && !daIn) return; }\n    batDauDonMoi(); setKenhId(id);', 1)], r'✗ K40 ', B),
  ('VS-CHAM-MON-CHOT-CHET', [(QBH, '    if (xong) { if (!daIn) return; batDauDonMoi(); }        // chạm món', '    if (xong) { if (false && !daIn) return; batDauDonMoi(); }        // chạm món', 1)], r'✗ K40 ', B),
]


def ban_sao(thay):
  """Chép server/ + cong_cu/ ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_kenh1_')
  shutil.copytree(os.path.join(GOC, 'server'), os.path.join(tmp, 'server'), ignore=shutil.ignore_patterns('node_modules'))
  shutil.copytree(os.path.join(GOC, 'cong_cu'), os.path.join(tmp, 'cong_cu'), ignore=shutil.ignore_patterns('node_modules'))
  os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules'))
  # quầy: client/src + package.json (ES module) chép THẬT để đột biến quầy ghi trong bản sao; node_modules của client nối symlink (bài DONGOP1 dựng react)
  shutil.copytree(os.path.join(GOC, 'client', 'src'), os.path.join(tmp, 'client', 'src'))
  for f in ('package.json', 'eslint.config.js', 'index.html'):   # bài quầy đọc / chạy ESLint trên các file này
    shutil.copy(os.path.join(GOC, 'client', f), os.path.join(tmp, 'client', f))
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
    return (ten, 'BẮT', khop[0][:140]) if khop else (ten, 'LẠC', f'đỏ nhưng không khớp {mau}: ' + ' | '.join(h[:60] for h in hong[:3]))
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
