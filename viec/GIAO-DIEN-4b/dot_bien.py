#!/usr/bin/env python3
"""GIAO-DIEN-4b — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/GIAO-DIEN-4b/dot_bien.py [tên...]     (không tên = chạy hết; có ĐỐI CHỨNG trước: bản chưa đột biến phải XANH)
    python3 viec/GIAO-DIEN-4b/dot_bien.py --liet-ke    (chỉ in danh sách)

Chép client/src (KHÔNG node_modules) và kiem_tra_truoc_khi_giao.js ra thư mục tạm (BẢN CHÉP THẬT, không symlink; esbuild lấy từ client/node_modules của
kho thật — bài thử tự tìm), thay chuỗi (mỗi chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, không bao giờ đếm là đạt, K3), chạy
`node cong_cu/thu_GIAODIEN4b.js --goc <bản sao>`. BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập / đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG.
"""
import os, re, shutil, subprocess, sys, tempfile

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
CSS, KT = 'client/src/index.css', 'kiem_tra_truoc_khi_giao.js'
KC = 'client/src/pages/Kho/kho.css'
KI, KV, KN, KX, KC1, KNH = ('client/src/pages/Kho/' + x for x in ('index.jsx', 'ViecHomNay.jsx', 'NhapSx.jsx', 'XemPhieu.jsx', 'ChonNguyenLieu.jsx', 'NguyenLieu.jsx'))
LAY = 'client/src/components/Layout.jsx'
BC = 'client/src/pages/BanHang/banHang.css'
ORD, REP, DON = ('client/src/pages/' + x for x in ('Orders.jsx', 'Reports.jsx', 'DonApp.jsx'))
DS = 'client/src/components/DoiSoat.jsx'
HTML = 'client/index.html'
CAN_CHEP = [KT, HTML]   # + cả cây client/src (copytree)
TEN_HAM = "(ma && Object.prototype.hasOwnProperty.call(TEN_VAI_TRO, ma) ? TEN_VAI_TRO[ma] : ma || '')"

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── A1: tiêu đề Kho ──
  ('BV-kho-tieu-de-emoji-lai', [(KI, '<TieuDeMan icon={Package} ten="Quản lý kho" />', '<h1 className="page-title">📦 Quản lý kho</h1>', 1)], r'✗ A1a '),
  # ── A2: chip tab Kho ──
  ('BV-tab-on-lai-xanh-ngoc', [(KC, '.kho-tab.on { background: var(--do); border-color: var(--do);', '.kho-tab.on { background: #0f766e; border-color: #0f766e;', 1)], r'✗ A2[bc] '),
  ('VS-tab-on-do-ma-roi', [(KC, '.kho-tab.on { background: var(--do);', '.kho-tab.on { background: #dc2626;', 1)], r'✗ A2b '),
  ('BV-tab-nen-trang', [(KC, 'border: 1px solid var(--vien); background: var(--giay); white-space: nowrap;', 'border: 1px solid var(--vien); background: white; white-space: nowrap;', 1)], r'✗ A2a '),
  ('VS-tab-dien-thoai-xuong-dong', [(KC, '.kho-tabs { display: flex; gap: 0.5rem; overflow-x: auto;', '.kho-tabs { display: flex; flex-wrap: wrap; gap: 0.5rem; overflow-x: auto;', 1)], r'✗ A2[df] '),
  ('VS-tab-may-tinh-het-xuong-dong', [(KC, '.kho-tabs { flex-wrap: wrap; overflow-x: visible; }', '.kho-tabs { flex-wrap: nowrap; overflow-x: visible; }', 1)], r'✗ A2[ef] '),
  # ── A3: thẻ, nhãn, vạch, tiêu đề khối ──
  ('BV-kho-chon-lai-xanh', [(KC, '.kho-chon { border-color: var(--do);', '.kho-chon { border-color: #0f766e;', 1)], r'✗ A(2c|3[ac]) '),
  ('VS-the-bo-10px', [(KC, 'border: 1px solid var(--vien); border-radius: 16px; padding: 0.7rem 0.85rem;', 'border: 1px solid var(--vien); border-radius: 10px; padding: 0.7rem 0.85rem;', 1)], r'✗ A3c '),
  ('BV-the-nen-trang', [(KC, 'padding: 0.7rem 0.85rem; background: var(--giay); box-shadow', 'padding: 0.7rem 0.85rem; background: var(--kem); box-shadow', 1)], r'✗ A3b '),
  ('BV-nhan-ton-het-xanh', [(KC, '.kho-nhan-ton.het { background: var(--do-nhat); color: var(--do); }', '.kho-nhan-ton.het { background: var(--luc-nhat); color: var(--luc); }', 1)], r'✗ A3d '),
  ('VS-nhan-ton-duoi-nguong-do', [(KC, '.kho-nhan-ton.duoi_nguong { background: var(--vang-nhat);', '.kho-nhan-ton.duoi_nguong { background: var(--do-nhat);', 1)], r'✗ A3d '),
  ('VS-vach-ton-am-mau-vang', [(KC, '.kho-the.kho-am { background: var(--do-nhat); box-shadow: inset 0 -4px 0 var(--do); }', '.kho-the.kho-am { background: var(--do-nhat); box-shadow: inset 0 -4px 0 var(--vang); }', 1)], r'✗ A3e '),
  ('BV-vach-ton-vang-mat', [(KC, '.kho-the.kho-vang { box-shadow: inset 0 -4px 0 var(--vang); }', '.kho-the.kho-vang { box-shadow: none; }', 1)], r'✗ A3e '),
  ('BV-kho-muc-mat-playfair', [(KC, '  .kho-muc { font-family: var(--font-chu-dep); font-size: 1.05rem; color: var(--do-dam); }\n', '', 1)], r'✗ A3f '),
  ('VS-kho-muc-chu-den', [(KC, 'color: var(--do-dam); }\n  .kho-mon { border-top: 1px dashed', 'color: var(--chu); }\n  .kho-mon { border-top: 1px dashed', 1)], r'✗ A3f '),
  ('VS-kho-rai-ma-hex', [(KC, '.kho-loi { color: var(--do);', '.kho-loi { color: #b91c1c;', 1)], r'✗ A3a '),
  ('BV-bo-bien-luc-nhat', [(CSS, '  --luc-nhat: #e1eedc;\n', '', 1)], r'✗ A3g '),
  # ── A4: emoji trong Kho ──
  ('BV-kho-dau-tich-lai', [(KV, '{v.xong_luc ? <Check className="ic" size="1em" /> : i + 1}', "{v.xong_luc ? '✓' : i + 1}", 1)], r'✗ A4a '),
  ('VS-kho-emoji-viet-escape', [(KC1, '{daChon.includes(n.id) && <><Check className="ic" size="1em" />{\' \'}</>}', "{daChon.includes(n.id) ? '\\u2713 ' : ''}", 1)], r'✗ A4a '),
  ('VS-kho-emoji-canh-bao-lai', [(KNH, '<span><TriangleAlert className="ic" size="1em" /> Thiếu thông tin:</span>', '<span>⚠️ Thiếu thông tin:</span>', 1)], r'✗ A4a '),
  ('VS-kho-xoa-nham-o-in', [(KX, '<span className="kho-o">☐</span>', '<span className="kho-o"></span>', 2)], r'✗ A4b '),
  ('VS-kho-doi-nham-o-in-sang-icon', [(KX, '<span className="kho-o">☐</span><span style', '<span className="kho-o"><Check size="1em" /></span><span style', 1)], r'✗ A4b '),
  # ── B1: vai trò ──
  ('BV-vai-tro-lai-tieng-anh', [(LAY, '<small>{tenVaiTro(user?.role)}</small>', "<small>{user?.role === 'owner' ? 'Owner' : 'Staff'}</small>", 1)], r'✗ B1a '),
  ('VS-vai-tro-la-thanh-rong', [(LAY, TEN_HAM, "(TEN_VAI_TRO[ma] || '')", 1)], r'✗ B1c '),
  ('VS-vai-tro-la-thanh-nhan-vien', [(LAY, TEN_HAM, "(ma && Object.prototype.hasOwnProperty.call(TEN_VAI_TRO, ma) ? TEN_VAI_TRO[ma] : 'Nhân viên')", 1)], r'✗ B1c '),
  ('VS-vai-tro-khong-hasOwn', [(LAY, TEN_HAM, "(ma && TEN_VAI_TRO[ma] ? TEN_VAI_TRO[ma] : ma || '')", 1)], r'✗ B1d '),
  ('VS-vai-tro-chua-co-thanh-null', [(LAY, TEN_HAM, "(ma && Object.prototype.hasOwnProperty.call(TEN_VAI_TRO, ma) ? TEN_VAI_TRO[ma] : ma)", 1)], r'✗ B1e '),
  ('VS-vai-tro-sai-ten', [(LAY, "manager: 'Quản lý'", "manager: 'Quản trị'", 1)], r'✗ B1b '),
  # ── B2: hàng nhóm món một dòng ──
  ('BV-chip-nowrap-ngoai-media', [(BC, '.bh-hang-tren { display: flex; gap: 0.5rem; align-items: center; flex-wrap: wrap; }', '.bh-hang-tren { display: flex; gap: 0.5rem; align-items: center; flex-wrap: nowrap; overflow-x: auto; }', 1)], r'✗ B2[cd] '),
  ('BV-chip-het-nowrap', [(BC, '.bh-hang-tren { flex-wrap: nowrap; overflow-x: auto;', '.bh-hang-tren { flex-wrap: wrap; overflow-x: auto;', 1)], r'✗ B2[ad] '),
  ('BV-chip-het-vuot-ngang', [(BC, 'flex-wrap: nowrap; overflow-x: auto; scrollbar-width: none;', 'flex-wrap: nowrap; scrollbar-width: none;', 1)], r'✗ B2a '),
  ('BV-chip-het-an-thanh-cuon', [(BC, 'flex-wrap: nowrap; overflow-x: auto; scrollbar-width: none; }', 'flex-wrap: nowrap; overflow-x: auto; }', 1)], r'✗ B2a '),
  ('VS-chip-bo-flex-none', [(BC, '.bh-hang-tren .bh-tab { flex: none; white-space: nowrap; }', '.bh-hang-tren .bh-tab { white-space: nowrap; }', 1)], r'✗ B2b '),
  ('VS-chip-ep-flex-none-ca-may-tinh', [(BC, '.bh-tab { display: inline-flex;', '.bh-tab { flex: none; display: inline-flex;', 1)], r'✗ B2c '),
  ('VS-sua-nham-chip-hang-ghi-chu', [(BC, '.bh-hang-tren::-webkit-scrollbar { display: none; }', '.bh-hang-tren::-webkit-scrollbar { display: none; }\n  .bh-chip-hang { flex-wrap: nowrap; overflow-x: auto; }', 1)], r'✗ B2e '),
  ('VS-chip-hang-nhom-doi-ten-lop', [('client/src/pages/BanHang/BanHangMoi.jsx', '<div className="bh-hang-tren">', '<div className="bh-hang-nhom">', 1)], r'✗ B2f '),
  # ── C: emoji màn hay dùng ──
  ('BV-orders-bieu-tuong-lai-emoji', [(ORD, "return <Banknote className=\"ic\" size=\"1em\" />;", "return '💵';", 1)], r'✗ C1[ae] '),
  ('VS-orders-emoji-viet-escape', [(ORD, 'return <Clock className="ic" size="1em" />;', "return '\\u23f3';", 1)], r'✗ C1[ae] '),
  ('BV-doisoat-chuoi-lai-emoji', [(DS, "'LỆCH — cần xử lý'", "'🔴 LỆCH — cần xử lý'", 1)], r'✗ C1a '),
  ('VS-doisoat-ket-mat-mau', [(DS, "<span style={{ color: (KET[kq.ket.trang_thai] || [])[1] }}>{(KET[kq.ket.trang_thai] || [])[0]}</span>", "{(KET[kq.ket.trang_thai] || [])[0]}", 1)], r'✗ C1f '),
  ('BV-layout-dong-ho-lai-emoji', [(LAY, '<Clock className="ic" size="1em" /> {soNo.cho > 0', '⏳ {soNo.cho > 0', 1)], r'✗ C1a '),
  ('BV-donapp-chuong-lai-emoji', [(DON, '<BellRing className="ic" size="1em" /> Đơn App', '🔔 Đơn App', 1)], r'✗ C1a '),
  ('VS-reports-quen-import-Check', [(REP, 'Clock, RefreshCw, Check, Ban, X }', 'Clock, RefreshCw, Ban, X }', 1)], r'✗ C1b '),
  ('VS-chu-nut-bi-doi', [(ORD, ' Xóa lọc', ' Bỏ lọc', 1)], r'✗ C1c '),
  ('VS-loc-don-doi-key', [(ORD, "{ key: 'paid', label:", "{ key: 'da_tt', label:", 1)], r'✗ C1d '),
  ('VS-orders-nhanh-cho-thu-mat', [(ORD, "case 'cho_thu': return <Clock className=\"ic\" size=\"1em\" />;", "case 'cho_thu_x': return <Clock className=\"ic\" size=\"1em\" />;", 1)], r'✗ C1e '),
  # ── E: iPhone safe-area + menu kéo ra sơn mài (bổ sung 29.11) ──
  ('BV-viewport-het-cover', [(HTML, ', viewport-fit=cover"', '"', 1)], r'✗ E1a '),
  ('VS-viewport-chan-phong-to', [(HTML, 'maximum-scale=5.0, viewport-fit=cover', 'maximum-scale=1.0, user-scalable=no, viewport-fit=cover', 1)], r'✗ E1[ae] '),
  ('BV-theme-color-lai-do', [(HTML, 'content="#FEF7ED"', 'content="#B91C1C"', 1)], r'✗ E1b '),
  ('BV-ban-hang-quen-tru-chieu-cao', [(BC, 'height: calc(100dvh - 160px - env(safe-area-inset-top) - env(safe-area-inset-bottom));', 'height: calc(100dvh - 160px);', 1)], r'✗ E1d '),
  ('BV-menu-lai-nen-trang', [(CSS, '  .mobile-menu {\n    width: 280px;', '  .mobile-menu {\n    background: white;\n    width: 280px;', 1)], r'✗ E2a '),
  ('BV-menu-het-chung-khoi-nen', [(CSS, '.sidebar, .mobile-menu {\n  position: relative;', '.sidebar {\n  position: relative;', 1)], r'✗ E2a '),
  ('BV-menu-het-may-vang', [(CSS, '.sidebar::before, .mobile-menu::before {', '.sidebar::before {', 1)], r'✗ E2b '),
  ('BV-menu-het-chua-thanh-gio', [(CSS, 'padding-top: calc(1.25rem + env(safe-area-inset-top));', 'padding-top: 1.25rem;', 1)], r'✗ E2c '),
  ('BV-menu-nut-dang-xuat-het-vien-vang', [(CSS, '.sidebar .sidebar-thoat, .mobile-menu .sidebar-thoat {', '.sidebar .sidebar-thoat {', 1)], r'✗ E2d '),
  ('BV-menu-lai-lop-muc-cu', [(LAY, "className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}", "className={({ isActive }) => `mobile-menu-item ${isActive ? 'active' : ''}`}", 1)], r'✗ E2e '),
  ('VS-menu-keo-ra-chep-khoi-jsx', [(LAY, '<NoiDungMenu navItems={navItems} user={user} donApp={donApp} dangXuat={handleLogout} chon={() => setMobileMenuOpen(false)} />', '<span />', 1)], r'✗ E2f '),
  ('VS-css-menu-trang-con-lai', [(CSS, '  .mobile-menu > .mobile-menu-dong {', '  .mobile-menu-user { padding: 1rem; }\n  .mobile-menu > .mobile-menu-dong {', 1)], r'✗ E2g '),
  ('BV-menu-het-nut-dong', [(LAY, 'aria-label="Đóng menu" ', '', 1)], r'✗ E2h '),
  ('VS-nut-dong-lech-thanh-gio', [(CSS, 'top: calc(0.75rem + env(safe-area-inset-top));', 'top: 0.75rem;', 1)], r'✗ E2h '),
  ('BV-body-het-chua-thanh-gio', [(CSS, '  padding-top: env(safe-area-inset-top);\n  padding-left', '  padding-top: 0;\n  padding-left', 1)], r'✗ E1c '),
  ('VS-chua-thanh-gio-chi-duoi-768', [(CSS, '  padding-top: env(safe-area-inset-top);\n  padding-left: env(safe-area-inset-left);\n  padding-right: env(safe-area-inset-right);\n}', '}\n@media (max-width: 768px) { body { padding-top: env(safe-area-inset-top); } }', 1)], r'✗ E1c'),
  ('BV-body-het-tai-tho-xoay-ngang', [(CSS, '  padding-left: env(safe-area-inset-left);\n  padding-right: env(safe-area-inset-right);\n}', '}', 1)], r'✗ E1c2 '),
  ('BV-sidebar-quen-lui-theo-safe-area', [(CSS, 'top: env(safe-area-inset-top); left: env(safe-area-inset-left); height: calc(100vh - env(safe-area-inset-top)); }', 'top: 0; left: 0; height: 100vh; }', 1)], r'✗ E1c3 '),
  ('VS-sidebar-lui-quen-tru-chieu-cao', [(CSS, 'height: calc(100vh - env(safe-area-inset-top)); }   /* dòng đầu', 'height: 100vh; }   /* dòng đầu', 1)], r'✗ E1c3 '),
  ('BV-ban-hang-may-tinh-quen-tru', [(BC, 'height: calc(100vh - 90px - env(safe-area-inset-top));', 'height: calc(100vh - 90px);', 1)], r'✗ E1d '),
  ('BV-app-layout-cuon-thua', [(CSS, '.app-layout { display: flex; min-height: 100vh; min-height: calc(100vh - env(safe-area-inset-top)); }', '.app-layout { display: flex; min-height: 100vh; }', 1)], r'✗ E1d2 '),
  ('BV-dang-nhap-cuon-thua', [(CSS, '  min-height: 100vh;\n  min-height: calc(100vh - env(safe-area-inset-top));', '  min-height: 100vh;', 1)], r'✗ E1d2 '),
  ('BV-thong-bao-noi-duoi-thanh-gio', [(CSS, 'top: calc(12px + env(safe-area-inset-top));', 'top: 12px;', 1)], r'✗ E1d2 '),
  ('BV-to-in-kho-muc-doi-mau', [(KC, '.kho-muc { margin: 0.9rem 0 0.4rem; font-weight: 700; }', '.kho-muc { margin: 0.9rem 0 0.4rem; font-weight: 700; color: var(--do-dam); }', 1)], r'✗ A4c '),
  ('BV-to-in-kho-mon-net-dut', [(KC, '.kho-mon { border-top: 1px solid var(--gray-200);', '.kho-mon { border-top: 1px dashed var(--gray-200);', 1)], r'✗ A4c '),
  ('VS-kho-muc-man-hinh-mat-playfair', [(KC, '  .kho-muc { font-family: var(--font-chu-dep); font-size: 1.05rem; color: var(--do-dam); }', '  .kho-muc { font-size: 1.05rem; color: var(--do-dam); }', 1)], r'✗ A3f '),
  ('VS-quen-import-icon-Landmark', [(ORD, 'Receipt, Landmark, Wallet,', 'Receipt, Wallet,', 1)], r'✗ C1b '),
  ('VS-to-in-kho-mon-net-dut-ra-ngoai-screen', [(KC, '  .kho-mon { border-top: 1px dashed var(--vien); }\n}', '}\n.kho-mon { border-top: 1px dashed var(--vien); }', 1)], r'✗ A4c '),
  ('BV-to-in-kho-mon-mau-kem', [(KC, '.kho-mon { border-top: 1px solid var(--gray-200);', '.kho-mon { border-top: 1px solid var(--vien);', 1)], r'✗ A4c '),
  ('BV-env-het-du-phong-sidebar', [(CSS, '.sidebar { width: 240px; position: fixed; top: 0; left: 0; height: 100vh; top: env', '.sidebar { width: 240px; position: fixed; top: env', 1)], r'✗ E1f '),
  ('BV-env-het-du-phong-ban-hang', [(BC, 'height: calc(100dvh - 160px); height: calc(100dvh - 160px - env', 'height: calc(100dvh - 160px - env', 1)], r'✗ E1f '),
  ('BV-env-het-du-phong-main-content', [(CSS, 'padding-bottom: 80px; padding-bottom: calc(', 'padding-bottom: calc(', 1)], r'✗ E1f '),
  ('BV-main-content-quen-env-day', [(CSS, 'padding-bottom: calc(80px + env(safe-area-inset-bottom)); }', 'padding-bottom: 80px; }', 1)], r'✗ E1g '),
  ('BV-thanh-gio-mini-quen-env-day', [(CSS, '\n    bottom: calc(70px + env(safe-area-inset-bottom));', '', 1)], r'✗ E1g '),
  ('BV-ban-hang-quen-tru-env-day', [(BC, ' - env(safe-area-inset-top) - env(safe-area-inset-bottom));', ' - env(safe-area-inset-top));', 1)], r'✗ E1g '),
  # ── D: nối vào bộ kiểm ──
  ('BV-bo-noi-bo-kiem', [(KT, "chayBaiThat('cong_cu/thu_GIAODIEN4b.js');", "// chayBaiThat('cong_cu/thu_GIAODIEN4b.js');", 1)], r'✗ D1a '),
]


def chay_ban(ten, thay, mau):
    tmp = tempfile.mkdtemp(prefix='dotbien_gd4b_')
    try:
        for f in CAN_CHEP:
            dich = os.path.join(tmp, f)
            os.makedirs(os.path.dirname(dich), exist_ok=True)
            shutil.copy(os.path.join(GOC, f), dich)
        shutil.copytree(os.path.join(GOC, 'client', 'src'), os.path.join(tmp, 'client', 'src'), symlinks=False)
        for f, a, b, n in thay:
            p = os.path.join(tmp, f)
            assert os.path.realpath(p).startswith(os.path.realpath(tmp)), 'ghi xuyên ra ngoài bản sao'
            s = open(p, encoding='utf8').read()
            if s.count(a) != n:
                return 'HONG', f'{ten}: chuỗi gốc khớp {s.count(a)} lần (cần {n}) trong {f}'
            open(p, 'w', encoding='utf8').write(s.replace(a, b))
        r = subprocess.run(['node', os.path.join(GOC, 'cong_cu', 'thu_GIAODIEN4b.js'), '--goc', tmp], capture_output=True, text=True, timeout=300)
        ra = r.stdout + r.stderr
        if 'bài thử sập' in ra:
            return 'LAC', 'bài sập'
        if 'SỐ CA:' not in ra:
            return 'LAC', 'không in dòng tổng'
        do = [l for l in ra.splitlines() if '✗' in l]
        if r.returncode == 0:
            return 'SONG', 'xanh trọn'
        if mau and any(re.search(mau, l) for l in do):
            return 'BAT', next(l for l in do if re.search(mau, l)).strip()[:110]
        return 'LAC', 'đỏ nhưng không khớp mẫu: ' + (do[0].strip()[:90] if do else '?')
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


def main():
    arg = sys.argv[1:]
    if '--liet-ke' in arg:
        for t, _, _ in DOT_BIEN:
            print(t)
        return
    ds = [d for d in DOT_BIEN if not arg or d[0] in arg]
    kq, _ = chay_ban('DOI-CHUNG', [], None)
    print(f'ĐỐI CHỨNG (chưa đột biến): {"XANH" if kq == "SONG" else "ĐỎ — dừng"}')
    if kq != 'SONG':
        sys.exit(2)
    dem = {'BAT': 0, 'SONG': 0, 'LAC': 0, 'HONG': 0}
    for ten, thay, mau in ds:
        k, ct = chay_ban(ten, thay, mau)
        dem[k] += 1
        print(f'  {k:5} {ten}  {ct}')
    print(f'TỔNG {len(ds)}: BẮT {dem["BAT"]} · SỐNG {dem["SONG"]} · LẠC {dem["LAC"]} · HỎNG {dem["HONG"]}')
    sys.exit(0 if dem['BAT'] == len(ds) else 1)


main()
