#!/usr/bin/env python3
"""KENH-1b — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/KENH-1b/dot_bien.py [tên...]           (không tên = chạy hết; có ĐỐI CHỨNG trước cho từng bài)
    python3 viec/KENH-1b/dot_bien.py --liet-ke          (chỉ in danh sách)
    python3 viec/KENH-1b/dot_bien.py --help

Khuôn viec/KENH-1/dot_bien.py: chép server/ + cong_cu/ + tu_chay/ + kiem_tra_truoc_khi_giao.js + client/src ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink), thay chuỗi
(mỗi chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy bài thử TRONG bản sao (`node <tạm>/cong_cu/<bài>` — bài đọc server/ cạnh nó).
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG. Không đụng server/ thật, data/, Turso.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
KD, KL, KT = 'server/kenh/duong.js', 'server/kenh/duLieu.js', 'server/kenh/tinh.js'
DS, BK, BB = 'server/utils/doiSoat.js', 'server/routes/backup.js', 'cong_cu/gia_lap/bat_bien.js'
QK, QI, QH = 'client/src/pages/BanHang/kenh.js', 'client/src/utils/inPhieu.js', 'client/src/utils/hoaDon.js'
QMK, QIP, QPV = 'client/src/pages/BanHang/ManKetThuc.jsx', 'client/src/components/InPhieu.jsx', 'client/src/components/InvoicePreview.jsx'
QPR, QRP, QDS = 'client/src/components/InvoicePrint.jsx', 'client/src/pages/Reports.jsx', 'client/src/components/DoiSoat.jsx'
QDF = 'client/src/components/doiSoatSan.js'
QCK, XTK = 'client/src/pages/Kenh/CaiDatKenh.jsx', 'server/utils/xoaTaiKhoan.js'
DTH = 'server/utils/donThu.js'
QBC = 'client/src/pages/Kenh/BaoCaoKenh.jsx'
B, G, D = 'thu_KENH1b.js', 'thu_gia_lap.js', 'thu_DOISOAT1.js'

I6 = '+ COALESCE(debt_amount, 0) + COALESCE(san_tra, 0) AS da_ghi FROM pos_orders'
SO_TO = 'const n = hd?.kenh ? 2 : soTo === 1 || soTo === 2 ? soTo : soToTuCaiDat(settings);'
LOC_SO = "const b = MAU_DAU_NGAN.test(s) ? s.replace(/[.,]/g, '') : s;"
NOI_BO = '(oSoDon(don) ? { soNoiBo: rutGonMa(don.code) } : {})'
LECH = 'return { lech, do: Math.abs(lech) > LECH_TO_DO };'
GUI = "  if (b.ma_gui === undefined || b.ma_gui === null) return [400, 'KHOA_GUI_SAI', 'Mã lượt bấm không hợp lệ'];\n  if (!Number.isInteger(b.kenh_id)) return [400, 'KENH_SAI', 'Kênh không hợp lệ'];"
TRAN = 'if (soNgay(tu, den) > BAO_CAO_TOI_DA_NGAY)'
INS = "  const kq = await q.run('INSERT INTO pos_kenh_chuyen"
UPD = ("  const sua = await q.run('UPDATE pos_kenh_chuyen SET so_tien = ?, ghi_chu = ?, nguoi = ?, luc = ? WHERE kenh_id = ? AND tuan_tu = ?',"
       " [soTien, ghiChu, nguoi, luc, kenhId, tuanTu]);\n"
       "  if (Number(sua.changes || sua.rowsAffected || 0) > 0) return { id: 0, kenh_id: kenhId, tuan_tu: tuanTu, so_tien: soTien, ghi_chu: ghiChu, nguoi, luc };\n" + INS)
KY_CUA = 'kyCua: (n) => tinhKy(nhom, n)'
KY_CN = ("kyCua: (n) => (nhom === 'tuan' ? ((t) => ({ tu: addDaysToDateString(t.tu, -1), den: addDaysToDateString(t.den, -1) }))"
         "(tinhKy('tuan', addDaysToDateString(n, 1))) : tinhKy(nhom, n))")
SAN_TUAN = '    return c ? { ...d, da_chuyen: so(c.so_tien), ...kenhTinh.lechSan(c.so_tien, d.du_kien_ve), chua_ghi: false }'

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗, bài)
DOT_BIEN = [
  # ── SỬA TRƯỚC (a): I6 cộng san_tra · I22 đơn sàn (giả lập + màn Đối soát trên dữ liệu thật) ──
  ('BV-I6-SAN-TRA', [(BB, I6, '+ COALESCE(debt_amount, 0) AS da_ghi FROM pos_orders', 1)], r'✗ I6 sạch', G),
  ('VS-I6-SAN-TRA-THAY-TONG', [(BB, I6, '+ COALESCE(debt_amount, 0) + COALESCE(total, 0) AS da_ghi FROM pos_orders', 1)], r'✗ I6 sạch', G),
  ('BV-I6-SAN-TRA-THAT', [(BB, I6, '+ COALESCE(debt_amount, 0) AS da_ghi FROM pos_orders', 1)], r'✗ S1 ', B),
  ('BV-I22', [(BB, '  async I22(q) {\n', '  async I22(q) { return [];\n', 1)], r'✗ S2 ', B),
  ('VS-I22-BO-VE-TIEN', [(BB, 'if ([r.tm, r.ck, r.vi, r.vi_me, r.no].some(', 'if ([r.tm, r.ck, r.vi, r.vi_me].some(', 1)], r'✗ I22 \(a\) đơn sàn ghi nợ', G),
  ('VS-I22-BO-SAN-TRA-BANG-TONG', [(BB, 'if (so(r.san_tra) !== so(r.total)) lech.push', 'if (false) lech.push', 1)], r'✗ I22 \(a\) đơn sàn san_tra', G),
  ('VS-I22-BO-SDT', [(BB, "if (String(r.customer_phone ?? '').trim() !== '') lech.push", 'if (false) lech.push', 1)], r'✗ I22 \(a\) đơn sàn có SĐT', G),
  ('VS-I22-BO-VE-TONG', [(BB, 'if (so(r.total) !== so(r.tong_gia_kenh) - so(r.giam_quan)) {', 'if (false) {', 1)], r'✗ I22 \(b\) ', G),
  ('VS-I22-BO-VE-VE', [(BB, 'if (so(r.du_kien_ve) !== so(r.total) - so(r.phi) - so(r.thue)) {', 'if (false) {', 1)], r'✗ I22 \(c\) ', G),
  ('VS-I22-LECH-1D', [(BB, 'if (so(r.du_kien_ve) !== so(r.total) - so(r.phi) - so(r.thue)) {',
    'if (Math.abs(so(r.du_kien_ve) - (so(r.total) - so(r.phi) - so(r.thue))) > 1) {', 1)], r'✗ I22 \(c\) ', G),
  ('VS-I22-QUAY-SAN-TRA', [(BB, '...(so(r.san_tra) !== 0 ? [', '...(false ? [', 1)], r'✗ I22 \(d\) đơn quầy có san_tra', G),
  ('VS-I22-BO-SAN-HUY', [(BB, "...(r.huy_ly_do_ma === 'san_huy' ? [", '...(false ? [', 1)], r'✗ I22 \(d\) lý do', G),
  ('VS-I22-BO-HOAN-VI', [(BB, 'if (so(r.n_vi)) lech.push', 'if (false) lech.push', 1)], r'✗ I22 \(e\) đơn sàn có dòng sổ ví', G),
  ('VS-I22-BO-HOAN-TM', [(BB, 'if (so(r.n_hoan)) lech.push', 'if (false) lech.push', 1)], r'✗ I22 \(e\) đơn sàn có dòng hoàn tiền', G),
  ('VS-KHOA-I22-TOAN-SO', [(DS, "I22: [[/^đơn (\\S+): /, 'ky', donMoiNhat]]", "I22: [[/^đơn (\\S+): /, 'toan_so', donMoiNhat]]", 1)], r'✗ C4 I22 ', D),
  # ── SỬA TRƯỚC (b): ô giá nhận dấu ngàn ──
  ('BV-SO-DONG', [(QK, LOC_SO, 'const b = s;', 1)], r'✗ Q1 ', B),
  ('VS-SO-DONG-PHAY-LE', [(QK, '|^[1-9]\\d{0,2}(?:,\\d{3})+$/;', '/;', 1)], r'✗ Q2 ', B),
  ('VS-SO-DONG-LOC-HET', [(QK, LOC_SO, "const b = s.replace(/\\D/g, '');", 1)], r'✗ Q6 ', B),
  # ── SỬA TRƯỚC (c): tem / phiếu pha chế đơn sàn có số nội bộ ──
  ('BV-SO-NOI-BO', [(QI, NOI_BO, '({})', 1)], r'✗ P1 ', B),
  ('VS-SO-NOI-BO-MOI-DON', [(QI, NOI_BO, '({ soNoiBo: rutGonMa(don?.code) })', 1)], r'✗ P3 ', B),
  ('BV-SO-NOI-BO-VE', [(QIP, "{t.soNoiBo && <div className=\"so-noi-bo\" style={{ fontSize: '7pt' }}>{t.soNoiBo}</div>}", '', 1)], r'✗ P4 ', B),
  # ── SỬA TRƯỚC (d): đơn sàn luôn 2 tờ ──
  ('BV-HAI-TO', [(QH, SO_TO, 'const n = soTo === 1 || soTo === 2 ? soTo : soToTuCaiDat(settings);', 1)], r'✗ T1 ', B),
  ('VS-HAI-TO-CHI-KHI-KHONG-TRUYEN', [(QH, SO_TO, 'const n = soTo === 1 || soTo === 2 ? soTo : hd?.kenh ? 2 : soToTuCaiDat(settings);', 1)], r'✗ T2 ', B),
  ('VS-HAI-TO-MOI-DON', [(QH, SO_TO, 'const n = 2;', 1)], r'✗ T3 ', B),
  ('VS-MKT-TAB-LUU-THEO-SOTO', [(QMK, "TAB.filter(([ma]) => !(ma === 'luu' && soToDung === 1))", "TAB.filter(([ma]) => !(ma === 'luu' && soTo === 1))", 1)], r'✗ T4 ', B),
  ('BV-MKT-AN-CHIP', [(QMK, '      {!laDonSan && (\n        <div className="bh-chip-hang">', '      {true && (\n        <div className="bh-chip-hang">', 1)], r'✗ T4 ', B),
  # ── SỬA TRƯỚC (e): nhãn "Sàn" ở mẫu in cũ ──
  ('BV-NHAN-SAN', [(QPV, "data.payment_method === 'san' ? ", 'false ? ', 1)], r'✗ N1b ', B),
  ('BV-NHAN-SAN-KENH', [(QPR, '    kenh: order.kenh || null,', '', 1)], r'✗ N1 ', B),
  # ── báo cáo kênh ──
  ('VS-LECH-GE', [(KT, LECH, 'return { lech, do: Math.abs(lech) >= LECH_TO_DO };', 1)], r'✗ B12 ', B),
  ('VS-LECH-KHONG-ABS', [(KT, LECH, 'return { lech, do: lech > LECH_TO_DO };', 1)], r'✗ B12 ', B),
  ('VS-BAO-CAO-367', [(KD, TRAN, 'if (soNgay(tu, den) >= BAO_CAO_TOI_DA_NGAY)', 1)], r'✗ B8b ', B),
  ('BV-BAO-CAO-TRAN', [(KD, TRAN, 'if (false)', 1)], r'✗ B8b ', B),
  ('VS-THANG-THEO-NGAY-CHUYEN', [(KT, 'const ky = kyCua(c.tuan_tu);', 'const ky = kyCua(tuanCua(c.tuan_tu).den);', 1)], r'✗ B22 ', B),
  ('VS-THANG-LECH-TRIET-TIEU', [(KT, 'do: tuan.some((x) => x.do)', 'do: Math.abs(tuan.reduce((s, x) => s + x.lech, 0)) > LECH_TO_DO', 1)], r'✗ B23 ', B),
  ('VS-TUAN-BAT-DAU-CN', [(KD, KY_CUA, KY_CN, 1)], r'✗ B8 ', B),
  ('VS-HUY-VAO-TIEN', [(KT, '    if (!xong) { r.so_huy += 1; continue; }', '    if (!xong) { r.so_huy += 1; }', 1)], r'✗ B5 ', B),
  ('VS-THU-VAO-HUY', [(KT, '    if (Number(d.la_thu)) continue;\n', '', 1)], r'✗ B5 ', B),
  ('VS-THU-THEO-CHUOI-CU', [(KL, "CASE WHEN ${sqlKhongThu('o')} THEN 0 ELSE 1 END AS la_thu", "CASE WHEN o.huy_ly_do_ma = 'thu' THEN 1 ELSE 0 END AS la_thu", 1)], r'✗ B5 ', B),
  ('VS-BAO-CAO-KHONG-QUYEN', [(KD, "router.get('/bao-cao', authenticate, checkPermission('view_reports'),", "router.get('/bao-cao', authenticate,", 1)], r'✗ QU1 ', B),
  # ── sổ "sàn đã chuyển": chỉ thêm · dòng mới nhất · chống trùng · thân ──
  ('VS-CHUYEN-UPDATE', [(KL, INS, UPD, 1)], r'✗ B26 ', B),
  ('VS-CHUYEN-DONG-DAU', [(KL, 'AND c.id = (SELECT MAX(x.id) FROM pos_kenh_chuyen x', 'AND c.id = (SELECT MIN(x.id) FROM pos_kenh_chuyen x', 1)], r'✗ B2 ', B),
  ('VS-MA-GUI-KHONG-BAT-BUOC', [(KD, GUI, "  if (!Number.isInteger(b.kenh_id)) return [400, 'KENH_SAI', 'Kênh không hợp lệ'];", 1)], r'✗ B13 ', B),
  ('BV-MA-GUI', [(KD, "await motLan({ ma: b.ma_gui, duong: 'kenh/doi-soat'", "await motLan({ ma: undefined, duong: 'kenh/doi-soat'", 1)], r'✗ B9 ', B),
  ('VS-TUAN-TU-KHONG-THU-HAI', [(KD, " || tinhKy('tuan', b.tuan_tu).tu !== b.tuan_tu", '', 1)], r'✗ B14 ', B),
  ('BV-TUAN-TUONG-LAI', [(KD, ' || b.tuan_tu > getToday()) {', ') {', 1)], r'✗ B15 ', B),
  ('BV-QUYEN-DOI-SOAT', [(KD, "router.post('/doi-soat', authenticate, checkPermission('view_reports'),", "router.post('/doi-soat', authenticate,", 1)], r'✗ QU2 ', B),
  ('BV-KHOA-CHUYEN', [(KD, "if (la.length) return [400, 'CHUYEN_KHONG_NHAN'", "if (false) return [400, 'CHUYEN_KHONG_NHAN'", 1)], r'✗ B17 ', B),
  ('BV-SAO-LUU-CHUYEN-KHONG-KHOI-PHUC', [(BK, "'pos_don_kenh', 'pos_kenh_chuyen',   // KENH-1b", "'pos_don_kenh',   // KENH-1b", 1)], r'✗ B3b ', B),
  # ── Đối soát tuần ──
  ('BV-DS-TUAN-SAN', [(DS, 'kq.san_tuan = sanTuan(kq.tien.don_san, chuyen);', 'kq.san_tuan = [];', 1)], r'✗ D1 ', B),
  ('VS-DS-TUAN-KHONG-LECH', [(DS, SAN_TUAN, '    return c ? { ...d, da_chuyen: so(c.so_tien), lech: 0, do: false, chua_ghi: false }', 1)], r'✗ D2 ', B),
  ('VS-DS-TUAN-CHI-KENH-CO-DON', [(DS, '  for (const c of chuyen) if (!ds.has(c.kenh_id)) ds.set(', '  for (const c of []) if (!ds.has(c.kenh_id)) ds.set(', 1)], r'✗ D5 ', B),
  ('BV-DS-TUAN-MAN', [(QDS, '{dongSanTuan(kq.san_tuan).length > 0 && (', '{false && (', 1)], r'✗ D4 ', B),
  ('VS-DS-TUAN-MAN-LECH-KHONG-DAU', [(QDF, "const coDau = (n) => (n > 0 ? '+' : '') + tien(n);", 'const coDau = (n) => tien(Math.abs(n));', 1)], r'✗ D4 ', B),
  # ── màn Báo cáo ──
  ('BV-TAB-KENH', [(QRP, "        {activeTab === 'kenh' && <BaoCaoKenh />}\n", '', 1)], r'✗ U1 ', B),
  ('BV-THE-SAN-DAILY', [(QRP, 'Number(report?.order_stats?.san_revenue) > 0 && (', 'false && (', 1)], r'✗ U2 ', B),
  # ── vòng sửa 1 (soát độc lập vòng 1): ô Giá riêng ở Cài đặt › Kênh bán · ghi chú sổ chuyển khi xoá tài khoản ──
  ('BV-GIA-RIENG-DAU-NGAN', [(QK, '  const n = soDong(v);\n  return n > 0 ?', '  const n = Number(String(v).trim());\n  return Number.isInteger(n) && n > 0 ?', 1)], r'✗ Q14 ', B),
  ('VS-GIA-RIENG-SAI-LA-BO', [(QK, '  const n = soDong(v);\n  return n > 0 ?', '  const n = soDong(v);\n  if (n === null) return { gia: null };\n  return n > 0 ?', 1)], r'✗ Q14g ', B),
  ('VS-GIA-RIENG-NHAN-0', [(QK, '  return n > 0 ? { gia: n }', '  return n >= 0 ? { gia: n }', 1)], r'✗ Q14f ', B),
  ('BV-CDK-GIA-RIENG', [(QCK, "    const { gia, loi } = docGiaRieng(rieng[p.id]);", "    const s = String(rieng[p.id] ?? '').trim(); const gia = s === '' ? null : Number(s); const loi = gia !== null && !(Number.isInteger(gia) && gia > 0) ? 'sai' : '';", 1)], r'✗ Q15 ', B),
  ('BV-XOA-TK-CHUYEN', [(XTK, "  pos_kenh_chuyen: ['ghi_chu'],", '', 1)], r'✗ B3c ', B),
  # ── vòng sửa 2 (soát độc lập vòng 2): giá trị gửi của ô Giá riêng · từng cột tiền quầy của I22 (a) · một vị từ 2 tờ · SQL động · mã lỗi ──
  ('VS-CDK-GIA-PARSEINT', [(QCK, '{ product_id: p.id, gia, pin }', '{ product_id: p.id, gia: parseInt(rieng[p.id], 10), pin }', 1)], r'✗ Q15 ', B),
  ('VS-I22-BO-CK', [(BB, '[r.tm, r.ck, r.vi, r.vi_me, r.no].some(', '[r.tm, r.vi, r.vi_me, r.no].some(', 1)], r'✗ I22 \(a\) đơn sàn ghi CK', G),
  ('VS-I22-BO-VI', [(BB, '[r.tm, r.ck, r.vi, r.vi_me, r.no].some(', '[r.tm, r.ck, r.vi_me, r.no].some(', 1)], r'✗ I22 \(a\) đơn sàn ghi ví 1đ', G),
  ('VS-I22-BO-VI-ME', [(BB, '[r.tm, r.ck, r.vi, r.vi_me, r.no].some(', '[r.tm, r.ck, r.vi, r.no].some(', 1)], r'✗ I22 \(a\) đơn sàn ghi ví mẹ', G),
  ('VS-MKT-CHI-THEO-ORDER', [(QMK, 'const laDonSan = !!(hd?.kenh || order.kenh);', 'const laDonSan = !!order.kenh;', 1)], r'✗ T6 ', B),
  ('VS-DON-THU-XOA-CHUYEN', [(DTH, "  'pos_don_kenh',", "  'pos_don_kenh', 'pos_kenh_chuyen',", 1)], r'✗ B26b ', B),
  ('VS-MA-LOI-SO-TIEN-RIENG', [(KD, "return [400, 'DOI_SOAT_SO_TIEN_SAI'", "return [400, 'SO_TIEN_SAI'", 1)], r'✗ B16 ', B),
  # vòng sửa 4 (soát vòng 3): vị từ vào tiền ở chỗ gọi POST · nguồn docGiaRieng + số lời gọi · tiêu đề màn kết thúc · ngưỡng lệch từ máy chủ
  ('VS-POST-VE-GOM-HUY', [(KD, '.filter(tinh.vaoTien)', '.filter((d) => !Number(d.la_thu))', 1)], r'✗ B2b ', B),
  ('VS-POST-VE-MOI-DON', [(KD, '.filter(tinh.vaoTien)', '.filter(() => true)', 1)], r'✗ B2b ', B),
  ('VS-CDK-GIA-BONG', [(QCK, "import { bangGiaIn, phanTram, docGiaRieng } from '../BanHang/kenh';",
    "import { bangGiaIn, phanTram } from '../BanHang/kenh';\nconst docGiaRieng = (v) => ({ gia: Number(v) });", 1)], r'✗ Q15b ', B),
  ('VS-CDK-GOI-HAI', [(QCK, 'await kenhApi.giaRieng(kenh.id, { product_id: p.id, gia, pin });',
    'await kenhApi.giaRieng(kenh.id, { product_id: p.id, gia, pin });\n        await kenhApi.giaRieng(kenh.id, { product_id: p.id, gia, pin });', 1)], r'✗ Q15b ', B),
  ('VS-MKT-TIEU-DE-ORDER', [(QMK, '<h2>{laDonSan ? `Đã ghi đơn ${tenSan}', '<h2>{order.kenh ? `Đã ghi đơn ${order.kenh.ten}', 1)], r'✗ T6b ', B),
  ('VS-MKT-TEN-SAN-CHI-ORDER', [(QMK, 'const tenSan = hd?.kenh?.ten || order.kenh?.ten;', 'const tenSan = order.kenh?.ten;', 1)], r'✗ T6b ', B),
  ('VS-BAOCAO-LECH-CUNG', [(QBC, 'vnd(kq.lech_to_do)', 'vnd(1000)', 1)], r'✗ U4c ', B),
]


def ban_sao(thay):
  """Chép server/ + cong_cu/ + tu_chay/ + client/src ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_kenh1b_')
  for t in ('server', 'cong_cu', 'tu_chay'):
    shutil.copytree(os.path.join(GOC, t), os.path.join(tmp, t), ignore=shutil.ignore_patterns('node_modules'))
  os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules'))
  shutil.copy(os.path.join(GOC, 'kiem_tra_truoc_khi_giao.js'), tmp)   # thu_gia_lap C3 dựng hàm chayBaiThat từ bộ kiểm
  shutil.copytree(os.path.join(GOC, 'client', 'src'), os.path.join(tmp, 'client', 'src'))
  for f in ('package.json', 'eslint.config.js', 'index.html'):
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
  r = subprocess.run(['node', os.path.join(tmp, 'cong_cu', bai)], cwd=tmp, capture_output=True, text=True, timeout=600)
  return r.returncode, re.sub(r'\x1b\[[0-9;]*m', '', (r.stdout or '') + (r.stderr or ''))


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
    return ten, 'LẠC', 'quá hạn 600 s'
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
