#!/usr/bin/env python3
"""CHU-KHACH-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/CHU-KHACH-1/dot_bien.py [tên...]        (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/CHU-KHACH-1/dot_bien.py --liet-ke        (chỉ in danh sách)
    python3 viec/CHU-KHACH-1/dot_bien.py --cay-goc <sha> [--bai cong_cu/thu_X.js]  (bằng chứng ĐỎ như cổng A11: cây commit sha + bài thử hiện tại)

Chép client/src + server + kiem_tra_truoc_khi_giao.js ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink), thay chuỗi (mỗi chuỗi phải
khớp ĐÚNG 1 lần — không khớp là HỎNG, K3), chạy cong_cu/thu_CHUKHACH1.js --may-chu <bản sao>/server. Đối chứng: bản sao chưa đột biến phải xanh.
BẮT = thoát 1 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập / đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG. Không đụng file thật.
"""
import os, re, shutil, subprocess, sys, tempfile

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
BAI = 'cong_cu/thu_CHUKHACH1.js'
H, I, C = 'client/src/utils/hoaDon.js', 'client/src/utils/inPhieu.js', 'client/src/utils/chuKhach.js'
SC, MK, G = 'server/utils/chuKhach.js', 'server/utils/manKhach.js', 'server/utils/giuCho.js'
HI, DH, R, S = 'server/utils/hangDoiIn.js', 'server/utils/dongHoaDon.js', 'server/routes/chu-khach.js', 'server/routes/settings.js'
Q, T, KT = 'server/utils/danhSachQuyen.js', 'client/src/pages/CaiDat/theCaiDat.js', 'kiem_tra_truoc_khi_giao.js'
DOC_KHO = r" OR key LIKE 'chu\\_khach\\_%' ESCAPE '\\'"

# (tên, [(file, chuỗi gốc, chuỗi thay)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # bill / tem (quầy)
  ('BV-HD-VOUCHER', [(H, "ten: chuDien(settings, 'voucher', { ma: v.ma })", 'ten: `Voucher ${v.ma}`')], r'✗ B2 '),
  ('BV-HD-KHACH-LE', [(H, "(khach.ten && khach.ten !== TEN_KHACH_LE_LUU ? khach.ten : chuKhach(settings, 'khach_le'))", "(khach.ten || 'Khách lẻ')")], r'✗ B2 '),
  ('VS-HD-KHACH-LE-DE-TEN-GO', [(H, "(khach.ten && khach.ten !== TEN_KHACH_LE_LUU ? khach.ten : chuKhach(settings, 'khach_le'))", "chuKhach(settings, 'khach_le')")], r'✗ B4 '),
  ('BV-HD-QUY-KHACH', [(H, "khach.ten ? khach.ten : chuKhach(settings, 'quy_khach'),", "khach.ten ? khach.ten : 'quý khách',")], r'✗ B2 '),
  ('BV-TEM-QUY-KHACH', [(H, "tenKhach || chuKhach(settings, 'quy_khach')", "tenKhach || 'quý khách'")], r'✗ B6 '),
  ('BV-HD-GIAO', [(H, "chuDien(settings, 'giao_hang', { dia_chi: hd.giao.dia_chi })", '`GIAO HÀNG: ${hd.giao.dia_chi}`')], r'✗ B2 '),
  ('BV-HD-MA-GD', [(H, "ten: chuKhach(settings, 'ma_gd')", "ten: 'Mã GD'")], r'✗ B2 '),
  ('BV-HD-AHA', [(H, "ten: chuKhach(settings, 'ma_ahamove')", "ten: 'Mã Ahamove'")], r'✗ B2 '),
  ('BV-HD-SHIP', [(H, "ten: chuKhach(settings, 'giam_ship')", "ten: 'Giảm phí giao'")], r'✗ B2 '),
  ('BV-TEM-LAN', [(I, "chuDien(settings, 'tem_lan', { lan })", '`LẦN ${lan}`')], r'✗ B6 '),
  ('VS-TEM-LAN-QUEN-TRUYEN', [(I, "'IN LẠI', lan, settings)", "'IN LẠI', lan)")], r'✗ B6 '),
  # danh mục + luật ô (quầy; máy chủ nạp cùng file)
  ('VS-MD-KHACH-LE', [(C, "'Khách lẻ', BILL)", "'Khách', BILL)")], r'✗ B1 '),
  ('VS-KHONG-TRIM', [(C, "const v = String(settings?.[TIEN_TO_CHU_KHACH + khoa] ?? '').trim();", "const v = String(settings?.[TIEN_TO_CHU_KHACH + khoa] ?? '');")], r'✗ B3 '),
  ('BV-THE-LA', [(C, "if (la || /[{}]/.test(t.replace(THE, ''))) return", 'if (false) return')], r'✗ B7 '),
  ('VS-THE-LA-BO-DANH-SACH', [(C, "if (la || /[{}]/", 'if (/[{}]/')], r'✗ B7 '),
  ('BV-THIEU-THE', [(C, 'if (thieu) return', 'if (false) return')], r'✗ B7 '),
  ('VS-TRAN-LECH', [(C, '[...t].length > m.tran)', '[...t].length > m.tran + 1)')], r'✗ B9 '),
  ('VS-CK-CHU-THUONG', [(C, "/^[A-Z0-9 ]*$/.test(String(mau)", "/^[A-Za-z0-9 ]*$/.test(String(mau)")], r'✗ B10 '),
  ('VS-CK-DAI', [(C, '<= MUC.ck.tran;', '<= MUC.ck.tran + 1;')], r'✗ B10 '),
  ('BV-DIEN-CK-KHOA', [(C, 'return dungLuatCk(mau) ? dienThe(mau, { ma: chuan }) : chuan;', 'return dienThe(mau, { ma: chuan });')], r'✗ C8 '),
  # máy chủ: lớp đối soát nội dung CK
  ('BV-DOI-SOAT-LUU', [(SC, 'return [CK_MAU, CK_MAU_APP].every((m) => docNguocDung(dienCk(s, m), m)) ? null', 'return true ? null')], r'✗ C4b '),
  ('VS-DOI-SOAT-KHONG-BO-CACH', [(SC, "[chuoi, chuoi.replace(/\\s+/g, ''), chuoi.toLowerCase()]", '[chuoi, chuoi.toLowerCase()]')], r'✗ C4b '),
  ('BV-DOI-SOAT-QR', [(SC, 'return docNguocDung(qr, chuan) ? qr : chuan;', 'return qr;')], r'✗ C8 '),
  ('BV-QR-MAU', [(G, 'noiDung: qrNoiDung,', 'noiDung: phien.noi_dung,')], r'✗ A5 '),
  # màn khách
  ('BV-MK-GIO-VANG', [(MK, "await ten('mk_gio_vang')", "'Giờ vàng'")], r'✗ A4 '),
  ('BV-MK-VOUCHER', [(MK, "return chuKhach.chuDien(v.ship ? 'mk_voucher_ship' : 'mk_voucher', { muc }, chu);", 'return v.ship ? `Voucher giảm phí giao ${muc}` : `Voucher giảm ${muc}`;')], r'✗ A4 '),
  ('BV-MK-HANG', [(MK, "await ten('mk_hang', { hang: ct.customer_tier }) : await ten('mk_hang_chung')", "`Hạng ${ct.customer_tier}` : 'Hạng thành viên'")], r'✗ A4 '),
  # đường đọc song song
  ('BV-TRAM-IN-DOC', [(HI, DOC_KHO, '')], r'✗ A6 '),
  ('VS-APP-BILL-DOC-CHU', [(DH, "OR key IN ('store_name'", DOC_KHO[1:] + " OR key IN ('store_name'")], r'✗ D5 '),   # bill App (/api/kh) đọc chữ đã sửa — phiếu cấm đổi /api/kh
  # cửa + quyền
  ('BV-CONG-PUT', [(R, "router.put('/', authenticate, checkPermission('sua_chu_khach'), ", "router.put('/', authenticate, ")], r'✗ C1 '),
  ('BV-CONG-XEM', [(R, "router.post('/xem-truoc', authenticate, checkPermission('sua_chu_khach'), ", "router.post('/xem-truoc', authenticate, ")], r'✗ C10 '),
  ('BV-PUT-KIEM', [(R, 'if (sai) return loi(res, 400, sai);\n    const { mucChu', 'const { mucChu')], r'✗ C4 '),
  ('BV-XEM-KIEM', [(R, 'if (sai) return loi(res, 400, sai);\n    res.json', 'res.json')], r'✗ C10 '),
  ('VS-VE-MAC-DINH-CHI-O-TRONG', [(R, 'if (!t || t === mucChu(khoa).mac_dinh) await tx.run', 'if (!t) await tx.run')], r'✗ C3 '),
  ('BV-SONG-SONG', [(S, "if (Object.keys(settings).some((key) => key.startsWith('chu_khach_'))) {", 'if (false) {')], r'✗ C5 '),
  ('BV-GAN-CUA', [(S, "router.use('/chu-khach', require('./chu-khach'));", '')], r'✗ C1 '),
  ('VS-QUYEN-QL-MAC-DINH-BAT', [(Q, "(CHU-KHACH-1)', 0, 0),", "(CHU-KHACH-1)', 1, 0),")], r'✗ A8 '),
  ('BV-THE-MAN', [(T, "chuKhach: 'sua_chu_khach',", '')], r'✗ A9 '),
  ('BV-BO-KIEM', [(KT, "chayBaiThat('cong_cu/thu_CHUKHACH1.js');", '')], r'✗ A10 '),
  # soát vòng 1: đường thật màn khách + QR (4 đột biến người soát cài thì SỐNG) · trần CK theo mã dài nhất · ô đếm CK trên màn
  ('BV-MK-HANG-THE', [(MK, "await ten('mk_hang', { hang: ct.customer_tier })", "await ten('mk_hang', {})")], r'✗ D1 '),
  ('BV-MK-VOUCHER-MUC', [(MK, "'mk_voucher', { muc }, chu)", "'mk_voucher', {}, chu)")], r'✗ D1 '),
  ('BV-MK-BO-CAI-DAT', [(MK, 'const chu = await chuKhach.docCaiDatChu();', 'const chu = {};')], r'✗ D2 '),
  ('BV-QR-BO-MAU', [(G, 'await noiDungQr(phien.noi_dung)', 'await noiDungQr(phien.noi_dung, {})')], r'✗ D3 '),
  ('VS-CK-MA-HD-15', [(C, 'const DAI_MA_CK = 16;', 'const DAI_MA_CK = 15;')], r'✗ B10 '),
  # soát vòng 2: nhánh không hạng / không mã · tiền tố đường song song · trạm in đọc sai mẫu · QR App giữ chuỗi chuẩn
  ('BV-MK-HANG-CHUNG', [(MK, "await ten('mk_hang_chung')", "await ten('mk_hang', {})")], r'✗ D4 '),
  ('BV-MK-UU-DAI', [(MK, "await ten('mk_uu_dai')", "await ten('mk_ma', {})")], r'✗ D4 '),
  ('VS-SONG-SONG-HEP', [(S, "key.startsWith('chu_khach_')", "key.startsWith('chu_khach_k')")], r'✗ C5 '),
  ('VS-TRAM-IN-SAI-MAU', [(HI, r"OR key LIKE 'chu\\_khach\\_%' ESCAPE", r"OR key LIKE 'chu\\_khach\\_x%' ESCAPE")], r'✗ D5 '),
  ('VS-QR-APP-MAU', [(G, "cong.NOI_DUNG_SO_HD && kenh !== 'APP' ?", 'cong.NOI_DUNG_SO_HD ?')], r'✗ D3 '),
  # soát vòng 3 (vòng sửa 4): lách bản rút gọn "chép câu SQL" — đọc qua hàm phụ · giữ câu SQL mà lọc kết quả
  ('VS-APP-BILL-QUA-HAM', [(DH, '  return s;', "  Object.assign(s, await require('./chuKhach').docCaiDatChu());\n  return s;")], r'✗ D5 '),
  ('VS-TRAM-IN-LOC', [(HI, ')) settings[r.key] = r.value;', ")) if (!r.key.startsWith('chu_')) settings[r.key] = r.value;")], r'✗ D5 '),
  ('BV-MAN-DEM-CK', [('client/src/pages/CaiDat/ChuKhach.jsx', "(m.khoa === 'ck' ? daiCk(String(s ?? '').trim() || m.mac_dinh) : [...String(s ?? '').trim()].length)", "([...String(s ?? '').trim()].length)")], r'✗ A9b '),
]


def ban_sao(tam):
  for d in ['client/src', 'server']:
    shutil.copytree(os.path.join(GOC, d), os.path.join(tam, d), ignore=shutil.ignore_patterns('node_modules'))
  for d in ['client', '.']:
    os.symlink(os.path.join(GOC, d, 'node_modules'), os.path.join(tam, d, 'node_modules'))
  shutil.copy(os.path.join(GOC, KT), os.path.join(tam, KT))
  if not os.path.realpath(os.path.join(tam, 'server')).startswith(os.path.realpath(tam) + os.sep): raise SystemExit('bản sao không nằm trong thư mục tạm')


def chay(goc_ban_sao):
  r = subprocess.run(['node', os.path.join(GOC, BAI), '--may-chu', os.path.join(goc_ban_sao, 'server')], cwd=GOC, capture_output=True, text=True, timeout=200)
  return r.returncode, r.stdout + r.stderr


def mot(ten, cap, mau):
  tam = tempfile.mkdtemp(prefix='chukhach1_db_')
  try:
    ban_sao(tam)
    for f, a, b in cap:
      p = os.path.join(tam, f)
      s = open(p, encoding='utf-8').read()
      if s.count(a) != 1: return 'HỎNG', [f'chuỗi khớp {s.count(a)} lần (phải 1): {a[:60]}']
      open(p, 'w', encoding='utf-8').write(s.replace(a, b))
    ma, ra = chay(tam)
    do = [l.strip() for l in ra.splitlines() if l.strip().startswith('✗ ')]
    if ma == 2 or 'SẬP' in ra or not re.search(r'\d+ đạt · \d+ hỏng', ra): return 'HỎNG', ['bài thử sập'] + do
    if ma == 1 and any(re.search(mau, l) for l in do): return 'BẮT', do
    return ('SỐNG' if ma == 0 else 'LẠC'), do
  finally:
    shutil.rmtree(tam, ignore_errors=True)


def cay_goc(sha, bai=BAI):
  tam = tempfile.mkdtemp(prefix='chukhach1_goc_')
  try:
    a = subprocess.run(['git', 'archive', sha], cwd=GOC, capture_output=True, check=True)
    subprocess.run(['tar', '-x', '-C', tam], input=a.stdout, check=True)
    shutil.copy(os.path.join(GOC, bai), os.path.join(tam, bai))
    for d in ['.', 'client']:
      nm = os.path.join(GOC, d, 'node_modules')
      if os.path.exists(nm) and not os.path.exists(os.path.join(tam, d, 'node_modules')): os.symlink(nm, os.path.join(tam, d, 'node_modules'))
    r = subprocess.run(['node', bai], cwd=tam, capture_output=True, text=True, timeout=200)
    print(f'== CÂY GỐC {sha} · {bai}: thoát {r.returncode}')
    for l in re.sub(r'\x1b\[[0-9;]*m', '', r.stdout + r.stderr).splitlines():
      if re.match(r'\s*(✗|CHƯA KIỂM|SỐ CA)|.*\d+ đạt · \d+ hỏng', l): print('   ' + l.strip()[:220])
    sys.exit(0 if r.returncode == 1 else 1)
  finally:
    shutil.rmtree(tam, ignore_errors=True)


if __name__ == '__main__':
  if '--liet-ke' in sys.argv:
    for t, _, m in DOT_BIEN: print(f'{t}  (/{m}/)')
    sys.exit(0)
  if '--cay-goc' in sys.argv: cay_goc(sys.argv[sys.argv.index('--cay-goc') + 1], *([sys.argv[sys.argv.index('--bai') + 1]] if '--bai' in sys.argv else []))
  ten = dict((d[0], d[2]) for d in DOT_BIEN)
  if len(ten) != len(DOT_BIEN): print('tên đột biến trùng'); sys.exit(2)
  la = [a for a in sys.argv[1:] if a not in ten]
  chon = [d for d in DOT_BIEN if len(sys.argv) < 2 or d[0] in sys.argv[1:]]
  if la or not chon: print(f'tên đột biến lạ: {la} / chọn 0 đột biến'); sys.exit(2)
  tam = tempfile.mkdtemp(prefix='chukhach1_dc_')
  try:
    ban_sao(tam)
    ma, ra = chay(tam)
    dong_tong = [l for l in ra.splitlines() if re.search(r'\d+ đạt · \d+ hỏng', l)]
    print(('  ✓ ' if ma == 0 else '  ✗ ') + 'đối chứng (bản sao chưa đột biến phải xanh): ' + (dong_tong[-1].strip() if dong_tong else ra[-200:]))
    if ma != 0: print('\n  DỪNG — bài thử đỏ trên bản chưa đột biến (K3)'); sys.exit(4)
  finally:
    shutil.rmtree(tam, ignore_errors=True)
  kq = [(d[0], *mot(*d)) for d in chon]
  for t, k, do in kq:
    print(f'  {k:5} {t} (mẫu /{ten[t]}/)')
    for l in do: print(f'          {l[:200]}')
  dem = {x: sum(k == x for _, k, _ in kq) for x in ('BẮT', 'SỐNG', 'HỎNG', 'LẠC')}
  print(f'\n  tổng {len(kq)} · ' + ' · '.join(f'{x} {v}' for x, v in dem.items()))
  sys.exit(0 if dem['BẮT'] == len(kq) else 1)
