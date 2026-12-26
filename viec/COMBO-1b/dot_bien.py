#!/usr/bin/env python3
"""COMBO-1b — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/COMBO-1b/dot_bien.py [tên...]           (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/COMBO-1b/dot_bien.py --chi thu | man    (chỉ nhóm bài thử node | chỉ nhóm trình duyệt)
    python3 viec/COMBO-1b/dot_bien.py --liet-ke          (chỉ in danh sách)

Khuôn viec/COMBO-1/dot_bien.py: chép server/ + cong_cu/ + client/ ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink), thay chuỗi (mỗi chuỗi
phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy bài thử TRONG bản sao. Hai loại bài:
  B = cong_cu/thu_COMBO1b.js (máy chủ thật + phép thuần + thành phần dựng ra HTML);
  M = kịch bản trình duyệt 19_combo (cong_cu/ban_sao) — dựng lại client/dist trong bản sao rồi bấm thật: canh chỗ NỐI trong BanHangMoi / KhungCombo / form.
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG. Không đụng kho thật, data/, Turso.
"""
import json, os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
CB, O, RP = 'server/utils/combo.js', 'server/routes/orders.js', 'server/routes/reports.js'
MK, DQ, IN, LL = 'server/utils/manKhach.js', 'server/utils/donQuay.js', 'server/utils/hangDoiIn.js', 'server/kho/lamLai.js'
C, T, HD, IP = 'client/src/pages/BanHang/combo.js', 'client/src/pages/BanHang/tinh.js', 'client/src/utils/hoaDon.js', 'client/src/utils/inPhieu.js'
F, FC, OD = 'client/src/pages/CaiDat/comboForm.js', 'client/src/pages/CaiDat/FormCombo.jsx', 'client/src/pages/Orders.jsx'
IPR, IPV, IPH, MT = 'client/src/components/InvoicePrint.jsx', 'client/src/components/InvoicePreview.jsx', 'client/src/components/InPhieu.jsx', 'client/src/pages/ManKhach/ManThu.jsx'
BH, KC, CT, HL = 'client/src/pages/BanHang/BanHangMoi.jsx', 'client/src/pages/BanHang/KhungCombo.jsx', 'client/src/pages/CaiDat/ChuongTrinh.jsx', 'client/src/components/HopLamLai.jsx'
MV, BCX = 'client/src/pages/ManKhach/ManChonVoucher.jsx', 'client/src/pages/Reports.jsx'
B, M = 'thu_COMBO1b.js', '19_combo'

LY = 'SUM(CASE WHEN oi.combo_so IS NOT NULL AND oi.dong_cha_id IS NULL THEN oi.quantity ELSE 0 END) as so_ly_combo'

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗, bài)
DOT_BIEN = [
  # ── D1: phiên chụp giá lẻ từng ô ──
  ('BV-D1-CHUP', [(O, '{ ...c.ct, le: c.le }', 'c.ct', 1)], r'✗ D1a ', B),
  ('BV-D1-DOC', [(CB, 'const g = leChup ? { gia: leChup[k] } : await traCo(', 'const g = await traCo(', 1)], r'✗ D1b ', B),
  ('VS-D1-PHIEN-CU', [(CB, 'ct.le.every((v) => v > 0) ? ct.le : null;', 'ct.le.every((v) => v > 0) ? ct.le : ct.o.map(() => 1);', 1)], r'✗ D1c ', B),   # phiên cũ chia đều thay vì tra giá
  ('VS-D1-LE-SAI-O', [(CB, '{ gia: leChup[k] }', '{ gia: leChup[0] }', 1)], r'✗ D1b ', B),   # mọi ô lấy giá ô đầu
  # ── D2: báo giá mềm ──
  ('BV-D2-MA', [(O, ' && finalDiscountValue > 0 && !goMaMem) {', ' && finalDiscountValue > 0) {', 1)], r'✗ D2a ', B),
  ('VS-D2-MOI-GIO', [(O, 'const goMaMem = combos.length > 0 && !!phien?.tinhThu && !!discountCodeId;', 'const goMaMem = !!phien?.tinhThu && !!discountCodeId;', 1)], r'✗ D2b ', B),   # nới cả giỏ không combo
  ('BV-D2-LOI-VC', [(O, 'kv.loi = kv.loi.map((l) => (vePhanTram(l) ? { ...lPt, ma: l.ma, ly_do: lPt.error } : l));', '', 1)], r'✗ D2d ', B),
  ('VS-D2-CHI-FLASH', [(O, '["VOUCHER_PHAN_TRAM_FLASH", "VOUCHER_PHAN_TRAM_HAI"].includes', '["VOUCHER_PHAN_TRAM_FLASH"].includes', 1)], r'✗ D2e ', B),   # quên trường hợp hai voucher %
  # ── giỏ quầy ──
  ('VS-THAN-GUI-GIA', [(C, '({\n  combo_id: m.combo_id,', '({\n  gia: m.unit_price, combo_id: m.combo_id,', 1)], r'✗ G1 ', B),   # gửi tiền lên máy chủ
  ('VS-GOP-BO-TOPPING', [(C, ":${khoaTopping(x.topping)}`).join('|')}", "`).join('|')}", 1)], r'✗ G2b ', B),
  ('VS-GOP-BO-GHI-CHU', [(C, "}|${m.note || ''}`;", '}`;', 1)], r'✗ G2b ', B),
  ('VS-SUA-CONG-DON', [(C, 'laCombo(m) && m !== cu && khoaCombo(m)', 'laCombo(m) && khoaCombo(m)', 1)], r'✗ G2c ', B),   # sửa dòng → cộng vào chính nó
  ('BV-VI-TRI', [(T, 'viTriMon.push(vt); vt += soDongCua(m); }', 'viTriMon.push(vt); vt += 1 + (m.topping?.length || 0); }', 1)], r'✗ G4a ', B),
  ('BV-SO-DONG', [(T, 'gio.reduce((s, m) => s + soDongCua(m), 0);', 'gio.reduce((s, m) => s + 1 + (m.the ? 0 : m.topping?.length || 0), 0);', 1)], r'✗ G4a ', B),
  ('BV-TON-TRONG-COMBO', [(T, '  + (laCombo(m) ? phanTrongCombo(m.chon, tpId) * m.quantity : 0)), 0);', '  ), 0);', 1)], r'✗ G4e ', B),
  ('BV-KHOA-TINH', [(T, '...(cb.length ? { cb } : {}), ', '', 1)], r'✗ G5a ', B),   # đổi món trong combo mà không hỏi lại giá
  ('VS-KHOA-CU', [(T, '...(cb.length ? { cb } : {}), ', 'cb, ', 1)], r'✗ G5c ', B),   # giỏ thường đổi khoá
  ('VS-CAU-HANG-LUON', [(C, 'Number(ptHang) > 0 && r.tier_discount > 0', 'true', 1)], r'✗ G6b ', B),
  ('VS-CAU-TOPPING-TRUOC', [(C, '${hang}${tp > 0 ? ` + topping ${vnd(tp)}` : \'\'}`;', '${hang}`;', 1)], r'✗ G6b ', B),   # quên ghi topping
  ('BV-KHUNG-CONG-THUC', [(KC, "p.chua_cong_thuc ? CHUA_BAN : con(p)", 'con(p)', 1)], r'✗ G7a ', B),
  ('VS-MUA-KEM-CHI-XET-TON', [(KC, 'const loi = kiemTraThem(p, tpCanTrongGio(gio, p.id));', 'const loi = con(p) <= 0;', 1)], r'✗ G7a ', B),
  ('BV-THIEU-CONG-THUC', [(C, 'if (chua) return', 'if (false) return', 1)], r'✗ G7c ', B),
  ('VS-THIEU-SAT-NGUONG', [(C, 'phanTrongCombo(chon, p.id) * n > con(p)', 'phanTrongCombo(chon, p.id) * n >= con(p)', 1)], r'✗ G7c ', B),
  # ── tự gỡ voucher ──
  ('VS-GO-MOI-LY-DO', [(C, '!!chuMa && r?.ma_loi_code === MA_LOI_VOUCHER_COMBO', '!!chuMa && !!r?.ma_loi_code', 1)], r'✗ V5 ', B),
  ('VS-BAO-THIEU-LY-DO', [(C, '...vc.map((x) => [x.ma, x.error])', "...vc.map((x) => [x.ma, ''])", 1)], r'✗ V3 ', B),
  ('VS-MAN-KHACH-BAO-OAN', [(C, 'viCombo.includes(ma) && n.loi?.[ma])', 'viCombo.includes(ma))', 1)], r'✗ V4 ', B),   # khách tự bỏ chọn mà vẫn báo
  # ── bill ──
  ('BV-BILL-GOM', [(HD, '{ lien, inLai, gom: true }', '{ lien, inLai }', 1)], r'✗ B1a ', B),
  ('VS-BILL-MAC-DINH-GOM', [(HD, 'inLai = false, gom = false }', 'inLai = false, gom = true }', 1)], r'✗ (B4b|B4c) ', B),   # App KH đổi theo
  ('VS-BILL-CONG-TOPPING', [(HD, 'const chinh = ds.filter(([x]) => x.topping_cua == null);\n    const cong', 'const chinh = ds;\n    const cong', 1)], r'✗ (B1a|B1d) ', B),   # tiền topping tính hai lần
  ('BV-BILL-KHONG-DIEM', [(HD, '...(cb.tich_diem ? [] : [{ con: true, khong_diem: true,', '...(true ? [] : [{ con: true, khong_diem: true,', 1)], r'✗ B3a ', B),
  ('BV-BILL-CHENH', [(HD, 'return chenh > 0 ? `${ten} (+${dinhDangTien(chenh)})` : ten; };', 'return ten; };', 1)], r'✗ B1b ', B),
  ('BV-BILL-VE-CON', [(IPV, 'm.topping || m.khong_diem ? m.ten : m.con ? `· ${m.ten}` : `${m.sl} x ${m.ten}`', 'm.topping ? m.ten : `${m.sl} x ${m.ten}`', 1)], r'✗ (B1e|B3b) ', B),
  ('BV-DU-PHONG', [(IPR, 'return gomCombo(order.items, order.combo).flatMap(({ cb, ds }) => {\n    if (!cb)', 'return gomCombo(order.items, order.combo).flatMap(({ cb, ds }) => {\n    if (true)', 1)], r'✗ B5 ', B),
  ('BV-DON-COMBO', [(O, '...(comboDon.length ? { combo: comboDon } : {})', '', 1)], r'✗ T0 ', B),
  ('VS-DON-THUONG-CO-KHOA', [(O, '...(comboDon.length ? { combo: comboDon } : {})', 'combo: comboDon', 1)], r'✗ T0 ', B),
  # ── tem, phiếu pha chế, trạm in ──
  ('BV-TEM-TEN', [(IP, '...(m.cb ? { combo: cat(`Trong ${m.cb}`) } : {}), ', '', 1)], r'✗ T1 ', B),
  ('BV-TEM-GHI-CHU', [(IP, '...(chung ? { note: ghiChuMon(chung) } : {})', '', 1)], r'✗ T2b ', B),
  ('BV-PHA-CHE-TEN', [(IP, '...(m.cb ? { combo: `Trong ${m.cb}` } : {}), ', '', 1)], r'✗ T3 ', B),
  ('BV-TEM-VE', [(IPH, "{t.combo && <div style={{ fontSize: '6pt' }}>{t.combo}</div>}", '', 1)], r'✗ T3 ', B),
  ('BV-TRAM-IN', [(IN, ', ...(hoaDon.combo ? { combo: hoaDon.combo } : {})', '', 1)], r'✗ L1b ', B),
  # ── màn khách, Lịch sử đơn ──
  ('BV-LAM-LAI-GHI-CHU', [(IN, 'i.dong_cha_id == null && chuCombo(i) ?', 'false ?', 1)], r'✗ L1c ', B),   # làm lại món thứ hai → tem mất "ít đá"
  ('BV-NOI-VI-COMBO', [(BH, 'moiNhat.current.vcChon, n, kq?.vi_combo)', 'moiNhat.current.vcChon, n)', 1)], r'✗ V4d ', B),   # chỗ nối trên màn
  ('BV-VI-COMBO', [(MK, "...(S?.viCombo?.length ? { vi_combo: [...S.viCombo] } : {}),", '', 1)], r'✗ V4c ', B),
  ('VS-VI-COMBO-MOI-LY-DO', [(MK, "hong.filter((l) => l.code === 'COMBO_CHI_VOUCHER_TIEN')", 'hong.filter((l) => l.code)', 1), (C, 'viCombo.includes(ma) && ', '', 1)], r'✗ V4b ', B),   # voucher đã dùng mà báo "chưa bị tính là đã dùng"
  ('BV-VOUCHER-CON', [(MV, '{!m.con && <span>{vnd(m.thanh_tien)}</span>}', '<span>{vnd(m.thanh_tien)}</span>', 1)], r'✗ M2b ', B),
  ('BV-CHI-TIET-DON', [(HD, 'export const dongChiTiet = (don) => gomCombo(don.items, don.combo)', 'export const dongChiTiet = (don) => gomCombo(don.items.map((x) => ({ ...x, combo_so: null })), don.combo)', 1)], r'✗ L6 ', B),
  ('BV-MAN-KHACH', [(MK, "const c = it.combo_so != null ? combo.get(it.combo_so) : null;", 'const c = null;', 1)], r'✗ M1 ', B),
  ('VS-MAN-KHACH-TIEN-CON', [(MK, '...(c ? { con: true } : { thanh_tien: Math.round(it.unit_price * it.quantity) })', 'thanh_tien: Math.round(it.unit_price * it.quantity), ...(c ? { con: true } : {})', 1)], r'✗ M1 ', B),
  ('BV-MAN-THU-CON', [(MT, '{!m.con && <span>{vnd(m.thanh_tien)}</span>}', '<span>{vnd(m.thanh_tien)}</span>', 1)], r'✗ M2 ', B),
  ('VS-MON-TOM-MAT-TEN', [(DQ, "COALESCE(MIN(c.ten), 'Combo')", "'Combo'", 1)], r'✗ M3 ', B),
  ('BV-SO-MON', [(DQ, "COUNT(DISTINCT COALESCE('c' || combo_so, id))", 'COUNT(*)', 1)], r'✗ M3 ', B),
  # ── làm lại, đền, báo cáo ──
  ('BV-LAM-LAI-NHAN', [(LL, '...(i.combo_so != null ? { trong_combo: true } : {}),', '', 1)], r'✗ L1 ', B),
  ('BV-DEN-LOC', [(OD, 'i.dong_cha_id == null && i.combo_so == null)', 'i.dong_cha_id == null)', 1)], r'✗ L3 ', B),
  ('BV-DEN-CAU-DANG-GIAO', [(OD, "order.giao?.buoc === 'dang_giao' ?", 'false ?', 1)], r'✗ L4b ', B),   # đơn đang giao mà chỉ sang Hoàn tiền — nút không hiện
  ('BV-DEN-CAU-DANG-GOI-XE', [(OD, "cach === 'huy_chuyen_truoc' ?", 'false ?', 1)], r'✗ L4b ', B),   # đang gọi xe mà chỉ sang Hoàn tiền
  ('VS-DEN-CAU-GIAO-LOI', [(OD, "order.giao?.buoc === 'dang_giao' ?", "cach === 'xu_ly_su_co' ?", 1)], r'✗ L4b ', B),   # giao lỗi mà bảo đợi — đúng lỗi soát lần 3
  ('BV-SU-CO-TAI-LAI', [(OD, 'openDamageModal(await ordersApi.get(o.id), ghiChu)', 'openDamageModal(o.items ? o : await ordersApi.get(o.id), ghiChu)', 1)], r'✗ L4c ', B),   # đúng lỗi soát lần 4
  ('BV-DEN-CAU-HUY', [(OD, "cach === 'xu_ly_su_co' ? 'báo chủ quán' : 'bấm Huỷ đơn'", "'bấm Huỷ đơn'", 1)], r'✗ L4b ', B),   # tài xế đã lấy hàng mà chỉ về Huỷ đơn
  ('VS-DEN-CHAN-OAN', [(OD, 'ds.length && ds.every((i) => i.combo_so != null)', 'ds.length && ds.some((i) => i.combo_so != null)', 1)], r'✗ L3 ', B),   # đơn có món lẻ cũng bị chặn
  ('VS-BAO-CAO-TOPPING', [(RP, LY, 'SUM(CASE WHEN oi.combo_so IS NOT NULL THEN oi.quantity ELSE 0 END) as so_ly_combo', 2)], r'✗ R1 ', B),
  # ── form Cài đặt ──
  ('VS-FORM-PT-TREN-GIA', [(F, "f.cach === 'pt' ? goc - giamPhanTram(goc, so) : goc - so;", "f.cach === 'pt' ? giamPhanTram(goc, so) : goc - so;", 1)], r'✗ F2 ', B),   # lấy phần giảm làm giá
  ('BV-FORM-GIAM-QUA', [(F, 'return gia > 0 ? gia : null;', 'return gia;', 1)], r'✗ F2b ', B),
  ('BV-FORM-GIAM-AM', [(F, 'if (!(so >= 0)) return null;', '', 1)], r'✗ F2b ', B),
  ('VS-FORM-THIEU-MON', [(F, 'if (!o.length || o.some((x) => !theoKhoa.has(khoaMon(x.mac_dinh)))) return null;\n  return o.reduce((s, x) => s + theoKhoa.get(khoaMon(x.mac_dinh)).gia, 0);',
    'return o.reduce((s, x) => s + (theoKhoa.get(khoaMon(x.mac_dinh))?.gia || 0), 0);', 1)], r'✗ F3 ', B),   # chưa chọn đủ món mà đã ra giá
  ('VS-FORM-GUI-CACH', [(F, "({ kieu: 'combo', kenh: f.kenh, gia,", "({ kieu: 'combo', kenh: f.kenh, cach: f.cach, gia,", 1)], r'✗ F4 ', B),
  ('BV-FORM-LOI-O', [(F, 'o.findIndex((x) => String(loi || \'\').startsWith(`Ô "${x.ten.trim()}"`));', '-1;', 1)], r'✗ F7 ', B),
  ('VS-FORM-THEM-TRUNG', [(FC, 'ds={mon.filter((m) => !daCo.has(m.khoa))}', 'ds={mon}', 1)], r'✗ F9 ', B),
  # ── chỗ NỐI trên màn — bấm thật ──
  ('BV-MAN-BAO-GO', [(BH, '        baoGo(go);\n', '', 1)], r'X1: thêm combo', M),   # gỡ mã mà không nói
  ('BV-MAN-GO-MA', [(BH, "        if (goMa) { setMa(''); setMaGo(''); }", '        if (false) {}', 1)], r'X1: thêm combo', M),   # báo gỡ mà ô mã còn nguyên
  ('BV-MAN-SUA-DONG', [(BH, 'khungCb.dong?.key)); setKhungCb(null); };', 'null)); setKhungCb(null); };', 1)], r'X2: mở lại dòng combo', M),   # sửa dòng → cộng đôi số lượng
  ('BV-MAN-HET-HANG', [(BH, 'disabled={c.het_hang} onClick={() => chamCombo(c)}', 'onClick={() => chamCombo(c)}', 1)], r'Món mặc định ngừng bán', M),
  ('VS-MAN-NHOM-LUON', [(BH, '{!kenh && dsCombo.length > 0 && <button', '{!kenh && <button', 1)], r'Kiểu Combo', M),   # nhóm Combo hiện cả khi không có combo
  ('VS-MAN-MUA-KEM', [(BH, 'onMuaKem={(p) => chamMon(p)}', 'onMuaKem={() => setKhungCb(null)}', 1)], r'Mua kèm', M),
  ('BV-MAN-HANG', [(KC, 'combo.cong_hang ? combo.hang_pt?.[hang?.tier_id] : 0', '0', 1)], r'X2: khách hạng Vàng', M),
  ('BV-MAN-LUU-COMBO', [(CT, "...(laCombo ? thanLuuCombo(form, gia) : { kieu: 'nguoi', kenh: 'quay' })", "kieu: 'nguoi', kenh: 'quay'", 1)], r'Lưu → chọn ảnh', M),
  ('BV-MAN-DOI-CACH', [(FC, " sua('so_giam', '');", '', 1)], r'Kiểu Combo', M),   # 10 % thành 10 đồng
  ('BV-MAN-BAO-CAO', [(BCX, '{p.so_ly_combo > 0 && ', '{false && ', 1)], r'Báo cáo: món', M),
  ('BV-MAN-LAM-LAI', [(HL, '{d.trong_combo ? <small> · trong combo</small> : null}', '', 1)], r'↻ Làm lại', M),
]


def ban_sao(thay):
  """Chép server/ + cong_cu/ + client/ ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_combo1b_')
  bo = shutil.ignore_patterns('node_modules')
  for d in ('server', 'cong_cu', 'client'):
    shutil.copytree(os.path.join(GOC, d), os.path.join(tmp, d), ignore=bo)
  os.mkdir(os.path.join(tmp, 'tu_chay'))
  shutil.copy(os.path.join(GOC, 'tu_chay', 'cau_hinh.json'), os.path.join(tmp, 'tu_chay'))   # giả lập đọc tên miền thật ở đây để TỪ CHỐI chạy trên máy thật
  for d in ('node_modules', 'client/node_modules'):
    os.symlink(os.path.join(GOC, d), os.path.join(tmp, d))
  for f, goc, moi, n in thay:
    p = os.path.join(tmp, f)
    if not os.path.realpath(p).startswith(os.path.realpath(tmp) + os.sep):
      return tmp, f'{f}: đích ghi nằm NGOÀI thư mục tạm'   # K5
    s = open(p, encoding='utf-8').read()
    if s.count(goc) != n:
      return tmp, f'{f}: khớp {s.count(goc)} lần, cần {n}'
    open(p, 'w', encoding='utf-8').write(s.replace(goc, moi))
  return tmp, None


def lenh(args, cwd, han=600):
  r = subprocess.run(args, cwd=cwd, capture_output=True, text=True, timeout=han)
  return r.returncode, re.sub(r'\x1b\[\d+m', '', (r.stdout or '') + (r.stderr or ''))


def chay_bai(tmp, bai):
  """→ (mã thoát, dòng đỏ [..], dòng tổng | None)."""
  if bai == B:
    ma, ra = lenh(['node', os.path.join(tmp, 'cong_cu', bai)], tmp)
    m = re.search(r'\d+ đạt · \d+ hỏng', ra)
    return ma, [l.strip() for l in ra.splitlines() if '✗' in l], m and m.group(0)
  ma, ra = lenh(['node', 'node_modules/vite/bin/vite.js', 'build'], os.path.join(tmp, 'client'))
  if ma:
    return ma, ['dựng client hỏng: ' + ra[-200:]], None
  ma, ra = lenh(['node', 'cong_cu/ban_sao/chay.js', '--chi', '19_', '--ra', os.path.join(tmp, 'ra')], tmp)
  p = os.path.join(tmp, 'ra', 'ket_qua.json')
  if not os.path.exists(p):
    return ma, [ra[-200:]], None
  buoc = [b for x in json.load(open(p, encoding='utf-8'))['muc'] for b in x['buoc']]
  do = [f"✗ {b['ten'][:90]} — {b.get('lyDo') or '; '.join(b.get('lech') or [])}" for b in buoc if not b.get('dat') or b.get('lech')]
  return ma, do, f'{len(buoc) - len(do)} đạt · {len(do)} hỏng'


def chay(ten, thay, mau, bai):
  tmp, loi = ban_sao(thay)
  try:
    if loi:
      return ten, 'HỎNG', loi
    ma, hong, tong = chay_bai(tmp, bai)
    if not tong:
      return ten, 'LẠC', 'bài sập (không có dòng tổng): ' + ' '.join(hong)[-160:]
    if ma == 0:
      return ten, 'SỐNG', 'bài xanh trọn'
    khop = [l for l in hong if re.search(mau, l)]
    ids = ' '.join(dict.fromkeys(re.findall(r'✗ (\S+)', '\n'.join(hong))))   # in MỌI ca đỏ
    return (ten, 'BẮT', f'{khop[0][:110]} · đỏ: {ids}') if khop else (ten, 'LẠC', f'đỏ nhưng không khớp {mau}: ' + ' | '.join(h[:90] for h in hong[:3]))
  except subprocess.TimeoutExpired:
    return ten, 'LẠC', 'quá hạn 600 s'
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


def doi_chung(bai):
  tmp, _ = ban_sao([])
  try:
    ma, hong, tong = chay_bai(tmp, bai)
    return ma == 0 and not hong and bool(tong), tong or ' '.join(hong)[-200:]
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


if __name__ == '__main__':
  if '--help' in sys.argv or '-h' in sys.argv:
    print(__doc__); sys.exit(0)
  if '--liet-ke' in sys.argv:
    for t, *_ in DOT_BIEN: print(t)
    sys.exit(0)
  doi = sys.argv[1:]
  nhom = {'thu': B, 'man': M}[doi[doi.index('--chi') + 1]] if '--chi' in doi else None
  chon = [a for a in (doi if not nhom else []) if not a.startswith('--')]
  ds = [d for d in DOT_BIEN if (not chon or d[0] in chon) and (not nhom or d[3] == nhom)]
  if chon and len(ds) != len(chon):
    sys.exit('tên không có trong danh sách: ' + ', '.join(set(chon) - {d[0] for d in ds}))
  for bai in sorted({d[3] for d in ds}):
    ok, dong = doi_chung(bai)
    print(f'ĐỐI CHỨNG {bai} (bản chưa đột biến): {"XANH" if ok else "ĐỎ"} · {dong}', flush=True)
    if not ok:
      sys.exit('đối chứng đỏ — không chạy đột biến (K3)')
  with ThreadPoolExecutor(max_workers=3) as ex:
    kq = list(ex.map(lambda d: chay(*d), ds))
  for ten, tt, ghi in kq: print(f'{tt:5} {ten} — {ghi}')
  dem = {t: sum(1 for _, x, _ in kq if x == t) for t in ('BẮT', 'SỐNG', 'HỎNG', 'LẠC')}
  print(f'TỔNG {len(kq)} đột biến · BẮT {dem["BẮT"]} · SỐNG {dem["SỐNG"]} · HỎNG {dem["HỎNG"]} · LẠC {dem["LẠC"]}')
  sys.exit(0 if dem['BẮT'] == len(kq) else 1)
