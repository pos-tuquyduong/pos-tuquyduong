/**
 * NHATKY-CAIDAT-1 — MỘT hàm ghi nhật ký thay đổi Cài đặt: ai · lúc · màn › mục: cũ → mới (bảng pos_nhat_ky_cai_dat, bước nâng cấp 076).
 * - `boc(tx, req, { cua, man, chup }, lam)`: chụp TRƯỚC → `lam(tx)` ghi thật → chụp SAU → ghi CHỈ mục thật đổi, CÙNG giao dịch (khuôn nhatKyDon.js:
 *   truyền tx → lỗi thì ném, rollback cả lượt). `ghi(req, opts, lam)` = boc trong một giao dịch mới (trongGiaoDich) cho cửa chưa có giao dịch.
 * - `chup(tx, kq)` trả { [doi_tuong]: { ten, man?, cot: { khoa: giá trị } } } — dựng bằng chupKhoa (pos_settings) / chupDong (dòng cấu hình). Lần chụp
 *   TRƯỚC chạy với kq = undefined: cửa TẠO mới trả {} khi chưa có id.
 * - Bí mật (BI_MAT, so ĐÚNG tên — `tai_khoan` chứa "khoa") và ảnh (ANH) không bao giờ ghi giá trị: "đã đổi" / "đã xoá".
 * - Giữ GIU_THANG tháng: mỗi lần ghi xoá dòng cũ hơn trong CÙNG giao dịch (khuôn chongTrung.donMaCu — Render ngủ, không hẹn giờ).
 * - Khôi phục (chủ quán + PIN) đi CHÍNH cửa cũ: `choKhoiPhuc(cua)` đứng trong chuỗi của cửa K, kiểm trước giao dịch → req.khoiPhuc; boc kiểm
 *   TRONG giao dịch: giá trị trước = `moi` của dòng (người khác vừa đổi / vừa khôi phục → 409 DA_DOI_SAU), sau khi ghi CHỈ đúng mục đó đổi và bằng `cu`
 *   (→ 400 KHOI_PHUC_SAI). Cửa không có choKhoiPhuc bỏ qua `khoi_phuc_tu` (lưu như thường, không ghi là khôi phục).
 */
const { dangTest, nemKhoa } = require('../ban_that/nguCanh');
const { queryOne } = require('../database');
const { getNow } = require('./helpers');
const { duocLam, xacNhanPin, CHI_CHU } = require('./quyenThem');   // QUYEN-THEM-1

const BANG = 'pos_nhat_ky_cai_dat';
const GIU_THANG = 12;
const BI_MAT = new Set(['password', 'pin_bam', 'ma_bam', 'khoa_bam', 'khoa_sao_luu_pos', 'khoa_chi_mai', 'zalo_access_token', 'email_smtp_pass']);   // + hai khoá bí mật có sẵn trong pos_settings (database.js mặc định)
const ANH = new Set(['phien_ban', 'store_logo', 'am_thanh']);
const TIEN = new Set(['moc', 'price', 'gia_ban_rieng', 'gia_rieng', 'khach_tra', 'vao_tk', 'max_discount', 'min_order', 'don_toi_thieu', 'tran', 'kho_han_muc_dat_hang',
  'kho_han_muc_noi_bo']);
// Cửa có "Khôi phục" (chủ quán duyệt 10.12, Q2 + Q3: Giờ vàng từng khoá) → mục nào khôi phục được.
const KHOI_PHUC_DUOC = {
  cai_dat: (k) => k.startsWith('flash_') || k === 'doi_qua_bat',   // + công tắc đổi điểm lấy quà (DOI-QUA-TAT-1)
  tiers: (k) => !k.startsWith('tier_') && k !== 'is_active', goi_nap: () => true, menh_gia: () => true, mau_voucher: () => true, quyen: () => true,
  gia_loat: (k) => k === 'price', mon: (k) => k === 'price' || k === 'gia_ban_rieng',
};
// Màn của khoá pos_settings (PUT /settings dùng chung ~20 màn) — tiền tố đầu tiên khớp thắng; không khớp → 'Cài đặt chung'.
const MAN_THEO_KHOA = [
  [/^flash_/, 'Giờ vàng'], [/^gio_hd_/, 'Giờ mở cửa'], [/^man_khach_/, 'Màn khách'], [/^giao_/, 'Giao hàng'], [/^(invoice_|store_logo$)/, 'In bill & tem'],
  [/^store_/, 'Thông tin quán'], [/^danh_gia_/, 'Đánh giá Google'], [/^qua_chao_mung_/, 'Quà chào mừng'], [/^gioi_thieu_/, 'Giới thiệu bạn bè'],
  [/^(nhandiem_|signup_|uudai_)/, 'Điểm & quà'], [/^voucher_/, 'Mẫu voucher'], [/^tb_/, 'Thông báo khách'], [/^(kho_|in_phieu_|topping_)/, 'Kho › Cài đặt kho'],
  [/^(am_thanh_|chuong_|don_app_chuong_)/, 'Âm thanh'], [/^(the_vi_bat|hoa_don_hien|so_ngay_mon_moi|kh_cho_xoa_tai_khoan|doi_qua_bat)$/, 'App khách hàng'],
  [/^ma_quay_/, 'App khách hàng'],   // OTP-QUAY-2: giới hạn cấp mã đăng nhập App ở quầy
  [/^(tier_)/, 'Hạng thành viên'], [/^(ct_tuoi_)/, 'Chương trình'], [/^quang_cao_/, 'Quảng cáo trên App'],
];
const manCuaKhoa = (k) => (MAN_THEO_KHOA.find(([re]) => re.test(k)) || [null, 'Cài đặt chung'])[1];

/** Chữ gọn để so / lưu: null giữ null; JSON đối tượng / mảng → xếp khoá cố định, không khoảng trắng. */
function gon(v) {
  if (v === null || v === undefined) return null;
  const s = typeof v === 'object' ? JSON.stringify(v) : String(v);
  if (!/^\s*[[{]/.test(s)) return s;
  try { return JSON.stringify(xep(JSON.parse(s))); } catch (e) { return s; }
}
const xep = (o) => (Array.isArray(o) ? o.map(xep) : o && typeof o === 'object'
  ? Object.fromEntries(Object.keys(o).sort().map((k) => [k, xep(o[k])])) : o);
const kieuCua = (k) => (BI_MAT.has(k) ? 'bi_mat' : ANH.has(k) ? 'anh' : TIEN.has(k) ? 'tien' : null);

/** Ảnh chụp các khoá pos_settings (khoá vắng = null). `manTheoKhoa` CHỈ cho PUT /settings (một cửa ~20 màn): màn suy theo tên khoá; cửa khác giữ màn của cửa. */
async function chupKhoa(tx, khoa, manTheoKhoa = false) {
  const ds = [...new Set(khoa)];
  if (!ds.length) return {};
  const co = new Map((await tx.query(`SELECT key, value FROM pos_settings WHERE key IN (${ds.map(() => '?').join(', ')})`, ds)).map((r) => [r.key, r.value]));
  return Object.fromEntries(ds.map((k) => [k, { ten: k, ...(manTheoKhoa ? { man: manCuaKhoa(k) } : {}), cot: { [k]: co.has(k) ? co.get(k) : null } }]));
}
/** Ảnh chụp dòng cấu hình: câu SELECT trả `_id` (đối tượng), `_ten` (tên hiển thị) + các cột cần theo dõi. */
async function chupDong(tx, sql, thamSo = []) {
  return Object.fromEntries((await tx.query(sql, thamSo)).map(({ _id, _ten, ...cot }) => [String(_id), { ten: _ten == null ? String(_id) : String(_ten), cot }]));
}

// Tên đời thường của cột / khoá cho dòng "Màn › Mục: cũ → mới" (N2/N5: "Hồng Tân Sinh · giá: 25.000 → 27.000"). PHỦ MỌI CỘT các bộ chụp đọc
// (bài thử T15a dò mọi chupDong + mọi dòng sinh ra); khoá pos_settings (hàng trăm khoá, ~20 màn) chỉ có tên cho khoá hay sửa — còn lại giữ tên máy.
const TEN_COT = {
  // KENH-1a: Kênh bán — % lưu PHẦN NGHÌN (25% = 250)
  tien_to: 'tiền tố', mau: 'màu', cong_pn: 'cộng giá (phần nghìn)', phi_pn: 'phí sàn (phần nghìn)', thue_pn: 'thuế (phần nghìn)', gia_rieng: 'giá riêng', ban_san: 'bán trên sàn',
  ai_duyet: 'người duyệt', allowed: 'cho phép', ap_dung: 'áp dụng cho', ap_dung_ids: 'món / nhóm áp dụng', bat: 'bật', bat_dau: 'bắt đầu',
  can_xem_giay_to: 'cần xem giấy tờ', cac_thu: 'các thứ trong tuần', cach_co: 'cách có hạng', category: 'nhóm', che_do: 'chế độ',
  chi_tai_quan: 'chỉ tại quán', chinh_chu: 'chính chủ', cho_ban_thieu: 'cho bán khi thiếu', chu: 'chữ', chu_dai: 'chữ dài', chu_nut: 'chữ nút', code: 'mã', con: 'còn lại',
  cong_dung: 'công dụng', cong_thuc: 'công thức', dang_bat: 'đang bật', dang_dung: 'đang dùng', de_biet: 'để biết', den_gio: 'đến giờ', den_ngay: 'đến ngày',
  description: 'mô tả', dich: 'đích đến', dinh_muc: 'định mức', discount_percent: '% giảm', discount_type: 'kiểu giảm', discount_value: 'mức giảm',
  display_name: 'tên hiển thị', don_toi_thieu: 'đơn tối thiểu', don_vi: 'đơn vị', du_lieu: 'dữ liệu', gia_ban_rieng: 'giá bán riêng', gia_tri: 'giá trị',
  ghi_chu: 'ghi chú', ghi_chu_nhanh: 'ghi chú nhanh', giam_ca_don_pt: '% giảm cả đơn', giam_con_lai_pt: '% giảm phần còn lại', giao: 'giao cho',
  gio_han: 'giờ hạn', gioi_han_ky: 'giới hạn theo kỳ', gioi_han_so: 'số lần tối đa', gioi_thieu: 'giới thiệu', goi: 'gói thời hạn', han_ngay: 'hạn (ngày)', he_so_diem: 'hệ số điểm',
  han_thang: 'hạn (tháng)', hao_hut_cho_phep: 'hao hụt cho phép', het_han_phut: 'hết hạn (phút)', huong_dan_pha: 'cách pha', hien_app: 'hiện trên App', hien_quay: 'hiện ở quầy',
  id: 'mã số', im_ngoai_gio: 'im ngoài giờ', ip: 'địa chỉ máy in', is_active: 'đang bật', is_special_group: 'nhóm đặc biệt', ket_thuc: 'kết thúc',
  khach_tra: 'khách trả', kiem_hang_ngay: 'kiểm hằng ngày', kieu: 'kiểu', kieu_ngay: 'kiểu ngày', km_toi_da_thang: 'khuyến mãi tối đa / tháng',
  lech_cho_phep: '% lệch cho phép', loai: 'loại', ma: 'mã', ma_bam: 'khoá trạm in', ma_mon: 'món', max_discount: 'giảm tối đa', me_ghi: 'ghi chú mẻ',
  me_ra: 'mẻ ra', mien_gia_toi_da: 'giá miễn tối đa', mien_so_mon: 'số món miễn', min_order: 'đơn tối thiểu', mo_ta: 'mô tả', name: 'tên',
  nguyen_lieu_id: 'nguyên liệu', nhom_id: 'nhóm', nhu_cau: 'nhu cầu', notes: 'ghi chú', package_items: 'món trong gói', password: 'mật khẩu',
  phien_ban: 'ảnh / tệp', phu: 'chữ phụ', pin_bam: 'PIN', points_cost: 'điểm đổi', price: 'giá', quyen_loi: 'quyền lợi', role: 'vai trò',
  sdt: 'số điện thoại', so_luu: 'số lưu', so_ma: 'số mã', sort_order: 'thứ tự', special_discount_percent: '% giảm nhóm đặc biệt', tao_luc: 'tạo lúc',
  ten: 'tên', thanh_phan: 'thành phần', thanh_phan_id: 'thành phần', thanh_vien: 'món trong nhóm', the_chat: 'thể chất', thu_tu: 'thứ tự',
  tich_diem: 'tích điểm', tieu_de: 'tiêu đề', tong_luot: 'tổng lượt', topping_cho_mon: 'topping cho món', total_qty: 'tổng số lượng', tran: 'trần',
  trang_thai: 'trạng thái', tu_gio: 'từ giờ', tu_ngay: 'từ ngày', unit: 'bán theo', usage_limit: 'số lần dùng tối đa', uu_tien: 'ưu tiên',
  valid_days: 'hạn (ngày)', valid_from: 'hiệu lực từ', valid_to: 'hiệu lực đến', vao_tk: 'vào tài khoản', youtube: 'video YouTube',
  // CT-1b: chương trình đặc biệt (khuôn chung) + công tắc món
  giam_pt: '% giảm các món còn lại', mien_nhom: 'nhóm được miễn', mien_mon: 'món được miễn', ten_nguoi: 'người được miễn', giay_to: 'giấy tờ',
  kenh: 'kênh bán', cong_hang: 'cộng giảm hạng', hang_pt: '% giảm theo hạng', cho_voucher: 'cho dùng voucher tiền', khong_vao_ct: 'không vào chương trình khuyến mãi',
  // COMBO-1a: chương trình kiểu Combo
  gia: 'giá combo', o: 'các ô món', mua_kem: 'món mua kèm',
  // khoá pos_settings hay sửa
  flash_enabled: 'bật Giờ vàng', flash_start: 'giờ bắt đầu', flash_end: 'giờ kết thúc', flash_percent: '% giảm Giờ vàng', flash_product_keys: 'món áp dụng', flash_mon_gia: 'mức giảm từng món',
  store_name: 'tên quán', store_address: 'địa chỉ', store_phone: 'số điện thoại', store_slogan: 'khẩu hiệu', store_tax_id: 'mã số thuế', store_logo: 'logo',
  tier_round_to: 'làm tròn tới', tier_round_mode: 'cách làm tròn', khoa_sao_luu_pos: 'khoá sao lưu tự động', khoa_chi_mai: 'khoá Linh Mai', kho_don_vi_ban: 'đơn vị bán quán thêm',
  zalo_access_token: 'mã truy cập Zalo', email_smtp_pass: 'mật khẩu email', doi_qua_bat: 'cho khách đổi quà',
  // DONVI-1a: hộ kinh doanh (cửa ho_kd)
  ten_ho_kd: 'tên hộ kinh doanh', nguoi_dai_dien: 'người đại diện', ma_so_thue: 'mã số thuế', dia_chi: 'địa chỉ', so_dkhkd: 'số GCN đăng ký hộ kinh doanh',
  ngay_cap_dkhkd: 'ngày cấp', noi_cap_dkhkd: 'nơi cấp', ho_lich: 'khung giờ tự đổi hộ', ho_mac_dinh: 'hộ mặc định (ngoài khung giờ)', ho_doi_tay: 'đổi hộ ngay',
  loai_hinh: 'loại hình tính thuế', moc: 'mốc doanh thu năm', cac_loai: 'các loại hình và tỷ lệ', da_nop: 'đã nộp thuế',   // THUE-MAU-1
  bao_cao_khung_gio: 'khung giờ báo cáo',   // BAOCAO-KM-1
  ho_tong_mau: 'tông màu theo hộ', ho_dong_bill: 'dòng hộ kinh doanh trên bill', ho_tien_dau_ket: 'tiền đầu két theo hộ',
};
const tenMuc = (ten, khoa) => { const t = TEN_COT[khoa] || khoa; return ten === khoa ? t : `${ten} · ${t}`; };
const giauGiaTri = (k, moi) => (kieuCua(k) === 'bi_mat' || kieuCua(k) === 'anh' ? [null, moi === null ? 'đã xoá' : 'đã đổi'] : null);
/** Cả dòng của mục thêm mới / xoá: "tên đời thường: giá trị · …" — bỏ bí mật / ảnh và ô trống. */
const dongChu = (cot) => Object.entries(cot).filter(([k, v]) => (!kieuCua(k) || kieuCua(k) === 'tien') && v !== null && v !== '')
  .map(([k, v]) => `${TEN_COT[k] || k}: ${gon(v)}`).join(' · ') || null;

/** Hai ảnh chụp → các mục thật đổi. Đối tượng mới / mất → MỘT mục `_tao` / `_xoa` (giá trị = cả dòng, bỏ bí mật / ảnh). */
function khac(truoc, sau, man) {
  const ra = [];
  for (const id of new Set([...Object.keys(truoc), ...Object.keys(sau)])) {
    const a = truoc[id], b = sau[id];
    const o = b || a;
    const chung = { doi_tuong: id, man: o.man || man };
    if (!a || !b) { ra.push({ ...chung, khoa: a ? '_xoa' : '_tao', ten_muc: o.ten, cu: a ? dongChu(a.cot) : null, moi: b ? dongChu(b.cot) : null, kieu: null }); continue; }
    for (const k of new Set([...Object.keys(a.cot), ...Object.keys(b.cot)])) {
      const cu = gon(a.cot[k]), moi = gon(b.cot[k]);
      if (cu === moi) continue;
      const giau = giauGiaTri(k, moi);
      ra.push({ ...chung, khoa: k, ten_muc: tenMuc(o.ten, k), cu: giau ? giau[0] : cu, moi: giau ? giau[1] : moi, kieu: kieuCua(k) });
    }
  }
  return ra;
}

const loiNk = (status, code, error) => Object.assign(new Error(error), { nhatKy: [status, code, error] });
/** Lỗi khôi phục ném từ boc → gửi { error, code }; trả true nếu đã gửi (catch của cửa K gọi đầu tiên). */
const traLoi = (res, err) => !!(err && err.nhatKy && res.status(err.nhatKy[0]).json({ error: err.nhatKy[2], code: err.nhatKy[1] }));

function kiemKhoiPhuc(d, dong, truoc) {
  const ma = (x) => `${x.doi_tuong}|${x.khoa}`;
  const dangCo = gon(truoc[d.doi_tuong]?.cot?.[d.khoa]);
  if (dangCo !== d.moi) throw loiNk(409, 'DA_DOI_SAU', 'Mục này đã được đổi sau dòng nhật ký đó — tải lại để xem giá trị đang dùng');
  if (dong.length !== 1 || ma(dong[0]) !== ma(d) || dong[0].moi !== d.cu) throw loiNk(400, 'KHOI_PHUC_SAI', 'Khôi phục chỉ được đưa đúng mục này về giá trị cũ');
}

async function boc(tx, req, { cua, man, chup }, lam) {
  const truoc = await chup(tx);
  const kq = await lam(tx);
  if (kq && (kq.huy || kq.loi)) return kq;
  const dong = khac(truoc, await chup(tx, kq), man);
  const kp = req.khoiPhuc || null;
  if (kp) kiemKhoiPhuc(kp, dong, truoc);
  const luc = getNow();
  for (const d of dong) {
    await tx.run(`INSERT INTO ${BANG} (luc, ai, vai_tro, man, cua, doi_tuong, khoa, ten_muc, cu, moi, kieu, khoi_phuc_tu) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [luc, req.user?.username ?? null, req.user?.role ?? null, d.man, cua, d.doi_tuong, d.khoa, d.ten_muc, d.cu, d.moi, d.kieu, kp ? Number(kp.id) : null]);
  }
  if (dong.length) await tx.run(`DELETE FROM ${BANG} WHERE luc < strftime('%Y-%m-%dT%H:%M:%S', ?, ?)`, [luc, `-${GIU_THANG} months`]);
  return kq;
}
/** Mọi cửa sửa Cài đặt đi qua đây → BAN-THAT-1: lúc test chặn Ở ĐÂY, cửa mới không lọt. */
const ghi = async (req, opts, lam) => (dangTest() ? nemKhoa('cai_dat') : ghiThat(req, opts, lam));
const ghiThat = (req, opts, lam) => require('../routes/wallets').trongGiaoDich((tx) => boc(tx, req, opts, lam));   // nạp lười: wallets.js nạp gián tiếp file này

/** Dòng này khôi phục được không (cửa K, mục cho phép, có giá trị cũ, không bí mật / ảnh, không phải tạo / xoá cả đối tượng). */
const khoiPhucDuoc = (d) => !!(d && KHOI_PHUC_DUOC[d.cua] && KHOI_PHUC_DUOC[d.cua](d.khoa) && d.cu !== null && !d.kieu?.match(/^(bi_mat|anh)$/)
  && !String(d.khoa).startsWith('_'));

/** QUYEN-THEM-1 (soát vòng 1): cửa mà thân tự đòi PIN CHỦ QUÁN / chỉ chủ quán (tiers: kiemPinChuQuan; quyen: "Ai được làm gì") — quản lý được trao
 *  qt_khoi_phuc KHÔNG khôi phục ở đây (gõ PIN duyệt vào PIN chủ quán sẽ tốn lượt của PIN chủ quán cả quán). MỘT vị từ cho cờ khoi_phuc_duoc lẫn cổng. */
const CUA_CHI_CHU_KHOI_PHUC = new Set(['tiers', 'quyen']);
const nguoiKhoiPhucDuoc = (user, cua) => duocLam(user, 'qt_khoi_phuc') && (duocLam(user, CHI_CHU) || !CUA_CHI_CHU_KHOI_PHUC.has(cua));
/** QUYEN-THEM-1 (soát vòng 2, luật 5 "không có quyền thì không hiện"): cổng của từng cửa đích — CÙNG middleware đứng trước nk.choKhoiPhuc(cửa) ở route
 *  (bài thử D-KP4 so bằng). Mã qt_* / CHI_CHU = quyền thêm (duocLam); còn lại = ô "Ai được làm gì" (quaO). QT_KHOA: khoá khôi phục được mà thân cửa
 *  đòi quyền thêm riêng (settings.js: doi_qua_bat → qt_ban_khong_kiem). */
const CONG_CUA = { cai_dat: 'manage_settings', mon: 'sua_mon_gia', gia_loat: 'sua_mon_gia', mau_voucher: 'manage_promotions', tiers: 'manage_promotions',
  goi_nap: 'qt_goi_nap', menh_gia: 'qt_goi_nap', quyen: CHI_CHU };
const QT_KHOA = { cai_dat: { doi_qua_bat: 'qt_ban_khong_kiem' } };
/** Người này khôi phục được dòng `d` qua đúng cửa cũ (chưa xét dòng — khoiPhucDuoc): qt_khoi_phuc + cửa không chỉ chủ quán + qua cổng cửa đích. → boolean */
async function nguoiKhoiPhucDong(csdl, user, d) {
  const ma = CONG_CUA[d?.cua], rieng = QT_KHOA[d?.cua]?.[d?.khoa];
  if (!ma || !nguoiKhoiPhucDuoc(user, d.cua) || (rieng && !duocLam(user, rieng))) return false;
  return ma === CHI_CHU || ma.startsWith('qt_') ? duocLam(user, ma) : require('../middleware/auth').quaO(csdl, user, ma);   // nạp lười: tránh vòng nạp
}

/** Chặn trước cửa K: thân có `khoi_phuc_tu` → chủ quán + PIN + dòng của ĐÚNG cửa này, khôi phục được → req.khoiPhuc. Không có → đi tiếp như thường. */
const choKhoiPhuc = (cua) => async (req, res, next) => {
  const id = req.body?.khoi_phuc_tu;
  if (id === undefined || id === null) return next();
  try {
    // QUYEN-THEM-1: chủ quán (PIN chủ quán) hoặc quản lý được trao qt_khoi_phuc (PIN duyệt); cửa đích vẫn tự kiểm quyền của nó (đứng trước middleware này).
    // Chặn TRƯỚC khi đọc PIN — người không khôi phục được không tốn lượt gõ của ai.
    if (!nguoiKhoiPhucDuoc(req.user, cua)) return res.status(403).json({ error: 'Chỉ chủ quán khôi phục giá trị cũ', code: 'CHI_CHU_QUAN' });
    const sai = await xacNhanPin(req.user, req.body?.pin);
    if (sai) return res.status(sai[0]).json({ error: sai[2], code: sai[1] });
    const d = Number.isSafeInteger(Number(id)) ? await queryOne(`SELECT * FROM ${BANG} WHERE id = ?`, [Number(id)]) : null;
    if (!d || d.cua !== cua || !khoiPhucDuoc(d)) return res.status(400).json({ error: 'Dòng nhật ký này không khôi phục được ở đây', code: 'KHONG_KHOI_PHUC_DUOC' });
    req.khoiPhuc = d;
    return next();
  } catch (e) {
    return require('../routes/wallets').loiGhi(res, e);
  }
};

/** Giá trị cũ của dòng ở dạng thân yêu cầu: Cài đặt chung giữ chữ (pos_settings là chữ); cửa khác: số → số, JSON → đối tượng. */
const COT_CHU = new Set(['ten', 'name', 'quyen_loi']);   // cột chữ của cửa K (gói nạp / mệnh giá / mẫu voucher: ten · món: name · hạng: name, quyen_loi)
function giaTriCu(d) {
  if (d.cua === 'cai_dat' || COT_CHU.has(d.khoa)) return d.cu;   // tên gói / quyền lợi "2024" vẫn là chữ
  if (/^-?\d+(\.\d+)?$/.test(d.cu)) return Number(d.cu);
  if (/^[[{]/.test(d.cu)) { try { return JSON.parse(d.cu); } catch (e) { return d.cu; } }
  return d.cu;
}
/** Yêu cầu khôi phục dòng `d` qua CHÍNH cửa cũ (N3): { method, url (sau /api/pos), body } — quầy gửi lại kèm pin + khoi_phuc_tu. Đối tượng không còn → null.
 *  Hạng thẻ gửi lại CẢ hạng (cửa đòi đủ) + cách làm tròn đang dùng; giá loạt cần khoá SX + "nhóm đặc biệt" đang có (cửa ghi cả hai). */
async function yeuCauKhoiPhuc(d, csdl) {
  const v = giaTriCu(d), id = String(d.doi_tuong).split(':').pop();
  const put = (url, body) => ({ method: 'PUT', url, body });
  switch (d.cua) {
    case 'cai_dat': return put('/settings', { settings: { [d.khoa]: v } });
    case 'goi_nap': return put(`/goi-nap/${id}`, { [d.khoa]: v });
    case 'menh_gia': return put(`/gift-card/menh-gia/${id}`, { [d.khoa]: v });
    case 'mau_voucher': return put(`/rewards/mau/${id}`, { [d.khoa]: v });
    case 'mon': return put(`/kho/mon/${id}`, { [d.khoa]: v });
    case 'quyen': {
      const [vai, ...quyen] = String(d.doi_tuong).split('.');
      return put(`/users/permissions/${vai}`, { permissions: { [quyen.join('.')]: v === 1 } });
    }
    case 'gia_loat': {
      const p = await csdl.queryOne('SELECT sx_product_type, sx_product_id, is_special_group FROM pos_products WHERE id = ?', [Number(id)]);
      return p && put('/products/batch/prices', { products: [{ ...p, price: v }] });
    }
    case 'tiers': {
      const t = await csdl.queryOne(`SELECT id, name, discount_percent, special_discount_percent, sort_order, cach_co, goi, quyen_loi FROM pos_membership_tiers
        WHERE id = ? AND is_active = 1`, [Number(id)]);
      if (!t) return null;
      let goi = [];
      try { goi = JSON.parse(t.goi || '[]'); } catch (e) { goi = []; }
      return put('/tiers', { tiers: [{ ...t, goi, [d.khoa]: v }] });   // LAM-TRON-1: PUT /tiers không còn nhận round_to / round_mode
    }
    default: return null;
  }
}

module.exports = { yeuCauKhoiPhuc, BANG, GIU_THANG, BI_MAT, TEN_COT, KHOI_PHUC_DUOC, MAN_THEO_KHOA, manCuaKhoa, gon, chupKhoa, chupDong, khac, boc, ghi, traLoi, khoiPhucDuoc, nguoiKhoiPhucDuoc, nguoiKhoiPhucDong, CONG_CUA, QT_KHOA, CUA_CHI_CHU_KHOI_PHUC, choKhoiPhuc };
