#!/usr/bin/env python3
"""DOI-DIEM-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/DOI-DIEM-1/dot_bien.py [tên...]      (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/DOI-DIEM-1/dot_bien.py --liet-ke      (chỉ in danh sách)
    python3 viec/DOI-DIEM-1/dot_bien.py --help

Khuôn viec/VI-ME-1/dot_bien.py: chép server/ + client/src/ + cong_cu/gia_lap/ ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối
symlink), thay chuỗi (mỗi chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy
`node cong_cu/thu_DOIDIEM1.js --may-chu <bản sao>/server` (bài đọc bat_bien.js + client/src cạnh <bản sao>/server).
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG.
Không đụng server/ thật, data/, Turso.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
DQ, KH, LY = 'server/utils/doiQua.js', 'server/routes/kh/index.js', 'server/routes/loyalty.js'
RW, NC, DK = 'server/routes/rewards.js', 'server/nang_cap/050_doi_diem.js', 'server/utils/diemKhach.js'
BB, ST = 'cong_cu/gia_lap/bat_bien.js', 'client/src/pages/Settings.jsx'
DQC = 'client/src/components/DoiQua.jsx'

KIEM_PIN = "    const kq = await kiemPin(phone, pin);\n    if (kq.loi) return { status: kq.loi[0], body: { error: kq.loi[2], code: kq.loi[1] } };\n"
CON = """AND is_active = 1 AND con > 0", [q.id]);"""
DIEM_SQL = """SELECT ?, 'redeem', ?, NULL, NULL, ?, ?, ? WHERE (SELECT COALESCE(SUM(points), 0) FROM pos_point_transactions
        WHERE customer_phone = ? AND (expires_at IS NULL OR expires_at > ?)) >= ?`,
    [phone, -cost, `Đổi quà: ${q.name}`, nguoi, now, phone, now, cost]);"""
BAM_TRUOC = "    if (bam && await tx.queryOne('SELECT id FROM pos_doi_qua WHERE ma_bam = ? AND customer_phone = ?', [bam, phone])) { await tx.rollback(); return loi('DA_DOI_ROI'); }\n"
BAM_SAU = "    if (bam && /UNIQUE/i.test(String(err && err.message)) && (await query('SELECT id FROM pos_doi_qua WHERE ma_bam = ? AND customer_phone = ?', [bam, phone])).length) return loi('DA_DOI_ROI');\n"
UNQ = "hoan_point_tx_id INTEGER,\n    UNIQUE (customer_phone, ma_bam)"
TRU_DIEM = "if (tru.changes !== 1) { await tx.rollback(); return loi('KHONG_DU_DIEM'); }"
VC, HOAN_DIEM_VC = 'server/utils/voucherCode.js', "  if (v.trang_thai === 'hoan_diem') return ['VOUCHER_HET_HAN', 'Voucher đã hết hạn (điểm đã hoàn lại)'];"
TT_VC = "(d.g_status === 'available' ? 'chua_dung' : 'da_dung')"
PUT_CON = "const con = hienVat && b.con != null ? Number(b.con) : null;"
HOAN_GHI = """WHERE id = ? AND hoan_luc IS NULL
        AND (loai <> 'hien_vat' OR trang_thai = 'chua_nhan')`"""
HOAN_LOC = "WHERE d.customer_phone = ? AND d.hoan_luc IS NULL AND d.het_han < ?"
HOAN_AVAIL = """WHERE UPPER(code) = UPPER(?) AND status = 'available'", [d.ma])"""
HOAN_AVAIL_LOC = "(d.loai = 'voucher' AND g.status = 'available')"
GIU = "const giu = d.loai === 'voucher' && (await voucherDangGiu(tx, [d.ma])).length;"
CONG_CON = "      if (d.loai === 'hien_vat') await tx.run('UPDATE pos_reward_catalog SET con = con + 1 WHERE id = ? AND con IS NOT NULL', [d.reward_id]);\n"
GIAO = "AND trang_thai = 'chua_nhan' AND hoan_luc IS NULL AND het_han >= ?`"
APP = "phone: req.khach.phone, rewardId: parseInt(req.params.id, 10) || 0, canPin: false, chiVoucher: true,"
RD_PIN = "canPin: req.user.role !== 'service'"
RD_VC = "chiVoucher: true,\n      nguoi: req.user.username"
CON_HL = "const conHopLe = (x) => (typeof x === 'number' || (typeof x === 'string' && /^\\s*\\d+\\s*$/.test(x))) && Number.isSafeInteger(Number(x)) && Number(x) >= 0;"
BB_HV = """          ${coPhieu ? "+ (SELECT COUNT(*) FROM pos_doi_qua d WHERE d.point_tx_id = t.id AND d.loai = 'hien_vat')" : ''} AS so_qua,"""
BB_LA = "NOT IN ('earn', 'redeem', 'hoan_qua')"
BB_HOAN = "      if (so(r.so_phieu) !== 1 || so(r.points) !== so(r.diem) || String(r.sdt_phieu) !== String(r.customer_phone)) {"

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── doiQua: PIN khách (B2) ──
  ('BV-PIN-bo-kiem', [(DQ, '  if (canPin) {\n', '  if (false) {\n', 1)], r'✗ B2a '),
  ('VS-PIN-chi-kiem-dang', [(DQ, KIEM_PIN, '', 1)], r'✗ B2a '),
  # ── doiQua: số quà còn (2b) ──
  ('BV-CON-bo-dieu-kien', [(DQ, CON, 'AND is_active = 1", [q.id]);', 1)], r'✗ (B2e|D1c) '),
  ('VS-CON-doc-ngoai-cau', [(DQ, CON, """AND is_active = 1", [q.id]); if (Number(q.con) <= 0) { await tx.rollback(); return loi('HET_QUA'); }""", 1)], r'✗ D1c '),
  # ── doiQua: đủ điểm kiểm TRONG câu ghi (2c) ──
  ('BV-DIEM-bo-kiem', [(DQ, DIEM_SQL, """VALUES (?, 'redeem', ?, NULL, NULL, ?, ?, ?)`,
    [phone, -cost, `Đổi quà: ${q.name}`, nguoi, now]);""", 1)], r'✗ B2c '),
]

# CHƯA KIỂM (K3 — lỗi đua không dựng được TẤT ĐỊNH trên kho thử cục bộ: hai yêu cầu song song không xen giữa "đọc" và "giao dịch ghi",
# đột biến chạy 3 lần đều xanh). Không đếm là phép; chạy riêng được bằng tên. Chặn thật nằm ở câu ghi có điều kiện + kiểm changes
# (BV-DIEM-bo-kiem, BV-HOAN-lap bắt được bỏ hẳn điều kiện).
DOT_BIEN_DUA = [
  ('VS-HOAN-chi-loc-ngoai', [(DQ, HOAN_GHI, 'WHERE id = ?`', 1)], r'✗ B5d '),
  ('VS-DIEM-doc-truoc', [(DQ, '  const tx = await beginTransaction();\n  try {\n    const now = getNow();\n    // Câu ĐẦU',
                          '  const diemTruoc = Number((await query(BALANCE_SQL, [phone, getNow()]))[0]?.points || 0);\n  const tx = await beginTransaction();\n  try {\n    const now = getNow();\n    // Câu ĐẦU', 1),
                         (DQ, DIEM_SQL, """SELECT ?, 'redeem', ?, NULL, NULL, ?, ?, ? WHERE ? >= ?`,
    [phone, -cost, `Đổi quà: ${q.name}`, nguoi, now, diemTruoc, cost]);""", 1)], r'✗ D1d '),
]

DOT_BIEN = DOT_BIEN + [
  # ── doiQua: bấm đôi ma_bam (2a) ──
  ('BV-BAM-bo-ca-hai', [(DQ, BAM_TRUOC, '', 1), (DQ, BAM_SAU, '', 1)], r'✗ D1a '),
  ('VS-BAM-bo-unique', [(DQ, BAM_TRUOC, '', 1), (NC, UNQ, 'hoan_point_tx_id INTEGER', 1)], r'✗ D1a '),
  # vòng soát 1 (lỗi 3): ma_bam toàn bảng → khách B trùng mã của khách A bị DA_DOI_ROI oan
  ('VS-BAM-toan-bang', [(DQ, BAM_TRUOC, "    if (bam && await tx.queryOne('SELECT id FROM pos_doi_qua WHERE ma_bam = ?', [bam])) { await tx.rollback(); return loi('DA_DOI_ROI'); }\n", 1),
                        (NC, UNQ, 'hoan_point_tx_id INTEGER,\n    UNIQUE (ma_bam)', 1)], r'✗ D1f '),
  # vòng soát 1 (lỗi 1): vế trừ điểm hỏng mà vẫn commit → "còn" đã trừ không lùi
  ('VS-TX-commit-khi-thieu-diem', [(DQ, TRU_DIEM, TRU_DIEM.replace('rollback', 'commit'), 1)], r'✗ D1e '),
  # ── hoanQuaHetHan (B5, Q1, Q3) ──
  # voucher đã hoàn → grant hoan_diem, câu lọc (g.status = 'available') đã loại; lặp lộ ra ở quà HIỆN VẬT (B5d) + I8 (Q4a)
  ('BV-HOAN-lap', [(DQ, HOAN_GHI, 'WHERE id = ?`', 1), (DQ, HOAN_LOC, 'WHERE d.customer_phone = ? AND d.het_han < ?', 1)], r'✗ B5d '),
  ('VS-HOAN-khong-kiem-available', [(DQ, HOAN_AVAIL, """WHERE UPPER(code) = UPPER(?)", [d.ma])""", 1),
                                    (DQ, HOAN_AVAIL_LOC, "(d.loai = 'voucher')", 1)], r'✗ B5e '),
  ('BV-HOAN-bo-giu', [(DQ, GIU, 'const giu = 0;', 1)], r'✗ B5g '),
  ('VS-HOAN-han-be-bang', [(DQ, 'AND d.het_han < ?', 'AND d.het_han <= ?', 1)], r'✗ B5a '),
  ('BV-HOAN-bo-cong-con', [(DQ, CONG_CON, '', 1)], r'✗ B5d '),
  ('BV-HOAN-bo-goi-khi-doc', [(DK, "  await require('./doiQua').hoanTruocKhiDoc(phone);", '', 1)], r'✗ B5'),
  ('BV-HOAN-vi-hien-da-dung', [(VC, HOAN_DIEM_VC, '', 1)], r'✗ (B5c|B4g) '),
  ('BV-B4-trang-thai-voucher', [(DQ, TT_VC, "'chua_dung'", 1)], r'✗ B4g '),
  # ── giaoQua (B4) ──
  ('BV-GIAO-bo-chua-nhan', [(DQ, GIAO, 'AND hoan_luc IS NULL AND het_han >= ?`', 1)], r'✗ B4b '),
  ('BV-GIAO-bo-hoan-han', [(DQ, GIAO + ', [getNow(), nguoi, Number(id) || 0, homNay()]', "AND trang_thai = 'chua_nhan'`, [getNow(), nguoi, Number(id) || 0]", 1)], r'✗ B4d '),
  # ── /api/kh (B3, C1) ──
  ('VS-APP-sdt-tu-than', [(KH, APP, APP.replace('phone: req.khach.phone,', 'phone: (req.body || {}).phone || req.khach.phone,'), 1)], r'✗ C1b '),
  ('BV-APP-cho-hien-vat', [(KH, APP, APP.replace('chiVoucher: true', 'chiVoucher: false'), 1)], r'✗ B3b '),
  # ── /loyalty/redeem cũ (Q2, K5) ──
  ('BV-REDEEM-khong-pin', [(LY, RD_PIN, 'canPin: false', 1)], r'✗ Q2a '),
  ('VS-REDEEM-cho-hien-vat', [(LY, RD_VC, RD_VC.replace('chiVoucher: true', 'chiVoucher: false'), 1)], r'✗ K5b '),
  # ── rewards.js ô Còn (A1) ──
  # vòng soát 1 (lỗi 2): PUT ghi lại "còn" đã đọc khi thân không gửi → dựng lại món vừa đổi
  ('BV-PUT-ghi-de-con', [(RW, PUT_CON, "const con = hienVat ? (b.con != null ? Number(b.con) : existing.con) : null;", 1),
                         (RW, 'con=COALESCE(?, con)', 'con=?', 1)], r'✗ A1g '),
  ('VS-CON-number-tran', [(RW, CON_HL, "const conHopLe = (x) => Number.isSafeInteger(Number(x)) && Number(x) >= 0 && x !== '' && x !== null && typeof x !== 'boolean';", 1)], r'✗ A1f '),
  # ── bat_bien.js I8 (Q4) ──
  ('BV-Q4-bo-hien-vat', [(BB, BB_HV, "           AS so_qua,", 1)], r'✗ Q4a '),
  ('BV-Q4-hoan-loai-la', [(BB, BB_LA, "NOT IN ('earn', 'redeem')", 1)], r'✗ Q4a '),
  ('VS-Q4-hoan-khong-soat', [(BB, BB_HOAN, '      if (false) {', 1)], r'✗ Q4b '),
  # ── màn Kho quà (A2) ──
  ('BV-A2-luon-hien-tri-gia', [(ST, "{rewardForm.loai !== 'hien_vat' && (", '{true && (', 1)], r'✗ A2b '),
  # ── vòng soát 2: đột biến người soát dựng mà bài cũ để SỐNG ──
  ('BV-DIEM-tinh-ca-het-han', [(DQ, 'WHERE customer_phone = ? AND (expires_at IS NULL OR expires_at > ?)) >= ?`', 'WHERE customer_phone = ? AND (? IS NOT NULL)) >= ?`', 1)], r'✗ D1g '),
  ('VS-DU-DIEM-bien', [(DQ, 'du_diem: diem >= Number(q.points_cost)', 'du_diem: diem > Number(q.points_cost)', 1)], r'✗ B2k '),
  ('BV-HAN-hien-vat-30', [(DQ, 'addDaysToDateString(now, parseInt(q.valid_days, 10) || 30)', 'addDaysToDateString(now, 30)', 1)], r'✗ B2l '),
  ('BV-APP-doc-qua-khach-khac', [(KH, 'doiQua.dsQua(req.khach.phone)', 'doiQua.dsQua(req.query.phone || req.khach.phone)', 1)], r'✗ C1f '),
  ('BV-B4-cho-nhan-sau-nut', [(DQC, '{choNhan.length > 0 && (', '{mo && choNhan.length > 0 && (', 1)], r'✗ B4f '),
  ('BV-PIN-khong-gui', [(DQC, 'reward_id: chon.qua.id, pin, ma_bam', 'reward_id: chon.qua.id, ma_bam', 1)], r'✗ B2i '),
  # ── vòng soát 3 ──
  ('BV-HOAN-bo-loc-sdt', [(DQ, HOAN_LOC, 'WHERE ? IS NOT NULL AND d.hoan_luc IS NULL AND d.het_han < ?', 1)], r'✗ B5j '),
  ('VS-GIAO-han-ngay-cuoi', [(DQ, 'AND hoan_luc IS NULL AND het_han >= ?`', 'AND hoan_luc IS NULL AND het_han > ?`', 1)], r'✗ B4h '),
  ('BV-PUT-bo-kiem-con', [(RW, "    if (hienVat && b.con != null && !conHopLe(b.con)) return loiQua(res, 'Số quà còn phải là số nguyên ≥ 0');\n", '', 1)], r'✗ A1h '),
  ('BV-Q4-hoan-bo-so-sdt', [(BB, ' || String(r.sdt_phieu) !== String(r.customer_phone)) {', ') {', 1)], r'✗ Q4c '),
  ('BV-Q4-hv-bo-so-sdt', [(BB, " || (r.sdt_phieu != null && String(r.sdt_phieu) !== String(r.customer_phone))) {", ') {', 1)], r'✗ Q4d '),
  ('BV-B4-loc-cho-nhan', [(DQC, "filter((p) => p.trang_thai === 'cho_nhan')", "filter((p) => p.loai === 'hien_vat')", 1)], r'✗ B4f '),
]


def ban_sao(thay):
  """Chép server/ + client/src/ + cong_cu/gia_lap/ ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_doidiem1_')
  shutil.copytree(os.path.join(GOC, 'server'), os.path.join(tmp, 'server'), ignore=shutil.ignore_patterns('node_modules'))
  shutil.copytree(os.path.join(GOC, 'client', 'src'), os.path.join(tmp, 'client', 'src'))
  shutil.copytree(os.path.join(GOC, 'cong_cu', 'gia_lap'), os.path.join(tmp, 'cong_cu', 'gia_lap'))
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
  return ['node', os.path.join(GOC, 'cong_cu', 'thu_DOIDIEM1.js'), '--may-chu', os.path.join(tmp, 'server')]


def tong(ra):
  return re.search(r'(\d+) đạt · (\d+) hỏng', re.sub(r'\x1b\[\d+m', '', ra))


def chay(ten, thay, mau):
  tmp, loi = ban_sao(thay)
  try:
    if loi:
      return ten, 'HỎNG', loi
    r = subprocess.run(lenh(tmp), cwd=GOC, capture_output=True, text=True, timeout=300)
    ra = re.sub(r'\x1b\[\d+m', '', (r.stdout or '') + (r.stderr or ''))
    hong = [l.strip() for l in ra.splitlines() if '✗' in l]
    if not tong(ra):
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
    m = tong(ra)
    return r.returncode == 0 and m is not None and m.group(2) == '0', (m.group(0) if m else ra[-200:])
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


if __name__ == '__main__':
  if '--help' in sys.argv or '-h' in sys.argv:
    print(__doc__); sys.exit(0)
  if '--liet-ke' in sys.argv:
    for t, *_ in DOT_BIEN: print(t)
    for t, *_ in DOT_BIEN_DUA: print(t, '(CHƯA KIỂM — đua, không đếm)')
    sys.exit(0)
  chon = [a for a in sys.argv[1:] if not a.startswith('--')]
  ds = [d for d in DOT_BIEN + DOT_BIEN_DUA if d[0] in chon] if chon else DOT_BIEN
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
