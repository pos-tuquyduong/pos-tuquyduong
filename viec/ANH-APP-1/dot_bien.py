#!/usr/bin/env python3
"""ANH-APP-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/ANH-APP-1/dot_bien.py [tên...]             (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/ANH-APP-1/dot_bien.py --liet-ke             (chỉ in danh sách)
    python3 viec/ANH-APP-1/dot_bien.py --cay-goc <sha>       (bằng chứng ĐỎ như cổng A11: cả cây commit sha + bài thử hiện tại; --bai <file> chỉ một bài)
    python3 viec/ANH-APP-1/dot_bien.py --so-ca <sha>         (in "SỐ CA <bài>: <N>" của mọi bài đổi, chạy trên cây hiện tại)

Khuôn viec/ANH-THE-1/dot_bien.py (phần chạy chép nguyên): chép server/ và client/src/ ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink),
thay chuỗi (mỗi chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy `node cong_cu/thu_ANHAPP1.js --may-chu <bản sao>/server`.
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG. Không đụng server/ thật, data/, Turso.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
BAI = 'cong_cu/thu_ANHAPP1.js'
U, MG, BK, KH, DQ = 'server/utils/anhThe.js', 'server/nang_cap/074_anh_the_them.js', 'server/routes/backup.js', 'server/routes/kh/index.js', 'server/utils/doiQua.js'
P, RW = 'server/routes/products.js', 'server/routes/rewards.js'
AM, API, BH, ST = 'client/src/pages/BanHang/AnhMon.jsx', 'client/src/utils/api.js', 'client/src/pages/BanHang/BanHangMoi.jsx', 'client/src/pages/Settings.jsx'
CGN, CHT, KDM = 'client/src/pages/CaiDat/GoiNap.jsx', 'client/src/pages/CaiDat/HangThe.jsx', 'client/src/pages/Kho/DanhSachMon.jsx'
PUT_QUA = "is_active=?, con=COALESCE(?, con), updated_at=? WHERE id=?`,\n      [name, cost, type, value, maxD, days, active, con, getNow(), req.params.id],\n    );"

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── Máy chủ · utils/anhThe.js (loại o / qua, bảng 074) ──
  ('VS-O-BANG-071', [(U, "o: { goc: '/api/pos/products/o', tien: '/o', bang: BANG_THEM,", "o: { goc: '/api/pos/products/o', tien: '/o',", 1)], r'✗ B2a '),
  ('VS-QUA-BANG-071', [(U, "qua: { goc: '/api/pos/rewards', tien: '', bang: BANG_THEM,", "qua: { goc: '/api/pos/rewards', tien: '',", 1)], r'✗ B3a '),
  ('VS-O-KHOA-KE-THUA', [(U, "Object.hasOwn(O_CO_DINH, p)", "p in O_CO_DINH", 1)], r'✗ B2g '),
  ('VS-O-SAI-SO', [(U, "{ tat_ca: 1, nap: 2, the: 3 }", "{ tat_ca: 1, nap: 3, the: 2 }", 1)], r'✗ B2a nap'),
  ('VS-KEM-ANH-BANG-071', [(U, "`SELECT ma, phien_ban FROM ${bang(loai)} WHERE loai = ?`", "'SELECT ma, phien_ban FROM pos_anh_the WHERE loai = ?'", 1)], r'✗ B2j '),
  ('VS-XOA-THEO-MA-BANG-071', [(U, "tx.run(`DELETE FROM ${bang(loai)} WHERE loai = ? AND ma = ?`", "tx.run('DELETE FROM pos_anh_the WHERE loai = ? AND ma = ?'", 1)], r'✗ B3g '),
  ('BV-ANH-O-CO-DINH', [(U, "return Object.fromEntries(ds.map((x) => [x.ma, x.anh]));", "return {};", 1)], r'✗ B2j '),
  # ── Máy chủ · products.js / rewards.js ──
  ('BV-O-GAN', [(P, "anhThe.gan(router, 'o', { db: { queryOne, run }, loiGhi });", "", 1)], r'✗ B2a '),
  ('BV-NHOM-O-CO-DINH', [(P, "      o_co_dinh: oCoDinh });", "      bo_vá: 0 });", 1)], r'✗ B2j '),
  ('BV-QUA-GAN', [(RW, "anhThe.gan(router, 'qua', { db: { queryOne, run }, loiGhi });", "", 1)], r'✗ B3a '),
  ('BV-REWARDS-DS-ANH', [(RW, "data: await anhThe.kemAnh({ query }, 'qua', rows)", "data: rows", 1)], r'✗ B3d '),
  ('BV-XOA-QUA-ANH', [(RW, "      await anhThe.xoaTheoMa(tx, 'qua', id);\n", "", 1)], r'✗ B3g '),
  ('VS-XOA-QUA-NGOAI-GD', [(RW, "anhThe.xoaTheoMa(tx, 'qua', id)", "anhThe.xoaTheoMa({ run }, 'qua', id)", 1)], r'✗ B3i '),
  ('BV-XOA-QUA-MA-LA', [(RW, "  if (!/^\\d+$/.test(id)) return res.status(404)", "  if (false) return res.status(404)", 1)], r'✗ B3h2 '),
  ('VS-ANH-CACHE-NGAN', [(U, "'Cache-Control': CACHE_ANH,", "'Cache-Control': 'no-store',", 1)], r'✗ B2b tat_ca'),
  ('BV-HOI-AN-QUA-ANH', [(ST, "?${r.anh ? ` Ảnh của quà cũng bị xoá${r.is_active ? ' — muốn giữ ảnh thì bấm nút \"Đang bật\" (tắt tạm)' : ''}.` : ''}`", "?`", 1)], r'✗ B5p2 '),
  ('VS-HOI-AN-QUA-LUON-NUT', [(ST, "${r.is_active ? ' — muốn giữ ảnh", "${true ? ' — muốn giữ ảnh", 1)], r'✗ B5p2 '),
  ('VS-REWARDS-DS-LO-LOI', [(RW, "    loiMayChu(res, err, 'đọc kho quà');", "    res.status(500).json({ error: err.message });", 1)], r'✗ B3d2 '),
  ('VS-TAT-QUA-CUNG-XOA-ANH', [(RW, PUT_QUA, PUT_QUA + "\n    if (!active) await anhThe.xoaTheoMa({ run }, 'qua', req.params.id);", 1)], r'✗ B3f '),
  # ── Máy chủ · /api/kh + doiQua ──
  ('BV-HANG-ANH', [(KH, ".filter(Boolean), anh: h.anh };", ".filter(Boolean) };", 1)], r'✗ B4g '),
  ('VS-HANG-LOAI-SAI', [(KH, "anhThe.kemAnh({ query }, 'hang', await hangDangBat())", "anhThe.kemAnh({ query }, 'nap', await hangDangBat())", 1)], r'✗ B4g '),
  ('BV-GOINAP-ANH', [(KH, "vao: g.vao_tk, anh: g.anh }", "vao: g.vao_tk }", 1)], r'✗ B4h '),
  ('BV-NHOM-DS', [(KH, "nhom_ds: nhom.filter((g) => coMon.has(g.ma)), ", "", 1)], r'✗ B4a '),
  ('VS-NHOM-DS-MOI-NHOM', [(KH, "nhom.filter((g) => coMon.has(g.ma))", "nhom", 1)], r'✗ B4a '),
  ('VS-NHOM-DS-THU-TU', [(KH, "SELECT id, ma, ten, thu_tu FROM pos_nhom_mon ORDER BY thu_tu, id", "SELECT id, ma, ten, thu_tu FROM pos_nhom_mon ORDER BY id", 1)], r'✗ B4a '),
  ('VS-NHOM-DS-LO-ID', [(KH, ".map((g) => ({ ma: g.ma, ten: g.ten, anh: g.anh, thu_tu: g.thu_tu }))", ".map((g) => ({ ...g }))", 1)], r'✗ B4b '),
  ('BV-MENU-O', [(KH, ", o_co_dinh: oCoDinh });   // ANH-APP-1", " });", 1)], r'✗ B4d '),
  ('BV-QUAN', [(KH, "router.get('/quan', async", "router.get('/quan-cu', async", 1)], r'✗ B4j '),
  ('VS-QUAN-RONG', [(KH, "String(r.value ?? '').trim() || null", "String(r.value ?? '').trim()", 1)], r'✗ B4k '),
  ('VS-QUAN-KHONG-CAT', [(KH, "String(r.value ?? '').trim() || null", "String(r.value ?? '') || null", 1)], r'✗ B4k '),
  ('BV-QUAN-TRAN', [(KH, "    if (!giuLuotMenu(req.ip || '')) return bao(res, 'QUA_NHIEU_LAN');\n    const khoa = Object.values(KHOA_QUAN);", "    const khoa = Object.values(KHOA_QUAN);", 1)], r'✗ B4n '),
  ('BV-QUA-ANH', [(DQ, "data: await kemAnh({ query }, 'qua', qua.map(", "data: await ((a, b, x) => x)({ query }, 'qua', qua.map(", 1)], r'✗ B4i '),
  # ── Bước 074 · sao lưu ──
  ('BV-074-BANG', [(MG, "CREATE TABLE IF NOT EXISTS pos_anh_the_them (", "CREATE TABLE IF NOT EXISTS pos_anh_the_khac (", 1)], r'✗ B1a '),
  ('VS-074-KHOA', [(MG, "PRIMARY KEY (loai, ma)", "PRIMARY KEY (ma)", 1)], r'✗ B1b '),
  ('BV-SAO-LUU-MIEN', [(BK, ", 'pos_anh_the', 'pos_anh_the_them'];", ", 'pos_anh_the'];", 1)], r'✗ B1e '),
  # ── Giao diện ──
  ('VS-NUTTAB-LUON-NULL', [(AM, "{anh && <i className=\"bh-tab-ic\"><AnhTab anh={anh} /></i>}", "{null}", 1)], r'✗ B5b '),
  ('VS-NUTTAB-LUON-O-ANH', [(AM, "${anh ? ' bh-tab-co-ic' : ''}", " bh-tab-co-ic", 1)], r'✗ B5c '),
  ('BV-TAB-TOPPING-ANH', [(BH, "anh={anhNhom[dsRieng[0].category]}", "anh={null}", 1)], r'✗ B5f '),
  ('VS-TAB-TOPPING-MA-CUNG', [(BH, "anh={anhNhom[dsRieng[0].category]}", "anh={anhNhom.topping}", 1)], r'✗ B5f '),
  ('BV-TAB-NAP', [(BH, "anh={anhO.nap}", "anh={null}", 1)], r'✗ B5g '),
  ('BV-TAB-THE', [(BH, "anh={anhO.the}", "anh={null}", 1)], r'✗ B5g '),
  ('BV-TAB-TAT-CA', [(BH, "<AnhTab anh={anhO.tat_ca}><LayoutGrid size={16} /></AnhTab>", "<LayoutGrid size={16} />", 1)], r'✗ B5e '),
  ('BV-SET-ANH-O', [(BH, "setAnhO(r.o_co_dinh || {});", "setAnhO({});", 1)], r'✗ B5i '),
  ('VS-O-CO-DINH-MA-CUNG', [(AM, "setAnh(o[ma] ?? null)", "setAnh(o.nap ?? null)", 1)], r'✗ B5m '),
  ('VS-O-CO-DINH-LOI-TREO', [(AM, "() => setAnh(null)); }, [api, ma]);", "() => {}); }, [api, ma]);", 1)], r'✗ B5n '),
  ('VS-O-CO-DINH-LOAI', [(AM, "<OAnhThe api={api} loai=\"o\" ma={ma}", "<OAnhThe api={api} loai=\"nap\" ma={ma}", 1)], r'✗ B5k '),
  ('BV-GOINAP-O', [(CGN, "      <OAnhCoDinh api={anhTheApi} ma=\"nap\" ten=\"Nạp tiền\" laChu={laChu} />\n", "", 1)], r'✗ B5o GoiNap'),
  ('BV-HANGTHE-O', [(CHT, "      <OAnhCoDinh api={anhTheApi} ma=\"the\" ten=\"Thẻ thành viên\" laChu={user?.role === 'owner'} />\n", "", 1)], r'✗ B5o HangThe'),
  ('BV-KHO-TOPPING-ANH', [(KDM, "web {oAnhNhom}</div>}{/* ANH-APP-1 (A1)", "web </div>}{/* ANH-APP-1 (A1)", 1)], r'✗ B5s Kho › Món & công thức \(owner\)'),
  ('VS-KHO-TOPPING-LOAI-O', [(KDM, "web {oAnhNhom}</div>}{/* ANH-APP-1 (A1)", "web {nhomSua && <OAnhThe api={anhTheApi} loai=\"o\" ma=\"tat_ca\" anh={null} ten={nhomSua.ten} laChu={user?.role === 'owner'} />}</div>}{/* ANH-APP-1 (A1)", 1)], r'✗ B5s Kho › Món & công thức \(owner\)'),
  ('BV-NHAN-O-CO-DINH', [(AM, "      Ảnh ô {ten} — hiện ở thanh nhóm màn Bán hàng và trên web <OAnhThe", "      Ảnh ô \"{ten}\" ở màn Bán hàng: <OAnhThe", 1)], r'✗ B5t '),
  ('VS-NHAN-O-SAI-TEN', [(CGN, "ma=\"nap\" ten=\"Nạp tiền\" laChu", "ma=\"nap\" ten=\"Thẻ thành viên\" laChu", 1)], r'✗ B5o GoiNap\.jsx \(owner\)'),
  ('BV-NHAN-TOPPING', [(KDM, "            Ảnh nhóm {nhomSua.ten} — hiện ở thanh nhóm màn Bán hàng và trên web {oAnhNhom}</div>}", "            {oAnhNhom}</div>}", 1)], r'✗ B5u \(owner\)'),
  ('BV-NHAN-QUA', [(ST, "Ảnh quà (ô tròn trước tên) — khách thấy trong mục Đổi quà trên web</div>", "</div>", 1)], r'✗ B5v '),
  ('VS-NHAN-QUA-TRONG-KHUNG', [(ST, "                <>\n                <div className=\"kho-nho\" style={{ margin: '0 0 0.5rem' }}>Ảnh quà", "                <>\n                <div className=\"table-responsive\">\n                <div className=\"kho-nho\" style={{ margin: '0 0 0.5rem' }}>Ảnh quà", 1), (ST, "đứng NGOÀI khung cuộn ngang của bảng */}\n                <div className=\"table-responsive\">\n", "đứng NGOÀI khung cuộn ngang của bảng */}\n", 1)], r'✗ B5v '),
  ('VS-KHO-O-MOI-NGUOI-SUA', [(KDM, "ten=\"Tất cả\" laChu={user?.role === 'owner'} />", "ten=\"Tất cả\" laChu={true} />", 1)], r'✗ B5o DanhSachMon\.jsx \(manager\)'),
  ('BV-SETTINGS-QUA', [(ST, "<OAnhThe api={anhTheApi} loai=\"qua\"", "<OAnhThe api={anhTheApi} loai=\"nap\"", 1)], r'✗ B5p '),
  ('BV-API-O', [(API, "  o: (ma) => `/products/o/${ma}/anh`, ", "  ", 1)], r'✗ B5q '),
  ('BV-BIEU-TUONG-QUA', [(AM, ", qua: Gift };", " };", 1)], r'✗ B5r '),
]


def ban_sao(thay):
  """Chép server/ + client/src/ ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_anhapp1_')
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
  tmp = tempfile.mkdtemp(prefix='dotbien_anhapp1_cay_')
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
    if '--in-het' in sys.argv:   # in MỌI dòng ✓ / ✗ / [khối] trên gốc — soát ca xanh trên gốc là ca "phải KHÔNG đổi", và khối nào dừng sớm
      for l in ra.splitlines():
        if '✓' in l or '✗' in l or l.strip().startswith('['): print('   GỐC: ' + l.strip()[:160])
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
