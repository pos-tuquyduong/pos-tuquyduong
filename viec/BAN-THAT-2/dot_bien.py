#!/usr/bin/env python3
"""BAN-THAT-2 — đột biến: xoá số liệu thử (giữ / xoá đúng dòng, từ chối đúng lúc, khoá một lần). Sửa trên bản chép trong thư mục tạm, chạy bài thử thật ngay trong bản chép.
Chạy ở GỐC kho: python3 viec/BAN-THAT-2/dot_bien.py [TÊN…]"""
import os, re, shutil, subprocess, sys, tempfile
sys.dont_write_bytecode = True
GOC = os.path.realpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
S = 'server/ban_that/'; BG = S + 'bang.js'; DV = S + 'donVi.js'; XT = S + 'xoaThu.js'; DG = S + 'duong.js'; P = XT
CG = 'client/src/pages/BanThat/chonGiu.js'; MX = 'client/src/pages/BanThat/XoaThu.jsx'; BT = 'client/src/pages/BanThat/BanThat.jsx'; B = 'cong_cu/thu_BANTHAT2.js'
# (tên, tệp, chuỗi cũ, chuỗi mới, bài thử, mẫu dòng đỏ)
DOT_BIEN = [
  ('BV-QUEN-KE-BANG', BG, "'pos_ho_doi',   //", "  //", B, r'✗ A1 '),
  ('BV-GIU-BANG-THEO-DON', BG, "'pos_chong_trung',   //", "'pos_chong_trung', 'pos_lenh_in',   //", B, r'✗ A4 '),
  ('BV-XOA-KHOA-CHONG-TRUNG', BG, "'pos_sync_logs', 'pos_export_logs',", "'pos_sync_logs', 'pos_export_logs', 'pos_chong_trung',", B, r'✗ A'),
  ('BV-XOA-DA-MOI-DANH-GIA', BG, "  'pos_danh_gia_moi',   //", "  //", B, r'✗ A'),
  ('BV-AI-CUNG-BAM', DG, "router.post('/xoa-thu', authenticate, chiChuQuan, ", "router.post('/xoa-thu', authenticate, ", B, r'✗ B1 '),
  ('BV-AI-CUNG-XEM', DG, "router.get('/xoa-thu', authenticate, chiChuQuan, ", "router.get('/xoa-thu', authenticate, ", B, r'✗ B1 '),
  ('BV-KHONG-PIN', DG, "  const pin = await kiemPinChuQuan(req.body?.pin);\n  if (pin.loi) return res.status(pin.loi[0]).json({ code: pin.loi[1], error: pin.loi[2] });\n  const kq = await xoaThu.lam", "  const kq = await xoaThu.lam", B, r'✗ D1 '),
  ('BV-KHONG-CHU', XT, "if (gonChu(than?.go) !== CHU_XAC_NHAN)", "if (false)", B, r'✗ D2 '),
  ('VS-CHU-CHINH-XAC', XT, "gonChu(than?.go) !== CHU_XAC_NHAN", "than?.go !== CHU_XAC_NHAN", B, r'✗ E1 '),
  ('BV-CHUA-CHON-VAN-XOA', XT, "if (thieu || ", "if (", B, r'✗ D3 '),
  ('BV-NHAN-DONG-LA', XT, " || [...giu, ...xoa].some((id) => !hienId.has(id))", "", B, r'✗ D5 '),
  ('BV-CHON-LECH', XT, "if ([...du].some((id) => xoa.has(id)))", "if (false)", B, r'✗ D6 '),
  ('BV-KHONG-SO-MA', XT, "if (ma !== than.ma)", "if (false)", B, r'✗ D7 '),
  ('BV-BANG-LA-VAN-CHAY', XT, "if (la.length)", "if (false)", B, r'✗ D8 '),
  ('BV-DANG-TEST-VAN-XOA', XT, "  if (P.phienNay()) return loi", "  if (false) return loi", B, r'✗ D9 '),
  ('BV-DANG-DO-VAN-XOA', XT, "if (ban.length) return", "if (false) return", B, r'✗ B4 '),
  ('BV-BO-QUA-QR-CHO', XT, "so(r.qr) && ", "false && ", B, r'✗ D10b '),
  ('BV-BO-QUA-GIAO', XT, "so(r.giao) && ", "false && ", B, r'✗ D10c '),
  ('BV-MAT-CHOT', XT, "${dk ? `(${dk}) AND ` : ''}${CON_DAU}", "${dk || 1}", B, r'✗ E0b '),
  ('BV-TUNG-CAU-MOT', 'server/database.js', "const con = await Promise.allSettled(ds.slice(dau.length).map(gui));", "const con = []; for (const c of ds.slice(dau.length)) con.push(...await Promise.allSettled([gui(c)]));", B, r'✗ E0 '),
  ('BV-NUOT-LOI-GIUA-LOAT', 'server/database.js', "if (loi) throw loi.reason;", "", B, r'✗ H2c '),
  ('BV-MO-NHIEU-GIAO-DICH', 'server/database.js', "const dau = ds.length && !tx ? [await gui(ds[0])] : [];", "const dau = [];", B, r'✗ '),
  ('BV-SAN-DA-CHUYEN-MAT', XT, "WHERE o.id IN ${D} AND k.kenh_id", "WHERE 0 AND k.kenh_id", B, r'✗ E19 '),
  ('BV-SAN-GIU-CA-TUAN-KHAC', XT, "\n    AND DATE(o.created_at) BETWEEN pos_kenh_chuyen.tuan_tu AND DATE(pos_kenh_chuyen.tuan_tu, '+6 days')", "", B, r'✗ E19 '),
  ('BV-MA-AHAMOVE-SONG-LAI', XT, " WHERE ma_ahamove IS NOT NULL)')}`);", " WHERE 0)')}`);", B, r'✗ E20 '),
  ('BV-VAO-VI-MAT', XT, "s.ket_qua = 'vao_vi'", "0", B, r'✗ E21 '),
  ('BV-MAN-KHACH-NHO-CU', XT, "SET phien_id = NULL, hien = NULL", "SET hien = NULL", B, r'✗ E22 '),
  ('BV-DON-CU-CON-SONG', 'server/routes/don-thu.js', "if (await daBanThat())", "if (false)", B, r'✗ F2c '),
  ('BV-KHONG-BAO-HET-HANG', XT, "can_hang: !(await dangBanKhongKiem({ queryOne }))", "can_hang: false", B, r'✗ F2a '),
  ('BV-MAN-LAT-KHONG-HOI', MX, "if (gia === 'xoa' && r.keo + r.them) {", "if (false) {", B, r'✗ J9b '),
  ('BV-MAN-QUEN-LUA-CHON', CG, "truoc.get(d.id) === JSON.stringify(d)", "false", B, r'✗ J7a '),
  ('BV-MAN-GIU-LUA-CHON-CU', CG, " && truoc.get(d.id) === JSON.stringify(d)", "", B, r'✗ J7a '),
  ('VS-DANG-DO-MAI', XT, "const GIO_DANG_DO = 12;", "const GIO_DANG_DO = 24 * 365;", B, r'✗ C1 '),
  ('BV-KHONG-DAU-DA-BAM', XT, "if (laTrungKhoa(e)) return await thoi(loi(409, 'DA_BAN_THAT', 'Quán đã bấm Bán thật rồi'));", "", B, r'✗ F2 '),
  ('BV-DAY-VI-LONG', DV, "customer_phone AS sdt, 1 AS chat FROM pos_balance_transactions", "customer_phone AS sdt, 0 AS chat FROM pos_balance_transactions", B, r'✗ C2 dây sổ ví'),
  ('BV-DAY-MUA-GOI-MAT', DV, "  UNION SELECT order_id, customer_phone, 1 FROM pos_customer_packages WHERE order_id IS NOT NULL\n", "", B, r'✗ C2 dây mua gói'),
  ('BV-DAY-GOI-MAT', DV, "  UNION SELECT o.id, g.customer_phone, 1 FROM pos_orders o JOIN pos_customer_packages g ON g.id = o.customer_package_id\n", "", B, r'✗ C2 dây lấy từ gói'),
  ('BV-DAY-THE-MAT', DV, "  UNION SELECT order_id, customer_phone, 1 FROM pos_membership_purchases WHERE order_id IS NOT NULL\n", "", B, r'✗ C2 dây mua thẻ'),
  ('BV-DAY-VOUCHER-MAT', DV, "  UNION SELECT used_order_id, customer_phone, 1 FROM pos_voucher_grants WHERE used_order_id IS NOT NULL\n", "", B, r'✗ C2 dây dùng voucher'),
  ('BV-DAY-GIFT-MAT', DV, "  UNION SELECT order_id, nhap_sdt, 1 FROM pos_gift_card WHERE nhap_sdt IS NOT NULL AND order_id IS NOT NULL\n", "", B, r'✗ C5 '),
  ('BV-DAY-DIEM-MAT', DV, "  UNION SELECT order_id, customer_phone, 0 FROM pos_point_transactions WHERE order_id IS NOT NULL\n", "", B, r'✗ C2 dây điểm'),
  ('BV-DAY-VI-ME-MAT', DV, "  UNION SELECT id, parent_phone, 0 FROM pos_orders\n", "", B, r'✗ C2 dây ví mẹ'),
  ('BV-DAY-MA-BILL-MAT', DV, " UNION SELECT order_id, diem_nhan_phone, 0 FROM pos_signup_codes", "", B, r'✗ C2 dây mã bill diem_nhan_phone'),
  ('BV-TIEN-VE-QUEN', DV, "AND s.so_tien > 0", "AND 0", B, r'✗ C6 '),
  ('BV-TIEN-VE-DA-XU-LY', DV, "'') <> 'xu_ly'", "'') <> 'x'", B, r'✗ C6 '),
  ('BV-TIEN-VE-DON-HUY-MAT', DV, " AND o.status = 'completed' AND o.total > 0)`],", ")`],", B, r'✗ C6b '),
  ('BV-MAN-KEO-IM-LANG', CG, "else them++;", "", B, r'✗ J1 '),
  ('BV-HOI-DON-HUY', DV, "o.status === 'completed' && so(o.total) > 0", "so(o.total) > 0", B, r'✗ C9 '),
  ('BV-APP-VAO-TIEN-MAT', DV, "so(o.ck) > 0 || so(o.san) > 0 || so(o.app) === 1", "so(o.ck) > 0", B, r'✗ C8 '),
  ('BV-KEO-MOT-BAC', DV, "ra.add(x); cho.push(...(theo.get(x) || []));", "ra.add(x); if (ids.has?.(x) ?? [...ids].includes(x)) for (const y of theo.get(x) || []) ra.add(y);", B, r'✗ J1b '),
  ('BV-SOT-MON', BG, "pos_order_log: 'order_id', ", "", B, r'✗ A1 '),
  ('BV-XOA-CA-KHACH-GIU', XT, "bo(bang, ngoai(cot, dau(sdt)), sdt);", "bo(bang);", B, r'✗ E6 '),
  ('BV-KHACH-VE-0-CON-VI', XT, "for (const [bang, cot] of Object.entries(B.THEO_KHACH)) bo", "for (const [bang, cot] of Object.entries(B.THEO_KHACH).slice(1)) bo", B, r'✗ E6 pos_wallets'),
  ('BV-DON-KHONG-XOA', XT, "  bo('pos_orders', `id NOT IN ${D}`);\n", "", B, r'✗ D10 '),
  ('BV-VIEC-HOM-NAY-MAT', XT, "bo('kho_viec', 'ngay < ?', [homNay]);", "bo('kho_viec');", B, r'✗ E9 '),
  ('BV-SO-HD-CAP-LAI', XT, "`ngay <> ? AND ${ngoai('order_id', D)}", "`? <> '' AND ${ngoai('order_id', D)}", B, r'✗ E12 '),
  ('BV-LUOT-MA-GIU-NGUYEN', XT, "SET used_count = (SELECT COUNT(*)", "SET usage_limit = usage_limit + 0 * (SELECT COUNT(*)", B, r'✗ E13 '),
  ('BV-VOUCHER-SONG-SOT', XT, "for (let i = 0; i < ma.length; i += 500)", "for (let i = 0; i < 0; i += 500)", B, r'✗ E14 '),
  ('BV-QUA-KHONG-TRA', XT, "for (const r of quaTra) ghi", "for (const r of []) ghi", B, r'✗ E15 '),
  ('BV-LOI-MOI-MAT', XT, "`don_id IS NOT NULL AND don_id NOT IN ${D}`", "ngoai('don_id', D)", B, r'✗ E16 '),
  ('BV-TIEN-VE-GIU-MAT', XT, "`NOT (id IN ${dsSo(tienVe)} OR ", "`NOT (", B, r'✗ E10 '),
  ('BV-MAT-BAO-TIEN-VE', XT, "COALESCE(ma_payos, '') IN (SELECT", "'' IN (SELECT", B, r'✗ E10b '),
  ('BV-KET-HAI-HO', XT, "    await moLaiKet(tx, now);\n", "", B, r'✗ G2 '),
  ('VS-KET-MO-THUA', XT, "c.dangBan && c.dangBan.ho !== 1", "c.dangBan", B, r'✗ H3 '),
  ('BV-KHONG-GIAO-DICH', XT, "  } catch (e) { await tx.rollback(); throw e; }\n}\n\nmodule", "  } catch (e) { await tx.commit(); throw e; }\n}\n\nmodule", B, r'✗ D11 '),
  ('BV-TOM-TAT-LO-SDT', XT, "giu_tien_ve: giu.tienVe.length };", "giu_tien_ve: giu.tienVe.length, sdt: giu.sdt };", B, r'✗ F1 '),
  ('BV-SO-HOA-DON-LAP', 'server/utils/soHoaDonIn.js', "Math.max(Number(r?.n || 0), Number(r?.lon || 0))", "Number(r?.n || 0)", B, r'✗ I2 '),
  ('VS-SO-HOA-DON-CHI-LON', 'server/utils/soHoaDonIn.js', "Math.max(Number(r?.n || 0), Number(r?.lon || 0))", "Number(r?.lon || 0)", B, r'✗ I3 '),
  ('BV-SAO-LUU-GO-DAU', 'server/routes/backup.js', "  'pos_ban_that',   // BAN-THAT-2: tệp cũ xoá dấu", "  // BAN-THAT-2: tệp cũ xoá dấu", B, r'✗ I4 '),
  ('BV-MAN-KHONG-KEO', CG, "cho.push(...(buoc.get(x) || []))", "void buoc", B, r'✗ J1 '),
  ('BV-MAN-KEO-NGUOC', CG, "gia === 'giu' ? [d.id, c] : [c, d.id]", "[d.id, c]", B, r'✗ J2 '),
  ('BV-MAN-QUEN-TAI', CG, "  if (!daTai) return 'Tải bản sao về máy trước';\n", "", B, r'✗ J7 '),
  ('BV-MAN-BO-QUA-THIEU', MX, "if (thieu) { setLoi(thieu); return; }", "", B, r'✗ J9 '),
  ('BV-HIEN-LUC-TEST', BT, "{cd && !cd.phien && <XoaThu />}", "{cd && <XoaThu />}", B, r'✗ J10 '),
]
def chay(kho, bai):
  r = subprocess.run(['node', os.path.join(kho, bai)], cwd=kho, capture_output=True, text=True, timeout=300)
  return r.returncode, re.sub(r'\x1b\[[0-9;]*m', '', r.stdout + r.stderr)
if __name__ == '__main__':
  chon = [d for d in DOT_BIEN if len(sys.argv) < 2 or d[0] in sys.argv[1:]]
  tam = tempfile.mkdtemp(prefix='db_bt2_'); kho = os.path.join(tam, 'kho'); ok = True
  try:
    os.makedirs(kho)
    for d in ('server', 'client', 'cong_cu', 'tu_chay'):
      if os.path.isdir(os.path.join(GOC, d)): shutil.copytree(os.path.join(GOC, d), os.path.join(kho, d), ignore=shutil.ignore_patterns('node_modules'))
    for f in os.listdir(GOC):
      if os.path.isfile(os.path.join(GOC, f)): shutil.copy(os.path.join(GOC, f), kho)
    os.symlink(os.path.realpath(os.path.join(GOC, 'node_modules')), os.path.join(kho, 'node_modules'))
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
    print(f'ĐỘT BIẾN BAN-THAT-2: {bat}/{len(chon)} bị bắt'); ok &= bat == len(chon)
  finally: shutil.rmtree(tam, ignore_errors=True)
  sys.exit(0 if ok else 1)
