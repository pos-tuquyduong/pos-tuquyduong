#!/usr/bin/env python3
"""KHO-MON-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/KHO-MON-1/dot_bien.py [tên...]      (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/KHO-MON-1/dot_bien.py --liet-ke      (chỉ in danh sách)

Khuôn viec/TOPPING-2/dot_bien.py: chép server/ và client/src/ ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink), thay chuỗi (mỗi chuỗi phải
khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy `node cong_cu/thu_KHOMON1.js --may-chu <bản sao>/server`.
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập (thoát 2) hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG.
Không đụng server/ thật, data/, Turso.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
BAI = 'cong_cu/thu_KHOMON1.js'
P, MON, DL, NC, DG = 'server/routes/products.js', 'server/kho/mon.js', 'server/kho/duLieu.js', 'server/nang_cap/041_nhom_topping.js', 'server/kho/duong.js'
DS, IDX, SP, CT = 'client/src/pages/Kho/DanhSachMon.jsx', 'client/src/pages/Kho/index.jsx', 'client/src/pages/Kho/SanPham.jsx', 'client/src/pages/Kho/KhoiCongThuc.jsx'
NL = 'client/src/pages/Kho/NguyenLieu.jsx'
CH = 'client/src/pages/Kho/chung.js'

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── B1: nhóm Topping cố định khoá ở máy chủ ──
  ('VS-DOI-TEN-TOPPING', [(P, "['ten', 'hien_quay', 'hien_app'].some((c) => c in b)", "['hien_quay', 'hien_app'].some((c) => c in b)", 1)], r'✗ B1c '),
  ('VS-CONG-TAC-TOPPING', [(P, "['ten', 'hien_quay', 'hien_app'].some((c) => c in b)", "['ten', 'hien_app'].some((c) => c in b)", 1)], r'✗ B1e '),
  ('BV-XOA-TOPPING', [(P, '    if (MA_NHOM_CO_DINH.includes(ma)) return loiCoDinh(res);\n', '', 1)], r'✗ B1b '),
  # ── B2: topping ⇔ nhóm Topping ở mọi đường ghi ──
  ('VS-QUEN-SUY-POST', [(MON, 'laToppingTheoNhom(nhom), luc, luc]', '0, luc, luc]', 1)], r'✗ B2a '),
  ('VS-QUEN-SUY-PUT', [(MON, '  doi.la_topping = laTp;\n', '', 1)], r'✗ B2c '),
  ('BV-LA-TOPPING-CU', [(MON, 'if (Number(b.la_topping) === 1) doi.category = MA_NHOM_TOPPING; else boTopping = true;', 'doi.la_topping = Number(b.la_topping);', 1)], r'✗ B2d '),
  # ── B3: chuyển topping đang dùng — hỏi, gỡ cùng giao dịch ──
  ('BV-HOI-CHUYEN', [(MON, 'if (dung.length && !xacNhanGo) {', 'if (false) {', 1)], r'✗ B3a '),
  # Soát lần 1: đột biến cũ "gỡ ngoài giao dịch" bắt vì KHO_BAN (khoá kho), không vì câu kết luận → thay bằng nuốt lỗi phần sau (gỡ đã chạy thì COMMIT)
  ('VS-GHI-NUA-CHUNG', [(MON, "    const r = await ghiCongThuc(tx, id, p.ct);\n    if (r.loi) return r;", "    const r = await ghiCongThuc(tx, id, p.ct);\n    if (r.loi) return { id, loi: r.loi };", 1)], r'✗ B3c '),
  ('BV-HOI-VAO-TOPPING', [(MON, '    if (!xacNhanGo) {\n      const ten = (await tx.query', '    if (false) {\n      const ten = (await tx.query', 1)], r'✗ B3e '),
  # ── B5: tick ngược từ topping ──
  ('BV-TICK-KHONG-GO', [(MON, 'const moi = co ? cu.filter((x) => x !== id) : [...cu, id];', 'const moi = co ? cu : [...cu, id];', 1)], r'✗ B5b '),
  ('VS-TICK-CHO-TOPPING', [(MON, "const mon = await tx.query('SELECT id, is_active, topping_cho_mon FROM pos_products WHERE COALESCE(la_topping, 0) = 0');",
    "const mon = await tx.query('SELECT id, is_active, topping_cho_mon FROM pos_products');", 1)], r'✗ B5e '),
  # ── vòng sửa 1: dữ liệu cũ đã ẩn không chặn lần lưu (K5) ──
  ('BV-GIU-AN-MON', [(MON, "return !p || (!docDs(p.topping_cho_mon).map(Number).includes(id) && Number(p.is_active) !== 1);", "return !p || Number(p.is_active) !== 1;", 1)], r'✗ B5l '),
  ('VS-GIU-AN-CA-MOI', [(MON, "return !p || (!docDs(p.topping_cho_mon).map(Number).includes(id) && Number(p.is_active) !== 1);", "return !p;", 1)], r'✗ B5m '),
  ('BV-GIA-KHONG-KIEM', [(MON, "    && !(await ghiGia(tx, await tx.queryOne('SELECT sx_product_type, sx_product_id FROM pos_products WHERE id = ?', [id]), p.gia)).changes) {",
    "    && !(await ghiGia(tx, await tx.queryOne('SELECT sx_product_type, sx_product_id FROM pos_products WHERE id = ?', [id]), p.gia))) {", 1)], r'✗ C2n '),
  ('BV-TON-TAB-RONG', [(DL, ".filter((g) => sp.some((m) => Number(m.nhom_id) === Number(g.id))),", ",", 1)], r'✗ A3i '),
  # ── C2: lưu một lần — quyền từng phần trước khi ghi, giá qua hàm giá ──
  ('BV-BO-QUYEN-CONG-THUC', [(MON, "if (coCongThuc && vaiTro !== 'owner') return loi(403,", "if (false && coCongThuc && vaiTro !== 'owner') return loi(403,", 1)], r'✗ C2a '),
  # F3: "lưu một lần ghi phần có quyền rồi mới 403" — kiểm quyền dời vào trong giao dịch, sau khi đã ghi thông tin bán, và không huỷ
  ('VS-GHI-ROI-403', [(MON, 'const p = { xacNhanGo: b.xac_nhan_go === true };', 'const p = { xacNhanGo: b.xac_nhan_go === true, vaiTro };', 1),
    (MON, "if (coCongThuc && vaiTro !== 'owner') return loi(403,", "if (false) return loi(403,", 1),
    (MON, "  if (p.gia !== undefined && idVao != null\n", "  if (p.ct && p.vaiTro !== 'owner') return { id, loi: [403, { error: 'x', code: 'CHI_CHU_QUAN' }] };\n  if (p.gia !== undefined && idVao != null\n", 1)], r'✗ C2a '),
  ('VS-QUYEN-CHI-CONG-THUC', [(MON, 'const coCongThuc = PHAN_CONG_THUC.some((c) => c in b);', "const coCongThuc = 'cong_thuc' in b;", 1)], r'✗ C2b '),
  ('VS-CHEP-GIA', [(MON, "!(await ghiGia(tx, await tx.queryOne('SELECT sx_product_type, sx_product_id FROM pos_products WHERE id = ?', [id]), p.gia)).changes) {",
    "!(await tx.run(\"UPDATE pos_products SET price = ? WHERE id = ? AND sx_product_type = 'pos'\", [p.gia, id])) && false) {", 1)], r'✗ C2h '),
  ('VS-GIA-LE', [(MON, 'if (!Number.isInteger(b.price) || b.price < 0) return LOI_GIA;', 'if (!(Number(b.price) >= 0)) return LOI_GIA;', 1)], r'✗ C2f '),
  # ── C3: đơn vị "Bán theo" ──
  ('VS-DON-VI-13', [(MON, '[...s].length <= DON_VI_DAI_TOI_DA ?', '[...s].length <= DON_VI_DAI_TOI_DA + 1 ?', 1)], r'✗ C3c '),
  ('BV-DON-VI-KHONG-LUU', [(MON, '  if (p.donVi) await themDonViBan(tx, p.donVi);\n', '', 1)], r'✗ C3b '),
  # ── C4: sắp thứ tự món ──
  ('VS-THU-TU-THIEU', [(P, 'id.length !== co.length || ', '', 1)], r'✗ C4b '),
  # ── C6: triển khai công thức đang sửa ──
  ('BV-TRIEN-KHAI-BO-DONG', [(DG, 'const dong = ct === undefined ? null : mon.docDong(ct);', 'const dong = null;', 1)], r'✗ C6a '),
  ('VS-TINH-GET-DA-LUU', [(CT, 'api.post(`/kho/san-pham/${spId || 0}/trien-khai`, { so_phan: soPhan, cong_thuc: gui })',
    'api.get(`/kho/san-pham/${spId || 0}/trien-khai?so_phan=${soPhan}`)', 1)], r'✗ C6e '),
  # ── A3 / Q1: % lệch theo nhóm món ──
  ('BV-LECH-NHOM-CONG-THUC', [(DL, """SELECT g.lech_cho_phep FROM pos_products p
  LEFT JOIN pos_nhom_mon g ON g.ma = p.category WHERE p.id = ?""", """SELECT n.lech_cho_phep FROM kho_san_pham s
  LEFT JOIN kho_nhom_cong_thuc n ON n.id = s.nhom_id WHERE s.pos_product_id = ?""", 1)], r'✗ A3d '),
  ('VS-LECH-LON-NHAT', [(NC, 'Math.min(...so)', 'Math.max(...so)', 1)], r'✗ NC4 '),
  ('BV-PHA-CHE-NHOM-CU', [(DL, 'g.id AS nhom_id, s.han_ngay, s.me_ra', 's.nhom_id, s.han_ngay, s.me_ra', 1)], r'✗ A3e '),
  # ── bước 041 ──
  ('BV-041-KHONG-DOI-NHOM', [(NC, "UPDATE pos_products SET category = ? WHERE COALESCE(la_topping, 0) = 1", "UPDATE pos_products SET category = category WHERE ? IS NULL AND COALESCE(la_topping, 0) = 1", 1)], r'✗ NC3 '),
  ('BV-041-KHONG-DOI-TEN-CU', [(NC, 'for (const g of trungTen) await tx.run', 'for (const g of []) await tx.run', 1)], r'✗ NC2 '),
  # ── màn ──
  ('VS-CHIP-VI-TU-RIENG', [(DS, "(loc !== 'san' || chuaSan.ids.has(p.id))", "(loc !== 'san' || p.kieu === 'chua_dinh_luong')", 1)], r'✗ D2a '),
  ('BV-HOI-DOI-TAB', [(IDX, 'ma !== tab && coChuaLuu()', 'false', 1)], r'✗ D1d '),
  ('BV-DAT-LAI-O', [(SP, "      else if (moi) setF(oCua(moi.san_pham.find((p) => p.id === sp.id), moi));", "", 1)], r'✗ C2l '),
  ('VS-GUI-CA-TOPPING', [(SP, "if (khac('co_tp') || khac('topping')) b.topping_cho_mon", "b.topping_cho_mon", 1)], r'✗ C2m '),
  ('BV-CHIP-TOPPING-AN', [(SP, "(p.is_active || goc.topping.includes(p.id))", "p.is_active", 1)], r'✗ B5k2 '),
  ('VS-GUI-CA-DON-VI', [(SP, "    if (khac('unit')) b.unit = f.unit;", "    b.unit = f.unit;", 1)], r'✗ C2m '),
  ('BV-LUI-NGUYEN-LIEU', [(NL, "        <ThanhLui ten=\"Nguyên liệu\" duong={`Kho › Thiết lập › Nguyên liệu › ${sua.id ? sua.ten : 'Thêm mới'}`} onLui={() => { setSua(null); setLoi(''); }} />\n", "", 1)], r'✗ D3c '),
  # ── vòng sửa 2 ──
  ('BV-LOC-TOPPING-HONG', [(CH, "(sp?.topping_cho_mon || []).filter((id) => dsLaTopping.has(id))", "(sp?.topping_cho_mon || [])", 1)], r'✗ C2o '),
  # ── vòng sửa 3 ──
  ('VS-LOC-THEO-DANG-BAN', [(CH, "dl.san_pham.filter((p) => p.la_topping).map((p) => p.id)", "dl.san_pham.filter((p) => p.la_topping && p.is_active).map((p) => p.id)", 1)], r'✗ C2o '),
  ('BV-TAI-LOI-IM', [(SP, "      else { chup(f); baoLoiTu('tải lại món sau khi lưu', new Error('Đã lưu — chưa tải lại được số mới, bấm ← rồi mở lại món')); }   // soát lần 3\n", "", 1)], r'✗ C2p '),
  ('VS-SO-KHONG-AM-CHEP', [(P, "const { soKhongAm } = require('../kho/tinh');", "const soKhongAm = (x) => (Number(x) >= 0 ? Number(x) : null);", 1)], r'✗ L1 '),
  ('BV-BEFOREUNLOAD', [(SP, "    window.addEventListener('beforeunload', chan);\n", '', 1)], r'✗ C1c '),
  ('VS-O-SO-KHONG-KHOA', [(CT, 'disabled={!chuQuan} value={d.so}', 'value={d.so}', 1)], r'✗ C2k '),
]


def ban_sao(thay):
  """Chép server/ + client/src/ ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_khomon1_')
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


def lenh(tmp):
  return ['node', os.path.join(GOC, BAI), '--may-chu', os.path.join(tmp, 'server')]


def sach(ra):
  return re.sub(r'\x1b\[[0-9;]*m', '', ra)


def chay(ten, thay, mau):
  tmp, loi = ban_sao(thay)
  try:
    if loi:
      return ten, 'HỎNG', loi
    r = subprocess.run(lenh(tmp), cwd=GOC, capture_output=True, text=True, timeout=600)
    ra = sach((r.stdout or '') + (r.stderr or ''))
    hong = [l.strip() for l in ra.splitlines() if '✗' in l]
    if r.returncode == 2 or 'BÀI SẬP' in ra:
      return ten, 'LẠC', 'bài sập: ' + (hong[-1] if hong else ra.strip().splitlines()[-1][:160] if ra.strip() else '')
    if r.returncode == 0:
      return ten, 'SỐNG', 'bài xanh trọn'
    khop = [l for l in hong if re.search(mau, l) and 'KHO_BAN' not in l]   # bắt vì khoá kho ≠ bắt đúng câu kết luận (soát lần 1)
    return (ten, 'BẮT', khop[0][:140]) if khop else (ten, 'LẠC', f'đỏ nhưng không khớp {mau}: ' + ' | '.join(h[:60] for h in hong[:3]))
  except subprocess.TimeoutExpired:
    return ten, 'LẠC', 'quá hạn 600 s'
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


def doi_chung():
  tmp, _ = ban_sao([])
  try:
    r = subprocess.run(lenh(tmp), cwd=GOC, capture_output=True, text=True, timeout=600)
    ra = sach((r.stdout or '') + (r.stderr or ''))
    m = re.search(r'(\d+) đạt · (\d+) hỏng', ra)
    return r.returncode == 0 and m is not None and m.group(2) == '0', (m.group(0) if m else ra[-200:])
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
  with ThreadPoolExecutor(max_workers=3) as ex:
    kq = list(ex.map(lambda d: chay(*d), ds))
  for ten, tt, ghi in kq: print(f'{tt:5} {ten} — {ghi}')
  dem = {t: sum(1 for _, x, _ in kq if x == t) for t in ('BẮT', 'SỐNG', 'HỎNG', 'LẠC')}
  print(f"TỔNG: {len(kq)} đột biến · BẮT {dem['BẮT']} · SỐNG {dem['SỐNG']} · HỎNG {dem['HỎNG']} · LẠC {dem['LẠC']}")
  sys.exit(0 if dem['BẮT'] == len(kq) else 1)
