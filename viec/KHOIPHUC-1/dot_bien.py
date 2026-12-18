#!/usr/bin/env python3
"""KHOIPHUC-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/KHOIPHUC-1/dot_bien.py [tên...]           (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/KHOIPHUC-1/dot_bien.py --liet-ke          (chỉ in danh sách)
    python3 viec/KHOIPHUC-1/dot_bien.py --help

Khuôn viec/LAM-TRON-1/dot_bien.py: chép server/ + cong_cu/ ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink), thay chuỗi (mỗi chuỗi
phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy bài thử TRONG bản sao (`node <tạm>/cong_cu/<bài>` — bài đọc server/ cạnh nó).
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG. Không đụng server/ thật, data/, Turso.
Bài diễn tập (D) nặng (~4 cặp máy) — chỉ vài đột biến dùng nó, chạy riêng một luồng.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
KP, BK, DS = 'server/utils/khoiPhuc.js', 'server/routes/backup.js', 'server/utils/doiSoat.js'
B, D = 'thu_KHOIPHUC1.js', 'thu_KHOIPHUC1_dien_tap.js'

VE = "const VE_TRONG = ['pos_orders', 'pos_balance_transactions', 'pos_point_transactions', 'pos_voucher_grants', 'pos_customer_packages',\n  'pos_membership_purchases', 'pos_gift_card'];"
LUON_BO = "const LUON_BO_SO_TIEN = ['pos_pin_chu_quan', 'tb_thiet_bi', 'nv_tb_may', 'pos_man_khach_quay', 'pos_man_khach_may', 'pos_tram_in', 'pos_lenh_in'];"
TRUOC = 'truocKhi: soTien ? async (tx) =>'
QUA065 = 'const trangNL = !tepQua065 && keHoach.find('

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗, bài)
DOT_BIEN = [
  # ── nghiệm thu 1: MỘT vị từ máy trống, đo TRONG giao dịch ──
  ('BV-TRONG', [(KP, 'return Number(r[0].n) === 0;', 'return true;', 1)], r'✗ (T11b|T2|T12b|T3[a-h]?|T8|T9|T10) ', B),
  ('VS-TRONG-NGOAI-GD', [(BK, TRUOC, 'truocKhi: false ? async (tx) =>', 1)], r'✗ (T9|T10) ', B),
  ('VS-TRONG-KET-NOI-NGOAI', [(BK, 'if (!(await mayTrong(tx.query)))', 'if (!(await mayTrong(query)))', 1)], r'✗ T10b ', B),   # soát vòng 1 lỗi 1
  ('VS-TRONG-HOI-PIN-TRUOC', [(BK, '  if (!(await mayTrong(query))) { traMayCo(res, bang); return false; }\n', '', 1)], r'✗ (T11b|T12b) ', B),
  ('VS-TRONG-BO-DON', [(KP, VE, VE.replace("'pos_orders', ", ''), 1)], r'✗ T3d ', B),
  ('VS-TRONG-BO-SO-VI', [(KP, VE, VE.replace("'pos_balance_transactions', ", ''), 1)], r'✗ T3a ', B),
  ('VS-TRONG-BO-DIEM', [(KP, VE, VE.replace("'pos_point_transactions', ", ''), 1)], r'✗ T3c ', B),
  ('VS-TRONG-BO-VOUCHER', [(KP, VE, VE.replace("'pos_voucher_grants', ", ''), 1)], r'✗ T3e ', B),
  ('VS-TRONG-BO-GOI', [(KP, VE, VE.replace(" 'pos_customer_packages',", ''), 1)], r'✗ T3f ', B),
  ('VS-TRONG-BO-THE', [(KP, VE, VE.replace("'pos_membership_purchases', ", ''), 1)], r'✗ T3g ', B),
  ('VS-TRONG-BO-GIFT', [(KP, VE, VE.replace(", 'pos_gift_card'", ''), 1)], r'✗ T3h ', B),
  ('VS-TRONG-BO-SO-DU', [(KP, ' + (SELECT COUNT(*) FROM pos_wallets WHERE balance <> 0) AS n', ' AS n', 1)], r'✗ T3b ', B),
  ('VS-K5-VI-RONG-LA-CO', [(KP, 'FROM pos_wallets WHERE balance <> 0)', 'FROM pos_wallets)', 1)], r'✗ (T12|T1) ', B),   # ví số dư 0 vẫn là máy trống
  ('VS-TRONG-VI-AM', [(KP, 'FROM pos_wallets WHERE balance <> 0)', 'FROM pos_wallets WHERE balance > 0)', 1)], r'✗ T3b2 ', B),   # soát vòng 2 lỗi 5
  # ── nghiệm thu 2: PIN chủ quán ──
  ('BV-PIN', [(BK, 'return !canPin || quaPin(req, res);', 'return true;', 1)], r'✗ T5b? ', B),
  ('VS-K5-XEM-TRUOC-DOI-PIN', [(BK, 'congSoTien(req, res, wb, bangTien, false)', 'congSoTien(req, res, wb, bangTien, true)', 1)], r'✗ T12 ', B),
  ('VS-PIN-QUAN-LY', [(BK, "    if (req.user.role !== 'owner') {\n      return res.status(403).json({ error: 'Chỉ owner mới có quyền khôi phục' });",
    "    if (!['owner', 'manager'].includes(req.user.role)) {\n      return res.status(403).json({ error: 'Chỉ owner mới có quyền khôi phục' });", 1)], r'✗ T4 ', B),   # kế hoạch §8
  ('VS-K5-DOI-PIN', [(BK, '    if (soTien && !(await congSoTien(req, res, wb, bangTien, true))) return;',
    '    if (!soTien && !(await quaPin(req, res))) return;\n    if (soTien && !(await congSoTien(req, res, wb, bangTien, true))) return;', 1)], r'✗ T11 ', B),   # kế hoạch §8
  # ── nghiệm thu 3 + 4: tệp toàn bộ, kiểm sổ trong giao dịch, nhóm ĐỎ chặn ──
  ('BV-TEP-DU', [(BK, '  if (thieu) {\n    res.status(400).json({ code: \'KHOI_PHUC_TEP_KHONG_DU\'', '  if (false) {\n    res.status(400).json({ code: \'KHOI_PHUC_TEP_KHONG_DU\'', 1)], r'✗ T18b? ', B),
  ('VS-TEP-DU-MOT-BANG', [(BK, 'if (ke.length < 2) return', 'if (ke.length < 1) return', 1)], r'✗ T18 ', B),
  ('VS-TEP-DU-BO-TRANG', [(BK, '&& !wb.SheetNames.includes(tenTrang(t))).map', '&& false).map', 1)], r'✗ T18b ', B),
  ('BV-KIEM-SO', [(KP, 'if (so.do.length) throw', 'if (false) throw', 1)], r'✗ T6 ', B),
  ('VS-KIEM-SO-NGOAI-GD', [(KP, "require('./doiSoat').lechToanSo(tx.query)", "require('./doiSoat').lechToanSo(query)", 1)], r'✗ T6 ', B),
  ('VS-KIEM-SO-BO-I4', [(DS, '    if (BO_QUA[ten]) continue;', "    if (BO_QUA[ten] || ten === 'I4') continue;", 1)], r'✗ T6 ', B),
  ('VS-KIEM-SO-SAU-COMMIT', [(BK, '            soSach = await kiemSo(tx);',
    '            soSach = { do: [], cu: [], can_xem: [] }; setTimeout(() => kiemSo({ query }).catch(() => {}), 0);', 1)], r'✗ T6 ', B),   # kế hoạch §8
  ('VS-K5-LECH-CU-CHAN', [(KP, 'if (so.do.length) throw', 'if (so.do.length || so.cu.length) throw', 1)], r'✗ T6d ', B),
  ('VS-K5-CAN-XEM-CHAN', [(KP, 'if (so.do.length) throw', 'if (so.do.length || so.can_xem.length) throw', 1)], r'✗ T6e ', B),   # soát vòng 2 lỗi 2
  ('VS-K5-TEP-CU-KE', [(BK, 'BANG_TIEN_CHEP.includes(t.name) && ke.includes(t.name) && ', 'BANG_TIEN_CHEP.includes(t.name) && ', 1)], r'✗ T18c ', B),   # soát vòng 2 lỗi 4
  ('VS-XEP-NHOM-TOAN-DO', [(DS, '      nhom[x.nhom].push(x.dong);', '      nhom.do.push(x.dong);', 1)], r'✗ T6d ', B),
  # ── nghiệm thu 5: tóm tắt xem trước ──
  ('BV-TOM-TAT', [(BK, '...(bangTien.length ? { tom_tat: tomTat(keHoach, wb) } : {})', '...{}', 1)], r'✗ T12 ', B),
  ('VS-TOM-TAT-DIEM-HET-HAN', [(KP, ".filter((d) => d.expires_at === null || String(d.expires_at) > now)", '.filter(() => true)', 1)], r'✗ T12 ', B),
  ('VS-TOM-TAT-VI', [(KP, 's + Number(d.balance || 0)', 's + Math.max(0, Number(d.balance || 0) - 10000)', 1)], r'✗ T12 ', B),
  ('BV-TONG-VI-QUA', [(KP, ' - (quaConHan(d, now) ? 0 : Number(d.qua || 0))', '', 1)], r'✗ T12d ', B),   # soát vòng 2 lỗi 6
  ('VS-TONG-VI-QUA-LUON-TRU', [(KP, '(quaConHan(d, now) ? 0 : Number(d.qua || 0))', 'Number(d.qua || 0)', 1)], r'✗ T12e ', B),
  ('VS-XEM-TRUOC-KE-HOACH', [(BK, 'const keHoach = await lapKeHoachBoKhoa(wb, { soTien: bangTien.length > 0 });', 'const keHoach = await lapKeHoachBoKhoa(wb, { soTien: false });', 1)],
   r'✗ T12f ', B),   # soát vòng 2 lỗi 3
  ('BV-GIO-CU', [(BK, 'await thucHien(keHoach, { banCu: !', 'await thucHien(keHoach, { banCu: false && !', 1)], r'✗ T7 ', B),   # kế hoạch §8
  # ── nghiệm thu 6: không hồi sinh máy cũ / khách đã xoá ──
  ('BV-LUON-BO', [(BK, "if (soTien && LUON_BO_SO_TIEN.includes(m.table) && m.status === 'se_khoi_phuc') {", 'if (false) {', 1)], r'✗ T13 ', B),
  ('VS-LUON-BO-PIN', [(BK, LUON_BO, LUON_BO.replace("'pos_pin_chu_quan', ", ''), 1)], r'✗ T13b? ', B),
  ('VS-LUON-BO-THIET-BI', [(BK, LUON_BO, LUON_BO.replace("'tb_thiet_bi', ", ''), 1)], r'✗ T13b? ', B),
  ('VS-LUON-BO-LENH-IN', [(BK, LUON_BO, LUON_BO.replace(", 'pos_lenh_in'", ''), 1)], r'✗ T13b? ', B),
  # soát vòng 2 lỗi 1: bốn bảng gắn máy còn lại — A có dòng ở mỗi bảng, B có của mình (T13e)
  ('VS-LUON-BO-MAY-NV', [(BK, LUON_BO, LUON_BO.replace("'nv_tb_may', ", ''), 1)], r'✗ (T1|T13e?) ', B),   # tệp không mang khoá máy → chép là dòng hỏng
  ('VS-LUON-BO-MAN-QUAY', [(BK, LUON_BO, LUON_BO.replace("'pos_man_khach_quay', ", ''), 1)], r'✗ T13e? ', B),
  ('VS-LUON-BO-MAN-MAY', [(BK, LUON_BO, LUON_BO.replace("'pos_man_khach_may', ", ''), 1)], r'✗ T13e? ', B),
  ('VS-LUON-BO-TRAM-IN', [(BK, LUON_BO, LUON_BO.replace("'pos_tram_in', ", ''), 1)], r'✗ T13e? ', B),
  ('VS-TIN-KM-SO-TIEN', [(BK, "if (BANG_TIN_KM.includes(m.table) && m.status === 'se_khoi_phuc') {", "if (!soTien && BANG_TIN_KM.includes(m.table) && m.status === 'se_khoi_phuc') {", 1)],
   r'✗ T13d ', B),   # soát vòng 1 lỗi 3
  ('BV-KHACH-XOA', [(BK, '    if (soTien && traKhachLo(res, keHoach)) return undefined;', '    if (false) return undefined;', 1)], r'✗ T14b ', B),
  ('BV-XEM-TRUOC-KHACH-XOA', [(BK, '    if (bangTien.length && traKhachLo(res, keHoach)) return;\n', '', 1)], r'✗ T14c ', B),   # soát vòng 2 lỗi 3
  # ── nghiệm thu 8: nhật ký Cài đặt ──
  ('BV-NHAT-KY', [(BK, 'await nk.boc(tx, req, NK_KHOI_PHUC_SO, ', 'if (false) await nk.boc(tx, req, NK_KHOI_PHUC_SO, ', 1)], r'✗ T17 ', B),
  ('VS-NHAT-KY-DONG-CU', [(BK, 'await nk.boc(tx, req, NK_KHOI_PHUC_SO, ', 'await nk.boc(tx, req, NK_KHOI_PHUC, ', 1)], r'✗ T17 ', B),
  ('VS-NHAT-KY-KHONG-LECH', [(BK, 'const lech = soSach.cu.length || soSach.can_xem.length ?', 'const lech = false ?', 1)], r'✗ T6d ', B),
  ('VS-TEN-TEP-KHONG-CAT', [(BK, r".replace(/[\x00-\x1f\x7f]/g, '').slice(0, 80);", r".replace(/[\x00-\x1f\x7f]/g, '');", 1)], r'✗ T17b ', B),   # soát vòng 3 lỗi 2
  ('VS-TEN-TEP-KHONG-LOC', [(BK, r".replace(/[\x00-\x1f\x7f]/g, '').slice(0, 80);", '.slice(0, 80);', 1)], r'✗ T17b ', B),   # soát vòng 3 lỗi 2
  # ── soát vòng 3: _Metadata kê bảng ĐÃ XUẤT (K5) · ngày sao lưu đúng tệp ──
  ('BV-META-DANH-SACH-CO-DINH', [(BK, "themTrangMeta(wb, co.map((t) => t.name).join(', '));", "themTrangMeta(wb, BACKUP_TABLES.map((t) => t.name).join(', '));", 1)], r'✗ T18d ', B),
  ('VS-NGAY-SAO-LUU-SAI', [(KP, 'ngay_sao_luu: docMeta(wb).backup_date ?? null,', 'ngay_sao_luu: docMeta(wb).system ?? null,', 1)], r'✗ T12g? ', B),
  # ── tên trang Excel 31 ký tự (trang mã Ahamove) ──
  ('BV-TEN-TRANG-CHAN', [(BK, 'BACKUP_TABLES.find((t) => tenTrang(t) === s)?.name', 'BACKUP_TABLES.find((t) => t.label === s)?.name', 1)], r'✗ T11c ', B),
  ('BV-TEN-TRANG-DOC', [(KP, 'bangSaoLuu.findIndex((t) => tenTrang(t) === sheet)', 'bangSaoLuu.findIndex((t) => t.label === sheet)', 1)], r'✗ T1c? ', B),
  ('VS-K5-DANH-MUC-THANH-TIEN', [(BK, 'wb.SheetNames.filter((s) => BANG_KHONG_KHOI_PHUC.includes(', "wb.SheetNames.filter((s) => s !== '_Metadata' || BANG_KHONG_KHOI_PHUC.includes(", 1)], r'✗ T11 ', B),
  # ── tệp tự mang bước 65 (diễn tập lộ ra) ──
  ('BV-QUA-065', [(BK, QUA065, 'const trangNL = keHoach.find(', 1)], r'✗ T20 ', B),
  ('VS-QUA-065-LUON-BO', [(BK, QUA065, 'const trangNL = false && keHoach.find(', 1)], r'✗ T20b ', B),
  ('VS-QUA-065-MOI-BUOC', [(BK, 'docTrang(trangNC).some((d) => Number(d.so) === 65)', 'docTrang(trangNC).length > 0', 1)], r'✗ T20b ', B),
  # ── nghiệm thu 9: diễn tập A → B ──
  ('BV-QUA-065-DIEN-TAP', [(BK, QUA065, 'const trangNL = keHoach.find(', 1)], r'✗ B\d ', D),
  ('VS-DIEN-TAP-CHEP-TIN-KM', [(BK, "if (BANG_TIN_KM.includes(m.table) && m.status === 'se_khoi_phuc') {", "if (!soTien && BANG_TIN_KM.includes(m.table) && m.status === 'se_khoi_phuc') {", 1)],
   r'✗ B\d ', D),   # soát vòng 1 lỗi 3: diễn tập ĐÒI trang luôn bỏ không được chép
  ('VS-DIEN-TAP-BO-TRANG-DIEM', [(BK, LUON_BO, LUON_BO.replace("'pos_lenh_in']", "'pos_lenh_in', 'pos_point_transactions']"), 1)], r'✗ B\d ', D),
]


def ban_sao(thay):
  """Chép server/ + cong_cu/ ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_khoiphuc1_')
  shutil.copytree(os.path.join(GOC, 'server'), os.path.join(tmp, 'server'), ignore=shutil.ignore_patterns('node_modules'))
  shutil.copytree(os.path.join(GOC, 'cong_cu'), os.path.join(tmp, 'cong_cu'), ignore=shutil.ignore_patterns('node_modules'))
  os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules'))
  os.makedirs(os.path.join(tmp, 'tu_chay'))   # phép an toàn A1 của giả lập đọc ten_mien_production (bài diễn tập)
  shutil.copy(os.path.join(GOC, 'tu_chay', 'cau_hinh.json'), os.path.join(tmp, 'tu_chay', 'cau_hinh.json'))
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
  return r.returncode, re.sub(r'\x1b\[[0-9;]*m', '', (r.stdout or '') + (r.stderr or ''))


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
    khop = [l for l in hong if re.search(mau, l + ' ')]
    return (ten, 'BẮT', khop[0][:140]) if khop else (ten, 'LẠC', f'đỏ nhưng không khớp {mau}: ' + ' | '.join(h[:60] for h in hong[:3]))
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
    print(f'ĐỐI CHỨNG {bai} (bản chưa đột biến): {"XANH" if ok else "ĐỎ"} · {dong}', flush=True)
    if not ok:
      sys.exit('đối chứng đỏ — không chạy đột biến (K3)')
  nhe = [d for d in ds if d[3] != D]
  nang = [d for d in ds if d[3] == D]
  with ThreadPoolExecutor(max_workers=3) as ex:
    kq = list(ex.map(lambda d: chay(*d), nhe))
  kq += [chay(*d) for d in nang]   # diễn tập: một lúc một bản (mỗi bản đã chạy 4 lượt song song)
  for ten, tt, ghi in kq: print(f'{tt:5} {ten} — {ghi}')
  dem = {t: sum(1 for _, x, _ in kq if x == t) for t in ('BẮT', 'SỐNG', 'HỎNG', 'LẠC')}
  print(f'TỔNG {len(kq)} đột biến · BẮT {dem["BẮT"]} · SỐNG {dem["SỐNG"]} · HỎNG {dem["HỎNG"]} · LẠC {dem["LẠC"]}')
  sys.exit(0 if dem['BẮT'] == len(kq) else 1)
