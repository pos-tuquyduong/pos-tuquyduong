// LAM-MOI-1 — màn tự làm mới dữ liệu hiển thị (món còn / hết, Flash, công tắc "Bán không kiểm kho") mà không phải tải lại trang.
// MỘT hook dùng chung: gọi lại khi trang hiện lại / lấy lại tiêu điểm + theo nhịp; tab ẩn thì không gọi; đang tải thì bỏ lượt (có hạn); rời màn thì dọn sạch.
// Chỉ làm việc HIỂN THỊ: máy chủ vẫn tự kiểm đủ hàng lúc tạo đơn. Chỉ dùng useEffect, document / window lấy qua globalThis (thiếu thì coi như đang hiện).
import { useEffect } from 'react';

export const CHU_KY_LAM_MOI_MS = 60000;   // nhịp chung của mọi màn tự làm mới
const HE_SO_HAN_TAI = 2;                  // một lượt tải quá 2 nhịp là treo: cho gọi lại (api.get không có hạn — điện thoại đưa nền có thể treo mãi)

/** `lamMoi` phải có danh tính ổn định (useCallback / hàm module) — đổi thì hẹn giờ dựng lại. Lỗi của lamMoi chỉ ghi cảnh báo, không ném. */
export function useLamMoiKhiQuayLai(lamMoi, nhipMs = CHU_KY_LAM_MOI_MS) {
  useEffect(() => {
    const trang = globalThis.document, cuaSo = globalThis.window;
    let batDau = 0, ma = 0;   // batDau: lúc lượt đang tải bắt đầu (0 = rảnh); ma: số lượt — lượt treo cũ về muộn không được mở khoá lượt mới
    const chay = async () => {
      if ((batDau && Date.now() - batDau < nhipMs * HE_SO_HAN_TAI) || trang?.visibilityState === 'hidden') return;
      const luot = ++ma;
      batDau = Date.now();
      try { await lamMoi(); } catch (e) { console.warn('LAM-MOI-1: làm mới ngầm lỗi, giữ dữ liệu cũ', e?.message); } finally { if (luot === ma) batDau = 0; }
    };
    trang?.addEventListener?.('visibilitychange', chay);
    cuaSo?.addEventListener?.('focus', chay);
    const h = setInterval(chay, nhipMs);
    return () => { clearInterval(h); trang?.removeEventListener?.('visibilitychange', chay); cuaSo?.removeEventListener?.('focus', chay); };
  }, [lamMoi, nhipMs]);
}

/**
 * Bộ nạp một danh sách hiển thị (món quầy). Khoá nội dung + số lượt nằm TRONG bộ nạp. Bản về muộn chỉ bỏ khi một lượt MỚI HƠN đã GHI THÀNH CÔNG
 * (`daGhi`) — lượt mới hơn còn bay hoặc lỗi thì lượt cũ hợp lệ vẫn được hiện. Chỉ gọi `datDs` khi nội dung ĐỔI so với lần đã hiện (không giật màn).
 * `nap(ngam)`: ngam = true → lỗi giữ danh sách cũ, không báo; không ngầm (lần tải đầu) → `baoLoi` (trừ khi lượt mới hơn đã ghi).
 */
export function taoBoNap({ lay, datDs, baoLoi }) {
  let khoa = '', soLuot = 0, daGhi = 0;
  return async (ngam = false) => {
    const luot = ++soLuot;
    try {
      const ds = await lay();
      if (luot < daGhi) return;
      daGhi = luot;
      const moi = JSON.stringify(ds);
      if (moi === khoa) return;
      khoa = moi;
      datDs(ds);
    } catch (e) {
      if (!ngam && luot > daGhi) baoLoi(e);
    }
  };
}
