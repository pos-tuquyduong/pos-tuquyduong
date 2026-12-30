#!/usr/bin/env python3
"""BAN-THAT-1 — đột biến: kho nào nhận câu ghi, sáu khoá, công tắc, in, bộ nhớ theo kho, trang khai kho. Sửa trên bản chép trong thư mục tạm, chạy bài thử thật bằng --goc.
Chạy ở GỐC kho: python3 viec/BAN-THAT-1/dot_bien.py [TÊN…]"""
import os, re, shutil, subprocess, sys, tempfile
sys.dont_write_bytecode = True
GOC = os.path.realpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
N = 'server/ban_that/nguCanh.js'; P = 'server/ban_that/phien.js'; C = 'server/ban_that/cua.js'; D = 'server/ban_that/duong.js'; DB = 'server/database.js'; IN = 'server/routes/in.js'
KQ = 'client/src/utils/khoQuay.js'; BAI = 'cong_cu/thu_BANTHAT1.js'
# (tên, tệp, chuỗi cũ, chuỗi mới, bài thử, mẫu dòng đỏ)
DOT_BIEN = [
  ('BV-GHI-KHO-THAT', DB, "    const db = dbNay();\n    const result = await chayKho(() => db.execute({", "    const result = await chayKho(() => db.execute({", BAI, r'✗ [CD]'),
  ('BV-GIAO-DICH-KHO-THAT', DB, 'tx = await dbNay().transaction("write");', 'tx = await db.transaction("write");', BAI, r'✗ [CD]'),
  ('BV-LECH-VAN-CHAY', C, "  if (khai !== String(p.id)) return doiCheDo(res, p.id);\n", "", BAI, r'✗ \w'),
  ('BV-TAT-ROI-VAN-GHI', C, "return khai === '0' || khai === 'that' ? next() : doiCheDo(res, 0);", "return next();", BAI, r'✗ [AH]'),
  ('VS-CHAN-TRANG-CU', C, "return khai === '0' || khai === 'that' ? next()", "return khai === 'that' ? next()", BAI, r'✗ A'),
  ('BV-GOI-RA-NGOAI', DB, "  if (khoTest()) throw Object.assign(new Error('Đang test — không gọi ra ngoài'), { code: 'TEST_KHOA' });", "", BAI, r'✗ [DE]'),
  ('BV-SUA-CAI-DAT', 'server/utils/nhatKyCaiDat.js', "(dangTest() ? nemKhoa('cai_dat') : ghiThat(req, opts, lam))", "ghiThat(req, opts, lam)", BAI, r'✗ [DE]'),
  ('BV-BAO-KHACH', 'server/utils/thongBao.js', "  if (dangTest()) return true;", "", BAI, r'✗ F5'),
  ('BV-GUI-THANG-MAY', 'server/utils/thongBao.js', "  if (dangTest()) return { loi: 'dang_test', ok: false, go: false };", "", BAI, r'✗ F5'),
  ('VS-CAM-CA-TIN-THAT', 'server/utils/thongBao.js', "  if (dangTest()) return true;", "  return true;", BAI, r'✗ F6'),
  ('BV-AI-CUNG-BAT', D, "router.post('/bat', authenticate, chiChuQuan,", "router.post('/bat', authenticate,", BAI, r'✗ B1'),
  ('BV-KHONG-PIN', D, "  if (pin.loi) return res.status(pin.loi[0]).json({ code: pin.loi[1], error: pin.loi[2] });\n", "", BAI, r'✗ B2'),
  ('BV-AI-CUNG-TAT', D, "router.post('/tat', authenticate, chiChuQuan,", "router.post('/tat', authenticate,", BAI, r'✗ H1'),
  ('BV-KHOA-NGUOI-TRE', 'server/middleware/auth.js', "(await voiThat(() => query('SELECT * FROM pos_users WHERE id = ?', [decoded.userId])))[0]", "(await query('SELECT * FROM pos_users WHERE id = ?', [decoded.userId]))[0]", BAI, r'✗ F4'),
  ('BV-MAT-CHU-DON-THU', P, "  for (const [k, v] of Object.entries(dat)) await moi(", "  for (const [k, v] of []) await moi(", BAI, r'✗ [CG]'),
  ('VS-LENH-THU-DI-TRUOC', IN, "  let kq = await nhan();\n  const kho = kq.lenh ? null : khoCuaLenh();", "  const kho = khoCuaLenh(); let kq = kho ? { lenh: null } : await nhan();", BAI, r'✗ G'),
  ('BV-LENH-IN-LAN-KHO', IN, "id: thu.lenh.id + SO_TEST", "id: thu.lenh.id", BAI, r'✗ G'),
  ('BV-NHO-CHUNG', N, "    if (!goc) return that;\n", "    return that;\n", BAI, r'✗ L[4567]'),
  ('BV-GIO-THU-GIU-CHAN', 'server/ho/duong.js', "voiThat(() => nhip(false))", "voiThat(() => nhip(req.body?.co_gio === true))", BAI, r'✗ L5'),
  ('BV-AO-NHO-CHUNG', 'server/ao/aoHomNay.js', "const nhoAo = theoKho(() => ({ so_ban: null, gia_tri: {} }));", "let nho1 = { so_ban: null, gia_tri: {} }; const nhoAo = () => nho1;", BAI, r'✗ L8'),
  ('BV-MAN-KHACH-MAT-NHAN', 'server/routes/man-khach.js', "...(dangTest() ? { dang_test: true } : {})", "", BAI, r'✗ L1'),
  ('BV-TRANG-KHONG-KHAI', 'client/src/utils/api.js', "...options.headers, ...dauKho() }", "...options.headers }", BAI, r'✗ K8'),
  ('BV-BILL-NHO-DON-THU', KQ, "localStorage.removeItem(NHO_CAU_HINH_BILL);", "", BAI, r'✗ K3'),
  ('BV-409-NAO-CUNG-DOI', KQ, "if (b?.code === 'DOI_CHE_DO') doiKho(b.phien);", "if (b) doiKho(b.phien);", BAI, r'✗ K5'),
  ('BV-BO-KHOA-CUA', C, "  if (loai) return res.status(423).json(thanKhoa(loai));\n", "", BAI, r'✗ [DE]'),
  ('BV-KHOI-PHUC-LUC-TEST', C, "      if (/^\\/backup(\\/|$)/.test(duong)) return res.status(423).json(thanKhoa('cai_dat'));", "", BAI, r'✗ E khôi phục'),
  ('BV-TRANG-TEST-DONG-DON-APP', C, "      if (/^\\/kh(\\/|$)/.test(duong) && khai !== 'that') return res.status(423).json(thanKhoa('don_app'));", "", BAI, r'✗ E trang test bấm'),
  ('VS-CAM-CA-DON-THAT', C, "&& khai !== 'that') return res.status(423).json(thanKhoa('don_app'))", ") return res.status(423).json(thanKhoa('don_app'))", BAI, r'✗ E ở phần đơn thật'),
  ('BV-GO-HOA-LACH-KHOA', C, "req.path.toLowerCase()", "req.path", BAI, r'✗ E'),
  ('BV-QR-LOP-HAI', 'server/utils/giuCho.js', "  if (b?.cach === 'payos' && dangTest()) nemKhoa('qr');", "", BAI, r'✗ E lớp 2'),
  ('BV-KHONG-TU-TAT', P, "  if (!dang?.hen_tat || dang.hen_tat > getNow()) return dang;\n", "  return dang;\n", BAI, r'✗ I2'),
  ('BV-KHOI-DONG-QUEN-PHIEN', P, "    if (cu) moPhien(cu);\n", "", BAI, r'✗ I'),
  ('BV-KHOI-DONG-NEM-LOI', P, "  } catch (e) { console.error('[test] không mở lại được phiên test:', e.message); }", "  } catch (e) { throw e; }", BAI, r'✗ I5d'),
  ('BV-DUNG-HONG-KET-MAI', P, "    if (dang === p) { dang = null; dongSoToiKhiDuoc(p.id, 'không dựng được bản sao'); }", "", BAI, r'✗ I6'),
  ('BV-DUNG-HONG-SO-CON-MO', P, "dang = null; dongSoToiKhiDuoc(p.id, 'không dựng được bản sao');", "dang = null;", BAI, r'✗ I6'),
  ('BV-TAT-BO-TRUOC-GHI-SAU', P, "    await dongSo(nguoi, lyDo);\n    if (dang === p) dang = null;", "    if (dang === p) dang = null;\n    await dongSo(nguoi, lyDo);", BAI, r'✗ I5c'),
  ('BV-SO-SOT-CHAN-BAT', P, "  await tat('hệ thống', 'sổ còn sót');", "", BAI, r'✗ B8'),
  ('BV-BAT-LUC-CHO-QR', P, "    return loi(409, 'DANG_CHO_QR',", "    if (0) return loi(409, 'DANG_CHO_QR',", BAI, r'✗ B7'),
  ('VS-QR-HET-HAN-VAN-CHAN', P, " AND p.het_han > ?", " AND ? <> ''", BAI, r'✗ B8'),
  ('BV-TEP-AI-CUNG-DOC', P, "{ mode: 0o600 }", "{ mode: 0o644 }", BAI, r'✗ I5b'),
  ('BV-MAN-KHACH-BO-DON-THAT', 'server/routes/man-khach.js', ").che_do !== 'ranh') return voiThat(next);", ").che_do !== 'ranh') return next();", BAI, r'✗ L4b'),
  ('BV-DOI-NHAN-TRUOC-KHI-TAI', KQ, "    dangDoi = gia; lucDoi", "    dangDoi = gia; nho = gia; lucDoi", BAI, r'✗ K3b'),
  ('BV-HET-TEST-MAT-GIO-THAT', KQ, "    if (gia === '0' && khoNay() === 'that') { nho = gia; return false; }", "", BAI, r'✗ K7b'),
  ('BV-KHOA-MAN-DOC-BAN-SAO', 'server/routes/man-khach.js', "await voiThat(() => mk.xacThucKhoa(req.get('X-Man-Khach-Khoa')))", "await mk.xacThucKhoa(req.get('X-Man-Khach-Khoa'))", BAI, r'✗ L3[cd]'),
  ('BV-HAI-LUOT-BAT', P, "  if (dangBat) return loi(", "  if (false) return loi(", BAI, r'✗ B10'),
  ('BV-KHONG-BAO-QR', D, "p ? await P.soQrCho() : 0", "0", BAI, r'✗ B9'),
  ('BV-KET-TRANG', KQ, "gia === dangDoi && Date.now() - lucDoi < 2 * NHIP_TAI_LAI_MS", "gia === dangDoi", BAI, r'✗ K3a'),
  ('VS-TAI-LAI-QUAY-VONG', KQ, "    if (Date.now() - cu < NHIP_TAI_LAI_MS) setTimeout(taiLai, NHIP_TAI_LAI_MS); else taiLai();", "    taiLai();", BAI, r'✗ K7'),
]
def chay(kho, bai):
  r = subprocess.run(['node', os.path.join(GOC, bai), '--goc', kho], cwd=GOC, capture_output=True, text=True, timeout=300)
  return r.returncode, re.sub(r'\x1b\[[0-9;]*m', '', r.stdout + r.stderr)
if __name__ == '__main__':
  chon = [d for d in DOT_BIEN if len(sys.argv) < 2 or d[0] in sys.argv[1:]]
  tam = tempfile.mkdtemp(prefix='db_bt1_'); kho = os.path.join(tam, 'kho'); ok = True
  try:
    os.makedirs(kho)
    for d in ('server', 'client', 'cong_cu', 'app_kh'):
      if os.path.isdir(os.path.join(GOC, d)): shutil.copytree(os.path.join(GOC, d), os.path.join(kho, d), ignore=shutil.ignore_patterns('node_modules'))
    for f in os.listdir(GOC):
      if os.path.isfile(os.path.join(GOC, f)): shutil.copy(os.path.join(GOC, f), kho)
    os.symlink(os.path.realpath(os.path.join(GOC, 'node_modules')), os.path.join(kho, 'node_modules'))
    assert os.path.realpath(os.path.join(kho, P)).startswith(os.path.realpath(tempfile.gettempdir())), 'bản chép không nằm trong thư mục tạm'
    for bai in sorted({d[4] for d in chon}):
      rc, ra = chay(kho, bai); ok &= rc == 0
      print('ĐỐI CHỨNG', bai, 'XANH' if rc == 0 else 'ĐỎ ' + ' | '.join(x.strip()[:200] for x in ra.split('\n') if '✗' in x)[:800], flush=True)
    bat = 0
    for ten, tep, a, b, bai, mau in chon:
      f = os.path.join(kho, tep); goc = open(f, encoding='utf8').read()
      assert goc.count(a) == 1, f'{ten}: mẫu lạc ({goc.count(a)})'
      open(f, 'w', encoding='utf8').write(goc.replace(a, b)); rc, ra = chay(kho, bai); open(f, 'w', encoding='utf8').write(goc)
      x = rc != 0 and re.search(mau, ra) is not None and re.search(r'\d+ đạt', ra) is not None; bat += x
      print(f"  {'BẮT' if x else 'SỐNG':5} {ten}" + ('' if x else ' — ' + ' | '.join(l.strip()[:120] for l in ra.split('\n') if '✗' in l)[:300]), flush=True)
    print(f'ĐỘT BIẾN BAN-THAT-1: {bat}/{len(chon)} bị bắt'); ok &= bat == len(chon)
  finally: shutil.rmtree(tam, ignore_errors=True)
  sys.exit(0 if ok else 1)
