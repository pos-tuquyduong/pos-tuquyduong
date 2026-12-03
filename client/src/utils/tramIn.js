/**
 * P17 — thanh trạm in ở MỌI màn quầy (components/ThanhTramIn.jsx) + thân lệnh hộp in gửi trạm: hàm thuần, bài thử cong_cu/thu_P17.js [D] gọi thẳng.
 * Đầu vào thanh = GET /api/pos/in/tom-tat. Đỏ thắng vàng: lệnh lỗi phải có người bấm "In lại" (luật 5 — không tự in lại) và đỏ GIỮ tới khi
 * lệnh in lại in xong (B2); máy không sẵn sàng mà còn lệnh chờ của nó cũng đỏ (A3 — lệnh nằm chờ thì quầy phải thấy).
 */

const TEN_MAY = { bill: 'Máy bill', tem: 'Máy tem', pc: 'Máy phiếu pha chế' };
const TEN_TT = { het_giay: 'hết giấy', ket_giay: 'kẹt giấy', nap_mo: 'nắp mở', loi: 'báo lỗi', mat_ket_noi: 'chưa nối được' };

/** { mau: 'do' | 'vang', chu } hoặc null (không hiện thanh). */
export function thanhTram(tt) {
  if (!tt) return null;
  if (!tt.bat) {
    const con = (tt.so_cho || 0) + (tt.so_loi || 0);
    return con > 0 ? { mau: 'vang', chu: `Trạm in đã tắt hẳn — còn ${con} lệnh chưa in: vào Trạm in bấm "In bằng máy này"` } : null;
  }
  const chan = (tt.may_chan || []).map((m) => `${TEN_MAY[m.may] || m.may} ${TEN_TT[m.tt] || m.tt} — ${m.so} lệnh đang chờ`);
  if (tt.so_loi > 0 || chan.length) {
    const loi = tt.so_loi > 0
      ? (tt.so_loi_chua !== 0 ? `${tt.so_loi} lệnh in lỗi (hết giấy / kẹt / mất kết nối) — sửa máy rồi vào Trạm in bấm "In lại"`
        : `${tt.so_loi} lệnh in lỗi đang in lại, chưa xong — xem máy in`) : '';
    return { mau: 'do', chu: `⚠ ${[loi, ...chan].filter(Boolean).join(' · ')}` };
  }
  const app = tt.tam_dung_app ? (tt.so_app_cho > 0 ? `${tt.so_app_cho} đơn App chờ in (đang tạm dừng)` : 'Đang tạm dừng in đơn App') : '';
  if (!tt.tram_song) {
    const cho = tt.so_cho > 0 ? ` — ${tt.so_cho} lệnh đang chờ, bật lại sẽ tự in. Gấp thì vào Trạm in bấm "In bằng máy này"` : '';
    return { mau: 'vang', chu: `Trạm in đang tắt${cho}${app ? ` · ${app}` : ''}` };
  }
  return app ? { mau: 'vang', chu: app } : null;
}

/** Số đưa vào canKeu: lỗi CHƯA ai bấm In lại + số máy bị chặn. Bấm In lại không kêu; lệnh in lại cũng hỏng / máy mới hỏng → kêu. */
export const soBao = (tt) => (tt?.bat ? (Number(tt.so_loi_chua) || 0) + (tt.may_chan?.length || 0) : 0);

/** Kêu tiếng "máy in lỗi" khi số báo TĂNG (lần đầu mở màn mà đã có lỗi: kêu một lần). `truoc` = null ở lần đầu. */
export const canKeu = (truoc, nay) => nay > (truoc ?? 0);

/**
 * Thân POST /api/pos/in/lenh của hộp in (components/InvoicePrint.jsx). `lyBo` = các ly (1..soLy) bỏ tem khi in lại → gửi danh sách ly còn chọn;
 * không bỏ ly nào → không gửi `tem` (máy chủ hiểu là cả đơn).
 */
export function thanGuiTram({ orderId, loai, soLien, soLy, lyBo, inLai }) {
  const tem = loai.includes('tem') && lyBo?.size ? Array.from({ length: soLy }, (_, i) => i + 1).filter((k) => !lyBo.has(k)) : undefined;
  return { order_id: orderId, loai, so_lien: Math.max(1, Number(soLien) || 1), ...(tem ? { tem } : {}), in_lai: !!inLai };
}
