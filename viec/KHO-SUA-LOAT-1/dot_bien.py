#!/usr/bin/env python3
"""KHO-SUA-LOAT-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/KHO-SUA-LOAT-1/dot_bien.py [tên...]             (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/KHO-SUA-LOAT-1/dot_bien.py --liet-ke             (chỉ in danh sách)
    python3 viec/KHO-SUA-LOAT-1/dot_bien.py --cay-goc <sha>       (bằng chứng ĐỎ như cổng A11: cả cây commit sha + bài thử hiện tại; --bai <file> chỉ một bài)
    python3 viec/KHO-SUA-LOAT-1/dot_bien.py --so-ca <sha>         (in "SỐ CA <bài>: <N>" của mọi bài đổi, chạy trên cây hiện tại)

Khuôn viec/KHO-THE-1/dot_bien.py: chép server/ và client/src/ ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink), thay chuỗi (mỗi
chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy `node <bài> --may-chu <bản sao>/server` (mặc định cong_cu/thu_KHOSUALOAT1.js;
đột biến có phần tử thứ 4 = bài khác). BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập (thoát 2 / "Bài thử sập") hoặc đỏ không
khớp mẫu = LẠC. Xanh trọn = SỐNG. Không đụng server/ thật, data/, Turso.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
BAI = 'cong_cu/thu_KHOSUALOAT1.js'
G, D, Q, N44 = 'server/kho/ghiNguyenLieu.js', 'server/kho/duong.js', 'server/kho/quyenKho.js', 'server/nang_cap/049_sua_nguyen_lieu.js'
PS, L, U, BK = 'server/kho/phatSinh.js', 'server/kho/loNguyenLieu.js', 'server/routes/users.js', 'server/routes/backup.js'
CH, ANH = 'client/src/pages/Kho/chung.js', 'client/src/pages/Kho/anh.js'
TN, TK = 'client/src/pages/Kho/TheNguyenLieu.jsx', 'client/src/pages/Kho/TonKho.jsx'

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗[, bài khác])
DOT_BIEN = [
  # ── F3 (phiếu) ──
  ('VS-LY-DO', [(G, "if (!lyDo) return loi(400, 'THIEU_LY_DO',", "if (false) return loi(400, 'THIEU_LY_DO',", 1)], r'✗ S9a '),
  ('VS-CU-GHI-DE', [(G, "if (!giong(canBang(t, o.cu), canBang(t, dangCo))) return loi(409,", "if (false) return loi(409,", 1)], r'✗ S(3|5) '),
  ('VS-NGOAI-GD', [(G, "  await tx.run(`UPDATE ${D.bang} SET", "  await require('../database').run(`UPDATE ${D.bang} SET", 1)], r'✗ S(1a|2a|4|4b) '),
  ('VS-DE-12-COT', [(G, "const cot = Object.assign({}, ...doi.map(", "const cot = Object.assign(D.suaLuc ? { ghi_chu: null, han_ngay: null, ton_toi_thieu: null } : {}, ...doi.map(", 1)], r'✗ S1b '),
  ('BV-NV-VAI', [(Q, "const KHONG_BAO_GIO = { staff: [SUA_NGUYEN_LIEU, CHINH_TAY] };", "const KHONG_BAO_GIO = {};", 1)], r'✗ S18 '),
  ('VS-KHOA-CU-CHINH-TAY', [(D, "const duocChinhTay = (csdl2, req) => quyenKho.co(csdl2, req.user.role, quyenKho.CHINH_TAY);",
    "const duocChinhTay = async (csdl2, req) => req.user.role === 'owner' || (req.user.role === 'manager' && String((await csdl2.queryOne(\"SELECT value FROM pos_settings WHERE key = 'kho_ql_chinh_tay'\"))?.value) === '1');", 1)], r'✗ S20[ab] '),
  ('VS-KHOA-CU-XUAT', [(PS, "await quyenKho.co(tx, vaiTro, quyenKho.XUAT_KHONG_DUYET)", "String((await tx.queryOne(\"SELECT value FROM pos_settings WHERE key = 'kho_px_nv_can_duyet'\"))?.value) === '0'", 1)], r'✗ S20d '),
  ('VS-KHOA-CU-XUAT-PX', [(D, "await quyenKho.co(tx, req.user.role, quyenKho.XUAT_KHONG_DUYET), chanThieu", "String((await tx.queryOne(\"SELECT value FROM pos_settings WHERE key = 'kho_px_nv_can_duyet'\"))?.value) === '0', chanThieu", 1)],
    r'✗ D8 ', 'cong_cu/thu_KHO2a.js'),
  ('BV-CHU-QUAN-QUYEN', [(U, "  if (req.user.role !== 'owner') return res.status(403).json({ error: 'Chỉ chủ quán lưu \"Ai được làm gì\"', code: 'CHI_CHU_QUAN' });\n", "", 1)], r'✗ S22a '),
  ('VS-NGUONG', [(D, "if (ds && ds.some((d) => d && typeof d === 'object' && 'ton_toi_thieu' in d)) {", "if (false) {", 1),
    (D, "![0, 1].includes(Number(d.kiem_hang_ngay)))) {", "('kiem_hang_ngay' in d && ![0, 1].includes(Number(d.kiem_hang_ngay))))) {", 1),
    (D, "  for (const d of ds) await tx.run('UPDATE kho_nguyen_lieu SET kiem_hang_ngay = ? WHERE id = ?', [Number(d.kiem_hang_ngay), Number(d.id)]);",
     "  for (const d of ds) { if ('ton_toi_thieu' in d) await tx.run('UPDATE kho_nguyen_lieu SET ton_toi_thieu = ? WHERE id = ?', [d.ton_toi_thieu, Number(d.id)]);"
     " if ('kiem_hang_ngay' in d) await tx.run('UPDATE kho_nguyen_lieu SET kiem_hang_ngay = ? WHERE id = ?', [Number(d.kiem_hang_ngay), Number(d.id)]); }", 1)], r'✗ S15a '),
  ('VS-GIA-LO-NV', [(G, ".filter((d) => !(anGia && d.truong === 'gia_nhap'));", ".filter(() => true);", 1)], r'✗ S25a '),
  # ── A1 / A2 / A4 ──
  ('BV-QUYEN-SUA', [(G, "if (!(await quyenKho.co(tx, vaiTro, quyenKho.SUA_NGUYEN_LIEU))) {", "if (false) {", 1)], r'✗ S17b '),
  ('VS-TRUONG-LA-BO-QUA', [(G, "if (!t) return loi(400, 'TRUONG_KHONG_SUA',", "if (!t) continue; if (0) return loi(400, 'TRUONG_KHONG_SUA',", 1)], r'✗ S6 '),
  ('BV-TEN-TRUNG-ID', [(G, "      ? loi(409, 'TEN_TRUNG', `Đã có nguyên liệu \"${v}\" — chọn tên khác`) : null) },", "      && null) },", 1)], r'✗ S4b? '),
  ('BV-NHAT-KY', [(G, "  for (const d of nk) await ghiNhatKy(tx, d, { doiTuong, lyDo: c.lyDo, nguoi, luc, maLuot });\n", "", 1)], r'✗ S(13|2b) '),
  ('VS-CHU-Y', [(G, "chuY: vaiTro !== 'owner', chiTiet: [", "chuY: false, chiTiet: [", 1)], r'✗ S2c '),
  ('VS-DIEN-BIEN-HAI-DONG', [(G, "  return { so_dong: soDong, ma_luot: maLuot };", "  if (nhom.length) await viec.ghiDienBien(tx, { luc, loai: 'doi_nhom', nguoi, chiTiet: nhom[0] });\n  return { so_dong: soDong, ma_luot: maLuot };", 1)], r'✗ S14 '),
  ('VS-NCC-XOA-LO', [(G, "NOT EXISTS (SELECT 1 FROM kho_phieu WHERE nha_cung_cap_id = ${cot})", "NOT EXISTS (SELECT 1 FROM kho_phieu WHERE 0 AND nha_cung_cap_id = ${cot})", 1)], r'✗ S27f2 '),
  ('VS-NCC-XOA-NL', [(G, "NOT EXISTS (SELECT 1 FROM kho_nguyen_lieu WHERE nha_cung_cap_id = ${cot})", "NOT EXISTS (SELECT 1 FROM kho_nguyen_lieu WHERE 0 AND nha_cung_cap_id = ${cot})", 1)], r'✗ S27f2 '),
  ('BV-NHAT-KY-NCC-QUYEN', [(D, "router.get('/nha-cung-cap/:id/nhat-ky', QUAN_LY,", "router.get('/nha-cung-cap/:id/nhat-ky', NHAN_VIEN,", 1)], r'✗ S25b '),
  # ── B2 bước nâng cấp · sao lưu ──
  ('BV-044-CHEP-QL', [(N44, "const qlChinhTay = String(await khoa('kho_ql_chinh_tay')) === '1' ? 1 : 0;", "const qlChinhTay = 0;", 1)], r'✗ S19a '),
  ('VS-044-DE', [(N44, "INSERT OR IGNORE INTO pos_permissions", "INSERT OR REPLACE INTO pos_permissions", 1)], r'✗ S19b '),
  ('BV-SAO-LUU', [(BK, "  { name: 'kho_nhat_ky_sua', label: 'Kho - Nhật ký sửa', key: 'id' },", "", 1)], r'✗ S28 '),
  # ── Bổ sung chủ quán: B-THE-1 / B-THE-2 ──
  ('BV-GIA-0', [(L, "moiNhat(ds, so, (l) => Number(l.gia_von) > 0) || ", "", 1)], r'✗ S29 '),
  ('BV-ANH-TRAN', [(ANH, " webp: true, tran: GIOI_HAN_ANH_NGUYEN_LIEU,", " webp: true,", 1)], r'✗ S30 '),
  # ── C2 làm tròn theo bậc (chủ quán 02.12) ──
  ('VS-MOT-BAC', [(CH, "const bac = tho < MOC_LAM_TRON ? LAM_TRON_GIA_NHO : LAM_TRON_GIA;", "const bac = LAM_TRON_GIA;", 1)], r'✗ S23a '),
  ('BV-GIU-GIA-CU', [(CH, "return moi > 0 && moi !== g ? moi : g;", "return moi;", 1)], r'✗ S23b '),
  # ── vòng sửa 1 (soát độc lập): đưa ĐÚNG lỗi cũ trở lại ──
  ('VS-CU-THO', [(G, "if (!giong(canBang(t, o.cu), canBang(t, dangCo))) return loi(409,", "if (canBang(t, o.cu) === SAI || !giong(t.chuan(o.cu), dangCo)) return loi(409,", 1)], r'✗ V1a '),
  ('BV-HAN-NGUYEN', [(G, "chuan: (x) => (x === null || x === '' ? null : tinh.soNgayNguyen(x) ?? SAI),", "chuan: soKhongAm,", 1)], r'✗ S7 '),
  ('BV-DUOC-SUA', [(D, "const duocSua = await quyenKho.co(csdl, req.user.role, quyenKho.SUA_NGUYEN_LIEU);", "const duocSua = true;", 1)], r'✗ V1c '),
  ('VS-LUAT-VAI-HAI-CHO', [(U, "...theoVai(quyenKho.LUON, key, 'luon')", "...(key === 'kho_xuat_khong_duyet' ? { luon: ['manager', 'staff'] } : {})", 1)], r'✗ V1d '),
  # ── vòng sửa 2 (soát độc lập vòng 2) ──
  ('BV-NGUONG-DON-VI-HIEN', [(G, "${soChu(Number((v / (Number(r.he_so_doi) || 1)).toPrecision(12)))} ${r.don_vi_hien || r.don_vi_luu}", "${soChu(v)} ${r.don_vi_luu}", 1)], r'✗ V2a '),
  ('VS-XOA-DUOC-DEM', [(G, "(${NCC_CHUA_DUNG('c.id')}) AS xoa_duoc", "((SELECT COUNT(*) FROM kho_nguyen_lieu l WHERE l.nha_cung_cap_id = c.id) = 0 AND (SELECT COUNT(*) FROM kho_lo o JOIN kho_phieu p ON p.id = o.phieu_id WHERE p.nha_cung_cap_id = c.id AND p.trang_thai <> 'huy') = 0) AS xoa_duoc", 1)], r'✗ V2c '),
  # ── vòng sửa 4 (soát vòng 3, LUAT §6.5) ──
  ('VS-DA-DOI-GON', [(CH, "export const daDoiChu = (go, tho) => String(go ?? '') !== String(tho ?? '');", "export const daDoiChu = (go, tho) => String(go ?? '').trim() !== String(tho ?? '');", 1)], r'✗ V4a '),
  ('BV-DA-DOI-THE', [(TN, "if (daDoiChu(f.ten, n.ten)) them('ten',", "if (f.ten.trim() !== n.ten) them('ten',", 1)], r'✗ V4b '),
  ('BV-TON-NGUONG-HIEN', [(TK, "dưới tối thiểu ${so(n.ton_toi_thieu / (n.he_so_doi || 1))} ${n.don_vi_hien || n.don_vi_luu}", "dưới tối thiểu ${so(n.ton_toi_thieu)}", 1)], r'✗ V4c '),
  ('VS-MA-CHINH-TAY', [(D, "code: 'KHONG_CO_QUYEN' }] };\n  return kiemKe.chinhTay(", "code: 'CHI_CHU_QUAN' }] };\n  return kiemKe.chinhTay(", 1)], r'✗ S20a '),
]


def ban_sao(thay):
  """Chép server/ + client/src/ ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_khosualoat1_')
  shutil.copytree(os.path.join(GOC, 'server'), os.path.join(tmp, 'server'), ignore=shutil.ignore_patterns('node_modules'))
  shutil.copytree(os.path.join(GOC, 'client', 'src'), os.path.join(tmp, 'client', 'src'))
  os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules'))
  os.symlink(os.path.join(GOC, 'client', 'node_modules'), os.path.join(tmp, 'client', 'node_modules'))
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


def chay(ten, thay, mau, bai=BAI):
  tmp, loi = ban_sao(thay)
  try:
    if loi:
      return ten, 'HỎNG', loi
    r = subprocess.run(lenh(tmp, bai), cwd=GOC, capture_output=True, text=True, timeout=300)
    ra = sach((r.stdout or '') + (r.stderr or ''))
    hong = [l.strip() for l in ra.splitlines() if '✗' in l]
    if r.returncode == 2 or 'Bài thử sập' in ra:
      return ten, 'LẠC', 'bài sập: ' + (hong[-1] if hong else ra.strip().splitlines()[-1][:160] if ra.strip() else '')
    if r.returncode == 0:
      return ten, 'SỐNG', 'bài xanh trọn'
    khop = [l for l in hong if re.search(mau, l)]
    return (ten, 'BẮT', khop[0][:140]) if khop else (ten, 'LẠC', f'đỏ nhưng không khớp {mau}: ' + ' | '.join(h[:60] for h in hong[:3]))
  except subprocess.TimeoutExpired:
    return ten, 'LẠC', 'quá hạn 300 s'
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


def doi_chung(bai=BAI):
  tmp, _ = ban_sao([])
  try:
    r = subprocess.run(lenh(tmp, bai), cwd=GOC, capture_output=True, text=True, timeout=300)
    ra = sach((r.stdout or '') + (r.stderr or ''))
    m = re.findall(r'(\d+) đạt · (\d+) hỏng', ra)
    return r.returncode == 0 and bool(m) and m[-1][1] == '0', (' · '.join(m[-1]) if m else ra[-200:])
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
  tmp = tempfile.mkdtemp(prefix='dotbien_khosualoat1_cay_')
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
    for l in dong[:8]: print('   ' + l[:200])
    if len(dong) > 8: print(f'   … (+{len(dong) - 8} dòng)')
    tong = [l.strip() for l in ra.splitlines() if 'đạt ·' in l]
    print('   TỔNG: ' + (tong[-1] if tong else 'không có dòng tổng'))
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
  for bai in sorted({(d[3] if len(d) > 3 else BAI) for d in ds}):
    ok, dong = doi_chung(bai)
    print(f'ĐỐI CHỨNG {bai} (bản chưa đột biến): {"XANH" if ok else "ĐỎ"} · {dong}')
    if not ok:
      sys.exit('đối chứng đỏ — không chạy đột biến (K3)')
  with ThreadPoolExecutor(max_workers=4) as ex:
    kq = list(ex.map(lambda d: chay(*d), ds))
  for ten, tt, ghi in kq: print(f'{tt:5} {ten} — {ghi}')
  dem = {t: sum(1 for _, x, _ in kq if x == t) for t in ('BẮT', 'SỐNG', 'HỎNG', 'LẠC')}
  print(f"TỔNG: {len(kq)} đột biến · BẮT {dem['BẮT']} · SỐNG {dem['SỐNG']} · HỎNG {dem['HỎNG']} · LẠC {dem['LẠC']}")
  sys.exit(0 if dem['BẮT'] == len(kq) else 1)
