#!/usr/bin/env python3
"""WALLET-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/WALLET-1/dot_bien.py [tên...]           (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/WALLET-1/dot_bien.py --liet-ke           (chỉ in danh sách)
    python3 viec/WALLET-1/dot_bien.py --help

Khuôn viec/VI-ME-1/dot_bien.py: chép server/ ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink), thay chuỗi (mỗi chuỗi phải khớp
ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy `node cong_cu/thu_WALLET1.js --may-chu <bản sao>/server`.
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG. Không đụng server/ thật.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
T, I, L, Q = 'server/utils/theVi.js', 'server/routes/kh/index.js', 'server/routes/kh/loi.js', 'server/routes/kh/quay.js'
S = 'server/routes/settings.js'
CHU = "    if (KHOA_THE_VI in settings && req.user.role !== 'owner') {\n"
CUA = "    const tep = theVi.dungThe({ id: req.khach.id, ten: req.khach.name, qr: await layQrKhach(req.khach.id) }, cc);"
THU_TU = ("    const cc = theVi.docChungChi();\n    if (!cc) return bao(res, 'THE_VI_CHUA_CAI');\n"
          "    if (!theVi.giuLuotTheVi(req.khach.id)) return bao(res, 'QUA_NHIEU_LAN');\n")

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── manifest + chữ ký (A2) ──
  ('VS-WALLET-ANH-SAU-BAM', [(T, "  return pass.getAsBuffer();\n}", "  pass.getAsBuffer();\n  anh['icon.png'][40] ^= 1;   // đổi MỘT byte ảnh SAU khi đã băm\n  return pass.getAsBuffer();\n}", 1)], r'✗ A2/A6 manifest băm'),
  ('VS-WALLET-BO-WWDR', [(T, 'wwdr: cc.wwdr, signerCert', 'wwdr: cc.signerCert, signerCert', 1)], r'✗ A2 chữ ký kèm cả chứng chỉ trung gian'),
  # ── nội dung thẻ (A1, A6) ──
  ('VS-WALLET-QR-TU-SDT', [(I, "qr: await layQrKhach(req.khach.id) }", "qr: 'TQD-' + req.khach.phone }", 1)], r'✗ A1/A6 message QR'),
  ('VS-WALLET-QR-HAM-THU-HAI', [(I, "qr: await layQrKhach(req.khach.id) }", "qr: (await queryOne('SELECT qr_code FROM pos_customers WHERE id = ?', [req.khach.id])).qr_code }", 1)], r'✗ K5 khách qr NULL'),
  ('VS-WALLET-SERIAL-LA-SDT', [(I, "theVi.dungThe({ id: req.khach.id,", "theVi.dungThe({ id: req.khach.phone,", 1)], r'✗ A1/A6 serialNumber'),
  ('VS-WALLET-KHACH-TU-THAM-SO', [(I, "theVi.dungThe({ id: req.khach.id,", "theVi.dungThe({ id: req.query.id || req.khach.id,", 1)], r'✗ A6 khách A gọi kèm'),
  ('VS-WALLET-DIEM-TREN-THE', [(T, "  pass.primaryFields.push({ key: 'ten', label: 'HỘI VIÊN', value: ten });\n",
    "  pass.primaryFields.push({ key: 'ten', label: 'HỘI VIÊN', value: ten });\n  pass.secondaryFields.push({ key: 'diem', label: 'ĐIỂM', value: 120 });\n", 1)], r'✗ A1/A6 không có điểm'),
  ('VS-WALLET-SDT-TREN-THE', [(I, "ten: req.khach.name, qr:", "ten: req.khach.name, sdt: req.khach.phone, qr:", 1), (T, "function dungThe({ id, ten, qr }, cc) {", "function dungThe({ id, ten, qr, sdt }, cc) {", 1),
    (T, "  pass.setBarcodes(", "  pass.backFields.push({ key: 'sdt', label: 'SĐT', value: sdt });\n  pass.setBarcodes(", 1)], r'✗ A1/A6 pass.json KHÔNG chứa SĐT'),
  ('VS-WALLET-THE-DONG', [(T, "formatVersion: 1, passTypeIdentifier", "formatVersion: 1, webServiceURL: 'https://thu.vn/ws', passTypeIdentifier", 1)], r'✗ A1 thẻ TĨNH'),
  ('VS-WALLET-MAU-HEX', [(T, "nen: 'rgb(185, 28, 28)'", "nen: '#B91C1C'", 1)], r'✗ A1 màu theo bộ màu quán'),
  # ── cổng: token, công tắc, chứng chỉ, hạn mức (A3, A4, A6) ──
  ('BV-WALLET-TOKEN', [(I, "router.use(canCauHinhKhach);\n", "router.use(canCauHinhKhach);\nrouter.get('/the-vi', cuaTheVi);\n", 1)], r'✗ A6 không token'),
  ('BV-WALLET-CONG-TAT', [(I, "    if (!(await theVi.theViBat())) return bao(res, 'KHONG_TIM_THAY');\n", "", 1)], r'✗ A4 công tắc'),
  ('BV-WALLET-503', [(I, "    if (!cc) return bao(res, 'THE_VI_CHUA_CAI');\n", "", 1)], r'✗ A3 công tắc bật, thiếu'),
  ('BV-WALLET-HAN-MUC', [(I, "    if (!theVi.giuLuotTheVi(req.khach.id)) return bao(res, 'QUA_NHIEU_LAN');\n", "", 1)], r'✗ A4 lượt thứ 11'),
  ('VS-WALLET-HAN-MUC-NOI', [(T, "LUOT_KHACH_GIO: 10,", "LUOT_KHACH_GIO: 11,", 1)], r'✗ A4 lượt thứ 11'),
  ('VS-WALLET-HAN-MUC-SIET', [(T, "LUOT_KHACH_GIO: 10,", "LUOT_KHACH_GIO: 9,", 1)], r'✗ A4 10 lượt đầu'),
  ('VS-WALLET-DEM-CA-503', [(I, THU_TU, "    if (!theVi.giuLuotTheVi(req.khach.id)) return bao(res, 'QUA_NHIEU_LAN');\n    const cc = theVi.docChungChi();\n    if (!cc) return bao(res, 'THE_VI_CHUA_CAI');\n", 1)], r'✗ A4 lượt bị 503'),
  ('VS-WALLET-MAT-KHAU-SAI-VAN-CAI', [(T, "  } catch {\n    return null;\n  }", "  } catch {\n    return { typeId, teamId, wwdr, signerCert: '', signerKey: '' };\n  }", 1)], r'✗ A3 mật khẩu .p12 SAI'),
  ('VS-WALLET-IN-KHOA-RA-LOG', [(T, "function dungThe({ id, ten, qr }, cc) {\n", "function dungThe({ id, ten, qr }, cc) {\n  console.error('the vi', cc.signerKey);\n", 1)], r'✗ A3 ca thành công'),
  ('BV-WALLET-KIEU-TEP', [(I, "res.set({ 'Content-Type': 'application/vnd.apple.pkpass', ", "res.set({ ", 1)], r'✗ A1 200 \+ Content-Type'),
  ('BV-WALLET-MA-LOI', [(L, "  THE_VI_CHUA_CAI: [503, 'Quán chưa cài thẻ Ví Apple — thử lại sau'],   // WALLET-1\n", "", 1)], r'✗ A3 loi.js có THE_VI_CHUA_CAI'),
  ('VS-WALLET-ENV-HAI-CHO', [(I, "const theVi = require('../../utils/theVi');", "const theVi = require('../../utils/theVi');\nconst matKhauPass = process.env.PASS_MAT_KHAU;", 1)], r'✗ A3 mọi biến chứng chỉ chỉ'),
  # ── vòng sửa 1 (soát độc lập): đưa ĐÚNG lỗi cũ trở lại ──
  ('VS-WALLET-WWDR-KHONG-KIEM', [(T, "forge.pki.certificateFromPem(wwdr);", "", 1)], r'✗ A3 (PASS_WWDR_PEM rác|trạng thái: PASS_WWDR_PEM rác)'),
  ('VS-WALLET-CHON-CHUNG-CHI-DAU', [(T, ".find((c) => c && c.publicKey.n && c.publicKey.n.equals(khoa.n))", ".find((c) => c)", 1)], r'✗ K5 \.p12 kèm cả chứng chỉ trung gian'),
  ('BV-WALLET-WWDR-MOT-DONG', [(T, r"(e.PASS_WWDR_PEM || '').replace(/\\n/g, '\n').trim()", r"(e.PASS_WWDR_PEM || '').trim()", 1)], r'✗ A3 PASS_WWDR_PEM dán trên MỘT dòng'),
  ('BV-WALLET-CACHE', [(I, ", 'Cache-Control': 'no-store'", "", 1)], r'✗ A1 Cache-Control'),
  ('BV-WALLET-TEN-TEP', [(I, "'Content-Disposition': 'attachment; filename=\"tuquyduong.pkpass\"', ", "", 1)], r'✗ A1 Content-Disposition'),
  ('VS-WALLET-TRUONG-LA', [(T, "  pass.setBarcodes(", "  pass.secondaryFields.push({ key: 'tl', label: 'TÍCH LŨY', value: 5 });\n  pass.setBarcodes(", 1)], r'✗ A1/A6 storeCard CHỈ có'),
  # ── cửa nhân viên: trạng thái (A3) ──
  ('BV-WALLET-QUAY-DANG-NHAP', [(Q, "router.get('/the-vi/trang-thai', authenticate, async", "router.get('/the-vi/trang-thai', async", 1)], r'✗ A3 trạng thái: không token'),
  ('VS-WALLET-TRANG-THAI-LO-CHUNG-CHI', [(Q, "da_cai: theVi.daCai(),", "da_cai: theVi.daCai(), chung_chi: theVi.docChungChi(),", 1)], r'✗ A3 trạng thái KHÔNG trả'),
  ('VS-WALLET-DA-CAI-CHI-BIEN', [(T, "const daCai = () => docChungChi() !== null;", "const daCai = () => !!process.env.PASS_CHUNG_CHI_P12;", 1)], r'✗ A3 trạng thái: (thiếu một biến|mật khẩu)'),
  # ── vòng ghép 06.12: công tắc the_vi_bat CHỈ chủ quán đổi (settings.js) ──
  ('BV-WALLET-CHI-CHU-QUAN', [(S, CHU + "      return res.status(403).json({ success: false, error: 'Chỉ chủ quán bật / tắt thẻ Ví Apple', code: 'CHI_CHU_QUAN' });\n    }\n", "", 1)],
    r'✗ A4 chỉ chủ quán: quản lý BẬT'),
  ('VS-WALLET-CHI-CHU-QUAN-CHI-KHI-BAT', [(S, CHU, "    if (KHOA_THE_VI in settings && String(settings[KHOA_THE_VI]) === '1' && req.user.role !== 'owner') {\n", 1)],
    r'✗ A4 chỉ chủ quán: quản lý TẮT'),
  ('VS-WALLET-CHI-CHU-QUAN-CHAN-STAFF', [(S, CHU, "    if (KHOA_THE_VI in settings && req.user.role === 'staff') {\n", 1)], r'✗ A4 chỉ chủ quán: quản lý BẬT'),
  ('VS-WALLET-CHI-CHU-QUAN-MOT-KHOA', [(S, CHU, "    if (Object.keys(settings).length === 1 && KHOA_THE_VI in settings && req.user.role !== 'owner') {\n", 1)],
    r'✗ A4 chỉ chủ quán: quản lý gửi the_vi_bat KÈM'),
  ('VS-WALLET-CHI-CHU-QUAN-CHAN-CHU', [(S, CHU, "    if (KHOA_THE_VI in settings) {\n", 1)], r'✗ A4 chủ quán bật công tắc qua PUT'),
  # ── soát vòng 2 (vòng ghép): đủ khuôn hoa_don_hien — the_vi_bat chỉ nhận '0' / '1' ──
  ('BV-WALLET-GIA-TRI-01', [(S, " || key === KHOA_THE_VI)", ")", 1)], r'✗ A4 chủ quán gửi the_vi_bat = "true"'),
  ('VS-WALLET-GIA-TRI-CHAN-HET', [(S, "      && !['0', '1'].includes(String(value)));", "      && (key === KHOA_THE_VI || !['0', '1'].includes(String(value))));", 1)],
    r'✗ A4 chủ quán bật công tắc qua PUT'),
]


def ban_sao(thay):
  """Chép server/ ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_wallet1_')
  shutil.copytree(os.path.join(GOC, 'server'), os.path.join(tmp, 'server'), ignore=shutil.ignore_patterns('node_modules'))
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
  return ['node', os.path.join(GOC, 'cong_cu', 'thu_WALLET1.js'), '--may-chu', os.path.join(tmp, 'server')]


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


BAI = {'WALLET1': 'thu_WALLET1.js', 'HOPDONG': 'thu_HOPDONG_KH.js'}


def chay_goc(sha, bai, hop_dong_moi):
  """Bài HIỆN TẠI trên cây của commit `sha` (git archive, bản chép thật) — bằng chứng ĐỎ trên gốc. hop_dong_moi: dùng HOP_DONG_API_KH.md hiện tại
  (bài hợp đồng thử hợp đồng MỚI với code gốc)."""
  import io, tarfile
  tmp = tempfile.mkdtemp(prefix='dotbien_wallet1_goc_')
  try:
    tar = subprocess.run(['git', 'archive', sha, 'server', 'client/src', 'cong_cu/gia_lap', 'HOP_DONG_API_KH.md'], cwd=GOC, capture_output=True, check=True).stdout
    tarfile.open(fileobj=io.BytesIO(tar)).extractall(tmp, filter='data')
    shutil.copy(os.path.join(GOC, 'cong_cu', BAI[bai]), os.path.join(tmp, 'cong_cu', BAI[bai]))
    if hop_dong_moi:
      shutil.copy(os.path.join(GOC, 'HOP_DONG_API_KH.md'), os.path.join(tmp, 'HOP_DONG_API_KH.md'))
    os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules'))
    r = subprocess.run(['node', os.path.join(tmp, 'cong_cu', BAI[bai])], cwd=tmp, capture_output=True, text=True, timeout=300)
    ra = ((r.stdout or '') + (r.stderr or '')).strip()
    print('\n'.join(re.sub(r'\x1b\[\d+m', '', l) for l in ra.splitlines() if '✗' in l or 'đạt ·' in l or 'sập' in l.lower()))
    print(f'GỐC {sha} · {BAI[bai]}: thoát {r.returncode}')
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


def chay_bai_cu(sha, bai):
  """Bản CŨ của bài (ở commit `sha`) trên code MỚI (HEAD) — luật 6.9: xanh = bài cũ sửa (mục `## Bài thử cũ sửa`), đỏ = bài sửa thường."""
  import io, tarfile
  tmp = tempfile.mkdtemp(prefix='dotbien_wallet1_cu_')
  try:
    tar = subprocess.run(['git', 'archive', 'HEAD', 'server', 'client/src', 'cong_cu', 'HOP_DONG_API_KH.md'], cwd=GOC, capture_output=True, check=True).stdout
    tarfile.open(fileobj=io.BytesIO(tar)).extractall(tmp, filter='data')
    cu = subprocess.run(['git', 'show', f'{sha}:cong_cu/{BAI[bai]}'], cwd=GOC, capture_output=True, check=True).stdout
    open(os.path.join(tmp, 'cong_cu', BAI[bai]), 'wb').write(cu)
    os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules'))
    r = subprocess.run(['node', os.path.join(tmp, 'cong_cu', BAI[bai])], cwd=tmp, capture_output=True, text=True, timeout=300)
    ra = ((r.stdout or '') + (r.stderr or '')).strip()
    print('\n'.join(re.sub(r'\x1b\[\d+m', '', l) for l in ra.splitlines() if '✗' in l or 'đạt ·' in l or 'sập' in l.lower()))
    print(f'BÀI CŨ {sha} · {BAI[bai]} trên code HEAD: thoát {r.returncode}')
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


if __name__ == '__main__':
  if '--help' in sys.argv or '-h' in sys.argv:
    print(__doc__); sys.exit(0)
  if '--bai-cu' in sys.argv:   # python3 viec/WALLET-1/dot_bien.py --bai-cu <sha> HOPDONG
    i = sys.argv.index('--bai-cu')
    chay_bai_cu(sys.argv[i + 1], sys.argv[i + 2]); sys.exit(0)
  if '--goc' in sys.argv:   # python3 viec/WALLET-1/dot_bien.py --goc <sha> [WALLET1|HOPDONG] [--hop-dong-moi]
    i = sys.argv.index('--goc')
    chay_goc(sys.argv[i + 1], sys.argv[i + 2] if len(sys.argv) > i + 2 and not sys.argv[i + 2].startswith('--') else 'WALLET1', '--hop-dong-moi' in sys.argv); sys.exit(0)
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
