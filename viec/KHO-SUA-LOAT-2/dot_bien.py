#!/usr/bin/env python3
"""KHO-SUA-LOAT-2 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/KHO-SUA-LOAT-2/dot_bien.py [tên...]             (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/KHO-SUA-LOAT-2/dot_bien.py --liet-ke             (chỉ in danh sách)
    python3 viec/KHO-SUA-LOAT-2/dot_bien.py --cay-goc <sha>       (bằng chứng ĐỎ như cổng A11: cả cây commit sha + bài thử hiện tại; --bai <file> chỉ một bài)
    python3 viec/KHO-SUA-LOAT-2/dot_bien.py --so-ca <sha>         (in "SỐ CA <bài>: <N>" của mọi bài đổi, chạy trên cây hiện tại)

Máy chạy chép NGUYÊN từ viec/KHO-SUA-LOAT-1/dot_bien.py: chép server/ và client/src/ ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink),
thay chuỗi (mỗi chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy `node cong_cu/thu_KHOSUALOAT2.js --may-chu <bản sao>/server`.
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG. Không đụng server/ thật, data/, Turso.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
BAI = 'cong_cu/thu_KHOSUALOAT2.js'
K, D, G = 'server/kho/kiemKe.js', 'server/kho/duong.js', 'server/kho/ghiNguyenLieu.js'
CH, SL, NL = 'client/src/pages/Kho/chung.js', 'client/src/pages/Kho/SuaLoat.jsx', 'client/src/pages/Kho/NguyenLieu.jsx'

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── A2 / A4 · đường PUT /nguyen-lieu ──
  ('BV-CHINH-LOAT', [(D, "  if (b.chinh_ton == null) return", "  if (true) return", 1)], r'✗ T1 '),
  ('BV-QUYEN', [(D, "  if (!(await duocChinhTay(tx, req))) return CHUA_CHO_CHINH_TAY;\n  const ld", "  const ld", 1)], r'✗ T15 '),
  ('BV-THIEU-LY-DO', [(D, "  if (ld.loi) return ld;\n", "", 1)], r'✗ T18 '),
  ('VS-LY-DO-CHEP', [(D, "const ld = ghiNguyenLieu.kiemLyDo(b.ly_do);", "const ld = ghiNguyenLieu.kiemLyDo(String(b.ly_do ?? ''));", 1)], r'✗ T27 '),
  ('VS-LY-DO-DAI', [(G, "if ([...lyDo].length > LY_DO_TOI_DA)", "if ([...lyDo].length > LY_DO_TOI_DA + 1)", 1)], r'✗ T18b '),
  ('VS-BO-LOI-SUA', [(D, "  return s.loi ? s : { ...s, ...t };", "  return { ...t };", 1)], r'✗ T3 '),
  ('VS-SUA-KHONG-MANG', [(D, " || (Array.isArray(b.thay_doi) && !b.thay_doi.length)) return t;", ") return t;", 1)], r'✗ T23 '),
  ('VS-THAY-DOI-SAI-DANG', [(D, "b.thay_doi == null || (Array.isArray(b.thay_doi) && !b.thay_doi.length)", "!Array.isArray(b.thay_doi) || !b.thay_doi.length", 1)], r'✗ T28 '),
  ('VS-KHONG-GOI-SUA', [(D, "if (t.loi || t.da_co || b.thay_doi == null || (Array.isArray(b.thay_doi) && !b.thay_doi.length)) return t;", "return t;", 1)], r'✗ T1 '),
  # ── A3 / A5 · kiemKe.chinhTayLoat ──
  ('BV-TON-DOI', [(K, "    if (g.loi) return coId(g, d.m.nguyen_lieu_id);", "    if (0) return coId(g, d.m.nguyen_lieu_id);", 1)], r'✗ T11 '),
  ('VS-GOC-GIO-LUU', [(K, "    const g = await gocCua(tx, d.m, mc.moc, mocLuc);\n    if (g.loi) return coId(", "    const g = await gocCua(tx, d.m, mc.moc, luc);\n    if (g.loi) return coId(", 1)], r'✗ T11 '),
  ('VS-ID-409', [(K, "    if (g.loi) return coId(g, d.m.nguyen_lieu_id);", "    if (g.loi) return g;", 1)], r'✗ T11 '),
  ('VS-CHEP-CHENH', [(K, "dc: d.thuc - g.goc });", "dc: d.thuc - await tongDong(tx, d.m, \"AND p.trang_thai <> 'cho_duyet'\") });", 1)], r'✗ T20 '),
  ('BV-MA-GUI', [(K, "    if (c && c.che_do === 'chinhtay' && c.nguoi === nguoi) return { phieu_id: c.phieu_id == null ? null : Number(c.phieu_id), da_co: true };\n", "", 1)], r'✗ T13 '),
  ('VS-MA-GUI-PHIEU', [(K, " || await tx.queryOne('SELECT 1 FROM kho_phieu WHERE ma_gui = ?', [maGui])", "", 1)], r'✗ T24 '),
  ('VS-KHONG-DOI', [(K, "  const doi = ds.filter((d) => Math.abs(d.dc) > tinh.SAI_SO);\n  let phieuId = null;\n  if (doi.length) {\n    const r = await ghiKK(tx, doi.map((d) => ({ m: d.m, dc: d.dc, ghiChu: lyDo }))",
    "  const doi = ds.filter(() => true);\n  let phieuId = null;\n  if (doi.length) {\n    const r = await ghiKK(tx, doi.map((d) => ({ m: d.m, dc: d.dc, ghiChu: lyDo }))", 1)], r'✗ T(8|8b|8c|9) '),
  ('BV-HIEN-AM', [(K, "    if (g.hien + d.dc < -tinh.SAI_SO) return coId(", "    if (0) return coId(", 1)], r'✗ T25 '),
  ('BV-CHE-DO', [(K, "if (c && c.che_do === 'chinhtay' && c.nguoi === nguoi)", "if (c && c.nguoi === nguoi)", 1)], r'✗ T26 '),
  ('VS-CHAN-NGUNG-DUNG', [(K, "const co = await tx.queryOne('SELECT ten FROM kho_nguyen_lieu WHERE id = ?', [id]);",
    "const co = await tx.queryOne('SELECT ten FROM kho_nguyen_lieu WHERE id = ? AND dang_dung = 1', [id]);", 1)], r'✗ K5e '),
  ('BV-DONG-TRUNG', [(K, " || ds.some((x) => x.m.nguyen_lieu_id === id)", "", 1)], r'✗ T21 '),
  ('VS-SO-AM', [(K, "if (thuc === undefined || !Number.isFinite(thuc) || thuc < 0) return coId(loi(400, 'KHO_SO_AM'", "if (thuc === undefined || !Number.isFinite(thuc)) return coId(loi(400, 'KHO_SO_AM'", 1)], r'✗ T2 '),
  # ── A1 · màn ──
  ('BV-O-GO', [(SL, "{duocTon ? <td>", "{false ? <td>", 1)], r'✗ V1a '),
  ('VS-O-GO-KHONG-QUYEN', [(SL, "  const duocTon = !!kiem.duoc_chinh_tay;", "  const duocTon = true;", 1)], r'✗ V1b '),
  ('BV-MAY-GHI', [(SL, "const mayCua = (n) => mayGhi(kiem, {", "const mayCua = (n) => mayGhi({}, {", 1)], r'✗ V2 '),
  ('VS-DA-DOI-CHU', [(CH, "&& !(Math.abs(Number(go) - Number(may)) <= 1e-9);", "&& String(go) !== String(may);", 1)], r'✗ V3 '),
  ('BV-THAN-TON', [(CH, "(chinhTon.length\n  ?", "(false\n  ?", 1)], r'✗ V5 '),
  ('BV-TAI-LAI', [(SL, "const TAI_LAI = ['DA_CO_NGUOI_SUA', 'KHO_TON_DOI', 'KHO_DA_KIEM', 'KHO_MOC_SAI'];", "const TAI_LAI = ['DA_CO_NGUOI_SUA'];", 1)], r'✗ V6 '),
  ('VS-MA-GUI-CHI-TON', [(SL, "useMemo(maGuiMoi, [sua, tonGo])", "useMemo(maGuiMoi, [tonGo])", 1)], r'✗ V8b '),
  ('BV-MA-GUI-CO-DINH', [(SL, "useMemo(maGuiMoi, [sua, tonGo])", "useMemo(maGuiMoi, [])", 1)], r'✗ V8b '),
  ('VS-MA-GUI-LUON-MOI', [(SL, "useMemo(maGuiMoi, [sua, tonGo])", "useMemo(maGuiMoi, [sua, tonGo, Math.random()])", 1)], r'✗ V8a '),
  # ── B1 · chọn tất cả ──
  ('VS-CHON-AN', [(CH, "for (const x of dsHien) if (het) t.delete(x.id); else t.add(x.id);", "if (het) t.clear(); else for (const x of dsHien) t.add(x.id);", 1)], r'✗ B1c '),
  ('BV-MOT-PHAN', [(CH, "return n && n === dsHien.length ? 'het' : n ? 'mot_phan' : 'khong';", "return n && n === dsHien.length ? 'het' : 'khong';", 1)], r'✗ B1a '),
  ('BV-O-CHON-TAT-CA', [(SL, "aria-label=\"Chọn tất cả dòng đang hiện\"", "aria-label=\"Chọn\"", 1)], r'✗ V7 '),
  ('VS-CHON-AN-MAN', [(SL, "onChange={() => setChon((s) => chonTatCa(ds, s))}", "onChange={() => setChon((s) => chonTatCa(dl.nguyen_lieu, s))}", 1)], r'✗ V9a '),
  ('VS-TC-AN-MAN', [(SL, "const tc = trangThaiChon(ds, chon);", "const tc = trangThaiChon(dl.nguyen_lieu, chon);", 1)], r'✗ V9a '),
  ('BV-ARIA-MIXED', [(SL, "aria-checked={tc === 'mot_phan' ? 'mixed' : tc === 'het'}", "aria-checked={tc === 'het'}", 1)], r'✗ V9b '),
  ('BV-INDET', [(SL, "if (el) el.indeterminate = tc === 'mot_phan';", "if (el) el.indeterminate = false;", 1)], r'✗ V9b '),
  ('VS-DV-LUU', [(SL, "...dongSo(t, d.go, dvMacDinh(t.don_vi_chon), 'thuc')", "...dongSo(t, d.go, t.don_vi_luu, 'thuc')", 1)], r'✗ V10 '),
  # ── C1 · sắp theo tên ──
  ('VS-ZA', [(CH, "(chieu === 'za' ? -1 : 1) * theoTen(a, b)", "theoTen(a, b)", 1)], r'✗ C1a '),
  ('BV-MUI-TEN', [(SL, "{`Tên${tenChieu === 'az' ? ' ▲' : tenChieu === 'za' ? ' ▼' : ''}`}", "Tên", 1)], r'✗ C1b '),
  ('VS-BAM-TEN', [(NL, "=== 'az' ? 'za' : 'az'));", "=== 'az' ? 'az' : 'az'));", 1)], r'✗ C1c '),
  ('BV-SAP-TEN', [(NL, "return suaLoat && tenChieu ? sapTheoTen", "return false && tenChieu ? sapTheoTen", 1)], r'✗ C1c '),
  ('VS-KIEM-MOC', [(NL, "ton_kiem: t.ton_kiem, moc: t.moc, moc_luc: t.moc_luc });", "ton_kiem: t.ton_kiem });", 1)], r'✗ V11 '),
  ('BV-KIEM-PROP', [(NL, "ton={ton} kiem={kiem} tenChieu", "ton={ton} tenChieu", 1)], r'✗ V11 '),
  ('VS-KIEM-TON', [(NL, "ton_kiem: t.ton_kiem, moc:", "ton_kiem: [], moc:", 1)], r'✗ V11 '),
  ('BV-TEN-THOAT', [(NL, "setSuaLoat(false); setTenChieu(null); }}", "setSuaLoat(false); }}", 1)], r'✗ V8c '),
  ('BV-BO-MUI-TEN', [(NL, "ghiSapXep(KHOA_SAP_XEP, v); setTenChieu(null); };", "ghiSapXep(KHOA_SAP_XEP, v); };", 1)], r'✗ C1c '),
]

def ban_sao(thay):
  """Chép server/ + client/src/ ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_khosualoat2_')
  shutil.copytree(os.path.join(GOC, 'server'), os.path.join(tmp, 'server'), ignore=shutil.ignore_patterns('node_modules'))
  shutil.copytree(os.path.join(GOC, 'client', 'src'), os.path.join(tmp, 'client', 'src'))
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
    if r.returncode == 2 or 'Bài thử sập' in ra:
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
  tmp = tempfile.mkdtemp(prefix='dotbien_khosualoat2_cay_')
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
