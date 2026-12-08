#!/usr/bin/env python3
"""HUY-LIEN-2 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/HUY-LIEN-2/dot_bien.py [tên...]            (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/HUY-LIEN-2/dot_bien.py --liet-ke            (chỉ in danh sách)
    python3 viec/HUY-LIEN-2/dot_bien.py --cay-goc <sha>      (bằng chứng ĐỎ như cổng A11: cả cây commit sha + các bài thử của HEAD)

Khuôn viec/WALLET-2/dot_bien.py: chép server/ + client/src/ ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink), thay chuỗi (mỗi
chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy `node cong_cu/thu_HUYLIEN2.js --may-chu <bản sao>/server` (phần màn đọc
<bản sao>/client/src). BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG.
Không đụng server/ hay client/ thật.
"""
import io, os, re, shutil, subprocess, sys, tarfile, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
G, O, DQ = 'server/utils/giaoHang.js', 'server/routes/orders.js', 'server/utils/donQuay.js'
DS, DT, NC = 'server/utils/doiSoat.js', 'server/utils/donThu.js', 'server/nang_cap/075_hoan_ngoai_may.js'
HH, API = 'client/src/components/HopHuyDon.jsx', 'client/src/utils/api.js'
OJ, DJ = 'client/src/pages/Orders.jsx', 'client/src/components/DoiSoat.jsx'
BAI = 'thu_HUYLIEN2.js'

KIEM_QUYEN = "  if (user?.role !== 'owner') return loi(403, 'PERMISSION_DENIED', 'Chỉ chủ quán xác nhận \"đã hoàn tiền ngoài máy\"');\n"
KIEM_PIN = "  const pin = await kiemPinChuQuan(body.pin);\n  return pin.loi ? loi(pin.loi[0], pin.loi[1], pin.loi[2]) : null;\n"
PIN_SOM = "  { const p = await kiemPinChuQuan(body.pin); if (p.loi) return loi(p.loi[0], p.loi[1], p.loi[2]); }\n"
DOC_DON = "  const order = await queryOne('SELECT * FROM pos_orders WHERE id = ?', [orderId]);\n"
KIEM_TRUOC = """      if (req.body?.hoan_ngoai_may != null) {   // HUY-LIEN-2 (B2): chủ quán + PIN, đơn đúng nhánh — TRƯỚC giao dịch (PIN ghi bộ đếm riêng)
        const chan = await giaoHang.kiemHoanNgoaiMay(req.params.id, req.user, req.body);
        if (chan) return res.status(chan.loi.status).json(chan.loi.body);
      }
"""
HUY_CHUYEN = "  if (k.cach === 'huy_chuyen_truoc') return chan(409, 'HUY_CHUYEN_TRUOC',"
KHAC_NHANH = "  if (k.cach !== 'hoan_ngoai_may' && hoan !== null) return chan(409, 'KHONG_HOAN_NGOAI_MAY', 'Đơn này không huỷ theo cách \"đã hoàn tiền ngoài máy\"');\n"
NHAN_LOI = "    if (e?.cach_huy) setCach(e.cach_huy);\n"

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── B1: một hàm cachHuyDon (giaoHang.js) ──
  ('VS-CACH-BO-DOI-TAI-XE', [(G, "const CHUYEN_DANG_GOI = ['dang_goi', 'tim_xe', 'doi_tai_xe'];", "const CHUYEN_DANG_GOI = ['dang_goi', 'tim_xe'];", 1)], r'✗ A1 doi_tai_xe'),
  ('VS-CACH-DA-DONG-CON-HUY', [(G, "const DA_LAY_HANG = ['dang_giao', 'xong', 'giao_loi', 'da_dong'];", "const DA_LAY_HANG = ['dang_giao', 'xong', 'giao_loi'];", 1)], r'✗ (A1 da_dong|A13 da_dong|A15)'),
  ('VS-DUOC-QUAN-LY', [(G, "duoc: user?.role === 'owner', chon_do: chonDo", "duoc: quanLy, chon_do: chonDo", 1)], r'✗ A1'),
  ('BV-KIEM-CHEP-DIEU-KIEN', [(G, HUY_CHUYEN, "  if (['dang_goi', 'tim_xe', 'doi_tai_xe'].includes(c.trang_thai)) return chan(409, 'HUY_CHUYEN_TRUOC',", 1)], r'✗ A14'),
  ('BV-KIEM-HUY-CHUYEN', [(G, HUY_CHUYEN, "  if (false) return chan(409, 'HUY_CHUYEN_TRUOC',", 1)], r'✗ A13 (dang_goi|tim_xe|doi_tai_xe)'),
  ('BV-CACH-HUY-THAN-LOI', [(G, "body: { error, code, cach_huy: k } }", "body: { error, code } }", 1)], r'✗ A13'),
  ('BV-KIEM-KHAC-NHANH', [(G, KHAC_NHANH, "", 1)], r'✗ A16 '),
  ('VS-KIEM-QUAN-LY-HOAN', [(G, "!(k.duoc && CACH_HOAN_NGOAI_MAY.includes(hoan))", "!CACH_HOAN_NGOAI_MAY.includes(hoan)", 1)], r'✗ A16b'),
  ('VS-KIEM-HOAN-LA', [(G, "!(k.duoc && CACH_HOAN_NGOAI_MAY.includes(hoan))", "!(k.duoc && hoan)", 1)], r'✗ A16b'),
  ('BV-CACH-HUY-DANH-SACH', [(DQ, "      cach_huy: cachHuyDon(o, c, user),", "      cach_huy: null,", 1)], r'✗ A12'),
  ('VS-CACH-HUY-KHONG-VAI-TRO', [(O, "await donQuay.ganThongTinDon([order], req.user);", "await donQuay.ganThongTinDon([order]);", 1)], r'✗ A12[bc]'),
  ('BV-HUY-CHUYEN-DA-DONG', [(G, "if (c && DA_LAY_HANG.includes(c.trang_thai)) return loi(409, 'DANG_GIAO_KHONG_HUY'",
                              "if (c && ['dang_giao', 'xong', 'giao_loi'].includes(c.trang_thai)) return loi(409, 'DANG_GIAO_KHONG_HUY'", 1)], r'✗ A15'),
  # ── B2: hoàn ngoài máy — chỉ chủ quán + PIN, kiểm TRƯỚC giao dịch ──
  ('BV-CHI-CHU-QUAN', [(G, KIEM_QUYEN, "", 1)], r'✗ C3 '),
  ('BV-PIN', [(G, KIEM_PIN, "  return null;\n", 1)], r'✗ C3b'),
  ('VS-PIN-TRUOC-QUYEN', [(G, KIEM_QUYEN, PIN_SOM + KIEM_QUYEN, 1)], r'✗ C3 '),
  ('VS-PIN-TRUOC-NHANH', [(G, DOC_DON, PIN_SOM + DOC_DON, 1)], r'✗ C6'),
  ('BV-KIEM-TRUOC-GIAO-DICH', [(O, KIEM_TRUOC, "", 1)], r'✗ C3'),
  ('BV-CACH-CK', [(O, "    const cach = huy.hoanNgoai || 'tien_mat';", "    const cach = 'tien_mat';", 1)], r'✗ C2'),
  ('VS-SO-TIEN-CHI-TIEN-MAT', [(O, "tien_mat: cach === 'tien_mat' ? ngoaiVi : 0, chuyen_khoan:", "tien_mat: ngoaiVi, chuyen_khoan:", 1)], r'✗ C2 '),
  ('BV-HOAN-NGOAI-TRUYEN', [(O, "{ ...lyDo, hoanNgoai: huyGiao?.hoanNgoaiMay }", "lyDo", 1)], r'✗ C2'),
  ('VS-MAC-DINH-CACH', [(NC, "\"cach TEXT NOT NULL DEFAULT 'tien_mat'\"", "\"cach TEXT NOT NULL DEFAULT 'chuyen_khoan'\"", 1)], r'✗ C10'),
  # ── B4: Đối soát + két tách theo cách ──
  ('VS-DOISOAT-CK-KHONG-TRU', [(DS, "[cach === 'cash' ? 'tien_mat' : 'chuyen_khoan', tu, den, tu, den]", "['tien_mat', tu, den, tu, den]", 1)], r'✗ C2b'),
  ('BV-DOISOAT-LOC-CACH', [(DS, "FROM pos_hoan_tien_mat WHERE cach = 'tien_mat' AND DATE(luc) BETWEEN ? AND ?) AS tm",
                            "FROM pos_hoan_tien_mat WHERE 'tien_mat' = 'tien_mat' AND DATE(luc) BETWEEN ? AND ?) AS tm", 1)], r'✗ C2b'),
  ('BV-DOISOAT-CK', [(DS, "hoan_chuyen_khoan: so(huy[0].ck)", "hoan_chuyen_khoan: 0", 1)], r'✗ C2b'),
  ('BV-DONTHU-LOC-CACH', [(DT, "FROM pos_hoan_tien_mat WHERE cach = 'tien_mat' AND order_id IN", "FROM pos_hoan_tien_mat WHERE order_id IN", 1)], r'✗ C2c'),
  ('BV-DOISOAT-MAN', [(DJ, " || t?.huy_don?.hoan_chuyen_khoan > 0) && (", ") && (", 1)], r'✗ D2'),
  # ── B2 / B3 / B5: hộp Huỷ đơn ──
  ('VS-CHUOI-GOI-LAI', [(HH, "    if (!da) { await huyChuyen(); da = true; }", "    { await huyChuyen(); da = true; }", 1)], r'✗ B2'),
  ('VS-CHUOI-QUEN-BUOC-1', [(HH, "    return { daHuyChuyen: da, loi };", "    return { daHuyChuyen: true, loi };", 1)], r'✗ B3'),
  ('BV-SU-CO-CON-NUT-HUY', [(HH, "{!khongDuoc && nhanh === 'huy' && (", "{!khongDuoc && (nhanh === 'huy' || nhanh === 'xu_ly_su_co') && (", 1)], r'✗ B5'),
  ('VS-DOI-NHANH-XOA-CHU', [(HH, NHAN_LOI, "    if (e?.cach_huy) { setCach(e.cach_huy); setGhiThem(''); }\n", 1)], r'✗ B7 '),
  ('BV-DOI-NHANH', [(HH, NHAN_LOI, "", 1)], r'✗ B7 '),
  ('BV-HOP-KHONG-DUOC', [(HH, "const khongDuoc = cach && !cach.duoc && nhanh !== 'xu_ly_su_co';", "const khongDuoc = false;", 1)], r'✗ B6 '),
  ('VS-HOP-PIN-LUON-TIEN-MAT', [(HH, "thanHuy({ hoan_ngoai_may: cachHoan, pin,", "thanHuy({ hoan_ngoai_may: 'tien_mat', pin,", 1)], r'✗ B9'),
  ('BV-API-CACH-HUY', [(API, "  err.cach_huy = data && data.cach_huy;", "", 1)], r'✗ B7b'),
  ('BV-NUT-SU-CO', [(OJ, "moSuCo={coQuyenSuCo && !laDonNap(huyDon) ? (ghiChu) => moSuCoTuHuy(huyDon, ghiChu) : null}", "moSuCo={null}", 1)], r'✗ B11c'),
  ('VS-SU-CO-MAT-GHI-CHU', [(OJ, "reason_note: ghiChu,", "reason_note: '',", 1)], r'✗ B11 '),
  ('BV-CHU-BAO-SU-CO', [(G, "không huỷ được, dùng \"Xử lý sự cố\"');", "không huỷ được, dùng \"Báo sự cố\"');", 1)], r'✗ (D1|A15)'),
]


def ban_sao(thay):
  """Chép server/ + client/src/ ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_huylien2_')
  shutil.copytree(os.path.join(GOC, 'server'), os.path.join(tmp, 'server'), ignore=shutil.ignore_patterns('node_modules'))
  shutil.copytree(os.path.join(GOC, 'client', 'src'), os.path.join(tmp, 'client', 'src'))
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
  r = subprocess.run(['node', os.path.join(GOC, 'cong_cu', BAI), '--may-chu', os.path.join(tmp, 'server')], cwd=GOC, capture_output=True, text=True, timeout=300)
  return r.returncode, (r.stdout or '') + (r.stderr or '')


def chay(ten, thay, mau):
  tmp, loi = ban_sao(thay)
  try:
    if loi:
      return ten, 'HỎNG', loi
    ma, ra = chay_bai(tmp)
    ra = re.sub(r'\x1b\[\d+m', '', ra)
    hong = [l.strip() for l in ra.splitlines() if '✗' in l]
    if not re.search(r'\d+ đạt · \d+ hỏng', ra):
      return ten, 'LẠC', 'bài sập (không in dòng tổng): ' + (ra.strip().splitlines()[-1][:160] if ra.strip() else '')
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
    m = re.search(r'(\d+) đạt · (\d+) hỏng', re.sub(r'\x1b\[\d+m', '', ra))
    return ma == 0 and m is not None and m.group(2) == '0', f'{BAI}: {m.group(0) if m else ra[-200:]}'
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


BAI_DOI = ['cong_cu/thu_HUYLIEN2.js', 'cong_cu/thu_DONGOP1.js', 'cong_cu/thu_QUYENRA1.js']


def chay_cay_goc(sha):
  """Cả cây commit `sha` (git archive) + bài thử của HEAD đè lên — khuôn cổng A11. In mọi dòng ✗ + dòng tổng của từng bài."""
  tmp = tempfile.mkdtemp(prefix='dotbien_huylien2_goc_')
  try:
    tar = subprocess.run(['git', 'archive', sha], cwd=GOC, capture_output=True, check=True).stdout
    tarfile.open(fileobj=io.BytesIO(tar)).extractall(tmp, filter='data')
    for b in BAI_DOI:
      open(os.path.join(tmp, b), 'wb').write(subprocess.run(['git', 'show', f'HEAD:{b}'], cwd=GOC, capture_output=True, check=True).stdout)
    os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules'))
    os.symlink(os.path.join(GOC, 'client', 'node_modules'), os.path.join(tmp, 'client', 'node_modules'))   # esbuild của bài dựng giao diện
    for b in BAI_DOI:
      r = subprocess.run(['node', os.path.join(tmp, b)], cwd=tmp, capture_output=True, text=True, timeout=300)
      ra = re.sub(r'\x1b\[\d+m', '', (r.stdout or '') + (r.stderr or ''))
      print(f'== CÂY GỐC {sha} · {b}: thoát {r.returncode}')
      print('\n'.join('   ' + l.strip()[:200] for l in ra.splitlines() if '✗' in l or 'đạt ·' in l or 'sập' in l.lower()))
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


if __name__ == '__main__':
  if '--help' in sys.argv or '-h' in sys.argv:
    print(__doc__); sys.exit(0)
  if '--cay-goc' in sys.argv:
    chay_cay_goc(sys.argv[sys.argv.index('--cay-goc') + 1]); sys.exit(0)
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
