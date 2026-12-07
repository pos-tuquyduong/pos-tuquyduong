// HAN-CHO-1 — MỘT thành phần thay chữ "Đang tải…" khi lời gọi hỏng: quầy quá hạn (QUA_HAN) → "Máy chủ chậm — bấm Thử lại";
// lỗi khác (kể cả kho quá hạn — máy chủ trả 503 KHO_MAT_KET_NOI, KHO-CHAM-1) → lời lỗi + nút. Màn không bao giờ quay mãi: gắn ở chỗ trước đây chỉ báo lỗi rồi để nguyên "Đang tải".
const LA_CHAM = ['QUA_HAN'];

export default function ThuLai({ loi, onThuLai }) {
  return (
    <div className="loading" style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
      <span>{LA_CHAM.includes(loi?.code) ? 'Máy chủ chậm — bấm Thử lại' : (loi?.message || 'Chưa tải được')}</span>
      <button type="button" className="btn btn-outline" onClick={onThuLai}>Thử lại</button>
    </div>
  );
}
