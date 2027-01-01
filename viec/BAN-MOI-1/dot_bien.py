#!/usr/bin/env python3
"""BAN-MOI-1 — đột biến: trang cũ tự lên bản mới, cảnh báo QR theo hộ. Sửa trên bản chép trong thư mục tạm, chạy bài thử thật ngay trong bản chép.
Chạy ở GỐC kho: python3 viec/BAN-MOI-1/dot_bien.py [TÊN…]"""
import os, re, shutil, subprocess, sys, tempfile
sys.dont_write_bytecode = True
GOC = os.path.realpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
BM = 'client/src/utils/banMoi.js'; TC = 'client/src/components/TuCapNhat.jsx'; BQ = 'server/utils/banQuay.js'; P = BM; BAI = 'cong_cu/thu_BANMOI1.js'; CH = 'cong_cu/thu_CONGHO1.js'
# (tên, tệp, chuỗi cũ, chuỗi mới, bài thử, mẫu dòng đỏ)
DOT_BIEN = [
  ('BV-KHONG-NOI-BAN', BQ, "if (ban) res.set('X-Ban', ban); next();", "next();", BAI, r'✗ A2'),
  ('VS-KHONG-CO-BAN-CUNG-GAN', BQ, "if (ban) res.set", "res.set", BAI, r'✗ A3'),
  ('BV-BO-TEP-KIEU', BQ, "[ten(html, 'js'), ten(html, 'css')]", "[ten(html, 'js')]", BAI, r'✗ A1b'),
  ('BV-KHONG-CHO-DU-LAU', BM, "luc - khacTu >= DU_LAU_MS", "true", BAI, r'✗ B3'),
  ('BV-KHONG-DEM-LAI', BM, "if (may === cuaToi) khacTu = null; else if", "if (may === cuaToi) return; else if", BAI, r'✗ B5'),
  ('BV-LUI-MOC', BM, "else if (khacTu === null) khacTu = luc;", "else khacTu = luc;", BAI, r'✗ B4'),
  ('BV-BO-YEN', BM, " && nghi >= NGHI_MS", "", BAI, r'✗ C2'),
  ('BV-BO-DA-CHAM', BM, "(!cham || /^\\/man-khach/.test(duong)) && ", "", BAI, r'✗ C4 '),
  ('VS-MAN-KHACH-KET', BM, "(!cham || /^\\/man-khach/.test(duong))", "!cham", BAI, r'✗ C4d'),
  ('BV-CHUONG-CAM', BM, "!chuong && ", "", BAI, r'✗ C4b'),
  ('BV-MAT-KHACH', BM, "doiMan ? !kemViec :", "doiMan ? true :", BAI, r'✗ C4c'),
  ('BV-BO-BAN', BM, "!!moi && !b && ", "!!moi && ", BAI, r'✗ C5 đang bận'),
  ('BV-BO-CHUA-LUU', BM, "!chuaLuu && ", "", BAI, r'✗ C5 còn thay đổi'),
  ('BV-BO-HOP', BM, "!hop && ", "", BAI, r'✗ C5 hộp'),
  ('BV-TRAM-IN', BM, " && !/^\\/tram-in\\/ve/.test(duong)", "", BAI, r'✗ C5 trang trạm in'),
  ('BV-TAI-DON', BM, "if (luc - cu < CACH_NHAU_MS) return false;", "", BAI, r'✗ C7'),
  ('BV-LUU-GIA', BM, "    if (sessionStorage.getItem(KHOA_LUC) !== String(luc)) return false;\n", "", BAI, r'✗ C8b'),
  ('BV-API-KHONG-XET', 'client/src/utils/api.js', "    xetBan(tl);\n", "", BAI, r'✗ D1'),
  ('BV-CAT-LOI-GHI', 'client/src/utils/api.js', "datBan('dang-gui', dangGui > 0);", "", BAI, r'✗ D5b'),
  ('VS-GUI-XONG-VAN-BAN', 'client/src/utils/api.js', "    demGui(-canGiu);\n", "", BAI, r'✗ D6 '),
  ('BV-GIO-KHONG-BAO', 'client/src/components/hoQuay.js', "  datBan('gio', co);", "", BAI, r'✗ D3'),
  ('BV-MAT-MANG-VAN-TAI', TC, "catch { return; }", "catch { /* */ }", BAI, r'✗ D2'),
  ('BV-KHONG-XET-LAI', TC, "lan === luot.current && duoc()", "lan === luot.current", BAI, r'✗ D9'),
  ('BV-CAU-HOI-MUON', TC, "lan === luot.current && ", "", BAI, r'✗ D9b'),
  ('BV-KHONG-HOI-PHIEN', TC, "api.getToken() ? '/auth/me' : '/health'", "'/health'", BAI, r'✗ D9d'),
  ('BV-LAN-CHUOT', TC, "const cuon = () => { luc.current = Date.now(); };", "const cuon = () => {};", BAI, r'✗ D9e'),
  ('BV-CHAM-KHONG-NHO', TC, "cham.current = true; };", "};", BAI, r'✗ D7 '),
  ('BV-KHONG-HOI-CHUONG', TC, "chuong: mayOQuan(), ", "", BAI, r'✗ D5c'),
  ('BV-KHONG-HOI-KEM', TC, "xet.current(true, !!state);", "xet.current(true);", BAI, r'✗ D8 '),
  ('BV-DOI-MAN-KHONG-XET', TC, "    xet.current(true, !!state);\n", "", BAI, r'✗ D7b'),
  ('BV-VE-LAI-LA-TAI', TC, "  }, [pathname]);", "  });", BAI, r'✗ D8b'),
  ('BV-HOP-THIEU-LOP', TC, ".bh-lop, ", "", BAI, r'✗ D11 nhận ra hộp <div class="bh-lop"'),
  ('BV-HOP-THIEU-CO-DINH', TC, ', [style*="position: fixed"]', "", BAI, r'✗ D11 nhận ra hộp <div style'),
  ('VS-ANH-CHAO-LA-HOP', TC, '[class$="-nen"]:not(img)', '[class$="-nen"]', BAI, r'✗ D11 K5'),
  ('VS-DIEN-THOAI-TUT-44', 'client/src/index.css', "@media (pointer: coarse) and (min-width: 769px) {", "@media (pointer: coarse) {", BAI, r'✗ E1'),
  ('BV-QR-CA-HAI-HO', 'client/src/pages/CaiDat/CongQr.jsx', "(cong.cac_ho.some((h) => h.id === cong.dang_ban) ?", "(false ?", CH, r'✗ M2 đang bán hộ 1'),
  ('BV-QR-KHONG-NOI-HO', 'server/routes/settings.js', "cong_qr.dang_ban = await hoLuc({ queryOne, query }, getNow());", "", CH, r'✗ M1 cong_qr.dang_ban'),
]
def chay(kho, bai):
  r = subprocess.run(['node', os.path.join(kho, bai)], cwd=kho, capture_output=True, text=True, timeout=300)
  return r.returncode, re.sub(r'\x1b\[[0-9;]*m', '', r.stdout + r.stderr)
if __name__ == '__main__':
  chon = [d for d in DOT_BIEN if len(sys.argv) < 2 or d[0] in sys.argv[1:]]
  tam = tempfile.mkdtemp(prefix='db_bm1_'); kho = os.path.join(tam, 'kho'); ok = True
  try:
    os.makedirs(kho)
    for d in ('server', 'client', 'cong_cu', 'app_kh'):
      if os.path.isdir(os.path.join(GOC, d)): shutil.copytree(os.path.join(GOC, d), os.path.join(kho, d), ignore=shutil.ignore_patterns('node_modules'))
    for f in os.listdir(GOC):
      if os.path.isfile(os.path.join(GOC, f)): shutil.copy(os.path.join(GOC, f), kho)
    os.symlink(os.path.realpath(os.path.join(GOC, 'node_modules')), os.path.join(kho, 'node_modules'))
    os.makedirs(os.path.join(kho, 'viec', 'CONG-HO-1')); shutil.copy(os.path.join(GOC, 'viec', 'CONG-HO-1', 'HUONG_DAN_CAI.md'), os.path.join(kho, 'viec', 'CONG-HO-1'))
    os.symlink(os.path.realpath(os.path.join(GOC, 'client', 'node_modules')), os.path.join(kho, 'client', 'node_modules'))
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
    print(f'ĐỘT BIẾN BAN-MOI-1: {bat}/{len(chon)} bị bắt'); ok &= bat == len(chon)
  finally: shutil.rmtree(tam, ignore_errors=True)
  sys.exit(0 if ok else 1)
