#!/usr/bin/env python3
"""KHO-DON-VI-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/KHO-DON-VI-1/dot_bien.py [tên...]             (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/KHO-DON-VI-1/dot_bien.py --liet-ke             (chỉ in danh sách)
    python3 viec/KHO-DON-VI-1/dot_bien.py --cay-goc <sha>       (bằng chứng ĐỎ như cổng A11: cả cây commit sha + bài thử hiện tại; --bai <file> chỉ một bài)
    python3 viec/KHO-DON-VI-1/dot_bien.py --so-ca <sha>         (in "SỐ CA <bài>: <N>" của mọi bài đổi, chạy trên cây hiện tại)

Khuôn viec/KHO-GON-2/dot_bien.py: chép server/ và client/src/ ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink), thay chuỗi (mỗi
chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy `node cong_cu/thu_KHODONVI1.js --may-chu <bản sao>/server`.
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập (thoát 2 / "Bài thử sập") hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG.
Không đụng server/ thật, data/, Turso.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
BAI = 'cong_cu/thu_KHODONVI1.js'
T, Q, R, RQ = 'server/kho/tinh.js', 'server/kho/quyCach.js', 'server/kho/duong.js', 'server/kho/duongQuyCach.js'
NH, PS, KK = 'server/kho/nhapHang.js', 'server/kho/phatSinh.js', 'server/kho/kiemKe.js'
CH, CDV, CSS = 'client/src/pages/Kho/chung.js', 'client/src/pages/Kho/ChonDonVi.jsx', 'client/src/pages/Kho/kho.css'

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── A1: hàm đổi (tinh.js) ──
  ('VS-bo-kiem-loai', [(T, "if (a && b) return a[0] === b[0] ? a[1] / b[1] : null;", "if (a && b) return a[1] / b[1];", 1)], r'✗ T1f '),
  ('VS-nhan-chia-1000', [(T, "g: ['khoi', 0.001]", "g: ['khoi', 1000]", 1)], r'✗ T1e '),
  ('VS-dao-ti-so', [(T, "a[0] === b[0] ? a[1] / b[1] : null", "a[0] === b[0] ? b[1] / a[1] : null", 1)], r'✗ T1e '),
  ('VS-bo-don-vi-hien', [(T, "  if (d === chuanDonVi(nl.don_vi_hien)) return Number(nl.he_so_doi) || 1;\n", "", 1)], r'✗ T2b '),
  ('VS-chon-lap-bi-danh', [(T, "if (!donVi || ra.some((x) => chuanDonVi(x.don_vi) === chuanDonVi(donVi))) return;", "if (!donVi || ra.some((x) => x.don_vi === donVi)) return;", 1)], r'✗ T1j '),
  # ── A4: đường ghi — máy chủ đổi, không tin số màn ──
  ('VS-tin-so-man', [(Q, "    if (!coDonVi(d)) return { so: d?.[cotCu] };", "    if (!coDonVi(d) || d?.[cotCu] != null) return { so: d?.[cotCu] };", 1)], r'✗ T(12|7a|8b) '),
  ('BV-dang-cu', [(Q, "    if (!coDonVi(d)) return { so: d?.[cotCu] };", "    if (!coDonVi(d)) return loi(400, 'DON_VI_KHONG_DOI_DUOC', 'x');", 1)], r'✗ T10 '),
  ('VS-quy-cach-khac-nl', [(Q, "d.don_vi, qc.get(id) || []);", "d.don_vi, [...qc.values()].flat());", 1)], r'✗ T9f '),
  ('VS-quy-cach-tat', [(Q, "WHERE dang_dung = 1 AND nguyen_lieu_id IN", "WHERE nguyen_lieu_id IN", 1)], r'✗ T9c '),
  ('VS-o-trong-thanh-0', [(Q, "    if (d.so == null || String(d.so).trim() === '') return { so: '' };", "", 1)], r'✗ T14a '),
  ('VS-thanh-pham-lot', [(Q, ": loi(400, 'DON_VI_KHONG_DOI_DUOC', 'Dòng này không chọn đơn vị được (thành phẩm / món gõ theo phần, hoặc nguyên liệu / lô không có)');", ": { so: d.so };", 1)], r'✗ T9e '),
  ('BV-doi-nhan', [(NH, "    const s = doiSo(d);", "    const s = { so: d?.luong };", 1)], r'✗ T(12|8a) '),
  ('VS-gia-theo-don-vi', [(NH, "Number(d.don_gia), han: tinh.chuanHan", "Number(d.don_gia) * (Number(d?.so) ? Number(s.so) / Number(d.so) : 1), han: tinh.chuanHan", 1)], r'✗ T12 '),
  ('BV-doi-phat-sinh', [(PS, "    const s = doiSo(m);", "    const s = { so: m?.luong };", 1)], r'✗ T8b '),
  ('VS-lo-khong-theo-nl', [(PS, "(m) => (Number(m?.lo_id) ? nlCuaLo.get(Number(m.lo_id)) : m?.nguyen_lieu_id)", "(m) => m?.nguyen_lieu_id", 1)], r'✗ T8c '),
  ('BV-doi-chinh-tay', [(KK, "const s = (await quyCach.boDoi(tx, [than], () => m.nguyen_lieu_id, 'thuc'))(than);", "const s = { so: than.thuc };", 1)], r'✗ T7a '),
  ('BV-doi-kiem-ke', [(KK, "    const s = doiSo(d);\n", "    const s = { so: d.thuc };\n", 1)], r'✗ T8e '),
  # ── A2 / B3: quy cách ──
  ('BV-quyen-them-quy-cach', [(RQ, "router.post('/quy-cach', QUAN_LY,", "router.post('/quy-cach',", 1)], r'✗ T4b '),
  ('BV-quyen-sua-quy-cach', [(RQ, "router.put('/quy-cach/:id', QUAN_LY,", "router.put('/quy-cach/:id',", 1)], r'✗ T4b '),
  ('VS-chep-cong-thuc', [(Q, "return { so: tinh.doiVeLuu(nl, so, donVi, quyCach) };", "return { so: Number(so) * tinh.heSoVeLuu(nl, donVi, quyCach) };", 1)], r'✗ T(1k|9a) '),
  ('VS-ten-trung-don-vi', [(T, "![nl.don_vi_luu, nl.don_vi_hien, ...daCo].some(", "![...daCo].some(", 1)], r'✗ T(5b|4h) '),
  ('VS-ten-them-con-trung', [(T, "![nl.don_vi_luu, nl.don_vi_hien, ...daCo].some(", "![nl.don_vi_luu, nl.don_vi_hien].some(", 1)], r'✗ T4h '),
  ('BV-quy-cach-cho-nv', [(R, "  return anGia(req) ? r : { ...r, ...(await quyCach.choManNguyenLieu(csdl, r.nguyen_lieu)) };", "  return { ...r, ...(await quyCach.choManNguyenLieu(csdl, r.nguyen_lieu)) };", 1)], r'✗ T4g '),
  ('VS-quy-cach-so-0', [(Q, "  if (!(so > 0) || !Number.isFinite(so)) return loi(400, 'SO_SAI', 'Số của quy cách phải lớn hơn 0');\n", "", 1)], r'✗ T5c '),
  ('BV-xoa-mo-coi', [(R, "(await quyCach.donMoCoi(tx, id), true)", "true", 1)], r'✗ T4f '),
  ('BV-gan-don-vi-ton', [(R, "  await kemDonVi('nguyen_lieu', (n) => n.id)(r);   // KHO-DON-VI-1\n", "", 1)], r'✗ T4e '),
  ('BV-gan-don-vi-phat-sinh', [(R, ".then(kemDonVi('muc'))", "", 1)], r'✗ T14d '),
  ('BV-gan-don-vi-kiem-ke', [(R, ".then(kemDonVi('dong'))", "", 1)], r'✗ T8d '),
  # ── B1–B4: màn ──
  ('VS-man-gui-so-da-doi', [(CH, "? { so: x, don_vi: dv } :", "? { luong: luuTheo(n.don_vi_chon, x, dv) } :", 1)], r'✗ T13d '),
  ('VS-xem-truoc-dao', [(CH, "moi > cu ? 'nhiều' : 'ít'", "moi < cu ? 'nhiều' : 'ít'", 1)], r'✗ T13b '),
  ('VS-doi-gan-lay-goi', [(CH, "find((y) => !y.goi && y.don_vi !== dvHien)", "find((y) => y.don_vi !== dvHien)", 1)], r'✗ T13c '),
  ('VS-chon-qua-rong', [(CSS, "min-width: 3.5rem; max-width: 6rem; min-height: 2.75rem;", "min-width: 30rem !important; max-width: 40rem !important; min-height: 2.75rem;", 1)], r'✗ ĐO390 '),
  ('VS-chon-thap', [(CSS, "min-width: 3.5rem; max-width: 6rem; min-height: 2.75rem;", "min-width: 3.5rem; max-width: 6rem; min-height: 1.5rem; height: 1.5rem;", 1)], r'✗ (T13i|ĐO390) '),
  ('BV-chon-don-vi-null', [(CDV, "  if (!ds || !ds.length) return null;\n  return (", "  if (!ds || !ds.length) return null;\n  return null && (", 1)], r'✗ T13[jk] '),
]


def ban_sao(thay):
  """Chép server/ + client/src/ ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_khodonvi1_')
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
  tmp = tempfile.mkdtemp(prefix='dotbien_khodonvi1_cay_')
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
