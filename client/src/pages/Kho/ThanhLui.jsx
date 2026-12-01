/**
 * KHO-MON-1 D3 — nút lui ở TRÊN mọi màn con của Kho: "← <màn trước>" + dòng đường dẫn (lớp sẵn có kho-duong-dan). Màn hẹp chỉ còn mũi tên
 * (kho-lui-chu ẩn ≤ 420 px). GIAO-DIEN-5 gộp nút lui chung thì thay ở MỘT chỗ này.
 */
export default function ThanhLui({ ten, duong, onLui }) {
  return (
    <div className="kho-thanh-lui">
      <button type="button" className="btn btn-outline" onClick={onLui} aria-label={`Quay lại ${ten}`}>← <span className="kho-lui-chu">{ten}</span></button>
      {duong && <div className="kho-duong-dan">{duong}</div>}
    </div>
  );
}
