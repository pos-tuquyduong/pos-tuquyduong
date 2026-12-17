/**
 * Bước 095 (LAM-TRON-1b): khách vãng lai nhập mã 8 số trên bill vào App (POST /api/kh/nhap-ma-bill). Chạy lại không đổi gì.
 * - pos_signup_codes.nhap_luc / nhap_phone / nhap_kq: lần nhận qua cửa mới — lúc, SĐT người nhận (token), kết quả JSON { diem, he_so, ly_do_diem,
 *   tien_thua } (gửi lại trả y nguyên; bất biến I8 đọc he_so). Không chứa SĐT trong nhap_kq.
 * - Tắt "ưu đãi khách mới qua mã bill" (chủ quán duyệt X4): signup_enabled = '0'. Cài đặt bỏ công tắc bật (không chỗ bật lại); thẻ cũ còn, đổi tên "chương trình cũ — đã tắt".
 * - QR trên bill = trang tải App, không mang mã (X5): invoice_kh_url = DUONG_TAI_APP CHỈ khi ô đang trống hoặc còn `{ma}`; chữ cạnh QR và chữ ô mã
 *   (giờ hết hạn in dòng riêng dưới mã ở quầy; câu cũ "nhập trong {gio} giờ" bỏ) đổi CHỈ khi còn đúng câu mặc định cũ (chủ quán chưa sửa). Đổi dữ liệu → chép _sao_luu_095_pos_settings trước (khuôn bước 004).
 */
const { getNow } = require('../utils/helpers');

const DUONG_TAI_APP = 'https://tuquyduong.com/tai';
const CHU_QR_CU = 'Quét để đăng ký tài khoản — mã điểm điền sẵn';
const CHU_QR_MOI = 'Quét để tải App Tứ Quý Đường';
const CHU_MA_DIEM_CU = 'MÃ NHẬN ĐIỂM · +{diem} điểm (nhập trong {gio} giờ)';
const CHU_MA_DIEM_MOI = 'MÃ NHẬN ĐIỂM +{diem} điểm';

module.exports.chay = async (tx, { themCot }) => {
  // kho thử chỉ có bảng kho (không bảng POS) → bỏ qua, như 090
  if (!(await tx.queryOne("SELECT 1 AS co FROM sqlite_master WHERE type = 'table' AND name = 'pos_signup_codes'"))) return;
  await themCot('pos_signup_codes', 'nhap_luc TEXT');
  await themCot('pos_signup_codes', 'nhap_phone TEXT');
  await themCot('pos_signup_codes', 'nhap_kq TEXT');
  await tx.run('CREATE TABLE IF NOT EXISTS _sao_luu_095_pos_settings AS SELECT * FROM pos_settings');
  const luc = getNow();
  const dat = (khoa, giaTri) => tx.run(`INSERT INTO pos_settings (key, value, updated_at) VALUES (?, ?, ?)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`, [khoa, giaTri, luc]);
  await dat('signup_enabled', '0');
  const url = (await tx.queryOne("SELECT value FROM pos_settings WHERE key = 'invoice_kh_url'"))?.value;
  if (!String(url ?? '').trim() || String(url).includes('{ma}')) await dat('invoice_kh_url', DUONG_TAI_APP);
  const doiNeuMacDinh = (khoa, cu, moi) => tx.run('UPDATE pos_settings SET value = ?, updated_at = ? WHERE key = ? AND value = ?', [moi, luc, khoa, cu]);
  await doiNeuMacDinh('invoice_chu_chu_qr', CHU_QR_CU, CHU_QR_MOI);
  await doiNeuMacDinh('invoice_chu_ma_diem', CHU_MA_DIEM_CU, CHU_MA_DIEM_MOI);
};
