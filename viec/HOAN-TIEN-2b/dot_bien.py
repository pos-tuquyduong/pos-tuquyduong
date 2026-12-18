#!/usr/bin/env python3
"""HOAN-TIEN-2b — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/HOAN-TIEN-2b/dot_bien.py [tên...]           (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/HOAN-TIEN-2b/dot_bien.py --liet-ke          (chỉ in danh sách)
    python3 viec/HOAN-TIEN-2b/dot_bien.py --help

Khuôn viec/HOAN-TIEN-2/dot_bien.py: chép server/ + cong_cu/ + client/src (+ client/package.json) ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối
symlink), thay chuỗi (mỗi chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy bài thử TRONG bản sao (`node <tạm>/cong_cu/<bài>` — bài
đọc server/ và client/src cạnh nó). BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập / đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG.
Không đụng server/ thật, client/ thật, data/, Turso.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
VD, HD, HR = 'server/viec/duLieu.js', 'server/hoan/duLieu.js', 'server/hoan/duong.js'
HT, MG, AP = 'client/src/utils/hoanTien.js', 'client/src/utils/maGhi.js', 'client/src/utils/api.js'
HH, KH, BC = 'client/src/pages/Orders/HopHoan.jsx', 'client/src/components/KhoanHoan.jsx', 'client/src/components/BaoCaoHoan.jsx'
HDY, GV, SS = 'client/src/pages/Viec/HopDuyet.jsx', 'client/src/pages/Viec/GiaoViec.jsx', 'client/src/components/SoSach.jsx'
DS, RP, OR = 'client/src/components/DoiSoat.jsx', 'client/src/pages/Reports.jsx', 'client/src/pages/Orders.jsx'
S, C = 'thu_HOANTIEN2.js', 'thu_HOANTIEN2b.js'

PHIEU_IN = '  const { phieu } = await goi(id);\n  await inRa(htmlPhieuChi(phieu, tenQuan));'
TRUNG = "  if (viec === 'trung') { h.maGui(h.maMoi()); h.taiLai(); return h.vang(await h.cauDaGhi(null, `${XEM_DA_HOAN}. Hoàn THÊM thì bấm lần nữa.`)); }\n"
ANH = "const { thuNhoAnh, ANH_VIEC } = await import('../pages/Kho/anh');\n      const khoi = await thuNhoAnh(tep, ANH_VIEC);"

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗, bài)
DOT_BIEN = [
  # ── máy chủ: đường duyệt chung trả `hoan` (server/viec/duLieu.js) ──
  ('BV-DUYET-TRA-HOAN', [(VD, 'return r.loi ? r : { hoan: r.hoan };', 'return r.loi ? r : {};', 1)], r'✗ H39d ', S),
  ('VS-DUYET-HOAN-ID-YEU-CAU', [(VD, 'return r.loi ? r : { hoan: r.hoan };', 'return r.loi ? r : { hoan: { ...r.hoan, id: y.id } };', 1)], r'✗ H39d ', S),
  ('BV-DUYET-TRAI-HOAN', [(VD, ', ...(v.hoan ? { hoan: v.hoan } : {}) };', ' };', 1)], r'✗ H39d ', S),
  # ── máy chủ: cờ duoc_anh = CHÍNH vị từ duocAnh (server/hoan/duLieu.js docDon · duong.js truyền req.user) ──
  ('BV-DUOC-ANH', [(HD, ', duoc_anh: duocAnh(user, h) }))', ' }))', 1)], r'✗ H39e ', S),
  ('VS-DUOC-ANH-LUON', [(HD, 'duoc_anh: duocAnh(user, h)', 'duoc_anh: true', 1)], r'✗ H39e ', S),
  ('VS-DUOC-ANH-CHI-VAI-TRO', [(HD, 'duoc_anh: duocAnh(user, h)', 'duoc_anh: QUYEN_ANH.includes(user.role)', 1)], r'✗ H39e2 ', S),
  ('VS-DOC-DON-TEN', [(HR, 'duLieu.docDon(csdl, soId(req.params.id), req.user)', 'duLieu.docDon(csdl, soId(req.params.id), { username: req.user.username })', 1)],
   r'✗ H39e ', S),
  # ── màn: nút Hoàn tiền + dữ liệu gắn đúng đơn (utils/hoanTien.js · Orders.jsx · HopHoan.jsx) ──
  ('BV-NUT-HOAN-TRAN', [(HT, 'du?.id === orderId && du.tran > 0', 'du?.id === orderId', 1)], r'✗ B1 ', C),
  ('VS-NUT-HOAN-BO-ID', [(HT, 'du?.id === orderId && du.tran > 0', 'du?.tran > 0', 1)], r'✗ B1 ', C),
  ('BV-GAN-ID-DON', [(HT, '.then((r) => ({ ...r, id: orderId }))', '.then((r) => ({ ...r }))', 1)], r'✗ B1c ', C),
  ('BV-ORDERS-TAI-HOAN', [(OR, 'taiDuHoan(hoanApi.docDon, id)', 'Promise.resolve({ id: null })', 1)], r'✗ B1b ', C),
  ('BV-LY-DO-KHONG-HOAN', [(HH, 'if (!du?.khong_hoan || KHONG_NOI.includes(du.khong_hoan.code)) return null;', 'return null;', 1)], r'✗ B1d ', C),
  ('BV-LY-DO-CHUA-THU', [(HH, 'if (!du?.khong_hoan || KHONG_NOI.includes(du.khong_hoan.code)) return null;', 'if (!du?.khong_hoan) return null;', 1)], r'✗ B1f ', C),
  ('BV-DONG-TAI-LAI', [(OR, 'dong={dongHoan}', 'dong={() => setMoHoan(false)}', 1)], r'✗ B1e ', C),
  ('BV-XOA-SO-CU', [(OR, '    setDuHoan(null);   // HOAN-TIEN-2b', '    // HOAN-TIEN-2b', 1)], r'✗ B1e ', C),
  # ── màn: hộp hoàn ──
  ('BV-SO-TIEN-CHAM', [(HT, ".replace(/[.\\s]/g, '').replace(/đ$/i, '')", ".replace(/[\\s]/g, '').replace(/đ$/i, '')", 1)], r'✗ B2 ', C),
  ('VS-VAO-TK-LUON-HIEN', [(HH, '{du.cach.map((c) => (', "{['tien_mat', 'chuyen_khoan', 'vao_vi'].map((c) => (", 1)], r'✗ B3 ', C),
  ('BV-CK-BAT-BUOC', [(HT, "if (f.cach === 'chuyen_khoan' && !f.so_tk.trim()) return", 'if (false) return', 1)], r'✗ B4 ', C),
  ('VS-MAN-CHAN-TRAN', [(HT, "  if (!f.ly_do.trim()) return 'Ghi lý do hoàn';",
    "  if (docSoTien(f.so) > du.tran) return 'Quá số tối đa';\n  if (!f.ly_do.trim()) return 'Ghi lý do hoàn';", 1)], r'✗ B4 ', C),
  ('BV-PIN-CHU', [(HT, "  if (laChu && !f.pin) return 'Gõ PIN chủ quán';\n", '', 1)], r'✗ B6 ', C),
  ('VS-CHU-CHON-NGUOI', [(HT, '...(laChu ? { pin: f.pin } : { nguoi_duyet: f.nguoi_duyet })', '...{ pin: f.pin, nguoi_duyet: f.nguoi_duyet }', 1)], r'✗ B7 ', C),
  ('VS-MA-GUI-MOI-LAN', [(HT, 'ma_gui: f.ma_gui,', 'ma_gui: String(Math.random()),', 1)], r'✗ B7b? ', C),
  ('BV-KHOA-GUI-THUAN', [(HT, '    if (dang) return { boQua: true };\n', '', 1)], r'✗ B7b ', C),
  ('VS-GUI-BO-QUA-LUOT', [(HT, 'export const taoGui = (goi) => motLuot((f, orderId, laChu) => goi(thanXin(f, orderId, laChu)));',
    'export const taoGui = (goi) => async (f, orderId, laChu) => { try { return { kq: await goi(thanXin(f, orderId, laChu)) }; } catch (loi) { return { loi }; } };', 1)], r'✗ B7b ', C),
  ('VS-NUT-KHOAN-KHONG-KHOA', [(KH, '    if (!(await luot(viec, ...a)).boQua) setDang(false);', '    await viec(...a); setDang(false);', 1)], r'✗ B11b ', C),
  ('BV-THOI-KHOA', [(HH, 'disabled={dang} onClick={dong}>Thôi', 'onClick={dong}>Thôi', 1)], r'✗ B8b ', C),
  ('BV-MA-TREO-GIU', [(HT, '    sau: (id, ma, loi, cu) => { if (boMaGhi(loi, cu)) dat(id, null); },', '    sau: (id) => dat(id, null),', 1)], r'✗ B7e ', C),
  ('VS-MA-TREO-4XX-BO', [(MG, '(!daTreo && loi.status >= 400 && loi.status < 500)', '(loi.status >= 400 && loi.status < 500)', 1)], r'✗ B7[ei] ', C),
  ('VS-MA-TREO-5XX-BO', [(MG, 'loi.status >= 400 && loi.status < 500)', 'loi.status >= 400)', 1)], r'✗ B7[ei] ', C),
  # ── vòng sửa 4: MỘT luật mã (maGhi.js) — ghiTien và hộp hoàn cùng gọi ──
  ('VS-GHITIEN-LUAT-RIENG', [(AP, 'dat(boMaGhi(err, cu?.chuaRo) ? null : { ma, chuaRo: true });',
    "dat(err.code === 'KHOA_GUI_DA_DUNG' || (!cu?.chuaRo && err.status >= 400 && err.status < 500) ? null : { ma, chuaRo: true });", 1)], r'✗ B7i ', C),
  ('VS-TREO-LUAT-RIENG', [(HT, 'if (boMaGhi(loi, cu)) dat(id, null);',
    "if (!loi || loi.code === 'KHOA_GUI_DA_DUNG' || (!cu && loi.status >= 400 && loi.status < 500)) dat(id, null);", 1)], r'✗ B7i ', C),
  ('VS-TREO-SAU-KHI-GUI', [(HT, 'const cu = kho.doc()[k + id]?.ma === ma; dat(id, ma); return cu;', 'return kho.doc()[k + id]?.ma === ma;', 1)], r'✗ B7e ', C),
  ('BV-TRUNG-BAO-XONG', [(HT, "r.kq?.trung ? 'trung' : 'xong'", "'xong'", 1)], r'✗ B7g ', C),
  ('BV-HOP-LAY-MA-TREO', [(HH, 'formMoi(du, () => maTreo.lay(order.id, hoanApi.maMoi))', 'formMoi(du, hoanApi.maMoi)', 1)], r'✗ B7f ', C),
  ('BV-HOP-GHI-MA-TREO', [(HT, '  h.maTreo.sau(order.id, f.ma_gui, r.loi, cu);\n', '', 1)], r'✗ B7h ', C),
  ('VS-HOP-TREO-SAU-GUI', [(HT, '  const cu = h.maTreo.truoc(order.id, f.ma_gui);\n  const r = await h.gui(f, order.id, laChu);',
    '  const r = await h.gui(f, order.id, laChu);\n  const cu = h.maTreo.truoc(order.id, f.ma_gui);', 1)], r'✗ B7h ', C),
  ('VS-TREO-BO-NHO', [(HH, 'const maTreo = soMaTreo(khoMaGhi);', 'const maTreo = soMaTreo((() => { let m = {}; return { doc: () => m, luu: (x) => { m = x; } }; })());', 1)], r'✗ B7f ', C),
  ('BV-HOP-TRUNG-MA-MOI', [(HT, ' h.maGui(h.maMoi());', '', 1)], r'✗ B7h ', C),
  # ── vòng sửa 4: trình tự bấm gửi = hàm thuần bamGui (đưa ĐÚNG lỗi lần 3 trở lại kiểu DỜI DÒNG) · lời chỉ chỗ xem · đọc lại sau trung ──
  ('BV-TRUNG-SAU-XONG', [(HT, TRUNG, '', 1), (HT, '  h.xong();\n}', '  h.xong();\n' + TRUNG + '}', 1)], r'✗ B7h ', C),
  ('BV-TRUNG-TAI-LAI', [(HT, ' h.taiLai();', '', 1)], r'✗ B7h ', C),
  ('VS-TRUNG-CHEP-CAU', [(HT, 'return h.vang(await h.cauDaGhi(null, `${XEM_DA_HOAN}. Hoàn THÊM thì bấm lần nữa.`));',
    "return h.vang('Lệnh này ĐÃ ghi từ lần bấm trước — không ghi thêm. ' + XEM_DA_HOAN + '. Hoàn THÊM thì bấm lần nữa.');", 1)], r'✗ B7h ', C),
  ('VS-CAU-CAN-DUYET', [(HT, "'Xem mục \"Đã hoàn\" của đơn — yêu cầu chưa duyệt chỉ người duyệt được chọn và chủ quán thấy (Việc › Cần duyệt)'",
    "'Xem mục \"Đã hoàn\" (yêu cầu chờ duyệt ở Việc › Cần duyệt)'", 1)], r'✗ B7g ', C),
  ('BV-HOP-TAI-LAI-NOI', [(HH, 'dong, xong, taiLai, dang', 'dong, xong, taiLai: () => {}, dang', 1)], r'✗ B7f ', C),
  ('BV-ORDERS-TAI-LAI', [(OR, ' taiLai={() => taiHoan(selectedOrder.id)}', '', 1)], r'✗ B7f ', C),
  ('BV-HOP-GIU-KHI-HET', [(OR, '{moHoan && selectedOrder && duHoan?.id === selectedOrder.id && (', '{moHoan && selectedOrder && coNutHoan(duHoan, selectedOrder.id) && (', 1)],
   r'✗ B7f ', C),
  ('BV-NEN-KHOA', [(HH, 'onClick={dang ? undefined : dong}>{children}', 'onClick={dong}>{children}', 1)], r'✗ B8c ', C),
  ('BV-KHOA-DANG-GUI', [(HH, 'disabled={dang || !!thieu || khongAi}', 'disabled={!!thieu || khongAi}', 1)], r'✗ B8 ', C),
  ('BV-KHONG-AI-DUYET', [(HH, 'disabled={dang || !!thieu || khongAi}', 'disabled={dang || !!thieu}', 1)], r'✗ B5b ', C),
  # ── màn: thẻ Cần duyệt (HopDuyet.jsx) ──
  ('BV-TK-CHI-KHI-CO', [(HDY, '{tk && <div>Số TK khách:', '{<div>Số TK khách:', 1)], r'✗ B9 ', C),
  ('BV-DUYET-NUT-KHOAN', [(HDY, '      if (y.loai === HOAN && r.hoan) daHoan(r.hoan);\n', '', 1)], r'✗ B9b ', C),
  # ── màn: khoản đã hoàn · phiếu chi · ảnh (KhoanHoan.jsx · hoanTien.js · GiaoViec.jsx) ──
  ('VS-TK-DONG-KHOAN', [(KH, '· duyệt: ${h.nguoi}`}', "· duyệt: ${h.nguoi}${h.tai_khoan ? ' · ' + h.tai_khoan : ''}`}", 1)], r'✗ B10 ', C),
  ('BV-NUT-PHIEU-CHI', [(KH, "if (h.cach === 'tien_mat') return <button", 'if (false) return <button', 1)], r'✗ B11 ', C),
  ('BV-DUOC-ANH-MAN', [(KH, "if (h.cach !== 'chuyen_khoan' || !h.duoc_anh) return null;", "if (h.cach !== 'chuyen_khoan') return null;", 1)], r'✗ B11 ', C),
  ('BV-PHIEU-IN-LAI', [(HT, '${p.in_lai ? `<p class="il">', '${false ? `<p class="il">', 1)], r'✗ B12 ', C),
  ('BV-PHIEU-THOAT', [(HT, '<b>${thoat(gt)}</b>', '<b>${gt}</b>', 1)], r'✗ B12c ', C),
  ('VS-IN-KHONG-HOI-MAY-CHU', [(HT, PHIEU_IN, '  await inRa(htmlPhieuChi({ id, lan_in: 1 }, tenQuan));\n  const { phieu } = await goi(id);', 1)], r'✗ B12b ', C),
  ('VS-ANH-KHUON-MON', [(KH, ANH, ANH.replace('ANH_VIEC', 'ANH_MON'), 1)], r'✗ B15 ', C),
  ('BV-XEM-ANH-LAY', [(GV, 'lay(id).then((r) => setAnh(r.anh))', 'viecApi.anhGiao(id).then((r) => setAnh(r.anh))', 1)], r'✗ B15c ', C),
  # ── màn: Sổ sách · Đối soát · Báo cáo ──
  ('BV-SO-SACH-HOAN', [(SS, '        <Dong ten="Hoàn trả (theo ngày hoàn)" so={\'−\' + vnd(kq.ban_hang.hoan_tra)} />', '', 1)], r'✗ B13 ', C),
  ('BV-DOI-SOAT-AN-KHI-RONG', [(BC, 'if (!(h?.so_khoan > 0)) return null;', 'if (!h) return null;', 1)], r'✗ B14 ', C),
  ('BV-DOI-SOAT-HOAN', [(DS, '          <DongHoanTien h={t?.hoan_tien} />', '', 1)], r'✗ B17 ', C),
  ('BV-BAO-CAO-HOAN', [(RP, '                <TheHoanTra report={report} />', '', 1)], r'✗ B17 ', C),
  ('VS-BAO-CAO-THUAN-TU-TINH', [(BC, '{tien(report.doanh_thu_thuan)}', '{tien(report.order_stats.total_revenue)}', 1)], r'✗ B16 ', C),
]


def ban_sao(thay):
  """Chép server/ + cong_cu/ + client/src + client/package.json ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_hoantien2b_')
  for d in ('server', 'cong_cu', os.path.join('client', 'src')):
    shutil.copytree(os.path.join(GOC, d), os.path.join(tmp, d), ignore=shutil.ignore_patterns('node_modules'))
  shutil.copy(os.path.join(GOC, 'client', 'package.json'), os.path.join(tmp, 'client', 'package.json'))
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
