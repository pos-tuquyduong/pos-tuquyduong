#!/usr/bin/env python3
"""XOA-TB-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/XOA-TB-1/dot_bien.py [tên...]      (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/XOA-TB-1/dot_bien.py --liet-ke      (chỉ in danh sách)
    python3 viec/XOA-TB-1/dot_bien.py --help

Khuôn viec/XOA-TK-1/dot_bien.py: chép server/ + cong_cu/gia_lap/ ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink; đích ghi kiểm realpath
nằm trong thư mục tạm, K5), thay chuỗi (mỗi chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy cong_cu/thu_XOATB1.js
`--may-chu <bản sao>/server`. BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập / đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG.
Không đụng server/ thật.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
XT, IX = 'server/utils/xoaTaiKhoan.js', 'server/routes/kh/index.js'
XOA_MAY = "      await tx.run(`DELETE FROM ${ten} WHERE khach_id = ?`, [id]);\n"
VI_TU_DEM = '(SELECT COUNT(*) FROM pos_doi_qua WHERE ${DK_QUA_CHO_NHAN})'

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── K1: xoá máy nhận thông báo ──
  ('BV-XOA-MAY', [(XT, XOA_MAY, '', 1)], r'✗ B1b '),
  ('VS-XOA-MAY-TAT-CA', [(XT, 'DELETE FROM ${ten} WHERE khach_id = ?`, [id]', 'DELETE FROM ${ten} WHERE ? IS NOT NULL`, [id]', 1)], r'✗ B1c '),
  ('VS-XOA-MAY-NGOAI-GD-TRUOC-CHAN', [(XT, XOA_MAY, '', 1),
                                     (XT, '  const tx = await beginTransaction();\n',
                                      "  await require('../database').run('DELETE FROM tb_thiet_bi WHERE khach_id = ?', [id]);\n  const tx = await beginTransaction();\n", 1)],
   r'✗ B2[ce] '),
  ('VS-XOA-MAY-SAU-COMMIT', [(XT, XOA_MAY, '', 1),   # vòng sửa 2 (soát lần 2, nghi ngờ 1)
                            (XT, '    await tx.commit();\n    return { daXoa: true };',
                             "    await tx.commit();\n    await require('../database').run('DELETE FROM tb_thiet_bi WHERE khach_id = ?', [id]);\n    return { daXoa: true };", 1)],
   r'✗ B4 '),
  ('VS-CHAN-KHI-KHONG-MAY', [(XT, XOA_MAY, "      if (!(await tx.run(`DELETE FROM ${ten} WHERE khach_id = ?`, [id])).changes && ten === 'tb_thiet_bi') throw new Error('khong may');\n", 1)],
   r'✗ K5a '),   # vòng sửa 3 (soát lần 3, lỗi 3): luồng K5 "khách không máy" phải KHÔNG bị chặn
  ('BV-BAN-CHEP-MAY', [(XT, "['tb_thiet_bi', ...(await bangChepCua(tx)).filter(([, goc]) => goc === 'tb_thiet_bi').map(([ten]) => ten)]", "['tb_thiet_bi']", 1)],
   r'✗ B3a '),
  # ── K2: đếm phiếu quà chờ nhận ──
  ('BV-TRUONG-MOI', [(IX, ',\n      qua_hien_vat_cho_nhan: tt.quaCho });', ' });', 1)], r'✗ Q1 '),
  ('VS-DEM-BO-HOAN', [(XT, VI_TU_DEM, "(SELECT COUNT(*) FROM pos_doi_qua WHERE customer_phone = ? AND loai = 'hien_vat' AND trang_thai = 'chua_nhan')", 1)], r'✗ Q2 '),
  ('VS-DEM-KHACH-KHAC', [(XT, VI_TU_DEM, "(SELECT COUNT(*) FROM pos_doi_qua WHERE (customer_phone = ? OR 1) AND loai = 'hien_vat' AND trang_thai = 'chua_nhan' AND hoan_luc IS NULL)", 1)],
   r'✗ Q[25] '),   # vòng sửa 1 (soát lần 1, lỗi 1)
  ('VS-DEM-BO-LOAI', [(XT, VI_TU_DEM, "(SELECT COUNT(*) FROM pos_doi_qua WHERE customer_phone = ? AND trang_thai = 'chua_nhan' AND hoan_luc IS NULL)", 1)], r'✗ Q2 '),
  ('VS-DEM-TRUOC-HOAN', [(IX, '    const soDu = await soDuVi(phone);', '    const tt = await xoaTK.tinhTrang(req.khach);\n    const soDu = await soDuVi(phone);', 1),
                         (IX, '    const tt = await xoaTK.tinhTrang(req.khach);   // XOA-TB-1', '    // XOA-TB-1', 1)], r'✗ Q2 '),
  ('VS-HUY-KHAC-VI-TU', [(XT, 'SELECT id, reward_id FROM pos_doi_qua WHERE ${DK_QUA_CHO_NHAN}', "SELECT id, reward_id FROM pos_doi_qua WHERE customer_phone = ? AND loai = 'hien_vat'", 1),
                         (XT, "SET trang_thai = 'huy' WHERE id = ? AND trang_thai = 'chua_nhan' AND hoan_luc IS NULL\"", "SET trang_thai = 'huy' WHERE id = ?\"", 1)], r'✗ Q3 '),
]
BAI = 'thu_XOATB1.js'


def ban_sao(thay):
  """Chép server/ + cong_cu/gia_lap/ ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_xoatb1_')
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


def chay_bai(tmp):
  r = subprocess.run(['node', os.path.join(GOC, 'cong_cu', BAI), '--may-chu', os.path.join(tmp, 'server')], cwd=GOC, capture_output=True, text=True, timeout=300)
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
    return ten, 'LẠC', 'quá hạn 300 s'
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
    for d in DOT_BIEN: print(f'{d[0]:32} · mẫu {d[2]}')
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
  for t, tt, ly in kq: print(f'  {tt:5} {t:32} {ly}')
  bat = sum(1 for _, tt, _ in kq if tt == 'BẮT')
  print(f'\nĐỘT BIẾN XOA-TB-1: {bat}/{len(kq)} bị bắt')
  sys.exit(0 if bat == len(kq) else 1)
