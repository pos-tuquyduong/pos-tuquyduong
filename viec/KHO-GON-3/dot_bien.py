#!/usr/bin/env python3
"""KHO-GON-3 — đột biến: trang Kho bốn nhóm, tình trạng từng mục, lớp màn trên đường dẫn, mũi tên lùi. Sửa trên bản chép trong thư mục tạm, chạy bài thử thật ngay trong bản chép.
Chạy ở GỐC kho: python3 viec/KHO-GON-3/dot_bien.py [TÊN…]"""
import os, re, shutil, subprocess, sys, tempfile
sys.dont_write_bytecode = True
GOC = os.path.realpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
TT = 'server/kho/tomTat.js'; NH = 'server/kho/nhapHang.js'; DL = 'server/kho/duLieu.js'; DU = 'server/kho/duong.js'; GP = 'server/utils/tomTatCaiDat.js'; P = TT
C = 'client/src/pages/Kho/'; MK = C + 'mucKho.js'; TK = C + 'TrangKho.jsx'; IX = C + 'index.jsx'; NL = C + 'NguyenLieu.jsx'; CH = C + 'chung.js'; CSS = C + 'kho.css'; NUT = 'client/src/components/NutLui.jsx'; NM = 'client/src/pages/QuanLy/NhomMuc.jsx'; M = 'client/src/pages/QuanLy/menu.js'
THE = C + 'TheNguyenLieu.jsx'; LAY = 'client/src/components/Layout.jsx'; B = 'cong_cu/thu_KHOGON3.js'; QT = 'cong_cu/thu_QUANTT1.js'; SL2 = 'cong_cu/thu_KHOSUALOAT2.js'; CDG = 'cong_cu/thu_CAIDATGON1.js'
# (tên, tệp, chuỗi cũ, chuỗi mới, bài thử, mẫu dòng đỏ)
DOT_BIEN = [
  ('BV-CUA-AI-CUNG-VAO', DU, "router.get('/tom-tat', NHAN_VIEN, ", "router.get('/tom-tat', ", B, r'✗ A1 '),
  ('BV-NHAN-VIEN-THAY-TIEN', TT, "...(quanLy ? QUAN_LY : [])", "...QUAN_LY", B, r'✗ A2 '),
  ('BV-VAI-LUON-QUAN-LY', DU, "quanLy: VAI_QUAN_LY.includes(req.user.role), luc", "quanLy: true, luc", B, r'✗ A2 '),
  ('VS-QUAN-LY-MAT-PHAN', DU, "quanLy: VAI_QUAN_LY.includes(req.user.role), luc", "quanLy: req.user.role === 'owner', luc", B, r'✗ A3 '),
  ('BV-SAP-HET-CA-NGUNG', TT, "ton.nguyen_lieu.filter((n) => n.dang_dung), het", "ton.nguyen_lieu, het", B, r'✗ A6 '),
  ('VS-SAP-HET-BO-NGUONG', TT, "n.duoi_toi_thieu || n.am", "n.am", B, r'✗ A6 '),
  ('BV-DON-NHAN-DU-VAN-DEM', NH, ".filter((d) => !con.get(d.id).du)", "", B, r'✗ A7 '),
  ('BV-DON-CHO-DUYET-DEM', NH, "WHERE loai = 'DH' AND trang_thai = 'da_duyet' ORDER BY id DESC LIMIT 50", "WHERE loai = 'DH' ORDER BY id DESC LIMIT 50", B, r'✗ A7 '),
  ('BV-CHUOI-SUA-DUT', DL, "WHERE p.thay_cho_id IS NOT NULL)", "WHERE 0)", B, r'✗ A8b '),
  ('BV-PHIEU-HUY-VAN-TINH', DL, "WHERE p.loai = 'PN' AND p.trang_thai IN ('cho_duyet', 'da_duyet') AND d.loai = 'nhap' ORDER BY d.id", "WHERE p.loai = 'PN' AND d.loai = 'nhap' ORDER BY d.id", B, r'✗ A8b '),
  ('BV-HOI-TUNG-DON', NH, "const con = await duLieu.docConLaiNhieuDon(csdl, ds.map((d) => d.id));", "const con = new Map(); for (const d of ds) con.set(Number(d.id), await duLieu.docConLaiDon(csdl, d.id));", B, r'✗ A8c '),
  ('BV-DEM-TOPPING', TT, " AND COALESCE(la_topping, 0) = 0", "", B, r'✗ A12b '),
  ('BV-DEM-MON-TAT', TT, "(await duLieu.docDinhMuc(csdl)).mon.filter((m) => m.dinh_muc.some((d) => d.so_luong > 0)).length", "await soDem(csdl, 'SELECT COUNT(DISTINCT san_pham_id) AS n FROM kho_dinh_muc')", B, r'✗ A12b '),
  ('BV-HOM-QUA-TINH', TT, "FROM kho_chot WHERE ngay = ? AND", "FROM kho_chot WHERE ngay <= ? AND", B, r'✗ A9 '),
  ('BV-HAO-HUT-30', TT, "{ so_ngay: 7 }", "{ so_ngay: 30 }", B, r'✗ A11 '),
  ('BV-BKK-KHONG-DO', TT, "{ chu: 'Đang bật', xau: true }", "'Đang bật'", B, r'✗ A13 '),
  ('BV-KHO-GIAY-MOT-LOAI', TT, "['px', 'dh', 'pn', 'ps']", "['px']", B, r'✗ A13 '),
  ('BV-MOT-HONG-HONG-HET', GP, "await Promise.allSettled(ds.map((f) => f()))", "(await Promise.all(ds.map((f) => f()))).map((value) => ({ value }))", B, r'✗ A14 '),
  ('BV-LOI-GIAU', GP, "if (k.status === 'rejected') console.error(", "if (false) console.error(", B, r'✗ A14 '),
  ('BV-DOI-TEN-MUC', MK, "ten: 'Mức cần giữ'", "ten: 'Định mức'", B, r'✗ B1 '),
  ('BV-QUYEN-LE-MO-KHO', MK, "(q) => quanLy && (q === QL || coQuyen(q))", "(q) => (q === QL ? quanLy : coQuyen(q))", B, r'✗ B2 '),
  ('BV-HAO-HUT-CHO-NV', MK, "ten: 'Hao hụt', icon: 'TrendingDown', quyen: QL,", "ten: 'Hao hụt', icon: 'TrendingDown',", B, r'✗ B2 '),
  ('BV-GIA-BAN-BO-QUYEN', MK, "quyen: 'sua_mon_gia'", "quyen: QL", B, r'✗ B3 '),
  ('BV-DAU-TRANG-NL', MK, "const MA_CU = { nl: 'ton' };", "const MA_CU = {};", B, r'✗ B6 '),
  ('BV-MAN-CON-LACH', MK, "Object.prototype.hasOwnProperty.call(o, k)", "k in o", B, r'✗ B12 '),
  ('BV-SO-AM', MK, "Number.isInteger(n) && n > 0 ? n : null", "n || null", B, r'✗ B12 '),
  ('BV-NV-THEM-NL', MK, "(quanLy ? 'moi' : null)", "'moi'", B, r'✗ B13 '),
  ('BV-NV-SUA-LOAT', MK, "muc === 'ton' && quanLy && coKhoa", "muc === 'ton' && coKhoa", B, r'✗ B13 '),
  ('BV-PHIEU-QUEN-MUC', MK, "q = { muc };", "q = {};", B, r'✗ B10 '),
  ('BV-IN-PHIEU-LAC', M, "inPhieu: '/kho?muc=inphieu'", "inPhieu: '/kho?muc=caidat'", B, r'✗ B15 '),
  ('BV-LUI-KHONG-THE-CHO', NUT, ", { replace: true });   // navigate(-1)", ");   // navigate(-1)", B, r'✗ C3 '),
  ('BV-LUI-MAN-DAU', NUT, "idx > 0 ? hienTai.current ?? '?' : null", "hienTai.current ?? '?'", B, r'✗ C3 '),
  ('BV-LUI-QUEN-SAU-TAI-LAI', NUT, "hienTai.current ?? '?'", "hienTai.current", B, r'✗ C4 '),
  ('BV-LUI-BUA', NUT, "(veTruoc || boGachCuoi(truoc) === boGachCuoi(den))", "true", B, r'✗ C5 '),
  ('BV-LUI-HAI-LOP', NUT, "    if (daLui.current === key) return;\n", "", B, r'✗ C8 '),
  ('BV-TIEN-LAI-CHET-MUI-TEN', NUT, "  useEffect(() => { daLui.current = null; }, [key]);", "", B, r'✗ C9 '),
  ('BV-QUET-CA-BANG-PHIEU', DL, "chuoi c CROSS JOIN kho_phieu p", "chuoi c JOIN kho_phieu p", B, r'✗ A8d '),
  ('BV-MAN-QUEN-SO', C + 'QuyCach.jsx', "  useChuaLuu('kho-quy-cach',", "  void ('kho-quy-cach',", B, r'✗ E16 '),
  ('BV-HAN-MUC-HOI-MAI', C + 'DinhMuc.jsx', "Object.entries(hanMuc).some(([khoa, v]) => Number(v) !== Number(dl[khoa.slice(4)]))", "Object.keys(hanMuc).length > 0", B, r'✗ G3 '),
  ('BV-CHAM-O-HOI-OAN', C + 'DinhMuc.jsx', "soTheoO(nhap) !== soTheoO(nhapTu(dl))", "JSON.stringify(nhap) !== JSON.stringify(nhapTu(dl))", B, r'✗ G1 '),
  ('VS-DINH-MUC-KHONG-HOI', C + 'DinhMuc.jsx', "soTheoO(nhap) !== soTheoO(nhapTu(dl))", "false", B, r'✗ G1 '),
  ('BV-QUY-CACH-HOI-OAN', C + 'QuyCach.jsx', "!dang && moi.so !== ''", "!dang && (moi.so !== '' || moi.don_vi !== '')", B, r'✗ G4 '),
  ('BV-PHIEU-THOI-HOI-OAN', C + 'XemPhieu.jsx', "(!!sua && !!dl && (", "(!!them || !!sua && !!dl && (", B, r'✗ G5 '),
  ('BV-PHIEU-MO-SUA-HOI-OAN', C + 'XemPhieu.jsx', "JSON.stringify(sua) !== JSON.stringify(suaBanDau(dl))", "true", B, r'✗ G5 '),
  ('BV-NHAP-LO-VANG-RA', THE, "if (man) veThe();", "veThe();", B, r'✗ F2 '),
  ('VS-XUAT-XONG-KHONG-VE', THE, "if (man) veThe();", "", B, r'✗ F4 '),
  ('BV-GO-DO-KHONG-HOI', THE, "|| !!nhap?.so)", ")", B, r'✗ F1 '),
  ('BV-MENU-KHO-KHONG-HOI', LAY, "to !== location.pathname + location.search &&", "to !== location.pathname &&", QT, r'✗ F7d2 '),
  ('VS-MENU-HOI-OAN', LAY, "to !== location.pathname + location.search && chanLink", "chanLink", QT, r'✗ F7d '),
  ('BV-PHA-CHE-HOI-OAN', C + 'PhaChe.jsx', "JSON.stringify(chon) !== JSON.stringify(tuDien(mon))", "Object.keys(chon).length > 0", B, r'✗ E14 '),
  ('BV-LUI-MUON', IX, "{ if (conO()) luiMot(); }", "luiMot()", B, r'✗ E15 '),
  ('BV-HINH-LA', MK, "icon: 'Milk'", "icon: 'Sua'", B, r'✗ D1 '),
  ('BV-DO-HET', NM, "${o.xau ? ' ql-tt-xau' : ''}", " ql-tt-xau", B, r'✗ D2 '),
  ('BV-MAT-CHU-CO-DINH', NM, "tt[n.tt] ?? n.phu", "tt[n.tt]", B, r'✗ D2 '),
  ('BV-CHO-DUYET-KHONG-HIEN', TK, "soChoDuyet > 0 ?", "false ?", B, r'✗ D2 '),
  ('BV-LAN-COT', TK, "nhom.filter((g) => g.phai), trai", "nhom.filter((g) => !g.phai), trai", B, r'✗ D3 '),
  ('BV-LOI-CHE-TRANG', TK, ".catch((e) => console.warn('Chưa đọc được tình trạng kho:', e.message))", ".catch((e) => setTt({ nh: e.message }))", B, r'✗ D5 '),
  ('BV-HOI-KHI-AN', TK, "{ if (hien) api.get('/kho/tom-tat')", "{ api.get('/kho/tom-tat')", B, r'✗ D6 '),
  ('BV-TIM-CO-DAU', TK, "boDau(n.ten).includes(tim)", "n.ten.includes(tim)", B, r'✗ D7 '),
  ('BV-NOI-KHONG-KHI-DANG-DOC', TK, "!nhom.length && !thay.length && nl &&", "!nhom.length && !thay.length &&", B, r'✗ D8 '),
  ('BV-SAP-HET-MAN', CH, "!!n.dang_dung && !!(n.duoi_toi_thieu || n.am)", "!!(n.duoi_toi_thieu || n.am)", B, r'✗ E1 '),
  ('BV-HAN-NGUOC', CH, "['qua_han', 'sap_het'].find", "['sap_het', 'qua_han'].find", B, r'✗ E2 '),
  ('BV-NV-TAI-DU-LIEU-SUA', NL, "quanLy ? api.get('/kho/nguyen-lieu') : DL_TRONG", "api.get('/kho/nguyen-lieu')", B, r'✗ E3 '),
  ('BV-NGUNG-LEN-DAU', NL, "(Number(b.dang_dung) - Number(a.dang_dung)) || ", "", B, r'✗ E4 '),
  ('BV-O-KIEM-KE-CAO', CSS, ".kho-dong .kho-o-so-luong > .input { flex: none; }", "", B, r'✗ E6 '),
  ('BV-NUT-DAY-BI-CHE', CSS, "{ .kho-chan { bottom: var(--chua-duoi);", "{ .kho-chan { bottom: 0;", B, r'✗ E7 '),
  ('BV-MUI-TEN-DONG-PHIEU', IX, "const coBuoc = !dangMo && luiBuoc;", "const coBuoc = luiBuoc;", B, r'✗ E12 '),
  ('BV-KIEM-THUA-TRUONG', NL, "moc_luc: ton?.moc_luc })", "moc_luc: ton?.moc_luc, thua: 1 })", SL2, r'✗ V11 '),
  ('BV-CHIEU-CU', NL, "{ setTenChieu(null); moMan('loat'); }", "{ moMan('loat'); }", SL2, r'✗ V8c '),
  ('BV-CAI-DAT-DO-HET', NM, "${o.xau ? ' ql-tt-xau' : ''}", " ql-tt-xau", CDG, r'✗ D2 '),
]
def chay(kho, bai):
  r = subprocess.run(['node', os.path.join(kho, bai)], cwd=kho, capture_output=True, text=True, timeout=300)
  return r.returncode, re.sub(r'\x1b\[[0-9;]*m', '', r.stdout + r.stderr)
if __name__ == '__main__':
  chon = [d for d in DOT_BIEN if len(sys.argv) < 2 or d[0] in sys.argv[1:]]
  tam = tempfile.mkdtemp(prefix='db_kg3_'); kho = os.path.join(tam, 'kho'); ok = True
  try:
    os.makedirs(kho)
    for d in ('server', 'client', 'cong_cu', 'app_kh'):
      if os.path.isdir(os.path.join(GOC, d)): shutil.copytree(os.path.join(GOC, d), os.path.join(kho, d), ignore=shutil.ignore_patterns('node_modules'))
    for f in os.listdir(GOC):
      if os.path.isfile(os.path.join(GOC, f)): shutil.copy(os.path.join(GOC, f), kho)
    os.symlink(os.path.realpath(os.path.join(GOC, 'node_modules')), os.path.join(kho, 'node_modules'))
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
    print(f'ĐỘT BIẾN KHO-GON-3: {bat}/{len(chon)} bị bắt'); ok &= bat == len(chon)
  finally: shutil.rmtree(tam, ignore_errors=True)
  sys.exit(0 if ok else 1)
