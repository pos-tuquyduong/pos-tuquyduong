#!/usr/bin/env python3
"""DON-DEP-1 — đột biến cho MỖI chỗ vá ở server/: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/DON-DEP-1/dot_bien.py [tên...]      (không tên = chạy hết; có ĐỐI CHỨNG — bản chưa đột biến — trước)
    python3 viec/DON-DEP-1/dot_bien.py --liet-ke

Khuôn viec/AM-THANH-1/dot_bien.py: chép server/ ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink), thay chuỗi (mỗi chuỗi phải khớp
ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy cong_cu/thu_DONDEP1.js bằng `--may-chu <bản sao>/server`.
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập (thoát 2 / "Bài thử sập") hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG.
Không đụng server/ thật, data/, Turso.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
B = 'cong_cu/thu_DONDEP1.js'
DB, CH = 'server/database.js', 'server/nang_cap/chay.js'
GL = 'cong_cu/gia_lap/chay.js'

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── database.js: themCotNeuThieu ──
  ('BV-bo-bo-qua-cot-da-co', [(DB, 'if (co.has(cot)) throw new Error(`duplicate column name: ${m[2]}`);', '', 1)], r'✗ (C1|D2) '),
  ('VS-mot-bo-nho-chung-cho-moi-bang', [(DB, 'cotDaBiet.has(bang)', 'cotDaBiet.has(0)', 1), (DB, 'cotDaBiet.set(bang, new Set(', 'cotDaBiet.set(0, new Set(', 1),
                                         (DB, 'const co = cotDaBiet.get(bang);', 'const co = cotDaBiet.get(0);', 1)], r'✗ (C1|C3|D1|D2) '),
  ('BV-khong-lam-rong-bo-nho-moi-lan-khoi-dong', [(DB, '  db = createClient(kn.cauHinh);\n  cotDaBiet = new Map();\n', '  db = createClient(kn.cauHinh);\n', 1)], r'✗ D1 '),
  ('VS-doc-lai-PRAGMA-moi-cot', [(DB, 'if (!cotDaBiet.has(bang)) cotDaBiet.set(', 'if (true) cotDaBiet.set(', 1)], r'✗ C3 '),
  ('VS-ALTER-RENAME-bi-nuot', [(DB, 'if (!m) return db.execute(sql);', 'if (!m) return;', 1)], r'✗ D2b '),
  # ── chay.js: bỏ qua bước đã ghi trước khi mở giao dịch ──
  ('BV-bo-qua-som-bi-go', [(CH, 'if (daGhi.has(Number(so))) {', 'if (false) {', 1)], r'✗ (C2|D4) '),
  ('VS-tep-khac-ten-cung-bo-qua', [(CH, "      if (da !== 'bo_qua') return { hong: da };\n      continue;", '      continue;', 1)], r'✗ D5 '),
  ('VS-quyet-theo-daGhi-khong-kiem-co-mat', [(CH, 'if (daGhi.has(Number(so))) {', 'if (true) {', 1)], r'✗ (C0|C4|D[0-9]) '),
  # ── gia_lap/chay.js: KHOÁ kho thật (vòng sửa thêm) — mỗi vế kiểm một đột biến ──
  ('BV-bo-khoa-thu-muc-tam', [(GL, 'if (trongKho) {', 'if (false) {', 1)], r'✗ H[1-4] '),
  ('BV-bo-khoa-kho-cua-luot', [(GL, 'if (KHO && khoTamTrongKhoThat(KHO)) {', 'if (false) {', 1)], r'✗ H6 '),
  ('VS-so-chuoi-khong-realpath', [(GL, 'const tam = duongThat(duong);', 'const tam = path.resolve(duong);', 1)], r'✗ H[46] '),
  ('VS-so-tien-to-chuoi', [(GL, 'if ((tam + path.sep).startsWith(kho + path.sep)) return kho;', 'if (tam.startsWith(kho)) return kho;', 1)], r'✗ H5 '),
  ('VS-chi-bat-dung-bang-khong-bat-ben-trong', [(GL, 'if ((tam + path.sep).startsWith(kho + path.sep)) return kho;', 'if (tam === kho) return kho;', 1)], r'✗ H2 '),
  ('VS-chi-canh-data-cua-may-chu', [(GL, "[path.join(duongThat(GOC), 'data'), path.join(may, '..', 'data')]", "[path.join(may, '..', 'data')]", 1)], r'✗ H3 '),
  ('VS-chi-canh-data-cua-cay-gia-lap', [(GL, "[path.join(duongThat(GOC), 'data'), path.join(may, '..', 'data')]", "[path.join(duongThat(GOC), 'data')]", 1)], r'✗ H[12] '),
  ('VS-bo-realpath-cua-data', [(GL, '.map(duongThat)) {', ') {', 1)], r'✗ H9 '),
  ('VS-may-chu-khong-realpath', [(GL, "const may = duongThat(path.resolve(thamSo('--may-chu', '') || path.join(GOC, 'server')));", "const may = path.resolve(thamSo('--may-chu', '') || path.join(GOC, 'server'));", 1)], r'✗ H10 '),
  ('VS-data-chua-co-thi-nem-loi', [(GL, 'catch { return path.resolve(p); }', 'catch (e) { throw e; }', 1)], r'✗ H11 '),
  ('VS-so-bang-path-relative-va-hai-cham', [(GL, 'if ((tam + path.sep).startsWith(kho + path.sep)) return kho;', "if (!path.relative(kho, tam).startsWith('..')) return kho;", 1)], r'✗ H12 '),
  ('VS-khoa-chan-het-ca-cho-hop-le', [(GL, 'if ((tam + path.sep).startsWith(kho + path.sep)) return kho;', 'if (true) return kho;', 1)], r'✗ H(0|5|7|11) '),
  ('VS-may-chu-thieu-gia-tri-nem-loi', [(GL, "thamSo('--may-chu', '') || path.join(GOC, 'server')", "thamSo('--may-chu', path.join(GOC, 'server'))", 1)], r'✗ H8 '),
  ('BV-bo-kiem-kho-db-co-san', [(GL, "if (KHO && fs.lstatSync(path.join(KHO, 'kho.db'), { throwIfNoEntry: false })) {", 'if (false) {', 1)], r'✗ H13 '),
]


def ban_sao(thay):
  """Chép server/ ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_dondep1_')
  shutil.copytree(os.path.join(GOC, 'server'), os.path.join(tmp, 'server'), ignore=shutil.ignore_patterns('node_modules'), symlinks=False)
  os.makedirs(os.path.join(tmp, 'cong_cu'))
  shutil.copytree(os.path.join(GOC, 'cong_cu', 'gia_lap'), os.path.join(tmp, 'cong_cu', 'gia_lap'), symlinks=False)   # khoá kho thật nằm ở giả lập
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


def lenh(tmp):
  return ['node', os.path.join(GOC, B), '--may-chu', os.path.join(tmp, 'server'), '--gia-lap', os.path.join(tmp, 'cong_cu', 'gia_lap')]


def sach(ra):
  return re.sub(r'\x1b\[[0-9;]*m', '', ra)


def chay(ten, thay, mau):
  tmp, loi = ban_sao(thay)
  try:
    if loi:
      return ten, 'HỎNG', loi
    r = subprocess.run(lenh(tmp), cwd=GOC, capture_output=True, text=True, timeout=300)
    ra = sach((r.stdout or '') + (r.stderr or ''))
    hong = [l.strip() for l in ra.splitlines() if '✗' in l]
    if r.returncode == 2 or 'Bài thử sập' in ra:
      return ten, 'LẠC', 'bài sập: ' + (hong[-1][:160] if hong else ra.strip().splitlines()[-1][:160] if ra.strip() else '')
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
    r = subprocess.run(lenh(tmp), cwd=GOC, capture_output=True, text=True, timeout=300)
    ra = sach((r.stdout or '') + (r.stderr or ''))
    m = re.search(r'(\d+) đạt · (\d+) hỏng', ra)
    return r.returncode == 0 and m is not None and m.group(2) == '0', (m.group(0) if m else ra[-200:])
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


if __name__ == '__main__':
  if '--help' in sys.argv or '-h' in sys.argv:
    print(__doc__); sys.exit(0)
  chon = [a for a in sys.argv[1:] if not a.startswith('--')]
  if '--liet-ke' in sys.argv:
    for t, *_ in DOT_BIEN: print(t)
    sys.exit(0)
  ds = [d for d in DOT_BIEN if not chon or d[0] in chon]
  if chon and len(ds) != len(chon):
    sys.exit('tên không có trong danh sách: ' + ', '.join(set(chon) - {d[0] for d in ds}))
  ok, dong = doi_chung()
  print(f'ĐỐI CHỨNG {B} (bản chưa đột biến): {"XANH" if ok else "ĐỎ"} · {dong}')
  if not ok:
    sys.exit('đối chứng đỏ — không chạy đột biến (K3)')
  with ThreadPoolExecutor(max_workers=3) as ex:
    kq = list(ex.map(lambda d: chay(*d), ds))
  for ten, tt, ghi in kq: print(f'{tt:5} {ten} — {ghi}')
  dem = {t: sum(1 for _, x, _ in kq if x == t) for t in ('BẮT', 'SỐNG', 'HỎNG', 'LẠC')}
  print(f"TỔNG: {len(kq)} đột biến · BẮT {dem['BẮT']} · SỐNG {dem['SỐNG']} · HỎNG {dem['HỎNG']} · LẠC {dem['LẠC']}")
  sys.exit(0 if dem['BẮT'] == len(kq) else 1)
