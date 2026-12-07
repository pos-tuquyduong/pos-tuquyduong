#!/usr/bin/env python3
"""GIAO-MA-DAU-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/GIAO-MA-DAU-1/dot_bien.py [tên...]          (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/GIAO-MA-DAU-1/dot_bien.py --liet-ke          (chỉ in danh sách)

Khuôn viec/GIAO-TOA-DO-1/dot_bien.py: chép server/, client/src, client/dist và bài thử ra thư mục tạm (BẢN CHÉP THẬT — chỉ client/node_modules nối symlink
cho ca vẽ M4; mọi file bị thay đều kiểm realpath nằm trong thư mục tạm), thay chuỗi (mỗi chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy bài thử TRONG bản sao.
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
GH, MV, KG = 'server/utils/giaoHang.js', 'server/utils/maViTri.js', 'client/src/pages/BanHang/KhungGiao.jsx'
BAI = 'cong_cu/thu_GIAOMADAU1.js'
CHEP = ['server', 'client/src', 'client/dist']

GOI = "  const t = maViTriLenDau(typeof chu === 'string' ? chu.trim().replace(/\\s+/g, ' ') : '');"
THO = "  const t = typeof chu === 'string' ? chu.trim().replace(/\\s+/g, ' ') : '';"
TRA = "  return { dia_chi: t, lat: null, lng: null, can_xac_nhan: true };"
GOI_Y = '            {ahamove && !ahamove.goi_y && <div className="bh-ghi-chu-ngu">'
TRUOC = '(?<![\\\\p{L}\\\\p{M}\\\\p{N}+])'
SAU = '(?![\\\\p{L}\\\\p{M}\\\\p{N}+])'
SETCHU = "      if (r.can_xac_nhan) { setChu(r.dia_chi); setCho(r); } else gan(r);"

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  ('BV-goi-ham', [(GH, GOI, THO, 1)], r'✗ T1 mã cuối'),
  ('VS-kiem-truoc', [(GH, GOI, THO, 1), (GH, TRA, TRA.replace('dia_chi: t,', 'dia_chi: maViTriLenDau(t),'), 1)], r'✗ T3c 200 ký tự'),
  ('VS-noi-bo-chu', [(MV, "const BO_CHU_MA = '23456789CFGHJMPQRVWX';", "const BO_CHU_MA = '0123456789CFGHJMPQRVWX';", 1)], r'✗ U7c \+84'),
  ('VS-hai-ma-lay-dau', [(MV, "if (cacMa.size !== 1) return chu;", "if (cacMa.size === 0) return chu;", 1)], r'✗ U8 hai mã'),
  ('VS-dinh-truoc', [(MV, TRUOC, '', 1)], r'✗ U10 dính chữ trước'),
  ('VS-dinh-sau', [(MV, SAU, '', 1)], r'✗ U10b dính chữ sau'),
  ('VS-dinh-chu-co-dau', [(MV, TRUOC, "(?<![A-Za-z0-9+])", 1)], r'✗ U10c dính chữ có dấu'),
  ('VS-dau-thanh-roi', [(MV, TRUOC, TRUOC.replace('\\\\p{M}', ''), 1)], r'✗ U10d dính dấu thanh'),
  ('VS-do-dai-7', [(MV, "{4,6})", "{4,7})", 1)], r'✗ U11 7 ký tự'),
  ('VS-duoi-4', [(MV, "{2,3}(?!", "{2,4}(?!", 1)], r'✗ U11b 4 ký tự'),
  # vòng sửa 1 (soát: 3 phép dọn chữ chưa có ca) — mỗi phép của dòng dọn chữ một đột biến
  ('VS-khong-quanh', [(MV, "chu.replace(QUANH_MA,", "chu.replace(MAU_MA,", 1)], r'✗ U4 mã giữa, phẩy hai bên'),
  ('VS-phay-mat', [(MV, "(m) => (m.includes(',') ? ', ' : ' ')", "() => ' '", 1)], r'✗ U4d'),
  ('VS-phay-them', [(MV, "(m) => (m.includes(',') ? ', ' : ' ')", "() => ', '", 1)], r'✗ U4b'),
  ('VS-phay-cuoi', [(MV, ".replace(/^[\\s,]+|[\\s,]+$/g, '')", ".trim()", 1)], r'✗ U4c'),
  ('VS-luon-phay', [(MV, "return conLai ? `${ma}, ${conLai}` : ma;", "return `${ma}, ${conLai}`;", 1)], r'✗ U4e'),
  ('VS-don-toan-chuoi', [(MV, ".replace(/^[\\s,]+|[\\s,]+$/g, '')", ".replace(/\\s+,/g, ',').replace(/^[\\s,]+|[\\s,]+$/g, '')", 1)], r'✗ U4f'),
  ('VS-hoa-thuong', [(MV, "m[0].toUpperCase()", "m[0]", 1)], r'✗ U5 mã chữ thường'),
  ('VS-dau-them-phay', [(MV, "  if (tim.length === 1 && tim[0].index === 0) return ma + chu.slice(tim[0][0].length);\n", '', 1)], r'✗ U6b'),
  ('VS-dau-mot-lan', [(MV, "if (tim.length === 1 && tim[0].index === 0)", "if (tim[0].index === 0)", 1)], r'✗ U6c'),
  ('VS-khong-chuoi', [(MV, "typeof chu !== 'string' || ", '', 1)], r'✗ U12 không phải chuỗi'),
  # vòng sửa 2 (soát vòng 2: biểu thức chạy trên chữ chưa giới hạn; mã lặp sát nhau; 5 ký hiệu regex chưa có ca)
  ('BV-tran', [(MV, " || chu.length > CHU_TOI_DA", '', 1)], r'✗ U13b dài 301'),
  ('VS-tran-bang', [(MV, "chu.length > CHU_TOI_DA", "chu.length >= CHU_TOI_DA", 1)], r'✗ U13a dài ĐÚNG 300'),
  ('VS-tran-qua-rong', [(MV, "const CHU_TOI_DA = 300;", "const CHU_TOI_DA = 100000;", 1)], r'✗ T6 chữ 30 k'),
  ('VS-ma-sat', [(MV, "`[\\\\s,]*(?:${MA}[\\\\s,]*)+`", "`[\\\\s,]*${MA}[\\\\s,]*`", 1)], r'✗ U4g'),
  ('VS-truoc-bo-cong', [(MV, TRUOC, TRUOC.replace('+])', '])'), 1)], r'✗ U10e'),
  ('VS-sau-bo-cong', [(MV, SAU, SAU.replace('+])', '])'), 1)], r'✗ U10f'),
  ('VS-rut-gon-3', [(MV, "{4,6})", "{3,6})", 1)], r'✗ U11c'),
  ('VS-duoi-1', [(MV, "{2,3}(?!", "{1,3}(?!", 1)], r'✗ U11d'),
  ('VS-duoi-2', [(MV, "{2,3}(?!", "{2}(?!", 1)], r'✗ U9d'),
  ('BV-goi-y-quay', [(KG, GOI_Y, '            {false && <div className="bh-ghi-chu-ngu">', 1)], r'✗ M1'),
  ('VS-goi-y-ca-cach-1', [(KG, GOI_Y, '            {<div className="bh-ghi-chu-ngu">', 1)], r'✗ M1'),
  ('VS-goi-y-chua-tai', [(KG, GOI_Y, '            {!ahamove?.goi_y && <div className="bh-ghi-chu-ngu">', 1)], r'✗ M1'),
  ('VS-goi-y-chu-thich', [(KG, GOI_Y, '            {/* ahamove && !ahamove.goi_y && <div className="bh-ghi-chu-ngu">', 1),
    (KG, 'máy tự xếp lên đầu</div>}', 'máy tự xếp lên đầu</div> */}', 1)], r'✗ M1'),
  ('BV-setChu', [(KG, SETCHU, "      if (r.can_xac_nhan) setCho(r); else gan(r);", 1)], r'✗ M2'),
  ('VS-setChu-chu-thich', [(KG, SETCHU, "      // " + SETCHU.strip() + "\n      if (r.can_xac_nhan) setCho(r); else gan(r);", 1)], r'✗ M2'),
  # vòng sửa 3 (soát vòng 3: 3 ký hiệu regex + ranh giới index chưa có ca; nhánh vẽ màn quầy chưa khoá)
  ('VS-sau-bo-M', [(MV, SAU, SAU.replace('\\\\p{M}', ''), 1)], r'✗ U10g'),
  ('VS-day-du-9', [(MV, "{8}|", "{8,9}|", 1)], r'✗ U11e 9 ký tự'),
  ('VS-cong-bat-ky', [(MV, ")\\\\+${KY_TU}", ")[+-]${KY_TU}", 1)], r'✗ U11f gạch nối'),
  ('VS-dau-index', [(MV, "tim[0].index === 0", "tim[0].index <= 1", 1)], r'✗ U6d'),
  ('VS-goi-y-trong-nhanh-goiY', [(KG, '            {ahamove && !ahamove.goi_y && <div className="bh-ghi-chu-ngu">', '            {goiY.length > 0 && ahamove && !ahamove.goi_y && <div className="bh-ghi-chu-ngu">', 1)], r'✗ M4a'),
  ('VS-tra-null', [(KG, '  return (\n    <div className="bh-chan-gio">', '  if (bat) return null;\n  return (\n    <div className="bh-chan-gio">', 1)], r'✗ M4a'),
  # vòng sửa 4 (soát cuối: bộ chữ chỉ khoá chiều NỚI) — thu hẹp bộ chữ
  ('VS-bo-chu-hep-8', [(MV, "const BO_CHU_MA = '23456789CFGHJMPQRVWX';", "const BO_CHU_MA = '2345679CFGHJMPQRVWX';", 1)], r'✗ U9e'),
  ('VS-bo-chu-hep-3', [(MV, "const BO_CHU_MA = '23456789CFGHJMPQRVWX';", "const BO_CHU_MA = '2456789CFGHJMPQRVWX';", 1)], r'✗ U9e'),
  ('VS-bo-chu-hep-W', [(MV, "const BO_CHU_MA = '23456789CFGHJMPQRVWX';", "const BO_CHU_MA = '23456789CFGHJMPQRVX';", 1)], r'✗ U9f'),
]


def ban_sao(thay):
  tmp = tempfile.mkdtemp(prefix='dotbien_gmd1_')
  for d in CHEP:
    shutil.copytree(os.path.join(GOC, d), os.path.join(tmp, d), ignore=shutil.ignore_patterns('node_modules'))
  os.makedirs(os.path.join(tmp, 'cong_cu'))
  shutil.copyfile(os.path.join(GOC, BAI), os.path.join(tmp, BAI))
  os.symlink(os.path.join(GOC, 'client', 'node_modules'), os.path.join(tmp, 'client', 'node_modules'))   # chỉ thư viện (esbuild, react) cho ca vẽ M4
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
  r = subprocess.run(['node', os.path.join(tmp, BAI)], cwd=tmp, capture_output=True, text=True, timeout=120)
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
    return ten, 'LẠC', 'quá hạn 120 s'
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
