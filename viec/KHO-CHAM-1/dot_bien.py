#!/usr/bin/env python3
"""KHO-CHAM-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/KHO-CHAM-1/dot_bien.py [tên...]          (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/KHO-CHAM-1/dot_bien.py --liet-ke          (chỉ in danh sách)

Khuôn viec/DOISOAT-NHANH/dot_bien.py: chép server/, cong_cu/gia_lap/, client/src/ và bài thử ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules
nối symlink), thay chuỗi (mỗi chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy bài thử TRONG bản sao (--may-chu).
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG.
Bài thử có ca đo thời gian → chạy TỪNG đột biến một (không song song — K3).
"""
import os, re, shutil, subprocess, sys, tempfile

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
DB, SP, KD = 'server/database.js', 'server/routes/products.js', 'server/kho/duong.js'
BAI = {'kc1': 'cong_cu/thu_KHOCHAM1.js', 'kn1': 'cong_cu/thu_KETNOI1.js', 'dsn': 'cong_cu/thu_DOISOATNHANH.js'}

# (tên, bài, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── Phần 1: kho đi fetch của Node (nguyên nhân gốc) ──
  ('BV-fetch-kho', 'kc1', [(DB, "createClient({ ...cauHinh, fetch: fetchKho });", "createClient({ ...cauHinh });", 1)], r'✗ N2 GET ảnh món 200 KB'),
  ('BV-tao-ket-noi-init', 'kc1', [(DB, "  db = taoKetNoi(kn.cauHinh);", "  db = createClient(kn.cauHinh);", 1)], r'✗ N1 database.js tạo client kho'),
  ('VS-fetch-bo-tin-hieu', 'kc1', [(DB, "body: yc.body ? await yc.buffer() : undefined, signal });", "body: yc.body ? await yc.buffer() : undefined });", 1)],
   r'✗ T1 HUỶ THẬT'),
  ('VS-tin-hieu-cu', 'kc1', [(DB, "const signal = tin && !tin.aborted ? tin : AbortSignal.timeout(HAN_KHO.ghi);",
    "const signal = tin || AbortSignal.timeout(HAN_KHO.ghi);", 1)], r'✗ T12 luồng có baton'),
  ('BV-han-du-phong', 'kc1', [(DB, "const signal = tin && !tin.aborted ? tin : AbortSignal.timeout(HAN_KHO.ghi);",
    "const signal = tin && !tin.aborted ? tin : undefined;", 1)], r'✗ T9 lời gọi kho NGOÀI'),
  ('VS-bo-header', 'kc1', [(DB, "{ method: yc.method, headers: [...yc.headers], body:", "{ method: yc.method, body:", 1)], r'✗ T15 mọi yêu cầu'),
  ('VS-status-200', 'kc1', [(DB, "{ status: tl.status, statusText: tl.statusText, headers: tl.headers }", "{ status: 200, headers: tl.headers }", 1)], r'✗ T16 kho trả 502'),
  ('VS-ghi-query-han-doc', 'kc1', [(DB, "ms: doc ? HAN_KHO.doc : HAN_KHO.ghi", "ms: HAN_KHO.doc", 1)], r'✗ T4 câu GHI qua query'),
  ('VS-han-du-phong-doc', 'kc1', [(DB, "AbortSignal.timeout(HAN_KHO.ghi)", "AbortSignal.timeout(HAN_KHO.doc)", 1)], r'✗ T9 lời gọi kho NGOÀI'),
  ('BV-und-err-socket', 'kc1', [(DB, "  'UND_ERR_SOCKET']);", "  ]);", 1)], r'✗ T8 laLoiMang'),
  # ── Phần 2: hạn mọi câu kho ──
  ('VS-han-doc-12', 'kc1', [(DB, "const HAN_KHO = { doc: 9000, ghi: 15000 };", "const HAN_KHO = { doc: 12000, ghi: 15000 };", 1)], r'✗ H1 HAN_KHO'),
  ('VS-khong-huy', 'kc1', [(DB, "loi(loiQuaHan()); huy.abort(); }, ms);", "loi(loiQuaHan()); }, ms);", 1)], r'✗ T1 HUỶ THẬT'),
  ('BV-han-query', 'kc1', [(DB, "const result = await chayKho(() => db.execute(cau), ms);", "const result = await doCau(() => db.execute(cau));", 1)],
   r'✗ T1 GET ảnh, kho không trả lời'),
  ('VS-doc-lai-2-lan', 'kc1', [(DB, "het: Date.now() + (doc ? 2 * HAN_KHO.doc + CHO_DOC_MS[0] : HAN_KHO.ghi)",
    "het: Date.now() + (doc ? 3 * HAN_KHO.doc + CHO_DOC_MS[0] + CHO_DOC_MS[1] : HAN_KHO.ghi)", 1)], r'✗ T1 đọc lại ĐÚNG 1 lần'),
  ('VS-khong-doc-lai-qua-han', 'kc1', [(DB, "const conLuot = doc && lan < CHO_DOC_MS.length && moc.het - Date.now() > CHO_DOC_MS[lan];",
    "const conLuot = doc && !quaHan && lan < CHO_DOC_MS.length && moc.het - Date.now() > CHO_DOC_MS[lan];", 1)], r'✗ T2 treo lần 1'),
  ('VS-qua-han-tho', 'kc1', [(DB, "throw quaHan && han ? err : loiKho(err, doc ? 'doc' : 'ghi');", "throw quaHan ? err : loiKho(err, doc ? 'doc' : 'ghi');", 1)],
   r'✗ T1 GET ảnh, kho không trả lời'),
  ('VS-qua-han-tho-dsn', 'dsn', [(DB, "throw quaHan && han ? err : loiKho(err, doc ? 'doc' : 'ghi');", "throw loiKho(err, doc ? 'doc' : 'ghi');", 1)],
   r'✗ B1 → lỗi 503'),
  ('VS-het-moc-tho', 'kc1', [(DB, "if (ms <= 0) throw han ? loiQuaHan() : loiKho(loiQuaHan(), doc ? 'doc' : 'ghi');", "if (ms <= 0) throw loiQuaHan();", 1)],
   r'✗ T10 hết hạn TRƯỚC khi gửi'),
  ('BV-han-run', 'kc1', [(DB, "    const result = await chayKho(() => db.execute({", "    const result = await doCau(() => db.execute({", 1)], r'✗ T3 run\(\) treo'),
  ('VS-run-qua-han-tho', 'kc1', [(DB, "if (laLoiMang(err) || err.code === 'KHO_QUA_HAN') {", "if (laLoiMang(err)) {", 1)], r'✗ T3 run\(\) treo'),
  ('VS-tx-qua-han-tho', 'kc1', [(DB, "if (!laLoiMang(err) && err.code !== 'KHO_QUA_HAN') throw err;", "if (!laLoiMang(err)) throw err;", 1)], r'✗ T5 câu ĐẦU'),
  ('BV-han-tx-cau-sau', 'kc1', [(DB, "if (tx) return chayKho(() => tx.execute(cau)).catch(nemLoiGhi);", "if (tx) return doCau(() => tx.execute(cau)).catch(nemLoiGhi);", 1)],
   r'✗ T5 câu THỨ HAI'),
  ('BV-han-tx-cau-dau', 'kc1', [(DB, "        return await chayKho(() => tx.execute(cau));", "        return await doCau(() => tx.execute(cau));", 1)], r'✗ T5 câu ĐẦU'),
  ('BV-han-commit', 'kc1', [(DB, "await chayKho(() => tx.commit()).catch(nemLoiGhi);", "await doCau(() => tx.commit()).catch(nemLoiGhi);", 1)], r'✗ T6 COMMIT treo'),
  # ── [CHAM] cỡ trả lời ──
  ('BV-lon-nhat-log', 'kc1', [(DB, " · trả lời lớn nhất ${d.lonNhat} B`);", "`);", 1)], r'✗ C1 yêu cầu 2,1 s'),
  ('BV-lon-nhat-log-kn1', 'kn1', [(DB, " · trả lời lớn nhất ${d.lonNhat} B`);", "`);", 1)], r'✗ F1 yêu cầu 2,15 giây'),
  ('BV-lon-nhat-log-dsn', 'dsn', [(DB, " · trả lời lớn nhất ${d.lonNhat} B`);", "`);", 1)], r'✗ A2 câu kho không trả lời'),
  ('VS-lon-nhat-cuoi', 'kc1', [(DB, "d.lonNhat = Math.max(d.lonNhat, than.byteLength);", "d.lonNhat = than.byteLength;", 1)], r'✗ C1 yêu cầu 2,1 s'),
  # ── Phần 3: route trả 503 đúng lời ──
  ('BV-route-anh-mon', 'kc1', [(SP, "  } catch (err) { loiMayChu(res, err, 'GET /products/anh'); }",
    "  } catch (err) { res.status(500).json({ error: 'Lỗi máy chủ, thử lại sau', code: 'LOI_MAY_CHU' }); }", 1)], r'✗ T1 GET ảnh, kho không trả lời'),
  ('BV-route-thong-tin', 'kc1', [(SP, "  } catch (err) { loiGhi(res, err); }   // KHO-CHAM-1 (K4)",
    "  } catch (err) { res.status(500).json({ error: 'Lỗi máy chủ, thử lại sau', code: 'LOI_MAY_CHU' }); }   // KHO-CHAM-1 (K4)", 1)], r'✗ T14 PUT /products/thong-tin'),
  ('BV-loi-doc-anh-phieu', 'kc1', [(KD, "catch (e) { loiMayChu(res, e, 'đọc ảnh phiếu'); }",
    "catch (e) { res.status(500).json({ error: 'Lỗi máy chủ', code: 'LOI_MAY_CHU' }); }", 1)], r'✗ T11 GET ảnh phiếu kho'),
  ('BV-loi-doc-helper-doc', 'kc1', [(KD, "catch (e) { loiMayChu(res, e, 'đọc kho'); }",
    "catch (e) { res.status(500).json({ error: 'Lỗi máy chủ', code: 'LOI_MAY_CHU' }); }", 1)], r'✗ T13 kho danh sách phiếu'),
  ('BV-loi-doc-phieu', 'kc1', [(KD, "catch (e) { loiMayChu(res, e, 'đọc phiếu'); }",
    "catch (e) { res.status(500).json({ error: 'Lỗi máy chủ', code: 'LOI_MAY_CHU' }); }", 1)], r'✗ T13 kho một phiếu'),
  ('BV-loi-doc-trien-khai', 'kc1', [(KD, "catch (e) { loiMayChu(res, e, 'triển khai công thức'); }",
    "catch (e) { res.status(500).json({ error: 'Lỗi máy chủ', code: 'LOI_MAY_CHU' }); }", 1)], r'✗ T13 kho triển khai công thức'),
  ('BV-loi-doc-the', 'kc1', [(KD, "catch (e) { loiMayChu(res, e, 'đọc thẻ nguyên liệu'); }",
    "catch (e) { res.status(500).json({ error: 'Lỗi máy chủ', code: 'LOI_MAY_CHU' }); }", 1)], r'✗ T13 kho thẻ nguyên liệu'),
]


def ban_sao(thay):
  tmp = tempfile.mkdtemp(prefix='dotbien_kc1_')
  shutil.copytree(os.path.join(GOC, 'server'), os.path.join(tmp, 'server'), ignore=shutil.ignore_patterns('node_modules'))
  shutil.copytree(os.path.join(GOC, 'cong_cu', 'gia_lap'), os.path.join(tmp, 'cong_cu', 'gia_lap'))
  shutil.copytree(os.path.join(GOC, 'client', 'src'), os.path.join(tmp, 'client', 'src'))
  for f in BAI.values():
    shutil.copyfile(os.path.join(GOC, f), os.path.join(tmp, f))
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
  r = subprocess.run(['node', os.path.join(tmp, BAI[bai]), '--may-chu', os.path.join(tmp, 'server')] if bai == 'kc1' else ['node', os.path.join(tmp, BAI[bai])],
                     cwd=tmp, capture_output=True, text=True, timeout=300)
  return r.returncode, re.sub(r'\x1b\[[0-9;]*m', '', (r.stdout or '') + (r.stderr or ''))


def chay(ten, bai, thay, mau):
  tmp, loi = ban_sao(thay)
  try:
    if loi:
      return ten, 'HỎNG', loi
    ma, ra = chay_bai(tmp, bai)
    hong = [l.strip() for l in ra.splitlines() if '✗' in l]
    if not re.search(r'\d+ đạt · \d+ hỏng', ra) or 'sập' in ra:
      return ten, 'LẠC', 'bài sập: ' + (ra.strip().splitlines()[-1][:160] if ra.strip() else '')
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
    kq = []
    for bai in BAI:
      ma, ra = chay_bai(tmp, bai)
      m = re.search(r'(\d+) đạt · (\d+) hỏng', ra)
      kq.append((ma == 0 and m is not None and m.group(2) == '0', f'{bai}: ' + (m.group(0) if m else ra[-160:])))
    return all(x for x, _ in kq), ' · '.join(d for _, d in kq)
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


if __name__ == '__main__':
  chon = [a for a in sys.argv[1:] if not a.startswith('--')]
  if '--liet-ke' in sys.argv:
    for t, *_ in DOT_BIEN: print(t)
    sys.exit(0)
  ds = [d for d in DOT_BIEN if not chon or d[0] in chon]
  if chon and len(ds) != len(chon):
    sys.exit('tên không có trong danh sách: ' + ', '.join(set(chon) - {d[0] for d in ds}))
  ok, dong = doi_chung()
  print(f'ĐỐI CHỨNG (bản chưa đột biến): {"XANH" if ok else "ĐỎ"} · {dong}')
  if not ok:
    sys.exit('đối chứng đỏ — không chạy đột biến (K3)')
  kq = [chay(*d) for d in ds]
  for ten, tt, ghi in kq: print(f'{tt:5} {ten} — {ghi}')
  dem = {t: sum(1 for _, x, _ in kq if x == t) for t in ('BẮT', 'SỐNG', 'HỎNG', 'LẠC')}
  print(f'TỔNG {len(kq)} đột biến · BẮT {dem["BẮT"]} · SỐNG {dem["SỐNG"]} · HỎNG {dem["HỎNG"]} · LẠC {dem["LẠC"]}')
  sys.exit(0 if dem['BẮT'] == len(kq) else 1)
