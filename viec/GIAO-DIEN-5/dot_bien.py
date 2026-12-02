#!/usr/bin/env python3
"""GIAO-DIEN-5 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/GIAO-DIEN-5/dot_bien.py [tên...]             (không tên = chạy hết; có ĐỐI CHỨNG trước: bản chưa đột biến phải XANH)
    python3 viec/GIAO-DIEN-5/dot_bien.py --liet-ke             (chỉ in danh sách)
    python3 viec/GIAO-DIEN-5/dot_bien.py --cay-goc <sha>       (bằng chứng ĐỎ như cổng A11: cả cây commit sha + bài thử HIỆN TẠI; --bai <file> chỉ một bài)
    python3 viec/GIAO-DIEN-5/dot_bien.py --so-ca <sha>         (in "SỐ CA <bài>: <N>" của mọi bài đổi, chạy trên cây hiện tại)

Chép client/src (KHÔNG node_modules) và kiem_tra_truoc_khi_giao.js ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink; esbuild của bài
lấy từ client/node_modules của kho thật), thay chuỗi (mỗi chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3; số lần 'dau' = đổi chỗ ĐẦU TIÊN, cần ≥ 1),
chạy `node cong_cu/thu_GIAODIEN5.js --goc <bản sao>`. BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập (thoát 2 / "bài thử sập") hoặc
đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG. Không đụng server/ thật, data/, Turso.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
BAI = 'cong_cu/thu_GIAODIEN5.js'
S = 'client/src/'
KT = 'kiem_tra_truoc_khi_giao.js'
CSS, BC, LAY, NL = S + 'index.css', S + 'pages/BanHang/banHang.css', S + 'components/Layout.jsx', S + 'components/NutLui.jsx'
MN = S + 'pages/QuanLy/menu.js'
BHM, TK, MG = S + 'pages/BanHang/BanHangMoi.jsx', S + 'pages/BanHang/ThanhKhach.jsx', S + 'pages/ManKhach/MaGhep.jsx'
DC, RF, IS, DT, ST, GH = S + 'pages/DiscountCodes.jsx', S + 'pages/Refunds.jsx', S + 'pages/InvoiceSettings.jsx', S + 'pages/DonThu.jsx', S + 'pages/Settings.jsx', S + 'pages/GiaoHang/index.jsx'
ORD, REP, DON, DS = S + 'pages/Orders.jsx', S + 'pages/Reports.jsx', S + 'pages/DonApp.jsx', S + 'components/DoiSoat.jsx'
DAN, NGB, GHD, GCD, DCD = S + 'components/DonAppNoi.jsx', S + 'pages/CaiDat/NhomGiaBan.jsx', S + 'pages/CaiDat/GioHoatDong.jsx', S + 'pages/CaiDat/GiaoHang.jsx', S + 'components/DonAppNoi.jsx'
NUT = lambda den, ten: f'<NutLui den="{den}" ten="{ten}" />'
LUI_GOC = "(truoc && boGachCuoi(truoc) === boGachCuoi(den) ? -1 : den)"
TRON = "top: calc(-1 * var(--nho-nut-giua));"
BH_DT = ".bh { height: calc(100dvh - var(--chua-duoi)); height: calc(100dvh - var(--chua-duoi) - env(safe-area-inset-top) - env(safe-area-inset-bottom)); }"

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp | 'dau')], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── A: nút ← chung ──
  ('BV-BO-NUTLUI-MA-GIAM-GIA', [(DC, NUT('/quan-ly', 'Quản lý'), '', 1)], r'✗ A2a '),
  ('BV-BO-NUTLUI-HOAN-TIEN', [(RF, NUT('/orders', 'Đơn hàng'), '', 1)], r'✗ A2b '),
  ('BV-BO-NUTLUI-MAU-HOA-DON', [(IS, NUT('/quan-ly', 'Quản lý'), '', 1)], r'✗ A2c '),
  ('BV-BO-NUTLUI-DON-THU', [(DT, NUT('/quan-ly', 'Quản lý'), '', 1)], r'✗ A2d '),
  ('BV-BO-NUTLUI-CAI-DAT', [(ST, NUT('/quan-ly', 'Quản lý'), '', 1)], r'✗ A2e '),
  ('BV-BO-NUTLUI-GIAO-HANG', [(GH, NUT('/', 'Bán hàng'), '', 1)], r'✗ A2f '),
  ('VS-NUTLUI-HOAN-TIEN-VE-QUAN-LY', [(RF, NUT('/orders', 'Đơn hàng'), NUT('/quan-ly', 'Quản lý'), 1)], r'✗ A2b '),
  ('VS-NUTLUI-GIAO-HANG-VE-QUAN-LY', [(GH, NUT('/', 'Bán hàng'), NUT('/quan-ly', 'Quản lý'), 1)], r'✗ A2f '),
  ('VS-NUTLUI-O-MAN-MENU-CHINH', [(ORD, '<TieuDeMan icon={Receipt} ten="Đơn hàng" />', NUT('/', 'Bán hàng') + '<TieuDeMan icon={Receipt} ten="Đơn hàng" />', 1)], r'✗ A2h '),
  ('VS-NUTLUI-DUNG-NAVIGATE-TRAN', [(RF, '  const [loading, setLoading] = useState(true);', '  const [loading, setLoading] = useState(true);\n  const lui = () => navigate(-1);', 1)], r'✗ A2i '),
  ('VS-LUI-LUON-TRU-MOT', [(NL, LUI_GOC, '-1', 1)], r'✗ A1[cd] '),
  ('VS-LUI-LUON-DEN-DICH', [(NL, LUI_GOC, 'den', 1)], r'✗ A1b '),
  ('VS-LUI-SO-TIEN-TO', [(NL, 'boGachCuoi(truoc) === boGachCuoi(den)', 'String(truoc).startsWith(boGachCuoi(den))', 1)], r'✗ A1d '),
  ('VS-LUI-KHONG-BO-GACH-CUOI', [(NL, "const boGachCuoi = (d) => { const s = String(d ?? '').split('?')[0]; return s.length > 1 ? s.replace(/\\/+$/, '') : s; };", "const boGachCuoi = (d) => String(d ?? '').split('?')[0];", 1)], r'✗ A1b '),
  ('VS-NUT-LUI-NHO', [(CSS, 'min-width: 44px; min-height: 44px; padding: 0 0.75rem 0 0.5rem;', 'min-width: 36px; min-height: 36px; padding: 0 0.75rem 0 0.5rem;', 1)], r'✗ A1e '),
  ('VS-NUT-LUI-CO-LAI', [(CSS, '.nut-lui { flex: none;', '.nut-lui { flex: 0 1 auto;', 1)], r'✗ A1f '),
  ('VS-NUT-LUI-CHU-HIEN-O-DIEN-THOAI', [(CSS, '  .nut-lui-chu { display: none; }', '  .nut-lui-chu { display: inline; }', 1)], r'✗ A1g '),
  ('BV-LAYOUT-KHONG-GHI-DUONG-TRUOC', [(LAY, '  useGhiDuongTruoc();\n', '', 1)], r'✗ A1h '),
  # ── D1: thanh dưới ──
  ('VS-THANH-DUOI-THU-TU-CU', [(MN, "  { to: '/hom-nay', ten: 'Hôm nay', quyen: 'view_reports' },\n  { to: '/orders', ten: 'Đơn' },\n  { to: '/', ten: 'Bán hàng' },", "  { to: '/', ten: 'Bán hàng' },\n  { to: '/hom-nay', ten: 'Hôm nay', quyen: 'view_reports' },\n  { to: '/orders', ten: 'Đơn' },", 1)], r'✗ D1[ab] '),
  ('VS-THANH-DUOI-HOM-NAY-MAT-QUYEN', [(MN, "{ to: '/hom-nay', ten: 'Hôm nay', quyen: 'view_reports' },\n  { to: '/orders', ten: 'Đơn' },\n  { to: '/', ten: 'Bán hàng' },", "{ to: '/hom-nay', ten: 'Hôm nay' },\n  { to: '/orders', ten: 'Đơn' },\n  { to: '/', ten: 'Bán hàng' },", 1)], r'✗ D1b '),
  ('VS-THANH-BEN-MAY-TINH-DOI-THU-TU', [(MN, "const MAY_TINH = [\n  { to: '/', ten: 'Bán hàng' },\n  { to: '/hom-nay', ten: 'Hôm nay', quyen: 'view_reports' },", "const MAY_TINH = [\n  { to: '/hom-nay', ten: 'Hôm nay', quyen: 'view_reports' },\n  { to: '/', ten: 'Bán hàng' },", 1)], r'✗ D1d '),
  ('BV-LAYOUT-MAT-LOP-NUT-TRON', [(LAY, "${item.to === '/' ? ' bottom-nav-giua' : ''}", '', 1)], r'✗ D1e '),
  ('VS-TRON-KHONG-NHO-LEN', [(CSS, TRON, 'top: 0;', 1)], r'✗ D1g '),
  ('VS-TRON-NHO-HON-58', [(CSS, 'transform: translateX(-50%); width: 58px; height: 58px;', 'transform: translateX(-50%); width: 44px; height: 44px;', 1)], r'✗ D1f '),
  ('VS-TRON-VIEN-DO-THAY-VANG', [(CSS, 'border: 3px solid var(--vang);', 'border: 3px solid var(--do);', 1)], r'✗ D1f '),
  ('VS-PHAN-NHO-40', [(CSS, '--nho-nut-giua: 26px;', '--nho-nut-giua: 40px;', 1)], r'✗ D1g '),
  ('VS-THANH-DUOI-CAO-SO-CUNG', [(CSS, '    height: calc(var(--cao-thanh-duoi) + env(safe-area-inset-bottom));\n    box-sizing: border-box;', '    height: 72px;\n    box-sizing: border-box;', 1)], r'✗ D1i '),
  # ── D2 + D3: hàng trên cùng, ô tìm khách ──
  ('BV-HANG-TREN-MAT-TEN-QUAN', [(BHM, '        <b className="bh-ten-quan">Tứ Quý Đường</b>\n', '', 1)], r'✗ D2a '),
  ('VS-NUT-BIEU-TUONG-CO-LAI', [(BC, '.bh-nut-bd { position: relative; flex: none;', '.bh-nut-bd { position: relative; flex: 1;', 1)], r'✗ D2b '),
  ('VS-NUT-BIEU-TUONG-XUONG-DONG', [(BC, 'font-size: 10px; line-height: 1.1; white-space: nowrap; cursor: pointer; }', 'font-size: 10px; line-height: 1.1; white-space: normal; cursor: pointer; }', 1)], r'✗ D2b '),
  ('VS-TEN-QUAN-KHONG-CO-DUOC', [(BC, 'flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-family: var(--font-chu-dep);', 'flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-family: var(--font-chu-dep);', 1)], r'✗ D2c '),
  ('VS-HANG-TREN-XUONG-DONG', [(BC, '.bh-hang-quan { display: flex; align-items: center;', '.bh-hang-quan { display: flex; flex-wrap: wrap; align-items: center;', 1)], r'✗ D2c '),
  ('VS-GIAO-GOI-THEM-MAY-CHU', [(BHM, "import { api, customersV2Api,", "import { api, giaoHangApi, customersV2Api,", 1)], r'✗ D2d '),
  ('VS-GIAO-MAT-DUONG', [(BHM, "diDen('/giao-hang')", "diDen('/giao')", 1)], r'✗ D2d '),
  ('VS-KIEU-MAN-MAT-NHAN', [(BHM, 'aria-label="Cài đặt màn bán hàng"', 'aria-label="Kiểu"', 1)], r'✗ D2e '),
  ('VS-O-TIM-KHACH-CHU-CU', [(TK, 'placeholder="Tìm khách: SĐT hoặc tên"', 'placeholder="Khách quen? Gõ SĐT / tên — trống = khách lẻ"', 1)], r'✗ D3a '),
  ('BV-QUET-THE-MAT-ARIA', [(TK, ' aria-label="Quét thẻ"', '', 1)], r'✗ D3b '),
  ('VS-QUET-THE-CHU-HIEN-O-DIEN-THOAI', [(BC, '  .bh-an-dt { display: none; }', '  .bh-an-dt { display: inline; }', 1)], r'✗ D3b '),
  ('VS-QUET-THE-NHO', [(BC, '.bh-khach-o .bh-nut-nho { min-width: 44px; min-height: 44px; }', '.bh-khach-o .bh-nut-nho { min-width: 30px; min-height: 30px; }', 1)], r'✗ D3b '),
  ('VS-TAO-KHACH-O-QUAY', [(TK, '  if (khach) {', '  const taoMoi = () => customersApi.create({});\n  if (khach) {', 1)], r'✗ D3c '),
  # ── D4: ngăn Thêm ──
  ('VS-THEM-CO-BAN-HANG', [(MN, "const THEM_DIEN_THOAI = [\n", "const THEM_DIEN_THOAI = [\n  { to: '/', ten: 'Bán hàng' },\n", 1)], r'✗ D4[ab] '),
  ('VS-THEM-THIEU-GIAO-HANG', [(MN, "  { to: '/giao-hang', ten: 'Giao hàng' },\n", '', 1)], r'✗ D4[ac] '),
  ('VS-THEM-DOI-THU-TU', [(MN, "  { to: '/kho', ten: 'Kho' },\n  { to: '/giao-hang', ten: 'Giao hàng' },", "  { to: '/giao-hang', ten: 'Giao hàng' },\n  { to: '/kho', ten: 'Kho' },", 1)], r'✗ D4[ac] '),
  ('VS-THEM-MAN-KHACH-CO-DUONG-DAN', [(MN, "{ to: null, hanhDong: 'man-khach'", "{ to: '/man-khach', hanhDong: 'man-khach'", 1)], r'✗ D4c '),
  ('VS-NGAN-KEO-DUNG-CA-BAY-MUC', [(LAY, 'navItems={themItems}', 'navItems={navItems}', 1)], r'✗ D4e '),
  ('VS-NGAN-KEO-DO-RONG-CU', [(CSS, '    width: 78vw;', '    width: 280px;', 1)], r'✗ D4f '),
  ('VS-MAN-KHACH-KHONG-MO-KHUNG', [(LAY, "navigate('/', { replace: location.pathname === '/', state: { moManKhach: Date.now() } })", "navigate('/')", 1)], r'✗ D4g '),
  ('VS-MAN-KHACH-MO-LAI-KHI-TAI-TRANG', [(BHM, "diDen('/', { replace: true, state: null })", "void 0", 1)], r'✗ D4i '),
  ('VS-SO-DO-NEN-DO-TRONG-NGAN', [(CSS, '.mobile-menu .nav-badge { background: var(--vang);', '.mobile-menu .nav-badge { background: var(--do);', 1)], r'✗ D4h '),
  ('VS-MUC-HANH-DONG-KHONG-PHAI-NUT', [(LAY, '<button key={item.hanhDong} type="button" className="nav-item"', '<button key={item.hanhDong} type="button" className="nav-x"', 1)], r'✗ D4i '),
  # ── D6: dải trống ──
  ('VS-TRA-LAI-SO-160', [(BC, BH_DT, '.bh { height: calc(100dvh - 160px); height: calc(100dvh - 160px - env(safe-area-inset-top) - env(safe-area-inset-bottom)); }', 1)], r'✗ D6[cef] '),
  ('VS-MAIN-CHUA-HAI-LAN-80', [(CSS, 'padding-bottom: var(--chua-duoi); padding-bottom: calc(var(--chua-duoi) + env(safe-area-inset-bottom));', 'padding-bottom: 80px; padding-bottom: calc(80px + env(safe-area-inset-bottom));', 1)], r'✗ D6[bef] '),
  ('VS-MAIN-DOC-BIEN-KHAC', [(CSS, 'padding-bottom: var(--chua-duoi); padding-bottom: calc(var(--chua-duoi) + env(safe-area-inset-bottom));', 'padding-bottom: var(--cao-thanh-duoi); padding-bottom: calc(var(--cao-thanh-duoi) + env(safe-area-inset-bottom));', 1)], r'✗ D6[bef] '),
  ('VS-CHUA-DUOI-KHAI-BAO-HAI-CHO', [(CSS, ':root { --cao-thanh-duoi: 64px;', ':root { --chua-duoi: 100px; }\n:root { --cao-thanh-duoi: 64px;', 1)], r'✗ D6a '),
  ('VS-MAY-TINH-BI-CHUA-CHO', [(BC, 'height: calc(100vh - 90px); height: calc(100vh - 90px - env(safe-area-inset-top));', 'height: calc(100vh - var(--chua-duoi)); height: calc(100vh - var(--chua-duoi) - env(safe-area-inset-top));', 1)], r'✗ D6d '),
  # ── B2: vùng chạm, bảng, lề ──
  ('VS-VUNG-CHAM-CHI-NUT', [(CSS, '  .btn, .input, .select, .form-input { min-height: 44px; }', '  .btn { min-height: 44px; }', 1)], r'✗ B2a '),
  ('VS-VUNG-CHAM-O-TICK-BI-EP', [(CSS, ':not([type=checkbox]):not([type=radio]):not([type=range])', ':not([type=range])', 1)], r'✗ B2b '),
  ('BV-BANG-HET-CUON-NGANG', [(CSS, '.table-responsive { overflow-x: auto; }', '.table-responsive { overflow-x: visible; }', 1)], r'✗ B2c '),
  ('VS-BAN-HANG-SAT-MEP', [(BC, '  .bh { padding: 0 10px; }', '  .bh { padding: 0; }', 1)], r'✗ B2d '),
  ('VS-HOA-DON-NUT-NHO', [(IS, '.preset-btn, .size-btn, .align-btn { min-height: 44px; min-width: 44px; }', '.preset-btn, .size-btn, .align-btn { min-height: 30px; min-width: 30px; }', 1)], r'✗ B2e '),
  ('VS-GIAO-HANG-SAT-MEP', [(S + 'pages/GiaoHang/giaoHang.css', '  .gh { padding: 0.5rem; }', '  .gh { padding: 0; }', 1)], r'✗ B2f '),
  # ── E: màu / emoji / biến / icon ──
  ('VS-EMOJI-QUAY-LAI-CHUONG-DON-APP', [(S + 'components/CaiDatChuong.jsx', '<Bell className="ic" size="1em" /> Chuông đơn App', '🔔 Chuông đơn App', 1)], r'✗ E1b '),
  ('VS-EMOJI-QUAY-LAI-NUT-DONG-QUET-THE', [(S + 'components/QrScanModal.jsx', '<X size={18} aria-hidden="true" />', '✕', 1)], r'✗ E1b '),
  ('VS-HEX-QUAY-LAI-DON-HANG', [(ORD, 'var(--phu)', '#6b7280', 'dau')], r'✗ E1a '),
  ('VS-HEX-QUAY-LAI-HOM-NAY', [(REP, 'var(--phu)', '#6b7280', 'dau')], r'✗ E1a '),
  ('VS-HEX-QUAY-LAI-DOI-SOAT', [(DS, 'var(--phu)', '#6b7280', 'dau')], r'✗ E1a '),
  ('VS-HEX-QUAY-LAI-DON-APP', [(DON, 'var(--phu)', '#6b7280', 'dau')], r'✗ E1a '),
  ('VS-HEX-QUAY-LAI-GIA-BAN', [(NGB, 'var(--phu)', '#6b7280', 'dau')], r'✗ E1a '),
  ('VS-HEX-QUAY-LAI-GIO-MO-CUA', [(GHD, 'var(--phu)', '#6b7280', 'dau')], r'✗ E1a '),
  ('VS-HEX-QUAY-LAI-GIAO-HANG-CAI-DAT', [(GCD, 'var(--phu)', '#6b7280', 'dau')], r'✗ E1a '),
  ('VS-HEX-QUAY-LAI-MA-GIAM-GIA', [(DC, 'var(--phu)', '#6b7280', 'dau')], r'✗ E1a '),
  ('VS-HEX-QUAY-LAI-CAI-DAT', [(ST, 'var(--phu)', '#6b7280', 'dau')], r'✗ E1a '),
  ('VS-EMOJI-QUAY-LAI-CAI-DAT', [(ST, '<Zap className="ic" size="1em" /> Flash sale', '⚡ Flash sale', 1)], r'✗ E1b '),
  ('VS-EMOJI-QUAY-LAI-DON-APP-NOI', [(DAN, '<Bell className="ic" size="1em" /> {chuDai', '🔔 {chuDai', 1)], r'✗ E1b '),
  ('VS-DAU-TICH-QUAY-LAI-GIAO-HANG', [(S + 'pages/CaiDat/CongQr.jsx', '{cong.da_cai ? <Check className="ic" size="1em" /> :', "{cong.da_cai ? '✓' :", 1)], r'✗ E1b '),
  ('VS-BIEN-MAU-MAT', [(CSS, '  --lam-nhat: #dde4f1;\n', '', 1)], r'✗ E1[cd] '),
  ('VS-ICON-THIEU-IMPORT', [(ST, 'RefreshCw, Ticket, Zap }', 'RefreshCw, Ticket }', 1)], r'✗ E2a '),
  ('VS-DOI-CHU-NUT', [(ST, 'Tải tất cả (.xlsx)', 'Tải hết (.xlsx)', 1)], r'✗ E2c '),
  ('VS-TEM-IN-GIAO-HANG-DOI-MAU', [(GH, 'border:1px solid #000', 'border:1px solid var(--chu)', 1)], r'✗ E2b '),
  # ── vòng sửa 1 (soát độc lập tự dựng — SỐNG trên bài vòng 0): hook đường trước, vị trí ←, nút tròn, luồng Màn khách, ngăn Thêm lọc quyền, chữ vàng, ▲▼ ──
  ('VS-HOOK-CHI-PATHNAME', [(NL, 'const { pathname, search } = useLocation();', 'const { pathname } = useLocation(); const search = \'\';', 1)], r'✗ A1i '),
  ('VS-HOOK-GHI-MAN-HIEN-TAI', [(NL, 'duongTruoc = hienTai.current;', 'duongTruoc = pathname + search;', 1)], r'✗ A1j '),
  ('VS-BAM-LUI-DI-THANG-DICH', [(NL, 'navigate(quyetDinhLui(duongTruoc, den))', 'navigate(den)', 1)], r'✗ A1j '),
  ('VS-NUTLUI-NGOAI-HEADER-DON-THU', [(DT, '<div className="tieu-de-hang">' + NUT('/quan-ly', 'Quản lý'), '<div hidden>' + NUT('/quan-ly', 'Quản lý') + '</div><div className="tieu-de-hang">', 1)], r'✗ A2j '),
  ('VS-TRON-DAO-DIEU-KIEN', [(LAY, "{item.to === '/' ? <span className=\"tron\">", "{item.to !== '/' ? <span className=\"tron\">", 1)], r'✗ D1j '),
  ('VS-TRON-MAT-ICON', [(LAY, '<span className="tron"><item.icon size={26} /></span>', '<span className="tron"></span>', 1)], r'✗ D1j '),
  ('VS-THANH-DUOI-CAT-NUT-TRON', [(CSS, '  .bottom-nav {\n    display: flex;\n    position: fixed;', '  .bottom-nav {\n    display: flex;\n    overflow: hidden;\n    position: fixed;', 1)], r'✗ D1k '),
  ('VS-MAN-KHACH-MAT-DEPS-EFFECT', [(MG, '[moKhi, lamMoi]', '[]', 1)], r'✗ D4j '),
  ('VS-MAN-KHACH-KHONG-DIEU-KIEN', [(MG, 'if (moKhi) {', 'if (false) {', 1)], r'✗ D4j '),
  ('VS-MAN-KHACH-KHONG-TRUYEN-MOKHI', [(BHM, ' moKhi={moManKhachLuc}', '', 1)], r'✗ D4j '),
  ('VS-NGAN-KHONG-GOI-HANH-DONG', [(LAY, ' onHanhDong={lamHanhDong}', '', 1)], r'✗ D4j '),
  ('VS-STATE-MAN-KHACH-SO-KHONG', [(LAY, 'moManKhach: Date.now()', 'moManKhach: 0', 1)], r'✗ D4j '),
  ('VS-XOA-STATE-DEPS-RONG', [(BHM, '[moManKhachLuc, diDen]', '[]', 1)], r'✗ D4j '),
  ('VS-NGAN-KHONG-TU-DONG', [(LAY, 'chon?.(); onHanhDong?.(', 'onHanhDong?.(', 1)], r'✗ D4j '),
  ('VS-MAN-KHACH-THEM-MUC-LICH-SU', [(LAY, "replace: location.pathname === '/', ", '', 1)], r'✗ D4k '),
  ('VS-THEM-KHONG-LOC-QUYEN', [(MN, 'them: loc(THEM_DIEN_THOAI)', 'them: THEM_DIEN_THOAI', 1)], r'✗ D4l '),
  ('VS-BH-NUT-NHO-40', [(BC, '  .bh-nut-nho { min-height: 44px; }', '  .bh-nut-nho { min-height: 40px; }', 1)], r'✗ B2g '),
  ('VS-TICK-XANH-MAC-DINH', [(CSS, 'input[type=checkbox], input[type=radio], input[type=range] { accent-color: var(--do); }', 'input[type=checkbox], input[type=radio], input[type=range] { accent-color: auto; }', 1)], r'✗ B2h '),
  ('VS-CHU-VANG-NHAT-QUAY-LAI', [(ORD, "color: 'var(--vang-dam)'", "color: 'var(--vang)'", 'dau')], r'✗ E1e '),
  ('VS-MUI-TEN-QUAY-LAI', [(S + 'pages/CaiDat/HangThe.jsx', '<ArrowUp size={14} />', '▲', 1)], r'✗ E1f '),
  # ── vòng sửa 2 (soát lần 2): bỏ ?query khi so, chữ vàng qua mảng, import mũi tên, nhãn / aria của ← ──
  ('VS-LUI-KHONG-BO-QUERY', [(NL, "String(d ?? '').split('?')[0]", "String(d ?? '')", 1)], r'✗ A1k '),
  ('VS-LUI-CHI-DUNG-SPLIT-SAI', [(NL, "String(d ?? '').split('?')[0]", "String(d ?? '').split('/')[1]", 1)], r'✗ A1[bcdk] '),
  ('VS-CHU-VANG-QUA-MANG-DON-APP', [(DON, "dang_lam: ['Đang làm', 'var(--vang-dam)']", "dang_lam: ['Đang làm', 'var(--vang)']", 1)], r'✗ E1e2 '),
  ('VS-CHU-VANG-QUA-MANG-DOI-SOAT', [(DS, "chua_dem: ['chưa đếm két', 'var(--vang-dam)']", "chua_dem: ['chưa đếm két', 'var(--vang)']", 1)], r'✗ E1e2 '),
  ('VS-MUI-TEN-THIEU-IMPORT-HANG-THE', [(S + 'pages/CaiDat/HangThe.jsx', "import { Save, Award, ArrowUp, ArrowDown } from 'lucide-react';", "import { Save, Award, ArrowDown } from 'lucide-react';", 1)], r'✗ E2a '),
  ('VS-MUI-TEN-THIEU-IMPORT-QUANG-CAO', [(S + 'pages/CaiDat/QuangCao.jsx', "import { Save, Megaphone, ArrowUp, ArrowDown } from 'lucide-react';", "import { Save, Megaphone, ArrowUp } from 'lucide-react';", 1)], r'✗ E2a '),
  ('VS-NUTLUI-SAI-NHAN-CAI-DAT', [(ST, NUT('/quan-ly', 'Quản lý'), NUT('/quan-ly', 'Đơn hàng'), 1)], r'✗ A2e '),
  ('VS-NUTLUI-SAI-NHAN-GIAO-HANG', [(GH, NUT('/', 'Bán hàng'), NUT('/', 'Quản lý'), 1)], r'✗ A2f '),
  ('VS-NUTLUI-MAT-ARIA-TEN-MAN', [(NL, 'aria-label={`Quay lại ${ten}`}', 'aria-label="Quay lại"', 1)], r'✗ A1j '),
  # ── vòng sửa 4 (soát lần 3 — lỗ của bài thử): icon truyền như giá trị, `replace` đúng vị trí, chữ vàng trong index.css ──
  ('VS-ICON-GIA-TRI-THIEU-IMPORT-LAYOUT', [(LAY, '  Clock,\n  Bike,\n  Monitor', '  Clock,\n  Monitor', 1)], r'✗ E2a '),
  ('VS-ICON-GIA-TRI-THIEU-IMPORT-DON-THU', [(DT, "import { Eraser, Check } from 'lucide-react';", "import { Check } from 'lucide-react';", 1)], r'✗ E2a '),
  ('VS-REPLACE-NAM-TRONG-STATE', [(LAY, "{ replace: location.pathname === '/', state: { moManKhach: Date.now() } }", "{ state: { replace: location.pathname === '/', moManKhach: Date.now() } }", 1)], r'✗ D4k '),
  ('VS-REPLACE-LUON-DUNG', [(LAY, "replace: location.pathname === '/',", "replace: location.pathname === '/' || true,", 1)], r'✗ D4k '),
  ('VS-CSS-CHU-VANG-NUT-LUI', [(CSS, '.nut-lui-chu { display: inline; }', '.nut-lui-chu { display: inline; color: var(--vang); }', 1)], r'✗ E1e3 '),
  # ── nối vào bộ kiểm ──
  ('BV-BO-CHAY-BAI-KHOI-BO-KIEM', [(KT, "chayBaiThat('cong_cu/thu_GIAODIEN5.js');", "// chayBaiThat('cong_cu/thu_GIAODIEN5.js');", 1)], r'✗ Da '),
]


def ban_sao(thay):
  """Chép client/src + kiem_tra_truoc_khi_giao.js ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_giaodien5_')
  shutil.copytree(os.path.join(GOC, 'client', 'src'), os.path.join(tmp, 'client', 'src'))
  shutil.copy(os.path.join(GOC, 'client', 'index.html'), os.path.join(tmp, 'client', 'index.html'))
  shutil.copy(os.path.join(GOC, KT), os.path.join(tmp, KT))
  os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules'))
  for f, goc, moi, n in thay:
    p = os.path.join(tmp, f)
    if not os.path.realpath(p).startswith(os.path.realpath(tmp) + os.sep):
      return tmp, f'{f}: đích ghi nằm NGOÀI thư mục tạm'   # K5
    s = open(p, encoding='utf-8').read()
    if n == 'dau':
      if s.count(goc) < 1: return tmp, f'{f}: không có chuỗi gốc'
      open(p, 'w', encoding='utf-8').write(s.replace(goc, moi, 1))
      continue
    if s.count(goc) != n:
      return tmp, f'{f}: khớp {s.count(goc)} lần, cần {n}'
    open(p, 'w', encoding='utf-8').write(s.replace(goc, moi))
  return tmp, None


def lenh(tmp, bai=BAI):
  return ['node', os.path.join(GOC, bai), '--goc', tmp]


def sach(ra):
  return re.sub(r'\x1b\[[0-9;]*m', '', ra)


def chay(ten, thay, mau):
  tmp, loi = ban_sao(thay)
  try:
    if loi:
      return ten, 'HỎNG', loi
    r = subprocess.run(lenh(tmp), cwd=GOC, capture_output=True, text=True, timeout=300)
    ra = sach((r.stdout or '') + (r.stderr or ''))
    hong = [l.strip() for l in ra.splitlines() if '✗' in l]
    if r.returncode == 2 or 'bài thử sập' in ra or 'Bài thử sập' in ra:
      return ten, 'LẠC', 'bài sập: ' + (hong[-1] if hong else ra.strip().splitlines()[-1][:160] if ra.strip() else '')
    if r.returncode == 0:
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
    r = subprocess.run(lenh(tmp), cwd=GOC, capture_output=True, text=True, timeout=300)
    ra = sach((r.stdout or '') + (r.stderr or ''))
    m = re.search(r'(\d+) đạt · (\d+) hỏng', ra)
    return r.returncode == 0 and m is not None and m.group(2) == '0', (m.group(0) if m else ra[-200:])
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


def bai_doi(sha):
  ra = subprocess.run(['git', 'diff', '--name-only', '--no-renames', sha, 'HEAD', '--', 'cong_cu'], cwd=GOC, capture_output=True, text=True, check=True).stdout
  return [f for f in ra.split() if re.match(r'^cong_cu/thu_[^/]*\.js$', f) and os.path.exists(os.path.join(GOC, f))]


def so_ca(ra):
  m = re.findall(r'(\d+) đạt · (\d+) hỏng', sach(ra))
  return int(m[-1][0]) + int(m[-1][1]) if m else None


def chay_cay_goc(sha, bai):
  """Như cổng A11: cả cây của commit `sha` (git archive, KHÔNG .git) + chép đè `bai` HIỆN TẠI, chạy `bai` trong cây đó."""
  import io, tarfile
  tmp = tempfile.mkdtemp(prefix='dotbien_giaodien5_cay_')
  try:
    tar = subprocess.run(['git', 'archive', sha], cwd=GOC, capture_output=True, check=True).stdout
    tarfile.open(fileobj=io.BytesIO(tar)).extractall(tmp, filter='data')
    shutil.copy(os.path.join(GOC, bai), os.path.join(tmp, bai))
    os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules'))
    if os.path.isdir(os.path.join(GOC, 'client', 'node_modules')):
      os.symlink(os.path.join(GOC, 'client', 'node_modules'), os.path.join(tmp, 'client', 'node_modules'))
    r = subprocess.run(['node', bai], cwd=tmp, capture_output=True, text=True, timeout=300)
    ra = sach(((r.stdout or '') + (r.stderr or '')).strip())
    dong = [l.strip() for l in ra.splitlines() if '✗' in l or 'đạt ·' in l or 'sập' in l.lower() or 'Cannot find module' in l]
    print(f'== CÂY GỐC {sha} · {bai}: thoát {r.returncode}')
    for l in dong[:8]: print('   ' + l[:200])
    if len(dong) > 8: print(f'   … (+{len(dong) - 8} dòng)')
    tong = [l.strip() for l in ra.splitlines() if 'đạt ·' in l]
    print('   TỔNG: ' + (tong[-1] if tong else 'không có dòng tổng'))
    print('   XANH TRÊN GỐC: ' + ' · '.join(l.strip()[2:].split(' ')[0] for l in ra.splitlines() if l.strip().startswith('✓')))
  except subprocess.TimeoutExpired:
    print(f'== CÂY GỐC {sha} · {bai}: QUÁ GIỜ 300 s')
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


if __name__ == '__main__':
  if '--help' in sys.argv or '-h' in sys.argv:
    print(__doc__); sys.exit(0)
  if '--cay-goc' in sys.argv:
    sha = sys.argv[sys.argv.index('--cay-goc') + 1]
    ds = [sys.argv[sys.argv.index('--bai') + 1]] if '--bai' in sys.argv else bai_doi(sha)
    for b in ds: chay_cay_goc(sha, b)
    sys.exit(0)
  if '--so-ca' in sys.argv:
    for b in bai_doi(sys.argv[sys.argv.index('--so-ca') + 1]):
      r = subprocess.run(['node', b], cwd=GOC, capture_output=True, text=True, timeout=600)
      print(f'SỐ CA {b}: {so_ca((r.stdout or "") + (r.stderr or ""))}' + ('' if r.returncode == 0 else f'   (thoát {r.returncode})'))
    sys.exit(0)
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
  print(f"TỔNG: {len(kq)} đột biến · BẮT {dem['BẮT']} · SỐNG {dem['SỐNG']} · HỎNG {dem['HỎNG']} · LẠC {dem['LẠC']}")
  sys.exit(0 if dem['BẮT'] == len(kq) else 1)
