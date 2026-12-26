/**
 * DONVI-1b — phần thêm của thẻ Hộ kinh doanh (Cài đặt riêng): tông màu + tiền đầu két từng hộ, công tắc dòng hộ trên bill, nhật ký đổi hộ. Mọi lần lưu hỏi
 * PIN (hộp PIN của màn cha — `pin`); máy chủ kiểm mọi giá trị. Danh sách tông do máy chủ trả (server/ho/tinh.js TONG), màu ở tong.css.
 */
import { useState } from 'react';
import { Check } from 'lucide-react';
import { hoApi } from '../../utils/api';
import { baoXong, lyDoLoi } from '../../components/thongBaoKho.js';
import { dinhDangTien } from '../../utils/hoaDon';
import { tenNgan } from '../../utils/lichHo';
import { guiNhip } from '../../components/hoQuay';

const PHU = { fontSize: 13, color: 'var(--phu)' };
const O_BILL = [['ten_ho_kd', 'tên hộ'], ['ma_so_thue', 'mã số thuế'], ['dia_chi', 'địa chỉ']];
/** Ô còn trống của hộ mà dòng trên bill cần ("mã số thuế, địa chỉ" | ''). */
export const oThieu = (h) => O_BILL.filter(([t]) => !String(h[t] || '').trim()).map(([, ten]) => ten).join(', ');

/** Một hộ: chọn tông + tiền đầu két. */
export function MauVaKet({ h, cacTong, duocSua, pin, tai }) {
  const [tien, setTien] = useState(String(h.tien_dau_ket));
  const soTien = /^\d+$/.test(tien.trim()) ? Number(tien.trim()) : null;
  const luu = (than, ten, xong) => pin(ten, ten.toLowerCase(), async (p) => { await hoApi.tuyChinh({ ho: h.id, ...than, pin: p }); baoXong(xong); guiNhip(); await tai(); });
  return (
    <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', margin: '4px 0 10px' }}>
      <div>
        <div style={PHU}>Tông màu</div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {cacTong.map((t) => (
            <button key={t.ma} type="button" data-tong={t.ma} className="nut-tong" aria-pressed={h.tong === t.ma} disabled={!duocSua || h.tong === t.ma}
              onClick={() => luu({ tong: t.ma }, 'Đổi tông màu', `${tenNgan(h)}: tông ${t.ten}`)}>{h.tong === t.ma && <Check size={15} />}{t.ten}</button>
          ))}
        </div>
      </div>
      <label style={PHU}>Tiền đầu két (dùng khi hộ này mở két lần đầu)
        <span style={{ display: 'flex', gap: 6, marginTop: 2 }}>
          <input className="input" style={{ width: 130 }} inputMode="numeric" value={tien} disabled={!duocSua} aria-label={`Tiền đầu két ${tenNgan(h)}`} onChange={(e) => setTien(e.target.value)} />
          {duocSua && soTien !== h.tien_dau_ket && (
            <button type="button" className="btn btn-outline" disabled={soTien === null} onClick={() => luu({ tien_dau_ket: soTien }, 'Lưu tiền đầu két', `${tenNgan(h)}: tiền đầu két ${dinhDangTien(soTien)}`)}>Lưu</button>
          )}
        </span>
      </label>
    </div>
  );
}

/** Công tắc in dòng "tên hộ · MST · địa chỉ" trên bill ở quầy (mặc định tắt). Bật mà hộ còn thiếu ô → nói thiếu ô nào. */
export function CongTacBill({ d, duocSua, pin, tai }) {
  const thieu = d.dong_bill ? d.ho.filter((h) => h.dang_dung && oThieu(h)) : [];
  const doi = () => pin(`${d.dong_bill ? 'Tắt' : 'Bật'} dòng hộ kinh doanh trên bill`, 'đổi công tắc', async (p) => {
    await hoApi.tuyChinh({ dong_bill: !d.dong_bill, pin: p }); baoXong(d.dong_bill ? 'Bill không in dòng hộ kinh doanh nữa' : 'Bill in thêm dòng hộ kinh doanh của đơn'); await tai();
  });
  return (
    <div style={{ borderTop: '1px solid var(--vien)', padding: '0.75rem 0' }}>
      <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontWeight: 600 }}>
        <input type="checkbox" checked={d.dong_bill} disabled={!duocSua} onChange={doi} /> In tên hộ · MST · địa chỉ trên bill
      </label>
      <div style={PHU}>Bill in đúng hộ của đơn, in lại đơn cũ vẫn là hộ cũ. Tên quán và logo giữ như thường.</div>
      {thieu.map((h) => <div key={h.id} role="alert" style={{ fontSize: 13.5, color: 'var(--do)' }}>Hộ {h.id} · {tenNgan(h)} còn thiếu: {oThieu(h)} — bill sẽ bỏ trống phần đó.</div>)}
    </div>
  );
}

/** Nhật ký đổi hộ: mở mới tải. */
export function NhatKyDoiHo({ ds: dsHo }) {
  const ten = (id) => { const h = dsHo.find((x) => x.id === Number(id)); return h ? tenNgan(h) : `hộ ${id}`; };
  const [ds, setDs] = useState(null);
  const [loi, setLoi] = useState('');
  const mo = async () => { try { setDs((await hoApi.nhatKy()).data); setLoi(''); } catch (e) { setLoi(lyDoLoi(e)); } };
  return (
    <div style={{ borderTop: '1px solid var(--vien)', padding: '0.75rem 0' }}>
      <b>Nhật ký đổi hộ</b> {!ds && <button type="button" className="btn btn-outline" onClick={mo}>Xem</button>}
      {loi && <div style={{ color: 'var(--do)', fontSize: 13.5 }}>{loi}</div>}
      {ds && !ds.length && <div style={PHU}>Chưa đổi hộ lần nào.</div>}
      {ds?.map((x) => (
        <div key={x.id} style={{ fontSize: 13.5, padding: '4px 0' }}>{x.luc.slice(11, 16)} {x.luc.slice(8, 10)}/{x.luc.slice(5, 7)} · {ten(x.tu_ho)} → {ten(x.sang_ho)} · {x.theo === 'lich' ? x.nguoi : `đổi ngay — ${x.nguoi}`}
          {x.ket_may != null && ` · két máy tính ${dinhDangTien(x.ket_may)}`}</div>
      ))}
    </div>
  );
}
