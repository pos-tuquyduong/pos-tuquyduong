#!/usr/bin/env python3
"""VI-QUA-2 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/VI-QUA-2/dot_bien.py [tên...]      (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/VI-QUA-2/dot_bien.py --liet-ke      (chỉ in danh sách)
    python3 viec/VI-QUA-2/dot_bien.py --help

Khuôn viec/VI-QUA-1/dot_bien.py: chép server/ + cong_cu/gia_lap/ ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink), thay chuỗi (mỗi chuỗi
phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy bài của đột biến với `--may-chu <bản sao>/server`. BẮT = thoát ≠ 0 VÀ có dòng `✗`
khớp mẫu ĐÚNG ca phải bắt. Bài sập hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG. Không đụng server/ thật.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
DA, VK = 'server/utils/donApp.js', 'server/utils/viKhach.js'

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗, bài)
DOT_BIEN = [
  # ── báo giá (A1): donApp.js quaDungDuoc ──
  ('BV-BAO-GIA', [(DA, '      qua_chao_mung_dung_duoc: await quaDungDuoc(khach, gio, ct.total),   // VI-QUA-2\n', '', 1)], r'✗ B1 ', 'VIQUA2'),
  ('VS-BAO-GIA-CA-QUA', [(DA, 'return qua ? quaKhiTru(qua.so_tien, Math.min(Math.max(0, await khaDungVi({ queryOne }, khach.phone, { luc })), tong)) : 0;',
                          'return qua ? qua.so_tien : 0;', 1)], r'✗ B5 ', 'VIQUA2'),
  ('VS-BAO-GIA-BO-TONG', [(DA, 'Math.min(Math.max(0, await khaDungVi({ queryOne }, khach.phone, { luc })), tong)',
                           'Math.max(0, await khaDungVi({ queryOne }, khach.phone, { luc }))', 1)], r'✗ B5b ', 'VIQUA2'),
  ('VS-BAO-GIA-BO-KHA-DUNG', [(DA, 'Math.min(Math.max(0, await khaDungVi({ queryOne }, khach.phone, { luc })), tong)', 'tong', 1)], r'✗ B9[df] ', 'VIQUA2'),
  ('VS-BAO-GIA-THE-NAP', [(DA, '  if (donKhongDungQua(thanDon(khach, [], null, gio.the, [], gio.nap))) return 0;\n', '', 1)], r'✗ B8 ', 'VIQUA2'),
  ('VS-BAO-GIA-HET-HAN', [(DA, 'const luc = getNow(), qua = await quaCuaKhach(khach.phone, luc);',
                           "const luc = getNow(), qua = { so_tien: Number((await queryOne('SELECT qua FROM pos_wallets WHERE phone = ?', [khach.phone]))?.qua || 0) };",
                           1)], r'✗ B7 ', 'VIQUA2'),
  # báo giá CHỈ ĐỌC (A1 "không ghi gì"): đưa vào lời gọi đường ghi chốt hết hạn → B10b phải ĐỎ (soát vòng 1)
  ('VS-BAO-GIA-CHOT-HET-HAN', [(DA, 'const luc = getNow(), qua = await quaCuaKhach(khach.phone, luc);',
                                "const luc = getNow(); await require('../routes/wallets').chotQuaHetHanVi(khach.phone, luc); const qua = await quaCuaKhach(khach.phone, luc);",
                                1)], r'✗ B10b ', 'VIQUA2'),
  # ── hàm chung (viKhach.js quaKhiTru): đổi hàm → CẢ báo giá (VIQUA2) lẫn ghiVi trừ thật (VIQUA1) đỏ = ghiVi thật sự gọi nó ──
  ('VS-QUA-KHI-TRU', [(VK, 'const quaKhiTru = (quaVi, soTru) => Math.min(quaVi, soTru);',
                       'const quaKhiTru = (quaVi, soTru) => Math.max(0, Math.min(quaVi, soTru) - 1);', 1)], r'✗ B2 ', 'VIQUA2'),
  ('VS-QUA-KHI-TRU-GHIVI', [(VK, 'const quaKhiTru = (quaVi, soTru) => Math.min(quaVi, soTru);',
                             'const quaKhiTru = (quaVi, soTru) => Math.max(0, Math.min(quaVi, soTru) - 1);', 1)], r'✗ B2a ', 'VIQUA1'),
  # ── POST /don (A2): traDon ──
  ('BV-TRA-DON', [(DA, ', tra_qua_chao_mung: Number(o?.qua_amount || 0) } };', ' } };', 1)], r'✗ B2 ', 'VIQUA2'),
  ('BV-TRA-DON-DOC', [(DA, "'SELECT status, qua_amount FROM pos_orders WHERE id = ?'", "'SELECT status FROM pos_orders WHERE id = ?'", 1)], r'✗ B2 ', 'VIQUA2'),
  ('VS-TRA-DON-GIU-VI', [(DA, 'tra_qua_chao_mung: Number(o?.qua_amount || 0) } };', 'tra_qua_chao_mung: Number(p.giu_vi || 0) } };', 1)], r'✗ B2 ', 'VIQUA2'),
  # ── GET /don/:ma (A2): chiTietDon ──
  ('BV-CHI-TIET', [(DA, 'tra_qua_chao_mung: Number(ext?.o?.qua_amount || 0), mon,', 'mon,', 1)], r'✗ B2 ', 'VIQUA2'),
  ('VS-CHI-TIET-GIU-VI', [(DA, 'tra_qua_chao_mung: Number(ext?.o?.qua_amount || 0), mon,', 'tra_qua_chao_mung: Number(r.giu_vi || 0), mon,', 1)], r'✗ B2 ', 'VIQUA2'),
]

BAI = {'VIQUA2': 'thu_VIQUA2.js', 'VIQUA1': 'thu_VIQUA1.js'}
TONG = r'\d+ đạt · \d+ hỏng'


def ban_sao(thay):
  """Chép server/ + cong_cu/gia_lap/ ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_viqua2_')
  shutil.copytree(os.path.join(GOC, 'server'), os.path.join(tmp, 'server'), ignore=shutil.ignore_patterns('node_modules'))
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


def chay_bai(tmp, bai):
  r = subprocess.run(['node', os.path.join(GOC, 'cong_cu', BAI[bai]), '--may-chu', os.path.join(tmp, 'server')], cwd=GOC,
                     capture_output=True, text=True, timeout=400)
  return r, re.sub(r'\x1b\[\d+m', '', (r.stdout or '') + (r.stderr or ''))


def chay(ten, thay, mau, bai):
  tmp, loi = ban_sao(thay)
  try:
    if loi:
      return ten, 'HỎNG', loi
    r, ra = chay_bai(tmp, bai)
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


def doi_chung(bai):
  tmp, _ = ban_sao([])
  try:
    r, ra = chay_bai(tmp, bai)
    m = re.search(r'(\d+) đạt · (\d+) hỏng', ra)
    return r.returncode == 0 and m is not None and m.group(2) == '0', (m.group(0) if m else ra[-200:])
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


if __name__ == '__main__':
  if '--help' in sys.argv or '-h' in sys.argv:
    print(__doc__); sys.exit(0)
  if '--liet-ke' in sys.argv:
    for d in DOT_BIEN: print(f'{d[0]:28} → {BAI[d[3]]} · mẫu {d[2]}')
    sys.exit(0)
  ten = [a for a in sys.argv[1:] if not a.startswith('--')]
  lam = [d for d in DOT_BIEN if not ten or d[0] in ten]
  if ten and len(lam) != len(set(ten)):
    print('✗ tên lạ: ' + ', '.join(sorted(set(ten) - {d[0] for d in lam}))); sys.exit(2)
  for bai in sorted({d[3] for d in lam}):
    ok, tom = doi_chung(bai)
    print(f'ĐỐI CHỨNG {BAI[bai]} (bản sao chưa đột biến): {"xanh" if ok else "ĐỎ"} — {tom}')
    if not ok:
      print('✗ đối chứng đỏ — kết quả đột biến vô nghĩa'); sys.exit(2)
  with ThreadPoolExecutor(max_workers=4) as ex:
    kq = list(ex.map(lambda d: chay(*d), lam))
  for t, tt, ly in kq: print(f'  {tt:5} {t:28} {ly}')
  bat = sum(1 for _, tt, _ in kq if tt == 'BẮT')
  print(f'\nĐỘT BIẾN VI-QUA-2: {bat}/{len(kq)} bị bắt')
  sys.exit(0 if bat == len(kq) else 1)
