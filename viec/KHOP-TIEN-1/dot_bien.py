#!/usr/bin/env python3
"""KHOP-TIEN-1 — đột biến cho bộ kiểm "một số tiền mọi nơi". Chạy ở GỐC kho:
    python3 viec/KHOP-TIEN-1/dot_bien.py [tên...]           (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/KHOP-TIEN-1/dot_bien.py --liet-ke          (chỉ in danh sách)
    python3 viec/KHOP-TIEN-1/dot_bien.py --help

Ba nhóm, mỗi nhóm một cách xét:
  BAI   — sửa trọng tài / khung (cong_cu/khop/), chạy cong_cu/thu_KHOPTIEN1.js. BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu (đúng ca).
  NHANH — sửa code tiền THẬT (server/, client/src/) trong bản sao, chạy tầng nhanh `node cong_cu/khop/chay.js` của bản sao.
  DAY   — như NHANH nhưng tầng đầy đủ `--so 500 --hat 7` (tổ hợp hiếm: tầng nhanh KHÔNG bắt, tầng đầy đủ bắt).
Tầng nhanh / đầy đủ trên code thật CÒN dòng lệch (Phát hiện P2–P4 có căn cứ, P15–P17 chờ chủ quán chốt, P18 bất biến I20 của giả lập ở tầng đầy đủ — chủ quán chọn Q1 = B: không danh sách "đã biết") → đối chứng là TẬP
dòng `✗` của bản chưa đột biến, tách thành cặp (đơn · đại lượng · nơi số) (cap_so); BẮT = có cặp MỚI (không có ở đối chứng) khớp mẫu ĐÚNG đại lượng
bị đột biến — dòng nền chỉ MẤT một nơi không sinh cặp mới (soát vòng 2). Có cặp mới mà không khớp mẫu = LẠC
(đột biến lộ ra ở đại lượng khác — kết luận sai chỗ); bài sập / không in dòng tổng = LẠC; không dòng mới = SỐNG. Đối chứng chạy HAI lần, hai tập phải
bằng nhau (dòng lệch tất định) — khác nhau thì dừng.
Bản sao: server/ + cong_cu/ + client/src chép THẬT (chỉ node_modules nối symlink), mỗi chuỗi thay phải khớp ĐÚNG số lần ghi sẵn (K3), đích ghi phải nằm
trong thư mục tạm (K5). Không đụng server/ thật, data/, Turso.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
TT, SO, SI, CH = 'cong_cu/khop/trong_tai.js', 'cong_cu/khop/so.js', 'cong_cu/khop/sinh.js', 'cong_cu/khop/chay.js'
O, UD, LT, GC = 'server/routes/orders.js', 'server/utils/uuDai.js', 'server/utils/lamTron.js', 'server/utils/giuCho.js'
DT, ND, RP, DA = 'server/utils/diemThat.js', 'server/utils/nhanDiem.js', 'server/routes/reports.js', 'server/utils/donApp.js'
IS, QH, XU = 'server/utils/itemScopeDiscount.js', 'client/src/utils/hoaDon.js', 'cong_cu/khop/xuat_mau_app.js'
HD = 'server/routes/hoaDon.js'
CL, TP, AH, DN = 'server/utils/coLy.js', 'server/utils/topping.js', 'server/utils/ahamove.js', 'cong_cu/khop/doc_noi.js'
MK, DH, NM = 'server/utils/manKhach.js', 'server/utils/dongHoaDon.js', 'server/routes/kh/nhapMaBill.js'
BAI, NHANH, DAY = 'BAI', 'NHANH', 'DAY'

MOT_MON = 'if (!best || price > (Number(best.unit_price) || 0)) best = it;'
VC_THU_TU = "(vouchers[a].loai === 'fixed' ? 0 : 1) - (vouchers[b].loai === 'fixed' ? 0 : 1)"

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗, nhóm[, kết quả phải có — mặc định BẮT])
DOT_BIEN = [
  # ── BAI: trọng tài (mỗi luật) ──
  ('VS-TT-PT-LAM-TRON-XUONG', [(TT, 'const pt = (so, phanTram) => Math.round(so * phanTram / 100);', 'const pt = (so, phanTram) => Math.floor(so * phanTram / 100);', 1)], r'✗ T1 ', BAI),
  ('VS-TT-GV-TRU-SAI', [(TT, ': muc.tru > 0 ? gia - muc.tru : null;', ': muc.tru > 0 ? muc.tru : null;', 1)], r'✗ T2 ', BAI),
  ('VS-TT-HANG-TUNG-LY', [(TT, "return { nen: gia, dungDot: false, giamHang: h > 0 ? pt(gia * sl, h) : 0 };", "return { nen: gia, dungDot: false, giamHang: h > 0 ? pt(gia, h) * sl : 0 };", 1)],
   r'✗ T3 hạng 15% trên DÒNG', BAI),
  ('VS-TT-DOT-BANG-THI-HANG', [(TT, 'if (chiHang < gd * sl)', 'if (chiHang <= gd * sl)', 1)], r'✗ T3 không tích "\+ Hạng", bằng nhau', BAI),
  ('BV-TT-GV-TAT-HANG', [(TT, 'const b = giaLuatB(d.gia, d.sl, flash ? 0 : d.h, d.dot);', 'const b = giaLuatB(d.gia, d.sl, d.h, d.dot);', 1)], r'✗ T4 Giờ vàng dòng 1', BAI),
  ('VS-TT-GV-DOT-CHON-GV', [(TT, 'return g * d.sl < b.nen * d.sl - b.giamHang ? g : null;', 'return g;', 1)], r'✗ T4 đợt 15%', BAI),
  ('VS-TT-MA-BANG-BO-HANG', [(TT, 'return uuDaiChiMa > uuDaiHang ?', 'return uuDaiChiMa >= uuDaiHang ?', 1)], r'✗ T5 mã 11\.475đ bằng hạng', BAI),
  ('BV-TT-MA-DUNG-CHUNG', [(TT, '  if (ma.dung_chung) return { coHang: true, cac: coH, giamMa: tienMa(ma, dong, cacDong, true) };\n', '', 1)], r'✗ T5 mã 10% dùng chung', BAI),
  ('BV-TT-MA-TRAN', [(TT, '    if (ma.tran > 0) g = Math.min(g, ma.tran);\n', '', 1)], r'✗ T5 mã 10% trần', BAI),
  ('VS-TT-MOT-MON-LY-RE', [(TT, 'dong[i].gia > dong[tot].gia', 'dong[i].gia < dong[tot].gia', 1)], r'✗ T6 mã 20% một món, ứng viên', BAI),
  ('VS-TT-MOT-MON-KHONG-TRAN-LY', [(TT, ': Math.min(ma.gia_tri, motLy);', ': ma.gia_tri;', 1)], r'✗ T6 mã 50\.000đ', BAI),
  ('VS-TT-VOUCHER-PT-TRUOC', [(TT, VC_THU_TU, "(vouchers[b].loai === 'fixed' ? 0 : 1) - (vouchers[a].loai === 'fixed' ? 0 : 1)", 1)], r'✗ T7 \[10%, 10\.000đ\]', BAI),
  ('BV-TT-VOUCHER-THEO-MON', [(TT, 'v.dong ? v.dong.reduce((s, d) => s + cd[d], 0) : conMon', 'conMon', 1)], r'✗ T7 voucher 30\.000đ theo món', BAI),
  ('VS-TT-NGUONG-500', [(TT, 'return le <= 500 ?', 'return le < 500 ?', 1)], r'✗ T8 vãng lai lẻ 500', BAI),
  ('VS-TT-TK-TRON-XUONG', [(TT, "  if (coTk) return { lamTron: 1000 - le, tienLe: 'vao_vi' };\n", '', 1)], r'✗ T8 có tài khoản', BAI),
  ('BV-TT-QUA-TRU-TRUOC', [(TT, 'quaDung: Math.min(khach.qua || 0, truVi)', 'quaDung: 0', 1)], r'✗ T9 100\.000', BAI),
  ('VS-TT-DIEM-BO-HE-SO', [(TT, 'BigInt(Math.round(dong[i].he_so * 2))', 'BigInt(2)', 1)], r'✗ T10 30\.000 × 1', BAI),
  ('VS-TT-DIEM-TINH-QUA', [(TT, 'const tra = Math.max(0, tong - quaDung - phiKhach);', 'const tra = Math.max(0, tong - phiKhach);', 1)], r'✗ T10 trừ quà', BAI),
  ('BV-TT-DIEM-GIO-VANG', [(TT, 'if (!per || flash ||', 'if (!per ||', 1)], r'✗ T10 đơn Giờ vàng', BAI),
  ('VS-TT-HAI-VOUCHER-PT', [(TT, ".length > 1) return { chan: 'hai_voucher_phan_tram' };", ".length > 2) return { chan: 'hai_voucher_phan_tram' };", 1)], r'✗ T11 hai voucher', BAI),
  ('VS-TT-MEM-GIU-CUOI', [(TT, 'const dau = d.vouchers.findIndex(', 'const dau = d.vouchers.findLastIndex(', 1)], r'✗ T12 App hai voucher', BAI),
  ('VS-TT-MA-BILL-BO-HE-SO', [(TT, 'Math.floor(diemDonGoc * Math.round(heSo * 2) / 2)', 'Math.floor(diemDonGoc)', 1)], r'✗ T13 mã bill: 7 điểm', BAI),
  ('VS-TT-HOAN-LAM-TRON-XUONG', [(TT, 'Math.ceil(diemDaCong * tienHoan / tienTinhDiem)', 'Math.floor(diemDaCong * tienHoan / tienTinhDiem)', 1)], r'✗ T14 hoàn 60\.000', BAI),
  ('BV-TT-HOAN-KHONG-AM', [(TT, 'return Math.min(tru, Math.max(0, diemDangCo));', 'return tru;', 1)], r'✗ T14 \[K5\] điểm đang có 3', BAI),
  ('VS-TT-HUY-GOM-LE', [(TT, " - (tienLe === 'vao_vi' ? lt : 0)", '', 1)], r'✗ T15 huỷ đơn có tài khoản', BAI),
  # ── BAI: khung ──
  ('VS-SO-CHI-SO-CHEO', [(SO, 'const lech = co.filter(([, v]) => Number(v[k]) !== m[k]);', 'const lech = co.filter(([, v]) => Number(v[k]) !== Number(co[0][1][k]));', 1)],
   r'✗ K4 hai nơi cùng 101', BAI),
  ('VS-SO-SO-CA-CHU', [(SO, 'const lech = co.filter(([, v]) => Number(v[k]) !== m[k]);', 'const lech = co.filter(([, v]) => Number(v[k]) < m[k] || Number(v[k]) > m[k]);', 1)], r'✗ K2 nơi in chữ', BAI),
  ('VS-SO-DONG-TONG', [(SO, '${phep} phép · ${soHong} chỗ hỏng', '${phep} phép · ${soHong} lỗi', 1)], r'✗ K3 dòng tổng', BAI),
  ('VS-SO-DAI-LUONG', [(SO, "String(dong).split(' · ')[1] || ''", "String(dong).split(' · ')[2] || ''", 1)], r'✗ K3 đại lượng', BAI),
  ('BV-CHAY-KHOA-TRUOC', [(CH, "require('../tu_thu/chay.js');   // khoá mạng", "// khoá mạng", 1)], r'✗ K1 ', BAI),
  ('VS-CHAY-SAP-THOAT-1', [(CH, 'process.exit(2); });', 'process.exit(1); });', 1)], r'✗ K3 sập', BAI),
  ('VS-SINH-HAT-DONG-HO', [(SI, 'let a = hat >>> 0;', 'let a = (hat ^ Date.now()) >>> 0;', 1)], r'✗ K6 ', BAI),
  ('BV-SINH-MA-CO-MON', [(SI, "  if (c.ma && c.ma.mot_mon && !gio.some((g) => g.mon === 'A')) delete c.ma;", '', 1)], r'✗ K6 mã một món luôn có món', BAI),
  ('BV-RUT-GON-BO-UU-DAI', [(SI, "for (const k of ['gv', 'dot', 'ma', 'vc', 'qua', 'hang', 'dua'])", "for (const k of ['dot', 'ma', 'vc', 'qua', 'hang', 'dua'])", 1)], r'✗ K7 rút gọn còn', BAI),
  ('BV-XUAT-THU-MUC-CU', [(XU, '  if (fs.existsSync(dich) && fs.readdirSync(dich).length) throw', '  if (false) throw', 1)], r'✗ K8 thư mục xuất', BAI),
  ('VS-XUAT-SAI-TEN', [(XU, 'so[k] = { ten: TEN[k], so: m[k] }', 'so[k] = { ten: k, so: m[k] }', 1)], r'✗ K8 số phải hiện', BAI),
  # ── NHANH: code tiền thật — mỗi đại lượng ít nhất một đột biến ──
  ('VS-TAM-TINH', [(HD, 'const gocTong = so(o.subtotal);', 'const gocTong = so(o.subtotal) + 1000;', 1)], r'· Tạm tính · ', NHANH),
  ('VS-GIO-VANG-BO-SO-LUONG', [(O, 'flashDiscountAmount += (it.unit_price - gv[i]) * it.quantity;', 'flashDiscountAmount += (it.unit_price - gv[i]);', 1)], r'· Giảm Giờ vàng · ', NHANH),
  ('VS-HANG-LAM-TRON-XUONG', [(UD, 'const hangTren = (goc) => Math.round(goc * q * h / 100);', 'const hangTren = (goc) => Math.floor(goc * q * h / 100);', 1)], r'· Giảm hạng · ', NHANH),
  ('VS-DOT-NUA-PHAN-TRAM', [(UD, 'Math.round(g * (1 - d.dot_pt / 100))', 'Math.round(g * (1 - d.dot_pt / 200))', 1)], r'· Ưu đãi đợt · ', NHANH),
  ('BV-MA-TRAN', [(UD, '      if (ma.tran > 0) g = Math.min(g, ma.tran);\n', '', 1)], r'· Mã giảm · ', NHANH),
  ('VS-VOUCHER-PT-TRUOC', [(UD, VC_THU_TU, "(vouchers[b].loai === 'fixed' ? 0 : 1) - (vouchers[a].loai === 'fixed' ? 0 : 1)", 1)], r'· Voucher · ', NHANH),
  ('VS-VOUCHER-SHIP-NUA', [(UD, '    giam_voucher[i] = g;\n    phi -= g;\n', '    giam_voucher[i] = g;\n    phi -= Math.round(g / 2);\n', 1)], r'· Giảm phí giao · ', NHANH),
  ('VS-APP-PHI-GOC-THIEU', [(DA, 'phi_giao: gio.giao ? ct.shipping_fee + ct.giam_ship + (ct.giam_aha || 0) : 0', 'phi_giao: gio.giao ? ct.shipping_fee + (ct.giam_aha || 0) : 0', 1)],
   r'· Phí giao gốc · ', NHANH),
  ('VS-GIU-VI-THIEU', [(GC, 'const giu = b.tru_tai_khoan ? Math.min(await khaDung(phone), tong) : 0;', 'const giu = b.tru_tai_khoan ? Math.min(await khaDung(phone) - 1000, tong) : 0;', 1)],
   r'· Trừ tài khoản · ', NHANH),
  ('VS-LAM-TRON-TK-XUONG', [(LT, 'if (vaoVi) return', 'if (vaoVi && le > NGUONG_TRON_XUONG) return', 1)], r'· Làm tròn · ', NHANH),
  ('VS-BAO-CAO-TIEN-MAT-GAP-DOI', [(RP, 'THEN cash_amount ELSE 0 END) as cash_revenue', 'THEN cash_amount * 2 ELSE 0 END) as cash_revenue', 1)], r'· Tiền mặt thu · .*báo cáo ngày', NHANH),   # hoá đơn máy chủ tự cân dòng trả theo tổng (dungThanhToan) — đột biến ở đó bị nuốt
  ('VS-TRA-LAI-THO', [(O, '? Number(cash_received) - (Number(cash_amount) + tron.lam_tron) : change_amount;', '? Number(cash_received) - Number(cash_amount) : change_amount;', 1)],
   r'· Trả lại khách · ', NHANH),
  ('VS-TO-IN-THANH-TOAN', [(QH, 'tien: dinhDangTien(lt.thanh_toan), dam: true', 'tien: dinhDangTien(lt.thanh_toan + 1000), dam: true', 1)], r'· Thanh toán \(sau làm tròn\) · .*tờ in quầy', NHANH),
  ('VS-DIEM-GIO-VANG', [(DT, 'const loaiDonTichDiem = ({ flash, nap, gift }) => !flash && !nap && !gift;', 'const loaiDonTichDiem = ({ flash, nap, gift }) => !nap && !gift;', 1)], r'· Điểm cộng · ', NHANH),
  ('VS-HOAN-DIEM-LAM-TRON-XUONG', [(DT, 'Number((tu + m - 1n) / m)', 'Number(tu / m)', 1)], r'· Điểm đổi · ', NHANH),
  ('VS-MA-BILL-DIEM-LEN', [(ND, 'const diemGoc = Math.floor(tienDiem / moiBaoNhieu);', 'const diemGoc = Math.ceil(tienDiem / moiBaoNhieu);', 1)], r'D38 .*· Điểm', NHANH),
  ('VS-BAO-CAO-CK-LA-TIEN-MAT', [(RP, 'THEN transfer_amount ELSE 0 END) as transfer_revenue', 'THEN cash_amount ELSE 0 END) as transfer_revenue', 1)], r'· Báo cáo: chuyển khoản · ', NHANH),
  ('VS-BAO-CAO-SO-DON', [(RP, "SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed_orders", "SUM(CASE WHEN status = 'completed' THEN 2 ELSE 0 END) as completed_orders", 1)],
   r'· Số đơn ghi · ', NHANH),
  ('VS-BAO-CAO-HOAN-NUA', [(RP, 'const tongHoan = hoanTra.reduce((t, h) => t + Number(h.so_tien), 0);', 'const tongHoan = hoanTra.reduce((t, h) => t + Number(h.so_tien) / 2, 0);', 1)],
   r'· Báo cáo: hoàn trả · ', NHANH),
  ('VS-HUY-BO-VI', [(O, 'const viCon = Number(order.balance_amount || 0), tienMat', 'const viCon = 0, tienMat', 1)], r'huỷ .*· Tiền vào ví · ', NHANH),
  # (bổ sung — mỗi đại lượng còn lại một đột biến riêng)
  ('VS-QUA-KHONG-GHI', [(O, 'quaDon -= r.qua || 0;', 'quaDon -= 0;', 1)], r'· Phần quà chào mừng · ', NHANH),
  ('VS-PHI-KHACH-GHI-SAI', [(O, 'maGhiDon?.code || null, phiKhachTra,', 'maGhiDon?.code || null, phiKhachTra + 1000,', 1)], r'· Phí giao khách trả · ', NHANH),
  ('VS-APP-CON-LAI', [(DA, 'giu_vi: p.giu_vi, con_lai: p.con_lai', 'giu_vi: p.giu_vi, con_lai: p.con_lai + 1000', 1)], r'· Còn phải trả · .*đặt đơn App', NHANH),
  ('VS-BILL-TONG', [(HD, 'const tongDon = so(o.total);', 'const tongDon = so(o.total) + 1000;', 1)], r'· Tổng phải trả · ', NHANH),
  ('VS-BILL-TIEN-MON-GOC', [(HD, 'thanh_tien: (hang ?? goc) * sl,', 'thanh_tien: goc * sl,', 1)], r'· Tiền món \(sau giảm từng dòng\) · ', NHANH),
  ('BV-VI-LE-KHONG-GHI', [(O, "if (tron?.trang_thai === 'vao_vi') {", 'if (false) {', 1)], r'· Ví đổi · ', NHANH),
  ('VS-BAO-CAO-TONG', [(RP, "as cancelled_orders,\n        SUM(CASE WHEN ${DT} THEN total ELSE 0 END)", "as cancelled_orders,\n        SUM(CASE WHEN ${DT} THEN total + 1 ELSE 0 END)", 1)],
   r'· Tổng phải trả · .*báo cáo ngày', NHANH),
  # (soát vòng 1) nơi / số bắt buộc + chặn đúng mã
  ('BV-APP-CHI-TIET-RONG', [(DA, 'mon, hoa_don: r.loai ? await hoaDonCua(r.oid, !!r.ma_app) : [] };', '};', 1)], r'· Thiếu nơi · bill trong App', NHANH),
  ('VS-MAN-KHACH-CAM-ON-THU', [(MK, 'const c = { so_tien: tienMatThu(p),', 'const c = { so_tien: tienMatThu(p) + 1000,', 1)],
   r'· (Tiền mặt thu|Chuyển khoản) · màn khách cảm ơn', NHANH),
  ('VS-MAN-KHACH-DANG-THU-TONG', [(MK, "thu: { phien_id: p.id, qr: p.qr, noi_dung: p.noi_dung, tong: p.tong,", "thu: { phien_id: p.id, qr: p.qr, noi_dung: p.noi_dung, tong: p.tong + 1000,", 1)],
   r'· Tổng phải trả · .*màn khách đang thu', NHANH),
  # thực thu = doiSoat.soSach: quên cộng phần làm tròn tiền mặt (đột biến hằng số +1 trên tổng ngày triệt tiêu trong hiệu sau − trước → SỐNG, đã thay)
  ('VS-THUC-THU-BO-LAM-TRON', [('server/utils/doiSoat.js', "const cot = cach === 'cash' ? 'cash_amount + COALESCE(o.lam_tron, 0)' : 'transfer_amount';",
   "const cot = cach === 'cash' ? 'cash_amount' : 'transfer_amount';", 1)], r'· Thực thu \(Đối soát\) · ', NHANH),
  ('BV-BAT-BUOC-TAT', [(SO, '  for (const [ten, ds] of Object.entries(bb)) {', '  for (const [ten, ds] of Object.entries({})) {', 1)], r'✗ K9 nơi bắt buộc vắng', BAI),
  # (soát vòng 2) khai báo đủ, "k?" khi trọng tài mong ≠ 0, điểm tờ in, mã thoát
  ('BV-KHAI-BAO-TAT', [(SO, '    if (la.length) hong.push(', '    if (false) hong.push(', 1)], r'✗ K9 (nơi|số) đọc được mà không khai', BAI),
  ('VS-KHAI-BAO-HOI-KHONG-BAT', [(SO, "return dk === undefined || (!vang(m[dk || k]) && m[dk || k] !== 0);", "return dk === undefined;", 1)], r'✗ K9 "tra_lai\?" vắng khi trọng tài mong trả lại', BAI),
  ('VS-KHAI-BAO-DIEU-KIEN-SAI-KHOA', [(SO, "m[dk || k]) && m[dk || k] !== 0);", "m[k]) && m[k] !== 0);", 1)], r'✗ K9 \[K5\] "vi_doi\?tien_le_vi"', BAI),
  ('BV-THIEU-SO-TU-DUNG-TAT', [(SO, "const thieu = ks.filter((k) => vang(v[k]));", "const thieu = [];", 1)], r'✗ K12 ', BAI),
  ('VS-MEM-KHONG-XEP-CHONG', [(TT, "while (kq.chan && (d = boMem(d, kq.chan))) kq = tinhDon(d);", "while (kq.chan && (d = boMem(don, kq.chan))) { kq = tinhDon(d); break; }", 1)], r'✗ T12 App Giờ vàng \+ mã % \+ voucher %', BAI),
  ('VS-DIEM-TO-BO-MUC', [(DN, "soTien(to.diem.find((d) => d.khoa === 'diem_cong')?.tien ?? '0')", '0', 1)], r'✗ K9 điểm tờ in', BAI),
  ('VS-CHAY-THOAT-0', [(CH, '    return soHong ? 1 : 0;', '    return 0;', 1)], r'✗ K11 ', BAI),
  ('VS-CHAN-BAT-KY-LOI', [(SO, "(typeof m === 'string' ? loi?.code === m :", "(typeof m === 'string' ? !!loi :", 1)], r'✗ K10 ', BAI),
  ('VS-BAO-CAO-TK-GAP-DOI', [(RP, 'THEN balance_amount ELSE 0 END) as balance_revenue', 'THEN balance_amount * 2 ELSE 0 END) as balance_revenue', 1)], r'· Trừ tài khoản · .*báo cáo ngày', NHANH),
  ('VS-BAO-CAO-CK-GAP-DOI', [(RP, 'THEN transfer_amount ELSE 0 END) as transfer_revenue', 'THEN transfer_amount * 2 ELSE 0 END) as transfer_revenue', 1)], r'· Chuyển khoản · .*báo cáo ngày', NHANH),
  # (soát vòng 2) đại lượng đã có đơn mà chưa có đột biến; số vắng ở nơi có điều kiện; phí giao của hãng
  # giá cỡ Thường của món nhiều cỡ (A) lấy sai — đột biến mọi món một cỡ làm SẬP đơn mẫu của giả lập lúc dựng (kich_ban.js "nợ mẫu" ghi số cứng) → LẠC, đã thu hẹp
  ('VS-GIA-GOC', [(CL, 'ten_ngan: goc.ten_ngan, gia: p.price, he_so: 1 }]);', 'ten_ngan: goc.ten_ngan, gia: p.price + 1000, he_so: 1 }]);', 1)], r'· Tạm tính · ', NHANH),
  ('VS-GIA-CO-LON', [(CL, 'gia: Number(d.gia), he_so: Number(d.he_so)', 'gia: Number(p.price), he_so: Number(d.he_so)', 1)], r'· Tạm tính · ', NHANH),
  ('VS-TOPPING-BO-SO-PHAN', [(TP, 'quantity: phan * sl, unit_price: p.price, total_price: p.price * phan * sl,', 'quantity: sl, unit_price: p.price, total_price: p.price * sl,', 1)],
   r'· Tạm tính · ', NHANH),
  ('VS-HANG-TREN-TOPPING', [(O, 'if (khongGiam(it)) continue; // không giảm giá thẻ', 'if (khongGiam(it) || it.cha != null) continue; // không giảm giá thẻ', 1)], r'· Giảm hạng · ', NHANH),
  ('VS-DIEM-TINH-SHIP', [(DT, 'Math.min(tra, Number(dong.total) || 0) - (Number(dong.shipping_fee) || 0)', 'Math.min(tra, Number(dong.total) || 0)', 1)], r'D34 App · Điểm cộng · ', NHANH),
  ('VS-DIEM-HE-SO-MON', [(DT, 'heSoDiemHopLe(Number(d.tich_diem)) ? Number(d.tich_diem) : 1);', '1);', 1)], r'D23 .*· Điểm cộng · ', NHANH),
  ('VS-BILL-APP-BO-GV', [(QH, "if (tien.giam_flash > 0 && hien('giam_flash'))", "if (false && hien('giam_flash'))", 1)], r'· Giảm Giờ vàng · bill trong App', NHANH),
  ('VS-BILL-GIAM-MA', [(HD, 'const giamMa = Math.max(0, so(o.subtotal) - giamHang - giamFlash - giamDot + so(o.shipping_fee) - so(o.total));', 'const giamMa = 0;', 1)],
   r'· Mã giảm · tờ in quầy', NHANH),
  ('VS-TONG-BO-DOT', [(O, 'subtotal - flashDiscountAmount - giamDot - tierDiscountAmount - finalDiscountAmount - giamVoucher + phiKhachTra,',
   'subtotal - flashDiscountAmount - tierDiscountAmount - finalDiscountAmount - giamVoucher + phiKhachTra,', 1)], r'· Tổng phải trả · ', NHANH),
  ('VS-CON-LAI-PHIEN', [(GC, 'con_lai: p.con_lai, lam_tron: lamTronPhien(p),', 'con_lai: p.con_lai + 1000, lam_tron: lamTronPhien(p),', 1)], r'· Còn phải trả · phiên thu', NHANH),
  ('VS-PHI-GIAO-BAO-SAI', [(AH, 'phi = so(d.total_price ?? d.total_fee);', 'phi = so(d.total_price ?? d.total_fee) + 1000;', 1)], r'· Phí giao gốc · ', NHANH),
  ('BV-MAN-KHACH-CAM-ON-BO-SO-TIEN', [(MK, 'const c = { so_tien: tienMatThu(p), tru_tai_khoan:', 'const c = { tru_tai_khoan:', 1)], r'· Thiếu số · màn khách cảm ơn', NHANH),
  ('BV-HOA-DON-BO-DIEM', [(HD, '    diem: await dungDiem(o),', '    diem: null,', 1)], r'· Thiếu số · hoá đơn máy chủ: .*Điểm cộng', NHANH),
  ('BV-TO-IN-BO-DIEM-CONG', [(QH, "if (diem.cong !== 0 && hien('diem_cong'))", "if (false && hien('diem_cong'))", 1)], r'· Điểm cộng · tờ in quầy', NHANH),
  # soát vòng 3: số màn / tờ in vẽ mà bộ kiểm chưa đọc — mỗi trường một đột biến vào code thật
  ('VS-GIO-QUAY-MA-GIAM', [(O, 'tier_discount: tierDiscountAmount, discount_amount: finalDiscountAmount + giamOMa,', 'tier_discount: tierDiscountAmount, discount_amount: finalDiscountAmount + giamOMa + 1000,', 1)], r'· Mã giảm · giỏ quầy', NHANH),
  ('VS-DON-TONG-GIAM', [(O, 'maGhiDon?.gia_tri || 0, totalDiscountAmount,', 'maGhiDon?.gia_tri || 0, totalDiscountAmount + 1000,', 1)], r'· Tổng giảm .* · đơn đã ghi', NHANH),
  ('VS-TO-IN-TIEN-LE-VI', [(QH, "CHU_LAM_TRON.tien_le_vi, tien: '+' + dinhDangTien(lt.so_tien)", "CHU_LAM_TRON.tien_le_vi, tien: '+' + dinhDangTien(lt.so_tien + 1000)", 1)], r'· Tiền lẻ cộng vào ví · tờ in quầy', NHANH),
  ('VS-TO-IN-SO-DU-VI', [(QH, 'tien: dinhDangTien(lt.so_du_vi_sau)', 'tien: dinhDangTien(lt.so_du_vi_sau + 1000)', 1)], r'· Ví đổi · tờ in quầy', NHANH),
  ('VS-TO-IN-TIEN-THUA', [(QH, 'CHU_LAM_TRON.tien_thua(dinhDangTien(lt.so_tien)', 'CHU_LAM_TRON.tien_thua(dinhDangTien(lt.so_tien + 1000)', 1)], r'· Tiền thừa chờ nhận bằng mã bill · tờ in quầy', NHANH),
  ('VS-MAN-KHACH-TIEN-THUA', [(MK, 'Object.assign(c, { tien_thua: m.tien_thua,', 'Object.assign(c, { tien_thua: m.tien_thua + 1000,', 1)], r'· Tiền thừa chờ nhận bằng mã bill · màn khách cảm ơn', NHANH),
  ('BV-BILL-APP-BO-DIEM', [(DH, 'for (const d of [...to.thanh_toan, ...to.diem])', 'for (const d of [...to.thanh_toan])', 1)], r'· Thiếu số · bill trong App: .*Điểm cộng', NHANH),
  ('BV-NHAP-MA-BO-TIEN-THUA', [(NM, 'tien_thua: Number(kq.tien_thua) || 0,', '', 1)], r'· Thiếu số · trả lời nhập mã: Tiền vào ví', NHANH),
  ('BV-TO-IN-BO-O-MA-DIEM', [(QH, "if (m.diem > 0 && hien('ma_diem')) maDiem =", "if (false && hien('ma_diem')) maDiem =", 1)], r'· Thiếu số · tờ in quầy: Điểm hứa', NHANH),
  # ── DAY: tổ hợp hiếm — chỉ tầng đầy đủ bắt (mã một món + hai dòng cùng món khác cỡ) ──
  ('VS-MOT-MON-CHON-LY-RE', [(IS, MOT_MON, MOT_MON.replace('price >', 'price <'), 1)], r'· Mã giảm · ', DAY),
  # chiều ngược: CÙNG đột biến, tầng nhanh phải SỐNG (đơn cố định không có hai dòng cùng món khác giá) — chứng minh chỉ tầng đầy đủ bắt
  ('XN-MOT-MON-TANG-NHANH-KHONG-BAT', [(IS, MOT_MON, MOT_MON.replace('price >', 'price <'), 1)], r'· Mã giảm · ', NHANH, 'SỐNG'),
]
LENH = {BAI: ['cong_cu/thu_KHOPTIEN1.js'], NHANH: ['cong_cu/khop/chay.js'], DAY: ['cong_cu/khop/chay.js', '--so', '500', '--hat', '7']}
HAN = {BAI: 300, NHANH: 600, DAY: 3000}


def kiem_neo():
  """Mỗi chuỗi gốc khớp ĐÚNG số lần ghi sẵn trên code thật — neo hỏng lộ ra trước khi chạy (soát vòng 1: VS-BAO-CAO-TONG khớp 2 lần)."""
  loi = []
  for t, thay, *_ in DOT_BIEN:
    for f, goc, _moi, n in thay:
      c = open(os.path.join(GOC, f), encoding='utf-8').read().count(goc)
      if c != n: loi.append(f'{t}: {f} khớp {c} lần, cần {n}')
  return loi


def ban_sao(thay):
  """Chép server/ + cong_cu/ + client/src ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_khoptien1_')
  shutil.copytree(os.path.join(GOC, 'server'), os.path.join(tmp, 'server'), ignore=shutil.ignore_patterns('node_modules'))
  shutil.copytree(os.path.join(GOC, 'cong_cu'), os.path.join(tmp, 'cong_cu'), ignore=shutil.ignore_patterns('node_modules'))
  os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules'))
  shutil.copytree(os.path.join(GOC, 'client', 'src'), os.path.join(tmp, 'client', 'src'))
  shutil.copy(os.path.join(GOC, 'client', 'package.json'), os.path.join(tmp, 'client', 'package.json'))   # ES module cho hoaDon.js
  os.symlink(os.path.join(GOC, 'client', 'node_modules'), os.path.join(tmp, 'client', 'node_modules'))
  os.makedirs(os.path.join(tmp, 'tu_chay'))
  shutil.copy(os.path.join(GOC, 'tu_chay', 'cau_hinh.json'), os.path.join(tmp, 'tu_chay', 'cau_hinh.json'))   # A1 của giả lập đọc ten_mien_production
  for f, goc, moi, n in thay:
    p = os.path.join(tmp, f)
    if not os.path.realpath(p).startswith(os.path.realpath(tmp) + os.sep):
      return tmp, f'{f}: đích ghi nằm NGOÀI thư mục tạm'   # K5
    s = open(p, encoding='utf-8').read()
    if s.count(goc) != n:
      return tmp, f'{f}: khớp {s.count(goc)} lần, cần {n}'
    open(p, 'w', encoding='utf-8').write(s.replace(goc, moi))
  return tmp, None


def chay_bai(tmp, nhom):
  r = subprocess.run(['node', os.path.join(tmp, LENH[nhom][0]), *LENH[nhom][1:]], cwd=tmp, capture_output=True, text=True, timeout=HAN[nhom])
  return r.returncode, re.sub(r'\x1b\[\d+m', '', (r.stdout or '') + (r.stderr or ''))


def co_dong_tong(nhom, ra):
  return re.search(r'\d+ đạt · \d+ hỏng' if nhom == BAI else r'Khớp tiền: \d+ đơn · \d+ phép · \d+ chỗ hỏng', ra)


def dong_hong(ra):
  return [l.strip() for l in ra.splitlines() if l.strip().startswith('✗')]


def cap_so(dong):
  """Dòng ✗ → tập "(đơn) · (đại lượng) · (nơi số)" — mỗi nơi một phần tử (soát vòng 2: đột biến chỉ làm MẤT một nơi khỏi dòng nền cũng đổi chữ cả
  dòng; so nguyên dòng thì tính oan là BẮT). Dòng không có dạng nơi-số (Thiếu nơi, chặn…) → chính nó."""
  p = dong.split(' · ')
  return {dong} if len(p) < 3 else {f'{p[0]} · {p[1]} · {x}' for x in p[2:]}


def lech_tt(cap, dong):
  """Cặp (… · nơi số) có số KHÁC số trọng tài của dòng — chứng cứ in dòng chứa cặp này (soát vòng 3: cặp đầu theo chữ thường là nơi không đổi)."""
  t = dong.rsplit(' · trọng tài ', 1)
  return len(t) == 2 and not cap.endswith(' ' + t[1]) and not cap.endswith('trọng tài ' + t[1])


def tap_cap(dongs):
  return set().union(*[cap_so(d) for d in dongs]) if dongs else set()


def chay(ten, thay, mau, nhom, nen, phai='BẮT'):
  kq = chay_mot(ten, thay, mau, nhom, nen)
  return kq if phai == 'BẮT' else (ten, 'ĐÚNG' if kq[1] == phai else 'SAI', f'phải {phai}, ra {kq[1]}: {kq[2]}')


def chay_mot(ten, thay, mau, nhom, nen):
  tmp, loi = ban_sao(thay)
  try:
    if loi:
      return ten, 'HỎNG', loi
    ma, ra = chay_bai(tmp, nhom)
    if not co_dong_tong(nhom, ra):
      return ten, 'LẠC', 'bài sập (không in dòng tổng): ' + (ra.strip().splitlines()[-1][:160] if ra.strip() else '')
    if nhom == BAI:   # BAI: đối chứng xanh trọn, dòng ca thử có " · " trong tên → xét nguyên dòng (soát vòng 3: tách cặp làm méo chứng cứ)
      moi = dong_hong(ra) if ma != 0 else []
      goc = {l: l for l in moi}
    else:   # BẮT chỉ khi có (đơn, đại lượng, nơi, số) MỚI — mất nơi / đổi chữ dòng nền không tính
      goc = {c: d for d in dong_hong(ra) for c in cap_so(d)}
      moi = sorted(set(goc) - tap_cap(nen))
    if not moi:
      return ten, 'SỐNG', 'không có dòng lệch mới'
    khop = sorted((l for l in moi if re.search(mau, l)), key=lambda c: not lech_tt(c, goc[c]))   # cặp có số KHÁC trọng tài lên trước
    return (ten, 'BẮT', goc[khop[0]][:200]) if khop else (ten, 'LẠC', f'dòng mới không khớp {mau}: ' + ' | '.join(h[:80] for h in moi[:3]))
  except subprocess.TimeoutExpired:
    return ten, 'LẠC', f'quá hạn {HAN[nhom]} s'
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


def doi_chung(nhom):
  """Bản chưa đột biến, chạy HAI lần: tập dòng ✗ phải bằng nhau (BAI: phải xanh trọn). Trả (ok, mô tả, tập dòng)."""
  tap = []
  for _ in range(1 if nhom == BAI else 2):
    tmp, _l = ban_sao([])
    try:
      ma, ra = chay_bai(tmp, nhom)
    finally:
      shutil.rmtree(tmp, ignore_errors=True)
    m = co_dong_tong(nhom, ra)
    if not m:
      return False, 'không in dòng tổng: ' + ra[-200:], set()
    if nhom == BAI and ma != 0:
      return False, m.group(0) + ' · ' + ' | '.join(h[:200] for h in dong_hong(ra)), set()
    tap.append(set(dong_hong(ra)))
  if len(tap) == 2 and tap[0] != tap[1]:
    return False, f'hai lần đối chứng ra dòng lệch KHÁC nhau ({len(tap[0] ^ tap[1])} dòng) — không tất định', set()
  return True, f'{m.group(0)} · {len(tap[0])} dòng lệch thật làm nền', tap[0]


if __name__ == '__main__':
  if '--help' in sys.argv or '-h' in sys.argv:
    print(__doc__); sys.exit(0)
  neo = kiem_neo()
  if '--liet-ke' in sys.argv:
    for t, _th, _m, n, *p in DOT_BIEN: print(f'{t}  ({n}{", phải " + p[0] if p else ""})')
    print(f'{len(DOT_BIEN)} đột biến · neo hỏng {len(neo)}' + ''.join('\n  ' + l for l in neo))
    sys.exit(1 if neo else 0)
  if neo:
    sys.exit('neo hỏng — sửa trước khi chạy:\n  ' + '\n  '.join(neo))
  chon = [a for a in sys.argv[1:] if not a.startswith('--')]
  ds = [d for d in DOT_BIEN if not chon or d[0] in chon]
  if chon and len(ds) != len(chon):
    sys.exit('tên không có trong danh sách: ' + ', '.join(set(chon) - {d[0] for d in ds}))
  nen = {}
  for nhom in [n for n in (BAI, NHANH, DAY) if any(d[3] == n for d in ds)]:
    ok, mo_ta, tap = doi_chung(nhom)
    print(f'ĐỐI CHỨNG {nhom} (bản chưa đột biến): {"ỔN" if ok else "HỎNG"} · {mo_ta}', flush=True)
    if not ok:
      sys.exit('đối chứng hỏng — không chạy đột biến (K3)')
    nen[nhom] = tap
  with ThreadPoolExecutor(max_workers=4) as ex:
    kq = list(ex.map(lambda d: chay(*d[:4], nen[d[3]], *d[4:]), ds))
  for ten, tt, ghi in kq: print(f'{tt:5} {ten} — {ghi}')
  dem = {t: sum(1 for _, x, _ in kq if x == t) for t in ('BẮT', 'SỐNG', 'HỎNG', 'LẠC', 'ĐÚNG', 'SAI')}
  print(f'TỔNG {len(kq)} đột biến · BẮT {dem["BẮT"]} · SỐNG {dem["SỐNG"]} · HỎNG {dem["HỎNG"]} · LẠC {dem["LẠC"]} · chiều ngược ĐÚNG {dem["ĐÚNG"]} · SAI {dem["SAI"]}')
  sys.exit(0 if dem['BẮT'] + dem['ĐÚNG'] == len(kq) else 1)
