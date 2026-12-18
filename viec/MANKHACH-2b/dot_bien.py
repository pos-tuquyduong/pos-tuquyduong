#!/usr/bin/env python3
"""MANKHACH-2b — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/MANKHACH-2b/dot_bien.py [tên...]           (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/MANKHACH-2b/dot_bien.py --liet-ke          (chỉ in danh sách)
    python3 viec/MANKHACH-2b/dot_bien.py --help

Khuôn viec/LAM-TRON-1b/dot_bien.py: chép server/ + cong_cu/ + client/src + ban_mau_pos/ ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối
symlink), thay chuỗi (mỗi chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy bài thử TRONG bản sao (`node <tạm>/<bài>` — bài đọc
server/ · client/src · ban_mau_pos.html cạnh nó). BẮT = thoát ≠ 0 VÀ có dòng hỏng (`✗` hoặc `[HỎNG]`) khớp mẫu ĐÚNG ca phải bắt. Bài sập hoặc đỏ
không khớp mẫu = LẠC. Xanh trọn = SỐNG. Không đụng server/ thật, data/, Turso.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
MK, RT = 'server/utils/manKhach.js', 'server/routes/man-khach.js'
TH, TT, BH = 'client/src/pages/BanHang/tinh.js', 'client/src/pages/BanHang/ThuTien.jsx', 'client/src/pages/BanHang/BanHangMoi.jsx'
MT, MC, MG, API = 'client/src/pages/ManKhach/ManThu.jsx', 'client/src/pages/ManKhach/ManChay.jsx', 'client/src/pages/ManKhach/MaGhep.jsx', 'client/src/utils/api.js'
BM = 'ban_mau_pos/ban_mau_pos.html'
B, BB, BQ = 'cong_cu/thu_MANKHACH2b.js', 'ban_mau_pos/thu/thu_mankhach.js', 'cong_cu/thu_QUET2b.js'

TK_PIN = "if (B.cach === 'tai_khoan') return { ...thu, cho_pin: true };"
DUA_SAI = "if (!Number.isInteger(khachDua) || khachDua < 0 || khachDua > KHACH_DUA_TOI_DA) return"
TIEN_THUA = "...(lamTron > 0 ? (B.phone ? { vao_tk: true } : { tien_thua: lamTron }) : {})"
CAM_ON_DUA = "  if (o.cash_received > 0) Object.assign(c, { khach_dua: o.cash_received, tra_lai: o.change_amount || 0 });\n"
CAM_ON_THUA = "Object.assign(c, { tien_thua: m.tien_thua, het_han_chu: gioHetChu(m.het_han_luc) })"
SONG = "return B && B.hien?.tong != null && bayMs() - B.luc <= SONG_GIAY * 1000 ? B : null;"
KHOA_THU = "return truoc.khoa === khoa ? truoc : { khoa, buoc: null };"
GAN_TRUOC = "  Object.assign(B, { cach: thu.cach, khach_dua: khachDua, luc: bayMs() });\n"
CAM_ON_TRU = "      {c.tru_tai_khoan > 0 && <div className=\"mk-vua\">{`Trừ tài khoản −${vnd(c.tru_tai_khoan)}`}</div>}\n"
CAM_ON_NHAN = "      {c.so_tien > 0 && <div className=\"mk-vua\">{`Đã nhận ${vnd(c.so_tien)}`}</div>}\n"
THU_GOC = "const thu = { cach: B.cach, mon: h.mon, tam_tinh: h.tam_tinh, phi_giao: h.phi_giao || 0, giam: h.giam || [], tong: h.tong,"
CON_DUNG = "return buoc && (buoc.cach === 'tai_khoan') === truTK ? buoc : null;"
TINH_LAI = "(B.hien.tong == null || bayMs() - B.tinhLuc > SONG_GIAY * 1000)"
GUI = "const gui = () => manKhach.baoThu(thanTinhThu(gio, khach, ma, giaoThan, donRieng ? [] : vcChon), buocGui);"

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng hỏng, bài)
DOT_BIEN = [
  # ── máy chủ: bước thu (utils/manKhach.js · routes/man-khach.js) ──
  ('VS-TRON-KHONG-VAO-VI', [(MK, "con_lai: h.tong, phone: B.phone });", "con_lai: h.tong, phone: null });", 1)], r'✗ C1 42\.250 \(có TK\)', B),
  ('BV-TIEN-THUA-VANG-LAI', [(MK, TIEN_THUA, "...(lamTron > 0 ? { vao_tk: true } : {})", 1)], r'✗ C1 42\.750 ', B),
  ('VS-TRA-LAI-AM', [(MK, "tra_lai: B.khach_dua >= phaiTra ? B.khach_dua - phaiTra : null", "tra_lai: B.khach_dua - phaiTra", 1)], r'✗ C2b ', B),
  ('BV-Q5-CHO-PIN', [(MK, TK_PIN, '', 1)], r'✗ C5 ', B),
  ('VS-HIEN-SO-DU', [(MK, TK_PIN, "if (B.cach === 'tai_khoan') return { ...thu, cho_pin: true, so_du: (await queryOne('SELECT balance FROM pos_wallets WHERE phone = ?', [B.phone]))?.balance };", 1)],
   r'✗ C5b ', B),
  ('BV-TEN-GIFT', [(MK, "|| await tenDongRieng(it.product_id, than) ||", '||', 1)], r'✗ C4 ', B),
  ('BV-CACH-HOP-LE', [(MK, "  if (!CACH_BUOC_THU.includes(thu.cach)) return loi(400, 'CACH_KHONG_HOP_LE', 'Cách trả không hợp lệ');\n", '', 1)], r'✗ C16 ', B),
  ('VS-KHACH-DUA-NOI', [(MK, DUA_SAI, DUA_SAI.replace('!Number.isInteger(khachDua)', '!Number.isFinite(Number(khachDua))'), 1)], r'✗ C15 ', B),
  ('VS-KHACH-DUA-TRAN', [(MK, DUA_SAI, DUA_SAI.replace('khachDua > KHACH_DUA_TOI_DA', 'khachDua >= KHACH_DUA_TOI_DA'), 1)], r'✗ C15 ', B),
  ('BV-SONG-THU', [(MK, SONG, "return B && B.hien?.tong != null ? B : null;", 1)], r'✗ C18 ', B),
  ('BV-ROUTE-XAC-THUC', [(RT, "router.post('/quay/thu', authenticate, bao(", "router.post('/quay/thu', bao(", 1)], r'✗ C13 ', B),
  # ── máy chủ: Cảm ơn ──
  ('BV-CAM-ON-KHACH-DUA', [(MK, CAM_ON_DUA, '', 1)], r'✗ C10 ', B),
  ('VS-HIEN-MA-BILL', [(MK, CAM_ON_THUA, "Object.assign(c, { tien_thua: m.tien_thua, het_han_chu: gioHetChu(m.het_han_luc), ma: m.ma })", 1)], r'✗ C10c ', B),
  ('BV-CAM-ON-GIO-HET', [(MK, CAM_ON_THUA, "Object.assign(c, { tien_thua: m.tien_thua })", 1)], r'✗ C10b ', B),
  ('BV-CAM-ON-TRU-TK', [(MK, "tru_tai_khoan: p.giu_vi + p.giu_vi_me };", "tru_tai_khoan: 0 };", 1)], r'✗ C11 ', B),
  # ── quầy: hàm thuần (tinh.js) · ThuTien.jsx ──
  ('VS-GIO-HUA-TRON', [(TH, "if (cach === 'tien_mat' && (so(dua) > 0 || moPhim)) return", "if (cach === 'tien_mat') return", 1)], r'✗ A2 ', B),
  ('BV-TK-KHONG-SO', [(TH, "  if (trongTK) return { cach: 'tai_khoan' };\n", '', 1)], r'✗ A5 ', B),
  ('BV-KHONG-BAO-THU', [(TT, "const bao = (o) => onBuocThu?.(buocThuManKhach({ coSo, trongTK: soDuDung + soDuMeDung > 0, cach, dua, moPhim, ...o }));", "const bao = () => {};", 1)], r'✗ B1 ', B),
  ('VS-PHIM-BAO-CU', [(TT, "bao({ dua: phimTien(dua, p) });", "bao({});", 1)], r'✗ B4 ', B),
  ('BV-CHON-CACH-KHONG-BAO', [(TT, " onCachTra(c); bao({ trongTK: c === 'tai_khoan' && !lyDoMo, cach: c, dua: 0, moPhim: false }); };", " onCachTra(c); };", 1)], r'✗ B5 ', B),
  ('VS-BAO-KHONG-AN-TOAN', [(TT, "onBuocThu?.(buocThuManKhach(", "onBuocThu(buocThuManKhach(", 1)], r'✗ B9 ', B),
  # ── quầy: chỗ nối (BanHangMoi · MaGhep · api) ──
  ('BV-KHONG-BAO-PHIEN-TM', [(BH, "      if (coManKhach) baoManKhach(phien.id);   // MANKHACH-2b", "      // MANKHACH-2b", 1)], r'✗ E3 ', B),
  ('BV-BUOC-KHONG-KHOA', [(BH, "coSo && buocThu.khoa === khoaThu ? ", "coSo ? ", 1)], r'✗ E5 ', B),
  ('BV-KHONG-NHAC-LAI', [(BH, "    const h = setInterval(gui, NHIP_BAO_THU_MS);", "    const h = 0;", 1)], r'✗ E4 ', B),
  ('VS-THAN-KHAC-PHIEN', [(BH, GUI, GUI.replace('donRieng ? [] : vcChon', '[]'), 1)], r'✗ E4 ', B),
  ('BV-API-BAO-THU', [(API, "  baoThu: (quayId, than, thu) => api.post('/man-khach/quay/thu', { quay_id: quayId, than, thu }),", '', 1)], r'✗ E1 ', B),
  ('BV-MAGHEP-BAO-THU', [(MG, "  const baoThu = useCallback((than, thu) => goi((id) => manKhachApi.baoThu(id, than, thu)), [goi]);   // MANKHACH-2b\n", '', 1),
                        (MG, "chotVoucher, baoThu };", "chotVoucher };", 1)], r'✗ E2 ', B),
  ('BV-MAGHEP-TRA-BAO-THU', [(MG, "chotVoucher, baoThu };", "chotVoucher };", 1)], r'✗ N2 ', BQ),   # dòng return do thu_QUET2b N2 canh
  # ── màn khách (ManThu.jsx · ManChay.jsx) ──
  ('VS-MAN-TU-TRON', [(MT, "{vnd(thu.phai_tra)}", "{vnd(Math.round(thu.con_lai / 1000) * 1000)}", 2)], r'✗ D1 ', B),
  ('BV-DONG-LAM-TRON', [(MT, "          {lt !== 0 && (", "          {false && (", 1)], r'✗ D1 ', B),
  ('VS-CHU-THOI', [(MT, "{`Trả lại ${vnd(thu.tra_lai)}`}", "{`Tiền thối ${vnd(thu.tra_lai)}`}", 1)], r'✗ D2 ', B),
  ('BV-MAN-TK-CHO-PIN', [(MT, "  if (thu.cach === 'tai_khoan') {", "  if (false) {", 1)], r'✗ D4 ', B),
  ('VS-CAM-ON-DA-NHAN-0', [(MT, "{c.so_tien > 0 && <div", "{c.so_tien >= 0 && <div", 1)], r'✗ D7 ', B),
  ('BV-CAM-ON-CU', [(MC, "{tt?.che_do === 'cam_on' && <ManCamOn c={tt.cam_on} />}", "{tt?.che_do === 'cam_on' && <div>Đã nhận {tt.cam_on.so_tien}</div>}", 1)], r'✗ E6 ', B),
  # ── bản mẫu: khung Màn khách ──
  ('VS-BM-GIO-HUA-TRON', [(BM, "return {che_do:'gio',mon,giam,tong:T};", "return {che_do:'gio',mon,giam,tong:tienMatThu()};", 1)], r'\[HỎNG\] giỏ 42\.750', BB),
  ('VS-BM-HIEN-MA', [(BM, "Tiền thừa ${t(m.tien_thua)} — nhập mã trên bill trong App trước ${hetHan({tao:m.tao})}",
                      "Tiền thừa ${t(m.tien_thua)} — mã ${S.don[0].ma} — nhập mã trên bill trong App trước ${hetHan({tao:m.tao})}", 1)], r'\[HỎNG\] Cảm ơn vãng lai', BB),
  ('VS-BM-CHU-THOI', [(BM, "<div>Trả lại ${t(m.tra_lai)}</div>`:''", "<div>Tiền thối ${t(m.tra_lai)}</div>`:''", 2)], r'\[HỎNG\] xem trước, khách đưa', BB),
  # ── vòng sửa 1 (soát độc lập lần 1) ──
  ('VS-KHOA-GIU-BUOC', [(TH, KHOA_THU, "return truoc.khoa === khoa ? truoc : { ...truoc, khoa };", 1)], r'✗ A9 ', B),
  ('BV-KHOA-THEO-KHOA', [(TH, KHOA_THU, "return truoc;", 1)], r'✗ A9c ', B),
  ('BV-BH-CHINH-KHOA', [(BH, "  if (buocThu.khoa !== khoaThu) setBuocThu(buocThuTheoKhoa(buocThu, khoaThu));", "", 1)], r'✗ E7 ', B),
  ('VS-GAN-SAU-AWAIT', [(MK, GAN_TRUOC, "", 1), (MK, "    B.hien = (await dungTuThan(than, nguoi)).hien;   // sau khi chờ CHỈ ghi phần vừa tính — B gắn MỘT thân: kết quả nào về cũng đúng thân đó\n  }\n",
                         "    B.hien = (await dungTuThan(than, nguoi)).hien;   // sau khi chờ CHỈ ghi phần vừa tính — B gắn MỘT thân: kết quả nào về cũng đúng thân đó\n  }\n" + GAN_TRUOC, 1)], r'✗ C19 ', B),
  ('BV-THAN-CHI-THE', [(MK, " && !than.membership_buy)) {", ")) {", 1)], r'✗ C20 ', B),
  ('BV-TEN-THE', [(MK, "  if (id <= ID_THE_TU) {", "  if (false) {", 1)], r'✗ C20 ', B),
  ('BV-BAO-PHIEN-CO-MAN', [(BH, "if (coManKhach) baoManKhach(phien.id);", "baoManKhach(phien.id);", 1)], r'✗ E3b ', B),
  ('VS-CAM-ON-THU-TU', [(MT, CAM_ON_TRU + CAM_ON_NHAN, CAM_ON_NHAN + CAM_ON_TRU, 1)], r'✗ D9 ', B),
  # ── vòng sửa 2 (soát độc lập lần 2) ──
  ('VS-TK-KHONG-KIEM-TRU', [(TH, CON_DUNG, "return buoc;", 1)], r'✗ A10 ', B),
  ('BV-BUOC-CON-DUNG', [(BH, "buocConDung(buocThu.buoc, { truTK: soDuDung + soDuMeDung > 0 })", "buocThu.buoc", 1)], r'✗ E8 ', B),
  ('BV-BUOC-BO-GIAM', [(MK, THU_GOC, THU_GOC.replace("giam: h.giam || []", "giam: []"), 1)], r'✗ C7d ', B),
  ('BV-BUOC-BO-PHI-GIAO', [(MK, THU_GOC, THU_GOC.replace("phi_giao: h.phi_giao || 0", "phi_giao: 0"), 1)], r'✗ C7f ', B),
  ('BV-MAN-TK-BO-HOA-DON', [(MT, '<HoaDon thu={thu}><div className="mk-dong mk-dong-tong"><span>Tổng</span><span className="mk-tien">{vnd(thu.tong)}</span></div></HoaDon>',
                             '', 1)], r'✗ D10 ', B),
  ('BV-MAN-TM-BO-HOA-DON', [(MT, '<HoaDon thu={thu}>\n          {lt !== 0', '<HoaDon thu={{ ...thu, mon: [], giam: [], phi_giao: 0 }}>\n          {lt !== 0', 1)], r'✗ D11 ', B),
  # ── vòng sửa 4 (soát lần 3 — lần cuối, chỉ lỗi nhẹ; LUAT §6.5) ──
  ('VS-TM-KHONG-KIEM-TRU', [(TH, CON_DUNG, "return buoc && (buoc.cach !== 'tai_khoan' || truTK) ? buoc : null;", 1)], r'✗ A10b ', B),
  ('BV-TT-TRU-THAT', [(TT, "trongTK: soDuDung + soDuMeDung > 0, cach, dua, moPhim", "trongTK, cach, dua, moPhim", 1)], r'✗ B10 ', B),
  ('BV-TINH-LAI-KHI-HONG', [(MK, TINH_LAI, "(bayMs() - B.tinhLuc > SONG_GIAY * 1000)", 1)], r'✗ C21 ', B),
  ('BV-TINH-LAI-KHI-CU', [(MK, TINH_LAI, "(B.hien.tong == null)", 1)], r'✗ C22 ', B),
]


def ban_sao(thay):
  """Chép server/ + cong_cu/ + client/src + ban_mau_pos/ ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_mankhach2b_')
  for d in ('server', 'cong_cu', 'ban_mau_pos'):
    shutil.copytree(os.path.join(GOC, d), os.path.join(tmp, d), ignore=shutil.ignore_patterns('node_modules'))
  os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules'))
  shutil.copytree(os.path.join(GOC, 'client', 'src'), os.path.join(tmp, 'client', 'src'))
  shutil.copy(os.path.join(GOC, 'client', 'package.json'), os.path.join(tmp, 'client', 'package.json'))   # ES module cho tinh.js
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


if __name__ == '__main__':
  if '--help' in sys.argv or '-h' in sys.argv:
    print(__doc__); sys.exit(0)
  if '--liet-ke' in sys.argv:
    for t, *_ in DOT_BIEN: print(t)
    sys.exit(0)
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
