#!/usr/bin/env python3
"""HAN-CHO-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/HAN-CHO-1/dot_bien.py [tên...]          (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/HAN-CHO-1/dot_bien.py --liet-ke          (chỉ in danh sách)

Khuôn viec/GIAO-3/dot_bien.py: chép server/, client/src/ và bài thử ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink), thay chuỗi
(mỗi chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy bài thử TRONG bản sao (bài tự lấy GOC = thư mục cha của cong_cu/).
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
DB, API, TINH = 'server/database.js', 'client/src/utils/api.js', 'client/src/pages/BanHang/tinh.js'
TL, CH, DQ = 'client/src/components/ThuLai.jsx', 'client/src/components/CapHang.jsx', 'client/src/components/DoiQua.jsx'
IS, ST, XP = 'client/src/pages/InvoiceSettings.jsx', 'client/src/pages/Settings.jsx', 'client/src/pages/Kho/XemPhieu.jsx'
BAI = 'cong_cu/thu_HANCHO1.js'

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── máy chủ → kho: câu đọc ──
  ('BV-DOC-HAN-MAC-DINH', [(DB, "  if (!han && doc && !dangKhoiDong) han = { ms: HAN_KHO.DOC_MS, het: Date.now() + HAN_KHO.DOC_TONG_MS };\n", "", 1)], r'✗ S1 '),
  ('VS-DOC-QUA-HAN-THANH-MAT-KET-NOI', [(DB, "throw !quaHan ? loiKho(err, 'doc') : hanRieng ? err : loiCham();",
                                        "throw loiKho(err, 'doc');", 1)], r'✗ S1 '),
  ('VS-TRA-LOI-KHONG-NHAN-QUA-HAN', [(DB, "(err.code === 'KHO_QUA_HAN' && err.message === LOI_KHO.cham)", "false", 1)], r'✗ R2 '),
  ('VS-DOC-HAN-KHI-KHOI-DONG', [(DB, "if (!han && doc && !dangKhoiDong) han", "if (!han && doc) han", 1)], r'✗ K3 '),
  # ── câu ghi ──
  ('VS-DOC-HET-MOC-LOI-THO', [(DB, "throw hanRieng ? loiQuaHan() : loiCham();   // hết mốc", "throw loiQuaHan();   // hết mốc", 1)], r'✗ S1c '),
  ('BV-GHI-HAN', [(DB, "  execute: (cau, ms = hanGhi()) => coHan(ketNoi.execute(cau), ms),", "  execute: (cau, ms) => (ms ? coHan(ketNoi.execute(cau), ms) : ketNoi.execute(cau)),", 1)], r'✗ S2 '),
  ('VS-RUN-QUA-HAN-KHONG-DOI-DANG', [(DB, "    if (laLoiMang(err) || err.code === 'KHO_QUA_HAN') {   // KET-NOI-1 + HAN-CHO-1", "    if (laLoiMang(err)) {   // KET-NOI-1 + HAN-CHO-1", 1)], r'✗ S2 '),
  ('VS-GHI-QUERY-THANH-QUA-HAN', [(DB, "        if (!doc) throw loiKho(err, 'ghi');", "", 1)], r'✗ S2b '),
  # ── giao dịch ──
  ('BV-TX-HAN', [(DB, "return { execute: (cau) => han(tx.execute(cau)),", "return { execute: (cau) => tx.execute(cau),", 1)], r'✗ S3 câu thứ 2'),
  ('VS-TX-KHONG-DONG', [(DB, "if (err.code === 'KHO_QUA_HAN') tx.close(); throw err; });", "throw err; });", 1)], r'✗ S(3 giao dịch bị đóng|5 |4 )'),
  ('BV-ROLLBACK-HAN', [(DB, "rollback: () => han(tx.rollback())", "rollback: () => tx.rollback()", 1)], r'✗ S3r '),
  ('VS-DEM-CHO-THEO-HAN', [(DB, "  if (d) { d.cho++; const bot = () => { d.cho--; }; Promise.resolve(viec).then(bot, bot); }", "", 1),
                           (DB, "  try { return await lam(); } finally { if (d) { d.cau++; d.khoMs", "  if (d) d.cho++;\n  try { return await lam(); } finally { if (d) { d.cho--; d.cau++; d.khoMs", 1)], r'✗ S8b '),
  ('BV-COMMIT-HAN', [(DB, "commit: () => han(tx.commit())", "commit: () => tx.commit()", 1)], r'✗ S4 '),
  ('VS-TX-QUA-HAN-NEM-NGUYEN', [(DB, "  if (!laLoiMang(err) && err.code !== 'KHO_QUA_HAN') throw err;   // HAN-CHO-1", "  if (!laLoiMang(err)) throw err;   // HAN-CHO-1", 1)], r'✗ S3 câu thứ 2'),
  # ── khởi động ──
  ('BV-KHOI-DONG', [(DB, "  dangKhoiDong = true;   // HAN-CHO-1", "  dangKhoiDong = false;   // HAN-CHO-1", 1)], r'✗ K3 '),
  ('VS-KHOI-DONG-KHONG-HAN', [(DB, "(dangKhoiDong ? HAN_KHO.KHOI_DONG_MS : HAN_KHO.GHI_MS)", "(dangKhoiDong ? 2147483647 : HAN_KHO.GHI_MS)", 1)], r'✗ S6 '),
  # ── tầng HTTP (fetchKho) ──
  ('BV-HTTP-TIN-HIEU', [(DB, "return fetchGocKho(nguon, { ...tuy, signal: huy.signal });", "return fetchGocKho(nguon, tuy);", 1)], r'✗ S9 '),
  ('VS-HTTP-HAN-XOA-SOM', [(DB, "  if (hen.unref) hen.unref();\n  return fetchGocKho(nguon, { ...tuy, signal: huy.signal });",
                            "  return fetchGocKho(nguon, { ...tuy, signal: huy.signal }).finally(() => clearTimeout(hen));", 1)], r'✗ S9b '),
  ('BV-HTTP-CLIENT', [(DB, "createClient({ ...cauHinh, fetch: fetchKho })", "createClient({ ...cauHinh })", 1)], r'✗ S9c '),
  # ── quầy → máy chủ (api.js) ──
  ('BV-QUAY', [(API, "  const hen = setTimeout(() => huy.abort(), han);\n  const rieng", "  const hen = null;\n  const rieng", 1)], r'✗ Q1 '),
  ('VS-QUAY-CHI-DAU', [(API, "    return await doc(await fetch(url, { ...options, signal: huy.signal }));",
                        "    const r = await fetch(url, { ...options, signal: huy.signal }); clearTimeout(hen); return await doc(r);", 1)], r'✗ Q3 '),
  ('VS-QUAY-QUA-HAN-THANH-MAT-KET-NOI', [(API, "    if (huy.signal.aborted) throw loiQuaHan(laLoiGhi(options));\n", "", 1)], r'✗ Q1 '),
  ('VS-QUAY-BO-TIN-HIEU-RIENG', [(API, "  if (rieng) { if (rieng.aborted) huy.abort(); else rieng.addEventListener('abort', theo, { once: true }); }\n", "", 1)], r'✗ KQ6 '),
  ('BV-GHI-QUA-HAN-LOI-THU-LAI', [(API, "throw loiQuaHan(laLoiGhi(options));", "throw loiQuaHan();", 1)], r'✗ QG1 '),
  ('VS-DOC-CUNG-LOI-GHI', [(API, "const laLoiGhi = (options) => !!options.method && options.method.toUpperCase() !== 'GET';", "const laLoiGhi = () => true;", 1)], r'✗ QG0 '),
  ('VS-GHI-CHI-THEO-THAN', [(API, "const laLoiGhi = (options) => !!options.method && options.method.toUpperCase() !== 'GET';", "const laLoiGhi = (options) => !!options.body;", 1)], r'✗ QG3 '),
  ('VS-DOC-HAN-CA-YEU-CAU', [(DB, "han = { ms: HAN_KHO.DOC_MS, het: Date.now() + HAN_KHO.DOC_TONG_MS };", "han = { ms: HAN_KHO.DOC_MS, het: ((doDo.getStore() || {}).het ??= Date.now() + HAN_KHO.DOC_TONG_MS) };", 1)], r'✗ K8a '),
  ('VS-TX-HAN-CA-GIAO-DICH', [(DB, "  const han = (viec) => coHan(viec, hanGhi()).catch(", "  const het = Date.now() + hanGhi();\n  const han = (viec) => coHan(viec, het - Date.now()).catch(", 1)], r'✗ K8b '),
  ('VS-GHI-CHI-POST', [(API, "const laLoiGhi = (options) => !!options.method && options.method.toUpperCase() !== 'GET';", "const laLoiGhi = (options) => options.method === 'POST';", 1)], r'✗ QG3 '),
  ('BV-FETCHCOHAN-DOC-THAN', [(API, "  async (r) => new Response(r.status === 204 ? null : await r.blob(), { status: r.status, statusText: r.statusText, headers: r.headers }));",
                               "  async (r) => r);", 1)], r'✗ Q3b '),
  ('VS-TAI-LEN-HAN-NGAN', [(API, "const hanGoi = han || hanTheoThan(options.body);", "const hanGoi = han || HAN_QUAY.MAC_DINH_MS;", 1)], r'✗ KQ2 '),
  ('VS-FETCHCOHAN-TEP-HAN-NGAN', [(API, "han = hanTheoThan(options.body)) => goiFetch(", "han = HAN_QUAY.MAC_DINH_MS) => goiFetch(", 1)], r'✗ KQ7 '),
  ('BV-HAN-DAI-LUONG-DAI', [(API, "const DAI = { han: HAN_QUAY.DAI_MS };", "const DAI = {};", 1)], r'✗ KQ3 '),
  ('BV-UPLOAD-HAN', [(API, "    }, HAN_QUAY.DAI_MS, async (r) => ({ response: r, data: await readBody(r) }));", "    }, 2147483647, async (r) => ({ response: r, data: await readBody(r) }));", 1)], r'✗ Q2 '),
  ('BV-DOWNLOAD-HAN', [(API, "    }, HAN_QUAY.SAO_LUU_MS, async (r) => (r.ok", "    }, 2147483647, async (r) => (r.ok", 1)], r'✗ Q2b '),
  # ── màn thu tiền: quá hạn = chưa biết đã ghi (không tạo phiên thứ hai) ──
  ('BV-TINH-QUA-HAN', [(TINH, "['MAT_KET_NOI', 'KHO_MAT_KET_NOI', 'QUA_HAN', 'KHO_QUA_HAN']", "['MAT_KET_NOI', 'KHO_MAT_KET_NOI', 'KHO_QUA_HAN']", 1)], r'✗ T1 tạo phiên hỏng vì QUA_HAN'),
  ('BV-TINH-KHO-QUA-HAN', [(TINH, "['MAT_KET_NOI', 'KHO_MAT_KET_NOI', 'QUA_HAN', 'KHO_QUA_HAN']", "['MAT_KET_NOI', 'KHO_MAT_KET_NOI', 'QUA_HAN']", 1)], r'✗ T1 tạo phiên hỏng vì KHO_QUA_HAN'),
  # ── thành phần Thử lại + màn ──
  ('VS-THU-LAI-KHONG-CHAM', [(TL, "LA_CHAM.includes(loi?.code) ? 'Máy chủ chậm", "false ? 'Máy chủ chậm", 1)], r'✗ M1 '),
  ('VS-THU-LAI-NULL', [(TL, "  return (\n    <div className=\"loading\"", "  return null && (\n    <div className=\"loading\"", 1)], r'✗ M1 '),
  ('VS-THU-LAI-NUT-CHET', [(TL, "onClick={onThuLai}", "onClick={() => {}}", 1)], r'✗ M1 CapHang \(nhật ký hạng\) bấm'),
  ('BV-CAPHANG', [(CH, "} catch (e) { setLoiTai(e); baoLoiTu('tải hạng thẻ', e); }", "} catch (e) { baoLoiTu('tải hạng thẻ', e); }", 1)], r'✗ M1 '),
  ('BV-DOIQUA', [(DQ, "      setLoiTai(e);\n", "", 1)], r'✗ M2 '),
  ('BV-INVOICE', [(IS, "        setLoiTai(err);\n", "", 1)], r'✗ M3 '),
  ('BV-INVOICE-FETCH', [(IS, "    const res = await fetchCoHan(\"/api/pos/settings\", { headers: {", "    const res = await fetch(\"/api/pos/settings\", { headers: {", 1)], r'✗ M3 '),
  ('VS-INVOICE-503-MAT-MA', [(IS, "if (!res.ok) throw Object.assign(new Error(data.error || `HTTP ${res.status}`), { code: data.code });", "if (!res.ok) throw new Error(`HTTP ${res.status}`);", 1)], r'✗ M3 .*503'),
  ('BV-SETTINGS-503-LANG-IM', [(ST, "if (!Array.isArray(data)) throw Object.assign(new Error(data?.error || 'Chưa tải được danh sách sản phẩm'), { code: data?.code }); setAllProducts(data);",
                                 "if (Array.isArray(data)) setAllProducts(data);", 1)], r'✗ M4 Settings.*503'),
  ('BV-KHOI-PHUC-HAN', [(ST, "      }, HAN_QUAY.SAO_LUU_MS);   // HAN-CHO-1: khôi phục", "      });   // HAN-CHO-1: khôi phục", 1)], r'✗ K7 '),
  ('BV-XEM-TRUOC-KHOI-PHUC-HAN', [(ST, "      }, HAN_QUAY.SAO_LUU_MS);   // HAN-CHO-1: đọc cả tệp sao lưu", "      });   // HAN-CHO-1: đọc cả tệp sao lưu", 1)], r'✗ K7 '),
  ('BV-SETTINGS-SP', [(ST, ".catch((e) => { setLoiSP(e); throw e; })", "", 1)], r'✗ M4 Settings'),
  ('BV-XEMPHIEU-ANH', [(XP, ".catch((e) => setHongAnh((h) => ({ ...h, [id]: e })));", ".catch(() => {});", 1)], r'✗ M5 '),
]


def ban_sao(thay):
  tmp = tempfile.mkdtemp(prefix='dotbien_hancho1_')
  shutil.copytree(os.path.join(GOC, 'server'), os.path.join(tmp, 'server'), ignore=shutil.ignore_patterns('node_modules'))
  shutil.copytree(os.path.join(GOC, 'client', 'src'), os.path.join(tmp, 'client', 'src'))
  os.makedirs(os.path.join(tmp, 'cong_cu'))
  shutil.copyfile(os.path.join(GOC, BAI), os.path.join(tmp, BAI))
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


def chay_bai(tmp):
  r = subprocess.run(['node', os.path.join(tmp, BAI)], cwd=tmp, capture_output=True, text=True, timeout=300)
  return r.returncode, re.sub(r'\x1b\[[0-9;]*m', '', (r.stdout or '') + (r.stderr or ''))


def chay(ten, thay, mau):
  tmp, loi = ban_sao(thay)
  try:
    if loi:
      return ten, 'HỎNG', loi
    ma, ra = chay_bai(tmp)
    hong = [l.strip() for l in ra.splitlines() if '✗' in l]
    tong = re.findall(r'(\d+) đạt · (\d+) hỏng', ra)
    if not tong or 'Bài thử sập' in ra:
      return ten, 'LẠC', 'bài sập / không dòng tổng: ' + (hong[-1][:140] if hong else ra.strip()[-160:])
    if ma == 0:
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
    ma, ra = chay_bai(tmp)
    m = re.findall(r'(\d+) đạt · (\d+) hỏng', ra)
    return ma == 0 and bool(m) and m[-1][1] == '0', (' · '.join(m[-1]) if m else ra[-200:])
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


if __name__ == '__main__':
  if '--help' in sys.argv or '-h' in sys.argv:
    print(__doc__); sys.exit(0)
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
  # chạy 2 luồng: bài có ca đo thời gian (K3 — ca tín hiệu / thời gian không chạy chung đợt nặng)
  with ThreadPoolExecutor(max_workers=2) as ex:
    kq = list(ex.map(lambda d: chay(*d), ds))
  for ten, kl, ghi in kq: print(f'{kl:5} {ten} — {ghi}')
  bat = sum(1 for _, kl, _ in kq if kl == 'BẮT')
  print(f'\nTỔNG: {bat}/{len(kq)} BẮT · SỐNG {sum(1 for _, kl, _ in kq if kl == "SỐNG")} · LẠC {sum(1 for _, kl, _ in kq if kl == "LẠC")} · HỎNG {sum(1 for _, kl, _ in kq if kl == "HỎNG")}')
  sys.exit(0 if bat == len(kq) else 1)
