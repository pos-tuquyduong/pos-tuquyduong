#!/usr/bin/env python3
"""DIA-CHI-HN-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/DIA-CHI-HN-1/dot_bien.py [tên...]          (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/DIA-CHI-HN-1/dot_bien.py --liet-ke          (chỉ in danh sách)

Khuôn viec/GIAO-MA-DAU-1/dot_bien.py: chép server/ + bài thử ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink, chỉ ĐỌC; mọi file bị thay đều
kiểm realpath nằm trong thư mục tạm), thay chuỗi (mỗi chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy bài thử TRONG bản chép.
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG.
Mỗi đột biến có thể ghi bài thử riêng (phần tử thứ 4); không ghi = thu_DIACHIHN1.js.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
AH, GH, KG, GHR = 'server/utils/ahamove.js', 'server/utils/giaoHang.js', 'server/routes/kh/giao.js', 'server/routes/giao-hang.js'
BAI = 'cong_cu/thu_DIACHIHN1.js'
B_KH, B_GIAO = 'cong_cu/thu_KHMUA2.js', 'cong_cu/thu_GIAO1.js'
CHEP = ['server']
CHEP_FILE = ['package.json', 'HOP_DONG_API_KH.md']
BAI_CAN = [BAI, B_KH, B_GIAO]

PATH_BAO = "path: [diem(lay), diemGiao(giao)], services:"
PATH_TAO = "service_id: loaiXe, path: [diem(lay), diemGiao(giao)]"
MAU = r"/(?<![a-z0-9])(?:ha\s*noi|hn)(?![a-z0-9])/"
NOI = "  return `${chu.replace(/[\\s,.;]+$/, '')}, ${THANH_PHO.ten}`;"
KIEM = "typeof chu !== 'string' || !chu.trim() || THANH_PHO.mau.test(boDau(chu))"
HAM = "async function phanGiaiDiaChi({ dia_chi: chu }, { tuSo = false } = {}) {\n"
GOIY = "const goiY = () => ({ cach: 'xac_nhan', goi_y: [] });"

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗, bài thử (tuỳ chọn))
DOT_BIEN = [
  # ── ahamove.js: hàm nối + hai chỗ dựng path ──
  ('BV-bo-noi-bao-phi', [(AH, PATH_BAO, PATH_BAO.replace('diemGiao', 'diem'), 1)], r'✗ T1 baoPhi'),
  ('BV-bo-noi-tao-chuyen', [(AH, PATH_TAO, PATH_TAO.replace('diemGiao', 'diem'), 1)], r'✗ T2 taoChuyen'),
  ('BV-bo-ham', [(AH, NOI, "  return chu;", 1)], r'✗ U1 thiếu'),
  ('VS-noi-hai-lan', [(AH, ' || THANH_PHO.mau.test(boDau(chu))', '', 1)], r'✗ U4 đã có "Hà Nội"'),
  ('VS-so-co-dau', [(AH, 'THANH_PHO.mau.test(boDau(chu))', 'THANH_PHO.mau.test(chu.toLowerCase())', 1)], r'✗ U4 đã có "Hà Nội"'),
  ('VS-khong-chu-thuong', [(AH, ".replace(/đ/gi, 'd').toLowerCase()", ".replace(/đ/gi, 'd')", 1)], r'✗ U4 đã có "HÀ NỘI"'),
  ('VS-bien-truoc', [(AH, MAU, MAU.replace('(?<![a-z0-9])', ''), 1)], r'✗ U5 "hn" DÍNH chữ trước'),
  ('VS-bien-sau', [(AH, MAU, MAU.replace('(?![a-z0-9])', ''), 1)], r'✗ U5b'),
  ('VS-bo-hn', [(AH, '|hn)', ')', 1)], r'✗ U4 đã có "hn"'),
  ('VS-bo-ha-noi', [(AH, '(?:ha\\s*noi|hn)', '(?:hn)', 1)], r'✗ U4 đã có "ha noi"'),
  ('VS-mot-khoang-trang', [(AH, 'ha\\s*noi', 'ha noi', 1)], r'✗ U4 đã có hai khoảng trắng'),
  ('VS-phay-cuoi', [(AH, "chu.replace(/[\\s,.;]+$/, '')", 'chu', 1)], r'✗ U2 phẩy cuối'),
  ('VS-noi-ca-diem-lay', [(AH, PATH_BAO, PATH_BAO.replace('diem(lay)', 'diemGiao(lay)'), 1)], r'✗ T1b'),
  ('VS-khong-kiem-chuoi', [(AH, "typeof chu !== 'string' || ", '', 1)], r'✗ U6 không phải chuỗi'),
  ('VS-khong-kiem-rong', [(AH, '!chu.trim() || ', '', 1)], r'✗ U6d'),
  # ── giaoHang.js: chữ LƯU / TRẢ giữ nguyên; cách gợi ý đã bỏ ──
  ('VS-luu-da-noi', [(GH, '[maBaoPhi, d.dia_chi, lat,', '[maBaoPhi, aha.diaChiGuiAhamove(d.dia_chi), lat,', 1)], r'✗ T3 quầy'),
  ('VS-tra-da-noi', [(GH, 'km: bp.km, dia_chi: d.dia_chi, dia_chi_ahamove', 'km: bp.km, dia_chi: aha.diaChiGuiAhamove(d.dia_chi), dia_chi_ahamove', 1)], r'✗ T3b'),
  ('BV-cach1-con', [(GH, HAM, HAM + "  if (process.env.AHAMOVE_DIA_CHI_URL && !tuSo) return loi(400, 'DIA_CHI_PHAI_CHON_GOI_Y', 'x');\n", 1)], r'✗ C2b'),
  ('VS-goi-y-van-dung', [(GH, GOIY, "const goiY = () => (process.env.AHAMOVE_DIA_CHI_URL ? { cach: 'goi_y', goi_y: [{ ma: 'x', dia_chi: 'y' }] } : { cach: 'xac_nhan', goi_y: [] });", 1)], r'✗ C2 đặt hai biến'),
  # ── cửa quầy + cửa App: goi_y luôn false (bài cũ đã lật ca giữ nguyên hợp đồng) ──
  ('VS-quay-cai-dat-goi-y', [(GHR, 'goi_y: false }', 'goi_y: !!process.env.AHAMOVE_DIA_CHI_URL }', 1)], r'✗ C3b', B_GIAO),
  ('VS-app-cai-dat-goi-y', [(KG, '      goi_y: false, chu_khong_hoan', '      goi_y: !!process.env.AHAMOVE_DIA_CHI_URL, chu_khong_hoan', 1)], r'✗ A6a2', B_KH),
  ('VS-app-dia-chi-goi-y', [(KG, 'success: true, goi_y: false, data: []', 'success: true, goi_y: !!process.env.AHAMOVE_DIA_CHI_URL, data: []', 1)], r'✗ A1a', B_KH),
]


def ban_sao(thay):
  tmp = tempfile.mkdtemp(prefix='dotbien_dchn1_')
  for d in CHEP:
    shutil.copytree(os.path.join(GOC, d), os.path.join(tmp, d))
  for f in CHEP_FILE:
    if os.path.exists(os.path.join(GOC, f)):
      shutil.copyfile(os.path.join(GOC, f), os.path.join(tmp, f))
  os.makedirs(os.path.join(tmp, 'cong_cu'))
  for b in BAI_CAN:
    shutil.copyfile(os.path.join(GOC, b), os.path.join(tmp, b))
  os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules'))   # chỉ thư viện, chỉ ĐỌC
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
  r = subprocess.run(['node', os.path.join(tmp, bai)], cwd=tmp, capture_output=True, text=True, timeout=240)
  return r.returncode, re.sub(r'\x1b\[[0-9;]*m', '', (r.stdout or '') + (r.stderr or ''))


def chay(ten, thay, mau, bai=BAI):
  tmp, loi = ban_sao(thay)
  try:
    if loi:
      return ten, 'HỎNG', loi
    ma, ra = chay_bai(tmp, bai)
    hong = [l.strip() for l in ra.splitlines() if '✗' in l]
    if not re.search(r'\d+ đạt · \d+ hỏng', ra) or 'SẬP:' in ra:
      return ten, 'LẠC', 'bài sập: ' + (ra.strip().splitlines()[-1][:160] if ra.strip() else '')
    if ma == 0:
      return ten, 'SỐNG', 'bài xanh trọn'
    khop = [l for l in hong if re.search(mau, l)]
    return (ten, 'BẮT', khop[0][:140]) if khop else (ten, 'LẠC', f'đỏ nhưng không khớp {mau}: ' + ' | '.join(h[:60] for h in hong[:3]))
  except subprocess.TimeoutExpired:
    return ten, 'LẠC', 'quá hạn 240 s'
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


def doi_chung():
  ok, dong = True, []
  for bai in BAI_CAN:
    tmp, _ = ban_sao([])
    try:
      ma, ra = chay_bai(tmp, bai)
      m = re.search(r'(\d+) đạt · (\d+) hỏng', ra)
      ok = ok and ma == 0 and m is not None and m.group(2) == '0'
      dong.append(f'{os.path.basename(bai)} {m.group(0) if m else ra[-120:]}')
    finally:
      shutil.rmtree(tmp, ignore_errors=True)
  return ok, ' · '.join(dong)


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
  with ThreadPoolExecutor(max_workers=3) as ex:
    kq = list(ex.map(lambda d: chay(*d), ds))
  for ten, tt, ghi in kq: print(f'{tt:5} {ten} — {ghi}')
  dem = {t: sum(1 for _, x, _ in kq if x == t) for t in ('BẮT', 'SỐNG', 'HỎNG', 'LẠC')}
  print(f'TỔNG {len(kq)} đột biến · BẮT {dem["BẮT"]} · SỐNG {dem["SỐNG"]} · HỎNG {dem["HỎNG"]} · LẠC {dem["LẠC"]}')
  sys.exit(0 if dem['BẮT'] == len(kq) else 1)
