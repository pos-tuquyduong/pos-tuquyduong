#!/usr/bin/env python3
"""VIEC-DUYET-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/VIEC-DUYET-1/dot_bien.py [tên...]      (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/VIEC-DUYET-1/dot_bien.py --liet-ke      (chỉ in danh sách)
    python3 viec/VIEC-DUYET-1/dot_bien.py --help

Khuôn viec/QUA-TANG-1/dot_bien.py: chép server/ + client/src/ ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink), thay chuỗi (mỗi chuỗi phải
khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy cong_cu/thu_VIECDUYET1.js với `--may-chu <bản sao>/server --src <bản sao>/client/src`.
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG. Không đụng server/ và client/ thật.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
D, T, R = 'server/viec/duLieu.js', 'server/viec/tinh.js', 'server/viec/duong.js'
H, KD, NC = 'server/utils/hangDoiIn.js', 'server/kho/duong.js', 'server/nang_cap/067_viec_duyet.js'
RG, AM = 'server/routes/gift-card.js', 'server/utils/amThanh.js'
VT, M = 'client/src/pages/TramIn/VeTrang.jsx', 'client/src/pages/QuanLy/menu.js'
KX = 'client/src/pages/Kho/XemPhieu.jsx'
ACQ_NGUOI = ("  const duoc = viecTinh.duocDuyet(req.user.role, req.user.role === 'manager' ? (await viecDuLieu.docCaiDat(tx)).phieu_kho : null);   // chỉ quản lý mới phụ thuộc Cài đặt việc\n"
             "  return { nguoi: req.user.username, vaiTro: req.user.role === 'manager' && !duoc ? null : req.user.role, quanLy: duoc, maGui: maGuiCua(req), luc };")
KIEM_TX = "  const k = await kiemDuyet(tx, ai);\n  if (k.loi) return k;\n  const l = await chot(tx, ai, \"trang_thai = 'duyet'\");"
BO_KIEM_TX = "  const k = { y: await docYeuCau(tx, ai.id, ai.luc) };\n  const l = await chot(tx, ai, \"trang_thai = 'duyet'\");"

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── duyệt: ai bấm trước thắng (câu chốt có điều kiện + changes), người xin không tự duyệt, quyền theo cài đặt ──
  ('VS-DUYET-BO-DIEU-KIEN-CHO', [(D, KIEM_TX, BO_KIEM_TX, 1), (D, "WHERE id = ? AND trang_thai = 'cho' AND het_han > ?", 'WHERE id = ? AND het_han > ?', 1)],
   r'✗ A4 (bấm duyệt lần nữa|hai lượt duyệt CÙNG LÚC|duyệt đua)'),
  ('BV-DUYET-KHONG-KIEM-CHANGES', [(D, KIEM_TX, BO_KIEM_TX, 1), (D, 'return u.changes === 1 ? null :', 'return u.changes >= 0 ? null :', 1)],
   r'✗ A4 (bấm duyệt lần nữa|hai lượt duyệt CÙNG LÚC|duyệt đua)'),
  ('VS-QUYEN-QL-DUYET-CHU', [(T, "(vaiTro === 'manager' && cd?.ai_duyet === 'ql')", "(vaiTro === 'manager')", 1)], r'✗ A(4 quản lý duyệt loại|7 loại) "Chỉ chủ quán"'),
  ('BV-TU-DUYET', [(D, '  if (y.nguoi_xin === nguoi) return loi(403,', '  if (false) return loi(403,', 1), (D, 'AND nguoi_xin <> ?`,\n', 'AND ? IS NOT NULL`,\n', 1)],
   r'✗ A4 người xin tự duyệt'),
  ('BV-PIN-DUYET', [(R, '    const sai = await xacNhan(req);', '    const sai = null;', 1)], r'✗ A(4 quản lý gõ sai mật khẩu|8 quản lý sai mật khẩu|8 chủ quán sai PIN)'),
  ('VS-NHAN-VIEN-DUYET', [(R, "router.get('/hop', QUAN_LY, doc(", "router.get('/hop', doc(", 1)], r'✗ A2 nhân viên mở hộp'),
  ('VS-DUYET-BO-LUAT-THE', [(D, '  if (kq.loi) return kq;\n  const lan = Number(kq[0].lan_in);', '  if (kq.loi) return { yeu_cau: null };\n  const lan = Number(kq[0].lan_in);', 1)],
   r'✗ A3 thẻ bị nhập lúc yêu cầu đang chờ'),
  ('VS-TRA-MA-DAY-DU', [(D, '  return { yeu_cau: choMan(await docYeuCau(tx, ai.id, ai.luc), ai.luc) };\n}\n\nasync function tuChoi',
                         '  return { yeu_cau: choMan(await docYeuCau(tx, ai.id, ai.luc), ai.luc), the: t };\n}\n\nasync function tuChoi', 1)], r'✗ A8 phản hồi duyệt'),
  # ── xin: một thẻ một yêu cầu chờ, luật thẻ, 4 ký tự cuối, số phút cài đặt ──
  ('BV-UNIQUE-CHO', [(NC, 'CREATE UNIQUE INDEX IF NOT EXISTS ux_yeu_cau_cho', 'CREATE INDEX IF NOT EXISTS ux_yeu_cau_cho', 1)],
   r'✗ A3 (bấm xin lần 2|hai người xin CÙNG LÚC)'),
  ('BV-XIN-THE-HONG', [(D, "  if (t.trang_thai !== 'chua_nhap') return loi(409, 'GIFT_KHONG_IN_DUOC'", "  if (false) return loi(409, 'GIFT_KHONG_IN_DUOC'", 1)],
   r'✗ A3 thẻ đã nhập / đã huỷ'),
  ('VS-MA-CUOI', [(D, 't.ma.slice(-4), ld.ly_do_ma', 't.ma, ld.ly_do_ma', 1)], r'✗ A(3 nhân viên xin in lại|8 bảng yêu cầu)'),
  ('BV-HET-HAN-CAI-DAT', [(D, 'tinh.congPhut(luc, phut)', 'tinh.congPhut(luc, 30)', 1)], r'✗ A3 số phút ở Cài đặt việc'),
  ('VS-HET-HAN-LON-HON', [(T, 'const conHan = (hetHan, luc) => hetHan > luc;', 'const conHan = (hetHan, luc) => hetHan >= luc;', 1),
                          (D, "WHEN trang_thai = 'cho' AND het_han <= ? THEN", "WHEN trang_thai = 'cho' AND het_han < ? THEN", 1),
                          (D, "AND trang_thai = 'cho' AND het_han > ? AND nguoi_xin <> ?`", "AND trang_thai = 'cho' AND het_han >= ? AND nguoi_xin <> ?`", 1)],
   r'✗ A3 (mốc|quá hạn)'),
  # ── để biết / im lặng / âm thanh ──
  ('VS-DE-BIET-LUON', [(D, "vaiTro === 'owner' && cd.in_gift.de_biet === 1", "vaiTro === 'owner'", 1)], r'✗ A4 tắt "để biết"'),
  ('BV-IM-LANG', [(T, 'Number(cd?.im_ngoai_gio) === 1 && !dangMo', '!dangMo', 1)], r'✗ A7 im lặng ngoài giờ'),
  ('BV-AM-DUYET-GIFT', [(AM, ", tiengMacDinh: 'chuong' }", ' }', 1)], r'✗ A4 âm thanh'),
  # ── phiếu kho theo Cài đặt việc ──
  ('BV-KHO-CAI-DAT-CHU', [(KD, "router.post('/phieu/:id/duyet', QUAN_LY, theoCaiDatViec,", "router.post('/phieu/:id/duyet', QUAN_LY,", 1)],
   r'✗ A4 phiếu kho "Chỉ chủ quán"'),
  # ── trạm in: lệnh gift chỉ đi đường duyệt ──
  ('BV-INLAI-GIFT-TRAM', [(H, "  if (l.loai === 'gift') return { loi: [409, 'CAN_XIN_LAI',", "  if (false) return { loi: [409, 'CAN_XIN_LAI',", 1)], r'✗ A3 In lại lệnh gift'),
  ('VS-QUAY-GUI-GIFT', [(H, 'chon.some((l) => !LOAI.includes(l))', 'chon.some((l) => !LOAI_TRAM.includes(l))', 1)], r'✗ A3 quầy gửi in loại gift'),
  ('BV-INTAY-GIFT', [(H, "WHERE order_id = ? AND trang_thai IN ('cho', 'loi') AND ${KHONG_GIFT}", "WHERE order_id = ? AND trang_thai IN ('cho', 'loi')", 1)],
   r'✗ A3 "In bằng máy này"'),
  ('BV-DANH-SACH-GIFT', [(H, "WHERE l.trang_thai IN ('cho', 'dang_in', 'loi') AND l.${KHONG_GIFT} ORDER BY", "WHERE l.trang_thai IN ('cho', 'dang_in', 'loi') ORDER BY", 1)],
   r'✗ A(3 màn Trạm in|8 bảng yêu cầu)'),
  ('VS-LAN-IN-TRAM', [(H, 'gift: { ...gift, lan_in: lan }', 'gift', 1)], r'✗ A3 tờ vẽ từ du_lieu'),
  ('BV-VE-GIFT', [(VT, "  if (lenh.loai === 'gift') {", '  if (false) {', 1)], r'✗ A3 trang vẽ của trạm'),
  # ── sổ in: chủ quán in thẳng (Q6) ──
  ('BV-SO-IN-THANG', [(RG, 'if (!r.loi && coPin && !csdl.layNangCapHong()) await V.ghiInThang', 'if (false) await V.ghiInThang', 1)], r'✗ \[K5\] chủ quán đứng ở quầy'),
  # ── menu ──
  # ── soát 1: một thẻ một lượt in đang chờ máy; dòng mới nhất quyết định thẻ báo gì; lệnh lỗi hiện ở hộp; phiếu kho có "chờ bao lâu" ──
  ('BV-DANG-CHO-IN', [(D, "  if (await conLenhCho(tx, theId)) return loi(409, 'DANG_CHO_IN',", "  if (false) return loi(409, 'DANG_CHO_IN',", 1)],
   r'✗ A3 \(soát 1\) thẻ đang có lệnh in chờ máy'),
  ('VS-DANG-CHO-IN-CA-LOI', [(D, "l.trang_thai IN ('cho', 'dang_in') LIMIT 1", "l.trang_thai IN ('cho', 'dang_in', 'loi') LIMIT 1", 1)],
   r'✗ \[K5\] \(soát 1\) lệnh lỗi → xin lại'),
  ('VS-CHO-THE-KHONG-XOA', [(D, "? { id: Number(y.id), trang_thai: y.trang_thai, lenh: lenhCua(y.lenh_tt) } : null;", "? { id: Number(y.id), trang_thai: y.trang_thai, lenh: lenhCua(y.lenh_tt) } : m.yeu_cau;", 1)],
   r'✗ A3 \(soát 1\) yêu cầu MỚI NHẤT bị từ chối'),
  ('BV-LENH-DA-XU-LY', [(D, "({ ...choMan(y, luc), lenh: lenhCua(tt) })", "({ ...choMan(y, luc) })", 1)],
   r'✗ A3 \(soát 1\) ("Đã xử lý hôm nay"|lệnh gift báo lỗi)'),
  ('BV-CHO-PHUT-KHO', [(D, "({ ...p, cho_phut: tinh.choPhut(p.tao_luc, luc), duoc_duyet:", "({ ...p, duoc_duyet:", 1)], r'✗ A2 \(soát 1\)'),
  # ── soát 2: chủ quán in thẳng đóng lệnh gift chờ / lỗi; lệnh bỏ không báo lỗi; lệnh lỗi hôm trước vẫn ở hộp; nút Duyệt Kho theo Cài đặt việc ──
  ('BV-IN-THANG-BO-LENH', [(D, "    await tx.run(`UPDATE pos_lenh_in SET trang_thai = 'bo', ma_loi = 'CHU_IN_THANG'", "    if (false) await tx.run(`UPDATE pos_lenh_in SET trang_thai = 'bo', ma_loi = 'CHU_IN_THANG'", 1)],
   r'✗ A3 \(soát 2\) chủ quán in thẳng'),
  ('VS-IN-THANG-CHI-LOI', [(D, "AND to_so = ? AND trang_thai IN ('cho', 'loi')`", "AND to_so = ? AND trang_thai IN ('loi')`", 1)], r'✗ A3 \(soát 2\) chủ quán in thẳng'),
  ('VS-BO-LA-LOI', [(D, "in_tay: 'da_in' }[tt] || null);", "in_tay: 'da_in', bo: 'loi' }[tt] || null);", 1)], r'✗ A3 \(soát 2\) lệnh đã bỏ'),
  ('BV-LENH-LOI-HOM-TRUOC', [(D, "AND (xu_ly_luc >= ? OR lenh_in_id IN (", "AND (xu_ly_luc >= ? OR 0 AND lenh_in_id IN (", 1)], r'✗ A3 \(soát 2\) lệnh gift lỗi của lượt duyệt hôm qua'),
  ('BV-KHO-DUYET-DUOC', [(KX, "'cho_duyet' && quanLy && duyetDuoc && p.nguoi_tao", "'cho_duyet' && quanLy && p.nguoi_tao", 1)], r'✗ A4 \(soát 2\) Kho'),
  # ── soát 3: mỗi vế của câu bỏ lệnh khi in thẳng (loai · to_so · trang_thai); lệnh lỗi chỉ hiện khi thẻ còn in được ──
  ('VS-IN-THANG-CHI-CHO', [(D, "AND to_so = ? AND trang_thai IN ('cho', 'loi')`", "AND to_so = ? AND trang_thai IN ('cho')`", 1)], r'✗ A3 \(soát 3\) in thẳng thẻ C1'),
  ('VS-IN-THANG-MOI-THE', [(D, "WHERE loai = 'gift' AND to_so = ? AND trang_thai IN", "WHERE loai = 'gift' AND ? IS NOT NULL AND trang_thai IN", 1)], r'✗ A3 \(soát 3\) in thẳng thẻ C1'),
  ('VS-IN-THANG-MOI-LOAI', [(D, "WHERE loai = 'gift' AND to_so = ? AND trang_thai IN", "WHERE to_so = ? AND trang_thai IN", 1)], r'✗ A3 \(soát 3\) in thẳng thẻ C1'),
  ('BV-LOI-CHI-THE-IN-DUOC', [(D, " AND (${G.sqlTrangThai}) = 'chua_nhap'))", "))", 1)], r'✗ A3 \(soát 3\) thẻ đã huỷ'),
  # ── A-CQ: phiếu kho của quản lý lúc tạo theo Cài đặt việc (server/kho/duong.js nguoiCua — MỘT vị từ với nút Duyệt / hộp) ──
  ('BV-ACQ-QL-TU-DUYET', [(KD, ACQ_NGUOI, "  return { nguoi: req.user.username, vaiTro: req.user.role, quanLy: VAI_QUAN_LY.includes(req.user.role), maGui: maGuiCua(req), luc };", 1)],
   r'✗ A-CQ "Chỉ chủ quán": quản lý tạo phiếu (PHÁT SINH|ĐẶT HÀNG)'),
  ('VS-ACQ-GIU-VAI-TRO', [(KD, "vaiTro: req.user.role === 'manager' && !duoc ? null : req.user.role,", 'vaiTro: req.user.role,', 1)],
   r'✗ A-CQ "Chỉ chủ quán": quản lý tạo phiếu (PHÁT SINH|ĐẶT HÀNG)'),
  ('VS-ACQ-CHU-QUAN-BI-CHO', [(KD, "viecTinh.duocDuyet(req.user.role, req.user.role === 'manager' ? (await viecDuLieu.docCaiDat(tx)).phieu_kho : null);   // chỉ quản lý mới phụ thuộc Cài đặt việc\n  return", "(await viecDuLieu.docCaiDat(tx)).phieu_kho.ai_duyet === 'ql';\n  return", 1),
                              (KD, "req.user.role === 'manager' && !duoc ? null", '!duoc ? null', 1)], r'✗ \[K5\] "Chỉ chủ quán": chủ quán tạo phiếu'),
  ('VS-ACQ-NV-QUYEN-BI-CHAN', [(KD, "req.user.role === 'manager' && !duoc ? null", "req.user.role !== 'owner' && !duoc ? null", 1)], r'✗ \[K5\] "Chỉ chủ quán": nhân viên CÓ quyền'),
  ('VS-ACQ-QL-LUON-CHO', [(KD, "req.user.role === 'manager' && !duoc ? null", "req.user.role === 'manager' ? null", 1)], r'✗ \[K5\] "Quản lý hoặc chủ quán": quản lý tạo phiếu ĐH trong hạn mức'),
  ('VS-ACQ-MAC-DINH-CHU', [(T, "phieu_kho: { ten: 'Phiếu kho chờ duyệt', am: 'duyet_kho', macDinh: { ai_duyet: 'ql',", "phieu_kho: { ten: 'Phiếu kho chờ duyệt', am: 'duyet_kho', macDinh: { ai_duyet: 'chu',", 1)],
   r'✗ \[K5\] MẶC ĐỊNH'),
  ('BV-ACQ-SUA-BO-AWAIT', [(KD, "...(await nguoiCua(req, tx, luc)), maGui: null,", "...nguoiCua(req, tx, luc), maGui: null,", 1)],
   r'✗ \[K5\] "Chỉ chủ quán": chủ quán SỬA phiếu phát sinh'),
  ('BV-ACQ-XEM-PHIEU-DONG', [(KX, "quanLy && !duyetDuoc && <span className=\"kho-thieu\">Chờ chủ quán duyệt", "quanLy && false && <span className=\"kho-thieu\">Chờ chủ quán duyệt", 1)],
   r'✗ \[A-CQ\] Màn xem phiếu'),
  ('BV-MENU-VIEC', [(M, "{ to: '/viec', ten: 'Việc' },", '', 1)], r'✗ A1 máy tính'),
]

BAI = 'thu_VIECDUYET1.js'
TONG = r'\d+ đạt · \d+ hỏng'


def ban_sao(thay):
  """Chép server/ + client/src/ ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_viecduyet1_')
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
  print(f'\nĐỘT BIẾN VIEC-DUYET-1: {bat}/{len(kq)} bị bắt')
  sys.exit(0 if bat == len(kq) else 1)
