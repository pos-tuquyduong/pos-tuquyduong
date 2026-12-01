#!/usr/bin/env python3
"""KHO-THE-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/KHO-THE-1/dot_bien.py [tên...]             (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/KHO-THE-1/dot_bien.py --liet-ke             (chỉ in danh sách)
    python3 viec/KHO-THE-1/dot_bien.py --cay-goc <sha>       (bằng chứng ĐỎ như cổng A11: cả cây commit sha + bài thử hiện tại; --bai <file> chỉ một bài)
    python3 viec/KHO-THE-1/dot_bien.py --so-ca <sha>         (in "SỐ CA <bài>: <N>" của mọi bài đổi, chạy trên cây hiện tại)

Khuôn viec/HAO-HUT-1/dot_bien.py: chép server/ và client/src/ ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink), thay chuỗi (mỗi
chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy `node cong_cu/thu_KHOTHE1.js --may-chu <bản sao>/server`.
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập (thoát 2 / "Bài thử sập") hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG.
Không đụng server/ thật, data/, Turso.
Đổi tên so với kế hoạch: VS-HAN-THEO-MAY → VS-HAN-BO-NGAY (đồng hồ giả của bài là một mốc — lệch múi giờ chỉ lộ gần nửa đêm, không dựng được đỏ tất định;
thay bằng "bỏ số ngày hạn màn gửi"); VS-ANH-DOC-TRUOC-QUYEN có ca riêng T20c2 (nhân viên gửi ảnh quá cỡ → phải 403, không 413).
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
BAI = 'cong_cu/thu_KHOTHE1.js'
T, Q, NH, G = 'server/kho/tinh.js', 'server/kho/quyCach.js', 'server/kho/nhapHang.js', 'server/kho/ghiNguyenLieu.js'
D, L, A, DT, M = 'server/kho/duong.js', 'server/kho/loNguyenLieu.js', 'server/kho/anhNguyenLieu.js', 'server/kho/duongThe.js', 'server/kho/mon.js'
CH = 'client/src/pages/Kho/chung.js'
TN, CDV = 'client/src/pages/Kho/TheNguyenLieu.jsx', 'client/src/pages/Kho/ChonDonVi.jsx'

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── F3 (phiếu) ──
  ('VS-TIN-GIA-MAN', [(Q, "if (!coDonViGia(d)) return { gia: d?.don_gia };", "if (!coDonViGia(d) || d.don_gia != null) return { gia: d?.don_gia };", 1)], r'✗ T8a '),
  ('VS-GIA-KHONG-QUY-KG', [(T, "return Math.round(Number(gia) / he / LAM_TRON_GIA) * LAM_TRON_GIA;", "return Math.round(Number(gia) / LAM_TRON_GIA) * LAM_TRON_GIA;", 1)], r'✗ T8a '),
  ('VS-HAI-GIAO-DICH', [(G, "  if (r.loi) return r;\n  await viec.sauTaoPhieu", "  if (r.loi) return { id };\n  await viec.sauTaoPhieu", 1)], r'✗ T3 '),
  ('VS-SO-LO-TOAN-KHO', [(L, "dem.set(nl, (dem.get(nl) || 0) + 1); so.set(g, dem.get(nl));", "dem.set(0, (dem.get(0) || 0) + 1); so.set(g, dem.get(0));", 1)], r'✗ T18a '),
  ('VS-QUY-CACH-TRUNG', [(T, "![nl.don_vi_luu, nl.don_vi_hien, ...daCo].some(", "![nl.don_vi_luu, nl.don_vi_hien].some(", 1)], r'✗ T12d '),
  ('VS-TRANG-THAI-RIENG', [(M, "return { ban_duoc: !!dong && dong.sellable === true,", "return { ban_duoc: Number(p.is_active) === 1 && typeof p.price === 'number' && p.price > 0,", 1)], r'✗ T15b '),
  ('BV-QUYEN-CONG-THUC', [(M, "if (coCongThuc && vaiTro !== 'owner') return loi(403,", "if (false) return loi(403,", 1)], r'✗ T14b '),
  # ── A1 ──
  ('BV-MA-GUI-A1', [(G, "  if (cu) return cu;\n", "", 1)], r'✗ T1g '),
  ('BV-GIA-NHAP-LO-MOI', [(NH, "  await loNguyenLieu.capNhatGiaHan(tx, ds.map((d) => Number(d.nguyen_lieu_id)));\n", "", 1)], r'✗ T1f '),
  ('VS-HAN-BO-NGAY', [(NH, "duLieu.hanLo(lucLo, d.hanNgay ?? han.get(d.nguyen_lieu_id)?.han_ngay)", "duLieu.hanLo(lucLo, han.get(d.nguyen_lieu_id)?.han_ngay)", 1)], r'✗ T1c '),
  # ── A3 / A6 ──
  ('VS-PUT-GHI-DE', [(G, "'ton_toi_thieu', 'han_ngay']) if (k in b) c[k] = soHoacNull(b[k]);", "'ton_toi_thieu', 'han_ngay']) c[k] = soHoacNull(b[k]);", 1)], r'✗ T5 '),
  ('BV-DON-VI-DA-DUNG', [(G, "if (doiDonVi && await daDung(tx, id)) {", "if (false) {", 1)], r'✗ T6b '),
  ('BV-DIEN-BIEN-NHOM', [(G, "  if (doiNhom) {\n    await viec.ghiDienBien(", "  if (false) {\n    await viec.ghiDienBien(", 1)], r'✗ T10a '),
  ('VS-CHU-Y-SAI', [(G, "chuY: vaiTro !== 'owner'", "chuY: false", 1)], r'✗ T10a '),
  # ── A5 số lô ──
  ('VS-SO-LO-KHONG-KE-THUA', [(L, "      const loCha = theoPhieu.get(`${l.nguyen_lieu_id}:${cha}`)?.[k];\n      if (loCha == null) break;\n      id = loCha;", "      break;", 1)], r'✗ T9b '),
  ('VS-SO-LO-BO-HUY', [(L, "WHERE l.nguyen_lieu_id IS NOT NULL${loc(nlIds)} ORDER BY l.id", "WHERE l.nguyen_lieu_id IS NOT NULL AND COALESCE(p.trang_thai, '') <> 'huy'${loc(nlIds)} ORDER BY l.id", 1)], r'✗ T9[bc] '),
  ('BV-SO-LO-PHIEU', [(D, "  if (p.dong) await loNguyenLieu.ganSoLo(csdl, p.dong);", "", 1)], r'✗ T9g '),
  ('BV-HUY-GIA', [(D, "  if (!r.loi) await capNhatGiaPhieu(tx, Number(req.params.id));", "", 1)], r'✗ T9i '),
  # ── B ──
  ('VS-NCC-CO-DAU', [(G, "const khoa = tinh.tenKhongDau(ten);\n  const r = (await", "const khoa = tinh.chuanHoaTen(ten);\n  const r = (await", 1), (G, ".find((x) => tinh.tenKhongDau(x.ten) === khoa)", ".find((x) => tinh.chuanHoaTen(x.ten) === khoa)", 1)], r'✗ T13a '),
  ('VS-GOI-Y-CHUNG', [(Q, "SELECT DISTINCT don_vi FROM kho_quy_cach ORDER BY don_vi", "SELECT DISTINCT don_vi FROM kho_quy_cach WHERE 0", 1)], r'✗ T12a '),
  # ── D ──
  ('BV-LO-TOM', [(D, "Object.assign(n, { lo: lo.get(Number(n.id)) || [], anh:", "Object.assign(n, { anh:", 1)], r'✗ T18a '),
  ('VS-SAP-XEP-HAN', [(CH, "han: (a, b) => hanGan(a).localeCompare(hanGan(b)) || theoTen(a, b),", "han: (a, b) => String(a.lo?.[0]?.han_dung || '9').localeCompare(String(b.lo?.[0]?.han_dung || '9')) || theoTen(a, b),", 1)], r'✗ T19a '),
  # ── C4 ──
  ('VS-ANH-GUI-LAI-MON', [(CH, "  } catch (loiAnh) { return { id: r.id, loiAnh }; }", "  } catch (loiAnh) { const r2 = await api.post('/kho/mon', than); return { id: r2.id, loiAnh }; }", 1)], r'✗ T17b '),
  # ── E1 ──
  ('BV-ANH-BYTE', [(A, "const kieu = Buffer.isBuffer(buf) ? loaiAnh(buf) : null;", "const kieu = Buffer.isBuffer(buf) ? (loaiAnh(buf) || 'image/jpeg') : null;", 1)], r'✗ T20b '),
  ('VS-ANH-DOC-TRUOC-QUYEN', [(DT, "router.put('/nguyen-lieu/:id/anh', QUAN_LY, soId,", "router.put('/nguyen-lieu/:id/anh', docThanAnh, QUAN_LY, soId,", 1)], r'✗ T20c2 '),
  ('BV-ANH-QUYEN', [(DT, "router.put('/nguyen-lieu/:id/anh', QUAN_LY, soId,", "router.put('/nguyen-lieu/:id/anh', NHAN_VIEN, soId,", 1)], r'✗ T20c '),
  ('BV-ANH-NV', [(DT, "router.get('/nguyen-lieu/:id/anh', NHAN_VIEN, soId,", "router.get('/nguyen-lieu/:id/anh', QUAN_LY, soId,", 1)], r'✗ T20a '),
  # ── vòng sửa 1 (soát độc lập): đưa ĐÚNG lỗi cũ trở lại ──
  ('VS-CHU-THICH-NUOT', [(CH, "    // KHO-THE-1 C3: món mới mặc định Pha khi có đơn\n    kieu: sp ? sp.kieu ?? 'chua_dinh_luong' : 'pha_tai_cho', han_ngay:",
    "    kieu: sp ? sp.kieu ?? 'chua_dinh_luong' : 'pha_tai_cho',   // KHO-THE-1 C3: món mới mặc định Pha khi có đơn han_ngay:", 1)], r'✗ T16d '),
  ('BV-SUA-GIA', [(D, "  if (!moi.loi && cu.loai === 'PN') await capNhatGiaPhieu(tx, id);", "", 1)], r'✗ T9j '),
  ('BV-GIA-DOI-DV', [(CH, ": String(Math.round((Number(gia) * b.so_luu) / a.so_luu));", ": gia;", 1)], r'✗ T21 '),
  ('BV-DOI-TEN-TRUNG', [(D, "      if (await ghiNguyenLieu.trungKhac(csdl, bang, v[0], Number(req.params.id))) return tenTrung(res);", "", 1)], r'✗ T13d '),
  # ── vòng sửa 2 ──
  ('BV-LUC-LO', [(D, "thayCho: id, lyDo: lyDoCua(req), ep: true, lucLo });", "thayCho: id, lyDo: lyDoCua(req), ep: true });", 1)], r'✗ T9[kl] '),
  ('VS-LUC-LO-KHO', [(NH, "  await ghiKhoNhan(tx, id, lucLo);", "  await ghiKhoNhan(tx, id, luc);", 1)], r'✗ T9[kl] '),
  ('BV-TRUNG-CU', [(G, "  if (ds.some((x) => Number(x.id) === id && tinh.tenKhongDau(x.ten) === khoa)) return false;\n", "", 1)], r'✗ T13f '),
  ('BV-DOI-CHIP-GIA', [(CH, "export const nhapKhiDoiChip = (n, dv) => ({ ...n, dv, gia: '' });", "export const nhapKhiDoiChip = (n, dv) => ({ ...n, dv });", 1)], r'✗ T21b '),
  # ── vòng sửa 4 (soát vòng 3 — chỉ lỗi NHẸ, LUAT §6.5) ──
  ('VS-HAN-THEO-SUA', [(NH, "duLieu.hanLo(lucLo, d.hanNgay ?? han.get(d.nguyen_lieu_id)?.han_ngay)", "duLieu.hanLo(luc, d.hanNgay ?? han.get(d.nguyen_lieu_id)?.han_ngay)", 1)], r'✗ T9m '),
  ('BV-TAO-KHOP-DUNG', [(CH, "!(ds || []).some((n) => khoaTen(n.ten) === khoaTen(ten));", "!(ds || []).some((n) => khoaTen(n.ten).includes(khoaTen(ten)));", 1)], r'✗ T14e '),
  ('BV-CHIP-LAI', [(TN, "    if (c === f.chip) return;   // bấm lại chip đang chọn: không xoá giá, không đổi đơn vị khối nhập\n", "", 1)], r'✗ T21d '),
  ('VS-DS-PUSH', [(CDV, "      onThem({ don_vi: moi.ten,", "      ds.push({ don_vi: moi.ten,", 1)], r'✗ T22 '),
  ('BV-XOA-ANH-NL', [(D, "? (await quyCach.donMoCoi(tx, id), await anhNguyenLieu.donMoCoi(tx, id), true)", "? (await quyCach.donMoCoi(tx, id), true)", 1)], r'✗ T20g '),
]


def ban_sao(thay):
  """Chép server/ + client/src/ ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_khothe1_')
  shutil.copytree(os.path.join(GOC, 'server'), os.path.join(tmp, 'server'), ignore=shutil.ignore_patterns('node_modules'))
  shutil.copytree(os.path.join(GOC, 'client', 'src'), os.path.join(tmp, 'client', 'src'))
  os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules'))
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


def chay(ten, thay, mau):
  tmp, loi = ban_sao(thay)
  try:
    if loi:
      return ten, 'HỎNG', loi
    r = subprocess.run(lenh(tmp), cwd=GOC, capture_output=True, text=True, timeout=300)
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


def doi_chung():
  tmp, _ = ban_sao([])
  try:
    r = subprocess.run(lenh(tmp), cwd=GOC, capture_output=True, text=True, timeout=300)
    ra = sach((r.stdout or '') + (r.stderr or ''))
    m = re.search(r'(\d+) đạt · (\d+) hỏng', ra)
    return r.returncode == 0 and m is not None and m.group(2) == '0', (m.group(0) if m else ra[-200:])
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
  tmp = tempfile.mkdtemp(prefix='dotbien_khothe1_cay_')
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
    print('   XANH TRÊN GỐC: ' + ' · '.join(l.strip()[2:].split(' ')[0] for l in ra.splitlines() if l.strip().startswith('✓')))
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
  ok, dong = doi_chung()
  print(f'ĐỐI CHỨNG (bản chưa đột biến): {"XANH" if ok else "ĐỎ"} · {dong}')
  if not ok:
    sys.exit('đối chứng đỏ — không chạy đột biến (K3)')
  with ThreadPoolExecutor(max_workers=4) as ex:
    kq = list(ex.map(lambda d: chay(*d), ds))
  for ten, tt, ghi in kq: print(f'{tt:5} {ten} — {ghi}')
  dem = {t: sum(1 for _, x, _ in kq if x == t) for t in ('BẮT', 'SỐNG', 'HỎNG', 'LẠC')}
  print(f"TỔNG: {len(kq)} đột biến · BẮT {dem['BẮT']} · SỐNG {dem['SỐNG']} · HỎNG {dem['HỎNG']} · LẠC {dem['LẠC']}")
  sys.exit(0 if dem['BẮT'] == len(kq) else 1)
