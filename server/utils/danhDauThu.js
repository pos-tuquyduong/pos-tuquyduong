/**
 * DON-THU-2 (chủ quán 08.12, duyệt kế hoạch 10.12) — ĐƠN THỬ: đơn đã bán mà chủ quán đánh dấu "đơn thử" (PIN chủ quán).
 * Đơn thử = đơn `cancelled` có huy_ly_do_ma = 'don_thu' (không cột mới; ai / lúc nào = cancelled_by / cancelled_at). Đánh dấu đi CHÍNH đường huỷ
 * (routes/orders.js huyDonTrongGiaoDich, thu: true): ví / điểm / voucher / gói / thẻ / kho trả như huỷ; tiền mặt / CK coi như CHƯA TỪNG BÁN —
 * không vào ví, không ra két (Câu 1); Đối soát, báo cáo bỏ đơn thử qua MỘT vị từ sqlKhongThu; phí Ahamove đã chạy giữ (giaoHang.doiSoatGiao don_thu).
 * Mã 'don_thu' KHÔNG nằm trong LY_DO_HUY → nút Huỷ thường không gửi được mã này.
 */
const { TEN_CONG } = require('./congQr');

const MA_THU = 'don_thu';
const LY_DO_THU = Object.freeze({ ma: MA_THU, chu: 'Đơn thử', thu: true });
/** MỘT vị từ SQL "không phải đơn thử" cho mọi câu đếm / cộng tiền (Đối soát, báo cáo). `o` = bí danh bảng pos_orders. */
const sqlKhongThu = (o) => `COALESCE(${o}.huy_ly_do_ma, '') <> '${MA_THU}'`;
const laDonThu = (o) => o?.huy_ly_do_ma === MA_THU;

/** Đơn có tiền khách chuyển qua cổng thanh toán (phiên QR cổng — kể cả chốt bằng xác nhận tay — hoặc phiên chốt bởi webhook cổng) → không đánh
 *  dấu được: tiền thật đã vào tài khoản quán, dùng Huỷ đơn. Trả { loi } hoặc null. */
async function chanTienCong(tx, orderId) {
  const cong = Object.keys(TEN_CONG);
  const co = await tx.queryOne(`SELECT 1 AS co FROM pos_phien_thanh_toan WHERE order_id = ? AND (cach = 'payos' OR nguon IN (${cong.map(() => '?').join(', ')})) LIMIT 1`,
    [orderId, ...cong]);
  return co ? { loi: { status: 409, body: { error: 'Đơn có tiền khách chuyển qua cổng thanh toán — không đánh dấu đơn thử, dùng Huỷ đơn', code: 'DON_THU_TIEN_CONG' } } }
    : null;
}

/** Đơn đã đền bù khách (báo sự cố "Hoàn tiền" — pos_damage_logs) → không đánh dấu được: số hoàn của đường huỷ trừ phần đền trên tổng gồm cả tiền mặt / CK
 *  (tienDaTra.soTienHoan), đơn thử bỏ phần tiền mặt / CK → phần ví vẫn trả đủ, khách lời đúng phần đền. Dùng Huỷ đơn (soát vòng 1). Trả { loi } hoặc null. */
async function chanDaDen(tx, orderId) {
  const co = await tx.queryOne("SELECT 1 AS co FROM pos_damage_logs WHERE order_id = ? AND action = 'refund' LIMIT 1", [orderId]);
  return co ? { loi: { status: 409, body: { error: 'Đơn đã đền bù cho khách — không đánh dấu đơn thử, dùng Huỷ đơn', code: 'DON_THU_DA_DEN' } } } : null;
}

module.exports = { MA_THU, LY_DO_THU, sqlKhongThu, laDonThu, chanTienCong, chanDaDen };
