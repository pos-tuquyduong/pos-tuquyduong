#!/usr/bin/env python3
"""TRAM-HOC-2 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/TRAM-HOC-2/dot_bien.py [tên...]      (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/TRAM-HOC-2/dot_bien.py --liet-ke

Khuôn viec/TRAM-GON-1/dot_bien.py: chép server/ + client/src/ + client/dist/ + tram_in/ + cong_cu/gia_lap/ ra thư mục tạm (BẢN CHÉP THẬT — chỉ
node_modules nối symlink), thay chuỗi (mỗi chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy
`node cong_cu/thu_TRAMHOC2.js --goc <bản sao>`. BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập (không in dòng tổng) hoặc đỏ
không khớp mẫu = LẠC. Xanh trọn = SỐNG.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
MI, TR = 'tram_in/may_in.js', 'tram_in/tram_in.js'
H, R = 'server/utils/hangDoiIn.js', 'server/routes/in.js'
HK, IDX = 'client/src/pages/TramIn/HocKhoCach.jsx', 'client/src/pages/TramIn/index.jsx'
T, API = 'client/src/utils/tramIn.js', 'client/src/utils/api.js'

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── trạm: byte từng cách (tram_in/may_in.js) ──
  ('VS-1-x-khong-doi-diem', [(MI, 'Math.round(kho.cao * CHAM_MOI_MM)', 'Math.round(kho.cao)', 1)], r'✗ T1 '),
  ('VS-2-x-la-chieu-rong', [(MI, 'Math.round(kho.cao * CHAM_MOI_MM)', 'Math.round(kho.rong * CHAM_MOI_MM)', 1)], r'✗ T1 '),
  ('VS-3-khe-khong-lam-tron', [(MI, 'Math.round(kho.khe * CHAM_MOI_MM)', '(kho.khe * CHAM_MOI_MM)', 1)], r'✗ T3 '),
  ('VS-4-tra-ten-qua-doi-tuong', [(MI, 'LENH_HOC_KHO[CACH_HOC_KHO.includes(cach) ? cach : CACH_HOC_KHO[0]](kho)',
    '(LENH_HOC_KHO[cach] || LENH_HOC_KHO[CACH_HOC_KHO[0]])(kho)', 1)], r'✗ T6 '),
  ('VS-5-tram-mac-dinh-gapdetect', [(MI, 'CACH_HOC_KHO.includes(cach) ? cach : CACH_HOC_KHO[0]', "CACH_HOC_KHO.includes(cach) ? cach : 'gapdetect'", 1)], r'✗ T6 '),
  ('VS-6-autodetect-thanh-gapdetect', [(MI, "autodetect: () => 'AUTODETECT',", "autodetect: () => 'GAPDETECT',", 1)], r'✗ T5 '),
  # ── trạm: báo + dùng cách (tram_in/tram_in.js) ──
  ('BV-7-tram-khong-bao-cach', [(TR, "const HO_TRO = ['hoc_kho', 'hoc_kho_cach'];", "const HO_TRO = ['hoc_kho'];", 1)], r'✗ R1 '),
  ('BV-8-tram-bo-cach', [(TR, 'M.tsplHocKho(lenh.du_lieu.kho, lenh.du_lieu.cach)', 'M.tsplHocKho(lenh.du_lieu.kho)', 1)], r'✗ R2 '),
  # ── máy chủ (server/utils/hangDoiIn.js) ──
  ('BV-9-may-chu-khong-nhan-ho-tro', [(H, 'const HO_TRO = [HOC_KHO, HOC_KHO_CACH];', 'const HO_TRO = [HOC_KHO];', 1)], r'✗ S3 '),
  ('VS-10-cach-sai-khong-chan', [(H, 'if (soCach === 0) return { loi: CACH_SAI };', 'if (soCach === -1) return { loi: CACH_SAI };', 1)], r'✗ S3 '),
  ('VS-11-cach-cho-moi-loai', [(H, 'loai === HOC_KHO && CACH_HOC_KHO.includes(cach) ?', 'CACH_HOC_KHO.includes(cach) ?', 1)], r'✗ S3 '),
  ('BV-12-tram-cu-nhan-cach', [(H, 'return ho.includes(HOC_KHO) && (!soCach || ho.includes(HOC_KHO_CACH));', 'return ho.includes(HOC_KHO);', 1)], r'✗ S1 '),
  ('BV-13-tram-cu-nhan-lenh-co-cach', [(H, 'AND (l.loai <> ? OR l.so_lan_in IS NULL OR ? = 1)', 'AND (l.loai <> ? OR 1 OR ? = 1)', 1)], r'✗ S6 '),
  ('VS-32-loc-cach-ca-lenh-that', [(H, 'AND (l.loai <> ? OR l.so_lan_in IS NULL OR ? = 1)', 'AND (? IS NOT NULL AND (l.so_lan_in IS NULL OR ? = 1))', 1)], r'✗ S9 '),
  ('BV-14-tram-cu-nhan-du-lieu-cach', [(H, 'await duLieuHocKho(so(l.so_lan_in), hieu.includes(HOC_KHO_CACH))', 'await duLieuHocKho(so(l.so_lan_in), true)', 1)], r'✗ S2 '),
  ('VS-15-luon-gui-mac-dinh', [(H, 'cach: CACH_HOC_KHO[soCach - 1] || CACH_HOC_KHO_MAC_DINH', 'cach: CACH_HOC_KHO_MAC_DINH', 1)], r'✗ S4 '),
  ('BV-16-khong-luu-cach', [(H, '[ID_THU, loai, ID_THU, loai, getNow(), nguoi, soCach, ID_THU, loai]', '[ID_THU, loai, ID_THU, loai, getNow(), nguoi, null, ID_THU, loai]', 1)], r'✗ S4 '),
  ('BV-17-in-lai-mat-cach', [(H, 'await themThu(l.loai, nguoi, soCach)', 'await themThu(l.loai, nguoi)', 1)], r'✗ S7 '),
  ('BV-18-in-lai-khong-kiem-cach', [(H, 'if (!(await tramHieu(l.loai, soCach))) return { loi: CHUA_HO_TRO };', 'if (!(await tramHieu(l.loai))) return { loi: CHUA_HO_TRO };', 1)], r'✗ S7 '),
  ('BV-19-tom-tat-luon-co-cach', [(H, 'hoc_kho_cach: t.ho_tro.includes(HOC_KHO_CACH)', 'hoc_kho_cach: true', 1)], r'✗ S1 '),
  ('VS-20-mac-dinh-may-chu-khac', [(H, "const CACH_HOC_KHO_MAC_DINH = 'gapdetect_so';", "const CACH_HOC_KHO_MAC_DINH = 'gapdetect';", 1)], r'✗ (S5|C2) '),
  ('VS-21-may-chu-thu-tu-lech', [(H, "const CACH_HOC_KHO = ['gapdetect_so', 'gapdetect', 'autodetect'];", "const CACH_HOC_KHO = ['gapdetect_so', 'autodetect', 'gapdetect'];", 1)], r'✗ (C1|S6|S4) '),
  # ── route (server/routes/in.js) ──
  ('BV-22-route-bo-cach', [(R, 'H.quayGuiThu(req.body?.loai, nguoi(req), req.body?.cach)', 'H.quayGuiThu(req.body?.loai, nguoi(req))', 1)], r'✗ S1 '),
  # ── màn (HocKhoCach.jsx · index.jsx · tramIn.js · api.js) ──
  ('BV-23-dong-gap-luon-hien', [(HK, '  if (!hien) return null;\n', '', 1)], r'✗ V1 '),
  ('VS-24-mo-san', [(HK, '{mo && (', '{(', 1)], r'✗ V2 '),
  ('VS-25-nut-gui-sai-cach', [(HK, 'onClick={() => gui(c)}', 'onClick={() => gui(CACH_HOC_KHO[0])}', 1)], r'✗ V6 '),
  ('BV-26-bo-nhac-feed', [(HK, '          <div style={chu}>Hoặc giữ nút FEED trên máy tem 2–3 giây tới khi kêu bíp.</div>\n', '', 1)], r'✗ V3 '),
  ('VS-27-ban-khong-khoa-nut', [(HK, 'disabled={ban} ', '', 1)], r'✗ V4 '),
  ('VS-28-man-thu-tu-lech', [(T, "{ cach: 'gapdetect', ten: 'Cách 2 — tự đo khe' }", "{ cach: 'autodetect', ten: 'Cách 2 — tự đo khe' }", 1)], r'✗ C1 '),
  ('BV-29-man-khong-gan', [(IDX, '<HocKhoCach hien={tt.hoc_kho_cach}', '<HocKhoCach hien={false}', 1)], r'✗ C3 '),
  ('VS-30-man-goi-nut-chinh', [(IDX, 'inTramApi.hocKho(c.cach)', "inTramApi.thu('hoc_kho')", 1)], r'✗ C3 '),
  ('VS-31-api-sai-loai', [(API, "hocKho: (cach) => api.post('/in/thu', { loai: 'hoc_kho', cach })", "hocKho: (cach) => api.post('/in/thu', { loai: 'tem', cach })", 1)], r'✗ C3 '),
]


def ban_sao(thay):
  """Chép mã chạy thật ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_tramhoc2_')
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
  return ['node', os.path.join(GOC, 'cong_cu', 'thu_TRAMHOC2.js'), '--goc', tmp]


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
