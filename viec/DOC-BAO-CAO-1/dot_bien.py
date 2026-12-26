#!/usr/bin/env python3
"""DOC-BAO-CAO-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/DOC-BAO-CAO-1/dot_bien.py [tên...]      (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/DOC-BAO-CAO-1/dot_bien.py --liet-ke      (chỉ in danh sách)

Khuôn viec/XOA-TK-1/dot_bien.py: chép server/ + client/src/ + HOP_DONG_CHI_MAI.md ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink;
đích ghi kiểm realpath nằm trong thư mục tạm, K5), thay chuỗi (mỗi chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy
cong_cu/thu_DOCBAOCAO1.js `--goc <bản sao>`. BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập / đỏ không khớp mẫu = LẠC.
Xanh trọn = SỐNG. Không đụng server/ thật.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
DG, KH, CD, DL = 'server/chimai/duong.js', 'server/chimai/khoa.js', 'server/chimai/caiDat.js', 'server/chimai/duLieu.js'
TI, NC, BK = 'server/chimai/tinh.js', 'server/nang_cap/112_chi_mai.js', 'server/routes/backup.js'
PS, KT, LL = 'server/kho/phatSinh.js', 'server/kho/tinh.js', 'server/kho/lamLai.js'
NK = 'server/utils/nhatKyCaiDat.js'

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── khoá: xác thực, thu hồi, băm, tối đa một khoá ──
  ('BV-KHOA', [(DG, 'if (!khoa) return res.status(401)', 'if (false) return res.status(401)', 1)], r'✗ A1–A5 '),
  ('VS-KHOA-THU-HOI', [(KH, "'SELECT id, ma_bam FROM pos_chimai_khoa WHERE thu_hoi_luc IS NULL'", "'SELECT id, ma_bam FROM pos_chimai_khoa ORDER BY id DESC LIMIT 1'", 1)], r'✗ A6 '),
  ('VS-BAM', [(KH, '[bam(khoa), luc, nguoi]', '[khoa, luc, nguoi]', 1)], r'✗ H1 '),
  ('BV-CHI-MUC', [(NC, "  await tx.run('CREATE UNIQUE INDEX IF NOT EXISTS ux_chimai_khoa_dang_dung ON pos_chimai_khoa((1)) WHERE thu_hoi_luc IS NULL');\n", '', 1)], r'✗ H7 '),
  # ── không cửa ghi ──
  ('VS-CUA-GHI', [(DG, "req.method === 'GET' ? T.CUA.find", 'true ? T.CUA.find', 1)], r'✗ A9 '),
  ('BV-404', [(DG, 'if (!cua) return res.status(404)', 'if (false) return res.status(404)', 1)], r'✗ A9 '),
  # ── trần lượt ──
  ('BV-TRAN', [(DG, 'if (chanLuot(req.ip))', 'if (false && chanLuot(req.ip))', 1)], r'✗ H3 '),
  ('VS-TRAN-LECH-MOT', [(DG, 'return m.dem++ >= T.TRAN_LUOT;', 'return m.dem++ > T.TRAN_LUOT;', 1)], r'✗ H3 '),
  # ── nhật ký đọc ──
  ('BV-NHAT-KY', [(DG, 'await K.ghiNhatKy({', 'await (async () => {})({', 1)], r'✗ H4 '),
  ('VS-NHAT-KY-IP', [(DG, 'soDong: kq.data.length, ip: req.ip });', 'soDong: kq.data.length, ip: req.socket.remoteAddress });', 1)], r'✗ H4 '),
  ('VS-LO-KHOA-ID', [(KH, 'SELECT luc, cua, tu, den, trang, so_dong, ip FROM', 'SELECT luc, cua, tu, den, trang, so_dong, ip, khoa_id FROM', 1)], r'✗ H4b '),
  # ── danh sách trắng + phân trang + mã ổn định ──
  ('VS-TRUONG-THUA', [(TI, "truong: ['ma', 'ngay', 'ho', 'nap', 'tieu'] },", "truong: ['ma', 'ngay', 'ho', 'nap', 'tieu', 'khach'] },", 1)], r'✗ B1 /vi|✗ F5 '),
  ('VS-TRANG-CAT', [(TI, 'con_nua: xep.length > trang * DONG_MOI_TRANG', 'con_nua: xep.length >= trang * DONG_MOI_TRANG', 1)], r'✗ C2a '),
  ('VS-MA-DONG', [(DL, "ma: `th:${d.ngay}:${d.ho ?? '-'}:${d.nl}:${d.loai}`", "ma: `th:${d.ngay}:${d.ho ?? '-'}:${d.nl}:${d.loai}:${Math.random()}`", 1)], r'✗ C1 |✗ E4 '),
  # ── Cài đặt riêng: chủ quán + PIN ──
  ('VS-PIN', [(CD, '    if (!(await quaPin(req, res))) return undefined;\n', '', 1)], r'✗ F[12] '),
  ('BV-CHU-QUAN', [(CD, "req.user.role === 'owner' ? next()", 'true ? next()', 1)], r'✗ F3 '),
  # ── sao lưu không mang băm ──
  ('BV-SAO-LUU-BAM', [(BK, "{ name: 'pos_chimai_khoa', label: 'Chi Mai - Khoá đọc', key: 'id', boCot: ['ma_bam'] },", "{ name: 'pos_chimai_khoa', label: 'Chi Mai - Khoá đọc', key: 'id' },", 1)], r'✗ H2 '),
  # ── Xuất sang Chi Mai (kho) ──
  ('BV-SU-CO', [(KT, "const SU_CO = ['hong', 'do_vo', 'het_han', 'noi_bo', 'khac', SU_CO_CHI_MAI];", "const SU_CO = ['hong', 'do_vo', 'het_han', 'noi_bo', 'khac'];", 1)], r'✗ D1 '),
  ('BV-CHI-NGUYEN-LIEU', [(PS, "  if (suCo === tinh.SU_CO_CHI_MAI && ds.some((m) => !m.nguyen_lieu_id)) return loi(400, 'DONG_SAI', 'Xuất sang Chi Mai chỉ ghi nguyên liệu');", '  if (false) return null;', 1)], r'✗ D0b '),
  ('VS-LO-CHI-MAI', [(PS, 'const lo = chiMai ? await duLieu.loNguyenLieuXuat(tx, Number(ma), luc) : await loCua(tx, cot, Number(ma));', 'const lo = await loCua(tx, cot, Number(ma));', 1)], r'✗ D1a '),
  ('BV-HAO-HUT', [(LL, "AND p.su_co <> ? AND d.loai = 'phat_sinh'", "AND ? IS NOT NULL AND d.loai = 'phat_sinh'", 1)], r'✗ D2 '),
  # ── số khớp báo cáo / số tay ──
  ('VS-DT-KHONG-LOC', [(DL, 'FROM pos_orders WHERE DATE(created_at) BETWEEN ? AND ? AND ${DK_TONG_DON} GROUP BY 1, 2', 'FROM pos_orders WHERE DATE(created_at) BETWEEN ? AND ? GROUP BY 1, 2', 1)], r'✗ E8 |✗ E9 '),
  ('VS-BAN-NAP', [(DL, 'WHERE ${DK_DONG_BAN} AND DATE(o.created_at) BETWEEN ? AND ?', "WHERE ${require('../hoan/tinh').sqlTinhDoanhThu('o')} AND DATE(o.created_at) BETWEEN ? AND ?", 1)], r'✗ E1 |✗ E2 '),
  ('VS-HOAN-NGAY-BAN', [(DL, "SELECT DATE(h.luc) AS ngay, ${HO} AS ho, SUM(h.so_tien) AS n FROM ${SQL_HOAN_TRA} AND DATE(h.luc) BETWEEN ? AND ?",
                         "SELECT DATE(o.created_at) AS ngay, ${HO} AS ho, SUM(h.so_tien) AS n FROM ${SQL_HOAN_TRA} AND DATE(o.created_at) BETWEEN ? AND ?", 1)], r'✗ E10 '),
  ('VS-TIEU-HAO-NGAY-TAO', [(DL, 'SELECT substr(p.duyet_luc, 1, 10) AS ngay,\n      (SELECT COALESCE', 'SELECT substr(p.tao_luc, 1, 10) AS ngay,\n      (SELECT COALESCE', 1),
                             (DL, 'AND substr(p.duyet_luc, 1, 10) BETWEEN ? AND ?\n    GROUP BY 1, 2, 3, 4', 'AND substr(p.tao_luc, 1, 10) BETWEEN ? AND ?\n    GROUP BY 1, 2, 3, 4', 1)], r'✗ E7 '),
  ('VS-DO-PHA-BO-LA-BAN', [(DL, "WHEN p.su_co = ? AND ${lamLai.SQL_DO_PHA_BO} THEN 'hao_hut'", "WHEN p.su_co = ? AND 0 THEN 'hao_hut'", 1)], r'✗ E5 '),
  ('VS-CONG-THUC-CO', [(DL, 'for (const c of co.length ? co : [null])', 'for (const c of [null])', 1)], r'✗ E12 '),
  # ── vòng sửa 1 (người soát): Nhật ký Cài đặt, không khôi phục, ví = Đối soát, tồn = nhận − tiêu hao ──
  ('BV-BI-MAT', [(NK, "'khoa_sao_luu_pos', 'khoa_chi_mai', 'zalo_access_token'", "'khoa_sao_luu_pos', 'zalo_access_token'", 1)], r'✗ A6b '),
  ('BV-NK-CHUP', [(CD, "man: 'Cài đặt riêng', chup: K.chup };", "man: 'Cài đặt riêng', chup: async () => ({}) };", 1)], r'✗ A6b '),
  ('BV-KP-KHOA', [(BK, "  'pos_chimai_khoa', 'pos_chimai_nhat_ky'];   // DOC-BAO-CAO-1: file cũ", "  'pos_chimai_nhat_ky'];   // DOC-BAO-CAO-1: file cũ", 1)], r'✗ H2b '),
  ('BV-KP-NHAT-KY', [(BK, "  'pos_chimai_khoa', 'pos_chimai_nhat_ky'];   // DOC-BAO-CAO-1: file cũ", "  'pos_chimai_khoa'];   // DOC-BAO-CAO-1: file cũ", 1)], r'✗ H2b '),
  ('VS-VI-TIEU-HUY', [(DL, "WHERE o.status = 'completed' AND DATE(o.created_at) BETWEEN ? AND ? GROUP BY 1, 2 HAVING n <> 0", "WHERE o.status <> 'pending' AND DATE(o.created_at) BETWEEN ? AND ? GROUP BY 1, 2 HAVING n <> 0", 1)], r'✗ E6b '),
  ('VS-TH-SOT-PHA-CHE', [(DL, "d.loai IN ('ban', 'phat_sinh', 'xuat', 'kiem_ke')", "d.loai IN ('ban', 'phat_sinh', 'kiem_ke')", 1)], r'✗ E14 '),
  ('VS-TH-PHIEU-HUY', [(DL, "WHERE ${DA_DUYET} AND p.loai IN ('PS', 'PX', 'KK')", "WHERE p.trang_thai <> 'cho_duyet' AND p.loai IN ('PS', 'PX', 'KK')", 1)], r'✗ (E14|E5) '),
  # ── vòng sửa 2 (người soát): mỗi vế công thức có dữ liệu khác 0 + đột biến gỡ đúng vế đó ──
  ('VS-PN-KHONG-LOC', [(DL, "WHERE p.loai = 'PN' AND ${DA_DUYET} AND d.loai = 'nhap'", "WHERE p.loai = 'PN' AND d.loai = 'nhap'", 1)], r'✗ (E11|E14) '),
  ('BV-VI-NGUOI-THAN', [(DL, "SUM(COALESCE(o.balance_amount, 0) + COALESCE(o.parent_balance_amount, 0)) AS n", "SUM(COALESCE(o.balance_amount, 0)) AS n", 1)], r'✗ (E6b|E6c) '),
  ('VS-VI-NAP-HOAN', [(DL, "WHERE t.type = 'topup' AND DATE(t.created_at)", "WHERE t.type IN ('topup', 'refund') AND DATE(t.created_at)", 1)], r'✗ (E6b|E6c) '),
  ('VS-VI-NAP-HO-1', [(DL, "COALESCE((SELECT o.ho_id FROM pos_orders o WHERE o.id = t.order_id), t.ho_id, 1) AS ho", "1 AS ho", 1)], r'✗ E6c '),
  ('VS-KENH-APP-QUAY', [(DL, "THEN 'APP' ELSE 'QUAY' END", "THEN 'QUAY' ELSE 'QUAY' END", 1)], r'✗ E1c '),
  # ── chat ghép 26.12: chỗ ghép TIEN-THUA-2 · chuyển hộ vào Cài đặt riêng ──
  ('BV-TIEN-THOI-CUA', [('server/chimai/duLieu.js', "tien_thoi: so(d.tien_thoi_revenue ?? 0),", "tien_thoi: 0,", 1)], r'✗ E(8|9b) '),
  ('BV-TIEN-THOI-TM', [('server/utils/doanhThuNgay.js', "cash_amount + COALESCE(lam_tron, 0) + COALESCE(tien_thoi, 0)", "cash_amount + COALESCE(lam_tron, 0)", 1)], r'✗ E9b '),
  ('BV-HO-CAI-DAT-RIENG', [('client/src/pages/CaiDat/CaiDatRieng.jsx', "      <HoKinhDoanh />\n", "", 1)], r'✗ G3b '),
  ('BV-LICH-LUON-HIEN', [('client/src/pages/CaiDat/HoKinhDoanh.jsx', "      <div style={{ marginTop: '1rem' }}>\n        <div style={{ fontWeight: 700, marginBottom: 4 }}><Clock", "      {dangDung.length > 1 && (<div style={{ marginTop: '1rem' }}>\n        <div style={{ fontWeight: 700, marginBottom: 4 }}><Clock", 1)], r'✗ G3c '),
  ('VS-HO-HAI-CHO', [('client/src/pages/Settings.jsx', " : <HoKinhDoanh />}</>", " : null}<HoKinhDoanh /></>", 1)], r'✗ G3b '),
  ('BV-CHU-XEM', [(BK, "const BANG_CHI_CHU_XEM = ['pos_quyen_them_nk', 'pos_nhat_ky_hoat_dong', 'pos_chimai_khoa', 'pos_chimai_nhat_ky'];", "const BANG_CHI_CHU_XEM = ['pos_quyen_them_nk'];", 1)], r'✗ H2c '),
  ('VS-DA-DUNG-TINH-CHI-MAI', [('server/kho/haoHut.js', "const LOAI_DUNG = \"('ban', 'xuat')\";", "const LOAI_DUNG = \"('ban', 'xuat', 'phat_sinh')\";", 1)], r'✗ D3 '),
  # ── vòng sửa 4 (soát vòng 3): dữ liệu cũ = hộ 1 ở TỪNG cửa, ngày chỉ có hoàn, vế t.ho_id, dòng không nguyên liệu ──
  ('BV-HO-NULL-BAN', [(DL, "const HO = 'COALESCE(o.ho_id, 1)';", "const HO = 'o.ho_id';", 1)], r'✗ E15 '),
  ('BV-HO-NULL-TIEU-HAO', [(DL, "(SELECT COALESCE(o.ho_id, 1) FROM pos_orders o WHERE o.id = COALESCE(p.don_hang_id", "(SELECT o.ho_id FROM pos_orders o WHERE o.id = COALESCE(p.don_hang_id", 1)], r'✗ E15 '),
  ('BV-HO-NULL-DOANH-THU', [(DL, "SELECT DATE(created_at) AS ngay, COALESCE(ho_id, 1) AS ho,", "SELECT DATE(created_at) AS ngay, ho_id AS ho,", 1)], r'✗ E15 '),
  ('BV-NGAY-CHI-HOAN', [(DL, "  for (const h of hoan) if (!theo.has(", "  for (const h of []) if (!theo.has(", 1)], r'✗ (E8|E15) '),
  ('BV-NAP-TAY-HO', [(DL, "WHERE o.id = t.order_id), t.ho_id, 1) AS ho", "WHERE o.id = t.order_id), 1) AS ho", 1)], r'✗ E6c '),
  ('BV-TH-KHONG-NL', [(DL, "'kiem_ke') AND d.nguyen_lieu_id IS NOT NULL", "'kiem_ke')", 1)], r'✗ E15 '),
]
BAI = 'thu_DOCBAOCAO1.js'


def ban_sao(thay):
  """Chép server/ + client/src/ + HOP_DONG_CHI_MAI.md ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_docbaocao1_')
  shutil.copytree(os.path.join(GOC, 'server'), os.path.join(tmp, 'server'), ignore=shutil.ignore_patterns('node_modules'))
  shutil.copytree(os.path.join(GOC, 'client', 'src'), os.path.join(tmp, 'client', 'src'))
  shutil.copy(os.path.join(GOC, 'HOP_DONG_CHI_MAI.md'), os.path.join(tmp, 'HOP_DONG_CHI_MAI.md'))
  shutil.copytree(os.path.join(GOC, 'cong_cu', 'gia_lap'), os.path.join(tmp, 'cong_cu', 'gia_lap'))   # utils/doiSoat.js nạp ../../cong_cu/gia_lap/bat_bien.js (ca E6b)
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
  r = subprocess.run(['node', os.path.join(GOC, 'cong_cu', BAI), '--goc', tmp], cwd=GOC, capture_output=True, text=True, timeout=400)
  return r, re.sub(r'\x1b\[\d+m', '', (r.stdout or '') + (r.stderr or ''))


TONG = r'(\d+) đạt · (\d+) hỏng'


def chay(ten, thay, mau):
  tmp, loi = ban_sao(thay)
  try:
    if loi:
      return ten, 'HỎNG', loi
    r, ra = chay_bai(tmp)
    hong = [l.strip() for l in ra.splitlines() if '✗' in l]
    if not re.search(TONG, ra):
      return ten, 'LẠC', 'bài sập (không in dòng tổng): ' + (ra.strip().splitlines()[-1][:160] if ra.strip() else '')
    if r.returncode == 0:
      return ten, 'SỐNG', 'bài xanh trọn'
    khop = [l for l in hong if re.search(mau, l)]
    return (ten, 'BẮT', khop[0][:140]) if khop else (ten, 'LẠC', f'đỏ nhưng không khớp {mau}: ' + ' | '.join(h[:60] for h in hong[:3]))
  except subprocess.TimeoutExpired:
    return ten, 'LẠC', 'quá hạn 400 s'
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


def doi_chung():
  tmp, _ = ban_sao([])
  try:
    r, ra = chay_bai(tmp)
    m = re.search(TONG, ra)
    return r.returncode == 0 and m is not None and m.group(2) == '0', (m.group(0) if m else ra[-200:])
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


if __name__ == '__main__':
  if '--help' in sys.argv or '-h' in sys.argv:
    print(__doc__); sys.exit(0)
  if '--liet-ke' in sys.argv:
    for d in DOT_BIEN: print(f'{d[0]:26} · mẫu {d[2]}')
    sys.exit(0)
  ten = [a for a in sys.argv[1:] if not a.startswith('--')]
  lam = [d for d in DOT_BIEN if not ten or d[0] in ten]
  if ten and len(lam) != len(set(ten)):
    print('✗ tên lạ: ' + ', '.join(sorted(set(ten) - {d[0] for d in lam}))); sys.exit(2)
  ok, tom = doi_chung()
  print(f'ĐỐI CHỨNG {BAI} (bản sao chưa đột biến): {"xanh" if ok else "ĐỎ"} — {tom}')
  if not ok:
    print('✗ đối chứng đỏ — kết quả đột biến vô nghĩa'); sys.exit(2)
  with ThreadPoolExecutor(max_workers=3) as ex:
    kq = list(ex.map(lambda d: chay(*d), lam))
  for t, tt, ly in kq: print(f'  {tt:5} {t:26} {ly}')
  bat = sum(1 for _, tt, _ in kq if tt == 'BẮT')
  print(f'\nĐỘT BIẾN DOC-BAO-CAO-1: {bat}/{len(kq)} bị bắt')
  sys.exit(0 if bat == len(kq) else 1)
