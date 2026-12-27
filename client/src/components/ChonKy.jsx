/**
 * BAOCAO-KHOANG-1 — hàng nút chọn khoảng ngày của Báo cáo (chủ quán 27.12: ô ngày cũ nhìn không biết bấm được và chỉ xem được từng ngày).
 * Cùng bộ nút và CÙNG hàm khoangNgay với màn Đơn (Hôm nay · Hôm qua · 7 ngày · Tháng này · Tháng trước) + "Chọn ngày" (từ – đến).
 * ky = { nut, tu, den }; "Chọn ngày" mở hai ô ngày, "từ" quá "đến" thì kéo ô kia theo — không bao giờ gửi khoảng ngược.
 */
import { Calendar } from 'lucide-react';
import { hienNgay, khoangNgay, soNgay } from '../utils/ngayVN';

const NUT = [['today', 'Hôm nay'], ['yesterday', 'Hôm qua'], ['7days', '7 ngày'], ['thisMonth', 'Tháng này'], ['lastMonth', 'Tháng trước']];
export const kyCua = (nut) => { const [tu, den] = khoangNgay(nut); return { nut, tu, den }; };
/** Đổi một đầu của khoảng tự chọn; ô bị xoá trắng thì giữ số cũ. */
export const doiDau = (ky, dau, v) => {
  if (!v) return ky;
  const m = { ...ky, [dau]: v };
  return m.tu <= m.den ? m : { ...m, tu: v, den: v };
};

export default function ChonKy({ ky, doi }) {
  return (
    <div className="card mb-1 chon-ky">
      <div className="chon-ky-nut" role="group" aria-label="Chọn khoảng ngày">
        {NUT.map(([nut, ten]) => <button key={nut} type="button" className={`btn ${ky.nut === nut ? 'btn-primary' : 'btn-outline'}`} aria-pressed={ky.nut === nut} onClick={() => doi(kyCua(nut))}>{ten}</button>)}
        <button type="button" className={`btn ${ky.nut === 'custom' ? 'btn-primary' : 'btn-outline'}`} aria-pressed={ky.nut === 'custom'} onClick={() => doi({ ...ky, nut: 'custom' })}><Calendar size={16} /> Chọn ngày</button>
      </div>
      {ky.nut === 'custom' && (
        <div className="chon-ky-o">
          <label>Từ<input type="date" className="input" value={ky.tu} onChange={(e) => doi(doiDau(ky, 'tu', e.target.value))} /></label>
          <label>Đến<input type="date" className="input" value={ky.den} onChange={(e) => doi(doiDau(ky, 'den', e.target.value))} /></label>
        </div>
      )}
      <div className="chon-ky-chu">Đang xem: <b>{ky.tu === ky.den ? hienNgay(ky.tu) : `${hienNgay(ky.tu)} – ${hienNgay(ky.den)}`}</b>{ky.tu !== ky.den && ` (${soNgay(ky.tu, ky.den) + 1} ngày)`}</div>
    </div>
  );
}
