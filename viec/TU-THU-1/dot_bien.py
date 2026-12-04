#!/usr/bin/env python3
"""TU-THU-1 (A7) — bài thử của CHÍNH bộ tự thử: làm hỏng một màn → bộ tự thử phải ĐỎ ĐÚNG bước; gỡ (đối chứng) → xanh. Chạy ở GỐC kho:
    python3 viec/TU-THU-1/dot_bien.py [tên...]      (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/TU-THU-1/dot_bien.py --liet-ke

Khuôn viec/NAP-1/dot_bien.py: chép server/, cong_cu/gia_lap/, cong_cu/tu_thu/, client/ (trừ node_modules) ra thư mục tạm — BẢN CHÉP THẬT,
chỉ node_modules nối symlink; thay chuỗi (khớp ĐÚNG số lần ghi sẵn, không khớp = HỎNG); đột biến đụng client/src thì dựng lại client/dist
TRONG bản sao; chạy `node cong_cu/tu_thu/chay.js` TRONG bản sao. BẮT = thoát 1 VÀ có dòng `✗` khớp mẫu đúng bước. Bộ sập (không có dòng
`Tự thử: ĐẠT x / y`) hoặc đỏ sai bước = LẠC. Xanh trọn = SỐNG. Không đụng server/, client/ thật, data/, Turso.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
TT = 'client/src/pages/BanHang/ThuTien.jsx'
TTO = 'server/routes/thanh-toan.js'
CH = 'cong_cu/tu_thu/chay.js'
GL = 'cong_cu/gia_lap/chay.js'
HAN_GIAY = 900
# bài chạy trong bản sao: 'bo' = cả bộ tự thử bằng trình duyệt (A7) · 'khung' = cong_cu/tu_thu/thu_tu_thu.js (bài thử của khung, không trình duyệt)
BAI = {'bo': (['cong_cu/tu_thu/chay.js', '--ra', 'bao_cao'], r'Tự thử: ĐẠT (\d+) / (\d+) bước', (0, 1)),
       'khung': (['cong_cu/tu_thu/thu_tu_thu.js'], r'(\d+) đạt · (\d+) hỏng', (0, 1)),
       'mt': (['viec/TU-THU-1/thu_khoa_mt.js'], r'(\d+) đạt · (\d+) hỏng', (0, 1))}   # phép MT_SACH của bộ kiểm (soát vòng 2)

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗, bài)
DOT_BIEN = [
  # phiếu A7: "nút Thu tiền không gọi máy chủ" — nút Đã nhận tiền bấm được mà không gửi gì
  ('BV-nut-da-nhan-tien', [(TT, "onClick={() => onThu({ cach: 'tien_mat', khachDua: dua })}>Đã nhận tiền",
                            "onClick={() => {}}>Đã nhận tiền", 1)],
   r'✗ 02_ban_hang_tien_mat \[may_tinh\] · Đã nhận tiền', 'bo'),
  # máy chủ bỏ qua mọi tin báo tiền về của SePay → màn QR không bao giờ sang Đã thanh toán
  ('VS-bo-qua-tien-ve', [(TTO, "boQua: !d.vao ? 'SePay báo tiền ra'", "boQua: d.vao ? 'SePay báo tiền ra'", 1)],
   r'✗ 04_ban_hang_ck_ma_hang \[may_tinh\] · khách chuyển khoản', 'bo'),
  # trình duyệt bỏ proxy chết → trang không route() ra được ngoài (kịch bản 00 bắt)
  ('BV-trinh-duyet-proxy', [(CH, "chromium.launch({ proxy: { server: 'http://127.0.0.1:9', bypass: '127.0.0.1,localhost' } })", "chromium.launch()", 1)],
   r'✗ 00_chan_mang \[may_tinh\] · trang KHÔNG route', 'bo'),
  # ── khung: mỗi phép an toàn / hợp đồng của bộ tự thử ──
  ('VS-noi-bo-tien-to', [(CH, "try { return ['127.0.0.1', 'localhost'].includes(new URL(String(u)).hostname); }",
                          "try { return /^https?:\\/\\/(127\\.0\\.0\\.1|localhost)/.test(String(u)); }", 1)], r'✗ N1 ', 'khung'),
  ('BV-khoa-fetch', [(CH, "globalThis.fetch = (u, ...a) =>", "globalThis.fetchKhoa = (u, ...a) =>", 1)], r'✗ N2 ', 'khung'),
  ('BV-khoa-dns', [(CH, "dns.lookup = (ten, ...a) =>", "dns.lookupKhoa = (ten, ...a) =>", 1)], r'✗ N3 ', 'khung'),
  ('VS-xoa-bien-sot-kh', [('cong_cu/tu_thu/ahamove_gia.js', "PAYOS_|KH_JWT_|", "PAYOS_|", 1)], r'✗ A1 ', 'khung'),
  ('VS-xoa-bien-sot-sepay', [('cong_cu/tu_thu/ahamove_gia.js', "/^(AHAMOVE_|SEPAY_|TINGEE_", "/^(AHAMOVE_|TINGEE_", 1)], r'✗ A1 ', 'khung'),
  ('VS-ky-thieu-gio', [('cong_cu/tu_thu/ngan_hang_gia.js', "update(`${ts}.${than}`)", "update(than)", 1)], r'✗ B1 ', 'khung'),
  ('BV-thoat-html-ly-do', [('cong_cu/tu_thu/bao_cao.js', "${thoat(b.lyDo)}", "${b.lyDo}", 1)], r'✗ R1 ', 'khung'),
  ('VS-main-thieu-db', [(GL, "if (moThu) return { goc, ctx, db };", "if (moThu) return { goc, ctx };", 1)], r'✗ G1 ', 'khung'),
  # vòng sửa 1: --ra vào thư mục có file lạ phải TỪ CHỐI (không xoá thẳng)
  ('BV-ra-xoa-thang', [(CH, "if (co.length && !co.includes(DAU_BAO_CAO)) throw", "if (false) throw", 1)], r'✗ R2 ', 'khung'),
  # vòng sửa 1: phép "không đỏ" chỉ thấy .thong-bao-loi → lỗi Kho / Bán hàng / Màn khách lọt (kịch bản 00 bước 2 bắt)
  ('VS-khong-do-chi-thong-bao', [(CH, "const LOP_LOI = '.thong-bao-loi, .loi-o, .kho-loi, .bh-loi, .bh-loi-nho, .gh-loi, .mk-loi, .login-error, .alert-danger';",
                                  "const LOP_LOI = '.thong-bao-loi';", 1)], r'✗ 00_chan_mang \[may_tinh\] · phép "không đỏ"', 'bo'),
  # vòng sửa 2: chính t.buoc tự kiểm không đỏ cuối bước (gỡ) / bỏ qua choDo (vá sai); choSo luôn qua / so đuôi chuỗi
  ('BV-buoc-bo-khongDo', [(CH, "if (!tuy.choDo) await t.khongDo();", "/* bỏ tự kiểm */", 1)], r'✗ 00_chan_mang \[may_tinh\] · bộ công cụ', 'bo'),
  ('VS-buoc-bo-qua-choDo', [(CH, "if (!tuy.choDo) await t.khongDo();", "await t.khongDo();", 1)], r'✗ 00_chan_mang \[may_tinh\] · bộ công cụ', 'bo'),
  ('BV-cho-so-luon-qua', [(CH, "async choSo(o, mong, nhan) {", "async choSo(o, mong, nhan) { return;", 1)], r'✗ 00_chan_mang \[may_tinh\] · bộ công cụ', 'bo'),
  ('VS-cho-so-chuoi-con', [(CH, "if (so === mong) return;", "if (String(so).endsWith(String(mong))) return;", 1)], r'✗ 00_chan_mang \[may_tinh\] · bộ công cụ', 'bo'),
  # vòng sửa 2: phép MT_SACH của kiem_tra_truoc_khi_giao.js (bài viec/TU-THU-1/thu_khoa_mt.js cắt hàm thật)
  ('BV-mt-bo-phep', [('kiem_tra_truoc_khi_giao.js', '.map((m) => m[2]));\n}', '.map((m) => m[2])).slice(0, 0);\n}', 1)], r'✗ M2 ', 'mt'),
  ('VS-mt-chi-goi-thang', [('kiem_tra_truoc_khi_giao.js', '!(dong.slice(m.index - goi.length, m.index) === goi && ', 'dong.slice(m.index - goi.length, m.index) === goi && !(', 1)], r'✗ M3 ', 'mt'),
  ('VS-mt-chi-gia-lap', [('kiem_tra_truoc_khi_giao.js', "require\\([^\\n]*(gia_lap|tu_thu)[^\\n]*chay", "require\\([^\\n]*(gia_lap)[^\\n]*chay", 1)], r'✗ M4 ', 'mt'),
  # vòng sửa 4 (soát vòng 3): phép MT_SACH theo dòng, đủ kiểu nháy, cả viec/; chú thích không viết chữ gọi giả (C3f); soTien giữ dấu −
  ('VS-mt-chu-thich-goi-gia', [('kiem_tra_truoc_khi_giao.js', '// không có chữ chayBaiThat — phép tĩnh', "// không có chayBaiThat('x') — phép tĩnh", 1)], r'✗ M10 ', 'mt'),
  ('VS-mt-quet-ca-file', [('kiem_tra_truoc_khi_giao.js', ".filter((dong) => dong.includes('chayBaiThat'))", '.filter(() => true)', 1)], r'✗ M7 ', 'mt'),
  ('VS-mt-chi-nhay-don', [('kiem_tra_truoc_khi_giao.js', '([\'"`])((?:cong_cu|tu_chay|viec)', "(['])((?:cong_cu|tu_chay|viec)", 1)], r'✗ M8 ', 'mt'),
  ('VS-mt-bo-viec', [('kiem_tra_truoc_khi_giao.js', '(?:cong_cu|tu_chay|viec)', '(?:cong_cu|tu_chay)', 1)], r'✗ M9 ', 'mt'),
  ('VS-mt-require-trong-chuoi', [('kiem_tra_truoc_khi_giao.js', '/^[^\'"`\\n]*\\brequire\\(', '/\\brequire\\(', 1)], r'✗ M1 ', 'mt'),
  ('VS-so-tien-bo-dau', [(CH, "const so = String(s).replace(/\\u2212/g, '-').replace(/[^\\d-]/g, ''); return /\\d/.test(so) ? Number(so) : NaN;", "return Number(String(s).replace(/[^\\d-]/g, ''));", 1)], r'✗ 00_chan_mang \\[may_tinh\\] · bộ công cụ', 'bo'),
]


def ban_sao(thay):
  """Chép phần cần của kho ra thư mục tạm, áp các thay thế, dựng lại client nếu đụng client/src. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_tuthu1_')
  bo = shutil.ignore_patterns('node_modules')
  shutil.copytree(os.path.join(GOC, 'server'), os.path.join(tmp, 'server'), ignore=bo)
  shutil.copytree(os.path.join(GOC, 'cong_cu', 'gia_lap'), os.path.join(tmp, 'cong_cu', 'gia_lap'))
  shutil.copytree(os.path.join(GOC, 'cong_cu', 'tu_thu'), os.path.join(tmp, 'cong_cu', 'tu_thu'))
  shutil.copytree(os.path.join(GOC, 'client'), os.path.join(tmp, 'client'), ignore=bo)
  os.makedirs(os.path.join(tmp, 'tu_chay'))
  shutil.copyfile(os.path.join(GOC, 'tu_chay', 'cau_hinh.json'), os.path.join(tmp, 'tu_chay', 'cau_hinh.json'))   # A1 của gia_lap đọc
  shutil.copyfile(os.path.join(GOC, 'kiem_tra_truoc_khi_giao.js'), os.path.join(tmp, 'kiem_tra_truoc_khi_giao.js'))   # bài 'mt' cắt hàm
  os.makedirs(os.path.join(tmp, 'viec', 'TU-THU-1'))
  shutil.copyfile(os.path.join(GOC, 'viec', 'TU-THU-1', 'thu_khoa_mt.js'), os.path.join(tmp, 'viec', 'TU-THU-1', 'thu_khoa_mt.js'))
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
  if any(f.startswith('client/src/') for f, *_ in thay):
    r = subprocess.run(['npm', 'run', 'build'], cwd=os.path.join(tmp, 'client'), capture_output=True, text=True, timeout=300)
    if r.returncode:
      return tmp, 'dựng client hỏng: ' + (r.stdout + r.stderr).strip().splitlines()[-1][:160]
  return tmp, None


def chay_bai(tmp, bai):
  r = subprocess.run(['node'] + [os.path.join(tmp, a) if a.endswith('.js') else a for a in BAI[bai][0]],
                     cwd=tmp, capture_output=True, text=True, timeout=HAN_GIAY)
  return r.returncode, (r.stdout or '') + (r.stderr or '')


def chay(ten, thay, mau, bai):
  tmp, loi = ban_sao(thay)
  try:
    if loi:
      return ten, 'HỎNG', loi
    ma, ra = chay_bai(tmp, bai)
    hong = [l.strip() for l in ra.splitlines() if l.strip().startswith('✗') and (' · ' in l or ' — ' in l)]
    if not re.search(BAI[bai][1], ra) or ma not in BAI[bai][2]:
      return ten, 'LẠC', f'bộ sập (thoát {ma}): ' + (ra.strip().splitlines()[-1][:160] if ra.strip() else '')
    if ma == 0:
      return ten, 'SỐNG', 'bài xanh trọn'
    khop = [l for l in hong if re.search(mau, l)]
    return (ten, 'BẮT', khop[0][:160]) if khop else (ten, 'LẠC', f'đỏ nhưng không khớp {mau}: ' + ' | '.join(h[:80] for h in hong[:3]))
  except subprocess.TimeoutExpired:
    return ten, 'LẠC', f'quá hạn {HAN_GIAY} s'
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


def doi_chung():
  """Bản chép CHƯA đột biến, client dựng lại trong bản sao như đột biến client — CẢ HAI bài phải xanh trọn."""
  tmp, loi = ban_sao([])
  try:
    if loi:
      return False, loi
    r = subprocess.run(['npm', 'run', 'build'], cwd=os.path.join(tmp, 'client'), capture_output=True, text=True, timeout=300)
    if r.returncode:
      return False, 'dựng client hỏng'
    ket, ok = [], True
    for bai in ('bo', 'khung', 'mt'):
      ma, ra = chay_bai(tmp, bai)
      m = re.search(BAI[bai][1], ra)
      tot = m is not None and ma == 0 and (m.group(1) == m.group(2) if bai == 'bo' else m.group(2) == '0')
      ok = ok and tot
      ket.append(f'{bai}: ' + (m.group(0) if m else ra[-120:]))
    return ok, ' · '.join(ket)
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
  with ThreadPoolExecutor(max_workers=2) as ex:
    kq = list(ex.map(lambda d: chay(*d), ds))
  for ten, tt, ghi in kq: print(f'{tt:5} {ten} — {ghi}')
  dem = {t: sum(1 for _, x, _ in kq if x == t) for t in ('BẮT', 'SỐNG', 'HỎNG', 'LẠC')}
  print(f'TỔNG {len(kq)} đột biến · BẮT {dem["BẮT"]} · SỐNG {dem["SỐNG"]} · HỎNG {dem["HỎNG"]} · LẠC {dem["LẠC"]}')
  sys.exit(0 if dem['BẮT'] == len(kq) else 1)
