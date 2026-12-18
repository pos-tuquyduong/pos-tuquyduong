#!/usr/bin/env python3
"""TANG-TAY-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/TANG-TAY-1/dot_bien.py [tên...]           (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/TANG-TAY-1/dot_bien.py --liet-ke          (chỉ in danh sách)
    python3 viec/TANG-TAY-1/dot_bien.py --help

Khuôn viec/HOAN-TIEN-2/dot_bien.py: chép server/ + cong_cu/ + client/src/ + HOP_DONG_API_KH.md ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối
symlink), thay chuỗi (mỗi chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy bài thử TRONG bản sao (`node <tạm>/cong_cu/<bài>` — bài
đọc server/, client/src/, HOP_DONG_API_KH.md cạnh nó). BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập hoặc đỏ không khớp mẫu = LẠC.
Xanh trọn = SỐNG. Không đụng server/ thật, data/, Turso.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
VT, VD, VR, TT = 'server/viec/tinh.js', 'server/viec/duLieu.js', 'server/viec/duong.js', 'server/viec/tangTay.js'
NC, ST, DS, XT = 'server/nang_cap/098_tang_tay.js', 'server/routes/settings.js', 'server/utils/doiSoat.js', 'server/utils/xoaTaiKhoan.js'
BB = 'cong_cu/gia_lap/bat_bien.js'
CU, TK, DSJ, SJ = 'client/src/pages/Customers.jsx', 'client/src/components/TangKhach.jsx', 'client/src/components/DoiSoat.jsx', 'client/src/pages/Settings.jsx'
B = 'thu_TANGTAY1.js'

GHI_DIEM = "VALUES (?, ?, ?, NULL, ?, ?, ?, ?)`, [y.khach_sdt, LOAI_DONG, d.so_diem, han, NHAN, nguoi, luc]);"
QT = "FROM pos_yeu_cau WHERE loai = 'tang_tay' AND trang_thai = 'duyet' AND DATE(xu_ly_luc) BETWEEN ? AND ?) AS qt,"
PHAT = "nguoi });\n  await tx.run(\"UPDATE pos_yeu_cau SET du_lieu = json_set(du_lieu, '$.grant_id'"

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗, bài)
DOT_BIEN = [
  # ── quyền: ô "Ai được làm gì" (cachLamLoai) · cổng route trước mật khẩu · chỉ quản lý làm thẳng · PIN chủ quán ──
  ('BV-quyen', [(VD, 'quyen ? await coQuyen(csdl, vaiTro, quyen) : undefined', 'quyen ? true : undefined', 1)], r'✗ N2g ', B),
  ('BV-tra-ma-truoc-quyen', [(VR, '&& await daGhi(csdl, theo)) return next();', '&& false) return next();', 1)], r'✗ N3k ', B),
  ('BV-than-truoc-pin', [(VD, "  if (loai === 'tang_tay') return tinh.kiemTang(b).loi || null;", '', 1)], r'✗ N3a2 ', B),
  ('BV-cong-route', [(VR, '  return QUYEN_TANG(req, res, next);\n});', '  return next();\n});', 1)], r'✗ N2e ', B),
  # soát vòng 3: PIN chỉ nhận ở loại có ô quyền (loại cũ gửi pin → như trước); cổng ô quyền chỉ chặn đường làm thẳng (mật khẩu), không chặn đường xin
  ('VS-pin-moi-loai', [(VR, 'tinh.LOAI[loai].quyen && req.body?.pin !== undefined', 'req.body?.pin !== undefined', 1)], r'✗ K5a ', B),
  ('VS-cong-ca-xin', [(VR, "if (!(req.body?.loai === 'tang_tay' && req.body?.mat_khau !== undefined)) return next();",
    "if (!(req.body?.loai === 'tang_tay')) return next();", 1)], r'✗ N2g ', B),
  ('VS-nv-lam-thang', [(VT, "vaiTro === 'manager' && (coQuyenLam ?? cd?.ai_duyet === 'ql')", "vaiTro !== 'owner' && (coQuyenLam ?? cd?.ai_duyet === 'ql')", 1)],
   r'✗ N2f ', B),
  ('BV-pin', [(VR, 'const saiMk = await xacNhan(req);', "const saiMk = tuLam === 'pin' ? null : await xacNhan(req);", 1)], r'✗ N2c ', B),
  ('VS-ql-duyet', [(VT, "quyen: 'tang_tay', khoaAiDuyet: 'chu',\n    macDinh: { ai_duyet: 'chu',", "quyen: 'tang_tay',\n    macDinh: { ai_duyet: 'ql',", 1)],
   r'✗ N2h ', B),
  # ── thân: lý do · số điểm · trần (ngay trên / ngay dưới) · khoá Cài đặt chỉ chủ quán ──
  ('BV-ly-do', [(VT, 'if (lyDo.length < LY_DO_TANG.min || lyDo.length > LY_DO_TANG.max) return', 'if (false) return', 1)], r'✗ N3a ', B),
  ('VS-ly-do-nguong', [(VT, 'lyDo.length < LY_DO_TANG.min ||', 'lyDo.length <= LY_DO_TANG.min ||', 1)], r'✗ N3a ', B),
  ('VS-so-diem-chuoi', [(VT, "Number.isInteger(b.so_diem) && b.so_diem > 0", "Number.isInteger(Number(b.so_diem)) && Number(b.so_diem) > 0", 1)], r'✗ N3b ', B),
  ('BV-tran', [(TT, 'if (t.soDiem > tran) return', 'if (false) return', 1)], r'✗ N3c ', B),
  ('VS-tran-lech', [(TT, 'if (t.soDiem > tran) return', 'if (t.soDiem >= tran) return', 1)], r'✗ N3c ', B),
  ('VS-tran-cai-dat', [(VT, 'Number(v) <= TANG_TAY.TRAN', 'Number(v) < TANG_TAY.TRAN', 1)], r'✗ N3d ', B),
  ('BV-cai-dat', [(ST, "if (khoaTang.length && req.user.role !== 'owner') {", 'if (false) {', 1)], r'✗ N3d ', B),
  # ── chống trùng · một yêu cầu chờ · mẫu bật · khách có tài khoản ──
  ('BV-chong-trung', [(VR, 'const daLam = await daGhi(csdl, theo);', 'const daLam = null;', 1),
                      (VR, 'const kq = await motLan(theo, async (tx) => {', 'const kq = await motLan({ ...theo, ma: undefined }, async (tx) => {', 1)],
   r'✗ N3e ', B),
  ('BV-chi-muc', [(NC, 'CREATE UNIQUE INDEX IF NOT EXISTS ux_yeu_cau_cho_tang', 'CREATE INDEX IF NOT EXISTS ux_yeu_cau_cho_tang', 1)], r'✗ N3g ', B),
  ('BV-mau-tat', [(TT, "FROM pos_mau_voucher WHERE id = ? AND bat = 1'", "FROM pos_mau_voucher WHERE id = ?'", 1)], r'✗ N1d ', B),
  ('BV-khach', [(TT, " && !!(await q.queryOne('SELECT 1 AS c FROM pos_customers WHERE phone = ?', [sdt]))", '', 1)], r'✗ N1b ', B),
  ('VS-khach-tho', [(TT, "? normalizePhone(b.phone.trim()) : null;", "? b.phone.trim() : null;", 1)], r'✗ N1c ', B),
  # ── ghi: duyệt gọi CÙNG hàm · dòng sổ không gắn đơn · hạn · lời khách thấy · một giao dịch ──
  ('BV-duyet-ghi', [(VD, "  if (y.loai === 'tang_tay') return tangTay.lam(tx, y, d, nguoi, luc);", "  if (y.loai === 'tang_tay') return {};", 1)], r'✗ N2i ', B),
  ('VS-tinh-vao-don', [(TT, GHI_DIEM, "VALUES (?, ?, ?, (SELECT MAX(id) FROM pos_orders WHERE customer_phone = ?), ?, ?, ?, ?)`, "
                        "[y.khach_sdt, LOAI_DONG, d.so_diem, y.khach_sdt, han, NHAN, nguoi, luc]);", 1)], r'✗ N6[bcdf] ', B),
  ('VS-han', [(TT, '({ loyalty_expiry_mode: cheDo }, luc)', "({ loyalty_expiry_mode: 'none' }, luc)", 1)], r'✗ N6a ', B),
  ('VS-ly-do-ra-khach', [(TT, 'han, NHAN, nguoi, luc]);', 'han, y.ly_do, nguoi, luc]);', 1)], r'✗ N5a ', B),
  ('VS-nuot-loi-voucher', [(TT, PHAT, "nguoi }).catch(() => ({ grant_id: null }));\n  await tx.run(\"UPDATE pos_yeu_cau SET du_lieu = json_set(du_lieu, '$.grant_id'", 1)],
   r'✗ N3i ', B),
  ('VS-mot-gd', [(TT, 'const r = await tx.run(`INSERT INTO pos_point_transactions', "const r = await require('../database').run(`INSERT INTO pos_point_transactions", 1)],
   r'✗ N2b ', B),
  # ── Đối soát · I8 · xoá tài khoản ──
  ('BV-doi-soat', [(DS, QT, QT.replace("'duyet'", "'khong_co'"), 1)], r'✗ N4a ', B),
  ('VS-doi-soat-ngay-xin', [(DS, "WHERE loai = 'tang_tay' AND trang_thai = 'duyet' AND DATE(xu_ly_luc) BETWEEN ? AND ? ORDER BY",
                             "WHERE loai = 'tang_tay' AND trang_thai = 'duyet' AND DATE(xin_luc) BETWEEN ? AND ? AND 0 ORDER BY", 1)], r'✗ N4a ', B),
  ('BV-i8', [(BB, "      AND NOT (COALESCE(type, '') = 'quan_tang' AND order_id IS NULL AND points > 0)", '      AND 1', 1)], r'✗ N6d I8 trên kho', B),
  ('VS-i8-noi', [(BB, "= 'quan_tang' AND order_id IS NULL AND points > 0)", "= 'quan_tang' AND points > 0)", 1)], r'✗ N6d ', B),
  ('VS-de-biet-tat', [(VT, "macDinh: { ai_duyet: 'chu', de_biet: 1, het_han_phut: 240, im_ngoai_gio: 0 } },\n  giao_viec",
                      "macDinh: { ai_duyet: 'chu', de_biet: 0, het_han_phut: 240, im_ngoai_gio: 0 } },\n  giao_viec", 1)], r'✗ N2d2 ', B),
  ('BV-xoa-tk', [(XT, "'kim_cuong', 'tang_tay')", "'kim_cuong')", 1)], r'✗ N6g ', B),
  # ── màn quầy (đọc nguồn): nút · cách làm → PIN / mật khẩu · khối Đối soát · ô trần chỉ chủ quán ──
  ('BV-nut-tang', [(CU, "{kh.id && kh.phone && nutPanel('tang', 'Tặng')}", '{null}', 1)], r'✗ T1 ', B),
  ('VS-xac-nhan-mot-kieu', [(TK, "cach === 'pin' ? { pin: xacNhan } : { mat_khau: xacNhan }", '{ mat_khau: xacNhan }', 1)], r'✗ T2 ', B),
  ('BV-khoi-doi-soat', [(DSJ, 't?.quan_tang?.so_lan > 0 && (', 'false && (', 1)], r'✗ T3 ', B),
  ('BV-o-tran-chi-chu', [(SJ, '              {isAdmin && (\n                <div', '              {(\n                <div', 1)], r'✗ T4 ', B),
]


def ban_sao(thay):
  """Chép server/ + cong_cu/ + client/src/ + HOP_DONG_API_KH.md ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_tangtay1_')
  for d in ('server', 'cong_cu', os.path.join('client', 'src')):
    shutil.copytree(os.path.join(GOC, d), os.path.join(tmp, d), ignore=shutil.ignore_patterns('node_modules'))
  shutil.copy2(os.path.join(GOC, 'HOP_DONG_API_KH.md'), os.path.join(tmp, 'HOP_DONG_API_KH.md'))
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


def chay_bai(tmp, bai):
  r = subprocess.run(['node', os.path.join(tmp, 'cong_cu', bai)], cwd=tmp, capture_output=True, text=True, timeout=400)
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
    return (ten, 'BẮT', khop[0][:140]) if khop else (ten, 'LẠC', f'đỏ nhưng không khớp {mau}: ' + ' | '.join(h[:60] for h in hong[:3]))
  except subprocess.TimeoutExpired:
    return ten, 'LẠC', 'quá hạn 400 s'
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
