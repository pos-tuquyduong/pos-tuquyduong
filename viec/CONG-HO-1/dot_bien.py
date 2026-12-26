#!/usr/bin/env python3
"""CONG-HO-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/CONG-HO-1/dot_bien.py [tên...]          (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/CONG-HO-1/dot_bien.py --liet-ke          (chỉ in danh sách)
    python3 viec/CONG-HO-1/dot_bien.py --help

Khuôn viec/TINGEE-1/dot_bien.py: chép server/, client/src/, bài thử, bộ kiểm (phép T1) và hướng dẫn (phép F1) ra thư mục tạm (BẢN CHÉP THẬT —
chỉ node_modules nối symlink), thay chuỗi (mỗi chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy bài thử TRONG bản sao.
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG.
Không đụng server/ thật, data/, Turso, không gọi Tingee.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
TG, CQ, GC = 'server/utils/tingee.js', 'server/utils/congQr.js', 'server/utils/giuCho.js'
TT, ST, DL = 'server/routes/thanh-toan.js', 'server/routes/settings.js', 'server/ho/duLieu.js'
JSX, KT, HD = 'client/src/pages/CaiDat/CongQr.jsx', 'kiem_tra_truoc_khi_giao.js', 'viec/CONG-HO-1/HUONG_DAN_CAI.md'
BAI = {'ch': 'cong_cu/thu_CONGHO1.js'}
CHEP = list(BAI.values()) + [KT, HD]

# (tên, bài, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── vế chặn lẫn hộ ở xuLyTienVe (thanh-toan.js) ──
  ('BV-VE-HO', 'ch', [(TT, '  if (hoTien !== hoPhien) {', '  if (false) {', 1)], r'✗ N4 tiền vào số HỘ 1'),
  ('VS-VE-HO-THEO-GIO', 'ch', [(TT, 'hoPhien = hoCuaPhien(p);', "hoPhien = await require('../ho/duLieu').hoLuc({ query }, getNow());", 1)], r'✗ N10 '),
  ('BV-SEPAY-HO1', 'ch', [(TT, 'const hoTien = t.ho ?? 1,', 'const hoTien = t.ho ?? hoCuaPhien(p),', 1)], r'✗ N15 phiên Tingee hộ 2'),
  ('VS-TEN-HO', 'ch', [(DL, "String(ds.find((h) => h.id === id)?.ten_ho_kd || '').trim() ||", "'' ||", 1)], r'✗ (N7|N9 GET|M1 hai hộ) '),
  # ── chữ ký + hộ của tin (tingee.js kiemBao / docBao) ──
  ('VS-KHOA-MOT', 'ch', [(TG, 'for (const h of cacHo()) { const k = cauHinh(h).khoa;', 'for (const h of [1]) { const k = cauHinh(h).khoa;', 1)], r'✗ N2 tin ký khoá hộ 2'),
  ('BV-HO-KY', 'ch', [(TG, 'const ho = hoKy.find(khopSo) ?? null;', 'const ho = cacHo().find(khopSo) ?? null;', 1)], r'✗ N3b '),
  ('BV-GOP-KHOA-CHUNG', 'ch', [(TG, 'theoKhoa.set(k, [...(theoKhoa.get(k) || []), h]);', 'theoKhoa.set(k, [h]);', 1)], r'✗ N8 '),
  ('VS-HO1-SO-GOC', 'ch', [(TG, '(h === 1 ? !!va && va === soCua(1) :', '(h === 1 ? !!(va || goc) && (va || goc) === soCua(1) :', 1)], r'✗ N18 hộ 1'),
  ('BV-HO2-SO-GOC', 'ch', [(TG, '(va ? va === soCua(h) : !!goc && goc === soCua(h))', 'va === soCua(h)', 1)], r'✗ N18 hộ 2 dùng số gốc'),
  ('VS-HO2-GOC-THANG-VA', 'ch', [(TG, '(va ? va === soCua(h) : !!goc && goc === soCua(h))', '(va === soCua(h) || goc === soCua(h))', 1)], r'✗ N18 hộ 2: VA có giá trị KHÁC'),
  ('VS-KHOA-TRUNG-CU', 'ch', [(TG, "khoa: `tingee:${hoKhoa === 1 ? '' : `ho${hoKhoa}:`}${b.transactionCode}`", 'khoa: `tingee:${b.transactionCode}`', 1)], r'✗ (N2 dòng báo|N13) '),
  ('VS-KHOA-MAC-DINH-HO1', 'ch', [(TG, 'const hoKhoa = ho ?? Math.min(...hoKy);', 'const hoKhoa = ho ?? 1;', 1)], r'✗ N19 '),
  ('VS-LO-KHOA-NHAT-KY', 'ch', [(TG, "if (khop(than)) return { cach: 'tho', hoKy };", "if (khop(than)) { console.warn('khoa', khoa); return { cach: 'tho', hoKy }; }", 1)], r'✗ X1 '),
  ('VS-VE-HO-BO-SDT', 'ch', [(TT, '  if (hoTien !== hoPhien) {', '  if (hoTien !== hoPhien && !p.phone) {', 1)], r'✗ N22 '),   # soát v1
  # ── cấu hình theo hộ (tingee.js) ──
  ('BV-TRUNG-SO', 'ch', [(TG, "trungVoi(ho) !== null ? 'trung_so' : null", "false ? 'trung_so' : null", 1)], r'✗ N9 '),
  ('VS-HO-KHONG-QUET-BIEN', 'ch', [(TG, '...Object.keys(process.env).map((k) => Number(MAU_BIEN_HO.exec(k)?.[1])).filter((n) => n >= 2)', '2', 1)], r'✗ N17b '),
  ('VS-KHOP-BO-DU-BIEN', 'ch', [(TG, ': daCauHinh(h) && (va ?', ': (va ?', 1)], r'✗ N20 '),   # soát v1
  ('VS-KHOP-BO-TRUNG', 'ch', [(TG, ': daCauHinh(h) && (va ?', ': duBien(cauHinh(h)) && (va ?', 1)], r'✗ N20b '),   # soát v2
  # ── tạo phiên / QR (giuCho.js, congQr.js) ──
  ('VS-BO-CHAN-SOM', 'ch', [(GC, "  if (cach === 'payos' && !cong?.daCauHinh()) return loi(503, 'PAYOS_CHUA_CAU_HINH', 'Chưa cài cổng QR chuyển khoản — dùng QR tĩnh của quán (xác nhận tay)');\n", '', 1)], r'✗ N21 '),   # soát v2: chặn sớm hộ 1 giữ nguyên (kế hoạch §2)
  ('VS-CHAN-SOM-SAU-PIN', 'ch', [(GC, "  if (cach === 'payos' && !cong?.daCauHinh()) return loi(503, 'PAYOS_CHUA_CAU_HINH', 'Chưa cài cổng QR chuyển khoản — dùng QR tĩnh của quán (xác nhận tay)');\n", '', 1), (GC, "  const ho = await hoLuc({ query }, now);\n", "  const ho = await hoLuc({ query }, now);\n  if (cach === 'payos' && !cong?.daCauHinh()) return loi(503, 'PAYOS_CHUA_CAU_HINH', 'Chưa cài cổng QR chuyển khoản — dùng QR tĩnh của quán (xác nhận tay)');\n", 1)], r'✗ N23 '),   # soát v3: thứ tự trước kiểm PIN (kế hoạch §2)
  ('BV-QR-HO', 'ch', [(GC, 'hetGiay, ho: hoCuaPhien(phien) });', 'hetGiay });', 1)], r'✗ N1 hộ 2 đang bán'),
  ('BV-NT4', 'ch', [(GC, "  if (cach === 'payos' && !coCongQr(ho)) {", '  if (false) {', 1)], r'✗ N7 '),
  ('BV-503-TEN', 'ch', [(GC, '«${tenHo(await dsHo({ query }), ho)}» ', '', 1)], r'✗ N7 '),
  ('VS-NT4-LO', 'ch', [(CQ, ": ho === 1 && congQr()?.daCauHinh() ? null : 'chua_cai'", ": congQr()?.daCauHinh() ? null : 'chua_cai'", 1)], r'✗ (N15 CONG_QR=sepay|N17 hộ 2 thiếu) '),
  # ── dòng Cổng QR (settings.js, CongQr.jsx) ──
  ('BV-CAC-HO', 'ch', [(ST, '    if (hoDung.length >= 2) {', '    if (false) {', 1)], r'✗ M1 hai hộ'),
  ('VS-CAC-HO-MOT-HO', 'ch', [(ST, '    if (hoDung.length >= 2) {', '    if (hoDung.length >= 1) {', 1)], r'✗ N16 '),
  ('VS-LO-SO-TK', 'ch', [(ST, '{ id: h.id, ten: tenHo(ho, h.id),', "{ id: h.id, cuoi: String(process.env.TINGEE_SO_TK || '').slice(-4), ten: tenHo(ho, h.id),", 1)], r'✗ M1 cong_qr không chứa'),
  ('BV-VE-JSX', 'ch', [(JSX, '  if (Array.isArray(cong.cac_ho)) {', '  if (false) {', 1)], r'✗ M2 vẽ hai hộ'),
  ('VS-JSX-TRUNG', 'ch', [(JSX, "h.loi === 'trung_so' ?", 'false ?', 1)], r'✗ M2 vẽ trùng số'),
  # ── bộ kiểm + hướng dẫn ──
  ('BV-BO-KIEM-CHAY-BAI', 'ch', [(KT, "chayBaiThat('cong_cu/thu_CONGHO1.js', MT_SACH);", "// chayBaiThat('cong_cu/thu_CONGHO1.js', MT_SACH);", 1)], r'✗ T1 '),
  ('VS-HUONG-DAN-DAN-CHAT', 'ch', [(HD, 'không dán vào chat', 'gửi qua chat cũng được', 1)], r'✗ F1 HUONG_DAN_CAI.md đủ'),
]


def ban_sao(thay):
  """Chép server/ + client/src/ + bài thử + bộ kiểm + hướng dẫn ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_congho1_')
  shutil.copytree(os.path.join(GOC, 'server'), os.path.join(tmp, 'server'), ignore=shutil.ignore_patterns('node_modules'))
  shutil.copytree(os.path.join(GOC, 'client', 'src'), os.path.join(tmp, 'client', 'src'))
  shutil.copytree(os.path.join(GOC, 'cong_cu', 'gia_lap'), os.path.join(tmp, 'cong_cu', 'gia_lap'))   # monThu + doiSoat.js nạp bat_bien.js ở đây
  for f in CHEP:
    os.makedirs(os.path.dirname(os.path.join(tmp, f)) or tmp, exist_ok=True)
    shutil.copyfile(os.path.join(GOC, f), os.path.join(tmp, f))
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


def chay_bai(tmp, bai):
  r = subprocess.run(['node', os.path.join(tmp, BAI[bai])], cwd=tmp, capture_output=True, text=True, timeout=300)
  return r.returncode, re.sub(r'\x1b\[[0-9;]*m', '', (r.stdout or '') + (r.stderr or ''))


def chay(ten, bai, thay, mau):
  tmp, loi = ban_sao(thay)
  try:
    if loi:
      return ten, 'HỎNG', loi
    ma, ra = chay_bai(tmp, bai)
    hong = [l.strip() for l in ra.splitlines() if '✗' in l]
    if not re.search(r'\d+ đạt · \d+ hỏng', ra) or 'Bài thử sập' in ra:
      return ten, 'LẠC', 'bài sập: ' + (hong[-1] if hong else ra.strip().splitlines()[-1][:160] if ra.strip() else '')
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
    ok, dong = True, []
    for bai in BAI:
      ma, ra = chay_bai(tmp, bai)
      m = re.search(r'(\d+) đạt · (\d+) hỏng', ra)
      ok = ok and ma == 0 and m is not None and m.group(2) == '0'
      dong.append(f'{bai}: ' + (m.group(0) if m else ra[-160:]) + ''.join(' | ' + l.strip()[:140] for l in ra.splitlines() if '✗' in l))
    return ok, ' · '.join(dong)
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


if __name__ == '__main__':
  if '--help' in sys.argv or '-h' in sys.argv:
    print(__doc__); sys.exit(0)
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
