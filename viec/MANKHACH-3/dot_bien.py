#!/usr/bin/env python3
"""MANKHACH-3 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/MANKHACH-3/dot_bien.py [tên...]           (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/MANKHACH-3/dot_bien.py --liet-ke          (chỉ in danh sách)
    python3 viec/MANKHACH-3/dot_bien.py --goc <commit> <tệp ra> <bài...>
        (bằng chứng ĐỎ: dựng cây code GỐC từ <commit>, đặt bài thử BẢN MỚI lên, chạy từng bài, ghi đầu ra vào <tệp ra>)

Khuôn viec/MANKHACH-2c/dot_bien.py: chép server/ + cong_cu/ + client/src + ban_mau_pos/ ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối
symlink), thay chuỗi (mỗi chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy bài thử TRONG bản sao. BẮT = thoát ≠ 0 VÀ có dòng
hỏng (`✗` hoặc `[HỎNG]`) khớp mẫu ĐÚNG ca phải bắt. Bài sập hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG. Không đụng server/ thật, data/, Turso.
"""
import os, re, shutil, subprocess, sys, tempfile, tarfile, io
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
MK = 'server/utils/manKhach.js'
TH, BH = 'client/src/pages/BanHang/tinh.js', 'client/src/pages/BanHang/BanHangMoi.jsx'
CV, MT, MC, CSS = ('client/src/pages/ManKhach/ManChonVoucher.jsx', 'client/src/pages/ManKhach/ManThu.jsx', 'client/src/pages/ManKhach/ManChay.jsx',
                   'client/src/pages/ManKhach/manKhach.css')
CD, DS = 'client/src/pages/CaiDat/ManKhach.jsx', 'client/src/pages/CaiDat/manKhachDanhSach.js'
BM = 'ban_mau_pos/ban_mau_pos.html'
B, BB = 'cong_cu/thu_MANKHACH3.js', 'ban_mau_pos/thu/thu_mankhach.js'

XOA_GIO = "if (!than || !Array.isArray(than.items) || !than.items.length || than.goi_nap_id) { boNhoChonVc.delete(quayId); return trangThaiChon(null); }"
CHAO = "const chao = S.phone && await hienTenKhach();"
DIEM_QUA = "  if (!donKhongDungQua(than) && await coQuaConHan(normalizePhone(than.customer_phone))) return null;\n"
DIEM_TAT = "if (!(h?.diem > 0) || !than?.customer_phone || !await batTrungCaiDat('man_khach_hien_diem')) return null;"
EARN = """    const d = await queryOne("SELECT COALESCE(SUM(points), 0) AS n FROM pos_point_transactions WHERE order_id = ? AND type = 'earn'", [o.id]);"""
THUA = "  if (m?.tien_thua) return Object.assign(c, { tien_thua: m.tien_thua, het_han_chu: gioHetChu(m.het_han_luc) });"
GOI_Y = ".slice(0, GOI_Y_TOI_DA).map((k) => theoMa.get(k)).filter((m) => m && !m.het)"
THONG_DIEP = "String(settings.man_khach_thong_diep ?? '').length > THONG_DIEP_TOI_DA"
BH_GOC = "const canHoiVc = coManKhach && !kenhId && !!thanBaoGio({ gio, khach, ma, qr }) && !qr && !layDonRieng(gio);"

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng hỏng, bài)
DOT_BIEN = [
  # ── quầy: tinh.js · BanHangMoi.jsx · ManChay.jsx (chỗ nối) ──
  ('BV-THANBAOGIO-CAN-SDT', [(TH, "if (qr || !gio.length || layGoiNap(gio)) return null;", "if (qr || !gio.length || layGoiNap(gio) || !khach?.phone) return null;", 1)], r'✗ A1 ', B),
  ('VS-THANBAOGIO-THE-HANG', [(TH, "return than.items.length ? than : null;", "return than;", 1)], r'✗ A3 ', B),
  ('BV-CANHOIVC-CAN-VOUCHER', [(BH, BH_GOC, "const canHoiVc = coManKhach && !!khach && viVoucher.length > 0 && gio.length > 0 && !qr && !layDonRieng(gio);", 1)], r'✗ E1 ', B),
  ('BV-MANCHAY-KHONG-ND', [(MC, "<ManChonVoucher cv={tt.chon_voucher} nd={nd} ", "<ManChonVoucher cv={tt.chon_voucher} ", 1)], r'✗ E2 ', B),
  # ── máy chủ: giỏ từ món đầu · chào ──
  ('BV-BAOGIO-XOA-KHACH-LE', [(MK, XOA_GIO, XOA_GIO + "\n  if (!(than.customer_phone && normalizePhone(than.customer_phone))) { boNhoChonVc.delete(quayId); return trangThaiChon(null); }", 1)],
   r'✗ C1 ', B),
  ('BV-CHON-CAN-THE', [(MK, "if (!S || S.hien.tong == null) return goc;", "if (!S || !S.ds.length) return goc;", 1)], r'✗ C1 ', B),   # ĐÚNG điều kiện gốc trở lại
  ('VS-CHAO-KHACH-LE', [(MK, CHAO, "const chao = await hienTenKhach();", 1)], r'✗ C3b ', B),
  ('VS-CHAO-BO-CONG-TAC', [(MK, CHAO, "const chao = !!S.phone;", 1)], r'✗ C2b ', B),
  # ── máy chủ: điểm (C3 — số chính xác) ──
  ('VS-DIEM-KHONG-TRU-QUA', [(MK, DIEM_QUA, '', 1)], r'✗ C10 ', B),
  ('VS-DIEM-LAM-TRON', [(MK, "  return h.diem;\n}", "  return Math.ceil(h.diem / 5) * 5;\n}", 1)], r'✗ C2 ', B),
  ('VS-DIEM-QUA-CHI-VI-MINH', [(MK, "WHERE phone IN (?, (SELECT parent_phone FROM pos_customers WHERE phone = ?))', [phone, phone]", "WHERE phone = ?', [phone]", 1)], r'✗ C14 ', B),
  ('VS-DIEM-BO-CONG-TAC', [(MK, DIEM_TAT, DIEM_TAT.replace(" || !await batTrungCaiDat('man_khach_hien_diem')", ''), 1)], r'✗ C9 ', B),
  ('VS-DIEM-HIEN-0', [(MK, DIEM_TAT, DIEM_TAT.replace("!(h?.diem > 0) || ", ''), 1)], r'✗ C8 ', B),
  ('VS-CAM-ON-TINH-LAI', [(MK, EARN, "    const d = { n: Math.floor(o.total / 10000) };", 1)], r'✗ C12 ', B),
  # ── máy chủ: cảm ơn khách lẻ (C2 a) ──
  ('VS-CAM-ON-TIEN-THUA-VAN-MA', [(MK, THUA, THUA.replace("return Object.assign", "Object.assign"), 1)], r'✗ C19 ', B),
  ('VS-CAM-ON-BO-CONG-TAC-QR', [(MK, "diaChi && await batTrungCaiDat('man_khach_qr_cam_on') ?", "diaChi ?", 1)], r'✗ C17 ', B),
  ('VS-CAM-ON-MA-KHONG-HUA', [(MK, "if (m?.ma && (m.diem > 0 || m.uu_dai)) {", "if (m?.ma) {", 1)], r'✗ C20 ', B),
  ('BV-CAM-ON-KHONG-MA', [(MK, "    c.nhan_diem = { ma: m.ma,", "    c.khong_dung = { ma: m.ma,", 1)], r'✗ C16 ', B),
  # ── máy chủ: kiểm cài đặt + gợi ý ──
  ('VS-KIEM-GOI-Y-TOI-DA', [(MK, "ds.length > GOI_Y_TOI_DA) return", "ds.length > 99) return", 1)], r'✗ C21 ', B),
  ('BV-KIEM-TRUNG', [(MK, "    if (new Set(ds).size !== ds.length) return 'Gợi ý ăn kèm có món bị trùng';\n", '', 1)], r'✗ C22 ', B),
  ('VS-THONG-DIEP-LO-1', [(MK, THONG_DIEP, THONG_DIEP + " + 1", 1)], r'✗ C22 ', B),
  ('VS-THONG-DIEP-CHAT-1', [(MK, THONG_DIEP, THONG_DIEP.replace(' > ', ' >= '), 1)], r'✗ C23 ', B),
  ('VS-GOI-Y-HET-VAN-HIEN', [(MK, GOI_Y, GOI_Y.replace(" && !m.het", ''), 1)], r'✗ B1 ', B),
  ('VS-GOI-Y-CAT-SAU-LOC', [(MK, GOI_Y, ".map((k) => theoMa.get(k)).filter((m) => m && !m.het).slice(0, GOI_Y_TOI_DA)", 1)], r'✗ B2b ', B),
  ('VS-TIEU-DE-KHONG-MAC-DINH', [(MK, "|| TIEU_DE_GOI_Y_MAC_DINH,", ",", 1)], r'✗ C26 ', B),
  # ── màn khách: ManChonVoucher.jsx · ManThu.jsx · CSS ──
  ('BV-DONG-DIEM-NULL', [(CV, "(diem > 0 ? <div className=\"mk-diem\">", "(false ? <div className=\"mk-diem\">", 1)], r'✗ D1 ', B),
  ('VS-DIEM-KHOANG', [(CV, "`★ Đơn này bạn được ${diem} điểm`", "`★ Đơn này bạn được khoảng ${diem} điểm`", 1)], r'✗ D1 ', B),
  ('VS-GOI-Y-CO-NUT', [(CV, "<span className=\"mk-kem-gia\">{vnd(m.gia)}</span>", "<span className=\"mk-kem-gia\">{vnd(m.gia)}</span><button>Thêm</button>", 1)], r'✗ D2 ', B),
  ('VS-THONG-DIEP-LUON', [(CV, "{nd?.thong_diep && <div className=\"mk-thong-diep\">{nd.thong_diep}</div>}", "<div className=\"mk-thong-diep\">{nd?.thong_diep}</div>", 1)],
   r'✗ D4 ', B),
  ('BV-GIO-NGANG-KHONG-DUNG', [(CV, "if (!cv.the?.length) return <>", "if (false) return <>", 1)], r'✗ D3 ', B),
  ('BV-NHAN-DIEM-KHONG-VE', [(MT, "{c.nhan_diem?.ma && <NhanDiem n={c.nhan_diem} />}", "{false && <NhanDiem n={c.nhan_diem} />}", 1)], r'✗ D6 ', B),
  ('VS-QR-KHI-KHONG-URL', [(MT, "n.url ? qrThuongHieuSvg(n.url, logo) : ''", "qrThuongHieuSvg(n.url || n.ma, logo)", 1)], r'✗ D7 ', B),
  ('BV-DIEM-DA-CONG-KHONG-VE', [(MT, "{c.diem_da_cong > 0 && ", "{false && ", 1)], r'✗ D8 ', B),
  ('BV-CSS-KHONG-GIAM-CHUYEN-DONG', [(CSS, "@media (prefers-reduced-motion: reduce) { .mk, .mk * { animation: none !important; transition: none !important; } }", '', 1)],
   r'✗ D14 ', B),
  # ── Cài đặt › Màn khách: ManKhach.jsx · manKhachDanhSach.js ──
  ('VS-CD-THU-TU-MUC', [(CD, "const MUC = ['① Lúc chọn món', '② Lúc thu xong', '③ Lúc rảnh',", "const MUC = ['① Lúc chọn món', '③ Lúc rảnh', '② Lúc thu xong',", 1)], r'✗ D10 ', B),
  ('VS-CD-NUT-NHO', [(CD, "const nut = { minHeight: 44, minWidth: 44 };", "const nut = { minHeight: 36, minWidth: 36 };", 1)], r'✗ D13 ', B),
  ('BV-CD-LUU-KHONG-DINH', [(CD, "position: 'sticky', bottom: 0,", "bottom: 0,", 1)], r'✗ D13 ', B),
  ('VS-THEM-QUA-3', [(DS, "(ds.includes(ma) || ds.length >= GOI_Y_TOI_DA ? ds : [...ds, ma])", "(ds.includes(ma) ? ds : [...ds, ma])", 1)], r'✗ B4 ', B),
  ('BV-DOICHO-KHONG-KIEM-MEP', [(DS, "  if (i < 0 || i >= ds.length || j < 0 || j >= ds.length) return ds;\n", '', 1)], r'✗ B5 ', B),
  ('VS-LOC-CO-DAU', [(DS, "boDau(p.name).includes(q)", "String(p.name).toLowerCase().includes(String(tim).toLowerCase())", 1)], r'✗ B7 ', B),
  ('VS-LOC-MON-TAT', [(DS, "p.sellable && (!p.la_topping", "(!p.la_topping", 1)], r'✗ B6 ', B),
  # ── vòng soát 1 ──
  ('VS-HANG-HET-HAN-VAN-CHAO', [(MK, "return isTierUsable(m.status) ? m.tier_name || null : null;", "return m.tier_name || null;", 1)], r'✗ C3c ', B),
  ('VS-URL-NOI-SAI', [(MK, "${diaChi.includes('?') ? '&' : '/?'}ma=", "/?ma=", 1)], r'✗ C16c ', B),
  ('VS-TONG-LA-TAM-TINH', [(CV, "<span>Tổng cộng</span>", "<span>Tạm tính</span>", 1)], r'✗ D1b ', B),
  ('BV-VOUCHER-KHONG-KEM', [(CV, "        <DongDiem diem={cv.diem} />\n        <KhoiKem nd={nd} />\n", "        <DongDiem diem={cv.diem} />\n", 1)], r'✗ D5b ', B),
  ('VS-LOC-TOPPING-KHONG-BAN-RIENG', [(DS, " && (!p.la_topping || p.gia_ban_rieng > 0);", ";", 1)], r'✗ B6 ', B),
  ('VS-LOC-NHOM-AN-QUAY', [(DS, "Number(p.nhom_hien_quay ?? 1) === 1 && ", "", 1)], r'✗ B6 ', B),
  # ── vòng soát 2 (mỗi đột biến đưa ĐÚNG lỗi / mã cũ trở lại) ──
  ('VS-HANG-KHI-TAT', [(MK, "hang_khach: chao ? await hangKhach(S.phone) : null", "hang_khach: S.phone ? await hangKhach(S.phone) : null", 1)], r'✗ C2c ', B),
  ('BV-NGOAI-LE-KHONG-DUNG-QUA', [(MK, "  if (!donKhongDungQua(than) && await coQuaConHan(", "  if (await coQuaConHan(", 1)], r'✗ C10b ', B),
  ('VS-LUU-HAI-LOP', [(CD, "{!coDoi && (   /*", "{true && (   /*", 1)], r'✗ D13b ', B),
  ('VS-TEN-QUAN-VIET-CUNG', [(CV, "{nd?.ten_quan && <span className=\"mk-dau-ten\">{nd.ten_quan}</span>}", "<span className=\"mk-dau-ten\">Tứ Quý Đường</span>", 1)], r'✗ D1c ', B),
  ('BV-TEN-QUAN-MAY-CHU', [(MK, "    ten_quan: (cai.store_name || '').trim(),", "", 1)], r'✗ C24b ', B),
  ('VS-CANH-BAO-GOI-Y-TAT', [(DS, "export const goiYKhongHien = (p, daTai) => !!daTai && !(p && monHienDuoc(p));", "export const goiYKhongHien = () => false;", 1)], r'✗ B8 ', B),
  ('VS-CANH-BAO-GOI-Y-LUC-TAI', [(DS, "=> !!daTai && !(p && monHienDuoc(p));", "=> !(p && monHienDuoc(p));", 1)], r'✗ B8 ', B),
  ('BV-CANH-BAO-GOI-Y-KHONG-GOI', [(CD, "{goiYKhongHien(theoMa.get(ma), mon.length > 0) && <span", "{false && <span", 1)], r'✗ D13c ', B),
  # ── vòng sửa 4 (lỗi soát vòng 3 — chat soát thay) ──
  ('VS-TEN-QUAN-DU-PHONG-MAY-CHU', [(MK, "ten_quan: (cai.store_name || '').trim(),", "ten_quan: (cai.store_name || 'Tứ Quý Đường').trim(),", 1)], r'✗ C24b ', B),
  ('VS-TEN-QUAN-DU-PHONG-MAN', [(CV, "{nd?.ten_quan && <span className=\"mk-dau-ten\">{nd.ten_quan}</span>}", "<span className=\"mk-dau-ten\">{nd?.ten_quan || 'Tứ Quý Đường'}</span>", 1)], r'✗ D1c ', B),
  ('BV-CHU-CAI-DAU-GOI-Y', [('client/src/pages/ManKhach/chiaTrang.js', "export const chuCaiDau = (ten) => Array.from(String(ten).trim())[0]?.toLocaleUpperCase('vi') || '';", "export const chuCaiDau = () => '';", 1)], r'✗ D2 ', B),
  ('VS-TEN-GOI-Y-BAO-OAN', [(DS, "(p ? p.name : daTai ? 'Món không còn trong thực đơn' : ma)", "(p ? p.name : 'Món không còn trong thực đơn')", 1)], r'✗ B9 ', B),
  ('BV-TEN-GOI-Y-KHONG-GOI', [(CD, "{tenGoiY(theoMa.get(ma), ma, mon.length > 0)}", "{theoMa.get(ma)?.name || 'Món không còn trong thực đơn'}", 1)], r'✗ D13c ', B),
  # ── bản mẫu ──
  ('VS-BM-GOI-Y-HET', [(BM, ".filter(s=>s&&s.ton!==0)", ".filter(s=>s)", 1)], r'\[HỎNG\] M1 ', BB),
  ('VS-BM-GOI-Y-4', [(BM, "MK.goiY.slice(0,MK_GOI_Y_TOI_DA)", "MK.goiY", 1)], r'\[HỎNG\] M7 ', BB),
  ('VS-BM-MA-TIEN-THUA', [(BM, "&&!S.camOn.tien_thua?d.ma:null", "?d.ma:null", 1)], r'\[HỎNG\] M10 ', BB),
]


def _dung_cay(tmp, nguon):
  """nguon = None (cây làm việc) | tarfile của một commit."""
  for d in ('server', 'cong_cu', 'ban_mau_pos'):
    if nguon is None:
      shutil.copytree(os.path.join(GOC, d), os.path.join(tmp, d), ignore=shutil.ignore_patterns('node_modules'))
  if nguon is None:
    shutil.copytree(os.path.join(GOC, 'client', 'src'), os.path.join(tmp, 'client', 'src'))
    shutil.copy(os.path.join(GOC, 'client', 'package.json'), os.path.join(tmp, 'client', 'package.json'))   # ES module cho tinh.js
  else:
    nguon.extractall(tmp)
  os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules'))
  os.symlink(os.path.join(GOC, 'client', 'node_modules'), os.path.join(tmp, 'client', 'node_modules'))


def ban_sao(thay):
  """Chép server/ + cong_cu/ + client/src + ban_mau_pos/ ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_mankhach3_')
  _dung_cay(tmp, None)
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
  r = subprocess.run(['node', os.path.join(tmp, bai)], cwd=tmp, capture_output=True, text=True, timeout=300)
  return r.returncode, re.sub(r'\x1b\[\d+m', '', (r.stdout or '') + (r.stderr or ''))


def chay(ten, thay, mau, bai):
  tmp, loi = ban_sao(thay)
  try:
    if loi:
      return ten, 'HỎNG', loi
    ma, ra = chay_bai(tmp, bai)
    hong = [l.strip() for l in ra.splitlines() if '✗' in l or '[HỎNG]' in l]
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


def doi_chung(bai):
  tmp, _ = ban_sao([])
  try:
    ma, ra = chay_bai(tmp, bai)
    m = re.search(r'(\d+) đạt · (\d+) hỏng', ra)
    return ma == 0 and m is not None and m.group(2) == '0', (m.group(0) if m else ra[-200:])
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


def goc_do(commit, ra_tep, bai_ds):
  """Bằng chứng đỏ: cây code của <commit> + bài thử BẢN MỚI (cây làm việc) → chạy từng bài, ghi nguyên đầu ra."""
  tar = subprocess.run(['git', 'archive', commit, 'server', 'cong_cu', 'ban_mau_pos', 'client/src', 'client/package.json'],
                       cwd=GOC, capture_output=True, check=True).stdout
  tmp = tempfile.mkdtemp(prefix='goc_mankhach3_')
  try:
    with tarfile.open(fileobj=io.BytesIO(tar)) as t:
      _dung_cay(tmp, t)
    for bai in bai_ds:
      shutil.copy(os.path.join(GOC, bai), os.path.join(tmp, bai))
    with open(ra_tep, 'w', encoding='utf-8') as f:
      for bai in bai_ds:
        ma, ra = chay_bai(tmp, bai)
        f.write(f'===== {bai} trên code GỐC {commit} (bài bản mới) — mã thoát {ma} =====\n{ra}\n')
        print(f'{bai}: mã thoát {ma} · ' + (re.findall(r'\d+ đạt · \d+ hỏng', ra) or ['không dòng tổng'])[-1])
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


if __name__ == '__main__':
  if '--help' in sys.argv or '-h' in sys.argv:
    print(__doc__); sys.exit(0)
  if '--liet-ke' in sys.argv:
    for t, *_ in DOT_BIEN: print(t)
    sys.exit(0)
  if sys.argv[1:2] == ['--goc']:
    goc_do(sys.argv[2], sys.argv[3], sys.argv[4:]); sys.exit(0)
  chon = [a for a in sys.argv[1:] if not a.startswith('--')]
  ds = [d for d in DOT_BIEN if not chon or d[0] in chon]
  if chon and len(ds) != len(chon):
    sys.exit('tên không có trong danh sách: ' + ', '.join(set(chon) - {d[0] for d in ds}))
  for bai in sorted({d[3] for d in ds}):
    ok, dong = doi_chung(bai)
    print(f'ĐỐI CHỨNG {bai} (bản chưa đột biến): {"XANH" if ok else "ĐỎ"} · {dong}')
    if not ok:
      sys.exit('đối chứng đỏ — không chạy đột biến (K3)')
  with ThreadPoolExecutor(max_workers=4) as ex:
    kq = list(ex.map(lambda d: chay(*d), ds))
  for ten, tt, ghi in kq: print(f'{tt:5} {ten} — {ghi}')
  dem = {t: sum(1 for _, x, _ in kq if x == t) for t in ('BẮT', 'SỐNG', 'HỎNG', 'LẠC')}
  print(f'TỔNG {len(kq)} đột biến · BẮT {dem["BẮT"]} · SỐNG {dem["SỐNG"]} · HỎNG {dem["HỎNG"]} · LẠC {dem["LẠC"]}')
  sys.exit(0 if dem['BẮT'] == len(kq) else 1)
