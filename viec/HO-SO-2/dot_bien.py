#!/usr/bin/env python3
"""HO-SO-2 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/HO-SO-2/dot_bien.py [tên...]      (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/HO-SO-2/dot_bien.py --liet-ke      (chỉ in danh sách)
    python3 viec/HO-SO-2/dot_bien.py --help

Khuôn viec/MATKHAU-1/dot_bien.py: chép server/ ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink; đích ghi kiểm realpath nằm trong thư
mục tạm, K5), thay chuỗi (mỗi chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy cong_cu/thu_HOSO2.js `--may-chu <bản sao>/server`.
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập / đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG. Không đụng server/ thật.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
BAI = 'thu_HOSO2.js'
H, IX, V2 = 'server/utils/hoSoKhach.js', 'server/routes/kh/index.js', 'server/routes/customers-v2.js'
ST, BK, DT, NC = 'server/routes/settings.js', 'server/routes/backup.js', 'server/utils/donThu.js', 'server/nang_cap/062_ho_so.js'

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── email / giới tính (hàm chung) ──
  ('BV-EMAIL', [(H, "  return e.length <= TOI_DA.EMAIL && MAU_EMAIL.test(e) ? e : { loi: 'EMAIL_SAI' };", '  return e;', 1)], r'✗ T2 email sai \(a@\)'),
  ('VS-EMAIL-121', [(H, 'e.length <= TOI_DA.EMAIL &&', 'e.length <= TOI_DA.EMAIL + 1 &&', 1)], r'✗ T2 email sai \(121'),
  ('VS-EMAIL-119', [(H, 'e.length <= TOI_DA.EMAIL &&', 'e.length < TOI_DA.EMAIL &&', 1)], r'✗ T3 '),
  ('BV-GIOI-TINH', [(H, "  return GIOI_TINH.includes(v) ? v : { loi: 'GIOI_TINH_SAI' };", '  return v;', 1)], r'✗ T5 gioi_tinh "x"'),
  ('BV-HOSO-EMAIL', [(IX, '  email: kh.email ?? null, gioi_tinh: kh.gioi_tinh ?? null });', ' });', 1)], r'✗ T0 '),
  ('VS-EMAIL-GHI-TRUOC', [(IX, '    Object.assign(doi, hs.cot);\n',
                           "    Object.assign(doi, hs.cot);\n    if ('email' in hs.cot) await run('UPDATE pos_customers SET email = ? WHERE id = ?', [hs.cot.email, req.khach.id]);\n", 1)], r'✗ T6 '),
  # ── quầy: quyền sửa, không tạo khách ──
  ('BV-QUYEN-HO-SO', [(V2, 'router.put("/:phone/ho-so", authenticate, checkPermission(\'manage_users\'), ', 'router.put("/:phone/ho-so", authenticate, ', 1)], r'✗ T7 nhân viên'),
  ('VS-QUAY-TAO-KHACH', [(V2, '    if (!(await queryOne("SELECT id FROM pos_customers WHERE phone = ?", [phone]))) {', '    if (await chacCoKhach(phone, req.user.username)) {', 1)], r'✗ T9 '),
  # ── công tắc hoá đơn: nhận / trả / ai đổi / giá trị / mặc định ──
  ('BV-CONG-TAC-NHAN', [(H, "  if (!(await hoaDonBat())) return { loi: 'HOA_DON_DANG_TAT' };\n", '', 1)], r'✗ T11 tắt: PUT'),
  ('BV-CONG-TAC-TRA', [(IX, '((await hoSoKhach.hoaDonBat()) ? ', '(true ? ', 1)], r'✗ T11 tắt: GET'),
  ('BV-CONG-TAC-TRA-PUT', [(IX, 'khach: await themHoaDon(hoSo({ ...req.khach, ...doi }), req.khach.phone)',
                           'khach: { ...hoSo({ ...req.khach, ...doi }), hoa_don: await hoSoKhach.docHoaDon(req.khach.phone) }', 1)], r'✗ T16 bật rồi tắt: câu trả PUT /toi'),
  ('VS-PUT-BO-HOA-DON', [(IX, 'khach: await themHoaDon(hoSo({ ...req.khach, ...doi }), req.khach.phone)', 'khach: hoSo({ ...req.khach, ...doi })', 1)], r'✗ T15 bật: câu trả PUT /toi'),
  ('VS-CONG-TAC-QUAY-PUT', [(V2, '    await traHoSo(res, phone);\n  } catch (err) {\n    loiGhi(res, err);\n  }\n});',
                            '    res.json({ success: true, hoa_don: await hoSoKhach.docHoaDon(phone), hoa_don_hien: false });\n  } catch (err) {\n    loiGhi(res, err);\n  }\n});', 1)], r'✗ T16 bật rồi tắt: câu trả PUT ho-so'),
  ('VS-CONG-TAC-QUAY', [(V2, '...(bat ? { hoa_don:', '...(true ? { hoa_don:', 1)], r'✗ T10 '),
  ('VS-CONG-TAC-CHI-CHAN-BAT', [(ST, "if (KHOA_HOA_DON_HIEN in settings && req.user.role !== 'owner')", "if (settings[KHOA_HOA_DON_HIEN] === '1' && req.user.role !== 'owner')", 1)], r'✗ T13 quản lý TẮT'),
  ('VS-CONG-TAC-QUAN-LY', [(ST, "if (KHOA_HOA_DON_HIEN in settings && req.user.role !== 'owner')", "if (KHOA_HOA_DON_HIEN in settings && !['owner', 'manager'].includes(req.user.role))", 1)], r'✗ T13 quản lý'),
  ('BV-CONG-TAC-01', [(ST, "key === 'kho_px_nv_can_duyet' || key === KHOA_HOA_DON_HIEN)", "key === 'kho_px_nv_can_duyet')", 1)], r"✗ T13 chủ quán đặt '2'"),
  ('VS-CONG-TAC-MAC-DINH', [(NC, "VALUES ('hoa_don_hien', '0', ?)", "VALUES ('hoa_don_hien', '1', ?)", 1)], r'✗ T21 hoa_don_hien'),
  ('VS-062-DE-CAI-DAT', [(NC, 'INSERT OR IGNORE INTO pos_settings', 'INSERT OR REPLACE INTO pos_settings', 1)], r'✗ T21 chạy lại'),
  # ── thông tin hoá đơn ──
  ('BV-MST', [(H, '!MAU_MST.test(hd.ma_so_thue)', '!hd.ma_so_thue', 1)], r'✗ T14 MST 12345'),
  ('VS-MST-11', [(H, r'/^\d{10}(-\d{3})?$/', r'/^\d{10,11}(-\d{3})?$/', 1)], r'✗ T14 MST 11 số'),
  ('VS-DIA-CHI-3000', [(H, 'DIA_CHI: 300 }', 'DIA_CHI: 3000 }', 1)], r'✗ T14 địa chỉ 301'),
  ('VS-DIA-CHI-299', [(H, 'DIA_CHI: 300 }', 'DIA_CHI: 299 }', 1)], r'✗ T14 đúng trần'),
  ('VS-TEN-DON-VI-199', [(H, 'TEN_DON_VI: 200,', 'TEN_DON_VI: 199,', 1)], r'✗ T14 đúng trần'),
  ('BV-UPSERT', [(H, '\n    ON CONFLICT(phone) DO UPDATE SET ten_don_vi = excluded.ten_don_vi, ma_so_thue = excluded.ma_so_thue, dia_chi = excluded.dia_chi,\n'
                  '      email_nhan = excluded.email_nhan, sua_luc = excluded.sua_luc, sua_boi = excluded.sua_boi', '', 1)], r'✗ T14 MST 13 số'),
  # ── sao lưu, dọn dữ liệu thử ──
  ('BV-SAO-LUU', [(BK, "  { name: 'pos_khach_hoa_don', label: 'Khách - Thông tin hoá đơn', key: 'phone' },   // HO-SO-2 (bước 062)\n", '', 1)], r'✗ T18 /export-all'),
  ('BV-DON-THU', [(DT, ", ['pos_khach_hoa_don', ['phone'], false]]", ']', 1)], r'✗ T19 dọn dữ liệu thử'),
]


def ban_sao(thay):
  """Chép server/ ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_hoso2_')
  shutil.copytree(os.path.join(GOC, 'server'), os.path.join(tmp, 'server'), ignore=shutil.ignore_patterns('node_modules'))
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


TONG = r'TỔNG: (\d+) đạt · (\d+) hỏng'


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
  with ThreadPoolExecutor(max_workers=4) as ex:
    kq = list(ex.map(lambda d: chay(*d), lam))
  for t, tt, ly in kq: print(f'  {tt:5} {t:22} {ly}')
  bat = sum(1 for _, tt, _ in kq if tt == 'BẮT')
  print(f'\nĐỘT BIẾN HO-SO-2: {bat}/{len(kq)} bị bắt')
  sys.exit(0 if bat == len(kq) else 1)
