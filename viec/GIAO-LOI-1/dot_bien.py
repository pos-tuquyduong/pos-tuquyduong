#!/usr/bin/env python3
"""GIAO-LOI-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/GIAO-LOI-1/dot_bien.py [tên...]          (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/GIAO-LOI-1/dot_bien.py --liet-ke          (chỉ in danh sách)

Khuôn viec/GIAO-TOA-DO-1/dot_bien.py: chép server/, client/src/pages/BanHang/KhungGiao.jsx, client/dist/assets, cong_cu/gia_lap và bài thử ra thư mục
tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink), thay chuỗi (mỗi chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy bài thử
TRONG bản sao. BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
AH, GH, RT = 'server/utils/ahamove.js', 'server/utils/giaoHang.js', 'server/routes/giao-hang.js'
KG = 'client/src/pages/BanHang/KhungGiao.jsx'
BAI = 'cong_cu/thu_GIAOLOI1.js'
CHEP_FILE = [BAI, KG]
CHEP_THU_MUC = ['server', 'client/dist/assets', 'cong_cu/gia_lap']

LA_BAN = "const laBan = (status) => status >= 500 || status === 429 || status === 408;"
LOG = "    console.warn(`[GIAO] ahamove_loi status=${r.status} ma=${maLoiAha(tho) || '-'}`);"
NEM = "    throw loi(laBan(r.status) ? 'AHAMOVE_BAN' : 'AHAMOVE_TU_CHOI', r.status);"
MA_RE = "/^(?=.*[A-Za-z])[A-Za-z0-9_]{1,40}$/"
CHU_BAN = "  BAN: 'Máy chủ Ahamove đang bận — đợi 1 phút rồi bấm lại',"
LY_DO = "const LY_DO_AHAMOVE = { AHAMOVE_BAN: 'ban', AHAMOVE_MAT_MANG: 'mat_mang' };"
GAN_LY_DO = "  kq.loi.ly_do = LY_DO_AHAMOVE[e.code] || 'tu_choi';"
XE_TRA = "    return loiAhamove(e, CHU_AHAMOVE.TU_CHOI_GOI_XE);"
XE_THE = "chuAhamove(e.code, CHU_AHAMOVE.TU_CHOI_GOI_XE), c.id, khoa]);"
TRA = "res.status(kq.loi.status).json(kq.loi.ly_do ? { ...kq.loi.body, ly_do: kq.loi.ly_do } : kq.loi.body)"
MAN = "              Cách quán <b>{cho.km} km</b> · {vnd(cho.phi)}"

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  ('VS-5xx-tu-choi', [(AH, LA_BAN, "const laBan = (status) => status === 429 || status === 408;", 1)], r'✗ B1 HTTP 500'),
  ('VS-nguong-499', [(AH, LA_BAN, LA_BAN.replace('>= 500', '>= 499'), 1)], r'✗ B6 HTTP 499'),
  ('VS-thieu-429', [(AH, LA_BAN, LA_BAN.replace(' || status === 429', ''), 1)], r'✗ B4 HTTP 429'),
  ('VS-thieu-408', [(AH, LA_BAN, LA_BAN.replace(' || status === 408', ''), 1)], r'✗ B5 HTTP 408'),
  ('BV-phan-loai', [(AH, NEM, "    throw loi('AHAMOVE_TU_CHOI', r.status);", 1)], r'✗ B1 HTTP 500'),
  ('BV-log', [(AH, LOG + "\n", '', 1)], r'✗ L1 HTTP 500'),
  ('VS-log-than', [(AH, LOG, LOG.replace("|| '-'}`", "|| '-'} ${tho}`"), 1)], r'✗ L2 cả nhật ký'),
  ('VS-ma-tho', [(AH, MA_RE, "/^[\\s\\S]{1,200}$/", 1)], r'✗ L3 `code` là câu có dấu cách'),
  ('VS-doi-chu', [(GH, CHU_BAN, CHU_BAN.replace('đợi 1 phút', 'đợi một lát'), 1)], r'✗ B1 HTTP 500'),
  ('VS-mat-mang-tu-choi', [(GH, LY_DO, "const LY_DO_AHAMOVE = { AHAMOVE_BAN: 'ban' };", 1)], r'✗ B9 đứt kết nối'),
  ('VS-ly-do-vao-body', [(GH, GAN_LY_DO, "  kq.loi.body.ly_do = LY_DO_AHAMOVE[e.code] || 'tu_choi';", 1)], r'✗ KH1 App KH'),
  ('BV-ly-do-quay', [(RT, TRA, "res.status(kq.loi.status).json(kq.loi.body)", 1)], r'✗ B1 HTTP 500'),
  ('VS-goi-xe-chu-dia-chi', [(GH, XE_TRA, "    return loiAhamove(e);", 1)], r'✗ X2 tạo chuyến Ahamove 400'),
  ('VS-the-chu-cu', [(GH, XE_THE, "'Ahamove từ chối gọi xe — thử lại', c.id, khoa]);", 1)], r'✗ X1 tạo chuyến Ahamove 500'),
  # vòng sửa 1 (soát: luồng "phải KHÔNG đổi" chưa có đột biến) — đưa đúng phương án phiếu A1 nguyên văn / gỡ từng vế cũ
  ('VS-mat-mang-thanh-ban', [(AH, "    throw loi('AHAMOVE_MAT_MANG', r?.status || 0);", "    throw loi('AHAMOVE_BAN', r?.status || 0);", 1)], r'✗ X3 \(KHÔNG đổi\)'),
  ('VS-bo-lay-lai-token', [(AH, "      if (e.status !== 401 || lan > 0) throw e;", "      throw e;", 1)], r'✗ K2 token hết hạn'),
  ('VS-huy-4xx-ban', [(GH, "    return e.code === 'AHAMOVE_TU_CHOI' ? loi(409,", "    return e.code === 'AHAMOVE_BAN' ? loi(409,", 1)], r'✗ U1 \(KHÔNG đổi\)'),
  # vòng sửa 2 (soát vòng 2: đột biến tự dựng SỐNG) — gỡ vế "phải có chữ cái" của mã lỗi → SĐT lên log
  ('VS-bo-ve-chu-cai', [(AH, MA_RE, "/^[A-Za-z0-9_]{1,40}$/", 1)], r'✗ L3b `code` là SĐT'),
  # vòng sửa 4 (soát vòng 3: đột biến tự dựng SỐNG) — gỡ trần 40 ký tự / gỡ kiểm kiểu chữ của mã lỗi
  ('VS-bo-tran-40', [(AH, MA_RE, "/^(?=.*[A-Za-z])[A-Za-z0-9_]+$/", 1)], r'✗ L5 `code` 41 ký tự'),
  ('VS-bo-typeof', [(AH, "  return typeof c === 'string' && " + MA_RE, "  return " + MA_RE, 1)], r'✗ L6b `code` không phải chữ'),
  ('BV-man', [(KG, MAN, "              Ahamove hiểu: <b>{cho.dia_chi_ahamove || cho.dia_chi}</b> · {cho.km} km · {vnd(cho.phi)}", 1)], r'✗ M1 KhungGiao'),
]


def ban_sao(thay):
  tmp = tempfile.mkdtemp(prefix='dotbien_gl1_')
  for d in CHEP_THU_MUC:
    shutil.copytree(os.path.join(GOC, d), os.path.join(tmp, d), ignore=shutil.ignore_patterns('node_modules'))
  for f in CHEP_FILE:
    os.makedirs(os.path.dirname(os.path.join(tmp, f)), exist_ok=True)
    shutil.copyfile(os.path.join(GOC, f), os.path.join(tmp, f))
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


def chay_bai(tmp):
  r = subprocess.run(['node', os.path.join(tmp, BAI)], cwd=tmp, capture_output=True, text=True, timeout=300)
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
    return ten, 'LẠC', 'quá hạn 300 s'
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
