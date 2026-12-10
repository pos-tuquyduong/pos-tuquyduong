#!/usr/bin/env python3
"""SO-DIA-CHI-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/SO-DIA-CHI-1/dot_bien.py [tên...]      (không tên = chạy hết; có ĐỐI CHỨNG cho từng bài trước)
    python3 viec/SO-DIA-CHI-1/dot_bien.py --liet-ke      (chỉ in danh sách)
    python3 viec/SO-DIA-CHI-1/dot_bien.py --help

Khuôn viec/XOA-TK-1/dot_bien.py: chép server/ + client/src/ + client/dist/ + cong_cu/gia_lap/ + bài màn quầy ra thư mục tạm (BẢN CHÉP THẬT — chỉ
node_modules nối symlink; đích ghi kiểm realpath nằm trong thư mục tạm, K5), thay chuỗi (mỗi chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là
HỎNG, K3), rồi chạy bài của đột biến:
  'S' = cong_cu/thu_SODIACHI1.js `--may-chu <bản sao>/server` (máy chủ, CSDL thật trên tệp tạm)
  'G' = <bản sao>/cong_cu/thu_SODIACHI1_GD.js (màn quầy — bài đọc client/src + server/utils/maViTri.js theo thư mục của chính nó)
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập (không in dòng tổng) / đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG.
Không đụng server/ hay client/ thật.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SD, NC, DR = 'server/utils/soDiaChi.js', 'server/nang_cap/077_so_dia_chi.js', 'server/routes/kh/diaChi.js'
GH, XT, BK = 'server/utils/giaoHang.js', 'server/utils/xoaTaiKhoan.js', 'server/routes/backup.js'
KM, CV, IX = 'server/utils/khachMoi.js', 'server/routes/customers-v2.js', 'server/routes/kh/index.js'
RG, DQ, MV = 'server/routes/registrations.js', 'server/utils/donQuay.js', 'server/utils/maViTri.js'
CD, HD, TK = 'client/src/utils/diaChi.js', 'client/src/utils/hoaDon.js', 'client/src/components/TheKhach.jsx'
KG, PB, IP = 'client/src/pages/BanHang/KhungGiao.jsx', 'client/src/pages/Orders/PhanBuoc.jsx', 'client/src/components/InvoicePreview.jsx'

# (tên, bài 'S' | 'G', [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── trần 5 (khoá trong câu ghi) ──
  ('BV-TRAN-5', 'S', [(SD, 'WHERE (SELECT COUNT(*) FROM pos_khach_dia_chi WHERE khach_id = ?) < ${SO_TOI_DA}`;', 'WHERE ? IS NOT NULL`;', 1)], r'✗ S(3b|3c|4) '),
  ('VS-TRAN-4', 'S', [(SD, 'khach_id = ?) < ${SO_TOI_DA}`;', 'khach_id = ?) < 4`;', 1)], r'✗ S(3a|4|3d) '),
  # ── chữ bắt buộc khi không vị trí (một hàm kiểm + CHECK ở CSDL) ──
  ('BV-CHU-BAT-BUOC', 'S', [(SD, "  if (!coViTriHoacChu(k.cot)) return loi('DIA_CHI_CAN_CHU');\n", '', 1)], r'✗ S(8/S9|10) '),
  ('VS-CHU-LUON-BUOC', 'S', [(SD, 'const coViTriHoacChu = (d) => !!d.ma_vi_tri || (', 'const coViTriHoacChu = (d) => (', 1)], r'✗ S(6|21|7b|11) '),
  ('BV-CHECK-CSDL', 'S', [(NC, '    sua_boi TEXT,\n    CHECK (ma_vi_tri IS NOT NULL OR (chu IS NOT NULL AND length(trim(chu)) >= ${CHU_TOI_THIEU}))\n', '    sua_boi TEXT\n', 1)], r'✗ S12 '),
  ('VS-NGUONG-CHU-4', 'S', [(SD, 'CHU_TOI_THIEU: 5,', 'CHU_TOI_THIEU: 4,', 1)], r'✗ S10 '),
  ('VS-NGUONG-CSDL-4', 'S', [(NC, 'const CHU_TOI_THIEU = 5;', 'const CHU_TOI_THIEU = 4;', 1)], r'✗ S12b '),
  # ── MỘT mặc định ──
  ('BV-BO-MAC-DINH-CU', 'S', [(SD, "  await tx.run('UPDATE pos_khach_dia_chi SET mac_dinh = 0 WHERE khach_id = ? AND mac_dinh = 1 AND id <> ?', [khachId, id]);\n", '', 1)], r'✗ S17 '),
  ('BV-CHI-SO-MAC-DINH', 'S', [(NC, "  await tx.run('CREATE UNIQUE INDEX IF NOT EXISTS idx_khach_dia_chi_mot_mac_dinh ON pos_khach_dia_chi(khach_id) WHERE mac_dinh = 1');\n", '', 1)], r'✗ S20 '),
  # ── theo khách của token ──
  ('BV-SUA-THEO-KHACH', 'S', [(SD, "'SELECT * FROM pos_khach_dia_chi WHERE id = ? AND khach_id = ?', [id, khachId]", "'SELECT * FROM pos_khach_dia_chi WHERE id = ? AND ? IS NOT NULL', [id, khachId]", 1)], r'✗ S30 '),
  ('BV-XOA-THEO-KHACH', 'S', [(SD, "'SELECT id, mac_dinh FROM pos_khach_dia_chi WHERE id = ? AND khach_id = ?'", "'SELECT id, mac_dinh FROM pos_khach_dia_chi WHERE id = ? AND ? IS NOT NULL'", 1)], r'✗ S30 '),
  ('BV-BAO-PHI-THEO-KHACH', 'S', [(SD, "${khachId != null ? ' AND khach_id = ?' : ''}", '', 1), (SD, 'khachId != null ? [id, khachId] : [id])', '[id])', 1)], r'✗ S32 '),
  ('BV-DS-APP-TOI', 'S', [(IX, 'dia_chi_ds: await soDiaChi.dsChoApp(req.khach.id),', 'dia_chi_ds: [],', 1)], r'✗ S(27|48|29) '),
  # ── quầy không vị trí, không mã ──
  ('BV-QUAY-VI-TRI', 'S', [(SD, "if (!choViTri && ('ma_vi_tri' in b || 'mac_dinh' in b)) return", 'if (false) return', 1)], r'✗ S14 '),
  ('BV-MA-CUA-QUAY', 'S', [(SD, 'const choQuay = (d) => ({ id: d.id,', 'const choQuay = (d) => ({ ma_vi_tri: d.ma_vi_tri ?? null, id: d.id,', 1)], r'✗ S1c? '),
  ('BV-QUYEN-SUA-QUAY', 'S', [(CV, 'router.post("/:phone/dia-chi", authenticate, checkPermission(\'sua_khach\'), async', 'router.post("/:phone/dia-chi", authenticate, async', 1)], r'✗ S43 '),
  # ── nâng cấp 077 ──
  ('BV-NANG-CAP-LAP', 'S', [(NC, '\n      AND NOT EXISTS (SELECT 1 FROM pos_khach_dia_chi d WHERE d.khach_id = pos_customers.id) ORDER BY id', ' ORDER BY id', 1),
                            (NC, "'nang_cap_077' WHERE NOT EXISTS (SELECT 1 FROM pos_khach_dia_chi WHERE khach_id = ?)", "'nang_cap_077' WHERE ? IS NOT NULL", 1)], r'✗ S24 |✗ S23: bài chạy hết mục'),
  ('VS-NANG-CAP-MA-CUOI', 'S', [(NC, 'const { ma, chu } = tachMaViTri(lamSachChu(k.address));', 'const { ma } = tachMaViTri(lamSachChu(k.address)); const chu = k.address;', 1)], r'✗ S23b? '),
  # ── address đồng bộ + đường cũ ──
  ('BV-DONG-BO-ADDRESS', 'S', [(SD, '    if (k.macDinh) await datMacDinh(tx, khachId, cu.id);\n    await dongBoAddress(tx, khachId);\n', '    if (k.macDinh) await datMacDinh(tx, khachId, cu.id);\n', 1)], r'✗ S17b? '),
  ('BV-PUT-TOI-CU', 'S', [(IX, 'const kq = await soDiaChi.datTuChuoiCu(req.khach.id, dcCu, `app_kh:${req.khach.id}`);', 'const kq = { address: dcCu };', 1)], r'✗ S28 '),
  ('BV-TAO-KHACH-SO', 'S', [(KM, '  if (kq.changes === 1 && k.address) await themKhiTaoKhach(db, Number(kq.lastInsertRowid), k.address, k.created_by || null);\n', '', 1)], r'✗ S29b? '),
  # ── ghép mã ĐẦU ──
  ('VS-GHEP-MA-CUOI', 'S', [(SD, '[d.ma_vi_tri, d.chu, d.phuong].filter(Boolean)', '[d.chu, d.phuong, d.ma_vi_tri].filter(Boolean)', 1)], r'✗ S(16b|17|2) '),
  # ── báo phí từ sổ + giao về ──
  ('BV-SO-BAO-PHI', 'S', [(GH, 'const d = so ? await phanGiaiDiaChi({ dia_chi: soDiaChi.ghepDiaChi(so) }, { tuSo: true }) : await phanGiaiDiaChi(b || {});',
                           'const d = await phanGiaiDiaChi(b || {});', 1)], r'✗ S(2|37|53) '),
  ('BV-CACH1-DIA-CHI-ID', 'S', [(GH, 'if (aha.coGoiY() && !tuSo) {', 'if (aha.coGoiY()) {', 1)], r'✗ S53 '),
  ('BV-DIA-CHI-ID-LUU', 'S', [(GH, 'maKm?.nguon ?? null, so ? so.id : null]);', 'maKm?.nguon ?? null, null]);', 1)], r'✗ S(2|36|37) '),
  ('BV-GIAO-VE', 'S', [(GH, 'const giaoVe = bp.dia_chi_id == null ? null :', 'const giaoVe = true ? null :', 1)], r'✗ S3[67] '),
  ('VS-GIAO-VE-KHONG-KIEM-CHU', 'S', [(GH, 'JOIN pos_customers k ON k.id = d.khach_id\n    JOIN pos_orders o ON o.customer_phone = k.phone WHERE d.id = ? AND o.id = ?`',
                                       'WHERE d.id = ? AND ? IS NOT NULL`', 1)], r'✗ S38 '),
  ('BV-GIAO-VE-BILL', 'S', [(GH, '    giao_ve: c.giao_ve || null } : null;', '    giao_ve: null } : null;', 1)], r'✗ S36b '),
  ('BV-FULL-GIAO-VE', 'S', [(CV, '(SELECT c.giao_ve FROM pos_giao_chuyen c WHERE c.order_id = o.id) AS giao_ve', 'NULL AS giao_ve', 1)], r'✗ S36c '),
  # ── xoá TK / khôi phục / sao lưu / xoá đăng ký nhầm ──
  ('BV-XOA-TK-SO', 'S', [(XT, "    for (const ten of ['pos_khach_dia_chi', ...saoLuu]) await tx.run(`DELETE FROM ${ten} WHERE khach_id = ?`, [id]);\n", '', 1)], r'✗ S44 '),
  ('VS-XOA-TK-SO-BO-BAN-SAO', 'S', [(XT, "['pos_khach_dia_chi', ...saoLuu]", "['pos_khach_dia_chi']", 1)], r'✗ S44 '),
  ('BV-XOA-TRANG-GIAO-VE', 'S', [(XT, "ghi_chu: 'NULL', giao_ve: 'NULL' }", "ghi_chu: 'NULL' }", 1)], r'✗ S44b '),
  ('BV-KHOI-PHUC-SO', 'S', [(XT, "    if (chiBang.has('pos_khach_dia_chi')) await tx.run('DELETE FROM pos_khach_dia_chi WHERE khach_id = ?', [id]);\n", '', 1)], r'✗ S45 '),
  ('BV-TRANG-RIENG-SO', 'S', [(XT, ",\n  'pos_khach_dia_chi'];", '];', 1)], r'✗ S56 '),
  ('BV-SAO-LUU-SO', 'S', [(BK, "  { name: 'pos_khach_dia_chi', label: 'Khách - Sổ địa chỉ', key: 'id' },", '', 1)], r'✗ S47 '),
  ('BV-XOA-DANG-KY-SO', 'S', [(RG, "      await tx.run('DELETE FROM pos_khach_dia_chi WHERE khach_id = ?', [kh.id]);\n", '', 1)], r'✗ S55 '),
  # ── giới hạn lượt ghi ──
  ('BV-LUOT-DIA-CHI', 'S', [(DR, "    if (!giuLuot(req)) return bao(res, 'QUA_NHIEU_LAN');\n", '', 1)], r'✗ S34 '),
  ('VS-LUOT-31', 'S', [(DR, 'KHACH: 30,', 'KHACH: 31,', 1)], r'✗ S34 '),
  ('VS-LUOT-THEO-IP', 'S', [(DR, '`dia_chi:k:${req.khach.id}`', "`dia_chi:k:${req.ip || ''}`", 1)], r'✗ S34b '),
  # ── màn quầy: không hiện mã ──
  ('BV-AN-MA', 'G', [(CD, '  const s = boMaViTri(chu);\n', "  const s = typeof chu === 'string' ? chu.trim() : '';\n", 1)], r'✗ GD(4b|15) '),
  ('VS-AN-MA-MOT-MA', 'G', [(CD, "'giu');", "'iu');", 1)], r'✗ GD(4|15) '),
  ('BV-AN-MA-BILL', 'G', [(HD, '`GIAO HÀNG: ${diaChiHien(hd.giao.dia_chi)}`', '`GIAO HÀNG: ${hd.giao.dia_chi}`', 1)], r'✗ GD7 '),
  ('BV-AN-MA-CHI-TIET-DON', 'G', [(PB, '{diaChiHien(d.giao.dia_chi)}', '{d.giao.dia_chi}', 1)], r'✗ GD5 '),
  ('BV-AN-MA-MAU-BILL', 'G', [(IP, '{diaChiHien(data.customer.address)}', '{data.customer.address}', 1)], r'✗ GD5b '),
  ('BV-SET-CHU-SAU-TINH-PHI', 'G', [(KG, 'if (r.can_xac_nhan) setCho(r); else gan(r);', 'if (r.can_xac_nhan) { setChu(r.dia_chi); setCho(r); } else gan(r);', 1)], r'✗ GD1d '),
  # ── màn quầy: bill "Giao về" ──
  ('BV-GIAO-VE-TO-IN', 'G', [(HD, "giao_ve: hd?.giao?.giao_ve ? `Giao về: ${hd.giao.giao_ve}` : '',", "giao_ve: '',", 1)], r'✗ GD7 '),
  # ── màn quầy: khung giao chọn từ sổ ──
  ('BV-CHIP-SO', 'G', [(KG, '    soDiaChiApi.ds(khach.phone).then((r) => {', '    Promise.resolve({ data: [] }).then((r) => {', 1)], r'✗ GD1b '),
  ('BV-DIA-CHI-ID', 'G', [(KG, 'giaoHangApi.baoPhi(dc ? { dia_chi_id: dc.id } :', 'giaoHangApi.baoPhi(', 1)], r'✗ GD8b '),
  ('VS-PHUONG-KHI-VI-TRI', 'G', [(KG, '{!dc?.co_vi_tri && !ahamove?.goi_y && (', '{!ahamove?.goi_y && (', 1)], r'✗ GD1b '),
  # ── thẻ khách ──
  ('BV-THE-NULL', 'G', [(TK, '\n  return (\n', '\n  return null;\n  return (\n', 1)], r'✗ GD10 '),
  ('VS-THE-MO-SAN', 'G', [(TK, 'const DONG = { dc: false, tt: false, ls: false };', 'const DONG = { dc: true, tt: false, ls: false };', 1)], r'✗ GD11 '),
  ('VS-THE-QUYEN-MO', 'G', [(TK, "coQuyenSua = !!useAuth().hasPermission('sua_khach');", 'coQuyenSua = true;', 1)], r'✗ GD13 '),
  # ── vòng sửa 1 (soát lần 1): mỗi đột biến đưa ĐÚNG lỗi cũ trở lại ──
  ('BV-GIAO-VE-DANH-SACH', 'S', [(GH, "giao_ve: c.giao_ve || null, ghi_chu: c.ghi_chu || '', km: c.km,", "ghi_chu: c.ghi_chu || '', km: c.km,", 1)], r'✗ S36d '),
  ('BV-GIAO-VE-DON-QUAY', 'S', [(DQ, 'SELECT order_id, trang_thai, dia_chi, giao_ve, ten_nhan,', 'SELECT order_id, trang_thai, dia_chi, ten_nhan,', 1)], r'✗ S36e '),
  ('BV-GIAO-VE-DON-QUAY-ANH-XA', 'S', [(DQ, 'dia_chi: c.dia_chi, giao_ve: c.giao_ve || null, ten_nhan:', 'dia_chi: c.dia_chi, ten_nhan:', 1)], r'✗ S36e '),
  ('BV-GIU-NGUYEN-CU', 'S', [(SD, '  if (hienTai !== undefined && chuanCu(chuoi) === chuanCu(hienTai)) return { giu: true };', '  if (false) return { giu: true };', 1)], r'✗ S28[fgij] '),
  ('VS-GIU-APP-KHONG-TRUYEN', 'S', [(IX, 'soDiaChi.chuoiCuHopLe(dcCu, req.khach.address)', 'soDiaChi.chuoiCuHopLe(dcCu)', 1)], r'✗ S28f '),
  ('VS-GIU-QUAY-KHONG-TRUYEN', 'S', [(CV, 'soDiaChi.chuoiCuHopLe(address, cu ? cu.address : undefined)', 'soDiaChi.chuoiCuHopLe(address)', 1)], r'✗ S28g '),
  ('VS-DEM-UTF16', 'S', [(SD, "dai(d.chu.trim()) >= GIOI.CHU_TOI_THIEU", "d.chu.trim().length >= GIOI.CHU_TOI_THIEU", 1)], r'✗ S10b '),
  ('BV-CHU-BO-MA', 'S', [(SD, '    cot.chu = boMa || null;\n', '    cot.chu = c;\n', 1)], r'✗ S6b '),
  ('BV-VI-GACH', 'G', [(TK, "const vnd = (n) => (n == null ? '—' : (Number(n) || 0).toLocaleString('vi-VN') + 'đ');", "const vnd = (n) => (Number(n) || 0).toLocaleString('vi-VN') + 'đ';", 1)], r'✗ GD10d '),
  ('BV-SO-404', 'G', [(TK, "if (e?.code !== 'KHACH_KHONG_TON_TAI') setLoi(", 'setLoi(', 1)], r'✗ GD10e '),
  ('VS-SO-404-NUOT-HET', 'G', [(TK, "if (e?.code !== 'KHACH_KHONG_TON_TAI') setLoi(", 'if (false) setLoi(', 1)], r'✗ GD10f '),
  # ── vòng sửa 2 (soát lần 2): mỗi đột biến đưa ĐÚNG lỗi cũ trở lại ──
  ('VS-GIU-CHI-TRIM', 'S', [(SD, "v.normalize('NFC').trim() || null : null);   // CÙNG", "v.trim() || null : null);   // CÙNG", 1)], r'✗ S28j '),
  ('BV-CHUAN-DIEU-KHIEN', 'S', [(MV, ".replace(/[\\u0000-\\u001f\\u007f-\\u009f]/g, ' ')", '', 1)], r'✗ S10c '),
  ('BV-077-XET-CSDL', 'S', [(NC, "\n        AND (? IS NOT NULL OR (? IS NOT NULL AND length(trim(?)) >= ${CHU_TOI_THIEU}))`,", '`,', 1),
                            (NC, 'k.id, ma, chu, chu]);', 'k.id]);', 1)], r'✗ S23: bài chạy hết mục'),
  ('VS-077-NGUONG-LECH', 'S', [(NC, 'length(trim(?)) >= ${CHU_TOI_THIEU}))`,', 'length(trim(?)) >= 4))`,', 1)], r'✗ S23: bài chạy hết mục'),
  ('BV-CO-GIAO', 'S', [(CV, '        EXISTS (SELECT 1 FROM pos_giao_chuyen c WHERE c.order_id = o.id) AS co_giao,\n', '', 1)], r'✗ S36f '),
  ('BV-MAC-DINH-FALSE-POST', 'S', [(SD, " && !(them && b.mac_dinh === false)) return loi('YEU_CAU_KHONG_HOP_LE');", ") return loi('YEU_CAU_KHONG_HOP_LE');", 1)], r'✗ S16f |✗ S5: bài chạy hết mục'),
  ('VS-MAC-DINH-FALSE-CA-SUA', 'S', [(SD, '!(them && b.mac_dinh === false)', '!(b.mac_dinh === false)', 1)], r'✗ S16f '),
  ('VS-TRAN-CHU-201', 'S', [(SD, 'CHU: 200,', 'CHU: 201,', 1)], r'✗ S13b '),
  ('VS-TRAN-PHUONG-59', 'S', [(SD, 'PHUONG: 60,', 'PHUONG: 59,', 1)], r'✗ S13c '),
  ('BV-KG-KHONG-DE', 'G', [(KG, 'else if (!daGo.current) {', 'else {', 1)], r'✗ GD17 '),
  ('VS-KG-GO-KHONG-DANH-DAU', 'G', [(KG, 'const goTayLai = () => { daGo.current = true; dcRef.current = null;', 'const goTayLai = () => { dcRef.current = null;', 1)], r'✗ GD17 '),
  ('BV-BAO-SO-DOI', 'G', [(TK, " baoSoDoi(sdt);", '', 1)], r'✗ GD18 '),
  ('VS-NGHE-MOI-KHACH', 'G', [(KG, '{ if (s === khach?.phone) setLanTai((n) => n + 1); }', '{ setLanTai((n) => n + 1); }', 1)], r'✗ GD18b '),
  ('BV-HANG-MEMBERSHIP', 'G', [(TK, "const chipHang = hang !== undefined ? hang :", "const chipHang = true ? hang :", 1)], r'✗ GD19 '),
  ('VS-HANG-BO-NULL', 'G', [(TK, "const chipHang = hang !== undefined ? hang :", "const chipHang = hang ? hang :", 1)], r'✗ GD19b '),
  ('BV-CO-GIAO-HIEN', 'G', [(TK, " : Number(d.co_giao) ? '🛵 giao'", '', 1)], r'✗ GD20 '),
  ('BV-LOI-VI-DIEM', 'G', [(TK, 'if (e?.status !== 404) setLoi(', 'if (false) setLoi(', 1)], r'✗ GD21 '),
  ('VS-LOI-VI-404', 'G', [(TK, 'if (e?.status !== 404) setLoi(', 'setLoi(', 1)], r'✗ GD21 '),
  ('BV-LOI-SO-KG', 'G', [(KG, "if (con && e?.code !== 'KHACH_KHONG_TON_TAI') setLoi(", 'if (false) setLoi(', 1)], r'✗ GD21b '),
  ('VS-LOI-SO-KG-404', 'G', [(KG, "if (con && e?.code !== 'KHACH_KHONG_TON_TAI') setLoi(", 'if (con) setLoi(', 1)], r'✗ GD21b '),
  # ── vòng sửa 4 (soát lần 3, chat soát thay — LUAT §6.5): mỗi đột biến đưa ĐÚNG lỗi cũ trở lại ──
  ('BV-CU-LAM-SACH', 'S', [(SD, 'const t = tachMaViTri(chuan(chuoi));', 'const t = tachMaViTri(chuoi);', 1)], r'✗ S10[de] '),
  ('VS-LAM-SACH-C0-THOI', 'S', [(MV, "\\u007f-\\u009f]/g, ' ')", "\\u007f]/g, ' ')", 1)], r'✗ S10c '),
  ('BV-077-LAM-SACH', 'S', [(NC, 'tachMaViTri(lamSachChu(k.address))', 'tachMaViTri(k.address)', 1)], r'✗ S26d '),
  ('BV-GC-RIENG-DON', 'G', [(KG, "    if (!suaGc.current) setGhiChu(d.ghi_chu || '');", "    setGhiChu(d.ghi_chu || '');", 1)], r'✗ GD22 '),
  ('BV-GC-CO-SUA', 'G', [(KG, 'daGo.current = true; suaGc.current = true; setGhiChu(', 'daGo.current = true; setGhiChu(', 1)], r'✗ GD22 '),
  ('VS-SO-DOI-LUON-CHON', 'G', [(KG, '      if (dang) capNhatDc(dang);', '      if (dang) chonSo(dang, false);', 1)], r'✗ GD22c? '),
  ('BV-SO-DOI-KHONG-DIEN', 'G', [(KG, "    if (doiCho) { setChu(diaChiHien(d.chu)); setPhuong(d.phuong || ''); boPhi(); }\n", '', 1)], r'✗ GD22b '),
  ('VS-SO-DOI-KHONG-BO-PHI', 'G', [(KG, "setPhuong(d.phuong || ''); boPhi(); }", "setPhuong(d.phuong || ''); }", 1)], r'✗ GD22b '),
  ('BV-RESET-DAGO', 'G', [(KG, 'useEffect(() => { daGo.current = false; suaGc.current = false;', 'useEffect(() => { suaGc.current = false;', 1)], r'✗ GD23 '),
  ('BV-HANG-HET-HAN', 'G', [(TK, "${m.status === 'expired' ? ' · hết hạn' : ''}", '', 1)], r'✗ GD19c '),
]
BAI = {'S': 'thu_SODIACHI1.js', 'G': 'thu_SODIACHI1_GD.js'}


def ban_sao(thay):
  """Chép server/ + client/src/ + client/dist/ + cong_cu/gia_lap/ + bài màn quầy ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_sodiachi1_')
  shutil.copytree(os.path.join(GOC, 'server'), os.path.join(tmp, 'server'), ignore=shutil.ignore_patterns('node_modules'))
  shutil.copytree(os.path.join(GOC, 'client', 'src'), os.path.join(tmp, 'client', 'src'))
  shutil.copytree(os.path.join(GOC, 'client', 'dist'), os.path.join(tmp, 'client', 'dist'))
  shutil.copytree(os.path.join(GOC, 'cong_cu', 'gia_lap'), os.path.join(tmp, 'cong_cu', 'gia_lap'))
  shutil.copy(os.path.join(GOC, 'cong_cu', BAI['G']), os.path.join(tmp, 'cong_cu', BAI['G']))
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


def chay_bai(tmp, bai):
  lenh = (['node', os.path.join(GOC, 'cong_cu', BAI['S']), '--may-chu', os.path.join(tmp, 'server')] if bai == 'S'
          else ['node', os.path.join(tmp, 'cong_cu', BAI['G'])])
  r = subprocess.run(lenh, cwd=GOC, capture_output=True, text=True, timeout=400)
  return r, re.sub(r'\x1b\[\d+m', '', (r.stdout or '') + (r.stderr or ''))


TONG = r'(\d+) đạt · (\d+) hỏng'


def chay(ten, bai, thay, mau):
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
    return ten, 'LẠC', 'quá hạn 400 s'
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
    for d in DOT_BIEN: print(f'{d[0]:28} · bài {BAI[d[1]]} · mẫu {d[3]}')
    sys.exit(0)
  ten = [a for a in sys.argv[1:] if not a.startswith('--')]
  lam = [d for d in DOT_BIEN if not ten or d[0] in ten]
  if ten and len(lam) != len(set(ten)):
    print('✗ tên lạ: ' + ', '.join(sorted(set(ten) - {d[0] for d in lam}))); sys.exit(2)
  for bai in sorted({d[1] for d in lam}):
    ok, tom = doi_chung(bai)
    print(f'ĐỐI CHỨNG {BAI[bai]} (bản sao chưa đột biến): {"xanh" if ok else "ĐỎ"} — {tom}')
    if not ok:
      print('✗ đối chứng đỏ — kết quả đột biến vô nghĩa'); sys.exit(2)
  with ThreadPoolExecutor(max_workers=4) as ex:
    kq = list(ex.map(lambda d: chay(*d), lam))
  for t, tt, ly in kq: print(f'  {tt:5} {t:28} {ly}')
  bat = sum(1 for _, tt, _ in kq if tt == 'BẮT')
  print(f'\nĐỘT BIẾN SO-DIA-CHI-1: {bat}/{len(kq)} bị bắt')
  sys.exit(0 if bat == len(kq) else 1)
