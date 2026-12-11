#!/usr/bin/env python3
"""GIAO-VIEC-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/GIAO-VIEC-1/dot_bien.py [tên...]      (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/GIAO-VIEC-1/dot_bien.py --liet-ke      (chỉ in danh sách)

Khuôn viec/VIEC-DUYET-1/dot_bien.py: chép server/ + client/src/ ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink), thay chuỗi (mỗi chuỗi phải
khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy cong_cu/thu_GIAOVIEC1.js với `--may-chu <bản sao>/server --src <bản sao>/client/src`.
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG. Không đụng server/ và client/ thật.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
T, GV, R = 'server/viec/tinh.js', 'server/viec/giaoViec.js', 'server/viec/duong.js'
KV, BK, CG = 'server/kho/viec.js', 'server/routes/backup.js', 'client/src/pages/Viec/tinhGiao.js'
VN = 'client/src/components/ViecNoi.jsx'

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── G1 tờ giao ──
  ('BV-QUYEN-TAO', [(R, "router.post('/giao', QUAN_LY, async", "router.post('/giao', async", 1)], r'✗ G1 nhân viên bấm \(\+\)'),
  ('VS-HAN-MOT-GIO', [(T, '{ han_luc: congPhut(luc, 60), gio_han: null }', '{ han_luc: congPhut(luc, 59), gio_han: null }', 1)], r'✗ G1 "Trong 1 giờ"'),
  ('VS-AI-XEM-MAC-DINH', [(T, "const aiXem = b.ai_xem ?? 'ql';", "const aiXem = b.ai_xem ?? 'tat_ca';", 1)], r'✗ G1 chủ quán giao'),
  ('BV-NUT-THEM', [(CG, "(vaiTro) => vaiTro === 'owner' || vaiTro === 'manager';", '(vaiTro) => !!vaiTro;', 1)], r'✗ G1 quầy'),
  # ── G2 quyền xem ──
  ('VS-XEM-QL-LUON', [(T, "|| (v.ai_xem === 'ql' && ai.vaiTro === 'manager')", "|| ai.vaiTro === 'manager'", 1)], r'✗ G2 "Riêng người làm"'),
  ('BV-XEM-LOC', [(GV, '.filter((v) => tinh.xemDuoc(v, ai)).map(', '.map(', 1)], r'✗ G2 nhân viên A KHÔNG thấy'),
  ('BV-ANH-QUYEN', [(GV, "  if (!tinh.xemDuoc(v, ai)) return loi(403, 'KHONG_CO_QUYEN', 'Bạn không xem được việc này');\n", '', 1)], r'✗ G2 nhân viên A đọc ảnh'),
  ('BV-CA-NGAY', [(R, "&& req.query?.ca_ngay === getNow().slice(0, 10) ? req.query.ca", '? req.query.ca', 1)], r'✗ G2 ca chọn từ HÔM QUA'),
  ('BV-NHOM-QUA', [(CG, 'const qua = (v) => !v.xong_luc && !!v.qua_han;', 'const qua = (v) => false;', 1)], r'✗ G2 nhóm'),
  ('VS-NHOM-TU-TINH', [(CG, 'const qua = (v) => !v.xong_luc && !!v.qua_han;', "const qua = (v) => !v.xong_luc && !!v.han_luc && '2026-12-08T12:00:00' > v.han_luc;", 1)], r'✗ G2 nhóm'),
  ('VS-CA-CO-QL', [(T, "(vaiTro === 'staff' && (v.giao === 'sang'", "((vaiTro === 'staff' || vaiTro === 'manager') && (v.giao === 'sang'", 1)], r'✗ G4 việc Ca sáng "Riêng"'),
  ('VS-XEM-TAT-CA-BO', [(T, "|| (v.ai_xem === 'ql' && ai.vaiTro === 'manager') || v.ai_xem === 'tat_ca';", "|| (v.ai_xem === 'ql' && ai.vaiTro === 'manager');", 1)],
   r'✗ G2 "Cả quán" \+ giao một người'),
  ('BV-CO-QUA-HAN', [(GV, 'qua_han: tinh.quaHan(v, luc), ', '', 1)], r'✗ G2 danh sách máy chủ có cờ qua_han'),
  # ── G3 báo xong, kiểm lại ──
  ('BV-CAN-ANH', [(GV, 'if (Number(v.can_anh) === 1 && !anh)', 'if (false && !anh)', 1)], r'✗ G3 việc cần ảnh'),
  ('VS-XONG-NGUOI-XEM', [(GV, "if (!tinh.laNguoiLam(v, ai)) return loi(403, 'VIEC_KHONG_CUA_BAN'", "if (!tinh.xemDuoc(v, ai)) return loi(403, 'VIEC_KHONG_CUA_BAN'", 1)],
   r'✗ G3 người không phải người làm'),
  ('BV-ANH-THAT', [(R, "if (!kieu) return traLoi(res, [400, 'ANH_KHONG_HOP_LE'", "if (false) return traLoi(res, [400, 'ANH_KHONG_HOP_LE'", 1)], r'✗ G3 thân không phải ảnh thật'),
  ('BV-XONG-DUA-KIEM', [(GV, "  if (v.xong_luc) return loi(409, 'VIEC_DA_XONG', `${v.nguoi_xong} đã báo xong lúc ${v.xong_luc.slice(11, 16)}`);\n", '', 1)],
   r'✗ G3 báo xong lần hai'),
  ('BV-XONG-DUA-GHI', [(GV, 'WHERE id = ? AND xong_luc IS NULL`, [ai.nguoi, luc', 'WHERE id = ?`, [ai.nguoi, luc', 1)], r'✗ G3 đua: bản đọc cũ'),
  ('BV-KIEM-CHO', [(GV, "kiem_tt = CASE WHEN can_kiem = 1 AND ? = 0 THEN 'cho' ELSE NULL END", "kiem_tt = CASE WHEN ? = 2 THEN 'cho' ELSE NULL END", 1)], r'✗ G3 việc cần kiểm lại'),
  ('VS-CHU-TU-LAM-KET', [(GV, "const chuTuLam = ai.vaiTro === 'owner' && v.nguoi_giao === ai.nguoi;", 'const chuTuLam = false;', 1)], r'✗ G3 chủ quán tự làm'),
  ('VS-TU-LAM-MOI-NGUOI', [(GV, "const chuTuLam = ai.vaiTro === 'owner' && v.nguoi_giao === ai.nguoi;", 'const chuTuLam = v.nguoi_giao === ai.nguoi;', 1)], r'✗ G3 người giao tự làm'),
  ('VS-HOP-MOI-VIEC', [(GV, 'return ds.filter((v) => laNguoiKiem(v, ai)).map(', 'return ds.map(', 1)], r'✗ G3 vào hộp Cần duyệt'),
  ('BV-KIEM-QUYEN', [(GV, "if (!laNguoiKiem(v, ai)) return loi(403, 'KHONG_CO_QUYEN', 'Chỉ người giao hoặc chủ quán kiểm", "if (false) return loi(403, 'KHONG_CO_QUYEN', 'Chỉ người giao hoặc chủ quán kiểm", 1)],
   r'✗ G3 nhân viên / quản lý không phải người giao'),
  ('BV-TU-DUYET-KIEM', [(GV, "  if (v.nguoi_xong === ai.nguoi) return loi(403, 'TU_DUYET'", "  if (false) return loi(403, 'TU_DUYET'", 1)], r'✗ G3 người giao tự làm'),
  ('BV-TU-DUYET-DAT', [(GV, "AND kiem_tt = 'cho' AND nguoi_xong <> ?\", [ai.nguoi, luc, id, ai.nguoi])", "AND kiem_tt = 'cho' AND ? IS NOT NULL\", [ai.nguoi, luc, id, ai.nguoi])", 1)],
   r'✗ G3 tự duyệt qua bản đọc cũ'),
  ('BV-TU-DUYET-LAM-LAI', [(GV, "AND kiem_tt = 'cho' AND nguoi_xong <> ?`, [ai.nguoi, luc, lyDo", "AND kiem_tt = 'cho' AND ? IS NOT NULL`, [ai.nguoi, luc, lyDo", 1)],
   r'✗ G3 tự duyệt qua bản đọc cũ'),
  ('BV-KIEM-DUA-DAT', [(GV, "WHERE id = ? AND kiem_tt = 'cho' AND nguoi_xong <> ?\", [ai.nguoi, luc, id", "WHERE id = ? AND nguoi_xong <> ?\", [ai.nguoi, luc, id", 1)],
   r'✗ G3 đua kiểm'),
  ('BV-KIEM-DUA-LAM-LAI', [(GV, "WHERE id = ? AND kiem_tt = 'cho' AND nguoi_xong <> ?`, [ai.nguoi, luc, lyDo", "WHERE id = ? AND nguoi_xong <> ?`, [ai.nguoi, luc, lyDo", 1)],
   r'✗ G3 đua kiểm'),
  ('VS-CONLAM-MOT-LAN', [(GV, "(mau_id IS NULL OR ngay = ? OR kiem_tt = 'lam_lai')", "(ngay = ? OR kiem_tt = 'lam_lai')", 1)], r'✗ G3 việc MỘT LẦN giao hôm qua'),
  ('BV-DOCHIEN-CHO', [(GV, "OR xong_luc >= ? OR kiem_tt = 'cho') ORDER BY id DESC", 'OR xong_luc >= ?) ORDER BY id DESC', 1)], r'✗ G3 việc MỘT LẦN giao hôm qua'),
  ('BV-MOINGAY-BO', [(GV, '  await moiNgay(csdl, luc);\n  return { nhac:', '  return { nhac:', 1)], r'✗ G5 tóm tắt \(nhịp hỏi\)'),
  ('VS-LAM-LAI-AN', [(GV, "(mau_id IS NULL OR ngay = ? OR kiem_tt = 'lam_lai')", '(mau_id IS NULL OR ngay = ?)', 1)], r'✗ G3 Làm lại bản lặp HÔM QUA'),
  ('BV-LAM-LAI-LY-DO', [(R, 'if (!dat && (!lyDo ||', 'if (!dat && (false ||', 1)], r'✗ G3 Làm lại không lý do'),
  ('VS-LAM-LAI-GIU-ANH', [(GV, "  if (!dat) await tx.run('DELETE FROM kho_anh_viec WHERE viec_id = ?', [id]);\n", '', 1)], r'✗ G3 Làm lại → việc mở lại'),
  # ── K4 đường song song của Kho ──
  ('BV-KHO-XONG-LACH', [(KV, '  if (v.nguoi_giao) return loiViecGiao();\n', '', 1)], r'✗ K4 POST /kho/viec/:id/xong'),
  ('BV-KHO-MO-LAI', [(KV, '  if (v?.nguoi_giao) return loiViecGiao();\n', '', 1)], r'✗ K4 POST /kho/viec/:id/mo-lai'),
  ('BV-KHO-MAU-LO', [(KV, 'FROM kho_viec_mau WHERE nguoi_giao IS NULL ORDER BY thu_tu, id', 'FROM kho_viec_mau ORDER BY thu_tu, id', 1)], r'✗ K4 quản lý mở Mẫu'),
  ('BV-KHO-MAU-SUA', [(KV, "WHERE id = ? AND nguoi_giao IS NULL', [t.ten", "WHERE id = ?', [t.ten", 1)], r'✗ K4 sửa / xoá mẫu giao'),
  ('BV-KHO-MAU-XOA', [(KV, "'SELECT loai FROM kho_viec_mau WHERE id = ? AND nguoi_giao IS NULL', [id]", "'SELECT loai FROM kho_viec_mau WHERE id = ?', [id]", 1)], r'✗ K4 sửa / xoá mẫu giao'),
  ('BV-GIAO-DOC-KHO', [(GV, 'FROM kho_viec WHERE id = ? AND nguoi_giao IS NOT NULL`, [id]);', 'FROM kho_viec WHERE id = ?`, [id]);', 1)], r'✗ K4 /viec/giao/:id'),
  ('BV-KHO-DOC-VIEC', [(KV, 'WHERE ngay = ? AND nguoi_giao IS NULL ORDER BY mau_id', 'WHERE ngay = ? ORDER BY mau_id', 1)], r'✗ G3 "Việc của tôi"'),
  ('BV-KHO-SINH-CHAN', [(KV, 'AND mau_id IS NOT NULL AND nguoi_giao IS NULL)`', 'AND mau_id IS NOT NULL)`', 1)], r'✗ \[K5\] G5 bản lặp giao sinh trước'),
  # ── G4 nhắc ──
  ('VS-QUA-HAN-BANG', [(T, '=> !v.xong_luc && !!v.han_luc && luc > v.han_luc;', '=> !v.xong_luc && !!v.han_luc && luc >= v.han_luc;', 1)], r'✗ G4 đúng hạn'),
  ('BV-NHAC-PHUT', [(T, 'luc >= congPhut(v.han_luc, -phut)', 'luc >= congPhut(v.han_luc, -15)', 1)], r'✗ G4 số phút nhắc'),
  ('VS-NHAC-MAC-DINH', [(T, 'macDinh: { ai_duyet: \'ql\', de_biet: 0, het_han_phut: 15, im_ngoai_gio: 1 }', 'macDinh: { ai_duyet: \'ql\', de_biet: 0, het_han_phut: 30, im_ngoai_gio: 1 }', 1)],
   r'✗ G4 Cài đặt việc có loại'),
  ('VS-NHAC-NGUOI-KHAC', [(GV, "laNguoiKiem(v, ai) && tinh.quaHan(v, luc) ? 'qua'", "tinh.quaHan(v, luc) ? 'qua'", 1)], r'✗ G4 người khác'),
  ('VS-MAY-CHUNG-KEU', [(CG, '(mayChung, im) => !mayChung && !im;', '(mayChung, im) => !im;', 1)], r'✗ G4 máy dùng chung'),
  ('BV-NHAC-CUA', [(CG, 'tt.nguoi === nguoi ? tt.ds', 'true ? tt.ds', 1)], r'✗ G4 đổi người'),
  ('BV-NOI-IM', [(VN, 'if (!t.im?.giao_viec) {', 'if (true) {', 1)], r'✗ G4 ViecNoi thật: ngoài giờ'),
  ('BV-NOI-KIEM-DAI', [(VN, '        if (kiemMoi.length) setMoi((n) => n + kiemMoi.length);', '        ', 1)], r'✗ G4 ViecNoi thật: việc chờ kiểm mới'),
  ('VS-NOI-KIEM-KEU', [(VN, 'if (kiemMoi.length && coTieng(laMayChung(), !!t.im?.giao_viec))', 'if (kiemMoi.length)', 1)], r'✗ G4 ViecNoi thật: việc chờ kiểm mới'),
  ('VS-NOI-KEU-MAY-CHUNG', [(VN, 'if (nhacMoi.length && coTieng(laMayChung(), false))', 'if (nhacMoi.length)', 1)], r'✗ G4 ViecNoi thật: máy dùng chung'),
  ('BV-NOI-NHAC-NGUOI', [(VN, 'const dsNhac = nhacCua(nhac, nguoi);', 'const dsNhac = nhac?.ds || [];', 1)], r'✗ G4 ViecNoi thật: thẻ nhắc'),
  ('BV-DAI-NHAC', [(VN, '{nhac.length > 0 && (', '{false && (', 1)], r'✗ G4 dải nhắc'),
  ('VS-CUOI-CA-QUA-DEM', [(T, "gio_han: c.slice(0, 10) === ngay ? c.slice(11, 16) : '23:59'", 'gio_han: c.slice(11, 16)', 1)], r'✗ G1 "Cuối ca" đóng qua nửa đêm'),
  ('BV-NGUNG-LAP-QUYEN', [(GV, "if (!laNguoiKiem(v, ai)) return loi(403, 'KHONG_CO_QUYEN', 'Chỉ người giao hoặc chủ quán ngừng", "if (false) return loi(403, 'KHONG_CO_QUYEN', 'Chỉ người giao hoặc chủ quán ngừng", 1)],
   r'✗ G5 Ngừng lặp'),
  ('VS-NGUNG-LAP-CON', [(GV, 'duoc_ngung_lap: Number(v.con_lap) === 1 && laNguoiKiem(v, ai)', 'duoc_ngung_lap: v.mau_id != null && laNguoiKiem(v, ai)', 1)], r'✗ G5 Ngừng lặp'),
  # ── G5 dữ liệu ──
  ('VS-SINH-KHONG-MAU', [(GV, "SELECT ?, id, ten, giao, gio_han, CASE", "SELECT ?, NULL, ten, giao, gio_han, CASE", 1)], r'✗ G5 mở danh sách hai lần'),
  ('BV-THU-LAP', [(GV, 'nguoi_giao IS NOT NULL AND ${DUNG_THU}`', 'nguoi_giao IS NOT NULL AND (? IS NOT NULL)`', 1)], r'✗ G5 mẫu lặp thứ khác'),
  ('VS-DON-ANH-NHO-HON', [(GV, "'DELETE FROM kho_anh_viec WHERE luc <= ?'", "'DELETE FROM kho_anh_viec WHERE luc < ?'", 1)], r'✗ G5 ảnh: 30 ngày'),
  ('VS-DON-DONG-BANG', [(GV, 'WHERE nguoi_giao IS NOT NULL AND ngay < ?', 'WHERE nguoi_giao IS NOT NULL AND ngay <= ?', 1)], r'✗ G5 dòng việc giao'),
  ('BV-DON-DONG-KHO', [(GV, "'DELETE FROM kho_viec WHERE nguoi_giao IS NOT NULL AND ngay < ?'", "'DELETE FROM kho_viec WHERE ngay < ?'", 1)], r'✗ G5 dòng việc giao'),
  ('BV-SAO-LUU-ANH', [(BK, ", 'pos_anh_the_them', 'kho_anh_viec'];", ", 'pos_anh_the_them'];", 1)], r'✗ G5 sao lưu'),
]

BAI = 'thu_GIAOVIEC1.js'
TONG = r'\d+ đạt · \d+ hỏng'


def ban_sao(thay):
  """Chép server/ + client/src/ ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_giaoviec1_')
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
  print(f'\nĐỘT BIẾN GIAO-VIEC-1: {bat}/{len(kq)} bị bắt')
  sys.exit(0 if bat == len(kq) else 1)
