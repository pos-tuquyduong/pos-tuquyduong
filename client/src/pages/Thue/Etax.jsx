// THUE-MAU-1 — tab "Gõ vào eTax": từng số theo (tại chỗ / trên sàn) × loại hình, nút Chép, đánh dấu đã gõ, so tổng, đánh dấu đã nộp (chủ quán + PIN).
import { useState } from 'react';
import { thueApi } from '../../utils/api';
import { ngayVN } from '../../utils/ngayVN';
import { baoXong, baoLoi, baoLoiTu } from '../../components/thongBaoKho.js';
import HoiPin from '../../components/HoiPin';
import { so, vnd, ngayVNi, docSo, khoaSo, docDaGo, ghiDaGo, viSaoChuaNop } from './chung';

const chep = async (n) => { try { await navigator.clipboard.writeText(String(n)); baoXong(`Đã chép ${so(n)}`); } catch { baoLoi('Máy này không cho chép tự động', `Số cần gõ: ${n}`); } };

export default function Etax({ d, chuQuan, daDoi }) {
  const [daGo, setDaGo] = useState(() => docDaGo(d));
  const [tong, setTong] = useState('');
  const [ngay, setNgay] = useState(ngayVN());
  const [hoi, setHoi] = useState(null);   // 'nop' | 'bo' — đang hỏi PIN cho việc nào
  const danhDau = (x, co) => { const v = { ...daGo }; if (co) v[khoaSo(x)] = x.tien; else delete v[khoaSo(x)]; setDaGo(v); ghiDaGo(d, v); };
  const tongGo = docSo(tong), viSao = viSaoChuaNop(d, daGo, tongGo), lech = tongGo === null ? 0 : tongGo - d.tong;
  const lamPin = async (pin) => {
    const r = hoi === 'bo' ? await thueApi.boNop(d.nam, pin, d.ho.id) : await thueApi.nop({ ho: d.ho.id, nam: d.nam, tong: tongGo, ngay_nop: ngay, pin });
    baoXong(hoi === 'bo' ? `Đã bỏ đánh dấu năm ${d.nam}` : `Đã ghi nộp thuế năm ${d.nam}`); daDoi(r);
  };
  return (
    <>
      {d.nop ? <div className="thue-bao xong"><b>Đã nộp ngày {ngayVNi(d.nop.ngay_nop)}.</b> Máy giữ lại đúng các số đã khai để tra sau này. {chuQuan && <button type="button" className="btn btn-outline" onClick={() => setHoi('bo')}>Bấm nhầm, bỏ đánh dấu</button>}</div>
        : d.nop_duoc ? <div className="thue-bao"><b>Nộp tờ khai năm {d.nam}: hạn {ngayVNi(d.han_nop)}.</b> Sổ cả năm đã chốt, số dưới không đổi nữa.</div>
          : <div className="thue-bao"><b>Chưa nộp được, năm {d.nam} chưa hết.</b> Số dưới là tạm tính tới {ngayVNi(d.den)}. Từ 01/01 máy chốt số và nhắc bạn nộp, hạn {ngayVNi(d.han_nop)}.</div>}
      <div className="thue-buoc"><h3>1. Mở eTax Mobile, chọn theo thứ tự</h3>
        {d.vuot ? <p className="thue-sai">Hộ đã vượt mốc nên không dùng tờ khai của hộ dưới mốc. Hỏi kế toán trước khi khai.</p>
          : <ol><li>Hộ kinh doanh › Khai thuế</li><li>Tờ khai doanh thu năm, mẫu 01/TKN-CNKD</li><li>Kỳ năm {d.nam}, doanh thu từ {vnd(d.moc)} trở xuống</li></ol>}</div>
      <div className="thue-buoc"><h3>2. Gõ từng số, gõ xong đánh dấu</h3><span className="thue-nho">Mỗi số gõ vào cả hai ô: GTGT và TNCN.</span></div>
      {d.etax.some((x) => x.tien < 0) && <p className="thue-buoc thue-sai">Có số âm vì đơn kỳ trước bị huỷ hoặc hoàn sau khi đã chốt sổ. eTax không nhận số âm: hỏi kế toán trước khi khai.</p>}
      {!d.etax.length && <p className="thue-buoc">Năm này chưa có doanh thu.</p>}
      {d.etax.map((x) => { const k = khoaSo(x), roi = daGo[k] === x.tien; return (
        <div key={k} className={`thue-so ${roi ? 'roi' : ''}`}>
          <input type="checkbox" id={`go-${k}`} checked={roi} onChange={(e) => danhDau(x, e.target.checked)} aria-label={`Đã gõ ${so(x.tien)}`} />
          <label htmlFor={`go-${k}`}><b>{so(x.tien)}</b> <span className="thue-nho">{x.san ? 'Grab, Shopee' : 'tại quán, App, web'}</span></label>
          <button type="button" className="btn btn-outline" aria-label={`Chép ${so(x.tien)}`} onClick={() => chep(x.tien)}>Chép</button>
          <dl><dt>Loại hình</dt><dd>{x.san ? 'Trên nền tảng thương mại điện tử' : 'Có địa điểm kinh doanh cố định'}</dd><dt>Nhóm nghề</dt><dd>{x.ten}</dd></dl>
        </div>); })}
      {!d.nop && <>
        <div className="thue-buoc"><h3>3. So tổng trước khi nộp</h3><p>eTax phải hiện đúng <b>{vnd(d.tong)}</b>. Gõ tổng bạn thấy trên eTax để máy so:</p>
          <input className="input" inputMode="numeric" placeholder="Tổng trên eTax" aria-label="Tổng trên eTax" value={tongGo === null ? '' : so(tongGo)} onChange={(e) => setTong(e.target.value)} />
          {tongGo !== null && (lech === 0 ? <p className="thue-dung">Khớp. Bấm Nộp tờ khai trên eTax được rồi.</p> : <p className="thue-sai">Lệch {vnd(Math.abs(lech))}. Dò lại từng số ở trên trước khi nộp.</p>)}</div>
        {chuQuan && <div className="thue-buoc thue-hang">
          {d.nop_duoc && <label>Ngày nộp <input type="date" className="input" aria-label="Ngày nộp" value={ngay} max={ngayVN()} onChange={(e) => setNgay(e.target.value)} /></label>}
          <button type="button" className="btn btn-primary" disabled={!!viSao} onClick={() => setHoi('nop')}>Đánh dấu đã nộp</button><span className="thue-nho">{viSao}</span></div>}
      </>}
      <HoiPin mo={!!hoi} tieuDe={hoi === 'bo' ? `Bỏ đánh dấu đã nộp năm ${d.nam}` : `Đánh dấu đã nộp năm ${d.nam}`} ten="ghi" chay={lamPin} loiKhac={(e) => baoLoiTu('ghi việc nộp thuế', e)} dong={() => setHoi(null)} />
    </>
  );
}
