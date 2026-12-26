#!/usr/bin/env python3
"""TIEN-THUA-2 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/TIEN-THUA-2/dot_bien.py [tên...]           (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/TIEN-THUA-2/dot_bien.py --liet-ke          (chỉ in danh sách)
    python3 viec/TIEN-THUA-2/dot_bien.py --help

Khuôn viec/LAM-TRON-1b/dot_bien.py: chép server/ + cong_cu/ + client/src ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink), thay chuỗi
(mỗi chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy bài thử TRONG bản sao (`node <tạm>/cong_cu/<bài>` — bài đọc server/ cạnh nó).
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG. Không đụng server/ thật, data/, Turso.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
TT, O, GC = 'server/utils/tienThoi.js', 'server/routes/orders.js', 'server/utils/giuCho.js'
NB, MB, SC = 'server/routes/kh/nhapMaBill.js', 'server/utils/maBill.js', 'server/routes/signup-codes.js'
HD, DS, TD = 'server/routes/hoaDon.js', 'server/utils/doiSoat.js', 'server/utils/tienDaTra.js'
HN, ST, MK = 'server/hoan/duLieu.js', 'server/routes/settings.js', 'server/utils/manKhach.js'
TTOAN = 'server/routes/thanh-toan.js'
QT, QH = 'client/src/pages/BanHang/tinh.js', 'client/src/utils/hoaDon.js'
QTT, QCD, LV = 'client/src/pages/BanHang/ThuTien.jsx', 'client/src/pages/CaiDat/TienThoi.jsx', 'server/utils/lichSuVi.js'
QBH = 'client/src/pages/BanHang/BanHangMoi.jsx'
QMT = 'client/src/pages/ManKhach/ManThu.jsx'
RP, QRP = 'server/routes/reports.js', 'client/src/pages/Reports.jsx'   # BC: A+B (chủ quán 25.12)
B = 'thu_TIENTHUA2.js'

CONG_THOI = "UPDATE pos_orders SET tien_thoi_trang_thai = 'da_nhan' WHERE id = ? AND tien_thoi_trang_thai = 'cho' AND status = 'completed'"
GHI_THOI = "      if (r.changes === 1) {\n        await ghiVi(tx, { phone, ten: null, loai: 'tien_thua', soTien: tienThoi,"
NHAP_HAN = "if (!conHanMaDon(donHan, dong.issued_at, ch.hanGio, getNow())) return loi(400, 'MA_HET_HAN'"

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗, bài)
DOT_BIEN = [
  # ── luật trần / có / áp (utils/tienThoi.js — MỘT chỗ cho cả máy chủ và PUT /settings) ──
  ('BV-TRAN', [(TT, '  if (x > tran) return loi(', '  if (false) return loi(', 1)], r'✗ (A4|T3) ', B),
  ('VS-TRAN-BANG', [(TT, '  if (x > tran) return loi(', '  if (x >= tran) return loi(', 1)], r'✗ (A4|T3) ', B),
  ('BV-KHONG-CO', [(TT, '  if (!(x > 0)) return loi(', '  if (false) return loi(', 1)], r'✗ (A4|T10) ', B),
  ('BV-KHONG-AP', [(TT, '  if (khongAp || !(phaiTra > 0)) return loi(', '  if (!(phaiTra > 0)) return loi(', 1)], r'✗ A4 ', B),
  ('VS-KHOANG', [(TT, 'const KHOANG = { tran: [1000, 200000], hanNgay: [1, 30] };', 'const KHOANG = { tran: [1000, 200001], hanNgay: [1, 30] };', 1)], r'✗ (A2|T16) ', B),
  ('VS-HAN-7', [(TT, '+ hanNgay * 86400e3)', '+ hanNgay * 86400e3 + 1000)', 1)], r'✗ (T4|T5b?|T16c) ', B),
  # ── tạo đơn (routes/orders.js) ──
  ('BV-KHONG-TRON', [(O, 'const tron = !coTienThoi && Number(cash_amount) > 0', 'const tron = Number(cash_amount) > 0', 1)], r'✗ T12b? ', B),
  # máy chủ tự tính trả lại: bỏ "= 0 khi bấm nút" → tin change_amount quầy gửi
  ('BV-TU-TINH', [(O, 'const tienTraLai = coTienThoi ? 0 : coKiemDua', 'const tienTraLai = coKiemDua', 1)], r'✗ T8 ', B),
  ('BV-VAO-VI', [(O, "if (tienThoi?.trangThai === 'vao_vi') {", 'if (false) {', 1)], r'✗ T1b? ', B),
  # ── chốt phiên (utils/giuCho.js, routes/thanh-toan.js) ──
  ('BV-GHI-DE-CO', [(GC, 'giu_tien_thoi: giuTienThoi };', 'giu_tien_thoi: giuTienThoi || JSON.parse(phien.than).giu_tien_thoi === true };', 1)], r'✗ T9 ', B),
  ('VS-DUA-MAC-DINH', [(GC, 'Number(them.khachDua ?? (giuTienThoi ? 0 : thu))', 'Number(them.khachDua ?? thu)', 1)], r'✗ T10 ', B),
  ('BV-MA-KHONG-KHOA', [(GC, ", 'TIEN_THOI_KHONG_CO', 'TIEN_THOI_VUOT_TRAN', 'TIEN_THOI_KHONG_AP'];", '];', 1)], r'✗ T3c ', B),
  ('BV-CONG-CHOT-TRON', [(TTOAN, "if (!giuTienThoi && p.cach === 'tien_mat'", "if (p.cach === 'tien_mat'", 1)], r'✗ K5d ', B),
  # ── nhập mã App (routes/kh/nhapMaBill.js) — cổng 'cho' + changes; T6c: khoá mã vẫn qua, chỉ cổng này chặn ──
  ('BV-CONG-NHAP', [(NB, CONG_THOI, CONG_THOI.replace(" AND tien_thoi_trang_thai = 'cho'", ''), 1)], r'✗ T6c ', B),
  ('VS-CHANGES', [(NB, GHI_THOI, GHI_THOI.replace('if (r.changes === 1) {', 'if (r) {'), 1)], r'✗ T6c ', B),
  # hạn theo đơn: bỏ → mã đơn bấm nút về 24 giờ (điểm lẫn tiền)
  ('VS-DIEM-7', [(NB, NHAP_HAN, NHAP_HAN.replace('conHanMaDon(donHan,', 'conHanMaDon(null,'), 1)], r'✗ (T5|T12c) ', B),
  ('VS-HAN-MA-DON', [(MB, 'const hetHanMaDon = (don, issuedAt, hanGio) => don?.tien_thoi_het_han || hetHanMa(issuedAt, hanGio);',
                      'const hetHanMaDon = (don, issuedAt, hanGio) => hetHanMa(issuedAt, hanGio);', 1)], r'✗ (T5|T11|T12c) ', B),
  # ── bill máy chủ (routes/hoaDon.js) ──
  ('BV-BILL-TIEN-THOI', [(HD, '...(tienThoi > 0 ? { tien_thoi: tienThoi } : {}) };', '};', 1)], r'✗ T11 ', B),
  # ── két / Đối soát (utils/doiSoat.js) ──
  ('BV-KET', [(DS, "o.cash_amount + COALESCE(o.lam_tron, 0) + COALESCE(o.tien_thoi, 0)' : 'o.transfer_amount'", "o.cash_amount + COALESCE(o.lam_tron, 0)' : 'o.transfer_amount'", 1)],   # chat ghép 25.12: neo theo cauDongTienSo (công thức két chung SUA-TIEN-1)
   r'✗ T7 ', B),
  ('VS-DS-CHO-HET', [(DS, 'AND tien_thoi_het_han >= ?) AS tt_cho', 'AND tien_thoi_het_han > ?) AS tt_cho', 1),
                     (DS, 'AND tien_thoi_het_han < ?) AS tt_het', 'AND tien_thoi_het_han <= ?) AS tt_het', 1)], r'✗ T5d ', B),
  # ── huỷ / đơn thử / hoàn (orders.js huyTienLe, utils/tienDaTra.js, hoan/duLieu.js) ──
  ('BV-HUY-THOI', [(O, "  { cot: 'tien_thoi', tt: 'tien_thoi_trang_thai', loaiVi: 'tien_thua', chu: 'tiền trả lại' },\n", '', 1)], r'✗ T13', B),
  ('BV-HOAN-THOI', [(TD, ' + (tt > 0 && !ttVaoVi ? tt : 0);', ';', 1)], r'✗ (T13|T14) ', B),
  ('BV-HOAN-DUYET', [(HN, "if (o.tien_le_trang_thai === 'cho' || o.tien_thoi_trang_thai === 'cho') await", "if (o.tien_le_trang_thai === 'cho') await", 1)], r'✗ T14 ', B),
  # ── Cài đặt: chỉ chủ quán (routes/settings.js) ──
  ('BV-CHI-CHU', [(ST, 'if (khoaTienThoi.length && !duocLam(req.user, CHI_CHU)) {', 'if (false) {', 1)], r'✗ T16 ', B),
  ('BV-CAI-DAT-KHOANG', [(ST, 'if (khoaTienThoi.some((key) => !hopLeTienThoi(key, settings[key]))) {', 'if (false) {', 1)], r'✗ T16 ', B),
  # ── màn khách "Cảm ơn" (utils/manKhach.js) ──
  ('BV-CAM-ON', [(MK, "if (o.tien_thoi_trang_thai === 'vao_vi') c.tien_thoi_vao_tk = Number(o.tien_thoi || 0);", '', 1)], r'✗ T17 ', B),
  # ── quầy (client/src) ──
  ('VS-NUT-TRAN', [(QT, 'x <= so(tran)', 'x < so(tran)', 1)], r'✗ A6 ', B),
  ('BV-SO-DU-THOI', [(QT, "const traLaiVaoVi = dong.tien_thoi_trang_thai === 'vao_vi' ? Number(dong.tien_thoi || 0) : 0;", 'const traLaiVaoVi = 0;', 1)], r'✗ A7 ', B),
  # ── soát vòng 1 ──
  # không sinh được mã → rollback cả đơn (tiền khách không thiếu chìa khoá)
  ('BV-ROLLBACK-MA', [(O, "        if (!signupCode) throw new Error('TIEN-THUA-2: không sinh được mã bill cho tiền trả lại chờ nhận');\n", '', 1)], r'✗ T4b ', B),
  # cửa cũ /nhan-diem theo hạn của đơn
  ('VS-HAN-NHAN-DIEM', [(SC, 'if (!conHanMaDon(donHan, dong.issued_at, ch.hanGio, getNow())) {', 'if (!conHanMaDon(null, dong.issued_at, ch.hanGio, getNow())) {', 1)],
   r'✗ T12e ', B),
  # chữ ví App (utils/lichSuVi.js)
  ('BV-VI-CHU', [(LV, "if (t.type === 'tien_thua' && Number(t.tien_thoi) > 0) {", 'if (false) {', 1)], r'✗ T18 ', B),
  # Đối soát khép kín: dòng đã đóng bỏ trạng thái 'huy'
  ('VS-DS-DONG', [(DS, "WHERE (tien_thoi_trang_thai = 'huy' OR", "WHERE (tien_thoi_trang_thai = 'x' OR", 1)], r'✗ T7c ', B),
  # dòng đơn thử của Đối soát (doiSoat.js — tiền mặt ghi trên đơn thử)
  ('BV-DON-THU-TM', [(DS, 'SUM(cash_amount + COALESCE(lam_tron, 0) + COALESCE(tien_thoi, 0)), 0) AS tien_mat', 'SUM(cash_amount + COALESCE(lam_tron, 0)), 0) AS tien_mat', 1)],
   r'✗ T13f ', B),
  # quầy: chữ "tiền trả lại" + thẻ Cài đặt chép đúng khoảng máy chủ
  ('VS-CHU-THOI', [(QTT, '`Không đủ tiền trả lại · khách để lại', '`Không đủ tiền thối · khách để lại', 1)], r'✗ A9 ', B),
  ('VS-THE-KHOANG', [(QCD, 'const KHOANG_TIEN_THOI = { tran: [1000, 200000]', 'const KHOANG_TIEN_THOI = { tran: [1000, 100000]', 1)], r'✗ A8 ', B),
  # ── soát vòng 2 ──
  # quầy: nhánh PIN sai dựng lại hỏi PIN mất cờ (lỗi cũ đưa trở lại)
  ('VS-PIN-CO', [(QBH, "hoiPinMoi(h, { cach, khachDua, giuTienThoi, i: 0, da: {}, kieu: 'nhap', loi: 'PIN không đúng",
                  "hoiPinMoi(h, { cach, khachDua, i: 0, da: {}, kieu: 'nhap', loi: 'PIN không đúng", 1)], r'✗ A10 ', B),
  # huỷ đơn khách lẻ đã nhận qua mã: X không được trả tiền mặt lần nữa
  ('VS-HUY-DA-NHAN', [(TD, "const ttVaoVi = ['vao_vi', 'da_nhan'].includes(order.tien_thoi_trang_thai);",
                       "const ttVaoVi = ['vao_vi'].includes(order.tien_thoi_trang_thai);", 1)], r'✗ T13g ', B),
  # chỗ nối orders.js: đơn gift / nạp không áp tiền trả lại
  ('BV-KHONG-AP-NOI', [(O, 'khongAp: donKhongLamTron({ goi_nap_id, gift_card }) || Number(transfer_amount) > 0 });',
                        'khongAp: Number(transfer_amount) > 0 });', 1)], r'✗ T10d ', B),
  # màn Cảm ơn: số đã nhận = tiền mặt chính xác của đơn bấm nút (không số tròn của phiên)
  ('VS-CAM-ON-SO', [(MK, 'if (o.tien_thoi_trang_thai) c.so_tien = Number(o.cash_amount || 0);\n', '', 1)], r'✗ T17b ', B),
  # ── vòng tiếp sau ghép main MANKHACH-3 (24.12 tối): chỗ ghép dungCamOn (G1–G3), màn Cảm ơn thật (U1–U3), cờ đi trọn chuỗi (A10b — soát v3 lỗi 1) ──
  ('VS-GHEP-TV-TRUOC', [(MK, '  if (o.tien_thoi_trang_thai) c.so_tien = Number(o.cash_amount || 0);\n',
                         '  if (o.customer_phone) return c;\n  if (o.tien_thoi_trang_thai) c.so_tien = Number(o.cash_amount || 0);\n', 1)], r'✗ G1 ', B),
  ('VS-GHEP-MAT-DIEM', [(MK, "c.tien_thoi_vao_tk = Number(o.tien_thoi || 0);", "{ c.tien_thoi_vao_tk = Number(o.tien_thoi || 0); return c; }", 1)], r'✗ G1 ', B),
  ('VS-GHEP-LO-MA', [(MK, '  if (thua) return Object.assign(c, {', '  if (thua) Object.assign(c, {', 1)], r'✗ G2 ', B),
  ('BV-GHEP-CO', [(MK, ', ...(m?.tien_thoi > 0 ? { tien_thua_tra_lai: true } : {})', '', 1)], r'✗ G2 ', B),
  ('VS-GHEP-KHONG-MA', [(MK, '  if (thua) return Object.assign(c, {', '  if (thua || true) return Object.assign(c, {', 1)], r'✗ G3 ', B),
  ('BV-MK-VAO-TK', [(QMT, "      {c.tien_thoi_vao_tk > 0 && <div className=\"mk-vua\">{`Tiền trả lại ${vnd(c.tien_thoi_vao_tk)} đã vào tài khoản`}</div>}\n", '', 1)], r'✗ U1 ', B),
  ('VS-MK-CHU-THUA', [(QMT, "c.tien_thua_tra_lai ? 'Tiền trả lại' : 'Tiền thừa'", "'Tiền thừa'", 1)], r'✗ U2 ', B),
  ('VS-MK-CHU-LUON', [(QMT, "c.tien_thua_tra_lai ? 'Tiền trả lại' : 'Tiền thừa'", "'Tiền trả lại'", 1)], r'✗ U3 ', B),
  ('VS-MK-TRA-LAI-0', [(QMT, 'const traLaiDeLai = c.tien_thoi_vao_tk > 0 || c.tien_thua_tra_lai === true;', 'const traLaiDeLai = false;', 1)], r'✗ U[12] ', B),
  ('VS-MK-AN-TRA-LAI', [(QMT, 'const traLaiDeLai = c.tien_thoi_vao_tk > 0 || c.tien_thua_tra_lai === true;', 'const traLaiDeLai = true;', 1)], r'✗ U3 ', B),
  ('VS-CO-SAU-PIN', [(QBH, 'giuTienThoi: hoiPin.giuTienThoi === true, pin: da.khach', 'pin: da.khach', 1)], r'✗ A10b ', B),
  ('VS-CO-KHONG-PIN', [(QBH, '    chayPhien({ cach, khachDua, giuTienThoi });', '    chayPhien({ cach, khachDua });', 1)], r'✗ A10b ', B),
  ('BV-CO-CHOT', [(QBH, ', ...(giuTienThoi ? { giu_tien_thoi: true } : {}) }', ' }', 1)], r'✗ A10b ', B),
  ('VS-PIN-FALSE', [(QBH, "hoiPinMoi(h, { cach, khachDua, giuTienThoi, i: 0, da: {}, kieu: 'nhap', loi: 'PIN không đúng",
                     "hoiPinMoi(h, { cach, khachDua, giuTienThoi: false, i: 0, da: {}, kieu: 'nhap', loi: 'PIN không đúng", 1)], r'✗ A10b ', B),
  ('BV-CO-NUT', [(QTT, "onThu({ cach: 'tien_mat', khachDua: dua, giuTienThoi: true });", "onThu({ cach: 'tien_mat', khachDua: dua });", 1)], r'✗ A10b ', B),
  # ── Báo cáo › Hàng ngày: ô Tiền mặt = két (chủ quán "BC: A+B" 25.12) ──
  ('BV-BC-CASH', [(RP, "['cash', 'cash_amount + COALESCE(lam_tron, 0) + COALESCE(tien_thoi, 0)'],", "['cash', 'cash_amount + COALESCE(lam_tron, 0)'],", 1)],
   r'✗ BC1 ', B),
  ('VS-BC-DOANH-THU', [(RP, "THEN total ELSE 0 END) as total_revenue,", "THEN total + COALESCE(tien_thoi, 0) ELSE 0 END) as total_revenue,", 2)], r'✗ BC2 ', B),
  ('BV-BC-COT', [(RP, "  ['tien_thoi', 'COALESCE(tien_thoi, 0)'],\n", "", 1)], r'✗ BC2 ', B),
  ('BV-BC-DONG-TACH', [(QRP, "{deLai > 0 && <div className=\"text-muted\" style={{ fontSize: '0.8rem' }}>+ {formatPrice(deLai)} khách để lại tiền thối</div>}", "", 1)],
   r'✗ UI1 ', B),
  ('VS-BC-BAN-HANG', [(QRP, "gồm {formatPrice(so('cash') - deLai)} bán hàng", "gồm {formatPrice(so('cash'))} bán hàng", 1)], r'✗ UI1 ', B),
  ('VS-BC-LUON-TACH', [(QRP, "{deLai > 0 && <div", "{deLai >= 0 && <div", 2)], r'✗ UI2 ', B),
  ('VS-BC-CONG-THUC-CU', [(QRP, "{deLai > 0 ? '(Tiền mặt − tiền thối khách để lại)' : 'Tiền mặt'}", "Tiền mặt", 1)], r'✗ UI1 ', B),
  # soát vòng này (nghi ngờ 2): ngày không để lại mà màn thêm chữ lạ — UI2 cũ ("không chứa 'khách để lại'") để SỐNG; UI2 so BẰNG chuỗi gốc phải BẮT
  ('VS-BC-CHU-LA-K5', [(QRP, "{deLai > 0 && <div className=\"text-muted\" style={{ fontSize: '0.8rem' }}>+ {formatPrice(deLai)} khách để lại tiền thối</div>}",
    "<div className=\"text-muted\" style={{ fontSize: '0.8rem' }}>{deLai > 0 ? '+ ' + formatPrice(deLai) + ' khách để lại tiền thối' : '· để lại 0'}</div>", 1)], r'✗ UI2 ', B),
]


def ban_sao(thay):
  """Chép server/ + cong_cu/ + client/src ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_tienthua2_')
  shutil.copytree(os.path.join(GOC, 'server'), os.path.join(tmp, 'server'), ignore=shutil.ignore_patterns('node_modules'))
  shutil.copytree(os.path.join(GOC, 'cong_cu'), os.path.join(tmp, 'cong_cu'), ignore=shutil.ignore_patterns('node_modules'))
  os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules'))
  shutil.copytree(os.path.join(GOC, 'client', 'src'), os.path.join(tmp, 'client', 'src'))
  shutil.copy(os.path.join(GOC, 'client', 'package.json'), os.path.join(tmp, 'client', 'package.json'))   # ES module cho tinh.js / hoaDon.js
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
    hong = [l.strip() for l in ra.splitlines() if l.strip().startswith('✗')]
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
