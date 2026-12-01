/**
 * KHO-DON-VI-1 — ô chọn đơn vị cạnh ô số kho (g / kg · ml / lít · gói / chai… theo quy cách đang bật của ĐÚNG nguyên liệu).
 * ds = don_vi_chon máy chủ gửi (đầu danh sách = đơn vị hiện, mặc định). Không có ds (máy chủ cũ / thành phẩm) → không vẽ, màn gửi số như cũ.
 */
export default function ChonDonVi({ ds, value, onChange, ten = '' }) {
  if (!ds || !ds.length) return null;
  return (
    <select className="input kho-chon-dv" aria-label={`Đơn vị ${ten}`.trim()} value={value} onChange={(e) => onChange(e.target.value)}>
      {ds.map((d) => <option key={d.don_vi} value={d.don_vi}>{d.don_vi}</option>)}
    </select>
  );
}
