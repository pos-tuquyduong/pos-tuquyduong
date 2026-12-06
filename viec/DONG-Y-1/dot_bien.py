#!/usr/bin/env python3
"""DONG-Y-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/DONG-Y-1/dot_bien.py [tên...]      (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/DONG-Y-1/dot_bien.py --liet-ke      (chỉ in danh sách)
    python3 viec/DONG-Y-1/dot_bien.py --help

Khuôn viec/MATKHAU-1/dot_bien.py: chép server/ ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink; đích ghi kiểm realpath nằm trong
thư mục tạm, K5), thay chuỗi (mỗi chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy cong_cu/thu_DONGY1.js
`--may-chu <bản sao>/server`. BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập / đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG.
Không đụng server/ thật.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
DY, MA = 'server/utils/dongY.js', 'server/utils/maKhach.js'
IX, BK = 'server/routes/kh/index.js', 'server/routes/backup.js'
GHI = "    if (typeof dy === 'number') await ghiDongY(tx, kh.id, dy, laMoi ? NGUON.DANG_KY : NGUON.DANG_NHAP);\n"
DK = "SELECT ?, ?, ?, ? WHERE ? > COALESCE((SELECT MAX(phien_ban) FROM pos_kh_dong_y WHERE khach_id = ?), 0)`,"
XUAT = 'module.exports = { NGUON,'

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── xac-minh: ghi đăng ký / đăng nhập (maKhach.js) ──
  ('BV-GHI-DANG-KY', [(MA, GHI, '', 1)], r'✗ T2a SĐT mới'),
  # ghi ngoài giao dịch = ghi SAU commit bằng module database (soát vòng 1: bản ghi TRƯỚC commit bằng kết nối khác chỉ bị bắt vì kho thử khoá ghi — 409
  # KHO_BAN — sai lý do, đã bỏ). Mẫu khớp đúng câu kết luận T2i: khách VẪN được tạo.
  ('VS-GHI-SAU-COMMIT', [(MA, GHI, '', 1),
                         (MA, '    await tx.commit();\n    return { khachId: kh.id };\n',
                          "    await tx.commit();\n    if (typeof dy === 'number') await ghiDongY(require('../database'), kh.id, dy, laMoi ? NGUON.DANG_KY : NGUON.DANG_NHAP);\n"
                          '    return { khachId: kh.id };\n', 1)], r'✗ T2i .*khách true'),
  ('BV-KIEM-KIEU', [(MA, '[xhMoi, dcMoi, dy].find', '[xhMoi, dcMoi].find', 1)], r'✗ T2c SĐT mới'),
  ('VS-KIEM-SAU-LUOT', [(MA, '[xhMoi, dcMoi, dy].find', '[xhMoi, dcMoi].find', 1),
                        (MA, "  if (giu.changes !== 1) return { loi: 'MA_HET_HAN' };\n",
                         "  if (giu.changes !== 1) return { loi: 'MA_HET_HAN' };\n  if (dung && !khach && dy && dy.loi) return dy;\n", 1)], r'✗ T2c sau các lần sai'),
  ('VS-NGUON-DANG-KY', [(MA, 'laMoi ? NGUON.DANG_KY : NGUON.DANG_NHAP', 'NGUON.DANG_KY', 1)], r'✗ T3[ad] '),
  # quầy vừa tạo cùng SĐT (taoKhach trả trùng) mà vẫn ghi dang_ky — soát vòng 2
  # (ghép main ed47b492: dòng có thêm chú thích; laMoi nay cũng là điều kiện quà chào mừng / giới thiệu của main — cùng vị từ !t.trung)
  ('VS-TRUNG-LA-MOI', [(MA, '      laMoi = !t.trung;   // DONG-Y-1', '      laMoi = true;   // DONG-Y-1', 1)], r'✗ T3f '),
  # ── một hàm ghi / đọc (dongY.js) ──
  ('VS-NHAN-CHUOI', [(DY, 'Number.isInteger(v) && v >= 1 && v <= PHIEN_BAN_TOI_DA ? v :',
                      'Number.isInteger(Number(v)) && Number(v) >= 1 && Number(v) <= PHIEN_BAN_TOI_DA ? Number(v) :', 1)], r'✗ T(2c|4b) '),
  ('BV-CHAN-NHO-HON', [(DY, DK, 'SELECT ?, ?, ?, ? WHERE ? > 0 AND ? > -1`,', 1)], r'✗ T(3a|4a|4c) '),
  ('VS-CHONG-GHI-DOI', [(DY, 'WHERE ? > COALESCE(', 'WHERE ? >= COALESCE(', 1)], r'✗ T(3a|4a|4c) '),
  # đọc rồi mới ghi (hai câu): tuần tự vẫn đúng — CHỈ ca song song T4c bắt được khe đua
  ('VS-DOC-ROI-GHI', [(DY, DK, 'SELECT ?, ?, ?, ? WHERE ? > 0 AND ? > -1`,', 1),
                      (DY, '  await db.run(`INSERT INTO pos_kh_dong_y',
                       "  if (((await docDongY(db.queryOne ? db : require('../database'), khachId)) || 0) >= phienBan) return false;\n"
                       '  await db.run(`INSERT INTO pos_kh_dong_y', 1)], r'✗ T4c 10 lần gửi SONG SONG cùng số 8 → mọi lần 200 trả 8, đúng 1 dòng  — HTTP 200 '),
  # cùng lỗi, câu đọc KHÁC (soát vòng 3: rào chỉ khớp MAX(phien_ban) thì bản này SỐNG)
  ('VS-DOC-ROI-GHI-2', [(DY, DK, 'SELECT ?, ?, ?, ? WHERE ? > 0 AND ? > -1`,', 1),
                        (DY, '  await db.run(`INSERT INTO pos_kh_dong_y',
                         "  const cu = await (db.query ? db : require('../database')).query('SELECT phien_ban FROM pos_kh_dong_y WHERE khach_id = ? ORDER BY phien_ban DESC LIMIT 1', [khachId]);\n"
                         '  if (cu.length && Number(cu[0].phien_ban) >= phienBan) return;\n'
                         '  await db.run(`INSERT INTO pos_kh_dong_y', 1)], r'✗ T4c 10 lần gửi SONG SONG cùng số 8 → mọi lần 200 trả 8, đúng 1 dòng  — HTTP 200 '),
  ('VS-UPDATE-BANG', [(DY, XUAT, "const suaLuc = (db, id) => db.run('UPDATE pos_kh_dong_y SET luc = ? WHERE id = ?', [getNow(), id]);\n" + XUAT, 1)], r'✗ T1b không câu'),
  ('VS-DELETE-BANG', [(DY, XUAT, "const xoaDong = (db, id) => db.run('DELETE FROM pos_kh_dong_y WHERE id = ?', [id]);\n" + XUAT, 1)], r'✗ T1b không câu'),
  # ── cửa App (routes/kh/index.js) ──
  ('VS-KHACH-TU-THAN', [(IX, 'await ghiDongY({ run }, req.khach.id, phienBan, NGUON.CUA_DONG_Y);',
                         'await ghiDongY({ run }, (req.body || {}).khach_id ?? req.khach.id, phienBan, NGUON.CUA_DONG_Y);', 1)], r'✗ T4e '),
  # /toi đọc id từ query (chiều ĐỌC A/B — soát vòng 2)
  ('VS-TOI-ID-TU-QUERY', [(IX, 'await docDongY({ queryOne }, req.khach.id) }, phone) });', 'await docDongY({ queryOne }, req.query.khach_id ?? req.khach.id) }, phone) });', 1)], r'✗ T4f '),
  ('BV-TOI', [(IX, '\n      dong_y_phien_ban: await docDongY({ queryOne }, req.khach.id) }, phone) });', '\n      }, phone) });', 1)], r'✗ T2a GET /toi'),
  ('VS-HOSO-CO-TRUONG', [(IX, 'gioi_tinh: kh.gioi_tinh ?? null });', 'gioi_tinh: kh.gioi_tinh ?? null, dong_y_phien_ban: null });', 1)], r'✗ T5a '),
  # ── sao lưu (backup.js) ──
  ('BV-SAO-LUU-KHOI-PHUC', [(BK, "  'pos_kh_dong_y',   // DONG-Y-1:", '  // DONG-Y-1:', 1)], r'✗ T6a khôi phục'),
  ('BV-SAO-LUU-XUAT', [(BK, "  { name: 'pos_kh_dong_y', label:", "  // { name: 'pos_kh_dong_y', label:", 1)], r'✗ T6a "Sao lưu toàn bộ"'),
]
BAI = 'thu_DONGY1.js'


def ban_sao(thay):
  """Chép server/ ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_dongy1_')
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
  print(f'\nĐỘT BIẾN DONG-Y-1: {bat}/{len(kq)} bị bắt')
  sys.exit(0 if bat == len(kq) else 1)
