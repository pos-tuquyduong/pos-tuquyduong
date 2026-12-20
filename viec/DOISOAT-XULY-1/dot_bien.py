#!/usr/bin/env python3
"""DOISOAT-XULY-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/DOISOAT-XULY-1/dot_bien.py [tên...]             (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/DOISOAT-XULY-1/dot_bien.py --liet-ke             (chỉ in danh sách)
    python3 viec/DOISOAT-XULY-1/dot_bien.py --cay-goc <sha>       (bằng chứng ĐỎ như cổng A11: cả cây commit sha + bài thử HIỆN TẠI; --bai <file>)
    python3 viec/DOISOAT-XULY-1/dot_bien.py --so-ca <sha>         (in "SỐ CA <bài>: <N>" của mọi bài đổi so với sha, chạy trên cây hiện tại)

Khuôn viec/TIEN-KHOA-2/dot_bien.py: chép server/, client/src/ và cong_cu/gia_lap/ ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink), thay chuỗi (mỗi
chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy `node cong_cu/thu_DOISOATXULY1.js --may-chu <bản sao>/server`.
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập ("Bài thử sập") hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG.
Không đụng server/ thật, data/, Turso.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
BAI = 'cong_cu/thu_DOISOATXULY1.js'
X, S, R = 'server/utils/tienVeDaXuLy.js', 'server/utils/doiSoat.js', 'server/routes/reports.js'
W, T, M = 'server/routes/wallets.js', 'server/routes/thanh-toan.js', 'client/src/components/DoiSoat.jsx'
B, XTK = 'server/routes/backup.js', 'server/utils/xoaTaiKhoan.js'
CAU_DK = "WHERE s.id = ? AND s.ket_qua IN ${LOAI_BAO} AND COALESCE(${SQL_HANH_DONG}, 'mo_lai') = ?`,"
P25 = "    if (!wallet && !Number(ledgerSum) && !thuongSum && !quaSum) {\n"

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── nhóm ĐÃ XỬ LÝ (một vị từ xepDong) ──
  ('BV-XL-NHOM', [(S, "const nhom = daXuLy ? 'da_xu_ly' : n10", 'const nhom = n10', 1)], r'✗ A2b'),
  ('VS-XL-KYNGAY', [(S, ", !!d.xu_ly);", ", !!d.xu_ly && kieu === 'ngay');", 1)], r'✗ E1a'),
  ('BV-XL-SUKIEN', [(S, 'su_kien: Number(r.id), ', '', 1)], r'✗ A1 '),
  ('VS-XL-VUOT', [(S, '...vuot.map((r) => ({ ngay: r.luc || null,', '...vuot.map((r) => ({ su_kien: 1, ngay: r.luc || null,', 1)], r'✗ A9 '),
  ('BV-XL-XNTMAN', [(S, '...(xuLy ? { xu_ly: xuLy } : choTay ? { xac_nhan_tay: r.phien_id } : {})',
     '...(xuLy ? { xu_ly: xuLy } : {}), ...(choTay ? { xac_nhan_tay: r.phien_id } : {})', 1)], r'✗ A10a'),
  # ── cửa ghi /doi-soat/xu-ly ──
  ('BV-XL-PIN', [(X, '  const pin = await kiemPinChuQuan(b.pin);\n  if (pin.loi) return pin;\n', '', 1)], r'✗ A4a'),
  ('VS-XL-QUYEN', [(R, "router.post('/doi-soat/xu-ly', authenticate, checkPermission('adjust_balance'),",
     "router.post('/doi-soat/xu-ly', authenticate, checkPermission('view_reports'),", 1)], r'✗ A4g'),
  ('VS-XL-GHICHU', [(X, "b.ghi_chu.trim() : ''", "b.ghi_chu : ''", 1)], r'✗ A4c'),
  ('VS-XL-CAT200', [(X, 'ghiChu: ghiChu.slice(0, GHI_CHU_TOI_DA) }', 'ghiChu }', 1)], r'✗ A6h'),
  ('VS-XL-TOITHIEU', [(X, 'const GHI_CHU_TOI_THIEU = 3,', 'const GHI_CHU_TOI_THIEU = 4,', 1)], r'✗ A4j'),
  ('VS-XL-CACH', [(X, "if (hanhDong === 'xu_ly' && !(typeof cach === 'string' && Object.hasOwn(CACH_XU_LY, cach)))", 'if (false)', 1)], r'✗ A4d'),
  ('BV-XL-HAILAN', [(X, CAU_DK, 'WHERE s.id = ? AND s.ket_qua IN ${LOAI_BAO} AND ? IS NOT NULL`,', 1)], r'✗ A5a'),
  ('VS-XL-MOINHAT', [(X, 'SELECT MAX(x.id) FROM pos_tien_ve_xu_ly', 'SELECT MIN(x.id) FROM pos_tien_ve_xu_ly', 1)], r'✗ A6e'),
  ('VS-XL-LOAIBAO', [(X, CAU_DK, "WHERE s.id = ? AND COALESCE(${SQL_HANH_DONG}, 'mo_lai') = ?`,", 1)], r'✗ A7a'),
  ('VS-XL-SUAGOC', [(X, '  if (r.changes === 1) return { id: Number(r.lastInsertRowid) };\n',
     "  if (r.changes === 1) { await run(\"UPDATE pos_payos_su_kien SET ket_qua = 'khop' WHERE id = ?\", [k.id]); return { id: Number(r.lastInsertRowid) }; }\n", 1)],
   r'✗ A3 '),
  ('BV-XL-XNT', [(T, '      if (await phienDaXuLy(p.ma_payos, tx)) {', '      if (false) {', 1)], r'✗ A12a'),
  ('VS-XL-XNT-NGOAI-GD', [(T, 'await phienDaXuLy(p.ma_payos, tx)', "await phienDaXuLy(p.ma_payos, require('../database'))", 1)], r'✗ A12c'),
  ('VS-XL-XNT-CHI-GIUA', [(T, "    if (chanGiua) return loi(res, 409,", "    if (false) return loi(res, 409,", 1)], r'✗ A12[acd]'),
  # ── soát sau vòng 3 (vòng sửa 4) ──
  ('VS-XL-DUA', [(X, '  const r = await run(`INSERT INTO pos_tien_ve_xu_ly',
     "  const hdTruoc = (await queryOne(`SELECT ${SQL_HANH_DONG} AS hd FROM pos_payos_su_kien s WHERE s.id = ?`, [k.id]))?.hd || 'mo_lai';\n"
     "  if (hdTruoc === k.hanhDong) return loi(409, k.hanhDong === 'xu_ly' ? 'TIEN_VE_DA_XU_LY' : 'TIEN_VE_CHUA_XU_LY', 'đọc trước rồi ghi');\n"
     '  const r = await run(`INSERT INTO pos_tien_ve_xu_ly', 1),
    (X, CAU_DK, 'WHERE s.id = ? AND s.ket_qua IN ${LOAI_BAO} AND ? IS NOT NULL`,', 1)], r'✗ A5b'),
  ('VS-XL-MOLAI-LUC', [(S, 'mở lại bởi ${r.x_nguoi} lúc ${r.x_luc}: ', 'mở lại bởi ${r.x_nguoi}: ', 1)], r'✗ A6e'),
  ('BV-KKP', [(B, "  'pos_tien_ve_xu_ly',   // DOISOAT-XULY-1: file cũ", '  // gỡ: file cũ', 1)], r'✗ A13a'),
  ('BV-CTD', [(XTK, "  pos_tien_ve_xu_ly: ['ghi_chu'],", "  // gỡ: ['ghi_chu'],", 1)], r'✗ A13b'),
  ('VS-XL-CACH-KIEU', [(X, "!(typeof cach === 'string' && Object.hasOwn(CACH_XU_LY, cach))", '!Object.hasOwn(CACH_XU_LY, cach)', 1)], r'✗ A4i'),
  # ── màn ──
  ('BV-XL-MAN', [(M, "  ['da_xu_ly', 'ĐÃ XỬ LÝ — chủ quán đã đánh dấu, không làm kết quả đỏ', 'var(--phu)'],\n", '', 1)], r'✗ A11a'),
  ('BV-MAN-NUT', [(M, '{l.su_kien && duocXuLy && (', '{false && (', 1)], r'✗ A11c'),
  ('VS-MAN-NUT-MOI-DONG', [(M, '{l.su_kien && duocXuLy && (', '{duocXuLy && (', 1)], r'✗ A11c'),
  ('VS-MAN-QUYEN', [(M, "const duocXuLy = hasPermission('adjust_balance');", "const duocXuLy = hasPermission('view_reports');", 1)], r'✗ A11e'),
  ('BV-MAN-NHAN', [(M, '{l.xu_ly && (', '{false && (', 1)], r'✗ A11b'),
  ('BV-MAN-HANG', [(M, '{xl && xl.su_kien === l.su_kien && (', '{false && (', 1)], r'✗ A11f'),
  ('VS-MAN-HANG-MOI-DONG', [(M, '{xl && xl.su_kien === l.su_kien && (', '{xl && (', 1)], r'✗ A11[fg]'),
  ('VS-MAN-PIN-CHU', [(M, 'type="password" placeholder="PIN chủ quán"', 'placeholder="PIN chủ quán"', 1)], r'✗ A11f'),
  ('VS-MAN-CACH', [(M, 'Object.entries(kq.cach_xu_ly || {})', "Object.entries({ khac: 'Khác' })", 1)], r'✗ A11f'),
  ('BV-MAN-PIN', [(M, 'ghi_chu: xl.ghi_chu, pin: xl.pin });', "ghi_chu: xl.ghi_chu, pin: '' });", 1)], r'✗ A11d'),
  ('VS-MAN-URL', [(M, "'Đã mở lại dòng', '/reports/doi-soat/xu-ly');", "'Đã mở lại dòng');", 1)], r'✗ A11i'),
  # ── soát vòng 2: phần xử lý khi bấm nút (bài thử bấm thật onClick) ──
  ('VS-MAN-NUT-HANHDONG', [(M, "hanh_dong: l.xu_ly ? 'mo_lai' : 'xu_ly', cach: ''", "hanh_dong: 'xu_ly', cach: ''", 1)], r'✗ A11h'),
  ('BV-MAN-GHI', [(M, 'disabled={dangGhi} onClick={luuXuLy}>', 'disabled={dangGhi} onClick={() => {}}>', 1)], r'✗ A11i'),
  # ── soát vòng 3: ô nhập + đóng hàng nhập ──
  ('VS-MAN-CHON-CACH', [(M, 'onChange={(e) => setXl({ ...xl, cach: e.target.value })}', 'onChange={() => {}}', 1)], r'✗ A11j'),
  ('VS-MAN-GHICHU-VAO-PIN', [(M, 'onChange={(e) => setXl({ ...xl, ghi_chu: e.target.value })}', 'onChange={(e) => setXl({ ...xl, pin: e.target.value })}', 1)], r'✗ A11j'),
  ('BV-MAN-PIN-NHAP', [(M, 'onChange={(e) => setXl({ ...xl, pin: e.target.value })}', 'onChange={() => {}}', 1)], r'✗ A11j'),
  ('BV-MAN-THOI', [(M, 'onClick={() => setXl(null)}>Thôi', 'onClick={() => {}}>Thôi', 1)], r'✗ A11k'),
  ('BV-MAN-DONG', [(M, '    if (xong) setXl(null);\n', '', 1)], r'✗ A11k'),
  ('VS-MAN-DONG-LUON', [(M, '    if (xong) setXl(null);\n', '    setXl(null);\n', 1)], r'✗ A11k'),
  # ── tách điểm trừ ──
  ('BV-DIEM-TACH', [(S, "points < 0 AND type = 'redeem' THEN", 'points < 0 AND 0 THEN', 1)], r'✗ C1 '),
  ('VS-DIEM-TACH', [(S, "points < 0 AND type = 'redeem' THEN", "points < 0 AND type = 'adjust' THEN", 1)], r'✗ C1 '),
  ('BV-DIEM-MAN', [(M, "              <div style={{ paddingLeft: '1rem' }}>trừ do huỷ / hoàn đơn {(t.diem.tru_huy || 0).toLocaleString('vi-VN')}</div>\n", '', 1)], r'✗ C2 '),
  # ── P25 ──
  ('BV-P25', [(W, P25, '    if (false) {\n', 1)], r'✗ D1 '),
  ('VS-P25-DEM', [(W, 'thuong_after: null, qua_before: null, qua_after: null };', 'thuong_after: 0, qua_before: null, qua_after: 0 };', 1)], r'✗ D2 '),
  ('VS-P25', [(W, P25, '    if (!wallet) {\n', 1)], r'✗ D3 '),
  ('VS-P25-THUONG', [(W, P25, '    if (!wallet && !Number(ledgerSum) && !quaSum) {\n', 1)], r'✗ D4 '),
  ('VS-P25-QUA', [(W, P25, '    if (!wallet && !Number(ledgerSum) && !thuongSum) {\n', 1)], r'✗ D4 '),
  ('VS-P25-BO-VI', [(W, P25, '    if (!Number(ledgerSum) && !thuongSum && !quaSum) {\n', 1)], r'✗ D5 '),
  ('VS-P25-SO-AM', [(W, P25, '    if (!wallet && !(Number(ledgerSum) > 0) && !thuongSum && !quaSum) {\n', 1)], r'✗ D5 '),
]


def ban_sao(thay):
  """Chép server/ + client/src/ ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_dsxl1_')
  shutil.copytree(os.path.join(GOC, 'server'), os.path.join(tmp, 'server'), ignore=shutil.ignore_patterns('node_modules'))
  shutil.copytree(os.path.join(GOC, 'client', 'src'), os.path.join(tmp, 'client', 'src'))
  shutil.copytree(os.path.join(GOC, 'cong_cu', 'gia_lap'), os.path.join(tmp, 'cong_cu', 'gia_lap'))   # doiSoat.js nạp LƯỜI bat_bien.js ở đây (khuôn CK-NOIDUNG-1)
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


def lenh(tmp, bai=BAI):
  return ['node', os.path.join(GOC, bai), '--may-chu', os.path.join(tmp, 'server')]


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
    if r.returncode == 2 or 'Bài thử sập' in ra or 'bài chạy hết mục' in ra:
      return ten, 'LẠC', 'bài sập: ' + (hong[-1] if hong else ra.strip().splitlines()[-1][:160] if ra.strip() else '')
    if r.returncode == 0:
      return ten, 'SỐNG', 'bài xanh trọn'
    khop = [l for l in hong if re.search(mau, l)]
    ca_do = ','.join(h.split()[1] for h in hong if len(h.split()) > 1)   # MỌI ca đỏ (vòng sửa 4: đột biến phải làm đỏ ĐÚNG ca nó nhắm, không lan)
    return (ten, 'BẮT', f'{khop[0][:110]} · ĐỎ {len(hong)}: {ca_do}') if khop else (ten, 'LẠC', f'đỏ nhưng không khớp {mau}: ' + ' | '.join(h[:60] for h in hong[:3]))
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


def bai_doi(sha):
  ra = subprocess.run(['git', 'diff', '--name-only', '--no-renames', sha, 'HEAD', '--', 'cong_cu'], cwd=GOC, capture_output=True, text=True, check=True).stdout
  return [f for f in ra.split() if re.match(r'^cong_cu/thu_[^/]*\.js$', f) and os.path.exists(os.path.join(GOC, f))]


def so_ca(ra):
  m = re.findall(r'(\d+) đạt · (\d+) hỏng', sach(ra))
  return int(m[-1][0]) + int(m[-1][1]) if m else None


def chay_cay_goc(sha, bai):
  """Như cổng A11: cả cây của commit `sha` (git archive, KHÔNG .git) + chép đè `bai` HIỆN TẠI, chạy `bai` trong cây đó."""
  import io, tarfile
  tmp = tempfile.mkdtemp(prefix='dotbien_dsxl1_cay_')
  try:
    tar = subprocess.run(['git', 'archive', sha], cwd=GOC, capture_output=True, check=True).stdout
    tarfile.open(fileobj=io.BytesIO(tar)).extractall(tmp, filter='data')
    shutil.copy(os.path.join(GOC, bai), os.path.join(tmp, bai))
    os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules'))
    if os.path.isdir(os.path.join(GOC, 'client', 'node_modules')):
      os.symlink(os.path.join(GOC, 'client', 'node_modules'), os.path.join(tmp, 'client', 'node_modules'))
    r = subprocess.run(['node', bai], cwd=tmp, capture_output=True, text=True, timeout=300)
    ra = sach(((r.stdout or '') + (r.stderr or '')).strip())
    dong = [l.strip() for l in ra.splitlines() if '✗' in l or 'đạt ·' in l or 'sập' in l.lower() or 'Cannot find module' in l]
    print(f'== CÂY GỐC {sha} · {bai}: thoát {r.returncode}')
    for l in dong[:6]: print('   ' + l[:200])
    if len(dong) > 6: print(f'   … (+{len(dong) - 6} dòng)')
    tong = [l for l in dong if 'đạt ·' in l]
    if tong and tong[-1] not in dong[:6]: print('   ' + tong[-1])   # dòng tổng luôn in (bằng chứng đỏ cần số đạt · hỏng)
  except subprocess.TimeoutExpired:
    print(f'== CÂY GỐC {sha} · {bai}: QUÁ GIỜ 300 s')
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


if __name__ == '__main__':
  if '--help' in sys.argv or '-h' in sys.argv:
    print(__doc__); sys.exit(0)
  if '--cay-goc' in sys.argv:
    sha = sys.argv[sys.argv.index('--cay-goc') + 1]
    ds = [sys.argv[sys.argv.index('--bai') + 1]] if '--bai' in sys.argv else bai_doi(sha)
    for b in ds: chay_cay_goc(sha, b)
    sys.exit(0)
  if '--so-ca' in sys.argv:
    for b in bai_doi(sys.argv[sys.argv.index('--so-ca') + 1]):
      r = subprocess.run(['node', b], cwd=GOC, capture_output=True, text=True, timeout=600)
      print(f'SỐ CA {b}: {so_ca((r.stdout or "") + (r.stderr or ""))}' + ('' if r.returncode == 0 else f'   (thoát {r.returncode})'))
    sys.exit(0)
  chon = [a for a in sys.argv[1:] if not a.startswith('--')]
  if '--liet-ke' in sys.argv:
    for t, *_ in DOT_BIEN: print(t)
    sys.exit(0)
  ds = [d for d in DOT_BIEN if not chon or d[0] in chon]
  if chon and len(ds) != len(chon):
    sys.exit('tên không có trong danh sách: ' + ', '.join(set(chon) - {d[0] for d in ds}))
  ok, dong = doi_chung()
  print(f'ĐỐI CHỨNG (bản chưa đột biến): {"XANH" if ok else "ĐỎ"} · {dong}')
  if not ok:
    sys.exit('đối chứng đỏ — không chạy đột biến (K3)')
  with ThreadPoolExecutor(max_workers=3) as ex:
    kq = list(ex.map(lambda d: chay(*d), ds))
  for ten, tt, ghi in kq: print(f'{tt:5} {ten} — {ghi}')
  dem = {t: sum(1 for _, x, _ in kq if x == t) for t in ('BẮT', 'SỐNG', 'HỎNG', 'LẠC')}
  print(f"TỔNG: {len(kq)} đột biến · BẮT {dem['BẮT']} · SỐNG {dem['SỐNG']} · HỎNG {dem['HỎNG']} · LẠC {dem['LẠC']}")
  sys.exit(0 if dem['BẮT'] == len(kq) else 1)
