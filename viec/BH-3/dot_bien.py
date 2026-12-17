#!/usr/bin/env python3
"""BH-3 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/BH-3/dot_bien.py [tên...]             (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/BH-3/dot_bien.py --liet-ke             (chỉ in danh sách)
    python3 viec/BH-3/dot_bien.py --cay-goc <sha>       (bằng chứng ĐỎ như cổng A11: cả cây commit sha + bài thử hiện tại; --bai <file> chỉ một bài; --het in mọi dòng ✗)
    python3 viec/BH-3/dot_bien.py --so-ca <sha>         (in "SỐ CA <bài>: <N>" của mọi bài đổi, chạy trên cây hiện tại)

Khuôn viec/XOA-MON-1/dot_bien.py: chép server/ và client/src/ ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink), thay chuỗi (mỗi chuỗi phải
khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy `node cong_cu/thu_BH3.js --may-chu <bản sao>/server`.
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG. Không đụng server/ thật, data/, Turso.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
BAI = 'cong_cu/thu_BH3.js'
PR = 'server/routes/products.js'
GT, SP = 'client/src/pages/Kho/GiaTheoHang.jsx', 'client/src/pages/Kho/SanPham.jsx'
TI, BH = 'client/src/pages/BanHang/tinh.js', 'client/src/pages/BanHang/BanHangMoi.jsx'

DANH_HANG = "const dsHang = await query('SELECT * FROM pos_membership_tiers WHERE is_active = 1 ORDER BY sort_order ASC, id ASC');\n    const theoHang"
CONG_THUC = "giaCacHang(gia, !!p.is_special_group, dsHang).map((g, i) => ({ hang_id: g.hang_id, ten: dsHang[i].name, gia: g.gia }))"

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── route máy chủ (products.js GET /:id/gia-hang) ──
  ('VS-CHEP-CONG-THUC-SV', [(PR, CONG_THUC, "dsHang.map((h) => ({ hang_id: h.id, ten: h.name, gia: Math.floor(gia * (1 - Number(h.discount_percent) / 100)) }))", 1)], r'✗ S[234]'),
  ('VS-QUEN-HANG-AN', [(PR, DANH_HANG, DANH_HANG.replace('WHERE is_active = 1 ', ''), 1)], r'✗ S8'),
  ('VS-THU-TU-THEO-ID', [(PR, DANH_HANG, DANH_HANG.replace('ORDER BY sort_order ASC, id ASC', 'ORDER BY id ASC'), 1)], r'✗ S1 '),
  ('BV-NHOM-DAC-BIET', [(PR, "giaCacHang(gia, !!p.is_special_group, dsHang)", "giaCacHang(gia, false, dsHang)", 1)], r'✗ S(3|6c)'),
  ('BV-CO-LY-SV', [(PR, "co: co ? co.map(", "co: false ? co.map(", 1)], r'✗ S6 '),
  ('VS-GIA-CO-GOC', [(PR, "hang: theoHang(c.gia) })) : null", "hang: theoHang(p.price) })) : null", 1)], r'✗ S6 '),
  ('BV-DANG-NHAP', [(PR, "router.get('/:id/gia-hang', soMon, authenticate,", "router.get('/:id/gia-hang', soMon,", 1)], r'✗ S9 '),
  ('VS-QUYEN-QUA-HEP', [(PR, "router.get('/:id/gia-hang', soMon, authenticate,", "router.get('/:id/gia-hang', soMon, authenticate, checkPermission('sua_mon_gia'),", 1)], r'✗ S9 '),
  ('VS-GIA-NULL-THANH-0', [(PR, "gia: p.price ?? null, hang: theoHang(p.price)", "gia: p.price ?? 0, hang: theoHang(p.price)", 1)], r'✗ S5 '),
  ('VS-LO-TRUONG', [(PR, "res.json({ success: true, id: p.id, gia:", "res.json({ success: true, id: p.id, gia_von: 1, gia:", 1)], r'✗ S10 '),
  ('BV-KHONG-THAY-MON', [(PR, "    if (!p) return res.status(404).json({ error: 'Không thấy món', code: 'KHONG_THAY' });\n    const dsHang = await query('SELECT * FROM pos_membership_tiers",
                          "    const dsHang = await query('SELECT * FROM pos_membership_tiers", 1)], r'✗ S9b '),
  ('BV-BO-SOMON', [(PR, "router.get('/:id/gia-hang', soMon, authenticate,", "router.get('/:id/gia-hang', authenticate,", 1)], r'✗ S9b '),
  ('VS-CHI-MON-DANG-BAN', [(PR, "SELECT id, price, is_special_group FROM pos_products WHERE id = ?", "SELECT id, price, is_special_group FROM pos_products WHERE is_active = 1 AND id = ?", 1)], r'✗ S9c '),
  # ── giao diện Kho ──
  ('BV-DONG-GIA-HANG-UI', [(SP, "          {sp && <GiaTheoHang spId={sp.id} dl={dl} coDoi={khac('price') || khac('co_nhieu') || khac('co')} />}\n", "", 1)], r'✗ U7'),
  ('VS-KHONG-HOI-LAI-SAU-LUU', [(GT, "}, [spId, dl]);", "}, [spId]);", 1)], r'✗ U5 '),
  ('VS-TU-TINH-UI', [(GT, "${tien(h.gia)}", "${tien(h.gia - 1)}", 1)], r'✗ U[12]'),
  ('VS-CHEP-CONG-THUC-UI', [(GT, "${tien(h.gia)}", "${tien(Math.round(h.gia))}", 1)], r'✗ U8 '),
  ('BV-LOI-IM-LANG', [(GT, "setKq(null); setLoi(true);", "setKq(null);", 1)], r'✗ U6 '),
  ('BV-NHAC-LUU', [(GT, "{coDoi && <div>", "{false && <div>", 1)], r'✗ U4 '),
  ('BV-CO-UI', [(GT, "kq.co ? kq.co.map((c) => ({ nhan: ` · ${c.ten_ngan}`, ds: c.hang })) : ", "", 1)], r'✗ U2 '),
  ('VS-HANG-RONG-VAN-VE', [(GT, "if (!kq?.hang?.length) return null;", "if (!kq) return null;", 1)], r'✗ U3 '),
  ('VS-DONG-SAI-CHO', [(SP, "          {sp && <GiaTheoHang", "          {false && <GiaTheoHang", 1)], r'✗ U7'),
  # ── màn Bán hàng (kiểm bản xem trước) ──
  ('BV-TINH-DOT-CONG-HANG', [(TI, "return dot.cong_hang ? Math.round(gd * (1 - h / 100)) : gh < gd ? gh : gd;", "return gh < gd ? gh : gd;", 1)], r'✗ B(1|2c|3) '),
  ('VS-TINH-DAC-BIET', [(TI, "const tho = laNhomDacBiet ? hang.special_discount_percent : hang.discount_percent;", "const tho = hang.discount_percent;", 1)], r'✗ B1 '),
  ('BV-TINH-HANG-KHONG-DUNG', [(TI, "if (!hang || !hang.usable) return 0;", "if (!hang) return 0;", 1)], r'✗ B4 '),
  ('VS-NUT-CO-BO-DOT', [(BH, "giaLuatB(c.gia, phanTramHang(hang, !!s.is_special_group), s.dot)", "giaLuatB(c.gia, phanTramHang(hang, !!s.is_special_group), null)", 1)], r'✗ B5 '),
  ('BV-GACH-GIA-GOC', [(BH, "{g < s.price && <span className=\"bh-gia-goc\">", "{false && <span className=\"bh-gia-goc\">", 1)], r'✗ B5 '),
]


def ban_sao(thay):
  """Chép server/ + client/src/ ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_bh3_')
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
  tmp = tempfile.mkdtemp(prefix='dotbien_bh3_cay_')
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
    toi = len(dong) if '--het' in sys.argv else 8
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
