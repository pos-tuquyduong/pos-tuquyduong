/**
 * NHAN-MON-1 — chip nhãn món (Mới, Hot…) ngay sau tên món trong ô món của màn Bán hàng. ds = nhan_hien của menu quầy: máy chủ đã lọc nhãn ẩn, xếp thứ
 * tự, cắt tối đa (server/utils/nhanMon.js chonNhan — CÙNG hàm với App). Không onClick riêng: chip nằm TRONG nút món → chạm chip = chạm món.
 * Tên dài: cả hàng chip xuống dòng (inline-flex + flex-wrap, banHang.css .bh-nhan-mon); một chip dài hơn ô thì thu gọn bằng … (.bh-chip-nhan), không đè giá.
 */
export default function ChipNhan({ ds }) {
  if (!ds || !ds.length) return null;
  return (
    <span className="bh-nhan-mon">
      {ds.map((n) => <span key={n.id} data-nhan={n.id} data-ma={n.ma} className="bh-chip-nhan" style={{ background: n.mau, color: n.mau_chu }}>{n.ten}</span>)}
    </span>
  );
}
