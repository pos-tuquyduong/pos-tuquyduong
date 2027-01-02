/**
 * hoaDon.js — dựng nội dung hoá đơn bố cục mới từ dữ liệu của GET /api/pos/hoa-don/:id (HD-1).
 *
 * HÀM THUẦN: đầu vào là dữ liệu hoá đơn (máy chủ tính, ở đây KHÔNG tính tiền) + cài đặt, đầu ra là danh sách dòng cần vẽ.
 * Không chạm DOM, mạng, đồng hồ. Phần vẽ nằm ở components/InvoicePreview.jsx (HoaDonTo). Bài thử: cong_cu/thu_HD1.js.
 * Chữ: mỗi chữ một khoá `invoice_chu_<khoá>`, ẩn = `invoice_an_<khoá>`; thiếu khoá → chữ cũ (store_*, invoice_thank_you…) → mặc định ở đây.
 */
import { chuKhach, chuDien, TEN_KHACH_LE_LUU } from './chuKhach.js';   // CHU-KHACH-1: chữ khách đọc ngoài bộ invoice_chu_* (Cài đặt › Chữ gửi khách)

import { diaChiHien } from './diaChi.js';   // SO-DIA-CHI-1 (đuôi .js: bài thử nạp thẳng file bằng import của Node)

export const GIOI_HAN_CHU = 42;   // giấy 58 mm
export const GIOI_HAN_TEM = 40;   // khớp TEM_TOI_DA_KY_TU của inPhieu.js
export const SO_TO_MAC_DINH = 2;
export const KHOA_DIA_CHI_KH = 'invoice_kh_url';
export const KHOA_SO_TO = 'invoice_so_to';
// Máy chủ (routes/hoaDon.js KHONG_AN_DUOC) giữ bản sao của danh sách này — bài thử so hai bên.
export const KHONG_AN = [
  'ten_quan', 'so_bill', 'lien_khach', 'lien_luu', 'in_lai', 'da_huy', 'da_hoan',
  'gia_goc', 'giam_hang', 'giam_flash', 'giam_ma', 'phi_giao', 'tong',
  'tieu_de_tt', 'tu_tk', 'tu_tk_me', 'ck', 'tm', 'ghi_no', 'dua_tra',
  'tem_in_lai',
  'ct_o', 'ct_tieu_de_mien', 'ct_tieu_de_giam', 'ct_tieu_de_ca_don', 'ct_dong_mien', 'ct_dong_giam',   // CT-1c: chỉ ct_da_xem, ct_khong_diem ẩn được
];

// LAM-TRON-1: chữ các dòng làm tròn tiền mặt — dòng tiền, không ẩn / không sửa được (như dòng sàn KENH-1a), nên không vào bộ invoice_chu_*.
// Chữ CỐ ĐỊNH: dòng gộp của bill trong App (ctGon — hợp đồng /api/kh) và dòng dưới combo tắt điểm. Bill quầy đơn chương trình: 8 chữ ct_* sửa được ở Cài đặt (CT-1c).
const CHU_CT = { giam: (ten) => `Chương trình ${ten || ''}`.trim(), khong_diem: 'ĐƠN CHƯƠNG TRÌNH — KHÔNG TÍCH ĐIỂM' };

export const CHU_LAM_TRON = {
  lam_tron: 'Làm tròn (tiền mặt)', phai_tra: 'THANH TOÁN', tien_le_vi: 'Tiền lẻ cộng vào ví', so_du_vi: 'Số dư ví sau đơn',
  // LAM-TRON-1b: mã bill 8 số nhận cả điểm lẫn tiền thừa trong App; han = "trước 10:05 18/12" (hanMa)
  tien_thua: (tien, han) => `Tiền thừa +${tien} — nhập mã bill trong App ${han}`,
  ma_tien_thua: (tien) => `MÃ NHẬN TIỀN THỪA +${tien}`,
  nhap_ma: (han) => `Nhập mã trong App ${han}`,   // dòng riêng dưới mã trong ô (bản mẫu) — dòng tiêu đề ô giữ ≤ 42 ký tự
};

// TIEN-THUA-2: quầy không đủ tiền trả lại — khách để lại (vào ví / nhận qua mã bill). Dòng tiền, không ẩn / không sửa được (như CHU_LAM_TRON).
export const CHU_TIEN_THOI = {
  tien_thoi_vi: 'Tiền trả lại vào ví',
  tien_thoi: (tien, han) => `Tiền trả lại +${tien} — nhập mã bill trong App ${han}`,
};

/** LAM-TRON-1b: mã 8 số in 2 nhóm "4821 7730" (dễ đọc, dễ gõ); mã khác (6 ký tự cũ) giữ nguyên. */
export const nhomMa = (ma) => {
  const s = String(ma ?? '');
  return /^\d{8}$/.test(s) ? `${s.slice(0, 4)} ${s.slice(4)}` : s;
};
/** "2026-12-18T10:05:30" → "10:05 18/12" (giờ VN máy chủ trả, không đổi múi). Không đọc được → ''. */
export const gioHetHan = (s) => {
  const m = /^\d{4}-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})/.exec(String(s || ''));
  return m ? `${m[3]}:${m[4]} ${m[2]}/${m[1]}` : '';
};
const hanMa = (m) => (gioHetHan(m?.het_han_luc) ? `trước ${gioHetHan(m.het_han_luc)}` : `trong ${m?.han_gio ?? 24} giờ`);

export const CHU_MAC_DINH = {
  ten_quan: 'TỨ QUÝ ĐƯỜNG', dia_chi: '', so_bill: 'SỐ BILL', lien_khach: 'GIAO KHÁCH', lien_luu: 'LƯU QUẦY',
  chu_qr: 'Quét để tải App Tứ Quý Đường',
  gia_goc: 'Giá gốc', giam_hang: 'Giảm hạng {hang} {phan_tram}%', giam_flash: 'Giảm Giờ vàng', giam_ma: 'Giảm mã / quà',
  phi_giao: 'Phí giao Ahamove', tong: 'TỔNG HÓA ĐƠN',
  tieu_de_tt: 'THANH TOÁN', tu_tk: 'Từ tài khoản', tu_tk_me: 'Từ tài khoản mẹ', ck: 'Chuyển khoản (payOS)', tm: 'Tiền mặt',
  ghi_no: 'Ghi nợ', dua_tra: 'Khách đưa / Trả lại',
  tieu_de_diem: 'ĐIỂM THƯỞNG', diem_truoc: 'Điểm trước đơn', diem_doi: 'Đổi quà', diem_cong: 'Cộng đơn này', diem_co: 'Điểm hiện có',
  nhan_he_so: '×{he_so}',   // DIEM-HESO-3 (5B): nhãn cạnh tên món có hệ số > 1 (máy chủ chỉ gửi he_so_diem khi đơn có tích điểm)
  ma_diem: 'MÃ NHẬN ĐIỂM +{diem} điểm', ma_uu_dai: 'MÃ ƯU ĐÃI KHÁCH MỚI (nhập trong {gio} giờ)',
  cam_on: 'Cảm ơn {ten_khach}!', chinh_sach: 'Ly có vấn đề? Báo quầy trong ngày để đổi.', ghi_chu: '',
  da_huy: 'ĐƠN ĐÃ HUỶ', da_hoan: 'ĐƠN ĐÃ HOÀN TIỀN', in_lai: 'IN LẠI · LẦN {lan}', nhan_khach: 'Khách', nhan_nv: 'NV',
  tem_dau: '', tem_chan: '', tem_in_lai: 'IN LẠI',
  // CT-1c — bill đơn chương trình đặc biệt
  ct_o: 'CHƯƠNG TRÌNH: {ten_ct}', ct_da_xem: 'Đã xem {giay_to} · NV {nv}', ct_tieu_de_mien: '{nguoi} — MIỄN {so} MÓN', ct_tieu_de_giam: 'NGƯỜI ĐI CÙNG — GIẢM {pt}%',
  ct_tieu_de_ca_don: 'GIẢM {pt}% CẢ ĐƠN', ct_dong_mien: 'Miễn {so} món ({nguoi})', ct_dong_giam: 'Giảm {pt}% các món còn lại', ct_khong_diem: 'ĐƠN CHƯƠNG TRÌNH — KHÔNG TÍCH ĐIỂM',
};

// Nhóm hiển thị ở màn Cài đặt: [tên nhóm, [[khoá, nhãn]…]]
export const NHOM_CHU = [
  ['Đầu hoá đơn', [['ten_quan', 'Tên quán'], ['dia_chi', 'Địa chỉ · SĐT'], ['so_bill', 'Chữ trên số bill'], ['lien_khach', 'Nhãn tờ khách'], ['lien_luu', 'Nhãn tờ lưu'], ['chu_qr', 'Chữ cạnh QR'], ['da_huy', 'Chữ khi đơn huỷ'], ['da_hoan', 'Chữ khi đơn hoàn tiền'], ['in_lai', 'Dòng IN LẠI'], ['nhan_khach', 'Nhãn dòng khách'], ['nhan_nv', 'Nhãn nhân viên']]],
  ['Tiền hàng', [['gia_goc', 'Dòng giá gốc'], ['giam_hang', 'Dòng giảm hạng'], ['giam_flash', 'Dòng giảm Giờ vàng'], ['giam_ma', 'Dòng giảm mã / quà'], ['phi_giao', 'Dòng phí giao'], ['tong', 'Dòng tổng']]],
  ['Thanh toán', [['tieu_de_tt', 'Tiêu đề mục'], ['tu_tk', 'Trả từ tài khoản'], ['tu_tk_me', 'Trả từ tài khoản mẹ'], ['ck', 'Chuyển khoản'], ['tm', 'Tiền mặt'], ['ghi_no', 'Ghi nợ'], ['dua_tra', 'Khách đưa / trả lại']]],
  ['Điểm thưởng', [['tieu_de_diem', 'Tiêu đề mục'], ['diem_truoc', 'Điểm trước đơn'], ['diem_doi', 'Đổi quà'], ['diem_cong', 'Điểm cộng'], ['diem_co', 'Điểm hiện có'], ['ma_diem', 'Ô mã nhận điểm (khách lẻ)'], ['ma_uu_dai', 'Ô mã ưu đãi (khi không có điểm)'], ['nhan_he_so', 'Nhãn nhân điểm cạnh tên món']]],
  ['Chân hoá đơn', [['cam_on', 'Lời cảm ơn'], ['chinh_sach', 'Chính sách'], ['ghi_chu', 'Ghi chú thêm']]],
  ['Chương trình đặc biệt', [['ct_o', 'Ô tên chương trình · {ten_ct}'], ['ct_da_xem', 'Dòng đã xem giấy tờ · {giay_to} {nv}'], ['ct_tieu_de_mien', 'Tiêu đề món miễn · {nguoi} {so}'],
    ['ct_tieu_de_giam', 'Tiêu đề món giảm · {pt}'], ['ct_tieu_de_ca_don', 'Tiêu đề khi giảm cả đơn · {pt}'], ['ct_dong_mien', 'Dòng tiền miễn món · {so} {nguoi}'],
    ['ct_dong_giam', 'Dòng tiền giảm món còn lại · {pt}'], ['ct_khong_diem', 'Dòng không tích điểm']]],
  ['Tem ly', [['tem_dau', 'Dòng đầu tem'], ['tem_chan', 'Dòng cuối tem'], ['tem_in_lai', 'Nhãn IN LẠI trên tem']]],
];

// LOI-NHO-1 B: chữ MẶC ĐỊNH cũ đã đổi — quầy còn lưu đúng chữ cũ (máy chủ gieo sẵn: database.js) thì đọc thành chữ mới; chủ quán tự gõ khác thì giữ.
export const CHU_MAC_DINH_CU = { giam_flash: 'Giảm Flash sale' };   // xuất cho bài thử seed ↔ client (cong_cu/thu_HD1.js E6)

// Khoá cũ của cài đặt hoá đơn (trước HD-1) — chữ chủ quán đã sửa không được mất khi chưa có khoá mới
const KHOA_CU = { ten_quan: 'store_name', cam_on: 'invoice_thank_you', chinh_sach: 'invoice_policy', ghi_chu: 'invoice_note' };

const co = (o, k) => Object.prototype.hasOwnProperty.call(o || {}, k);
const laBat = (v) => v === true || v === 'true' || v === '1' || v === 1;

/** Chữ + cờ ẩn của từng dòng. Mục không ẩn được (KHONG_AN) luôn hiện, dù cài đặt ghi ẩn. */
export function docChu(settings) {
  const s = settings || {};
  const chu = {};
  const an = {};
  for (const k of Object.keys(CHU_MAC_DINH)) {
    let v = CHU_MAC_DINH[k];
    if (co(s, `invoice_chu_${k}`)) v = String(s[`invoice_chu_${k}`] ?? '');
    else if (k === 'dia_chi') v = [s.store_address, s.store_phone].map((x) => String(x || '').trim()).filter(Boolean).join(' · ');
    else if (KHOA_CU[k] && co(s, KHOA_CU[k]) && (k !== 'ten_quan' || String(s[KHOA_CU[k]]).trim())) v = String(s[KHOA_CU[k]] ?? '');
    if (v === CHU_MAC_DINH_CU[k]) v = CHU_MAC_DINH[k];
    if (KHONG_AN.includes(k) && !String(v).trim()) v = CHU_MAC_DINH[k];   // xoá trắng chữ của mục bắt buộc = không ẩn được, dùng chữ mặc định
    chu[k] = v;
    an[k] = !KHONG_AN.includes(k) && laBat(s[`invoice_an_${k}`]);
  }
  return { chu, an };
}

/**
 * Chữ mặc định khi bấm Reset: mọi chữ về CHU_MAC_DINH, trừ tên quán + địa chỉ/SĐT — hai thứ này mặc định theo quán (store_*),
 * nên Reset không được xoá địa chỉ hay đè tên quán bằng hằng số.
 */
export function chuMacDinhCuaQuan(caiDat) {
  const s = caiDat || {};
  const { chu } = docChu({ store_name: s.store_name, store_address: s.store_address, store_phone: s.store_phone });
  return { ...CHU_MAC_DINH, ten_quan: chu.ten_quan, dia_chi: chu.dia_chi };
}

/**
 * Khoá chữ phải GHI khi lưu sau Reset: tất cả, trừ tên quán + địa chỉ/SĐT nếu chưa từng bị ghi đè (chúng vẫn theo store_* — ghim bản sao
 * tĩnh sẽ làm đổi tên/địa chỉ quán ở Cài đặt không còn đổi bill).
 */
export function khoaChuGhiKhiReset(caiDat) {
  return Object.keys(CHU_MAC_DINH).filter((k) => !['ten_quan', 'dia_chi'].includes(k) || co(caiDat, `invoice_chu_${k}`));
}

/**
 * Cài đặt "như thể đã lưu" từ trạng thái đang sửa ở màn Cài đặt (c = { chu, an, soTo, khUrl }): xem trước bill VÀ tem/phiếu dùng chung,
 * để mọi chữ sửa (kể cả dòng đầu/cuối/IN LẠI của tem) hiện ngay.
 */
export function caiDatTuChuDangSua(caiDat, c) {
  const chuAn = Object.keys(CHU_MAC_DINH).flatMap((k) => [[`invoice_chu_${k}`, c.chu[k]], [`invoice_an_${k}`, c.an[k]]]);
  return { ...caiDat, ...Object.fromEntries(chuAn), [KHOA_SO_TO]: c.soTo, [KHOA_DIA_CHI_KH]: c.khUrl };
}

/**
 * Đủ điều kiện in — nút In VÀ "Tự mở in sau thanh toán" dùng CHUNG vị từ này: bảng nhóm món đã sẵn, và dữ liệu hoá đơn đã về
 * (hoặc cửa hoá đơn lỗi → bố cục cũ). In sớm hơn sẽ ra bố cục cũ một tờ, không QR, không IN LẠI.
 */
export const sanSangIn = ({ sanSang, coId, hd, hdLoi }) => !!sanSang && (!coId || !!hd || !!hdLoi);

/** Số tờ mỗi lần in: 1 hoặc 2 (mặc định 2). */
export function soToTuCaiDat(settings) {
  const n = Number(settings?.[KHOA_SO_TO]);
  return n === 1 ? 1 : n === 2 ? 2 : SO_TO_MAC_DINH;
}

/** Điền {ten_khach} {hang} {phan_tram} {diem} {gio} {het_han} {ma} {lan} {he_so} và {ten_ct} {nguoi} {so} {pt} {giay_to} {nv} (đơn chương trình); trường thiếu → rỗng. */
export function dienChu(text, mau = {}) {
  const khongCoPhanTram = mau.phan_tram === undefined || mau.phan_tram === null || mau.phan_tram === '';   // nhãn "Giảm hạng Vàng 10%" → "Giảm hạng Vàng"
  return String(khongCoPhanTram ? String(text ?? '').replace(/ *\{phan_tram\} *%?/g, ' ') : text ?? '').replace(/\{(ten_khach|hang|phan_tram|diem|gio|het_han|ma|lan|he_so|ten_ct|nguoi|so|pt|giay_to|nv)\}/g, (_, k) => (mau[k] === undefined || mau[k] === null ? '' : String(mau[k])))
    .replace(/[ \t]{2,}/g, ' ').replace(/ +([%,.!])/g, '$1').trim();
}

// Chữ cạnh QR nằm trong cột hẹp dưới QR và tự xuống dòng → không có giới hạn một dòng.
export const gioiHanChu = (khoa) => (khoa === 'chu_qr' ? Infinity : String(khoa).startsWith('tem_') ? GIOI_HAN_TEM : GIOI_HAN_CHU);
const MAU_DEM = { ten_khach: 'Chị Hoa', hang: 'Vàng', phan_tram: 10, diem: 7, gio: 24, het_han: 'trước 10:05 18/12', lan: 2, he_so: '1,5',
  ten_ct: 'Học sinh giỏi', nguoi: 'Học sinh', so: 1, pt: 50, giay_to: 'giấy khen', nv: 'Thu ngân' };

/** Đếm ký tự của dòng sau khi điền chữ tự điền mẫu: quá giới hạn → báo đỏ (giấy 58 mm = 42). */
export function demChu(text, gioiHan = GIOI_HAN_CHU) {
  const dai = dienChu(text, MAU_DEM).length;
  return { dai, gioiHan, qua: dai > gioiHan };
}

export const cat = (s, n = GIOI_HAN_TEM) => (String(s).length > n ? String(s).slice(0, n - 1) + '…' : String(s));

/** LOI-NHO-1 C: MỘT hàm số kiểu Việt "107.750" (dấu chấm hàng nghìn, không theo ngôn ngữ máy) — số điểm dùng thẳng, số tiền thêm "đ". */
export function dinhDangSo(n) {
  const x = Math.round(Number(n) || 0);
  return (x < 0 ? '−' : '') + String(Math.abs(x)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}
export function dinhDangTien(n) {
  return dinhDangSo(n) + 'đ';
}
const soDiem = (n) => dinhDangSo(n).replace('−', '-');   // bill giữ dấu trừ "-" như cũ
const co_dau = (n) => (n > 0 ? '+' : '') + soDiem(n);

/** Dạng chữ cho máy in lệnh thô không có gạch ngang: "Giá gốc 96.000 → 86.400". */
export function chuGiaGoc(goc, hang) {
  const so = (n) => dinhDangTien(n).replace(/đ$/, '');
  return `Giá gốc ${so(goc)} → ${so(hang)}`;
}

/**
 * Đường dẫn đăng ký App KH để in thành QR. Mẫu có `{ma}`: có mã → thay mã; không mã → bỏ cả phần `ma={ma}` khỏi đường dẫn.
 * Mẫu trống / không phải http(s) → '' (KHÔNG in QR chết).
 */
export function duongQr(mau, ma) {
  const m = String(mau ?? '').trim();
  if (!/^https?:\/\/\S+$/i.test(m)) return '';
  if (ma) return m.replace(/\{ma\}/g, encodeURIComponent(String(ma)));
  return m
    .replace(/([?&])ma=\{ma\}(&?)/, (_, sep, amp) => (amp ? sep : ''))
    .replace(/\{ma\}/g, '');
}

const gioHienThi = (s) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})[T ](\d{1,2}):(\d{2})/.exec(String(s || ''));
  return m ? `${m[4].padStart(2, '0')}:${m[5]} ${m[3]}/${m[2]}/${m[1]}` : '';
};

/**
 * "LẦN n" của MỌI tờ in lại (bill, tem, phiếu pha chế) ở MỌI đường (trình duyệt, trạm in, "In bằng máy này"): n = số lần đã in bill + 1,
 * tối thiểu 2 (lần in lại đầu tiên là lần thứ hai). Một công thức — hai đường không được ra hai số khác nhau (luật 4 bản mẫu).
 */
export const soLanInLai = (hd) => Math.max(2, (Number(hd?.so_lan_in) || 0) + 1);

/**
 * GIAM-DOT-1 — tiền của bill DỰ PHÒNG (InvoicePreview — khi GET /hoa-don lỗi; InvoicePrint chép trường từ đơn, cùng tên cột pos_orders).
 * Giá dòng in (tier_price = giá CUỐI) đã gồm Giờ vàng, đợt và hạng → "Tiền hàng" = tạm tính trừ ba khoản đó; "Chiết khấu" chỉ còn phần
 * mã / voucher — đợt không lẫn vào Chiết khấu.
 */
export function tienDuPhong(d) {
  const so = (x) => Number(x) || 0;
  const trongGia = so(d?.flash_discount) + so(d?.giam_dot) + so(d?.tier_discount) + so(d?.giam_ct);   // CT-1c: giá dòng đã gồm giá chương trình
  return { tienHang: so(d?.subtotal) - trongGia, chietKhau: so(d?.discount) - trongGia };
}

/**
 * DON-HOP-1 — phí giao của một đơn từ dữ liệu GET /hoa-don/:id: MỘT hàm cho tờ in (dungHoaDon) và chi tiết đơn ở màn Đơn.
 * `phi_giao` của máy chủ = phần KHÁCH TRẢ; phí GỐC = phần khách trả + giảm voucher ship + giảm mã Ahamove. Các dòng
 * (+gốc − giamAha − giamShip) cộng lại đúng phần khách trả, nên cộng cùng tiền hàng ra đúng Tổng cộng.
 */
export function phiGiaoCuaHoaDon(hd) {
  const tien = hd?.tien || {};
  const giamShip = Math.max(0, Number(tien.giam_ship) || 0);
  const giamAha = Math.max(0, Number(hd?.giao?.giam_aha) || 0);
  return { goc: (Number(tien.phi_giao) || 0) + giamShip + giamAha, giamAha, giamShip };
}

/**
 * COMBO-1b — gom các dòng LIỀN NHAU cùng `combo_so` thành một nhóm: [{ cb, ds: [[dòng, vị trí gốc]] }]; dòng thường → nhóm một dòng, cb = null.
 * `combo` = khối combo lúc bán của đơn (GET /orders/:id, /hoa-don/:id: [{ so, ten, so_luong, gia, chenh, tich_diem, … }]) — tên + giá KHÔNG đọc combo hôm nay.
 * Thiếu sổ (dữ liệu hỏng) → tên "Combo". MỘT hàm cho bill, bill dự phòng, chi tiết đơn.
 */
export function gomCombo(dong, combo) {
  const ra = [];
  (dong || []).forEach((x, i) => {
    const so = x.combo_so ?? null, cuoi = ra[ra.length - 1];
    if (so != null && cuoi?.cb && cuoi.cb.so === so) { cuoi.ds.push([x, i]); return; }
    ra.push({ cb: so == null ? null : (combo || []).find((c) => c.so === so) || { so, ten: 'Combo', thanh_phan: [], tich_diem: true }, ds: [[x, i]] });
  });
  return ra;
}
/** Chữ món bên trong combo: "Trà (L) (+5.000đ)" — chênh theo thứ tự món chính trong sổ combo. */
export const tenTrongCombo = (ten, cb, thu) => { const chenh = Number(cb?.thanh_phan?.[thu]?.chenh) || 0; return chenh > 0 ? `${ten} (+${dinhDangTien(chenh)})` : ten; };

/** Giá một đơn vị khách đã trả của dòng đơn CHƯƠNG TRÌNH — cùng thứ tự giaHang.giaDong của máy chủ (0 = món miễn). */
const giaCtDong = (x) => x.tier_unit_price ?? x.gia_ct;
/** COMBO-1b: dòng bảng Sản phẩm của chi tiết đơn — combo MỘT dòng (tiền gồm topping, cùng số với các dòng máy chủ ghi), món bên trong `con` không ghi tiền riêng. */
export const dongChiTiet = (don) => gomCombo(don.items, don.combo).flatMap(({ cb, ds }) => {
  if (!cb) return ds.map(([x]) => (x.gia_ct == null ? x : { ...x, unit_price: giaCtDong(x), total_price: giaCtDong(x) * x.quantity }));   // CT-1c: đơn chương trình hiện giá đã trả
  const tien = ds.reduce((s, [x]) => s + (x.total_price || x.unit_price * x.quantity), 0), sl = cb.so_luong || 1;
  let thu = 0;
  return [{ la_combo: true, product_name: cb.ten, quantity: sl, unit_price: Math.round(tien / sl), total_price: tien },
    ...ds.map(([x]) => ({ ...x, con: true, ...(x.dong_cha_id == null ? { chu_chenh: tenTrongCombo('', cb, thu++) } : {}) }))];
});

/** COMBO-1b: các dòng `mon` của tờ → combo MỘT dòng (tên, số lượng, tiền — KHÔNG gồm topping), món bên trong + topping thụt vào (`con`), combo tắt điểm
 *  thêm dòng "không tích điểm" ngay dưới. Tiền dòng combo + tiền topping = đúng tổng các dòng máy chủ chụp. */
function monGomCombo(monGoc, dongTo, combo, coDiem = true) {
  return gomCombo(monGoc, combo).flatMap(({ cb, ds }) => {
    if (!cb) return ds.map(([, i]) => dongTo[i]);
    const chinh = ds.filter(([x]) => x.topping_cua == null);
    const cong = (ten) => chinh.reduce((s, [x]) => s + Number(x[ten] || 0), 0);
    const tien = cong('thanh_tien'), goc = cong('thanh_tien_goc');
    let thu = 0;
    return [
      { combo: true, sl: cb.so_luong ?? chinh[0][0].so_luong, ten: cb.ten, nhan_he_so: '', ghi_chu: chinh.map(([x]) => x.ghi_chu).filter(Boolean).join(', '),
        gia_goc: goc, gia_hang: tien < goc ? tien : null, tien: dinhDangTien(tien), tien_goc: tien < goc ? dinhDangTien(goc) : '', chu_giam: tien < goc ? chuGiaGoc(goc, tien) : '' },
      ...(cb.tich_diem || !coDiem ? [] : [{ con: true, khong_diem: true, ten: CHU_CT.khong_diem, ghi_chu: '', tien: '', tien_goc: '', chu_giam: '' }]),
      ...ds.map(([x, i]) => (x.topping_cua != null ? { ...dongTo[i], con: true }
        : { ...dongTo[i], con: true, ten: tenTrongCombo(dongTo[i].ten, cb, thu++), ghi_chu: '', tien: '', tien_goc: '', chu_giam: '' })),
    ];
  });
}

/** CT-1c: biến tự điền của đơn chương trình (chữ + số LÚC BÁN, từ sổ của đơn). */
const bienCt = (ct) => ({ ten_ct: ct.ten, nguoi: ct.ten_nguoi || 'Người được miễn', so: ct.so_mien, pt: ct.pt, giay_to: ct.giay_to || '', nv: ct.nv || '' });
/**
 * CT-1c: các dòng `mon` của đơn chương trình → giá chương trình (giá gốc gạch → 0đ / giá giảm, như dòng giá hạng) + `tieu_de` ở dòng đầu mỗi phần:
 * món miễn · món người đi cùng · hoặc MỘT tiêu đề "giảm cả đơn" khi chương trình không miễn món. Topping đi theo ly của nó. Chương trình không giảm phần còn lại (0%):
 * tiêu đề phần đó chỉ giữ chữ trước dấu "—".
 */
function monHaiPhan(monGoc, dongTo, ct, chu) {
  const bien = bienCt(ct);
  const phanCua = (x) => (ct.so_mien === 0 ? 'ca_don' : (x.topping_cua == null ? x : monGoc[x.topping_cua]).ct_phan === 'mien' ? 'mien' : 'giam');
  const tieuDe = { ca_don: () => dienChu(chu.ct_tieu_de_ca_don, bien), mien: () => dienChu(chu.ct_tieu_de_mien, { ...bien, nguoi: bien.nguoi.toUpperCase() }),
    giam: () => dienChu(ct.pt > 0 ? chu.ct_tieu_de_giam : chu.ct_tieu_de_giam.split(' — ')[0], bien) };
  let truoc = null;
  return dongTo.map((m, i) => {
    const x = monGoc[i], phan = phanCua(x), giam = x.thanh_tien_ct < x.thanh_tien_goc;
    const ra = { ...m, gia_hang: giam ? x.gia_hang ?? x.gia_ct : null, tien: dinhDangTien(x.thanh_tien_ct), tien_goc: giam ? dinhDangTien(x.thanh_tien_goc) : '',
      chu_giam: giam ? chuGiaGoc(x.thanh_tien_goc, x.thanh_tien_ct) : '', ...(phan !== truoc ? { tieu_de: tieuDe[phan]() } : {}) };
    truoc = phan;
    return ra;
  });
}

/**
 * Một tờ hoá đơn. `lien`: 'khach' | 'luu'. `inLai`: true → thêm dòng "IN LẠI · LẦN n" (n = số lần đã in + 1, tối thiểu 2).
 * `gom` (COMBO-1b): true → combo thành MỘT dòng có món bên trong (mọi tờ quầy, qua danhSachTo; COMBO-1c: cả bill App KH — server/utils/dongHoaDon.js);
 * mặc định false = từng dòng hàng như trước.
 * `ctGon` (CT-1c): true → đơn chương trình in một dòng "Chương trình <tên>", dòng món giá gốc (bill trong App); mặc định = bố cục hai phần của bill quầy.
 * Trả { lien, nhan, dau, mon, tien[], thanh_toan[], diem[], ma_diem, chan[], in_lai, canh_bao }.
 * Mỗi dòng tiền / thanh toán / điểm: { khoa, ten, tien, dam }.
 */
export function dungHoaDon(hd, settings, { lien = 'khach', inLai = false, gom = false, ctGon = false } = {}) {
  const { chu, an } = docChu(settings);
  const khach = hd?.khach || {};
  const lan = soLanInLai(hd);
  const mau = {
    ten_khach: khach.la_khach_le === false && khach.ten ? khach.ten : chuKhach(settings, 'quy_khach'),
    hang: khach.hang || '', phan_tram: khach.phan_tram ?? '', diem: hd?.ma_nhan_diem?.diem == null ? '' : soDiem(hd.ma_nhan_diem.diem), gio: hd?.ma_nhan_diem?.han_gio ?? 24,
    ...(hd?.chuong_trinh ? bienCt(hd.chuong_trinh) : {}),
    het_han: hanMa(hd?.ma_nhan_diem), lan,   // LAM-TRON-1b: "trước 10:05 18/12" (thiếu giờ → "trong 24 giờ")
  };
  const hien = (k) => !an[k] && String(chu[k] ?? '').trim().length > 0;
  const d = (k) => dienChu(chu[k], mau);
  const dong = (khoa, tien, dam = false) => ({ khoa, ten: d(khoa), tien, dam });
  const tien = hd?.tien || {};
  const ct = hd?.chuong_trinh || null;   // CT-1b: khối chỉ có ở đơn chương trình (sổ pos_don_ct)

  const dongTien = [];
  if (hien('gia_goc')) dongTien.push(dong('gia_goc', dinhDangTien(tien.gia_goc)));
  // CT-1b / CT-1c: phần giảm của chương trình ngay sau giá gốc (giá chương trình là nền của hạng / mã) — luôn in: Giá gốc − các dòng giảm = TỔNG.
  // Bill quầy: "Miễn N món" và "Giảm X% các món còn lại" (dòng 0đ không in; giảm cả đơn → chữ của tiêu đề cả đơn); bill App: một dòng gộp.
  if (ct && !ctGon) {
    if (ct.tien_mien > 0) dongTien.push(dong('ct_dong_mien', '−' + dinhDangTien(ct.tien_mien)));
    if (ct.tien_giam > 0) dongTien.push(dong(ct.so_mien > 0 ? 'ct_dong_giam' : 'ct_tieu_de_ca_don', '−' + dinhDangTien(ct.tien_giam)));
  } else if (ct && tien.giam_ct > 0) dongTien.push({ khoa: 'ct_giam', ten: CHU_CT.giam(ct.ten), tien: '−' + dinhDangTien(tien.giam_ct), dam: false });
  // GIAM-DOT-1: mỗi đợt một dòng "Ưu đãi <tên đợt>" (chữ ở chu_khach_dot) — luôn in: khách phải thấy vì sao giá giảm.
  for (const d of tien.dot || []) dongTien.push({ khoa: 'uu_dai_dot', ten: chuDien(settings, 'dot', { ten: d.ten }), tien: '−' + dinhDangTien(d.so_tien), dam: false });
  if (tien.giam_hang > 0 && hien('giam_hang')) dongTien.push(dong('giam_hang', '−' + dinhDangTien(tien.giam_hang)));
  if (tien.giam_flash > 0 && hien('giam_flash')) dongTien.push(dong('giam_flash', '−' + dinhDangTien(tien.giam_flash)));
  // VOUCHER-2 (chủ quán Q14 12.11): máy chủ giữ giam_ma GỒM voucher và phi_giao = phần khách trả (nghĩa cũ); tờ tách mỗi voucher thành dòng
  // "Voucher <MÃ>" ngay dưới dòng giảm mã, phí giao in giá GỐC + dòng "Giảm phí giao". Đơn không voucher: y bố cục cũ. Nhãn: chu_khach_* (CHU-KHACH-1).
  const vc = (Array.isArray(tien.vouchers) ? tien.vouchers : []).filter((v) => v.so_tien > 0);
  const { goc: phiGoc, giamAha, giamShip } = phiGiaoCuaHoaDon(hd);
  const giamMa = (tien.giam_ma || 0) - vc.reduce((s, v) => s + v.so_tien, 0);
  if (giamMa > 0 && hien('giam_ma')) dongTien.push(dong('giam_ma', '−' + dinhDangTien(giamMa)));
  if (hien('giam_ma')) vc.forEach((v) => dongTien.push({ khoa: 'voucher', ten: chuDien(settings, 'voucher', { ma: v.ma }), tien: '−' + dinhDangTien(v.so_tien), dam: false }));
  // GIAO-MA-1 (chủ quán 05.12): mã giảm phí Ahamove (chế độ "cho khách") — phí giao in giá GỐC, dòng "Mã Ahamove −X", rồi "Giảm phí giao" của voucher ship (tính sau mã).
  if (phiGoc > 0 && hien('phi_giao')) dongTien.push(dong('phi_giao', '+' + dinhDangTien(phiGoc)));
  if (giamAha > 0 && hien('phi_giao')) dongTien.push({ khoa: 'ma_ahamove', ten: chuKhach(settings, 'ma_ahamove'), tien: '−' + dinhDangTien(giamAha), dam: false });
  if (giamShip > 0 && hien('phi_giao')) dongTien.push({ khoa: 'giam_ship', ten: chuKhach(settings, 'giam_ship'), tien: '−' + dinhDangTien(giamShip), dam: false });
  const kenh = hd?.kenh || null;   // KENH-1a: đơn sàn — tiền theo giá kênh: chỉ "Giảm (quán tặng)" nếu có rồi TỔNG (không giá gốc / hạng / mã / phí)
  if (kenh) dongTien.splice(0, dongTien.length, ...(kenh.giam_quan > 0 ? [{ khoa: 'giam_quan', ten: 'Giảm (quán tặng)', tien: '−' + dinhDangTien(kenh.giam_quan), dam: false }] : []));
  dongTien.push(dong('tong', dinhDangTien(tien.tong), true));
  // LAM-TRON-1: đơn có làm tròn tiền mặt (máy chủ chỉ gửi khối lam_tron khi ≠ 0) — "Làm tròn (tiền mặt) ±x" rồi "THANH TOÁN" = số khách thật trả. Luôn in.
  const lt = hd?.lam_tron || null;
  if (lt) {
    dongTien.push({ khoa: 'lam_tron', ten: CHU_LAM_TRON.lam_tron, tien: (lt.so_tien > 0 ? '+' : '') + dinhDangTien(lt.so_tien), dam: false });
    dongTien.push({ khoa: 'phai_tra', ten: CHU_LAM_TRON.phai_tra, tien: dinhDangTien(lt.thanh_toan), dam: true });
  }

  const tt = [];
  const loai = { tai_khoan: 'tu_tk', tai_khoan_me: 'tu_tk_me', chuyen_khoan: 'ck', tien_mat: 'tm', ghi_no: 'ghi_no' };
  for (const t of hd?.thanh_toan || []) {
    if (t.loai === 'san') { tt.push({ khoa: 'san', ten: `Đã thanh toán qua ${t.ten || kenh?.ten || 'sàn'}`, tien: dinhDangTien(t.so_tien), dam: true }); continue; }   // KENH-1a
    const k = loai[t.loai];
    if (k && hien(k)) tt.push(dong(k, dinhDangTien(t.so_tien + (k === 'tm' && lt ? lt.so_tien : 0))));   // LAM-TRON-1: tiền mặt in số thật thu
  }
  if (hd?.khach_dua > 0 && hien('dua_tra')) tt.push(dong('dua_tra', `${dinhDangTien(hd.khach_dua)} / ${dinhDangTien(hd.tra_lai)}`));
  if (lt?.trang_thai === 'vao_vi') {   // LAM-TRON-1: khách có tài khoản — phần lẻ đã vào ví cùng đơn
    tt.push({ khoa: 'tien_le_vi', ten: CHU_LAM_TRON.tien_le_vi, tien: '+' + dinhDangTien(lt.so_tien), dam: false });
    if (lt.so_du_vi_sau != null) tt.push({ khoa: 'so_du_vi', ten: CHU_LAM_TRON.so_du_vi, tien: dinhDangTien(lt.so_du_vi_sau), dam: false });
  }
  if (lt?.trang_thai === 'cho' && hd?.ma_nhan_diem?.tien_thua > 0) {   // vãng lai tròn lên, còn hạn nhận
    tt.push({ khoa: 'tien_thua', ten: CHU_LAM_TRON.tien_thua(dinhDangTien(lt.so_tien), hanMa(hd.ma_nhan_diem)), tien: '', dam: false });
  }
  // TIEN-THUA-2: máy chủ chỉ gửi khối tien_thoi khi đơn bấm "không đủ tiền trả lại" (đơn đó không làm tròn — không trùng dòng lẻ ở trên). Luôn in.
  const tth = hd?.tien_thoi || null;
  if (tth?.trang_thai === 'vao_vi') {
    tt.push({ khoa: 'tien_thoi_vi', ten: CHU_TIEN_THOI.tien_thoi_vi, tien: '+' + dinhDangTien(tth.so_tien), dam: false });
    if (tth.so_du_vi_sau != null) tt.push({ khoa: 'so_du_vi', ten: CHU_LAM_TRON.so_du_vi, tien: dinhDangTien(tth.so_du_vi_sau), dam: false });
  }
  if (tth?.trang_thai === 'cho' && hd?.ma_nhan_diem?.tien_thoi > 0) {   // khách lẻ, còn hạn nhận (hạn của mã = hạn ghi theo đơn)
    tt.push({ khoa: 'tien_thoi', ten: CHU_TIEN_THOI.tien_thoi(dinhDangTien(tth.so_tien), hanMa(hd.ma_nhan_diem)), tien: '', dam: false });
  }
  // CK-NOIDUNG-1: mã giao dịch ngân hàng (dòng nhỏ). Nhãn ở chu_khach_ma_gd (CHU-KHACH-1) — không thêm khoá invoice_chu_* (khoá chữ seed ở database.js).
  if (hd?.don?.ma_gd) tt.push({ khoa: 'ma_gd', ten: chuKhach(settings, 'ma_gd'), tien: String(hd.don.ma_gd), dam: false });
  if (tt.length && !kenh) tt.unshift(dong('tieu_de_tt', ''));   // không dòng nào (đơn 0đ lấy hết từ gói) → không in tiêu đề trơ trọi

  const dg = [];
  const diem = hd?.diem;
  // CT-1b: chương trình TẮT điểm → không khối điểm, một dòng "ĐƠN CHƯƠNG TRÌNH — KHÔNG TÍCH ĐIỂM" (cả đơn vãng lai). Bật điểm → khối điểm như đơn thường.
  if (ct && !ct.tich_diem) { if (ctGon || hien('ct_khong_diem')) dg.push({ khoa: 'ct_khong_diem', ten: ctGon ? CHU_CT.khong_diem : d('ct_khong_diem'), tien: '', dam: true }); }
  else if (diem && hien('tieu_de_diem')) {
    dg.push(dong('tieu_de_diem', ''));
    if (hien('diem_truoc')) dg.push(dong('diem_truoc', soDiem(diem.truoc)));
    if (diem.doi_qua > 0 && hien('diem_doi')) dg.push(dong('diem_doi', '−' + soDiem(diem.doi_qua)));
    if (diem.cong !== 0 && hien('diem_cong')) dg.push(dong('diem_cong', co_dau(diem.cong)));
    if (hien('diem_co')) dg.push({ ...dong('diem_co', soDiem(diem.hien_co)), dam: true });
  }

  // Ô mã: N > 0 → hứa điểm; N = 0 → chỉ còn ưu đãi khách mới (nếu bật); không có gì → không in ô
  const m = hd?.ma_nhan_diem;
  let maDiem = null;
  if (m?.ma && !kenh) {   // KENH-1a: đơn sàn không tích điểm — không ô mã (Q4)
    if (m.diem > 0 && hien('ma_diem')) maDiem = { chu: d('ma_diem'), ma: nhomMa(m.ma) };
    else if (!(m.diem > 0) && m.uu_dai && hien('ma_uu_dai')) maDiem = { chu: dienChu(chu.ma_uu_dai, { ...mau, gio: m.han_gio_uu_dai ?? 24 }), ma: nhomMa(m.ma) };
    // LAM-TRON-1: có tiền thừa chờ nhận → ô mã LUÔN in (kể cả khi ẩn ô điểm / nhân điểm tắt) — mã là chìa khoá nhận tiền của khách
    // TIEN-THUA-2: + tiền trả lại khách để lại còn chờ — cùng ô, cùng mã
    const tienNhan = (m.tien_thua || 0) + (m.tien_thoi || 0);
    if (!maDiem && tienNhan > 0) maDiem = { chu: CHU_LAM_TRON.ma_tien_thua(dinhDangTien(tienNhan)), ma: nhomMa(m.ma) };
    if (maDiem) maDiem.han = CHU_LAM_TRON.nhap_ma(hanMa(m));   // LAM-TRON-1b: "Nhập mã trong App trước 10:05 18/12"
  }

  const laKhach = lien === 'khach';
  const chan = [];
  if (laKhach && hien('cam_on')) chan.push({ khoa: 'cam_on', chu: d('cam_on') });
  if (laKhach && hien('chinh_sach')) chan.push({ khoa: 'chinh_sach', chu: d('chinh_sach') });
  if (hien('ghi_chu')) chan.push({ khoa: 'ghi_chu', chu: d('ghi_chu') });

  const trangThai = hd?.don?.trang_thai;
  const canhBao = trangThai === 'cancelled' && hien('da_huy') ? d('da_huy') : trangThai === 'refunded' && hien('da_hoan') ? d('da_hoan') : null;

  const to = {
    lien,
    nhan: kenh && !laKhach ? NHAN_NOI_BO : hien(laKhach ? 'lien_khach' : 'lien_luu') ? d(laKhach ? 'lien_khach' : 'lien_luu') : '',
    dau: {
      ten_quan: d('ten_quan'), dia_chi: hien('dia_chi') ? d('dia_chi') : '',
      ...(hd?.quan?.dong_ho ? { dong_ho: hd.quan.dong_ho } : {}),   // DONVI-1b: tên hộ · MST · địa chỉ — chỉ khi máy chủ gửi (công tắc trong thẻ Hộ kinh doanh)
      chu_so_bill: d('so_bill'), so_bill: hd?.don?.so_bill ?? '',
      nhan_khach: hien('nhan_khach') ? d('nhan_khach') : '', nhan_nv: hien('nhan_nv') ? d('nhan_nv') : '',
      // LAM-TRON-1b: QR = trang tải App, KHÔNG mang mã (khách gõ mã trong App)
      qr: duongQr(settings?.[KHOA_DIA_CHI_KH]), chu_qr: hien('chu_qr') ? d('chu_qr') : '',
      gio: gioHienThi(hd?.don?.gio), nhan_vien: hd?.don?.nhan_vien || '', khach: kenh ? kenh.ten_khach || kenh.ten : khach.la_khach_le === false ? khach.ten
        : (khach.ten && khach.ten !== TEN_KHACH_LE_LUU ? khach.ten : chuKhach(settings, 'khach_le')),   // tên gõ tay giữ; đơn không tên → chữ cài đặt
      giao: hd?.giao?.dia_chi ? chuDien(settings, 'giao_hang', { dia_chi: diaChiHien(hd.giao.dia_chi) }) : '',   // GIAO-1: đơn giao Ahamove — SO-DIA-CHI-1: không in mã vị trí
      giao_ve: hd?.giao?.giao_ve ? `Giao về: ${hd.giao.giao_ve}` : '',   // SO-DIA-CHI-1: tên địa chỉ chụp lúc tạo đơn
      giao_gc: hd?.giao?.ghi_chu ? `Ghi chú cho shipper: ${hd.giao.ghi_chu}` : '',
      ...(ct && !ctGon ? { ct_o: d('ct_o'), ct_da_xem: ct.da_xem && ct.giay_to && hien('ct_da_xem') ? d('ct_da_xem') : '' } : {}),   // CT-1c
    },
    // TOPPING-1: dòng topping (topping_cua) in "+ <tên> x<phần>" ngay dưới ly, không "sl x" — giá theo cùng cách giá hạng của món.
    // DIEM-HESO-3 (5B): dòng có he_so_diem > 1 → tên + nhãn "×1,5" (cả hai liên; ẩn / sửa ở nhóm Điểm thưởng). nhan_he_so: nhãn đã điền ('' = không).
    mon: (hd?.mon || []).map((x) => ({ x, nhs: Number(x.he_so_diem) > 1 && hien('nhan_he_so') ? dienChu(chu.nhan_he_so, { he_so: String(x.he_so_diem).replace('.', ',') }) : '' })).map(({ x, nhs }) => ({
      ...(x.topping_cua != null ? { topping: true } : {}),
      sl: x.so_luong, ten: (x.topping_cua != null ? `+ ${x.ten}${x.so_phan > 1 ? ` x${x.so_phan}` : ''}` : x.ten) + (nhs ? ` ${nhs}` : ''), nhan_he_so: nhs, ghi_chu: x.ghi_chu || '', gia_goc: x.gia_goc, gia_hang: x.gia_hang ?? null,
      tien: dinhDangTien(x.thanh_tien), tien_goc: x.gia_hang != null ? dinhDangTien(x.thanh_tien_goc) : '',
      chu_giam: x.gia_hang != null ? chuGiaGoc(x.thanh_tien_goc, x.thanh_tien) : '',
    })),
    tien: dongTien, thanh_toan: tt, diem: dg, ma_diem: maDiem, chan,
    in_lai: inLai ? d('in_lai') : null,
    canh_bao: canhBao,
    ...(kenh ? { kenh: { ten: kenh.ten, o_so: kenh.o_so, mau: kenh.mau, noi_bo: laKhach ? null : dongNoiBo(kenh) } } : {}),
  };
  if (ct && !ctGon) to.mon = monHaiPhan(hd.mon, to.mon, ct, chu);
  return gom && hd?.combo?.length ? { ...to, mon: monGomCombo(hd.mon, to.mon, hd.combo, !kenh) } : to;   // COMBO-1d: đơn sàn vốn không tích điểm → không in dòng "không tích điểm"
}

/** KENH-1a — tờ lưu của đơn sàn = bill nội bộ: dòng sửa giá (kèm người sửa) rồi tổng giá kênh, giảm quán chịu, phí, thuế, DỰ KIẾN VỀ (số chụp lúc bán). */
export const NHAN_NOI_BO = 'BILL NỘI BỘ — KHÔNG ĐƯA KHÁCH';
/** % kênh lưu PHẦN NGHÌN số nguyên (45) → chữ "4,5%". Một hàm cho bill nội bộ, giỏ đơn sàn, Cài đặt kênh (BanHang/kenh.js xuất lại). */
export const phanTram = (pn) => `${(Number(pn) / 10).toLocaleString('vi-VN')}%`;
function dongNoiBo(k) {
  const d = (khoa, ten, tien, dam = false) => ({ khoa, ten, tien, dam });
  return [
    ...(k.dong_sua || []).map((x, i) => d(`sua_${i}`, `${x.ten}: giá ${k.ten} ${dinhDangTien(x.gia_kenh)} → ${dinhDangTien(x.gia)} (sửa: ${x.nguoi})`, '')),
    d('tong_kenh', `Tổng giá ${k.ten}`, dinhDangTien(k.tong_gia_kenh)),
    d('giam_quan', 'Giảm quán chịu', '−' + dinhDangTien(k.giam_quan)),
    d('khach_tra', `Khách trả ${k.ten}`, dinhDangTien(k.tong_gia_kenh - k.giam_quan)),
    d('phi', `Phí sàn ${phanTram(k.phi_pn)}`, '−' + dinhDangTien(k.phi)),
    d('thue', `Thuế sàn trừ ${phanTram(k.thue_pn)}`, '−' + dinhDangTien(k.thue)),
    d('ve', 'DỰ KIẾN VỀ', dinhDangTien(k.du_kien_ve), true),
  ];
}

/** Các tờ của một lần in: [khách, lưu] (hoặc chỉ khách khi soTo = 1). `soTo` thiếu → theo cài đặt.
 *  KENH-1b: đơn sàn (hd.kenh) LUÔN 2 tờ — bill túi + bill nội bộ — cho xem trước, màn kết thúc, in trình duyệt, trạm in (đều qua hàm này). Bản in dự phòng
 *  khi GET /hoa-don lỗi (InvoicePrint, bố cục cũ) KHÔNG qua đây — vẫn 1 tờ như trước KENH-1b. */
export function danhSachTo(hd, settings, { inLai = false, soTo } = {}) {
  const n = hd?.kenh ? 2 : soTo === 1 || soTo === 2 ? soTo : soToTuCaiDat(settings);
  return ['khach', 'luu'].slice(0, n).map((lien) => dungHoaDon(hd, settings, { lien, inLai, gom: true }));
}

/** Chữ tem (cắt GIOI_HAN_TEM): rỗng / ẩn → ''. Điền {ten_khach} từ tên khách của đơn. */
export function chuTem(settings, khoa, tenKhach) {
  const { chu, an } = docChu(settings);
  if (an[khoa]) return '';
  return cat(dienChu(chu[khoa], { ten_khach: tenKhach || chuKhach(settings, 'quy_khach') }));
}

/**
 * TEM-LY-2: dòng cuối tem (ô "Dòng cuối tem" ở In bill & tem). `gio` = chữ số giờ dùng ngon của nhóm món ('' = nhóm chưa cài).
 * Ô trống → câu nhắc mặc định khi nhóm có giờ · chữ có {gio} mà nhóm chưa có giờ → không in · chữ không có {gio} → luôn in · ẩn → không in.
 */
export const CAU_NHAC_TEM = 'Ngon nhất trong {gio} giờ';
export function chanTem(settings, goi, gio) {
  const { chu, an } = docChu(settings);
  const mau = String(chu.tem_chan).trim().replace(/\{\s*gio\s*\}/gi, '{gio}') || CAU_NHAC_TEM;
  if (an.tem_chan || (mau.includes('{gio}') && !gio)) return '';
  return cat(dienChu(mau, { ten_khach: goi || chuKhach(settings, 'quy_khach'), gio }));
}

// Hoá đơn mẫu cho nút Xem trước ở Cài đặt (số giả, đúng hình dạng GET /hoa-don/:id)
export const HOA_DON_MAU_QUEN = {
  quan: { ten: '', dia_chi: '', sdt: '' },
  don: { id: 0, code: 'ORD-20260101-012', so_bill: '012', gio: '2026-01-01T09:30:00', nhan_vien: 'Thu ngân', trang_thai: 'completed', thanh_toan_trang_thai: 'paid' },
  khach: { ten: 'Chị Hoa', sdt_che: '0912 ••• 123', la_khach_le: false, hang: 'Vàng', phan_tram: 10 },
  mon: [
    { so_luong: 1, ten: 'Trà dưỡng nhan', ghi_chu: 'Ít đường', gia_goc: 48000, gia_hang: 43200, thanh_tien_goc: 48000, thanh_tien: 43200 },
    { so_luong: 1, ten: 'Nước ép cam', ghi_chu: '', gia_goc: 24000, gia_hang: 21600, thanh_tien_goc: 24000, thanh_tien: 21600, he_so_diem: 1.5 },   // DIEM-HESO-3: dòng ×1,5
  ],
  tien: { gia_goc: 72000, giam_hang: 7200, giam_flash: 0, giam_ma: 0, ma_giam: null, phi_giao: 23000, tong: 87800 },
  thanh_toan: [{ loai: 'tai_khoan', so_tien: 50000 }, { loai: 'tien_mat', so_tien: 37800 }],
  khach_dua: 50000, tra_lai: 12200,
  diem: { truoc: 320, doi_qua: 100, cong: 1, hien_co: 221 },   // có đổi quà: để dòng "Đổi quà" xem được
  ma_nhan_diem: null, so_lan_in: 0,
};
export const HOA_DON_MAU_LE = {
  ...HOA_DON_MAU_QUEN,
  khach: { ten: 'Khách lẻ', sdt_che: '', la_khach_le: true, hang: null, phan_tram: null },
  mon: [{ so_luong: 2, ten: 'Trà gừng', ghi_chu: '', gia_goc: 36000, gia_hang: null, thanh_tien_goc: 72000, thanh_tien: 72000 }],
  tien: { gia_goc: 72000, giam_hang: 0, giam_flash: 0, giam_ma: 0, ma_giam: null, phi_giao: 23000, tong: 95000 },
  thanh_toan: [{ loai: 'tien_mat', so_tien: 95000 }], khach_dua: 100000, tra_lai: 5000,
  diem: null, ma_nhan_diem: { ma: '48217730', diem: 7, han_gio: 24, het_han_luc: '2026-01-02T09:30:00' },   // LAM-TRON-1b: mã 8 số + giờ hết hạn
};
// Đơn Flash (có thêm mã giảm) của khách lẻ: N = 0, không tiền thừa → không ô mã (ưu đãi khách mới đã tắt — LAM-TRON-1b)
const HOA_DON_MAU_FLASH = {
  ...HOA_DON_MAU_LE,
  tien: { gia_goc: 72000, giam_hang: 0, giam_flash: 7000, giam_ma: 3000, ma_giam: 'GIAM3K', phi_giao: 23000, tong: 85000 },
  thanh_toan: [{ loai: 'tien_mat', so_tien: 85000 }], khach_dua: 100000, tra_lai: 15000,
  ma_nhan_diem: { ma: '48217730', diem: 0, han_gio: 24, het_han_luc: '2026-01-02T09:30:00' },
};
// Khách quen trả bằng tài khoản + tài khoản mẹ + chuyển khoản + ghi nợ (không tiền mặt)
const HOA_DON_MAU_ME = {
  ...HOA_DON_MAU_QUEN,
  thanh_toan: [{ loai: 'tai_khoan', so_tien: 20000 }, { loai: 'tai_khoan_me', so_tien: 30000 }, { loai: 'chuyen_khoan', so_tien: 10000 }, { loai: 'ghi_no', so_tien: 27800 }],
  khach_dua: 0, tra_lai: 0,
};
const donTrangThai = (trang_thai) => ({
  ...HOA_DON_MAU_QUEN,
  don: { ...HOA_DON_MAU_QUEN.don, trang_thai },
  diem: { truoc: 320, doi_qua: 0, cong: 0, hien_co: 320 },   // điểm đã cộng bị trừ lại: cộng ròng 0
});

// CT-1c: đơn chương trình — học sinh giỏi (miễn 1 món + giảm 50% phần còn lại) và sinh nhật (giảm 50% cả đơn, khách lẻ, không giấy tờ)
const HOA_DON_MAU_HSG = {
  ...HOA_DON_MAU_LE,
  mon: [{ so_luong: 1, ten: 'Trà gừng', ghi_chu: '', gia_goc: 36000, gia_hang: null, thanh_tien_goc: 36000, thanh_tien: 36000, gia_ct: 0, ct_phan: 'mien', thanh_tien_ct: 0 },
    { so_luong: 1, ten: 'Trà dưỡng nhan', ghi_chu: '', gia_goc: 48000, gia_hang: null, thanh_tien_goc: 48000, thanh_tien: 48000, gia_ct: 24000, ct_phan: 'giam', thanh_tien_ct: 24000 }],
  tien: { gia_goc: 84000, giam_hang: 0, giam_flash: 0, giam_ma: 0, ma_giam: null, phi_giao: 0, giam_ct: 60000, tong: 24000 },
  thanh_toan: [{ loai: 'tien_mat', so_tien: 24000 }], khach_dua: 50000, tra_lai: 26000, ma_nhan_diem: null,
  chuong_trinh: { ten: 'Học sinh giỏi', ten_nguoi: 'Học sinh', giay_to: 'giấy khen', nv: 'Thu ngân', da_xem: true, so_mien: 1, pt: 50, tien_mien: 36000, tien_giam: 24000, giam: 60000, tich_diem: false },
};
const HOA_DON_MAU_SN = {
  ...HOA_DON_MAU_HSG,
  mon: [{ so_luong: 2, ten: 'Trà gừng', ghi_chu: '', gia_goc: 36000, gia_hang: null, thanh_tien_goc: 72000, thanh_tien: 72000, gia_ct: 18000, ct_phan: 'giam', thanh_tien_ct: 36000 }],
  tien: { ...HOA_DON_MAU_HSG.tien, gia_goc: 72000, giam_ct: 36000, tong: 36000 },
  thanh_toan: [{ loai: 'tien_mat', so_tien: 36000 }], khach_dua: 50000, tra_lai: 14000,
  chuong_trinh: { ten: 'Sinh nhật', ten_nguoi: null, giay_to: null, nv: 'Thu ngân', da_xem: false, so_mien: 0, pt: 50, tien_mien: 0, tien_giam: 36000, giam: 36000, tich_diem: false },
};

/** Các mẫu của ô Xem trước ở Cài đặt hoá đơn: { khoa, nhan, hd, inLai }. */
export const MAU_XEM_TRUOC = [
  { khoa: 'quen', nhan: 'Khách quen có hạng', hd: HOA_DON_MAU_QUEN, inLai: false },
  { khoa: 'le', nhan: 'Khách lẻ có mã', hd: HOA_DON_MAU_LE, inLai: false },
  { khoa: 'flash', nhan: 'Đơn Giờ vàng', hd: HOA_DON_MAU_FLASH, inLai: false },
  { khoa: 'me', nhan: 'Trả bằng tài khoản mẹ', hd: HOA_DON_MAU_ME, inLai: false },
  { khoa: 'huy', nhan: 'Đơn huỷ', hd: donTrangThai('cancelled'), inLai: false },
  { khoa: 'hoan', nhan: 'Đơn hoàn tiền', hd: donTrangThai('refunded'), inLai: false },
  { khoa: 'in_lai', nhan: 'In lại', hd: { ...HOA_DON_MAU_QUEN, so_lan_in: 1 }, inLai: true },
  { khoa: 'ct_hsg', nhan: 'Chương trình Học sinh giỏi', hd: HOA_DON_MAU_HSG, inLai: false },
  { khoa: 'ct_sn', nhan: 'Chương trình Sinh nhật', hd: HOA_DON_MAU_SN, inLai: false },
];
