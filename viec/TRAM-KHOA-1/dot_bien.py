#!/usr/bin/env python3
"""TRAM-KHOA-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/TRAM-KHOA-1/dot_bien.py [tên...]             (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/TRAM-KHOA-1/dot_bien.py --liet-ke             (chỉ in danh sách)
    python3 viec/TRAM-KHOA-1/dot_bien.py --cay-goc <sha>       (bằng chứng ĐỎ như cổng A11: cả cây commit sha + bài thử hiện tại)
    python3 viec/TRAM-KHOA-1/dot_bien.py --so-ca <sha>         (in "SỐ CA <bài>: <N>" của mọi bài đổi, chạy trên cây hiện tại)

Khuôn viec/TRAM-IN-TEM-1/dot_bien.py (gọn): chép tram_in/ ra thư mục tạm (BẢN CHÉP THẬT, kiểm realpath — K5), thay chuỗi (mỗi chuỗi phải khớp
ĐÚNG số lần ghi sẵn — không khớp là HỎNG), chạy `node cong_cu/thu_TRAMKHOA1.js --goc <bản sao>`.
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG.
Phần PowerShell chỉ DÒ CHUỖI (không có pwsh / DPAPI ở máy này) — chạy thật trên Windows là A4, CHƯA KIỂM. Không đụng cây thật, data/, Turso.
"""
import io, os, re, shutil, subprocess, sys, tarfile, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
BAI = 'cong_cu/thu_TRAMKHOA1.js'
KH, CMD, NJ = 'tram_in/khay.ps1', 'tram_in/cai_tram_in.cmd', 'tram_in/tram_in.js'
DOC = "$an = $raw.Trim() | ConvertTo-SecureString -ErrorAction Stop"
MO = "try { $khoa = Doc-Khoa } catch { Bao-KhoaLoi $_.Exception.Message ; return $null }"
LUU = "ConvertFrom-SecureString $k | Set-Content (Join-Path $d 'khoa.txt') -NoNewline };"
GOI = "-File (Join-Path $d 'khay.ps1') -KiemKhoa;"
LOI_NODE = "ghiTrangThai({ tram: 'chua_co_khoa', loi_cuoi: `${loiKhoa} - xoa khoa.txt roi cai lai` }); process.exit(3); }"

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── A1: khay đọc chịu CRLF · bộ cài ghi không xuống dòng ──
  ('BV-KHAY-BO-TRIM', [(KH, DOC, "$an = $raw | ConvertTo-SecureString -ErrorAction Stop", 1)], r'✗ K1 '),
  ('BV-KHAY-DOC-TRAN-TRONG-MO-TRAM', [(KH, MO, "$khoa = Get-Content (Join-Path $Thu 'khoa.txt') -Raw | ConvertTo-SecureString", 1)], r'✗ K(2|7b|10a) '),
  ('BV-CMD-BO-NONEWLINE', [(CMD, LUU, "ConvertFrom-SecureString $k | Set-Content (Join-Path $d 'khoa.txt') };", 1)], r'✗ K3 '),
  # ── A1b: bộ cài đọc lại bằng chính hàm của khay ──
  ('BV-CMD-BO-DOC-LAI', [(CMD, GOI, "-File (Join-Path $d 'khay.ps1');", 1)], r'✗ K4 '),
  ('VS-CMD-KHONG-XOA-KHOA', [(CMD, "Remove-Item (Join-Path $d 'khoa.txt') -ErrorAction SilentlyContinue; ", "", 1)], r'✗ K5 '),
  ('VS-CMD-KHONG-THROW', [(CMD, "; throw 'khoa khong doc lai duoc' };", " };", 1)], r'✗ K5 '),
  ('VS-CMD-BO-LASTEXITCODE', [(CMD, "if ($LASTEXITCODE -ne 0)", "if ($false)", 1)], r'✗ K5 '),
  ('VS-CMD-SAI-CHU-BAO', [(CMD, "CAI KHONG THANH CONG - khoa khong doc lai duoc", "Xong", 1)], r'✗ K5 '),
  ('VS-KHAY-KIEMKHOA-LOI-THOAT-0', [(KH, "Write-Host $_.Exception.Message ; exit 1", "Write-Host $_.Exception.Message ; exit 0", 1)], r'✗ K6 '),
  ('VS-KHAY-KIEMKHOA-SAU-WINFORMS', [(KH, "if ($KiemKhoa) {", "Add-Type -AssemblyName System.Windows.Forms\nif ($KiemKhoa) {", 1)], r'✗ K6 '),
  # ── A2: lý do vào trang_thai.json, biểu tượng đỏ, không khởi động node với khoá rỗng ──
  ('BV-KHAY-KHONG-BAO-LY-DO', [(KH, MO, "try { $khoa = Doc-Khoa } catch { return $null }", 1)], r'✗ K7b '),
  ('VS-KHAY-KHOI-DONG-VOI-KHOA-RONG', [(KH, MO, "try { $khoa = Doc-Khoa } catch { Bao-KhoaLoi $_.Exception.Message }", 1)], r'✗ K7b '),
  ('BV-KHAY-BAO-LOI-KHONG-GHI', [(KH, "Set-Content -Path $TepTT -Encoding ASCII", "Out-Null", 1)], r'✗ K7c '),
  ('VS-KHAY-BAO-LOI-SAI-TRANG-THAI', [(KH, "tram = 'chua_co_khoa' ; may", "tram = 'khoa_sai' ; may", 1)], r'✗ K7c '),
  ('VS-KHAY-BAO-LOI-BO-LY-DO', [(KH, "loi_cuoi = $ly }", "loi_cuoi = $null }", 1)], r'✗ K7c '),
  ('BV-KHAY-KHONG-DO', [(KH, "if ($tt.tram -eq 'chua_co_khoa') {", "if ($false) {", 1)], r'✗ K8 '),
  ('VS-KHAY-CHU-SAI', [(KH, "'Khoa tram loi - xoa khoa.txt roi cai lai'", "'Tram loi'", 1)], r'✗ K8 '),
  ('BV-KHAY-DUNG-TRAM-NULL', [(KH, "$script:Tram -and -not", "-not", 1)], r'✗ K9 '),
  ('BV-KHAY-THIEU-LY-DO-TEP-THIEU', [(KH, "throw 'Khong thay tep khoa.txt'", "throw 'Loi'", 1)], r'✗ K7a '),
  ('BV-KHAY-THIEU-LY-DO-TEP-RONG', [(KH, "throw 'Tep khoa.txt rong'", "throw 'Loi'", 1)], r'✗ K7a '),
  ('BV-KHAY-THIEU-LY-DO-DPAPI', [(KH, "throw 'Khong giai ma duoc khoa.txt (tep chep", "throw 'Loi (tep chep", 1)], r'✗ K7a '),
  # ── A2: không lộ khoá ──
  ('VS-KHAY-LY-DO-CO-KHOA', [(KH, "} catch { throw 'Khong giai ma duoc khoa.txt (tep chep tu tai khoan Windows khac, hoac bi hong)' }", "} catch { throw ('Khong giai ma duoc ' + $raw) }", 1)], r'✗ K(7a|10b) '),
  ('VS-KHAY-IN-KHOA', [(KH, "$p.StandardInput.WriteLine($khoa)", "$p.StandardInput.WriteLine($khoa) ; Write-Host $khoa", 1)], r'✗ K10a '),
  ('VS-NODE-LY-DO-CO-KHOA', [(NJ, "${loiKhoa} - xoa khoa.txt roi cai lai`", "${loiKhoa} ${khoa} - xoa khoa.txt roi cai lai`", 1)], r'✗ R[45] '),
  # ── một vị từ: mẫu khoá hợp lệ PowerShell = node (K3: nới một nấc) ──
  ('VS-KHAY-MAU-NOI-201', [(KH, "'^\\S{1,200}$'", "'^\\S{1,201}$'", 1)], r'✗ K12 '),
  ('VS-NODE-MAU-NOI-201', [(NJ, "/^\\S{1,200}$/.test(khoa)", "/^\\S{1,201}$/.test(khoa)", 1)], r'✗ (K12|R5) '),
  ('VS-NODE-MAU-SIET-199', [(NJ, "/^\\S{1,200}$/.test(khoa)", "/^\\S{1,199}$/.test(khoa)", 1)], r'✗ (K12|R8) '),
  # ── A2: tram_in.js báo lý do, không im lặng ──
  ('BV-NODE-BO-LY-DO', [(NJ, LOI_NODE, "ghiTrangThai({ tram: 'chua_co_khoa' }); process.exit(3); }", 1)], r'✗ R[1-5] '),
  ('VS-NODE-KHONG-THOAT', [(NJ, LOI_NODE, LOI_NODE.replace(" process.exit(3);", ""), 1)], r'✗ R[1-5] '),
  ('VS-NODE-RONG-BAO-SAI-MAU', [(NJ, "!khoa ? 'Khoa tram rong'", "!khoa ? 'Khoa tram sai mau (co khoang trang hoac dai hon 200 ky tu)'", 1)], r'✗ R[123] '),
  ('VS-NODE-KHONG-TRIM', [(NJ, "khoa = vao.split(/\\r?\\n/)[0].trim();", "khoa = vao.split(/\\n/)[0];", 1)], r'✗ R[367] '),
  # ── vòng soát 1: mỗi điều kiện / giá trị trả về của Doc-Khoa, chú thích không làm bài xanh oan ──
  ('BV-KHAY-KHOA-GIAI-KHONG-TRIM', [(KH, "\n    $khoa = $khoa.Trim()", "", 1)], r'✗ K13 '),
  ('BV-KHAY-DOC-KHONG-TRA-KHOA', [(KH, "\n  return $khoa\n}", "\n  return\n}", 1)], r'✗ K14 '),
  ('VS-KHAY-DOC-TRA-BAN-MA', [(KH, "\n  return $khoa\n}", "\n  return $raw\n}", 1)], r'✗ K14 '),
  ('VS-KHAY-BO-DK-TEP-THIEU', [(KH, "if (-not (Test-Path $tep)) { throw", "if ($false) { throw", 1)], r'✗ K7a '),
  ('VS-KHAY-BO-DK-TEP-RONG', [(KH, "if (-not $raw -or -not $raw.Trim()) { throw", "if ($false) { throw", 1)], r'✗ K7a '),
  ('VS-KHAY-BO-KIEM-MAU', [(KH, "if ($khoa -notmatch '^\\S{1,200}$') { throw", "if ($false) { throw", 1)], r'✗ (K7a|K12) '),
  ('VS-KHAY-BO-ERRORACTION-STOP', [(KH, " -ErrorAction Stop", "", 1)], r'✗ K1 '),
  ('VS-KHAY-TRANG-THAI-SAI-TEP', [(KH, "$TepTT = Join-Path $Du 'trang_thai.json'", "$TepTT = Join-Path $Du 'trang.json'", 1)], r'✗ K15 '),
  ('VS-KHAY-BAO-LOI-BO-LUC', [(KH, "luc = (Get-Date).ToUniversalTime().ToString('o') ; ", "", 1)], r'✗ K7c '),
  ('VS-KHAY-TICK-KHONG-BAT-LAI', [(KH, "if ($script:Tram.HasExited) { $script:Tram = Mo-Tram }", "if ($false) { $script:Tram = Mo-Tram }", 1)], r'✗ K16 '),
  ('VS-CMD-KIEM-CHI-KHI-KHOA-MOI', [(CMD, "-NoNewline };\" ^\n  \"& powershell.exe", "-NoNewline; & powershell.exe", 1),
                                    (CMD, "throw 'khoa khong doc lai duoc' };\" ^", "throw 'khoa khong doc lai duoc' } };\" ^", 1)], r'✗ K4 '),
  ('VS-KHAY-TRIM-CHI-CON-TRONG-CHU-THICH', [(KH, DOC, "$an = $raw | ConvertTo-SecureString -ErrorAction Stop # $raw.Trim() | ConvertTo-SecureString -ErrorAction Stop", 1)], r'✗ K1 '),
  ('VS-CMD-NONEWLINE-CHI-CON-TRONG-REM', [(CMD, LUU, "ConvertFrom-SecureString $k | Set-Content (Join-Path $d 'khoa.txt') };", 1),
                                          (CMD, "setlocal\n", "setlocal\nrem ConvertFrom-SecureString $k | Set-Content (Join-Path $d 'khoa.txt') -NoNewline\n", 1)], r'✗ K3 '),
  # ── vòng soát 2: đúng thứ tự + đúng đích của từng dòng trong hàm dùng chung (K3) ──
  ('VS-KHAY-KIEMKHOA-IN-KHOA', [(KH, "try { [void](Doc-Khoa) }", "try { (Doc-Khoa) }", 1)], r'✗ K6 '),
  ('VS-KHAY-DOC-IN-KHOA-TRONG-HAM', [(KH, "\n  return $khoa\n}", "\n  Write-Host $khoa\n  return $khoa\n}", 1)], r'✗ K19 '),
  ('VS-KHAY-KIEMKHOA-DAO-EXIT', [(KH, "Write-Host $_.Exception.Message ; exit 1 }\n  exit 0", "Write-Host $_.Exception.Message ; exit 0 }\n  exit 1", 1)], r'✗ K6 '),
  ('BV-KHAY-MO-TRAM-BO-RETURN-P', [(KH, "  return $p\n}", "}", 1)], r'✗ K18 '),
  ('VS-KHAY-DOC-TEP-KHAC', [(KH, "$tep = Join-Path $Thu 'khoa.txt'", "$tep = Join-Path $Thu 'khoa.bak'", 1)], r'✗ K17 '),
  ('BV-KHAY-BAO-LOI-LAN-DAU-RA', [(KH, "-Path $Du | Out-Null", "-Path $Du", 1)], r'✗ K18 '),
  ('VS-CMD-LASTEXITCODE-VO-HIEU', [(CMD, "if ($LASTEXITCODE -ne 0)", "if ($LASTEXITCODE -ne 0 -and $false)", 1)], r'✗ K5 '),
  ('VS-KHAY-DOI-CACH-MA-HOA', [(KH, "ConvertTo-SecureString -ErrorAction Stop", "ConvertTo-SecureString -ErrorAction Stop -AsPlainText -Force", 1)], r'✗ K20 '),
  # ── vòng soát 3: thứ tự trong tệp, cờ lệnh con, chữ ký hàm, danh sách trắng thân Doc-Khoa ──
  ('VS-CMD-KIEM-BO-BYPASS', [(CMD, "-NoProfile -ExecutionPolicy Bypass -File (Join-Path $d 'khay.ps1') -KiemKhoa;", "-NoProfile -File (Join-Path $d 'khay.ps1') -KiemKhoa;", 1)], r'✗ K4b '),
  ('VS-KHAY-KIEMKHOA-TRUOC-HAM', [(KH, "if ($KiemKhoa) {\n  try { [void](Doc-Khoa) } catch { Write-Host $_.Exception.Message ; exit 1 }\n  exit 0\n}\n", "", 1),
                                  (KH, "function Doc-Khoa {", "if ($KiemKhoa) {\n  try { [void](Doc-Khoa) } catch { Write-Host $_.Exception.Message ; exit 1 }\n  exit 0\n}\nfunction Doc-Khoa {", 1)], r'✗ K6b '),
  ('VS-KHAY-DU-SAU-MO-TRAM', [(KH, "$Du = Join-Path $Thu 'du_lieu'\n", "", 1), (KH, "\n$Tram = Mo-Tram\n", "\n$Tram = Mo-Tram\n$Du = Join-Path $Thu 'du_lieu'\n", 1)], r'✗ K15b '),
  ('VS-KHAY-TEPTT-SAU-MO-TRAM', [(KH, "$TepTT = Join-Path $Du 'trang_thai.json'\n", "", 1), (KH, "\n$Tram = Mo-Tram\n", "\n$Tram = Mo-Tram\n$TepTT = Join-Path $Du 'trang_thai.json'\n", 1)], r'✗ K15b '),
  ('VS-KHAY-BAO-LOI-BO-JSON', [(KH, "$o | ConvertTo-Json -Compress | Set-Content", "$o | Set-Content", 1)], r'✗ K7d '),
  ('VS-KHAY-BAO-LOI-TAO-SAI-THU-MUC', [(KH, "New-Item -ItemType Directory -Force -Path $Du", "New-Item -ItemType Directory -Force -Path $Thu", 1)], r'✗ K7d '),
  ('VS-KHAY-BAO-LOI-BO-THAM-SO', [(KH, "function Bao-KhoaLoi($ly) {", "function Bao-KhoaLoi() {", 1)], r'✗ K7d '),
  ('VS-KHAY-DOC-WARNING-KHOA', [(KH, "\n  return $khoa\n}", "\n  Write-Warning $khoa\n  return $khoa\n}", 1)], r'✗ K19b '),
  ('VS-KHAY-DOC-CONSOLE-KHOA', [(KH, "\n  return $khoa\n}", "\n  [Console]::WriteLine($khoa)\n  return $khoa\n}", 1)], r'✗ K19b '),
  ('VS-KHAY-DOC-DONG-TRAN-KHOA', [(KH, "\n  return $khoa\n}", "\n  $khoa\n  return $khoa\n}", 1)], r'✗ K19b '),
  ('VS-KHAY-DUNG-TRAM-TAT-NGUOC', [(KH, "-and -not $script:Tram.HasExited", "-and $script:Tram.HasExited", 1)], r'✗ K9b '),
  # ── ASCII (phiếu: .ps1 / .cmd chỉ chữ ASCII) ──
  ('VS-KHAY-CO-DAU', [(KH, "# TRAM-KHOA-1: khay.ps1", "# TRAM-KHOA-1 (khoá): khay.ps1", 1)], r'✗ K11a '),
  ('VS-CMD-CO-DAU', [(CMD, "echo Dang cai tram in", "echo Đang cai tram in", 1)], r'✗ K11b '),
]


def ban_sao(thay):
  """Chép tram_in/ ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_tramkhoa1_')
  shutil.copytree(os.path.join(GOC, 'tram_in'), os.path.join(tmp, 'tram_in'), ignore=shutil.ignore_patterns('node_modules'))
  for f, goc, moi, n in thay:
    p = os.path.join(tmp, f)
    if not os.path.realpath(p).startswith(os.path.realpath(tmp) + os.sep):
      return tmp, f'{f}: đích ghi nằm NGOÀI thư mục tạm'   # K5
    s = open(p, encoding='utf-8').read()
    if s.count(goc) != n:
      return tmp, f'{f}: khớp {s.count(goc)} lần, cần {n}'
    open(p, 'w', encoding='utf-8').write(s.replace(goc, moi))
  return tmp, None


def sach(ra):
  return re.sub(r'\x1b\[[0-9;]*m', '', ra)


def chay(ten, thay, mau):
  tmp, loi = ban_sao(thay)
  try:
    if loi:
      return ten, 'HỎNG', loi
    r = subprocess.run(['node', os.path.join(GOC, BAI), '--goc', tmp], cwd=GOC, capture_output=True, text=True, timeout=300)
    ra = sach((r.stdout or '') + (r.stderr or ''))
    hong = [l.strip() for l in ra.splitlines() if '✗' in l]
    if r.returncode == 2 or 'Bài thử sập' in ra:
      return ten, 'LẠC', 'bài sập: ' + (hong[-1][:140] if hong else ra.strip()[-160:])
    if r.returncode == 0:
      return ten, 'SỐNG', 'bài xanh trọn'
    khop = [l for l in hong if re.search(mau, l)]
    return (ten, 'BẮT', khop[0][:120]) if khop else (ten, 'LẠC', f'đỏ nhưng không khớp {mau}: ' + ' | '.join(h[:60] for h in hong[:3]))
  except subprocess.TimeoutExpired:
    return ten, 'LẠC', 'quá hạn 300 s'
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


def doi_chung():
  tmp, _ = ban_sao([])
  try:
    r = subprocess.run(['node', os.path.join(GOC, BAI), '--goc', tmp], cwd=GOC, capture_output=True, text=True, timeout=300)
    ra = sach((r.stdout or '') + (r.stderr or ''))
    m = re.findall(r'(\d+) đạt · (\d+) hỏng', ra)
    return r.returncode == 0 and bool(m) and m[-1][1] == '0', (' · '.join(m[-1]) if m else ra[-200:])
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


def bai_doi(sha):
  ra = subprocess.run(['git', 'diff', '--name-only', '--no-renames', sha, 'HEAD', '--', 'cong_cu', 'tram_in'], cwd=GOC, capture_output=True, text=True, check=True).stdout
  return [f for f in ra.split() if re.match(r'^(cong_cu|tram_in)/thu_[^/]*\.js$', f) and os.path.exists(os.path.join(GOC, f))]


def chay_cay_goc(sha, bai):
  """Như cổng A11: cả cây của commit `sha` (git archive, KHÔNG .git) + chép đè `bai` HIỆN TẠI, chạy `bai` trong cây đó."""
  tmp = tempfile.mkdtemp(prefix='dotbien_tramkhoa1_cay_')
  try:
    tar = subprocess.run(['git', 'archive', sha], cwd=GOC, capture_output=True, check=True).stdout
    tarfile.open(fileobj=io.BytesIO(tar)).extractall(tmp, filter='data')
    shutil.copy(os.path.join(GOC, bai), os.path.join(tmp, bai))
    os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules'))
    r = subprocess.run(['node', bai], cwd=tmp, capture_output=True, text=True, timeout=300)
    ra = sach(((r.stdout or '') + (r.stderr or '')).strip())
    dong = [l.strip() for l in ra.splitlines() if '✗' in l or 'đạt ·' in l or 'sập' in l.lower() or 'Cannot find module' in l]
    print(f'== CÂY GỐC {sha} · {bai}: thoát {r.returncode}')
    for l in dong[:40]: print('   ' + l[:200])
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
    for b in ([sys.argv[sys.argv.index('--bai') + 1]] if '--bai' in sys.argv else bai_doi(sha)): chay_cay_goc(sha, b)
    sys.exit(0)
  if '--so-ca' in sys.argv:
    for b in bai_doi(sys.argv[sys.argv.index('--so-ca') + 1]):
      r = subprocess.run(['node', b], cwd=GOC, capture_output=True, text=True, timeout=600)
      m = re.findall(r'(\d+) đạt · (\d+) hỏng', sach((r.stdout or '') + (r.stderr or '')))
      print(f'SỐ CA {b}: {int(m[-1][0]) + int(m[-1][1]) if m else None}' + ('' if r.returncode == 0 else f'   (thoát {r.returncode})'))
    sys.exit(0)
  if '--liet-ke' in sys.argv:
    for t, *_ in DOT_BIEN: print(t)
    sys.exit(0)
  chon = [a for a in sys.argv[1:] if not a.startswith('--')]
  ds = [d for d in DOT_BIEN if not chon or d[0] in chon]
  if chon and len(ds) != len(set(chon)):
    print('tên không có trong danh sách: ' + ', '.join(sorted(set(chon) - {d[0] for d in DOT_BIEN}))); sys.exit(2)
  ok, tong = doi_chung()
  print(f'ĐỐI CHỨNG (bản chưa đột biến): {"XANH" if ok else "ĐỎ"} · {tong}')
  if not ok:
    print('đối chứng không xanh → dừng (đột biến không có nghĩa)'); sys.exit(1)
  with ThreadPoolExecutor(max_workers=4) as ex:
    kq = list(ex.map(lambda d: chay(*d[:1], d[1], d[2]), ds))
  for ten, kl, ghi in kq: print(f'{kl:5} {ten} — {ghi}')
  bat = sum(1 for _, kl, _ in kq if kl == 'BẮT')
  print(f'\nTỔNG: {bat}/{len(kq)} BẮT · SỐNG {sum(1 for _, kl, _ in kq if kl == "SỐNG")} · LẠC {sum(1 for _, kl, _ in kq if kl == "LẠC")} · HỎNG {sum(1 for _, kl, _ in kq if kl == "HỎNG")}')
  sys.exit(0 if bat == len(kq) else 1)
