#!/usr/bin/env python3
"""BUOC-KHOA-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/BUOC-KHOA-1/dot_bien.py [tên...]      (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/BUOC-KHOA-1/dot_bien.py --liet-ke
    python3 viec/BUOC-KHOA-1/dot_bien.py --goc         (chạy cong_cu/thu_BUOCKHOA1.js trên code GỐC mốc PHIEU: bằng chứng đỏ)

Khuôn viec/BAO-MAT-POS-1/dot_bien.py: chép server/ + cong_cu/ + bộ kiểm ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink),
thay chuỗi (mỗi chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy cong_cu/thu_BUOCKHOA1.js TRONG bản sao.
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập (không in dòng tổng) hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG.
Không đụng server/ thật.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
MOC = 'ae1a346'   # commit PHIEU: BUOC-KHOA-1 — code gốc
CH, KT = 'server/nang_cap/chay.js', 'kiem_tra_truoc_khi_giao.js'
BAI = 'thu_BUOCKHOA1.js'
FILE_DOI = [CH, KT, 'server/middleware/auth.js', 'server/utils/gioiHanMatKhau.js']
GOI_KIEM = "  if (loiTen.length) return { hong: loiTen.join(' · ') };\n"
NHOM = "    theoSo.set(tep.slice(0, 3), [...(theoSo.get(tep.slice(0, 3)) || []), tep]);\n"
SO_TEN_KHOA = "        const da = await soDaChay(so, ten);\n        if (da && da !== 'bo_qua') return { hong: da };\n"
SO_TEN_TRUOC = "      if (da && da !== 'bo_qua') return { hong: da };\n      if (da) continue;\n"

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  ('BV-GOI-KIEM', [(CH, GOI_KIEM, '', 1)], r'✗ C4 '),
  ('VS-KIEM-SAU-BUOC-DAU', [(CH, GOI_KIEM, '', 1), (CH, '      await tx.commit();\n', '      await tx.commit();\n' + GOI_KIEM.replace('  if', '      if'), 1)], r'✗ C4b '),
  ('VS-SO-2-SO', [(CH, NHOM, NHOM.replace('slice(0, 3)', 'slice(0, 2)'), 1)], r'✗ C3b '),
  ('BV-SO-TEN', [(CH, SO_TEN_KHOA, '', 1)], r'✗ C8 '),
  ('VS-INCLUDES', [(CH, 'cu === ten ?', '(cu.includes(ten) || ten.includes(cu)) ?', 1)], r'✗ C8b '),
  ('VS-BO-DOC-LAI', [(CH, ": (await query('SELECT ten FROM pos_nang_cap WHERE so = ?', [Number(so)]))[0]?.ten;", ': undefined;', 1)], r'✗ C8c '),
  ('VS-DUOI-CHI-THUONG', [(CH, r"if (!/\.js$/i.test(tep) || tep === 'chay.js') continue;", r"if (!/\.js$/.test(tep) || tep === 'chay.js') continue;", 1)], r'✗ C3 '),
  ('BV-SO-TEN-TRUOC', [(CH, SO_TEN_TRUOC, '      if (da) continue;\n', 1)], r'✗ C9b '),
  ('BV-TEN-SAI-MAU', [(CH, "    if (!MAU_BUOC.test(tep)) { loi.push(`tên sai mẫu NNN_ten.js: ${tep}`); continue; }\n", '    if (!MAU_BUOC.test(tep)) continue;\n', 1)], r'✗ C(3|5) '),
  ('BV-PHEP-BO-KIEM', [(KT, "  chac('bước nâng cấp server/nang_cap: không trùng số", "  if (0) chac('bước nâng cấp server/nang_cap: không trùng số", 1)], r'✗ C13 '),
  ('BV-NOI-BO-KIEM', [(KT, "chayBaiThat('cong_cu/thu_BUOCKHOA1.js');", '', 1)], r'✗ C14 '),
]


def ban_sao(thay, goc=False):
  """Chép server/ + cong_cu/ + bộ kiểm ra thư mục tạm, áp các thay thế (goc=True: đưa code về mốc PHIEU). Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_buockhoa1_')
  for d in ('server', 'cong_cu'):
    shutil.copytree(os.path.join(GOC, d), os.path.join(tmp, d), ignore=shutil.ignore_patterns('node_modules'))
  shutil.copy(os.path.join(GOC, KT), os.path.join(tmp, KT))
  os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules'))
  if goc:
    for f in FILE_DOI:
      noi_dung = subprocess.run(['git', 'show', f'{MOC}:{f}'], cwd=GOC, capture_output=True, check=True).stdout
      open(os.path.join(tmp, f), 'wb').write(noi_dung)
  for f, cu, moi, n in thay:
    p = os.path.join(tmp, f)
    if not os.path.realpath(p).startswith(os.path.realpath(tmp) + os.sep):
      return tmp, f'{f}: đích ghi nằm NGOÀI thư mục tạm'   # K5
    s = open(p, encoding='utf-8').read()
    if s.count(cu) != n:
      return tmp, f'{f}: khớp {s.count(cu)} lần, cần {n} — {cu[:50]!r}'
    open(p, 'w', encoding='utf-8').write(s.replace(cu, moi))
  return tmp, None


def chay_bai(tmp, bai=BAI):
  r = subprocess.run(['node', os.path.join(tmp, 'cong_cu', bai)], cwd=tmp, capture_output=True, text=True, timeout=300)
  return r.returncode, re.sub(r'\x1b\[[0-9;]*m', '', (r.stdout or '') + (r.stderr or ''))


def chay(ten, thay, mau):
  tmp, loi = ban_sao(thay)
  try:
    if loi:
      return ten, 'HỎNG', loi
    ma, ra = chay_bai(tmp)
    hong = [l.strip() for l in ra.splitlines() if '✗' in l]
    if not re.search(r'\d+ đạt · \d+ hỏng', ra):
      return ten, 'LẠC', 'bài sập (không in dòng tổng): ' + (ra.strip().splitlines()[-1][:160] if ra.strip() else '')
    if ma == 0:
      return ten, 'SỐNG', 'bài xanh trọn'
    khop = [l for l in hong if re.search(mau, l)]
    return (ten, 'BẮT', khop[0][:120]) if khop else (ten, 'LẠC', f'đỏ nhưng không khớp {mau}: ' + ' | '.join(h[:60] for h in hong[:3]))
  except subprocess.TimeoutExpired:
    return ten, 'LẠC', 'quá hạn 300 s'
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


def doi_chung():
  tmp, _ = ban_sao([])
  try:
    ma, ra = chay_bai(tmp)
    m = re.search(r'(\d+) đạt · (\d+) hỏng', ra)
    return ma == 0 and m is not None and m.group(2) == '0', (m.group(0) if m else ra[-200:])
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


if __name__ == '__main__':
  if '--help' in sys.argv or '-h' in sys.argv:
    print(__doc__); sys.exit(0)
  if '--liet-ke' in sys.argv:
    for t, *_ in DOT_BIEN: print(t)
    sys.exit(0)
  if '--goc' in sys.argv:
    tmp, _ = ban_sao([], goc=True)
    try:
      ma, ra = chay_bai(tmp)
      print(ra.replace(tmp, '<tạm>'))
      print(f'MÃ THOÁT trên code gốc {MOC}: {ma}')
    finally:
      shutil.rmtree(tmp, ignore_errors=True)
    sys.exit(0)
  chon = [a for a in sys.argv[1:] if not a.startswith('--')]
  ds = [d for d in DOT_BIEN if not chon or d[0] in chon]
  if chon and len(ds) != len(chon):
    sys.exit('tên không có trong danh sách: ' + ', '.join(set(chon) - {d[0] for d in ds}))
  ok, dong = doi_chung()
  print(f'ĐỐI CHỨNG {BAI} (bản chưa đột biến): {"XANH" if ok else "ĐỎ"} · {dong}')
  if not ok:
    sys.exit('đối chứng đỏ — không chạy đột biến (K3)')
  with ThreadPoolExecutor(max_workers=4) as ex:
    kq = list(ex.map(lambda d: chay(*d), ds))
  for ten, tt, ghi in kq: print(f'{tt:5} {ten} — {ghi}')
  dem = {t: sum(1 for _, x, _ in kq if x == t) for t in ('BẮT', 'SỐNG', 'HỎNG', 'LẠC')}
  print(f'TỔNG {len(kq)} đột biến · BẮT {dem["BẮT"]} · SỐNG {dem["SỐNG"]} · HỎNG {dem["HỎNG"]} · LẠC {dem["LẠC"]}')
  sys.exit(0 if dem['BẮT'] == len(kq) else 1)
