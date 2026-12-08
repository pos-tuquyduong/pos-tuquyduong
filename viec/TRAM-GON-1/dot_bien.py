#!/usr/bin/env python3
"""TRAM-GON-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/TRAM-GON-1/dot_bien.py [tên...]      (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/TRAM-GON-1/dot_bien.py --liet-ke

Khuôn viec/IN-THU-1/dot_bien.py: chép server/ + client/src/ + client/dist/ + tram_in/ + cong_cu/gia_lap/ ra thư mục tạm (BẢN CHÉP THẬT — chỉ
node_modules nối symlink), thay chuỗi (mỗi chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy
`node cong_cu/thu_TRAMGON1.js --goc <bản sao>`. BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập (không in dòng tổng) hoặc đỏ
không khớp mẫu = LẠC. Xanh trọn = SỐNG. Đột biến màn Trạm in (index.jsx) chỉ ca Chromium [D] bắt — bài đóng gói index.jsx TỪ bản sao.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
H, R = 'server/utils/hangDoiIn.js', 'server/routes/in.js'
T, DX, IDX = 'client/src/utils/tramIn.js', 'client/src/pages/TramIn/DaXong.jsx', 'client/src/pages/TramIn/index.jsx'
MI, TR = 'tram_in/may_in.js', 'tram_in/tram_in.js'
KHONG_DANG = "\n    WHERE NOT EXISTS (SELECT 1 FROM pos_lenh_in WHERE order_id = ? AND loai = ? AND trang_thai IN ('cho', 'dang_in'))`,\n  [ID_THU, loai, ID_THU, loai, getNow(), nguoi, ID_THU, loai]);"

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── gom theo đơn (client/src/utils/tramIn.js) ──
  ('VS-1-gom-theo-ma-don', [(T, 'theoDon.get(l.order_id)', 'theoDon.get(l.code)', 1), (T, 'theoDon.set(l.order_id, g)', 'theoDon.set(l.code, g)', 1)], r'✗ G2 '),
  ('VS-2-thu-khong-gom-theo-luot', [(T, 'let g = thu ? (truoc?.thu ? truoc : null) : theoDon.get(l.order_id);', 'let g = theoDon.get(l.order_id);', 1)], r'✗ G3 '),
  ('BV-3-bo-gioi-han-5', [(T, 'export const SO_DON_HIEN = 5;', 'export const SO_DON_HIEN = 50;', 1)], r'✗ (G5|V1) '),
  ('VS-4-in-tay-thanh-vang', [(T, "const DA_IN = ['da_in', 'in_tay'];", "const DA_IN = ['da_in'];", 1)], r'✗ G2 '),
  ('VS-5-gio-cua-lenh-cu-nhat', [(T, 'const moi = g.lenh[0];', 'const moi = g.lenh[g.lenh.length - 1];', 1)], r'✗ G1 '),
  ('VS-30-dem-bill-theo-lien', [(T, "const dem = (loai) => g.lenh.filter((l) => l.loai === loai).length;",
    "const dem = (loai) => g.lenh.reduce((n, l) => n + (l.loai !== loai ? 0 : loai === 'bill' ? Number(l.so_lien) || 1 : 1), 0);", 1)], r'✗ G1 '),
  ('VS-31-khoa-thu-theo-lenh-moi', [(T, 'khoa: g.khoa || `thu-${g.lenh[g.lenh.length - 1].id}`', 'khoa: g.khoa || `thu-${g.lenh[0].id}`', 1)], r'✗ G7 '),
  ('BV-6-tom-tat-bo-in-lai', [(T, "...(g.lenh.some((l) => l.in_lai) ? ['in lại'] : [])", '', 1)], r'✗ G1 '),
  # ── thành phần DaXong ──
  ('BV-7-dong-gop-luon-mo', [(DX, '{mo.has(g.khoa) && <table', '{<table', 1)], r'✗ V2 '),
  ('VS-35-thu-hien-ma-don', [(DX, "{g.thu ? 'In thử' : g.code}", '{g.code}', 1)], r'✗ V6 '),
  ('BV-36-bo-nhan-app', [(DX, "{g.app && <b style={{ color: '#7c3aed' }}>· App</b>}", '', 1)], r'✗ V6 '),
  ('VS-8-nut-xem-tat-ca-luon-hien', [(DX, '{nhom.length > SO_DON_HIEN && (', '{nhom.length > 0 && (', 1)], r'✗ V3 '),
  # ── danh sách máy chủ theo SỐ ĐƠN ──
  ('BV-9-danh-sach-theo-lenh', [(H, 'ORDER BY l.id DESC`, [CUA_SO_XONG, SO_DON_XONG]);', 'ORDER BY l.id DESC LIMIT 30`, [CUA_SO_XONG, SO_DON_XONG]);', 1)], r'✗ S1 '),
  ('VS-10-lenh-thu-chung-mot-khoa', [(H, 'CASE WHEN order_id = ${ID_THU} THEN -id ELSE order_id END AS k', 'order_id AS k', 1)], r'✗ S3 '),
  ('VS-11-cua-so-qua-hep', [(H, 'const CUA_SO_XONG = 200;', 'const CUA_SO_XONG = 30;', 1)], r'✗ S4 '),
  ('VS-28-cua-so-qua-rong', [(H, 'const CUA_SO_XONG = 200;', 'const CUA_SO_XONG = 1000;', 1)], r'✗ S5 '),
  ('VS-34-cua-so-199', [(H, 'const CUA_SO_XONG = 200;', 'const CUA_SO_XONG = 199;', 1)], r'✗ S6 '),
  # ── học khổ: máy chủ ──
  ('VS-12-giao-cho-tram-khong-ho-tro', [(H, ' && (l !== HOC_KHO || hieu.includes(HOC_KHO))', '', 1)], r'✗ H5 '),
  ('BV-32-ho-tro-ghi-chung-cau-chinh', [(H, "  await run('UPDATE pos_tram_in SET may = ?, bao_luc = ? WHERE id = 1', [JSON.stringify(trang), getNow()]);",
    "  await run('UPDATE pos_tram_in SET may = ?, bao_luc = ?, ho_tro = ? WHERE id = 1', [JSON.stringify(trang), getNow(), JSON.stringify(hieu)]);", 1)], r'✗ H10 '),
  ('BV-37-ho-tro-ghi-moi-nhip', [(H, "'UPDATE pos_tram_in SET ho_tro = ? WHERE id = 1 AND ho_tro <> ?'", "'UPDATE pos_tram_in SET ho_tro = ? WHERE id = 1 AND 1 <> ?'", 1)], r'✗ H11 '),
  ('VS-33-ho-tro-khong-kiem-mang', [(H, 'HO_TRO.filter((x) => Array.isArray(hoTro) && hoTro.includes(x));', 'HO_TRO.filter((x) => !!hoTro && hoTro.includes(x));', 1)], r'✗ H9 '),
  ('VS-13-luu-ho-tro-khong-loc', [(H, 'const hieu = HO_TRO.filter((x) => Array.isArray(hoTro) && hoTro.includes(x));', 'const hieu = HO_TRO;', 1)], r'✗ H0 '),
  ('BV-14-nut-khong-kiem-ho-tro', [(H, '  if (!(await tramHieu(loai))) return { loi: CHUA_HO_TRO };\n', '', 1)], r'✗ H0 '),
  ('BV-15-in-lai-khong-kiem-ho-tro', [(H, '  if (!(await tramHieu(l.loai))) return { loi: CHUA_HO_TRO };', '', 1)], r'✗ L2 '),
  ('BV-16-bo-gioi-han-cho', [(H, KHONG_DANG, '`,\n  [ID_THU, loai, ID_THU, loai, getNow(), nguoi]);', 1)], r'✗ H1 '),
  ('VS-17-hoc-kho-ra-may-bill', [(H, ": loai === HOC_KHO ? 'tem' : MAY_CUA[loai]);", ": loai === HOC_KHO ? 'bill' : MAY_CUA[loai]);", 1)], r'✗ H[82] '),
  ('VS-18-loi-dang-cho-cua-in-thu', [(H, 'return id ? { ids: [id] } : { loi: dangChoThu(loai) };', 'return id ? { ids: [id] } : { loi: DANG_CHO_THU };', 1)], r'✗ H1 '),
  ('VS-19-kho-khong-theo-cai-dat', [(H, 'docBoIn(await docCaiDatIn()).tem;', 'docBoIn({}).tem;', 1)], r'✗ H2 '),
  ('BV-20-tom-tat-khong-bao-hoc-kho', [(H, '    hoc_kho: t.ho_tro.includes(HOC_KHO) };', '    };', 1)], r'✗ H[01] '),
  ('BV-21-route-khong-chuyen-ho-tro', [(R, 'req.body?.dia_chi, req.body?.ho_tro))', 'req.body?.dia_chi))', 1)], r'✗ H1 '),
  # ── học khổ: trạm ──
  ('VS-22-tspl-thieu-gapdetect', [(MI, r'mm,0 mm\r\nGAPDETECT\r\n', r'mm,0 mm\r\n', 1)], r'✗ M1 '),
  ('VS-23-tspl-them-print', [(MI, r'mm,0 mm\r\nGAPDETECT\r\n', r'mm,0 mm\r\nGAPDETECT\r\nPRINT 1,1\r\n', 1)], r'✗ M1 '),
  ('BV-24-tram-khong-bao-ho-tro', [(TR, '{ may, dia_chi, ho_tro: HO_TRO }', '{ may, dia_chi }', 1)], r'✗ M2 '),
  ('BV-25-tram-ve-lenh-hoc-kho', [(TR, "if (lenh.loai === 'hoc_kho') {", "if (false) {", 1)], r'✗ M2 '),
  ('BV-29-hoc-kho-khong-chan-ip', [(TR, 'if (!ip || (await M.noi(', 'if ((await M.noi(', 1)], r'✗ M4 '),
  # ── màn Trạm in (Chromium) ──
  ('BV-26-man-van-mot-lenh-mot-hang', [(IDX, '<DaXong xong={xong} dong={dong} />', '{bang(xong)}', 1)], r'✗ D1 '),
  ('VS-27-nut-hoc-kho-luon-sang', [(IDX, 'disabled={ban || !tt.hoc_kho}', 'disabled={ban}', 1)], r'✗ D7 '),
]


def ban_sao(thay):
  """Chép mã chạy thật ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_tramgon1_')
  for d in ('server', 'client/src', 'client/dist', 'tram_in', 'cong_cu/gia_lap'):   # gia_lap: server/utils/doiSoat.js nạp ../../cong_cu/gia_lap
    shutil.copytree(os.path.join(GOC, d), os.path.join(tmp, d), ignore=shutil.ignore_patterns('node_modules'))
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
  return ['node', os.path.join(GOC, 'cong_cu', 'thu_TRAMGON1.js'), '--goc', tmp]


def chay(ten, thay, mau):
  tmp, loi = ban_sao(thay)
  try:
    if loi:
      return ten, 'HỎNG', loi
    r = subprocess.run(lenh(tmp), cwd=GOC, capture_output=True, text=True, timeout=300)
    ra = (r.stdout or '') + (r.stderr or '')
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


def doi_chung():
  tmp, _ = ban_sao([])
  try:
    r = subprocess.run(lenh(tmp), cwd=GOC, capture_output=True, text=True, timeout=300)
    ra = (r.stdout or '') + (r.stderr or '')
    m = re.search(r'(\d+) đạt · (\d+) hỏng', ra)
    return r.returncode == 0 and m is not None and m.group(2) == '0', (m.group(0) if m else ra[-200:])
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
