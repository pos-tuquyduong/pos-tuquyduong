#!/usr/bin/env python3
"""ANH-XEM-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/ANH-XEM-1/dot_bien.py [tên...]             (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/ANH-XEM-1/dot_bien.py --liet-ke             (chỉ in danh sách)
    python3 viec/ANH-XEM-1/dot_bien.py --cay-goc <sha> [--bai <bài>] [--het]   (bằng chứng ĐỎ như cổng A11: cây commit sha + bài thử hiện tại)
    python3 viec/ANH-XEM-1/dot_bien.py --so-ca <sha>         (in "SỐ CA <bài>: <N>" của mọi bài đổi so với sha, chạy trên cây hiện tại)

Khuôn viec/ANH-TAI-1/dot_bien.py: chép client/src/ ra thư mục tạm (BẢN CHÉP THẬT), thay chuỗi (mỗi chuỗi phải khớp ĐÚNG số lần ghi sẵn — không
khớp là HỎNG, K3), chạy `node cong_cu/thu_ANHXEM1.js --goc <bản sao>` (bài chỉ đọc <goc>/client/src; esbuild lấy từ client/node_modules thật).
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG. Không đụng client/src thật.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
BAI = 'cong_cu/thu_ANHXEM1.js'
S = 'client/src/'
UA, XA, AM, CH = S + 'utils/anh.js', S + 'components/XemAnh.jsx', S + 'pages/BanHang/AnhMon.jsx', S + 'pages/Kho/chung.js'
SP, NL, TN, XP, KC = S + 'pages/Kho/SanPham.jsx', S + 'pages/Kho/AnhNguyenLieu.jsx', S + 'pages/Kho/TheNguyenLieu.jsx', S + 'pages/Kho/XemPhieu.jsx', S + 'pages/Kho/kho.css'
NC, IV, CSS, BH = S + 'pages/CaiDat/NhuCau.jsx', S + 'pages/InvoiceSettings.jsx', S + 'index.css', S + 'pages/BanHang/BanHangMoi.jsx'
HT, GN, GC, ST, DM = S + 'pages/CaiDat/HangThe.jsx', S + 'pages/CaiDat/GoiNap.jsx', S + 'pages/CaiDat/GiftCard.jsx', S + 'pages/Settings.jsx', S + 'pages/Kho/DanhSachMon.jsx'
L = ' layTep={api.taiTep} />'
NHAN_CU = """      <BamXemAnh anh={anh} ten={`Ảnh ${tenTep}`} tenTep={tenTep} layTep={layTep}><span className="nc-anh-tron" style={anh ? undefined : { cursor: 'default' }}>{hinh}</span></BamXemAnh>
      {laChu && <label className="btn btn-outline nc-nho" aria-label={`Đổi ảnh ${ten}`}>{dang ? 'Đang lưu…' : anh ? 'Đổi ảnh' : 'Chọn ảnh'}
        <input type="file" accept="image/*" disabled={dang} onChange={chon} style={{ display: 'none' }} /></label>}"""
NHAN_GOC = """      {laChu
        ? <label className="nc-anh-tron" aria-label={`Đổi ảnh ${ten}`}>{hinh}<input type="file" accept="image/*" disabled={dang} onChange={chon} style={{ display: 'none' }} /></label>
        : <span className="nc-anh-tron" style={{ cursor: 'default' }}>{hinh}</span>}"""

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── utils/anh.js: tải về ──
  ('VS-DATA-QUA-LAYTEP', [(UA, 'laDataUrl(anh) ? khoiTuDataUrl(anh) : await layTep(anh)', 'await layTep(anh)', 1)], r'✗ (X3c|M9)'),
  ('VS-DATA-SAI-KIEU', [(UA, "const kieu = dau.split(';')[0].toLowerCase();", "const kieu = 'image/jpeg';", 1)], r'✗ (X3c|M9)'),
  ('VS-TAI-CA-BLOB', [(UA, " && !String(anh).startsWith('blob:')", '', 1)], r'✗ X3d'),
  ('BV-TAI-KHONG-CAN-LAYTEP', [(UA, '(!!anh && !!layTep && ', '(!!anh && ', 1)], r'✗ X3e'),
  ('VS-NEN-LAI-CANVAS', [(UA, '  const url = URL.createObjectURL(blob);', "  document.createElement('canvas');\n  const url = URL.createObjectURL(blob);", 1)], r'✗ (X3b|X3c)'),
  # ── XemAnh.jsx: hộp ──
  ('BV-ESC-MOI-PHIM', [(XA, "const phim = (e) => { if (e.key === 'Escape') onDong(); };", 'const phim = () => onDong();', 1)], r'✗ X1e'),
  ('BV-ESC-KHONG-NGHE', [(XA, "    window.addEventListener('keydown', phim);\n", '', 1)], r'✗ (X1f|X4c)'),
  ('BV-KHONG-GO-PHIM', [(XA, "    return () => window.removeEventListener('keydown', phim);\n", '', 1)], r'✗ X4c'),
  ('VS-HOP-KHONG-CHAN', [(XA, '<div className="xem-anh-hop" onClick={(e) => e.stopPropagation()}>', '<div className="xem-anh-hop">', 1)], r'✗ X1c'),
  ('BV-NEN-KHONG-DONG', [(XA, 'aria-label={ten} onClick={dong}>', 'aria-label={ten}>', 1)], r'✗ X1d'),
  ('BV-KHONG-NUT-DONG', [(XA, '<button type="button" className="xem-anh-dong" aria-label="Đóng" onClick={dong}>✕</button>', '', 1)], r'✗ (X1b|X4d)'),
  ('VS-DONG-NOI-BOT', [(XA, "const dong = (e) => { e.stopPropagation(); onDong(); };", 'const dong = () => onDong();', 1)], r'✗ X4g'),
  ('VS-NUT-XEM-NOI-BOT', [(XA, 'onClick={(e) => { e.stopPropagation(); setMo(true); }}', 'onClick={() => setMo(true)}', 1)], r'✗ X4f'),
  ('VS-NUT-XEM-KHI-KHONG-ANH', [(XA, '  if (!anh) return children;\n', '', 1)], r'✗ (X4e|O8|M6|M7|M13)'),
  ('BV-HOP-KHONG-NUT-TAI', [(XA, '        <NutTaiAnh anh={anh} tenTep={tenTep || ten} layTep={layTep} />\n', '', 1)], r'✗ (X3a|M4|M9|M15)'),
  ('VS-HOP-SAI-ANH', [(XA, '        <img src={anh} alt={ten} />', '        <img src={ten} alt={ten} />', 1)], r'✗ (X1a|X4b)'),
  ('BV-KHONG-KHOA-TAI', [(XA, '    if (dang) return;\n    setDang(true);\n    try { await taiAnhVe', '    setDang(true);\n    try { await taiAnhVe', 1)], r'✗ X3i'),
  ('BV-LOI-IM-LANG', [(XA, "catch (err) { baoLoiTu('tải ảnh về', err); }", 'catch (err) { /* nuốt */ }', 1)], r'✗ X3g'),
  # ── AnhMon.jsx: ô ảnh thẻ ──
  ('BV-ANH-THE-LA-LABEL', [(AM, NHAN_CU, NHAN_GOC, 1)], r'✗ O[1-3]'),
  ('VS-NGUOI-KHAC-DOI-ANH', [(AM, '{laChu && <label className="btn btn-outline nc-nho"', '{<label className="btn btn-outline nc-nho"', 1)], r'✗ O7'),
  ('VS-CHI-CHU-TAI-VE', [(AM, '      <NutTaiAnh anh={anh} tenTep={tenTep} layTep={layTep} nho />', '      {laChu && <NutTaiAnh anh={anh} tenTep={tenTep} layTep={layTep} nho />}', 1)], r'✗ (O7|M2)'),
  ('BV-THE-KHONG-TAI', [(AM, '      <NutTaiAnh anh={anh} tenTep={tenTep} layTep={layTep} nho />\n', '', 1)], r'✗ (O5|O6)'),
  ('VS-CHON-ANH-LUON-DOI', [(AM, "anh ? 'Đổi ảnh' : 'Chọn ảnh'", "'Đổi ảnh'", 1)], r'✗ O8'),
  ('BV-CODINH-KHONG-LAYTEP', [(AM, 'laChu={laChu} onDoi={setAnh} layTep={layTep} />', 'laChu={laChu} onDoi={setAnh} />', 1)], r'✗ O9'),
  # ── 5 màn truyền layTep ──
  ('BV-HANG-KHONG-LAYTEP', [(HT, "setAnhDoi((d) => ({ ...d, [h.id]: a }))}" + L, "setAnhDoi((d) => ({ ...d, [h.id]: a }))} />", 1)], r'✗ (M2 HangThe|N1)'),
  ('BV-NAP-KHONG-LAYTEP', [(GN, "onDoi={(a) => doiAnh(g.id, a)}" + L, "onDoi={(a) => doiAnh(g.id, a)} />", 1)], r'✗ (M2 GoiNap|N1)'),
  ('BV-GIFT-KHONG-LAYTEP', [(GC, "onDoi={(a) => doiAnh(g.id, a)}" + L, "onDoi={(a) => doiAnh(g.id, a)} />", 1)], r'✗ (M2 GiftCard|N1)'),
  ('BV-QUA-KHONG-LAYTEP', [(ST, ": x)))}" + L, ": x)))} />", 1)], r'✗ N1'),
  ('BV-NHOM-KHONG-LAYTEP', [(DM, "[nhomSua.ma]: a }))}" + L, "[nhomSua.ma]: a }))} />", 1)], r'✗ N1'),
  ('BV-O-TAT-CA-KHONG-LAYTEP', [(DM, 'ten="Tất cả" laChu={user?.role === \'owner\'}' + L, 'ten="Tất cả" laChu={user?.role === \'owner\'} />', 1)], r'✗ N1'),
  # ── ảnh món, nguyên liệu, hoá đơn, nhu cầu, logo ──
  ('BV-MON-KHONG-XEM', [(SP, '      </span></BamXemAnh>\n', '      </span>\n', 1), (SP, '<BamXemAnh anh={anh} ten={`Ảnh món ${sp.name}`} tenTep={sp.name} layTep={api.taiTep}><span style', '<span style', 1)], r'✗ M3'),
  # vòng sửa 4 (soát vòng 4): người không quyền sửa món vẫn xem to + tải ảnh món
  ('BV-MON-CHI-XEM-KHONG-ANH', [(SP, '        {!duocSua && sp?.anh && <AnhMonXem sp={sp} />}\n', '', 1)], r'✗ N7'),
  ('VS-MON-CHI-XEM-CA-NGUOI-SUA', [(SP, '{!duocSua && sp?.anh && <AnhMonXem', '{sp?.anh && <AnhMonXem', 1)], r'✗ N7'),
  ('VS-MON-CHI-XEM-KHONG-XEM', [(SP, '<BamXemAnh anh={sp.anh}', '<BamXemAnh anh={null}', 1)], r'✗ M22'),
  ('VS-MON-CHI-XEM-KHONG-TAI', [(SP, '      <NutTaiAnh anh={sp.anh} tenTep={sp.name} layTep={api.taiTep} />\n', '', 1)], r'✗ M23'),
  ('VS-MON-XEM-KHONG-LAYTEP',[(SP, 'tenTep={sp.name} layTep={api.taiTep}><span', 'tenTep={sp.name}><span', 1)], r'✗ M4'),   # neo ô AnhMonSua (AnhMonXem dùng `><img`)
  ('BV-NHO-KHONG-XEM', [(NL, '  return xem ? <BamXemAnh', '  return false ? <BamXemAnh', 1)], r'✗ M8'),
  ('VS-NHO-LUON-XEM', [(NL, '  return xem ? <BamXemAnh', '  return true ? <BamXemAnh', 1)], r'✗ M10'),
  ('BV-KHOI-KHONG-TAI', [(NL, '      {id && <NutTaiAnh anh={url} tenTep={ten} />}\n', '', 1)], r'✗ M12'),
  ('BV-KHOI-KHONG-XEM', [(NL, "<BamXemAnh anh={url} ten={`Ảnh ${ten || 'nguyên liệu'}`} tenTep={ten}>", "<BamXemAnh anh={null} ten={`Ảnh ${ten || 'nguyên liệu'}`} tenTep={ten}>", 1)], r'✗ M11'),
  ('BV-DAU-THE-KHONG-XEM', [(TN, 'co={56} xem={n.ten} />', 'co={56} />', 1)], r'✗ N3'),
  ('VS-HD-SAI-ANH', [(XP, '<BamXemAnh anh={src[a.id]}', '<BamXemAnh anh={src[anh[0].id]}', 1)], r'✗ M14'),
  ('BV-HD-KHONG-TAI', [(XP, '<NutTaiAnh anh={src[a.id]} tenTep={`hoa don ${p.so_phieu || p.id} ${i + 1}`} nho />', '', 1)], r'✗ M16'),
  ('VS-HD-CON-LOP-RIENG', [(KC, '.kho-anh-hd-o {', '.kho-anh-to { position: fixed; inset: 0; z-index: 50; }\n.kho-anh-hd-o {', 1)], r'✗ M17'),
  ('BV-NC-KHONG-XEM', [(NC, 'layTep={api.taiTep}><BieuTuongNhuCau', '><BieuTuongNhuCau', 1), (NC, '<BamXemAnh anh={dongAnh.anh}', '<BamXemAnh anh={null}', 1)], r'✗ M19'),
  ('BV-NC-KHONG-TAI', [(NC, '            <NutTaiAnh anh={dongAnh.anh} tenTep={`nhu cau ${dongAnh.ten}`} layTep={api.taiTep} nho /></div>}', '            </div>}', 1)], r'✗ M20'),
  ('VS-NC-O-DONG-THANH-XEM', [(NC, '              <BieuTuongNhuCau icon={r.icon} anh={r.anh} co={26} />', '              <BamXemAnh anh={r.anh} ten="x"><BieuTuongNhuCau icon={r.icon} anh={r.anh} co={26} /></BamXemAnh>', 1)], r'✗ M1[89]'),
  ('BV-LOGO-KHONG-TAI', [(IV, '                        <NutTaiAnh anh={logo} tenTep="logo" layTep={apiChung.taiTep} nho />\n', '', 1)], r'✗ N2'),
  ('BV-LOGO-KHONG-XEM', [(IV, '<BamXemAnh anh={logo} ten="Logo quán"', '<BamXemAnh anh={null} ten="Logo quán"', 1)], r'✗ N2'),
  # ── CSS + một chỗ + K5 ──
  ('VS-Z-DUOI-HOP-THOAI', [(CSS, 'inset: 0; z-index: 9995;', 'inset: 0; z-index: 50;', 1)], r'✗ X2b'),
  ('VS-Z-DUOI-CHUONG', [(CSS, 'inset: 0; z-index: 9995;', 'inset: 0; z-index: 9200;', 1)], r'✗ X2b'),
  ('VS-Z-TREN-THONG-BAO', [(CSS, 'inset: 0; z-index: 9995;', 'inset: 0; z-index: 10050;', 1)], r'✗ X2b'),
  ('VS-ANH-TRAN-MAN', [(CSS, 'max-width: 96vw; max-height: 85vh; max-height: min(85vh, calc(100dvh - 120px));', 'max-width: 100vw; max-height: 100vh;', 1)], r'✗ (X2c|D1)'),
  ('VS-ANH-HOP-MEO-TI-LE', [(CSS, 'calc(100dvh - 120px)); object-fit: contain;', 'calc(100dvh - 120px)); height: 85vh; object-fit: fill;', 1)], r'✗ (X2c|D1)'),
  # vòng sửa 1–2: hộp vẽ TẠI CHỖ → khối cha ăn vào (vòng 1: `.kho-anh-hd img` 84 px; vòng 2: hàng tắt opacity 0.5, thanh dưới đè) — đưa ĐÚNG lỗi cũ trở lại
  ('BV-CONG-TAI-CHO', [(XA, '  return createPortal(hopXem, document.body);', '  return hopXem;', 1)], r'✗ D3'),
  ('BV-CONG-TAI-CHO-HD', [(XA, '  return createPortal(hopXem, document.body);', '  return hopXem;', 1)], r'✗ D1 \[\d+×\d+\] ảnh hoá đơn'),
  ('VS-CONG-SAI-DICH', [(XA, 'createPortal(hopXem, document.body)', 'createPortal(hopXem, document.body.firstElementChild)', 1)], r'✗ X6'),
  # vòng sửa 2: màn thấp (xoay ngang) — hộp tràn trên / dưới
  ('BV-HOP-THAP-85VH', [(CSS, ' max-height: min(85vh, calc(100dvh - 120px));', '', 1)], r'✗ D1 \[844×390\]'),
  ('VS-HOP-CHUA-IT', [(CSS, 'calc(100dvh - 120px)', 'calc(100dvh - 40px)', 1)], r'✗ D1 \[844×390\]'),
  # vòng sửa 2: khối logo — nút Xoá logo đè góc nút Tải ảnh về
  ('BV-LOGO-KHONG-GAP', [(IV, '.logo-upload { display: flex; align-items: center; gap: 12px; }', '.logo-upload { display: flex; align-items: center; }', 1)], r'✗ D4'),
  # vòng sửa 3 (soát vòng 3): D4 [1280px] từng xanh oan (CSS logo lọc theo tên lớp, thiếu `.btn` của màn) — khoá riêng bề rộng 1280
  ('BV-LOGO-KHONG-GAP-1280', [(IV, '.logo-upload { display: flex; align-items: center; gap: 12px; }', '.logo-upload { display: flex; align-items: center; }', 1)], r'✗ D4 \[1280px\]'),
  # vòng sửa 1 (soát nêu): ô ảnh thẻ 3 nút ép cột chữ hàng gói nạp ở 390 px
  ('BV-AT-O-KHONG-GOI', [(CSS, '.at-o { display: inline-flex; flex-wrap: wrap; align-items: center; gap: 4px; max-width: 150px; flex: none; }', '', 1)], r'✗ D2'),
  ('VS-AT-O-RONG-QUA', [(CSS, 'gap: 4px; max-width: 150px; flex: none; }', 'gap: 4px; max-width: 400px; flex: none; }', 1)], r'✗ D2'),
  ('VS-CHUNG-BAN-RIENG', [(CH, "export { TRE_THU_HOI_MS, tenTepAnh, luuAnhVe } from '../../utils/anh.js';", "export { TRE_THU_HOI_MS, tenTepAnh } from '../../utils/anh.js';\nexport function luuAnhVe() {}", 1)], r'✗ X5[ab]'),
  ('VS-BAN-HANG-DUNG-XEM', [(BH, "import AnhMon", "import { BamXemAnh } from '../../components/XemAnh';\nimport AnhMon", 1)], r'✗ N5'),
  ('VS-THE-MON-THANH-XEM', [(AM, "  return (\n    <span className=\"bh-anh\"", "  if (anh) return <BamXemAnh anh={anh} ten=\"x\"><img src={anh} /></BamXemAnh>;\n  return (\n    <span className=\"bh-anh\"", 1)], r'✗ N6'),
]


def ban_sao(thay):
  """Chép client/src/ ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_anhxem1_')
  shutil.copytree(os.path.join(GOC, 'client', 'src'), os.path.join(tmp, 'client', 'src'))
  for f, goc, moi, n in thay:
    p = os.path.join(tmp, f)
    if not os.path.realpath(p).startswith(os.path.realpath(tmp) + os.sep):
      return tmp, f'{f}: đích ghi nằm NGOÀI thư mục tạm'   # K5
    s = open(p, encoding='utf-8').read()
    if s.count(goc) != n:
      return tmp, f'{f}: khớp {s.count(goc)} lần, cần {n}'
    open(p, 'w', encoding='utf-8').write(s.replace(goc, moi))
  return tmp, None


def sach(ra):
  return re.sub(r'\x1b\[[0-9;]*m', '', ra)


def chay(ten, thay, mau, bai=BAI):
  tmp, loi = ban_sao(thay)
  try:
    if loi:
      return ten, 'HỎNG', loi
    r = subprocess.run(['node', os.path.join(GOC, bai), '--goc', tmp], cwd=GOC, capture_output=True, text=True, timeout=300)
    ra = sach((r.stdout or '') + (r.stderr or ''))
    hong = [l.strip() for l in ra.splitlines() if '✗' in l]
    if r.returncode == 2 or 'Bài thử sập' in ra:
      return ten, 'LẠC', 'bài sập: ' + (hong[-1][:160] if hong else ra.strip()[-160:])
    if r.returncode == 0:
      return ten, 'SỐNG', 'bài xanh trọn'
    khop = [l for l in hong if re.search(mau, l)]
    return (ten, 'BẮT', khop[0][:140]) if khop else (ten, 'LẠC', f'đỏ nhưng không khớp {mau}: ' + ' | '.join(h[:60] for h in hong[:3]))
  except subprocess.TimeoutExpired:
    return ten, 'LẠC', 'quá hạn 300 s'
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


def doi_chung(bai=BAI):
  tmp, _ = ban_sao([])
  try:
    r = subprocess.run(['node', os.path.join(GOC, bai), '--goc', tmp], cwd=GOC, capture_output=True, text=True, timeout=300)
    ra = sach((r.stdout or '') + (r.stderr or ''))
    m = re.findall(r'(\d+) đạt · (\d+) hỏng', ra)
    return r.returncode == 0 and bool(m) and m[-1][1] == '0', (' · '.join(m[-1]) if m else ra[-200:])
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


def bai_doi(sha):
  ra = subprocess.run(['git', 'diff', '--name-only', '--no-renames', sha, 'HEAD', '--', 'cong_cu'], cwd=GOC, capture_output=True, text=True, check=True).stdout
  ds = [f for f in ra.split() if re.match(r'^cong_cu/thu_[^/]*\.js$', f) and os.path.exists(os.path.join(GOC, f))]
  if BAI not in ds and os.path.exists(os.path.join(GOC, BAI)):
    ds.append(BAI)
  return ds


def so_ca(ra):
  m = re.findall(r'(\d+) đạt · (\d+) hỏng', sach(ra))
  return int(m[-1][0]) + int(m[-1][1]) if m else None


def chay_cay_goc(sha, bai):
  """Như cổng A11: cả cây của commit `sha` (git archive, KHÔNG .git) + chép đè `bai` HIỆN TẠI, chạy `bai` trong cây đó."""
  import io, tarfile
  tmp = tempfile.mkdtemp(prefix='dotbien_anhxem1_cay_')
  try:
    tar = subprocess.run(['git', 'archive', sha], cwd=GOC, capture_output=True, check=True).stdout
    tarfile.open(fileobj=io.BytesIO(tar)).extractall(tmp, filter='data')
    shutil.copy(os.path.join(GOC, bai), os.path.join(tmp, bai))
    os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules'))
    if os.path.isdir(os.path.join(GOC, 'client', 'node_modules')):
      os.symlink(os.path.join(GOC, 'client', 'node_modules'), os.path.join(tmp, 'client', 'node_modules'))
    r = subprocess.run(['node', bai], cwd=tmp, capture_output=True, text=True, timeout=600)
    ra = sach(((r.stdout or '') + (r.stderr or '')).strip())
    dong = [l.strip() for l in ra.splitlines() if '✗' in l or 'đạt ·' in l or 'sập' in l.lower() or 'CHƯA KIỂM' in l]
    print(f'== CÂY GỐC {sha} · {bai}: thoát {r.returncode}')
    toi = len(dong) if '--het' in sys.argv else 8
    for l in dong[:toi]: print('   ' + l[:220])
    if len(dong) > toi: print(f'   … (+{len(dong) - toi} dòng)')
  except subprocess.TimeoutExpired:
    print(f'== CÂY GỐC {sha} · {bai}: QUÁ GIỜ 600 s')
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
  if '--liet-ke' in sys.argv:
    for t, *_ in DOT_BIEN: print(t)
    sys.exit(0)
  chon = [a for a in sys.argv[1:] if not a.startswith('--')]
  ds = [d for d in DOT_BIEN if not chon or d[0] in chon]
  if chon and len(ds) != len(chon):
    sys.exit('tên không có trong danh sách: ' + ', '.join(set(chon) - {d[0] for d in ds}))
  ok, dong = doi_chung()
  print(f'ĐỐI CHỨNG {BAI} (bản chưa đột biến): {"XANH" if ok else "ĐỎ"} · {dong}')
  if not ok:
    sys.exit('đối chứng đỏ — không chạy đột biến (K3)')
  with ThreadPoolExecutor(max_workers=4) as ex:
    kq = list(ex.map(lambda d: chay(*d), ds))
  for ten, tt, ghi in kq: print(f'{tt:5} {ten} — {ghi}')
  dem = {t: sum(1 for _, x, _ in kq if x == t) for t in ('BẮT', 'SỐNG', 'HỎNG', 'LẠC')}
  print(f"TỔNG: {len(kq)} đột biến · BẮT {dem['BẮT']} · SỐNG {dem['SỐNG']} · HỎNG {dem['HỎNG']} · LẠC {dem['LẠC']}")
  sys.exit(0 if dem['BẮT'] == len(kq) else 1)
