/**
 * P17 — thanh trạm in ở MỌI màn quầy (components/ThanhTramIn.jsx): hàm thuần, bài thử cong_cu/thu_P17.js [D] gọi thẳng.
 * Đầu vào = GET /api/pos/in/tom-tat. Đỏ thắng vàng: lệnh lỗi phải có người bấm "In lại" (luật 5 — không tự in lại).
 */

/** { mau: 'do' | 'vang', chu } hoặc null (không hiện thanh). */
export function thanhTram(tt) {
  if (!tt?.bat) return null;
  if (tt.so_loi > 0) return { mau: 'do', chu: `⚠ ${tt.so_loi} lệnh in lỗi (hết giấy / kẹt / mất kết nối) — sửa máy rồi vào Trạm in bấm "In lại"` };
  const app = tt.tam_dung_app ? (tt.so_app_cho > 0 ? `${tt.so_app_cho} đơn App chờ in (đang tạm dừng)` : 'Đang tạm dừng in đơn App') : '';
  if (!tt.tram_song) {
    const cho = tt.so_cho > 0 ? ` — ${tt.so_cho} lệnh đang chờ, bật lại sẽ tự in. Gấp thì vào Trạm in bấm "In bằng máy này"` : '';
    return { mau: 'vang', chu: `Trạm in đang tắt${cho}${app ? ` · ${app}` : ''}` };
  }
  return app ? { mau: 'vang', chu: app } : null;
}

/** Kêu tiếng "máy in lỗi" khi số lỗi TĂNG (lần đầu mở màn mà đã có lỗi: kêu một lần). `truoc` = null ở lần đầu. */
export const canKeu = (truoc, nay) => nay > (truoc ?? 0);
