#!/usr/bin/env python3
"""KHOA-KH-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/KHOA-KH-1/dot_bien.py [tên...]      (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/KHOA-KH-1/dot_bien.py --liet-ke      (chỉ in danh sách)

Khuôn viec/QUYEN-THEM-1/dot_bien.py: chép server/ + client/src/ + cong_cu/gia_lap/ + bài thử + package.json ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối
symlink; đích ghi kiểm realpath nằm trong thư mục tạm, K5), thay chuỗi (mỗi chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy
<bản sao>/cong_cu/thu_KHOAKH1.js (bài đọc máy chủ + màn theo thư mục của chính nó). BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt.
Bài sập / đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG. Không đụng server/ thật.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
DL, DG, TI = 'server/khoa_khach/duLieu.js', 'server/khoa_khach/duong.js', 'server/khoa_khach/tinh.js'
KA, KI, MK, QY = 'server/middleware/khachAuth.js', 'server/routes/kh/index.js', 'server/routes/kh/matKhau.js', 'server/routes/kh/quay.js'
MA, OR, WA, GC = 'server/utils/maKhach.js', 'server/routes/orders.js', 'server/routes/wallets.js', 'server/routes/gift-card.js'
SC, LO, TT, DK = 'server/routes/signup-codes.js', 'server/routes/loyalty.js', 'server/routes/thanh-toan.js', 'server/utils/docKhach.js'
BK, XT = 'server/routes/backup.js', 'server/utils/xoaTaiKhoan.js'
TK, TH, KK = 'client/src/components/TheKhach.jsx', 'client/src/pages/BanHang/ThanhKhach.jsx', 'client/src/components/KhoaKhach.jsx'
CHAN_PHONE = "    if (await chanKhoa(res, phone)) return;"

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── cửa chủ quán (khoa_khach/duong.js) ──
  ('BV-OWNER', [(DG, "router.use(authenticate, chiChuHoac(CHI_CHU,", "router.use(authenticate, ((q, s, n) => n()) || chiChuHoac(CHI_CHU,", 1)], r'✗ N1 '),
  ('VS-DUOCLAM', [(DG, "chiChuHoac(CHI_CHU, 'Chỉ chủ quán khoá", "chiChuHoac('qt_xoa_tk_khach', 'Chỉ chủ quán khoá", 1)], r'✗ N1 quản lý'),
  ('BV-PIN-KHOA', [(DG, "    if (!(await pinDung(res, b.pin))) return;\n    const kq = await D.ghiKhoa", "    const kq = await D.ghiKhoa", 1)], r'✗ N2 '),
  ('BV-PIN-MO', [(DG, "    if (!(await pinDung(res, b.pin))) return;\n    if (!(await D.ghiMo", "    if (!(await D.ghiMo", 1)], r'✗ N15c '),
  ('BV-PIN-XOA', [(DG, "    if (!(await pinDung(res, b.pin))) return;\n    const lyDo", "    const lyDo", 1)], r'✗ N13a2 '),
  ('VS-HAN-BO', [(DG, "const han = chuanHan(b.den_ngay, getToday());", "const han = { den: null };", 1)], r'✗ N17[bc] '),
  ('VS-XOA-RIENG', [(DG, "xoaTK.xoaTaiKhoan(kh, { nguoi: req.user.username, lyDo: `chủ quán xoá tài khoản: ${lyDo}` })", "xoaTK.xoaTaiKhoan(kh)", 1)], r'✗ N13c '),
  ('VS-LO-LYDO', [(DG, "const lyDo = ly.lyDo.split(kh.phone).join('***');", "const lyDo = ly.lyDo;", 1)], r'✗ N13g '),
  ('BV-DA-XOA', [(DG, "  if (!coTaiKhoan(kh.phone)) { bao(res, 'DA_XOA'); return null; }\n", "", 1)], r'✗ N13e '),
  # ── vị từ đang khoá + ghi (khoa_khach/duLieu.js) ──
  ('VS-KHOA-TAT-CA', [(DL, "kk.id = (SELECT MAX(id) FROM pos_khoa_khach WHERE khach_id = ${cot}) AND ", "", 1)], r'✗ (N15|K5-5|N4)'),
  ('VS-HAN-DEN', [(DL, "(kk.den IS NULL OR kk.den > ?)", "(kk.den IS NULL OR kk.den > ? OR 1)", 1)], r'✗ N3[ac] '),
  ('VS-TAODON-CHUAN', [(DL, "normalizePhone(String(phone))", "String(phone)", 1)], r'✗ N7b '),
  ('BV-PV', [(DL, "    await tx.run('UPDATE pos_customers SET phien_so = COALESCE(phien_so, 0) + 1, updated_at = ? WHERE id = ?', [now, id]);\n", "", 1)], r'✗ N4 '),
  ('VS-MO-DUA', [(DL, "    SELECT kk.khach_id, 'mo', NULL, ?, ?, ? FROM pos_khoa_khach kk WHERE kk.khach_id = ? AND ${DK_DANG_KHOA('kk.khach_id')}`, [lyDo, nguoi, now, id, now]);",
                  "    VALUES (?, 'mo', NULL, ?, ?, ?)`, [id, lyDo, nguoi, now]);", 1)], r'✗ N15[fg] '),
  ('BV-THIEU-BANG', [(DL, "if (thieuBang(e)) return null; throw e;", "throw e;", 1)], r'✗ N20 '),   # vòng sửa 1: bảng chưa có = chưa ai khoá
  ('BV-THIEU-BANG-DS', [(DL, "if (thieuBang(e)) return new Set(); throw e;", "throw e;", 1)], r'✗ N20 '),
  # ── phép tính (khoa_khach/tinh.js) ──
  ('VS-HAN-NGAY', [(TI, "  d.setUTCDate(d.getUTCDate() + 1);\n", "", 1)], r'✗ (T2|T3|N17c) '),
  ('VS-HAN-QUA', [(TI, " || s < homNay)", ")", 1)], r'✗ (T4|N17b) '),
  ('VS-LYDO', [(TI, "t.length <= LY_DO_TOI_DA", "t.length <= LY_DO_TOI_DA + 1", 1)], r'✗ (T5|N17a) '),
  # ── App (/api/kh) ──
  ('BV-AUTH', [(KA, "    if (khoa) return traKhoaApp(res, khoa);\n", "", 1)], r'✗ N5 '),
  ('BV-LOGIN-MK', [(MK, "    if (khoa) return traKhoaApp(res, khoa);\n", "", 1)], r'✗ N6a '),
  ('BV-LOGIN-MA', [(KI, "    if (khoa) return traKhoaApp(res, khoa);\n", "", 1)], r'✗ N6c '),
  ('BV-XINMA', [(KI, "{ khongGui: !!(await khoaTaiKhoanSdt(sdt)) }", "{ khongGui: false }", 1)], r'✗ N6x2 '),
  ('BV-XINMA-GUI', [(MA, "  if (!khongGui) await guiMaKhach(sdt, ma);", "  await guiMaKhach(sdt, ma);", 1)], r'✗ N6x2 '),
  ('VS-XINMA-LO', [(KI, "const kq = await xinMaGui(sdt, req.ip || '', { khongGui: !!(await khoaTaiKhoanSdt(sdt)) });",
                    "const kq = (await khoaTaiKhoanSdt(sdt)) ? { layMaTaiQuay: false } : await xinMaGui(sdt, req.ip || '');", 1)], r'✗ N6x[13] '),
  ('BV-CAPMA', [(QY, "    if (await chanKhoa(res, sdt)) return;", "", 1)], r'✗ N6e '),
  # ── quầy: taoDon (mọi lối tạo đơn, cả chốt phiên) + 8 đường khách đứng ở quầy ──
  ('BV-TAODON', [(OR, "    if (await chanKhoa(res, b.customer_phone)) return undefined;\n", "", 1)], r'✗ (N7a|N10 ) '),
  ('BV-ME', [(OR, "    if (await chanKhoa(res, b.parent_phone, CAU_KHOA_ME)) return undefined;\n", "", 1)], r'✗ N8a '),
  ('BV-VOUCHER-CHU', [(OR, "const sai = conDung || khoaChu", "const sai = conDung", 1)], r'✗ N12-VOUCHER '),   # vòng sửa 1: chặn theo CHỦ voucher
  ('VS-VOUCHER-CHAN-HET', [(OR, "const khoaChu = !conDung && v?.chu && (await khoaTaiKhoanSdt(v.chu))", "const khoaChu = !conDung && v?.chu", 1)], r'✗ N12-VOUCHER-K5 '),
  ('BV-GIAO-QUA', [('server/routes/loyalty.js', "if (phieu[0] && (await chanKhoa(res, phieu[0].customer_phone))) return;", "", 1)], r'✗ N12-QUA '),   # vòng sửa 2
  ('VS-VOUCHER-MA', [(OR, '["VOUCHER_TK_KHOA", "Voucher của tài khoản đang khoá', '["TK_BI_KHOA", "Voucher của tài khoản đang khoá', 1)], r'✗ N12-VOUCHER '),
  ('BV-PAYDEBT', [(OR, "    if (await chanKhoa(res, order.customer_phone)) return;", "", 1)], r'✗ N12-PAYDEBT '),
  ('BV-TOPUP', [(WA, "    if (await chanKhoa(res, normalizedPhone)) return;\n", "", 1)], r'✗ N12-TOPUP '),
  ('BV-GIFT', [(GC, "    if (await chanKhoa(res, sdt)) return undefined;\n", "", 1)], r'✗ N12-GIFT '),
  ('BV-NHANDIEM', [(SC, "code: 'SDT_KHONG_HOP_LE' });\n" + CHAN_PHONE, "code: 'SDT_KHONG_HOP_LE' });\n", 1)], r'✗ N12-NHANDIEM '),
  ('BV-CLAIM', [(SC, "    }\n" + CHAN_PHONE, "    }\n", 1)], r'✗ N12-CLAIM '),
  ('BV-REDEEM', [(LO, "code: 'QUA_KHONG_CO' });\n" + CHAN_PHONE, "code: 'QUA_KHONG_CO' });\n", 1)], r'✗ N12-REDEEM '),
  ('BV-DOIQUA', [(LO, "'Số điện thoại không hợp lệ', code: 'SDT_KHONG_HOP_LE' });\n" + CHAN_PHONE, "'Số điện thoại không hợp lệ', code: 'SDT_KHONG_HOP_LE' });\n", 1)], r'✗ N12-DOIQUA '),
  ('BV-PIN-KHACH', [(TT, "    if (await chanKhoa(res, b.phone)) return;\n", "", 1)], r'✗ N12-PIN-KHACH '),
  # ── màn quầy đọc khách (docKhach) ──
  ('BV-ME-HIEN', [(DK, "parent_balance: me && !meKhoa ? ", "parent_balance: me ? ", 1)], r'✗ N8c '),
  ('BV-KHOA-HIEN', [(DK, "khoa: khoaSdt.has(c.phone),", "khoa: false,", 1)], r'✗ (N18a|K5-6a) '),
  # ── xoá dùng chung (xoaTaiKhoan) + sao lưu ──
  ('BV-XOA-THAM-SO', [(XT, "const bo = await boGiaTri(tx, id, now, { nguoi, lyDo });", "const bo = await boGiaTri(tx, id, now, { nguoi: NGUOI, lyDo: LY_DO });", 1)], r'✗ N13c '),
  ('BV-CHU-TU-DO', [(XT, "  pos_khoa_khach: ['ly_do'],", "", 1)], r'✗ (S3|N13g) '),
  ('BV-SAOLUU', [(BK, "  { name: 'pos_khoa_khach', label: 'Nhật ký khoá tài khoản khách', key: 'id' },", "", 1)], r'✗ S1 '),
  ('BV-KHONG-KHOI-PHUC', [(BK, "  'pos_khoa_khach',   // KHOA-KH-1", "  // KHOA-KH-1", 1)], r'✗ S2 '),
  # ── màn quầy (phép tĩnh — xem CHƯA KIỂM; ảnh màn thật ở viec/KHOA-KH-1/anh/) ──
  ('BV-NHAN-THE', [(TK, "{khach.khoa && <div", "{false && <div", 1)], r'✗ L6 '),
  ('BV-CHON-KHOA', [(TH, "if (c.khoa) { setKhoa(", "if (false) { setKhoa(", 1)], r'✗ L7 '),
  ('VS-HAN-TEN', [(KK, "den_ngay: o.den || null", "den: o.den || null", 1)], r'✗ L8 '),
]

BAI = 'thu_KHOAKH1.js'
CHEP_TEP = ['cong_cu/' + BAI, 'package.json', 'HOP_DONG_API_KH.md']   # N5 đọc phần máy đọc, L5 đọc hợp đồng


def ban_sao(thay):
  """Chép server/ + client/src/ + cong_cu/gia_lap/ + CHEP_TEP ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_khoakh1_')
  shutil.copytree(os.path.join(GOC, 'server'), os.path.join(tmp, 'server'), ignore=shutil.ignore_patterns('node_modules'))
  shutil.copytree(os.path.join(GOC, 'client', 'src'), os.path.join(tmp, 'client', 'src'))
  shutil.copytree(os.path.join(GOC, 'cong_cu', 'gia_lap'), os.path.join(tmp, 'cong_cu', 'gia_lap'))   # bài thử dựng món thử qua gia_lap/monThu
  for f in CHEP_TEP:
    shutil.copy2(os.path.join(GOC, f), os.path.join(tmp, f))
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
  r = subprocess.run(['node', os.path.join(tmp, 'cong_cu', BAI)], cwd=tmp, capture_output=True, text=True, timeout=400)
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
    for d in DOT_BIEN: print(f'{d[0]:22} · mẫu {d[2]}')
    sys.exit(0)
  ten = [a for a in sys.argv[1:] if not a.startswith('--')]
  lam = [d for d in DOT_BIEN if not ten or d[0] in ten]
  if ten and len(lam) != len(set(ten)):
    print('✗ tên lạ: ' + ', '.join(sorted(set(ten) - {d[0] for d in lam}))); sys.exit(2)
  ok, tom = doi_chung()
  print(f'ĐỐI CHỨNG {BAI} (bản sao chưa đột biến): {"xanh" if ok else "ĐỎ"} — {tom}')
  if not ok:
    print('✗ đối chứng đỏ — kết quả đột biến vô nghĩa'); sys.exit(2)
  with ThreadPoolExecutor(max_workers=3) as ex:
    kq = list(ex.map(lambda d: chay(*d), lam))
  for t, tt, ly in kq: print(f'  {tt:5} {t:22} {ly}')
  bat = sum(1 for _, tt, _ in kq if tt == 'BẮT')
  print(f'\nĐỘT BIẾN KHOA-KH-1: {bat}/{len(kq)} bị bắt')
  sys.exit(0 if bat == len(kq) else 1)
