#!/usr/bin/env python3
"""BAO-MAT-POS-3 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/BAO-MAT-POS-3/dot_bien.py [tên...]      (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/BAO-MAT-POS-3/dot_bien.py --liet-ke
    python3 viec/BAO-MAT-POS-3/dot_bien.py --goc [thu_X.js]   (chạy bài thử — mặc định thu_BAOMATPOS3.js — trên code GỐC mốc PHIEU: bằng chứng đỏ)

Khuôn viec/BAO-MAT-POS-1/dot_bien.py: chép server/ + client/src/ + cong_cu/ + bộ kiểm ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối
symlink), thay chuỗi (mỗi chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy cong_cu/thu_BAOMATPOS3.js TRONG bản sao.
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập (không in dòng tổng) hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG.
Không đụng server/ thật.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
MOC = 'fbc3065e'   # commit PHIEU: BAO-MAT-POS-3 — code gốc
US, AU, MS = 'server/routes/users.js', 'server/routes/auth.js', 'server/routes/membership.js'
ST, KT = 'client/src/pages/Settings.jsx', 'kiem_tra_truoc_khi_giao.js'
BAI = 'thu_BAOMATPOS3.js'
FILE_DOI = [US, AU, MS, ST]
LOI_MOI = "loiMayChu(res, err, 'hạng thẻ');   // BAO-MAT-POS-3: không lộ chữ lỗi nội bộ"
LOI_CU = 'res.status(500).json({ error: err.message });'
CATCH = "\n  } catch (err) {\n    "
SUA = '    if (await chanQuanTri(req, res, laMinh ? null : user.role, doiVaiTro ? vaiTroMoi : null)) return;\n'
TU = "    if (Number(req.params.id) === Number(req.user.id)) {\n      return bao(res, [403, 'DUNG_DOI_MAT_KHAU_CUA_MINH', 'Đổi mật khẩu của chính mình ở ô \"Đổi mật khẩu của tôi\" (Cài đặt › Tài khoản nhân viên, cần mật khẩu cũ)']);\n    }\n"
DAT = '    if (await chanQuanTri(req, res, user.role)) return;\n\n    const hashedPassword'
XOA = "code: 'KHONG_XOA_CHINH_MINH' });\n    }\n    if (await chanQuanTri(req, res, user.role)) return;\n"
AN = 'Number(u.id) === Number(toi?.id) || (!laChuQuan && !!u.quan_tri)'
BAT_MO = '{!anNut && <button\n                            className={`btn btn-sm ${u.is_active'
NUT_MO = '{!anNut && <button\n                            className="btn btn-sm btn-outline"\n                            '
BAT_DONG ='{u.is_active ? <Ban size={14} /> : <Check size={14} />}\n                          </button>}'

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── A1: tạo / nâng vai trò quản trị ──
  ('BV-TAO-QUAN-TRI', [(US, '    if (await chanQuanTri(req, res, role)) return;\n', '', 1)], r'✗ T1\.1 '),
  ('BV-SUA-QUAN-TRI', [(US, SUA, '', 1)], r'✗ (T1\.2|Q1\.\d) '),
  ('VS-SUA-CHI-VAI-MOI', [(US, SUA, '    if (await chanQuanTri(req, res, doiVaiTro ? vaiTroMoi : null)) return;\n', 1)], r'✗ Q1\.[123] '),
  ('VS-SUA-CHAN-CA-MINH', [(US, 'laMinh ? null : user.role, doiVaiTro', 'user.role, doiVaiTro', 1)], r'✗ T1\.5 '),
  ('VS-SUA-LUON-XET-VAI-MOI', [(US, 'doiVaiTro ? vaiTroMoi : null)) return;', 'vaiTroMoi)) return;', 1)], r'✗ T1\.5 '),
  ('VS-BO-MANAGE-USERS', [(US, "IN ('manage_users', 'manage_permissions')", "IN ('manage_permissions')", 1)], r'✗ T1\.3b '),
  ('VS-BO-MANAGE-PERMISSIONS', [(US, "IN ('manage_users', 'manage_permissions')", "IN ('manage_users')", 1)], r'✗ T1\.3 '),
  ('VS-CHI-THEO-QUYEN', [(US, "new Set(['owner', 'manager', ...ds.map", "new Set(['owner', ...ds.map", 1)], r'✗ T1\.4 '),
  ('VS-CHI-TEN-MANAGER', [(US, "new Set(['owner', 'manager', ...ds.map((d) => d.role)])", "new Set(['owner', 'manager'])", 1)], r'✗ T1\.3b? '),
  ('VS-CHU-QUAN-KHONG-MIEN', [(US, "  if (req.user.role === 'owner') return false;\n  const qt", '  const qt', 1)], r'✗ (T1\.5|Q1\.5|T2\.3) '),
  # ── Câu 1: chạm tài khoản quản trị khác ──
  ('BV-XOA-QUAN-TRI', [(US, XOA, "code: 'KHONG_XOA_CHINH_MINH' });\n    }\n", 1)], r'✗ Q1\.4 '),
  ('VS-XOA-TRUOC-TU-XOA', [(US, XOA, "code: 'KHONG_XOA_CHINH_MINH' });\n    }\n", 1),
                           (US, "    if (req.user.id === id) {", "    if (await chanQuanTri(req, res, user.role)) return;\n    if (req.user.id === id) {", 1)], r'✗ Q1\.6 '),
  # ── A2: đặt lại mật khẩu ──
  ('BV-TU-DAT-LAI', [(US, TU, '', 1)], r'✗ T2\.1 '),
  ('VS-SO-CHUOI-ID', [(US, 'if (Number(req.params.id) === Number(req.user.id)) {', 'if (req.params.id === req.user.id) {', 1)], r'✗ T2\.1 '),
  ('BV-DAT-LAI-QUAN-TRI', [(US, DAT, '\n    const hashedPassword', 1)], r'✗ T2\.2 '),
  ('VS-DAT-LAI-XET-NGUOI-GOI', [(US, DAT, '    if (await chanQuanTri(req, res, req.user.role)) return;\n\n    const hashedPassword', 1)], r'✗ T2\.3 '),
  # ── A3: lỗi 500 không lộ (mỗi chỗ một đột biến) ──
  ('BV-LOI-LOGIN', [(AU, "loiMayChu(res, err, 'đăng nhập');", LOI_CU, 1)], r'✗ T3\.1 '),
  ('BV-LOI-QUYEN', [(US, "loiMayChu(res, err, 'phân quyền');", LOI_CU, 1)], r'✗ T3\.2 '),
  ('BV-LOI-MS-STATUS', [(MS, 'res.json({ success: true, data });' + CATCH + LOI_MOI, 'res.json({ success: true, data });' + CATCH + LOI_CU, 1)], r'✗ T3\.3 '),
  ('BV-LOI-MS-NHATKY', [(MS, 'd.expires_at })) });' + CATCH + LOI_MOI, 'd.expires_at })) });' + CATCH + LOI_CU, 1)], r'✗ T3\.4 '),
  ('BV-LOI-MS-PIN-DOC', [(MS, '{ co_pin: await coPinChuQuan() } });' + CATCH + LOI_MOI, '{ co_pin: await coPinChuQuan() } });' + CATCH + LOI_CU, 1)], r'✗ T3\.5 '),
  ('BV-LOI-MS-PIN-DAT', [(MS, "message: 'Đã đặt PIN chủ quán' });" + CATCH + LOI_MOI, "message: 'Đã đặt PIN chủ quán' });" + CATCH + LOI_CU, 1)], r'✗ T3\.6 '),
  ('BV-LOI-MS-CAP', [(MS, "'cap', soThang, req.user.username);\n    res.json({ success: true, data: await getMembershipStatus(query, queryOne, getNow, yc.phone) });" + CATCH + LOI_MOI,
                      "'cap', soThang, req.user.username);\n    res.json({ success: true, data: await getMembershipStatus(query, queryOne, getNow, yc.phone) });" + CATCH + LOI_CU, 1)], r'✗ T3\.7 '),
  ('BV-LOI-MS-THUHOI', [(MS, "'thu_hoi', null, req.user.username);\n    res.json({ success: true, data: await getMembershipStatus(query, queryOne, getNow, yc.phone) });" + CATCH + LOI_MOI,
                         "'thu_hoi', null, req.user.username);\n    res.json({ success: true, data: await getMembershipStatus(query, queryOne, getNow, yc.phone) });" + CATCH + LOI_CU, 1)], r'✗ T3\.8 '),
  ('VS-LOI-GHEP-CHU', [(AU, "loiMayChu(res, err, 'đăng nhập');", "res.status(500).json({ error: 'Lỗi máy chủ: ' + err.message, code: 'LOI_MAY_CHU' });", 1)], r'✗ T3\.(1|9) '),
  # ── Màn: cờ quan_tri + ẩn nút ──
  ('BV-CO-QUAN-TRI', [(US, 'res.json(users.map((u) => ({ ...u, quan_tri: qt.has(u.role) })));', 'res.json(users);', 1)], r'✗ M1 '),
  ('BV-AN-NUT-HAM', [(ST, AN, 'false', 1)], r'✗ M2 '),
  ('VS-AN-NUT-SO-CHUOI', [(ST, 'Number(u.id) === Number(toi?.id)', 'u.id === toi?.id', 1)], r'✗ M2 '),
  ('VS-AN-NUT-QUEN-CHU-QUAN', [(ST, '(!laChuQuan && !!u.quan_tri)', '!!u.quan_tri', 1)], r'✗ M2 '),
  ('BV-AN-NUT-DONG', [(ST, 'const anNut = anNutTaiKhoan(u, toi, isAdmin);', 'const anNut = false;', 1)], r'✗ M4 '),
  ('BV-AN-NUT-BAT-TAT', [(ST, BAT_MO, '<button\n                            className={`btn btn-sm ${u.is_active', 1),
                         (ST, BAT_DONG, '{u.is_active ? <Ban size={14} /> : <Check size={14} />}\n                          </button>', 1)], r'✗ M3 '),
  ('BV-AN-NUT-DOI-MK', [(ST, NUT_MO + 'title="Đổi mật khẩu"', NUT_MO.replace('{!anNut && ', '') + 'title="Đổi mật khẩu"', 1),
                        (ST, '<Key size={14} />\n                          </button>}', '<Key size={14} />\n                          </button>', 1)], r'✗ M3 '),
  ('BV-AN-NUT-XOA', [(ST, NUT_MO + 'title="Xóa vĩnh viễn"', NUT_MO.replace('{!anNut && ', '') + 'title="Xóa vĩnh viễn"', 1),
                     (ST, '<Trash2 size={14} />\n                          </button>}', '<Trash2 size={14} />\n                          </button>', 1)], r'✗ M3 '),
  # ── vòng sửa 1 (soát K4): nút Sửa + hộp chọn vai trò ──
  ('BV-AN-SUA-HAM', [(ST, '=> Number(u.id) !== Number(toi?.id) && !laChuQuan && !!u.quan_tri;', '=> false;', 1)], r'✗ M5 '),
  ('VS-AN-SUA-CA-DONG-MINH', [(ST, '=> Number(u.id) !== Number(toi?.id) && !laChuQuan && !!u.quan_tri;', '=> !laChuQuan && !!u.quan_tri;', 1)], r'✗ M5 '),
  ('BV-AN-SUA-DONG', [(ST, 'const anSua = anNutSua(u, toi, isAdmin);', 'const anSua = false;', 1)], r'✗ M6 '),
  # ── vòng sửa 2: hộp chọn vai trò qua hàm thuần + owner cố định trong vị từ ──
  ('BV-CHON-HAM', [(ST, "=> vai === 'staff' || laChuQuan || vai === vaiDangLuu;", '=> true;', 1)], r'✗ M7 '),
  ('VS-CHON-BO-VAI-DANG-LUU', [(ST, "=> vai === 'staff' || laChuQuan || vai === vaiDangLuu;", "=> vai === 'staff' || laChuQuan;", 1)], r'✗ M7 '),
  ('VS-CHON-THEO-GIA-TRI-DANG-CHON', [(ST, 'vaiTroChonDuoc(v, isAdmin, editingUser?.role)', 'vaiTroChonDuoc(v, isAdmin, userForm.role)', 1)], r'✗ M8 '),
  ('VS-BO-OWNER-CO-DINH', [(US, "new Set(['owner', 'manager', ...ds.map", "new Set(['manager', ...ds.map", 1)], r'✗ M1 '),
  # ── vòng sửa 4 (chủ quán chọn A, 06.12): ô "Đổi mật khẩu của tôi" ──
  ('BV-DOI-MK-KHONG-LUU-VE', [(ST, '  if (kq?.token) luuVe(kq.token);\n', '', 1)], r'✗ D2 '),
  ('VS-DOI-MK-LUU-VE-TRUOC-GOI', [(ST, '  const kq = await goi(cu, moi);\n  if (kq?.token) luuVe(kq.token);\n',
                                   "  luuVe('ve-chua-co');\n  const kq = await goi(cu, moi);\n", 1)], r'✗ D[12] '),
  ('VS-DOI-MK-KHONG-SO-LAI', [(ST, "  if (moi !== lai) return 'Mật khẩu mới gõ lại không khớp';\n", '', 1)], r'✗ D1 '),
  ('VS-DOI-MK-THIEU-CU-VAN-GOI', [(ST, '  if (!cu || !moi) return', '  if (!moi) return', 1)], r'✗ D1 '),
  ('VS-DOI-MK-DAO-THAM-SO', [(ST, '  const kq = await goi(cu, moi);', '  const kq = await goi(moi, cu);', 1)], r'✗ D2 '),
  ('VS-DOI-MK-DUONG-QUAN-TRI', [(ST, 'goi = authApi.changePassword,', 'goi = (cu, moi) => usersApi.resetPassword(0, moi),', 1)], r'✗ D3 '),
  ('BV-DOI-MK-O', [(ST, '<button className="btn btn-primary" onClick={doiMatKhauMinh} disabled={saving}>', '<button className="btn btn-primary" disabled={saving}>', 1),
                   (ST, '  const doiMatKhauMinh = async () => {', '  const doiMatKhauMinhCu = async () => {', 1)], r'✗ D4 '),
  ('BV-DOI-MK-LOI-BAO-CU', [(US, 'ở ô "Đổi mật khẩu của tôi" (Cài đặt › Tài khoản nhân viên, cần mật khẩu cũ)', 'ở mục "Đổi mật khẩu" (cần mật khẩu cũ)', 1)], r'✗ D5 '),
]


def ban_sao(thay, goc=False):
  """Chép server/ + client/src/ + cong_cu/ + bộ kiểm ra thư mục tạm, áp các thay thế (goc=True: đưa 4 file về mốc PHIEU). Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_baomatpos3_')
  for d in ('server', 'cong_cu', os.path.join('client', 'src')):
    shutil.copytree(os.path.join(GOC, d), os.path.join(tmp, d), ignore=shutil.ignore_patterns('node_modules'))
  shutil.copy(os.path.join(GOC, KT), os.path.join(tmp, KT))
  os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules'))
  os.symlink(os.path.join(GOC, 'client', 'node_modules'), os.path.join(tmp, 'client', 'node_modules'))
  if goc:
    for f in FILE_DOI:
      noi_dung = subprocess.run(['git', 'show', f'{MOC}:{f}'], cwd=GOC, capture_output=True, check=True).stdout
      open(os.path.join(tmp, f), 'wb').write(noi_dung)
  for f, cu, moi, n in thay:
    p = os.path.join(tmp, f)
    if not os.path.realpath(p).startswith(os.path.realpath(tmp) + os.sep):
      return tmp, f'{f}: đích ghi nằm NGOÀI thư mục tạm'   # K5
    s = open(p, encoding='utf-8').read()
    if s.count(cu) != n:
      return tmp, f'{f}: khớp {s.count(cu)} lần, cần {n} — {cu[:50]!r}'
    open(p, 'w', encoding='utf-8').write(s.replace(cu, moi))
  return tmp, None


def chay_bai(tmp, bai=BAI):
  r = subprocess.run(['node', os.path.join(tmp, 'cong_cu', bai)], cwd=tmp, capture_output=True, text=True, timeout=300)
  return r.returncode, re.sub(r'\x1b\[[0-9;]*m', '', (r.stdout or '') + (r.stderr or ''))


def chay(ten, thay, mau):
  tmp, loi = ban_sao(thay)
  try:
    if loi:
      return ten, 'HỎNG', loi
    ma, ra = chay_bai(tmp)
    hong = [l.strip() for l in ra.splitlines() if '✗' in l]
    if not re.search(r'\d+ đạt · \d+ hỏng', ra):
      return ten, 'LẠC', 'bài sập (không in dòng tổng): ' + (ra.strip().splitlines()[-1][:160] if ra.strip() else '')
    if ma == 0:
      return ten, 'SỐNG', 'bài xanh trọn'
    khop = [l for l in hong if re.search(mau, l)]
    return (ten, 'BẮT', khop[0][:120]) if khop else (ten, 'LẠC', f'đỏ nhưng không khớp {mau}: ' + ' | '.join(h[:60] for h in hong[:3]))
  except subprocess.TimeoutExpired:
    return ten, 'LẠC', 'quá hạn 300 s'
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


def doi_chung():
  tmp, _ = ban_sao([])
  try:
    ma, ra = chay_bai(tmp)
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
  if '--goc' in sys.argv:
    tmp, _ = ban_sao([], goc=True)
    try:
      bai = next((a for a in sys.argv[1:] if a.startswith('thu_') and a.endswith('.js')), BAI)
      ma, ra = chay_bai(tmp, bai)
      print(ra.replace(tmp, '<tạm>'))
      print(f'MÃ THOÁT trên code gốc {MOC}: {ma}')
    finally:
      shutil.rmtree(tmp, ignore_errors=True)
    sys.exit(0)
  chon = [a for a in sys.argv[1:] if not a.startswith('--')]
  ds = [d for d in DOT_BIEN if not chon or d[0] in chon]
  if chon and len(ds) != len(chon):
    sys.exit('tên không có trong danh sách: ' + ', '.join(set(chon) - {d[0] for d in ds}))
  ok, dong = doi_chung()
  print(f'ĐỐI CHỨNG {BAI} (bản chưa đột biến): {"XANH" if ok else "ĐỎ"} · {dong}')
  if not ok:
    sys.exit('đối chứng đỏ — không chạy đột biến (K3)')
  with ThreadPoolExecutor(max_workers=4) as ex:
    kq = list(ex.map(lambda d: chay(*d), ds))
  for ten, tt, ghi in kq: print(f'{tt:5} {ten} — {ghi}')
  dem = {t: sum(1 for _, x, _ in kq if x == t) for t in ('BẮT', 'SỐNG', 'HỎNG', 'LẠC')}
  print(f'TỔNG {len(kq)} đột biến · BẮT {dem["BẮT"]} · SỐNG {dem["SỐNG"]} · HỎNG {dem["HỎNG"]} · LẠC {dem["LẠC"]}')
  sys.exit(0 if dem['BẮT'] == len(kq) else 1)
