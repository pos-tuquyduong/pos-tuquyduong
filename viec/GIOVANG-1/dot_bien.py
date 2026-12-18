#!/usr/bin/env python3
"""GIOVANG-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/GIOVANG-1/dot_bien.py [tên...]           (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/GIOVANG-1/dot_bien.py --liet-ke           (chỉ in danh sách)
    python3 viec/GIOVANG-1/dot_bien.py --goc <sha> [bài]   (bài HIỆN TẠI trên code của commit sha; bài = tên sau thu_, mặc định GIOVANG1)
    python3 viec/GIOVANG-1/dot_bien.py --help

Khuôn viec/GIAM-DOT-1/dot_bien.py: chép server/ + client/src/ + cong_cu/ + HOP_DONG_API_KH.md + viec/GIOVANG-1/ ra thư mục tạm (BẢN CHÉP THẬT —
chỉ node_modules nối symlink), thay chuỗi (mỗi chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy `node <tạm>/cong_cu/thu_GIOVANG1.js`
(bài tự lấy máy chủ ở <tạm>/server, giao diện ở <tạm>/client/src, hợp đồng + thư App ở <tạm>).
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG.
Không đụng server/ thật, data/, Turso.
"""
import io, os, re, shutil, subprocess, sys, tarfile, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
FS, GH, O = 'server/utils/flashState.js', 'server/utils/giaHang.js', 'server/routes/orders.js'
KH, ST, MK = 'server/routes/kh/index.js', 'server/routes/settings.js', 'server/utils/manKhach.js'
LGV, TINH, GVT = 'server/thong_bao/luat/gioVang.js', 'client/src/pages/BanHang/tinh.js', 'client/src/pages/CaiDat/gioVangTinh.js'
TR = 'client/src/pages/ManKhach/TrangRanh.jsx'
GC = 'server/utils/giuCho.js'
SAP = 'const sap = gvKh.bat && !gvKh.f.is_flash_now && gvKh.khung.mo > gvKh.bayGio ?'
CONG = "flashDiscountAmount += (it.unit_price - gv[i]) * it.quantity;"

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── flashState.js: mức từng món, kiểm dạng, vị từ co_giam ──
  ('BV-MUC-RIENG', [(FS, 'const r = rieng.get(khoa) || (percent > 0 ? { pt: percent } : null);', 'const r = percent > 0 ? { pt: percent } : null;', 1)], r'✗ C1 '),
  ('VS-NOI-PT', [(FS, 'm.pt >= 1 && m.pt <= PT_TOI_DA', 'm.pt >= 1 && m.pt <= 100', 1)], r'✗ C2 pt 91 '),
  ('VS-NOI-GIA', [(FS, 'Number.isInteger(m.gia) && m.gia >= 1', 'Number.isInteger(m.gia) && m.gia >= 0', 1)], r'✗ C2 gia 0 '),
  ('BV-TRAN-MUC', [(FS, 'if (chat && ds.length > MUC_TOI_DA) return null;', '', 1)], r'✗ C2c '),
  ('VS-GOC-THU-TU', [(FS, 'ORDER BY is_active ASC, id ASC', 'ORDER BY is_active DESC, id ASC', 1)], r'✗ C1c '),
  ('BV-GOC-KHI-BAT', [(FS, 'const goc = enabled && productKeys.length ?', 'const goc = productKeys.length ?', 1)], r'✗ C1b '),
  ('VS-HAI-KHOA', [(FS, "Array.isArray(m) || Object.keys(m).length !== 1) return null;", 'Array.isArray(m)) return null;', 1)], r'✗ C2 cả pt lẫn gia '),
  ('BV-CO-GIAM', [(FS, 'co_giam: Object.values(monGia).some(dungDuoc),', 'co_giam: percent > 0,', 1)], r'✗ C2[79] '),
  ('VS-CO-GIAM-CO-MUC', [(FS, 'co_giam: Object.values(monGia).some(dungDuoc),', 'co_giam: Object.keys(monGia).length > 0,', 1)], r'✗ C13b '),
  ('VS-PT-THAP-NHAT', [(FS, 'cao_nhat: ds.length ? Math.max(...ds) : 0', 'cao_nhat: ds.length ? Math.min(...ds) : 0', 1)], r'✗ C2[279] '),
  ('VS-DUNG-DUOC-RIENG', [(FS, 'const dungDuoc = (m) => !!m && giaGioVang(m.goc, m) != null;', 'const dungDuoc = (m) => !!m && (m.pt > 0 || m.tru > 0);', 1)], r'✗ C13c '),
  # ── settings.js: cổng lưu ──
  ('VS-BO-TYPEOF', [(ST, "(typeof settings.flash_mon_gia !== 'string' || !docMonGia(settings.flash_mon_gia, true))", '!docMonGia(settings.flash_mon_gia, true)', 1)], r'✗ C2d '),
  ('BV-KIEM-LUU', [(ST, "if ('flash_mon_gia' in settings && (typeof settings.flash_mon_gia !== 'string' || !docMonGia(settings.flash_mon_gia, true))) {",
                    'if (false) {', 1)], r'✗ C2 '),
  # ── giaHang.js: một hàm giá ──
  ('VS-CO-GIA-CUNG', [(GH, 'muc.tru > 0 ? gia - muc.tru : null;', 'muc.tru > 0 ? gia - muc.tru - (gia - muc.goc) : null;', 1)], r'✗ C7 '),
  ('VS-GIA-BANG-GOC', [(GH, 'return g != null && g > 0 && g < gia ? g : null;', 'return g != null && g > 0 && g <= gia ? g : null;', 1)], r'✗ C13c '),
  ('VS-GIA-AM', [(GH, 'return g != null && g > 0 && g < gia ? g : null;', 'return g != null && g < gia ? Math.max(0, g) : null;', 1)], r'✗ C14 '),
  ('VS-BO-SO-DOT', [(GH, 'return g != null && (!d.dot || g < giaHangMon(d.gia, coHang ? d.tiLe : 0, d.dot)) ? g : null;', 'return g;', 1)], r'✗ C9 '),
  # ── orders.js: tổng theo dòng, tắt hạng, giờ tạo phiên ──
  ('VS-CONG-HANG', [(O, 'flashApplied = flashDiscountAmount > 0;', 'flashApplied = false;', 1)], r'✗ C8 '),
  ('VS-TONG-GOP', [(O, CONG, 'flashDiscountAmount += Math.round(it.unit_price * it.quantity * (mucCua(it)?.pt || 0) / 100) || (it.unit_price - gv[i]) * it.quantity;', 1)], r'✗ C10b '),
  ('VS-TIN-MAN', [(O, 'const unitPrice = layTuGoi ? 0 : rieng ? rieng.gia : co.gia;', 'const unitPrice = layTuGoi ? 0 : rieng ? rieng.gia : Number(item.unit_price) || co.gia;', 1)], r'✗ C12 '),
  ('BV-PHIEN-TAO', [(O, 'readFlashState(query, () => String(phien?.taoLuc || getNow()))', 'readFlashState(query, () => String(getNow()))', 1)], r'✗ C30 '),
  # BV-MOC-PHIEN đưa NGUYÊN bản phiên 1 trở lại (now + hetGiay đọc SAU kiểm PIN, giá tính bằng getNow riêng trong taoDon).
  ('BV-MOC-PHIEN', [(GC, "  const now = getNow();\n  const hetGiay = Math.floor(Date.parse(now + '+07:00') / 1000) + HAN_PHUT * 60;\n", '', 1),
                    (GC, "kenh: kenh === 'APP' ? 'app' : 'quay', taoLuc: now });", "kenh: kenh === 'APP' ? 'app' : 'quay' });", 1),
                    (GC, '  const kq = await trongGiaoDich(async (tx) => {',
                     '  const now = getNow();\n  const hetGiay = Math.floor(Date.now() / 1000) + HAN_PHUT * 60;\n  const kq = await trongGiaoDich(async (tx) => {', 1)], r'✗ C30d '),
  ('BV-HET-GIAY', [(GC, "  const hetGiay = Math.floor(Date.parse(now + '+07:00') / 1000) + HAN_PHUT * 60;\n", '', 1),
                   (GC, '  const kq = await trongGiaoDich(async (tx) => {', '  const hetGiay = Math.floor(Date.now() / 1000) + HAN_PHUT * 60;\n  const kq = await trongGiaoDich(async (tx) => {', 1)], r'✗ C30g '),
  ('VS-CHI-BO-TAOLUC', [(GC, "kenh: kenh === 'APP' ? 'app' : 'quay', taoLuc: now });", "kenh: kenh === 'APP' ? 'app' : 'quay' });", 1)], r'✗ C30f '),
  # ── kh/index.js: App ──
  ('BV-SAP', [(KH, 'uu_dai: uuDaiKhach(p, dsHang, gv), uu_dai_gv_sap: uuDaiGvSap(p, sap),', 'uu_dai: uuDaiKhach(p, dsHang, gv), uu_dai_gv_sap: null,', 1)], r'✗ C17 '),
  ('BV-SAP-CO', [(KH, 'uu_dai_gv_sap: uuDaiGvSap({ ...p, price: c.gia }, sap) }', 'uu_dai_gv_sap: uuDaiGvSap(p, sap) }', 1)], r'✗ C21 '),
  ('VS-SAP-CA-NGAY', [(KH, SAP, 'const sap = gvKh.bat && !gvKh.f.is_flash_now ?', 1)], r'✗ C20b '),
  ('VS-SAP-NUA-DEM', [(KH, SAP, 'const sap = gvKh.bat && gvKh.bayGio.slice(11, 16) < gvKh.f.start ?', 1)], r'✗ C20e '),
  ('VS-SAP-BO-DOT', [(KH, "const g = chonGioVang([{ gia: p.price, tiLe: 0, dot: p.dot, muc: sap.mon_gia[p.unique_id] || null }])[0];",
                      "const g = giaGioVang(p.price, sap.mon_gia[p.unique_id] || null);", 1)], r'✗ C20d '),
  ('BV-GIA-MON', [(KH, '      gia_mon: giaMon,', '      gia_mon: [],', 1)], r'✗ C22 '),
  ('VS-QC-CUNG', [(KH, 'chu_dai: cung ? `⏰ Giờ vàng: giảm ${x}% đến ${den}`', 'chu_dai: true ? `⏰ Giờ vàng: giảm ${x}% đến ${den}`', 1)], r'✗ C28 '),
  # ── màn khách, tin tự báo ──
  ('BV-MAN-CUNG-MUC', [(MK, 'cung_muc: tt.cung,', 'cung_muc: true,', 1)], r'✗ C27 '),
  ('VS-MAN-MON-THEO-KHOA', [(MK, 'mon: Object.keys(f.mon_gia).filter((k) => dungDuoc(f.mon_gia[k]))', 'mon: f.product_keys', 1)], r'✗ C27 '),
  ('BV-TRANG-RANH', [(TR, "{cur.flash.cung_muc === false ? 'đến ' : ''}", '', 1)], r'✗ C27b '),
  ('VS-TRANG-RANH-DAO', [(TR, "{cur.flash.cung_muc === false ? 'đến ' : ''}", "{cur.flash.cung_muc === true ? 'đến ' : ''}", 1)], r'✗ C27b '),
  ('BV-TIN-PT', [(LGV, 'phan_tram: String(tomTatPt(f).cao_nhat)', 'phan_tram: String(f.percent)', 1)], r'✗ C29 '),
  # ── quầy: xem trước + màn Cài đặt ──
  ('VS-QUAY-PT-CHUNG', [(TINH, 'if (flash.mon_gia) return Object.prototype.hasOwnProperty.call(flash.mon_gia, khoa) ? flash.mon_gia[khoa] : null;',
                         'if (flash.mon_gia) return flash.product_keys?.includes(khoa) ? { pt: flash.percent } : null;', 1)], r'✗ C15 '),
  ('BV-VE-THE-GV', [('client/src/pages/CaiDat/GioVang.jsx', 'export function BangGioVang({ st, setSt, mon, trangThai, loi, dangLuu, luu }) {\n',
                    'export function BangGioVang({ st, setSt, mon, trangThai, loi, dangLuu, luu }) {\n  return null;\n', 1)], r'✗ C5c '),
  ('VS-CHU-DO-GV', [('client/src/pages/CaiDat/GioVang.jsx', "o && o.kieu === 'gia' && Number(o.so) >= p.price ?", "o && o.kieu === 'gia' && Number(o.so) > p.price ?", 1)], r'✗ C5c '),
  ('BV-AP-PT', [(GVT, "chon: Object.fromEntries(Object.keys(st.chon).map((k) => [k, { kieu: 'pt', so: pt }])) });",
                 'chon: st.chon });', 1)], r'✗ C5 '),
  ('VS-LUU-THIEU-KHOA', [(GVT, ' flash_mon_gia: JSON.stringify(monGia),', '', 1)], r'✗ C5 '),
]


def chep(tmp):
  for d in ('server', 'cong_cu'):
    shutil.copytree(os.path.join(GOC, d), os.path.join(tmp, d), ignore=shutil.ignore_patterns('node_modules'))
  shutil.copytree(os.path.join(GOC, 'client', 'src'), os.path.join(tmp, 'client', 'src'))
  shutil.copytree(os.path.join(GOC, 'viec', 'GIOVANG-1'), os.path.join(tmp, 'viec', 'GIOVANG-1'))
  shutil.copy(os.path.join(GOC, 'HOP_DONG_API_KH.md'), tmp)
  noi(tmp)


def noi(tmp):
  os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules'))
  os.symlink(os.path.join(GOC, 'client', 'node_modules'), os.path.join(tmp, 'client', 'node_modules'))


def ban_sao(thay):
  """Bản chép thật ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_giovang1_')
  chep(tmp)
  for f, goc, moi, n in thay:
    p = os.path.join(tmp, f)
    if not os.path.realpath(p).startswith(os.path.realpath(tmp) + os.sep):
      return tmp, f'{f}: đích ghi nằm NGOÀI thư mục tạm'   # K5
    s = open(p, encoding='utf-8').read()
    if s.count(goc) != n:
      return tmp, f'{f}: khớp {s.count(goc)} lần, cần {n}'
    open(p, 'w', encoding='utf-8').write(s.replace(goc, moi))
  return tmp, None


def lenh(tmp, bai='GIOVANG1'):
  return ['node', os.path.join(tmp, 'cong_cu', f'thu_{bai}.js')]


def chay(ten, thay, mau, bai='GIOVANG1'):
  tmp, loi = ban_sao(thay)
  try:
    if loi:
      return ten, 'HỎNG', loi
    r = subprocess.run(lenh(tmp, bai), cwd=tmp, capture_output=True, text=True, timeout=300)
    ra = re.sub(r'\x1b\[\d+m', '', (r.stdout or '') + (r.stderr or ''))
    hong = [l.strip() for l in ra.splitlines() if '✗' in l]
    if not re.search(r'\d+ đạt · \d+ hỏng', ra):
      return ten, 'LẠC', 'bài sập (không in dòng tổng): ' + (ra.strip().splitlines()[-1][:160] if ra.strip() else '')
    if r.returncode == 0:
      return ten, 'SỐNG', 'bài xanh trọn'
    khop = [l for l in hong if re.search(mau, l)]
    return (ten, 'BẮT', khop[0][:140]) if khop else (ten, 'LẠC', f'đỏ nhưng không khớp {mau}: ' + ' | '.join(h[:60] for h in hong[:3]))
  except subprocess.TimeoutExpired:
    return ten, 'LẠC', 'quá hạn 300 s'
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


def doi_chung(bai='GIOVANG1'):
  tmp, _ = ban_sao([])
  try:
    r = subprocess.run(lenh(tmp, bai), cwd=tmp, capture_output=True, text=True, timeout=300)
    ra = re.sub(r'\x1b\[\d+m', '', (r.stdout or '') + (r.stderr or ''))
    m = re.search(r'(\d+) đạt · (\d+) hỏng', ra)
    return r.returncode == 0 and m is not None and m.group(2) == '0', (m.group(0) if m else ra[-200:])
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


def chay_goc(sha, bai):
  """Bài HIỆN TẠI (cong_cu/ + thư App của cây đang làm) trên TRỌN cây của commit `sha`."""
  tmp = tempfile.mkdtemp(prefix='dotbien_giovang1_goc_')
  try:
    tar = subprocess.run(['git', 'archive', sha], cwd=GOC, capture_output=True, check=True).stdout
    tarfile.open(fileobj=io.BytesIO(tar)).extractall(tmp, filter='data')
    shutil.copytree(os.path.join(GOC, 'cong_cu'), os.path.join(tmp, 'cong_cu'), dirs_exist_ok=True)
    noi(tmp)
    r = subprocess.run(lenh(tmp, bai), cwd=tmp, capture_output=True, text=True, timeout=600)
    ra = re.sub(r'\x1b\[\d+m', '', ((r.stdout or '') + (r.stderr or '')).strip())
    print('\n'.join(l for l in ra.splitlines() if '✗' in l or 'đạt ·' in l or 'Tổng' in l or 'sập' in l.lower()))
    print(f'GỐC {sha} · thu_{bai}.js: thoát {r.returncode}')
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


if __name__ == '__main__':
  if '--help' in sys.argv or '-h' in sys.argv:
    print(__doc__); sys.exit(0)
  if '--goc' in sys.argv:
    i = sys.argv.index('--goc')
    chay_goc(sys.argv[i + 1], sys.argv[i + 2] if len(sys.argv) > i + 2 else 'GIOVANG1'); sys.exit(0)
  if '--liet-ke' in sys.argv:
    for t, *_ in DOT_BIEN: print(t)
    sys.exit(0)
  chon = [a for a in sys.argv[1:] if not a.startswith('--')]
  ds = [d for d in DOT_BIEN if not chon or d[0] in chon]
  if chon and len(ds) != len(chon):
    sys.exit('tên không có trong danh sách: ' + ', '.join(set(chon) - {d[0] for d in ds}))
  ok, dong = doi_chung()
  print(f'ĐỐI CHỨNG thu_GIOVANG1.js (bản chưa đột biến): {"XANH" if ok else "ĐỎ"} · {dong}')
  if not ok:
    sys.exit('đối chứng đỏ — không chạy đột biến (K3)')
  with ThreadPoolExecutor(max_workers=4) as ex:
    kq = list(ex.map(lambda d: chay(*d), ds))
  for ten, tt, ghi in kq: print(f'{tt:5} {ten} — {ghi}')
  dem = {t: sum(1 for _, x, _ in kq if x == t) for t in ('BẮT', 'SỐNG', 'HỎNG', 'LẠC')}
  print(f'TỔNG {len(kq)} đột biến · BẮT {dem["BẮT"]} · SỐNG {dem["SỐNG"]} · HỎNG {dem["HỎNG"]} · LẠC {dem["LẠC"]}')
  sys.exit(0 if dem['BẮT'] == len(kq) else 1)
