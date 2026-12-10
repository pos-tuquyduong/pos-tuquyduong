#!/usr/bin/env python3
"""TAM-DUNG-BH-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/TAM-DUNG-BH-1/dot_bien.py [tên...]            (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/TAM-DUNG-BH-1/dot_bien.py --liet-ke            (chỉ in danh sách)
    python3 viec/TAM-DUNG-BH-1/dot_bien.py --cay-goc <sha>      (bằng chứng ĐỎ: cả cây commit sha + hai bài thử của HEAD)

Khuôn viec/QUAN-TT-1/dot_bien.py: chép client/src + cong_cu/ + ban_mau_pos/ ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink), thay chuỗi
(mỗi chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy `node <bản sao>/<bài>` (bài tự lấy cây chứa nó).
BẮT = thoát ≠ 0 VÀ có dòng hỏng (`✗` / `[HỎNG]`) khớp mẫu ĐÚNG ca phải bắt. Bài sập / đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG. Không đụng cây thật.
"""
import io, os, re, shutil, subprocess, sys, tarfile, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
N = 'client/src/pages/BanHang/NutTamDungApp.jsx'
BHM = 'client/src/pages/BanHang/BanHangMoi.jsx'
CSS = 'client/src/pages/BanHang/banHang.css'
TTI = 'client/src/components/ThanhTramIn.jsx'
TI = 'client/src/utils/tramIn.js'
HTML = 'ban_mau_pos/ban_mau_pos.html'
Q = 'cong_cu/thu_TAMDUNGBH1.js'
TD = 'ban_mau_pos/thu/thu_td.js'

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng hỏng, bài)
DOT_BIEN = [
  # ── nút thật: hỏi lại (A1 phiếu: chỉ khi Tạm dừng) ──
  ('BV-TDBH1-HOI', [(N, "    if (tamDung && !window.confirm(CAU_HOI)) return;\n", "", 1)], r'✗ A3 ', Q),
  ('VS-TDBH1-HOI-CA-HAI', [(N, "if (tamDung && !window.confirm(CAU_HOI))", "if (!window.confirm(CAU_HOI))", 1)], r'✗ A5 ', Q),
  ('VS-TDBH1-IN-TIEP-DAO', [(N, "onClick={() => doi(false)}", "onClick={() => doi(true)}", 1)], r'✗ A5 ', Q),
  # ── trạm chưa bật (A3 phiếu) ──
  ('BV-TDBH1-BAT', [(N, "if (!tt?.bat) return null;", "if (!tt) return null;", 1)], r'✗ A1 ', Q),
  ('VS-TDBH1-TRAM-TAT', [(N, "if (!tt?.bat) return null;", "if (!tt?.bat || !tt.tram_song) return null;", 1)], r'✗ A2c', Q),   # soát vòng 1 (R2)
  # ── lỗi mạng: báo lỗi chuẩn, trạng thái không đổi giả (A2 phiếu) ──
  ('BV-TDBH1-BAO-LOI', [(N, " baoLoi('Chưa làm được', lyDoLoi(e)); }", " }", 1)], r'✗ A6 ', Q),
  ('VS-TDBH1-DAT-GIA', [(N, "} catch (e) { baoLoi(", "} catch (e) { setTt((t) => ({ ...t, tam_dung_app: tamDung })); baoLoi(", 1)], r'✗ A6b', Q),
  ('VS-TDBH1-MAT-MANG-XOA', [(TTI, "      } catch (e) { if (!tat && e?.code", "      } catch (e) { ganTomTat(null); if (!tat && e?.code", 1)], r'✗ A6d', Q),
  ('BV-TDBH1-KHOA', [(N, "<button disabled={ban} onClick={() => doi(false)}>", "<button onClick={() => doi(false)}>", 1)], r'✗ A8 ', Q),
  # ── cùng nguồn với Trạm in: đọc lại máy chủ, số đơn App chờ (A2 phiếu) ──
  ('BV-TDBH1-DOC-LAI', [(N, "      await inTramApi.tomTat().then(ganTomTat, () => {});", "      setTt((t) => ({ ...t, tam_dung_app: tamDung }));", 1)], r'✗ A4c', Q),
  ('VS-TDBH1-SO-CHO', [(N, "const n = tt.so_app_cho || 0;", "const n = tt.so_cho || 0;", 1)], r'✗ A4c', Q),
  # ── MỘT vòng hỏi: thanh trạm in gán tóm tắt dùng chung, nút chỉ nghe (chủ quán đồng ý 10.12 — Q1) ──
  ('BV-TDBH1-THANH-GHI', [(TTI, "        ganTomTat(r);\n", "", 1)], r'✗ A2 ', Q),
  ('VS-TDBH1-VONG-RIENG', [(N, "  useEffect(() => ngheTomTat(setTt), []);",
    "  useEffect(() => { const h = setInterval(() => inTramApi.tomTat().then(ganTomTat, () => {}), 10000); const bo = ngheTomTat(setTt); return () => { clearInterval(h); bo(); }; }, []);", 1)], r'✗ A2b', Q),
  ('VS-TDBH1-NGHE-TRE', [(TI, "nguoiNghe.add(f); f(tomTatChung); return", "nguoiNghe.add(f); return", 1)], r'✗ A2d', Q),
  # ── soát vòng 2: một nguồn cho cả thanh lẫn nút, thôi nghe, xoá khi gỡ Layout, khoá nút Tạm dừng, đọc lại hỏng ──
  ('BV-TDBH1-THANH-NGHE', [(TTI, "  useEffect(() => ngheTomTat(setTt), []);\n", "", 1)], r'✗ A4f', Q),
  ('VS-TDBH1-HAI-NGUON', [(TTI, "  useEffect(() => ngheTomTat(setTt), []);\n", "", 1),
    (TTI, "        ganTomTat(r);\n", "        setTt(r);\n        ganTomTat(r);\n", 1)], r'✗ A4f', Q),   # đưa đúng lỗi vòng 2 trở lại
  ('BV-TDBH1-THOI-NGHE', [(TI, "return () => { nguoiNghe.delete(f); };", "return () => {};", 1)], r'✗ A9 ', Q),
  ('BV-TDBH1-GO-XOA', [(TTI, " ganTomTat(null); };   // gỡ Layout", " };   // gỡ Layout", 1)], r'✗ A10', Q),
  ('BV-TDBH1-KHOA-TD', [(N, "<button className=\"bh-nut-td\" disabled={ban} onClick", "<button className=\"bh-nut-td\" onClick", 1)], r'✗ A8c', Q),
  ('VS-TDBH1-DOC-LAI-NEM', [(N, ".then(ganTomTat, () => {});", ".then(ganTomTat);", 1)], r'✗ A6e', Q),
  # ── vòng sửa 4 (soát vòng 3): thanh cũng thôi nghe, lần hỏi đang bay lúc gỡ, dạng gọn ở máy tính bảng ≤ 1024 px ──
  ('BV-TDBH1-THANH-THOI-NGHE', [(TTI, "  useEffect(() => ngheTomTat(setTt), []);", "  useEffect(() => { ngheTomTat(setTt); }, []);", 1)], r'✗ A11', Q),   # = S1
  ('VS-TDBH1-GAN-SAU-GO', [(TTI, "        if (tat) return;\n        datMang('loi_hoi', false);\n        ganTomTat(r);\n",
    "        ganTomTat(r);\n        if (tat) return;\n        datMang('loi_hoi', false);\n", 1)], r'✗ A12', Q),   # = S3
  ('VS-TDBH1-BANG-MOC', [(CSS, "@media (max-width: 1024px) {", "@media (max-width: 768px) {", 1)], r'✗ C6 (769|820)', Q),
  # ── chấm số đơn chờ trên In tiếp — chỉ điện thoại (Q2) ──
  ('VS-TDBH1-CHAM-1', [(N, "{n > 0 && <i className", "{n > 1 && <i className", 1)], r'✗ A4g', Q),   # soát vòng 2: ngưỡng ngay trên 0
  ('BV-TDBH1-CHAM', [(N, "{n > 0 && <i className=\"bh-nut-bd-so bh-so-td\">{n}</i>}", "", 1)], r'✗ A4d', Q),
  ('VS-TDBH1-CHAM-0', [(N, "{n > 0 && <i className", "{n >= 0 && <i className", 1)], r'✗ A4e', Q),
  ('VS-TDBH1-CHAM-MAY-TINH', [(CSS, ".bh-tam-dung .bh-so-td { display: none; top: -3px;", ".bh-tam-dung .bh-so-td { top: -3px;", 1)], r'✗ C4 ', Q),
  ('BV-TDBH1-CHAM-DT', [(CSS, "  .bh-tam-dung .bh-so-td { display: block; }\n", "", 1)], r'✗ C5 ', Q),
  ('VS-TDBH1-CHAM-NHO-RA', [(CSS, "display: none; top: -3px; right: -2px; }", "display: none; top: -8px; right: -2px; }", 1)], r'✗ C5 ', Q),
  # ── gắn ở hàng trên màn Bán hàng ──
  ('BV-TDBH1-GAN', [(BHM, "        <NutTamDungApp />\n", "", 1)], r'✗ B1', Q),
  ('VS-TDBH1-GAN-SAI-CHO', [(BHM, "        <NutTamDungApp />\n", "", 1),
    (BHM, "      <DaiBanKhongKiem />\n", "      <DaiBanKhongKiem />\n      <NutTamDungApp />\n", 1)], r'✗ B2', Q),
  ('VS-TDBH1-GAN-TRONG-CAI-DAT', [(BHM, "        <NutTamDungApp />\n", "", 1),   # soát vòng 1 (R1): chỉ hiện khi mở Kiểu màn
    (BHM, "            <b>Kiểu màn bán hàng (máy này)</b>\n", "            <b>Kiểu màn bán hàng (máy này)</b>\n            <NutTamDungApp />\n", 1)], r'✗ B2', Q),
  # ── điện thoại / ô bấm (A3 phiếu) ──
  ('BV-TDBH1-AN-DT', [(N, "<span className=\"bh-an-dt\">Đang tạm dừng", "<span>Đang tạm dừng", 1)], r'✗ C1 .*tạm dừng', Q),
  ('VS-TDBH1-CAO', [(CSS, ".bh .bh-nut-td { flex: none; height: 46px;", ".bh .bh-nut-td { flex: none; height: 48px;", 1)], r'✗ C2 .*đang in', Q),
  ('VS-TDBH1-O-BAM', [(CSS, ".bh .bh-tam-dung button { position: relative; height: 40px;", ".bh .bh-tam-dung button { position: relative; height: 34px;", 1)], r'✗ C3 .*tạm dừng', Q),
  ('VS-TDBH1-AN-CA-MAY-TINH', [(N, "<span className=\"bh-an-dt\"> in đơn App</span>", "", 1)], r'✗ A2 ', Q),
  # ── bản mẫu (A1 phiếu) ──
  ('BV-TD-BAN-MAU-HOI', [(HTML, "onclick=\"S.hoiTD=true;ve()\"", "onclick=\"tamDungApp()\"", 1)], r'\[HỎNG\] T2b', TD),
  ('VS-TD-BAN-MAU-HOI-IN-TIEP', [(HTML, "onclick=\"inTiepApp()\"", "onclick=\"S.hoiTD=true;ve()\"", 1)], r'\[HỎNG\] T6b', TD),
  ('BV-TD-BAN-MAU-GIU', [(HTML, "  if(S.tamDungApp){ S.giuApp.push(d.so);", "  if(false){ S.giuApp.push(d.so);", 1)], r'\[HỎNG\] T5 ', TD),
  ('BV-TD-BAN-MAU-IN-TIEP', [(HTML, "ghi(d,'c','In tiếp đơn App · '+(inDonApp(d)?", "ghi(d,'c','In tiếp đơn App · '+(true?", 1)], r'\[HỎNG\] T6c', TD),
  ('VS-TD-BAN-MAU-QUAY-GIAO', [(HTML, "  if(!app&&S.giuApp.includes(d.so)){", "  if(false){", 1)], r'\[HỎNG\] T10', TD),
  ('BV-TD-BAN-MAU-LAM-LAI', [(HTML, "Object.assign(S,{tamDungApp:false,giuApp:[],hoiTD:false,", "Object.assign(S,{", 1)], r'\[HỎNG\] T9', TD),
  # ── bản mẫu: điện thoại — chữ gọn + chấm số (Q2) ──
  ('BV-TD-BAN-MAU-CHAM', [(HTML, "In tiếp${S.giuApp.length?`<i class=\"so-td\">${S.giuApp.length}</i>`:''}</button>", "In tiếp</button>", 1)], r'\[HỎNG\] T11 ', TD),
  ('VS-TD-BAN-MAU-CHAM-0', [(HTML, "In tiếp${S.giuApp.length?`<i", "In tiếp${true?`<i", 1)], r'\[HỎNG\] T4c', TD),
  ('VS-TD-BAN-MAU-AN-MAY-TINH', [(HTML, "  .so-td{display:none;position:absolute", "  .so-td{position:absolute", 1)], r'\[HỎNG\] T11c', TD),
  ('BV-TD-BAN-MAU-AN-DT', [(HTML, "<span class=\"an-dt\">Đang tạm dừng in đơn App · ${S.giuApp.length} đơn chờ</span>", "Đang tạm dừng in đơn App · ${S.giuApp.length} đơn chờ", 1)], r'\[HỎNG\] T11b', TD),
  ('BV-TD-BAN-MAU-NUT-GON', [(HTML, "⏸ Tạm dừng<span class=\"an-dt\"> in đơn App</span>", "⏸ Tạm dừng in đơn App", 1)], r'\[HỎNG\] T11d', TD),
]


def ban_sao(thay):
  """Chép client/src + cong_cu/ + ban_mau_pos/ ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_tdbh1_')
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
  tmp = tempfile.mkdtemp(prefix='dotbien_tdbh1_goc_')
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
