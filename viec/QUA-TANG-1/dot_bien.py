#!/usr/bin/env python3
"""QUA-TANG-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/QUA-TANG-1/dot_bien.py [tên...]      (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/QUA-TANG-1/dot_bien.py --liet-ke      (chỉ in danh sách)
    python3 viec/QUA-TANG-1/dot_bien.py --help

Khuôn viec/VI-QUA-1/dot_bien.py: chép server/ + client/src/ ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink; thu_QUATANG1.js đọc
giao diện ở <may-chu>/../client/src), thay chuỗi (mỗi chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy bài với
`--may-chu <bản sao>/server`. BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG.
Không đụng server/ và client/ thật.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
GC, RG, KG = 'server/utils/giftCard.js', 'server/routes/gift-card.js', 'server/routes/kh/giftCard.js'
O, VK, TT, GC2 = 'server/routes/orders.js', 'server/utils/viKhach.js', 'server/routes/thanh-toan.js', 'server/utils/giuCho.js'
W = 'server/routes/wallets.js'
TI, PG = 'client/src/pages/BanHang/tinh.js', 'client/src/components/phieuGiftCard.js'
GK = 'client/src/components/GiftCardKhach.jsx'

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── giftCard.js: nhập mã (C1) ──
  ('VS-HET-HAN-BE', [(GC, "WHEN het_han_nhap <= ? THEN 'het_han'", "WHEN het_han_nhap < ? THEN 'het_han'", 1)], r'✗ C1 nhập ĐÚNG mốc hạn'),
  ('BV-GIOI-HAN-THU', [(GC, "  if (gioiHan.giuLuot(noi, sdt).chan) return { loi: [429,", "  if (false) return { loi: [429,", 1)], r'✗ C1 5 lần sai cùng SĐT'),
  ('VS-NHAP-LAI-XOA-DEM', [(GC, '  if (lai) return lai;', '  if (lai) { gioiHan.dangNhapDung(noi, sdt); return lai; }', 1)], r'✗ C1 4 lần sai → nhập lại'),
  ('VS-NHAP-LAI-NGUOI-KHAC', [(GC, 'WHERE ma = ? AND nhap_sdt = ? AND nhap_luc IS NOT NULL', 'WHERE ma = ? AND (nhap_sdt = ? OR 1) AND nhap_luc IS NOT NULL', 1)],
   r'✗ C1 NGƯỜI KHÁC nhập mã đã dùng'),
  ('BV-NHAP-LAI', [(GC, '  if (lai) return lai;\n', '', 1),
                   (GC, "  if (t.tt === 'da_nhap' && t.nhap_sdt === sdt) return nhapLai(tx, m, sdt);", '', 1)], r'✗ C1 \(thư App 05\.12\) CHÍNH người'),
  ('BV-LINK-QR', [(GC, "  if (q) { try { x = decodeURIComponent(q[1]); } catch { return null; } }\n", '', 1)], r'✗ C1 quầy quét link QR'),
  # ── giftCard.js: trần KM (B3) + huỷ (C3) + đối soát (D1) ──
  ('VS-TRAN-KM', [(GC, 'if (Number(r?.n || 0) + soMoi <= cd.km_toi_da_thang) return null;', 'if (Number(r?.n || 0) + soMoi < cd.km_toi_da_thang + 1 + 1) return null;', 1)],
   r'✗ B3 trần 2'),
  ('BV-HUY-DA-NHAP', [(GC, "WHERE id = ? AND nhap_luc IS NULL AND huy_luc IS NULL\n    AND het_han_nhap > ?`, [luc, nguoi, lyDo, id, luc]);",
                       "WHERE id = ? AND huy_luc IS NULL\n    AND het_han_nhap > ?`, [luc, nguoi, lyDo, id, luc]);", 1),
                      (GC, "  if (t.tt !== 'chua_nhap') return loi({ da_huy: 'GIFT_DA_HUY', da_nhap: 'GIFT_DA_NHAP', het_han: 'GIFT_HET_HAN' }[t.tt]);\n"
                           "  const u = await tx.run(`UPDATE pos_gift_card SET huy_luc",
                       "  const u = await tx.run(`UPDATE pos_gift_card SET huy_luc", 1)], r'✗ C3 thẻ đã nhập'),
  ('VS-DOI-SOAT-CHUA-NHAP', [(GC, "const CON = 'mua_luc <= ? AND (nhap_luc IS NULL OR nhap_luc > ?)", "const CON = 'mua_luc <= ? AND (nhap_luc IS NULL OR ? IS NULL)", 1)],
   r'✗ D1 (Gift card chưa nhập|phương trình)'),
  # ── orders.js: bán (B1 / B3) ──
  ('BV-TRAN-KM-TX', [(O, '        const tran = await giftCard.kiemTranKm(tx, phone, giftBan.km ? giftBan.soLuong : 0, now);',
                      '        const tran = null;', 1)], r'✗ B3 hai đơn KM cùng lúc'),
  ('BV-DIEM-GIFT', [(O, 'coDiem = !goiNap && !giftBan;', 'coDiem = !goiNap;', 1)], r'✗ B1 đơn mua gift: 0 điểm'),
  # ── viKhach.js: chỉ tiền thật, dải con của nạp ──
  ('BV-TIEN-THAT-GIFT', [(VK, "  if (don.gift_card) return { code: 'GIFT_TRA_TIEN_THAT',", "  if (false) return { code: 'GIFT_TRA_TIEN_THAT',", 1)], r'✗ B1 (mã giảm|voucher|trả bằng tài khoản)'),
  ('VS-DAI-GIFT', [(VK, 'const ID_GIFT_TU = ID_NAP_TU - 1000000;', 'const ID_GIFT_TU = -1000000 + 500000;', 1)], r'✗ C3 / Q8 đơn mua gift'),
  # ── route quầy + App: che mã, SĐT từ token ──
  ('VS-CHE-MA', [(RG, 'const choQuay = (ds) => ds.map(({ ma, ...t }) => ({ ...t, ma_the: G.hienMa(ma, true) }));',
                  'const choQuay = (ds) => ds.map(({ ma, ...t }) => ({ ...t, ma_the: G.hienMa(ma) }));', 1)], r'✗ D2 / M3 danh sách ở quầy CHE mã'),
  ('VS-SDT-THAN', [(KG, '    const ds = await G.theCuaKhach(req.khach.phone);', '    const ds = await G.theCuaKhach(req.query.phone || req.khach.phone);', 1)],
   r'✗ D2 / Q7 khách B'),
  # ── đường song song: phiên giữ chỗ + tiền QR về muộn ──
  ('BV-GIU-CHO-GIFT', [(GC2, "'items', 'gift_card', 'discount_code',", "'items', 'discount_code',", 1)], r'✗ B1 quầy bán gift trả QR'),
  ('BV-CHI-THE-NAP-GIFT', [(TT, ' || !!d.gift_card); };', '); };', 1)], r'✗ B2 tiền QR về muộn'),
  ('BV-LOAI-VI', [(W, "'qua_chao_mung', 'qua_het_han', 'gift_card'];", "'qua_chao_mung', 'qua_het_han'];", 1)], r'✗ (C1|C2|D2)'),
  # ── giao diện: tinh.js (M2) + phiếu in (M5) ──
  ('BV-GIFT-HANG', [(TI, 'm.goi_nap_id || m.gift_id || m.the', 'm.goi_nap_id || m.the', 1)], r'✗ M2 giỏ gift không nhận giảm hạng'),
  ('VS-GIFT-TRAN', [(TI, 'export const SO_GIFT_TOI_DA = 10;', 'export const SO_GIFT_TOI_DA = 11;', 1)], r'✗ M2 − / \+'),
  ('BV-GIFT-THAN', [(TI, "  if (gift) return { customer_phone: khach?.phone || null, customer_name: khach?.name || 'Khách lẻ', items: [], gift_card:",
                     "  if (false) return { customer_phone: khach?.phone || null, customer_name: khach?.name || 'Khách lẻ', items: [], gift_card:", 1)],
   r'✗ M2 thân gửi máy chủ'),
  ('BV-GIFT-KM-KHACH', [(TI, '  if (km && !khach?.phone) return', '  if (false) return', 1)], r'✗ M2 thẻ khuyến mãi không có khách'),
  ('BV-IN-LAI', [(PG, '${the.lan_in >= 2 ?', '${false ?', 1)], r'✗ M5 phiếu'),
  ('VS-IN-LAI-LAN1', [(PG, '${the.lan_in >= 2 ?', '${the.lan_in >= 1 ?', 1)], r'✗ M5 phiếu'),
  # ── Soát vòng 1 (05.12): chốt "mã một lần" từng vế, cổng bán, quyền, đối soát, in theo ngữ cảnh ──
  ('VS-NHAP-TT', [(GC, "  if (t.tt !== 'chua_nhap') return loi({ da_huy: 'GIFT_DA_HUY', da_nhap: 'GIFT_DA_NHAP', het_han: 'GIFT_HET_HAN' }[t.tt]);\n  const u = await tx.run(`UPDATE pos_gift_card SET nhap_sdt",
                   "  const u = await tx.run(`UPDATE pos_gift_card SET nhap_sdt", 1)], r'✗ C1 nhập ĐÚNG mốc hạn'),
  ('BV-NHAP-DIEU-KIEN', [(GC, 'nhap_boi = ? WHERE id = ? AND nhap_luc IS NULL AND huy_luc IS NULL', 'nhap_boi = ? WHERE id = ? AND huy_luc IS NULL', 1)],
   r'✗ C1 \(soát vòng 1\) đọc cũ'),
  ('BV-NHAP-CHANGES', [(GC, "  if (u.changes !== 1) return loi('GIFT_DA_NHAP');\n", '', 1)], r'✗ C1 \(soát vòng 1\) đọc cũ'),
  ('VS-THUONG-GIFT', [(GC, 'thuong: Number(t.vao_tk) - Number(t.khach_tra), cachTra', 'thuong: 0, cachTra', 1)], r'✗ C1 / Q2 ví \+100.000: ngăn thưởng'),
  ('VS-HAN-THANG', [(GC, "addMonthsSafe(new Date(luc + 'Z'), han_thang)", "addMonthsSafe(new Date(luc + 'Z'), 12)", 1)], r'✗ A1 chủ quán \+ PIN đổi hạn nhận 6 tháng'),
  ('BV-KM-CAN-KHACH', [(O, '      if (giftBan.km && !sdtMua) {', '      if (false) {', 1)], r'✗ B1 / Q3a thẻ khuyến mãi cho khách lẻ'),
  ('BV-KHONG-GOP', [(O, '      if ((Array.isArray(items) && items.length) || package_buy || membership_buy || customer_package_id || giao || goi_nap_id != null) {\n        return res.status(400).json({ error: "Gift card làm đơn riêng',
                     '      if (false) {\n        return res.status(400).json({ error: "Gift card làm đơn riêng', 1)], r'✗ B1 gộp món'),
  ('VS-SO-LUONG', [(O, 'sl >= 1 && sl <= giftCard.SO_THE_TOI_DA))', 'sl >= 1 && sl <= giftCard.SO_THE_TOI_DA + 1))', 1)], r'✗ B1 số lượng 11'),
  ('BV-MA-BILL-GIFT', [(O, 'if (!alreadyClaimed && !goiNap && !giftBan) {', 'if (!alreadyClaimed && !goiNap) {', 1)], r'✗ B1 đơn mua gift: 0 điểm, không mã bill'),
  ('BV-CHU-QUAN', [(RG, "(req.user.role === 'owner' ? next()", '(true ? next()', 1)], r'✗ A1 nhân viên / quản lý thêm mệnh giá'),
  ('BV-PIN', [(RG, '  if (!pin.loi) return true;', '  return true;', 1)], r'✗ A1 sai PIN'),
  ('VS-BAT-CHUOI', [(RG, "(x === 1 || x === true ? 1 : 0)", "(x === 0 || x === false ? 0 : 1)", 1)], r'✗ A1 \(soát vòng 1\) is_active chuỗi "0"'),
  ('VS-HET-SOLIEU', [(GC, 'dau, moc, dau, moc, ...Array(3)', "'0000', moc, '0000', moc, ...Array(3)", 1)], r'✗ D1 Gift card hết hạn không nhập'),
  ('VS-DAU-KY', [(GC, '...Array(2).fill([truoc, truoc, truoc, truoc])', '...Array(2).fill([moc, moc, moc, moc])', 1)], r'✗ D1 \(soát vòng 1\) chưa nhập ĐẦU KỲ'),
  ('VS-DOI-CHIEU-DON', [(GC, 'AND DATE(o.created_at) BETWEEN ? AND ?) AS tien_don', 'AND DATE(o.created_at) <= ? AND ? IS NOT NULL) AS tien_don', 1)],
   r'✗ D1 \(soát vòng 1\) đối chiếu tiền THẬT'),
  ('VS-DOI-CHIEU-VI', [(GC, "WHERE type = 'gift_card' AND DATE(created_at) BETWEEN ? AND ?) AS vi_nhap", "WHERE type IN ('gift_card', 'topup') AND DATE(created_at) BETWEEN ? AND ?) AS vi_nhap", 1)],
   r'✗ D1 \(soát vòng 1\) đối chiếu SỔ VÍ'),
  ('BV-IN-NGU-CANH', [(GC, "WHERE id = ? AND ${orderId ? 'order_id' : 'mua_sdt'} = ?", "WHERE id = ? AND (${orderId ? 'order_id' : 'mua_sdt'} = ? OR 1)", 1)],
   r'✗ M3 \(soát vòng 1\) thẻ chưa nhập của khách A'),
  ('VS-IN-HAI-NGU-CANH', [(RG, '|| (orderId === undefined) === (phone === undefined)', '|| (orderId === undefined && phone === undefined)', 1)],
   r'✗ M3 \(soát vòng 1\) in KHÔNG nêu ngữ cảnh'),
  ('BV-IN-BOI', [(GC, '[nguoi, luc, id, orderId || sdt, luc, chuQuanPin', '[null, luc, id, orderId || sdt, luc, chuQuanPin', 1)], r'✗ M2 \(soát vòng 2\) NHÂN VIÊN in lần đầu'),
  # ── Soát vòng 2 (05.12): quyền in theo NGƯỜI GỌI; đối chiếu đọc nguồn KHÁC bảng thẻ, phép so ở máy chủ ──
  ('BV-IN-NGUOI-BAN', [(GC, '(? = 1 OR ${IN_LAN_DAU})', '(? = 1 OR (lan_in = 0 AND ? IS NOT NULL))', 1)],
   r'✗ M3 \(soát vòng 2\) nhân viên KHÔNG bán đơn'),
  ('VS-IN-LAN-DAU', [(GC, '`(lan_in = 0 AND ${NGUOI_BAN} = ?)`', '`(${NGUOI_BAN} = ?)`', 1)], r'✗ M3 \(soát vòng 2\) IN LẠI không PIN'),
  ('BV-IN-CHU-QUAN', [(RG, "if (coPin && req.user.role !== 'owner')", 'if (false)', 1)], r'✗ M3 \(soát vòng 2\) IN LẠI không PIN'),
  ('BV-IN-PIN', [(RG, '    if (coPin && !(await quaPin(req, res))) return undefined;\n', '', 1)], r'✗ M3 \(soát vòng 2\) IN LẠI không PIN'),
  ('VS-DOI-CHIEU-TU-THAM', [(GC, "(SELECT COALESCE(SUM(COALESCE(o.cash_amount, 0) + COALESCE(o.transfer_amount, 0)), 0) FROM pos_orders o WHERE ${sqlDonGift('o')}\n        AND DATE(o.created_at) BETWEEN ? AND ?) AS tien_don",
                              '(SELECT COALESCE(SUM(khach_tra), 0) FROM pos_gift_card WHERE DATE(mua_luc) BETWEEN ? AND ?) AS tien_don', 1)],
   r'✗ D1 \(soát vòng 2\) dòng thẻ lệch tiền đơn'),
  ('VS-DOI-CHIEU-VI-TU-THAM', [(GC, "(SELECT COALESCE(SUM(amount), 0) FROM pos_balance_transactions WHERE type = 'gift_card' AND DATE(created_at) BETWEEN ? AND ?) AS vi_nhap",
                                 '(SELECT COALESCE(SUM(vao_tk), 0) FROM pos_gift_card WHERE DATE(nhap_luc) BETWEEN ? AND ?) AS vi_nhap', 1)],
   r'✗ D1 \(soát vòng 2\) kỳ 2025-03'),
  ('VS-KHOP-TIEN', [(GC, "khop_tien: n('tien_don') === kq.ban.khach_tra", 'khop_tien: true', 1)], r'✗ D1 \(soát vòng 2\) dòng thẻ lệch tiền đơn'),
  ('VS-KHOP-VI', [(GC, "khop_vi: n('vi_nhap') === kq.da_nhap.vao_tk", 'khop_vi: true', 1)], r'✗ D1 \(soát vòng 2\) kỳ 2025-03'),
  # ── Vòng sửa 4 (chủ quán Q-S4): kết quả đơn không mã; người bán = người TẠO phiên; đơn App không ai; màn theo cờ in_lan_dau ──
  ('BV-KET-QUA-MA', [(O, '    let soGift = 0;', '    let soGift = 0, theGiftDB = null;', 1),
                     (O, '        soGift = (await giftCard.taoThe(', '        soGift = (theGiftDB = await giftCard.taoThe(', 1),
                     (O, '        so_gift_card: soGift,', '        so_gift_card: soGift, gift_card: theGiftDB,', 1)], r'✗ B1 \(vòng sửa 4\) kết quả POST /orders'),
  ('BV-NGUOI-TAO-PHIEN', [(GC, 'CASE WHEN p.id IS NULL THEN o.created_by WHEN EXISTS (SELECT 1 FROM pos_don_app a WHERE a.phien_id = p.id) THEN NULL ELSE p.nguoi_tao END',
                           'o.created_by', 1)], r'✗ M3 \(vòng sửa 4\) phiên CK nhân viên TẠO'),
  ('VS-NGUOI-XAC-NHAN', [(GC, 'ELSE p.nguoi_tao END', 'ELSE COALESCE(p.nguoi_xac_nhan, p.nguoi_tao) END', 1)], r'✗ M3 \(vòng sửa 4\) phiên CK nhân viên TẠO'),
  ('BV-DON-APP', [(GC, 'WHEN EXISTS (SELECT 1 FROM pos_don_app a WHERE a.phien_id = p.id) THEN NULL ', '', 1)], r'✗ M3 \(vòng sửa 4\) đơn App: người gọi trùng tên'),
  ('VS-CO-IN-LAN-DAU', [(GC, 'CASE WHEN ${IN_LAN_DAU} THEN 1 ELSE 0 END', 'CASE WHEN (lan_in = 0 OR ? IS NULL) THEN 1 ELSE 0 END', 1)],
   r'✗ M3 \(vòng sửa 4\) danh sách báo in_lan_dau'),
  ('BV-CO-NGUOI-XEM', [(RG, 'G.theCuaDon(req.params.orderId, req.user.username)', 'G.theCuaDon(req.params.orderId)', 1)], r'✗ M3 \(vòng sửa 4\) danh sách báo in_lan_dau'),
  ('VS-NUT-IN', [(GK, "t.in_lan_dau === 1 && <button", "t.lan_in === 0 && <button", 1)], r'✗ M3 \(vòng sửa 4\) màn gift card'),
  # ── Soát vòng 4 (lỗi nhẹ): mỗi route có cờ theo người xem một đột biến; ca màn không xanh nhờ chú thích chép mẫu ──
  ('BV-CO-NGUOI-XEM-KHACH', [(RG, 'G.theCuaKhach(sdt, req.user.username)', 'G.theCuaKhach(sdt)', 1)], r'✗ M3 \(soát vòng 4\) hồ sơ khách'),
  ('VS-NUT-IN-CHU-THICH', [(GK, "            {t.trang_thai === 'chua_nhap' && t.in_lan_dau === 1 && <button",
                            "            {/* t.in_lan_dau === 1 && <button onClick={() => inThe([t.id])}> In phiếu */}\n"
                            "            {t.trang_thai === 'chua_nhap' && t.lan_in < 1 && <button", 1)], r'✗ M3 \(vòng sửa 4\) màn gift card'),
]

BAI = 'thu_QUATANG1.js'
TONG = r'\d+ đạt · \d+ hỏng'


def ban_sao(thay):
  """Chép server/ + client/src/ ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_quatang1_')
  shutil.copytree(os.path.join(GOC, 'server'), os.path.join(tmp, 'server'), ignore=shutil.ignore_patterns('node_modules'))
  shutil.copytree(os.path.join(GOC, 'client', 'src'), os.path.join(tmp, 'client', 'src'))
  shutil.copy(os.path.join(GOC, 'HOP_DONG_API_KH.md'), tmp)   # ca D2 hợp đồng đọc <may-chu>/../HOP_DONG_API_KH.md
  os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules'))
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


def chay_bai(tmp):
  r = subprocess.run(['node', os.path.join(GOC, 'cong_cu', BAI), '--may-chu', os.path.join(tmp, 'server')], cwd=GOC,
                     capture_output=True, text=True, timeout=400)
  return r, re.sub(r'\x1b\[\d+m', '', (r.stdout or '') + (r.stderr or ''))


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
    m = re.search(r'(\d+) đạt · (\d+) hỏng', ra)
    hong = ' | '.join(l.strip()[:120] for l in ra.splitlines() if '✗' in l)
    return r.returncode == 0 and m is not None and m.group(2) == '0', (m.group(0) + (f' — {hong}' if hong else '') if m else ra[-200:])
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


if __name__ == '__main__':
  if '--help' in sys.argv or '-h' in sys.argv:
    print(__doc__); sys.exit(0)
  if '--liet-ke' in sys.argv:
    for d in DOT_BIEN: print(f'{d[0]:26} → {BAI} · mẫu {d[2]}')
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
  for t, tt, ly in kq: print(f'  {tt:5} {t:26} {ly}')
  bat = sum(1 for _, tt, _ in kq if tt == 'BẮT')
  print(f'\nĐỘT BIẾN QUA-TANG-1: {bat}/{len(kq)} bị bắt')
  sys.exit(0 if bat == len(kq) else 1)
