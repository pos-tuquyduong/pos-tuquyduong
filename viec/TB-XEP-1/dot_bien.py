#!/usr/bin/env python3
"""TB-XEP-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/TB-XEP-1/dot_bien.py [tên...]     (không tên = chạy hết; có ĐỐI CHỨNG trước: bản chưa đột biến phải XANH)
    python3 viec/TB-XEP-1/dot_bien.py --liet-ke    (chỉ in danh sách)

Chép client/src (KHÔNG node_modules), server/routes/giao-hang.js và kiem_tra_truoc_khi_giao.js ra thư mục tạm (BẢN CHÉP THẬT, không symlink; esbuild
lấy từ client/node_modules của kho thật — bài thử tự tìm), thay chuỗi (mỗi chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, không bao giờ
đếm là đạt, K3), chạy `node cong_cu/thu_TBXEP1.js --goc <bản sao>`. BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập (không in
dòng "n đạt · m hỏng") hay đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG.
"""
import os, re, shutil, subprocess, sys, tempfile

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
KHO = 'client/src/components/thongBaoKho.js'
CSS = 'client/src/index.css'
LAY = 'client/src/components/Layout.jsx'
TBJ = 'client/src/components/ThongBao.jsx'
NOI = 'client/src/components/DonAppNoi.jsx'
TRAM = 'client/src/components/ThanhTramIn.jsx'
AHA = 'client/src/components/ThanhLoiAhamove.jsx'
SHIP = 'client/src/utils/shipBao.js'
DAI = 'client/src/utils/donAppDai.js'
ROUTE = 'server/routes/giao-hang.js'
KT = 'kiem_tra_truoc_khi_giao.js'
CAN_CHEP = [KT, ROUTE]   # + cả cây client/src (copytree)

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── A1.3 giữa dưới: chỉ MỘT, cái mới thay cái cũ ──
  ('VS-giua-tro-lai-3-cai', [(KHO, 'export const TOI_DA = 1;', 'export const TOI_DA = 3;', 1)], r'✗ A1 '),
  ('BV-giua-khong-thay-cai-cu', [(KHO, "  for (const cu of ds) { clearTimeout(hen.get(cu.id)); hen.delete(cu.id); }\n  ds = [{ id, loai, tieuDe, lyDo: lyDo || '' }].slice(0, TOI_DA);",
                                  "  ds = [...ds, { id, loai, tieuDe, lyDo: lyDo || '' }];", 1)], r'✗ A[23] '),
  ('VS-giua-xanh-khong-tu-an', [(KHO, "if (loai === 'xong') hen.set(id, setTimeout(() => bo(id), TG_TU_AN));", "if (loai === 'xong') hen.set(id, setTimeout(() => bo(id), TG_TU_AN * 100));", 1)], r'✗ A5 '),
  # ── A1.2 thẻ góc phải trên ──
  ('VS-the-toi-da-5', [(KHO, 'export const TOI_DA_THE = 3;', 'export const TOI_DA_THE = 5;', 1)], r'✗ (B1|B3|B4|B5|E1) '),
  ('VS-the-tu-an-80-giay', [(KHO, 'export const TG_THE_AN = 8000;', 'export const TG_THE_AN = 80000;', 1)], r'✗ (B1|B6) '),
  ('BV-the-don-app-tu-an', [(KHO, "const LOAI_GIU = ['app', 'duyet'];", 'const LOAI_GIU = [];', 1)], r'✗ B7 '),
  ('VS-the-chi-giu-app', [(KHO, "const LOAI_GIU = ['app', 'duyet'];", "const LOAI_GIU = ['app'];", 1)], r'✗ B7 '),
  ('BV-the-chat-them-khi-trung', [(KHO, 'const trung = the.find((t) => t.loai === loai && t.tieuDe === chu);', 'const trung = null;', 1)], r'✗ B10 '),
  ('VS-the-moi-xuong-duoi', [(KHO, 'the = [{ id, loai, tieuDe: chu, toi: toi || \'\' }, ...the];', 'the = [...the, { id, loai, tieuDe: chu, toi: toi || \'\' }];', 1)], r'✗ (B3|B4) '),
  ('VS-the-khong-nhan-loai-ship', [(KHO, "export const LOAI_GOC = ['app', 'ship', 'viec', 'duyet'];", "export const LOAI_GOC = ['app', 'viec', 'duyet'];", 1)], r'✗ B2 '),
  # ── A1.4 🔔 sổ hôm nay ──
  ('VS-so-theo-ngay-utc', [(KHO, 'so.ngay === ngayVN(dongHo())', 'so.ngay === dongHo().toISOString().slice(0, 10)', 1)], r'✗ D[67] '),
  ('BV-so-khong-ghi-the-goc', [(KHO, "  ghiSo({ loai, tieuDe: chu, toi: toi || '' });\n", '', 1)], r'✗ D[12] '),
  ('VS-so-ghi-ca-xanh', [(KHO, "if (loai === 'loi') ghiSo({ loai: 'loi', tieuDe, lyDo: lyDo || '' });", "ghiSo({ loai, tieuDe, lyDo: lyDo || '' });", 1)], r'✗ D1 '),
  ('BV-so-khong-ghi-loi-do', [(KHO, "if (loai === 'loi') ghiSo({ loai: 'loi', tieuDe, lyDo: lyDo || '' });", '', 1)], r'✗ D[13] '),
  ('BV-so-khong-luu-vao-may', [(KHO, '  ghiMay(KHOA_SO, JSON.stringify(so));\n', '', 2)], r'✗ D5 '),
  ('VS-so-khong-gioi-han', [(KHO, '.slice(0, TOI_DA_SO) };', ' };', 1)], r'✗ D9 '),
  ('VS-so-da-xem-khong-giu', [(KHO, 'so = { ngay: so.ngay, ds: so.ds.map((x) => ({ ...x, xem: true })) };', 'so = { ngay: so.ngay, ds: so.ds };', 1)], r'✗ D4 '),
  ('BV-so-id-trung-sau-tai-lai', [(KHO, '  for (const x of so.ds) if (Number.isFinite(x?.id) && x.id > dem) dem = x.id;\n', '', 1)], r'✗ D10 '),
  ('VS-so-id-dat-bang-so-dong', [(KHO, 'if (Number.isFinite(x?.id) && x.id > dem) dem = x.id;', 'dem = Math.max(dem, so.ds.length);', 1)], r'✗ D10 '),
  ('BV-the-bam-khong-lam-gi', [(KHO, 'export function moThe(t, dieuHuong) { boThe(t.id); moToi(t, dieuHuong); }', 'export function moThe() {}', 1)], r'✗ B12 '),
  ('VS-the-bam-khong-bo-the', [(KHO, 'export function moThe(t, dieuHuong) { boThe(t.id); moToi(t, dieuHuong); }', 'export function moThe(t, dieuHuong) { moToi(t, dieuHuong); }', 1)], r'✗ B12 '),
  ('VS-the-bam-khong-mo-dung-cho', [(KHO, 'export function moToi(muc, dieuHuong) { if (muc?.toi) dieuHuong(muc.toi); }', 'export function moToi(muc, dieuHuong) { if (muc?.toi) dieuHuong("/"); }', 1)], r'✗ B12 '),
  ('VS-the-bam-khong-toi-van-mo', [(KHO, 'if (muc?.toi) dieuHuong(muc.toi);', 'dieuHuong(muc?.toi);', 1)], r'✗ B12 '),
  ('BV-the-nut-chu-khong-noi-mo', [('client/src/components/ThongBao.jsx', 'onClick={() => mo(t)}', 'onClick={() => {}}', 1)], r'✗ G12b '),
  ('VS-so-id-lay-phan-tu-cuoi', [(KHO, 'for (const x of so.ds) if (Number.isFinite(x?.id) && x.id > dem) dem = x.id;', 'if (so.ds.length && Number.isFinite(so.ds[so.ds.length - 1].id)) dem = Math.max(dem, so.ds[so.ds.length - 1].id);', 1)], r'✗ D10 '),
  ('BV-chuong-bam-dong-khong-mo', [('client/src/components/ThongBao.jsx', 'moToi(x, navigate);', '', 1)], r'✗ G12b '),
  # ── Q3 = c: Bán hàng không thẻ nổi, MỘT viên ở thanh tiêu đề ──
  ('VS-vien-khong-uu-tien-don-app', [(KHO, 'return { the: cacThe.find((t) => LOAI_GIU.includes(t.loai)) || cacThe[0], them: cacThe.length - 1 };', 'return { the: cacThe[0], them: cacThe.length - 1 };', 1)], r'✗ H[234] '),
  ('VS-vien-them-khong-tru-mot', [(KHO, 'LOAI_GIU.includes(t.loai)) || cacThe[0], them: cacThe.length - 1 };', 'LOAI_GIU.includes(t.loai)) || cacThe[0], them: cacThe.length };', 1)], r'✗ H[234] '),
  ('VS-ban-hang-moi-man-cung-an', [(KHO, 'export const laManBanHang = (duong) => duong === DUONG_BAN_HANG;', "export const laManBanHang = (duong) => duong.startsWith('/');", 1)], r'✗ H[56] '),
  ('BV-ban-hang-van-ve-the-goc', [(TBJ, 'return the.length && !laManBanHang(pathname) ? (', 'return the.length ? (', 1)], r'✗ (H6|G17) '),
  ('BV-layout-bo-vien-ban-hang', [(LAY, '{laManBanHang(location.pathname) && <VienBanHang />}', '', 1)], r'✗ G17 '),
  ('VS-layout-vien-moi-man', [(LAY, '{laManBanHang(location.pathname) && <VienBanHang />}', '{true && <VienBanHang />}', 1)], r'✗ G17 '),
  ('BV-vien-bam-khong-mo', [(TBJ, 'onClick={() => moThe(the, dieuHuong)}', 'onClick={() => {}}', 1)], r'✗ G17 '),
  ('BV-vien-so-khong-mo-chuong', [(TBJ, 'onClick={moChuong}', 'onClick={() => {}}', 1)], r'✗ G17 '),
  ('BV-vien-khong-nhuong-tieu-de', [(KHO, "hang.setAttribute('data-co-vien', '');", '', 1)], r'✗ H10 '),
  ('VS-vien-mat-title-day-du', [(TBJ, 'title={the.tieuDe} ', '', 1)], r'✗ H7 '),
  ('VS-vien-luon-hien-so-n', [(TBJ, '{them > 0 && <button type="button" className="vien-so"', '{them >= 0 && <button type="button" className="vien-so"', 1)], r'✗ H7 '),
  ('BV-vien-css-mat-xep-cho', [(CSS, '.bh-hang-quan[data-co-vien] .bh-ten-quan { order: -2; flex: 0 0 auto; }', '.bh-hang-quan[data-co-vien] .bh-ten-quan-het { order: -2; flex: 0 0 auto; }', 1)], r'✗ G17 '),
  ('BV-vien-css-dien-thoai-van-hien-chu', [(CSS, '.bh-hang-quan[data-co-vien] .bh-ten-quan { display: none; }', '.bh-hang-quan[data-co-vien] .bh-ten-quan { display: block; }', 1)], r'✗ G17 '),
  # ── vòng sửa Q3=c (soát độc lập): màu đỏ của viên, bấm thật, hàm dây nối VienBanHang ──
  ('VS-vien-mau-app-dac-hieu-thap', [(CSS, '.bh-hang-quan .vien-tb-app {', '.vien-tb-app {', 1)], r'✗ G18 '),
  ('VS-vien-mau-duyet-dac-hieu-thap', [(CSS, '.bh-hang-quan .vien-tb-duyet {', '.vien-tb-duyet {', 1)], r'✗ G18 '),
  ('VS-vien-mau-app-dung-truoc-luat-nen', [(CSS, '.bh-hang-quan .vien-tb-app { border-color: #fca5a5; background: #fef2f2; color: #991b1b; }', '', 1),
                                          (CSS, '.bh-hang-quan .vien-tb { order: -1;', '.bh-hang-quan .vien-tb-app { border-color: #fca5a5; background: #fef2f2; color: #991b1b; }\n.bh-hang-quan .vien-tb { order: -1;', 1)], r'✗ G18 '),
  ('VS-vien-cao-34', [(CSS, 'height: 40px; margin: 0 6px 0 10px;', 'height: 34px; margin: 0 6px 0 10px;', 1)], r'✗ G19 '),
  ('BV-vien-nut-chinh-khong-gian', [(CSS, '.vien-tb .vien-chu { flex: 1; align-self: stretch;', '.vien-tb .vien-chu { flex: 1;', 1)], r'✗ G19 '),
  ('BV-vien-dong-khong-gian', [(CSS, '.vien-tb .vien-dong { flex: none; align-self: stretch;', '.vien-tb .vien-dong { flex: none;', 1)], r'✗ G19 '),
  ('BV-vien-dong-khong-bo-the', [(TBJ, 'onClick={() => boThe(the.id)}>×', 'onClick={() => {}}>×', 1)], r'✗ (H8|G17) '),
  ('VS-vien-dong-bo-the-0', [(TBJ, 'onClick={() => boThe(the.id)}>×', 'onClick={() => boThe(0)}>×', 1)], r'✗ (H8|G17) '),
  ('BV-vien-bo-nut-dong', [(TBJ, '      <button type="button" className="vien-dong" aria-label="Ẩn thẻ" onClick={() => boThe(the.id)}>×</button>\n', '', 1)], r'✗ (H8|G17) '),
  ('VS-vien-bo-role-status', [(TBJ, '`vien-tb vien-tb-${the.loai}`} role="status">', '`vien-tb vien-tb-${the.loai}`}>', 1)], r'✗ H8 '),
  ('VS-vien-portal-vao-body', [(TBJ, 'moChuong={moSoChuong} />, hang)', 'moChuong={moSoChuong} />, document.body)', 1)], r'✗ G17 '),
  ('VS-vien-co-khong-can-hang', [(KHO, 'export const coChoVien = (hang, chon) => Boolean(hang && chon);', 'export const coChoVien = (hang, chon) => Boolean(chon);', 1)], r'✗ H9 '),
  ('BV-vien-bo-cleanup-attr', [(KHO, "return () => hang.removeAttribute('data-co-vien');", 'return () => {};', 1)], r'✗ H10 '),
  ('VS-chuong-dao-offsetparent', [(KHO, 'if (e.offsetParent !== null) { e.click(); return true; }', 'if (e.offsetParent === null) { e.click(); return true; }', 1)], r'✗ H11 '),
  ('VS-chuong-bam-cai-dau', [(KHO, 'if (e.offsetParent !== null) { e.click(); return true; }', '{ e.click(); return true; }', 1)], r'✗ H11 '),
  ('BV-vien-bo-observe', [(TBJ, 'if (doi) doi.observe(document.body, { childList: true, subtree: true });', '', 1)], r'✗ G17 '),
  ('BV-vien-bo-disconnect', [(TBJ, 'return () => { if (doi) doi.disconnect(); };', 'return () => {};', 1)], r'✗ G17 '),
  ('BV-vien-css-bo-ellipsis', [(CSS, 'cursor: pointer; overflow: hidden; text-overflow: ellipsis;', 'cursor: pointer;', 1)], r'✗ G17 '),
  ('BV-vien-css-bo-flex', [(CSS, '.bh-hang-quan .vien-tb { order: -1; flex: 1 1 0;', '.bh-hang-quan .vien-tb { order: -1;', 1)], r'✗ G17 '),
  # ── A1.1 dải trên cùng: chỉ MỘT + "(+n lỗi khác)" ──
  ('BV-dai-khong-dang-ky-vao-kho', [(KHO, 'export function dangKyDai(id, nang) { datDai(id, nang); return () => goDai(id); }', 'export function dangKyDai(id, nang) { return () => goDai(id); }', 1)], r'✗ C10 '),
  ('BV-dai-khong-go-khi-het', [(KHO, 'export function dangKyDai(id, nang) { datDai(id, nang); return () => goDai(id); }', 'export function dangKyDai(id, nang) { datDai(id, nang); return () => {}; }', 1)], r'✗ C10 '),
  ('BV-dai-useeffect-bo-dang-ky', [('client/src/components/ThongBao.jsx', 'useEffect(() => dangKyDai(id, nang), [id, nang]);', 'useEffect(() => undefined, [id, nang]);', 1)], r'✗ G12b '),
  ('VS-dai-hien-het', [(KHO, 'hien: laDau || d.moHet,', 'hien: true,', 1)], r'✗ (C2|E4) '),
  ('VS-dai-hoa-thang-sau', [(KHO, 'x.nang > a.nang', 'x.nang >= a.nang', 1)], r'✗ C3 '),
  ('VS-dai-khong-mo-het-duoc', [(KHO, 'export function bamMoHet() { dai = { ...dai, moHet: !dai.moHet }; phat(); }', 'export function bamMoHet() { phat(); }', 1)], r'✗ C6 '),
  ('VS-dai-khong-tu-thu-gon', [(KHO, 'moHet: dai.moHet && con.length > 1 };', 'moHet: dai.moHet };', 1)], r'✗ C7 '),
  ('BV-dai-tram-in-het-bao-nang', [(TRAM, '<DaiTren id="in" nang={t.mau === \'do\' ? 3 : 2}>', '<>', 1), (TRAM, '</DaiTren>', '</>', 1)], r'✗ G4 '),
  ('BV-dai-ahamove-het-bao-nang', [(AHA, '<DaiTren id="aha" nang={khoaSai ? 3 : 2}>', '<>', 1), (AHA, '</DaiTren>', '</>', 1)], r'✗ (G4|E5) '),
  ('VS-dai-mat-mang-cua-mot-nguon', [(KHO, 'else nguonMang.delete(nguon);', 'else nguonMang.clear();', 1)], r'✗ C9 '),
  ('BV-dai-mat-mang-khong-dang-ky', [(TRAM, "if (!tat && e?.code === 'MAT_KET_NOI') datMang('loi_hoi', true);", "if (!tat && e?.code === 'MAT_KET_NOI') void 0;", 1)], r'✗ G6 '),
  ('BV-layout-bo-dai-mat-mang', [(LAY, '<DaiMang />', '', 1)], r'✗ G1 '),
  # ── A2 đơn App → thẻ ──
  ('BV-don-app-khong-bao-the', [(NOI, 'for (const t of theDonAppMoi(ds, daThay)) baoGoc(t);', '', 1)], r'✗ G[78] '),
  ('VS-don-app-the-ca-don-da-xong', [(DAI, "d?.tien_trinh === 'da_tra' && !daThay.has(d.id)", '!daThay.has(d.id)', 1)], r'✗ F11 '),
  ('VS-don-app-bao-dom-lan-dau', [(DAI, 'if (!daThay || !Array.isArray(ds)) return [];', 'daThay = daThay || new Set(); if (!Array.isArray(ds)) return [];', 1)], r'✗ F11 '),
  ('VS-don-app-bao-lai-don-da-thay', [(DAI, "d?.tien_trinh === 'da_tra' && !daThay.has(d.id)", "d?.tien_trinh === 'da_tra'", 1)], r'✗ F11 '),
  # ── A3 ship → thẻ ──
  ('VS-ship-bao-dom-lan-dau', [(SHIP, "(biet[c.id] ?? 'moi') : c.trang_thai;", "(biet[c.id] ?? 'moi') : 'moi';", 1)], r'✗ F1 '),
  ('VS-ship-chuyen-moi-bi-sot', [(SHIP, "(biet[c.id] ?? 'moi')", '(biet[c.id] ?? c.trang_thai)', 1)], r'✗ F6 '),
  ('VS-ship-khong-bao-giao-loi', [(SHIP, "  giao_loi: (c) => `Giao lỗi ${c.code}`,\n", '', 1)], r'✗ F3 '),
  ('VS-ship-tap-da-bao-phinh-mai', [(SHIP, 'moi[c.id] = c.trang_thai;', 'moi[c.id] = c.trang_thai; Object.assign(moi, biet || {}, { [c.id]: c.trang_thai });', 1)], r'✗ F9 '),
  ('BV-ship-quen-ghi-da-bao', [(LAY, 'ghiDaBao(kq.daBao);', '', 1)], r'✗ G9 '),
  ('BV-ship-route-bo-xac-thuc', [(ROUTE, "router.get('/trang-thai', authenticate, boc(", "router.get('/trang-thai', boc(", 1)], r'✗ G11 '),
  ('VS-ship-route-ghi-vao-kho', [(ROUTE, "'SELECT c.id, o.code, c.trang_thai, c.tai_xe_ten FROM pos_giao_chuyen c", "'UPDATE pos_giao_chuyen SET id = id; SELECT c.id, o.code, c.trang_thai, c.tai_xe_ten FROM pos_giao_chuyen c", 1)], r'✗ G11 '),
  ('VS-ship-route-goi-ahamove', [(ROUTE, "res.json({ success: true, chuyen: await query(", "res.json({ success: true, chuyen: await gh.docCanhBao() && await query(", 1)], r'✗ G11 '),
  # ── A1 chỗ đứng (CSS + lớp Bán hàng) ──
  ('VS-css-the-rong-420', [(CSS, 'width: min(300px, calc(100vw - 24px)); pointer-events: none; }', 'width: min(420px, calc(100vw - 24px)); pointer-events: none; }', 1)], r'✗ G13 '),
  ('BV-css-chuong-khong-ha-xuong', [(CSS, '.o-ban-hang { --chuong-top:', '.o-ban-hang-het { --chuong-top:', 1)], r'✗ G14b '),
  ('VS-css-giua-de-thanh-gio', [(CSS, 'bottom: calc(var(--chua-duoi) + 64px + var(--cao-thanh-hoan-tac));', 'bottom: calc(var(--chua-duoi) + 8px + var(--cao-thanh-hoan-tac));', 1)], r'✗ G14b '),
  ('BV-layout-khong-gan-lop-ban-hang', [(LAY, "laManBanHang(location.pathname) ? 'app-layout o-ban-hang' : 'app-layout'", "'app-layout'", 1)], r'✗ G14b '),
  ('BV-layout-bo-chuong-trai', [(LAY, '<NutChuong lop="chuong-trai" />', '', 1)], r'✗ G2 '),
  ('BV-layout-bo-chuong-noi', [(LAY, '<NutChuong lop="chuong-noi" />', '', 1)], r'✗ G2 '),
  ('BV-layout-bo-thong-bao', [(LAY, '      <ThongBao />\n', '', 1)], r'✗ G2 '),
]


def chay_ban(ten, thay, mau):
    tmp = tempfile.mkdtemp(prefix='dotbien_tbxep1_')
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
        r = subprocess.run(['node', os.path.join(GOC, 'cong_cu', 'thu_TBXEP1.js'), '--goc', tmp], capture_output=True, text=True, timeout=300)
        ra = r.stdout + r.stderr
        if not re.search(r'\d+ đạt · \d+ hỏng', ra):
            return 'LAC', 'bài sập / không in dòng tổng: ' + ra.strip().splitlines()[-1][:80] if ra.strip() else 'bài sập'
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
