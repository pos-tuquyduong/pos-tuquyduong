#!/usr/bin/env python3
"""TRAM-MAC-1 — đột biến cho MỖI chỗ chặn / chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/TRAM-MAC-1/dot_bien.py [tên...]             (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/TRAM-MAC-1/dot_bien.py --liet-ke             (chỉ in danh sách)
    python3 viec/TRAM-MAC-1/dot_bien.py --cay-goc <sha>       (bằng chứng ĐỎ như cổng A11: cả cây commit sha + bài thử hiện tại; --bai <file> chỉ một bài)
    python3 viec/TRAM-MAC-1/dot_bien.py --so-ca <sha>         (in "SỐ CA <bài>: <N>" của mọi bài đổi, chạy trên cây hiện tại)

Khuôn viec/TRAM-2MAY-1/dot_bien.py: chép server/, client/src/, tram_in/ ra thư mục tạm (BẢN CHÉP THẬT), thay chuỗi (mỗi chuỗi phải khớp ĐÚNG số lần
ghi sẵn — không khớp là HỎNG, K3), chạy `node cong_cu/thu_TRAMMAC1.js --goc <bản sao>`. BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt.
Phần [E] chạy trạm thật + Chromium: mỗi đột biến ~1 phút, chạy 3 luồng.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
BAI = 'cong_cu/thu_TRAMMAC1.js'
HD, R, B72 = 'server/utils/hangDoiIn.js', 'server/routes/in.js', 'server/nang_cap/072_mac_may_in.js'
TT, TM, TI = 'tram_in/tram_in.js', 'tram_in/tim_may.js', 'client/src/pages/TramIn/index.jsx'
TMM = 'client/src/pages/TramIn/MayInMac.jsx'
HOC = "  try { await hocDiaChi(diaChi); } catch (e) { console.error('In TRAM-MAC-1 học địa chỉ:', e.message); }\n"

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── POS: hocDiaChi — ba khoá (IP nội bộ, MAC, tu) + luật học / cảnh báo / đổi ──
  ('BV-KIEM-IP-NOI-BO', [(HD, "!ipNoiBo(b.ip) || ", "", 1)], r'✗ S4 '),
  ('VS-NOI-BO-172-RONG', [(HD, r"172\.(1[6-9]|2\d|3[01])\.", r"172\.", 1)], r'✗ S4 '),
  ('VS-NOI-BO-THIEU-10', [(HD, r"/^(10\.|192\.168\.", r"/^(192\.168\.", 1)], r'✗ S4b '),
  ('BV-KIEM-MAC', [(HD, "!macHopLe(b.mac) || ", "", 1)], r'✗ S4[cd] '),
  ('VS-MAC-NHAN-MULTICAST', [(HD, " && !(parseInt(m, 16) & 1)", "", 1)], r'✗ S4d '),
  ('VS-MAC-NHAN-00', [(HD, "m !== '00:00:00:00:00:00' && ", "", 1)], r'✗ S4d '),
  ('BV-KIEM-TU', [(HD, " || b.tu !== ip[k]", "", 1)], r'✗ S7b '),
  ('BV-DOI-KHI-MAC-KHAC', [(HD, "    } else if (m.mac === b.mac && ", "    } else if (m.mac && ", 1)], r'✗ S3 '),
  ('BV-KIEU-IP', [(HD, "typeof ip === 'string' && ", "", 1)], r'✗ S4e '),
  ('BV-KIEU-MAC', [(HD, "typeof m === 'string' && ", "", 1)], r'✗ S4e '),
  ('BV-CANH-CHAN-DOI', [(HD, " && !m.canh && ", " && ", 1)], r'✗ S8 '),
  ('BV-MAY-KHAC-CHAN-DOI', [(HD, " && !Object.keys(ip).some((x) => ip[x] === b.ip && mac[x]?.mac !== b.mac)", "", 1)], r'✗ S8b '),
  ('BV-BOC-LOI-HOC', [(HD, HOC, "  await hocDiaChi(diaChi);\n", 1)], r'✗ S9 '),
  # (vòng sửa 2) khoá chống đua của câu ghi — phần [R] chen một lần ghi giữa câu đọc và câu ghi
  ('BV-KHOA-DUA', [(HD, " AND ip = ? AND mac = ?', [JSON.stringify(ip), JSON.stringify(mac), r.ip, r.mac]", "', [JSON.stringify(ip), JSON.stringify(mac)]", 1)], r'✗ R[12] '),
  ('VS-KHOA-DUA-CHI-IP', [(HD, " AND ip = ? AND mac = ?', [JSON.stringify(ip), JSON.stringify(mac), r.ip, r.mac]", " AND ip = ?', [JSON.stringify(ip), JSON.stringify(mac), r.ip]", 1)], r'✗ R2 '),
  ('VS-KHOA-DUA-CHI-MAC', [(HD, " AND ip = ? AND mac = ?', [JSON.stringify(ip), JSON.stringify(mac), r.ip, r.mac]", " AND mac = ?', [JSON.stringify(ip), JSON.stringify(mac), r.mac]", 1)], r'✗ R1 '),
  ('VS-DE-MAC-KHI-KHAC', [(HD, "      else m.canh = { mac: b.mac, ip: b.ip, luc: getNow() };", "      else m.mac = b.mac;", 1)], r'✗ S2 '),
  ('BV-HET-CANH', [(HD, "      else if (m.mac === b.mac) { if (!m.canh) continue; delete m.canh; }", "      else if (m.mac === b.mac) continue;", 1)], r'✗ S2b '),
  ('BV-DOI-THEO-CUNG-IP', [(HD, "      for (const x of Object.keys(ip)) if (ip[x] === cu) ip[x] = b.ip;", "      ip[k] = b.ip;", 1)], r'✗ S6 '),
  ('VS-DOI-THEO-MOI-MAY', [(HD, "if (ip[x] === cu) ip[x] = b.ip;", "ip[x] = b.ip;", 1)], r'✗ (S2c|S6) '),
  ('BV-GHI-DOI', [(HD, "      m.doi = { cu, moi: b.ip, luc: getNow() };\n", "", 1)], r'✗ S2c '),
  ('BV-HOC-DIA-CHI', [(HD, HOC, "", 1)], r'✗ S1 '),
  ('VS-HOC-SAU-DOC-TRAM', [(HD, HOC, "", 1),
    (HD, "  const t = await docTram();\n  await donHang();\n  await themDonApp(t);", "  const t = await docTram();\n  await hocDiaChi(diaChi);\n  await donHang();\n  await themDonApp(t);", 1)], r'✗ S2c '),
  ('BV-CAU-HINH-MAC', [(HD, "ip: t.ip, mac, nhip_giay", "ip: t.ip, nhip_giay", 1)], r'✗ (S0|S1) '),
  ('BV-QUEN-MAC-O-TRONG', [(HD, ".filter(([k]) => ip[k])", "", 1)], r'✗ S7c '),
  ('VS-PUT-XOA-HET-MAC', [(HD, "Object.fromEntries(Object.entries((await docTram()).mac).filter(([k]) => ip[k]))", "{}", 1)], r'✗ S7 '),
  ('BV-BUOC-072', [(B72, "  await themCot('pos_tram_in', \"mac TEXT NOT NULL DEFAULT '{}'\");\n", "", 1)], r'✗ D1 '),
  # ── route ──
  ('BV-ROUTE-DIA-CHI', [(R, "H.tramNhan(req.body?.may, req.body?.dia_chi)", "H.tramNhan(req.body?.may)", 1)], r'✗ S1 '),
  ('BV-GET-MAC', [(R, "ip: t.ip, mac: t.mac } });", "ip: t.ip } });", 1)], r'✗ (S1|C5) '),
  ('BV-TEP-TIM-MAY', [(R, "'tim_may.js', ", "", 1)], r'✗ C5 '),
  # ── trạm: tim_may.js ──
  ('BV-ARP-CHUAN-HOA', [(TM, ".join(':').toUpperCase()", ".join(':')", 1)], r'✗ (U1|U2b|E1) '),
  ('VS-ARP-NHAN-MULTICAST', [(TM, " && !(parseInt(mac, 16) & 1)", "", 1)], r'✗ (U1|U2) '),
  ('VS-ARP-NHAN-00', [(TM, "mac !== '00:00:00:00:00:00' && ", "", 1)], r'✗ U2 '),
  ('VS-MANG-BO-NOI-BO', [(TM, "NOI_BO.test(g.address || '') && ", "", 1)], r'✗ U3 '),
  ('VS-MANG-NHAN-32', [(TM, "Number(String(g.cidr).split('/')[1]) <= 30", "Number(String(g.cidr).split('/')[1]) <= 32", 1)], r'✗ U3 '),
  ('BV-TRAN-CUA-SO', [(TM, "    const o = Math.min(co, TRAN_DIA_CHI);", "    const o = co;", 1)], r'✗ U3e '),
  ('VS-TRAN-TONG', [(TM, "  return [...ra].slice(0, TRAN_DIA_CHI);", "  return [...ra];", 1)], r'✗ U3f '),
  ('VS-DAI-GOM-MANG-QUANG-BA', [(TM, "if (a !== dau && a !== dau + co - 1 && a !== may)", "if (a !== may)", 1)], r'✗ U3b '),
  ('VS-DAI-GOM-CHINH-MAY', [(TM, " && a !== may)", ")", 1)], r'✗ U3b '),
  ('VS-DAI-CO-DINH-24', [(TM, "    const co = 2 ** (32 - Number(p));", "    const co = 256;", 1)], r'✗ U3c '),
  ('BV-TRAN-SONG-SONG', [(TM, "Math.min(DO_SONG_SONG, ds.length)", "ds.length", 1)], r'✗ U6 '),
  ('VS-TIM-NGOAI-DAI', [(TM, "dsMac.includes(m) && trong.has(ip) && ", "dsMac.includes(m) && ", 1)], r'✗ U5 '),
  ('VS-TIM-MAC-KHAC', [(TM, "if (dsMac.includes(m) && trong.has(ip)", "if (trong.has(ip)", 1)], r'✗ (U5|E4) '),
  ('BV-BO-QUA-IP-CU', [(TM, "uuTien[dsMac.indexOf(m)] !== ip && ", "", 1)], r'✗ (U5b|U5d|E2) '),
  ('VS-BO-IP-CU-MOI-MAY', [(TM, "uuTien[dsMac.indexOf(m)] !== ip", "!uuTien.includes(ip)", 1)], r'✗ U5d '),
  ('BV-UU-TIEN-CHUA-IP', [(TM, "chua(b) - chua(a) || ", "", 1)], r'✗ U3h '),
  ('VS-UU-TIEN-MANG-LON', [(TM, "Number(b[1]) - Number(a[1])", "Number(a[1]) - Number(b[1])", 1)], r'✗ U3g '),
  ('BV-UU-TIEN-TRUYEN', [(TT, ", uuTien: canDo.map((k) => cauHinh.ip[k]) }", " }", 1)], r'✗ E2 '),
  ('BV-NEN-DO-DU-LUOT', [(TM, "mat >= MAT_LIEN_TIEP && ", "mat >= 1 && ", 1)], r'✗ (U4b|E2b) '),
  ('VS-NEN-DO-THUA-LUOT', [(TM, "mat >= MAT_LIEN_TIEP && ", "mat > MAT_LIEN_TIEP && ", 1)], r'✗ (U4|E2b|E3|E5) '),
  ('BV-NEN-DO-TRAN-GIO', [(TM, " && bayGio - doLuc >= DO_LAI_MS", "", 1)], r'✗ (U4c|E4) '),
  ('VS-NEN-DO-TRAN-LECH', [(TM, "bayGio - doLuc >= DO_LAI_MS", "bayGio - doLuc > DO_LAI_MS", 1)], r'✗ U4c '),
  ('BV-NEN-DO-MAC', [(TM, "!!coMac && ", "", 1)], r'✗ U4e '),
  # ── trạm: tram_in.js ──
  ('BV-A3-KHOI-DONG', [(TT, "{ mat: T.MAT_LIEN_TIEP - 1, doLuc", "{ mat: 0, doLuc", 1)], r'✗ E3 '),
  ('BV-A3-DOI-MANG', [(TT, "    if (doiMang) { s.mat = Math.max(s.mat, T.MAT_LIEN_TIEP - 1); s.doLuc = -Infinity; }\n", "", 1)], r'✗ E5b? '),
  ('BV-DOI-MANG-DAT-LAI-KHUNG', [(TT, " s.doLuc = -Infinity; }", " }", 1)], r'✗ E5b '),
  ('VS-DOI-MANG-CHI-LUC-BAT', [(TT, "const doiMang = mang.join() !== kyMang;", "const doiMang = kyMang === null;", 1)], r'✗ E5 '),
  ('BV-GHI-LAN-DO', [(TT, "    s.doLuc = Date.now();\n", "", 1)], r'✗ E4 '),
  ('VS-BAO-SAN-SANG-IP-CHUA-NHAN', [(TT, "    dia_chi[k] = { ip: moi,", "    may[k] = await M.hoiTrangThai(k, moi, CONG_MAY);\n    dia_chi[k] = { ip: moi,", 1)], r'✗ (E2c|E6) '),
  ('BV-HOI-LAI-NGAY', [(TT, "  if (!lenh) return Object.values(dia_chi).some((d) => d.ip !== d.tu);", "  if (!lenh) return false;", 1)], r'✗ E2c '),
  ('VS-HOI-DON-DAP', [(TT, "  if (!lenh) return Object.values(dia_chi).some((d) => d.ip !== d.tu);", "  if (!lenh) return true;", 1)], r'✗ E4b '),
  ('VS-BAO-TU-SAI', [(TT, "{ ip: moi, mac: cauHinh.mac[k], tu: cauHinh.ip[k] }", "{ ip: moi, mac: cauHinh.mac[k], tu: moi }", 1)], r'✗ E2 '),
  ('BV-BAO-DIA-CHI', [(TT, "goiPos('/may/nhan', { may, dia_chi })", "goiPos('/may/nhan', { may })", 1)], r'✗ E1 '),
  ('BV-DOC-ARP-HOC', [(TT, "if (traLoi.length && Date.now() - docArpLuc >= DOC_ARP_MS) {", "if (false) {", 1)], r'✗ E1 '),
  # ── màn Trạm in ──
  ('BV-MAN-LUON-NULL', [(TMM, "  if (!m?.mac) return null;", "  return null;", 1)], r'✗ C[123] '),
  ('BV-MAN-CANH', [(TMM, "{m.canh && <div", "{false && <div", 1)], r'✗ C3 '),
  ('VS-MAN-CANH-MAU-XAM', [(TMM, "fontSize: 12, color: '#dc2626'", "fontSize: 12, color: '#64748b'", 1)], r'✗ C3 '),
  ('BV-MAN-DOI', [(TMM, "{m.doi ? ", "{false ? ", 1)], r'✗ C2 '),
  ('VS-LUU-GHI-IP-CU', [(TMM, "? ip[x] : moi[x]", "? ip[x] : ip[x]", 1)], r'✗ C6 '),
  ('BV-LUU-DOC-LAI', [(TI, "gopIpKhiLuu(ip, goc, (await inTramApi.tram()).data.ip || {})", "gopIpKhiLuu(ip, goc, goc)", 1)], r'✗ C7 '),
  ('BV-GAN-MAC-MAY', [(TI, "<MacMayIn m={t.mac?.[k]} />", "<MacMayIn m={null} />", 1)], r'✗ C7 '),
]


def ban_sao(thay):
  """Chép server/ + client/src/ + tram_in/ ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_trammac1_')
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
  tmp = tempfile.mkdtemp(prefix='dotbien_trammac1_cay_')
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
  with ThreadPoolExecutor(max_workers=3) as ex:
    kq = list(ex.map(lambda d: chay(*d), ds))
  for ten, tt, ghi in kq: print(f'{tt:5} {ten} — {ghi}')
  dem = {t: sum(1 for _, x, _ in kq if x == t) for t in ('BẮT', 'SỐNG', 'HỎNG', 'LẠC')}
  print(f"TỔNG: {len(kq)} đột biến · BẮT {dem['BẮT']} · SỐNG {dem['SỐNG']} · HỎNG {dem['HỎNG']} · LẠC {dem['LẠC']}")
  sys.exit(0 if dem['BẮT'] == len(kq) else 1)
