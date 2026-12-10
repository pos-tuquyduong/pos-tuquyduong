#!/usr/bin/env python3
"""HUY-LIEN-2 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/HUY-LIEN-2/dot_bien.py [tên...]            (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/HUY-LIEN-2/dot_bien.py --liet-ke            (chỉ in danh sách)
    python3 viec/HUY-LIEN-2/dot_bien.py --cay-goc <sha>      (bằng chứng ĐỎ như cổng A11: cả cây commit sha + các bài thử của HEAD)

Khuôn viec/WALLET-2/dot_bien.py: chép server/ + client/src/ ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink), thay chuỗi (mỗi
chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy `node cong_cu/thu_HUYLIEN2.js --may-chu <bản sao>/server` (phần màn đọc
<bản sao>/client/src). BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG.
Không đụng server/ hay client/ thật.
"""
import io, os, re, shutil, subprocess, sys, tarfile, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
G, O, DQ = 'server/utils/giaoHang.js', 'server/routes/orders.js', 'server/utils/donQuay.js'
DS, DT, NC = 'server/utils/doiSoat.js', 'server/utils/donThu.js', 'server/nang_cap/075_hoan_ngoai_may.js'
HH, API = 'client/src/components/HopHuyDon.jsx', 'client/src/utils/api.js'
OJ, DJ = 'client/src/pages/Orders.jsx', 'client/src/components/DoiSoat.jsx'
BAI = 'thu_HUYLIEN2.js'
# B6 (gửi chủ quán duyệt huỷ — mục Việc)
VD, VR, VT = 'server/viec/duLieu.js', 'server/viec/duong.js', 'server/viec/tinh.js'
XN, NC6, NC67 = 'server/utils/xacNhanDuyet.js', 'server/nang_cap/076_yeu_cau_huy.js', 'server/nang_cap/067_viec_duyet.js'
VN, HD, CDV = 'client/src/components/ViecNoi.jsx', 'client/src/pages/Viec/HopDuyet.jsx', 'client/src/pages/Viec/CaiDatViec.jsx'

KIEM_QUYEN = ("  if (!viecTinh.duocDuyet(user?.role, cd)) {\n    return { loi: { status: 403, body: { error: 'Chỉ chủ quán xác nhận \"đã hoàn tiền ngoài máy\" — nhân viên bấm \"Gửi chủ quán duyệt\"', "
              "code: 'PERMISSION_DENIED', cach_huy: k } } };\n  }\n")
KIEM_PIN = "  const sai = await xacNhanNguoiDuyet(user, body);\n  return sai ? loi(sai[0], sai[1], sai[2]) : null;\n"
PIN_SOM = "  { const p = await xacNhanNguoiDuyet(user, body); if (p) return loi(p[0], p[1], p[2]); }\n"
DOC_DON = "  if (!order) return null;   // giao dịch trả 404\n"   # PIN chen ngay trước kiểm nhánh (sau quyền + cách)
KIEM_TRUOC = """      if (req.body?.hoan_ngoai_may != null) {   // HUY-LIEN-2 (B2): chủ quán + PIN, đơn đúng nhánh — TRƯỚC giao dịch (PIN ghi bộ đếm riêng)
        const chan = await giaoHang.kiemHoanNgoaiMay(req.params.id, req.user, req.body);
        if (chan) return res.status(chan.loi.status).json(chan.loi.body);
      }
"""
HUY_CHUYEN = "  if (k.cach === 'huy_chuyen_truoc') return chan(409, 'HUY_CHUYEN_TRUOC',"
KHAC_NHANH = "  if (k.cach !== 'hoan_ngoai_may' && hoan !== null) return chan(409, 'KHONG_HOAN_NGOAI_MAY', 'Đơn này không huỷ theo cách \"đã hoàn tiền ngoài máy\"');\n"
NHAN_LOI = "    if (e?.cach_huy) setCach(e.cach_huy);\n"

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── B1: một hàm cachHuyDon (giaoHang.js) ──
  ('VS-CACH-BO-DOI-TAI-XE', [(G, "const CHUYEN_DANG_GOI = ['dang_goi', 'tim_xe', 'doi_tai_xe'];", "const CHUYEN_DANG_GOI = ['dang_goi', 'tim_xe'];", 1)], r'✗ A1 doi_tai_xe'),
  ('VS-CACH-DA-DONG-CON-HUY', [(G, "const DA_LAY_HANG = ['dang_giao', 'xong', 'giao_loi', 'da_dong'];", "const DA_LAY_HANG = ['dang_giao', 'xong', 'giao_loi'];", 1)], r'✗ (A1 da_dong|A13 da_dong|A15)'),
  ('VS-DUOC-QUAN-LY', [(G, "    const duoc = viecTinh.duocDuyet(user?.role, cd);", "    const duoc = quanLy;", 1)], r'✗ A1'),
  ('BV-KIEM-CHEP-DIEU-KIEN', [(G, HUY_CHUYEN, "  if (['dang_goi', 'tim_xe', 'doi_tai_xe'].includes(c.trang_thai)) return chan(409, 'HUY_CHUYEN_TRUOC',", 1)], r'✗ A14'),
  ('BV-KIEM-HUY-CHUYEN', [(G, HUY_CHUYEN, "  if (false) return chan(409, 'HUY_CHUYEN_TRUOC',", 1)], r'✗ A13 (dang_goi|tim_xe|doi_tai_xe)'),
  ('BV-CACH-HUY-THAN-LOI', [(G, "body: { error, code, cach_huy: k } }", "body: { error, code } }", 1)], r'✗ A13'),
  ('BV-KIEM-KHAC-NHANH', [(G, KHAC_NHANH, "", 1)], r'✗ A16 '),
  ('VS-KIEM-QUAN-LY-HOAN', [(G, "!(k.duoc && CACH_HOAN_NGOAI_MAY.includes(hoan))", "!CACH_HOAN_NGOAI_MAY.includes(hoan)", 1)], r'✗ A16b'),
  ('VS-KIEM-HOAN-LA', [(G, "!(k.duoc && CACH_HOAN_NGOAI_MAY.includes(hoan))", "!(k.duoc && hoan)", 1)], r'✗ A16b'),
  ('BV-CACH-HUY-DANH-SACH', [(DQ, "      cach_huy: denYeuCau(cachHuyDon(o, c, user, cd),", "      cach_huy: null && denYeuCau(cachHuyDon(o, c, user, cd),", 1)], r'✗ A12'),
  ('VS-CACH-HUY-KHONG-VAI-TRO', [(O, "await donQuay.ganThongTinDon([order], req.user);", "await donQuay.ganThongTinDon([order]);", 1)], r'✗ A12[bc]'),
  ('BV-HUY-CHUYEN-DA-DONG', [(G, "if (c && DA_LAY_HANG.includes(c.trang_thai)) return loi(409, 'DANG_GIAO_KHONG_HUY'",
                              "if (c && ['dang_giao', 'xong', 'giao_loi'].includes(c.trang_thai)) return loi(409, 'DANG_GIAO_KHONG_HUY'", 1)], r'✗ A15'),
  # ── B2: hoàn ngoài máy — chỉ chủ quán + PIN, kiểm TRƯỚC giao dịch ──
  ('BV-CHI-CHU-QUAN', [(G, KIEM_QUYEN, "", 1)], r'✗ C3 '),
  ('BV-PIN', [(G, KIEM_PIN, "  return null;\n", 1)], r'✗ C3b'),
  ('VS-PIN-TRUOC-QUYEN', [(G, KIEM_QUYEN, PIN_SOM + KIEM_QUYEN, 1)], r'✗ C3 '),
  ('VS-PIN-TRUOC-NHANH', [(G, DOC_DON, PIN_SOM + DOC_DON, 1)], r'✗ C6'),
  ('BV-KIEM-TRUOC-GIAO-DICH', [(O, KIEM_TRUOC, "", 1)], r'✗ C3'),
  ('BV-CACH-CK', [(O, "    const cach = huy.hoanNgoai || 'tien_mat';", "    const cach = 'tien_mat';", 1)], r'✗ C2'),
  ('VS-SO-TIEN-CHI-TIEN-MAT', [(O, "tien_mat: cach === 'tien_mat' ? ngoaiVi : 0, chuyen_khoan:", "tien_mat: ngoaiVi, chuyen_khoan:", 1)], r'✗ C2 '),
  ('BV-HOAN-NGOAI-TRUYEN', [(O, "{ ...lyDo, hoanNgoai: huyGiao?.hoanNgoaiMay }", "lyDo", 1)], r'✗ C2'),
  ('VS-MAC-DINH-CACH', [(NC, "\"cach TEXT NOT NULL DEFAULT 'tien_mat'\"", "\"cach TEXT NOT NULL DEFAULT 'chuyen_khoan'\"", 1)], r'✗ C10'),
  # ── B4: Đối soát + két tách theo cách ──
  ('VS-DOISOAT-CK-KHONG-TRU', [(DS, "[cach === 'cash' ? 'tien_mat' : 'chuyen_khoan', tu, den, tu, den]", "['tien_mat', tu, den, tu, den]", 1)], r'✗ C2b'),
  ('BV-DOISOAT-LOC-CACH', [(DS, "FROM pos_hoan_tien_mat WHERE cach = 'tien_mat' AND DATE(luc) BETWEEN ? AND ?) AS tm",
                            "FROM pos_hoan_tien_mat WHERE 'tien_mat' = 'tien_mat' AND DATE(luc) BETWEEN ? AND ?) AS tm", 1)], r'✗ C2b'),
  ('BV-DOISOAT-CK', [(DS, "hoan_chuyen_khoan: so(huy[0].ck)", "hoan_chuyen_khoan: 0", 1)], r'✗ C2b'),
  ('BV-DONTHU-LOC-CACH', [(DT, "FROM pos_hoan_tien_mat WHERE cach = 'tien_mat' AND order_id IN", "FROM pos_hoan_tien_mat WHERE order_id IN", 1)], r'✗ C2c'),
  ('BV-DOISOAT-MAN', [(DJ, " || t?.huy_don?.hoan_chuyen_khoan > 0) && (", ") && (", 1)], r'✗ D2'),
  # ── B2 / B3 / B5: hộp Huỷ đơn ──
  ('VS-CHUOI-GOI-LAI', [(HH, "    if (!da) { await huyChuyen(); da = true; }", "    { await huyChuyen(); da = true; }", 1)], r'✗ B2'),
  ('VS-CHUOI-QUEN-BUOC-1', [(HH, "    return { daHuyChuyen: da, loi };", "    return { daHuyChuyen: true, loi };", 1)], r'✗ B3'),
  ('BV-SU-CO-CON-NUT-HUY', [(HH, "{!khongDuoc && nhanh === 'huy' && (", "{!khongDuoc && (nhanh === 'huy' || nhanh === 'xu_ly_su_co') && (", 1)], r'✗ B5'),
  ('VS-DOI-NHANH-XOA-CHU', [(HH, NHAN_LOI, "    if (e?.cach_huy) { setCach(e.cach_huy); setGhiThem(''); }\n", 1)], r'✗ B7 '),
  ('BV-DOI-NHANH', [(HH, NHAN_LOI, "", 1)], r'✗ B7 '),
  ('BV-HOP-KHONG-DUOC', [(HH, "const khongDuoc = cach && !cach.duoc && !['xu_ly_su_co', 'hoan_ngoai_may'].includes(nhanh);", "const khongDuoc = false;", 1)], r'✗ B6c'),
  ('VS-HOP-PIN-LUON-TIEN-MAT', [(HH, "thanHuy({ hoan_ngoai_may: cachHoan,", "thanHuy({ hoan_ngoai_may: 'tien_mat',", 1)], r'✗ B9'),
  ('BV-API-CACH-HUY', [(API, "  err.cach_huy = data && data.cach_huy;", "", 1)], r'✗ B7b'),
  ('BV-NUT-SU-CO', [(OJ, "moSuCo={coQuyenSuCo && !laDonNap(huyDon) ? (ghiChu) => moSuCoTuHuy(huyDon, ghiChu) : null}", "moSuCo={null}", 1)], r'✗ B11c'),
  ('VS-SU-CO-MAT-GHI-CHU', [(OJ, "reason_note: ghiChu,", "reason_note: '',", 1)], r'✗ B11 '),
  ('BV-CHU-BAO-SU-CO', [(G, "không huỷ được, dùng \"Xử lý sự cố\"');", "không huỷ được, dùng \"Báo sự cố\"');", 1)], r'✗ (D1|A15)'),
  # ── B6: xin chủ quán duyệt huỷ (mục Việc) — máy chủ ──
  ('BV-DUYET-HUY', [(VD, "  if (k.y.loai === HUY) return duyetHuy(tx, ai, k.y);\n", "", 1)], r'✗ E1b'),
  ('BV-DUYET-ROLLBACK', [(VR, "const r = await duLieu.duyet(tx, a); return r.loi ? { ...r, huy: true } : r;", "const r = await duLieu.duyet(tx, a); return r;", 1)], r'✗ E4 '),
  ('BV-GHI-HET-HIEU-LUC', [(VR, "    if (kq.het_hieu_luc) await duLieu.ghiHetHieuLuc(csdl, a, kq.het_hieu_luc);\n", "", 1)], r'✗ E4 '),
  ('VS-HET-HIEU-LUC-MOI-LOI', [(VD, "if (status === 404 || DON_DA_DOI.includes(body?.code))", "if (true)", 1)], r'✗ E5d'),
  ('BV-KHOA-TRUNG', [(NC67, "CREATE UNIQUE INDEX IF NOT EXISTS ux_yeu_cau_cho", "CREATE INDEX IF NOT EXISTS ux_yeu_cau_cho", 1)], r'✗ E2 '),
  ('VS-DUOC-BO-CAI-DAT', [(G, "    const duoc = viecTinh.duocDuyet(user?.role, cd);", "    const duoc = user?.role === 'owner';", 1)], r'✗ E6a'),
  ('VS-KIEM-GIAO-MAC-DINH', [(G, "cachHuyDon(order, c, user, await docCaiDatHuy(tx));", "cachHuyDon(order, c, user);", 1)], r'✗ (E6d|E5b)'),
  ('VS-KIEM-HOAN-MAC-DINH', [(G, "  const cd = await docCaiDatHuy({ query });", "  const cd = CD_HUY_MAC_DINH;", 1)], r'✗ E6[cd]'),
  ('VS-QL-KHONG-MAT-KHAU', [(XN, "  return (await soMatKhauNhanVien(user?.id, String(body?.mat_khau ?? ''))).loi || null;", "  return null;", 1)], r'✗ (E6c|E5b)'),
  ('VS-XAC-NHAN-PIN-CHO-QL', [(XN, "if (user?.role === 'owner') return", "if (user?.role) return", 1)], r'✗ (E6[cd]|E5b)'),
  ('BV-XIN-CAN-QUYEN', [(VR, "  return QUYEN_HUY(req, res, () => {", "  return ((a, b, n) => n())(req, res, () => {", 1)], r'✗ E7a'),
  ('BV-XIN-TU-HUY-DUOC', [(VD, "  if (k.duoc) return { loi: [409, 'TU_HUY_DUOC',", "  if (false) return { loi: [409, 'TU_HUY_DUOC',", 1)], r'✗ (E7 xin: chủ quán|E7c)'),
  ('BV-XIN-NHANH', [(VD, "  if (k?.cach !== 'hoan_ngoai_may') return { loi: [409, 'KHONG_HOAN_NGOAI_MAY',", "  if (!k) return { loi: [409, 'KHONG_HOAN_NGOAI_MAY',", 1)], r'✗ E7 xin: đơn'),
  ('BV-XIN-CHON-DO', [(VD, "  if (k.chon_do && !['dung_lai', 'bo_di'].includes(body.do_da_pha)) return { loi: [400, 'CHON_DO_DA_PHA',", "  if (false) return { loi: [400, 'CHON_DO_DA_PHA',", 1)], r'✗ E7 xin: đang pha'),
  ('VS-XIN-LUON-TIEN-MAT', [(VD, "body.hoan_ngoai_may, k.chon_do ? body.do_da_pha : null]);", "'tien_mat', k.chon_do ? body.do_da_pha : null]);", 1)], r'✗ E5b'),
  ('VS-THAN-HUY-MAT-DO', [(VD, ", ...(y.do_da_pha ? { do_da_pha: y.do_da_pha } : {}) });", " });", 1)], r'✗ E7b'),
  ('BV-KET-QUA', [(VD, "de_biet: [], ket_qua: ketQua, am, im };", "de_biet: [], ket_qua: [], am, im };", 1)], r'✗ E9c'),
  ('VS-KET-QUA-NGUOI-KHAC', [(VD, "WHERE loai = ? AND nguoi_xin = ? AND ${TT} IN", "WHERE loai = ? AND ? IS NOT NULL AND ${TT} IN", 1)], r'✗ E9d'),
  ('BV-CHO-LOAI', [(VD, "  for (const l of ['in_gift', HUY]) if (await duocDuyetLoai(", "  for (const l of ['in_gift']) if (await duocDuyetLoai(", 1)], r'✗ E9b'),
  ('VS-AM-LOAI', [(VT, "am: 'duyet_huy'", "am: 'duyet_gift'", 1)], r'✗ E9b'),
  ('VS-MAC-DINH-QL', [(VT, "am: 'duyet_huy', macDinh: { ai_duyet: 'chu'", "am: 'duyet_huy', macDinh: { ai_duyet: 'ql'", 1)], r'✗ (E5a|E9b)'),
  ('BV-HOP-SO-TIEN', [(VD, "...(await donHuy(csdl, y.doi_tuong_id)), ", "", 1)], r'✗ E9a'),
  ('BV-GAN-YEU-CAU', [(DQ, "cach_huy: denYeuCau(cachHuyDon(o, c, user, cd), c.yc_id == null ? null :", "cach_huy: denYeuCau(cachHuyDon(o, c, user, cd), true ? null :", 1)], r'✗ E1c'),
  ('VS-GAN-CAI-DAT-MAC-DINH', [(DQ, "gopCaiDat([{ loai: 'huy_hoan_ngoai_may', ai_duyet: aiDuyet }])", "gopCaiDat([])", 1)], r'✗ E6a'),
  ('BV-COT-DO-DA-PHA', [(NC6, "  await themCot('pos_yeu_cau', 'do_da_pha TEXT');\n", "", 1)], r'✗ E1'),
  # ── B6 — màn ──
  ('BV-HOP-GUI-DUYET', [(HH, "const xinDuyet = nhanh === 'hoan_ngoai_may' && !cach?.duoc;", "const xinDuyet = false;", 1)], r'✗ (B6 |E10)'),
  ('BV-HOP-DA-GUI', [(HH, "      setYeuCau(r.yeu_cau || null);\n", "", 1)], r'✗ E10b'),
  ('VS-HOP-YEU-CAU-CU', [(HH, "useState(don.giao?.cach_huy?.yeu_cau || null)", "useState(null)", 1)], r'✗ E10d'),
  ('VS-HOP-MAT-KHAU-PIN', [(HH, "(cach.xac_nhan === 'mat_khau' ? setHoiMatKhau(true) : setHoiPin(true))", "setHoiPin(true)", 1)], r'✗ E10e'),
  ('VS-HOP-GUI-THIEU-DO', [(HH, "const duHoan = du && !!cachHoan && !(cach?.chon_do && !doDaPha);", "const duHoan = du && !!cachHoan;", 1)], r'✗ E10 '),
  ('VS-KET-QUA-LOI', [(VN, "  if (d.trang_thai === 'het_hieu_luc') return", "  if (false) return", 1)], r'✗ E9e'),
  ('VS-KEU-LOAI-GIFT', [(VN, "const loaiMoi = t.cho_loai?.[choMoi[0]] || 'in_gift';", "const loaiMoi = 'in_gift';", 1)], r'✗ E9h'),
  ('BV-DAI-KET-QUA', [(VN, "if (!viec.moi && !viec.deBiet.length && !viec.ketQua?.length) return null;", "if (!viec.moi && !viec.deBiet.length) return null;", 1)], r'✗ E9i'),
  ('BV-HOP-DUYET-THE-HUY', [(HD, "{y.loai === HUY ? <>", "{false ? <>", 1)], r'✗ E9f'),
  ('VS-HOP-DUYET-SO-HOAN', [(HD, "tien((r.hoan?.tien_mat || 0) + (r.hoan?.chuyen_khoan || 0))", "tien(r.hoan?.tien_mat || 0)", 1)], r'✗ E9g'),
  # ── soát vòng 1 ──
  ('BV-DUYET-QUYEN-HUY', [(O, "  if (!(await coQuyenHuy(tx, user.role))) {", "  if (false) {", 1)], r'✗ E5f'),
  ('BV-XIN-CACH-HUY-LOI', [(VD, "làm theo hộp', { cach_huy: k }] };", "làm theo hộp'] };", 1)], r'✗ E7d'),
  ('BV-TRA-LOI-THEM', [(VR, "code: l[1], ...(l[3] || {}) });", "code: l[1] });", 1)], r'✗ E7d'),
  ('BV-DE-BIET-HUY', [(VD, "['in_gift', HUY].filter((l) => cd[l].de_biet === 1)", "['in_gift'].filter((l) => cd[l].de_biet === 1)", 1)], r'✗ E9l'),
  ('VS-DE-BIET-BO-CAI-DAT', [(VD, "['in_gift', HUY].filter((l) => cd[l].de_biet === 1)", "['in_gift', HUY]", 1)], r'✗ E9l'),
  ('BV-DAI-BIET-HUY', [(VN, "{d.loai === 'huy_hoan_ngoai_may'", "{false", 1)], r'✗ E9j'),
  ('BV-CAI-DAT-BIET-HUY', [(CDV, "{['in_gift', 'huy_hoan_ngoai_may'].includes(ma) && (", "{ma === 'in_gift' && (", 1)], r'✗ E9k'),
  ('VS-HET-HIEU-LUC-BO-404', [(VD, "if (status === 404 || DON_DA_DOI.includes(body?.code))", "if (DON_DA_DOI.includes(body?.code))", 1)], r'✗ E4 đơn mất khỏi CSDL'),
  ('VS-DON-DOI-BO-DANG-GIAO', [(VD, "const DON_DA_DOI = ['DANG_GIAO_KHONG_HUY', ", "const DON_DA_DOI = [", 1)], r'✗ E4 tài xế'),
  ('VS-DON-DOI-BO-HUY-CHUYEN', [(VD, "'HUY_CHUYEN_TRUOC', 'CHON_DO_DA_PHA'", "'CHON_DO_DA_PHA'", 1)], r'✗ E4 chuyến đã gọi xe'),
  ('VS-DON-DOI-BO-CHON-DO', [(VD, "'CHON_DO_DA_PHA', 'DON_KHONG_HUY_DUOC'", "'DON_KHONG_HUY_DUOC'", 1)], r'✗ E4 đơn vừa sang đang pha'),
  ('VS-DON-DOI-BO-DA-HUY', [(VD, "'DON_KHONG_HUY_DUOC', 'KHONG_HOAN_NGOAI_MAY'", "'KHONG_HOAN_NGOAI_MAY'", 1)], r'✗ E4 đơn đổi trạng thái'),
  ('VS-DON-DOI-BO-KHONG-HOAN', [(VD, "'DON_KHONG_HUY_DUOC', 'KHONG_HOAN_NGOAI_MAY'];", "'DON_KHONG_HUY_DUOC'];", 1)], r'✗ E4 đơn đã gắn tài khoản'),
  # ── vòng sửa 2 (/ra-soat vòng 2)
  ('VS-XIN-CHON-DO-KHONG-CACH', [(VD, "'Chọn đồ đã pha: \"Dùng cho đơn khác\" hoặc \"Bỏ đi\"', { cach_huy: k }] };", "'Chọn đồ đã pha: \"Dùng cho đơn khác\" hoặc \"Bỏ đi\"'] };", 1)], r'✗ E7e'),
  ('BV-HOAN-QUYEN-CACH', [(G, "code: 'PERMISSION_DENIED', cach_huy: k } } };", "code: 'PERMISSION_DENIED' } } };", 1)], r'✗ E6e'),
  ('BV-MOT-VI-TU-KIEM', [(VD, "  if (!(await coQuyenLoai(csdl, vaiTro, y.loai))) return", "  if (false) return", 1)], r'✗ E5e'),
  ('BV-MOT-VI-TU-HOP', [(VD, "duocLoai[l] = await duocDuyetLoai(csdl, vaiTro, cd, l);", "duocLoai[l] = tinh.duocDuyet(vaiTro, cd[l]);", 1)], r'✗ E5e'),
  ('BV-MOT-VI-TU-TOM-TAT', [(VD, "if (await duocDuyetLoai(csdl, vaiTro, cd, l)) loaiDuyet.push(l);", "if (tinh.duocDuyet(vaiTro, cd[l])) loaiDuyet.push(l);", 1)], r'✗ E5e'),
  ('VS-QUYEN-LOAI-BO-HUY', [(VD, "(loai === HUY ? require('../routes/orders').coQuyenHuy(csdl, vaiTro) : true)", "(loai === 'in_gift' ? require('../routes/orders').coQuyenHuy(csdl, vaiTro) : true)", 1)], r'✗ E5e'),
  ('BV-HUY-DONG-YEU-CAU', [(O, '  await dongYeuCauHuy(tx, order.id, user.username, now, "Đơn đã huỷ ở quầy");', '', 1)], r'✗ E4e chủ quán huỷ'),
  ('BV-XOA-DONG-YEU-CAU', [(O, '      await dongYeuCauHuy(tx, order.id, req.user.username, now, "Đơn đã bị xoá");', '', 1)], r'✗ E4e chủ quán xoá'),
  ('VS-DONG-YEU-CAU-DE-DA-DUYET', [(VD, "WHERE loai = ? AND doi_tuong_id = ? AND trang_thai = 'cho' AND het_han > ?`, [lyDo, nguoi, luc, HUY, orderId, luc]);", "WHERE loai = ? AND doi_tuong_id = ? AND het_han > ?`, [lyDo, nguoi, luc, HUY, orderId, luc]);", 1)], r'✗ E1b'),
  ('BV-GHI-HHL-DIEU-KIEN', [(VD, "  WHERE id = ? AND trang_thai = 'cho'`, [String(lyDo).slice(0, 200), ai.nguoi, ai.luc, ai.id]);", "  WHERE id = ?`, [String(lyDo).slice(0, 200), ai.nguoi, ai.luc, ai.id]);", 1)], r'✗ E4f'),
  ('VS-LY-DO-CAT-300', [(VD, "const LY_DO_TOI_DA = 240;", "const LY_DO_TOI_DA = 300;", 1)], r'✗ E7f'),
  ('BV-MA-DON-RIENG', [(VR, "[400, 'DON_KHONG_HOP_LE', 'Chọn đơn để xin huỷ']", "[400, 'YEU_CAU_KHONG_HOP_LE', 'Chọn đơn để xin huỷ']", 1)], r'✗ E7 xin: mã đơn'),
  # ── vòng sửa 4 (/ra-soat vòng 3): từng vế khoá đối tượng của dongYeuCauHuy
  ('VS-DONG-YEU-CAU-MOI-DON', [(VD, "WHERE loai = ? AND doi_tuong_id = ? AND trang_thai = 'cho' AND het_han > ?`", "WHERE loai = ? AND ? > 0 AND trang_thai = 'cho' AND het_han > ?`", 1)], r'✗ E4e'),
  ('VS-DONG-YEU-CAU-MOI-LOAI', [(VD, "WHERE loai = ? AND doi_tuong_id = ? AND trang_thai = 'cho' AND het_han > ?`", "WHERE ? <> '' AND doi_tuong_id = ? AND trang_thai = 'cho' AND het_han > ?`", 1)], r'✗ E4e'),
]


def ban_sao(thay):
  """Chép server/ + client/src/ ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_huylien2_')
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


def chay_bai(tmp):
  r = subprocess.run(['node', os.path.join(GOC, 'cong_cu', BAI), '--may-chu', os.path.join(tmp, 'server')], cwd=GOC, capture_output=True, text=True, timeout=300)
  return r.returncode, (r.stdout or '') + (r.stderr or '')


def chay(ten, thay, mau):
  tmp, loi = ban_sao(thay)
  try:
    if loi:
      return ten, 'HỎNG', loi
    ma, ra = chay_bai(tmp)
    ra = re.sub(r'\x1b\[\d+m', '', ra)
    hong = [l.strip() for l in ra.splitlines() if '✗' in l]
    if not re.search(r'\d+ đạt · \d+ hỏng', ra):
      return ten, 'LẠC', 'bài sập (không in dòng tổng): ' + (ra.strip().splitlines()[-1][:160] if ra.strip() else '')
    if ma == 0:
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
    ma, ra = chay_bai(tmp)
    m = re.search(r'(\d+) đạt · (\d+) hỏng', re.sub(r'\x1b\[\d+m', '', ra))
    return ma == 0 and m is not None and m.group(2) == '0', f'{BAI}: {m.group(0) if m else ra[-200:]}'
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


BAI_DOI = ['cong_cu/thu_HUYLIEN2.js', 'cong_cu/thu_DONGOP1.js', 'cong_cu/thu_QUYENRA1.js', 'cong_cu/thu_AMTHANH1.js']


def chay_cay_goc(sha):
  """Cả cây commit `sha` (git archive) + bài thử của HEAD đè lên — khuôn cổng A11. In mọi dòng ✗ + dòng tổng của từng bài."""
  tmp = tempfile.mkdtemp(prefix='dotbien_huylien2_goc_')
  try:
    tar = subprocess.run(['git', 'archive', sha], cwd=GOC, capture_output=True, check=True).stdout
    tarfile.open(fileobj=io.BytesIO(tar)).extractall(tmp, filter='data')
    for b in BAI_DOI:
      open(os.path.join(tmp, b), 'wb').write(subprocess.run(['git', 'show', f'HEAD:{b}'], cwd=GOC, capture_output=True, check=True).stdout)
    os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules'))
    os.symlink(os.path.join(GOC, 'client', 'node_modules'), os.path.join(tmp, 'client', 'node_modules'))   # esbuild của bài dựng giao diện
    for b in BAI_DOI:
      r = subprocess.run(['node', os.path.join(tmp, b)], cwd=tmp, capture_output=True, text=True, timeout=300)
      ra = re.sub(r'\x1b\[\d+m', '', (r.stdout or '') + (r.stderr or ''))
      print(f'== CÂY GỐC {sha} · {b}: thoát {r.returncode}')
      print('\n'.join('   ' + l.strip()[:200] for l in ra.splitlines() if '✗' in l or 'đạt ·' in l or 'sập' in l.lower()))
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


if __name__ == '__main__':
  if '--help' in sys.argv or '-h' in sys.argv:
    print(__doc__); sys.exit(0)
  if '--cay-goc' in sys.argv:
    chay_cay_goc(sys.argv[sys.argv.index('--cay-goc') + 1]); sys.exit(0)
  if '--liet-ke' in sys.argv:
    for t, *_ in DOT_BIEN: print(t)
    sys.exit(0)
  chon = [a for a in sys.argv[1:] if not a.startswith('--')]
  ds = [d for d in DOT_BIEN if not chon or d[0] in chon]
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
