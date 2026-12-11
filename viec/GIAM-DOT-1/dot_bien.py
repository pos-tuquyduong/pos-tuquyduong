#!/usr/bin/env python3
"""GIAM-DOT-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/GIAM-DOT-1/dot_bien.py [tên...]           (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/GIAM-DOT-1/dot_bien.py --liet-ke           (chỉ in danh sách)
    python3 viec/GIAM-DOT-1/dot_bien.py --goc <sha> [bài]   (bài HIỆN TẠI trên code của commit sha; bài = tên sau thu_, mặc định GIAMDOT1)
    python3 viec/GIAM-DOT-1/dot_bien.py --help

Khuôn viec/VI-ME-1/dot_bien.py: chép server/ + client/src/ + ban_mau_pos/ + cong_cu/ + HOP_DONG_API_KH.md ra thư mục tạm (BẢN CHÉP THẬT —
chỉ node_modules nối symlink), thay chuỗi (mỗi chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy bài trong bản sao
(`node <tạm>/cong_cu/thu_GIAMDOT1.js`; --goc: trọn cây commit gốc + cong_cu/ hiện tại — bài tự lấy máy chủ ở <tạm>/server, giao diện ở <tạm>/client/src, bản mẫu ở <tạm>/ban_mau_pos).
Đột biến có cột thứ tư = bài khác (vd 'GIAOMA1' → `node <tạm>/cong_cu/thu_GIAOMA1.js`, bài đó đọc máy chủ ở <tạm>/server); mỗi bài dùng tới
có một lần ĐỐI CHỨNG riêng.
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG.
Không đụng server/ thật, data/, Turso.
"""
import io, os, re, shutil, subprocess, sys, tarfile, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
U, GH, DG, O = 'server/utils/uuDai.js', 'server/utils/giaHang.js', 'server/utils/dotGiam.js', 'server/routes/orders.js'
RD, KH, HD, TDT = 'server/routes/dotGiam.js', 'server/routes/kh/index.js', 'server/routes/hoaDon.js', 'server/utils/tienDaTra.js'
CHAY = 'WHERE d.bat = 1 AND d.tu_ngay <= ? AND d.den_ngay >= ? AND d.kenh IN (?, \'ca_hai\') ORDER BY m.pt DESC, d.id ASC`'
DOTPT = 'dot_pt: it.flash_unit_price == null ? dotCua(it)?.pt : null'

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── uuDai.js banGia: luật B ──
  ('VS-TICH-MIN', [(U, 'const coH = h > 0 && (!dungDot || d.cong_hang);', 'const coH = h > 0 && !dungDot;', 1)], r'✗ B2 '),
  ('VS-KHONG-TICH-CHONG', [(U, 'const coH = h > 0 && (!dungDot || d.cong_hang);', 'const coH = h > 0;', 1)], r'✗ B3 '),
  ('VS-HANG-TREN-GOC', [(U, 'if (coH) giamHang += hangTren(nen);', 'if (coH) giamHang += hangTren(g);', 1)], r'✗ B2 '),
  ('VS-BANG-LAY-HANG', [(U, 'dungDot = !(g * q - hangTren(g) < gd * q);', 'dungDot = !(g * q - hangTren(g) <= gd * q);', 1)], r'✗ B4 '),
  ('VS-DOT-TREN-TONG', [(U, 'if (dungDot) { nen = gd; giamDot += (g - gd) * q; }', 'if (dungDot) { nen = gd; giamDot += Math.round(g * q * d.dot_pt / 100); }', 1)], r'✗ B5b '),
  ('BV-KHONG-GIAM', [(U, 'd.dot_pt > 0 && !d.khong_giam && g > 0 ?', 'd.dot_pt > 0 && g > 0 ?', 1)], r'✗ B19 '),
  ('VS-GIA-0', [(U, 'd.dot_pt > 0 && !d.khong_giam && g > 0 ?', 'd.dot_pt > 0 && !d.khong_giam ?', 1)], r'✗ B19b '),
  # ── uuDai.js tinhUuDai: mã / voucher / Q4 trên giá SAU đợt ──
  ('VS-MA-TREN-GOC', [(U, 'tamTinh - truTruoc - B.giamDot - (coHang ? giamHang : 0)', 'tamTinh - truTruoc - (coHang ? giamHang : 0)', 1)], r'✗ B9 '),
  ('VS-MA-MOT-MON-GOC', [(U, 'const gia = B.gia[ma.mot_mon] ?? dong[ma.mot_mon].unit_price;', 'const gia = dong[ma.mot_mon].unit_price;', 1)], r'✗ C8b '),
  ('VS-VOUCHER-TREN-GOC', [(U, '(i) => (dong[i].flash ?? B.gia[i] ?? dong[i].unit_price) * dong[i].quantity', '(i) => (dong[i].flash ?? dong[i].unit_price) * dong[i].quantity', 1)], r'✗ B9d '),
  ('VS-VOUCHER-CON-GOC', [(U, 'Math.max(0, tamTinh - truTruoc - B.giamDot - giam_hang - giam_ma)', 'Math.max(0, tamTinh - truTruoc - giam_hang - giam_ma)', 1)], r'✗ B9c '),
  ('VS-Q4-BO-DOT', [(U, 'const chiMa = K.giamDot + tinhMa(false), coHang = H.giamDot + giamHang;', 'const chiMa = tinhMa(false), coHang = H.giamDot + giamHang;', 1)], r'✗ B10 '),
  # ── giaHang.js chonGioVang (Q1) ──
  ('VS-GV-LUON-THANG', [(GH, "d.trong && (!d.dot || Math.round(d.gia * (1 - pt / 100)) < giaHangMon(d.gia, coHang ? d.tiLe : 0, d.dot))", 'd.trong', 1)], r'✗ B7 '),
  ('VS-GV-BANG-THANG', [(GH, 'Math.round(d.gia * (1 - pt / 100)) < giaHangMon(', 'Math.round(d.gia * (1 - pt / 100)) <= giaHangMon(', 1)], r'✗ B6c '),
  ('VS-GV-KHONG-LUOT-HAI', [(GH, 'return luot1.some(Boolean) ? xet(false) : luot1;', 'return luot1;', 1)], r'✗ B8 '),
  ('VS-GV-BO-HANG', [(GH, 'giaHangMon(d.gia, coHang ? d.tiLe : 0, d.dot)', 'giaHangMon(d.gia, 0, d.dot)', 1)], r'✗ B7c '),
  # ── dotGiam.js docDotChay: ngày / kênh / bật / chọn đợt ──
  ('VS-NGAY-DAU', [(DG, 'd.tu_ngay <= ? AND d.den_ngay >= ?', 'd.tu_ngay < ? AND d.den_ngay >= ?', 2)], r'✗ B12 '),
  ('VS-NGAY-CUOI', [(DG, CHAY, CHAY.replace('d.den_ngay >= ?', 'd.den_ngay > ?'), 1)], r'✗ B12 '),
  ('VS-KENH-MOI-KENH', [(DG, CHAY, CHAY.replace("d.kenh IN (?, 'ca_hai')", "d.kenh IN (?, 'quay', 'app', 'ca_hai')"), 1)], r'✗ B11 '),
  ('VS-KENH-BO-CA-HAI', [(DG, CHAY, CHAY.replace("d.kenh IN (?, 'ca_hai')", 'd.kenh = ?'), 1)], r'✗ B1 '),
  ('VS-HAI-DOT-THAP', [(DG, CHAY, CHAY.replace('ORDER BY m.pt DESC, d.id ASC', 'ORDER BY m.pt ASC, d.id ASC'), 1)], r'✗ B13 '),
  ('VS-HAI-DOT-MOI', [(DG, CHAY, CHAY.replace('ORDER BY m.pt DESC, d.id ASC', 'ORDER BY m.pt DESC, d.id DESC'), 1)], r'✗ B13 '),
  ('BV-TAT', [(DG, CHAY, CHAY.replace('WHERE d.bat = 1 AND ', 'WHERE '), 1)], r'✗ B11 '),
  # ── dotGiam.js kiemDot ──
  ('VS-PT-0', [(DG, 'm.pt < 1 || m.pt > PT_TOI_DA', 'm.pt < 0 || m.pt > PT_TOI_DA', 1)], r'✗ A2 % 0 '),
  ('VS-PT-91', [(DG, 'm.pt < 1 || m.pt > PT_TOI_DA', 'm.pt < 1 || m.pt > PT_TOI_DA + 1', 1)], r'✗ A2 % 91 '),
  ('VS-PT-LE', [(DG, '!Number.isInteger(m.pt) ||', "typeof m.pt !== 'number' ||", 1)], r'✗ A2 % 12\.5 '),
  ('VS-PT-90-CHAN', [(DG, 'm.pt < 1 || m.pt > PT_TOI_DA', 'm.pt < 2 || m.pt >= PT_TOI_DA', 1)], r'✗ A2b '),
  ('BV-KIEM-NGAY', [(DG, ' || b.den_ngay < b.tu_ngay)', ')', 1)], r'✗ A2c '),
  ('BV-KIEM-MON', [(DG, "    if (co.length !== ids.length) return loi(400, 'DOT_MON_SAI'", "    if (false) return loi(400, 'DOT_MON_SAI'", 1)], r'✗ A2e '),
  ('BV-MON-LAP', [(DG, 'if (new Set(ids).size !== ids.length)', 'if (false)', 1)], r'✗ A2e '),
  ('VS-MAC-DINH-KHONG-TICH', [(DG, 'cong_hang: m.cong_hang !== false', 'cong_hang: m.cong_hang === true', 1)], r'✗ A1b '),
  ('BV-CANH-BAO', [(RD, 'canh_bao: await dotGiam.canhBaoTrung(kq.dot, l.id)', 'canh_bao: []', 1)], r'✗ A4 '),
  ('VS-CANH-BAO-KENH', [(DG, "AND (d.kenh = 'ca_hai' OR ? = 'ca_hai' OR d.kenh = ?)", 'AND 1 = 1 AND ? = ?', 1)], r'✗ A4c '),
  ('VS-CANH-BAO-NGAY', [(DG, 'd.id <> ? AND d.bat = 1 AND d.tu_ngay <= ? AND d.den_ngay >= ?', 'd.id <> ? AND d.bat = 1 AND ? = ? OR 1 = 1 AND d.id <> 0', 1)], r'✗ A4b '),
  ('BV-GIAO-DICH-XOA', [(DG, "      await tx.run('DELETE FROM pos_dot_giam_mon WHERE dot_id = ?', [id]);", "      await db.run('DELETE FROM pos_dot_giam_mon WHERE dot_id = ?', [id]);", 1)], r'✗ A6 '),
  ('BV-404', [(DG, 'if (r.changes !== 1) { await tx.rollback(); return', 'if (false) { await tx.rollback(); return', 1)], r'✗ A6b '),
  # ── routes/dotGiam.js cổng ──
  ('BV-QUYEN', [(RD, "const cong = [authenticate, checkPermission('manage_settings'), chiQuanLy];", 'const cong = [authenticate, chiQuanLy];', 1)], r'✗ A3 '),
  ('BV-VAI-TRO', [(RD, "const cong = [authenticate, checkPermission('manage_settings'), chiQuanLy];", "const cong = [authenticate, checkPermission('manage_settings')];", 1)], r'✗ A3b '),
  # ── orders.js taoDonGoc ──
  ('BV-DOT-TAODON', [(O, DOTPT, 'dot_pt: null', 1)], r'✗ B1 '),
  ('VS-FLASH-CONG-DOT', [(O, DOTPT, 'dot_pt: dotCua(it)?.pt', 1)], r'✗ B6 '),
  ('VS-GV-KHONG-XET-DOT', [(O, 'dot: dotCua(it), trong: trong(it) })), flashState.percent)', 'dot: null, trong: trong(it) })), flashState.percent)', 1)], r'✗ B7 '),
  ('VS-KENH-LUON-QUAY', [(O, 'phien?.kenh === "app" ? "app" : "quay"', '"quay"', 1)], r'✗ B17b '),
  ('BV-NGAY-PHIEN', [(O, 'String(phien?.taoLuc || getNow()).slice(0, 10)', 'String(getNow()).slice(0, 10)', 1)], r'✗ B18 '),
  ('BV-TIER-GIA-CUOI', [(O, '      if (uuDai.gia_hang[i] != null) it.tier_unit_price = uuDai.gia_hang[i];\n', '', 1)], r'✗ B2 '),
  ('BV-GHI-DONG-DOT', [(O, 'if (uuDai.gia_dot[i] != null) Object.assign(it,', 'if (false) Object.assign(it,', 1)], r'✗ C1 '),
  # trần mã ở orders.js là lớp chặn THỨ HAI (uuDai.js đã trần theo phần còn lại) → đột biến KÉP: bỏ cả hai lớp mới lộ (B20); bỏ một lớp bắt ở VS-MA-TREN-GOC
  ('BV-TRAN-MA', [(O, 'Math.max(0, subtotal - flashDiscountAmount - giamDot - tierDiscountAmount),', 'Math.max(0, subtotal - flashDiscountAmount - tierDiscountAmount),', 1),
                 (U, 'tamTinh - truTruoc - B.giamDot - (coHang ? giamHang : 0)', 'tamTinh - truTruoc - (coHang ? giamHang : 0)', 1)], r'✗ B20 '),
  ('BV-TONG-DOT', [(O, 'subtotal - flashDiscountAmount - giamDot - tierDiscountAmount - finalDiscountAmount - giamVoucher + phiKhachTra',
                    'subtotal - flashDiscountAmount - tierDiscountAmount - finalDiscountAmount - giamVoucher + phiKhachTra', 1)], r'✗ B1 '),
  ('BV-DISCOUNT-DOT', [(O, 'finalDiscountAmount + flashDiscountAmount + giamDot + tierDiscountAmount + giamVoucher;',
                        'finalDiscountAmount + flashDiscountAmount + tierDiscountAmount + giamVoucher;', 1)], r'✗ C1 '),
  # ── kênh phiên / App ──
  ('BV-KENH-CHOT', [('server/utils/giuCho.js', "(await queryOne('SELECT 1 AS co FROM pos_don_app WHERE phien_id = ?', [phien.id])) ? 'app' : 'quay'", "'quay'", 1)], r'✗ B17c '),
  ('BV-KENH-TAO-PHIEN', [('server/utils/giuCho.js', "kenh: kenh === 'APP' ? 'app' : 'quay'", "kenh: 'quay'", 1)], r'✗ B17b '),
  ('BV-KENH-BAO-GIA', [('server/utils/donApp.js', "{ chiTinh: true, tinhThu: true, kenh: 'app' }", '{ chiTinh: true, tinhThu: true }', 1)], r'✗ B17b '),
  ('BV-BAO-GIA-DONG', [('server/utils/donApp.js', "(ct.dot || []).map((d) => ({ loai: 'dot', so_tien: d.so_tien, ten: d.ten }))", '[]', 1)], r'✗ C9 '),
  ('BV-MAN-KHACH', [('server/utils/manKhach.js', "for (const d of ct.dot || []) hien.giam.push(", 'for (const d of []) hien.giam.push(', 1)], r'✗ C11 '),
  # ── hoá đơn / đã trả / đối soát ──
  ('BV-GIAM-MA-HOA-DON', [(HD, 'so(o.subtotal) - giamHang - giamFlash - giamDot + so(o.shipping_fee)', 'so(o.subtotal) - giamHang - giamFlash + so(o.shipping_fee)', 1)], r'✗ C2 '),
  ('BV-HOA-DON-DOT', [(HD, '...(dot.length ? { dot } : {})', '...({})', 1)], r'✗ C2 '),
  ('VS-PHAN-TRAM-GOC', [(HD, 'const nenHang = (m) => so(m.dot_unit_price ?? m.unit_price);', 'const nenHang = (m) => so(m.unit_price);', 1)], r'✗ C2 '),
  ('BV-BILL-DONG', [('client/src/utils/hoaDon.js', "for (const d of tien.dot || []) dongTien.push(", 'for (const d of []) dongTien.push(', 1)], r'✗ C3 '),
  ('BV-TIEN-DA-TRA', [(TDT, " - Number(order.giam_dot || 0);", ';', 1)], r'✗ C8 '),
  ('BV-DOI-SOAT', [('server/utils/doiSoat.js', "WHERE oi.dot_unit_price IS NOT NULL AND o.status = 'completed'", 'WHERE 0 AND o.status = \'completed\'', 1)], r'✗ D1 '),
  ('VS-DOI-SOAT-HUY', [('server/utils/doiSoat.js', "WHERE oi.dot_unit_price IS NOT NULL AND o.status = 'completed'", "WHERE oi.dot_unit_price IS NOT NULL AND o.status IS NOT NULL", 1)], r'✗ D1 '),
  ('BV-DOI-SOAT-MAN', [('client/src/components/doiSoatDot.js', '(ds || []).map(', '[].map(', 1)], r'✗ D2 '),
  # ── menu quầy / App / màn bán / bản mẫu / màn đợt ──
  ('BV-PRODUCTS', [('server/routes/products.js', "dot, gia_dot: dot && p.price > 0 ? giaHangMon(p.price, 0, dot) : null,", 'dot: null, gia_dot: null,', 1)], r'✗ E2 '),
  ('VS-PRODUCTS-KENH', [('server/routes/products.js', "cho === 'app' ? 'app' : 'quay'", "'app'", 1)], r'✗ E2b '),
  ('BV-MENU-GIA-HANG', [(KH, 'gia_hang: giaCacHang(p.price, p.is_special_group, dsHang, p.dot),', 'gia_hang: giaCacHang(p.price, p.is_special_group, dsHang),', 1)], r'✗ F1 '),
  ('BV-MENU-UU-DAI', [(KH, '...dotKhach(p), uu_dai: uuDaiKhach(p, dsHang, gv),', '...dotKhach(p), uu_dai: null,', 1)], r'✗ F1b '),
  ('VS-MENU-UU-DAI-BO-GV', [(KH, 'const trong = !!gv && gv.mon.has(p.unique_id);', 'const trong = false;', 1)], r'✗ F1c '),
  ('BV-MENU-TOPPING', [(KH, 'gia_hang: giaCacHang(t.price, t.is_special_group, dsHang, t.dot), ...dotKhach(t),', 'gia_hang: giaCacHang(t.price, t.is_special_group, dsHang), ...dotKhach({}),', 1)], r'✗ F1e '),
  ('VS-TINH-TICH-MIN', [('client/src/pages/BanHang/tinh.js', 'return dot.cong_hang ? Math.round(gd * (1 - h / 100)) : gh < gd ? gh : gd;', 'return gh < gd ? gh : gd;', 1)], r'✗ E3 '),
  ('BV-TINH-DOT', [('client/src/pages/BanHang/tinh.js', 'const dotCua = (m) => (khongGiam(m) ? null : m.dot || null);', 'const dotCua = () => null;', 1)], r'✗ E3 '),
  ('BV-BAN-MAU-CHIP', [('ban_mau_pos/ban_mau_pos.html', '${s.dot?`<span class="nhan-dot">−${s.dot.pt}%</span>`:\'\'}', '', 1)], r'✗ E1 '),
  ('BV-BAN-MAU-GIO', [('ban_mau_pos/ban_mau_pos.html', 'const giaBan=s=>s.dot?Math.round(s.gia*(1-s.dot.pt/100)):s.gia;', 'const giaBan=s=>s.gia;', 1)], r'✗ E1 '),
  ('VS-MAN-DOT-KHONG-TICH', [('client/src/pages/CaiDat/dotGiamTinh.js', "pt, cong_hang: true });", 'pt, cong_hang: false });', 1)], r'✗ A7 '),
  ('VS-MAN-DOT-NGUONG', [('client/src/pages/CaiDat/dotGiamTinh.js', 'Number(pt) >= NGUONG_NHAC', 'Number(pt) > NGUONG_NHAC', 1)], r'✗ A7 '),
  # ── soát vòng 1: tắt đợt có món ngừng bán (K5) ──
  ('VS-TAT-VAN-KIEM-BAN', [(DG, "const conBan = b.bat === false ? '' : 'is_active = 1 AND price > 0 AND ';", "const conBan = 'is_active = 1 AND price > 0 AND ';", 1)], r'✗ A2h '),
  ('VS-BAT-BO-KIEM-BAN', [(DG, "const conBan = b.bat === false ? '' : 'is_active = 1 AND price > 0 AND ';", "const conBan = '';", 1)], r'✗ A2h '),
  # ── soát vòng 1: bill dự phòng + màn Bán hàng (hàm thuần + nối dây) ──
  ('VS-DU-PHONG-BO-DOT', [('client/src/utils/hoaDon.js', 'so(d?.flash_discount) + so(d?.giam_dot) + so(d?.tier_discount)', 'so(d?.flash_discount) + so(d?.tier_discount)', 1)], r'✗ C12 '),
  ('BV-DU-PHONG-GOI', [('client/src/components/InvoicePreview.jsx', '<span>{formatCurrency(tienDuPhong(data).tienHang)}</span>',
    '<span>{formatCurrency(data.subtotal - (data.flash_discount || 0) - (data.tier_discount || 0))}</span>', 1)], r'✗ C12b '),
  ('BV-IN-MAP-DOT', [('client/src/components/InvoicePrint.jsx', '    giam_dot: order.giam_dot || 0,', '', 1)], r'✗ C12b '),
  ('BV-GIO-DOT', [('client/src/pages/BanHang/tinh.js', 'is_special_group: !!s.is_special_group, topping,\n  dot: s.dot || null });', 'is_special_group: !!s.is_special_group, topping });', 1)], r'✗ E4 '),
  ('BV-TOPPING-DOT', [('client/src/pages/BanHang/tinh.js', 'so_phan: 1, dot: t.dot || null });', 'so_phan: 1 });', 1)], r'✗ E4 '),
  ('VS-CHIP-LUON-RONG', [('client/src/pages/BanHang/tinh.js', "(Number(s?.dot?.pt) > 0 ? `−${s.dot.pt}%` : '')", "''", 1)], r'✗ E4b '),
  ('BV-UU-DAI-DONG', [('client/src/pages/BanHang/tinh.js', "(mayChu?.dot || []).map((d) => ({ ten: `Ưu đãi ${d.ten}`, tien: d.so_tien }))", '[]', 1)], r'✗ E4b '),
  ('BV-GIO-GOI', [('client/src/pages/BanHang/BanHangMoi.jsx', 'const moi = dongGioMoi(s, maDong.current++, { note, quantity, topping });',
    'const moi = { key: maDong.current++, product_id: s.id, sx_product_type: s.sx_product_type, sx_product_id: s.sx_product_id, product_name: s.name, unit_price: s.price, quantity, note, topping };', 1)], r'✗ E4c '),
  ('BV-GIA-THE-MON', [('client/src/pages/BanHang/BanHangMoi.jsx', 'phanTramHang(hang, dacBiet), s.dot);', 'phanTramHang(hang, dacBiet), null);', 1)], r'✗ E4c '),
  # ── soát vòng 2: nền mã Ahamove trừ giảm đợt (orders.js) — bài thu_GIAOMA1 (khung Ahamove giả có sẵn), ca S5 ──
  ('BV-AHA-NEN', [(O, 'tienMonThuong - flashDiscountAmount - giamDot - tierDiscountAmount - finalDiscountAmount - giamVoucher',
    'tienMonThuong - flashDiscountAmount - tierDiscountAmount - finalDiscountAmount - giamVoucher', 1)], r'✗ S5 món 111\.110 ', 'GIAOMA1'),
  ('BV-KHUNG-TOPPING', [('client/src/pages/BanHang/KhungChonMon.jsx', ': [...ds, toppingMoi(t)]));',
    ': [...ds, { product_id: t.id, sx_product_type: t.sx_product_type, sx_product_id: t.sx_product_id, name: t.name, unit_price: t.price, so_phan: 1 }]));', 1)], r'✗ E4c '),
]


def chep(tmp):
  for d in ('server', 'cong_cu', 'ban_mau_pos'):
    shutil.copytree(os.path.join(GOC, d), os.path.join(tmp, d), ignore=shutil.ignore_patterns('node_modules'))
  shutil.copytree(os.path.join(GOC, 'client', 'src'), os.path.join(tmp, 'client', 'src'))
  shutil.copy(os.path.join(GOC, 'HOP_DONG_API_KH.md'), tmp)
  noi(tmp)


def noi(tmp):
  os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules'))
  os.symlink(os.path.join(GOC, 'client', 'node_modules'), os.path.join(tmp, 'client', 'node_modules'))


def ban_sao(thay):
  """Bản chép thật ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_giamdot1_')
  chep(tmp)
  for f, goc, moi, n in thay:
    p = os.path.join(tmp, f)
    if not os.path.realpath(p).startswith(os.path.realpath(tmp) + os.sep):
      return tmp, f'{f}: đích ghi nằm NGOÀI thư mục tạm'   # K5
    s = open(p, encoding='utf-8').read()
    if s.count(goc) != n:
      return tmp, f'{f}: khớp {s.count(goc)} lần, cần {n}'
    open(p, 'w', encoding='utf-8').write(s.replace(goc, moi))
  return tmp, None


def lenh(tmp, bai='GIAMDOT1'):
  return ['node', os.path.join(tmp, 'cong_cu', f'thu_{bai}.js')]


def chay(ten, thay, mau, bai='GIAMDOT1'):
  tmp, loi = ban_sao(thay)
  try:
    if loi:
      return ten, 'HỎNG', loi
    r = subprocess.run(lenh(tmp, bai), cwd=tmp, capture_output=True, text=True, timeout=300)
    ra = re.sub(r'\x1b\[\d+m', '', (r.stdout or '') + (r.stderr or ''))
    hong = [l.strip() for l in ra.splitlines() if '✗' in l]
    if not re.search(r'\d+ đạt · \d+ hỏng', ra):
      return ten, 'LẠC', 'bài sập (không in dòng tổng): ' + (ra.strip().splitlines()[-1][:160] if ra.strip() else '')
    if r.returncode == 0:
      return ten, 'SỐNG', 'bài xanh trọn'
    khop = [l for l in hong if re.search(mau, l)]
    return (ten, 'BẮT', khop[0][:140]) if khop else (ten, 'LẠC', f'đỏ nhưng không khớp {mau}: ' + ' | '.join(h[:60] for h in hong[:3]))
  except subprocess.TimeoutExpired:
    return ten, 'LẠC', 'quá hạn 300 s'
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


def doi_chung(bai='GIAMDOT1'):
  tmp, _ = ban_sao([])
  try:
    r = subprocess.run(lenh(tmp, bai), cwd=tmp, capture_output=True, text=True, timeout=300)
    ra = re.sub(r'\x1b\[\d+m', '', (r.stdout or '') + (r.stderr or ''))
    m = re.search(r'(\d+) đạt · (\d+) hỏng', ra)
    return r.returncode == 0 and m is not None and m.group(2) == '0', (m.group(0) if m else ra[-200:])
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


def chay_goc(sha, bai):
  """Bài HIỆN TẠI (cong_cu/ của cây đang làm) trên TRỌN cây của commit `sha` (bài cũ đọc cả bộ kiểm, ESLint, file báo App KH ở gốc kho)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_giamdot1_goc_')
  try:
    tar = subprocess.run(['git', 'archive', sha], cwd=GOC, capture_output=True, check=True).stdout
    tarfile.open(fileobj=io.BytesIO(tar)).extractall(tmp, filter='data')
    shutil.copytree(os.path.join(GOC, 'cong_cu'), os.path.join(tmp, 'cong_cu'), dirs_exist_ok=True)
    noi(tmp)
    r = subprocess.run(lenh(tmp, bai), cwd=tmp, capture_output=True, text=True, timeout=600)
    ra = re.sub(r'\x1b\[\d+m', '', ((r.stdout or '') + (r.stderr or '')).strip())
    print('\n'.join(l for l in ra.splitlines() if '✗' in l or 'đạt ·' in l or 'sập' in l.lower()))
    print(f'GỐC {sha} · thu_{bai}.js: thoát {r.returncode}')
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


if __name__ == '__main__':
  if '--help' in sys.argv or '-h' in sys.argv:
    print(__doc__); sys.exit(0)
  if '--goc' in sys.argv:
    i = sys.argv.index('--goc')
    chay_goc(sys.argv[i + 1], sys.argv[i + 2] if len(sys.argv) > i + 2 else 'GIAMDOT1'); sys.exit(0)
  if '--liet-ke' in sys.argv:
    for t, *_ in DOT_BIEN: print(t)
    sys.exit(0)
  chon = [a for a in sys.argv[1:] if not a.startswith('--')]
  ds = [d for d in DOT_BIEN if not chon or d[0] in chon]
  if chon and len(ds) != len(chon):
    sys.exit('tên không có trong danh sách: ' + ', '.join(set(chon) - {d[0] for d in ds}))
  for bai in sorted({d[3] if len(d) > 3 else 'GIAMDOT1' for d in ds}):   # mỗi bài dùng tới một lần đối chứng
    ok, dong = doi_chung(bai)
    print(f'ĐỐI CHỨNG thu_{bai}.js (bản chưa đột biến): {"XANH" if ok else "ĐỎ"} · {dong}')
    if not ok:
      sys.exit('đối chứng đỏ — không chạy đột biến (K3)')
  with ThreadPoolExecutor(max_workers=4) as ex:
    kq = list(ex.map(lambda d: chay(*d), ds))
  for ten, tt, ghi in kq: print(f'{tt:5} {ten} — {ghi}')
  dem = {t: sum(1 for _, x, _ in kq if x == t) for t in ('BẮT', 'SỐNG', 'HỎNG', 'LẠC')}
  print(f'TỔNG {len(kq)} đột biến · BẮT {dem["BẮT"]} · SỐNG {dem["SỐNG"]} · HỎNG {dem["HỎNG"]} · LẠC {dem["LẠC"]}')
  sys.exit(0 if dem['BẮT'] == len(kq) else 1)
