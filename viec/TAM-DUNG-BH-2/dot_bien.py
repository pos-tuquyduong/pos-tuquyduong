#!/usr/bin/env python3
"""TAM-DUNG-BH-2 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/TAM-DUNG-BH-2/dot_bien.py [tên...]            (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/TAM-DUNG-BH-2/dot_bien.py --liet-ke            (chỉ in danh sách)
    python3 viec/TAM-DUNG-BH-2/dot_bien.py --cay-goc <sha>      (bằng chứng ĐỎ: cả cây commit sha + hai bài thử của HEAD)

Khuôn viec/TAM-DUNG-BH-1/dot_bien.py: chép client/src + cong_cu/ + ban_mau_pos/ ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink), thay chuỗi
(mỗi chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy `node <bản sao>/<bài>` (bài tự lấy cây chứa nó).
BẮT = thoát ≠ 0 VÀ có dòng hỏng (`✗` / `[HỎNG]`) khớp mẫu ĐÚNG ca phải bắt. Bài sập / đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG. Không đụng cây thật.
"""
import io, os, re, shutil, subprocess, sys, tarfile, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
N = 'client/src/pages/BanHang/NutTamDungApp.jsx'
CSS = 'client/src/pages/BanHang/banHang.css'
NT = 'client/src/pages/TramIn/NutTamDungTram.jsx'
IX = 'client/src/pages/TramIn/index.jsx'
HTML = 'ban_mau_pos/ban_mau_pos.html'
Q = 'cong_cu/thu_TAMDUNGBH1.js'
TD = 'ban_mau_pos/thu/thu_td.js'

NUT_CSS = ".bh .bh-nut-td { position: relative; flex: none; height: 46px;"

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng hỏng, bài)
DOT_BIEN = [
  # ── nút thật: hai dòng chữ (dòng to = đang ở đâu, dòng nhỏ = bấm để làm gì) ──
  ('BV-TDBH2-DONG-NHO', [(N, "        <small className=\"bh-td2\">{dung ? 'bấm để in' : 'bấm để tạm dừng'}</small>\n", "", 1)], r'✗ A2 ', Q),
  ('VS-TDBH2-DAO-DONG-TO', [(N, "{dung ? 'Đang tạm dừng' : 'Đang in'}", "{dung ? 'Đang in' : 'Đang tạm dừng'}", 1)], r'✗ A2 ', Q),
  ('VS-TDBH2-DAO-DONG-NHO', [(N, "{dung ? 'bấm để in' : 'bấm để tạm dừng'}", "{dung ? 'bấm để tạm dừng' : 'bấm để in'}", 1)], r'✗ A2 ', Q),
  ('VS-TDBH2-LOP-DUNG', [(N, "'bh-nut-td bh-td-dung'", "'bh-nut-td'", 1)], r'✗ A4c', Q),
  ('VS-TDBH2-AN-DT', [(N, "<small className=\"bh-td2\">", "<small className=\"bh-td2 bh-an-dt\">", 1)], r'✗ B6', Q),   # đưa khung chữ ẩn ở điện thoại trở lại
  # ── title + aria-label đủ câu ──
  ('BV-TDBH2-TITLE', [(N, " title={cau} aria-label={cau}>", ">", 1)], r'✗ A2a', Q),
  ('VS-TDBH2-ARIA-RIENG', [(N, "aria-label={cau}>", "aria-label=\"Tạm dừng\">", 1)], r'✗ A2a', Q),
  ('VS-TDBH2-TITLE-KHONG-SO', [(N, "${n > 0 ? ` · ${n} đơn chờ` : ''}", "", 1)], r'✗ A4h', Q),
  # ── hành vi KHÔNG đổi: bấm khi đang in → hỏi lại một câu; bấm khi đang tạm dừng → in tiếp ngay, không hỏi ──
  ('VS-TDBH2-DAO-HUONG', [(N, "onClick={() => doi(!dung)}", "onClick={() => doi(dung)}", 1)], r'✗ A(3|5) ', Q),
  ('BV-TDBH2-HOI', [(N, "    if (tamDung && !window.confirm(CAU_HOI)) return;\n", "", 1)], r'✗ A3 ', Q),
  ('VS-TDBH2-HOI-CA-HAI', [(N, "if (tamDung && !window.confirm(CAU_HOI))", "if (!window.confirm(CAU_HOI))", 1)], r'✗ A5 ', Q),
  ('VS-TDBH2-CAU-HOI-CU', [(N, "cho tới khi bấm lại nút này.'", "cho tới khi bấm In tiếp.'", 1)], r'✗ A3 ', Q),
  ('BV-TDBH2-KHOA', [(N, "disabled={ban} onClick={() => doi(!dung)}", "onClick={() => doi(!dung)}", 1)], r'✗ A8', Q),
  # ── chấm số đơn App chờ: chỉ lúc tạm dừng và > 0 ──
  ('BV-TDBH2-CHAM', [(N, "      {dung && n > 0 && <i className=\"bh-nut-bd-so bh-so-td\">{n}</i>}\n", "", 1)], r'✗ A4d', Q),
  ('VS-TDBH2-CHAM-LUON', [(N, "{dung && n > 0 && <i", "{n > 0 && <i", 1)], r'✗ A2 ', Q),
  ('VS-TDBH2-CHAM-1', [(N, "{dung && n > 0 && <i", "{dung && n > 1 && <i", 1)], r'✗ A4g', Q),
  ('VS-TDBH2-CHAM-0', [(N, "{dung && n > 0 && <i", "{dung && n >= 0 && <i", 1)], r'✗ A4e', Q),
  # ── kiểu: một hàng 46 px, nền vàng, chữ giống nhau ở mọi cỡ màn, chấm số luôn hiện ──
  ('VS-TDBH2-CAO', [(CSS, NUT_CSS, ".bh .bh-nut-td { position: relative; flex: none; height: 48px;", 1)], r'✗ C2 ', Q),
  ('VS-TDBH2-DEM-RONG', [(CSS, "align-items: center; padding: 0 6px; border: 1px solid var(--vang);", "align-items: center; padding: 0 30px; border: 1px solid var(--vang);", 1)], r'✗ C1 ', Q),
  ('VS-TDBH2-DEM-HOI-RONG', [(CSS, "align-items: center; padding: 0 6px; border: 1px solid var(--vang);", "align-items: center; padding: 0 12px; border: 1px solid var(--vang);", 1)], r'✗ C1 ', Q),   # soát vòng 1: viên thông báo / tên quán bị bóp thêm 12 px
  ('VS-TDBH2-CHU-NHO-TO', [(CSS, ".bh-td2 { font-size: 10px;", ".bh-td2 { font-size: 18px;", 1)], r'✗ C1 ', Q),
  ('BV-TDBH2-NEN-VANG', [(CSS, ".bh .bh-nut-td.bh-td-dung { background: #fde68a; border-color: #d97706; color: #78350f; }\n", "", 1)], r'✗ C7', Q),
  ('VS-TDBH2-CHAM-AN', [(CSS, ".bh-td-chu { display: flex; flex-direction: column; text-align: left; }\n", ".bh-td-chu { display: flex; flex-direction: column; text-align: left; }\n.bh-nut-td .bh-so-td { display: none; }\n", 1)], r'✗ C(4|5) ', Q),
  ('VS-TDBH2-DANG-GON', [(CSS, ".bh-td2 { font-size: 10px; font-weight: 600; line-height: 12px; }\n", ".bh-td2 { font-size: 10px; font-weight: 600; line-height: 12px; }\n@media (max-width: 1024px) { .bh-td2 { display: none; } }\n", 1)], r'✗ C1b', Q),
  # ── lượt 2 (chủ quán duyệt 19:56): trang Trạm in — MỘT nút hai dòng, cùng chữ với Bán hàng, hành vi không đổi ──
  ('BV-TDBH2-TRAM-DONG-NHO', [(NT, "        <small className=\"tt-nho\" style={{ display: 'block', fontSize: 11, fontWeight: 600 }}>{dung ? 'bấm để in' : 'bấm để tạm dừng'}</small>\n", "", 1)], r'✗ D1 ', Q),
  ('VS-TDBH2-TRAM-DAO-DONG-TO', [(NT, "{dung ? 'Đang tạm dừng' : 'Đang in'}", "{dung ? 'Đang in' : 'Đang tạm dừng'}", 1)], r'✗ D1 ', Q),
  ('VS-TDBH2-TRAM-DAO-DONG-NHO', [(NT, "{dung ? 'bấm để in' : 'bấm để tạm dừng'}", "{dung ? 'bấm để tạm dừng' : 'bấm để in'}", 1)], r'✗ D1 ', Q),
  ('VS-TDBH2-TRAM-CHU-KHAC-BAN-HANG', [(NT, "{dung ? 'bấm để in' : 'bấm để tạm dừng'}", "{dung ? 'bấm để in tiếp' : 'bấm để tạm dừng'}", 1)], r'✗ D3 ', Q),
  ('BV-TDBH2-TRAM-TITLE', [(NT, " title={cau} aria-label={cau}", "", 1)], r'✗ D1b', Q),
  ('VS-TDBH2-TRAM-DAO-HUONG', [(NT, "inTramApi.tamDungApp(!dung)", "inTramApi.tamDungApp(dung)", 1)], r'✗ D2b', Q),
  ('VS-TDBH2-TRAM-XONG-DAO', [(NT, "dung ? 'Đã in tiếp đơn App' : 'Đã tạm dừng in đơn App'", "dung ? 'Đã tạm dừng in đơn App' : 'Đã in tiếp đơn App'", 1)], r'✗ D2 ', Q),
  ('VS-TDBH2-TRAM-HOI', [(NT, "onClick={() => lam(", "onClick={() => window.confirm('Chắc chưa?') && lam(", 1)], r'✗ D2 ', Q),   # Trạm in vốn KHÔNG hỏi — thêm câu hỏi là đổi hành vi
  ('BV-TDBH2-TRAM-KHOA', [(NT, "disabled={ban} title=", "title=", 1)], r'✗ D5 ', Q),
  ('BV-TDBH2-TRAM-SO-CHO', [(NT, "      {dung && <b style={{ color: '#ca8a04' }}>{soCho} đơn App chờ in</b>}\n", "", 1)], r'✗ D3c', Q),
  ('VS-TDBH2-TRAM-SO-CHO-LUON', [(NT, "{dung && <b style", "{<b style", 1)], r'✗ D1 ', Q),
  ('VS-TDBH2-TRAM-NEN-GIONG', [(NT, "background: '#fde68a'", "background: '#fff'", 1)], r'✗ D6', Q),
  ('BV-TDBH2-TRAM-GAN', [(IX, "            <NutTamDungTram dung={!!tt.tam_dung_app} soCho={tt.so_app_cho} ban={ban} lam={lam} />   {/* TAM-DUNG-BH-2: một nút hai dòng như Bán hàng */}\n", "", 1)], r'✗ D8 ', Q),
  ('VS-TDBH2-TRAM-GAN-THIEU-LAM', [(IX, "ban={ban} lam={lam} />", "ban={ban} />", 1)], r'✗ D8 ', Q),
  ('VS-TDBH2-TRAM-NUT-CU', [(IX, "import NutTamDungTram from './NutTamDungTram';   // TAM-DUNG-BH-2", "import NutTamDungTram from './NutTamDungTram';   // TAM-DUNG-BH-2\nconst CU = 'In tiếp đơn App';", 1)], r'✗ D8b', Q),
  # ── bản mẫu ──
  ('BV-TD2-BAN-MAU-DONG-NHO', [(HTML, "<small class=\"td2\">${tam?'bấm để in':'bấm để tạm dừng'}</small>", "", 1)], r'\[HỎNG\] T1 ', TD),
  ('VS-TD2-BAN-MAU-DAO-DONG-TO', [(HTML, "${tam?'Đang tạm dừng':'Đang in'}", "${tam?'Đang in':'Đang tạm dừng'}", 1)], r'\[HỎNG\] T1 ', TD),
  ('BV-TD2-BAN-MAU-TITLE', [(HTML, " title=\"${cau}\" aria-label=\"${cau}\"", "", 1)], r'\[HỎNG\] T1d', TD),
  ('VS-TD2-BAN-MAU-CAU-HOI-CU', [(HTML, "cho tới khi bấm lại nút này'", "cho tới khi bấm In tiếp'", 1)], r'\[HỎNG\] T2b', TD),
  ('VS-TD2-BAN-MAU-THONG-BAO-CU', [(HTML, "bấm lại nút \"Đang tạm dừng\" để in`", "bấm In tiếp để in`", 1)], r'\[HỎNG\] T5d', TD),
  ('BV-TD2-BAN-MAU-HOI', [(HTML, "'inTiepApp()':'S.hoiTD=true;ve()'", "'inTiepApp()':'tamDungApp()'", 1)], r'\[HỎNG\] T2b', TD),
  ('VS-TD2-BAN-MAU-HOI-CA-HAI', [(HTML, "${tam?'inTiepApp()':'S.hoiTD=true;ve()'}", "S.hoiTD=true;ve()", 1)], r'\[HỎNG\] T6b', TD),
  ('BV-TD2-BAN-MAU-CHAM', [(HTML, "${tam&&n?`<i class=\"so-td\">${n}</i>`:''}", "", 1)], r'\[HỎNG\] T5b', TD),
  ('VS-TD2-BAN-MAU-CHAM-0', [(HTML, "${tam&&n?`<i", "${tam?`<i", 1)], r'\[HỎNG\] T4c', TD),
  ('VS-TD2-BAN-MAU-CHAM-AN', [(HTML, "  .so-td{display:inline-block;", "  .so-td{display:none;", 1)], r'\[HỎNG\] T11c', TD),
  ('VS-TD2-BAN-MAU-DANG-GON', [(HTML, "  .nut-td.tam-dung{background:#fde68a;border-color:#d97706;color:#78350f}\n",
    "  .nut-td.tam-dung{background:#fde68a;border-color:#d97706;color:#78350f}\n  @media (max-width:760px){ .nut-td .td2{display:none} }\n", 1)], r'\[HỎNG\] T11c', TD),
  ('BV-TD2-BAN-MAU-NEN-VANG', [(HTML, "  .nut-td.tam-dung{background:#fde68a;border-color:#d97706;color:#78350f}\n", "", 1)], r'\[HỎNG\] T4d', TD),
  ('VS-TD2-BAN-MAU-NEN-GIONG', [(HTML, ".nut-td.tam-dung{background:#fde68a;", ".nut-td.tam-dung{background:#fff;", 1)], r'\[HỎNG\] T4d', TD),
  ('VS-TD2-BAN-MAU-AN-DT-CU', [(HTML, "<small class=\"td2\">", "<small class=\"td2 an-dt\">", 1)], r'\[HỎNG\] T11b', TD),
]


def ban_sao(thay):
  """Chép client/src + cong_cu/ + ban_mau_pos/ ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_tdbh2_')
  bo = shutil.ignore_patterns('node_modules')
  for d in ('cong_cu', 'ban_mau_pos', os.path.join('client', 'src')):
    shutil.copytree(os.path.join(GOC, d), os.path.join(tmp, d), ignore=bo)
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


def chay_bai(tmp, bai):
  r = subprocess.run(['node', os.path.join(tmp, bai)], cwd=tmp, capture_output=True, text=True, timeout=300)
  return r.returncode, re.sub(r'\x1b\[\d+m', '', (r.stdout or '') + (r.stderr or ''))


def chay(ten, thay, mau, bai):
  tmp, loi = ban_sao(thay)
  try:
    if loi:
      return ten, 'HỎNG', loi
    ma, ra = chay_bai(tmp, bai)
    hong = [l.strip() for l in ra.splitlines() if '✗' in l or '[HỎNG]' in l]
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
      m = re.search(r'(\d+) đạt · (\d+) hỏng', ra)
      ok = ok and ma == 0 and m is not None and m.group(2) == '0'
      ra_het.append(f'{bai}: {m.group(0) if m else ra[-200:]}')
    return ok, ' · '.join(ra_het)
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


BAI_DOI = [Q, TD]


def chay_cay_goc(sha):
  """Cả cây commit `sha` (git archive) + bài thử của HEAD đè lên — khuôn cổng A11. In mọi dòng hỏng + dòng tổng của từng bài."""
  tmp = tempfile.mkdtemp(prefix='dotbien_tdbh2_goc_')
  try:
    tar = subprocess.run(['git', 'archive', sha], cwd=GOC, capture_output=True, check=True).stdout
    tarfile.open(fileobj=io.BytesIO(tar)).extractall(tmp, filter='data')
    for b in BAI_DOI:
      open(os.path.join(tmp, b), 'wb').write(subprocess.run(['git', 'show', f'HEAD:{b}'], cwd=GOC, capture_output=True, check=True).stdout)
    os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules'))
    os.symlink(os.path.join(GOC, 'client', 'node_modules'), os.path.join(tmp, 'client', 'node_modules'))
    for b in BAI_DOI:
      ma, ra = chay_bai(tmp, b)
      print(f'== CÂY GỐC {sha} · {b}: thoát {ma}')
      print('\n'.join('   ' + l.strip()[:200] for l in ra.splitlines() if '✗' in l or '[HỎNG]' in l or 'đạt ·' in l or 'CHƯA KIỂM' in l))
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
