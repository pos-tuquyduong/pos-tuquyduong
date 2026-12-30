#!/usr/bin/env python3
"""THU-VIEN-1 — đột biến: tệp khôi phục, trần cỡ ảnh, cửa quên khoá, khoá thư viện lùi bản. Sửa trên bản chép trong thư mục tạm, chạy bài thử thật bằng --goc.
Chạy ở GỐC kho: python3 viec/THU-VIEN-1/dot_bien.py [TÊN…]"""
import os, re, shutil, subprocess, sys, tempfile
sys.dont_write_bytecode = True
GOC = os.path.realpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
B = 'server/routes/backup.js'; I = 'server/index.js'; ND = 'server/nd/duong.js'
CUA = 'cong_cu/thu_CUAMO1.js'; TV = 'cong_cu/thu_THUVIEN1.js'; NDA = 'cong_cu/thu_NDAPI1.js'
VAI = "  if (req.user.role !== 'owner') return res.status(403).json({ error: `Chỉ owner mới có quyền ${viec}` });\n  return nhanTep(req, res, (err) => ("
# (tên, tệp, chuỗi cũ, chuỗi mới, bài thử, mẫu dòng đỏ)
DOT_BIEN = [
  ('BV-NHAN-TRUOC-KIEM-SAU', B, VAI, "  return nhanTep(req, res, (err) => (req.user.role !== 'owner' ? res.status(403).json({ error: 'x' }) : ", CUA, r'✗ restore: nhân viên'),
  ('VS-QUEN-KIEM-CHU', B, "  if (req.user.role !== 'owner') return res.status(403).json({ error: `Chỉ owner mới có quyền ${viec}` });\n", "", CUA, r'✗ restore: nhân viên'),
  ('BV-KHONG-TRAN', B, ", limits: { fileSize: TEP_KHOI_PHUC_MB * 1024 * 1024, files: 1 }", "", CUA, r'✗ restore: chủ quán gửi 100 MB'),
  ('VS-TRAN-DU-MOT', B, "fileSize: TEP_KHOI_PHUC_MB * 1024 * 1024", "fileSize: TEP_KHOI_PHUC_MB * 1024 * 1024 + 1", CUA, r'✗ restore: chủ quán gửi 100 MB'),
  ('VS-QUA-CO-THANH-500', B, "err.code === 'LIMIT_FILE_SIZE'", "err.code === 'KHAC'", CUA, r'✗ restore: chủ quán gửi 100 MB'),
  ('VS-CHAN-CA-CHU-QUAN', B, "if (req.user.role !== 'owner') return res.status(403).json({ error: `Chỉ owner", "if (req.user.role !== 'manager') return res.status(403).json({ error: `Chỉ owner", CUA, r'✗ restore: tệp nhỏ của chủ quán'),
  ('VS-CUA-MOI-QUEN-KHOA', I, "// API info\n", "app.get('/api/pos/cua-quen-khoa', (req, res) => res.json({ ok: 1 }));\n// API info\n", CUA, r'✗ gõ không vé: .*cua-quen-khoa'),
  ('VS-GO-KHOA-CUA-CU', 'server/middleware/auth.js', "return res.status(401).json({ \n        error: 'Không có token xác thực',", "return next(); void ({ \n        error: 'Không có token xác thực',", CUA, r'✗ gõ không vé'),
  ('BV-ANH-DU-MOT', ND, "fileSize: T.GIOI_HAN.anh_toi_da_byte,", "fileSize: T.GIOI_HAN.anh_toi_da_byte + 1,", NDA, r'✗ D4'),
  ('VS-ANH-THIEU-MOT', ND, "fileSize: T.GIOI_HAN.anh_toi_da_byte,", "fileSize: T.GIOI_HAN.anh_toi_da_byte - 1,", NDA, r'✗ D4'),
  ('BV-KHOA-CU', 'package-lock.json', '"node_modules/proxy-addr": {\n      "version": "2.0.8"', '"node_modules/proxy-addr": {\n      "version": "2.0.7"', TV, r'✗ package-lock.json: proxy-addr'),
  ('VS-XLSX-MAT-BAM', 'package-lock.json', '"resolved": "https://cdn.sheetjs.com/', '"resolved": "https://registry.npmjs.org/', TV, r'✗ xlsx'),
]
def chay(kho, bai):
  r = subprocess.run(['node', os.path.join(GOC, bai), '--goc', kho], cwd=GOC, capture_output=True, text=True, timeout=300)
  return r.returncode, re.sub(r'\x1b\[[0-9;]*m', '', r.stdout + r.stderr)
if __name__ == '__main__':
  chon = [d for d in DOT_BIEN if len(sys.argv) < 2 or d[0] in sys.argv[1:]]
  tam = tempfile.mkdtemp(prefix='db_tv1_'); kho = os.path.join(tam, 'kho'); ok = True
  try:
    os.makedirs(kho)
    for d in ('server', 'client', 'cong_cu', 'app_kh'):
      if os.path.isdir(os.path.join(GOC, d)): shutil.copytree(os.path.join(GOC, d), os.path.join(kho, d), ignore=shutil.ignore_patterns('node_modules'))
    for f in os.listdir(GOC):
      if os.path.isfile(os.path.join(GOC, f)): shutil.copy(os.path.join(GOC, f), kho)
    os.symlink(os.path.realpath(os.path.join(GOC, 'node_modules')), os.path.join(kho, 'node_modules'))
    assert os.path.realpath(os.path.join(kho, B)).startswith(os.path.realpath(tempfile.gettempdir())), 'bản chép không nằm trong thư mục tạm'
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
    print(f'ĐỘT BIẾN THU-VIEN-1: {bat}/{len(chon)} bị bắt'); ok &= bat == len(chon)
  finally: shutil.rmtree(tam, ignore_errors=True)
  sys.exit(0 if ok else 1)
