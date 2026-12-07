#!/usr/bin/env python3
"""XOA-TK-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/XOA-TK-1/dot_bien.py [tên...]      (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/XOA-TK-1/dot_bien.py --liet-ke      (chỉ in danh sách)
    python3 viec/XOA-TK-1/dot_bien.py --help

Khuôn viec/MATKHAU-1/dot_bien.py: chép server/ + client/src/ + cong_cu/gia_lap/ (doiSoat.js nạp bat_bien.js theo đường tương đối) ra thư mục tạm
(BẢN CHÉP THẬT — chỉ node_modules nối symlink; đích ghi kiểm realpath nằm trong thư mục tạm, K5), thay chuỗi (mỗi chuỗi phải khớp ĐÚNG số lần ghi
sẵn — không khớp là HỎNG, K3), chạy cong_cu/thu_XOATK1.js `--may-chu <bản sao>/server`. BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt.
Bài sập / đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG. Không đụng server/ thật.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
XT, IX, DS = 'server/utils/xoaTaiKhoan.js', 'server/routes/kh/index.js', 'server/utils/doiSoat.js'
ND, BK, ST = 'server/nd/duong.js', 'server/routes/backup.js', 'server/routes/settings.js'
WL, BB, PK = 'server/routes/wallets.js', 'cong_cu/gia_lap/bat_bien.js', 'server/routes/packages.js'
CV = 'server/routes/customers-v2.js'

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── B2: ẩn danh mọi bảng ──
  ('VS-SOT-BANG-DIEM', [(XT, "  { bang: 'pos_point_transactions', sdt: ['customer_phone'] },\n", '', 1)], r'✗ X11b '),
  ('VS-SOT-SAO-LUU', [(XT, 'const bangChep = chiBang ? [] :', 'const bangChep = true ? [] :', 1)], r'✗ X11b '),
  ('VS-SOT-CHU-TU-DO', [(XT, "pos_payos_su_kien: ['du_lieu'], ", '', 1)], r'✗ X11b '),
  ('BV-GIAO-NHAN', [(XT, "await xoaTrang('pos_giao_chuyen',", "await (async () => {})('pos_giao_chuyen',", 1)], r'✗ X11[bd] '),
  ('VS-TEN-CON', [(XT, 'const khiCua = (gia) => `CASE WHEN ${chu} = ? THEN ${gia} ELSE`;', 'const khiCua = (gia) => `CASE WHEN ? IS NOT NULL THEN ${gia} ELSE`;', 1)], r'✗ X11f '),
  ('BV-MA-DANG-NHAP', [(XT, '`DELETE FROM ${ten} WHERE ${sdt} = ?`', '`SELECT 1 FROM ${ten} WHERE ${sdt} = ?`', 1)], r'✗ X11[be] '),
  # ── B1: chặn — từng vế ──
  ('BV-CHAN-PHIEN', [(XT, "(SELECT COUNT(*) FROM pos_phien_thanh_toan WHERE trang_thai = 'cho' AND het_han > ? AND (phone = ? OR phone_me = ?))",
                      '(SELECT 0 WHERE ? IS NOT NULL AND ? IS NOT NULL AND ? IS NOT NULL)', 1)], r'✗ X8a '),
  ('BV-CHAN-APP', [(XT, "AND a.tien_trinh_quay <> 'xong')", 'AND 0)', 1)], r'✗ X8b '),
  ('BV-CHAN-GIAO', [(XT, "c.trang_thai NOT IN ('xong', 'huy', 'da_dong')", "c.trang_thai IN ('khong_co')", 1)], r'✗ X8c '),
  ('BV-CHAN-HOAN', [(XT, "AND status = 'pending')", "AND status = 'khong_co')", 1)], r'✗ X27 '),
  ('BV-CHAN-ME', [(XT, '+ (SELECT COUNT(*) FROM pos_customers WHERE parent_phone = ?)`', '+ (SELECT 0 WHERE ? IS NOT NULL)`', 1)], r'✗ X9 '),
  ('BV-CHAN-CON', [(XT, "AND COALESCE(parent_phone, '') <> '')", 'AND 0)', 1)], r'✗ X10 '),
  ('VS-CHAN-NGOAI-CAU', [(XT, 'AND (${SQL_GIA_DINH}) = 0 AND (${SQL_DANG_LAM}) = 0`', 'AND (${SQL_GIA_DINH}) >= 0 AND (${SQL_DANG_LAM}) >= 0`', 1)], r'✗ X8d |✗ X10b '),
  # ── B3: tiền / điểm / voucher / gói / thẻ ──
  ('VS-VI-UPDATE-THANG', [(XT, "await ghiVi(tx, { phone: k, ten: tenAnDanh(id), loai: 'xoa_tai_khoan', soTien: -ra.so_du_bo, thuong: -Number(w.thuong || 0), qua: -Number(w.qua || 0),\n      cachTra: null, ghiChu: LY_DO, nguoi: NGUOI, luc: now });",
                           "await tx.run('UPDATE pos_wallets SET balance = 0, thuong = 0 WHERE phone = ?', [k]);", 1)], r'✗ X13a '),
  ('VS-DIEM-MOT-DONG', [(XT, 'GROUP BY expires_at HAVING SUM(points) <> 0', 'HAVING SUM(points) <> 0', 1)], r'✗ X13c |✗ X28 '),
  ('BV-VOUCHER', [(XT, "WHERE customer_phone = ? AND status = 'available'\", [k])", "WHERE customer_phone = ? AND status = 'khong_co'\", [k])", 1)], r'✗ X13d '),
  ('BV-GOI', [(XT, 'if (await ketThucGoi(tx, cp.id, ghi, now)) {', 'if (false) {', 1)], r'✗ X13e '),
  ('BV-THE', [(XT, 'if (han && han > now) {', 'if (false) {', 1)], r'✗ X13f '),
  ('BV-NHAT-KY', [(XT, 'INSERT INTO pos_xoa_tai_khoan (khach_id,', 'INSERT INTO pos_xoa_tai_khoan_khong (khach_id,', 1)], r'✗ X5a '),
  ('VS-NGOAI-GIAO-DICH', [(XT, 'const chay = async (c) => { if (c) await tx.run(c.sql, c.args); };',
                           "const chay = async (c) => { if (c) await require('../database').run(c.sql, c.args); };", 1)], r'✗ X5a '),
  ('BV-LOAI-VI', [(WL, "'gift_card', 'xoa_tai_khoan'];", "'gift_card'];", 1)], r'✗ X14e '),
  ('BV-I8-EXPIRE', [(BB, "      AND NOT (COALESCE(type, '') = 'expire' AND customer_phone LIKE 'XOA-%') GROUP BY type`);", "      GROUP BY type`);", 1)], r'✗ X14f '),
  ('VS-GOI-DK', [(PK, "`${c}status = 'active' AND ${c}delivered_qty < ${c}total_qty`", "`${c}status = 'active'`", 1)], r'✗ X1f '),
  # ── D1: token / xác thực lại / chỉ khách của token ──
  ('BV-THU-HOI-TOKEN', [(XT, 'pin_sai = 0,\n        phien_so = COALESCE(phien_so, 0) + 1, updated_at = ?', 'pin_sai = 0,\n        updated_at = ?', 1)], r'✗ X19 '),
  ('BV-DEM-LUOT', [(IX, "await soMatKhau(kh.phone, kh.mat_khau_bam, b.mat_khau, req.ip || '')",
                    "((await require('bcryptjs').compare(String(b.mat_khau || ''), kh.mat_khau_bam)) ? {} : { loi: 'MAT_KHAU_SAI' })", 1)], r'✗ X3a '),
  ('VS-MA-THAY-MK', [(IX, 'const xt = coMatKhau(kh) ?', 'const xt = b.ma ?', 1)], r'✗ X3b '),
  ('VS-XAC-NHAN', [(IX, "if (b.xac_nhan !== 'XOA') return bao(res, 'XAC_NHAN_SAI');", "if (!b.xac_nhan) return bao(res, 'XAC_NHAN_SAI');", 1)], r'✗ X2 xac_nhan'),
  ('VS-TOKEN-TU-THAN', [(IX, 'const b = req.body || {}, kh = req.khach;',
                         "const b = req.body || {}, kh = (b.id && await require('../../database').queryOne('SELECT * FROM pos_customers WHERE id = ?', [b.id])) || req.khach;", 1)], r'✗ X20 '),
  # ── A3: công tắc ──
  ('BV-CONG-TAC', [(IX, "    if (!(await xoaTK.dangBat())) return bao(res, 'KHONG_TIM_THAY');\n", '', 2)], r'✗ X6a '),
  ('BV-CHI-CHU-QUAN', [(ST, "if (KHOA_XOA_TK in settings && req.user.role !== 'owner') {", 'if (false) {', 1)], r'✗ X7a '),
  ('BV-CONG-TAC-01', [(ST, "key === KHOA_HOA_DON_HIEN\n      || key === KHOA_BAN_KHONG_KIEM || key === KHOA_XOA_TK)", "key === KHOA_HOA_DON_HIEN\n      || key === KHOA_BAN_KHONG_KIEM)", 1)], r'✗ X7b '),
  # ── B4: Đối soát ──
  ('VS-THUC-THU', [(DS, "WHERE type = 'topup' AND order_id IS NULL AND COALESCE(payment_method, 'cash') = ?",
                    "WHERE type IN ('topup', 'xoa_tai_khoan') AND order_id IS NULL AND COALESCE(payment_method, 'cash') = ?", 1)], r'✗ X14[de] '),
  ('BV-DONG-DOI-SOAT', [(DS, "WHERE type = 'xoa_tai_khoan' AND DATE(created_at) BETWEEN ? AND ?) AS xoa_so_du", "WHERE type = 'khong_co' AND DATE(created_at) BETWEEN ? AND ?) AS xoa_so_du", 1)], r'✗ X14a '),
  ('VS-DIEM-DOI-SOAT', [(DS, "FROM pos_point_transactions WHERE type <> 'expire' AND DATE(created_at)", 'FROM pos_point_transactions WHERE DATE(created_at)', 1)], r'✗ X14d '),
  # ── B5: khôi phục ──
  ('BV-KHOI-PHUC', [(BK, ', sauKhi: chayLaiAnDanh });', ' });', 1)], r'✗ X16a '),
  ('BV-THIEU-KHACH', [(BK, '    if (chan) {\n', '    if (false) {\n', 1)], r'✗ X17 '),
  ('VS-PHIEN-KHOI-PHUC', [(XT, 'phienSo: Number(phienSo) + 1 });', 'phienSo: 0 });', 1)], r'✗ X16c '),
  ('BV-NHAT-KY-KHONG-KHOI-PHUC', [(BK, "  'pos_xoa_tai_khoan',   // XOA-TK-1", '  // XOA-TK-1', 1)], r'✗ X17b '),
  # ── vòng sửa 1 (soát lần 2: lỗi 1, 2, 3, 5) ──
  ('BV-SAO-LUU-RIENG', [(XT, 'for (const ten of ids.length ? dich(bang) : []) {', 'for (const ten of ids.length ? dich(bang).slice(0, 1) : []) {', 1)], r'✗ X11b '),
  ('BV-SDT-RONG', [(XT, "  if (!isValidPhone(String(p ?? ''))) return;", '  if (false) return;', 1)], r'✗ X17e '),
  ('VS-SDT-KHONG-RONG', [(XT, "  if (!isValidPhone(String(p ?? ''))) return;", '  if (!p) return;', 1)], r'✗ X17f '),
  ('BV-THIEU-DONG', [(XT, '[...conDong].some((id) => id <= lonNhat && !idsKhach.has(id))', 'false', 1)], r'✗ X17c '),
  ('VS-THIEU-DONG-MOI', [(XT, '[...conDong].some((id) => id <= lonNhat && !idsKhach.has(id))', '[...conDong].some((id) => !idsKhach.has(id))', 1)], r'✗ X16a '),
  ('VS-CON-DONG', [(XT, '[...conDong].some((id) => id <= lonNhat', 'daXoa.some((id) => id <= lonNhat', 1)], r'✗ X17g '),
  ('BV-ID-HONG', [(XT, "  if (idHong) return { bang: ['pos_customers', ...bangKhach], ly_do: 'id_hong' };\n", '', 1)], r'✗ X17[ij] '),
  ('VS-ID-HONG-SAU-RETURN', [(XT, 'const idHong = coTrangKhach && ', 'const idHong = bangKhach.length > 0 && ', 1)], r'✗ X17j '),
  ('BV-SAO-LUU-MA', [(XT, '`UPDATE ${ten} SET ${sdt} = ? WHERE ${sdt} = ?`', '`SELECT ?, ? FROM ${ten} LIMIT 0`', 1)], r'✗ X11b '),
  ('VS-DIEM-BO-TU-CHEP', [(XT, "Number((await tx.queryOne(BALANCE_SQL, [k, now])).points)", "Number((await tx.queryOne('SELECT COALESCE(SUM(points), 0) AS points FROM pos_point_transactions WHERE customer_phone = ?', [k])).points)", 1)], r'✗ X15 '),
  ('VS-APP-LEFT-JOIN', [(XT, "JOIN pos_phien_thanh_toan p ON p.id = a.phien_id JOIN pos_orders o ON o.id = p.order_id",
                         'JOIN pos_phien_thanh_toan p ON p.id = a.phien_id LEFT JOIN pos_orders o ON o.id = p.order_id', 1),
                        (XT, "AND o.status NOT IN ('cancelled', 'refunded') AND a.tien_trinh_quay <> 'xong')", "AND COALESCE(o.status, '') NOT IN ('cancelled', 'refunded') AND a.tien_trinh_quay <> 'xong')", 1)], r'✗ X8b2 '),
  # ── B7: phần 2 ghép main — quà chào mừng, phiếu quà hiện vật, giới thiệu, gift card, hồ sơ hoá đơn ──
  ('BV-CHOT-QUA', [(XT, '  await chotQuaHetHan(tx, k, now);\n', '', 1)], r'✗ X29d '),
  ('VS-DONG-XOA-TU-CHIA', [(XT, ' thuong: -Number(w.thuong || 0), qua: -Number(w.qua || 0),\n', '\n', 1)], r'✗ X29c '),
  ('VS-DONG-XOA-THIEU-QUA', [(XT, ' qua: -Number(w.qua || 0),\n', '\n', 1)], r'✗ X29c '),
  ('BV-PHIEU-HUY', [(XT, """if ((await tx.run("UPDATE pos_doi_qua SET trang_thai = 'huy' WHERE id = ? AND trang_thai = 'chua_nhan' AND hoan_luc IS NULL", [d.id])).changes) {""",
                     'if (false) {', 1)], r'✗ X29[eh] '),
  ('BV-QUA-VE-KHO', [(XT, "      await tx.run('UPDATE pos_reward_catalog SET con = con + 1 WHERE id = ? AND con IS NOT NULL', [d.reward_id]);\n", '', 1)], r'✗ X29h '),
  ('VS-PHIEU-DA-NHAN', [(XT, "AND loai = 'hien_vat' AND trang_thai = 'chua_nhan' AND hoan_luc IS NULL\", [k])", "AND loai = 'hien_vat' AND hoan_luc IS NULL\", [k])", 1),
                        (XT, "WHERE id = ? AND trang_thai = 'chua_nhan' AND hoan_luc IS NULL\", [d.id])", "WHERE id = ? AND hoan_luc IS NULL\", [d.id])", 1)], r'✗ X29h '),
  ('VS-PHIEU-DA-HOAN', [(XT, "AND loai = 'hien_vat' AND trang_thai = 'chua_nhan' AND hoan_luc IS NULL\", [k])", "AND loai = 'hien_vat' AND trang_thai = 'chua_nhan'\", [k])", 1),
                        (XT, "WHERE id = ? AND trang_thai = 'chua_nhan' AND hoan_luc IS NULL\", [d.id])", "WHERE id = ? AND trang_thai = 'chua_nhan'\", [d.id])", 1)], r'✗ X29h '),
  ('BV-AN-DANH-DOI-QUA', [(XT, "  { bang: 'pos_doi_qua', sdt: ['customer_phone'] },", '', 1)], r'✗ X29[hj] '),
  ('BV-AN-DANH-GIOI-THIEU', [(XT, "  { bang: 'pos_gioi_thieu', sdt: ['duoc_moi', 'nguoi_moi'] },", '', 1)], r'✗ X29[ij] '),
  ('VS-GIOI-THIEU-MOT-COT', [(XT, "sdt: ['duoc_moi', 'nguoi_moi'] }", "sdt: ['duoc_moi'] }", 1)], r'✗ X29[ij] '),
  ('BV-AN-DANH-GIFT', [(XT, "  { bang: 'pos_gift_card', sdt: ['mua_sdt', 'nhap_sdt'] },", '', 1)], r'✗ X29[ij] '),
  ('VS-GIFT-MOT-COT', [(XT, "sdt: ['mua_sdt', 'nhap_sdt'] }", "sdt: ['mua_sdt'] }", 1)], r'✗ X29[ij] '),
  ('BV-CHU-TU-DO-GIFT', [(XT, "  pos_gift_card: ['huy_ly_do'],\n", '', 1)], r'✗ X29j '),
  ('BV-COT-HO-SO', [(XT, ", 'gioi_tinh', 'ma_gioi_thieu'];", '];', 1)], r'✗ X29[ij] '),
  ('BV-HOA-DON', [(XT, ", ['pos_khach_hoa_don', 'phone']]) {", ']) {', 1)], r'✗ X29[ij] '),
  ('BV-XEM-TRUOC-QUA', [(IX, 'so_du_vi: soDu, qua_chao_mung: qua,', 'so_du_vi: soDu, qua_chao_mung: null,', 1)], r'✗ X29a '),
  # ── C1: CORS ──
  ('VS-CORS-MO', [(ND, 'router.use(cors({ origin: TEN_MIEN_APP,', 'router.use(cors({ origin: true,', 1)], r'✗ X22b '),
  ('BV-CORS-IPHONE', [(ND, "'https://app-kh.pages.dev', NGUON_APP_IPHONE];", "'https://app-kh.pages.dev'];", 1)], r'✗ X22a '),
  # ── B5a: danh sách quầy chỉ chủ quán ──
  ('BV-DA-XOA-CHU', [(CV, 'if (req.user.role !== "owner") return res.status(403)', 'if (false) return res.status(403)', 1)], r'✗ X25b '),
]
BAI = 'thu_XOATK1.js'


def ban_sao(thay):
  """Chép server/ + client/src/ + cong_cu/gia_lap/ ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_xoatk1_')
  shutil.copytree(os.path.join(GOC, 'server'), os.path.join(tmp, 'server'), ignore=shutil.ignore_patterns('node_modules'))
  shutil.copytree(os.path.join(GOC, 'client', 'src'), os.path.join(tmp, 'client', 'src'))
  shutil.copytree(os.path.join(GOC, 'cong_cu', 'gia_lap'), os.path.join(tmp, 'cong_cu', 'gia_lap'))
  os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules'))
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
  r = subprocess.run(['node', os.path.join(GOC, 'cong_cu', BAI), '--may-chu', os.path.join(tmp, 'server')], cwd=GOC, capture_output=True, text=True, timeout=400)
  return r, re.sub(r'\x1b\[\d+m', '', (r.stdout or '') + (r.stderr or ''))


TONG = r'(\d+) đạt · (\d+) hỏng'


def chay(ten, thay, mau):
  tmp, loi = ban_sao(thay)
  try:
    if loi:
      return ten, 'HỎNG', loi
    r, ra = chay_bai(tmp)
    hong = [l.strip() for l in ra.splitlines() if '✗' in l]
    if not re.search(TONG, ra):
      return ten, 'LẠC', 'bài sập (không in dòng tổng): ' + (ra.strip().splitlines()[-1][:160] if ra.strip() else '')
    if r.returncode == 0:
      return ten, 'SỐNG', 'bài xanh trọn'
    khop = [l for l in hong if re.search(mau, l)]
    return (ten, 'BẮT', khop[0][:140]) if khop else (ten, 'LẠC', f'đỏ nhưng không khớp {mau}: ' + ' | '.join(h[:60] for h in hong[:3]))
  except subprocess.TimeoutExpired:
    return ten, 'LẠC', 'quá hạn 400 s'
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


def doi_chung():
  tmp, _ = ban_sao([])
  try:
    r, ra = chay_bai(tmp)
    m = re.search(TONG, ra)
    return r.returncode == 0 and m is not None and m.group(2) == '0', (m.group(0) if m else ra[-200:])
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


if __name__ == '__main__':
  if '--help' in sys.argv or '-h' in sys.argv:
    print(__doc__); sys.exit(0)
  if '--liet-ke' in sys.argv:
    for d in DOT_BIEN: print(f'{d[0]:26} · mẫu {d[2]}')
    sys.exit(0)
  ten = [a for a in sys.argv[1:] if not a.startswith('--')]
  lam = [d for d in DOT_BIEN if not ten or d[0] in ten]
  if ten and len(lam) != len(set(ten)):
    print('✗ tên lạ: ' + ', '.join(sorted(set(ten) - {d[0] for d in lam}))); sys.exit(2)
  ok, tom = doi_chung()
  print(f'ĐỐI CHỨNG {BAI} (bản sao chưa đột biến): {"xanh" if ok else "ĐỎ"} — {tom}')
  if not ok:
    print('✗ đối chứng đỏ — kết quả đột biến vô nghĩa'); sys.exit(2)
  with ThreadPoolExecutor(max_workers=4) as ex:
    kq = list(ex.map(lambda d: chay(*d), lam))
  for t, tt, ly in kq: print(f'  {tt:5} {t:26} {ly}')
  bat = sum(1 for _, tt, _ in kq if tt == 'BẮT')
  print(f'\nĐỘT BIẾN XOA-TK-1: {bat}/{len(kq)} bị bắt')
  sys.exit(0 if bat == len(kq) else 1)
