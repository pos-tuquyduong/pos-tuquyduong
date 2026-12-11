#!/usr/bin/env python3
"""NHAN-MON-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/NHAN-MON-1/dot_bien.py [tên...]      (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/NHAN-MON-1/dot_bien.py --liet-ke      (chỉ in danh sách)
    python3 viec/NHAN-MON-1/dot_bien.py --help

Khuôn viec/XOA-TK-1/dot_bien.py: chép server/ + client/src/ + cong_cu/gia_lap/ ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink; đích
ghi kiểm realpath nằm trong thư mục tạm, K5), thay chuỗi (mỗi chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy
cong_cu/thu_NHANMON1.js `--may-chu <bản sao>/server` (giao diện đọc <bản sao>/client/src). BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt.
Bài sập / đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG. Không đụng server/ thật.
"""
import glob, os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
NM, TM, PR = 'server/utils/nhanMon.js', 'server/utils/thongTinMon.js', 'server/routes/products.js'
KH, BK = 'server/routes/kh/index.js', 'server/routes/backup.js'
NB = os.path.relpath(glob.glob(os.path.join(GOC, 'server', 'nang_cap', '*_nhan_mon.js'))[0], GOC)   # số bước tạm (077 / 078 — chat đánh lại lúc gộp)
CN, BH = 'client/src/pages/BanHang/ChipNhan.jsx', 'client/src/pages/BanHang/BanHangMoi.jsx'
TT, NJ = 'client/src/components/ThongTinMon.jsx', 'client/src/pages/CaiDat/NhanMon.jsx'

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── A: bước nâng cấp + sao lưu ──
  ('BV-GIEO-MOI', [(NB, "['Mới', 'vang', 'moi']", "['Mới', 'vang', null]", 1)], r'✗ A1b '),
  ('VS-GIEO-DOI', [(NB, "if (!Number((await tx.queryOne('SELECT COUNT(*) AS n FROM pos_nhan_mon')).n)) {", 'if (true) {', 1)], r'✗ A3b? '),
  ('BV-SAO-LUU', [(BK, "  { name: 'pos_nhan_mon', label: 'Nhãn món', key: 'id' },   // NHAN-MON-1\n", '', 1)], r'✗ A5 '),
  # ── B: danh sách nhãn — chỉ chủ quán, kiểm đủ trước khi ghi ──
  ('VS-SO-MON-0', [(NM, 'so_mon: dem.get(x.id) || 0', 'so_mon: 0', 1)], r'✗ B1c '),
  ('BV-DOC-XAC-THUC', [(PR, "router.get('/nhan-mon', authenticate, async", "router.get('/nhan-mon', async", 1)], r'✗ B1d '),
  ('BV-CHI-CHU',[(PR, "router.put('/nhan-mon', ...CHI_CHU,", "router.put('/nhan-mon', authenticate,", 1)], r'✗ B4 '),
  ('BV-CHI-CHU-XOA', [(PR, "router.delete('/nhan-mon/:id', ...CHI_CHU,", "router.delete('/nhan-mon/:id', authenticate,", 1)], r'✗ B4 '),
  ('VS-MAU-THEM', [(NM, "kem: ['Kem', '#fef3c7', '#92400e'] };", "kem: ['Kem', '#fef3c7', '#92400e'], lam: ['Lam', '#29406b', '#ffffff'] };", 1)], r'✗ B1 '),
  ('BV-TOI-DA-MAN', [(NJ, 'setToiDa(r.toi_da);', 'setToiDa(2);', 1)], r'✗ B6h '),
  ('VS-TEN-21', [(NM, 'return n >= 1 && n <= TEN_TOI_DA ? s : null;', 'return n >= 1 && n <= TEN_TOI_DA + 1 ? s : null;', 1)], r'✗ B3 tên 21'),
  ('VS-MAU-LA', [(NM, '!Object.hasOwn(MAU_NHAN, d.mau)', "typeof d.mau !== 'string'", 1)], r'✗ B3 màu lạ'),
  ('BV-DU-ID', [(NM, 'if (idGui.length !== cu.length || ', 'if (', 1)], r'✗ B3 thiếu một nhãn cũ'),
  ('BV-DU-ID-TRUNG', [(NM, ' || new Set(idGui).size !== idGui.length || ', ' || ', 1)], r'✗ B3 đủ số dòng, một id trùng'),
  ('BV-DU-ID-LA', [(NM, ' || idGui.some((x) => !theoId.has(x))) {', ') {', 1)], r'✗ B3 đủ số dòng, một id không có'),
  ('BV-GO-KHI-XOA', [(NM, "    await tx.run('UPDATE pos_products SET nhan = ?, updated_at = ? WHERE id = ?', [con.length ? JSON.stringify(con) : null, luc, m.id]);\n", '', 1)],
   r'✗ (B5|D10) '),
  # ── C: tích ở trang món — tối đa 2, id lạ / trùng, lỗi thì không ghi gì ──
  ('VS-BO-CHAN-2', [(TM, 'if (v && v.length > TOI_DA_NHAN_MON) return', 'if (v && v.length > TOI_DA_NHAN_MON + 1) return', 1)], r'✗ C2 '),
  ('BV-QUA-NHIEU', [(TM, "    if (v && v.length > TOI_DA_NHAN_MON) return { loi: 'QUA_NHIEU_NHAN' };\n", '', 1)], r'✗ C2 '),
  ('BV-NHAN-SAI', [(TM, 'v.some((x) => !idNhan.includes(x)) || ', '', 1)], r'✗ C3 id (lạ|chữ)'),
  ('VS-NHAN-TRUNG', [(TM, '!idNhan.includes(x)) || new Set(v).size !== v.length)', '!idNhan.includes(x)))', 1)], r'✗ C3 trùng id'),
  ('VS-K5-CHAN-OAN', [(TM, "  if ('nhan' in b) {", '  if (true) {', 1)], r'✗ K1 '),
  # ── D: MỘT hàm quyết nhãn ──
  ('BV-LOC-AN', [(NM, 'ds = (await docDs(csdl)).filter((x) => x.hien === 1);', 'ds = await docDs(csdl);', 1)], r'✗ D[45] '),
  ('VS-MOI-BO-DIEU-KIEN', [(NM, 'if (nhanMoi && moi && soTich < TOI_DA_NHAN_MON)', 'if (nhanMoi && moi)', 1)], r'✗ D(2|10b) '),
  ('VS-MOI-CU', [(NM, 'if (nhanMoi && moi && soTich', 'if (nhanMoi && soTich', 1)], r'✗ D[46] '),
  ('VS-SO-TICH-CA-AN', [(NM, 'const soTich = dsHien.filter((x) => tich.has(x.id)).length;', 'const soTich = tich.size;', 1)], r'✗ D11 '),
  ('BV-CAT-2', [(NM, '.slice(0, TOI_DA_NHAN_MON).map(', '.map(', 1)], r'✗ D9 '),
  ('BV-NHAN-QUAY', [(PR, '      nhan_hien: nhanCua(p),', '', 1)], r'✗ D1 '),
  # ── F: App /api/kh/menu ──
  ('BV-NHAN-KHACH', [(KH, '  nhan: (p.nhan_hien || []).map(({ ma, ten, mau, mau_chu }) => ({ ma, ten, mau, mau_chu })),', '', 1)], r'✗ F[126] '),
  ('VS-NHAN-KHACH-ID', [(KH, '.map(({ ma, ten, mau, mau_chu }) => ({ ma, ten, mau, mau_chu }))', '.map((x) => x)', 1)], r'✗ F1 '),
  # ── Chat bổ sung 11.12: `ma` cố định cho App ──
  ('BV-MA-GIEO', [(NB, "['Hot', 'do', 'hot']", "['Hot', 'do', null]", 1)], r'✗ A1b '),
  ('BV-MA-CAP-NHAT', [(NB, '    await tx.run(`UPDATE pos_nhan_mon SET ma_he_thong = ?', '    if (0) await tx.run(`UPDATE pos_nhan_mon SET ma_he_thong = ?', 1)], r'✗ A6 '),
  ('VS-MA-THEO-TEN', [(NB, 'AND id = (SELECT id + ? FROM pos_nhan_mon WHERE ma_he_thong = ?)`, [ma, ma, i, GIEO[0][2]]',
    'AND id = (SELECT MIN(id) FROM pos_nhan_mon WHERE ten = ? AND ma_he_thong IS NULL)`, [ma, ma, GIEO[i][0]]', 1)], r'✗ A6c? '),
  ('VS-MA-CAP-NHAT-TRUNG', [(NB, 'WHERE ma_he_thong IS NULL AND NOT EXISTS (SELECT 1 FROM pos_nhan_mon WHERE ma_he_thong = ?)', 'WHERE ma_he_thong IS NULL AND ? IS NOT NULL', 1)], r'✗ A6d '),
  ('VS-MA-THEO-THU-TU', [(NB, 'AND id = (SELECT id + ? FROM pos_nhan_mon WHERE ma_he_thong = ?)`, [ma, ma, i, GIEO[0][2]]',
    'AND thu_tu = (SELECT thu_tu + ? FROM pos_nhan_mon WHERE ma_he_thong = ?)`, [ma, ma, i, GIEO[0][2]]', 1)], r'✗ A6 '),
  ('VS-MA-VANG-CHON', [(NM, 'ma: x.ma_he_thong, ten: x.ten,', 'ma: x.ma_he_thong || undefined, ten: x.ten,', 1)], r'✗ F5 '),
  ('VS-MA-VANG-KHACH', [(KH, '.map(({ ma, ten, mau, mau_chu }) => ({ ma, ten, mau, mau_chu }))', '.map(({ ma, ten, mau, mau_chu }) => ({ ma: ma ?? undefined, ten, mau, mau_chu }))', 1)], r'✗ F5 '),
  ('VS-MA-DEM-HANG', [(NB, 'AND id = (SELECT id + ? FROM pos_nhan_mon WHERE ma_he_thong = ?)`, [ma, ma, i, GIEO[0][2]]',
    'AND id = (SELECT id FROM pos_nhan_mon WHERE id >= (SELECT id FROM pos_nhan_mon WHERE ma_he_thong = ?) ORDER BY id LIMIT 1 OFFSET ?)`, [ma, ma, GIEO[0][2], i]', 1)], r'✗ A6e '),
  ('BV-MA-CHI-O-TRONG', [(NB, 'WHERE ma_he_thong IS NULL AND NOT EXISTS', 'WHERE 1 AND NOT EXISTS', 1)], r'✗ A6d '),
  ('BV-MA-CHON', [(NM, 'map((x) => ({ id: x.id, ma: x.ma_he_thong, ten: x.ten,', 'map((x) => ({ id: x.id, ten: x.ten,', 1)], r'✗ (D1b|F1) '),
  ('VS-MA-THEO-TEN-DOC', [(NM, 'ma: x.ma_he_thong, ten: x.ten,', 'ma: x.ma_he_thong && x.ten.toLowerCase(), ten: x.ten,', 1)], r'✗ (D1b|F[145]) '),
  ('BV-MA-KHACH', [(KH, '.map(({ ma, ten, mau, mau_chu }) => ({ ma, ten, mau, mau_chu }))', '.map(({ ten, mau, mau_chu }) => ({ ten, mau, mau_chu }))', 1)], r'✗ F1 '),
  ('VS-SUA-MA', [(NM, "const doi = [['ten', d.ten],", "const doi = [['ma_he_thong', d.ma_he_thong ?? c.ma_he_thong], ['ten', d.ten],", 1),
    (NM, 'moi.push({ id: d.id ?? null, ten, mau: d.mau, hien: Number(d.hien) });', 'moi.push({ id: d.id ?? null, ten, mau: d.mau, hien: Number(d.hien), ma_he_thong: d.ma_he_thong });', 1)], r'✗ F7 '),
  # ── E / B6 / C5: giao diện ──
  ('BV-CHIP', [(CN, '  if (!ds || !ds.length) return null;', '  return null;', 1)], r'✗ E1 '),
  ('BV-CHIP-QUAY', [(BH, '<ChipNhan ds={s.nhan_hien} />', '', 1)], r'✗ E2 '),
  ('VS-FORM-TOI-DA-CUNG', [(TT, 'if (nhanCon().length >= dsNhan.toiDa) {', 'if (nhanCon().length >= 2) {', 1)], r'✗ C5[fg] '),
  ('BV-TAT-NHAC', [(TT, 'setNhan(nhan.filter((x) => x !== id)); setNhac(false); return;', 'setNhan(nhan.filter((x) => x !== id)); return;', 1)], r'✗ C5h '),
  ('BV-KHOA-CHI-XEM', [(TT, 'data-nhan={x.id} disabled={chiXem}', 'data-nhan={x.id}', 1)], r'✗ C5i '),
  ('BV-CHU-DANG-AN', [(TT, "{x.ten}{x.hien === 0 ? ' (đang ẩn)' : ''}", '{x.ten}', 1)], r'✗ C5j '),
  ('BV-CHIP-THU-GON', [('client/src/pages/BanHang/banHang.css', '  max-width: 100%; overflow: hidden; text-overflow: ellipsis; }', '}', 1)], r'✗ E3b '),
  ('BV-KHOI-CHIP-RONG', [('client/src/pages/BanHang/banHang.css', 'vertical-align: middle; max-width: 100%; }', 'vertical-align: middle; }', 1)], r'✗ E3b '),
  ('BV-NHAC-TOI-DA', [(TT, '    if (nhanCon().length >= dsNhan.toiDa) { setNhac(true); return; }\n', '', 1)], r'✗ C5c '),
]
BAI = 'thu_NHANMON1.js'


def ban_sao(thay):
  """Chép server/ + client/src/ + cong_cu/gia_lap/ ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_nhanmon1_')
  shutil.copytree(os.path.join(GOC, 'server'), os.path.join(tmp, 'server'), ignore=shutil.ignore_patterns('node_modules'))
  shutil.copytree(os.path.join(GOC, 'client', 'src'), os.path.join(tmp, 'client', 'src'))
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
    for d in DOT_BIEN: print(f'{d[0]:26} · mẫu {d[2]}')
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
  for t, tt, ly in kq: print(f'  {tt:5} {t:26} {ly}')
  bat = sum(1 for _, tt, _ in kq if tt == 'BẮT')
  print(f'\nĐỘT BIẾN NHAN-MON-1: {bat}/{len(kq)} bị bắt')
  sys.exit(0 if bat == len(kq) else 1)
