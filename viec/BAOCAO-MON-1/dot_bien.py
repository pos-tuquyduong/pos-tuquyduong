#!/usr/bin/env python3
"""BAOCAO-MON-1 — đột biến: đếm ly, khung giờ, so kỳ trước, tiền khớp Hàng ngày, quyền xem người bán, hai hộ, gợi ý, màn. Sửa trên bản chép trong thư mục tạm, chạy bài thử thật ngay trong bản chép.
Chạy ở GỐC kho: python3 viec/BAOCAO-MON-1/dot_bien.py [TÊN…]"""
import os, re, shutil, subprocess, sys, tempfile
sys.dont_write_bytecode = True
GOC = os.path.realpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
T = 'server/bao_cao/tinh.js'; D = 'server/bao_cao/duLieu.js'; R = 'server/routes/reports.js'; DN = 'server/utils/doanhThuNgay.js'; C = 'client/src/pages/BaoCao/chuMon.js'; M = 'client/src/pages/BaoCao/MonNguoiBan.jsx'; B = 'cong_cu/thu_BAOCAOMON1.js'
# (tên, tệp, chuỗi cũ, chuỗi mới, bài thử, mẫu dòng đỏ)
DOT_BIEN = [
  ('BV-GOI-LA-LY', D, " AND oi.product_id > 0 AND oi.dong_cha_id IS NULL`;   //", " AND oi.dong_cha_id IS NULL`;   //", B, r'✗ A1 '),
  ('BV-TOPPING-LA-LY', D, " AND oi.product_id > 0 AND oi.dong_cha_id IS NULL`;   //", " AND oi.product_id > 0`;   //", B, r'✗ A1 '),
  ('BV-TEN-CU', D, "'COALESCE(MAX(p.name), MIN(oi.product_name))'", "'MIN(oi.product_name)'", B, r'✗ A4 '),
  ('VS-KHUNG-DEN-GOM', T, "gio >= k.tu && gio < k.den", "gio >= k.tu && gio <= k.den", B, r'✗ A2 '),
  ('BV-KHUNG-TU-BO', T, "gio >= k.tu && gio < k.den", "gio > k.tu && gio < k.den", B, r'✗ A2 '),
  ('BV-NGOAI-GIO-MAT', T, "cong(i < 0 ? ngoai : khung[i], d);", "if (i >= 0) cong(khung[i], d);", B, r'✗ A2 '),
  ('BV-NGOAI-GIO-MON-MAT', T, "cong(i < 0 ? m.ngoai : m.khung[i], d);", "if (i >= 0) cong(m.khung[i], d);", B, r'✗ A5 '),
  ('BV-APP-LA-SAN', T, "d.kenh === 'APP' ? 'app' : 'san'", "'san'", B, r'✗ A6 '),
  ('BV-LY-GOI', D, "SUM(CASE WHEN o.customer_package_id IS NOT NULL AND COALESCE(oi.total_price, 0) = 0 THEN oi.quantity ELSE 0 END)", "0", B, r'✗ A1 '),
  ('BV-CHUA-BAN-TOPPING', D, " AND COALESCE(la_topping, 0) = 0 AND price > 0", " AND price > 0", B, r'✗ A7 '),
  ('BV-CHUA-BAN-NGUNG', D, "WHERE ${DANG_BAN} AND COALESCE(la_topping", "WHERE COALESCE(da_xoa, 0) = 0 AND COALESCE(la_topping", B, r'✗ A7 '),
  ('BV-XEP-NGUOC', T, "b.ly - a.ly || b.tien - a.tien", "a.ly - b.ly || b.tien - a.tien", B, r'✗ A4 '),
  ('VS-KY-TRUOC-LECH', T, "congNgay(tu, -so)", "congNgay(tu, -so - 1)", B, r'✗ B1 '),
  ('BV-TRON-THANG', T, "const tron = tu.slice(8) === '01' && den === cuoiThang(tu);", "const tron = false;", B, r'✗ B2 '),
  ('BV-THANG-DO-DANG', T, "const tron = tu.slice(8) === '01' && den === cuoiThang(tu);", "const tron = tu.slice(8) === '01';", B, r'✗ B3 '),
  ('BV-NUA-NGAY', T, "toi_gio: den === bayGio.slice(0, 10) ? bayGio.slice(11) : null", "toi_gio: null", B, r'✗ B4 '),
  ('VS-NGAY-CU-CAT-GIO', T, "toi_gio: den === bayGio.slice(0, 10) ? bayGio.slice(11) : null", "toi_gio: bayGio.slice(11)", B, r'✗ B4 '),
  ('BV-CAU-DOC-KHONG-CAT-GIO', D, "substr(o.created_at, 12, 8) <= ?", "substr(o.created_at, 12, 8) <> ?", B, r'✗ B[15]'),
  ('BV-TIEN-CHUA-TRU-HOAN', D, "Number(dt.totals.total_doanh_thu_thuan) || 0", "Number(dt.totals.total_revenue) || 0", B, r'✗ C1 '),
  ('BV-NGUOI-CHUA-TRU-HOAN', DN, "Number(r.revenue || 0) - (theo.get(r.staff) || 0) }", "Number(r.revenue || 0) }", B, r'✗ C[34] '),
  ('BV-NGUOI-DON-HUY', D, "don: Number(n.order_count) - Number(n.cancelled_count)", "don: Number(n.order_count)", B, r'✗ C4 '),
  ('BV-LO-NGUOI-BAN', R, "chuQuan: req.user.role === 'owner'", "chuQuan: true", B, r'✗ D3 '),
  ('BV-LO-STAFF', R, "if (req.user.role !== 'owner') return res.status(403).json({ error: 'Chỉ chủ quán xem số theo người bán'", "if (false) return res.status(403).json({ error: 'Chỉ chủ quán xem số theo người bán'", B, r'✗ D4 '),
  ('BV-KHONG-QUYEN', R, "router.get('/mon', authenticate, checkPermission('view_reports'),", "router.get('/mon', authenticate,", B, r'✗ D5 '),
  ('BV-NGAY-SAI', R, "if (!doiSoat.ngayHopLe(tu) || !doiSoat.ngayHopLe(den) || tu > den) return res.status(400).json({ error: 'Ngày không đúng dạng YYYY-MM-DD (từ ≤ đến)', code: 'DOI_SOAT_KY_SAI' });\n    if (den > addDaysToDateString(tu, BAO_CAO_TOI_DA_NGAY - 1)) return res.status(400).json({ error: `Báo cáo xem tối đa ${BAO_CAO_TOI_DA_NGAY} ngày một lần`, code: 'BAO_CAO_SAI' });\n    const { doc, kem }", "const { doc, kem }", B, r'✗ D1 '),
  ('BV-LAN-HO', R, "await monNguoi(doc, csdl,", "await monNguoi(csdl.query, csdl,", B, r'✗ D6 '),
  ('BV-GOI-Y-SOM', T, "NGAY_CO_BAN_TOI_THIEU = 20", "NGAY_CO_BAN_TOI_THIEU = 19", B, r'✗ E1b '),
  ('BV-GOI-Y-MON-PHA-TAI-CHO', T, "if (j < 0 || !lamSan.has(id)) continue;", "if (j < 0) continue;", B, r'✗ E2 '),
  ('BV-CHUAN-BI-MOT-TUAN', T, "m.so_tuan >= 3", "m.so_tuan >= 2", B, r'✗ E6 '),
  ('BV-CHUAN-BI-IT', T, "m.phan >= PHAN_TOI_THIEU", "m.phan >= 1", B, r'✗ E6 '),
  ('BV-KEM-IT-DON', T, "c.don >= DON_CHUNG_TOI_THIEU", "c.don >= 1", B, r'✗ E5 '),
  ('BV-KEM-TI-LE', T, "c.ti_le >= TI_LE_KEM", "c.ti_le >= 0.19", B, r'✗ E5 '),
  ('BV-KEM-TINH-CO', T, "c.don * tongDon >= HON_BINH_THUONG * donMon.get(c.a) * (donMon.get(c.b) || 0)", "true", B, r'✗ E5 '),
  ('BV-VANG-KHONG-THEO-GIO', T, "n / soNgay / (KHUNG_GIO[i].den - KHUNG_GIO[i].tu)", "n / soNgay", B, r'✗ E7 '),
  ('BV-VANG-CHUA-MO', T, ".filter((x) => x.n >= NHIP_MO_CUA);", ";", B, r'✗ E8 '),
  ('BV-VANG-KHONG-CHENH', T, "TI_LE_VANG = 0.6", "TI_LE_VANG = 1", B, r'✗ E8 '),
  ('BV-VANG-DA-CO', T, "vang.n / dong_.n > TI_LE_VANG || trung ? null", "vang.n / dong_.n > TI_LE_VANG ? null", B, r'✗ E9 '),
  ('BV-VANG-QUA-DEM', T, "gioVang.tu < k.den * 60 || gioVang.den > k.tu * 60)", "false)", B, r'✗ E9 '),
  ('BV-CHIA-0', C, "if (!truoc) return", "if (false) return", B, r'✗ F2 '),
  ('BV-NGUOC-NGAY', C, "`${d.slice(8, 10)}/${d.slice(5, 7)}`", "`${d.slice(5, 7)}/${d.slice(8, 10)}`", B, r'✗ F1b '),
  ('BV-VE-MAT-NGUOI', M, "{d.nguoi_ban && (", "{false && (", B, r'✗ F6 '),
  ('BV-VE-MAT-NGOAI', M, "d.ngoai.ly > 0 ?", "false ?", B, r'✗ F8 '),
  ('BV-HO-GOI-Y', D, "goiY(doc, csdl),", "goiY(csdl.query, csdl),", B, r'✗ E[23]b '),
  ('BV-HO-NGUOI', D, "doanhThuNguoi(doc, { tu, den }) : null", "doanhThuNguoi(csdl.query, { tu, den }) : null", B, r'✗ D7 '),
  ('BV-HO-TIEN', D, "doanhThuKy(doc, {", "doanhThuKy(csdl.query, {", B, r'✗ D7 '),
  ('BV-HO-TOPPING', D, "    doc(`SELECT ${TEN} AS ten, SUM(oi.quantity) AS phan", "    csdl.query(`SELECT ${TEN} AS ten, SUM(oi.quantity) AS phan", B, r'✗ D7 '),
  ('BV-HO-KY-TRUOC', D, "    doc(`SELECT oi.product_id AS mon_id, SUM(oi.quantity) AS ly", "    csdl.query(`SELECT oi.product_id AS mon_id, SUM(oi.quantity) AS ly", B, r'✗ D7 '),
  ('BV-HO-STAFF', R, "await doanhThuNguoi(doc, { tu: from", "await doanhThuNguoi(csdl.query, { tu: from", B, r'✗ D8 '),
  ('BV-HO-KEM-CAP', D, "    doc(`SELECT oi.product_id AS a,", "    csdl.query(`SELECT oi.product_id AS a,", B, r'✗ E3b '),
  ('BV-HO-KEM-MON', D, "    doc(`SELECT oi.product_id AS id, COUNT", "    csdl.query(`SELECT oi.product_id AS id, COUNT", B, r'✗ E3b '),
  ('BV-SOM-BO-NGOAI-KHUNG', T, "m.som = Math.min(m.som, gio); if (i >= 0)", "if (i >= 0) m.som = Math.min(m.som, gio); if (i >= 0)", B, r'✗ E6b '),
  ('BV-NHAC-HO-THUA', M, "{d.ho && d.goi_y.chuan_bi.length > 0 && <div", "{d.ho && <div", B, r'✗ F7b '),
  ('BV-KEM-COMBO', D, " AND ${x}.combo_so IS NULL`", "`", B, r'✗ E3b '),
  ('BV-KEM-GOI', D, " AND o.customer_package_id IS NULL`;", "`;", B, r'✗ E3b '),
  ('BV-KEM-NGUNG', D, "cap.filter((c) => ban.has(Number(c.a)) && ban.has(Number(c.b)))", "cap", B, r'✗ E3b '),
  ('BV-CHUAN-BI-NGUNG', D, ".filter((id) => ban.has(id))", "", B, r'✗ E2b '),
  ('BV-NGAY-BAN-DEM-DONG', D, "new Set(dong.map((d) => d.ngay)).size", "dong.length", B, r'✗ E1b '),
  ('BV-KHONG-DOC-GIO-VANG', D, "gioVang: flash.enabled &&", "gioVang: false &&", B, r'✗ E4b '),
  ('BV-TRUOC-GIO-SAI', T, "k !== null && m.som >= KHUNG_GIO[k].tu ?", "k !== null ?", B, r'✗ E6b '),
  ('BV-CHAY-NGOAI-KHUNG', T, "n > m.ngoai ?", "n > 0 ?", B, r'✗ E6b '),
  ('BV-VANG-GAN-NHU-DONG-CUA', T, "NHIP_MO_CUA = 0.1", "NHIP_MO_CUA = 0.01", B, r'✗ E8 '),
  ('BV-DEN-NGAY-MAI', D, "den > homNay && tu <= homNay ? homNay : den", "den", B, r'✗ B5b '),
  ('BV-THU-SAI', D, "getUTCDay()", "getUTCDay() + 1", B, r'✗ E2 '),
  ('BV-VE-MAT-GOI-Y', M, "{goiY.length > 0 && (", "{false && (", B, r'✗ F7b '),
  ('BV-VE-RONG', M, "d.mon.length === 0 ?", "false ?", B, r'✗ F9 '),
]
def chay(kho, bai):
  r = subprocess.run(['node', os.path.join(kho, bai)], cwd=kho, capture_output=True, text=True, timeout=300)
  return r.returncode, re.sub(r'\x1b\[[0-9;]*m', '', r.stdout + r.stderr)
if __name__ == '__main__':
  chon = [d for d in DOT_BIEN if len(sys.argv) < 2 or d[0] in sys.argv[1:]]
  tam = tempfile.mkdtemp(prefix='db_bm1_'); kho = os.path.join(tam, 'kho'); ok = True
  try:
    os.makedirs(kho)
    for d in ('server', 'client', 'cong_cu', 'tu_chay'):
      if os.path.isdir(os.path.join(GOC, d)): shutil.copytree(os.path.join(GOC, d), os.path.join(kho, d), ignore=shutil.ignore_patterns('node_modules'))
    for f in os.listdir(GOC):
      if os.path.isfile(os.path.join(GOC, f)): shutil.copy(os.path.join(GOC, f), kho)
    os.symlink(os.path.realpath(os.path.join(GOC, 'node_modules')), os.path.join(kho, 'node_modules'))
    os.symlink(os.path.realpath(os.path.join(GOC, 'client', 'node_modules')), os.path.join(kho, 'client', 'node_modules'))
    assert os.path.realpath(os.path.join(kho, T)).startswith(os.path.realpath(tempfile.gettempdir())), 'bản chép không nằm trong thư mục tạm'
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
    print(f'ĐỘT BIẾN BAOCAO-MON-1: {bat}/{len(chon)} bị bắt'); ok &= bat == len(chon)
  finally: shutil.rmtree(tam, ignore_errors=True)
  sys.exit(0 if ok else 1)
