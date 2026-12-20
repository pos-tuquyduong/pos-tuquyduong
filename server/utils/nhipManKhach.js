/**
 * Nhịp dùng chung của màn khách — MỘT chỗ (LUAT §2–3): chọn voucher (QUET-2), bước thu (MANKHACH-2b), PIN trên màn khách (MANKHACH-2c).
 * Mọi mốc đo bằng đồng hồ đơn điệu (performance.now), không theo giờ ngày.
 */
const SONG_GIAY = 10;                // quầy không báo / hỏi nhịp quá bấy nhiêu giây → màn khách thôi hiện phần đó
const NHIP_CHAM_MS = 300;            // mỗi màn khách chạm tối đa 1 lần / bấy nhiêu ms (voucher và PIN chung một mốc)
const TOI_DA_QUAY_NHO = 50;          // số máy quầy giữ trong bộ nhớ (mỗi loại)

const bayMs = () => performance.now();
const lanChamMan = new Map();        // id màn khách → mốc chạm cuối (ms)

/** true = màn khách này chạm quá nhanh (trả 429 CHAM_QUA_NHANH); false = cho qua và ghi mốc chạm. */
function chamQuaNhanh(mayId) {
  if (bayMs() - (lanChamMan.get(mayId) ?? -Infinity) < NHIP_CHAM_MS) return true;
  if (lanChamMan.size > 1000) lanChamMan.clear();
  lanChamMan.set(mayId, bayMs());
  return false;
}

module.exports = { SONG_GIAY, NHIP_CHAM_MS, TOI_DA_QUAY_NHO, bayMs, chamQuaNhanh };
