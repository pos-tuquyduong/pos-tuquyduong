#!/usr/bin/env python3
"""LOGO-CHO-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/LOGO-CHO-1/dot_bien.py [tên...]             (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/LOGO-CHO-1/dot_bien.py --liet-ke             (chỉ in danh sách)
    python3 viec/LOGO-CHO-1/dot_bien.py --cay-goc <sha>       (bằng chứng ĐỎ như cổng A11: cả cây commit sha + bài thử hiện tại; --bai <file> chỉ một bài)
    python3 viec/LOGO-CHO-1/dot_bien.py --so-ca <sha>         (in "SỐ CA <bài>: <N>" của mọi bài đổi, chạy trên cây hiện tại)

Khuôn viec/TRAM-IN-TEM-1/dot_bien.py: chép client/src/ ra thư mục tạm (BẢN CHÉP THẬT, không nối symlink), thay chuỗi (mỗi chuỗi phải khớp ĐÚNG
số lần ghi sẵn — không khớp là HỎNG, K3), chạy `node cong_cu/thu_LOGOCHO1.js --goc <bản sao>`.
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG. Không đụng cây thật, data/, Turso.
"""
import io, os, re, shutil, subprocess, sys, tarfile, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
BAI = 'cong_cu/thu_LOGOCHO1.js'
LC = 'client/src/utils/logoCache.js'
OR = 'client/src/pages/Orders.jsx'

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── hạn chờ ──
  ('BV-BO-HAN-CHO', [(LC, "setTimeout(() => huy.abort(), hanMs)", "setTimeout(() => {}, hanMs)", 1)], r'✗ (A2|B1|B2|C3|C4) '),
  ('VS-HAN-CHIA-100', [(LC, "setTimeout(() => huy.abort(), hanMs)", "setTimeout(() => huy.abort(), hanMs / 100)", 1)], r'✗ (A2b|G2) '),
  ('VS-HAN-9000', [(LC, "HAN_CHO_LOGO_MS = 8000", "HAN_CHO_LOGO_MS = 9000", 1)], r'✗ (A1|A2) '),
  ('VS-MAC-DINH-60000', [(LC, "getLogo(hanMs = HAN_CHO_LOGO_MS)", "getLogo(hanMs = 60000)", 1)], r'✗ A2 '),
  # ── huỷ yêu cầu ──
  ('BV-BO-SIGNAL', [(LC, "signal: huy.signal", "signal: null", 1)], r'✗ (A2|B1|B2) '),
  ('BV-BO-CLEARTIMEOUT', [(LC, "clearTimeout(dongHo);", "", 1)], r'✗ E2 '),
  # ── mọi lỗi → "" (không ném) ──
  ('BV-BO-BAT-LOI', [(LC, "  } catch (e) {\n    console.warn('Không tải được logo (bỏ qua, dùng logo trong bộ nhớ tạm nếu có):', e);\n    return readCache()?.logo || '';\n  } finally {", "  } finally {", 1)], r'✗ (B|C|D)'),
  ('BV-BO-RES-OK', [(LC, "if (!res.ok) throw new Error('HTTP ' + res.status);", "", 1)], r'✗ D3 '),
  ('BV-BO-KIEM-DANG-NHAP', [(LC, "if (!token) return '';", "", 1)], r'✗ D8 '),
  # ── bộ nhớ tạm ──
  ('VS-LOI-BO-CACHE', [(LC, "return readCache()?.logo || '';\n  } finally", "return '';\n  } finally", 1)], r'✗ C4 '),
  ('VS-CACHE-CU-CHO-MANG', [(LC, "    fetchLogoFromAPI(hanMs);\n    return cachedLogo;", "    await fetchLogoFromAPI(hanMs);\n    return cachedLogo;", 1)], r'✗ C2 '),
  ('VS-CACHE-CU-TRA-RONG', [(LC, "    fetchLogoFromAPI(hanMs);\n    return cachedLogo;", "    fetchLogoFromAPI(hanMs);\n    return '';", 1)], r'✗ (C2|G1) '),
  ('VS-CACHE-CU-MAT-HAN', [(LC, "    fetchLogoFromAPI(hanMs);\n    return cachedLogo;", "    fetchLogoFromAPI();\n    return cachedLogo;", 1)], r'✗ G3b '),
  ('VS-CACHE-MOI-VAN-GOI-MANG', [(LC, "if (cachedLogo && age < TTL) return cachedLogo;", "if (cachedLogo && age < TTL) { fetchLogoFromAPI(hanMs); return cachedLogo; }", 1)], r'✗ C1 '),
  ('BV-BO-GHI-CACHE', [(LC, "      writeLogoToCache(data.data.value);\n", "", 1)], r'✗ (E1b|G1b|G2) '),
  # ── người gọi: không có đường tải logo riêng, không treo ──
  ('VS-FETCH-LOGO-RIENG', [(OR, "const logo = await getLogo();", "const logo = await fetch('/api/pos/settings/store_logo').then((r) => r.json());", 1)], r'✗ H[12] '),
]


def ban_sao(thay):
  """Chép client/src/ ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_logocho1_')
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
  tmp = tempfile.mkdtemp(prefix='dotbien_logocho1_cay_')
  try:
    tar = subprocess.run(['git', 'archive', sha], cwd=GOC, capture_output=True, check=True).stdout
    tarfile.open(fileobj=io.BytesIO(tar)).extractall(tmp, filter='data')
    shutil.copy(os.path.join(GOC, bai), os.path.join(tmp, bai))
    os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules'))
    r = subprocess.run(['node', bai], cwd=tmp, capture_output=True, text=True, timeout=300)
    ra = sach(((r.stdout or '') + (r.stderr or '')).strip())
    dong = [l.strip() for l in ra.splitlines() if '✗' in l or 'đạt ·' in l or 'sập' in l.lower() or 'Cannot find module' in l]
    print(f'== CÂY GỐC {sha} · {bai}: thoát {r.returncode}')
    for l in dong[:20]: print('   ' + l[:200])
    if len(dong) > 20: print(f'   … (+{len(dong) - 20} dòng)')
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
