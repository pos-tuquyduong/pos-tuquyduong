/**
 * KH-SP-1 — danh sách mã "thể chất" + tên tiếng Việt cho nút bấm. Mã PHẢI giống server/utils/thongTinMon.js (cong_cu/thu_KHSP1.js so hai nguồn).
 * NHU-CAU-1: nhu cầu là DỮ LIỆU của máy chủ (bảng pos_nhu_cau) — màn đọc qua nhuCauApi (utils/api.js), không chép mã ở đây.
 * Khối "Thông tin cho khách (App)" ở Kho (nhập), thẻ ⓘ ở quầy (xem) và Cài đặt › App khách hàng dùng chung file này.
 */
export const THE_CHAT = [
  { ma: 'binh_hoa', ten: 'Bình hoà' },
  { ma: 'khi_hu', ten: 'Khí hư' },
  { ma: 'duong_hu', ten: 'Dương hư' },
  { ma: 'am_hu', ten: 'Âm hư' },
  { ma: 'dam_thap', ten: 'Đàm thấp' },
  { ma: 'thap_nhiet', ten: 'Thấp nhiệt' },
  { ma: 'huyet_u', ten: 'Huyết ứ' },
  { ma: 'khi_uat', ten: 'Khí uất' },
  { ma: 'dac_bam', ten: 'Đặc bẩm' },
];

export const GIOI_HAN = { mo_ta: 160, cong_dung: 160, thanh_phan: 200, gioi_thieu: 2000, youtube: 300 };   // = máy chủ (thu_THONGTINMON1 D7 so hai nguồn)

const tenCua = (ds, ma) => (ds || []).find((x) => x.ma === ma)?.ten || ma;
/** ds = danh sách nhu cầu đọc từ máy chủ; chưa có (null) thì hiện mã. */
export const tenNhuCau = (ma, ds) => tenCua(ds, ma);
export const tenTheChat = (ma) => tenCua(THE_CHAT, ma);

/** Đếm ký tự thật (chữ ngoài BMP tính 1) — cùng cách đếm của máy chủ. */
export const demKyTu = (s) => [...(s || '')].length;

/** Món có ít nhất một thông tin để hiện không (quầy: không có thì không có dấu ⓘ). Giới thiệu dài / video là cho App — thẻ ⓘ không vẽ nên không tính. */
export const coThongTin = (m) => !!m && ((m.nhu_cau || []).length > 0 || (m.the_chat || []).length > 0 || !!m.mo_ta || !!m.cong_dung || !!m.thanh_phan);
