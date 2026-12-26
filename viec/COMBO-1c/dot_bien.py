#!/usr/bin/env python3
"""COMBO-1c — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/COMBO-1c/dot_bien.py [tên...]           (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/COMBO-1c/dot_bien.py --phan 1/3         (chia ba phần chạy song song)
    python3 viec/COMBO-1c/dot_bien.py --liet-ke          (chỉ in danh sách)

Khuôn viec/COMBO-1b/dot_bien.py: chép server/ + cong_cu/ + client/ ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink), thay chuỗi (mỗi chuỗi phải
khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy cong_cu/thu_COMBO1c.js TRONG bản sao, chỉ các mục ghi ở cột cuối (`--chi`) cho nhanh.
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG. Không đụng kho thật, data/, Turso.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
CT, KH, DA, CB = 'server/routes/chuong-trinh.js', 'server/routes/kh/index.js', 'server/utils/donApp.js', 'server/utils/combo.js'
O, HD, TH, DQ = 'server/routes/orders.js', 'server/utils/dongHoaDon.js', 'server/routes/customers-v2.js', 'server/utils/donQuay.js'
MR, GH, SC, TT = 'server/routes/don-mo-rong.js', 'server/utils/giaoHang.js', 'server/routes/damages.js', 'cong_cu/khop/trong_tai.js'
DT, BB = 'server/utils/diemThat.js', 'cong_cu/gia_lap/bat_bien.js'

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗, mục chạy)
DOT_BIEN = [
  # ── A: App đọc combo ──
  ('BV-A-MENU', [(KH, 'combo: combo(dsHang) });', '});', 1)], r'✗ A1a ', 'A1'),
  ('BV-A-KENH', [(CT, "AND kenh IN ('app', 'ca_hai') AND", 'AND', 1)], r'✗ A1b ', 'A1'),
  ('VS-A-LO-CAU-HINH', [(CT, 'cong_giam_hang: c.cong_hang,', 'cong_giam_hang: c.cong_hang, hang_pt: c.hang_pt,', 1)], r'✗ A1a2 ', 'A1'),   # lộ % hạng từng hạng
  ('VS-A-MAT-CHENH', [(CT, 'raMon(d, { chenh: d.chenh })', 'raMon(d)', 1)], r'✗ A1a ', 'A1'),
  ('VS-A-GIA-HANG-GOP', [(CT, 'phan.reduce((t, g) => t + giaHangMon(g, ctLuat.ptHangCt(ct, h.id)), 0)', 'giaHangMon(ct.gia, ctLuat.ptHangCt(ct, h.id))', 1)], r'✗ A1c4 ', 'A1'),   # làm tròn cả combo
  ('BV-A-HET-HANG', [(CT, 'x.md.ngung || ', '', 1), (CT, '.every((d) => d.con_hang === false)', '.every((d) => d.con_hang === null)', 1)], r'✗ A1d2 ', 'A1d'),
  ('VS-A-NGUNG-GIU', [(CT, '.filter((d) => !d.ngung)', '', 1)], r'✗ A1d ', 'A1d'),
  ('VS-A-DATA-LAN', [(CT, "WHERE kieu <> 'combo' AND ${ctLuat.SQL_DANG_CHAY}", 'WHERE ${ctLuat.SQL_DANG_CHAY}', 1)], r'✗ A2b ', 'A2'),   # combo lọt vào /chuong-trinh
  ('BV-A-HET-HANG-GIA', [(CT, 'het_hang: !du || o.some(', 'het_hang: o.some(', 1)], r'✗ A1g ', 'A1d'),
  ('BV-A-MUA-KEM', [(CT, 'filter((p) => p && hienTrenApp(p) &&', 'filter((p) => p?.sellable &&', 1)], r'✗ A1f ', 'A1d'),
  # ── B: báo giá, đặt đơn ──
  ('VS-B-MON-NHOM-AN', [(DA, 'const p = m.chon ? theoMa.get(x.ma) : tim(x.ma);', 'const p = tim(x.ma);', 1), (DA, 'if (m.chon ? p && !p.sellable : !p ||', 'if (!p ||', 1)], r'✗ A3c ', 'A3'),   # chặn oan món nhóm ẩn
  ('VS-B-LE-NHOM-AN', [(DA, 'const p = m.chon ? theoMa.get(x.ma) : tim(x.ma);', 'const p = theoMa.get(x.ma);', 1)], r'✗ A3c ', 'A3'),   # nới cả món lẻ
  ('BV-B-LO-COMBO-CT', [(O, 'orderItems.map(({ combo_ct: _, ...d }) => d)', 'orderItems', 1)], r'✗ B1a3 ', 'B1a'),
  ('VS-B-TRANG', [(DA, "const TRUONG_CHON = ['o', 'ma', 'co', 'topping'];", "const TRUONG_CHON = ['o', 'ma', 'co', 'topping', 'chenh'];", 1)], r'✗ B1c2 ', 'B1c'),
  ('VS-B-KHO-MON', [(DA, 'if (p) them(x.ma, m.so_luong);', 'if (p && !m.chon) them(x.ma, m.so_luong);', 1)], r'✗ B2a2 ', 'B2'),   # món trong combo không tính vào kho
  ('VS-B-KHO-TOPPING', [(DA, 'const loiTp = themTopping(x.topping, m.so_luong);', 'const loiTp = m.chon ? null : themTopping(x.topping, m.so_luong);', 1)], r'✗ B2b ', 'B2'),
  ('VS-B-KHO-SUAT', [(DA, 'const loiTp = themTopping(x.topping, m.so_luong);', 'const loiTp = themTopping(x.topping, 1);', 1), (DA, 'if (p) them(x.ma, m.so_luong);', 'if (p) them(x.ma, 1);', 1)], r'✗ B2a ', 'B2'),   # quên nhân số suất
  ('BV-B-MA-GO', [(DA, "if (ct.ma_loi_code === 'COMBO_CHI_VOUCHER_TIEN') maDung = null;", '', 1)], r'✗ B3c', 'B3c'),
  ('VS-B-THIEU-TOPPING', [(DA, 's + d.tien + d.topping.reduce((t, x) => t + x.thanh_tien, 0)', 's + d.tien', 1)], r'✗ B4a ', 'B4a'),
  ('VS-B-GHEP-DAU', [(DA, 'ct.combo[soCb++]', 'ct.combo[0]', 1)], r'✗ B4b', 'B4b'),   # mọi combo lấy số của combo đầu
  ('BV-B-LE-LAN', [(DA, 'x.cha == null && x.combo_so == null), theCt', 'x.cha == null), theCt', 1)], r'✗ B4b', 'B4b'),   # món trong combo tràn sang dòng món lẻ
  ('BV-B-BAM', [(DA, '...(m?.chon !== undefined ? [{ chon: m.chon }] : [])', '', 1)], r'✗ C6z2 ', 'C6z'),
  ('VS-B-BAM-LUON', [(DA, '...(m?.chon !== undefined ? [{ chon: m.chon }] : [])', '{ chon: m?.chon ?? null }', 1)], r'✗ C5b3 ', 'C5b'),   # khoá gửi App cũ lệch
  ('BV-B-LY-DO', [(DA, "  [/^COMBO_[A-Z_]+/, 'vì combo trong đơn không còn bán như lúc đặt'],", '', 1)], r'✗ C6l ', 'C6l'),
  ('VS-B-LY-DO-TEN', [(DA, '[/^COMBO_[A-Z_]+/,', '[/combo/i,', 1)], r'✗ C6l2 ', 'C6l'),   # nhận theo chữ trong tên món
  ('VS-B-GIU-MA', [(DA, "'COMBO_MON_NGUNG', ", '', 1)], r'✗ A1d3 ', 'A1d'),   # mã lỗi bị đổi thành DON_KHONG_HOP_LE
  # ── B5: đọc lại đơn ──
  ('BV-B5-DOC-DON', [(DA, 'if (!ds.some((d) => d.combo_so != null)) return ds.map(raMon);', 'return ds.map(raMon);', 1)], r'✗ B5a ', 'B5a'),
  ('VS-B5-SO-MON', [(DA, 'SUM(CASE WHEN combo_so IS NULL THEN quantity ELSE 0 END)', 'SUM(quantity)', 1)], r'✗ B5e', 'B5'),
  ('VS-B5-MON-DAU', [(DA, 'COALESCE(c.ten, i.product_name)', 'i.product_name', 1)], r'✗ B5e2 ', 'B5b'),
  ('VS-B5-CHENH-NAY', [(DA, 'chenh: Number(c?.thanh_phan[k]?.chenh) || 0', 'chenh: 0', 1)], r'✗ B5', 'B5'),
  ('BV-B5-GOM', [(HD, 'inLai: false, gom: true }', 'inLai: false }', 1)], r'✗ B5c ', 'B5c'),
  ('VS-B5-NHAN-LECH', [(HD, 'if (!them) i++;', 'i++;', 1)], r'✗ B5c5 ', 'B5c'),   # nhãn ưu đãi rơi sang dòng khác
  ('BV-B5-NHAN-COMBO', [(HD, 'm.combo ? nhanCombo(m)', 'm.combo ? null', 1)], r'✗ B5c5 ', 'B5c'),
  # ── B7: nơi liệt kê món ──
  ('BV-B7-NGUOI-PHA', [(DA, '...(d.thanh_phan ? { thanh_phan: d.thanh_phan.map((x) => ({ ten: x.ten,', '...(false ? { thanh_phan: d.thanh_phan.map((x) => ({ ten: x.ten,', 1)], r'✗ B7a ', 'B7a'),
  ('BV-B7-GIAO', [(GH, 'gomDongCombo(dongDon, combo.get(Number(c.order_id))).map(', 'dongDon.map(', 1)], r'✗ B7b ', 'B7b'),
  ('VS-B7-SO-LY', [(GH, 'const soMon = soMonDon(dongDon);', 'const soMon = m.reduce((s, x) => s + x.sl, 0);', 1)], r'✗ B7b2 ', 'B7b'),   # đếm suất thay vì ly
  ('VS-B7-TEN-CHUNG', [(CB, "`${c?.ten || 'Combo'} (${ds.map(tenMon)", "`${'Combo'} (${ds.map(tenMon)", 1)], r'✗ B7b ', 'B7b'),
  ('BV-B7-BO-DI', [(GH, ', CASE WHEN combo_so IS NOT NULL THEN unit_price END', '', 1)], r'✗ B7e ', 'B7e'),   # hàng hỏng ghi dư
  ('BV-B7-THE', [(TH, "${COT_MON_THE('o')}", "(SELECT group_concat(i.product_name || ' ×' || i.quantity, ', ') FROM pos_order_items i WHERE i.order_id = o.id) AS mon_tom_tat", 1)], r'✗ B7c ', 'B7c'),
  ('VS-B7-THE-LAP', [(DQ, "WHERE order_id = ${bi}.id AND combo_so IS NULL\n    UNION ALL SELECT MIN(i.id), ${TEN_COMBO} || ' ×'", "WHERE order_id = ${bi}.id\n    UNION ALL SELECT MIN(i.id), ${TEN_COMBO} || ' ×'", 1)], r'✗ B7c ', 'B7c'),
  ('BV-B7-CHO-THU', [(MR, 'gomDongCombo(dong, combo.get(Number(oid)))', 'dong', 1)], r'✗ B7d ', 'B7d'),
  ('VS-B7-LO-KHOA', [(MR, '.map(({ id, combo_so, dong_cha_id, ...m }) => m)', '', 1)], r'✗ B7d ', 'B7d'),
  # ── B8: báo sự cố ──
  ('BV-B8-CHAN', [(SC, "if (await tx.queryOne(`SELECT 1 AS co FROM pos_order_items", "if (false && await tx.queryOne(`SELECT 1 AS co FROM pos_order_items", 1)], r'✗ B8a ', 'B8'),
  ('VS-B8-CO', [(SC, "AND COALESCE(co_ma, '') = COALESCE(?, '') AND combo_so IS NOT NULL LIMIT 1`, [order_id, product_code, coMa]", 'AND combo_so IS NOT NULL LIMIT 1`, [order_id, product_code]', 1)], r'✗ B8a3 ', 'B8'),
  ('BV-B8-MON', [(SC, "COALESCE(co_ma, '') = COALESCE(?, '') AND combo_so IS NULL`", "COALESCE(co_ma, '') = COALESCE(?, '')`", 1)], r'✗ B8', 'B8'),
  ('BV-B8-TRAN', [(SC, ' && !trongCombo.has(Number(d.id))', '', 1)], r'✗ B8b', 'B8'),
  # ── C: phép tính — trọng tài + số tính tay phải bắt được lỗi ở đường tiền COMBO-1a (code 1a KHÔNG đổi ở việc này; đột biến để biết lưới có bắt) ──
  ('VS-C-TIEN-DU-O-DAU', [(CB, 'phan[le.indexOf(Math.max(...le))] += gia', 'phan[0] += gia', 1)], r'✗ C1e ', 'C1'),
  ('VS-C-TIEN-LAM-TRON', [(CB, 'Math.floor((gia * x) / tong)', 'Math.round((gia * x) / tong)', 1)], r'✗ C1e ', 'C1'),
  ('VS-C-HANG-CHUNG', [(O, 'it.combo_ct ? chuongTrinh.ptHangCt(it.combo_ct, idHangKhach) : tiLeKhach(it)', 'tiLeKhach(it)', 1)], r'✗ C2a ', 'C2'),   # món combo lấy % hạng thường
  ('VS-C-DIEM-TAT', [(O, '(!item.combo_so || item.combo_ct.tich_diem)', 'true', 1)], r'✗ C2a ', 'C2'),   # combo tắt điểm vẫn tích
  ('VS-C-SINH-DUA', [('cong_cu/khop/sinh.js', 'if (c.truVi) delete c.dua;', 'if (c.truVi && c.vi === 2000000) delete c.dua;', 1)], r'✗ C3c ', 'C3'),   # đúng lỗi cũ: ví 500.000 trả hết vẫn "khách đưa"
  ('BV-DIEM-COMBO', [(DT, 'x.dong_cha_id == null && x.combo_so == null', 'x.dong_cha_id == null', 1)], r'✗ C4f combo TẮT', 'C4f'),
  ('VS-DIEM-THIEU-COT', [(DT, 'gia_ct, combo_so', 'gia_ct', 1)], r'✗ C4f2 ', 'C4f'),   # lọc theo cột quên đọc → không lọc gì
  ('VS-DIEM-BO-CA-MA', [(DT, 'x.dong_cha_id == null && x.combo_so == null', 'x.dong_cha_id == null && !dong.some((y) => y.combo_so != null && y.product_code === x.product_code)', 1)], r'✗ C4f7 ', 'C4f'),   # bỏ cả dòng lẻ cùng mã
  ('VS-DIEM-BO-TOPPING', [(DT, 'Number(c.dong_cha_id) === Number(ly.id))]', 'Number(c.dong_cha_id) === Number(ly.id) && !dong.some((y) => y.combo_so != null))]', 1)], r'✗ C4f6 ', 'C4f'),   # đơn có combo thì quên topping của ly lẻ
  ('BV-I8-COMBO', [(BB, "${so(ctMon.cb) ? ' AND ly.combo_so IS NULL' : ''}", '', 1)], r'✗ C4g5 ', 'C4f'),
  ('BV-I8-TOPPING', [(BB, 'CASE WHEN i.tich_diem = 0 THEN', 'CASE WHEN ly.tich_diem = 0 THEN', 1)], r'✗ C4g5 ', 'C4f'),   # lỗi cũ: cả ly theo cờ của dòng ly
  ('VS-I8-CA-LY-TAT', [(BB, 'CASE WHEN i.tich_diem = 0 THEN', 'CASE WHEN ly.tich_diem = 0 OR i.dong_cha_id IS NOT NULL THEN', 1)], r'✗ C4g5 ', 'C4f'),   # topping nào cũng coi là tắt
  ('VS-I8-QUEN-CHIA', [(BB, 'ROUND(1.0 * l.n * m.tat / m.tong)', 'l.n * (m.tat > 0)', 1)], r'✗ C4g5 ', 'C4f'),   # có dòng tắt là bỏ cả tiền đền
  ('VS-I8-KHO-CU', [(BB, "${so(ctMon.cb) ? ' AND ly.combo_so IS NULL' : ''}", ' AND ly.combo_so IS NULL', 1)], r'✗ C4f: chạy hết mục', 'C4f'),   # đòi cột kho cũ chưa có
  ('BV-K8-MON', [('client/src/pages/CaiDat/ChuongTrinh.jsx', ' mon: mon.filter((p) => !Number(p.khong_vao_ct)),', ' mon,', 1)], r'✗ K8 ', 'thu_CT1b'),   # bỏ lọc món đã bật công tắc
  ('VS-K8-NUT', [('client/src/pages/CaiDat/ChuongTrinh.jsx', '{nguon.mon.map(', '{nguon.monCombo.map(', 1)], r'✗ K8 ', 'thu_CT1b'),   # vẽ nút từ danh sách của combo
  ('BV-GIA-CT', [('client/src/pages/BanHang/combo.js', 'd.gia_ct ?? ', '', 1)], r'✗ L4b ', 'thu_CT1b'),
  ('VS-C-TRONG-TAI-CUOI', [(TT, 'if (le[i] > le[cao]) cao = i;', 'if (le[i] >= le[cao]) cao = i;', 1)], r'✗ C1b ', 'C1'),   # trọng tài sai: ô bằng giá lấy ô sau
  ('VS-C-TRONG-TAI-DONG', [(TT, '(tungLy ? pt(gia, h) * sl : pt(gia * sl, h))', 'pt(gia * sl, h)', 1)], r'✗ C2a ', 'C2'),   # trọng tài làm tròn theo dòng → lệch số tính tay
]


def ban_sao(thay):
  """Chép server/ + cong_cu/ + client/ ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_combo1c_')
  bo = shutil.ignore_patterns('node_modules')
  for d in ('server', 'cong_cu', 'client'):
    shutil.copytree(os.path.join(GOC, d), os.path.join(tmp, d), ignore=bo)
  os.mkdir(os.path.join(tmp, 'tu_chay'))
  shutil.copy(os.path.join(GOC, 'HOP_DONG_API_KH.md'), tmp)   # thu_CT1b J2 đọc hợp đồng
  shutil.copy(os.path.join(GOC, 'tu_chay', 'cau_hinh.json'), os.path.join(tmp, 'tu_chay'))   # giả lập đọc tên miền thật ở đây để TỪ CHỐI chạy trên máy thật
  for d in ('node_modules', 'client/node_modules'):
    os.symlink(os.path.join(GOC, d), os.path.join(tmp, d))
  for f, goc, moi, n in thay:
    p = os.path.join(tmp, f)
    if not os.path.realpath(p).startswith(os.path.realpath(tmp) + os.sep):
      return tmp, f'{f}: đích ghi nằm NGOÀI thư mục tạm'   # K5
    s = open(p, encoding='utf-8').read()
    if s.count(goc) != n:
      return tmp, f'{f}: khớp {s.count(goc)} lần, cần {n}: {goc[:60]}'
    open(p, 'w', encoding='utf-8').write(s.replace(goc, moi))
  return tmp, None


def chay_bai(tmp, muc):
  """→ (mã thoát, dòng đỏ [..], dòng tổng | None). Dòng đỏ = MỞ ĐẦU bằng ✗ (tên ca C2c có chữ ✗ ở giữa)."""
  bai = [f'{muc}.js'] if muc.startswith('thu_') else ['thu_COMBO1c.js', '--chi', muc]   # mục tên 'thu_…' = chạy TRỌN bài khác
  r = subprocess.run(['node', os.path.join(tmp, 'cong_cu', bai[0]), *bai[1:]], cwd=tmp, capture_output=True, text=True, timeout=300)
  ra = re.sub(r'\x1b\[\d+m', '', (r.stdout or '') + (r.stderr or ''))
  m = re.search(r'\d+ đạt · \d+ hỏng', ra)
  return r.returncode, [l.strip() for l in ra.splitlines() if l.strip().startswith('✗')], m and m.group(0)


def chay(ten, thay, mau, muc):
  tmp, loi = ban_sao(thay)
  try:
    if loi:
      return ten, 'HỎNG', loi
    ma, hong, tong = chay_bai(tmp, muc)
    if not tong:
      return ten, 'LẠC', 'bài sập (không có dòng tổng): ' + ' '.join(hong)[-160:]
    if ma == 0:
      return ten, 'SỐNG', 'bài xanh trọn'
    khop = [l for l in hong if re.search(mau, l)]
    ids = ' '.join(dict.fromkeys(re.findall(r'✗ (\S+)', '\n'.join(hong))))   # in MỌI ca đỏ
    return (ten, 'BẮT', f'{khop[0][:110]} · đỏ: {ids}') if khop else (ten, 'LẠC', f'đỏ nhưng không khớp {mau}: ' + ' | '.join(h[:160] for h in hong[:3]))
  except subprocess.TimeoutExpired:
    return ten, 'LẠC', 'quá hạn 300 s'
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


def doi_chung(muc):
  tmp, _ = ban_sao([])
  try:
    ma, hong, tong = chay_bai(tmp, muc)
    return ma == 0 and not hong and bool(tong), tong or ' '.join(hong)[-200:]
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


if __name__ == '__main__':
  if '--help' in sys.argv or '-h' in sys.argv:
    print(__doc__); sys.exit(0)
  if '--liet-ke' in sys.argv:
    for t, *_ in DOT_BIEN: print(t)
    sys.exit(0)
  doi, ds = sys.argv[1:], DOT_BIEN
  if '--phan' in doi:
    i, n = map(int, doi[doi.index('--phan') + 1].split('/'))
    ds = DOT_BIEN[i - 1::n]
  elif doi:
    ds = [d for d in DOT_BIEN if d[0] in doi]
    if len(ds) != len(doi):
      sys.exit('tên không có trong danh sách: ' + ', '.join(set(doi) - {d[0] for d in ds}))
  # ĐỐI CHỨNG: bản chưa đột biến phải xanh ở ĐÚNG các mục sắp chạy
  muc = {d[3] for d in ds}
  for m in [','.join(sorted(x for x in muc if not x.startswith('thu_'))), *sorted(x for x in muc if x.startswith('thu_'))]:
    if not m: continue
    ok, dong = doi_chung(m)
    print(f'ĐỐI CHỨNG {m if m.startswith("thu_") else "thu_COMBO1c --chi " + m} (bản chưa đột biến): {"XANH" if ok else "ĐỎ"} · {dong}', flush=True)
    if not ok:
      sys.exit('đối chứng đỏ — không chạy đột biến (K3)')
  with ThreadPoolExecutor(max_workers=2) as ex:
    kq = list(ex.map(lambda d: chay(*d), ds))
  for ten, tt, ghi in kq: print(f'{tt:5} {ten} — {ghi}')
  dem = {t: sum(1 for _, x, _ in kq if x == t) for t in ('BẮT', 'SỐNG', 'HỎNG', 'LẠC')}
  print(f'TỔNG {len(kq)} đột biến · BẮT {dem["BẮT"]} · SỐNG {dem["SỐNG"]} · HỎNG {dem["HỎNG"]} · LẠC {dem["LẠC"]}')
  sys.exit(0 if dem['BẮT'] == len(kq) else 1)
