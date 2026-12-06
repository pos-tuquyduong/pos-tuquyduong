#!/usr/bin/env python3
"""XOA-MON-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/XOA-MON-1/dot_bien.py [tên...]             (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/XOA-MON-1/dot_bien.py --liet-ke             (chỉ in danh sách)
    python3 viec/XOA-MON-1/dot_bien.py --cay-goc <sha>       (bằng chứng ĐỎ như cổng A11: cả cây commit sha + bài thử hiện tại; --bai <file> chỉ một bài; --het in mọi dòng ✗)
    python3 viec/XOA-MON-1/dot_bien.py --so-ca <sha>         (in "SỐ CA <bài>: <N>" của mọi bài đổi, chạy trên cây hiện tại)

Khuôn viec/PHA-CHE-GON-1/dot_bien.py: chép server/ và client/src/ ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink), thay chuỗi (mỗi chuỗi phải
khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy `node cong_cu/thu_XOAMON1.js --may-chu <bản sao>/server`.
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG. Không đụng server/ thật, data/, Turso.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
BAI = 'cong_cu/thu_XOAMON1.js'
M, PR, DL, KK, NC = 'server/kho/mon.js', 'server/routes/products.js', 'server/kho/duLieu.js', 'server/kho/kiemKe.js', 'server/nang_cap/066_xoa_mon.js'
X, DS, SP, KC = 'client/src/pages/Kho/XoaMon.jsx', 'client/src/pages/Kho/DanhSachMon.jsx', 'client/src/pages/Kho/SanPham.jsx', 'client/src/pages/Kho/KhoiCongThuc.jsx'
DT = 'server/kho/duongThe.js'

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── A1 bước nâng cấp ──
  ('BV-066-COT', [(NC, "  await themCot('pos_products', 'xoa_boi TEXT');\n", "", 1)], r'✗ A1a'),
  # ── A2 xoá / khôi phục (kho/mon.js) ──
  ('VS-XOA-QUEN-AN', [(M, "SET da_xoa = 1, is_active = 0, xoa_luc", "SET da_xoa = 1, xoa_luc", 1)], r'✗ A(2d|3a)'),
  ('VS-XOA-KHONG-DIEU-KIEN', [(M, "updated_at = ? WHERE id = ? AND COALESCE(da_xoa, 0) = 0',\n    [ai.luc", "updated_at = ? WHERE id = ?',\n    [ai.luc", 1)], r'✗ A2[fp]'),
  ('BV-XOA-KHONG-THAY', [(M, "  if (!p) return huy(LOI_KHONG_THAY);\n  const r = await tx.run('UPDATE pos_products SET da_xoa = 1", "  const r = await tx.run('UPDATE pos_products SET da_xoa = 1", 1)], r'✗ A2g'),
  ('BV-GO-TOPPING', [(M, "  await goTopping(tx, await monDungTopping(tx, id), id);\n", "", 1)], r'✗ A2j'),
  ('BV-NHAT-KY-XOA', [(M, "  await ghiNhatKyXoa(tx, p, '0', '1', ai);\n", "", 1)], r'✗ A2e'),
  ('BV-CHAN-SUA-DA-XOA', [(M, "  if (daXoa(cu)) return huy(LOI_DA_XOA);", "", 1)], r'✗ A2[lm]'),
  ('BV-CHAN-LUU-DA-XOA', [(M, "    if (daXoa(c)) return huy(LOI_DA_XOA);", "", 1)], r'✗ A2n'),
  ('VS-VI-TU-DA-XOA', [(M, "const daXoa = (p) => Number(p?.da_xoa) === 1;", "const daXoa = (p) => p?.da_xoa === '1';", 1)], r'✗ A2[lmn]'),
  ('VS-KHOI-PHUC-BAT-BAN', [(M, "SET da_xoa = 0, xoa_luc = NULL", "SET da_xoa = 0, is_active = 1, xoa_luc = NULL", 1)], r'✗ A2[rs]'),
  ('BV-TEN-TRUNG-KP', [(M, "  if (await tenTrung(tx, p.name, id)) return huy(", "  if (false) return huy(", 1)], r'✗ A2q'),
  ('BV-NHAT-KY-KP', [(M, "  if (r.changes) await ghiNhatKyXoa(tx, p, '1', '0', ai);\n", "", 1)], r'✗ A2t'),
  ('VS-SO-DON-DEM-DONG', [(M, "COUNT(DISTINCT order_id)", "COUNT(order_id)", 1)], r'✗ A2a'),
  ('BV-THANH-PHAN-LOC-DA-XOA', [(M, "WHERE c.thanh_phan_id = ? AND COALESCE(p.da_xoa, 0) = 0 ORDER BY", "WHERE c.thanh_phan_id = ? ORDER BY", 1)], r'✗ A2b'),
  # ── A2 / A6 route (routes/products.js) ──
  ('BV-QUYEN-XOA-KP', [(PR, "next('route')), authenticate, checkPermission('manage_settings'), async (req, res) => {\n  try {\n    const kq = await trongGiaoDich((tx) => lam(",
                        "next('route')), authenticate, async (req, res) => {\n  try {\n    const kq = await trongGiaoDich((tx) => lam(", 1)], r'✗ A6[ac]'),
  ('VS-XOA-GOI-KHOI-PHUC', [(PR, "router.post('/:id/xoa', ...viecMon(mon.xoaMon));", "router.post('/:id/xoa', ...viecMon(mon.khoiPhucMon));", 1)], r'✗ A2d'),
  # ── A3 lọc ──
  ('BV-LOC-KHO', [(DL, "ON s.pos_product_id = p.id WHERE COALESCE(p.da_xoa, 0) = 0 ORDER BY p.sort_order", "ON s.pos_product_id = p.id ORDER BY p.sort_order", 1)], r'✗ A3d'),
  ('BV-NGAN-DA-XOA-SV', [(DL, "FROM pos_products WHERE da_xoa = 1 ORDER BY xoa_luc DESC", "FROM pos_products WHERE da_xoa = 2 ORDER BY xoa_luc DESC", 1)], r'✗ A3e'),
  ('BV-LOC-THU-TU', [(PR, "WHERE category = ? AND COALESCE(da_xoa, 0) = 0', [req.params.ma]", "WHERE category = ?', [req.params.ma]", 1)], r'✗ A3h'),
  ('BV-LOC-KIEM-KE', [(KK, "    AND COALESCE(p.da_xoa, 0) = 0 ORDER BY p.sort_order, p.name`);", "    ORDER BY p.sort_order, p.name`);", 1)], r'✗ Q1b'),
  # vòng sửa 1: vế "dòng gửi lên" đi đường RIÊNG không lọc da_xoa (hai vị từ lệch nhau) — danh sách vẫn đúng, chỉ Q1c bắt
  ('VS-KIEM-KE-GUI-LECH', [(KK, "const duoc = new Map((await dsDuocKiem(tx)).map(",
                            "const duoc = new Map([...(await dsDuocKiem(tx)), ...(await tx.query('SELECT id FROM pos_products WHERE da_xoa = 1')).map((p) => ({ san_pham_id: Number(p.id) }))].map(", 1)], r'✗ Q1c'),
  # vòng sửa 1: đếm đơn chỉ khi ?xoa=1 (hộp hỏi), không mỗi lần mở màn sửa món
  ('VS-DEM-MOI-LAN', [(M, "...(xoa && { so_don:", "...(true && { so_don:", 1)], r'✗ A2w'),
  ('BV-XOA-QUERY-SV', [(DT, "req.query.xoa === '1'", "false", 1)], r'✗ A2[abc]'),
  # vòng sửa 1: nhóm gốc không mời Xoá nhóm
  # vòng sửa 1 (soát lần 1): lưu "món được thêm" của topping bỏ qua món đã xoá
  ('BV-DUOC-THEM-LOC-DA-XOA', [(M, "const mon = tat.filter((p) => !daXoa(p));", "const mon = tat;", 1)], r'✗ A0d'),
  # vòng sửa 2 (soát lần 2): màn cũ gửi id vừa xoá → bỏ qua; lời hỏi gỡ topping chỉ đếm món chưa xoá
  ('BV-BO-QUA-ID-DA-XOA', [(M, "  ds = ds.filter((x) => !boQua.has(x));\n", "", 1)], r'✗ A0e'),
  ('VS-HOI-DEM-CA-DA-XOA', [(M, "const hoi = dung.filter((p) => !daXoa(p));", "const hoi = dung;", 1)], r'✗ A0[fg]'),
  ('BV-DA-XOA-COT-TOPPING', [(M, "topping_cho_mon, da_xoa FROM pos_products WHERE topping_cho_mon IS NOT NULL", "topping_cho_mon FROM pos_products WHERE topping_cho_mon IS NOT NULL", 1)], r'✗ A0[fg]'),
  ('BV-NHOM-GOC-SV', [(DL, ", goc: MA_NHOM_GOC.includes(g.ma)", "", 1)], r'✗ A3j'),
  # ── A4 xoá nhóm ──
  ('BV-QUYEN-KEM-MON', [(PR, "router.delete('/nhom/:ma', authenticate, checkPermission('manage_settings'), async", "router.delete('/nhom/:ma', authenticate, async", 1)], r'✗ A6d'),
  ('BV-KEM-MON', [(PR, "if (req.query.kem_mon === '1') {", "if (false) {", 1)], r'✗ A4b'),
  ('VS-NHOM-DEM-CA-DA-XOA', [(PR, "(SELECT 1 FROM pos_products WHERE category = ? AND COALESCE(da_xoa, 0) = 0)', [ma, ma]", "(SELECT 1 FROM pos_products WHERE category = ?)', [ma, ma]", 1)], r'✗ A4[bd]'),
  ('VS-NHOM-KHONG-DIEU-KIEN', [(PR, "'DELETE FROM pos_nhom_mon WHERE ma = ? AND NOT EXISTS (SELECT 1 FROM pos_products WHERE category = ? AND COALESCE(da_xoa, 0) = 0)', [ma, ma]",
                               "'DELETE FROM pos_nhom_mon WHERE ma = ?', [ma]", 1)], r'✗ A4[ai]'),
  ('VS-KEM-MON-HAI-GIAO-DICH', [(PR, "for (const { id } of await tx.query('SELECT id FROM pos_products WHERE category = ? AND COALESCE(da_xoa, 0) = 0', [ma])) {",
                                "for (const { id } of await query('SELECT id FROM pos_products WHERE category = ? AND COALESCE(da_xoa, 0) = 0', [ma])) {", 1),
                               (PR, "const x = await mon.xoaMon(tx, Number(id), ai);", "const x = await trongGiaoDich((t2) => mon.xoaMon(t2, Number(id), ai));", 1)], r'✗ A4[hi]'),
  # ── A5 giao diện ──
  ('BV-XOA-QUERY-UI', [(X, "trang-thai?xoa=1`)", "trang-thai`)", 1)], r'✗ A5b'),
  ('BV-NHOM-GOC-UI', [(DS, " && !nhomSua?.goc", "", 1)], r'✗ A5s'),
  ('VS-XOA-MON-KHONG-HOI', [(X, "onClick={mo}>Xoá món", "onClick={xoa}>Xoá món", 1)], r'✗ A5[bc]'),
  ('BV-SO-DON-UI', [(X, "{hoi.so_don} đơn cũ", "đơn cũ", 1)], r'✗ A5[be]'),
  ('BV-THANH-PHAN-UI', [(X, "{hoi.thanh_phan_cua?.length > 0 && ", "{false && ", 1)], r'✗ A5b'),
  ('VS-XOA-GOI-SAI', [(X, "api.post(`/products/${sp.id}/xoa`, {})", "api.post(`/products/${sp.id}/khoi-phuc`, {})", 1)], r'✗ A5d'),
  ('BV-NGAN-RONG', [(X, "if (!ds?.length) return null;", "if (ds) return null;", 1)], r'✗ A5[gh]'),
  ('VS-KHOI-PHUC-UI-SAI', [(X, "api.post(`/products/${p.id}/khoi-phuc`, {})", "api.post(`/products/${p.id}/xoa`, {})", 1)], r'✗ A5h'),
  ('VS-NHOM-CON-MO', [(DS, "disabled={dang} onClick={() => setNhap({ ...nhap, xoa: true })}>Xoá nhóm", "disabled={dang || con > 0} onClick={() => setNhap({ ...nhap, xoa: true })}>Xoá nhóm", 1)], r'✗ A5k'),
  ('BV-KEM-MON-UI', [(DS, "`/products/nhom/${nhap.ma}?kem_mon=1`", "`/products/nhom/${nhap.ma}`", 1)], r'✗ A5m'),
  ('BV-NHOM-TEN-MON', [(DS, ": {monNhom(dl, nhap.ma).map((p) => p.name).join(', ')}", "", 1)], r'✗ A5l'),
  ('BV-NGAN-DS', [(DS, "      {quanLy && duocSua && <MonDaXoa ds={dl.da_xoa} tai={tai} />}\n", "", 1)], r'✗ A5[jr]'),
  ('BV-TEN-DA-XOA', [(KC, " ?? (daXoaTheo.has(Number(d.id)) ? `${daXoaTheo.get(Number(d.id))} (đã xoá)` : '')", "", 1)], r'✗ A5o'),
  ('BV-NUT-XOA-SP', [(SP, "      {sp && duocXoa && <XoaMon sp={sp} xong={async () => { await tai(); dong(); }} />}\n", "", 1)], r'✗ A5p'),
  ('BV-MON-DA-XOA-PROP', [(SP, " monDaXoa={dl.da_xoa}", "", 1)], r'✗ A5q'),
]


def ban_sao(thay):
  """Chép server/ + client/src/ ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_xoamon1_')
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
    if r.returncode == 2 or 'BÀI SẬP' in ra:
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
  tmp = tempfile.mkdtemp(prefix='dotbien_xoamon1_cay_')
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
    toi = len(dong) if '--het' in sys.argv else 8   # --het: in MỌI dòng ✗ / sập (đếm nhóm ca sập cho bằng chứng — K1)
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
