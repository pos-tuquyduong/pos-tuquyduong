#!/usr/bin/env python3
"""NHU-CAU-BANG-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/NHU-CAU-BANG-1/dot_bien.py [tên...]        (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/NHU-CAU-BANG-1/dot_bien.py --liet-ke        (chỉ in danh sách)
    python3 viec/NHU-CAU-BANG-1/dot_bien.py --cay-goc <sha> [bài]  (bằng chứng ĐỎ như cổng A11: cây commit sha + bài thử hiện tại; mặc định thu_NHUCAUBANG1)

Chép client/src/ + client/dist/ + client/index.html + server/ + kiem_tra_truoc_khi_giao.js ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối
symlink), thay chuỗi (mỗi chuỗi phải khớp ĐÚNG 1 lần — không khớp là HỎNG, K3; tên file có `*` = tìm trong bản sao, vd css đã build), chạy bài của
đột biến trên bản sao: thu_NHUCAUBANG1 (--goc; A, B và C Chromium nếu có) · thu_DTDINH1 (--goc; đọc css ĐÃ BUILD) · thu_NHUCAU1 (--may-chu <bản sao>/server).
Đối chứng: MỖI bài dùng tới chạy trên bản sao chưa đột biến phải xanh. BẮT = thoát 1 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập / đỏ không khớp
mẫu = LẠC. Xanh trọn = SỐNG. Không đụng file thật. Đột biến CSS đo bằng Chromium (…-DINH-…, BV-KHUNG, …-SAT-TEN, …-390, …-TO-…) chỉ BẮT khi máy có Chromium.
"""
import glob, os, re, shutil, subprocess, sys, tempfile

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
BAI = 'cong_cu/thu_NHUCAUBANG1.js'
T, J, C, KT = 'client/src/pages/CaiDat/nhuCauBang.js', 'client/src/pages/CaiDat/NhuCau.jsx', 'client/src/index.css', 'kiem_tra_truoc_khi_giao.js'
CD = 'client/dist/assets/*.css'   # css ĐÃ BUILD (thu_DTDINH1 đọc file này)
KHUNG = '.nc-bang{overflow:auto;max-height:65vh;border:1px solid var(--vien);border-radius:8px}'
DT, NC1 = 'cong_cu/thu_DTDINH1.js', 'cong_cu/thu_NHUCAU1.js'

# (tên, [(file, chuỗi gốc, chuỗi thay)], mẫu phải thấy trong dòng ✗[, bài — mặc định thu_NHUCAUBANG1])
DOT_BIEN = [
  # phép tính thuần
  ('VS-TEN-SO-THO', [(T, "const theoTen = (a, b) => a.name.localeCompare(b.name, 'vi');", "const theoTen = (a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0);")], r'✗ A3 '),
  ('VS-IT-HOA-THU-TU-MAY', [(T, '(a.nhu_cau || []).length - (b.nhu_cau || []).length || theoTen(a, b)', '(a.nhu_cau || []).length - (b.nhu_cau || []).length')], r'✗ A4 '),
  ('VS-IT-SO-CHUA-LUU', [(T, 'it: (a, b) => (a.nhu_cau || []).length - (b.nhu_cau || []).length', 'it: (a, b) => ncCua(a).length - ncCua(b).length')], r'✗ A4b '),
  ('VS-CHUA-GAN-DA-LUU', [(T, '(!chiChuaGan || !ncCua(m).length)', '(!chiChuaGan || !m.nhu_cau.length)')], r'✗ A7b '),
  ('BV-CHUA-GAN', [(T, ' && (!chiChuaGan || !ncCua(m).length)', '')], r'✗ A7 '),
  ('BV-LOC-NHOM', [(T, ' && (!locNhom || m.category === locNhom)', '')], r'✗ A6 '),
  ('VS-NHOM-KHONG-DANG-BAN', [(T, 'viTri.get(a.category) - viTri.get(b.category) || dangBan(b) - dangBan(a)', 'viTri.get(a.category) - viTri.get(b.category)')], r'✗ A2 '),
  ('VS-NHOM-DEM-TRUOC-LOC', [(T, 'ds.forEach((m) => so.set(', 'mon.forEach((m) => so.set(')], r'✗ A7 '),
  ('VS-BAN-THEO-TEN', [(T, 'ban: (a, b) => dangBan(b) - dangBan(a),', 'ban: (a, b) => dangBan(b) - dangBan(a) || theoTen(a, b),')], r'✗ A5 '),
  ('VS-NHOM-LA-THEO-XUAT-HIEN', [(T, '.filter((c) => !biet.has(c)).sort((a, b) => a.localeCompare(b, \'vi\'))', '.filter((c) => !biet.has(c))')], r'✗ A1b '),
  ('VS-NHOM-KHONG-MON-CON', [(T, 'nhom.filter((g) => co.has(g.ma))', 'nhom')], r'✗ A1 '),
  ('BV-DONG-NHOM', [(T, "  if (xep !== 'nhom') return ds.map((m) => ({ mon: m }));\n", "  return ds.map((m) => ({ mon: m }));\n")], r'✗ A2 '),
  # màn
  ('VS-COT-DEM-DA-LUU', [(J, '{mon.filter((m) => ncCua(m).includes(c.ma)).length} món', '{mon.filter((m) => (m.nhu_cau || []).includes(c.ma)).length} món')], r'✗ B3b '),
  ('BV-NHOM-NHO', [(J, "{xep !== 'nhom' && <span className=\"nc-nhom-nho\">{tenNhom.get(m.category)}</span>}", '')], r'✗ B2 '),
  ('VS-NHOM-NHO-LUON-HIEN', [(J, "{xep !== 'nhom' && <span className=\"nc-nhom-nho\">", "{<span className=\"nc-nhom-nho\">")], r'✗ B1e '),
  ('BV-DA-AN', [(J, '{!Number(m.is_active) && <span className="nc-phu">· đã ẩn</span>}', '')], r'✗ B1f '),
  ('VS-DEM-HIEN-GOM-NHOM', [(J, 'Đang hiện {dong.filter((d) => d.mon).length}', 'Đang hiện {dong.length}')], r'✗ B1b '),
  ('VS-DEM-LUU-CHI-MON-DANG-HIEN', [(J, 'Lưu ({monDoi.length} món)', 'Lưu ({dong.filter((d) => d.mon && monDoi.includes(d.mon)).length} món)')], r'✗ B4b '),
  ('VS-GUI-CHI-MON-DANG-HIEN', [(J, 'nhuCauApi.luuBang(monDoi.map(', 'nhuCauApi.luuBang(monDoi.filter((m) => dong.some((d) => d.mon === m)).map(')], r'✗ B4d '),
  ('BV-TRO-COT', [(J, "<td key={c.ma} className={t.ma === c.ma ? 'nc-tro' : undefined}>", '<td key={c.ma}>')], r'✗ B5b '),
  ('VS-TRO-CHI-CHUOT', [(J, 'onPointerEnter={chon(c.ma)} onFocus={chon(c.ma)}', 'onPointerEnter={chon(c.ma)}')], r'✗ B5d '),
  ('BV-ROI-KHUNG', [(J, '<div className="nc-bang" onPointerLeave={(e) => e.pointerType === \'mouse\' && setTro(null)}>', '<div className="nc-bang">')], r'✗ B5e '),
  ('VS-ROI-KHUNG-CA-CHAM', [(J, "onPointerLeave={(e) => e.pointerType === 'mouse' && setTro(null)}", 'onPointerLeave={() => setTro(null)}')], r'✗ B5f '),
  ('VS-NHAN-TRONG-O', [(J, '{co && <Check size={16} />}', '{co && <Check size={16} />}<span className="nc-nhan">{c.ten}</span>')], r'✗ A3f ', NC1),
  ('VS-LOI-NHOM-BAO-NOI', [(J, '.catch((e) => setLoiNhom(lyDoLoi(e)));', ".catch((e) => { setLoiNhom(lyDoLoi(e)); baoLoiTu('tải nhóm món', e); });")], r'✗ B6 '),
  ('BV-NHOM-THAT', [(J, "api.get('/products/nhom').then((r) => setNhom(r.data || []))", 'Promise.resolve()')], r'✗ B1 '),
  # CSS (Chromium)
  ('BV-DINH-DAU-COT', [(C, '.nc-bang thead th { position: sticky; top: 0;', '.nc-bang thead th {')], r'✗ C1 '),
  ('BV-DINH-TEN', [(C, '.nc-ten-mon { position: sticky; left: 0; z-index: 1; }', '.nc-ten-mon { }')], r'✗ C1 '),
  ('VS-GOC-KHONG-TRAI', [(C, '.nc-bang thead th:first-child { left: 0; z-index: 3;', '.nc-bang thead th:first-child { z-index: 3;')], r'✗ C1 '),
  ('BV-KHUNG', [(C, '.nc-bang { overflow: auto; max-height: 65vh;', '.nc-bang { overflow-x: auto;')], r'✗ C1b '),
  # A3 phần nhìn thấy của vệt tô (soát vòng 2: B5 chỉ kiểm lớp nc-tro, xoá luật CSS vẫn xanh)
  ('BV-TO-NEN', [(C, '.nc-bang .nc-tro, .nc-bang .nc-hang.nc-tro > td { background: var(--lam-nhat); }\n', '')], r'✗ C4 '),
  ('VS-TO-CHI-HANG', [(C, '.nc-bang .nc-tro, .nc-bang .nc-hang.nc-tro > td {', '.nc-bang .nc-hang.nc-tro > td {')], r'✗ C4 '),
  # GIAO-DIEN-4 (soát vòng 3): màu của việc lấy từ biến bảng màu — mã màu cứng CÙNG màu thì Chromium vẫn xanh, chỉ M1 bắt
  ('VS-MAU-CUNG-TO', [(C, '.nc-hang.nc-tro > td { background: var(--lam-nhat); }', '.nc-hang.nc-tro > td { background: #dde4f1; }')], r'✗ M1 '),
  ('VS-MAU-CUNG-NHOM', [(C, 'font-weight: 600; background: var(--kem); }', 'font-weight: 600; background: #f8fafc; }')], r'✗ M1 '),
  ('VS-MAU-CUNG-RGB', [(C, 'border-radius: 6px; background: var(--trang);', 'border-radius: 6px; background: rgb(255, 255, 255);')], r'✗ M1 '),
  ('BV-TO-DAU-COT', [(C, '.nc-bang thead th.nc-tro { color: var(--do); }\n', '')], r'✗ C4 '),
  ('BV-TO-TEN-DAM', [(C, '.nc-hang.nc-tro .nc-ten-mon { font-weight: 700; }\n', '')], r'✗ C4 '),
  ('VS-TO-DAM-MOI-HANG', [(C, '.nc-hang.nc-tro .nc-ten-mon { font-weight: 700; }', '.nc-ten-mon { font-weight: 700; }')], r'✗ C4 '),
  ('VS-SAT-TEN-GIAN', [(C, '.nc-bang table { border-collapse: separate; border-spacing: 0; }', '.nc-bang table { border-collapse: separate; border-spacing: 0; width: 100%; }')], r'✗ C2 '),
  ('VS-TEN-KHONG-TRAN', [(C, 'min-width: 120px; max-width: 320px; }', 'min-width: 120px; }')], r'✗ C2 '),
  ('VS-390-KHONG-XUONG-DONG', [(C, '.nc-cong-cu { display: flex; gap: 8px; align-items: center; flex-wrap: wrap;', '.nc-cong-cu { display: flex; gap: 8px; align-items: center;')], r'✗ C3b '),
  ('VS-390-O-THAP', [(C, '  .nc-o { width: 52px; }', '  .nc-o { height: 32px; width: 52px; }')], r'✗ C3 \[390'),
  ('VS-O-DIEN-THOAI-DOI-CAO', [(C, '  .nc-o { width: 52px; }', '  .nc-o { min-height: 32px; width: 52px; }')], r'✗ A3i3 ', NC1),
  # thu_DTDINH1 A2f / A2g: miễn đầu cột dính chỉ khi .nc-bang là khung cuộn ở MỌI bề rộng (css đã build)
  ('VS-DT-KHUNG-MEDIA-BO-CUON', [(CD, KHUNG, KHUNG + '@media (max-width:640px){.nc-bang{overflow:visible}}')], r'✗ A2g ', DT),
  ('VS-DT-KHUNG-LUAT-SAU', [(CD, KHUNG, KHUNG + '.nc-bang{overflow-y:visible}')], r'✗ A2g ', DT),
  ('VS-DT-KHUNG-MEDIA-MAXH-NONE', [(CD, KHUNG, KHUNG + '@media (max-width:640px){.nc-bang{max-height:none}}')], r'✗ A2g ', DT),
  ('BV-DT-KHUNG-HET-CUON', [(CD, 'max-height:65vh;', '')], r'✗ A2f .*\.nc-bang thead th', DT),
  ('VS-DT-THANH-KHAC-DINH', [(CD, KHUNG, KHUNG + '.thanh-moi{position:sticky;top:0}')], r'✗ A2f .*\.thanh-moi', DT),
  ('VS-DT-MIEN-CA-NHOM', [(CD, '.nc-bang thead th{', '.nc-bang thead th,.la{')], r'✗ A2f ', DT),
  # bộ kiểm
  ('BV-BO-KIEM', [(KT, "chayBaiThat('cong_cu/thu_NHUCAUBANG1.js');", '')], r'✗ K1 '),
]


def ban_sao(tam):
  for d in ['client/src', 'client/dist', 'server']:
    shutil.copytree(os.path.join(GOC, d), os.path.join(tam, d), ignore=shutil.ignore_patterns('node_modules'))
  for d in ['client', '.']:
    os.symlink(os.path.join(GOC, d, 'node_modules'), os.path.join(tam, d, 'node_modules'))
  for f in [KT, 'client/index.html']:
    shutil.copy(os.path.join(GOC, f), os.path.join(tam, f))
  if not os.path.realpath(os.path.join(tam, 'client', 'src')).startswith(os.path.realpath(tam) + os.sep): raise SystemExit('bản sao không nằm trong thư mục tạm')


def chay(goc_ban_sao, bai=BAI):
  them = ['--may-chu', os.path.join(goc_ban_sao, 'server')] if bai == NC1 else ['--goc', goc_ban_sao]
  r = subprocess.run(['node', os.path.join(GOC, bai)] + them, cwd=GOC, capture_output=True, text=True, timeout=200)
  return r.returncode, r.stdout + r.stderr


def mot(ten, cap, mau, bai=BAI):
  tam = tempfile.mkdtemp(prefix='nhucaubang1_db_')
  try:
    ban_sao(tam)
    for f, a, b in cap:
      ds = glob.glob(os.path.join(tam, f))
      if len(ds) != 1: return 'HỎNG', [f'{f}: {len(ds)} file (phải 1)']
      p = ds[0]
      s = open(p, encoding='utf-8').read()
      if s.count(a) != 1: return 'HỎNG', [f'chuỗi khớp {s.count(a)} lần (phải 1): {a[:60]}']
      open(p, 'w', encoding='utf-8').write(s.replace(a, b))
    ma, ra = chay(tam, bai)
    do = [l.strip() for l in ra.splitlines() if l.strip().startswith('✗ ')]
    if ma == 2 or 'SẬP' in ra or not re.search(r'\d+ đạt · \d+ hỏng', ra): return 'HỎNG', ['bài thử sập'] + do
    if ma == 1 and any(re.search(mau, l) for l in do): return 'BẮT', do
    return ('SỐNG' if ma == 0 else 'LẠC'), do
  finally:
    shutil.rmtree(tam, ignore_errors=True)


def cay_goc(sha, bai=BAI):
  tam = tempfile.mkdtemp(prefix='nhucaubang1_goc_')
  try:
    a = subprocess.run(['git', 'archive', sha], cwd=GOC, capture_output=True, check=True)
    subprocess.run(['tar', '-x', '-C', tam], input=a.stdout, check=True)
    shutil.copy(os.path.join(GOC, bai), os.path.join(tam, bai))
    for d in ['.', 'client']:
      nm = os.path.join(GOC, d, 'node_modules')
      if os.path.exists(nm) and not os.path.exists(os.path.join(tam, d, 'node_modules')): os.symlink(nm, os.path.join(tam, d, 'node_modules'))
    r = subprocess.run(['node', bai], cwd=tam, capture_output=True, text=True, timeout=200)
    print(f'== CÂY GỐC {sha} · {bai}: thoát {r.returncode}')
    for l in (r.stdout + r.stderr).splitlines():
      if re.match(r'\s*(✗|CHƯA KIỂM|SỐ CA)|.*\d+ đạt · \d+ hỏng', l): print('   ' + l.strip()[:220])
    sys.exit(0 if r.returncode == 1 else 1)
  finally:
    shutil.rmtree(tam, ignore_errors=True)


if __name__ == '__main__':
  if '--liet-ke' in sys.argv:
    for t, _, m, *b in DOT_BIEN: print(f'{t}  (/{m}/ · {b[0] if b else BAI})')
    sys.exit(0)
  if '--cay-goc' in sys.argv: i = sys.argv.index('--cay-goc'); cay_goc(sys.argv[i + 1], *sys.argv[i + 2:i + 3])
  ten = dict((d[0], (d[1], d[2])) for d in DOT_BIEN)
  if len(ten) != len(DOT_BIEN): print('tên đột biến trùng'); sys.exit(2)
  la = [a for a in sys.argv[1:] if a not in ten]
  chon = [d for d in DOT_BIEN if len(sys.argv) < 2 or d[0] in sys.argv[1:]]
  if la or not chon: print(f'tên đột biến lạ: {la} / chọn 0 đột biến'); sys.exit(2)
  tam = tempfile.mkdtemp(prefix='nhucaubang1_dc_')
  try:
    ban_sao(tam)
    for bai in sorted({(d[3:] or [BAI])[0] for d in chon}):
      ma, ra = chay(tam, bai)
      dong_tong = [l for l in ra.splitlines() if re.search(r'\d+ đạt · \d+ hỏng', l)]
      print(('  ✓ ' if ma == 0 else '  ✗ ') + f'đối chứng {bai} (bản sao chưa đột biến phải xanh): ' + (dong_tong[-1].strip() if dong_tong else ra[-200:]))
      if ma != 0: print('\n  DỪNG — bài thử đỏ trên bản chưa đột biến (K3)'); sys.exit(4)
  finally:
    shutil.rmtree(tam, ignore_errors=True)
  kq = [(d[0], *mot(*d)) for d in chon]
  for t, k, do in kq:
    print(f'  {k:5} {t} (mẫu /{ten[t][1]}/)')
    for l in do: print(f'          {l[:200]}')
  dem = {x: sum(k == x for _, k, _ in kq) for x in ('BẮT', 'SỐNG', 'HỎNG', 'LẠC')}
  print(f'\n  tổng {len(kq)} · ' + ' · '.join(f'{x} {v}' for x, v in dem.items()))
  sys.exit(0 if dem['BẮT'] == len(kq) else 1)
