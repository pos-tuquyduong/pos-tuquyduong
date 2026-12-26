#!/usr/bin/env python3
"""COMBO-1a — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/COMBO-1/dot_bien.py [tên...]           (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/COMBO-1/dot_bien.py --liet-ke          (chỉ in danh sách)
    python3 viec/COMBO-1/dot_bien.py --help

Khuôn viec/CT-1b/dot_bien.py: chép server/ + cong_cu/ + client/src ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink), thay chuỗi
(mỗi chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy bài thử TRONG bản sao (`node <tạm>/cong_cu/<bài>` — bài đọc server/ cạnh nó).
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG. Không đụng server/ thật, data/, Turso.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
CB, O, RC = 'server/utils/combo.js', 'server/routes/orders.js', 'server/routes/chuong-trinh.js'
GC, MK, BH = 'server/utils/giuCho.js', 'server/utils/manKhach.js', 'server/kho/banHang.js'
KD, HD, DS = 'server/kenh/duLieu.js', 'server/routes/hoaDon.js', 'server/utils/doiSoat.js'
BK, DT = 'server/routes/backup.js', 'server/utils/donThu.js'
B = 'thu_COMBO1a.js'

CHIA = 'phan[le.indexOf(Math.max(...le))] += gia - phan.reduce((t, x) => t + x, 0);'
GIA_DONG = 'const unitPrice = item.combo_so ? item.combo_gia : layTuGoi ? 0 : rieng ? rieng.gia : co.gia;'
HANG = 'tiLeHang.set(it, it.combo_ct ? chuongTrinh.ptHangCt(it.combo_ct, idHangKhach) : tiLeKhach(it));'
DIEM = 'tich_diem: batDiem(product) && (!item.combo_so || item.combo_ct.tich_diem) ? heSoMon(product) : 0,'
MO_GIU = 'const mo = (Array.isArray(items) ? items : []).flatMap((i) => (laDongCombo(i) && Array.isArray(i.chon)'
GOP = 'if (chuong_trinh_id != null) return res.status(400).json({ error: "Đơn có combo không dùng chung chương trình khác", code: "COMBO_KHONG_GOP" });'
GO_V = 'else kv.loi.push({ ...l, ma: v.code, ly_do: l.error });\n        dsVoucher.splice(i, 1);'

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗, bài)
DOT_BIEN = [
  # ── chat ghép main 26.12: chỗ ghép TIEN-THUA-2 ──
  ('VS-GHEP-THAM-SO', [(DS, 'Array.from({ length: 19 }', 'Array.from({ length: 18 }', 1)], r'✗ G1b |✗ C19a ', B),   # quên thêm tham số của câu combo
  ('BV-GHEP-HD-TIEN-THOI', [(HD, "    ...(tienThoi ? { tien_thoi: tienThoi } : {}),\n", '', 1)], r'✗ G1a ', B),
  # ── chia giá combo (utils/combo.js chiaGiaCombo — Q3) ──
  ('VS-CHIA-DU-CUOI', [(CB, CHIA, 'phan[phan.length - 1] += gia - phan.reduce((t, x) => t + x, 0);', 1)], r'✗ C1a ', B),   # phần lẻ vào ô cuối
  ('VS-CHIA-HOA-CUOI', [(CB, CHIA, 'phan[le.lastIndexOf(Math.max(...le))] += gia - phan.reduce((t, x) => t + x, 0);', 1)], r'✗ C1b ', B),   # bằng nhau → ô sau
  ('VS-CHENH-DON-O', [(CB, 'combo_gia: phan[k] + chenh, combo_ct: ct', 'combo_gia: phan[k] + (k === 0 ? dong.reduce((t, x) => t + x.chenh, 0) : 0), combo_ct: ct', 1)],
   r'✗ C2b ', B),   # cộng hết chênh vào món đầu
  ('BV-GIA-CHIA', [(O, GIA_DONG, 'const unitPrice = layTuGoi ? 0 : rieng ? rieng.gia : co.gia;', 1)], r'✗ C1a ', B),   # món combo bán giá lẻ
  ('VS-TIN-CHENH', [(CB, 'chenh: Number(lc.chenh) || 0 });', 'chenh: Number(x.chenh ?? lc.chenh) || 0 });', 1)], r'✗ C8 ', B),   # tin chênh màn gửi
  ('VS-TIN-GIA-COMBO', [(CB, 'const gia = giaCua(ct), phan = chiaGiaCombo(gia, le);', 'const gia = Number(it.gia) || giaCua(ct), phan = chiaGiaCombo(gia, le);', 1)],
   r'✗ C8 ', B),   # tin giá combo màn gửi
  ('VS-TU-GOI', [(CB, 'dong.push({ product_id: p.id, quantity: it.quantity,', 'dong.push({ from_package: x.from_package, product_id: p.id, quantity: it.quantity,', 1)],
   r'✗ C26 ', B),   # chép from_package từ chon
  ('VS-TOPPING-0D', [(O, 'if (item.combo_so) d.combo_so = item.combo_so;', 'if (item.combo_so) Object.assign(d, { combo_so: item.combo_so, unit_price: 0, total_price: 0 });', 1)],
   r'✗ C3a ', B),   # topping trong combo 0đ
  # ── cửa combo lúc bán (utils/combo.js moCombo + docComboChay) ──
  ('BV-KENH', [(CB, "kieu = 'combo' AND kenh IN (?, 'ca_hai') AND", "kieu = 'combo' AND kenh IN (?, 'ca_hai', 'quay', 'app') AND", 1)], r'✗ C11a ', B),
  ('VS-O-TRUNG', [(CB, ' || new Set(chon.map((x) => x.o)).size !== soO', '', 1)], r'✗ C12 ', B),   # một ô chọn hai lần lọt
  ('VS-CO-BO-QUA', [(CB, '(d) => Number(d.mon) === Number(p.id) && chuanCo(d.co) === co);', '(d) => Number(d.mon) === Number(p.id));', 1)], r'✗ C13 ', B),
  ('VS-NGUNG-CHI-MON-CHON', [(CB, 'const ngung = [p, md].find(', 'const ngung = [p].find(', 1)], r'✗ C14 ', B),   # mặc định ngừng bán vẫn bán
  ('BV-PHAN-1', [(CB, 'if (phan.some((v) => !(v >= 1))) {', 'if (false) {', 1)], r'✗ C28 ', B),
  ('BV-GOP', [(O, GOP, 'if (false) return res.status(400).json({ error: "x", code: "COMBO_KHONG_GOP" });', 1)], r'✗ C15 ', B),
  ('BV-SAN', [(KD, 'if (laDongCombo(item)) return { loi:', 'if (false) return { loi:', 1)], r'✗ C31 ', B),
  # ── Giờ vàng / đợt / hạng / điểm (routes/orders.js — Q4, Q5, Q7) ──
  ('BV-GIO-VANG', [(O, '(!it.combo_so && it.sx_product_type != null', '(it.sx_product_type != null', 1)], r'✗ C4b ', B),
  ('BV-DOT', [(O, 'const dotCua = (it) => (ct || it.combo_so ? null', 'const dotCua = (it) => (ct ? null', 1)], r'✗ C24 ', B),
  ('VS-HANG-THUONG', [(O, HANG, 'tiLeHang.set(it, tiLeKhach(it));', 1)], r'✗ C5a ', B),   # % hạng thường trên món combo
  ('VS-HANG-BO-CONG-TAC', [(O, HANG, 'tiLeHang.set(it, it.combo_ct ? chuongTrinh.ptHangCt({ ...it.combo_ct, cong_hang: true }, idHangKhach) : tiLeKhach(it));', 1)],
   r'✗ C5b ', B),
  ('BV-DIEM', [(O, DIEM, 'tich_diem: batDiem(product) ? heSoMon(product) : 0,', 1)], r'✗ (C7b|C25b) ', B),
  # ── mã / voucher trên đơn có combo (Q6) ──
  ('BV-VOUCHER-TAT', [(O, 'const tat = combos.find((c) => !c.ct.cho_voucher);', 'const tat = null;', 1)], r'✗ (C21d|C21f) ', B),
  ('BV-VOUCHER-PT', [(O, '  if (combos.length && !laTien) {', '  if (false) {', 1)], r'✗ (C21b|C21c|C21e|C22a|C22b|V1) ', B),   # vòng 1: luật dời vào loiVoucherCombo
  ('VS-VOUCHER-CUNG', [(O, 'if (lMa && !phien?.tinhThu) return res.status(400).json(lMa);', 'if (lMa) return res.status(400).json(lMa);', 1)], r'✗ (C21e|C21f) ', B),
  ('VS-VOUCHER-GO-SAI', [(O, GO_V, 'else kv.loi.push({ ...l, ma: v.code, ly_do: l.error });', 1)], r'✗ C22a ', B),   # báo loại mà vẫn tính
  # ── phiên: giữ hàng, bản chụp (giuCho / banHang / manKhach) ──
  ('BV-GIU', [(BH, MO_GIU, 'const mo = (Array.isArray(items) ? items : []).flatMap((i) => (false && Array.isArray(i.chon)', 1)], r'✗ C9 ', B),
  ('BV-CHUP', [(GC, 'comboChup: phien.combo_chup ? JSON.parse(phien.combo_chup) : null,', 'comboChup: null,', 1)], r'✗ C10a ', B),
  ('VS-CHUP-DOC-SONG', [(CB, '  if (phien?.comboChup) return phien.comboChup.find(', '  if (false) return phien.comboChup.find(', 1),
    (CB, '  if (phien && !phien.chiTinh) return null;\n', '', 1)], r'✗ C10a ', B),   # chốt đọc combo đang chạy (vòng 2: layComboCua dời vào combo.js)
  ('BV-MAN-KHACH', [(MK, 'comboChup: phien.combo_chup ? JSON.parse(phien.combo_chup) : null })).hien;', 'comboChup: null })).hien;', 1)], r'✗ C32 ', B),
  # ── sổ combo, hoá đơn, Đối soát, xoá đơn, sao lưu, dọn đơn thử ──
  ('BV-SO-COMBO', [(O, 'for (const c of combo.tomTatCombo(combos, orderItems)) {', 'for (const c of []) {', 1)], r'✗ C18a ', B),
  ('BV-HOA-DON-COMBO', [(HD, '    ...(combo.length ? { combo } : {}),\n', '', 1)], r'✗ C18a ', B),
  ('BV-XOA-SO-COMBO', [(O, 'await tx.run("DELETE FROM pos_don_combo WHERE order_id = ?", [order.id]);', '', 1)], r'✗ C20c ', B),
  ('VS-DOI-SOAT-HUY', [(DS, "JOIN pos_orders o ON o.id = c.order_id WHERE o.status = 'completed' AND", 'JOIN pos_orders o ON o.id = c.order_id WHERE', 1)], r'✗ C20b ', B),
  ('BV-SAO-LUU', [(BK, "  'pos_don_combo',   // COMBO-1a: sổ combo đi cùng đơn", "  // COMBO-1a: sổ combo đi cùng đơn", 1)], r'✗ C30 ', B),
  ('BV-DON-THU', [(DT, "  'pos_don_combo',   // COMBO-1a", "  // COMBO-1a", 1)], r'✗ C30b ', B),
  # ── Cài đặt (routes/chuong-trinh.js) ──
  ('BV-CAI-DAT-DANG', [(RC, "g.kieu !== 'combo' || combo.laCombo(g),", 'true,', 1)], r'✗ C16c ', B),
  ('BV-CAI-DAT-MON', [(RC, "const loiMon = g.kieu === 'combo' ? await kiemMonCombo(g) : null;", 'const loiMon = null;', 1)], r'✗ C16c ', B),
  ('VS-CONG-KHAI-LO-COMBO', [(RC, "FROM pos_chuong_trinh WHERE kieu <> 'combo' AND ${ctLuat.SQL_DANG_CHAY}", 'FROM pos_chuong_trinh WHERE ${ctLuat.SQL_DANG_CHAY}', 1)],
   r'✗ C29 ', B),
  # ── vòng sửa 1 (soát độc lập lần 1) ──
  # khoá nội bộ combo_so / combo_gia / combo_ct trên dòng THƯỜNG (K4): cửa taoDonGoc bỏ dấu, kể cả thân gửi kiemDonCt
  ('BV-DAU-NOI', [(O, 'let items = Array.isArray(itemsGui) ? itemsGui.map(combo.boDauNoi) : itemsGui, ct = null', 'let items = itemsGui, ct = null', 1)], r'✗ X1 ', B),
  ('VS-DAU-NOI-CT', [(O, 'kiemDonCt({ queryOne }, { ...req.body, items }, phien', 'kiemDonCt({ queryOne }, req.body, phien', 1)], r'✗ X5 ', B),   # CT đọc lại thân thô
  ('VS-DAU-NOI-MOT-KHOA', [(CB, "const DAU_NOI = ['combo_so', 'combo_gia', 'combo_ct'];", "const DAU_NOI = ['combo_gia'];", 1)], r'✗ (X2|X3) ', B),   # chỉ bỏ khoá giá
  # vouchers_xet (voucher ví chưa chọn) theo CÙNG luật combo Q6
  ('BV-VOUCHER-VI', [(O, '    if (lc) { ra.set(code, { ma: code, dung_duoc: false, ly_do: lc.error, code: lc.code }); continue; }\n', '', 1)], r'✗ V1 ', B),
  ('VS-VOUCHER-VI-LOAI', [(O, 'const lc = loiVoucherCombo(combos, laVoucherTien(x.v));', 'const lc = loiVoucherCombo(combos, true);', 1)], r'✗ V1 ', B),   # chỉ xét công tắc
  ('VS-VOUCHER-VI-QUEN-COMBO', [(O, '[...dsVoucher, v]), combos) : undefined;', '[...dsVoucher, v])) : undefined;', 1)], r'✗ (V1|V2) ', B),   # đúng lỗi cũ
  # Q13 /dang-chay: ô đổi bỏ món ngừng bán, món mặc định ngừng bán → het_hang
  ('BV-Q13-DOI', [(CB, '.filter((d) => !d.ngung) });', ' });', 1)], r'✗ Q13a ', B),
  ('BV-Q13-HET', [(CB, 'het_hang: o.some((x) => x.mac_dinh.ngung) };', 'het_hang: false };', 1)], r'✗ Q13b ', B),
]


def ban_sao(thay):
  """Chép server/ + cong_cu/ + client/src ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_combo1_')
  shutil.copytree(os.path.join(GOC, 'server'), os.path.join(tmp, 'server'), ignore=shutil.ignore_patterns('node_modules'))
  shutil.copytree(os.path.join(GOC, 'cong_cu'), os.path.join(tmp, 'cong_cu'), ignore=shutil.ignore_patterns('node_modules'))
  os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules'))
  shutil.copytree(os.path.join(GOC, 'client', 'src'), os.path.join(tmp, 'client', 'src'))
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
  r = subprocess.run(['node', os.path.join(tmp, 'cong_cu', bai)], cwd=tmp, capture_output=True, text=True, timeout=600)
  return r.returncode, re.sub(r'\x1b\[\d+m', '', (r.stdout or '') + (r.stderr or ''))


def chay(ten, thay, mau, bai):
  tmp, loi = ban_sao(thay)
  try:
    if loi:
      return ten, 'HỎNG', loi
    ma, ra = chay_bai(tmp, bai)
    hong = [l.strip() for l in ra.splitlines() if '✗' in l]
    if not re.search(r'\d+ đạt · \d+ hỏng', ra):
      return ten, 'LẠC', 'bài sập (không in dòng tổng): ' + (ra.strip().splitlines()[-1][:160] if ra.strip() else '')
    if ma == 0:
      return ten, 'SỐNG', 'bài xanh trọn'
    khop = [l for l in hong if re.search(mau, l)]
    ids = ' '.join(dict.fromkeys(re.findall(r'✗ (\S+)', '\n'.join(hong))))   # in MỌI ca đỏ — bảng ghi đúng ca thật sự đỏ
    return (ten, 'BẮT', f'{khop[0][:110]} · đỏ: {ids}') if khop else (ten, 'LẠC', f'đỏ nhưng không khớp {mau}: ' + ' | '.join(h[:60] for h in hong[:3]))
  except subprocess.TimeoutExpired:
    return ten, 'LẠC', 'quá hạn 600 s'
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
  with ThreadPoolExecutor(max_workers=3) as ex:
    kq = list(ex.map(lambda d: chay(*d), ds))
  for ten, tt, ghi in kq: print(f'{tt:5} {ten} — {ghi}')
  dem = {t: sum(1 for _, x, _ in kq if x == t) for t in ('BẮT', 'SỐNG', 'HỎNG', 'LẠC')}
  print(f'TỔNG {len(kq)} đột biến · BẮT {dem["BẮT"]} · SỐNG {dem["SỐNG"]} · HỎNG {dem["HỎNG"]} · LẠC {dem["LẠC"]}')
  sys.exit(0 if dem['BẮT'] == len(kq) else 1)
