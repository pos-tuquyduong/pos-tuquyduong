#!/usr/bin/env python3
"""QUAN-TT-2 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/QUAN-TT-2/dot_bien.py [tên...]            (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/QUAN-TT-2/dot_bien.py --liet-ke            (chỉ in danh sách)
    python3 viec/QUAN-TT-2/dot_bien.py --cay-goc <sha>      (bằng chứng ĐỎ như cổng A11: cả cây commit sha + các bài thử của HEAD)

Khuôn viec/QUAN-TT-1/dot_bien.py: chép server/ + client/src + cong_cu/ + HOP_DONG_API_KH.md ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối
symlink), thay chuỗi (mỗi chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy `node <bản sao>/cong_cu/<bài>`.
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG. Không đụng cây thật.
"""
import io, os, re, shutil, subprocess, sys, tarfile, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
U, H = 'server/utils/thongTinQuan.js', 'HOP_DONG_API_KH.md'
CQ, MAN = 'client/src/utils/thongTinQuan.js', 'client/src/pages/CaiDat/ThongTinQuan.jsx'
Q, HD = 'thu_QUANTT1.js', 'thu_HOPDONG_KH.js'
KIEM_MST = "if (v && !MAU_MST_QUAN.test(v)) return loi('MST_SAI'"
MAU = "/^(\\d{10}|\\d{12}|\\d{10}-\\d{3})$/"
AN_WEB = "String(cai[TIEN_TO_AN_WEB + t]) === '1'"
TIEU_DE = "      <div data-tieu-de=\"phap-ly\" style={{ fontWeight: 600, fontSize: 13, margin: '0.75rem 0 0.25rem' }}>Thông tin pháp lý (hiện ở chân trang web)</div>\n"
O_THUONG, O_PHAP_LY = "{O_QUAN.filter((o) => !o.phapLy).map(dong)}", "{O_QUAN.filter((o) => o.phapLy).map(dong)}"

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗, bài)
DOT_BIEN = [
  # ── máy chủ: danh sách ô (K1, K2) ──
  ('BV-QUANTT2-KHOA-NGUOI-DAI-DIEN', [(U, ",\n  ma_so_thue: 'store_ma_so_thue', nguoi_dai_dien: 'store_nguoi_dai_dien' };", ",\n  ma_so_thue: 'store_ma_so_thue' };", 1)],
    r'✗ (E0|B5|B1)', Q),
  ('BV-QUANTT2-KHOA-NGUOI-DAI-DIEN-ANHAPP1', [(U, ",\n  ma_so_thue: 'store_ma_so_thue', nguoi_dai_dien: 'store_nguoi_dai_dien' };", ",\n  ma_so_thue: 'store_ma_so_thue' };", 1)],
    r'✗ B4j', 'thu_ANHAPP1.js'),
  # ── máy chủ: mã số thuế (K1) ──
  ('BV-QUANTT2-MST', [(U, KIEM_MST, "if (false) return loi('MST_SAI'", 1)], r'✗ H3 MST', Q),
  ('VS-QUANTT2-MST-NOI', [(U, MAU, "/^(\\d{10,12}|\\d{10}-\\d{3})$/", 1)], r'✗ H3 MST 11 số', Q),
  ('VS-QUANTT2-MST-CHI-NHANH-NOI', [(U, MAU, "/^(\\d{10}|\\d{12}|\\d{10}-\\d{2,4})$/", 1)], r'✗ H3 MST chi nhánh', Q),
  ('VS-QUANTT2-MST-BO-NEO', [(U, MAU, "/(\\d{10}|\\d{12}|\\d{10}-\\d{3})/", 1)], r'✗ H3 MST 13 số liền', Q),
  ('VS-QUANTT2-MST-KHONG-RONG', [(U, KIEM_MST, "if (!MAU_MST_QUAN.test(v)) return loi('MST_SAI'", 1)], r'✗ (H5|H7)', Q),
  ('VS-QUANTT2-MST-CHU-GO', [(U, "!MAU_MST_QUAN.test(v)", "!MAU_MST_QUAN.test(settings[khoa])", 1)], r'✗ H2 MST khoảng trắng', Q),
  ('VS-QUANTT2-MST-MAU-KHACH', [(U, "const MAU_MST_QUAN = " + MAU + ";", "const MAU_MST_QUAN = /^\\d{10}(-\\d{3})?$/;", 1)], r'✗ (H1|H2 MST 12 số)', Q),
  # ── máy chủ: trần + lời lỗi (K1) ──
  ('BV-QUANTT2-TRAN-NOI-CAP', [(U, ", noi_cap_dkhkd: 150, nguoi_dai_dien: 100 };", ", nguoi_dai_dien: 100 };", 1)], r'✗ (A4|H4) noi_cap_dkhkd', Q),
  ('VS-QUANTT2-TRAN-LECH', [(U, "ngay_cap_dkhkd: 30,", "ngay_cap_dkhkd: 31,", 1)], r'✗ (A4|H4) ngay_cap_dkhkd', Q),
  ('BV-QUANTT2-TEN-O', [(U, ", nguoi_dai_dien: 'Người đại diện' };", " };", 1)], r'✗ H4 nguoi_dai_dien', Q),
  # ── máy chủ: tích "Hiện trên web" (K2) ──
  ('BV-QUANTT2-AN-WEB-MOI', [(U, AN_WEB, "(!['ten_ho_kd', 'so_dkhkd', 'ngay_cap_dkhkd', 'noi_cap_dkhkd', 'ma_so_thue', 'nguoi_dai_dien'].includes(t) && " + AN_WEB + ")", 1)],
    r'✗ (B2|H6)', Q),
  ('VS-QUANTT2-CO-WEB-MOI-TU-CHOI', [(U, "Object.hasOwn(KHOA_QUAN, k.slice(TIEN_TO_AN_WEB.length))", "Object.hasOwn(TEN_O, k.slice(TIEN_TO_AN_WEB.length))", 1)], r'✗ (H6|A6b)', Q),
  # ── quầy (K1, K2) ──
  ('BV-QUANTT2-QUAY-O', [(CQ, "  { truong: 'nguoi_dai_dien', khoa: 'store_nguoi_dai_dien', nhan: 'Người đại diện', phapLy: true },\n", "", 1)], r'✗ (H1 quầy|G1)', Q),
  ('VS-QUANTT2-QUAY-KHOA-SAI', [(CQ, "khoa: 'store_ma_so_thue'", "khoa: 'store_tax_id'", 1)], r'✗ (H1 quầy|H7|G2b)', Q),
  ('BV-QUANTT2-TICH-WEB-MOI', [(MAN, O_PHAP_LY, "{O_QUAN.filter((o) => o.phapLy).map((o) => <div key={o.truong} data-o={o.truong}>{o.nhan}</div>)}", 1)], r'✗ G1c', Q),
  ('BV-QUANTT2-TIEU-DE', [(MAN, TIEU_DE, "", 1)], r'✗ G6', Q),
  ('VS-QUANTT2-TIEU-DE-SAI-CHO', [(MAN, "      " + O_THUONG + "\n", "", 1), (MAN, O_PHAP_LY, O_THUONG + O_PHAP_LY, 1)], r'✗ G6', Q),
  # ── hợp đồng v46 (K3) ──
  ('BV-QUANTT2-HD-MAY-DOC', [(H, '"ma_so_thue", "nguoi_dai_dien"] }', '"nguoi_dai_dien"] }', 1)], r'✗ v46', HD),
  ('BV-QUANTT2-HD-PHIEN-BAN', [(H, 'PHIEN_BAN: 46\n', 'PHIEN_BAN: 45\n', 1), (H, '"phien_ban": 46,', '"phien_ban": 45,', 1)], r'✗ v46', HD),
  ('BV-QUANTT2-HD-GHI-CHU', [(H, '### Ghi chú v46 —', '### Ghi chú —', 1)], r'✗ v46', HD),
]


def ban_sao(thay):
  """Chép server/ + client/src + cong_cu/ + hợp đồng + kiem_tra_truoc_khi_giao.js ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_quantt2_')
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


BAI_DOI = ['cong_cu/thu_QUANTT1.js', 'cong_cu/thu_HOPDONG_KH.js', 'cong_cu/thu_ANHAPP1.js']


def chay_cay_goc(sha):
  """Cả cây commit `sha` (git archive) + bài thử của HEAD đè lên — khuôn cổng A11. In mọi dòng ✗ + dòng tổng của từng bài."""
  tmp = tempfile.mkdtemp(prefix='dotbien_quantt2_goc_')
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
