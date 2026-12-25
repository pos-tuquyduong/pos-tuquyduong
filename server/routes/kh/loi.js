/**
 * KH-API-1 (G) — trả lỗi cho route khách: chỉ { error, code }, không bao giờ lời báo nội bộ.
 */
const { loiGhi } = require('../wallets');
const { GIOI_HAN } = require('../../utils/maKhach');
const { LOI_BAO_PHI } = require('../../utils/giaoHang');   // KH-MUA-2: lời lỗi báo phí — MỘT chỗ với quầy
const { MAT_KHAU } = require('../../utils/matKhauKhach');
const { TOI_DA } = require('../../utils/hoSoKhach');
const giftCard = require('../../utils/giftCard');
const { LOI_DIA_CHI } = require('../../utils/soDiaChi');   // SO-DIA-CHI-1: cùng mã + lời với quầy (customers-v2.js)
const { PASSKEY } = require('../../passkey/tinh');
const { CAU_APP: CAU_KHOA } = require('../../khoa_khach/duLieu');   // KHOA-KH-1: MỘT câu với middleware khachAuth

const LOI = {
  SDT_KHONG_HOP_LE: [400, 'Số điện thoại không hợp lệ'],
  QUA_NHIEU_LAN: [429, 'Thử quá nhiều lần — đợi một lúc rồi thử lại'],
  MA_SAI: [400, 'Mã không đúng'],
  MA_HET_HAN: [400, 'Mã đã hết hạn hoặc đã dùng — xin mã mới'],
  CAN_TEN: [400, 'Nhập tên và cách xưng hô để tạo tài khoản'],
  TEN_KHONG_HOP_LE: [400, `Tên phải từ 1 đến ${GIOI_HAN.TEN_TOI_DA} ký tự`],
  XUNG_HO_SAI: [400, 'Cách xưng hô không hợp lệ'],
  DIA_CHI_QUA_DAI: [400, `Địa chỉ tối đa ${GIOI_HAN.DIA_CHI_TOI_DA} ký tự`],
  KHONG_THAY_DON: [404, 'Không tìm thấy đơn'],
  KHONG_TIM_THAY: [404, 'Không có chức năng này'],
  THE_VI_CHUA_CAI: [503, 'Quán chưa cài thẻ Ví Apple — thử lại sau'],   // WALLET-1
  YEU_CAU_KHONG_HOP_LE: [400, 'Yêu cầu không hợp lệ'],
  CHUA_DONG_Y: [403, 'Để tiếp tục, bạn cần đọc và đồng ý Chính sách riêng tư và Điều kiện giao dịch chung của quán'],   // DONG-Y-2: MỘT câu cho mọi cửa (đăng ký mới + 5 cửa App, chủ quán 10.12 18:52); KH-CO-2: nêu cả hai văn bản (thư App 12.12)
  LOI_MAY_CHU: [500, 'Lỗi máy chủ, thử lại sau'],
  // MATKHAU-1 — mật khẩu App + đổi PIN. MAT_KHAU_SAI là MỘT lời cho mọi trường hợp (không lộ SĐT có tài khoản / có mật khẩu hay không).
  MAT_KHAU_SAI: [400, 'Số điện thoại hoặc mật khẩu không đúng'],
  MAT_KHAU_YEU: [400, `Mật khẩu từ ${MAT_KHAU.TOI_THIEU} ký tự (tối đa ${MAT_KHAU.TOI_DA_BYTE} byte), không phải một ký tự lặp lại`],
  MAT_KHAU_TRUNG_SDT: [400, 'Mật khẩu không được trùng số điện thoại'],
  CAN_MAT_KHAU_CU: [400, `Nhập mật khẩu cũ — quên mật khẩu thì đăng nhập bằng mã rồi đặt lại trong ${MAT_KHAU.XAC_MINH_PHUT} phút`],
  CAN_PIN_CU: [400, `Nhập PIN cũ — quên PIN thì đăng nhập bằng mã rồi đặt PIN mới trong ${MAT_KHAU.XAC_MINH_PHUT} phút`],
  // FACEID-1 — Face ID / vân tay (400, không 401: 401 là "hết phiên" với App)
  PASSKEY_HET_HAN: [400, 'Lượt xác nhận đã hết hạn — thử lại'],
  PASSKEY_SAI: [400, 'Chưa xác nhận được Face ID / vân tay — thử lại hoặc dùng mật khẩu'],
  PASSKEY_KHONG_CON: [400, 'Face ID / vân tay trên máy này đã tắt — đăng nhập bằng mật khẩu rồi bật lại'],
  PASSKEY_CAN_MAT_KHAU: [400, 'Nhập mật khẩu để bật Face ID / vân tay trên máy này'],
  PASSKEY_MAT_KHAU_SAI: [400, 'Mật khẩu không đúng'],   // tách khỏi MAT_KHAU_SAI: lời đó nói "Số điện thoại hoặc…", ở đây khách đang đăng nhập
  PASSKEY_KHONG_CO: [404, 'Máy này đã tắt Face ID / vân tay'],
  PASSKEY_QUA_SO: [409, `Tối đa ${PASSKEY.MAY_TOI_DA} máy — tắt bớt một máy rồi bật lại`],
  // KH-MUA-1 — đặt đơn App
  NGOAI_GIO: [400, 'Quán đang ngoài giờ mở cửa — chưa nhận đơn'],
  QUA_GIO_NHAN_DON: [400, 'Quán sắp đóng cửa — đã ngừng nhận đơn qua App'],
  HET_HANG: [400, 'Món đã hết hàng'],
  MON_KHONG_BAN: [400, 'Món này hiện không bán'],
  KHOA_GUI_SAI: [400, 'Khoá gửi không hợp lệ'],
  KHOA_GUI_DA_DUNG: [409, 'Khoá gửi đã dùng cho một đơn khác'],
  DANG_XU_LY: [503, 'Đơn đang được xử lý — thử lại sau giây lát'],
  GIA_DA_DOI: [409, 'Giá đơn vừa thay đổi — xem lại tổng tiền rồi đặt lại'],
  VI_KHONG_DU: [400, 'Ví không đủ trả cả đơn'],
  DA_TRA_GOI_QUAN: [400, 'Đơn đã trả tiền — muốn huỷ hãy gọi quán'],
  DON_KHONG_HOP_LE: [400, 'Đơn không hợp lệ'],
  NHIEU_THE: [400, 'Mỗi đơn chỉ mua một thẻ hạng'],   // KH-THE-1
  // KH-NAP-1 — cùng mã + lời với quầy (orders.js / viKhach.js loiTienThat)
  NAP_KHONG_GOP: [400, 'Nạp tiền làm đơn riêng — không gộp với món, gói hay thẻ'],
  GOI_NAP_KHONG_CO: [400, 'Gói nạp không có hoặc đang tắt'],
  NAP_CHI_TIEN_MAT_QR: [400, 'Nạp tiền chỉ trả tiền mặt hoặc chuyển khoản — không trừ tài khoản'],
  THE_KHONG_TRA_VI: [400, 'Thẻ hội viên chỉ trả tiền mặt (ở quầy) hoặc chuyển khoản — không trừ số dư tài khoản'],
  // QUA-TANG-1 — gift card: cùng mã + lời với quầy (orders.js, utils/giftCard.js LOI)
  GIFT_KHONG_GOP: [400, 'Gift card làm đơn riêng — không gộp với món, gói, thẻ hay nạp'],
  ...giftCard.LOI,   // GIFT_KHONG_CO · GIFT_HET_HAN · GIFT_DA_NHAP · GIFT_DA_HUY
  // KH-MUA-2 — giao Ahamove (CHUA_GIAO bỏ từ v22). Cùng mã + lời với quầy (giaoHang.js LOI_BAO_PHI — docBaoPhiDon)
  BAO_PHI_KHONG_HOP_LE: [400, LOI_BAO_PHI.BAO_PHI_KHONG_HOP_LE],
  BAO_PHI_DA_DUNG: [400, LOI_BAO_PHI.BAO_PHI_DA_DUNG],
  BAO_PHI_HET_HAN: [400, LOI_BAO_PHI.BAO_PHI_HET_HAN],
  GIAO_THIEU_NGUOI_NHAN: [400, LOI_BAO_PHI.GIAO_THIEU_NGUOI_NHAN],
  // XOA-TK-1 — khách tự xoá tài khoản (hợp đồng "Đã hẹn" bản chốt)
  XAC_NHAN_SAI: [400, 'Gõ đúng chữ XOA để xác nhận xoá tài khoản'],
  CON_DON_DANG_LAM: [409, 'Bạn còn đơn hoặc yêu cầu đang xử lý — đợi xong rồi xoá tài khoản'],
  TK_GIA_DINH: [409, 'Tài khoản đang dùng chung ví gia đình — nhờ quán gỡ ở quầy trước khi xoá'],
  TK_BI_KHOA: [403, CAU_KHOA],   // KHOA-KH-1 — chủ quán đã khoá / đình chỉ tài khoản (thân kèm khoa_den — khoa_khach/duLieu.js traKhoaApp)
  MA_AHA_DA_HET: [409, LOI_BAO_PHI.MA_AHA_DA_HET],   // GIAO-MA-1: lượt mã Ahamove cuối vừa bị đơn khác lấy — tính phí giao lại (báo phí mới không còn mã)
  // HO-SO-2 — hồ sơ khách (cùng mã với quầy: PUT /api/pos/v2/customers/:phone/ho-so)
  EMAIL_SAI: [400, `Email không hợp lệ (tối đa ${TOI_DA.EMAIL} ký tự)`],
  GIOI_TINH_SAI: [400, 'Giới tính không hợp lệ'],
  HOA_DON_SAI: [400, 'Thông tin xuất hoá đơn chưa đúng — cần tên đơn vị, mã số thuế 10 số (hoặc 10 số-3 số), địa chỉ'],
  HOA_DON_DANG_TAT: [400, 'Quán chưa bật thông tin xuất hoá đơn'],
  ...LOI_DIA_CHI,   // SO-DIA-CHI-1: QUA_SO_DIA_CHI · DIA_CHI_KHONG_CO · DIA_CHI_CAN_CHU · TEN_DIA_CHI_SAI · MA_VI_TRI_SAI · GHI_CHU_QUA_DAI
};

/** { status, body } của một lỗi — `them` thêm trường (ma, thu_lai_sau_giay, bao_gia) hoặc thay `error` bằng lời cụ thể hơn. */
function thanLoi(code, them = {}) {
  const [status, error] = LOI[code];
  return { status, body: { error, code, ...them } };
}

function bao(res, code, them) {
  const t = thanLoi(code, them);
  return res.status(t.status).json(t.body);
}

/** Kho bận → 409 KHO_BAN (dùng lại loiGhi); lỗi khác → 500 LOI_MAY_CHU, lời báo chỉ vào log. */
function loiMayChu(res, err, noi) {
  if (err && err.code === 'SQLITE_BUSY') return loiGhi(res, err);
  console.error(`${noi}:`, err && err.message);
  return res.status(500).json({ error: 'Lỗi máy chủ, thử lại sau', code: 'LOI_MAY_CHU' });
}

/** Lỗi tầng ứng dụng dưới /api/kh (express.json: JSON hỏng 400, thân quá lớn 413 — ném TRƯỚC router) → { error, code }, giữ status 4xx.
 *  Gắn ở index.js NGAY SAU router /api/kh, trước bộ lỗi chung. */
function loiTangKh(err, req, res, next) {
  if (res.headersSent) return next(err);
  if (err && err.status >= 400 && err.status < 500) {
    return res.status(err.status).json({ error: LOI.YEU_CAU_KHONG_HOP_LE[1], code: 'YEU_CAU_KHONG_HOP_LE' });
  }
  return loiMayChu(res, err, 'kh');
}

module.exports = { bao, thanLoi, loiMayChu, loiTangKh };
