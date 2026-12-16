#!/usr/bin/env python3
"""ANH-O-2 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/ANH-O-2/dot_bien.py [tên...]            (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/ANH-O-2/dot_bien.py --liet-ke           (chỉ in danh sách)
    python3 viec/ANH-O-2/dot_bien.py --cay-goc <sha>     (bằng chứng ĐỎ như cổng A11: cả cây commit sha + bài thử HIỆN TẠI; --bai <file> chỉ một bài)
    python3 viec/ANH-O-2/dot_bien.py --so-ca <sha>       (in "SỐ CA <bài>: <N>" của mọi bài đổi so với sha, chạy trên cây hiện tại)

Khuôn viec/ANH-APP-1/dot_bien.py: chép server/ + client/src/ + client/dist/assets + HOP_DONG_API_KH.md ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink),
thay chuỗi (mỗi chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy `node cong_cu/thu_ANHO2.js --may-chu <bản sao>/server`.
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG. Không đụng server/ thật, data/, Turso.
"""
import glob, os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
BAI = 'cong_cu/thu_ANHO2.js'
U, P, KH = 'server/utils/anhThe.js', 'server/routes/products.js', 'server/routes/kh/index.js'
NHM, NCU = 'server/utils/nhanMon.js', 'server/utils/nhuCau.js'
NM, AK, ST = 'client/src/pages/CaiDat/NhanMon.jsx', 'client/src/pages/CaiDat/AppKhachHang.jsx', 'client/src/pages/Settings.jsx'
MN, TH, HD, DIST = 'client/src/pages/QuanLy/menu.js', 'client/src/pages/CaiDat/theCaiDat.js', 'HOP_DONG_API_KH.md', 'client/dist/assets/*.js'
OANH = "{r.ma_he_thong && oAnh(r.ma_he_thong, `nhóm ${r.ten.trim()}`)}"

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── Máy chủ · utils/anhThe.js (5 mã mới trong O_CO_DINH) ──
  ('BV-MA-BAN-CHAY', [(U, 'ban_chay: 4, ', '', 1)], r'✗ S1 '),
  ('BV-MA-MOI', [(U, 'moi: 5, ', '', 1)], r'✗ S1 '),
  ('BV-MA-HOT', [(U, 'hot: 6, ', '', 1)], r'✗ S1 '),
  ('BV-MA-DAC-BIET', [(U, 'dac_biet: 7,   //', '   //', 1)], r'✗ S1 '),
  ('BV-MA-UU-DAI', [(U, '  uu_dai: 8,   ', '  ', 1)], r'✗ S1 '),
  ('VS-UU-DAI-TRUNG-SO-THE', [(U, 'uu_dai: 8,', 'uu_dai: 3,', 1)], r'✗ S7 '),
  ('VS-HOT-TRUNG-SO-MOI', [(U, 'hot: 6,', 'hot: 5,', 1)], r'✗ S2 '),
  ('VS-DOI-SO-CU', [(U, 'tat_ca: 1, nap: 2, the: 3,', 'tat_ca: 1, nap: 3, the: 2,', 1)], r'✗ S4 '),
  ('VS-MA-LA-KE-THUA', [(U, 'Object.hasOwn(O_CO_DINH, p)', 'p in O_CO_DINH', 1)], r'✗ S10 '),
  ('VS-QUYEN-MO-QUAN-LY', [(U, "checkPermission('chi_chu_quan')];", "checkPermission('manage_settings')];", 1)], r'✗ S11 '),
  ('VS-ANH-O-CHI-3-KHOA', [(U, 'return Object.fromEntries(ds.map((x) => [x.ma, x.anh]));', 'return Object.fromEntries(ds.filter((x) => x.id <= 3).map((x) => [x.ma, x.anh]));', 1)], r'✗ S1 '),
  # ── Máy chủ · hai cửa trả o_co_dinh ──
  ('VS-KH-MENU-CHI-3-KHOA', [(KH, 'o_co_dinh: oCoDinh });   // ANH-APP-1', 'o_co_dinh: { tat_ca: oCoDinh.tat_ca, nap: oCoDinh.nap, the: oCoDinh.the } });', 1)], r'✗ S1 '),
  ('VS-QUAY-CHI-3-KHOA', [(P, 'o_co_dinh: oCoDinh });', 'o_co_dinh: { tat_ca: oCoDinh.tat_ca, nap: oCoDinh.nap, the: oCoDinh.the } });', 1)], r'✗ S8 '),
  # ── Giao diện · NhanMon.jsx ──
  ('BV-NHANMON-BO-O-ANH', [(NM, OANH, '', 1)], r'✗ G1 '),
  ('VS-O-ANH-CHO-NHAN-TU-THEM', [(NM, OANH, "{oAnh(r.ma_he_thong || 'uu_dai', `nhóm ${r.ten.trim()}`)}", 1)], r'✗ G2 '),
  ('BV-NHANMON-BO-UU-DAI', [(NM, "{coO('uu_dai') && (", '{false && (', 1)], r'✗ G3 '),
  ('VS-O-ANH-SAI-MA', [(NM, 'loai="o" ma={ma}', 'loai="o" ma="hot"', 1)], r'✗ G1 '),
  ('VS-O-ANH-SAI-LOAI', [(NM, 'loai="o" ma={ma}', 'loai="nap" ma={ma}', 1)], r'✗ G1 '),
  ('VS-O-ANH-KHONG-DOC-O-CO-DINH', [(NM, 'anh={anhO[ma]}', 'anh={null}', 1)], r'✗ G4 '),
  ('VS-O-ANH-MOI-NGUOI-DOI', [(NM, 'ten={ten} laChu={laChu} onDoi=', 'ten={ten} laChu={true} onDoi=', 1)], r'✗ G7 '),
  ('VS-ONDOI-GHI-NHAM-O', [(NM, '[ma]: a }', 'hot: a }', 1)], r'✗ G5 '),
  ('BV-NHANMON-BO-DONG-UU-DAI', [(NM, 'Ảnh nhóm Nhiều ưu đãi nhất — hiện ở', 'Ảnh nhóm khác — hiện ở', 1)], r'✗ G6 '),
  ('BV-SO-NGAY-RA-KHOI-NHANMON', [(NM, 'data-viec="so-ngay"', 'data-viec="so-ngay-x"', 1)], r'✗ G8 '),
  ('VS-SO-NGAY-LUU-SAI-KHOA', [(NM, 'so_ngay_mon_moi: soNgay.trim() }', 'so_ngay: soNgay.trim() }', 1)], r'✗ G9 '),
  ('VS-SO-NGAY-MAC-DINH-SAI', [(NM, "const SO_NGAY_MAC_DINH = '7';", "const SO_NGAY_MAC_DINH = '0';", 1)], r'✗ G8 '),
  ('VS-APPKH-GIU-SO-NGAY', [(AK, '      <ThongBaoKhach />', "      <ThongBaoKhach />{null && 'so_ngay_mon_moi'}", 1)], r'✗ G10 '),
  # ── Giao diện · hai nút + hai thẻ ──
  ('BV-NUT-NHAN-MON', [(MN, "to: '/settings?the=nhanMon'", "to: '/settings?the=appKh'", 1)], r'✗ N1 '),
  ('BV-NUT-NHU-CAU', [(MN, "to: '/settings?the=nhuCau'", "to: '/settings?the=appKh'", 1)], r'✗ N2 '),
  ('VS-NUT-NHAN-MON-QUYEN-RONG', [(MN, "quyen: 'chi_chu_quan', tuKhoa: ['nhan mon'", "quyen: 'manage_settings', tuKhoa: ['nhan mon'", 1)], r'✗ N1 '),
  ('VS-NUT-NHU-CAU-QUYEN-RONG', [(MN, "quyen: 'chi_chu_quan', tuKhoa: ['nhu cau'", "quyen: 'manage_settings', tuKhoa: ['nhu cau'", 1)], r'✗ N2 '),
  ('VS-NUT-NHAN-MON-SAI-CHU', [(MN, "ten: 'Nhãn món (Mới · Hot · Bán chạy · Đặc biệt)'", "ten: 'Nhãn món'", 1)], r'✗ N1 '),
  ('BV-TUKHOA-DANG-KY', [(MN, "'dang ky kinh doanh', ", '', 1)], r'✗ N4 '),
  ('BV-TUKHOA-MA-SO-THUE', [(MN, "'ma so thue', ", '', 1)], r'✗ N4 '),
  ('BV-THE-NHAN-MON', [(TH, "nhanMon: 'chi_chu_quan', nhuCau: 'chi_chu_quan',", "nhuCau: 'chi_chu_quan',", 1)], r'✗ N5 '),
  ('VS-THE-NHU-CAU-QUYEN-RONG', [(TH, "nhuCau: 'chi_chu_quan',", "nhuCau: 'manage_settings',", 1)], r'✗ N5 '),
  ('BV-TEN-THE-NHAN-MON', [(ST, "nhanMon: 'Nhãn món (Mới · Hot · Bán chạy · Đặc biệt)'", "nhanMon: 'Nhãn món'", 1)], r'✗ N6 '),
  ('VS-TEN-THE-NHU-CAU-LECH', [(ST, "nhuCau: 'Nhu cầu món'", "nhuCau: 'Nhu cầu'", 1)], r'✗ N6 '),
  ('BV-MOUNT-NHAN-MON', [(ST, "tab === 'nhanMon' ? (\n            <NhanMon />", "tab === 'nhanMon' ? (\n            <NhuCau />", 1)], r'✗ N7 '),
  ('BV-MOUNT-NHU-CAU', [(ST, "tab === 'nhuCau' ? (\n            <NhuCau />", "tab === 'nhuCau' ? (\n            <NhanMon />", 1)], r'✗ N7 '),
  # ── Vòng sửa 1 (soát): xoá nhãn ↔ ảnh, nhánh lỗi, chữ nhật ký ──
  ('BV-XOA-NHAN-GIU-ANH', [(NHM, "await anhThe.xoaTheoMa(tx, 'o', anhThe.O_CO_DINH[r.ma_he_thong]);", '', 1)], r'✗ S13c '),
  ('VS-XOA-NHAN-XOA-SAI-O', [(NHM, 'anhThe.O_CO_DINH[r.ma_he_thong]);', 'anhThe.O_CO_DINH.uu_dai);', 1)], r'✗ S13c '),
  ('VS-XOA-NHAN-TU-THEM-XOA-ANH', [(NHM, 'Object.prototype.hasOwnProperty.call(anhThe.O_CO_DINH, r.ma_he_thong)', 'true', 1), (NHM, 'anhThe.O_CO_DINH[r.ma_he_thong]);', "anhThe.O_CO_DINH[r.ma_he_thong || 'the']);", 1)], r'✗ S13b '),
  ('VS-O-ANH-VE-MA-LA', [(NM, 'const coO = (ma) => Object.prototype.hasOwnProperty.call(anhO, ma);', 'const coO = () => true;', 1)], r'✗ G12 '),
  ('VS-O-ANH-LOI-TAI-VAN-VE', [(NM, "anhTheApi.oCoDinh().then(setAnhO, (e) => baoLoiTu('tải ảnh nhóm', e));", "anhTheApi.oCoDinh().then(setAnhO, () => setAnhO({ hot: null, moi: null, uu_dai: null }));", 1)], r'✗ G13 '),
  ('VS-O-ANH-TEN-RONG', [(NM, 'ma={ma} anh={anhO[ma]} ten={ten} laChu', 'ma={ma} anh={anhO[ma]} ten="" laChu', 1)], r'✗ G14 '),
  ('VS-SO-NGAY-LOI-TAI-HIEN-7', [(NM, 'e.status === 404 ? setSoNgay(SO_NGAY_MAC_DINH) : baoLoiTu(', 'true ? setSoNgay(SO_NGAY_MAC_DINH) : baoLoiTu(', 1)], r'✗ G15 '),
  ('VS-SO-NGAY-LUU-KHONG-KHOA', [(NM, 'disabled={!/^\\d+$/.test(soNgay.trim())} onClick={luuSoNgay}', 'disabled={false} onClick={luuSoNgay}', 1)], r'✗ G16 '),
  ('VS-XOA-HOI-KHONG-NOI-ANH', [(NM, "{r.ma_he_thong ? ' Ảnh nhóm đã tải cho nhãn này cũng bị xoá theo.' : ''}", "", 1)], r'✗ G17 '),
  ('VS-XOA-HOI-NHAC-ANH-LUON', [(NM, "{r.ma_he_thong ? ' Ảnh nhóm đã tải cho nhãn này cũng bị xoá theo.' : ''}", "{' Ảnh nhóm đã tải cho nhãn này cũng bị xoá theo.'}", 1)], r'✗ G17b '),
  ('VS-LY-DO-NHAN-CU', [(NHM, "LY_DO = 'Cài đặt quán › Nhãn món';", "LY_DO = 'Cài đặt quán › App khách hàng › Nhãn món';", 1)], r'✗ L1 '),
  ('VS-LY-DO-NHU-CAU-CU', [(NCU, "LY_DO = 'Cài đặt quán › Nhu cầu món';", "LY_DO = 'Cài đặt quán › App khách hàng › Nhu cầu';", 1)], r'✗ L1 '),
  ('VS-MAN-ANH-O-CU', [(U, "o: 'Ảnh ô cố định (màn Bán hàng · Nhãn món)'", "o: 'Kho › Ảnh ô bán hàng'", 1)], r'✗ L2 '),
  # ── Hợp đồng + dist ──
  ('BV-HD-PHIEN-BAN', [(HD, 'PHIEN_BAN: 58', 'PHIEN_BAN: 57', 1)], r'✗ H1 '),
  ('BV-HD-NHAT-KY', [(HD, '· ANH-O-2 (chat POS bàn 51; thư App KH 13.12 mục A2): `GET /menu`', '· (chat POS bàn 51; thư App KH 13.12 mục A2): `GET /menu`', 1)], r'✗ H1 '),
  ('BV-HD-MAY-DOC-UU-DAI', [(HD, '"o_co_dinh.uu_dai", ', '', 1)], r'✗ H2 '),
  ('BV-HD-MAY-DOC-HOT', [(HD, '"o_co_dinh.hot", ', '', 1)], r'✗ H2 '),
  ('BV-HD-BANG-MENU', [(HD, 'o_co_dinh { tat_ca, nap, the, ban_chay, moi, hot, dac_biet, uu_dai }` (v43; 5 khoá', 'o_co_dinh { tat_ca, nap, the }` (v43; 5 khoá', 1)], r'✗ H3 '),
  ('BV-QUEN-BUILD', [(DIST, 'Ảnh nhóm Nhiều ưu đãi nhất', 'Anh nhom', 1)], r'✗ H4 '),
]


def ban_sao(thay):
  """Chép server/ + client/src/ + client/dist/assets + hợp đồng ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_anho2_')
  shutil.copytree(os.path.join(GOC, 'server'), os.path.join(tmp, 'server'), ignore=shutil.ignore_patterns('node_modules'))
  shutil.copytree(os.path.join(GOC, 'client', 'src'), os.path.join(tmp, 'client', 'src'))
  shutil.copytree(os.path.join(GOC, 'client', 'dist', 'assets'), os.path.join(tmp, 'client', 'dist', 'assets'))
  shutil.copy(os.path.join(GOC, HD), os.path.join(tmp, HD))
  os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules'))
  os.symlink(os.path.join(GOC, 'client', 'node_modules'), os.path.join(tmp, 'client', 'node_modules'))
  for f, goc, moi, n in thay:
    dich = sorted(glob.glob(os.path.join(tmp, f))) if '*' in f else [os.path.join(tmp, f)]
    if not dich:
      return tmp, f'{f}: không có file'
    tong = 0
    for p in dich:
      if not os.path.realpath(p).startswith(os.path.realpath(tmp) + os.sep):
        return tmp, f'{f}: đích ghi nằm NGOÀI thư mục tạm'   # K5
      s = open(p, encoding='utf-8').read()
      tong += s.count(goc)
      open(p, 'w', encoding='utf-8').write(s.replace(goc, moi))
    if tong != n:
      return tmp, f'{f}: khớp {tong} lần, cần {n}'
  return tmp, None


def lenh(tmp, bai=BAI):
  return ['node', os.path.join(GOC, bai), '--may-chu', os.path.join(tmp, 'server')]


def sach(ra):
  return re.sub(r'\x1b\[[0-9;]*m', '', ra)


def chay(ten, thay, mau, bai=BAI):
  tmp, loi = ban_sao(thay)
  try:
    if loi:
      return ten, 'HỎNG', loi
    r = subprocess.run(lenh(tmp, bai), cwd=GOC, capture_output=True, text=True, timeout=300)
    ra = sach((r.stdout or '') + (r.stderr or ''))
    hong = [l.strip() for l in ra.splitlines() if '✗' in l]
    if r.returncode == 2 or 'BÀI SẬP' in ra or not re.search(r'TỔNG: \d+ đạt · \d+ hỏng', ra):
      return ten, 'LẠC', 'bài sập: ' + (hong[-1] if hong else ra.strip().splitlines()[-1][:160] if ra.strip() else '')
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
    r = subprocess.run(lenh(tmp, bai), cwd=GOC, capture_output=True, text=True, timeout=300)
    ra = sach((r.stdout or '') + (r.stderr or ''))
    m = re.findall(r'(\d+) đạt · (\d+) hỏng', ra)
    return r.returncode == 0 and bool(m) and m[-1][1] == '0', (' · '.join(m[-1]) if m else ra[-200:])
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
  tmp = tempfile.mkdtemp(prefix='dotbien_anho2_cay_')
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
    for l in dong[:40]: print('   ' + l[:200])
    tong = [l.strip() for l in ra.splitlines() if 'đạt ·' in l]
    print('   TỔNG: ' + (tong[-1] if tong else 'không có dòng tổng'))
  except subprocess.TimeoutExpired:
    print(f'== CÂY GỐC {sha} · {bai}: QUÁ GIỜ 300 s')
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


if __name__ == '__main__':
  if '--help' in sys.argv or '-h' in sys.argv:
    print(__doc__); sys.exit(0)
  if '--liet-ke' in sys.argv:
    for ten, thay, mau in DOT_BIEN: print(ten)
    sys.exit(0)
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
  ten_chon = [a for a in sys.argv[1:] if not a.startswith('--')]
  ds = [d for d in DOT_BIEN if not ten_chon or d[0] in ten_chon]
  if ten_chon and len(ds) != len(set(ten_chon)):
    print('tên lạ:', set(ten_chon) - {d[0] for d in DOT_BIEN}); sys.exit(2)
  ok, ghi = doi_chung()
  print(f'ĐỐI CHỨNG bản chưa đột biến: {"XANH" if ok else "ĐỎ"} ({ghi})')
  if not ok: sys.exit(2)
  with ThreadPoolExecutor(max_workers=4) as ex:
    kq = list(ex.map(lambda d: chay(d[0], d[1], d[2]), ds))
  dem = {}
  for ten, tt, ghi in kq:
    dem[tt] = dem.get(tt, 0) + 1
    print(f'  {tt:5} {ten} — {ghi}')
  print('TỔNG: ' + ' · '.join(f'{v} {k}' for k, v in sorted(dem.items())))
  sys.exit(0 if set(dem) <= {'BẮT'} else 1)
