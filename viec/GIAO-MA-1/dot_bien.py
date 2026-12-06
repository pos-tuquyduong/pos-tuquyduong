#!/usr/bin/env python3
"""GIAO-MA-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/GIAO-MA-1/dot_bien.py [tên...]          (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/GIAO-MA-1/dot_bien.py --liet-ke          (chỉ in danh sách)

Khuôn viec/GIAO-MA-TAI-1/dot_bien.py: chép server/, client/dist/assets, cong_cu/gia_lap, HOP_DONG_API_KH.md và bài thử ra thư mục tạm
(BẢN CHÉP THẬT — chỉ node_modules nối symlink), thay chuỗi (mỗi chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy bài thử TRONG bản sao.
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
GH, OD, GC, RT, KH = 'server/utils/giaoHang.js', 'server/routes/orders.js', 'server/utils/giuCho.js', 'server/routes/giao-hang.js', 'server/routes/kh/giao.js'
BAI = 'cong_cu/thu_GIAOMA1.js'
CHEP_FILE = [BAI, 'HOP_DONG_API_KH.md', 'client/src/utils/hoaDon.js', 'client/package.json']
HD = 'client/src/utils/hoaDon.js'
TO_PHI_GOC = "(tien.phi_giao || 0) + giamShip + giamAha > 0 && hien('phi_giao')) dongTien.push(dong('phi_giao', '+' + dinhDangTien((tien.phi_giao || 0) + giamShip + giamAha)));"
TO_DONG_MA = "  if (giamAha > 0 && hien('phi_giao')) dongTien.push({ khoa: 'ma_ahamove', ten: 'Mã Ahamove', tien: '−' + dinhDangTien(giamAha), dam: false });\n"
CHEP_THU_MUC = ['server', 'client/dist/assets', 'cong_cu/gia_lap']

GIU_LUOT = "    WHERE m.id = ? AND ${CON_LUOT}`, [phienId, orderId, trangThai, getNow(), cheDo, maId, homNay(), getNow()]);\n  return g.changes === 1;"
NHA_HUY = "  await nhaMa(tx, order.id);   // GIAO-MA-1: huỷ trước khi gọi xe → lượt mã về kho\n"
NHA_XOA = "  await nhaMa(tx, orderId);   // GIAO-MA-1: TRƯỚC khi xoá chuyến (nhaMa đọc chuyến để biết đã gọi xe chưa)\n"
NHA_HOAN = "  await nhaMa(tx, orderId);   // GIAO-MA-1: chưa gọi xe → lượt mã về kho (đã gọi xe → nhaMa không nhả)\n"
NHA_DA_GOI = "\n  AND NOT EXISTS (SELECT 1 FROM pos_giao_chuyen c WHERE c.order_id = ? AND c.ma_ahamove IS NOT NULL)`, [getNow(), orderId, orderId]);"
NGUONG = "if (!cd.ma_bat || tienMon < cd.ma_nguong) return null;"
THU_HONG = "if (e.code === 'AHAMOVE_TU_CHOI') { await run('UPDATE pos_ma_ahamove SET hong = 1 WHERE id = ?', [m.id]); continue; }"
CHENH = "[giam, nguon] = chenh > 0 ? [Math.min(chenh, phiGoc), 'ahamove'] : [giamKhai(m, phiGoc), 'khai'];"
KHAI_TRAN = "Math.min(Math.floor(phiGoc * Number(m.gia_tri) / 100), Number(m.tran) || 0)"
KHAI_PHI = "return Math.max(0, Math.min(x, phiGoc));"
THU_LAI = "if (!maKm || e.code !== 'AHAMOVE_TU_CHOI') throw e;"
DANH_DAU_HONG = "    if (boMa && n.changes === 1) await run('UPDATE pos_ma_ahamove SET hong = 1 WHERE id = ?', [c.ma_aha_id]);\n"
CHE_MA = "ma: laQuanLy(user) ? m.ma : cheMa(m.ma)"
CHOT_CHUYEN = "if (!(await chuyenGiuSangDung(tx, phienId, orderId))) {"
GIU_PHIEN = "if (tinh.chiTiet?.ma_aha_id && !(await giaoHang.giuMaChoPhien("
DANG_CHIEM_PHIEN = "p.trang_thai = 'cho' AND p.het_han > ?"
CHO_KHACH = "const giamAha = maAha?.cho_khach ? maAha.giam : 0;"
TINH_LAI = "uuDai = uuDaiVoiPhi(finalShippingFee - giamAha);"
CHENH_RIENG = "const chenhRieng = (c) => Number(c.chenh || 0) + duocGiam(c);"
QUAN_BU = "const quanBuMa = (c) => (c.che_do_aha === 'cho_khach' &&"
GHI_APP = "      giam_ma_ahamove: kq.giam_aha });"
MA_HET = "return (await giuLuot(tx, { maId: ma.ma_aha_id, orderId, trangThai: 'dung', cheDo: ma.che_do })) ? true : 'ma_het';"
SAP_HET = "sap_het: !!cd.ma_bat && con <= MA_SAP_HET,"
THU_THEO_HAN = "ORDER BY (m.han IS NULL), m.han, m.id LIMIT ${MA_THU_TOI_DA}"
CONG_TAC_BP = "const maKm = cd.ma_bat ? await thuMa("
CUA_DAN = "router.post('/ma-aha/dan', authenticate, chiQuanLy,"
HET_HAN = "(m.han IS NULL OR m.han >= ?)"
MAT_MA = "UPDATE pos_giao_chuyen SET ma_aha_id = NULL, ma_hong = 1 WHERE order_id = ?"
CHOT_DU_LUOT = "\n    AND (SELECT m.luot_tong FROM pos_ma_ahamove m WHERE m.id = pos_ma_ahamove_dung.ma_id) > (SELECT COUNT(*) FROM pos_ma_ahamove_dung d\n      WHERE d.ma_id = pos_ma_ahamove_dung.ma_id AND d.id <> pos_ma_ahamove_dung.id AND ${DANG_CHIEM})`, [orderId, getNow(), phienId, getNow()]);"
KHO_CON = "  const con = await conLuotMa();\n  return { con, sap_het: !!cd.ma_bat"
DA_GIAM = "    .concat(ct.giam_aha > 0 ? [{ loai: 'ma_ahamove', so_tien: ct.giam_aha }] : [])"
PHI_GIAO = "phi_giao: gio.giao ? ct.shipping_fee + ct.giam_ship + (ct.giam_aha || 0) : 0,"
CACH_NHAN = " || (ext.c?.che_do_aha === 'cho_khach' && Number(ext.c.giam_aha) > 0) ? 'giao' : 'tai_quan'"
GIU_MA = "'VOUCHER_SHIP_CAN_GIAO', 'MA_AHA_DA_HET'];"
DT = "server/utils/donThu.js"
DT_BANG = "  'pos_ma_ahamove_dung',   // GIAO-MA-1"
GIAM_KHACH = "giam_khach: tong((x) => (x.status === 'completed' && x.che_do_aha === 'cho_khach' ? Number(x.giam_aha || 0) : 0)),"
TOM_TAT = "  if (!(await docCaiDat()).ma_bat) return null;\n  const con = await conLuotMa();"
DA = 'server/utils/donApp.js'
NGUONG_TIEN = "await giaoHang.maChoDon(baoPhiGiao, Math.max(0, tienMonThuong - flashDiscountAmount - tierDiscountAmount - finalDiscountAmount - giamVoucher),"
LIST_CHENH = "chenh: c.phi_that == null ? c.chenh : chenhRieng(c),"
QUAN_BU_DS = "quan_bu: tong((x) => (daChay(x) ? Math.max(0, chenhRieng(x)) : 0)),"
GHI_NGUON = "ma?.giam ?? null, ma ? bp.nguon_giam : null, ma?.che_do ?? null"
THEO_AHA = "theo_ahamove: ds.filter((x) => x.nguon_giam === 'ahamove').length,"
THEO_KHAI = "theo_khai: ds.filter((x) => x.nguon_giam === 'khai').length,"
TOM_TAT_CON = "  if (!(await docCaiDat()).ma_bat) return null;\n  const con = await conLuotMa();"
CUA_NHIEU = "router.post('/ma-aha/nhieu-luot', authenticate, chiQuanLy,"
HAN_THAT = "!Number.isNaN(ngay.getTime()) && "


# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # A1 / A2 — cài đặt, kho, quyền
  ('BV-cua-dan-quyen', [(RT, CUA_DAN, "router.post('/ma-aha/dan', authenticate,", 1)], r'✗ A2 nhân viên thường dán mã'),
  ('BV-che-ma', [(GH, CHE_MA, 'ma: m.ma', 1)], r'✗ A3'),
  ('VS-che-ca-quan-ly', [(GH, CHE_MA, "ma: user?.role === 'owner' ? m.ma : cheMa(m.ma)", 1)], r'✗ A3'),
  ('VS-sap-het-nho-hon', [(GH, SAP_HET, 'sap_het: !!cd.ma_bat && con < MA_SAP_HET,', 1)], r'✗ A2 còn đúng 5'),
  ('VS-sap-het-nguong-6', [(GH, SAP_HET, 'sap_het: !!cd.ma_bat && con <= MA_SAP_HET + 1,', 1)], r'✗ A2 còn đúng 5'),
  ('VS-han-qua-ngay', [(GH, HET_HAN, '(m.han IS NULL OR m.han > ?)', 1)], r'✗ B1 mã hạn ĐÚNG hôm nay'),
  # B1 — gắn mã, giành lượt, nhả lượt
  ('BV-giu-luot-dieu-kien', [(GH, GIU_LUOT, "    WHERE m.id = ?`, [phienId, orderId, trangThai, getNow(), cheDo, maId]);\n  return g.changes === 1;", 1)], r'✗ B1 hai (đơn|phiên) cùng lúc tranh mã'),
  ('VS-giu-luot-bo-changes', [(GH, GIU_LUOT, GIU_LUOT.replace('return g.changes === 1;', 'return true;'), 1)], r'✗ B1 hai (đơn|phiên) cùng lúc tranh mã'),
  ('BV-ma-het-409', [(GH, MA_HET, "await giuLuot(tx, { maId: ma.ma_aha_id, orderId, trangThai: 'dung', cheDo: ma.che_do }); return true;", 1)], r'✗ B1 hai đơn cùng lúc tranh mã'),
  ('BV-giu-cho-phien', [(GC, GIU_PHIEN, "if (false && tinh.chiTiet?.ma_aha_id && !(await giaoHang.giuMaChoPhien(", 1)], r'✗ B1 tạo phiên thanh toán'),
  ('VS-giu-khong-xet-phien', [(GH, DANG_CHIEM_PHIEN, "p.trang_thai IS NOT NULL AND ? IS NOT NULL", 1)], r'✗ B1 huỷ phiên'),
  ('BV-chot-chuyen-dung', [(GH, CHOT_CHUYEN, "if (false && !(await chuyenGiuSangDung(tx, phienId, orderId))) {", 1)], r'✗ B1 thanh toán xong'),
  ('BV-nguong', [(GH, NGUONG, "if (!cd.ma_bat) return null;", 1)], r'✗ B1 ngưỡng'),
  ('VS-nguong-lon-hon', [(GH, NGUONG, NGUONG.replace('tienMon < ', 'tienMon <= '), 1)], r'✗ B1 tiền món 100000'),
  ('VS-nguong-bo-cong-tac', [(GH, NGUONG, "if (tienMon < cd.ma_nguong) return null;", 1)], r'✗ K5 báo phí lúc công tắc BẬT'),
  ('BV-cong-tac-bao-phi', [(GH, CONG_TAC_BP, "const maKm = true ? await thuMa(", 1)], r'✗ K5 công tắc TẮT'),
  ('VS-het-han-truoc', [(GH, THU_THEO_HAN, "ORDER BY m.id LIMIT ${MA_THU_TOI_DA}", 1)], r'✗ B1 hết hạn trước dùng trước'),
  ('BV-nha-huy', [(GH, NHA_HUY, '', 1)], r'✗ B1 huỷ đơn trước khi gọi xe'),
  ('BV-nha-xoa', [(GH, NHA_XOA, '', 1)], r'✗ B1 xoá đơn trước khi gọi xe'),
  ('BV-nha-hoan', [(GH, NHA_HOAN, '', 1)], r'✗ B1 hoàn tiền đơn giao CHƯA gọi xe'),
  ('VS-nha-ca-da-goi-xe', [(GH, NHA_DA_GOI, "`, [getNow(), orderId]);", 1)], r'✗ B1 chuyến ĐÃ gọi xe'),
  # B2 — mã hỏng, thử mã kế
  ('BV-danh-dau-hong', [(GH, THU_HONG, "if (e.code === 'AHAMOVE_TU_CHOI') { continue; }", 1)], r'✗ B2 BAD'),
  ('VS-hong-ca-khi-ban', [(GH, THU_HONG, THU_HONG.replace("e.code === 'AHAMOVE_TU_CHOI'", "e.code === 'AHAMOVE_TU_CHOI' || e.code === 'AHAMOVE_BAN'"), 1)], r'✗ B2 Ahamove BẬN'),
  ('VS-thu-4-ma', [(GH, 'const MA_THU_TOI_DA = 3;', 'const MA_THU_TOI_DA = 4;', 1)], r'✗ B2 thử tối đa 3 mã'),
  # B3 — mức giảm, thứ tự trừ, chế độ
  ('BV-chenh-ahamove', [(GH, CHENH, "[giam, nguon] = [giamKhai(m, phiGoc), 'khai'];", 1)], r'✗ B3 \(A\) chênh Ahamove'),
  ('VS-giam-vuot-phi', [(GH, KHAI_PHI, 'return Math.max(0, x);', 1)], r'✗ B3 \(B\) khai cố định 90.000'),
  ('VS-bo-tran-phan-tram', [(GH, KHAI_TRAN, 'Math.floor(phiGoc * Number(m.gia_tri) / 100)', 1)], r'✗ B3 \(B\) khai 20%'),
  ('VS-voucher-ship-truoc-ma', [(OD, TINH_LAI, "uuDai = uuDaiVoiPhi(finalShippingFee);", 1)], r'✗ B3 thứ tự trừ'),
  ('VS-voucher-so-cu', [(OD, TINH_LAI, "const uuDaiMoi = uuDaiVoiPhi(finalShippingFee - giamAha);", 1), (OD, "      giamShip = uuDai.giam_ship;\n      phiKhachTra", "      giamShip = uuDaiMoi.giam_ship;\n      phiKhachTra", 1)], r'✗ B3 sổ voucher ship'),
  ('BV-quan-giu-khong-tru', [(OD, CHO_KHACH, "const giamAha = maAha ? maAha.giam : 0;", 1)], r'✗ B3 quán giữ'),
  ('VS-quan-du-lan-phan-giam', [(GH, CHENH_RIENG, "const chenhRieng = (c) => Number(c.chenh || 0);", 1)], r'✗ B3 Đối soát quán giữ'),
  # soát vòng 1 — đưa ĐÚNG lỗi cũ trở lại
  ('VS-chot-doc-cai-dat', [(GH, "const chot = phienId && !chiTinh;", "const chot = false;", 1)], r'✗ S1 phiên tạo xong rồi'),
  ('BV-che-do-luc-giu', [(GC, "tinh.chiTiet.che_do_aha)", ")", 1)], r'✗ S1 phiên tạo lúc "quán giữ"'),
  ('VS-giu-bo-het-han', [(GH, DANG_CHIEM_PHIEN, "p.trang_thai = 'cho' AND ? IS NOT NULL", 1)], r'✗ S1 phiên hết hạn'),
  ('VS-hong-thu-lai', [(GH, "'(m.hong = 0 AND (m.han IS NULL", "'(1 = 1 AND (m.han IS NULL", 1)], r'✗ S1 mã đã hỏng không được thử lại'),
  ('BV-chot-muon-du-luot', [(GH, CHOT_DU_LUOT, "`, [orderId, getNow(), phienId]);", 1)], r'✗ S1 chốt MUỘN'),
  ('VS-chot-muon-khong-danh-dau', [(GH, MAT_MA, MAT_MA.replace(', ma_hong = 1', ''), 1)], r'✗ S1 chốt MUỘN'),
  ('VS-thu-ma-truoc-km', [(GH, "    if (bp.km > cd.km_toi_da) return loi(400, 'QUA_KHOANG_CACH',", "    if (cd.ma_bat) await thuMa({ lay: { ...cd.diem_lay, sdt: cd.sdt_quan }, giao: d, loaiXe }, bp.phi);\n    if (bp.km > cd.km_toi_da) return loi(400, 'QUA_KHOANG_CACH',", 1)], r'✗ S1 địa chỉ quá km'),
  ('VS-kho-cat-1000', [(GH, KHO_CON, "  const con = hang.reduce((t, x) => t + (x.dung_duoc ? x.con : 0), 0);\n  return { con, sap_het: !!cd.ma_bat", 1)], r'✗ S1 kho 1.002'),
  ('BV-che-ma-ngan', [(GH, "(ma.length <= 4 ? '*'.repeat(ma.length) : ma.length >= 10 ?", "(ma.length >= 10 ?", 1)], r'✗ S1 mã ngắn'),
  ('VS-ma-hong-truoc-goi-xe', [(GH, "let kq, boMa = !!c.ma_aha_id && !c.ma_hong && !maKm;", "let kq, boMa = false;", 1)], r'✗ S1 mã của đơn bị đánh hỏng'),
  # soát vòng 2 — đường App KH, Đối soát cho khách, dải sắp hết, dọn đơn thử
  ('BV-app-giam-dong', [(DA, DA_GIAM, "    .concat([])", 1)], r'✗ S2 App báo giá giao có mã'),
  ('VS-app-giam-co-ma', [(DA, DA_GIAM, "    .concat(ct.giam_aha > 0 ? [{ loai: 'ma_ahamove', so_tien: ct.giam_aha, ma: ct.ma_aha_id }] : [])", 1)], r'✗ S2 App báo giá giao có mã'),
  ('VS-app-phi-giao-thieu-ma', [(DA, PHI_GIAO, "phi_giao: gio.giao ? ct.shipping_fee + ct.giam_ship : 0,", 1)], r'✗ S2 App báo giá giao có mã'),
  ('VS-app-cach-nhan-bo-ma', [(DA, CACH_NHAN, " ? 'giao' : 'tai_quan'", 1)], r'✗ S2 mã giảm hết phí giao'),
  ('BV-app-ma-het-khong-chuan', [(DA, GIU_MA, "'VOUCHER_SHIP_CAN_GIAO'];", 1)], r'✗ S2 App: giữ lượt mã báo hết'),
  ('BV-don-thu-khong-tra-ma', [(DT, DT_BANG, "  // GIAO-MA-1 (bỏ)", 1)], r'✗ S2 dọn đơn thử'),
  ('BV-dai-sap-het-khong-tra', [(RT, "ma_aha: await gh.tomTatMa() })", "})", 1)], r'✗ S2 màn Giao hàng'),
  ('VS-dai-sap-het-tat-van-tra', [(GH, TOM_TAT, "  const con = await conLuotMa();", 1)], r'✗ S2 màn Giao hàng: công tắc tắt'),
  ('VS-dai-sap-het-dem-ca-het-han', [(GH, "const conLuotMa = async () => Number((await queryOne(`SELECT COALESCE(SUM(m.luot_tong - ${DEM_CHIEM}), 0) AS n FROM pos_ma_ahamove m WHERE ${DUNG_DUOC}`",
                                         "const conLuotMa = async () => Number((await queryOne(`SELECT COALESCE(SUM(m.luot_tong - ${DEM_CHIEM}), 0) AS n FROM pos_ma_ahamove m WHERE 1 = 1 OR ${DUNG_DUOC}`", 1)], r'✗ A2 hai mã hết hạn không tính còn'),
  ('VS-doi-soat-khach-dem-ca-quan-giu', [(GH, GIAM_KHACH, "giam_khach: tong((x) => (x.status === 'completed' ? Number(x.giam_aha || 0) : 0)),", 1)], r'✗ B3 Đối soát quán giữ'),
  ('VS-doi-soat-khach-dem-don-chua-xong', [(GH, GIAM_KHACH, "giam_khach: tong((x) => (x.che_do_aha === 'cho_khach' ? Number(x.giam_aha || 0) : 0)),", 1)], r'✗ S2 Đối soát: đơn cho khách đã huỷ'),
  # soát vòng 3 — ngưỡng theo từng thành phần giảm; quyền; chênh thường từng chỗ gọi; nguồn giảm; hạn
  ('VS-nguong-bo-hang', [(OD, NGUONG_TIEN, NGUONG_TIEN.replace(' - tierDiscountAmount', ''), 1)], r'✗ S3 ngưỡng sau HẠNG'),
  ('VS-nguong-bo-voucher-mon', [(OD, NGUONG_TIEN, NGUONG_TIEN.replace(' - giamVoucher', ''), 1)], r'✗ S3 ngưỡng sau VOUCHER MÓN'),
  ('VS-nguong-bo-flash', [(OD, NGUONG_TIEN, NGUONG_TIEN.replace(' - flashDiscountAmount', ''), 1)], r'✗ S3 ngưỡng sau FLASH'),
  # chủ quán chốt (C) 05.12 — ngưỡng chỉ tính tiền MÓN
  ('VS-nguong-tinh-ca-the', [(OD, NGUONG_TIEN, NGUONG_TIEN.replace('Math.max(0, tienMonThuong', 'Math.max(0, subtotal'), 1)], r'✗ S4 mua THẺ 150.000 \+ món 60.000'),
  ('BV-nhieu-luot-cua', [(RT, CUA_NHIEU, "router.post('/ma-aha/nhieu-luot', authenticate,", 1)], r'✗ S3 nhân viên thường thêm'),
  ('VS-the-giao-hang-chenh-tho', [(GH, LIST_CHENH, "chenh: c.chenh,", 1)], r'✗ S3 quán giữ \+ voucher ship'),
  ('VS-doi-soat-quan-bu-tho', [(GH, QUAN_BU_DS, "quan_bu: tong((x) => (daChay(x) ? Math.max(0, Number(x.chenh || 0)) : 0)),", 1)], r'✗ S3 quán giữ \+ voucher ship'),
  ('BV-chuyen-khong-ghi-nguon', [(GH, GHI_NGUON, "ma?.giam ?? null, null, ma?.che_do ?? null", 1)], r'✗ S3 nguồn giảm'),
  ('VS-doi-soat-theo-ahamove', [(GH, THEO_AHA, "theo_ahamove: ds.filter((x) => x.nguon_giam === 'khai').length,", 1)], r'✗ S3 nguồn giảm'),
  ('VS-doi-soat-theo-khai', [(GH, THEO_KHAI, "theo_khai: ds.filter((x) => x.nguon_giam === 'ahamove').length,", 1)], r'✗ S3 nguồn giảm'),
  ('BV-dai-sap-het-cat-1000', [(GH, TOM_TAT_CON, "  if (!(await docCaiDat()).ma_bat) return null;\n  const con = (await docKhoMa({ role: 'staff' })).ds.reduce((t, x) => t + (x.dung_duoc ? x.con : 0), 0);", 1)], r'✗ S1 kho 1.002'),
  ('BV-han-ngay-khong-co', [(GH, HAN_THAT, "", 1)], r'✗ S3 hạn "2099-13-45"'),
  # B4 — gọi xe: mã hỏng → quán bù
  ('BV-thu-lai-khong-ma', [(GH, THU_LAI, "throw e;", 1)], r'✗ B4 báo phí nhận mã'),
  ('VS-thu-lai-moi-loi', [(GH, THU_LAI, "if (!maKm) throw e;", 1)], r'✗ B4 Ahamove BẬN lúc tạo chuyến'),
  ('BV-ma-hong-goi-xe', [(GH, DANH_DAU_HONG, '', 1)], r'✗ B4 mã bị đánh dấu hỏng'),
  ('VS-quan-bu-sai-che-do', [(GH, QUAN_BU, "const quanBuMa = (c) => (c.che_do_aha === 'quan_giu' &&", 1)], r'✗ B4 Đối soát'),
  # (A) tờ in của quầy — phí giao gốc + dòng "Mã Ahamove"
  ('BV-to-bo-dong-ma-ahamove', [(HD, TO_DONG_MA, '', 1)], r'✗ B3 tờ in'),
  ('VS-to-phi-giao-thieu-ma', [(HD, TO_PHI_GOC, TO_PHI_GOC.replace(' + giamAha', ''), 1)], r'✗ B3 tờ in'),
  # C1 — App KH
  ('BV-app-giam-ma', [(KH, GHI_APP, "      giam_ma_ahamove: null });", 1)], r'✗ C1 báo phí App'),
]


def ban_sao(thay):
  tmp = tempfile.mkdtemp(prefix='dotbien_gm1_')
  for d in CHEP_THU_MUC:
    shutil.copytree(os.path.join(GOC, d), os.path.join(tmp, d), ignore=shutil.ignore_patterns('node_modules'))
  for f in CHEP_FILE:
    os.makedirs(os.path.dirname(os.path.join(tmp, f)) or tmp, exist_ok=True)
    shutil.copyfile(os.path.join(GOC, f), os.path.join(tmp, f))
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
  r = subprocess.run(['node', os.path.join(tmp, BAI)], cwd=tmp, capture_output=True, text=True, timeout=300)
  return r.returncode, re.sub(r'\x1b\[[0-9;]*m', '', (r.stdout or '') + (r.stderr or ''))


def chay(ten, thay, mau):
  tmp, loi = ban_sao(thay)
  try:
    if loi:
      return ten, 'HỎNG', loi
    ma, ra = chay_bai(tmp)
    hong = [l.strip() for l in ra.splitlines() if '✗' in l]
    if not re.search(r'\d+ đạt · \d+ hỏng', ra) or 'SẬP:' in ra:
      return ten, 'LẠC', 'bài sập: ' + (ra.strip().splitlines()[-1][:160] if ra.strip() else '')
    if ma == 0:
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
    ma, ra = chay_bai(tmp)
    m = re.search(r'(\d+) đạt · (\d+) hỏng', ra)
    return ma == 0 and m is not None and m.group(2) == '0', (m.group(0) if m else ra[-160:])
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


if __name__ == '__main__':
  chon = [a for a in sys.argv[1:] if not a.startswith('--')]
  if '--liet-ke' in sys.argv:
    for t, *_ in DOT_BIEN: print(t)
    sys.exit(0)
  ds = [d for d in DOT_BIEN if not chon or d[0] in chon]
  if chon and len(ds) != len(chon):
    sys.exit('tên không có trong danh sách: ' + ', '.join(set(chon) - {d[0] for d in ds}))
  ok, dong = doi_chung()
  print(f'ĐỐI CHỨNG (bản chưa đột biến): {"XANH" if ok else "ĐỎ"} · {dong}')
  if not ok:
    sys.exit('đối chứng đỏ — không chạy đột biến (K3)')
  with ThreadPoolExecutor(max_workers=4) as ex:
    kq = list(ex.map(lambda d: chay(*d), ds))
  for ten, tt, ghi in kq: print(f'{tt:5} {ten} — {ghi}')
  dem = {t: sum(1 for _, x, _ in kq if x == t) for t in ('BẮT', 'SỐNG', 'HỎNG', 'LẠC')}
  print(f'TỔNG {len(kq)} đột biến · BẮT {dem["BẮT"]} · SỐNG {dem["SỐNG"]} · HỎNG {dem["HỎNG"]} · LẠC {dem["LẠC"]}')
  sys.exit(0 if dem['BẮT'] == len(kq) else 1)
