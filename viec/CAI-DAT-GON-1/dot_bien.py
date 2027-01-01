#!/usr/bin/env python3
"""CAI-DAT-GON-1 — đột biến: trang Cài đặt kiểu danh sách, tóm tắt, mục kín. Sửa trên bản chép trong thư mục tạm, chạy bài thử thật ngay trong bản chép.
Chạy ở GỐC kho: python3 viec/CAI-DAT-GON-1/dot_bien.py [TÊN…]"""
import os, re, shutil, subprocess, sys, tempfile
sys.dont_write_bytecode = True
GOC = os.path.realpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
TT = 'server/utils/tomTatCaiDat.js'; ST = 'server/routes/settings.js'; M = 'client/src/pages/QuanLy/menu.js'; Q = 'client/src/pages/QuanLy/QuanLy.jsx'; P = TT; BAI = 'cong_cu/thu_CAIDATGON1.js'; CH = 'cong_cu/thu_CONGHO1.js'
# (tên, tệp, chuỗi cũ, chuỗi mới, bài thử, mẫu dòng đỏ)
DOT_BIEN = [
  ('BV-CUA-KHONG-VE', ST, "router.get('/tom-tat', authenticate, async", "router.get('/tom-tat', async (q, r, n) => { q.user = { role: 'owner' }; n(); }, async", BAI, r'✗ A1 '),
  ('BV-NHAN-VIEN-THAY', ST, "laChu || await quaO({ query }, req.user, 'manage_settings') ? await tomTat(laChu) : {}", "await tomTat(laChu)", BAI, r'✗ A2 '),
  ('VS-QUAN-LY-RONG', ST, "laChu || await quaO({ query }, req.user, 'manage_settings') ?", "laChu ?", BAI, r'✗ A3 '),
  ('BV-QUAN-LY-THAY-PHAN-CHU', TT, "...(laChu ? CHU_QUAN : [])", "...CHU_QUAN", BAI, r'✗ A3 '),
  ('BV-PIN-KHONG-DO', TT, "{ chu: 'Chưa đặt', xau: true }", "'Chưa đặt'", BAI, r'✗ A5 '),
  ('BV-BIA-GIO', TT, "cd.lich || !h.dang_mo ? 'Hôm nay nghỉ' : 'Chưa đặt giờ'", "'Hôm nay nghỉ'", BAI, r'✗ A5b'),
  ('BV-FLASH-LUON-BAT', TT, "s.flash_enabled === 'true' ?", "s.flash_start ?", BAI, r'✗ A5b'),
  ('VS-MA-HET-HAN-NAY', TT, "substr(valid_to, 1, 10) >= ?", "substr(valid_to, 1, 10) > ?", BAI, r'✗ A7'),
  ('BV-MA-HET-HAN', TT, " AND (COALESCE(valid_to, '') = '' OR substr(valid_to, 1, 10) >= ?)", " AND ? <> ''", BAI, r'✗ A7'),
  ('BV-MA-DA-TAT', TT, "WHERE is_active = 1 AND (COALESCE", "WHERE 1 = 1 AND (COALESCE", BAI, r'✗ A7'),
  ('BV-NHAN-DAI', TT, "ds.length > HIEN_TOI_DA ?", "false ?", BAI, r'✗ A8'),
  ('BV-NHAN-AN', TT, "pos_nhan_mon WHERE hien = 1", "pos_nhan_mon WHERE 1 = 1", BAI, r'✗ A8'),
  ('BV-NGAY-NGHI', TT, "cd.lich || !h.dang_mo ?", "cd.lich ?", BAI, r'✗ A9b'),
  ('BV-TRAM-LUON-CHAY', TT, "tramSong(t) ?", "true ?", BAI, r'✗ A10'),
  ('BV-SAO-LUU-TRE', TT, "    if (s.tre) return { backup: { chu: 'Trễ, xem lại', xau: true } };\n", "", BAI, r'✗ A10'),
  ('BV-LO-BAM', TT, "return { tramIn: !t.ma_bam ? 'Chưa bật' : ", "return { tramIn: !t.ma_bam ? 'Chưa bật' : t.ma_bam.length ? t.ma_bam : ", BAI, r'✗ A11'),
  ('BV-LO-PIN', TT, "(await coPinChuQuan()) ? 'Đã đặt'", "(await coPinChuQuan()) ? (await queryOne('SELECT pin_bam FROM pos_pin_chu_quan')).pin_bam", BAI, r'✗ A11'),
  ('BV-MOT-HONG-HONG-HET', TT, "const kq = await Promise.allSettled([...CHUNG, ...(laChu ? CHU_QUAN : [])].map((f) => f()));", "const kq = (await Promise.all([...CHUNG, ...(laChu ? CHU_QUAN : [])].map((f) => f()))).map((value) => ({ value }));", BAI, r'✗ A12'),
  ('BV-LOI-GIAU', TT, "if (k.status === 'rejected') console.error(", "if (false) console.error(", BAI, r'✗ A12'),
  ('BV-SAI-TEN-PHAN', M, "tt: 'dotGiam'", "tt: 'dotGiamGia'", BAI, r'✗ A13'),
  ('BV-MAT-MUC', M, "to: '/don-thu'", "to: '/don-thu-x'", BAI, r'✗ B2'),
  ('BV-NOI-QUYEN', M, "to: '/trang-thai-quan', quyen: 'chi_chu_quan'", "to: '/trang-thai-quan', quyen: 'manage_settings'", BAI, r'✗ B2'),
  ('BV-LAC-QUYEN-THE', 'client/src/pages/CaiDat/theCaiDat.js', "chuKhach: 'sua_chu_khach'", "chuKhach: 'manage_settings'", BAI, r'✗ B4'),
  ('BV-LAC-TEN', 'client/src/pages/Settings.jsx', "quangCao: 'Quảng cáo'", "quangCao: 'Quảng cáo trên App'", BAI, r'✗ B5'),
  ('BV-TIM-RA-HO', M, "'cai dat rieng']", "'cai dat rieng', 'ho kinh doanh', 'doi ho']", BAI, r'✗ C2'),
  ('BV-PIN-NHAC-TEN', 'client/src/pages/CaiDat/PinChuQuan.jsx', "Mục kín của chủ quán.", "Hộ kinh doanh và kết nối Linh Mai.", BAI, r'✗ C4'),
  ('BV-QUAN-LY-KHONG-TRAO', 'client/src/pages/Settings.jsx', "toi?.role !== 'owner' && hasPermission('qt_ho_kenh') && <HoKinhDoanh />", "toi?.role !== 'owner' && <HoKinhDoanh />", BAI, r'✗ C5'),
  ('BV-QR-NEU-HO', 'client/src/pages/CaiDat/CongQr.jsx', "({cong.ten})", "({hong.ten_ho})", BAI, r'✗ C6'),
  ('BV-QR-LUON-HIEN', 'client/src/pages/CaiDat/CongQr.jsx', "  if (!hong) return null;\n", "  if (!hong) return <div className=\"ql-y\">Cổng QR đang chạy</div>;\n", CH, r'✗ M2'),
  ('BV-DO-HET', Q, "${o.xau ? ' ql-tt-xau' : ''}", " ql-tt-xau", BAI, r'✗ D2|✗ D3'),
  ('BV-KHONG-DO', Q, "${o.xau ? ' ql-tt-xau' : ''}", "", BAI, r'✗ D3'),
  ('BV-HINH-LA', M, "icon: 'Ruler'", "icon: 'Thuoc'", BAI, r'✗ D4'),
  ('BV-BAO-LOI-CHE-TRANG', Q, ".catch((e) => console.warn('Chưa đọc được tóm tắt cài đặt:', e.message))", ".catch((e) => setTt({ flash: e.message }))", BAI, r'✗ D7'),
  ('BV-QR-CHO-MOI-NGUOI', Q, "{hasPermission('manage_settings') && <CongQr />}", "<CongQr />", BAI, r'✗ D8'),
  ('BV-MAU-CUNG', 'client/src/pages/TramIn/MayInMac.jsx', "'var(--do)'", "'#dc2626'", BAI, r'✗ E2'),
  ('BV-HOAN-TIEN-HANG-RIENG', 'client/src/pages/Orders.jsx', '<LoiThem man="orders" />', '', BAI, r'✗ E3'),
  ('BV-HOAN-TIEN-HO-QUYEN', M, "ten: 'Hoàn tiền', quyen: 'approve_refund'", "ten: 'Hoàn tiền'", BAI, r'✗ E4'),
  ('BV-NUT-NHO', 'client/src/index.css', "  .align-btn, .size-btn, .preset-btn { min-height: 40px; min-width: 40px; }", "", BAI, r'✗ E5'),
  ('BV-LICH-HONG-NOI-NGHI', TT, "cd.lich || !h.dang_mo ?", "s.gio_hd_lich || !h.dang_mo ?", BAI, r'✗ A9b'),
  ('BV-MA-CHUA-TOI', TT, "substr(COALESCE(valid_from, ''), 1, 10) <= ?", "? <> ''", BAI, r'✗ A7'),
  ('BV-VOUCHER-HET-LUOT', TT, " AND (COALESCE(usage_limit, 0) = 0 OR used_count < usage_limit)", "", BAI, r'✗ A7'),
  ('BV-DIEM-BANG-0', TT, "tienMoiDiem(s) ?", "s.loyalty_enabled === 'true' ?", BAI, r'✗ A6b'),
  ('BV-CT-HET-HAN', TT, "WHERE ${SQL_DANG_CHAY})", "WHERE dang_bat = 1 AND ? = ?)", BAI, r'✗ A14b'),
  ('BV-GOI-NAP-TAT', TT, "pos_goi_nap WHERE is_active = 1", "pos_goi_nap WHERE 1 = 1", BAI, r'✗ A14'),
  ('BV-QC-TAT', TT, "WHERE bat = 1 AND (kieu_ngay", "WHERE 1 = 1 AND (kieu_ngay", BAI, r'✗ A14'),
  ('BV-QC-HET-HAN', TT, "OR den_ngay >= ?", "OR ? <> ''", BAI, r'✗ A14b'),
  ('BV-NHU-CAU-AN', TT, "pos_nhu_cau WHERE hien = 1", "pos_nhu_cau WHERE 1 = 1", BAI, r'✗ A14'),
  ('BV-CO-LY-AN', TT, "pos_co_ly WHERE hien = 1", "pos_co_ly WHERE 1 = 1", BAI, r'✗ A14'),
  ('BV-MAY-THU-HOI', TT, "WHERE thu_hoi_luc IS NULL", "WHERE 1 = 1", BAI, r'✗ A14c'),
  ('BV-NGUOI-DA-KHOA', TT, "pos_users WHERE is_active = 1", "pos_users WHERE 1 = 1", BAI, r'✗ A14c'),
  ('BV-DOT-KHONG-CHAY', TT, "d.tt === 'dang_chay'", "d.tt === 'chay'", BAI, r'✗ A14d'),
  ('BV-DOT-SAP', TT, "d.tt === 'sap_chay'", "d.tt === 'sap'", BAI, r'✗ A14f'),
  ('BV-HANG-TAT', TT, "pos_membership_tiers WHERE is_active = 1", "pos_membership_tiers WHERE 1 = 1", BAI, r'✗ A14'),
  ('BV-KENH-TAT', TT, "pos_kenh WHERE bat = 1", "pos_kenh WHERE 1 = 1", BAI, r'✗ A14'),
  ('BV-DANH-GIA-NGUOC', TT, "(await danhGia.docCaiDat()).bat ?", "!(await danhGia.docCaiDat()).bat ?", BAI, r'✗ A14'),
  ('BV-GIAO-HANG-NGUOC', TT, "(await giaoHang.docCaiDat()).diem_lay ?", "!(await giaoHang.docCaiDat()).diem_lay ?", BAI, r'✗ A14'),
  ('BV-LUON-BAN-THAT', TT, "phienNay() ?", "false ?", BAI, r'✗ A15'),
  ('BV-SAO-LUU-BAN-SAO', TT, "await voiThat(() => khoaSaoLuu.trangThai())", "await khoaSaoLuu.trangThai()", BAI, r'✗ A15'),
  ('BV-HO-AI-CUNG-XEM', 'server/ho/duong.js', "router.get('/', authenticate, chiChuQuan,", "router.get('/', authenticate, checkPermission('manage_settings'),", BAI, r'✗ A16 '),
  ('BV-NK-HO-AI-CUNG-XEM', 'server/ho/duong.js', "router.get('/nhat-ky', authenticate, chiChuQuan,", "router.get('/nhat-ky', authenticate, checkPermission('manage_settings'),", BAI, r'✗ A16 '),
  ('BV-TEN-HO-RA-CUA', ST, ".map(({ ten, trung_voi, ...h }) => h)", "", BAI, r'✗ A16 '),
  ('BV-HO-KIA-RA-CUA', ST, ".filter((h) => h.id === cong_qr.dang_ban)", "", BAI, r'✗ A16 '),
  ('VS-CHU-MAT-TEN', ST, "if (!duocLam(req.user, 'qt_ho_kenh')) cong_qr", "cong_qr", BAI, r'✗ A16b'),
  ('BV-KHOA-HO-CA-LO', ST, "if (!khoaKin(req.user, s.key)) settingsObj", "settingsObj", BAI, r'✗ A16d'),
  ('BV-KHOA-HO-TUNG-CAI', ST, "key === KHOA_CAI_DAT || khoaKin(req.user, key)", "key === KHOA_CAI_DAT", BAI, r'✗ A16d'),
  ('VS-CHU-MAT-KHOA', ST, "KHOA_HO.includes(key) && !duocLam(user, 'qt_ho_kenh')", "KHOA_HO.includes(key)", BAI, r'✗ A16d'),
  ('BV-MAT-TEN-CU', M, "'tai khoan nhan vien', ", "", BAI, r'✗ C3b'),
]
def chay(kho, bai):
  r = subprocess.run(['node', os.path.join(kho, bai)], cwd=kho, capture_output=True, text=True, timeout=300)
  return r.returncode, re.sub(r'\x1b\[[0-9;]*m', '', r.stdout + r.stderr)
if __name__ == '__main__':
  chon = [d for d in DOT_BIEN if len(sys.argv) < 2 or d[0] in sys.argv[1:]]
  tam = tempfile.mkdtemp(prefix='db_cdg1_'); kho = os.path.join(tam, 'kho'); ok = True
  try:
    os.makedirs(kho)
    for d in ('server', 'client', 'cong_cu', 'app_kh'):
      if os.path.isdir(os.path.join(GOC, d)): shutil.copytree(os.path.join(GOC, d), os.path.join(kho, d), ignore=shutil.ignore_patterns('node_modules'))
    for f in os.listdir(GOC):
      if os.path.isfile(os.path.join(GOC, f)): shutil.copy(os.path.join(GOC, f), kho)
    os.symlink(os.path.realpath(os.path.join(GOC, 'node_modules')), os.path.join(kho, 'node_modules'))
    os.makedirs(os.path.join(kho, 'viec', 'CONG-HO-1')); shutil.copy(os.path.join(GOC, 'viec', 'CONG-HO-1', 'HUONG_DAN_CAI.md'), os.path.join(kho, 'viec', 'CONG-HO-1'))
    os.symlink(os.path.realpath(os.path.join(GOC, 'client', 'node_modules')), os.path.join(kho, 'client', 'node_modules'))
    assert os.path.realpath(os.path.join(kho, P)).startswith(os.path.realpath(tempfile.gettempdir())), 'bản chép không nằm trong thư mục tạm'
    for bai in sorted({d[4] for d in chon}):
      rc, ra = chay(kho, bai); ok &= rc == 0
      print('ĐỐI CHỨNG', bai, 'XANH' if rc == 0 else 'ĐỎ ' + ' | '.join(x.strip()[:200] for x in ra.split('\n') if '✗' in x)[:800], flush=True)
    bat = 0
    for ten, tep, a, b, bai, mau in chon:
      f = os.path.join(kho, tep); goc = open(f, encoding='utf8').read()
      assert goc.count(a) == 1, f'{ten}: mẫu lạc ({goc.count(a)})'
      open(f, 'w', encoding='utf8').write(goc.replace(a, b)); rc, ra = chay(kho, bai); open(f, 'w', encoding='utf8').write(goc)
      x = rc != 0 and re.search(mau, ra) is not None and re.search(r'\d+ đạt', ra) is not None; bat += x
      print(f"  {'BẮT' if x else 'SỐNG':5} {ten}" + ('' if x else ' — ' + ' | '.join(l.strip()[:120] for l in ra.split('\n') if '✗' in l)[:300]), flush=True)
    print(f'ĐỘT BIẾN CAI-DAT-GON-1: {bat}/{len(chon)} bị bắt'); ok &= bat == len(chon)
  finally: shutil.rmtree(tam, ignore_errors=True)
  sys.exit(0 if ok else 1)
