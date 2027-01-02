/**
 * POS System - Settings Routes
 * API quản lý cài đặt hệ thống và hóa đơn
 * 
 * Phase A: Hệ thống hóa đơn cơ bản
 * 
 * TURSO MIGRATION: Tất cả database calls dùng await
 * QUAN TRỌNG: forEach → for...of khi có await bên trong
 */

const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { query, queryOne, run, saveDatabase } = require('../database');
const { getToday, getNow } = require('../utils/helpers');
const { authenticate, checkPermission, quaO, loiMayChu } = require('../middleware/auth');
const { tomTat } = require('../utils/tomTatCaiDat');   // CAI-DAT-GON-1
const { KHOA_HOA_DON_HIEN } = require('../utils/hoSoKhach');   // HO-SO-2
const { KHOA_BAT: KHOA_THE_VI } = require('../utils/theVi');   // WALLET-1: công tắc thẻ Ví Apple — tên khoá một chỗ
const { KHONG_AN_DUOC } = require('./hoaDon');   // HD-1
const { soHoaDonKeTiep, ghiLogHoaDon } = require('../utils/soHoaDonIn');   // P17: số + nhật ký hoá đơn — một chỗ cho trình duyệt và trạm in
const { kiemCaiDat } = require('../utils/gioHoatDong');
const { tenCongQr, coCongQr, loiCongQr, TEN_CONG } = require('../utils/congQr');   // TINGEE-1; CONG-HO-1: trạng thái cổng từng hộ
const { trungVoi } = require('../utils/tingee');   // CONG-HO-1: hộ bị trùng số tài khoản với hộ nào
const { kiemCaiDat: kiemManKhach } = require('../utils/manKhach');   // MANKHACH-1
const { VOUCHER_TOI_DA, layToiDaVoucher } = require('../utils/voucherCode');   // VOUCHER-3 (1): số voucher / đơn — một nguồn
const { kiemCaiDat: kiemGiaoHang } = require('../utils/giaoHang');   // GIAO-1
const { chuanToiDaPhan, KHOA_TOI_DA_PHAN, TOPPING_PHAN_TRAN } = require('../utils/topping');   // TOPPING-2
const { KHOA_BAN_KHONG_KIEM } = require('../kho/banHang');   // BAN-THU-1: công tắc "Bán không kiểm kho" — tên khoá một chỗ
const { TANG_TAY, KHOA_TRAN_TANG, tranHopLe } = require('../viec/tinh');   // TANG-TAY-1: trần tặng điểm — tên khoá + vị từ một chỗ
const { hopLeCaiDat: hopLeTienThoi, KHOANG: KHOANG_TIEN_THOI } = require('../utils/tienThoi');   // TIEN-THUA-2: trần + hạn — vị từ một chỗ
const { GIOI_HAN_MA_QUAY, gioiHanHopLe } = require('../utils/capMaQuay');   // OTP-QUAY-2: trần cấp mã đăng nhập App ở quầy — tên khoá + vị từ một chỗ
const { KHOA_CAI_DAT } = require('../utils/khoaSaoLuuPos');   // SAOLUU-DEM-1: tên khoá riêng — một chỗ
const { KHOA_HO, dsHo, tenHo, hoLuc } = require('../ho/duLieu');   // DONVI-1a: khoá hộ chỉ ghi qua /api/pos/ho
const { KHOA_CONG_TAC: KHOA_XOA_TK } = require('../utils/xoaTaiKhoan');   // XOA-TK-1: công tắc xoá tài khoản — chỉ chủ quán, '0' | '1'
const danhGia = require('../utils/danhGia');   // DANH-GIA-1: mời đánh giá Google — khoá danh_gia_*
const { khoaAmThanhSai } = require('../utils/amThanh');   // AM-THANH-1: khoá chuông / tiếng báo của MỌI việc — MỘT chỗ kiểm (gồm 3 khoá cũ don_app_chuong_*)
const { KHOA_QUA, soDuong } = require('../utils/quaChaoMung');   // VI-QUA-1: khoá + vị từ số của quà chào mừng — MỘT chỗ
const { KHOA_SO_NGAY, chuanSoNgay } = require('../utils/nhuCau');   // NHU-CAU-1: số ngày nhãn "Mới" — cùng vị từ với đường đọc (choApp)
const { KHOA_BAT_BUOC: KHOA_DONG_Y, chuanBatBuoc } = require('../utils/dongY');   // DONG-Y-2: số bản bắt buộc đồng ý — cùng vị từ với đường đọc (canDongY)
const { KHOA_DOI_QUA } = require('../utils/doiQua');   // DOI-QUA-TAT-1: công tắc đổi điểm lấy quà — tên khoá một chỗ
const gioiThieu = require('../utils/gioiThieu');   // GIOI-THIEU-1: kiểm khoá gioi_thieu_* — MỘT chỗ
const thongTinQuan = require('../utils/thongTinQuan');   // QUAN-TT-1/2: các ô Thông tin quán (KHOA_QUAN) + cờ hiện web — MỘT chỗ kiểm
const nk = require('../utils/nhatKyCaiDat');   // NHATKY-CAIDAT-1: nhật ký Cài đặt — cùng giao dịch với lệnh ghi
const { KHOA: KHOA_KHUNG_GIO } = require('../bao_cao/khungGio');
const { docMonGia } = require('../utils/flashState');   // GIOVANG-1: mức Giờ vàng từng món — cùng hàm với đường đọc (chat = true)
const { KHOA_BAT_LAI: KHOA_TB_BAT_LAI } = require('../thong_bao/hangSo');   // THONG-BAO-KM-1: mốc bật lại công tắc thông báo — máy chủ ghi
const { duocLam, CHI_CHU } = require('../utils/quyenThem');   // QUYEN-THEM-1: khoá "chỉ chủ quán" mở cho quản lý được trao đúng mã (kho_*, đồng ý chính sách: vẫn chỉ chủ quán)
const { kiemCaiDatKm } = require('../thong_bao/tinh');   // THONG-BAO-KM-1: trần tin / giờ yên lặng — MỘT vị từ cho lúc lưu và lúc đọc
// KHO-IN-1: cài đặt in phiếu kho — in_phieu_<loai>_kho (khổ) / in_phieu_<loai>_ban (số bản). Cùng danh sách client/src/utils/inPhieu.js
// (KHO_PHIEU_KHO · LOAI_PHIEU_KHO · SO_BAN_TOI_DA). Phiếu kho CHỈ A5 / A4 (chủ quán chốt 01.11); khổ nhiệt là của hoá đơn khách.
const KHO_IN_PHIEU = ['a5', 'a4'];
const SO_BAN_IN_TOI_DA = 3;
const KHOA_IN_PHIEU = /^in_phieu_(px|dh|pn|ps)_(kho|ban)$/;
/** Khoá in_phieu_* sai dạng / sai giá trị → trả khoá đó; không sai → null. */
function khoaInPhieuSai(settings) {
  return Object.entries(settings).find(([key, value]) => {
    if (!key.startsWith('in_phieu_')) return false;
    const m = KHOA_IN_PHIEU.exec(key);
    if (!m) return true;
    const v = String(value);
    return m[2] === 'kho' ? !KHO_IN_PHIEU.includes(v) : !(/^\d$/.test(v) && Number(v) >= 1 && Number(v) <= SO_BAN_IN_TOI_DA);
  })?.[0] || null;
}

// Multer config cho upload logo
const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
  limits: { fileSize: 500 * 1024 }, // 500KB max
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(Object.assign(new Error('Chỉ chấp nhận file ảnh (JPEG, PNG, GIF)'), { code: 'LOGO_SAI_LOAI' }));
    }
  }
});

// NHATKY-CAIDAT-1: logo = ảnh → chỉ "đã đổi" / "đã xoá". Chụp DẤU (độ dài + giờ sửa), KHÔNG đọc cột value (LOGO-TAI-1: không kéo base64 qua mạng)
// — hai lần tải cùng độ dài trong cùng một giây chỉ ra một dòng.
const LOGO = { cua: 'logo', man: 'In bill & tem', chup: async (tx) => ({ store_logo: { ten: 'Logo cửa hàng', cot: { store_logo: (await tx.queryOne(
  "SELECT NULLIF(length(value), 0) || ':' || updated_at AS dau FROM pos_settings WHERE key = 'store_logo'"))?.dau ?? null } } }) };
// LOGO-TAI-1: ảnh logo đã được quầy thu nhỏ (mục tiêu 40 KB) → máy chủ chặn trên 60 KB; quá thì 413 LOGO_QUA_TO
const LOGO_TOI_DA_BYTE = 60 * 1024;
const LOI_LOGO_QUA_TO = { success: false, error: 'Logo quá lớn (tối đa 60 KB) — chọn ảnh đơn giản hơn.', code: 'LOGO_QUA_TO' };

/** Lỗi máy chủ của logo: mất kết nối kho giữ câu tiếng Việt của kho; còn lại câu chung + code (không lộ lỗi nội bộ). */
function loiMayChuLogo(err) {
  if (err && err.code === 'KHO_MAT_KET_NOI') return { success: false, error: err.message, code: 'KHO_MAT_KET_NOI' };
  return { success: false, error: 'Lỗi máy chủ khi xử lý logo — thử lại; vẫn lỗi thì báo chủ quán.', code: 'LOGO_LOI_MAY_CHU' };
}

/** Nhận tệp logo; lỗi nhận (quá 500 KB / sai loại) trả { error, code } thay vì "Internal server error" của bộ xử lý lỗi chung. */
function nhanLogo(req, res, next) {
  upload.single('logo')(req, res, (err) => {
    if (!err) return next();
    if (err.code === 'LIMIT_FILE_SIZE') return res.status(413).json(LOI_LOGO_QUA_TO);
    if (err.code === 'LOGO_SAI_LOAI') return res.status(400).json({ success: false, error: err.message, code: 'LOGO_SAI_LOAI' });
    next(err);
  });
}

/** CAI-DAT-GON-1: lịch đổi hộ, tiền đầu két… là mục kín — chỉ chủ quán / người được trao quyền hộ đọc được (cùng luật GET /ho). */
const khoaKin = (user, key) => KHOA_HO.includes(key) && !duocLam(user, 'qt_ho_kenh');

// ═══════════════════════════════════════════════════════════════════════════
// GET /api/pos/settings - Lấy tất cả settings
// ═══════════════════════════════════════════════════════════════════════════
router.get('/', authenticate, async (req, res) => {
  try {
    // Không trả store_logo (base64 nặng) — frontend đọc từ localStorage cache
    const settings = await query("SELECT key, value, updated_at FROM pos_settings WHERE key != 'store_logo' AND key != ?", [KHOA_CAI_DAT]);   // SAOLUU-DEM-1: khoá sao lưu tự động không ra cửa này
    
    // Chuyển array thành object để dễ sử dụng
    const settingsObj = {};
    settings.forEach(s => {
      if (!khoaKin(req.user, s.key)) settingsObj[s.key] = s.value;
    });
    // VOUCHER-3 (1): N ĐANG DÙNG (thiếu dòng / sai → mặc định của máy chủ) + trần — quầy và màn Mẫu voucher không tự giữ số riêng.
    settingsObj.voucher_toi_da = String(await layToiDaVoucher());
    settingsObj.voucher_toi_da_tran = VOUCHER_TOI_DA.tran;

    // TINGEE-1: cổng QR đang chọn + đã cài đủ biến chưa — CHỈ tên và đúng / sai, không bao giờ trả khoá.
    // CONG-HO-1: ≥ 2 hộ đang dùng → thêm cac_ho (từng hộ đã cài chưa, lỗi); KHÔNG bao giờ số tài khoản (kể cả 4 số cuối), khoá, Client ID. Một hộ → y cũ.
    const cong_qr = { ten: TEN_CONG[tenCongQr()] || tenCongQr(), da_cai: coCongQr(1) };
    const ho = await dsHo({ query }), hoDung = ho.filter((h) => h.dang_dung);
    if (hoDung.length >= 2) {
      cong_qr.cac_ho = hoDung.map((h) => { const loi = loiCongQr(h.id);
        return { id: h.id, ten: tenHo(ho, h.id), da_cai: loi === null, loi, ...(loi === 'trung_so' ? { trung_voi: tenHo(ho, trungVoi(h.id)) } : {}) }; });
      cong_qr.dang_ban = await hoLuc({ queryOne, query }, getNow());   // BAN-MOI-1: màn chỉ nói về hộ đang bán
      if (!duocLam(req.user, 'qt_ho_kenh')) cong_qr.cac_ho = cong_qr.cac_ho.filter((h) => h.id === cong_qr.dang_ban).map(({ ten, trung_voi, ...h }) => h);   // CAI-DAT-GON-1: hộ kinh doanh là mục kín
    }
    res.json({ success: true, data: settingsObj, cong_qr });
  } catch (err) {
    console.error('GET settings error:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// CAI-DAT-GON-1: trang Cài đặt — mỗi mục đang đặt thế nào (chỉ chữ ngắn). Ai không có quyền "Cài đặt quán" nhận rỗng, trang vẫn mở được. TRƯỚC /:key
router.get('/tom-tat', authenticate, async (req, res) => {
  try {
    const laChu = req.user.role === 'owner';
    res.json({ success: true, data: laChu || await quaO({ query }, req.user, 'manage_settings') ? await tomTat(laChu) : {} });
  } catch (err) { return loiMayChu(res, err, 'tóm tắt cài đặt'); }
});

// CHU-KHACH-1: /settings/chu-khach (sửa + xem trước chữ gửi khách, quyền sua_chu_khach) — đặt TRƯỚC /:key
router.use('/chu-khach', require('./chu-khach'));

// ═══════════════════════════════════════════════════════════════════════════
// GET /api/pos/settings/:key - Lấy 1 setting
// ═══════════════════════════════════════════════════════════════════════════
router.get('/:key', authenticate, async (req, res) => {
  try {
    const { key } = req.params;
    if (key === KHOA_CAI_DAT || khoaKin(req.user, key)) return res.status(404).json({ success: false, error: 'Không tìm thấy cài đặt' });   // SAOLUU-DEM-1
    const setting = await queryOne('SELECT key, value, updated_at FROM pos_settings WHERE key = ?', [key]);

    if (!setting) {
      return res.status(404).json({ success: false, error: 'Không tìm thấy cài đặt' });
    }

    res.json({ success: true, data: setting });
  } catch (err) {
    console.error('GET setting error:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// ═══════════════════════════════════════════════════════════════════════════
// PUT /api/pos/settings - Cập nhật nhiều settings
// Body: { settings: { key1: value1, key2: value2, ... } }
// ═══════════════════════════════════════════════════════════════════════════
// POS-ANTOAN-v1: duong nay truoc day chi co `authenticate` — BAT KY nhan vien
// nao dang nhap deu sua duoc MOI cau hinh: ty le tich diem, he so nhan diem,
// cau hinh hoa don, flash sale. Cac duong cai dat khac deu kiem quyen
// (product-groups.js, signup-codes.js: manage_settings; mon / gia trong
// products.js: sua_mon_gia tu QUYEN-RA-1), rieng duong nay bi sot.
// Chu quan (role 'owner') LUON qua duoc (checkPermission trong middleware/auth.js) nen khong lo bi chan nham.
router.put('/', authenticate, checkPermission('manage_settings'), nk.choKhoiPhuc('cai_dat'), async (req, res) => {
  try {
    const { settings } = req.body;

    if (!settings || typeof settings !== 'object') {
      return res.status(400).json({ success: false, error: 'Thiếu dữ liệu settings' });
    }

    // Kiểm tra quyền (chỉ owner/manager được sửa)
    if (!['owner', 'manager'].includes(req.user.role)) {
      return res.status(403).json({ success: false, error: 'Không có quyền sửa cài đặt' });
    }

    // SAOLUU-DEM-1: khoá sao lưu tự động CHỈ ghi qua cửa tạo / thu hồi ở backup.js (chủ quán + PIN) — ghi ở đây = tự dựng khoá mở toàn bộ dữ liệu quán
    if (Object.keys(settings).includes(KHOA_CAI_DAT)) {
      return res.status(403).json({ success: false, error: 'Khoá này không sửa được ở đây', code: 'KHOA_RIENG' });
    }

    // THONG-BAO-KM-1 (Q9): mốc "công tắc thông báo vừa bật lại" chỉ máy chủ ghi; khoá tbkm_* (trần tin, giờ yên lặng — chủ quán 10.12 câu 2) chỉ chủ quán, phải hợp lệ.
    if (KHOA_TB_BAT_LAI in settings) {
      return res.status(403).json({ success: false, error: 'Khoá này không sửa được ở đây', code: 'KHOA_RIENG' });
    }
    // DONVI-1a: lịch tự đổi hộ / hộ mặc định / đổi tay CHỈ ghi qua /api/pos/ho (chủ quán + PIN) — cửa này không lách được PIN
    if (KHOA_HO.some((key) => key in settings)) {
      return res.status(403).json({ success: false, error: 'Khoá này chỉ chủ quán sửa, ở PIN chủ quán › Cài đặt riêng', code: 'KHOA_RIENG' });
    }
    const khoaTbkm = Object.keys(settings).filter((key) => key.startsWith('tbkm_'));
    if (khoaTbkm.length && !duocLam(req.user, 'qt_thong_bao')) {
      return res.status(403).json({ success: false, error: 'Chỉ chủ quán đổi cài đặt thông báo ưu đãi', code: 'CHI_CHU_QUAN' });
    }
    if (khoaTbkm.some((key) => !kiemCaiDatKm(key, settings[key]))) {
      return res.status(400).json({ success: false, error: 'Cài đặt thông báo ưu đãi không hợp lệ (số tin 1–5 / ngày, giờ dạng 21:00)', code: 'CAI_DAT_KHONG_HOP_LE' });
    }
    // TANG-TAY-1 (chủ quán Q1 18.12): trần điểm mỗi lần tặng tay — CHỈ chủ quán, số nguyên 1…TANG_TAY.TRAN (CÙNG vị từ với chỗ đọc trần)
    const khoaTang = Object.keys(settings).filter((key) => key.startsWith('tang_tay_'));
    if (khoaTang.length && !duocLam(req.user, 'qt_qua')) {
      return res.status(403).json({ success: false, error: 'Chỉ chủ quán đổi trần tặng điểm', code: 'CHI_CHU_QUAN' });
    }
    if (khoaTang.some((key) => key !== KHOA_TRAN_TANG || !tranHopLe(settings[key]))) {
      return res.status(400).json({ success: false, error: `Trần tặng điểm mỗi lần là số nguyên 1–${TANG_TAY.TRAN}`, code: 'CAI_DAT_KHONG_HOP_LE' });
    }
    // OTP-QUAY-2 (chủ quán duyệt 24.12): trần cấp mã đăng nhập App ở quầy — CHỈ chủ quán (vai trò, không quyền thêm: đây là khoá bảo mật), số nguyên 1–999
    const khoaMaQuay = Object.keys(settings).filter((key) => key.startsWith('ma_quay_'));
    if (khoaMaQuay.length && req.user.role !== 'owner') {
      return res.status(403).json({ success: false, error: 'Chỉ chủ quán đổi giới hạn cấp mã đăng nhập App', code: 'CHI_CHU_QUAN' });
    }
    if (khoaMaQuay.some((key) => !(key in GIOI_HAN_MA_QUAY) || !gioiHanHopLe(settings[key]))) {
      return res.status(400).json({ success: false, error: 'Giới hạn cấp mã mỗi ngày là số nguyên 1–999', code: 'CAI_DAT_KHONG_HOP_LE' });
    }
    // TIEN-THUA-2 (chủ quán Q5 24.12): trần + số ngày hạn "không đủ tiền trả lại" — CHỈ chủ quán; chỉ hai khoá đó, đúng khoảng (CÙNG vị từ với chỗ đọc).
    // Đổi số chỉ áp đơn MỚI: hạn ghi theo đơn lúc bán (pos_orders.tien_thoi_het_han).
    const khoaTienThoi = Object.keys(settings).filter((key) => key.startsWith('tien_thoi_'));
    if (khoaTienThoi.length && !duocLam(req.user, CHI_CHU)) {   // QUYEN-THEM-1: MỘT vị từ "chỉ chủ quán" (CHI_CHU không trao được → chỉ owner)
      return res.status(403).json({ success: false, error: 'Chỉ chủ quán đổi cài đặt tiền trả lại', code: 'CHI_CHU_QUAN' });
    }
    if (khoaTienThoi.some((key) => !hopLeTienThoi(key, settings[key]))) {
      const [a, b] = KHOANG_TIEN_THOI.tran, [c, d] = KHOANG_TIEN_THOI.hanNgay;
      return res.status(400).json({ success: false, code: 'CAI_DAT_KHONG_HOP_LE',
        error: `Tiền trả lại giữ tối đa là số nguyên ${a.toLocaleString('vi-VN')}–${b.toLocaleString('vi-VN')}đ; hạn nhận ${c}–${d} ngày` });
    }
    if ('tb_bat' in settings && String(settings.tb_bat) === '1' && (await queryOne("SELECT value FROM pos_settings WHERE key = 'tb_bat'"))?.value !== '1') {
      settings[KHOA_TB_BAT_LAI] = getNow();   // ghi cùng vòng lưu bên dưới — máy chỉ được đẩy tin ưu đãi khi App báo lại sau mốc này
    }
    // BAOCAO-KM-1: khung giờ báo cáo có cửa riêng (chỉ chủ quán, có kiểm) — cửa chung không nhận khoá này.
    if (KHOA_KHUNG_GIO in settings) return res.status(400).json({ success: false, error: 'Khung giờ sửa ở Báo cáo › Món & người bán', code: 'CAI_DAT_KHONG_HOP_LE' });
    // GIOVANG-1: mức Giờ vàng từng món `{ "<type_id>": { pt 1–90 } | { gia nguyên ≥ 1 } }` — sai bất kỳ mục nào → 400, không ghi gì (quyền như mọi khoá flash_*).
    if ('flash_mon_gia' in settings && (typeof settings.flash_mon_gia !== 'string' || !docMonGia(settings.flash_mon_gia, true))) {
      return res.status(400).json({ success: false, error: 'Mức Giờ vàng từng món không hợp lệ (mỗi món: % từ 1 đến 90, hoặc giá còn lại là số nguyên đồng)', code: 'CAI_DAT_KHONG_HOP_LE' });
    }
    // CHU-KHACH-1: chữ gửi khách chỉ ghi qua PUT /settings/chu-khach (luật thẻ / độ dài / nội dung CK + quyền sua_chu_khach) — cửa này không lách được
    if (Object.keys(settings).some((key) => key.startsWith('chu_khach_'))) {
      return res.status(400).json({ success: false, error: 'Chữ gửi khách sửa ở Cài đặt › Chữ gửi khách', code: 'DUNG_MAN_CHU_KHACH' });
    }

    // KHO-2a: khoá kho_* (công tắc "Nhân viên xuất kho cần duyệt") chỉ chủ quán đổi (chủ quán chốt 29.10).
    if (Object.keys(settings).some((key) => key.startsWith('kho_')) && req.user.role !== 'owner') {
      return res.status(403).json({ success: false, error: 'Chỉ chủ quán đổi cài đặt kho', code: 'CHI_CHU_QUAN' });
    }
    // XOA-TK-1 (chủ quán Q4 01.12): công tắc "Cho khách tự xoá tài khoản trên App" chỉ chủ quán đổi.
    if (KHOA_XOA_TK in settings && !duocLam(req.user, 'qt_xoa_tk_khach')) {
      return res.status(403).json({ success: false, error: 'Chỉ chủ quán đổi công tắc xoá tài khoản', code: 'CHI_CHU_QUAN' });
    }

    // BAN-THU-1: công tắc "Bán không kiểm kho" chỉ chủ quán đổi (khoá không mở đầu kho_ nên cần cổng riêng).
    if (KHOA_BAN_KHONG_KIEM in settings && !duocLam(req.user, 'qt_ban_khong_kiem')) {
      return res.status(403).json({ success: false, error: 'Chỉ chủ quán bật / tắt bán không kiểm kho', code: 'CHI_CHU_QUAN' });
    }
    // HO-SO-2: công tắc "Hiện thông tin xuất hoá đơn" chỉ chủ quán đổi (chủ quán 03.12).
    if (KHOA_HOA_DON_HIEN in settings && !duocLam(req.user, 'qt_hoa_don')) {
      return res.status(403).json({ success: false, error: 'Chỉ chủ quán bật / tắt thông tin xuất hoá đơn', code: 'CHI_CHU_QUAN' });
    }
    // DOI-QUA-TAT-1: công tắc "Cho khách đổi điểm lấy quà (quầy và App)" chỉ chủ quán đổi (chủ quán 12.12).
    if (KHOA_DOI_QUA in settings && !duocLam(req.user, 'qt_ban_khong_kiem')) {
      return res.status(403).json({ success: false, error: 'Chỉ chủ quán bật / tắt đổi điểm lấy quà', code: 'CHI_CHU_QUAN' });
    }
    // WALLET-1: công tắc "Thẻ hội viên trong Ví Apple" chỉ chủ quán đổi (chủ quán đồng ý 06.12, chat bàn 47).
    if (KHOA_THE_VI in settings && !duocLam(req.user, 'qt_ban_khong_kiem')) {
      return res.status(403).json({ success: false, error: 'Chỉ chủ quán bật / tắt thẻ Ví Apple', code: 'CHI_CHU_QUAN' });
    }

    // NHU-CAU-1 (A5): số ngày nhãn "Mới" trên App — ô nằm ở khối Nhãn món (Cài đặt quán), CHỈ chủ quán; số nguyên 0–365 (0 = tắt). Từ chối TRƯỚC khi ghi gì.
    if (KHOA_SO_NGAY in settings) {
      if (!duocLam(req.user, 'qt_hoa_don')) return res.status(403).json({ success: false, error: 'Chỉ chủ quán đổi nhãn "Mới" của App', code: 'CHI_CHU_QUAN' });
      if (chuanSoNgay(settings[KHOA_SO_NGAY]) === null) {
        return res.status(400).json({ success: false, error: 'Số ngày nhãn "Mới" là số nguyên từ 0 đến 365 (0 = tắt)', code: 'CAI_DAT_KHONG_HOP_LE' });
      }
    }
    // DONG-Y-2: "Bắt buộc đồng ý Chính sách riêng tư từ bản số" — thẻ App khách hàng, CHỈ chủ quán; số nguyên 0–9999 (0 = tắt). Từ chối TRƯỚC khi ghi gì.
    if (KHOA_DONG_Y in settings) {
      if (req.user.role !== 'owner') return res.status(403).json({ success: false, error: 'Chỉ chủ quán đổi bắt buộc đồng ý chính sách', code: 'CHI_CHU_QUAN' });
      if (chuanBatBuoc(settings[KHOA_DONG_Y]) === null) {
        return res.status(400).json({ success: false, error: 'Số bản bắt buộc là số nguyên từ 0 đến 9999 (0 = tắt)', code: 'CAI_DAT_KHONG_HOP_LE' });
      }
    }

    // DANH-GIA-1: khoá danh_gia_* (link Google, công tắc mời) chỉ chủ quán đổi.
    if (Object.keys(settings).some((key) => key.startsWith('danh_gia_')) && !duocLam(req.user, 'qt_hoa_don')) {
      return res.status(403).json({ success: false, error: 'Chỉ chủ quán đổi cài đặt đánh giá Google', code: 'CHI_CHU_QUAN' });
    }

    // VI-QUA-1 (A1): quà chào mừng — CHỈ chủ quán đổi; số tiền / số ngày là số nguyên ≥ 1 hoặc rỗng; trạng thái SAU khi lưu (gửi kèm hoặc đã lưu)
    // mà đang bật thì phải đủ hai số (mặc định trống + tắt, chủ quán 03.12 4c). Từ chối TRƯỚC khi ghi gì.
    if (Object.keys(settings).some((key) => key.startsWith('qua_chao_mung_'))) {
      if (!duocLam(req.user, 'qt_qua')) return res.status(403).json({ success: false, error: 'Chỉ chủ quán đổi quà chào mừng', code: 'CHI_CHU_QUAN' });
      const sau = async (k) => (k in settings ? settings[k] : (await queryOne('SELECT value FROM pos_settings WHERE key = ?', [k]))?.value);
      const sai = [KHOA_QUA.soTien, KHOA_QUA.soNgay].some((k) => k in settings && String(settings[k] ?? '').trim() !== '' && soDuong(settings[k]) === null)
        || (KHOA_QUA.bat in settings && !['0', '1'].includes(String(settings[KHOA_QUA.bat])))
        || (String(await sau(KHOA_QUA.bat)) === '1' && !(soDuong(await sau(KHOA_QUA.soTien)) && soDuong(await sau(KHOA_QUA.soNgay))));
      if (sai) {
        return res.status(400).json({ success: false, error: 'Quà chào mừng: nhập số tiền và số ngày (số nguyên dương) rồi mới bật', code: 'CAI_DAT_KHONG_HOP_LE' });
      }
    }

    // GIOI-THIEU-1 (A1): giới thiệu bạn bè — CHỈ chủ quán đổi (chat bàn 46 Q3); bật cần hai mẫu đang bật, trần 1–999. Từ chối TRƯỚC khi ghi gì.
    if (Object.keys(settings).some((key) => key.startsWith('gioi_thieu_'))) {
      if (!duocLam(req.user, 'qt_qua')) return res.status(403).json({ success: false, error: 'Chỉ chủ quán đổi cài đặt giới thiệu bạn bè', code: 'CHI_CHU_QUAN' });
      const loiGT = await gioiThieu.kiemCaiDat(settings);
      if (loiGT) return res.status(400).json({ success: false, error: loiGT, code: 'CAI_DAT_KHONG_HOP_LE' });
    }

    // HD-1: mục bắt buộc của hoá đơn (tên quán, số bill, tổng, thanh toán) không ẩn được; số tờ chỉ 1 hoặc 2 — từ chối TRƯỚC khi ghi gì
    const anBatBuoc = KHONG_AN_DUOC.filter((k) => ['true', '1'].includes(String(settings['invoice_an_' + k])));
    if (anBatBuoc.length) {
      return res.status(400).json({ success: false, error: 'Mục này luôn phải có trên hoá đơn, không ẩn được: ' + anBatBuoc.join(', '), code: 'KHOA_KHONG_AN_DUOC' });
    }
    if ('invoice_so_to' in settings && !['1', '2'].includes(String(settings.invoice_so_to))) {
      return res.status(400).json({ success: false, error: 'Số tờ hoá đơn chỉ là 1 hoặc 2', code: 'SO_TO_KHONG_HOP_LE' });
    }
    // UUDAI-1: "dùng chung với giá hạng" theo loại mã chỉ nhận '0' | '1' — kiểm HẾT trước khi ghi khoá nào. KHO-2a: công tắc duyệt cũng vậy. WALLET-1: công tắc thẻ Ví cũng vậy.
    const khoaSai = Object.entries(settings).find(([key, value]) => (key.startsWith('uudai_chung_hang_') || key === 'kho_px_nv_can_duyet' || key === KHOA_HOA_DON_HIEN
      || key === KHOA_BAN_KHONG_KIEM || key === KHOA_XOA_TK || key === KHOA_THE_VI || key === KHOA_DOI_QUA)
      && !['0', '1'].includes(String(value)));
    if (khoaSai) {
      return res.status(400).json({ success: false, error: `Cài đặt ${khoaSai[0]} chỉ nhận 0 hoặc 1`, code: 'CAI_DAT_KHONG_HOP_LE' });
    }
    // KHO-2b: hạn mức đặt hàng / dùng nội bộ (đồng) — số nguyên ≥ 0, sai một khoá thì không ghi khoá nào.
    const hanMucSai = Object.entries(settings).find(([key, value]) => ['kho_han_muc_dat_hang', 'kho_han_muc_noi_bo'].includes(key) && !/^\d+$/.test(String(value).trim()));
    if (hanMucSai) {
      return res.status(400).json({ success: false, error: `Cài đặt ${hanMucSai[0]} phải là số đồng nguyên ≥ 0`, code: 'CAI_DAT_KHONG_HOP_LE' });
    }
    // KH-MUA-1 + AM-THANH-1: tiếng báo của từng việc — bật 0/1, tiếng có sẵn hoặc tai:<id>, âm lượng nguyên 0–100 (sai âm lượng thì Web Audio lỗi im lặng).
    const chuongSai = khoaAmThanhSai(settings);
    if (chuongSai) return res.status(400).json({ success: false, error: `Cài đặt ${chuongSai} không hợp lệ`, code: 'CAI_DAT_KHONG_HOP_LE' });
    // KHO-IN-1: khổ + số bản in phiếu kho — sai một khoá thì không ghi khoá nào.
    const inPhieuSai = khoaInPhieuSai(settings);
    if (inPhieuSai) return res.status(400).json({ success: false, error: `Cài đặt ${inPhieuSai} không hợp lệ`, code: 'CAI_DAT_KHONG_HOP_LE' });
    // KH-API-2: giờ hoạt động (gio_hd_*) — cùng luật: sai một khoá thì không ghi khoá nào.
    const loiGio = kiemCaiDat(settings);
    if (loiGio) return res.status(400).json({ success: false, error: loiGio, code: 'CAI_DAT_KHONG_HOP_LE' });
    // MANKHACH-1: màn khách (man_khach_*) — cùng luật: sai một khoá thì không ghi khoá nào.
    const loiMan = kiemManKhach(settings);
    if (loiMan) return res.status(400).json({ success: false, error: loiMan, code: 'CAI_DAT_KHONG_HOP_LE' });
    // DANH-GIA-1: đánh giá Google (danh_gia_*) — cùng luật; bật cần link Google hợp lệ (kiểm trên giá trị gộp kho + yêu cầu).
    const loiDanhGia = await danhGia.kiemCaiDat(settings);
    if (loiDanhGia) return res.status(400).json({ success: false, error: loiDanhGia, code: 'CAI_DAT_KHONG_HOP_LE' });
    // GIAO-1: giao hàng (giao_*) — cùng luật; điểm lấy hàng chỉ đặt qua POST /giao-hang/diem-lay (chọn gợi ý Ahamove).
    const loiGiao = kiemGiaoHang(settings);
    if (loiGiao) return res.status(400).json({ success: false, error: loiGiao, code: 'CAI_DAT_KHONG_HOP_LE' });

    // VOUCHER-2: số voucher tối đa mỗi đơn — số nguyên 1…trần (VOUCHER-3: trần một nguồn voucherCode.VOUCHER_TOI_DA; máy chủ chặn VUOT_SO_VOUCHER theo số này).
    if ('voucher_toi_da' in settings && !(/^\d+$/.test(String(settings.voucher_toi_da).trim()) && Number(settings.voucher_toi_da) >= 1
      && Number(settings.voucher_toi_da) <= VOUCHER_TOI_DA.tran)) {
      return res.status(400).json({ success: false, error: `Số voucher tối đa mỗi đơn phải là số nguyên từ 1 đến ${VOUCHER_TOI_DA.tran}`, code: 'CAI_DAT_KHONG_HOP_LE' });
    }
    // TOPPING-2: số phần tối đa mỗi topping / ly — rỗng (= về mặc định) hoặc số nguyên 1…trần; cùng vị từ với đường đọc (chuanToiDaPhan).
    if (KHOA_TOI_DA_PHAN in settings && String(settings[KHOA_TOI_DA_PHAN]).trim() !== '' && chuanToiDaPhan(settings[KHOA_TOI_DA_PHAN]) === null) {
      return res.status(400).json({ success: false, error: `Số phần tối đa mỗi topping phải là số nguyên từ 1 đến ${TOPPING_PHAN_TRAN} (để trống = mặc định)`, code: 'CAI_DAT_KHONG_HOP_LE' });
    }
    // VOUCHER-2 (Q2): mẫu voucher cho ưu đãi khách mới — id mẫu (số nguyên dương) hoặc rỗng (chưa chọn → nhận mã báo UU_DAI_CHUA_CO_MAU).
    if ('signup_mau_voucher_id' in settings && !/^(\d{1,9})?$/.test(String(settings.signup_mau_voucher_id ?? '').trim())) {
      return res.status(400).json({ success: false, error: 'Mẫu voucher khách mới không hợp lệ', code: 'CAI_DAT_KHONG_HOP_LE' });
    }

    // QUAN-TT-1: thông tin quán (store_* + store_web_an_*) — email / link Google Maps / trần độ dài; sai một khoá thì không ghi khoá nào.
    const quan = thongTinQuan.kiemCaiDat(settings);
    if (quan.loi) return res.status(400).json({ success: false, ...quan.loi });
    Object.assign(settings, quan.sach);   // ghi dạng đã chuẩn (cắt khoảng trắng, link dạng chuẩn)

    let updated = 0;
    const timestamp = getNow();

    // NHATKY-CAIDAT-1: mọi khoá ghi trong MỘT giao dịch + nhật ký (trước đây ghi rời từng khoá — hỏng giữa chừng thì ghi dở)
    await nk.ghi(req, { cua: 'cai_dat', man: 'Cài đặt chung', chup: (tx) => nk.chupKhoa(tx, Object.keys(settings), true) }, async (tx) => {
      for (const [key, value] of Object.entries(settings)) {
        // QUAN-TT-1 (A3): null cho chữ riêng của bill = XOÁ khoá → hoá đơn về theo Thông tin quán (docChu coi khoá có mặt, kể cả rỗng, là chữ riêng)
        if (value === null && thongTinQuan.KHOA_CHU_RIENG.includes(key)) {
          await tx.run('DELETE FROM pos_settings WHERE key = ?', [key]);
          updated++;
          continue;
        }
        await tx.run(`INSERT INTO pos_settings (key, value, updated_at) VALUES (?, ?, ?)
          ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`, [key, String(value), timestamp]);
        updated++;
      }
    });

    res.json({
      success: true,
      message: `Đã cập nhật ${updated} cài đặt`,
      updated
    });
  } catch (err) {
    if (nk.traLoi(res, err)) return;
    console.error('PUT settings error:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// ═══════════════════════════════════════════════════════════════════════════
// POST /api/pos/settings/logo - Upload logo cửa hàng
// Lưu dạng base64 trong database. QUYEN-RA-1: cổng manage_settings như PUT /settings, kiểm TRƯỚC khi nhận tệp.
// ═══════════════════════════════════════════════════════════════════════════
router.post('/logo', authenticate, checkPermission('manage_settings'), nhanLogo, async (req, res) => {
  try {
    // Kiểm tra quyền
    if (!['owner', 'manager'].includes(req.user.role)) {
      return res.status(403).json({ success: false, error: 'Không có quyền upload logo' });
    }

    if (!req.file) {
      return res.status(400).json({ success: false, error: 'Không có file được upload' });
    }

    if (req.file.size > LOGO_TOI_DA_BYTE) return res.status(413).json(LOI_LOGO_QUA_TO);

    // Chuyển sang base64
    const base64 = `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`;
    
    // Lưu vào database
    const timestamp = getNow();
    await nk.ghi(req, LOGO, (tx) => tx.run(`INSERT INTO pos_settings (key, value, updated_at) VALUES ('store_logo', ?, ?)
      ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`, [base64, timestamp]));

    // Kiểm đã lưu: chỉ hỏi ĐỘ DÀI (không đọc lại cả dòng base64 qua mạng tới Turso — LOGO-TAI-1)
    const daLuu = await queryOne("SELECT length(value) AS n FROM pos_settings WHERE key = 'store_logo'");
    if (!daLuu || Number(daLuu.n) !== base64.length) {
      console.error('Logo save verification FAILED - độ dài trong DB không khớp sau khi ghi');
      return res.status(500).json({
        success: false,
        error: 'Logo upload thất bại - không lưu được vào database. Vui lòng thử lại.',
        code: 'LOGO_KHONG_LUU'
      });
    }

    res.json({
      success: true,
      message: 'Đã upload logo thành công',
      data: {
        size: req.file.size,
        mimetype: req.file.mimetype
      }
    });
  } catch (err) {
    console.error('Upload logo error:', err);
    res.status(500).json(loiMayChuLogo(err));
  }
});

// ═══════════════════════════════════════════════════════════════════════════
// DELETE /api/pos/settings/logo - Xóa logo. QUYEN-RA-1: cổng manage_settings như PUT /settings.
// ═══════════════════════════════════════════════════════════════════════════
router.delete('/logo', authenticate, checkPermission('manage_settings'), async (req, res) => {
  try {
    // Kiểm tra quyền
    if (!['owner', 'manager'].includes(req.user.role)) {
      return res.status(403).json({ success: false, error: 'Không có quyền xóa logo' });
    }

    const timestamp = getNow();
    await nk.ghi(req, LOGO, (tx) => tx.run(`UPDATE pos_settings SET value = '', updated_at = ? WHERE key = 'store_logo'`, [timestamp]));

    res.json({ success: true, message: 'Đã xóa logo' });
  } catch (err) {
    console.error('Delete logo error:', err);
    res.status(500).json(loiMayChuLogo(err));
  }
});

// ═══════════════════════════════════════════════════════════════════════════
// GET /api/pos/settings/invoice/next-number - Lấy số hóa đơn tiếp theo
// Format: 00001/2026
// ═══════════════════════════════════════════════════════════════════════════
router.get('/invoice/next-number', authenticate, async (req, res) => {
  try {
    res.json({ success: true, data: await soHoaDonKeTiep() });   // P17: cùng hàm với in qua trạm (utils/soHoaDonIn.js)
  } catch (err) {
    console.error('Get next invoice number error:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// ═══════════════════════════════════════════════════════════════════════════
// POST /api/pos/settings/invoice/log - Lưu log in hóa đơn
// ═══════════════════════════════════════════════════════════════════════════
router.post('/invoice/log', authenticate, async (req, res) => {
  try {
    const { order_id, order_code, invoice_number, paper_size = '80mm', print_type = 'print' } = req.body;

    if (!order_id || !order_code || !invoice_number) {
      return res.status(400).json({ 
        success: false, 
        error: 'Thiếu thông tin: order_id, order_code, invoice_number' 
      });
    }

    // Lưu log + gắn số vào đơn — P17: cùng hàm với in qua trạm (utils/soHoaDonIn.js)
    const id = await ghiLogHoaDon({ order_id, order_code, invoice_number, paper_size, print_type,
      printed_by: req.user.id, printed_by_name: req.user.display_name || req.user.username });

    res.json({
      success: true,
      message: 'Đã lưu log in hóa đơn',
      data: {
        id,
        invoice_number
      }
    });
  } catch (err) {
    console.error('Save invoice log error:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// ═══════════════════════════════════════════════════════════════════════════
// GET /api/pos/settings/invoice/logs - Lấy danh sách log in hóa đơn
// ═══════════════════════════════════════════════════════════════════════════
router.get('/invoice/logs', authenticate, async (req, res) => {
  try {
    const { from_date, to_date, limit = 100, offset = 0 } = req.query;

    let sql = `
      SELECT il.*, o.total, o.customer_name, o.customer_phone
      FROM pos_invoice_logs il
      LEFT JOIN pos_orders o ON il.order_id = o.id
      WHERE il.is_deleted = 0
    `;
    const params = [];

    if (from_date) {
      sql += ' AND DATE(il.printed_at) >= DATE(?)';
      params.push(from_date);
    }
    if (to_date) {
      sql += ' AND DATE(il.printed_at) <= DATE(?)';
      params.push(to_date);
    }

    sql += ' ORDER BY il.printed_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));

    const logs = await query(sql, params);

    // Đếm tổng
    let countSql = `
      SELECT COUNT(*) as total 
      FROM pos_invoice_logs 
      WHERE is_deleted = 0
    `;
    const countParams = [];
    if (from_date) {
      countSql += ' AND DATE(printed_at) >= DATE(?)';
      countParams.push(from_date);
    }
    if (to_date) {
      countSql += ' AND DATE(printed_at) <= DATE(?)';
      countParams.push(to_date);
    }
    const countResult = await queryOne(countSql, countParams);

    res.json({
      success: true,
      data: logs,
      pagination: {
        total: countResult?.total || 0,
        limit: parseInt(limit),
        offset: parseInt(offset)
      }
    });
  } catch (err) {
    console.error('Get invoice logs error:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// ═══════════════════════════════════════════════════════════════════════════
// DELETE /api/pos/settings/invoice/logs/:id - Xóa log hóa đơn (soft delete)
// Chỉ Owner được xóa
// ═══════════════════════════════════════════════════════════════════════════
router.delete('/invoice/logs/:id', authenticate, async (req, res) => {
  try {
    // Kiểm tra quyền - chỉ owner
    if (req.user.role !== 'owner') {
      return res.status(403).json({ success: false, error: 'Chỉ Owner được xóa log hóa đơn' });
    }

    const { id } = req.params;

    // Soft delete
    await run(`
      UPDATE pos_invoice_logs 
      SET is_deleted = 1, deleted_at = ?, deleted_by = ?
      WHERE id = ?
    `, [getNow(), req.user.id, id]);

    res.json({ success: true, message: 'Đã xóa log hóa đơn' });
  } catch (err) {
    console.error('Delete invoice log error:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// ═══════════════════════════════════════════════════════════════════════════
// DELETE /api/pos/settings/invoice/logs - Xóa nhiều log hóa đơn
// Body: { ids: [1, 2, 3] }
// ═══════════════════════════════════════════════════════════════════════════
router.delete('/invoice/logs', authenticate, async (req, res) => {
  try {
    // Kiểm tra quyền - chỉ owner
    if (req.user.role !== 'owner') {
      return res.status(403).json({ success: false, error: 'Chỉ Owner được xóa log hóa đơn' });
    }

    const { ids } = req.body;

    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ success: false, error: 'Thiếu danh sách IDs' });
    }

    // Soft delete nhiều records
    const placeholders = ids.map(() => '?').join(',');
    await run(`
      UPDATE pos_invoice_logs 
      SET is_deleted = 1, deleted_at = ?, deleted_by = ?
      WHERE id IN (${placeholders})
    `, [getNow(), req.user.id, ...ids]);

    res.json({ 
      success: true, 
      message: `Đã xóa ${ids.length} log hóa đơn` 
    });
  } catch (err) {
    console.error('Bulk delete invoice logs error:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// ═══════════════════════════════════════════════════════════════════════════
// GET /api/pos/settings/invoice/stats - Thống kê hóa đơn
// ═══════════════════════════════════════════════════════════════════════════
router.get('/invoice/stats', authenticate, async (req, res) => {
  try {
    const currentYear = Number(getToday().slice(0, 4));   // GIO-VN-1: năm theo giờ VN
    // BUG-FIX (09.08.2026, phát hiện lúc rà soát toàn hệ thống): dùng đúng getToday() thay vì
    // new Date().toISOString() (giờ UTC) — nếu không, thống kê "hôm nay" sai lệch trong khung
    // 0h-7h sáng giờ VN mỗi ngày (đếm nhầm sang ngày hôm qua). Mức độ thấp (chỉ ảnh hưởng số
    // liệu thống kê hiển thị, không đụng tiền), nhưng cùng lỗi nên vá luôn cho nhất quán.
    const today = getToday();

    // Tổng số hóa đơn năm nay
    const yearTotal = await queryOne(`
      SELECT COUNT(*) as count 
      FROM pos_invoice_logs 
      WHERE invoice_number LIKE ? AND is_deleted = 0
    `, [`%/${currentYear}`]);

    // Tổng số hóa đơn hôm nay
    const todayTotal = await queryOne(`
      SELECT COUNT(*) as count 
      FROM pos_invoice_logs 
      WHERE DATE(printed_at) = DATE(?) AND is_deleted = 0
    `, [today]);

    // Thống kê theo khổ giấy
    const byPaperSize = await query(`
      SELECT paper_size, COUNT(*) as count 
      FROM pos_invoice_logs 
      WHERE is_deleted = 0
      GROUP BY paper_size
    `);

    res.json({
      success: true,
      data: {
        year: currentYear,
        year_total: yearTotal?.count || 0,
        today_total: todayTotal?.count || 0,
        by_paper_size: byPaperSize
      }
    });
  } catch (err) {
    console.error('Get invoice stats error:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
