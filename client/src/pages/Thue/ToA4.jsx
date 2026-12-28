// THUE-MAU-1 — tờ S1a-HKD bằng HTML: xem trước trên màn và in A4 (cùng các dòng, cùng chữ với tệp PDF — server/thue/to.js trả sẵn). Luôn một trang: nhiều dòng thì hàng thấp lại.
import { so, thangChu } from './chung';

const HANG_MM = 5.45, KHUNG_MM = 184;   // như tệp PDF
const TRONG = '..............................';

export default function ToA4({ d }) {
  const cao = Math.min(HANG_MM, KHUNG_MM / (d.dong.length + 3));
  return (
    <div className="to-a4" style={{ '--hang': `${cao}mm` }}>
      <div className="to-a4-dau">
        <div><div><b>HỘ, CÁ NHÂN KINH DOANH:</b> {d.ho.ten}</div><div><b>Địa chỉ:</b> {d.ho.dia_chi || TRONG}</div><div><b>Mã số thuế:</b> {d.ho.ma_so_thue || TRONG}</div></div>
        <div className="giua"><b>{d.mau.so}</b><br /><i>{d.mau.kem_theo}</i></div>
      </div>
      <h4>{d.mau.ten}</h4>
      <div className="giua">Địa điểm kinh doanh: {d.ho.dia_chi || TRONG}<br />Kỳ kê khai: {thangChu(d.thang)}</div>
      <div className="phai"><i>Đơn vị tính: đồng</i></div>
      <table><thead><tr><th>Ngày tháng</th><th>Diễn giải</th><th>Số tiền</th></tr><tr><td className="giua"><i>A</i></td><td className="giua"><i>B</i></td><td className="giua"><i>1</i></td></tr></thead>
        <tbody>{d.dong.map((x, i) => <tr key={i}><td className="giua">{x.ngay}</td><td>{x.dien_giai}</td><td className="phai">{so(x.tien)}</td></tr>)}
          <tr><td /><td><b>Tổng cộng</b></td><td className="phai"><b>{so(d.tong)}</b></td></tr></tbody></table>
      <div className="to-a4-ky"><i>Ngày ..... tháng ..... năm .........</i><br /><b>NGƯỜI ĐẠI DIỆN HỘ KINH DOANH/<br />CÁ NHÂN KINH DOANH</b><br /><i>(Ký, ghi rõ họ tên, đóng dấu (nếu có))</i></div>
      <div className="to-a4-chan">{d.chan}</div>
    </div>
  );
}
