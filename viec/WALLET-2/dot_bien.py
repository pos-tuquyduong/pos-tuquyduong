#!/usr/bin/env python3
"""WALLET-2 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/WALLET-2/dot_bien.py [tên...]            (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/WALLET-2/dot_bien.py --liet-ke            (chỉ in danh sách)
    python3 viec/WALLET-2/dot_bien.py --cay-goc <sha>      (bằng chứng ĐỎ như cổng A11: cả cây commit sha + các bài thử của HEAD)

Khuôn viec/WALLET-1/dot_bien.py: chép server/ + HOP_DONG_API_KH.md ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink), thay chuỗi (mỗi
chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy `node cong_cu/<bài> --may-chu <bản sao>/server` (bài mặc định thu_WALLET2.js).
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG. Không đụng server/ thật.
"""
import io, os, re, shutil, subprocess, sys, tarfile, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
T, I, H = 'server/utils/theVi.js', 'server/routes/kh/index.js', 'HOP_DONG_API_KH.md'
W2, W1 = 'thu_WALLET2.js', 'thu_WALLET1.js'
VE_BAT = "  if (!(await theViBat())) return { loi: 'KHONG_TIM_THAY' };\n"
DOC = "  const cc = docChungChi();\n"
TRA = "  return cc ? { cc } : { loi: 'THE_VI_CHUA_CAI' };\n"
GOI_HAM = "theVi.theViDungDuoc().then((t) => !!t.cc, (err) => { console.error('[kh toi] the_vi:', err.message); return false; })"
TRUONG = "      the_vi: await coTheVi() }, phone) });"
CUA = "    const { cc, loi } = await theVi.theViDungDuoc();   // WALLET-2: cùng vị từ với /toi.the_vi — tắt → 404, chưa cài → 503\n    if (loi) return bao(res, loi);\n"
LUOT = "    if (!theVi.giuLuotTheVi(req.khach.id)) return bao(res, 'QUA_NHIEU_LAN');\n"
DS_BIEN = "const BIEN_CHUNG_CHI = ['PASS_CHUNG_CHI_P12', 'PASS_MAT_KHAU', 'PASS_TYPE_ID', 'PASS_TEAM_ID', 'PASS_WWDR_PEM'];"

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗, bài)
DOT_BIEN = [
  # ── /toi khach.the_vi (A2) ──
  ('BV-WALLET2-TOI', [(I, TRUONG, "      }, phone) });", 1)], r'✗ T2 bật \+ đã cài', W2),
  ('VS-WALLET2-BO-VE-BAT', [(I, GOI_HAM, "Promise.resolve(theVi.daCai())", 1)], r'✗ T2 (công tắc CHƯA|tắt \+ đã cài)', W2),
  ('VS-WALLET2-BO-VE-CAI', [(I, GOI_HAM, "theVi.theViBat()", 1)], r'✗ T2 bật \+ chưa cài', W2),
  ('VS-WALLET2-CHUOI', [(I, "(t) => !!t.cc,", "(t) => String(!!t.cc),", 1)], r'✗ T2 ', W2),
  ('BV-WALLET2-BAT-LOI', [(I, ", (err) => { console.error('[kh toi] the_vi:', err.message); return false; })", ")", 1)], r'✗ T7 đọc công tắc ném lỗi', W2),
  ('VS-WALLET2-TOI-TON-LUOT', [(I, TRUONG, "      the_vi: (theVi.giuLuotTheVi(req.khach.id), await coTheVi()) }, phone) });", 1)], r'✗ T6 10 lần /toi \(đều', W2),
  ('VS-WALLET2-TOI-DUNG-THE', [(I, TRUONG, "      the_vi: await theVi.theViDungDuoc().then((t) => (t.cc ? !!theVi.dungThe({ id: req.khach.id, ten: req.khach.name, qr }, t.cc) : false)) }, phone) });", 1)],
    r'✗ T6 10 lần /toi KHÔNG dựng', W2),
  # ── hàm chung theViDungDuoc (A1) ──
  ('VS-WALLET2-HAM-BO-VE-BAT', [(T, VE_BAT, "", 1)], r'✗ T2 tắt \+ đã cài', W2),
  ('VS-WALLET2-HAM-BO-VE-CAI', [(T, TRA, "  return { cc: cc || {} };\n", 1)], r'✗ T2 bật \+ chưa cài', W2),
  ('VS-WALLET2-DAO-THU-TU', [(T, VE_BAT + DOC + TRA, DOC + "  if (!cc) return { loi: 'THE_VI_CHUA_CAI' };\n" + VE_BAT + "  return { cc };\n", 1)], r'✗ T4 tắt \+ chưa cài', W2),
  ('VS-WALLET2-DOC-KHI-TAT', [(T, VE_BAT + DOC, DOC + VE_BAT, 1)], r'✗ T5 (công tắc CHƯA|tắt \+ đã cài)', W2),
  # ── cửa /the-vi (A1: dùng hàm chung, đọc chứng chỉ một lần, thứ tự 404 → 503 → 429) ──
  ('VS-WALLET2-DOC-HAI-LAN', [(I, "qr: await layQrKhach(req.khach.id) }, cc);", "qr: await layQrKhach(req.khach.id) }, theVi.docChungChi());", 1)],
    r'✗ T1 cửa /the-vi', W2),   # vòng sửa 1: chứng chỉ đã nhớ → đọc lại không tốn thêm lần mở .p12; T1 vẫn cấm cửa tự gọi docChungChi()
  # ── vòng sửa 1: nhớ kết quả mở .p12 theo 5 biến (soát vòng 1 lỗi 1) ──
  ('BV-WALLET2-NHO', [(T, "  if (daNho.bam !== bam) daNho = { bam, cc: moChungChi() };\n  return daNho.cc;\n", "  return moChungChi();\n", 1)], r'✗ T(5 bật \+ đã cài|6 10 lần /toi cùng biến)', W2),
  ('VS-WALLET2-NHO-MAI', [(T, "if (daNho.bam !== bam)", "if (daNho.bam === null)", 1)], r'✗ (T2 bật \+ đã cài|T5c)', W2),
  # soát vòng 2: bỏ TỪNG biến khỏi băm — mỗi biến một ca T5c "đổi RIÊNG <biến>"
  ('VS-WALLET2-NHO-THIEU-P12', [(T, DS_BIEN, DS_BIEN.replace("'PASS_CHUNG_CHI_P12', ", ''), 1)], r'✗ T5c đổi RIÊNG PASS_CHUNG_CHI_P12', W2),
  ('VS-WALLET2-NHO-THIEU-MAT-KHAU', [(T, DS_BIEN, DS_BIEN.replace("'PASS_MAT_KHAU', ", ''), 1)], r'✗ T5c đổi (mật khẩu|RIÊNG PASS_MAT_KHAU)', W2),
  ('VS-WALLET2-NHO-THIEU-TYPE-ID', [(T, DS_BIEN, DS_BIEN.replace("'PASS_TYPE_ID', ", ''), 1)], r'✗ T5c đổi RIÊNG PASS_TYPE_ID', W2),
  ('VS-WALLET2-NHO-THIEU-TEAM-ID', [(T, DS_BIEN, DS_BIEN.replace("'PASS_TEAM_ID', ", ''), 1)], r'✗ T5c đổi RIÊNG PASS_TEAM_ID', W2),
  ('VS-WALLET2-NHO-THIEU-WWDR', [(T, DS_BIEN, DS_BIEN.replace(", 'PASS_WWDR_PEM'", ''), 1)], r'✗ T5c đổi RIÊNG PASS_WWDR_PEM', W2),
  ('BV-WALLET2-CUA-HAM-CHUNG', [(I, CUA, "    if (!(await theVi.theViBat())) return bao(res, 'KHONG_TIM_THAY');\n    const cc = theVi.docChungChi();\n    if (!cc) return bao(res, 'THE_VI_CHUA_CAI');\n", 1)],
    r'✗ T1 cửa /the-vi', W2),
  ('VS-WALLET2-DEM-LUOT-TRUOC', [(I, CUA + LUOT, LUOT + CUA, 1)], r'✗ A4 lượt bị 503', W1),
  # ── hợp đồng v44 (A3) ──
  ('BV-WALLET2-HD-MAY-DOC', [(H, '"khach.dong_y_phien_ban", "khach.the_vi"]', '"khach.dong_y_phien_ban"]', 1)], r'✗ T9 khối máy đọc: GET /toi', W2),
  ('BV-WALLET2-HD-PHIEN-BAN', [(H, 'PHIEN_BAN: 44\n', 'PHIEN_BAN: 42\n', 1)], r'✗ T9 PHIEN_BAN', W2),
  ('BV-WALLET2-HD-GHI-CHU', [(H, '### Ghi chú v44 — `khach.the_vi`', '### Ghi chú — `khach.the_vi`', 1)], r'✗ T9 có "### Ghi chú v44"', W2),
]


def ban_sao(thay):
  """Chép server/ + hợp đồng ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_wallet2_')
  shutil.copytree(os.path.join(GOC, 'server'), os.path.join(tmp, 'server'), ignore=shutil.ignore_patterns('node_modules'))
  shutil.copy(os.path.join(GOC, H), os.path.join(tmp, H))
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


def chay_bai(tmp, bai):
  r = subprocess.run(['node', os.path.join(GOC, 'cong_cu', bai), '--may-chu', os.path.join(tmp, 'server')], cwd=GOC, capture_output=True, text=True, timeout=300)
  return r.returncode, (r.stdout or '') + (r.stderr or '')


def chay(ten, thay, mau, bai):
  tmp, loi = ban_sao(thay)
  try:
    if loi:
      return ten, 'HỎNG', loi
    ma, ra = chay_bai(tmp, bai)
    hong = [re.sub(r'\x1b\[\d+m', '', l).strip() for l in ra.splitlines() if '✗' in l]
    if not re.search(r'\d+ đạt · \d+ hỏng', ra):
      return ten, 'LẠC', 'bài sập (không in dòng tổng): ' + (ra.strip().splitlines()[-1][:160] if ra.strip() else '')
    if ma == 0:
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
    ra_het, ok = [], True
    for bai in sorted({d[3] for d in DOT_BIEN}):
      ma, ra = chay_bai(tmp, bai)
      m = re.search(r'(\d+) đạt · (\d+) hỏng', re.sub(r'\x1b\[\d+m', '', ra))
      ok = ok and ma == 0 and m is not None and m.group(2) == '0'
      ra_het.append(f'{bai}: {m.group(0) if m else ra[-200:]}')
    return ok, ' · '.join(ra_het)
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


BAI_DOI = ['cong_cu/thu_WALLET2.js', 'cong_cu/thu_KH1.js', 'cong_cu/thu_ANHMON2.js', 'cong_cu/thu_THONGTINMON1.js']


def chay_cay_goc(sha):
  """Cả cây commit `sha` (git archive) + bài thử của HEAD đè lên — khuôn cổng A11. In mọi dòng ✗ + dòng tổng của từng bài."""
  tmp = tempfile.mkdtemp(prefix='dotbien_wallet2_goc_')
  try:
    tar = subprocess.run(['git', 'archive', sha], cwd=GOC, capture_output=True, check=True).stdout
    tarfile.open(fileobj=io.BytesIO(tar)).extractall(tmp, filter='data')
    for b in BAI_DOI:
      open(os.path.join(tmp, b), 'wb').write(subprocess.run(['git', 'show', f'HEAD:{b}'], cwd=GOC, capture_output=True, check=True).stdout)
    os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules'))
    os.symlink(os.path.join(GOC, 'client', 'node_modules'), os.path.join(tmp, 'client', 'node_modules'))   # esbuild của bài dựng giao diện
    for b in BAI_DOI:
      r =subprocess.run(['node', os.path.join(tmp, b)], cwd=tmp, capture_output=True, text=True, timeout=300)
      ra = re.sub(r'\x1b\[\d+m', '', (r.stdout or '') + (r.stderr or ''))
      print(f'== CÂY GỐC {sha} · {b}: thoát {r.returncode}')
      print('\n'.join('   ' + l.strip()[:200] for l in ra.splitlines() if '✗' in l or 'đạt ·' in l or 'sập' in l.lower()))
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


if __name__ == '__main__':
  if '--help' in sys.argv or '-h' in sys.argv:
    print(__doc__); sys.exit(0)
  if '--cay-goc' in sys.argv:
    chay_cay_goc(sys.argv[sys.argv.index('--cay-goc') + 1]); sys.exit(0)
  if '--liet-ke' in sys.argv:
    for t, *_ in DOT_BIEN: print(t)
    sys.exit(0)
  chon = [a for a in sys.argv[1:] if not a.startswith('--')]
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
  print(f'TỔNG {len(kq)} đột biến · BẮT {dem["BẮT"]} · SỐNG {dem["SỐNG"]} · HỎNG {dem["HỎNG"]} · LẠC {dem["LẠC"]}')
  sys.exit(0 if dem['BẮT'] == len(kq) else 1)
