#!/usr/bin/env python3
"""CAN-DUYET-2 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/CAN-DUYET-2/dot_bien.py [tên...]      (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/CAN-DUYET-2/dot_bien.py --liet-ke      (chỉ in danh sách)
    python3 viec/CAN-DUYET-2/dot_bien.py --help

Khuôn viec/VIEC-DUYET-1/dot_bien.py: chép server/ + client/src/ ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink), thay chuỗi (mỗi chuỗi phải
khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy cong_cu/thu_CANDUYET2.js với `--may-chu <bản sao>/server --src <bản sao>/client/src`.
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG. Không đụng server/ và client/ thật.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
D, T, R = 'server/viec/duLieu.js', 'server/viec/tinh.js', 'server/viec/duong.js'
W, MB, X = 'server/routes/wallets.js', 'server/routes/membership.js', 'server/utils/xoaTaiKhoan.js'
NC, AM = 'server/nang_cap/078_yeu_cau_du_lieu.js', 'server/utils/amThanh.js'
API, VK, CH = 'client/src/utils/api.js', 'client/src/components/ViKhach.jsx', 'client/src/components/CapHang.jsx'
GK, HP, VN = 'client/src/components/GiftCardKhach.jsx', 'client/src/components/HoiPin.jsx', 'client/src/components/ViecNoi.jsx'
HD, CD = 'client/src/pages/Viec/HopDuyet.jsx', 'client/src/pages/Viec/CaiDatViec.jsx'
XD = 'client/src/components/xinDuyet.js'

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── cài đặt: Kim Cương khoá "Chỉ chủ quán" (đọc + lưu), cách làm theo cài đặt ──
  ('BV-KHOA-KIM-CUONG-DOC', [(T, '    if (l.khoaAiDuyet) cd.ai_duyet = l.khoaAiDuyet;', '    if (false) cd.ai_duyet = l.khoaAiDuyet;', 1)],
   r'✗ C(1e|4 quản lý duyệt Kim Cương)'),
  ('BV-KHOA-KIM-CUONG-LUU', [(T, "if (LOAI[ma].khoaAiDuyet && 'ai_duyet' in t &&", "if (false && 'ai_duyet' in t &&", 1)], r'✗ C1d'),
  ('VS-CACH-LAM-QL-BO-CAI-DAT', [(T, "vaiTro === 'manager' && cd?.ai_duyet === 'ql' ? 'mat_khau'", "vaiTro === 'manager' ? 'mat_khau'", 1)], r'✗ C(3 cach_lam|4 quản lý làm thẳng)'),
  ('BV-AM-DUYET-TIEN', [(AM, "  { ma: 'duyet_tien', ten: 'Cần duyệt: ví, hạng, huỷ gift card', tienTo: 'am_thanh_duyet_tien', batMacDinh: true },", '', 1)], r'✗ C1g'),
  # ── xin: ai xin được, một yêu cầu chờ / khách, kiểm dữ liệu bằng hàm của route cũ ──
  ('BV-TU-LAM-DUOC', [(D, "  if (!tuLam && cach !== 'xin') {", '  if (false) {', 1)], r'✗ C(2 chủ quán xin|3 quản lý \(ql\) xin mà không)'),
  ('BV-UNIQUE-SDT', [(NC, 'CREATE UNIQUE INDEX IF NOT EXISTS ux_yeu_cau_cho_sdt', 'CREATE INDEX IF NOT EXISTS ux_yeu_cau_cho_sdt', 1)],
   r'✗ C2 (người khác xin tiếp|hai người xin CÙNG LÚC)'),
  ('BV-SO-DU-XIN', [(D, '    if (k.soTien < 0 && (await V.khaDungVi(', '    if (false && (await V.khaDungVi(', 1)], r'✗ C2 xin trừ quá'),
  ('BV-KIEM-LY-DO-VI', [(W, "b.reason.trim().length < 3) return { loi: [400, 'CAN_LY_DO'", "b.reason.trim().length < 0) return { loi: [400, 'CAN_LY_DO'", 1)], r'✗ C2 dữ liệu sai'),
  ('BV-THU-HOI-KHONG-CO-HANG', [(MB, "  if (viec === 'thu_hoi' && (!han || han <= now)) return", '  if (false) return', 1)], r'✗ C2 (số tháng 61|khách đã bị thu hồi)'),
  # ── quản lý làm thẳng bằng mật khẩu (loại cài ql) ──
  ('BV-QL-MAT-KHAU-QUYEN', [(R, "        if (tinh.cachLam(req.user.role, (await duLieu.docCaiDat(csdl))[loai]) !== 'mat_khau') {", '        if (false) {', 1),
                            (D, "  if (tuLam && cach !== 'mat_khau') return", '  if (false) return', 1)], r'✗ C(3 cài lại|4 quản lý làm thẳng Kim Cương)'),
  ('VS-QUYEN-SAU-MAT-KHAU', [(R, "        if (tinh.cachLam(req.user.role, (await duLieu.docCaiDat(csdl))[loai]) !== 'mat_khau') {", '        if (false) {', 1)],
   r'✗ C3 cài "Chỉ chủ quán": quản lý gõ SAI mật khẩu'),
  ('VS-TX-BO-KIEM-QUYEN', [(D, "  if (tuLam && cach !== 'mat_khau') return", '  if (false) return', 1)], r'✗ C3 \(K4\) xinViec gọi thẳng'),
  ('BV-KIEM-THAN-TRUOC-MAT-KHAU', [(R, '        if (saiThan) return traLoi(res, saiThan);', '        if (false) return traLoi(res, saiThan);', 1)],
   r'✗ C3 cài ql: thân sai'),
  ('BV-MAT-KHAU-XIN', [(R, '        const saiMk = await xacNhan(req);', '        const saiMk = null;', 1)], r'✗ C3 mật khẩu sai'),
  ('BV-MOT-LAN-LAM-THANG', [(R, "const theo = { ma: maGui, duong: 'viec/yeu-cau'", "const theo = { ma: undefined, duong: 'viec/yeu-cau'", 1)], r'✗ C3 gửi lại lệnh làm thẳng'),
  ('BV-BAT-BUOC-MA-GUI', [(R, "      if (!(typeof maGui === 'string' && MAU_MA_GUI.test(maGui))) return", '      if (false) return', 1)], r'✗ C3 làm thẳng KHÔNG mã'),
  ('BV-TRA-MA-TRUOC-KIEM', [(R, '        const daLam = await daGhi(csdl, theo);', '        const daLam = null;', 1)], r'✗ C3 (gửi lại lệnh làm thẳng|gửi lại cùng ma_gui sau khi cài đặt)'),
  ('VS-KIEM-TRANG-THAI-TRUOC-TRA-MA', [(R, '        const daLam = await daGhi(csdl, theo);',
     '        const kv = await duLieu.kiemViec(csdl, loai, req.body, getNow()); if (kv.loi) return traLoi(res, kv.loi);\n        const daLam = await daGhi(csdl, theo);', 1)],
   r'✗ C3 (trừ đúng bằng số dư|huỷ gift làm thẳng rồi gửi lại)'),
  ('BV-KET-QUA-GON', [(R, "body: { success: true, yeu_cau: { id: r.yeu_cau.id, loai, trang_thai: r.yeu_cau.trang_thai } } };", 'body: { success: true, ...r } };', 1)],
   r'✗ C3 trả lời \+ kết quả lưu'),
  ('BV-LOI-LAM-THANG-KHONG-HUY', [(R, '          if (r.loi) return { huy: true, status: r.loi[0],', '          if (r.loi) return { status: r.loi[0],', 1)], r'✗ C3 lỗi trong giao dịch không lưu mã'),
  ('VS-THAN-CO-MAT-KHAU', [(R, '      const { mat_khau: _mk, ma_gui: maGui, ...than } = req.body;', '      const { ma_gui: maGui, ...than } = req.body;', 1)], r'✗ C3 gửi lại lệnh làm thẳng'),
  ('BV-DANG-CHO-DUYET', [(D, '  if (tuLam && await tx.queryOne(', '  if (false && await tx.queryOne(', 1)], r'✗ C3 quản lý làm thẳng khi khách đang có'),
  # ── duyệt: việc thật trong CÙNG giao dịch, kiểm lại dữ liệu lúc duyệt, người ghi sổ = người duyệt ──
  ('BV-LAM-VIEC-KHI-DUYET', [(D, '    const v = await lamViec(tx, k.y, ai.nguoi, ai.luc);', '    const v = {};', 1)], r'✗ C(2 chủ quán bấm Duyệt hai lần|4/C5)'),
  ('BV-SO-DU-DA-DOI', [(D, "    if (soDu !== d.so_du) return loi(409, 'SO_DU_DA_DOI'", "    if (false) return loi(409, 'SO_DU_DA_DOI'", 1)], r'✗ C2 số dư đổi'),
  ('VS-SO-DU-DA-DOI-MOT-CHIEU', [(D, "    if (soDu !== d.so_du) return loi(409, 'SO_DU_DA_DOI'", "    if (soDu < d.so_du) return loi(409, 'SO_DU_DA_DOI'", 1)], r'✗ C2 số dư đổi'),
  ('BV-CHINH-VI-KHONG-AM', [(W, 'soCot: Math.abs(soTien), khongAm: soTien < 0 });', 'soCot: Math.abs(soTien), khongAm: false });', 1)], r'✗ C2 lúc duyệt khả dụng không đủ'),
  ('VS-SO-VI-NGUOI-XIN', [(D, 'soTien: d.so_tien, lyDo: y.ly_do + kem, nguoi });', 'soTien: d.so_tien, lyDo: y.ly_do + kem, nguoi: y.nguoi_xin });', 1)],
   r'✗ C2 dòng sổ ví ghi NGƯỜI DUYỆT'),
  ('VS-GHI-CHU-THIEU-NGUOI-XIN', [(D, '  const kem = ` · xin: ${y.nguoi_xin}, yêu cầu #${y.id}`;', "  const kem = '';", 1)], r'✗ C2 (dòng sổ ví|chủ quán duyệt hai lần CÙNG LÚC → một 200; thẻ)'),
  ('BV-HANG-DA-DOI', [(D, '    if (k.han !== d.han) return', '    if (false) return', 1)], r'✗ C2 khách đã được cấp sau'),
  ('BV-HANG-KIEM-LAI', [(D, '    if (k.loi) return k;\n    if (k.han !== d.han)', '    if (false) return k;\n    if (k.han !== d.han)', 1)], r'✗ C2 (khách đã bị thu hồi|hạng thôi)'),
  ('BV-HUY-GIFT-LAM', [(D, "  if (y.loai === 'huy_gift') return G.huyThe(", "  if (y.loai === 'huy_gift') return {}; if (0) G.huyThe(", 1)],
   r'✗ C(2 chủ quán duyệt hai lần CÙNG LÚC → một 200; thẻ|3 cài ql: quản lý huỷ)'),
  ('VS-LOAI-LA-LAM-HUY-GIFT', [(D, "  if (y.loai === 'huy_gift') return G.huyThe(", '  return G.huyThe(', 1)], r'✗ C4 \(K4\) duyệt yêu cầu loại lạ'),
  ('VS-LOAI-LA-KIEM-HUY-GIFT', [(D, "  if (loai !== 'huy_gift') return loi(400, 'YEU_CAU_KHONG_HOP_LE'", "  if (false) return loi(400, 'YEU_CAU_KHONG_HOP_LE'", 1)], r'✗ C4 \(K4\) kiemViec gọi thẳng với loại lạ'),
  ('BV-XOA-TK-TU-CHOI', [(X, "WHERE khach_sdt = ? AND trang_thai = 'cho' AND loai IN ('chinh_vi', 'kim_cuong')`", "WHERE 0 AND khach_sdt = ? AND trang_thai = 'cho'`", 1)],
   r'✗ C2 khách xoá tài khoản'),
  # ── đường song song (K4): nhịp hỏi, để biết, cách làm cho nhân viên, hộp ──
  ('VS-TOM-TAT-CHI-GIFT', [(D, '  const duoc = loaiYc.filter((ma) => tinh.duocDuyet(vaiTro, cd[ma]));',
                            "  const duoc = loaiYc.filter((ma) => ma === 'in_gift' && tinh.duocDuyet(vaiTro, cd[ma]));", 1)], r'✗ C4 \(K4\) tom-tat'),
  ('BV-DE-BIET-LOAI-MOI', [(D, "  const biet = vaiTro === 'owner' ? loaiYc.filter((ma) => cd[ma].de_biet === 1) : [];",
                            "  const biet = vaiTro === 'owner' && cd.in_gift.de_biet === 1 ? ['in_gift'] : [];", 1)], r'✗ C4 \(K4\) chủ quán nhận "để biết"'),
  ('BV-CACH-LAM-NHAN-VIEN', [(D, 'de_biet: [], am, im, cach_lam: cachLam };', 'de_biet: [], am, im };', 1)], r'✗ C(3 cach_lam|4 nhân viên đọc tom-tat)'),
  ('VS-HOP-DOC-THE-MOI-LOAI', [(D, "y.loai === 'in_gift' || y.loai === 'huy_gift' ? await G.docTheXin", 'true ? await G.docTheXin', 1)], r'✗ C4 \(K4\) hộp'),
  # ── màn quầy (phần tĩnh — cổng GitHub không có Chromium) ──
  ('BV-API-XIN', [(API, "  xin: (loai, du) => api.post('/viec/yeu-cau', { loai, ...du }),", "  xin: (loai, du) => api.post('/viec/yeu-cau', du),", 1)], r'✗ T1'),
  ('VS-VI-NUT-CHI-QUYEN', [(VK, "{(hasPermission('adjust_balance') || cach === 'xin' || cach === 'mat_khau') && <button", "{hasPermission('adjust_balance') && <button", 1)], r'✗ T3'),
  ('BV-CAP-HANG-XIN', [(CH, "  const hien = coQuyen || cach === 'xin';", '  const hien = coQuyen;', 1)], r'✗ T4'),
  ('VS-GIFT-HUY-CHI-CHU', [(GK, "(laChu || cachHuy === 'xin' || cachHuy === 'mat_khau') && <button", 'laChu && <button', 1)], r'✗ T5'),
  ('BV-HOI-PIN-MAT-KHAU', [(HP, '      if (matKhau ? laLoiMatKhau(e) : laLoiPin(e)) {', '      if (laLoiPin(e)) {', 1)], r'✗ T6'),
  ('BV-HOP-MO-TA', [(HD, "            {y.loai === 'in_gift' ? <b>{y.the_lan_in > 0 ? 'In lại' : 'In'} phiếu gift card ••••{y.ma_cuoi}</b> : <b>{y.mo_ta}</b>}",
                     "            <b>{y.the_lan_in > 0 ? 'In lại' : 'In'} phiếu gift card ••••{y.ma_cuoi}</b>", 1)], r'✗ T7'),
  ('BV-CAI-DAT-KHOA', [(CD, 'disabled={!laChu || !!l.khoaAiDuyet}', 'disabled={!laChu}', 1)], r'✗ T8'),
  ('VS-CACHE-BO-NGUOI', [(XD, 'if (!docChung || docChung.tk !== tk || Date.now()', 'if (!docChung || Date.now()', 1)], r'✗ T2'),
  ('VS-VI-MAT-KHAU-DONG-HOP', [(VK, "    await xong(await lamBangMatKhau('chinh_vi', duVi(), matKhau), 'Đã điều chỉnh', so,",
     "    await lamBangMatKhau('chinh_vi', duVi(), matKhau); setCua(null); void ('Đã điều chỉnh', so,", 1)], r'✗ T11'),
  ('BV-GIFT-BAO-TRUNG', [(GK, '          baoXong(r.trung ? `Mã ${t.ma_the} đã huỷ từ lần bấm trước — không làm thêm` : `Đã huỷ mã ${t.ma_the}`);',
     '          baoXong(`Đã huỷ mã ${t.ma_the}`);', 1)], r'✗ T11'),
  ('VS-VIEC-NOI-KEU-GIFT', [(VN, "choMoi.map((id) => t.cho_loai?.[id] || 'in_gift')", "choMoi.map(() => 'in_gift')", 1)], r'✗ T9'),
  ('VS-VIEC-NOI-CHI-ID-DAU', [(VN, "choMoi.map((id) => t.cho_loai?.[id] || 'in_gift').find((l) => !t.im?.[l]);", "[t.cho_loai?.[choMoi[0]] || 'in_gift'].find((l) => !t.im?.[l]);", 1)], r'✗ T9'),
  ('BV-HOP-CANH-BAO-HOAN-TAY', [(HD, 'Tiền KHÔNG tự hoàn: duyệt xong thì hoàn tay cho khách và ghi Đối soát.', '', 1)], r'✗ T7'),
  ('BV-LAM-THANG-GHI-TIEN', [(API, "  lamThang: (loai, du) => api.ghiTien('/viec/yeu-cau',", "  lamThang: (loai, du) => api.post('/viec/yeu-cau',", 1)], r'✗ T10'),
  ('BV-VAN-TAY-MAT-KHAU', [(API, "(k === 'pin' || k === 'mat_khau' ? undefined : v)", "(k === 'pin' ? undefined : v)", 1)], r'✗ T10'),
]

BAI = 'thu_CANDUYET2.js'
TONG = r'\d+ đạt · \d+ hỏng'


def ban_sao(thay):
  """Chép server/ + client/src/ ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_canduyet2_')
  shutil.copytree(os.path.join(GOC, 'server'), os.path.join(tmp, 'server'), ignore=shutil.ignore_patterns('node_modules'))
  shutil.copytree(os.path.join(GOC, 'client', 'src'), os.path.join(tmp, 'client', 'src'))
  os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules'))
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


def chay_bai(tmp):
  r = subprocess.run(['node', os.path.join(GOC, 'cong_cu', BAI), '--may-chu', os.path.join(tmp, 'server'), '--src', os.path.join(tmp, 'client', 'src')],
                     cwd=GOC, capture_output=True, text=True, timeout=400)
  return r, re.sub(r'\x1b\[\d+m', '', (r.stdout or '') + (r.stderr or ''))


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
    m = re.search(r'(\d+) đạt · (\d+) hỏng', ra)
    hong = ' | '.join(l.strip()[:120] for l in ra.splitlines() if '✗' in l)
    return r.returncode == 0 and m is not None and m.group(2) == '0', (m.group(0) + (f' — {hong}' if hong else '') if m else ra[-200:])
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


if __name__ == '__main__':
  if '--help' in sys.argv or '-h' in sys.argv:
    print(__doc__); sys.exit(0)
  if '--liet-ke' in sys.argv:
    for d in DOT_BIEN: print(f'{d[0]:28} → {BAI} · mẫu {d[2]}')
    sys.exit(0)
  ten = [a for a in sys.argv[1:] if not a.startswith('--')]
  lam = [d for d in DOT_BIEN if not ten or d[0] in ten]
  if ten and len(lam) != len(set(ten)):
    print('✗ tên lạ: ' + ', '.join(sorted(set(ten) - {d[0] for d in lam}))); sys.exit(2)
  ok, tom = doi_chung()
  print(f'ĐỐI CHỨNG {BAI} (bản sao chưa đột biến): {"xanh" if ok else "ĐỎ"} — {tom}')
  if not ok:
    print('✗ đối chứng đỏ — kết quả đột biến vô nghĩa'); sys.exit(2)
  with ThreadPoolExecutor(max_workers=4) as ex:
    kq = list(ex.map(lambda d: chay(*d), lam))
  for t, tt, ly in kq: print(f'  {tt:5} {t:28} {ly}')
  bat = sum(1 for _, tt, _ in kq if tt == 'BẮT')
  print(f'\nĐỘT BIẾN CAN-DUYET-2: {bat}/{len(kq)} bị bắt')
  sys.exit(0 if bat == len(kq) else 1)
