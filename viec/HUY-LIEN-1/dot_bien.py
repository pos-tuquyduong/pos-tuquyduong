#!/usr/bin/env python3
"""HUY-LIEN-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/HUY-LIEN-1/dot_bien.py [tên...]             (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/HUY-LIEN-1/dot_bien.py --liet-ke             (chỉ in danh sách)
    python3 viec/HUY-LIEN-1/dot_bien.py --cay-goc <sha> [--bai <file>]   (bằng chứng ĐỎ như cổng A11: cả cây commit sha + bài thử hiện tại)
    python3 viec/HUY-LIEN-1/dot_bien.py --so-ca <sha>         (in "SỐ CA <bài>: <N>" của mọi bài cong_cu/thu_*.js đổi, chạy trên cây hiện tại)

Khuôn viec/XOA-MON-1/dot_bien.py. Hai loại bài:
  - JSX: chép client/src/ ra thư mục tạm (BẢN CHÉP THẬT), chạy `node cong_cu/thu_HUYLIEN1.js --may-chu <tạm>/server` (bài đọc <tạm>/client/src).
  - MAU: chép ban_mau_pos/ ra thư mục tạm, chạy `node <tạm>/ban_mau_pos/thu/thu_hd.js` (bài đọc ../ban_mau_pos.html cạnh nó).
Mỗi chuỗi thay phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG (K3). BẮT = thoát ≠ 0 VÀ có dòng hỏng (`✗` / `[HỎNG]`) khớp mẫu
ĐÚNG ca phải bắt. Bài sập hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG. Không đụng client/src/ hay ban_mau_pos/ thật.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
BAI = 'cong_cu/thu_HUYLIEN1.js'
MAU = 'ban_mau_pos/thu/thu_hd.js'
J = 'client/src/components/HopHuyDon.jsx'
M = 'ban_mau_pos/ban_mau_pos.html'
TU_CHON = "if (!ma && v.trim()) setMa('khac');"

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng hỏng[, bài])
DOT_BIEN = [
  # ── HopHuyDon.jsx ──
  ('BV-TU-CHON-KHAC', [(J, ' ' + TU_CHON, '', 1)], r'✗ H2[bcd]'),
  ('VS-TU-CHON-DE-LY-DO', [(J, "if (!ma && v.trim())", "if (v.trim())", 1)], r'✗ H3a'),
  ('VS-KHONG-CAT-TRANG', [(J, "if (!ma && v.trim())", "if (!ma && v)", 1)], r'✗ H4a'),
  ('VS-XOA-CHU-BO-KHAC', [(J, TU_CHON, TU_CHON + " else if (!v.trim() && ma === 'khac') setMa(null);", 1)], r'✗ H5a'),
  ('VS-TU-CHON-SAI-MA', [(J, "setMa('khac')", "setMa('khach_doi_y')", 1)], r'✗ H2[bd]'),
  ('VS-NUT-VI-TU-RIENG', [(J, "disabled={!du || dangGui}", "disabled={!ma || dangGui}", 1)], r'✗ H(5b|6)'),
  ('VS-GUI-VI-TU-RIENG', [(J, "if (!du || dangGui) return;", "if (!ma || dangGui) return;", 1)], r'✗ H(5c|6)'),
  ('BV-CHU-GOI-Y', [(J, "!ma ? 'Ghi lý do (gõ vào đây hoặc chọn ô trên)' : ", "", 1)], r'✗ H1'),
  # ── bản mẫu ban_mau_pos.html (goGhiHuy) ──
  ('BV-MAU-TU-CHON', [(M, "if(!S.lyDoHuy&&v.trim()){ S.lyDoHuy='khac'; ve();", "if(false){ ve();", 1)], r'HỎNG\] gõ "đang test"', MAU),
  ('VS-MAU-DE-LY-DO', [(M, "if(!S.lyDoHuy&&v.trim())", "if(v.trim())", 1)], r'HỎNG\] đã chọn "Bấm nhầm"', MAU),
  ('VS-MAU-KHONG-CAT-TRANG', [(M, "if(!S.lyDoHuy&&v.trim())", "if(!S.lyDoHuy&&v)", 1)], r'HỎNG\] chỉ gõ khoảng trắng', MAU),
  ('VS-MAU-KHONG-VE-LAI', [(M, "S.lyDoHuy='khac'; ve(); const o", "S.lyDoHuy='khac'; const o", 1)], r'HỎNG\] gõ "đang test"', MAU),
  ('BV-MAU-NUT-TAT', [(M, "  document.getElementById('nut-huy-don').disabled=!huyDuoc(); }\n", "  }\n", 1)], r'HỎNG\] (xoá hết chữ|chỉ gõ khoảng trắng)', MAU),
  # vòng sửa 1 (soát lần 1): nhánh trả con trỏ + thoát dấu " khi vẽ lại
  ('BV-MAU-CON-TRO', [(M, " o.focus(); o.setSelectionRange(v.length,v.length); return; }", " return; }", 1)], r'HỎNG\] … vẽ lại xong trả con trỏ', MAU),
  ('BV-MAU-THOAT-NGOAC', [(M, "value=\"${S.ghiThemHuy.replace(/\"/g,'&quot;')}\"", "value=\"${S.ghiThemHuy}\"", 1)], r'HỎNG\] chữ có dấu "', MAU),
  # vòng sửa 2 (soát lần 2): lấy ô TRƯỚC khi vẽ lại (con trỏ rơi vào ô đã gỡ) · ngưỡng ≥ 1 ký tự ở cả hai bài
  ('VS-MAU-LAY-O-TRUOC-VE', [(M, "S.lyDoHuy='khac'; ve(); const o=document.getElementById('ghi-them-huy');",
                             "const o=document.getElementById('ghi-them-huy'); S.lyDoHuy='khac'; ve();", 1)], r'HỎNG\] … vẽ lại xong trả con trỏ', MAU),
  ('VS-MAU-NGUONG-2', [(M, "if(!S.lyDoHuy&&v.trim())", "if(!S.lyDoHuy&&v.trim().length>1)", 1)], r'HỎNG\] gõ đúng 1 ký tự', MAU),
  ('VS-NGUONG-2', [(J, "if (!ma && v.trim())", "if (!ma && v.trim().length > 1)", 1)], r'✗ H5a'),
  # vòng sửa 4 (soát lần 3): cắt trắng lúc gõ (mất dấu cách giữa) · con trỏ theo độ dài đã cắt trắng
  ('VS-CAT-TRANG-KHI-GO', [(J, "setGhiThem(v); if (!ma", "setGhiThem(v.trim()); if (!ma", 1)], r'✗ H8'),
  ('VS-MAU-CON-TRO-CAT-TRANG', [(M, "o.setSelectionRange(v.length,v.length)", "o.setSelectionRange(v.trim().length,v.trim().length)", 1)],
                               r'HỎNG\] gõ " x"', MAU),
  ('BV-MAU-GOI-Y', [(M, "!S.lyDoHuy?'Ghi lý do (gõ vào đây hoặc chọn ô trên)':", "", 1)], r'HỎNG\] chưa chọn lý do', MAU),
]


def ban_sao(thay, bai=BAI):
  """Chép client/src/ (bài JSX) hoặc ban_mau_pos/ (bài MAU) ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_huylien1_')
  if bai == MAU:
    shutil.copytree(os.path.join(GOC, 'ban_mau_pos'), os.path.join(tmp, 'ban_mau_pos'))
  else:
    shutil.copytree(os.path.join(GOC, 'client', 'src'), os.path.join(tmp, 'client', 'src'))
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
  if bai == MAU:
    return ['node', os.path.join(tmp, MAU)]
  return ['node', os.path.join(GOC, bai), '--may-chu', os.path.join(tmp, 'server')]


def sach(ra):
  return re.sub(r'\x1b\[[0-9;]*m', '', ra)


def dong_hong(ra):
  return [l.strip() for l in ra.splitlines() if '✗' in l or '[HỎNG]' in l]


def chay(ten, thay, mau, bai=BAI):
  tmp, loi = ban_sao(thay, bai)
  try:
    if loi:
      return ten, 'HỎNG', loi
    r = subprocess.run(lenh(tmp, bai), cwd=GOC, capture_output=True, text=True, timeout=120)
    ra = sach((r.stdout or '') + (r.stderr or ''))
    hong = dong_hong(ra)
    if r.returncode == 2 or 'BÀI SẬP' in ra or not re.search(r'\d+ đạt · \d+ hỏng', ra):
      return ten, 'LẠC', 'bài sập: ' + (hong[-1] if hong else ra.strip().splitlines()[-1][:160] if ra.strip() else '')
    if r.returncode == 0:
      return ten, 'SỐNG', 'bài xanh trọn'
    khop = [l for l in hong if re.search(mau, l)]
    return (ten, 'BẮT', khop[0][:140]) if khop else (ten, 'LẠC', f'đỏ nhưng không khớp {mau}: ' + ' | '.join(h[:60] for h in hong[:3]))
  except subprocess.TimeoutExpired:
    return ten, 'LẠC', 'quá hạn 120 s'
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


def doi_chung(bai=BAI):
  tmp, _ = ban_sao([], bai)
  try:
    r = subprocess.run(lenh(tmp, bai), cwd=GOC, capture_output=True, text=True, timeout=120)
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
  tmp = tempfile.mkdtemp(prefix='dotbien_huylien1_cay_')
  try:
    tar = subprocess.run(['git', 'archive', sha], cwd=GOC, capture_output=True, check=True).stdout
    tarfile.open(fileobj=io.BytesIO(tar)).extractall(tmp, filter='data')
    shutil.copy(os.path.join(GOC, bai), os.path.join(tmp, bai))
    os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules'))
    if os.path.isdir(os.path.join(GOC, 'client', 'node_modules')):
      os.symlink(os.path.join(GOC, 'client', 'node_modules'), os.path.join(tmp, 'client', 'node_modules'))
    r = subprocess.run(['node', bai], cwd=tmp, capture_output=True, text=True, timeout=300)
    ra = sach(((r.stdout or '') + (r.stderr or '')).strip())
    dong = [l.strip() for l in ra.splitlines() if '✗' in l or '[HỎNG]' in l or 'sập' in l.lower() or 'Cannot find module' in l]
    print(f'== CÂY GỐC {sha} · {bai}: thoát {r.returncode}')
    for l in dong: print('   ' + l[:200])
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
