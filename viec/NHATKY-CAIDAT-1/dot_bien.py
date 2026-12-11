#!/usr/bin/env python3
"""NHATKY-CAIDAT-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/NHATKY-CAIDAT-1/dot_bien.py [tên...]      (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/NHATKY-CAIDAT-1/dot_bien.py --liet-ke      (chỉ in danh sách)
    python3 viec/NHATKY-CAIDAT-1/dot_bien.py --help

Khuôn viec/XOA-TK-1/dot_bien.py: chép server/ + client/src/ + cong_cu/gia_lap/ ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink;
đích ghi kiểm realpath nằm trong thư mục tạm, K5), thay chuỗi (mỗi chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy
cong_cu/thu_NHATKYCAIDAT1.js `--may-chu <bản sao>/server`. BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt.
Bài sập / đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG. Không đụng server/ thật.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
NK, XEM, PR = 'server/utils/nhatKyCaiDat.js', 'server/routes/nhat-ky-cai-dat.js', 'server/routes/products.js'
ST, US, QC = 'server/routes/settings.js', 'server/routes/users.js', 'server/routes/quang-cao.js'
IN, DONG = 'server/routes/in.js', 'client/src/pages/NhatKyCaiDat/dong.js'
BK, PK, KD, MON = 'server/routes/backup.js', 'server/routes/packages.js', 'server/kho/duong.js', 'server/kho/mon.js'
CT, QCA = 'server/routes/chuong-trinh.js', 'server/routes/quang-cao.js'

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── N1: cửa gọi hàm nhật ký, cùng giao dịch ──
  ('BV-boc-gia-loat', [(PR, "await nk.ghi(req, mon.nkMon('gia_loat', 'Kho › Giá bán', null, mon.locKhoaSx(products.filter((p) => p && typeof p === 'object'), req.khoiPhuc?.doi_tuong)), async (tx) => {",
                       "await require('./wallets').trongGiaoDich(async (tx) => {", 1)], r'✗ T(1b|2a) '),
  ('BV-boc-cai-dat', [(ST, "await nk.ghi(req, { cua: 'cai_dat', man: 'Cài đặt chung', chup: (tx) => nk.chupKhoa(tx, Object.keys(settings), true) }, async (tx) => {",
                       "await require('./wallets').trongGiaoDich(async (tx) => {", 1)], r'✗ T(1b|7b) '),
  ('VS-bo-cua', [(QC, 'const kq = await nk.ghi(req, NK, async (tx) => {', "const kq = await require('./wallets').trongGiaoDich(async (tx) => {", 1)], r'✗ T1b .*quang-cao'),
  ('VS-ngoai-giao-dich', [(NK, '    await tx.run(`INSERT INTO ${BANG} (luc,', "    await require('../database').run(`INSERT INTO ${BANG} (luc,", 1)], r'✗ T(1i|5a) '),
  ('VS-ghi-khi-khong-doi', [(NK, '      if (cu === moi) continue;\n', '', 1)], r'✗ T(2a|3[abd]) '),
  ('VS-json-khong-gon', [(NK, "  if (!/^\\s*[[{]/.test(s)) return s;\n", '  return s;\n', 1)], r'✗ T3c '),
  ('VS-lo-bi-mat', [(NK, "(kieuCua(k) === 'bi_mat' || kieuCua(k) === 'anh' ?", "(kieuCua(k) === 'anh' ?", 1)], r'✗ T4[bc] '),
  ('VS-cu-moi-dao', [(NK, 'cu: giau ? giau[0] : cu, moi: giau ? giau[1] : moi,', 'cu: giau ? giau[0] : moi, moi: giau ? giau[1] : cu,', 1)], r'✗ T2b '),
  ('VS-thieu-vai-tro', [(NK, "req.user?.username ?? null, req.user?.role ?? null,", 'req.user?.username ?? null, null,', 1)], r'✗ T2b '),
  ('VS-ghi-luc-utc', [(NK, '  const luc = getNow();\n', '  const luc = new Date().toISOString();\n', 1)], r'✗ T2c '),
  ('VS-don-12-ngay', [(NK, "WHERE luc < strftime('%Y-%m-%dT%H:%M:%S', ?, ?)`", "WHERE luc < strftime('%Y-%m-%dT%H:%M:%S', ?, ?, '+2 days')`", 1)], r'✗ T6a '),
  ('VS-man-chung', [(NK, "[/^flash_/, 'Giờ vàng'], ", '', 1)], r'✗ T7[ab] '),
  ('BV-tram-left-join', [(IN, 't.che_do, t.ip, t.ma_bam FROM (SELECT 1) LEFT JOIN pos_tram_in t ON t.id = 1', 'che_do, ip, ma_bam FROM pos_tram_in WHERE id = 1', 1)], r'✗ T4[ab] '),
  ('BV-quyen-chua-co-dong', [(US, '  for (const { key } of QUYEN) co[`${role}.${key}`] ??= { ten: key, cot: { allowed: 0 } };\n', '', 1)], r'✗ T8c '),
  ('VS-dong-gon-lo', [(NK, "filter(([k, v]) => (!kieuCua(k) || kieuCua(k) === 'tien') && v !== null && v !== '')", "filter(([k, v]) => v !== null && v !== '')", 1)], r'✗ T4[dg] '),
  ('BV-sao-luu-nhat-ky', [(BK, ", 'pos_anh_the_them', 'pos_nhat_ky_cai_dat'];", ", 'pos_anh_the_them'];", 1),
                          (BK, "const BACKUP_TABLES = [\n", "const BACKUP_TABLES = [\n  { name: 'pos_nhat_ky_cai_dat', label: 'Nhật ký Cài đặt', key: 'id' },\n", 1)], r'✗ T1m '),
  ('VS-sao-luu-ca-hai', [(BK, "const BACKUP_TABLES = [\n", "const BACKUP_TABLES = [\n  { name: 'pos_nhat_ky_cai_dat', label: 'Nhật ký Cài đặt', key: 'id' },\n", 1)], r'✗ T1m '),
  ('VS-quet-ham-phu', [(KD, "const kq = await nk.ghi(req, { cua: 'cong_thuc', man: 'Kho › Công thức', chup: (tx) => mon.chupCongThuc(tx, id) }, (tx) =>",
                        'const kq = await trongGiaoDich((tx) =>', 1)], r'✗ T1b .*PUT /san-pham/:id'),
  ('VS-mot-nhanh', [(PK, "    await nk.ghi(req, nkGoi(id), (tx) => tx.run('DELETE FROM pos_packages WHERE id = ?', [id]));",
                     "    await require('./wallets').trongGiaoDich((tx) => tx.run('DELETE FROM pos_packages WHERE id = ?', [id]));", 1)], r'✗ T1j .*packages'),
  ('VS-ten-cot-may', [(NK, 'const t = TEN_COT[khoa] || khoa;', 'const t = khoa;', 1)], r'✗ T(2b|3d) '),
  ('BV-ten-quyen', [(US, '  for (const o of Object.values(co)) o.ten = `${TEN_VAI[role] || role} · ${tenQuyen[o.ten] || o.ten}`;', '', 1)], r'✗ T8c '),
  ('BV-don-vi-ban', [(MON, '...await nk.chupKhoa(tx, [KHOA_DON_VI_BAN])', '', 1)], r'✗ T13c '),
  # ── N2: xem ──
  ('VS-xem-bo-quyen', [(XEM, "router.get('/', authenticate, checkPermission('xem_nhat_ky_cai_dat'), async", "router.get('/', authenticate, async", 1)], r'✗ T8a '),
  ('VS-xem-nhan-vien', [(XEM, "const VAI_XEM = ['owner', 'manager'];", "const VAI_XEM = ['owner', 'manager', 'staff'];", 1)], r'✗ T8b '),
  ('VS-loc-ngay', [(XEM, 'ts.push(`${q.den}T23:59:59`);', 'ts.push(`${q.den}T00:00:00`);', 1)], r'✗ T8g '),
  ('VS-khoi-phuc-cho-quan-ly', [(XEM, 'data: dong.map((d) => ({ ...d, khoi_phuc_duoc: chu && nk.khoiPhucDuoc(d) })),', 'data: dong.map((d) => ({ ...d, khoi_phuc_duoc: nk.khoiPhucDuoc(d) })),', 1)], r'✗ T8d '),
  ('BV-man-quay-tien', [(DONG, "  if (kieu === 'tien' && /^-?\\d+$/.test(String(v))) return TIEN.format(Number(v));\n", '', 1)], r'✗ T14a '),
  # ── N3: khôi phục ──
  ('BV-choKhoiPhuc', [(PR, "checkPermission('sua_mon_gia'), nk.choKhoiPhuc('gia_loat'), async", "checkPermission('sua_mon_gia'), async", 1)], r'✗ T(1d|9[bcd]) '),
  ('VS-cua-g-nhan-co', [(PR, "router.put('/price', authenticate, checkPermission('sua_mon_gia'), async", "router.put('/price', authenticate, checkPermission('sua_mon_gia'), nk.choKhoiPhuc('gia_loat'), async", 1)], r'✗ T(1e|11c) '),
  ('BV-khoi-phuc-tu', [(NK, "d.cu, d.moi, d.kieu, kp ? Number(kp.id) : null]);", 'd.cu, d.moi, d.kieu, null]);', 1)], r'✗ T(9c|10a|12) '),
  ('VS-khoi-phuc-khong-pin', [(NK, '    const pin = await kiemPinChuQuan(req.body?.pin);\n', '    const pin = {};\n', 1)], r'✗ T9b '),
  ('VS-khoi-phuc-quan-ly', [(NK, "    if (req.user?.role !== 'owner') return res.status(403).json({ error: 'Chỉ chủ quán khôi phục giá trị cũ', code: 'CHI_CHU_QUAN' });\n    const pin", '    const pin', 1)], r'✗ T9b '),
  ('VS-bo-kiem-truoc', [(NK, '  if (dangCo !== d.moi) throw', '  if (false) throw', 1)], r'✗ T9d '),
  ('VS-kiem-sau-them-muc', [(NK, '  if (dong.length !== 1 || ma(dong[0]) !== ma(d) ||', '  if (ma(dong[0]) !== ma(d) ||', 1)], r'✗ T11e '),
  ('VS-kiem-sau-some', [(NK, '  if (dong.length !== 1 || ma(dong[0]) !== ma(d) || dong[0].moi !== d.cu) throw',
                         '  if (!dong.some((x) => ma(x) === ma(d) && x.moi === d.cu)) throw', 1)], r'✗ T11e '),
  ('VS-kiem-sau-muc-khac', [(NK, '  if (dong.length !== 1 || ma(dong[0]) !== ma(d) || dong[0].moi', '  if (dong.length !== 1 || dong[0].moi', 1)], r'✗ T11f '),
  ('VS-kiem-sau-gia-tri', [(NK, ' || ma(dong[0]) !== ma(d) || dong[0].moi !== d.cu) throw', ' || ma(dong[0]) !== ma(d)) throw', 1)], r'✗ T11b '),
  ('BV-loc-doi-tuong', [(MON, " OR 'mon:' || id = ?)`,", ')`,', 1), (MON, '`${p.sx_product_type}:${p.sx_product_id}`), doiTuong] });', '`${p.sx_product_type}:${p.sx_product_id}`)] });', 1)],
   r'✗ T11f '),
  ('VS-kp-duoc-cai-dat', [(NK, "cai_dat: (k) => k.startsWith('flash_'),", 'cai_dat: () => true,', 1)], r'✗ T11g '),
  ('VS-kp-duoc-tiers', [(NK, "tiers: (k) => !k.startsWith('tier_') && k !== 'is_active',", "tiers: (k) => !k.startsWith('tier_'),", 1)], r'✗ T11g '),
  ('VS-kp-duoc-gia-loat', [(NK, "gia_loat: (k) => k === 'price',", 'gia_loat: () => true,', 1)], r'✗ T11g '),
  ('VS-kp-duoc-mon', [(NK, "mon: (k) => k === 'price' || k === 'gia_ban_rieng',", 'mon: () => true,', 1)], r'✗ T11g '),
  ('VS-khoi-phuc-cua-khac', [(NK, "if (!d || d.cua !== cua || !khoiPhucDuoc(d))", 'if (!d || !khoiPhucDuoc(d))', 1)], r'✗ T11a '),
  ('VS-khoi-phuc-cu-trong', [(NK, "&& d.cu !== null && !d.kieu?.match(", '&& !d.kieu?.match(', 1)], r'✗ T11d '),
  ('VS-khoi-phuc-bi-mat', [(NK, "!d.kieu?.match(/^(bi_mat|anh)$/)", '!d.kieu?.match(/^(anh)$/)', 1)], r'✗ T11d '),
  ('VS-khoi-phuc-anh', [(NK, "!d.kieu?.match(/^(bi_mat|anh)$/)", '!d.kieu?.match(/^(bi_mat)$/)', 1)], r'✗ T11d '),
  ('BV-yeu-cau-gia-loat', [(NK, "      return p && put('/products/batch/prices', { products: [{ ...p, price: v }] });", '      return null;', 1)], r'✗ T(9a|9c|12 gia_loat) '),
  # ── vòng sửa 2 (sau /ra-soat lần 2): mỗi chỗ vá + đúng các đột biến tay người soát dựng ──
  ('VS-thu-tu-loc-rong', [(PR, "{ dk: 'category = ?', ts: [req.params.ma] }", "{ dk: 'category = ?', ts: ['__khong_co__'] }", 1)], r'✗ T13d '),
  ('BV-cot-chu', [(NK, "if (d.cua === 'cai_dat' || COT_CHU.has(d.khoa)) return d.cu;", "if (d.cua === 'cai_dat') return d.cu;", 1)], r'✗ T11h '),
  ('VS-dau-chu-thich', [(CT, "  await nk.ghi(req, nkCt(dong.id), (tx) => tx.run(`UPDATE pos_chuong_trinh", "  await require('./wallets').trongGiaoDich(/* nk.ghi( */ (tx) => tx.run(`UPDATE pos_chuong_trinh", 1)],
   r'✗ T1b .*chuong-trinh.js PUT /:id'),
  ('VS-dau-trong-chuoi', [(QCA, "const kq = await nk.ghi(req, NK, async (tx) => {", "const kq = await require('./wallets').trongGiaoDich('nk.ghi(' && async (tx) => {", 1)], r'✗ T1b .*quang-cao'),
  ('VS-ghi-ngoai-tx', [(CT, "      await tx.run('INSERT INTO pos_settings (key, value, updated_at) VALUES (?, ?, ?) ON CONFLICT(key)", "      await require('../database').run('INSERT INTO pos_settings (key, value, updated_at) VALUES (?, ?, ?) ON CONFLICT(key)", 1)],
   r'✗ T1n '),
  ('VS-ham-phu-bo-ghi', [(KD, "const kq = await nk.ghi(req, mon.nkMon('mon', 'Kho › Món & công thức', id), (tx) =>", 'const kq = await trongGiaoDich((tx) =>', 1)], r'✗ T1b .*mon'),
  ('BV-bi-mat-zalo', [(NK, "'khoa_sao_luu_pos', 'zalo_access_token', 'email_smtp_pass']);", "'khoa_sao_luu_pos']);", 1)], r'✗ T4f '),
  ('VS-ten-cot-thieu', [(NK, "cach_co: 'cách có hạng', ", '', 1)], r'✗ T15a '),
  ('BV-ten-khoa-cai-dat', [(NK, "  store_name: 'tên quán', ", '  ', 1)], r'✗ T7b '),
  ('VS-truoc-id', [(XEM, "dk.push('id < ?')", "dk.push('id <= ?')", 1)], r'✗ T8i '),
  ('BV-vao-tk-tien', [(NK, "'khach_tra', 'vao_tk', ", "'khach_tra', ", 1)], r'✗ T3e '),
  # ── vòng sửa 4 (sau /ra-soat lần 3) ──
  ('BV-man-cua-thang', [(NK, "...(manTheoKhoa ? { man: manCuaKhoa(k) } : {}),", 'man: manCuaKhoa(k),', 1)], r'✗ T(4h|13c|16a) '),
  ('VS-man-settings-mat', [(ST, 'nk.chupKhoa(tx, Object.keys(settings), true)', 'nk.chupKhoa(tx, Object.keys(settings))', 1)], r'✗ T7b '),
  ('VS-xoa-lo-bi-mat', [(NK, "cu: a ? dongChu(a.cot) : null,", 'cu: a ? gon(a.cot) : null,', 1)], r'✗ T4g '),
  ('VS-xoa-mat-cu', [(NK, "cu: a ? dongChu(a.cot) : null,", 'cu: null,', 1)], r'✗ T4g '),
  ('BV-dong-chu', [(NK, "`${TEN_COT[k] || k}: ${gon(v)}`", "`${k}: ${gon(v)}`", 1)], r'✗ T4[dg] '),
  ('VS-kp-tiers-tier', [(NK, "tiers: (k) => !k.startsWith('tier_') && k !== 'is_active',", "tiers: (k) => k !== 'is_active',", 1)], r'✗ T11g '),
  ('BV-cot-chu-quyen-loi', [(NK, "const COT_CHU = new Set(['ten', 'name', 'quyen_loi']);", "const COT_CHU = new Set(['ten', 'name']);", 1)], r'✗ T11h '),
  ('BV-khoi-phuc-sao-luu', [(BK, "        if (bang.length) await nk.boc(tx, req, NK_KHOI_PHUC, async () => ({ xong: true }));\n", '', 1)], r'✗ T16c '),
  ('VS-khoi-phuc-sao-luu-rong', [(BK, "        if (bang.length) await nk.boc(tx, req, NK_KHOI_PHUC,", '        if (true) await nk.boc(tx, req, NK_KHOI_PHUC,', 1)], r'✗ T16d '),
  ('VS-076-chi-muc-sai', [('server/nang_cap/082_nhat_ky_cai_dat.js', 'ON pos_nhat_ky_cai_dat (luc)', 'ON pos_nhat_ky_cai_dat (khong_co_cot)', 1)], r'✗ T16b '),
  # ── ghép main 11.12 (cửa Cài đặt mới) ──
  ('BV-nk-chu-khach', [('server/routes/chu-khach.js', "    await nk.ghi(req, nkChu(Object.keys(chu), danh), async (tx) => {",
                        "    await require('./wallets').trongGiaoDich(async (tx) => {", 1)], r'✗ T(1b .*chu-khach|17a) '),
  ('VS-chu-khach-mac-dinh', [('server/routes/chu-khach.js', 'cot: { chu: ds[khoa]?.cot[khoa] ?? m?.mac_dinh ?? null }', 'cot: { chu: ds[khoa]?.cot[khoa] ?? null }', 1)], r'✗ T17[ab] '),
  ('VS-cua-cai-dat-file-la', [('server/routes/registrations.js', "router.post('/revert-last', authenticate, sxDaNgat);",
                               "router.post('/revert-last', authenticate, sxDaNgat);\nconst _thu = (tx) => tx.run(\"UPDATE pos_settings SET value = '1' WHERE key = 'x'\");", 1)], r'✗ T1o .*registrations'),
  ('VS-hai-nguoi-cung-qua', [(NK, "  if (dangCo !== d.moi) throw loiNk(409, 'DA_DOI_SAU',", "  if (false) throw loiNk(409, 'DA_DOI_SAU',", 1)], r'✗ T(9d|10a) '),
]

BAI = 'thu_NHATKYCAIDAT1.js'


def ban_sao(thay):
  """Chép server/ + client/src/ + cong_cu/gia_lap/ ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_nhatky1_')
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
  print(f'\nĐỘT BIẾN NHATKY-CAIDAT-1: {bat}/{len(kq)} bị bắt')
  sys.exit(0 if bat == len(kq) else 1)
