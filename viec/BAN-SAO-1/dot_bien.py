#!/usr/bin/env python3
"""BAN-SAO-1 — đột biến cho bản sao Tổng duyệt. Chạy ở GỐC kho:
    python3 viec/BAN-SAO-1/dot_bien.py [tên...]      (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/BAN-SAO-1/dot_bien.py --liet-ke     (chỉ in danh sách)

Hai nhóm:
  BAI — sửa khoá / khung của bản sao (cong_cu/ban_sao/), chạy cong_cu/thu_BANSAO1.js của bản chép. BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu.
  KB  — sửa code tiền THẬT (server/) trong bản chép, chạy `cong_cu/ban_sao/chay.js --nhanh --may-chu <bản chép>/server --chi <đích>` của bản chép,
        đọc ket_qua.json. Đối chứng = tập dòng đỏ của bản chưa đột biến, CÙNG đích, chạy HAI lần (hai tập phải bằng nhau — tất định); dòng khop
        tách thành cặp (đơn · đại lượng · nơi số) như viec/KHOP-TIEN-1/dot_bien.py. BẮT = có cặp MỚI ở ĐÚNG tình huống, khớp mẫu; mới mà không khớp
        (hoặc ở tình huống khác) = LẠC; bài sập / không có ket_qua.json = LẠC; không dòng mới = SỐNG.
Bản chép: server/ + cong_cu/ + client/dist chép THẬT (chỉ node_modules nối symlink), mỗi chuỗi thay khớp ĐÚNG số lần ghi sẵn (K3), đích ghi nằm trong
thư mục tạm (K5). Không đụng server/ thật, data/, Turso.
"""
import glob, json, os, re, shutil, subprocess, sys, tempfile

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
KH, QY, DG = 'cong_cu/ban_sao/khoa.js', 'cong_cu/ban_sao/quay.js', 'cong_cu/ban_sao/dung.js'
CJ = 'cong_cu/ban_sao/chay.js'
MK, DH, LT = 'server/utils/manKhach.js', 'server/utils/dongHoaDon.js', 'server/utils/lamTron.js'
DA, RP = 'server/utils/donApp.js', 'server/routes/reports.js'
BD = 'client/dist/assets/index-*.js'   # bản dựng quầy: tên có mã băm → tìm đúng MỘT tệp lúc chạy (tep())
BAI, KB = 'BAI', 'KB'
CHOT_VI = ("      const c = await chotPhien(await docPhien(phienId), 'tai_khoan', { nguoi: NGUOI });\n"
           "      if ((await docPhien(phienId)).trang_thai !== 'da_thu') return chuanLoi(c.status === 200 ? { status: 500, body: {} } : c);\n")

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], nhóm, đích (--chi; mặc định cũng là tình huống phải đỏ), mẫu dòng ✗[, mẫu id tình huống])
DOT_BIEN = [
  # ── BAI: khoá mạng + khung ──
  ('BV-KHOA-BO-BOC-LISTEN', [(KH, '  net.Server.prototype.listen = function listenKhoa(...a) {', '  const boListen = function listenKhoa(...a) {', 1)], BAI, None, r'✗ K1 '),
  ('VS-KHOA-NGHE-MOI-HOST', [(KH, "if (typeof a[1] === 'string') { if (!laNoiBo(a[1])) throw", "if (typeof a[1] === 'string') { if (false) throw", 1)], BAI, None, r'✗ K2 listen\(0, "0\.0\.0\.0"\)'),
  ('BV-KHOA-BO-CHAN-CONNECT', [(KH, '  net.Socket.prototype.connect = function connectKhoa(...a) {', '  const boConnect = function connectKhoa(...a) {', 1)], BAI, None, r'✗ K3 '),
  ('VS-SO-MONG-BO-KHOA-LA', [(QY, 'filter((k) => !so.TEN[k])', 'filter(() => false)', 1)], BAI, None, r'✗ S7 '),
  ('BV-SO-MONG-THANG-KHOP', [(DG, "const { soMong } = require('./quay.js');", "const { soMong } = require('../khop/so.js');", 1)], BAI, None, r'✗ S9 '),
  # soát vòng 1 (lỗi 2): khoá trong lệnh chạy thật — vỏ tự gọi lại qua khoá; tiến trình con qua --require
  ('BV-BO-TU-GOI-LAI-KHOA', [(CJ, "if (!global[Symbol.for('ban_sao.khoa')]) {", 'if (false) {', 1)], BAI, None, r'✗ K6a '),
  ('BV-CON-BO-REQUIRE-KHOA', [(CJ, "spawn(process.execPath, ['--require', KHOA, path.join(GOC, tep)", 'spawn(process.execPath, [path.join(GOC, tep)', 1)], BAI, None, r'✗ K6b '),
  # soát vòng 1 (lỗi 1): mốc --so-voi đọc + kiểm TRƯỚC khi dọn --ra
  ('VS-SO-VOI-TRONG-RA-CHO-QUA', [(CJ, 'if (p === RA || p.startsWith(RA + path.sep)) throw', 'if (false) throw', 1)], BAI, None, r'✗ A6 '),
  ('BV-SO-VOI-KHONG-DOC-SOM', [(CJ, "try { MOC = TS['--so-voi'] ? docMoc(path.resolve(TS['--so-voi'])) : null; }", 'try { MOC = null; }', 1)], BAI, None, r'✗ A7 '),
  # soát vòng 1 (lỗi 4): W2 so BẰNG khối quyền
  ('VS-NUT-THEM-QUYEN-GHI', [('cong_cu/ban_sao/tong_duyet.yml', 'permissions:\n  contents: read\n', 'permissions:\n  contents: read\n  actions: write\n', 1)], BAI, None, r'✗ W2 '),
  # soát vòng 2: quyền thêm SAU dòng trống (biểu thức cũ dừng ở dòng trống → xanh oan)
  ('VS-NUT-QUYEN-SAU-DONG-TRONG', [('cong_cu/ban_sao/tong_duyet.yml', 'permissions:\n  contents: read\n', 'permissions:\n  contents: read\n\n  actions: write\n', 1)], BAI, None, r'✗ W2 '),
  # soát vòng 2: --so-voi hợp lệ phải đi tới trang; đường tương đối đổi tuyệt đối trước khi tự gọi lại
  # vòng sửa 4 (soát vòng 3 lỗi 1–3): MẪU sai thì phép phải đỏ; PHÉP bị gỡ / đưa lỗi cũ trở lại thì bộ biến thể phải đỏ
  ('VS-NUT-PUSH-SAU-DONG-TRONG', [('cong_cu/ban_sao/tong_duyet.yml', "        default: '7'\n", "        default: '7'\n\n  push:\n", 1)], BAI, None, r'✗ W1 '),
  ('VS-NUT-PRT-SAU-CHU-THICH', [('cong_cu/ban_sao/tong_duyet.yml', "        default: '7'\n", "        default: '7'\n# ghi chú\n  pull_request_target:\n", 1)], BAI, None, r'✗ W1 '),
  ('VS-NUT-KHOA-CHI-MUC', [('cong_cu/ban_sao/tong_duyet.yml', '          HAT: ${{ inputs.hat }}\n', "          HAT: ${{ inputs.hat }}\n          K: ${{ secrets['K'] }}\n", 1)], BAI, None, r'✗ W3 '),
  ('VS-NUT-GITHUB-CHAM-TK', [('cong_cu/ban_sao/tong_duyet.yml', '          HAT: ${{ inputs.hat }}\n', '          HAT: ${{ inputs.hat }}\n          GH: ${{ github.token }}\n', 1)], BAI, None, r'✗ W3 '),
  ('BV-DOC-KHOI-DUNG-O-DONG-TRONG', [('cong_cu/thu_BANSAO1.js', 'if (!d.trim()) continue; if (!/^\\s/.test(d)) break;', 'if (!d.trim()) break; if (!/^\\s/.test(d)) break;', 1)], BAI, None, r'✗ W1b '),
  ('BV-W1-BO-DEM-KHOA-ON', [('cong_cu/thu_BANSAO1.js', 'return o.so === 1 &&', 'return true &&', 1)], BAI, None, r'✗ W1b '),
  ('BV-W2-BO-DEM-PERMISSIONS', [('cong_cu/thu_BANSAO1.js', '.length === 1;', '.length >= 1;', 1)], BAI, None, r'✗ W2b '),
  ('VS-W3-BIEU-THUC-CU', [('cong_cu/thu_BANSAO1.js', "!/secret|token/i.test(String(y))", "!/secrets\\.|GITHUB_TOKEN|token:/i.test(String(y))", 1)], BAI, None, r'✗ W3b '),
  # PR #265 (25.12): máy cổng GitHub không có trình duyệt — đưa LỖI CŨ trở lại (mở trình duyệt ngay đầu chay(), kể cả --chi khop / không khớp)
  ('BV-MO-TRINH-DUYET-NGAY', [(CJ, "  let trinh = null;\n", "  let trinh = await chromium.launch({ proxy: { server: 'http://127.0.0.1:9', bypass: '127.0.0.1,localhost' } });\n", 1)], BAI, None, r'✗ K6d '),
  ('BV-SO-VOI-KHONG-VAO-TRANG', [(CJ, 'if (MOC) T.soVoi(kq, MOC);', 'if (false) T.soVoi(kq, MOC);', 1)], BAI, None, r'✗ K6c '),
  ('BV-DUONG-TUONG-DOI', [(CJ, "(CO_DUONG.has(ds[i - 1]) ? path.resolve(a) : a)", 'a', 1)], BAI, None, r'✗ A9 '),
  # ── KB: code tiền thật — mỗi mục nghiệm thu N4 một đột biến, đỏ ĐÚNG tình huống ──
  ('DB-MANKHACH-TONG', [(MK, 'con_lai: p.con_lai,', 'con_lai: p.con_lai + 1000,', 1)], KB, '11_man_khach', r'· Còn phải trả · .*màn khách đang thu'),
  ('DB-BILL-APP-DONG', [(DH, 'for (const d of to.tien) ds.push(dong(d.khoa, d.ten, d.tien, { dam: d.dam }));',
                         'for (const [i, d] of to.tien.entries()) ds.push(dong(d.khoa, d.ten, (to.tien[i + 1] || d).tien, { dam: d.dam }));', 1)],
   KB, '18_app_qua_cua_kh', r'bill trong App'),
  # làm tròn: quầy có bản RIÊNG của luật (client/src/pages/BanHang/tinh.js) — sai một bên thì máy chủ tự từ chối ("Giá hoặc số dư vừa thay đổi"), trọng tài
  # không được thử. Đột biến sai ĐỒNG BỘ hai bên (vãng lai luôn tròn LÊN): Q1 lẻ đúng 500đ phải tròn xuống → số lệch trọng tài.
  ('DB-LAM-TRON', [(LT, 'if (le <= NGUONG_TRON_XUONG) return { lam_tron: -le, trang_thai: null };',
                    'if (le <= NGUONG_TRON_XUONG) return { lam_tron: DON_VI_LAM_TRON - le, trang_thai: null };', 1),
                   (BD, '{lam_tron:-', '{lam_tron:1e3-', 1)], KB, '10_quay_cach_tra', r'✗ Q1 .*· (Làm tròn|Tiền mặt thu|Thanh toán \(sau làm tròn\)) · '),
  # soát vòng 1 (lỗi 3): CHỈ bản dựng quầy sai làm tròn → máy chủ từ chối, bước thu hỏng. Bản trước gọi soDonMan SAU bước (mã chết khi bước hỏng)
  # → chỉ "bước hỏng", không dòng số; nay soSau so số TRÊN MÀN cả khi bước hỏng → phải có dòng số Q1. Đột biến dẫn vào NHÁNH HỎNG (không đưa mã cũ
  # trở lại): trên bản trước vòng sửa 1 nó chỉ cho "bước hỏng" — LẠC. Nhánh hỏng của 14 / 16 / 18 chưa có đột biến chạy tới (CHƯA KIỂM, trang_thai).
  ('DB-LAM-TRON-CHI-QUAY', [(BD, '{lam_tron:-', '{lam_tron:1e3-', 1)], KB, '10_quay_cach_tra', r'✗ Q1 .*· (Làm tròn|Tiền mặt thu|Thanh toán \(sau làm tròn\)) · '),
  ('DB-APP-KHONG-RA-DON', [(DA, CHOT_VI, '', 1)], KB, '18_app_qua_cua_kh', r'✗ A2 App · đã trả mà không có đơn'),
  ('DB-BAO-CAO-NGAY', [(RP, "as cancelled_orders,\n        SUM(CASE WHEN ${DT} THEN total ELSE 0 END)", "as cancelled_orders,\n        SUM(CASE WHEN ${DT} THEN total + 1 ELSE 0 END)", 1)],
   KB, 'mot_ngay', r'(D45 cả ngày|báo cáo ngày)'),
  # khung: tiến trình con thừa hưởng biến khoá GIẢ mà dungMay gán trong tiến trình chính → giả lập của tự thử từ chối (lỗi lần chạy trọn đầu, 23.12).
  # Cần một kịch bản trình duyệt chạy TRƯỚC tự thử (17_, ngắn nhất) — chỉ --chi tu_thu thì không có dungMay, đột biến sống oan.
  ('BV-CON-MOI-TRUONG-GOC', [(CJ, '{ cwd: GOC, env: MOI_TRUONG_GOC });', '{ cwd: GOC, env: process.env });', 1)], KB, '17_,tu_thu',
   r'không đọc được báo cáo tự thử', r'^tu_thu'),
]
HAN = {BAI: 300, KB: 900}


def tep(goc, f):
  """Đường dẫn có '*' (bản dựng có mã băm) → đúng MỘT tệp, không thì ném (neo hỏng phải lộ, không lặng lẽ bỏ qua)."""
  if '*' not in f: return f
  ds = glob.glob(os.path.join(goc, f))
  if len(ds) != 1: raise FileNotFoundError(f'{f}: khớp {len(ds)} tệp, cần 1')
  return os.path.relpath(ds[0], goc)


def kiem_neo():
  loi = []
  for t, thay, *_ in DOT_BIEN:
    for f, goc, _moi, n in thay:
      c = open(os.path.join(GOC, tep(GOC, f)), encoding='utf-8').read().count(goc)
      if c != n: loi.append(f'{t}: {f} khớp {c} lần, cần {n}')
  return loi


def ban_chep(thay):
  tmp = tempfile.mkdtemp(prefix='dotbien_bansao1_')
  for d in ('server', 'cong_cu'):
    shutil.copytree(os.path.join(GOC, d), os.path.join(tmp, d), ignore=shutil.ignore_patterns('node_modules'))
  shutil.copytree(os.path.join(GOC, 'client', 'dist'), os.path.join(tmp, 'client', 'dist'))
  shutil.copytree(os.path.join(GOC, 'client', 'src'), os.path.join(tmp, 'client', 'src'))   # khop đọc client/src/utils/hoaDon.js (tờ in quầy)
  shutil.copy(os.path.join(GOC, 'client', 'package.json'), os.path.join(tmp, 'client', 'package.json'))   # ES module cho hoaDon.js
  os.symlink(os.path.join(GOC, 'client', 'node_modules'), os.path.join(tmp, 'client', 'node_modules'))
  shutil.copy(os.path.join(GOC, 'package.json'), os.path.join(tmp, 'package.json'))
  os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules'))
  os.makedirs(os.path.join(tmp, 'tu_chay'))
  shutil.copy(os.path.join(GOC, 'tu_chay', 'cau_hinh.json'), os.path.join(tmp, 'tu_chay', 'cau_hinh.json'))   # A1 của giả lập đọc tên miền thật
  for f, goc, moi, n in thay:
    p = os.path.join(tmp, tep(tmp, f))
    if not os.path.realpath(p).startswith(os.path.realpath(tmp) + os.sep):
      return tmp, f'{f}: đích ghi nằm NGOÀI thư mục tạm'   # K5
    s = open(p, encoding='utf-8').read()
    if s.count(goc) != n:
      return tmp, f'{f}: khớp {s.count(goc)} lần, cần {n}'
    open(p, 'w', encoding='utf-8').write(s.replace(goc, moi))
  return tmp, None


def cap_so(dong):
  """Dòng ✗ của khop → tập (đơn · đại lượng · nơi số): đột biến chỉ làm MẤT một nơi khỏi dòng nền không tính là mới. Dòng khác → chính nó."""
  p = dong.split(' · ')
  return {dong} if len(p) < 3 else {f'{p[0]} · {p[1]} · {x}' for x in p[2:]}


def dong_do(kq, tmp):
  """ket_qua.json → {(tình huống, cặp): dòng}. Bước hỏng (không dòng ✗) cũng là dòng đỏ: "BƯỚC HỎNG <tên bước> · <lý do>".
  Đường dẫn bản chép (mỗi lần một tên) thay bằng <TMP> để hai lần chạy so được."""
  kq = json.loads(json.dumps(kq).replace(json.dumps(tmp)[1:-1], '<TMP>'))
  ra = {}
  for m in kq.get('muc', []):
    for b in m.get('buoc', []):
      ds = list(b.get('lech') or [])
      if not b.get('dat'): ds.append(f"BƯỚC HỎNG {b.get('ten', '')} · {re.sub(r'[0-9]+ ?ms', '', str(b.get('lyDo', '')))[:120]}")
      for d in ds:
        for c in cap_so(d): ra[(m.get('id', ''), c)] = d
  return ra


def chay_kb(tmp, dich):
  ra = os.path.join(tmp, 'ra')
  r = subprocess.run(['node', os.path.join(tmp, 'cong_cu', 'ban_sao', 'chay.js'), '--nhanh', '--may-chu', os.path.join(tmp, 'server'), '--chi', dich, '--ra', ra],
                     cwd=tmp, capture_output=True, text=True, timeout=HAN[KB])
  p = os.path.join(ra, 'ket_qua.json')
  if not os.path.exists(p):
    return None, ((r.stdout or '') + (r.stderr or '')).strip().splitlines()[-1:] or ['']
  return dong_do(json.load(open(p, encoding='utf-8')), tmp), None


def doi_chung(dich):
  # Hai lần phải ra CÙNG tập đỏ nền. Lệch (một bước chập chờn — Q5 QR hỏng 1 lần ở đối chứng 23.12, chạy riêng 3/3 sạch) → chạy lần 3,
  # nhận khi lần 3 trùng một trong hai lần trước; vẫn lệch → DỪNG, không đoán.
  tap = []
  for _ in range(3):
    tmp, _l = ban_chep([])
    try:
      d, loi = chay_kb(tmp, dich)
    finally:
      shutil.rmtree(tmp, ignore_errors=True)
    if d is None: return None, f'đối chứng {dich} sập: {loi[0][:160]}'
    moi = set(d)
    if moi in tap: return moi, None
    tap.append(moi)
    if len(tap) == 2: print(f'ĐỐI CHỨNG {dich}: hai lần đầu lệch — chạy lần 3: ' + ' | '.join(f'{a} {b[:80]}' for a, b in sorted(tap[0] ^ tap[1])[:3]))
  return None, f'đối chứng {dich} ba lần đều KHÁC nhau: ' + ' | '.join(f'{a} {b[:80]}' for a, b in sorted(tap[0] ^ tap[1])[:3])


def chay_mot(ten, thay, nhom, dich, mau, nen, id_mau=None):
  tmp, loi = ban_chep(thay)
  try:
    if loi: return ten, 'HỎNG', loi
    if nhom == BAI:
      r = subprocess.run(['node', os.path.join(tmp, 'cong_cu', 'thu_BANSAO1.js')], cwd=tmp, capture_output=True, text=True, timeout=HAN[BAI])
      ra = (r.stdout or '') + (r.stderr or '')
      if not re.search(r'BAN-SAO-1: \d+ đạt · \d+ hỏng', ra): return ten, 'LẠC', 'bài sập (không in dòng tổng): ' + (ra.strip().splitlines() or [''])[-1][:160]
      hong = [l.strip() for l in ra.splitlines() if l.strip().startswith('✗')] if r.returncode else []
      if not hong: return ten, 'SỐNG', 'bài vẫn xanh'
      khop = [l for l in hong if re.search(mau, l)]
      return (ten, 'BẮT', khop[0][:200]) if khop else (ten, 'LẠC', 'đỏ chỗ khác: ' + ' | '.join(h[:80] for h in hong[:3]))
    d, loi = chay_kb(tmp, dich)
    if d is None: return ten, 'LẠC', 'bản sao sập: ' + loi[0][:160]
    moi = sorted(set(d) - nen)
    if not moi: return ten, 'SỐNG', 'không có dòng đỏ mới'
    la_dich = (lambda i: re.search(id_mau, i)) if id_mau else (lambda i: i in (dich, f'kb:{dich}[may_tinh]'))   # id tình huống: kb:<kịch bản>[khung] (chay.js)
    khop = [k for k in moi if la_dich(k[0]) and re.search(mau, d[k])]
    return (ten, 'BẮT', f'{dich} · ' + d[khop[0]][:200]) if khop else (ten, 'LẠC', 'dòng mới không khớp: ' + ' | '.join(f'{k[0]} {d[k][:80]}' for k in moi[:3]))
  except subprocess.TimeoutExpired:
    return ten, 'LẠC', f'quá hạn {HAN[nhom]} s'
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


def main(argv):
  if '--help' in argv: print(__doc__); return 0
  if '--liet-ke' in argv:
    for t, _th, nhom, dich, mau, *_ in DOT_BIEN: print(f'{t:26} {nhom:3} {dich or "thu_BANSAO1"} · {mau}')
    return 0
  chon = [d for d in DOT_BIEN if not argv or d[0] in argv]
  la = [a for a in argv if a not in {d[0] for d in DOT_BIEN}]
  if la: print('Không có đột biến tên: ' + ', '.join(la)); return 2
  loi = kiem_neo()
  if loi: print('NEO HỎNG:\n  ' + '\n  '.join(loi)); return 2
  nen = {}
  for dich in sorted({d[3] for d in chon if d[2] == KB}):
    tap, l = doi_chung(dich)
    if tap is None: print('DỪNG — ' + l); return 2
    nen[dich] = tap
    print(f'ĐỐI CHỨNG {dich}: hai lần cùng {len(tap)} cặp đỏ nền')
  if any(d[2] == BAI for d in chon):
    r = subprocess.run(['node', os.path.join(GOC, 'cong_cu', 'thu_BANSAO1.js')], cwd=GOC, capture_output=True, text=True, timeout=HAN[BAI])
    if r.returncode != 0: print('DỪNG — đối chứng thu_BANSAO1 không xanh: ' + (r.stdout or '').strip().splitlines()[-1:][0]); return 2
    print('ĐỐI CHỨNG thu_BANSAO1: xanh')
  kq = [chay_mot(t, th, nhom, dich, mau, nen.get(dich, set()), *rest) for t, th, nhom, dich, mau, *rest in chon]
  for t, ket, ly in kq: print(f'{ket:5} {t} — {ly}')
  bat = sum(1 for _t, k, _l in kq if k == 'BẮT')
  print(f'Đột biến BAN-SAO-1: {bat}/{len(kq)} BẮT')
  return 0 if bat == len(kq) else 1


if __name__ == '__main__':
  sys.exit(main(sys.argv[1:]))
