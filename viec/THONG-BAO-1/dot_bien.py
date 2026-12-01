#!/usr/bin/env python3
"""THONG-BAO-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/THONG-BAO-1/dot_bien.py [tên...]      (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/THONG-BAO-1/dot_bien.py --liet-ke      (chỉ in danh sách)

Khuôn viec/MATKHAU-1/dot_bien.py: chép server/ ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink; đích ghi kiểm realpath nằm trong
thư mục tạm, K5), thay chuỗi (mỗi chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy cong_cu/thu_THONGBAO1.js
`--may-chu <bản sao>/server`. BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập / đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG.
Không đụng server/ thật.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
TB, KT, TBI = 'server/utils/thongBao.js', 'server/utils/khoaThongBao.js', 'server/routes/kh/thietBi.js'
QU, DA, BK = 'server/routes/kh/quay.js', 'server/utils/donApp.js', 'server/routes/backup.js'

GUI_CHO = (TB, 'if (!xep(() => guiDon(d.khach_id, tin))) {', 'if (!(await guiDon(d.khach_id, tin), true)) {', 1)   # chờ gửi xong (không xếp hàng)

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── chống trùng / thời điểm gửi ──
  ('BV-CHONG-TRUNG', [(TB, "[d.ma, LOAI_TIN, getNow()])).changes !== 1) return;", "[d.ma, LOAI_TIN, getNow()])).changes < 0) return;", 1)], r'✗ T15 '),
  ('VS-GUI-TRUOC-TRA', [(QU, "    res.json({ success: true });\n    if (buoc === 'xong') thongBao.donXong(Number(req.params.id));",
                         "    if (buoc === 'xong') await thongBao.donXong(Number(req.params.id));\n    res.json({ success: true });", 1), GUI_CHO], r'✗ T19 .*< 1 s'),
  ('VS-GUI-TRONG-GD', [(DA, "    AND EXISTS (SELECT 1 FROM pos_phien_thanh_toan p JOIN pos_orders o ON o.id = p.order_id\n      WHERE p.id = pos_don_app.phien_id AND p.trang_thai = 'da_thu' AND ${DON_CON})`, [buoc, nguoi, getNow(), id, tu]);\n  return r.changes === 1;",
                        "    AND EXISTS (SELECT 1 FROM pos_phien_thanh_toan p JOIN pos_orders o ON o.id = p.order_id\n      WHERE p.id = pos_don_app.phien_id AND p.trang_thai = 'da_thu' AND ${DON_CON})`, [buoc, nguoi, getNow(), id, tu]);\n  if (r.changes === 1 && buoc === 'xong') await require('./thongBao').donXong(id);\n  return r.changes === 1;", 1), GUI_CHO], r'✗ T19 .*< 1 s'),
  ('VS-HET-GIO-60', [(TB, 'HET_GIO_GUI_MS: 5000,', 'HET_GIO_GUI_MS: 60000,', 1)], r'✗ T19 hết giờ'),
  # ── lọc đơn / khách / máy ──
  ('BV-LOC-GIAO', [(TB, 'if (!d || Number(d.co_giao) || !d.khach_id) return;', 'if (!d || !d.khach_id) return;', 1)], r'✗ T16 '),
  ('BV-LOC-KHACH-GUI', [(TB, "FROM tb_thiet_bi WHERE khach_id = ? AND cho_phep = 1", "FROM tb_thiet_bi WHERE ? > 0 AND cho_phep = 1", 1)], r'✗ T14 máy của khách B'),
  ('BV-CHO-PHEP', [(TB, "WHERE khach_id = ? AND cho_phep = 1", "WHERE khach_id = ?", 1)], r'✗ T29 '),
  ('BV-CONG-TAC-GUI', [(TB, '    if (!cd.bat) return;\n', '', 1)], r'✗ T27 .*"Xong"'),
  ('BV-CONG-TAC-CUA', [(TBI, "    if (!(await docCaiDat()).bat) return bao(res, 'KHONG_TIM_THAY');\n", '', 1)], r'✗ T27 .*→ 404'),
  # ── gỡ máy hỏng ──
  ('BV-GO-410', [(TB, "(loai === 'apns' ? kq.ma === 410 ||", "(loai === 'apns' ? false ||", 1)], r'✗ T18 APNs 410'),
  ('BV-GO-BAD', [(TB, "['BadDeviceToken', 'Unregistered'].includes(kq.ly)", 'false', 1)], r'✗ T18 APNs 400'),
  ('BV-GO-WEB', [(TB, ': kq.ma === 404 || kq.ma === 410);', ': false);', 1)], r'✗ T18 Web Push 404'),
  ('VS-GO-500', [(TB, ': kq.ma === 404 || kq.ma === 410);', ': kq.ma >= 404);', 1)], r'✗ T18 Web Push 500'),
  # ── hàng đợi + tốc độ ──
  ('BV-HANG-DOI', [(TB, '  if (hangDoi.length >= TB.TOI_DA_HANG_DOI) return false;\n', '', 1)], r'✗ T28 hàng đợi đầy'),
  ('VS-HANG-DOI-201', [(TB, 'TOI_DA_HANG_DOI: 200,', 'TOI_DA_HANG_DOI: 201,', 1)], r'✗ T28 hàng đợi đầy'),
  ('VS-HANG-DOI-199', [(TB, 'TOI_DA_HANG_DOI: 200,', 'TOI_DA_HANG_DOI: 199,', 1)], r'✗ T28 hàng đợi đầy'),
  ('BV-TOC-DO', [(TB, '  if (cach > 0) await ngu(cach);\n', '', 1)], r'✗ T28 30 tin'),
  ('VS-TOC-DO-40', [(TB, 'GUI_TOI_DA_MOI_GIAY: 20,', 'GUI_TOI_DA_MOI_GIAY: 40,', 1)], r'✗ T28 30 tin'),
  # ── nội dung tin ──
  ('BV-MA-MOI-CHO', [(TB, ".replaceAll('{ma}',", ".replace('{ma}',", 1)], r'✗ T23 câu sửa'),
  ('BV-CAT-TIEU-DE', [(TB, '.slice(0, toiDa).join', '.slice(0).join', 1)], r'✗ T23 tiêu đề dài'),
  ('VS-LOAI-TIN', [(TB, "const LOAI_TIN = 'don_san_sang';", "const LOAI_TIN = 'don_xong';", 1)], r'✗ T21 '),
  # ── khoá ──
  ('BV-JWT-KID', [(KT, "{ algorithm: 'ES256', keyid: c.keyId }", "{ algorithm: 'ES256' }", 1)], r'✗ T24 JWT APNs'),
  ('BV-CANH-MOT-LAN', [(KT, '  if (daCanh.has(loai + vi)) return;\n', '', 1)], r'✗ T25 cảnh báo'),
  ('VS-DOC-KHOA-NGOAI', [(TB, "const khoa = require('./khoaThongBao');\n", "const khoa = require('./khoaThongBao');\nconst topicApns = process.env.APNS_BUNDLE_ID;\n", 1)], r'✗ T31 '),
  ('BV-KIEM-P8', [(KT, "(!khoaP8Dung(pem) && 'APNS_KHOA_P8') || ", '', 1)], r'✗ T33 APNS_KHOA_P8 không phải'),
  ('VS-P8-EC', [(KT, "asymmetricKeyDetails?.namedCurve === 'prime256v1'", "asymmetricKeyType === 'ec'", 1)], r'✗ T33 APNS_KHOA_P8 khoá EC P-384'),
  ('BV-MOI-TRUONG', [(KT, " || (!(e.APNS_MOI_TRUONG in MAY_CHU_APNS) && 'APNS_MOI_TRUONG')", '', 1)], r'✗ T33 APNS_MOI_TRUONG'),
  ('VS-MOI-TRUONG-PROTO', [(KT, '{ __proto__: null, sandbox:', '{ sandbox:', 1)], r'✗ T33 APNS_MOI_TRUONG "toString"'),
  ('VS-MOI-TRUONG-NGUOC', [(KT, "    mayChu: e.APNS_MAY_CHU || MAY_CHU_APNS[e.APNS_MOI_TRUONG] };", "    mayChu: e.APNS_MAY_CHU || MAY_CHU_APNS.sandbox };", 1)], r'✗ T34 '),
  ('BV-KIEM-VAPID-CK', [(KT, "(!b64Dai(e.VAPID_KHOA_CONG_KHAI, 65) && 'VAPID_KHOA_CONG_KHAI') || ", '', 1)], r'✗ T33 VAPID_KHOA_CONG_KHAI'),
  ('BV-KIEM-VAPID-BM', [(KT, "(!b64Dai(e.VAPID_KHOA_BI_MAT, 32) && 'VAPID_KHOA_BI_MAT')\n    || ", '', 1)], r'✗ T33 VAPID_KHOA_BI_MAT'),
  ('VS-LIEN-HE', [(KT, r"!/^(mailto:|https:\/\/)\S+$/.test(", r"!/^\S+$/.test(", 1)], r'✗ T33 VAPID_LIEN_HE'),
  ('BV-REDIRECT', [(TB, "redirect: 'manual', ", '', 1)], r'✗ T32 '),
  ('BV-QUYEN-TRANG-THAI', [(QU, "router.get('/thong-bao', authenticate, checkPermission('manage_settings'), ", "router.get('/thong-bao', authenticate, ", 1)], r'✗ T26 nhân viên'),
  # ── cửa đăng ký / gỡ ──
  ('BV-KHACH-DELETE', [(TBI, "WHERE id = ? AND khach_id = ?', [id, req.khach.id])", "WHERE id = ? AND ? > 0', [id, req.khach.id])", 1)], r'✗ T5 '),
  ('VS-KHACH-THAN', [(TBI, 'await ghiMay(req.khach.id, m)', 'await ghiMay(Number(req.body.khach_id) || req.khach.id, m)', 1)], r'✗ T10 thân'),
  ('BV-CHUYEN-CHU', [(TBI, 'DO UPDATE SET khach_id = excluded.khach_id, ', 'DO UPDATE SET ', 1)], r'✗ T3 '),
  ('VS-TOI-DA-11', [(TBI, 'const TOI_DA_MAY = 10;', 'const TOI_DA_MAY = 11;', 1)], r'✗ T4 máy thứ 11'),
  ('VS-TOI-DA-9', [(TBI, 'const TOI_DA_MAY = 10;', 'const TOI_DA_MAY = 9;', 1)], r'✗ T4 '),
  ('VS-GO-MAY-MOI', [(TBI, 'ORDER BY luc_dung DESC, id DESC', 'ORDER BY luc_dung ASC, id ASC', 1)], r'✗ T4 máy dùng cũ nhất'),
  ('BV-GIU-MAY-VUA-DK', [(TBI, "WHERE khach_id = ? AND id <> ?\n      ORDER BY luc_dung DESC, id DESC LIMIT -1 OFFSET ?)`, [khachId, id, TOI_DA_MAY - 1]);",
                          "WHERE khach_id = ?\n      ORDER BY luc_dung DESC, id DESC LIMIT -1 OFFSET ?)`, [khachId, TOI_DA_MAY]);", 1)], r'✗ T4 máy vừa đăng ký'),
  ('BV-CHAN-NOI-BO', [(TBI, ' && hostDay(u.hostname);', ';', 1)], r'✗ T8 endpoint https://127'),
  ('VS-HAU-TO-HOST', [(TBI, 'DICH_VU_DAY.includes(h) ||', 'DICH_VU_DAY.some((x) => h.endsWith(x)) ||', 1)], r'✗ T8 endpoint https://evilfcm'),
  ('VS-HAU-TO-KHONG-CHAM', [(TBI, "const DUOI_DICH_VU_DAY = ['.notify.windows.com'];", "const DUOI_DICH_VU_DAY = ['notify.windows.com'];", 1)], r'✗ T8 endpoint https://xnotify'),
  ('VS-HTTP', [(TBI, "u.protocol === 'https:'", "u.protocol.startsWith('http')", 1)], r'✗ T8 endpoint http://'),
  ('BV-CONG', [(TBI, ' && !u.port && ', ' && ', 1)], r'✗ T8 endpoint https://fcm.googleapis.com:8443'),
  ('VS-MA-MAY-63', [(TBI, '{64,200}', '{63,200}', 1)], r'✗ T7 token 63'),
  ('VS-MA-MAY-201', [(TBI, '{64,200}', '{64,201}', 1)], r'✗ T7 token 201'),
  ('BV-MA-MAY-THUONG', [(TBI, 'dia_chi: b.token.toLowerCase()', 'dia_chi: b.token', 1)], r'✗ T1 một dòng'),
  ('BV-P256DH-04', [(TBI, " || Buffer.from(p256dh, 'base64url')[0] !== 4", '', 1)], r'✗ T9 p256dh 65'),
  ('VS-AUTH-15', [(TBI, '!b64(auth, 16)', '!(b64(auth, 16) || b64(auth, 15))', 1)], r'✗ T9 auth 15'),
  ('VS-TEN-MAY-41', [(TBI, 'const TEN_MAY_TOI_DA = 40;', 'const TEN_MAY_TOI_DA = 41;', 1)], r'✗ T9 ten_may 41'),
  ('BV-CHO-PHEP-KIEU', [(TBI, " || typeof cp.don_san_sang !== 'boolean'", '', 1)], r'✗ T9 cho_phep.don_san_sang chuỗi'),
  # ── không lộ bí mật ──
  ('VS-LOG-MAY', [(TB, "loi.push(`${may.loai}:${kq.loi || kq.ma}`);", "loi.push(`${may.loai}:${kq.loi || kq.ma}:${may.dia_chi}`);", 1)], r'✗ T20 '),
  ('BV-BO-COT', [(BK, "key: 'id', boCot: ['dia_chi', 'p256dh', 'auth'] },", "key: 'id' },", 1)], r'✗ T13 export-all: trang đó'),
  ('BV-KHONG-KHOI-PHUC', [(BK, "  'tb_thiet_bi', 'tb_da_gui',", '', 1)], r'✗ T30 '),
]
BAI = 'thu_THONGBAO1.js'


def ban_sao(thay):
  """Chép server/ ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_thongbao1_')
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
  with ThreadPoolExecutor(max_workers=4) as ex:
    kq = list(ex.map(lambda d: chay(*d), lam))
  for t, tt, ly in kq: print(f'  {tt:5} {t:22} {ly}')
  bat = sum(1 for _, tt, _ in kq if tt == 'BẮT')
  print(f'\nĐỘT BIẾN THONG-BAO-1: {bat}/{len(kq)} bị bắt')
  sys.exit(0 if bat == len(kq) else 1)
