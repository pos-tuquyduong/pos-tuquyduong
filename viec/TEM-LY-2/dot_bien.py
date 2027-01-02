#!/usr/bin/env python3
"""TEM-LY-2 — đột biến: tên gọi trên tem, cách nhận, số ly cả đơn, dòng cuối, xếp chữ vào khổ. Sửa trên bản chép trong thư mục tạm, chạy bài thử thật ngay trong bản chép.
Chạy ở GỐC kho: python3 viec/TEM-LY-2/dot_bien.py [TÊN…]"""
import os, re, shutil, subprocess, sys, tempfile
sys.dont_write_bytecode = True
GOC = os.path.realpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
TD = 'server/utils/temDon.js'; HD = 'server/routes/hoaDon.js'; LG = 'server/thong_bao/loiGoi.js'; IP = 'client/src/utils/inPhieu.js'; CH = 'client/src/utils/hoaDon.js'
JX = 'client/src/components/InPhieu.jsx'; CD = 'client/src/pages/InvoiceSettings.jsx'; B = 'cong_cu/thu_TEMLY2.js'
# (tên, tệp, chuỗi cũ, chuỗi mới, bài thử, mẫu dòng đỏ)
DOT_BIEN = [
  ('BV-KHONG-BAN', TD, "hoaDau(xung || XUNG_HO.ban)", "hoaDau(xung)", B, r'✗ G2 '),
  ('BV-HO-TEN-DAY-DU', TD, "  chu = chu.slice(-2);\n", "", B, r'✗ G23 '),
  ('BV-CAT-LAN-ANH', TD, "chu.length === 2 && co(HO, HO_TRON, chu[0]) && !laXungHo(chu[1])", "chu.length === 2", B, r'✗ G7 '),
  ('BV-GIU-HO', TD, "chu.length === 2 && co(HO, HO_TRON, chu[0]) && !laXungHo(chu[1])", "false", B, r'✗ G8 '),
  ('BV-ANH-ANH', TD, " && !laXungHo(chu[1])", "", B, r'✗ G44 '),
  ('BV-GIU-VAN', TD, "if (lot >= 0)", "if (false)", B, r'✗ G30 '),
  ('BV-HO-CUOI', TD, "chu.pop();", ";", B, r'✗ G31 '),
  ('BV-HO-CUOI-KHONG-DAU', TD, "new Set(['nguyen', 'pham', 'huynh'])", "new Set([...HO_TRUOC_SAU].map(boDau))", B, r'✗ G58 '),
  ('BV-VAN-ANH', TD, " && (i > 0 || boDau(x) === 'thi')", "", B, r'✗ G59 '),
  ('BV-KHONG-DAU', TD, "const tron = ten === ten.normalize('NFD')", "const tron = false && ten", B, r'✗ G29 '),
  ('BV-HO-THIEU', TD, "lý đinh trịnh", "lý trịnh", B, r'✗ G28 '),
  ('BV-SDT-TRONG-TEN', TD, "replace(/\\+?\\d[\\d ._-]{6,}/g, ' ')", "replace(/$^/, ' ')", B, r'✗ G2[67] '),
  ('BV-SO-NGAN-TRONG-TEN', TD, "let het = chu.findIndex((x) => /\\d/.test(x));", "let het = -1;", B, r'✗ G62 '),
  ('BV-GHI-CHU-THANH-TEN', TD, "ten.replace(GHI_CHU, '')", "ten", B, r'✗ G32 '),
  ('BV-TEN-PHONG-LA-GHI-CHU', TD, "(?:văn phòng|bán|tầng|lầu)(?=\\s)", "(?:văn phòng|bán|tầng|lầu)", B, r'✗ G64 '),
  ('BV-HUYNH-LA-HO', TD, "co(chu.length > 2 ? HO : HO_TRUOC_SAU, chu.length > 2 ? HO_TRON : TRUOC_SAU_TRON, chu[0])", "co(HO_TRUOC_SAU, TRUOC_SAU_TRON, chu[0])", B, r'✗ G65 '),
  ('BV-PHONG-302', TD, "return het >= 0 && con.length === 1 && VI_TRI.has(con[0].toLowerCase()) ? '' : con.join(' ');", "return con.join(' ');", B, r'✗ G66 '),
  ('BV-SO-TOAN-KHO', TD, "normalize('NFKC')", "normalize('NFC')", B, r'✗ G68 '),
  ('BV-VI-TRI-KHONG-BO', TD, "if (het > 1 && VI_TRI.has(chu[het - 1].toLowerCase())) het--;", "", B, r'✗ G62 '),
  ('BV-TEN-CONG-LA-GHI-CHU', TD, "|zalo|sđt|", "|zalo|sđt|công|chung|", B, r'✗ G55 '),
  ('BV-CAT-CHU-THUONG', TD, "  const con = het < 0", "  if (het < 0) het = chu.findIndex((x, i) => i > 0 && x === x.toLowerCase());\n  const con = het < 0", B, r'✗ G5[23] '),
  ('BV-DAU-GACH', TD, "split(/\\s[-–—]+\\s*|[,;/|:]/)", "split(/[,;/|:]/)", B, r'✗ G50 '),
  ('BV-KHONG-DANH', TD, "const danh = DANH.find(([m]) => m.test(ten));", "const danh = null;", B, r'✗ G37 '),
  ('BV-KHACH-MOI', TD, "/^kh[áa]ch(\\s|$)/i.test(ten)", "false", B, r'✗ G41 '),
  ('BV-CHI-XUNG-HO', TD, "if (!rieng.includes(' ') && laXungHo(rieng)", "if (false", B, r'✗ G42 '),
  ('BV-CUNG-SO-KHAC-NGUOI', TD, " && chuCuoi(ten) === chuCuoi(o.customer_name)", "", B, r'✗ M7b '),
  ('BV-GOI-SO', TD, "if (!/\\p{L}/u.test(ten)) return '';", "", B, r'✗ G'),
  ('BV-TO-CHUC', TD, "if (TO_CHUC.test(ten)) return [", "if (false) return [", B, r'✗ G18 '),
  ('BV-CHU-HOA', TD, "if (ten === ten.toUpperCase() || ten === ten.toLowerCase())", "if (false)", B, r'✗ G1[01] '),
  ('BV-GOI-DAI', TD, "return [...goi].length > GOI_TOI_DA ?", "return false ?", B, r'✗ G21 '),
  ('BV-CHI-CHI', LG, "const daCo = ten.includes(' ') && ", "const daCo = false && ", B, r'✗ G3 '),
  ('BV-XUNG-NGUOI-DAT', TD, "const chinhKhach = !giao || ", "const chinhKhach = true || ", B, r'✗ M7 '),
  ('BV-SO-NGUOI-DAT', TD, "so10(giao.sdt || o.customer_phone).slice(-4)", "so10(o.customer_phone).slice(-4)", B, r'✗ M7 '),
  ('BV-SDT-O-QUAY', TD, "...(giao && so10(giao.sdt || o.customer_phone) ?", "...(so10(giao?.sdt || o.customer_phone) ?", B, r'✗ M'),
  ('BV-APP-THANH-QUAY', TD, "/-APP\\d+$/.test(o.code || '') ? 'app'", "false ? 'app'", B, r'✗ M2 '),
  ('BV-SAN-LAY-KHACH-QUAY', TD, "goiTrenTem(hd.kenh.ten_khach, null)", "goiTrenTem(hd.kenh.ten_khach || o.customer_name, null)", B, r'✗ M9 '),
  ('BV-LOI-KHO-NEM', TD, "return { goi: '', nhan: null };", "throw e;", B, r'✗ M'),
  ('BV-BILL-APP-CO-TEM', HD, "module.exports.dungHoaDon = dungHoaDon;", "module.exports.dungHoaDon = hoaDonCuaQuay;", B, r'✗ M5 '),
  ('BV-HOA-DON-THIEU-TEM', HD, "  hd.tem = await temCuaDon(o, hd);", "  //", B, r'✗ M1 '),
  ('BV-SO-LY-TUNG-MON', IP, "ly: settings ? chuDien(settings, 'tem_ly', { so: `${tem.length + 1}/${tong}` })", "ly: settings ? chuDien(settings, 'tem_ly', { so: `${i}/${n}` })", B, r'✗ T1 '),
  ('BV-DEM-CA-BANH', IP, "filter((m) => laMonPha(m, nhomTheoMa, cfg));\n  const tong = dongPha.reduce(", "filter((m) => laMonPha(m, nhomTheoMa, cfg));\n  const tong = dongLy(don?.items, don?.combo).reduce(", B, r'✗ T2 '),
  ('BV-HO-TEN-TREN-TEM', IP, "const tenKhach = kem?.goi || '';", "const tenKhach = kem?.goi && don.customer_name || '';", B, r'✗ T7 '),
  ('BV-NHAN-MAT', IP, "nhan: chuNhan(kem, settings),", "nhan: '',", B, r'✗ T4 '),
  ('BV-GIO-NHOM-KHAC', IP, "cfg?.gio_ngon?.[nhomTheoMa?.[m.product_code]]", "Object.values(cfg?.gio_ngon || {})[0]", B, r'✗ T12 '),
  ('BV-GIO-LE-DAU-CHAM', IP, "String(gioNgon).replace('.', ',')", "String(gioNgon)", B, r'✗ T11 '),
  ('BV-GIO-VO-HAN', IP, "n > 0 && n <= GIO_NGON_TOI_DA", "n > 0", B, r'✗ T17 '),
  ('BV-GIO-0', IP, "n > 0 && n <= GIO_NGON_TOI_DA", "n >= 0 && n <= GIO_NGON_TOI_DA", B, r'✗ T17 '),
  ('BV-NGAY-BAN-KHI-LAM-LAI', IP, "const lucDon = (don) => (don?.lam_lai ? don.lam_lai.luc : don?.created_at);", "const lucDon = (don) => don?.created_at;", B, r'✗ T21 '),
  ('BV-CAU-NHAC-KHI-CHUA-CO-GIO', CH, " || (mau.includes('{gio}') && !gio)", "", B, r'✗ T9 '),
  ('BV-AN-VAN-IN', CH, "if (an.tem_chan || ", "if (", B, r'✗ T15 '),
  ('BV-CHU-TU-VIET-BI-BO', CH, "if (an.tem_chan || (mau.includes('{gio}') && !gio))", "if (an.tem_chan || !gio)", B, r'✗ T13 '),
  ('BV-KHONG-THU', IP, "chon ? 1 : cao / can(cach.at(-1))", "1", B, r'✗ V1 '),
  ('BV-KHONG-THU-NGANG', IP, "Math.min(1, ngang, ", "Math.min(1, ", B, r'✗ V1 '),
  ('BV-NHAN-IN-LAI-MOT-DONG', IP, "h(7, soDong(t.chuInLai || '', 7, rong - 3.5))", "h(7)", B, r'✗ V1 '),
  ('BV-CHU-GIO-HOA', CH, ".replace(/\\{\\s*gio\\s*\\}/gi, '{gio}')", "", B, r'✗ T14 '),
  ('BV-VE-MAT-KHACH', JX, "<b>{dongKhach({ ...t, soNoiBo: null })}", "<b>{''}", B, r'✗ V1 '),
  ('BV-VE-MAT-IN-LAI', JX, "{t.inLai && <div", "{false && <div", B, r'✗ V1 '),
  ('BV-VE-MAT-DAU', JX, "{t.dau && <div", "{false && <div", B, r'✗ V1 '),
  ('BV-VE-MAT-COMBO', JX, "{t.combo && <div", "{false && <div", B, r'✗ V1 '),
  ('BV-VE-MAT-SO-DON', JX, "#{t.ma}</span>", "#</span>", B, r'✗ V1 '),
  ('BV-KHONG-XEP', IP, "cach.find((x) => can(x) <= cao);", "cach[0];", B, r'✗ V1 '),
  ('VS-LUON-NHO', IP, "cach.find((x) => can(x) <= cao);", "cach.at(-1);", B, r'✗ V2 '),
  ('BV-MAT-GHI-CHU', JX, "{t.ghiChu && <div", "{false && <div", B, r'✗ V1 '),
  ('BV-MAT-TOPPING', JX, "{t.topping?.length > 0 && ", "{t.topping?.length > 9 && ", B, r'✗ V1 '),
  ('BV-LUU-GIO-SAI', CD, "boInDaNap ? kiemGioNgon(", "boInDaNap ? String(", B, r'✗ N2 '),
]
def chay(kho, bai):
  r = subprocess.run(['node', os.path.join(kho, bai)], cwd=kho, capture_output=True, text=True, timeout=300)
  return r.returncode, re.sub(r'\x1b\[[0-9;]*m', '', r.stdout + r.stderr)
if __name__ == '__main__':
  chon = [d for d in DOT_BIEN if len(sys.argv) < 2 or d[0] in sys.argv[1:]]
  tam = tempfile.mkdtemp(prefix='db_tl2_'); kho = os.path.join(tam, 'kho'); ok = True
  try:
    os.makedirs(kho)
    for d in ('server', 'client', 'cong_cu', 'tu_chay'):
      if os.path.isdir(os.path.join(GOC, d)): shutil.copytree(os.path.join(GOC, d), os.path.join(kho, d), ignore=shutil.ignore_patterns('node_modules'))
    for f in os.listdir(GOC):
      if os.path.isfile(os.path.join(GOC, f)): shutil.copy(os.path.join(GOC, f), kho)
    os.symlink(os.path.realpath(os.path.join(GOC, 'node_modules')), os.path.join(kho, 'node_modules'))
    os.symlink(os.path.realpath(os.path.join(GOC, 'client', 'node_modules')), os.path.join(kho, 'client', 'node_modules'))
    assert os.path.realpath(os.path.join(kho, IP)).startswith(os.path.realpath(tempfile.gettempdir())), 'bản chép không nằm trong thư mục tạm'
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
    print(f'ĐỘT BIẾN TEM-LY-2: {bat}/{len(chon)} bị bắt'); ok &= bat == len(chon)
  finally: shutil.rmtree(tam, ignore_errors=True)
  sys.exit(0 if ok else 1)
