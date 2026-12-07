#!/usr/bin/env python3
"""THONG-TIN-MON-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/THONG-TIN-MON-1/dot_bien.py [tên...]             (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/THONG-TIN-MON-1/dot_bien.py --liet-ke             (chỉ in danh sách)
    python3 viec/THONG-TIN-MON-1/dot_bien.py --cay-goc <sha>       (bằng chứng ĐỎ như cổng A11: cả cây commit sha + bài thử hiện tại; --bai <file> chỉ một bài; --het in mọi dòng ✗)
    python3 viec/THONG-TIN-MON-1/dot_bien.py --so-ca <sha>         (in "SỐ CA <bài>: <N>" của mọi bài đổi, chạy trên cây hiện tại)

Khuôn viec/NHU-CAU-1/dot_bien.py: chép server/, client/src/ và HOP_DONG_API_KH.md ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink), thay
chuỗi (mỗi chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy `node cong_cu/thu_THONGTINMON1.js --may-chu <bản sao>/server`.
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG. Không đụng server/ thật, data/, Turso.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
BAI = 'cong_cu/thu_THONGTINMON1.js'
TM, P, K, MG = 'server/utils/thongTinMon.js', 'server/routes/products.js', 'server/routes/kh/index.js', 'server/nang_cap/073_gioi_thieu_youtube.js'
F, KH, SP, NG = 'client/src/components/ThongTinMon.jsx', 'client/src/pages/Kho/ThongTinKhach.jsx', 'client/src/pages/Kho/SanPham.jsx', 'client/src/pages/CaiDat/NhomGiaBan.jsx'
CT, API, HD = 'client/src/utils/thongTinMon.js', 'client/src/utils/api.js', 'HOP_DONG_API_KH.md'

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── bước 073 ──
  ('BV-073-YOUTUBE', [(MG, "  await themCot('pos_products', 'youtube TEXT');\n", "", 1)], r'✗ A1 '),
  ('VS-073-BO-THEMCOT', [(MG, "await themCot('pos_products', 'gioi_thieu TEXT');", "await tx.run('ALTER TABLE pos_products ADD COLUMN gioi_thieu TEXT');", 1)], r'✗ A4 '),
  # ── kiểm đầu vào (utils/thongTinMon.js) ──
  ('BV-YOUTUBE', [(TM, "    if (cot === 'youtube' && chu && !(chu = linkYoutube(chu))) return { loi: 'YOUTUBE_SAI' };\n", "", 1)], r'✗ B6 link sai \(http\)'),
  ('BV-HREF', [(TM, "TEN_MIEN_YOUTUBE.includes(u.hostname) ? u.href : null;", "TEN_MIEN_YOUTUBE.includes(u.hostname) ? s : null;", 1)], r'✗ B5b '),   # soát lần 1
  ('VS-YT-HTTP', [(TM, "u.protocol === 'https:'", "/^https?:$/.test(u.protocol)", 1)], r'✗ B6 link sai \(http\)'),
  ('VS-YT-DAU-TEN-MIEN', [(TM, "TEN_MIEN_YOUTUBE.includes(u.hostname)", "TEN_MIEN_YOUTUBE.some((t) => u.hostname.startsWith(t))", 1)], r'✗ B6 link sai \(đuôi lạ\)'),
  ('VS-YT-DUOI-TEN-MIEN', [(TM, "TEN_MIEN_YOUTUBE.includes(u.hostname)", "(u.hostname.endsWith('youtube.com') || u.hostname === 'youtu.be')", 1)], r'✗ B6 link sai \(tên miền con khác\)'),
  ('BV-YT-PASSWORD', [(TM, "!u.username && !u.password && ", "!u.username && ", 1)], r'✗ B6 link sai \(chỉ mật khẩu\)'),   # soát lần 3
  ('BV-YT-USERINFO', [(TM, "!u.username && !u.password && ", "", 1)], r'✗ B6 link sai \(userinfo trên youtube\)'),
  ('BV-YT-CONG', [(TM, " && !u.port && ", " && ", 1)], r'✗ B6 link sai \(cổng\)'),
  ('BV-YT-KHOANG-TRANG', [(TM, r"if (/[\s\\]/.test(s)) return null;", r"if (/[\\]/.test(s)) return null;", 1)], r'✗ B6 link sai \(khoảng trắng giữa\)'),
  ('BV-YT-GACH-NGUOC', [(TM, r"if (/[\s\\]/.test(s)) return null;", r"if (/[\s]/.test(s)) return null;", 1)], r'✗ B6 link sai \(gạch ngược\)'),
  ('VS-DEM-NGUONG', [(TM, "if (demKyTu(chu) > GIOI_HAN[cot]) return { loi: 'QUA_DAI' };", "if (demKyTu(chu) >= GIOI_HAN[cot]) return { loi: 'QUA_DAI' };", 1)], r'✗ B3 '),
  ('VS-DEM-LENGTH', [(TM, "if (demKyTu(chu) > GIOI_HAN[cot]) return { loi: 'QUA_DAI' };", "if (chu.length > GIOI_HAN[cot]) return { loi: 'QUA_DAI' };", 1)], r'✗ B3 giới thiệu 2000 ký tự ngoài BMP'),
  ('VS-TRAN-2001', [(TM, "gioi_thieu: 2000, youtube: 300 };", "gioi_thieu: 2001, youtube: 300 };", 1)], r'✗ B3b '),
  ('VS-TRAN-YT-301', [(TM, "gioi_thieu: 2000, youtube: 300 };", "gioi_thieu: 2000, youtube: 301 };", 1)], r'✗ B4b '),
  ('BV-CRLF', [(TM, "let chu = v.replace(/\\r\\n?/g, '\\n').trim();", "let chu = v.trim();", 1)], r'✗ B(2|3c) '),
  ('VS-CRLF-CHI-GT', [(TM, "let chu = v.replace(/\\r\\n?/g, '\\n').trim();", "let chu = (cot === 'gioi_thieu' ? v.replace(/\\r\\n?/g, '\\n') : v).trim();", 1)], r'✗ B2b '),   # soát lần 2
  ('VS-DEM-THO', [(TM, "if (demKyTu(chu) > GIOI_HAN[cot])", "if (demKyTu(v.replace(/\\r\\n?/g, '\\n').trim()) > GIOI_HAN[cot])", 1)], r'✗ B4[cd] '),   # soát lần 2: đếm chuỗi thô thay vì dạng chuẩn
  ('VS-CRLF-CHI-RN', [(TM, "let chu = v.replace(/\\r\\n?/g, '\\n').trim();", "let chu = v.replace(/\\r\\n/g, '\\n').trim();", 1)], r'✗ B2 '),
  ('VS-YT-KHONG-CAT', [(TM, "!(chu = linkYoutube(chu))", "!(chu = linkYoutube(v))", 1)], r'✗ B1 '),
  ('BV-DOC', [(TM, "    gioi_thieu: h.gioi_thieu || null, youtube: h.youtube || null,\n", "", 1)], r'✗ B1 '),
  ('BV-COT-THONG-TIN', [(TM, "'thanh_phan', 'gioi_thieu', 'youtube'];", "'thanh_phan'];", 1)], r'✗ B10b '),
  # ── cửa đọc GET /:id/thong-tin ──
  ('BV-GET-CHON-KHOA', [(P, "res.json({ success: true, id: h.id, sx_product_type: h.sx_product_type, sx_product_id: h.sx_product_id, name: h.name, code: h.code, ...docThongTin(h) });", "res.json({ success: true, ...h, ...docThongTin(h) });", 1)], r'✗ B11d '),   # soát lần 2
  ('BV-GET-DOC', [(P, "router.get('/:id/thong-tin', soMon,", "router.get('/:id/thong-tin-cu', soMon,", 1)], r'✗ B11 '),
  ('VS-GET-CAN-QUYEN', [(P, "router.get('/:id/thong-tin', soMon, authenticate, async", "router.get('/:id/thong-tin', soMon, authenticate, checkPermission('sua_mon_gia'), async", 1)], r'✗ B11b '),
  ('BV-GET-DANG-NHAP', [(P, "router.get('/:id/thong-tin', soMon, authenticate, async", "router.get('/:id/thong-tin', soMon, async", 1)], r'✗ B11c '),
  # ── /api/kh/menu + hợp đồng ──
  ('BV-MENU', [(K, "  gioi_thieu: p.gioi_thieu, youtube: p.youtube,", "", 1)], r'✗ C1 '),
  ('VS-MENU-BO-KHOA-NULL', [(K, "gioi_thieu: p.gioi_thieu, youtube: p.youtube,", "...(p.gioi_thieu && { gioi_thieu: p.gioi_thieu }), ...(p.youtube && { youtube: p.youtube }),", 1)], r'✗ C2 '),
  ('BV-HD-MAY-DOC', [(HD, '"data[].gioi_thieu", "data[].youtube", ', '', 1)], r'✗ C6 '),
  ('BV-HD-PHIEN-BAN', [(HD, "PHIEN_BAN: 42\n", "PHIEN_BAN: 41\n", 1)], r'✗ C5 '),
  # ── form (components/ThongTinMon.jsx) ──
  ('VS-FORM-THU-TU', [(F, "      {oChu('thanh_phan')}\n      {oChu('cong_dung')}\n", "      {oChu('cong_dung')}\n      {oChu('thanh_phan')}\n", 1)], r'✗ D1 '),
  ('BV-FORM-GIOI-THIEU', [(F, "      {oChu('gioi_thieu', 6)}\n", "", 1)], r'✗ D1 '),
  ('VS-FORM-MOT-DONG', [(F, "{oChu('gioi_thieu', 6)}", "{oChu('gioi_thieu')}", 1)], r'✗ D1b '),
  ('VS-FORM-GUI-THIEU', [(F, "...nc, the_chat: theChat, ...chu });", "...nc, the_chat: theChat, mo_ta: chu.mo_ta, cong_dung: chu.cong_dung, thanh_phan: chu.thanh_phan });", 1)], r'✗ D2 '),
  ('BV-NUT-LUU-YT', [(F, "disabled={dangLuu || Object.keys(chu).some((cot) => conLai(cot) < 0)}", "disabled={dangLuu || Object.keys(chu).filter((cot) => cot !== 'youtube').some((cot) => conLai(cot) < 0)}", 1)], r'✗ D2f '),   # soát lần 3
  ('BV-FORM-KHOA-QUA', [(F, "disabled={dangLuu || Object.keys(chu).some((cot) => conLai(cot) < 0)}", "disabled={dangLuu}", 1)], r'✗ D2c '),
  ('VS-CHIXEM-NUT', [(F, "      {!chiXem && (\n", "      {(\n", 1)], r'✗ D3 '),
  ('BV-CHIXEM-O', [(F, "value={chu[cot]} disabled={chiXem}", "value={chu[cot]}", 1)], r'✗ D3 '),
  ('VS-GIOI-HAN-GIAO-DIEN', [(CT, "gioi_thieu: 2000, youtube: 300 };", "gioi_thieu: 1000, youtube: 300 };", 1)], r'✗ D7 '),
  # ── khối Kho (ThongTinKhach.jsx) + SanPham + api ──
  ('BV-KHOI-MON-MOI', [(KH, "      {!sp ? <>", "      {false ? <>", 1)], r'✗ D4a '),
  ('VS-KHOI-MO-SAN', [(KH, "const [mo, setMo] = useState(false);", "const [mo, setMo] = useState(true);", 1)], r'✗ D4c '),
  ('BV-KHOI-QUYEN', [(KH, "chiXem={!duocSua}", "chiXem={false}", 1)], r'✗ D4d '),
  ('BV-ONXONG-KHOI', [(KH, "onXong={(tt) => setMon({ ...mon, ...tt })}", "onXong={() => {}}", 1)], r'✗ D4f '),   # soát lần 1
  ('BV-ONXONG-TRUONG', [(F, ", gioi_thieu: kq.gioi_thieu, youtube: kq.youtube });", " });", 1)], r'✗ D2e '),   # soát lần 1
  ('VS-KHOI-FORM-RONG', [(KH, "catch (e) { setMo(false); baoLoiTu", "catch (e) { setMon({ name: sp.name }); baoLoiTu", 1)], r'✗ D4e '),
  ('BV-SANPHAM-KHOI', [(SP, "      <ThongTinKhach sp={sp} duocSua={duocSua} />\n", "", 1)], r'✗ D5 '),
  ('BV-API-DOC', [(API, "thongTin: (id) => api.get(`/products/${id}/thong-tin`)", "thongTin: (id) => api.get(`/products/thong-tin/${id}`)", 1)], r'✗ D8 '),
  # ── trang Giá bán ──
  ('BV-NHOMGIA-FORM', [(NG, "import { khoaMon,", "import { FormThongTinMon } from '../../components/ThongTinMon';\nimport { khoaMon,", 1)], r'✗ D6 '),
  ('BV-NHOMGIA-CHI-DUONG', [(NG, "Thông tin cho khách sửa ở Kho › Thiết lập › Món & công thức › &lt;món&gt;.", "Thông tin cho khách: xem ở Kho.", 1)], r'✗ D6b '),
]


def ban_sao(thay):
  """Chép server/ + client/src/ ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_ttm1_')
  shutil.copytree(os.path.join(GOC, 'server'), os.path.join(tmp, 'server'), ignore=shutil.ignore_patterns('node_modules'))
  shutil.copytree(os.path.join(GOC, 'client', 'src'), os.path.join(tmp, 'client', 'src'))
  shutil.copy(os.path.join(GOC, 'HOP_DONG_API_KH.md'), os.path.join(tmp, 'HOP_DONG_API_KH.md'))   # bài đọc hợp đồng ở <máy chủ>/../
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
  tmp = tempfile.mkdtemp(prefix='dotbien_ttm1_cay_')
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
    toi = len(dong) if '--het' in sys.argv else 8   # --het: in mọi dòng ✗ (đối chiếu từng ca đỏ)
    for l in dong[:toi]: print('   ' + l[:200])
    if len(dong) > toi: print(f'   … (+{len(dong) - toi} dòng)')
    tong = [l.strip() for l in ra.splitlines() if 'đạt ·' in l]
    print('   TỔNG: ' + (tong[-1] if tong else 'không có dòng tổng'))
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
  for bai in sorted({(d[3] if len(d) > 3 else BAI) for d in ds}):
    ok, dong = doi_chung(bai)
    print(f'ĐỐI CHỨNG {bai} (bản chưa đột biến): {"XANH" if ok else "ĐỎ"} · {dong}')
    if not ok:
      sys.exit('đối chứng đỏ — không chạy đột biến (K3)')
  with ThreadPoolExecutor(max_workers=4) as ex:
    kq = list(ex.map(lambda d: chay(*d), ds))
  for ten, tt, ghi in kq: print(f'{tt:5} {ten} — {ghi}')
  dem = {t: sum(1 for _, x, _ in kq if x == t) for t in ('BẮT', 'SỐNG', 'HỎNG', 'LẠC')}
  print(f"TỔNG: {len(kq)} đột biến · BẮT {dem['BẮT']} · SỐNG {dem['SỐNG']} · HỎNG {dem['HỎNG']} · LẠC {dem['LẠC']}")
  sys.exit(0 if dem['BẮT'] == len(kq) else 1)
