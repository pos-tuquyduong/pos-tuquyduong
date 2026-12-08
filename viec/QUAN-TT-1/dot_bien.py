#!/usr/bin/env python3
"""QUAN-TT-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/QUAN-TT-1/dot_bien.py [tên...]            (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/QUAN-TT-1/dot_bien.py --liet-ke            (chỉ in danh sách)
    python3 viec/QUAN-TT-1/dot_bien.py --cay-goc <sha>      (bằng chứng ĐỎ như cổng A11: cả cây commit sha + các bài thử của HEAD)

Khuôn viec/WALLET-2/dot_bien.py: chép server/ + client/src + cong_cu/ + HOP_DONG_API_KH.md ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối
symlink), thay chuỗi (mỗi chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy `node <bản sao>/cong_cu/<bài>` (bài tự lấy cây chứa nó).
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG. Không đụng cây thật.
"""
import io, os, re, shutil, subprocess, sys, tarfile, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
U, S, K, H = 'server/utils/thongTinQuan.js', 'server/routes/settings.js', 'server/routes/kh/index.js', 'HOP_DONG_API_KH.md'
CQ, CL = 'client/src/utils/thongTinQuan.js', 'client/src/utils/chuaLuu.js'
MAN, TTK, TTM = 'client/src/pages/CaiDat/ThongTinQuan.jsx', 'client/src/pages/Kho/ThongTinKhach.jsx', 'client/src/components/ThongTinMon.jsx'
SP, NL, ST, HC = 'client/src/pages/Kho/SanPham.jsx', 'client/src/components/NutLui.jsx', 'client/src/pages/Settings.jsx', 'client/src/components/ThanhLuu.jsx'
LAY = 'client/src/components/Layout.jsx'
TB, VN, TI = 'client/src/components/ThongBao.jsx', 'client/src/components/ViecNoi.jsx', 'client/src/components/ThanhTramIn.jsx'
Q, HD = 'thu_QUANTT1.js', 'thu_HOPDONG_KH.js'
KIEM_EMAIL = "if (v && chuanEmail(v)?.loi) return loi('EMAIL_SAI'"
TRAN = "if ([...v].length > TRAN_QUAN[truong]) return loi('QUA_DAI'"
KIEM_BAN_DO = "v = chuanBanDo(v);\n        if (!v) return loi("
AN_WEB = "String(cai[TIEN_TO_AN_WEB + t]) === '1'"
GOI_KIEM = "    const quan = thongTinQuan.kiemCaiDat(settings);\n    if (quan.loi) return res.status(400).json({ success: false, ...quan.loi });\n"
SACH = "    Object.assign(settings, quan.sach);"
XOA = "if (value === null && thongTinQuan.KHOA_CHU_RIENG.includes(key)) {"

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗, bài)
DOT_BIEN = [
  # ── kiểm ô quán ở máy chủ (A1) ──
  ('BV-QUANTT1-EMAIL', [(U, KIEM_EMAIL, "if (false) return loi('EMAIL_SAI'", 1)], r'✗ A2 email sai', Q),
  ('VS-QUANTT1-EMAIL-BO-TRAN', [(U, "chuanEmail(v)?.loi", "!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(v)", 1)], r'✗ A2b email 121', Q),
  ('BV-QUANTT1-TRAN', [(U, TRAN, "if (false) return loi('QUA_DAI'", 1)], r'✗ A4 ', Q),
  ('VS-QUANTT1-TRAN-LECH-MOT', [(U, "[...v].length > TRAN_QUAN[truong]", "[...v].length >= TRAN_QUAN[truong]", 1)], r'✗ A4 .*đúng trần', Q),
  ('BV-QUANTT1-BAN-DO', [(U, KIEM_BAN_DO, "if (false) return loi(", 1)], r'✗ A3 link chỉ đường sai', Q),
  ('VS-QUANTT1-TRAN-TREN-CHU-GO', [(U, KIEM_BAN_DO, "if (!chuanBanDo(v)) return loi(", 1), (U, "    sach[khoa] = v;", "    sach[khoa] = truong === 'ban_do' && v ? chuanBanDo(v) : v;", 1)],
    r'✗ A4c link có dấu', Q),
  ('BV-QUANTT1-TEN-O', [(U, "`${TEN_O[truong]} tối đa", "`Ô này tối đa", 1)], r'✗ A4e', Q),
  ('BV-QUANTT1-KIEU-CHU', [(U, "if (typeof settings[khoa] !== 'string') return loi(", "if (false) return loi(", 1)], r'✗ A4b', Q),
  ('VS-QUANTT1-EMAIL-SO-CUNG', [(U, "(tối đa ${TOI_DA.EMAIL} ký tự)", "(tối đa 120 ký tự)", 1)], r'✗ E4', Q),
  ('VS-QUANTT1-BAN-DO-HTTP', [(U, "/^https:\\/\\//i.test(s)", "/^https?:\\/\\//i.test(s)", 1)], r'✗ A3 link chỉ đường sai \(http\)', Q),
  ('VS-QUANTT1-BAN-DO-DUOI', [(U, "u.hostname === 'maps.app.goo.gl'", "u.hostname.startsWith('maps.app.goo.gl')", 1)], r'✗ A3 link chỉ đường sai \(đuôi lạ\)', Q),
  ('VS-QUANTT1-BAN-DO-MAPSX', [(U, "/^\\/maps(\\/|$)/", "/^\\/maps/", 1)], r'✗ A3 link chỉ đường sai \(/mapsx\)', Q),
  ('VS-QUANTT1-BAN-DO-USER', [(U, "dung && !u.username && ", "dung && ", 1)], r'✗ A3 link chỉ đường sai \(userinfo\)', Q),
  ('BV-QUANTT1-CO-WEB', [(U, "  if (coSai) return loi(", "  if (false) return loi(", 1)], r'✗ A6 ', Q),
  ('VS-QUANTT1-CO-WEB-TRUONG-LA', [(U, "!(Object.hasOwn(KHOA_QUAN, k.slice(TIEN_TO_AN_WEB.length)) && ", "!(", 1)], r'✗ A6 cờ web trường lạ', Q),
  ('VS-QUANTT1-CO-WEB-IN', [(U, "Object.hasOwn(KHOA_QUAN, k.slice(TIEN_TO_AN_WEB.length))", "k.slice(TIEN_TO_AN_WEB.length) in KHOA_QUAN", 1)], r'✗ A6 cờ web tên kế thừa toString', Q),
  ('BV-QUANTT1-GOI-KIEM', [(S, GOI_KIEM, "    const quan = { sach: {} };\n", 1)], r'✗ A2 email sai', Q),
  ('BV-QUANTT1-SACH', [(S, SACH, "", 1)], r'✗ A(1 lưu 6 ô|3c link chữ hoa)', Q),
  # ── /api/kh/quan (A2, A4) ──
  ('BV-QUANTT1-AN-WEB', [(U, AN_WEB, "false", 1)], r'✗ B2 bỏ tích', Q),
  ('VS-QUANTT1-AN-WEB-MAC-DINH', [(U, AN_WEB, "String(cai[TIEN_TO_AN_WEB + t]) !== '0'", 1)], r'✗ B1 chưa cài cờ', Q),
  ('BV-QUANTT1-KHOA-BAN-DO', [(U, ", ban_do: 'store_ban_do' };", " };", 1)], r'✗ (B5 đúng 7 khoá|E0)', Q),
  ('VS-QUANTT1-QUAN-ROUTE', [(K, "res.json({ success: true, ...(await thongTinQuan.choWeb(query)) });", "res.json({ ...(await thongTinQuan.choWeb(query)), success: true, ban_do: undefined });", 1)],
    r'✗ B5 đúng 7 khoá', Q),
  # ── xoá chữ riêng bill (A3, máy chủ) ──
  ('BV-QUANTT1-XOA-NULL', [(S, XOA, "if (false) {", 1)], r'✗ D2 PUT', Q),
  ('VS-QUANTT1-XOA-MOI-NULL', [(S, XOA, "if (value === null) {", 1)], r'✗ D2c', Q),
  # ── quầy: hàm thuần (A2, A3, A5) ──
  ('VS-QUANTT1-HD-CO-TEN', [(CQ, ".filter((d) => d && !KHONG_AN.includes(d))", ".filter((d) => d)", 1)], r'✗ C(1|2) ', Q),
  ('VS-QUANTT1-HD-CO-THU-HAI', [(CQ, "[`invoice_an_${d}`, v.hd[d] ? 'false' : 'true']", "[`invoice_an_${d}_quan`, v.hd[d] ? 'false' : 'true']", 1)], r'✗ C1 ', Q),
  ('BV-QUANTT1-CHU-RIENG-DOCCHU', [(CQ, "chu[d] !== docChu(khongRieng).chu[d]", "true", 1)], r'✗ D1b', Q),
  ('VS-QUANTT1-CHU-RIENG-THO', [(CQ, "chu[d] !== docChu(khongRieng).chu[d] ? [{ khoa, chu: chu[d] }]", "String(s[khoa]) !== String(s.store_name) ? [{ khoa, chu: String(s[khoa]) }]", 1)], r'✗ D1', Q),
  ('VS-QUANTT1-WEB-DAO', [(CQ, "String(s[TIEN_TO_AN_WEB + o.truong]) !== '1'", "String(s[TIEN_TO_AN_WEB + o.truong]) === '0'", 1)], r'✗ G1c', Q),
  ('BV-QUANTT1-COTHAYDOI-GOC', [(CL, "goc !== null && goc !== undefined && ", "", 1)], r'✗ E2b', Q),
  ('VS-QUANTT1-HOI-VAN-DI', [(CL, "(coChuaLuu() && datHoi ? datHoi(hoiBo(di)) : di())", "(coChuaLuu() && datHoi ? (di(), datHoi(hoiBo(di))) : di())", 1)], r'✗ (E5b|F4 )', Q),
  ('VS-QUANTT1-HOI-CHUNG-MAC-DINH', [(CL, "(di, datHoi = hoiChung) =>", "(di, datHoi = null) =>", 1)], r'✗ E5g', Q),
  ('BV-QUANTT1-HOI-TRUOC', [(CL, "(...a) => diHoacHoi(() => navigate(...a))", "(...a) => navigate(...a)", 1)], r'✗ E5g', Q),
  ('BV-QUANTT1-CHAN-LINK', [(CL, "{ if (coChuaLuu()) { e.preventDefault(); datHoi(hoiBo(di)); } }", "{}", 1)], r'✗ E5d', Q),
  ('VS-QUANTT1-CHAN-LINK-KHONG-CHAN', [(CL, "{ e.preventDefault(); datHoi(hoiBo(di)); }", "{ datHoi(hoiBo(di)); }", 1)], r'✗ E5d', Q),
  ('VS-QUANTT1-CHAN-LINK-LUON-CHAN', [(CL, "if (coChuaLuu()) { e.preventDefault();", "e.preventDefault(); if (coChuaLuu()) {", 1)], r'✗ E5f', Q),
  # ── quầy: màn (A1–A3, A5) ──
  ('BV-QUANTT1-THU-GON', [(TTK, "if (coDoi) setHoi(", "if (false) setHoi(", 1)], r'✗ F1c', Q),
  ('VS-QUANTT1-THU-GON-KHONG-DONG', [(TTK, "hoiBo(() => { setCoDoi(false); setMo(false); })", "hoiBo(() => { setCoDoi(false); })", 1)], r'✗ F1e', Q),
  ('BV-QUANTT1-THU-TU-TICH', [(TTM, "coThayDoi(goc, { nhuCau: [...nhuCau].sort(), theChat: [...theChat].sort(), chu })", "coThayDoi(goc, { nhuCau, theChat, chu })", 1)], r'✗ F2d', Q),
  ('BV-QUANTT1-FORM-SO', [(TTM, "  useChuaLuu('thong-tin-mon', coDoi);\n", "", 1)], r'✗ F2b', Q),
  ('VS-QUANTT1-FORM-GOC-SAU-LUU', [(TTM, "      setGoc(moi); ", "      ", 1)], r'✗ F2c', Q),
  ('BV-QUANTT1-BEFOREUNLOAD', [(HC, "    if (coTrang) window.addEventListener('beforeunload', chan);\n", "", 1)], r'✗ F2b', Q),
  ('BV-QUANTT1-LUI-MON', [(SP, "((coDoi || coChuaLuu())", "(coDoi", 1)], r'✗ F3', Q),
  ('VS-QUANTT1-LUI-MON-DI-LUON', [(SP, "onDongY: dong })\n    : dong());", "onDongY: dong }) && dong()\n    : dong());", 1)], r'✗ F3', Q),
  ('BV-QUANTT1-NUTLUI', [(NL, "onClick={() => diHoacHoi(ve)}", "onClick={ve}", 1)], r'✗ F4 ', Q),
  ('VS-QUANTT1-NUTLUI-DI-LUON', [(NL, "onClick={() => diHoacHoi(ve)}", "onClick={() => (ve(), diHoacHoi(ve))}", 1)], r'✗ F4 ', Q),
  ('VS-QUANTT1-DOI-THE-KHONG-DOI', [(ST, "const di = () => { setTab(t); sau(); };", "const di = () => { sau(); };", 1)], r'✗ F5', Q),
  ('BV-QUANTT1-DOI-THE', [(ST, "if (t !== tab) diHoacHoi(di); else di();", "if (t !== tab && !window.confirm('Vẫn rời?')) return; di();", 1)], r'✗ F5', Q),
  ('VS-QUANTT1-DOI-THE-BO-ELSE', [(ST, "diHoacHoi(di); else di();", "diHoacHoi(di); di();", 1)], r'✗ F5', Q),
  ('BV-QUANTT1-MENU-TRAI', [(LAY, "onClick={(e) => { chon?.(); chanRoi(e, item.to); }}", "onClick={chon}", 1)], r'✗ F6 ', Q),
  ('BV-QUANTT1-MENU-DAY', [(LAY, "            onClick={(e) => chanRoi(e, item.to)}\n", "", 1)], r'✗ F6 ', Q),
  ('BV-QUANTT1-MAN-KHACH', [(LAY, "if (ma === 'man-khach') diHoacHoi(", "if (ma === 'man-khach') ((f) => f())(", 1)], r'✗ F6b', Q),
  ('BV-QUANTT1-DANG-XUAT', [(LAY, "const dangXuat = () => diHoacHoi(handleLogout, setHoiRoi);", "const dangXuat = handleLogout;", 1)], r'✗ F6b', Q),
  ('VS-QUANTT1-CUNG-MAN', [(LAY, "=> to !== location.pathname && chanLink(", "=> chanLink(", 1)], r'✗ F7d', Q),
  ('BV-QUANTT1-THOAT-DONG-KEO', [(LAY, "onClick={() => { chon?.(); dangXuat(); }}", "onClick={dangXuat}", 1)], r'✗ F7f', Q),
  ('VS-QUANTT1-HOP-MENU-CAM', [(LAY, "const [hoiRoi, setHoiRoi] = useState(null);", "const [hoiRoi, datHoiThat] = useState(null); const setHoiRoi = () => {};", 1)], r'✗ F7a', Q),
  ('BV-QUANTT1-HOI-CHUNG', [(LAY, "  useEffect(() => { dangKyHoi(setHoiRoi); return () => dangKyHoi(null); }, []);", "", 1)], r'✗ F6b', Q),
  ('BV-QUANTT1-THONG-BAO', [(TB, "const navigate = hoiTruoc(useNavigate());", "const navigate = useNavigate();", 1)], r'✗ F6c', Q),
  ('BV-QUANTT1-THE-HOI', [(TB, "const moTheHoi = (t, navigate) => (t.toi ? diHoacHoi(() => moThe(t, navigate)) : moThe(t, navigate));", "const moTheHoi = (t, navigate) => moThe(t, navigate);", 1)], r'✗ F8 ', Q),
  ('VS-QUANTT1-THE-HOI-SAU', [(TB, "const moTheHoi = (t, navigate) => (t.toi ? diHoacHoi(() => moThe(t, navigate)) : moThe(t, navigate));", "const moTheHoi = (t, navigate) => moThe(t, (x) => diHoacHoi(() => navigate(x)));", 1)], r'✗ F8 ', Q),
  ('VS-QUANTT1-THE-HOI-KHONG-TOI', [(TB, "const moTheHoi = (t, navigate) => (t.toi ? diHoacHoi(() => moThe(t, navigate)) : moThe(t, navigate));", "const moTheHoi = (t, navigate) => diHoacHoi(() => moThe(t, navigate));", 1)], r'✗ F8e', Q),
  ('BV-QUANTT1-VIEN-AN', [(TB, 'className="vien-dong" aria-label="Ẩn thẻ" onClick={() => boThe(the.id)}', 'className="vien-dong" aria-label="Ẩn thẻ" onClick={() => {}}', 1)], r'✗ G17', 'thu_TBXEP1.js'),   # vòng sửa 4: phép × của viên trong G17 (bài cũ đổi) còn chạy
  ('BV-QUANTT1-THE-GOC', [(TB, "const mo = (t) => moTheHoi(t, navigate);", "const mo = (t) => moThe(t, navigate);", 1)], r'✗ F8f', Q),
  ('BV-QUANTT1-DAI-VIEC', [(VN, "onClick={() => diHoacHoi(() => { viec.xemMoi(); navigate('/viec'); })}", "onClick={() => { viec.xemMoi(); navigate('/viec'); }}", 1)], r'✗ F8g', Q),
  ('VS-QUANTT1-DAI-VIEC-XEM-TRUOC', [(VN, "onClick={() => diHoacHoi(() => { viec.xemMoi(); navigate('/viec'); })}", "onClick={() => { viec.xemMoi(); diHoacHoi(() => navigate('/viec')); }}", 1)], r'✗ F8g', Q),
  ('BV-QUANTT1-LUU-NAP-LAI', [(MAN, "baoXong('Đã lưu thông tin quán'); await tai();", "baoXong('Đã lưu thông tin quán');", 1)], r'✗ G2d', Q),
  ('BV-QUANTT1-TICH-WEB', [(MAN, "onChange={() => doi('web', o.truong, !v.web[o.truong])}", "onChange={() => {}}", 1)], r'✗ G2e', Q),
  ('BV-QUANTT1-TRAM-IN', [(TI, "const navigate = hoiTruoc(useNavigate());", "const navigate = useNavigate();", 1)], r'✗ F6c', Q),
  ('BV-QUANTT1-HOP-MENU', [(LAY, "      <HopHoi hoi={hoiRoi} onO={() => setHoiRoi(null)} />\n", "", 1)], r'✗ F6b', Q),
  ('BV-QUANTT1-TEN-LUON-IN', [(MAN, "KHONG_AN.includes(o.hoaDon) ? <label", "false ? <label", 1)], r'✗ G1d', Q),
  ('VS-QUANTT1-DUNG-THEO-RONG', [(MAN, "{ settings: { [khoa]: null } }", "{ settings: { [khoa]: '' } }", 1)], r'✗ G3c', Q),
  ('BV-QUANTT1-SO-THONG-TIN-QUAN', [(MAN, "  useChuaLuu('thong-tin-quan', coThayDoi(goc, v));\n", "", 1)], r'✗ G2 sửa ô', Q),
  ('BV-QUANTT1-HOP-O-WEB-CAI-DAT', [(ST, "<><ThongTinQuan /><GioHoatDong /></>", "<GioHoatDong />", 1)], r'✗ G5', Q),
  # ── hợp đồng v45 (A4) ──
  ('BV-QUANTT1-HD-MAY-DOC', [(H, '"zalo", "email", "ban_do"] }', '"zalo", "email"] }', 1)], r'✗ (v45|GET /quan → 200)', HD),
  ('BV-QUANTT1-HD-PHIEN-BAN', [(H, 'PHIEN_BAN: 45\n', 'PHIEN_BAN: 44\n', 1), (H, '"phien_ban": 45,', '"phien_ban": 44,', 1)], r'✗ v45', HD),
  ('BV-QUANTT1-HD-GHI-CHU', [(H, '### Ghi chú v45 —', '### Ghi chú —', 1)], r'✗ v45', HD),
]


def ban_sao(thay):
  """Chép server/ + client/src + cong_cu/ + hợp đồng + kiem_tra_truoc_khi_giao.js ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_quantt1_')
  bo = shutil.ignore_patterns('node_modules')
  for d in ('server', 'cong_cu', os.path.join('client', 'src')):
    shutil.copytree(os.path.join(GOC, d), os.path.join(tmp, d), ignore=bo)
  shutil.copy(os.path.join(GOC, H), os.path.join(tmp, H))
  shutil.copy(os.path.join(GOC, 'kiem_tra_truoc_khi_giao.js'), os.path.join(tmp, 'kiem_tra_truoc_khi_giao.js'))   # thu_TBXEP1 G16 đọc file này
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
  r = subprocess.run(['node', os.path.join(tmp, 'cong_cu', bai)], cwd=tmp, capture_output=True, text=True, timeout=300)
  return r.returncode, (r.stdout or '') + (r.stderr or '')


def chay(ten, thay, mau, bai):
  tmp, loi = ban_sao(thay)
  try:
    if loi:
      return ten, 'HỎNG', loi
    ma, ra = chay_bai(tmp, bai)
    ra = re.sub(r'\x1b\[\d+m', '', ra)
    hong = [l.strip() for l in ra.splitlines() if '✗' in l]
    if not re.search(r'\d+ đạt · \d+ hỏng', ra):
      return ten, 'LẠC', 'bài sập (không in dòng tổng): ' + (ra.strip().splitlines()[-1][:160] if ra.strip() else '')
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
    ra_het, ok = [], True
    for bai in sorted({d[3] for d in DOT_BIEN}):
      ma, ra = chay_bai(tmp, bai)
      m = re.search(r'(\d+) đạt · (\d+) hỏng', re.sub(r'\x1b\[\d+m', '', ra))
      ok = ok and ma == 0 and m is not None and m.group(2) == '0'
      ra_het.append(f'{bai}: {m.group(0) if m else ra[-200:]}')
    return ok, ' · '.join(ra_het)
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


BAI_DOI = ['cong_cu/thu_QUANTT1.js', 'cong_cu/thu_HOPDONG_KH.js', 'cong_cu/thu_ANHAPP1.js', 'cong_cu/thu_BAO1b.js', 'cong_cu/thu_TBXEP1.js']


def chay_cay_goc(sha):
  """Cả cây commit `sha` (git archive) + bài thử của HEAD đè lên — khuôn cổng A11. In mọi dòng ✗ + dòng tổng của từng bài."""
  tmp = tempfile.mkdtemp(prefix='dotbien_quantt1_goc_')
  try:
    tar = subprocess.run(['git', 'archive', sha], cwd=GOC, capture_output=True, check=True).stdout
    tarfile.open(fileobj=io.BytesIO(tar)).extractall(tmp, filter='data')
    for b in BAI_DOI:
      open(os.path.join(tmp, b), 'wb').write(subprocess.run(['git', 'show', f'HEAD:{b}'], cwd=GOC, capture_output=True, check=True).stdout)
    os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules'))
    os.symlink(os.path.join(GOC, 'client', 'node_modules'), os.path.join(tmp, 'client', 'node_modules'))
    for b in BAI_DOI:
      r = subprocess.run(['node', os.path.join(tmp, b)], cwd=tmp, capture_output=True, text=True, timeout=300)
      ra = re.sub(r'\x1b\[\d+m', '', (r.stdout or '') + (r.stderr or ''))
      print(f'== CÂY GỐC {sha} · {b}: thoát {r.returncode}')
      print('\n'.join('   ' + l.strip()[:200] for l in ra.splitlines() if '✗' in l or 'đạt ·' in l or 'sập' in l.lower()))
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


if __name__ == '__main__':
  if '--help' in sys.argv or '-h' in sys.argv:
    print(__doc__); sys.exit(0)
  if '--cay-goc' in sys.argv:
    chay_cay_goc(sys.argv[sys.argv.index('--cay-goc') + 1]); sys.exit(0)
  if '--liet-ke' in sys.argv:
    for t, *_ in DOT_BIEN: print(t)
    sys.exit(0)
  chon = [a for a in sys.argv[1:] if not a.startswith('--')]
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
