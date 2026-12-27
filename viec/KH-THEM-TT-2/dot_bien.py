#!/usr/bin/env python3
"""KH-THEM-TT-2 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/KH-THEM-TT-2/dot_bien.py [tên...]       (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/KH-THEM-TT-2/dot_bien.py --phan 1/3     (chia ba phần chạy song song)
    python3 viec/KH-THEM-TT-2/dot_bien.py --liet-ke      (chỉ in danh sách)

Khuôn viec/COMBO-1c/dot_bien.py: chép server/ + cong_cu/ + client/ ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink), thay chuỗi (mỗi chuỗi phải
khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy cong_cu/thu_KHTHEMTT2.js TRONG bản sao (`--chi` các mục ở cột cuối; `thu_…` = trọn bài khác).
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG. Không đụng kho thật, data/, Turso.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
DA, BN, HK = 'server/utils/donApp.js', 'cong_cu/khop/bang_noi.js', 'HOP_DONG_API_KH.md'
MP = "hoan_vao_tai_khoan_mot_phan: tt === 'da_huy' ? 0 : (ext?.hoanVaoVi ?? 0),"
DEN = 'den_bu: ext?.den ?? 0,'
SAU = 'Math.max(0, (sauHoan ?? tom.da_tra) - tom.den_bu)'
GOM = "if (h.cach === 'vao_vi') e.hoanVaoVi = (e.hoanVaoVi || 0) + Number(h.so_tien);\n    else (e.hoanNgoai"
JO = 'JOIN pos_orders o ON o.id = t.order_id AND o.customer_phone = t.customer_phone\n      WHERE t.type IN'

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗, mục chạy)
DOT_BIEN = [
  # ── 1 · hoan_vao_tai_khoan_mot_phan ──
  ('BV-MP', [(DA, MP, '', 1)], r'✗ B1 ', 'A1,B1'),
  ('BV-MP-SO-KHONG', [(DA, MP, 'hoan_vao_tai_khoan_mot_phan: 0,', 1)], r'✗ B1 ', 'A1,B1'),
  ('VS-MP-CA-DON-HUY', [(DA, MP, 'hoan_vao_tai_khoan_mot_phan: ext?.hoanVaoVi ?? 0,', 1)], r'✗ B5 ', 'B4,B5'),                 # App cộng hai lần
  ('VS-MP-LAY-SO-VI', [(DA, MP, "hoan_vao_tai_khoan_mot_phan: tt === 'da_huy' ? 0 : (ext?.hoan ?? 0),", 1)], r'✗ D8 ', 'B1,D8'),  # tiền kết thúc gói lẫn vào
  ('VS-MP-NULL', [(DA, MP, "hoan_vao_tai_khoan_mot_phan: tt === 'da_huy' ? 0 : (ext?.hoanVaoVi ?? null),", 1)], r'✗ A2 ', 'A2'),
  ('VS-MP-LAN-CUOI', [(DA, 'e.hoanVaoVi = (e.hoanVaoVi || 0) + Number(h.so_tien);', 'e.hoanVaoVi = Number(h.so_tien);', 1)], r'✗ B2 ', 'B1,B2'),
  ('VS-MP-MOI-CACH', [(DA, GOM, 'e.hoanVaoVi = (e.hoanVaoVi || 0) + Number(h.so_tien);\n    if (h.cach !== \'vao_vi\') (e.hoanNgoai', 1)], r'✗ B3 ', 'B1,B3'),  # tiền mặt / CK cũng tính
  ('VS-NGOAI-LAN-VAO-VI', [(DA, GOM, GOM.replace('\n    else (', '\n    ('), 1)], r'✗ B1 ', 'A1,B1'),                              # hoan_ngoai[] lẫn khoản vào tài khoản
  ('VS-LO-SO-TK', [(DA, 'SELECT order_id, so_tien, cach, luc FROM pos_hoan_tien', 'SELECT order_id, so_tien, cach, luc, tai_khoan FROM pos_hoan_tien', 1),
    (DA, 'cach: h.cach, luc: h.luc })', 'cach: h.cach, luc: h.luc, tai_khoan: h.tai_khoan })', 1)], r'✗ H31 ', 'thu_HOANTIEN2'),   # thay VS-APP-LO-SO-TK của HOAN-TIEN-2 (neo rữa)
  # ── 2 · den_bu ──
  ('BV-DEN', [(DA, DEN, 'den_bu: 0,', 1)], r'✗ C1 ', 'A1,C1'),
  ('VS-DEN-LAN-VAO-HOAN', [(DA, "CASE WHEN t.type = 'refund' THEN t.amount", 'CASE WHEN 1 THEN t.amount', 1)], r'✗ C4 ', 'B5,C4'),
  ('VS-HOAN-LAN-VAO-DEN', [(DA, "CASE WHEN t.type = 'compensation' THEN t.amount", 'CASE WHEN 1 THEN t.amount', 1)], r'✗ B1 ', 'B1,C1'),
  ('VS-DEN-BO-DON-HUY', [(DA, DEN, "den_bu: tt === 'da_huy' ? 0 : (ext?.den ?? 0),", 1)], r'✗ C4 ', 'C1,C4'),
  ('VS-DEN-CA-VI-ME', [(DA, JO, JO.replace(' AND o.customer_phone = t.customer_phone', ''), 1)], r'✗ D2d ', 'D2'),               # tiền đền về ví mẹ
  ('VS-DEN-NULL', [(DA, DEN, 'den_bu: ext?.den ?? null,', 1)], r'✗ A1a ', 'A1'),
  # ── 3 · da_tra_sau_hoan ──
  ('BV-SAU', [(DA, SAU, 'Math.max(0, sauHoan ?? tom.da_tra)', 1)], r'✗ C1 ', 'A1,C1'),
  ('VS-SAU-CHI-KHI-CO-HOAN', [(DA, SAU, 'Math.max(0, sauHoan != null ? sauHoan - tom.den_bu : tom.da_tra)', 1)], r'✗ C1 ', 'C1,C2'),   # chỉ trừ đền khi đã có khoản hoàn
  ('VS-SAU-CHI-KHI-KHONG-HOAN', [(DA, SAU, 'Math.max(0, sauHoan ?? tom.da_tra - tom.den_bu)', 1)], r'✗ C2 ', 'C1,C2'),
  ('VS-SAU-BO-HOAN', [(DA, SAU, 'Math.max(0, tom.da_tra - tom.den_bu)', 1)], r'✗ B1 ', 'B1,C1'),
  ('VS-SAU-AM', [(DA, SAU, '((sauHoan ?? tom.da_tra) - tom.den_bu)', 1)], r'✗ D10 ', 'C1,D10'),
  ('VS-SAU-TRU-HAI-LAN', [(DA, SAU, 'Math.max(0, (sauHoan ?? tom.da_tra) - tom.den_bu - (tom.hoan_vao_tai_khoan ?? 0))', 1)], r'✗ C4 ', 'C1,C4'),   # đền rồi huỷ
  ('VS-SAU-TRU-MOT-PHAN-LAN-HAI', [(DA, SAU, 'Math.max(0, (sauHoan ?? tom.da_tra) - tom.den_bu - tom.hoan_vao_tai_khoan_mot_phan)', 1)], r'✗ B1 ', 'B1,C1'),
  # ── 4 · hợp đồng + bảng xếp trường ──
  ('BV-HD-PHIEN-BAN', [(HK, 'PHIEN_BAN: 75', 'PHIEN_BAN: 74', 1)], r'✗ B11 ', 'thu_LOINHO1'),
  ('BV-HD-MAY-DOC', [(HK, '"don.den_bu", ', '', 1)], r'✗ v75', 'thu_HOPDONG_KH'),
  ('VS-HD-V70-CU', [(HK, 'trừ thêm phần đền (`den_bu`), và', 'có thêm (`den_bu`), và', 1)], r'✗ v75', 'thu_HOPDONG_KH'),
  ('VS-HD-V70-CAU-SAI', [(HK, 'Đơn chưa có khoản hoàn nào và chưa được đền → bằng', 'Đơn chưa có khoản hoàn nào → bằng', 1)], r'✗ v75', 'thu_HOPDONG_KH'),
  ('BV-HD-V60', [(HK, '; đơn CHƯA huỷ: từ v75 xem `hoan_vao_tai_khoan_mot_phan`', '', 1)], r'✗ v75', 'thu_HOPDONG_KH'),
  ('BV-BANG-LA-MP', [(BN, "['hoan_vao_tai_khoan_mot_phan', cho('2c', 'hoàn tiền')], ", '', 1)], r'✗ ', 'thu_KHOPTIEN2'),
  ('BV-BANG-LA', [(BN, "['den_bu', cho('2c', 'hoàn tiền')], ", '', 1)], r'✗ ', 'thu_KHOPTIEN2'),
]


def ban_sao(thay):
  """Chép server/ + cong_cu/ + client/ ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_khthemtt2_')
  bo = shutil.ignore_patterns('node_modules')
  for d in ('server', 'cong_cu', 'client'):
    shutil.copytree(os.path.join(GOC, d), os.path.join(tmp, d), ignore=bo)
  os.mkdir(os.path.join(tmp, 'tu_chay'))
  shutil.copy(os.path.join(GOC, 'HOP_DONG_API_KH.md'), tmp)
  shutil.copy(os.path.join(GOC, 'tu_chay', 'cau_hinh.json'), os.path.join(tmp, 'tu_chay'))   # giả lập đọc tên miền thật ở đây để TỪ CHỐI chạy trên máy thật
  for d in ('node_modules', 'client/node_modules'):
    os.symlink(os.path.join(GOC, d), os.path.join(tmp, d))
  for f, goc, moi, n in thay:
    p = os.path.join(tmp, f)
    if not os.path.realpath(p).startswith(os.path.realpath(tmp) + os.sep):
      return tmp, f'{f}: đích ghi nằm NGOÀI thư mục tạm'   # K5
    s = open(p, encoding='utf-8').read()
    if s.count(goc) != n:
      return tmp, f'{f}: khớp {s.count(goc)} lần, cần {n}: {goc[:60]}'
    open(p, 'w', encoding='utf-8').write(s.replace(goc, moi))
  return tmp, None


def chay_bai(tmp, muc):
  """→ (mã thoát, dòng đỏ [..], dòng tổng | None). Dòng đỏ = MỞ ĐẦU bằng ✗ ."""
  bai = [f'{muc}.js'] if muc.startswith('thu_') else ['thu_KHTHEMTT2.js', '--chi', muc]   # mục tên 'thu_…' = chạy TRỌN bài khác
  r = subprocess.run(['node', os.path.join(tmp, 'cong_cu', bai[0]), *bai[1:]], cwd=tmp, capture_output=True, text=True, timeout=300)
  ra = re.sub(r'\x1b\[\d+m', '', (r.stdout or '') + (r.stderr or ''))
  m = re.search(r'\d+ đạt · \d+ hỏng', ra)
  return r.returncode, [l.strip() for l in ra.splitlines() if l.strip().startswith('✗')], m and m.group(0)


def chay(ten, thay, mau, muc):
  tmp, loi = ban_sao(thay)
  try:
    if loi:
      return ten, 'HỎNG', loi
    ma, hong, tong = chay_bai(tmp, muc)
    if not tong:
      return ten, 'LẠC', 'bài sập (không có dòng tổng): ' + ' '.join(hong)[-160:]
    if ma == 0:
      return ten, 'SỐNG', 'bài xanh trọn'
    khop = [l for l in hong if re.search(mau, l)]
    ids = ' '.join(dict.fromkeys(re.findall(r'✗ (\S+)', '\n'.join(hong))))   # in MỌI ca đỏ
    return (ten, 'BẮT', f'{khop[0][:110]} · đỏ: {ids}') if khop else (ten, 'LẠC', f'đỏ nhưng không khớp {mau}: ' + ' | '.join(h[:160] for h in hong[:3]))
  except subprocess.TimeoutExpired:
    return ten, 'LẠC', 'quá hạn 300 s'
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


def doi_chung(muc):
  tmp, _ = ban_sao([])
  try:
    ma, hong, tong = chay_bai(tmp, muc)
    return ma == 0 and not hong and bool(tong), tong or ' '.join(hong)[-200:]
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


if __name__ == '__main__':
  if '--help' in sys.argv or '-h' in sys.argv:
    print(__doc__); sys.exit(0)
  if '--liet-ke' in sys.argv:
    for t, *_ in DOT_BIEN: print(t)
    sys.exit(0)
  doi, ds = sys.argv[1:], DOT_BIEN
  if '--phan' in doi:
    i, n = map(int, doi[doi.index('--phan') + 1].split('/'))
    ds = DOT_BIEN[i - 1::n]
  elif doi:
    ds = [d for d in DOT_BIEN if d[0] in doi]
    if len(ds) != len(doi):
      sys.exit('tên không có trong danh sách: ' + ', '.join(set(doi) - {d[0] for d in ds}))
  # ĐỐI CHỨNG: bản chưa đột biến phải xanh ở ĐÚNG các mục sắp chạy
  muc = {d[3] for d in ds}
  for m in [','.join(sorted(x for x in muc if not x.startswith('thu_'))), *sorted(x for x in muc if x.startswith('thu_'))]:
    if not m: continue
    ok, dong = doi_chung(m)
    print(f'ĐỐI CHỨNG {m if m.startswith("thu_") else "thu_KHTHEMTT2 --chi " + m} (bản chưa đột biến): {"XANH" if ok else "ĐỎ"} · {dong}', flush=True)
    if not ok:
      sys.exit('đối chứng đỏ — không chạy đột biến (K3)')
  with ThreadPoolExecutor(max_workers=2) as ex:
    kq = list(ex.map(lambda d: chay(*d), ds))
  for ten, tt, ghi in kq: print(f'{tt:5} {ten} — {ghi}')
  dem = {t: sum(1 for _, x, _ in kq if x == t) for t in ('BẮT', 'SỐNG', 'HỎNG', 'LẠC')}
  print(f'TỔNG {len(kq)} đột biến · BẮT {dem["BẮT"]} · SỐNG {dem["SỐNG"]} · HỎNG {dem["HỎNG"]} · LẠC {dem["LẠC"]}')
  sys.exit(0 if dem['BẮT'] == len(kq) else 1)
