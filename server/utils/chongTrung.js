/**
 * CHONG-TRUNG-1 — mã lượt bấm cho lệnh GHI TIỀN ở quầy (nạp ví, điều chỉnh số dư, đền bù sự cố; CAN-DUYET-2: quản lý làm thẳng ở
 * viec/yeu-cau — đường này BẮT BUỘC mã và tra mã bằng daGhi TRƯỚC mọi phép kiểm theo trạng thái). Một hàm cho mọi đường: motLan.
 * - Quầy gửi `ma_gui` ngẫu nhiên MỘT lần cho mỗi lần bấm, giữ nguyên khi bấm lại cùng thao tác (client/src/utils/api.js ghiTien).
 * - Máy chủ tra mã ở câu ĐẦU của giao dịch ghi (khoá ghi độc quyền): đã có, cùng đường + thân → trả lại kết quả lần đầu
 *   (200, `trung: true`), KHÔNG ghi thêm — KHÁC người cũng vậy (đổi người đăng nhập cùng tab = đã ghi; chủ quán Câu 5: A, 08.12.2026);
 *   khác đường / thân → 409 KHOA_GUI_DA_DUNG. Chưa có → ghi tiền, rồi ghi mã (khoá chính) trong CÙNG giao dịch. Cột `nguoi` = người ghi lần đầu.
 * - Lần ghi lỗi (`huy`: PIN, thiếu số dư…) → rollback, KHÔNG lưu mã → bấm lại cùng mã xử lý như mới.
 * - Kho không xếp hàng giao dịch (Turso CHƯA KIỂM — khuôn giuCho.js): lần sau đụng khoá chính → cả giao dịch rollback (tiền không ghi) → đọc lại mã.
 * - Không gửi mã → như trước việc này (màn / dữ liệu cũ không đổi gì). Thân lưu dạng BĂM (không SĐT, không PIN); kết quả lưu (`ket_qua`)
 *   cũng không SĐT / tên khách — nơi gọi chỉ trả số dư, mã yêu cầu… (bản sao lưu chứa bảng này).
 * - Mã cũ hơn HAN_MA_GUI_NGAY dọn trong chính giao dịch ghi (Render ngủ — không hẹn giờ).
 */
const crypto = require('crypto');
const { queryOne } = require('../database');
const { getNow } = require('./helpers');
const { laTrungKhoa } = require('../kho/tinh');

const MAU_MA_GUI = /^[A-Za-z0-9_-]{8,64}$/;   // dùng chung với phiên thanh toán (giuCho.js)
const HAN_MA_GUI_NGAY = 7;
const LOI_MA_SAI = { status: 400, body: { error: 'Mã lượt bấm không hợp lệ', code: 'KHOA_GUI_SAI' } };
const LOI_MA_DA_DUNG = { huy: true, status: 409, body: { error: 'Mã lượt bấm đã dùng cho thao tác khác — bấm lại', code: 'KHOA_GUI_DA_DUNG' } };

const bam = (than) => crypto.createHash('sha256').update(JSON.stringify(than)).digest('hex');

/** Kết quả cho mã đã ghi (q: { queryOne } hoặc tx); null = chưa có. */
async function daCo(q, { ma, duong, than }) {
  const d = await q.queryOne('SELECT duong, than, ket_qua FROM pos_chong_trung WHERE ma = ?', [ma]);
  if (!d) return null;
  if (d.duong !== duong || d.than !== than) return LOI_MA_DA_DUNG;
  return { huy: true, status: 200, body: { ...JSON.parse(d.ket_qua), trung: true } };
}

/** Tra (chỉ đọc) mã đã ghi: kết quả lần đầu (200 trung) | 409 KHOA_GUI_DA_DUNG | null. Dùng TRƯỚC các phép kiểm theo trạng thái (số dư, thẻ, cài đặt)
 *  mà chính lần ghi đầu đã làm đổi — nếu không, lần gửi lại bị chặn oan bằng lỗi thay vì nhận "đã làm" (CAN-DUYET-2). */
const daGhi = (q, { ma, duong, than }) => daCo(q, { ma, duong, than: bam(than) });

/** Dọn mã ghi trước mốc `luc` − HAN_MA_GUI_NGAY ngày (q: database hoặc tx). */
function donMaCu(q, luc = getNow()) {
  return q.run("DELETE FROM pos_chong_trung WHERE tao_luc < strftime('%Y-%m-%dT%H:%M:%S', ?, ?)", [luc, `-${HAN_MA_GUI_NGAY} days`]);
}

/**
 * Chạy `lam(tx)` một lần cho mã `ma` (giá trị `ma_gui` của thân yêu cầu). `lam` trả `{ status, body }` (thành công) hoặc
 * `{ huy: true, status, body }` (rollback). `than` = các trường đã chuẩn hoá quyết định lệnh ghi (không PIN). Trả `{ status, body }`.
 */
async function motLan({ ma, duong, nguoi, than }, lam) {
  const { trongGiaoDich } = require('../routes/wallets');   // nạp lười: wallets.js nạp file này
  if (ma === undefined || ma === null) return trongGiaoDich(lam);
  if (!(typeof ma === 'string' && MAU_MA_GUI.test(ma))) return LOI_MA_SAI;
  const theo = { ma, duong, than: bam(than) };
  try {
    return await trongGiaoDich(async (tx) => {
      const cu = await daCo(tx, theo);
      if (cu) return cu;
      const kq = await lam(tx);
      if (kq.huy) return kq;
      const luc = getNow();
      await donMaCu(tx, luc);
      await tx.run('INSERT INTO pos_chong_trung (ma, duong, nguoi, than, ket_qua, tao_luc) VALUES (?, ?, ?, ?, ?, ?)',
        [ma, duong, nguoi, theo.than, JSON.stringify(kq.body), luc]);
      return kq;
    });
  } catch (e) {
    const cu = laTrungKhoa(e) ? await daCo({ queryOne }, theo) : null;
    if (cu) return cu;
    throw e;
  }
}

module.exports = { motLan, daGhi, donMaCu, MAU_MA_GUI, HAN_MA_GUI_NGAY };
