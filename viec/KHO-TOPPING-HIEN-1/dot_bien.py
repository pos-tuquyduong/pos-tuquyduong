#!/usr/bin/env python3
"""KHO-TOPPING-HIEN-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/KHO-TOPPING-HIEN-1/dot_bien.py [tên...]             (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/KHO-TOPPING-HIEN-1/dot_bien.py --liet-ke             (chỉ in danh sách)
    python3 viec/KHO-TOPPING-HIEN-1/dot_bien.py --cay-goc <sha>       (bằng chứng ĐỎ như cổng A11: cả cây commit sha + bài thử hiện tại; --bai <file> chỉ một bài)
    python3 viec/KHO-TOPPING-HIEN-1/dot_bien.py --so-ca <sha>         (in "SỐ CA <bài>: <N>" của mọi bài đổi, chạy trên cây hiện tại)

Khuôn viec/PHA-CHE-GON-1/dot_bien.py: chép server/ và client/src/ ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink), thay chuỗi (mỗi chuỗi phải
khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy `node cong_cu/thu_KHOTOPPINGHIEN1.js --may-chu <bản sao>/server`.
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG. Không đụng server/ thật, data/, Turso.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
BAI = 'cong_cu/thu_KHOTOPPINGHIEN1.js'
SP, TM = 'client/src/pages/Kho/SanPham.jsx', 'client/src/pages/Kho/ToppingMon.jsx'
CHI_TIET = "moChiTiet || f.kieu === 'lam_san' || f.cho_ban_thieu\n    || (f.unit !== DON_VI_MON_MOI && f.unit !== DON_VI_TOPPING);"
HANG_A4 = "sp && goc.is_active && !f.is_active && <div className=\"kho-nho kho-thieu\">"
DK_GIA = "!(Number(f.gia_ban_rieng) > 0) && <div"
DONG_TP = "dsMonThuong={dl.san_pham.filter((p) => !p.la_topping && p.is_active)} />"

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── A1: khối Topping luôn hiện ──
  ('BV-LUON-HIEN', [(SP, "      <ToppingMon f={f}", "      {chiTiet && <ToppingMon f={f}", 1), (SP, DONG_TP, DONG_TP + '}', 1)], r'✗ T1[abe]|✗ T2[ab]'),
  ('VS-DONG-MO-CU', [(TM, "Chưa có topping — thêm món vào nhóm Topping ở đây", "Chưa có topping — tạo món ở nhóm Topping.", 1)], r'✗ T1[ce]'),
  ('VS-TIEU-DE-CU', [(TM, "<h3 className=\"card-title\">Topping của món này</h3>", "<h3 className=\"card-title\">Topping</h3>", 1)], r'✗ T1d|✗ T3k'),
  # ── A1b: chữ ──
  ('VS-CHU-CONG-TAC-CU', [(TM, "<span><b>Bán riêng trong nhóm Topping</b>", "<span><b>Bán riêng như một món</b>", 1)], r'✗ T2[ac]'),
  ('VS-CHU-THICH-CU', [(TM, "Khách mua lẻ món này ở tab Topping (quầy và App), không cần kèm ly", "Hiện ở tab Topping của màn Bán hàng và App, giá riêng", 1)], r'✗ T2b'),
  # ── A2: chỉ gập 4 thứ; thứ đang bật vẫn mở sẵn ──
  ('BV-CHITIET-VE-CU', [(SP, CHI_TIET, "moChiTiet || f.kieu === 'lam_san' || f.cho_ban_thieu || f.ban_rieng || f.mon_duoc_them.length > 0 || f.ghi_chu_nhanh.length > 0 || f.co_tp\n    || (f.unit !== DON_VI_MON_MOI && f.unit !== DON_VI_TOPPING);", 1)], r'✗ T3[ghij]'),
  ('VS-CHITIET-CHI-VE-CO-TP', [(SP, CHI_TIET, "moChiTiet || f.kieu === 'lam_san' || f.cho_ban_thieu || f.co_tp\n    || (f.unit !== DON_VI_MON_MOI && f.unit !== DON_VI_TOPPING);", 1)], r'✗ T3g'),
  ('VS-CHITIET-CHI-VE-BAN-RIENG', [(SP, CHI_TIET, "moChiTiet || f.kieu === 'lam_san' || f.cho_ban_thieu || f.ban_rieng\n    || (f.unit !== DON_VI_MON_MOI && f.unit !== DON_VI_TOPPING);", 1)], r'✗ T3i'),
  ('VS-CHITIET-CHI-VE-MON-DUOC-THEM', [(SP, CHI_TIET, "moChiTiet || f.kieu === 'lam_san' || f.cho_ban_thieu || f.mon_duoc_them.length > 0\n    || (f.unit !== DON_VI_MON_MOI && f.unit !== DON_VI_TOPPING);", 1)], r'✗ T3j'),
  ('VS-CHITIET-CHI-VE-GHI-CHU', [(SP, CHI_TIET, "moChiTiet || f.kieu === 'lam_san' || f.cho_ban_thieu || f.ghi_chu_nhanh.length > 0\n    || (f.unit !== DON_VI_MON_MOI && f.unit !== DON_VI_TOPPING);", 1)], r'✗ T3h'),
  ('VS-BO-VE-LAM-SAN', [(SP, CHI_TIET, "moChiTiet || f.cho_ban_thieu\n    || (f.unit !== DON_VI_MON_MOI && f.unit !== DON_VI_TOPPING);", 1)], r'✗ T3d'),
  ('VS-BO-VE-CHO-BAN-THIEU', [(SP, CHI_TIET, "moChiTiet || f.kieu === 'lam_san'\n    || (f.unit !== DON_VI_MON_MOI && f.unit !== DON_VI_TOPPING);", 1)], r'✗ T3e'),
  ('VS-BO-VE-DON-VI-LA', [(SP, CHI_TIET, "moChiTiet || f.kieu === 'lam_san' || f.cho_ban_thieu;", 1)], r'✗ T3f'),
  ('VS-BO-VE-NUT-BAM', [(SP, "const chiTiet = moChiTiet || f.kieu", "const chiTiet = f.kieu", 1)], r'✗ T3k'),
  ('BV-LUON-MO-CHI-TIET', [(SP, "const chiTiet = moChiTiet || f.kieu", "const chiTiet = true || f.kieu", 1)], r'✗ T3[acgh]'),
  ('VS-MO-TA-NUT-CU', [(SP, "bán theo · làm sẵn theo lô · hạn · cho bán khi thiếu</span>", "bán theo · làm sẵn theo lô · hạn · cho bán khi thiếu · bán riêng · món được thêm · ghi chú nhanh</span>", 1)], r'✗ T3b'),
  # ── A3: nhắc nhập giá ──
  ('BV-NHAC-GIA', [(TM, DK_GIA, "false && <div", 1)], r'✗ T4[abf]'),
  ('VS-NHAC-GIA-CHI-KHI-TRONG', [(TM, DK_GIA, "f.gia_ban_rieng === '' && <div", 1)], r'✗ T4b'),
  ('VS-NHAC-GIA-LUON-HIEN', [(TM, DK_GIA, "true && <div", 1)], r'✗ T4[ce]'),
  ('VS-NHAC-GIA-NGUONG-1000', [(TM, "!(Number(f.gia_ban_rieng) > 0) && <div", "!(Number(f.gia_ban_rieng) > 1000) && <div", 1)], r'✗ T4[ei]'),
  ('VS-NHAC-GIA-NGUONG-1', [(TM, "!(Number(f.gia_ban_rieng) > 0) && <div", "!(Number(f.gia_ban_rieng) > 1) && <div", 1)], r'✗ T4i'),
  ('VS-NHAC-GIA-NOI-0', [(TM, "!(Number(f.gia_ban_rieng) > 0) && <div", "!(Number(f.gia_ban_rieng) >= 0) && <div", 1)], r'✗ T4[ab]'),
  ('VS-NHAC-GIA-MAU-KHAC', [(TM, "<div className=\"kho-loi\">Nhập giá", "<div className=\"kho-nho\">Nhập giá", 1)], r'✗ T4g'),
  ('VS-NHAC-GIA-STYLE-TRUC-TIEP', [(TM, "<div className=\"kho-loi\">Nhập giá", "<div className=\"kho-loi\" style={{ color: 'var(--do-dam)' }}>Nhập giá", 1)], r'✗ T4g'),
  # ── Vị trí khối Topping (phiếu A1) ──
  ('VS-TOPPING-TREN-CACH-PHA', [(SP, "      <KhoiCachPha f={f} doi={doi} gioiHan={dl.gioi_han_cach_pha} />\n", "", 1),
                                (SP, "      <ThanhLuu id=", "      <KhoiCachPha f={f} doi={doi} gioiHan={dl.gioi_han_cach_pha} />\n      <ThanhLuu id=", 1)], r'✗ T3l'),
  ('VS-TOPPING-DUOI-THANH-LUU', [(SP, "      <ToppingMon f={f}", "      <ThanhLuu id=\"kho-mon\" coDoi={coDoi} dangLuu={dang} onLuu={() => luu(false)} onBo={() => (sp ? setF(goc) : dong())} />\n      <ToppingMon f={f}", 1)], r'✗ T3l'),
  ('VS-NHAC-GIA-CHU-CU', [(TM, "Nhập giá thì món mới hiện ở tab Topping quầy và App", "Nhập giá thì món hiện ở tab Topping", 1)], r'✗ T4[abfg]'),
  # ── A4: nhắc tắt Đang bán ──
  ('BV-NHAC-TAT', [(SP, HANG_A4, "false && <div className=\"kho-nho kho-thieu\">", 1)], r'✗ T5[bh]'),
  ('VS-NHAC-TAT-BO-GOC', [(SP, HANG_A4, "sp && !f.is_active && <div className=\"kho-nho kho-thieu\">", 1)], r'✗ T5f'),
  ('VS-NHAC-TAT-BO-MON-MOI', [(SP, HANG_A4, "goc.is_active && !f.is_active && <div className=\"kho-nho kho-thieu\">", 1)], r'✗ T5e'),
  ('VS-NHAC-TAT-LUON', [(SP, HANG_A4, "sp && goc.is_active && <div className=\"kho-nho kho-thieu\">", 1)], r'✗ T5[ad]'),
  ('VS-NHAC-TAT-LOP-KHAC', [(SP, HANG_A4, "sp && goc.is_active && !f.is_active && <div className=\"kho-nho\">", 1)], r'✗ T5c'),
  ('VS-NHAC-TAT-CHU-CU', [(SP, "Lưu thì món ẩn khỏi quầy và App</div>", "Món sẽ ẩn</div>", 1)], r'✗ T5[bch]'),
  # ── A5: thân gửi đi không đổi ──
  ('BV-THAN-IS-ACTIVE', [(SP, "    if (khac('is_active')) b.is_active = f.is_active ? 1 : 0;\n", "", 1)], r'✗ T6c'),
  ('VS-THAN-THEM-TRUONG', [(SP, "    if (khac('name')) b.name = f.name;\n", "    b.name = f.name;\n", 1)], r'✗ T6[a-f]'),
]


def ban_sao(thay):
  """Chép server/ + client/src/ ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_khotoppinghien1_')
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
  tmp = tempfile.mkdtemp(prefix='dotbien_khotoppinghien1_cay_')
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
