// LAM-MOI-1 — màn tự làm mới dữ liệu hiển thị (món còn / hết, Flash, công tắc "Bán không kiểm kho") mà không phải tải lại trang.
// MỘT bộ hẹn giờ chung: gọi lại khi trang hiện lại / lấy lại tiêu điểm + theo nhịp; tab ẩn thì không gọi; đang tải thì bỏ lượt; rời màn thì dọn sạch.
// Chỉ làm việc HIỂN THỊ: máy chủ vẫn tự kiểm đủ hàng lúc tạo đơn. Chỉ dùng useEffect, document / window lấy qua globalThis (thiếu thì coi như đang hiện).
import { useEffect } from 'react';

export const CHU_KY_LAM_MOI_MS = 60000;   // nhịp chung của mọi màn tự làm mới

/** `lamMoi` phải có danh tính ổn định (useCallback / hàm module) — đổi thì hẹn giờ dựng lại. Lỗi của lamMoi chỉ ghi cảnh báo, không ném. */
export function useLamMoiKhiQuayLai(lamMoi, nhipMs = CHU_KY_LAM_MOI_MS) {
  useEffect(() => {
    const trang = globalThis.document, cuaSo = globalThis.window;
    let dangTai = false;
    const chay = async () => {
      if (dangTai || trang?.visibilityState === 'hidden') return;
      dangTai = true;
      try { await lamMoi(); } catch (e) { console.warn('LAM-MOI-1: làm mới ngầm lỗi, giữ dữ liệu cũ', e?.message); } finally { dangTai = false; }
    };
    trang?.addEventListener?.('visibilitychange', chay);
    cuaSo?.addEventListener?.('focus', chay);
    const h = setInterval(chay, nhipMs);
    return () => { clearInterval(h); trang?.removeEventListener?.('visibilitychange', chay); cuaSo?.removeEventListener?.('focus', chay); };
  }, [lamMoi, nhipMs]);
}

/**
 * Một lượt tải danh sách: chỉ gọi `datDs` khi nội dung ĐỔI so với `khoaCu` (không giật màn). Trả khoá mới (hoặc `khoaCu` nếu không đổi / lỗi / bản về muộn).
 * `ngam`: lỗi → giữ danh sách cũ, không báo; không ngầm (lần tải đầu) → `baoLoi`. `conHan()` false = có lượt mới hơn → bỏ bản về muộn.
 */
export async function napDanhSach({ lay, khoaCu, datDs, baoLoi, ngam = false, conHan = () => true }) {
  try {
    const ds = await lay();
    if (!conHan()) return khoaCu;
    const khoa = JSON.stringify(ds);
    if (khoa === khoaCu) return khoaCu;
    datDs(ds);
    return khoa;
  } catch (e) {
    if (!ngam && conHan()) baoLoi(e);
    return khoaCu;
  }
}
