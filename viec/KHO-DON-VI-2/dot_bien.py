#!/usr/bin/env python3
"""KHO-DON-VI-2 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/KHO-DON-VI-2/dot_bien.py [tên...]             (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/KHO-DON-VI-2/dot_bien.py --liet-ke             (chỉ in danh sách)
    python3 viec/KHO-DON-VI-2/dot_bien.py --cay-goc <sha>       (bằng chứng ĐỎ như cổng A11: cả cây commit sha + bài thử hiện tại; --bai <file> chỉ một bài)
    python3 viec/KHO-DON-VI-2/dot_bien.py --so-ca <sha>         (in "SỐ CA <bài>: <N>" của mọi bài đổi, chạy trên cây hiện tại)

Máy chạy chép NGUYÊN từ viec/KHO-SUA-LOAT-2/dot_bien.py: chép server/ và client/src/ ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink),
thay chuỗi (mỗi chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy `node cong_cu/thu_KHODONVI2.js --may-chu <bản sao>/server`.
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG. Không đụng server/ thật, data/, Turso.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
BAI = 'cong_cu/thu_KHODONVI2.js'
S, O = 'client/src/utils/soLuong.js', 'client/src/components/OSoLuong.jsx'
CH, SL, KN = 'client/src/pages/Kho/chung.js', 'client/src/pages/Kho/SuaLoat.jsx', 'client/src/pages/Kho/KhoiNhapLo.jsx'
CT, KK, DM, KC = 'client/src/pages/Kho/ChinhTonTay.jsx', 'client/src/pages/Kho/KiemKe.jsx', 'client/src/pages/Kho/DinhMuc.jsx', 'client/src/pages/Kho/KhoiCongThuc.jsx'
NH, PS = 'client/src/pages/Kho/NhanHang.jsx', 'client/src/pages/Kho/PhatSinh.jsx'
T, GN, NC, BK = 'server/kho/tinh.js', 'server/kho/ghiNguyenLieu.js', 'server/nang_cap/065_don_vi_hien.js', 'server/routes/backup.js'

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── B1 · docSoLuong: từng nhánh dấu ──
  ('BV-PHAY', [(S, "  if (phay.length === 2) return", "  if (phay.length === 2) return NaN; if (0) return", 1)], r'✗ B1-02 '),
  ('VS-PHAY-NGHIN', [(S, "(/^\\d+$/.test(phay[0]) || NGHIN.test(phay[0]))", "/^\\d+$/.test(phay[0])", 1)], r'✗ B1-09 '),
  ('BV-NGHIN', [(S, "  if (NGHIN.test(p)) return Number(p.replace(/\\./g, ''));\n", "", 1)], r'✗ B1-08 '),
  ('VS-NGHIN-0', [(S, "const NGHIN = /^[1-9]\\d{0,2}", "const NGHIN = /^\\d{1,3}", 1)], r'✗ B1-23 '),
  ('VS-CHAM-LE', [(S, "return /^\\d+(\\.\\d+)?$/.test(p)", "return /^\\d+$/.test(p)", 1)], r'✗ B1-10 '),
  ('BV-AM', [(S, "  if (s.startsWith('-')) return { loi: 'Không nhận số âm' };\n", "", 1)], r'✗ B1-20b '),
  ('BV-DON-VI-GO', [(S, "const he = dvGo ? heSo(nl, dvGo)", "const he = false ? heSo(nl, dvGo)", 1)], r'✗ B1-01 '),
  ('VS-SAI-LOAI', [(S, "return a && b && a[0] === b[0] ?", "return a && b ?", 1)], r'✗ B1-18 '),
  ('BV-BI-DANH', [(S, "const BI_DANH = { l: 'lít', ", "const BI_DANH = { ", 1)], r'✗ B1-05 '),
  ('VS-CHU-HOA', [(S, "const s = String(d ?? '').normalize('NFC').trim().toLocaleLowerCase('vi');", "const s = String(d ?? '').normalize('NFC').trim();", 1)], r'✗ B1-16 '),
  ('VS-CHIP-THANG', [(S, "const he = dvGo ? heSo(nl, dvGo) : macDinh", "const he = macDinh ? heSo(nl, macDinh) : dvGo ? heSo(nl, dvGo) : macDinh", 1)], r'✗ B1-42 '),
  ('VS-SO-VIET-CAT', [(S, "maximumFractionDigits: 10", "maximumFractionDigits: 3", 1)], r'✗ B4b '),
  # ── D1 · rời ô hiện lại ──
  ('BV-ROI-O', [(O, "onBlur={() => { const t = hienLai(value, nl, macDinh); if (t !== value) onChange(t, k); }}", "onBlur={() => {}}", 1)], r'✗ D1c '),
  ('VS-ROI-O-CHIP', [(S, "macDinh ? soViet(k.so) :", "false ? soViet(k.so) :", 1)], r'✗ D1a '),
  ('BV-XEM-TRUOC', [(O, ": xemTruoc && k.so_hien != null &&", ": false &&", 1)], r'✗ B2a '),
  # ── B2 / B3 / B4 · màn ──
  ('BV-KHOA-SUA-LOAT', [(SL, "disabled={!coDoi || soLoi > 0}", "disabled={!coDoi}", 1)], r'✗ B2c-3 '),
  ('VS-SO-LOI-TON', [(SL, "+ (duocTon ? Object.entries(tonGo)", "+ (false ? Object.entries(tonGo)", 1)], r'✗ B2c-2 '),
  ('BV-O-HIEN', [(SL, "c.loai === 'luong' ? oHien(Number(n[c.k]) / heSo(n), n) :", "c.loai === 'luong' ? soGon(Number(n[c.k]) / heSo(n)) :", 1)], r'✗ B4a '),
  ('BV-XEM-LAI-HIEN', [(SL, "moi: oHien(d.moi, d.n) }", "moi: `${Number(d.go)} ${dvCua(d.n)}` }", 1)], r'✗ D2b '),
  ('BV-CHIP-NHAP', [(KN, "const dv = chipTheoGo(kq, f.dv);", "const dv = f.dv;", 1)], r'✗ B3e '),
  ('BV-DONG-NHAP', [(KN, "return { so: k.so, don_vi: k.don_vi,", "return { so: f.so, don_vi: f.dv,", 1)], r'✗ B3i-2 '),
  ('BV-DONG-SO', [(CH, "? { so: k.so, don_vi: k.don_vi } :", "? { so: x, don_vi: dv } :", 1)], r'✗ B3d-5 '),
  ('BV-OCUA-VIET', [(CH, "so: oHien(soGon(d.luong_hien), d) }", "so: soGon(d.luong_hien) }", 1)], r'✗ B4c '),
  ('BV-CHIP-CHINH-TON', [(CT, "if (t.don_vi_chon?.length) setDv(chipTheoGo(kq, dv));", "", 1)], r'✗ B3g-4 '),
  ('BV-KHOA-KIEM-KE', [(KK, "|| soLoi > 0 ||", "||", 1)], r'✗ B3f-1 '),
  ('BV-DINH-MUC', [(DM, "so_luong: docPhan(nhap[m.san_pham_id][t]).so }", "so_luong: Number(nhap[m.san_pham_id][t]) }", 1)], r'✗ B3h '),
  ('BV-KHOA-DINH-MUC', [(DM, "disabled={dang || O.some((t) => !!docPhan(nhap[m.san_pham_id]?.[t]).loi)}", "disabled={dang}", 1)], r'✗ B3h-2 '),
  ('BV-LOI-CONG-THUC', [('client/src/pages/Kho/chung.js', "export const coLoiCongThuc = (dong, nlTheo) => dong.some(", "export const coLoiCongThuc = (dong, nlTheo) => false && dong.some(", 1)], r'✗ B3c-2 '),
  # ── A · máy chủ ──
  ('BV-TAO-CHIP', [(GN, "nha_cung_cap_id: b.nha_cung_cap_id, ...dv }", "nha_cung_cap_id: b.nha_cung_cap_id }", 1)], r'✗ A3c '),
  ('BV-THAN-CU-HIEN-CHUAN', [(GN, ", ...(tinh.hienChuan(b) || {}) };", " };", 1)], r'✗ A3a '),
  ('VS-TAO-MAC-DINH', [(GN, "b.don_vi !== undefined ? b.don_vi : b.don_vi_luu);", "b.don_vi !== undefined ? b.don_vi : b.don_vi_luu || 'kg');", 1)], r'✗ A3b '),
  ('BV-065', [(NC, "  for (const { r, moi } of doi) await tx.run(", "  for (const { r, moi } of []) await tx.run(", 1)], r'✗ A2a '),
  ('VS-065-LIT', [(T, "if (!['kg', 'lít'].includes(luu)", "if (!['kg'].includes(luu)", 1)], r'✗ (A2a|A3d) '),
  ('VS-065-HIEN-KHAC', [(T, " && chuanDonVi(r.don_vi_hien) !== luu)) return null;", ")) return null;", 1)], r'✗ (A2a|A2f|A2g|A3d) '),
  ('VS-065-MOI-DONG', [(T, " || (r.don_vi_hien != null && String(r.don_vi_hien).trim() !== '' && chuanDonVi(r.don_vi_hien) !== luu)) return null;", ") return null;", 1)], r'✗ (A2f|A2g) '),
  ('BV-065-SAO-LUU', [(NC, "  if (doi.length) await tx.run('CREATE TABLE IF NOT EXISTS _sao_luu_065_kho_nguyen_lieu AS SELECT * FROM kho_nguyen_lieu');\n", "", 1)], r'✗ A2d '),
  ('BV-065-BAO', [(NC, "  if (luuNho.length) console.warn(", "  if (0) console.warn(", 1)], r'✗ A2f '),
  ('VS-HE-MOT', [(T, " || Number(r.he_so_doi ?? 1) !== 1", "", 1)], r'✗ A2h '),
  ('BV-MOC-065', [(BK, "if (trangNL && (!ngaySao || !moc065 || ngaySao < moc065)) {", "if (trangNL) {", 1)], r'✗ A3f '),
  # ── vòng sửa 1 (soát độc lập) ──
  ('BV-NHAN-DONG-MOI', [(NH, "nhan: datHien == null ? '' : soViet(datHien),", "nhan: datHien == null ? '' : String(datHien),", 1)], r'✗ N0 '),
  ('BV-NHAN-DU', [(NH, "nhan: soViet(d.dat), dv:", "nhan: String(d.dat), dv:", 1)], r'✗ N1 '),
  ('BV-NHAN-HOP-LE', [(NH, "gui.every((d) => nhanHien(d) > 0);", "gui.every((d) => Number(d.nhan) > 0 && nhanHien(d) > 0);", 1)], r'✗ N2 '),
  ('BV-PHAT-SINH-O', [(PS, "<OSoLuong value={chon[k] ?? ''}", "<input type=\"number\" value={chon[k]} /><OSoLuong value={chon[k] ?? ''}", 1)], r'✗ N3 '),
  ('BV-HIEN-LUONG', [(CH, "export const hienLuong = (x, dv) => `${so(x)} ${dv || ''}`.trim();", "export const hienLuong = (x, dv) => (dv === 'g' && Number(x) >= 1000 ? `${so(Number(x) / 1000)} kg` : `${so(x)} ${dv || ''}`.trim());", 1)], r'✗ A1c '),
  ('BV-065-HE', [(NC, "don_vi_hien, he_so_doi FROM kho_nguyen_lieu", "don_vi_hien FROM kho_nguyen_lieu", 1)], r'✗ A2i '),
  ('BV-THAN-CU-G', [(GN, ": { ...b, don_vi_hien: b.don_vi_hien || b.don_vi_luu, ...(tinh.hienChuan(b) || {}) };", ": { ...b, ...dv };", 1)], r'✗ A3g '),
  ('VS-THAN-CU-HIEN', [(GN, "don_vi_hien: b.don_vi_hien || b.don_vi_luu, ", "", 1)], r'✗ A3c-2 '),
  # ── vòng sửa 2 ──
  ('BV-NHAN-HIEN', [(NH, "don_vi_hien: n.don_vi_hien, ", "", 1)], r'✗ N4a '),
  ('BV-GHI-CHU-NHAN', [(NH, '      <p className="kho-ghi-chu-so">{ghiChuSo(dong.some((d) => d.don_vi_chon?.length))}</p>\n', "", 1)], r'✗ N4b '),
  ('BV-GHI-CHU-PS', [(PS, '          <p className="kho-ghi-chu-so">{ghiChuSo(daChon.some((k) => theoKhoa.get(k).don_vi_chon?.length))}</p>\n', "", 1)], r'✗ P0 '),
  # ── dòng nhắc theo có / không ô đơn vị (chủ quán duyệt 06.12) ──
  ('VS-GHI-CHU-DAO', [(S, "${coO ? 'theo ô đơn vị bên cạnh' : 'gam (ml với chất lỏng)'}", "${coO ? 'gam (ml với chất lỏng)' : 'theo ô đơn vị bên cạnh'}", 1)], r'✗ B2-ghi-chu '),
  ('VS-GHI-CHU-MAC-DINH', [(S, "export const ghiChuSo = (coO = false) =>", "export const ghiChuSo = (coO = true) =>", 1)], r'✗ B2-ghi-chu '),
  ('BV-GHI-CHU-O-NHAP', [(KN, "{ghiChuSo(true)}", "{ghiChuSo(false)}", 1)], r'✗ B2e ghi chú cố định ở khối nhập'),
  ('BV-GHI-CHU-O-CHINH-TON', [(CT, "{ghiChuSo(!!t.don_vi_chon?.length)}", "{ghiChuSo()}", 1)], r'✗ B2e ghi chú cố định ở khối chỉnh tồn'),
  ('BV-GHI-CHU-O-KIEM-KE', [(KK, "{ghiChuSo(dl.dong.some((d) => d.don_vi_chon?.length))}", "{ghiChuSo()}", 1)], r'✗ B2e ghi chú cố định ở màn kiểm kê'),
  ('BV-GHI-CHU-O-NHAN', [(NH, "{ghiChuSo(dong.some((d) => d.don_vi_chon?.length))}", "{ghiChuSo()}", 1)], r'✗ N4b '),
  ('BV-GHI-CHU-O-PS', [(PS, "{ghiChuSo(daChon.some((k) => theoKhoa.get(k).don_vi_chon?.length))}", "{ghiChuSo()}", 1)], r'✗ P0 '),
  ('VS-GHI-CHU-BANG', [(SL, "{ghiChuSo(false)}", "{ghiChuSo(true)}", 1)], r'✗ B2d '),
  ('VS-GHI-CHU-CONG-THUC', [(KC, "{ghiChuSo(false)}", "{ghiChuSo(true)}", 1)], r'✗ B3c-3 '),
  ('BV-PS-XAC-NHAN', [(PS, "{soViet(daDoc(k).so)}", "{so(chon[k])}", 1)], r'✗ P1 '),
  ('BV-BK-CATCH', [(BK, "(await query('SELECT luc FROM pos_nang_cap WHERE so = 65'))[0]?.luc", "(await query('SELECT luc FROM pos_nang_cap WHERE so = 65').catch(() => []))[0]?.luc", 1)], r'✗ A3h '),
  ('BV-KHOI-PHUC', [(BK, "      for (const d of trangNL.dong) Object.assign(d, hienChuan(d) || {});\n", "", 1)], r'✗ A3d '),
  ('BV-KHOI-PHUC-COT', [(BK, "if (!trangNL.cot.includes(c)) { trangNL.cot.push(c);", "if (0) { trangNL.cot.push(c);", 1)], r'✗ A3e '),
]


def ban_sao(thay):
  """Chép server/ + client/src/ ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_khodonvi2_')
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
  tmp = tempfile.mkdtemp(prefix='dotbien_khodonvi2_cay_')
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
