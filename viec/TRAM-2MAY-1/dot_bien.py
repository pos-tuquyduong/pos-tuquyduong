#!/usr/bin/env python3
"""TRAM-2MAY-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/TRAM-2MAY-1/dot_bien.py [tên...]             (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/TRAM-2MAY-1/dot_bien.py --liet-ke             (chỉ in danh sách)
    python3 viec/TRAM-2MAY-1/dot_bien.py --cay-goc <sha>       (bằng chứng ĐỎ như cổng A11: cả cây commit sha + bài thử hiện tại; --bai <file> chỉ một bài)
    python3 viec/TRAM-2MAY-1/dot_bien.py --so-ca <sha>         (in "SỐ CA <bài>: <N>" của mọi bài đổi, chạy trên cây hiện tại)

Khuôn viec/TRAM-IN-TEM-1/dot_bien.py: chép server/, client/src/, tram_in/ ra thư mục tạm (BẢN CHÉP THẬT), thay chuỗi (mỗi chuỗi phải khớp ĐÚNG số lần
ghi sẵn — không khớp là HỎNG, K3), chạy `node cong_cu/thu_TRAM2MAY1.js --goc <bản sao>`. BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt.
Phần in thật ra giấy (máy bill nhận phiếu pha chế) chỉ thử tay được (phiếu A5).
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
BAI = 'cong_cu/thu_TRAM2MAY1.js'
HD, TI = 'server/utils/hangDoiIn.js', 'client/src/pages/TramIn/index.jsx'
MAY = "(loai === 'pha_che' && cheDo !== 3 ? 'bill' : MAY_CUA[loai])"
DONG = "      {cheDo === 2 && <div style={{ marginTop: 6, fontSize: 14 }}>Phiếu pha chế in ra máy bill</div>}\n"

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── mayCuaTo: MỘT chỗ quyết định loại tờ → máy ──
  ('BV-PHA-CHE-2MAY-RA-PC', [(HD, MAY, "MAY_CUA[loai]", 1)], r'✗ A2 '),
  ('VS-PHA-CHE-2MAY-RA-TEM', [(HD, MAY, "(loai === 'pha_che' && cheDo !== 3 ? 'tem' : MAY_CUA[loai])", 1)], r'✗ (A2|A3|A3b) '),
  ('VS-PHA-CHE-3MAY-CUNG-RA-BILL', [(HD, MAY, "(loai === 'pha_che' ? 'bill' : MAY_CUA[loai])", 1)], r'✗ B[12] '),
  # ── quầy gửi in ──
  ('BV-CHAN-400-TRO-LAI', [(HD, "  const lien = soLien === undefined ? 1 : Number(soLien);",
    "  if (chon.includes('pha_che') && t.che_do !== 3) return { loi: [400, 'KHONG_CO_MAY_PHA_CHE', 'chặn'] };\n  const lien = soLien === undefined ? 1 : Number(soLien);", 1)], r'✗ A1 '),
  # ── đơn App ──
  ('VS-DON-APP-LOC-PHA-CHE-2MAY', [(HD, "const loaiIn = LOAI.filter(bat);", "const loaiIn = LOAI.filter((l) => l !== 'pha_che' || t.che_do === 3).filter(bat);", 1)], r'✗ A4 '),
  # ── trạm nhận việc ──
  ('VS-LOAI-SAN-BO-PHA-CHE', [(HD, "const loaiSan = LOAI.filter((l) => trang[mayCuaTo(l, t.che_do)] === 'san_sang');",
    "const loaiSan = ['bill', 'tem'].filter((l) => trang[mayCuaTo(l, t.che_do)] === 'san_sang');", 1)], r'✗ (A2|A5b|B2|B4) '),
  ('VS-LENH-MAY-THEO-BANG-CU', [(HD, "may: mayCuaTo(l.loai, t.che_do), to_so", "may: MAY_CUA[l.loai], to_so", 1)], r'✗ (A2|B4) '),
  ('VS-LOAI-SAN-THEO-BANG-CU', [(HD, "trang[mayCuaTo(l, t.che_do)] === 'san_sang');", "trang[MAY_CUA[l]] === 'san_sang');", 1)], r'✗ (A2|A5b|B4) '),
  # ── thanh báo máy chặn: gộp theo MÁY ──
  ('VS-MAY-CHAN-KHONG-CONG-DON', [(HD, ".reduce((tong, r) => tong + so(r.n), 0);", ".reduce((tong, r) => Math.max(tong, so(r.n)), 0);", 1)], r'✗ A5 '),
  ('VS-MAY-CHAN-THEO-BANG-CU', [(HD, "mayCuaTo(r.loai, t.che_do) === may)", "MAY_CUA[r.loai] === may)", 1)], r'✗ (A5|B1b) '),
  # ── màn Trạm in ──
  ('BV-DONG-CHU-BO', [(TI, DONG, "", 1)], r'✗ C1 '),
  ('VS-DONG-CHU-LUON-HIEN', [(TI, "{cheDo === 2 && <div style={{ marginTop: 6", "{true && <div style={{ marginTop: 6", 1)], r'✗ C1 '),
  ('VS-DONG-CHU-TRONG-COMMENT', [(TI, "{cheDo === 2 && <div style={{ marginTop: 6", "// {cheDo === 2 && <div style={{ marginTop: 6", 1)], r'✗ C1 '),
  ('VS-DONG-CHU-AN-DISPLAY-NONE', [(TI, "{cheDo === 2 && <div style={{ marginTop: 6, fontSize: 14 }}>", "{cheDo === 2 && <div style={{ display: 'none', marginTop: 6, fontSize: 14 }}>", 1)], r'✗ C1 '),
  ('VS-DONG-CHU-LUON-FALSE', [(TI, "{cheDo === 2 && <div style={{ marginTop: 6", "{cheDo === 2 && false && <div style={{ marginTop: 6", 1)], r'✗ C1 '),
  ('VS-DONG-CHU-CHI-O-3-MAY', [(TI, "{cheDo === 2 && <div style={{ marginTop: 6", "{cheDo === 3 && <div style={{ marginTop: 6", 1)], r'✗ C1 '),
]


def ban_sao(thay):
  """Chép server/ + client/src/ + tram_in/ ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_tram2may1_')
  for d in ('server', os.path.join('client', 'src'), 'tram_in'):
    shutil.copytree(os.path.join(GOC, d), os.path.join(tmp, d), ignore=shutil.ignore_patterns('node_modules'))
  os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules'))   # máy chủ thật cần thư viện (chỉ node_modules nối symlink)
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
  return ['node', os.path.join(GOC, bai), '--goc', tmp]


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
  ra = subprocess.run(['git', 'diff', '--name-only', '--no-renames', sha, 'HEAD', '--', 'cong_cu', 'tram_in'], cwd=GOC, capture_output=True, text=True, check=True).stdout
  return [f for f in ra.split() if re.match(r'^(cong_cu|tram_in)/thu_[^/]*\.js$', f) and os.path.exists(os.path.join(GOC, f))]


def so_ca(ra):
  m = re.findall(r'(\d+) đạt · (\d+) hỏng', sach(ra))
  return int(m[-1][0]) + int(m[-1][1]) if m else None


def chay_cay_goc(sha, bai):
  """Như cổng A11: cả cây của commit `sha` (git archive, KHÔNG .git) + chép đè `bai` HIỆN TẠI, chạy `bai` trong cây đó."""
  import io, tarfile
  tmp = tempfile.mkdtemp(prefix='dotbien_tram2may1_cay_')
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
