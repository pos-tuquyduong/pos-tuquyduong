#!/usr/bin/env python3
"""CHUONG-KEO-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/CHUONG-KEO-1/dot_bien.py [tên...]          (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/CHUONG-KEO-1/dot_bien.py --liet-ke          (chỉ in danh sách)

Khuôn viec/GIAO-MA-DAU-1/dot_bien.py: chép client/src, client/dist, kiem_tra_truoc_khi_giao.js và bài thử ra thư mục tạm (BẢN CHÉP THẬT — chỉ
client/node_modules nối symlink cho esbuild / react; mọi file bị thay đều kiểm realpath nằm trong thư mục tạm), thay chuỗi (mỗi chuỗi phải khớp ĐÚNG
số lần ghi sẵn — không khớp là HỎNG, K3), chạy bài thử TRONG bản sao. BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt (ca tất định, không
phải ca Chromium D). Bài sập hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG. `DIST_CSS` = file css trong client/dist/assets (tên có mã băm).
"""
import glob, os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
CK, TB, LAY, CSS = 'client/src/components/chuongKeo.js', 'client/src/components/ThongBao.jsx', 'client/src/components/Layout.jsx', 'client/src/index.css'
KT, DIST_CSS = 'kiem_tra_truoc_khi_giao.js', 'DIST_CSS'
BAI = 'cong_cu/thu_CHUONGKEO1.js'
CHEP = ['client/src', 'client/dist']

KEP = "Math.round(Math.min(Math.max(tren, 0), Math.max(cao - CO_NUT, 0)))"
HOP_LE = "v && (v.phia === 'trai' || v.phia === 'phai') && Number.isFinite(v.y) && v.y >= 0 ?"
GHI = "try { globalThis.localStorage.setItem(KHOA_VI_TRI, JSON.stringify(vt)); } catch { /* đầy / chế độ riêng tư: vẫn kéo được, chỉ không nhớ */ }"
TAI_THO = "clamp(calc(env(safe-area-inset-top) + 8px), var(--chuong-y)"

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── chuongKeo.js: ngưỡng chạm / kéo ──
  ('VS-nguong-lon-hon', [(CK, "Math.hypot(dx, dy) >= NGUONG_KEO", "Math.hypot(dx, dy) > NGUONG_KEO", 1)], r'✗ P1b '),
  ('VS-nguong-10', [(CK, "export const NGUONG_KEO = 8;", "export const NGUONG_KEO = 10;", 1)], r'✗ P1 '),
  ('VS-co-nut-40', [(CK, "export const CO_NUT = 44;", "export const CO_NUT = 40;", 1)], r'✗ P1 '),
  # ── thaNut: hít mép + kẹp ──
  ('VS-phia-bang-giua', [(CK, "< rong / 2 ?", "<= rong / 2 ?", 1)], r'✗ P2 '),
  ('VS-phia-theo-mep-trai', [(CK, "trai + CO_NUT / 2 < rong", "trai < rong", 1)], r'✗ P2 '),
  ('BV-kep-tren', [(CK, KEP, "Math.round(Math.min(tren, Math.max(cao - CO_NUT, 0)))", 1)], r'✗ P3 '),
  ('BV-kep-duoi', [(CK, KEP, "Math.round(Math.max(tren, 0))", 1)], r'✗ P3 '),
  ('VS-kep-duoi-am', [(CK, KEP, "Math.round(Math.min(Math.max(tren, 0), cao - CO_NUT))", 1)], r'✗ P3b '),
  ('VS-khong-lam-tron', [(CK, KEP, "Math.min(Math.max(tren, 0), Math.max(cao - CO_NUT, 0))", 1)], r'✗ P3 '),
  # ── đọc / ghi vị trí ──
  ('BV-doc-khong-kiem', [(CK, HOP_LE, "v ?", 1)], r'✗ L3 '),
  ('VS-doc-y-am', [(CK, " && v.y >= 0 ?", " ?", 1)], r'✗ L3 '),
  ('VS-doc-y-chuoi', [(CK, "Number.isFinite(v.y)", "!Number.isNaN(Number(v.y))", 1)], r'✗ L3 '),
  ('BV-doc-try', [(CK, "  } catch { return null; }\n}", "  } finally { /* bỏ bắt lỗi */ }\n}", 1)], r'✗ L3 '),
  ('BV-ghi-try', [(CK, GHI, "globalThis.localStorage.setItem(KHOA_VI_TRI, JSON.stringify(vt));", 1)], r'✗ L4 '),
  # ── taoKeo: một lượt chạm ──
  ('VS-keo-khong-dinh', [(CK, "l.keo = l.keo || laKeo(l.dx, l.dy);", "l.keo = laKeo(l.dx, l.dy);", 1)], r'✗ K3b '),
  ('BV-boBam', [(CK, "boBam(e) { const keo = !!l?.keo && e.detail > 0; l = null; return keo; }", "boBam(e) { return false; }", 1)], r'✗ K2 '),
  ('VS-boBam-khong-xoa', [(CK, "boBam(e) { const keo = !!l?.keo && e.detail > 0; l = null; return keo; }", "boBam(e) { return !!l?.keo && e.detail > 0; }", 1)], r'✗ K5 '),
  # vòng sửa 1 (ra-soát: .click() của nút "+n" / phím Enter sau khi kéo bằng ngón tay bị nuốt; data-dang-keo là code chết)
  ('BV-detail', [(CK, " && e.detail > 0;", ";", 1)], r'✗ K10 '),
  ('VS-detail-lon-bang-0', [(CK, "e.detail > 0", "e.detail >= 0", 1)], r'✗ K10 '),
  ('VS-detail-chi-lap-trinh', [(CK, "e.detail > 0", "e.detail > 1", 1)], r'✗ K2 '),
  ('VS-chuot-phai', [(CK, "      if (e.button > 0) return;\n", "", 1)], r'✗ K7 '),
  ('VS-di-sau-tha', [(CK, "    di(e) {\n      if (!l || l.xong) return;", "    di(e) {\n      if (!l) return;", 1)], r'✗ K7 '),
  ('VS-tha-hai-lan', [(CK, "    tha() {\n      if (!l || l.xong) return;", "    tha() {\n      if (!l) return;", 1)], r'✗ K8 '),
  ('VS-tha-cham-cung-ghi', [(CK, "      if (!l.keo) return;\n      doiDangKeo(null);", "      doiDangKeo(null);", 1)], r'✗ K1 '),
  ('VS-khong-theo-tay', [(CK, "if (l.keo) doiDangKeo({ trai: l.trai + l.dx, tren: l.tren + l.dy });", "if (l.keo) doiDangKeo({ trai: l.trai, tren: l.tren });", 1)], r'✗ K3 '),
  # ── nhánh vẽ (ThongBao.jsx + kieuNut) ──
  ('VS-them-dang-keo', [(CK, "if (dangKeo) return { style:", "if (dangKeo) return { 'data-dang-keo': '', style:", 1)], r'✗ P4 '),
  # vòng sửa 2 (ra-soát vòng 2: bỏ setPointerCapture chỉ ca Chromium bắt)
  ('BV-giu-con-tro', [(CK, "      e.currentTarget.setPointerCapture?.(e.pointerId);\n", "", 1)], r'✗ K11 '),
  # vòng sửa 4 (ra-soát vòng 3: đổi đối số ở CHỖ GỌI sống ở cổng; biên y = 0 không có ca) — đưa ĐÚNG các đột biến M1–M4, M7 của người soát vào bộ
  ('VS-goi-kieuNut-null', [(TB, "{...kieuNut(vt, dangKeo)}", "{...kieuNut(vt, null)}", 1)], r'✗ S1c '),
  ('VS-taoKeo-khong-nho', [(TB, "taoKeo(setDangKeo, setVt)", "taoKeo(setDangKeo, () => {})", 1)], r'✗ S1c '),
  ('VS-taoKeo-dao', [(TB, "taoKeo(setDangKeo, setVt)", "taoKeo(setVt, setDangKeo)", 1)], r'✗ S1c '),
  ('VS-rong-thay-cao', [(CK, "globalThis.innerWidth, globalThis.innerHeight", "globalThis.innerWidth, globalThis.innerWidth", 1)], r'✗ K12 '),
  ('VS-y-0-bi-bo', [(CK, " && v.y >= 0 ?", " && v.y > 0 ?", 1)], r'✗ L5 '),
  ('BV-ve-luon-rong', [(CK, "return vt ? { 'data-phia': vt.phia, style: { '--chuong-y': `${vt.y}px` } } : {};", "return {};", 1)], r'✗ V1 '),
  ('BV-khung-khong-gan', [(TB, " {...kieuNut(vt, dangKeo)}>", ">", 1)], r'✗ V1 '),
  ('VS-keoDuoc-mac-dinh-bat', [(TB, "keoDuoc = false }", "keoDuoc = true }", 1)], r'✗ V3 '),
  ('BV-so-khong-phia', [(TB, ' data-phia={vt?.phia}>', '>', 1)], r'✗ V5 '),
  ('BV-onClick-khong-hoi', [(TB, "if (tay?.boBam(e)) return; ", "", 1)], r'✗ S1b '),
  ('VS-onClick-khong-truyen-e', [(TB, "tay?.boBam(e)", "tay?.boBam({ detail: 1 })", 1)], r'✗ S1b '),
  ('BV-pointercancel', [(TB, "onPointerCancel={tay?.tha} ", "", 1)], r'✗ S1b '),
  # ── Layout ──
  ('BV-layout-khong-keo', [(LAY, '<NutChuong lop="chuong-noi" keoDuoc />', '<NutChuong lop="chuong-noi" />', 1)], r'✗ S1 '),
  ('VS-layout-may-tinh-keo', [(LAY, '<NutChuong lop="chuong-trai" />', '<NutChuong lop="chuong-trai" keoDuoc />', 1)], r'✗ S1 '),
  # ── CSS nguồn + bản build + nối bộ kiểm ──
  ('BV-touch-action', [(CSS, " touch-action: none; }", " }", 1)], r'✗ S3 '),
  ('VS-kep-khong-tai-tho', [(CSS, TAI_THO, "clamp(8px, var(--chuong-y)", 2)], r'✗ S3 '),
  ('BV-css-nut-trai', [(CSS, '  .chuong-noi[data-phia="trai"] { right: auto; left: 8px; }\n', '', 1)], r'✗ S3 '),
  ('BV-css-so-trai', [(CSS, '  .chuong-ds[data-phia="trai"] { right: auto; left: 8px; }\n', '', 1)], r'✗ S4 '),
  ('VS-css-ngoai-media', [(CSS, '  .chuong-ds[data-phia="trai"] { right: auto; left: 8px; }\n', '', 1),
    (CSS, '.chuong-noi { display: none; }\n', '.chuong-noi { display: none; }\n.chuong-ds[data-phia="trai"] { right: auto; left: 8px; }\n', 1)], r'✗ S2 '),
  ('BV-dist-cu', [(DIST_CSS, '.chuong-noi[data-phia]{', '.chuong-noi[data-cu]{', 1)], r'✗ S6 '),
  ('BV-kiem-khong-goi', [(KT, "chayBaiThat('cong_cu/thu_CHUONGKEO1.js');", "// chayBaiThat('cong_cu/thu_CHUONGKEO1.js');", 1)], r'✗ S7 '),
]


def ban_sao(thay):
  tmp = tempfile.mkdtemp(prefix='dotbien_ck1_')
  for d in CHEP:
    shutil.copytree(os.path.join(GOC, d), os.path.join(tmp, d), ignore=shutil.ignore_patterns('node_modules'))
  os.makedirs(os.path.join(tmp, 'cong_cu'))
  for f in (BAI, KT):
    shutil.copyfile(os.path.join(GOC, f), os.path.join(tmp, f))
  os.symlink(os.path.join(GOC, 'client', 'node_modules'), os.path.join(tmp, 'client', 'node_modules'))   # chỉ thư viện (esbuild, react)
  for f, goc, moi, n in thay:
    if f == DIST_CSS:
      ds = glob.glob(os.path.join(tmp, 'client', 'dist', 'assets', '*.css'))
      if len(ds) != 1:
        return tmp, f'dist có {len(ds)} file css, cần 1'
      p = ds[0]
    else:
      p = os.path.join(tmp, f)
    if not os.path.realpath(p).startswith(os.path.realpath(tmp) + os.sep):
      return tmp, f'{f}: đích ghi nằm NGOÀI thư mục tạm'   # K5
    s = open(p, encoding='utf-8').read()
    if s.count(goc) != n:
      return tmp, f'{f}: khớp {s.count(goc)} lần, cần {n}'
    open(p, 'w', encoding='utf-8').write(s.replace(goc, moi))
  return tmp, None


def chay_bai(tmp):
  r = subprocess.run(['node', os.path.join(tmp, BAI)], cwd=tmp, capture_output=True, text=True, timeout=180)
  return r.returncode, re.sub(r'\x1b\[[0-9;]*m', '', (r.stdout or '') + (r.stderr or ''))


def chay(ten, thay, mau):
  tmp, loi = ban_sao(thay)
  try:
    if loi:
      return ten, 'HỎNG', loi
    ma, ra = chay_bai(tmp)
    hong = [l.strip() for l in ra.splitlines() if '✗' in l]
    if not re.search(r'\d+ đạt · \d+ hỏng', ra) or 'SẬP:' in ra:
      return ten, 'LẠC', 'bài sập: ' + (ra.strip().splitlines()[-1][:160] if ra.strip() else '')
    if ma == 0:
      return ten, 'SỐNG', 'bài xanh trọn'
    khop = [l for l in hong if re.search(mau, l)]
    return (ten, 'BẮT', khop[0][:140]) if khop else (ten, 'LẠC', f'đỏ nhưng không khớp {mau}: ' + ' | '.join(h[:60] for h in hong[:3]))
  except subprocess.TimeoutExpired:
    return ten, 'LẠC', 'quá hạn 180 s'
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


def doi_chung():
  tmp, _ = ban_sao([])
  try:
    ma, ra = chay_bai(tmp)
    m = re.search(r'(\d+) đạt · (\d+) hỏng', ra)
    return ma == 0 and m is not None and m.group(2) == '0', (m.group(0) if m else ra[-160:])
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


if __name__ == '__main__':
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
  with ThreadPoolExecutor(max_workers=4) as ex:
    kq = list(ex.map(lambda d: chay(*d), ds))
  for ten, tt, ghi in kq: print(f'{tt:5} {ten} — {ghi}')
  dem = {t: sum(1 for _, x, _ in kq if x == t) for t in ('BẮT', 'SỐNG', 'HỎNG', 'LẠC')}
  print(f'TỔNG {len(kq)} đột biến · BẮT {dem["BẮT"]} · SỐNG {dem["SỐNG"]} · HỎNG {dem["HỎNG"]} · LẠC {dem["LẠC"]}')
  sys.exit(0 if dem['BẮT'] == len(kq) else 1)
