#!/usr/bin/env python3
"""LAM-TRON-1b — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/LAM-TRON-1b/dot_bien.py [tên...]           (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/LAM-TRON-1b/dot_bien.py --liet-ke          (chỉ in danh sách)
    python3 viec/LAM-TRON-1b/dot_bien.py --help

Khuôn viec/LAM-TRON-1/dot_bien.py: chép server/ + cong_cu/ + client/src ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink), thay chuỗi
(mỗi chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy bài thử TRONG bản sao (`node <tạm>/cong_cu/<bài>` — bài đọc server/ cạnh nó).
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG. Không đụng server/ thật, data/, Turso.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
MB, NB, SC = 'server/utils/maBill.js', 'server/routes/kh/nhapMaBill.js', 'server/routes/signup-codes.js'
O, HD, DS = 'server/routes/orders.js', 'server/routes/hoaDon.js', 'server/utils/doiSoat.js'
KI, MK, LS = 'server/routes/kh/index.js', 'server/utils/maKhach.js', 'server/utils/lichSuVi.js'
XT, DT, NC = 'server/utils/xoaTaiKhoan.js', 'server/utils/donThu.js', 'server/nang_cap/095_nhap_ma_bill.js'
BB = 'cong_cu/gia_lap/bat_bien.js'
QH, QIP = 'client/src/utils/hoaDon.js', 'client/src/components/InvoicePreview.jsx'
QST, QKH = 'client/src/pages/Settings.jsx', 'client/src/pages/Customers.jsx'
B = 'thu_LAMTRON1b.js'

CON_HAN = 'return !!het && msGio(bayGio) <= msGio(het);'
CHOT = "WHERE id = ? AND nhap_luc IS NULL\n      AND EXISTS (SELECT 1 FROM pos_orders WHERE id = ? AND status = 'completed')"
GHI_VI_THUA = "if (r.changes === 1) {\n        await ghiVi(tx, { phone, ten: null, loai: 'tien_thua'"
CAU_BILL = 'signup_loi: `Nhập mã trong App trước ${gioHetChu(m.het_han_luc)}`'
CHO_DS = "tien_le_trang_thai = 'cho' AND status = 'completed' AND DATE(created_at)"
BAO_XONG = 'baoXong(`Đã thêm khách ${formData.name || formData.phone}.`);'

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗, bài)
DOT_BIEN = [
  # ── mã 8 số: sinh · dạng · hạn (utils/maBill.js) ──
  ('VS-MA-MATH-RANDOM', [(MB, 'String(crypto.randomInt(0, 10 ** MA_BILL.do_dai))', 'String(Math.floor(Math.random() * 10 ** MA_BILL.do_dai))', 1)], r'✗ A3 ', B),
  ('VS-MA-KHONG-DEM-0', [(MB, ".padStart(MA_BILL.do_dai, '0')", '', 1)], r'✗ A2 ', B),
  ('VS-CHUAN-MA-GIU-GACH', [(MB, r".replace(/[\s-]/g, '')", r".replace(/\s/g, '')", 1)], r'✗ (A4|C4) ', B),
  ('BV-DANG-MA-CU', [(MB, 'DANG_MOI.test(ma) || DANG_CU.test(ma)', 'DANG_MOI.test(ma)', 1)], r'✗ (A5|C20) ', B),
  ('VS-HAN-RANH-GIOI', [(MB, CON_HAN, CON_HAN.replace('<=', '<'), 1)], r'✗ (A7|C6) ', B),
  ('BV-MA-TRUNG-MA-GIAM', [(MB, "    if (await q.queryOne('SELECT id FROM pos_discount_codes WHERE UPPER(code) = ?', [ma])) continue;\n", '', 1)], r'✗ A9 ', B),
  # ── cửa nhập mã App (routes/kh/nhapMaBill.js) ──
  ('BV-HAN-NHAP-MA', [(NB, "if (!conHanMa(dong.issued_at, ch.hanGio, getNow())) return", 'if (false) return', 1)], r'✗ C6b ', B),
  # soát v2: bỏ kiểm đơn mà KHÔNG sập (đơn vẫn đọc được) — chỉ còn câu chốt EXISTS chặn → C12 bắt ở mã lỗi, không qua 500
  ('BV-KIEM-DON-NHAP-MA', [(NB, 'const kqDon = await kiemDonCuaMa(dong);',
                           "const kqDon = { don: await queryOne('SELECT * FROM pos_orders WHERE id = ?', [dong.order_id]) };", 1)], r'✗ C12 ', B),
  ('BV-BILL-SDT-KHAC', [(NB, 'if (billSdtKhac(dong, phone)) return', 'if (false) return', 1)], r'✗ C11 ', B),
  ('BV-DON-DA-TICH-DIEM', [(NB, 'if (dong.order_customer_phone) return', 'if (false) return', 1)], r'✗ C11 ', B),
  ('BV-S4-CUA-CU-NGUOI-KHAC', [(NB, 'if (dong.diem_nhan_luc && dong.diem_nhan_phone !== phone) return', 'if (false) return', 1)], r'✗ C15 ', B),
  # khoá đôi chống đua: chốt mã (nhap_luc IS NULL) + cổng tiền thừa (= 'cho') — mỗi tầng một mình chặn được cả hai đường ghi lặp (gỡ MỘT tầng: bài
  # vẫn xanh kể cả ca đua chen giữa C13–C13c, đo 17.12), nên đột biến gỡ CẢ HAI; từng chuỗi vẫn bị phép tĩnh E9b (kiem_tra_truoc_khi_giao.js) khoá riêng.
  ('BV-KHOA-DOI-CHOT-VA-CHO', [(NB, CHOT, CHOT.replace(' AND nhap_luc IS NULL', ''), 1),
                              (NB, "AND tien_le_trang_thai = 'cho' AND status = 'completed'\", [don.id]", "AND status = 'completed'\", [don.id]", 1)],
   r'✗ C13c ', B),
  ('BV-GHI-VI-TIEN-THUA', [(NB, GHI_VI_THUA, GHI_VI_THUA.replace('if (r.changes === 1) {', 'if (false) {'), 1)], r'✗ C1b? ', B),
  ('VS-HE-SO-THO', [(NB, 'ch: { ...ch, heSo: hs.heSo }, loy, daCong', 'ch, loy, daCong', 1)], r'✗ (C7|C8) ', B),
  ('VS-GHI-SDT-MOI-LAN', [(NB, 'sdtGhi = hs.ghiSdt ? phone : null', 'sdtGhi = phone', 1)], r'✗ C8b ', B),
  ('BV-LUU-NHAP-KQ', [(NB, "    await tx.run('UPDATE pos_signup_codes SET nhap_kq = ? WHERE id = ?', [JSON.stringify(kqLuu), dong.id]);\n", '', 1)], r'✗ C2 ', B),
  # ── hàm chung với cửa cũ (routes/signup-codes.js) ──
  # cửa cũ biết mã đã nhập qua App ở HAI tầng (phép đọc + câu chiếm trong ghiDiemMaBill) — tầng nào cũng trả MA_DA_NHAN_DIEM; gỡ cả hai
  ('BV-CUA-CU-BIET-NHAP-LUC', [(SC, 'if (dong.diem_nhan_luc || dong.nhap_luc) {', 'if (dong.diem_nhan_luc) {', 1),
                              (SC, "      ' AND (? = 1 OR nhap_luc IS NULL)',", "      '',", 1)], r'✗ C17b? ', B),
  ('BV-HE-SO-NHAN-TAT', [(SC, "  if (!ch.bat) return { heSo: 1, lyDo: 'NHANDIEM_DANG_TAT', ghiSdt: true };\n", '', 1)], r'✗ (C7|B9) ', B),
  ('BV-HE-SO-CHI-LAN-DAU', [(SC, 'if (ch.chiLanDau && daNhanTruoc) return', 'if (false) return', 1)], r'✗ C8 ', B),
  ('VS-LAN-X1-GHI-SDT', [(SC, "lyDo: 'SDT_DA_NHAN', ghiSdt: false", "lyDo: 'SDT_DA_NHAN', ghiSdt: true", 1)], r'✗ C8 ', B),   # chiếm chỉ-lần-đầu hỏng → 409 (C8)
  # ── tạo đơn / huỷ / xoá (routes/orders.js) ──
  ('BV-S7-TRA-MA', [(O, 'signup_code: phone ? null : signupCode,', 'signup_code: signupCode,', 1)], r'✗ B4 ', B),
  ('VS-CAU-BILL-KHONG-GIO', [(O, CAU_BILL, 'signup_loi: `Nhập mã trong App trong 24 giờ`', 1)], r'✗ B3 ', B),
  ('BV-HET-HAN-POST-ORDERS', [(O, 'return { ma_bill_het_han: m.het_han_luc };', 'return {};', 1),
                              (O, "'MÃ NHẬN TIỀN THỪA', ma_bill_het_han: m.het_han_luc,", "'MÃ NHẬN TIỀN THỪA',", 1)],
   r'✗ B3 ', B),
  ('BV-DON-THU-THU-HOI-DA-NHAN', [(O, "if (thu && order.tien_le_trang_thai === 'da_nhan') {", 'if (false) {', 1)], r'✗ G1 ', B),
  ('BV-XOA-DON-GIU-MA', [(O, 'AND diem_nhan_luc IS NULL AND nhap_luc IS NULL", [order.id]', 'AND diem_nhan_luc IS NULL", [order.id]', 1)], r'✗ G3 ', B),
  # ── hoá đơn máy chủ (routes/hoaDon.js) ──
  ('BV-HET-HAN-LUC-BILL', [(HD, 'het_han_luc: hetHanMa(m.issued_at, ch.hanGio),', '', 1)], r'✗ B5 ', B),
  ('VS-BILL-HE-SO-THO', [(HD, 'ch: { ...ch, heSo: heSoNhapMa(ch, false).heSo }, loy, daCong', 'ch, loy, daCong', 1)], r'✗ B9 ', B),
  # ── đối soát ──
  ('VS-DOI-SOAT-RANH-GIOI', [(DS, ') >= ?) AS lt_cho', ') > ?) AS lt_cho', 1)], r'✗ F1 ', B),
  ('BV-DOI-SOAT-CHI-COMPLETED', [(DS, CHO_DS, "tien_le_trang_thai = 'cho' AND DATE(created_at)", 2)], r'✗ F2 ', B),
  # ── cửa App: /quan, 429 ──
  ('BV-QUAN-MA-BILL', [(KI, ', ma_bill: MA_BILL });', ' });', 1)], r'✗ E1 ', B),
  ('VS-THU-LAI-CO-DINH', [(KI, "thu_lai_sau_giay: await giayChoNhanMa(req.khach.phone, req.ip || '')", 'thu_lai_sau_giay: 3600', 1)], r'✗ D1 ', B),
  ('VS-THU-LAI-BO-IP', [(MK, ", await cho('ip', ip, GIOI_HAN.NHAN_IP_GIO));", ');', 1)], r'✗ D3 ', B),
  # ── lịch sử ví · xoá tài khoản · dọn đơn thử ──
  ('BV-CHU-TIEN-THUA-VI', [(LS, '`Tiền thừa đơn${soDon}`', "'Tiền thừa'", 1)], r'✗ E2 ', B),
  ('BV-XOA-TK-NHAP-PHONE', [(XT, "'diem_nhan_phone', 'nhap_phone'] }", "'diem_nhan_phone'] }", 1)], r'✗ G4 ', B),
  ('BV-DON-THU-NHAP-PHONE', [(DT, "['pos_signup_codes', ['claimed_phone', 'diem_nhan_phone', 'nhap_phone'], false]",
                               "['pos_signup_codes', ['claimed_phone', 'diem_nhan_phone'], false]", 1)], r'✗ G5 ', B),
  # ── bước nâng cấp 095 ──
  ('BV-095-TAT-UU-DAI', [(NC, "  await dat('signup_enabled', '0');\n", '', 1)], r'✗ H2 ', B),
  ('BV-095-SAO-LUU', [(NC, "  await tx.run('CREATE TABLE IF NOT EXISTS _sao_luu_095_pos_settings AS SELECT * FROM pos_settings');\n", '', 1)], r'✗ H4 ', B),
  ('VS-095-DE-CHU-DA-SUA', [(NC, "WHERE key = ? AND value = ?', [moi, luc, khoa, cu]", "WHERE key = ?', [moi, luc, khoa]", 1)], r'✗ H3 ', B),
  ('VS-095-URL-GIU-MA', [(NC, " || String(url).includes('{ma}')", '', 1)], r'✗ H3 ', B),
  # ── bất biến giả lập I8 ──
  ('BV-I8-HE-SO-NHAP', [(BB, 'const kk = r.hs_nhap == null ? k :', 'const kk = true ? k :', 1)], r'✗ F3 ', B),
  # soát vòng 1: đơn không tiền thừa vẫn nhận điểm (K5); bất biến I1/I2 biết nhap_luc (đối soát)
  # soát v2: vá sai trả 400 RÕ (không sập 500 vì lyDo null) — ca phải bắt ở CÂU KẾT LUẬN, không qua lỗi máy chủ
  ('VS-CHI-NHAN-KHI-CO-TIEN-THUA', [(NB, 'if (!diemCong && !tienThua) return loi(400, lyDo.code, lyDo.error);',
                                    "if (!diemCong || !tienThua) return loi(400, lyDo?.code || 'KHONG_CO_GI', lyDo?.error || 'Không có gì để nhận');", 1)], r'✗ C1c ', B),
  ('BV-I2-NHAP-LUC', [(BB, 'AND s.diem_nhan_luc IS NULL AND s.nhap_luc IS NULL`);', 'AND s.diem_nhan_luc IS NULL`);', 1)], r'✗ G3b ', B),
  ('BV-I1-WHERE-NHAP-LUC', [(BB, 'OR s.diem_nhan_luc IS NOT NULL OR s.nhap_luc IS NOT NULL`);', 'OR s.diem_nhan_luc IS NOT NULL`);', 1)], r'✗ G3c ', B),
  ('VS-I1-LUC-BO-NHAP', [(BB, "COALESCE(s.nhap_luc, '9999')) AS luc_dung", "'9999') AS luc_dung", 1)], r'✗ G3c ', B),
  # ── bill quầy (client/src) ──
  ('BV-O-MA-NHOM', [(QH, "maDiem = { chu: d('ma_diem'), ma: nhomMa(m.ma) };", "maDiem = { chu: d('ma_diem'), ma: m.ma };", 1)], r'✗ B6 ', B),
  ('BV-O-MA-GIO-HET-HAN', [(QH, 'het_han: hanMa(hd?.ma_nhan_diem), lan,', "het_han: '', lan,", 1)], r'✗ B6b ', B),
  ('BV-O-MA-DONG-NHAP-MA', [(QH, '    if (maDiem) maDiem.han = CHU_LAM_TRON.nhap_ma(hanMa(m));', '', 1)], r'✗ B6 ', B),
  ('VS-O-MA-NHAP-MA-KHONG-GIO', [(QH, 'CHU_LAM_TRON.nhap_ma(hanMa(m))', "CHU_LAM_TRON.nhap_ma('')", 1)], r'✗ B6 ', B),
  ('BV-IP-DONG-NHAP-MA', [(QIP, '{to.ma_diem.han && <div', '{false && <div', 1)], r'✗ I1b ', B),
  ('VS-DONG-TIEN-THUA-KHONG-GIO', [(QH, 'CHU_LAM_TRON.tien_thua(dinhDangTien(lt.so_tien), hanMa(hd.ma_nhan_diem))',
                                     "CHU_LAM_TRON.tien_thua(dinhDangTien(lt.so_tien), 'trong 24 giờ')", 1)], r'✗ B7 ', B),
  ('VS-QR-MANG-MA', [(QH, 'qr: duongQr(settings?.[KHOA_DIA_CHI_KH]),', 'qr: duongQr(settings?.[KHOA_DIA_CHI_KH], hd?.ma_nhan_diem?.ma),', 1)], r'✗ B8 ', B),
  ('VS-O-MA-TIEN-THUA-KHONG-GIO', [(QH, 'if (maDiem) maDiem.han', 'if (maDiem && m.diem > 0) maDiem.han', 1)], r'✗ B10 ', B),
  ('BV-IN-DU-PHONG-NHOM', [(QIP, '{nhomMa(data.signup_code)}', '{data.signup_code}', 1)], r'✗ I1 ', B),
  ('BV-CAI-DAT-THE-CU', [(QST, 'Mã giảm giá khách mới (chương trình cũ — đã tắt)', 'Ưu đãi khách mới', 1)], r'✗ I2 ', B),
  ('BV-THEM-KHACH-CLAIM', [(QKH, BAO_XONG, "await api.post('/signup-codes/claim', { code: '', phone: formData.phone }).catch(() => null);\n      " + BAO_XONG, 1)],
   r'✗ I3 ', B),
  # ── soát vòng 2 ──
  ('BV-HOAN-TM-DA-NHAN', [(O, "['vao_vi', 'da_nhan'].includes(order.tien_le_trang_thai)", "['vao_vi'].includes(order.tien_le_trang_thai)", 1)], r'✗ C14b ', B),
  ('BV-NHAN-DIEM-CHUAN-MA', [(SC, 'const maGoc = chuanMa(req.body.code);', "const maGoc = String(req.body.code || '').trim().toUpperCase();", 1)], r'✗ C15 ', B),
  ('BV-DS-I1-NHAP-LUC', [(DS, "SELECT k, NULLIF(MAX(COALESCE(d, ''), COALESCE(n, '')), '') AS d FROM", 'SELECT k, d FROM', 1)], r'✗ G3d ', B),
  ('VS-DS-I1-MIN-NHAP', [(DS, "NULLIF(MAX(COALESCE(d, ''), COALESCE(n, '')), '')", "NULLIF(MIN(COALESCE(d, ''), COALESCE(n, '')), '')", 1)], r'✗ G3d ', B),
  ('VS-MAU-XEM-MA-CU', [(QH, "ma_nhan_diem: { ma: '48217730', diem: 7,", "ma_nhan_diem: { ma: 'TQD-XXXXXXXXXXXX', diem: 7,", 1)], r'✗ B6c ', B),
  ('BV-MAU-XEM-HET-HAN', [(QH, "diem: 7, han_gio: 24, het_han_luc: '2026-01-02T09:30:00' }", 'diem: 7, han_gio: 24 }', 1)], r'✗ B6c ', B),
  ('BV-IP-CAU-DU-PHONG-CU', [(QIP, "{data.signup_loi && <div style={{ color: '#666', fontSize: '0.85em' }}>{data.signup_loi}</div>}",
                             "<div style={{ color: '#666', fontSize: '0.85em' }}>{data.signup_loi || 'Tạo tài khoản app trong 24h để nhận ưu đãi'}</div>", 1)], r'✗ I1c ', B),
  # ── soát vòng 3 (vòng sửa 4) ──
  # kế hoạch §8 hứa "hạn đo bằng Date.now trần": Render chạy UTC, giờ lưu là giờ VN không hậu tố → mã sống thêm 7 giờ
  ('VS-HAN-DATE-NOW-TRAN', [(MB, CON_HAN, 'return !!het && Date.now() <= msGio(het);', 1)], r'✗ (A7|C6) ', B),
  # tờ dự phòng: CÙNG vị từ ô mã với bill chính (dungMaNhanDiem)
  ('VS-DU-PHONG-HUA-KHI-KHONG-CO', [(O, 'if (!m.diem && !thua) return { ma_bill', 'if (false) return { ma_bill', 1)], r'✗ B3c ', B),
  ('BV-DU-PHONG-MA-DON-HANG', [(O, 'return { ma_bill_het_han: m.het_han_luc };', "return { signup_nhan: 'MÃ ĐƠN HÀNG', signup_loi: null, ma_bill_het_han: m.het_han_luc };", 1)],
   r'✗ B3c ', B),
  ('VS-DU-PHONG-LUON-DIEM', [(O, "signup_nhan: m.diem ? 'MÃ NHẬN ĐIỂM' : 'MÃ NHẬN TIỀN THỪA'", "signup_nhan: 'MÃ NHẬN ĐIỂM'", 1)], r'✗ B3d ', B),
  # Cài đặt không còn công tắc bật lại chương trình ưu đãi
  ('VS-CAI-DAT-CONG-TAC', [(QST, 'Mã giảm giá khách mới (chương trình cũ — đã tắt)</div>',
                           'Mã giảm giá khách mới (chương trình cũ — đã tắt)</div>{String(signupCfg.signup_enabled)}', 1)], r'✗ I2 ', B),
  ('BV-IP-O-MA-KHI-KHONG-CHU', [(QIP, '{data.signup_code && data.signup_nhan && (', '{data.signup_code && (', 1)], r'✗ I1d ', B),
]


def ban_sao(thay):
  """Chép server/ + cong_cu/ + client/src ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_lamtron1b_')
  shutil.copytree(os.path.join(GOC, 'server'), os.path.join(tmp, 'server'), ignore=shutil.ignore_patterns('node_modules'))
  shutil.copytree(os.path.join(GOC, 'cong_cu'), os.path.join(tmp, 'cong_cu'), ignore=shutil.ignore_patterns('node_modules'))
  os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules'))
  shutil.copytree(os.path.join(GOC, 'client', 'src'), os.path.join(tmp, 'client', 'src'))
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
