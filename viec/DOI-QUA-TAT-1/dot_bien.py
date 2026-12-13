#!/usr/bin/env python3
"""DOI-QUA-TAT-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/DOI-QUA-TAT-1/dot_bien.py [tên...]      (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/DOI-QUA-TAT-1/dot_bien.py --liet-ke      (chỉ in danh sách)
    python3 viec/DOI-QUA-TAT-1/dot_bien.py --help

Khuôn viec/DOI-DIEM-1/dot_bien.py: chép server/ + client/src/ + cong_cu/gia_lap/ ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối
symlink; đích ghi kiểm realpath nằm trong thư mục tạm, K5), thay chuỗi (mỗi chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy
`node cong_cu/thu_DOIQUATAT1.js --may-chu <bản sao>/server` (bài đọc client/src cạnh <bản sao>/server).
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG.
Không đụng server/ thật, data/, Turso.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
DQ, KH, LY = 'server/utils/doiQua.js', 'server/routes/kh/index.js', 'server/routes/loyalty.js'
ST, DQC = 'server/routes/settings.js', 'client/src/components/DoiQua.jsx'
NK, AKH = 'server/utils/nhatKyCaiDat.js', 'client/src/pages/CaiDat/AppKhachHang.jsx'

CHAN = "  if (!(await doiQuaBat())) return loi('DOI_QUA_TAT');   // TRƯỚC tra quà và kiểm PIN: tắt thì không tốn lượt thử PIN của khách\n"
CUA_APP = "    tra(res, await doiQua.doiQua({ phone: req.khach.phone, rewardId"
CUA_QUAY_1 = "    tra(res, await doiQua({ phone, rewardId, pin: req.body.pin"
CUA_QUAY_2 = "    tra(res, await doiQua({ phone, rewardId: parseInt(b.reward_id, 10) || 0"
TRA_TAT = "    if (!(await %s())) return tra(res, { status: 403, body: { error: 'Quán đang tạm dừng đổi quà.', code: 'DOI_QUA_TAT' } });\n"
DONG_QUYEN = "KHOA_DOI_QUA in settings && req.user.role !== 'owner'"

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── Máy chủ: một dòng chặn ở hàm chung ──
  ('BV-CHAN-DOI', [(DQ, CHAN, '', 1)], r'✗ C[789] '),
  ('VS-CHAN-SAU-PIN', [(DQ, CHAN, '', 1),
                      (DQ, "  await hoanTruocKhiDoc(phone);\n  const bam =", CHAN + "  await hoanTruocKhiDoc(phone);\n  const bam =", 1)], r'✗ C8 '),
  ('VS-CHI-CHAN-APP', [(DQ, CHAN, '', 1), (KH, CUA_APP, TRA_TAT % 'doiQua.doiQuaBat' + CUA_APP, 1)], r'✗ C[89] '),
  ('VS-CHI-CHAN-QUAY', [(DQ, CHAN, '', 1), (LY, CUA_QUAY_1, TRA_TAT % 'require(\'../utils/doiQua\').doiQuaBat' + CUA_QUAY_1, 1),
                       (LY, CUA_QUAY_2, TRA_TAT % 'require(\'../utils/doiQua\').doiQuaBat' + CUA_QUAY_2, 1)], r'✗ C7 '),
  # ── Máy chủ: đọc kho quà ──
  ('BV-DS-RONG', [(DQ, 'const qua = !bat ? [] : await query(', 'const qua = await query(', 1)], r'✗ C6a '),
  ('VS-DS-MAT-DIEM', [(DQ, '    diem,\n    doi_qua_bat: bat,', '    diem: bat ? diem : 0,\n    doi_qua_bat: bat,', 1)], r'✗ C6a '),
  # ── Mặc định + luồng hợp lệ ──
  ('VS-MAC-DINH-TAT', [(DQ, "?.value !== '0';", "?.value === '1';", 1)], r'✗ C1[ab] '),
  ('VS-CHAN-GIAO-QUA', [(DQ, 'async function giaoQua(id, nguoi) {\n', "async function giaoQua(id, nguoi) {\n" + CHAN, 1)], r'✗ C14 '),
  # ── Quyền chủ quán ──
  ('BV-QUYEN-CHU', [(ST, DONG_QUYEN, "false && " + DONG_QUYEN, 1)], r'✗ C2a '),
  ('VS-QUYEN-QUAN-LY', [(ST, DONG_QUYEN, "KHOA_DOI_QUA in settings && !['owner', 'manager'].includes(req.user.role)", 1)], r'✗ C2a '),
  # ── Cài đặt: kiểm giá trị + nhật ký + khôi phục (vòng sửa 1 — soát độc lập) ──
  ('BV-KIEM-0-1', [(ST, ' || key === KHOA_THE_VI || key === KHOA_DOI_QUA)', ' || key === KHOA_THE_VI)', 1)], r'✗ C3a '),
  ('BV-NHAT-KY-MAN', [(NK, '|kh_cho_xoa_tai_khoan|doi_qua_bat)$/', '|kh_cho_xoa_tai_khoan)$/', 1)], r'✗ C4 '),
  ('BV-KHOI-PHUC', [(NK, " || k === 'doi_qua_bat',", ',', 1)], r'✗ C5b '),
  ('VS-APP-LUON-BAT', [(AKH, "setDoiQua(r.data?.value !== '0')", 'setDoiQua(true)', 1)], r'✗ C5d '),
  # ── Quầy ──
  ('BV-QUAY-DONG-MO', [(DQC, '      if (r.doi_qua_bat === false) setMo(false);', '', 1)], r'✗ C11d '),
  ('BV-QUAY-NUT', [(DQC, 'disabled={tat} onClick={moDong}', 'onClick={moDong}', 1)], r'✗ C11a '),
  ('VS-QUAY-AN-QUA-CHO-NHAN', [(DQC, '{choNhan.length > 0 && (', '{!tat && choNhan.length > 0 && (', 1)], r'✗ C11a '),
]


def ban_sao(thay):
  """Chép server/ + client/src/ + cong_cu/gia_lap/ ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_doiquatat1_')
  shutil.copytree(os.path.join(GOC, 'server'), os.path.join(tmp, 'server'), ignore=shutil.ignore_patterns('node_modules'))
  shutil.copytree(os.path.join(GOC, 'client', 'src'), os.path.join(tmp, 'client', 'src'))
  shutil.copytree(os.path.join(GOC, 'cong_cu', 'gia_lap'), os.path.join(tmp, 'cong_cu', 'gia_lap'))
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
  return ['node', os.path.join(GOC, 'cong_cu', 'thu_DOIQUATAT1.js'), '--may-chu', os.path.join(tmp, 'server')]


def tong(ra):
  return re.search(r'(\d+) đạt · (\d+) hỏng', re.sub(r'\x1b\[\d+m', '', ra))


def chay(ten, thay, mau):
  tmp, loi = ban_sao(thay)
  try:
    if loi:
      return ten, 'HỎNG', loi
    r = subprocess.run(lenh(tmp), cwd=GOC, capture_output=True, text=True, timeout=300)
    ra = re.sub(r'\x1b\[\d+m', '', (r.stdout or '') + (r.stderr or ''))
    hong = [l.strip() for l in ra.splitlines() if '✗' in l]
    if not tong(ra):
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
    m = tong(ra)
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
  ds = [d for d in DOT_BIEN if d[0] in chon] if chon else DOT_BIEN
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
