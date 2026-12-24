// BAO-1b — lỗi nào của máy chủ là lỗi của ô PIN (server/utils/pinChuQuan.js: PIN_CHU_QUAN_SAI / _KHOA / _KHONG_HOP_LE, CHUA_CO_PIN_CHU_QUAN).
export const laLoiPin = (e) => /^(PIN_CHU_QUAN_|CHUA_CO_PIN_)/.test((e && e.code) || '');
// QUYEN-THEM-1 — lỗi của ô PIN DUYỆT (server/utils/quyenThem.js kiemPinDuyet / datPinDuyet): báo dưới ô, ô vẫn mở. CAN_DAT_PIN_DUYET: HoiPin chuyển sang đặt PIN.
export const laLoiPinDuyet = (e) => /^(PIN_DUYET_SAI|PIN_DUYET_KHONG_HOP_LE|PIN_KHONG_KHOP|PIN_DUYET_DA_CO|MAT_KHAU_SAI|QUA_NHIEU_LAN|CAN_DAT_PIN_DUYET)$/.test((e && e.code) || '');
