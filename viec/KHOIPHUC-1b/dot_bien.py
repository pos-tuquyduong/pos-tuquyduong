#!/usr/bin/env python3
"""KHOIPHUC-1b — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/KHOIPHUC-1b/dot_bien.py [tên...]           (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/KHOIPHUC-1b/dot_bien.py --liet-ke          (chỉ in danh sách)
    python3 viec/KHOIPHUC-1b/dot_bien.py --help

Khuôn viec/KHOIPHUC-1/dot_bien.py: chép server/ + cong_cu/ ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink), thay chuỗi (mỗi chuỗi
phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy bài thử TRONG bản sao (`node <tạm>/cong_cu/<bài>` — bài đọc server/ cạnh nó).
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG. Không đụng server/ thật, data/, Turso.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
BK, DS = 'server/routes/backup.js', 'server/utils/doiSoat.js'
B, D = 'thu_KHOIPHUC1b.js', 'thu_KHOIPHUC1b_dien_tap.js'

GOI_KP = "  await chayPhepThem(q, (ten, moTa, ngay, phamVi, gop, canXem) => xepDong(ten, moTa, ngay, phamVi, gop, canXem, null), (n, d) => nhom[n].push(d));\n"
DAY = '            await dayMaKhach(tx);\n'
ANDANH = '          await chayLaiAnDanh(tx, bang);\n'


def bo_nhom(ten):   # danh sách của khôi phục bỏ đúng MỘT phép (màn Đối soát giữ nguyên)
  return [(DS, '(n, d) => nhom[n].push(d));', f"(n, d) => d.bat_bien !== '{ten}' && nhom[n].push(d));", 1)]


# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗, bài)
DOT_BIEN = [
  # ── nghiệm thu 2: kiểm sổ của khôi phục chạy MỌI phép ĐỎ của màn Đối soát, MỘT danh sách ──
  ('BV-PHEP-THEM-KHOI-PHUC', [(DS, GOI_KP, '', 1)], r'✗ (R1|R2|R6|K1) ', B),
  ('VS-PHEP-THEM-BO-D1', bo_nhom('D1'), r'✗ R1 ', B),
  ('VS-PHEP-THEM-BO-CK', bo_nhom('CK'), r'✗ R2[bc]? ', B),
  ('VS-PHEP-THEM-BO-SO', bo_nhom('SO'), r'✗ R6 ', B),
  ('VS-CAN-XEM-THANH-DO', [(DS, 'xepDong(ten, moTa, ngay, phamVi, gop, canXem, null)', 'xepDong(ten, moTa, ngay, phamVi, gop, false, null)', 1)], r'✗ K1 ', B),
  ('VS-KHOI-PHUC-LOC-KY', [(DS, 'xepDong(ten, moTa, ngay, phamVi, gop, canXem, null)',
    "xepDong(ten, moTa, ngay, phamVi, gop, canXem, { tu: '2026-12-01', den: '2026-12-31' })", 1),
    (DS, '(n, d) => nhom[n].push(d));', '(n, d) => d && nhom[n].push(d));', 1)], r'✗ R2b ', B),
  ('VS-CHEP-DANH-SACH', [(DS, GOI_KP, "  const RIENG = [['D1', phepD1], ['CK', phepTienVe], ['SO', phepSoTrong]];\n" + GOI_KP, 1)], r'✗ S1 ', B),
  ('VS-SO-CAN-XEM', [(DS, "return ds.map((r) => ({ ngay: r.ngay, canXem: false,", "return ds.map((r) => ({ ngay: r.ngay, canXem: true,", 1)], r'✗ R6 ', B),
  ('VS-SO-CO-DON', [(DS, 'WHERE phien_id IS NULL AND order_id IS NULL ORDER BY ngay, so', 'WHERE phien_id IS NULL AND order_id IS NOT NULL ORDER BY ngay, so', 1)], r'✗ R6 ', B),
  # soát vòng 1: khối SO cũ của kỳ ngày còn nằm lại cạnh phepSoTrong → SO đếm hai lần ở kỳ ngày
  ('VS-SO-DEM-HAI', [(DS, "    kq.so_hd = await buoc(l, 'soHoaDonNgay', () => soHoaDonNgay(ky.tu, chiDoc));\n",
    "    kq.so_hd = await buoc(l, 'soHoaDonNgay', () => soHoaDonNgay(ky.tu, chiDoc));\n"
    "    for (const s of kq.so_hd.filter((x) => !x.phien_id && !x.ma_don)) them('do', { bat_bien: 'SO', ngay: ky.tu, pham_vi: 'ky', mo_ta: `số ${s.so_hd}` });\n", 1)],
    r'✗ R6b ', B),
  # soát vòng 2: luồng hợp lệ "nhận điểm nhiều lần" (D1 cần xem) — D1 luôn ĐỎ thì khôi phục chặn oan
  ('VS-D1-LUON-DO', [(DS, "    ngay: r.ngay || null, canXem: r.cot === 'diem_nhan_phone' && !chiLanDau,", "    ngay: r.ngay || null, canXem: false,", 1)], r'✗ R1c ', B),
  ('BV-PHEP-THEM-DIEN-TAP', [(DS, GOI_KP, '', 1)], r'✗ B kiểm sổ ', D),
  # ── chủ quán Q3 a: đẩy bộ đếm mã khách trong lượt khôi phục sổ tiền ──
  ('BV-DAY-MA', [(BK, DAY, '', 1)], r'✗ X2[ab] ', B),
  ('VS-DAY-MA-NHO', [(BK, 'const KHOANG_MA_SAU_KHOI_PHUC = 1000000;', 'const KHOANG_MA_SAU_KHOI_PHUC = 1;', 1)], r'✗ X2a ', B),
  ('VS-DAY-MA-DANH-MUC', [(BK, DAY, '', 1), (BK, ANDANH, ANDANH + '          await dayMaKhach(tx);\n', 1)], r'✗ X5 ', B),
  ('VS-DAY-MA-BO-INSERT', [(BK, "  if (!r.changes) await tx.run(\"INSERT INTO sqlite_sequence", "  if (false) await tx.run(\"INSERT INTO sqlite_sequence", 1)], r'✗ X6 ', B),
  # soát vòng 3: đẩy mã mà làm hỏng phiên App của khách CÓ TRONG TỆP (Q3 a: không đổi phien_so khách)
  ('VS-DAY-MA-DOI-PV', [(BK, DAY, DAY + "            await tx.run('UPDATE pos_customers SET phien_so = COALESCE(phien_so, 0) + 1');\n", 1)], r'✗ X3 ', B),
  ('VS-DAY-MA-BO-MAX', [(BK, 'SET seq = MAX(seq, (SELECT COALESCE(MAX(id), 0) FROM pos_customers)) + ?', 'SET seq = seq + 0 * ?', 1)], r'✗ X2[ab] ', B),
]


def ban_sao(thay):
  """Chép server/ + cong_cu/ ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_khoiphuc1b_')
  shutil.copytree(os.path.join(GOC, 'server'), os.path.join(tmp, 'server'), ignore=shutil.ignore_patterns('node_modules'))
  shutil.copytree(os.path.join(GOC, 'cong_cu'), os.path.join(tmp, 'cong_cu'), ignore=shutil.ignore_patterns('node_modules'))
  os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules'))
  os.makedirs(os.path.join(tmp, 'tu_chay'))   # phép an toàn A1 của giả lập đọc ten_mien_production (bài diễn tập)
  shutil.copy(os.path.join(GOC, 'tu_chay', 'cau_hinh.json'), os.path.join(tmp, 'tu_chay', 'cau_hinh.json'))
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
  r = subprocess.run(['node', os.path.join(tmp, 'cong_cu', bai)], cwd=tmp, capture_output=True, text=True, timeout=600)
  return r.returncode, re.sub(r'\x1b\[[0-9;]*m', '', (r.stdout or '') + (r.stderr or ''))


def chay(ten, thay, mau, bai):
  tmp, loi = ban_sao(thay)
  try:
    if loi:
      return ten, 'HỎNG', loi
    ma, ra = chay_bai(tmp, bai)
    hong = [l.strip() for l in ra.splitlines() if '✗' in l]
    if not re.search(r'\d+ đạt · \d+ hỏng', ra):
      return ten, 'LẠC', 'bài sập (không in dòng tổng): ' + (ra.strip().splitlines()[-1][:160] if ra.strip() else '')
    if ma == 0:
      return ten, 'SỐNG', 'bài xanh trọn'
    khop = [l for l in hong if re.search(mau, l + ' ')]
    return (ten, 'BẮT', khop[0][:140]) if khop else (ten, 'LẠC', f'đỏ nhưng không khớp {mau}: ' + ' | '.join(h[:60] for h in hong[:3]))
  except subprocess.TimeoutExpired:
    return ten, 'LẠC', 'quá hạn 600 s'
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


def doi_chung(bai):
  tmp, _ = ban_sao([])
  try:
    ma, ra = chay_bai(tmp, bai)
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
  chon = [a for a in sys.argv[1:] if not a.startswith('--')]
  ds = [d for d in DOT_BIEN if not chon or d[0] in chon]
  if chon and len(ds) != len(chon):
    sys.exit('tên không có trong danh sách: ' + ', '.join(set(chon) - {d[0] for d in ds}))
  for bai in sorted({d[3] for d in ds}):
    ok, dong = doi_chung(bai)
    print(f'ĐỐI CHỨNG {bai} (bản chưa đột biến): {"XANH" if ok else "ĐỎ"} · {dong}', flush=True)
    if not ok:
      sys.exit('đối chứng đỏ — không chạy đột biến (K3)')
  nhe = [d for d in ds if d[3] != D]
  nang = [d for d in ds if d[3] == D]
  with ThreadPoolExecutor(max_workers=3) as ex:
    kq = list(ex.map(lambda d: chay(*d), nhe))
  kq += [chay(*d) for d in nang]
  for ten, tt, ghi in kq: print(f'{tt:5} {ten} — {ghi}')
  dem = {t: sum(1 for _, x, _ in kq if x == t) for t in ('BẮT', 'SỐNG', 'HỎNG', 'LẠC')}
  print(f'TỔNG {len(kq)} đột biến · BẮT {dem["BẮT"]} · SỐNG {dem["SỐNG"]} · HỎNG {dem["HỎNG"]} · LẠC {dem["LẠC"]}')
  sys.exit(0 if dem['BẮT'] == len(kq) else 1)
