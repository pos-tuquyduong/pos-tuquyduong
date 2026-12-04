#!/usr/bin/env python3
"""HUONG-DAN-PHA-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/HUONG-DAN-PHA-1/dot_bien.py [tên...]             (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/HUONG-DAN-PHA-1/dot_bien.py --liet-ke             (chỉ in danh sách)
    python3 viec/HUONG-DAN-PHA-1/dot_bien.py --cay-goc <sha>       (bằng chứng ĐỎ như cổng A11: cả cây commit sha + bài thử hiện tại; --bai <file> chỉ một bài)
    python3 viec/HUONG-DAN-PHA-1/dot_bien.py --so-ca <sha>         (in "SỐ CA <bài>: <N>" của mọi bài đổi, chạy trên cây hiện tại)

Khuôn viec/KHO-SUA-LOAT-2/dot_bien.py: chép server/ và client/src/ ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink), thay chuỗi (mỗi chuỗi phải
khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy `node cong_cu/thu_HUONGDANPHA1.js --may-chu <bản sao>/server`.
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG. Không đụng server/ thật, data/, Turso.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
BAI = 'cong_cu/thu_HUONGDANPHA1.js'
CP, MO, DG, DL, MG = 'server/kho/cachPha.js', 'server/kho/mon.js', 'server/kho/duong.js', 'server/kho/duLieu.js', 'server/nang_cap/064_cach_pha.js'
CPJ, KC = 'client/src/components/CachPha.jsx', 'client/src/pages/Kho/KhoiCachPha.jsx'
UC, BM = 'client/src/components/useCachPha.js', 'client/src/pages/BanHang/BanHangMoi.jsx'
CH, SP = 'client/src/pages/Kho/chung.js', 'client/src/pages/Kho/SanPham.jsx'
KH, DA, PC = 'client/src/pages/BanHang/KhungChonMon.jsx', 'client/src/pages/DonApp.jsx', 'client/src/pages/Kho/PhaChe.jsx'

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── Máy chủ · kiểm (cachPha.kiem) ──
  ('BV-KIEM-MANG', [(CP, "!Array.isArray(v) || v.some", "v.some", 1)], r'✗ A1l '),
  ('VS-KIEM-PHAN-TU', [(CP, "v.some((s) => typeof s !== 'string')", "false", 1)], r'✗ A1l '),
  ('VS-BO-TRIM', [(CP, "v.map((s) => s.trim()).filter(Boolean)", "v.filter(Boolean)", 1)], r'✗ A1[ef] '),
  ('VS-GIU-DONG-TRONG', [(CP, "v.map((s) => s.trim()).filter(Boolean)", "v.map((s) => s.trim())", 1)], r'✗ A1f '),
  ('VS-NHIEU-NOI-LONG', [(CP, "buoc.length > BUOC_TOI_DA)", "buoc.length > BUOC_TOI_DA + 1)", 1)], r'✗ A1i '),
  ('VS-NHIEU-SIET-CHAT', [(CP, "buoc.length > BUOC_TOI_DA)", "buoc.length >= BUOC_TOI_DA)", 1)], r'✗ A1h '),
  ('VS-DAI-NOI-LONG', [(CP, "[...s].length > DAI_TOI_DA)", "[...s].length > DAI_TOI_DA + 1)", 1)], r'✗ A1k '),
  ('VS-DAI-SIET-CHAT', [(CP, "[...s].length > DAI_TOI_DA)", "[...s].length >= DAI_TOI_DA)", 1)], r'✗ A1j '),
  ('VS-DAI-DEM-BYTE', [(CP, "[...s].length > DAI_TOI_DA)", "Buffer.byteLength(s) > DAI_TOI_DA)", 1)], r'✗ A1j '),
  ('VS-GIOI-HAN-5', [(CP, "const BUOC_TOI_DA = 20;", "const BUOC_TOI_DA = 5;", 1)], r'✗ A1[hc] '),
  # ── Máy chủ · nối vào lưu món ──
  ('BV-KIEM-TRONG-LUU', [(MO, "    const c = cachPha.kiem(b.cach_pha);\n    if (c.loi) return c;\n    p.cachPha = c.buoc;", "    p.cachPha = Array.isArray(b.cach_pha) ? b.cach_pha : [];", 1)], r'✗ A1[le] '),
  ('VS-BO-LOI-KIEM', [(MO, "    if (c.loi) return c;\n    p.cachPha = c.buoc;", "    p.cachPha = c.buoc || [];", 1)], r'✗ A1[ilm] '),
  ('BV-GHI-CACH-PHA', [(MO, "  if (p.cachPha) await cachPha.ghi(tx, id, p.cachPha, { nguoi, luc: getNow() });\n", "", 1)], r'✗ A1b '),
  ('VS-GHI-CHI-KHI-CT', [(MO, "if (p.cachPha) await cachPha.ghi(", "if (p.cachPha && p.ct) await cachPha.ghi(", 1)], r'✗ A1[ev] '),
  ('VS-CACH-PHA-CHI-CHU', [(MO, "const PHAN_CONG_THUC = ['kieu',", "const PHAN_CONG_THUC = ['cach_pha', 'kieu',", 1)], r'✗ A1n '),
  ('VS-KHONG-LUON-NGUOI', [(DG, "p, req.user.username))", "p))", 1)], r'✗ A1x '),
  ('VS-QUYEN-XEM-QUAN-LY', [(DG, "router.get('/cach-pha', NHAN_VIEN,", "router.get('/cach-pha', QUAN_LY,", 1)], r'✗ A2a '),
  ('BV-ROUTE-XEM', [(DG, "router.get('/cach-pha', NHAN_VIEN, doc(() => cachPha.docTatCa(csdl)));", "", 1)], r'✗ A2a '),
  # ── Máy chủ · ghi + nhật ký ──
  ('BV-NHAT-KY', [(CP, "const { ghiNhatKy, maLuotMoi } = require('./ghiNguyenLieu');", "const ghiNhatKy = async () => {}; const maLuotMoi = () => '';", 1)], r'✗ A1x '),
  ('VS-NHAT-KY-LUON', [(CP, "  if (JSON.stringify(cu) === JSON.stringify(buoc)) return;\n", "", 1)], r'✗ A1y '),
  ('BV-TAO-DONG', [(CP, "INSERT INTO kho_san_pham (pos_product_id, kieu, sua_luc) VALUES (?, 'chua_dinh_luong', ?) ON CONFLICT(pos_product_id) DO NOTHING", "SELECT ?, ?", 1)], r'✗ A1v '),
  ('VS-GHI-DE-KIEU', [(CP, "ON CONFLICT(pos_product_id) DO NOTHING", "ON CONFLICT(pos_product_id) DO UPDATE SET kieu = excluded.kieu", 1)], r'✗ A1r '),
  # ── Máy chủ · đọc ──
  ('VS-DOC-HONG', [(CP, "  } catch { return []; }", "  } catch (e) { throw e; }", 1)], r'✗ A1w '),
  ('VS-DOC-KHONG-LOC', [(CP, "ds.filter((s) => typeof s === 'string' && s.trim())", "ds", 1)], r'✗ A1w2 '),
  ('VS-KHONG-DOI-DON-VI', [(CP, "luong: so(doiDonVi(d.luong, d.he_so_doi || 1))", "luong: so(d.luong)", 1)], r'✗ A2[cd] '),
  ('VS-LOC-TAT-BAN', [(CP, "WHERE s.cach_pha IS NOT NULL AND p.is_active = 1 ORDER BY", "WHERE s.cach_pha IS NOT NULL ORDER BY", 1)], r'✗ A2f '),
  ('VS-BO-DONG-CONG-THUC', [(CP, "dong: dong.filter((d) => Number(d.san_pham_id) === Number(m.id))", "dong: dong.filter(() => false)", 1)], r'✗ A2c '),
  ('BV-COT-SAN-PHAM', [(DL, "s.me_ghi, s.cach_pha, p.unit,", "s.me_ghi, p.unit,", 1), (DL, "cach_pha: cachPha.docBuoc(p.cach_pha),", "", 1)], r'✗ A1b '),
  ('VS-SAN-PHAM-THO', [(DL, "cach_pha: cachPha.docBuoc(p.cach_pha),", "cach_pha: p.cach_pha,", 1)], r'✗ A1b '),
  ('BV-GIOI-HAN-TRA', [(DL, "    gioi_han_cach_pha: cachPha.GIOI_HAN,", "", 1)], r'✗ A1c '),
  ('BV-BUOC-064', [(MG, "  await themCot('kho_san_pham', 'cach_pha TEXT');", "", 1)], r'✗ A4a '),
  ('VS-BUOC-064-THO', [(MG, "  await themCot('kho_san_pham', 'cach_pha TEXT');", "  await tx.run('ALTER TABLE kho_san_pham ADD COLUMN cach_pha TEXT');", 1)], r'✗ A4c '),
  # ── Màn · sửa món ──
  ('BV-O-CACH-PHA', [(CH, "    cach_pha: (sp?.cach_pha || []).join('\\n'),", "", 1)], r'✗ A1z1 '),
  ('BV-TACH-DONG', [(CH, ".split('\\n').map((s) => s.trim()).filter(Boolean);", ".split('\\n');", 1)], r'✗ A1z3 '),
  ('VS-GUI-LUON', [(SP, "if (khac('cach_pha')) b.cach_pha = buocCuaO(f.cach_pha);", "b.cach_pha = buocCuaO(f.cach_pha);", 1)], r'✗ A1z6 '),
  ('VS-O-TRONG-KHOI-CHU', [(SP, "if (khac('cach_pha')) b.cach_pha = buocCuaO(f.cach_pha);", "if (chuQuan && khac('cach_pha')) b.cach_pha = buocCuaO(f.cach_pha);", 1)], r'✗ A1z6 '),
  ('BV-VE-O-CACH-PHA', [(SP, "      <KhoiCachPha f={f} doi={doi} gioiHan={dl.gioi_han_cach_pha} />\n", "", 1)], r'✗ A1z6 '),
  ('VS-DEM-BUOC', [(KC, "const quaNhieu = toiDa != null && buoc.length > toiDa;", "const quaNhieu = toiDa != null && buoc.length >= toiDa;", 1)], r'✗ A1z5 '),
  ('BV-TEXTAREA', [(KC, "<textarea className=\"input\"", "<input className=\"input\"", 1)], r'✗ A1z4 '),
  # ── Màn · nút xem nhanh (phần vẽ + hộp) ──
  ('BV-NUT-AN', [(CPJ, "  if (!mon?.buoc?.length) return null;\n", "", 1)], r'✗ A2g '),
  ('VS-NUT-DAO', [(CPJ, "if (!mon?.buoc?.length) return null;", "if (mon?.buoc?.length) return null;", 1)], r'✗ A2[gh] '),
  ('VS-NUT-BUOC-RONG', [(CPJ, "if (!mon?.buoc?.length) return null;", "if (!mon) return null;", 1)], r'✗ A2g '),
  ('VS-HOP-KHONG-DANH-SO', [(CPJ, "<ol style=", "<ul style=", 1), (CPJ, "</ol>", "</ul>", 1)], r'✗ A2i '),
  ('BV-HOP-NGUYEN-LIEU', [(CPJ, "{mon.dong?.length > 0 && (", "{false && (", 1)], r'✗ A2j '),
  ('VS-HOP-RONG-HIEN-TIEU-DE', [(CPJ, "{mon.dong?.length > 0 && (", "{true && (", 1)], r'✗ A2k '),
  ('BV-BAM-NUT-MO', [(CPJ, "setMo(true); }}", "setMo(false); }}", 1)], r'✗ A2u '),
  ('BV-NUT-CHAN-LAN', [(CPJ, "e.stopPropagation(); setMo(true);", "setMo(true);", 1)], r'✗ A2u '),
  ('BV-NEN-CHAN-LAN', [(CPJ, "onClick={(e) => { chan(e); dong(); }}", "onClick={() => { dong(); }}", 1)], r'✗ A2x '),
  ('BV-NEN-KHONG-DONG', [(CPJ, "onClick={(e) => { chan(e); dong(); }}", "onClick={(e) => { chan(e); }}", 1)], r'✗ A2x '),
  ('BV-KHUNG-CHAN', [(CPJ, "style={{ maxWidth: 440 }} onClick={chan}>", "style={{ maxWidth: 440 }}>", 1)], r'✗ A2w '),
  ('BV-ARIA-MODAL', [(CPJ, ' aria-modal="true"', "", 1)], r'✗ A2y '),
  ('BV-NUT-DONG-HOP', [(CPJ, "dong={() => setMo(false)}", "dong={() => {}}", 1)], r'✗ A2v '),
  # ── Hook tải (useCachPha.js) ──
  ('VS-HOOK-DEPS-BO', [(UC, "}, []);", "});", 1)], r'✗ A2(s|z2) '),
  ('BV-HOOK-CON', [(UC, "if (con) setDs(r.mon || []);", "setDs(r.mon || []);", 1)], r'✗ A2z3 '),
  ('BV-HOOK-DON-DEP', [(UC, "return () => { con = false; };", "", 1)], r'✗ A2z3 '),
  ('BV-IMPORT-MAN-CHA', [(BM, "import { useCachPha } from '../../components/useCachPha';", "", 1)], r'✗ A2r '),
  ('VS-DON-APP-DANH-SACH-DEN', [(DA, "d.tien_trinh === 'da_tra' || d.tien_trinh === 'dang_lam'", "d.tien_trinh !== 'xong'", 1)], r'✗ A2o '),
  ('BV-TAI-DANH-SACH', [(UC, "if (con) setDs(r.mon || []);", "if (con) setDs([]);", 1)], r'✗ A2[op] '),
  ('VS-TIM-DAU-TIEN', [(UC, "theoId: (id) => ds.find((m) => m.id === Number(id)) || null", "theoId: () => ds[0] || null", 1)], r'✗ A2p '),
  ('VS-TIM-TEN-DAU-TIEN', [(UC, "theoTen: (ten) => ds.find((m) => m.ten === ten) || null", "theoTen: () => ds[0] || null", 1)], r'✗ A2o '),
  # ── Khung chọn món (quầy) + màn cha của nó ──
  ('BV-NUT-QUAY', [(KH, "          <NutCachPha mon={cachPha} />\n", "", 1)], r'✗ A2l '),
  ('VS-KHUNG-TU-TAI', [(KH, "import { NutCachPha } from '../../components/CachPha';", "import { NutCachPha } from '../../components/CachPha'; import { useCachPha } from '../../components/useCachPha';", 1)], r'✗ A2q '),
  ('BV-TAI-O-MAN-CHA', [(BM, "  const cachPha = useCachPha();\n", "  const cachPha = { theoId: () => null };\n", 1)], r'✗ A2r '),
  ('VS-MAN-CHA-SAI-ID', [(BM, "cachPha.theoId(khung.sp.id)", "cachPha.theoId(0)", 1)], r'✗ A2r '),
  # ── Đơn App + Pha chế ──
  ('BV-NUT-DON-APP', [(DA, " <NutCachPha mon={dangCho ? cachPha.theoTen(m.ten) : null} />", "", 1)], r'✗ A2o '),
  ('VS-NUT-DON-APP-SAI-TEN', [(DA, "cachPha.theoTen(m.ten)", "cachPha.theoTen('')", 1)], r'✗ A2o '),
  ('VS-DON-APP-MOI-DON', [(DA, "dangCho ? cachPha.theoTen(m.ten) : null", "cachPha.theoTen(m.ten)", 1)], r'✗ A2o '),
  ('VS-DON-APP-CHI-DA-TRA', [(DA, "d.tien_trinh === 'da_tra' || d.tien_trinh === 'dang_lam'", "d.tien_trinh === 'da_tra'", 1)], r'✗ A2o '),
  ('VS-DON-APP-NUOT-LOI-BO', [(UC, ".catch(() => {});", ";", 1)], r'✗ A2n '),
  ('BV-NUT-PHA-CHE', [(PC, "              <NutCachPha mon={cachPha.theoId(m.san_pham_id)} />\n", "", 1)], r'✗ A2p '),
  ('VS-NUT-PHA-CHE-SAI-ID', [(PC, "cachPha.theoId(m.san_pham_id)", "cachPha.theoId(0)", 1)], r'✗ A2p '),
]

def ban_sao(thay):
  """Chép server/ + client/src/ ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_huongdanpha1_')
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
  tmp = tempfile.mkdtemp(prefix='dotbien_huongdanpha1_cay_')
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
