/**
 * BAN-THAT-1 — trang "Trạng thái quán" (/trang-thai-quan, chỉ chủ quán): tạm dừng để test · "Bán thật (xoá số liệu thử)" (XoaThu.jsx, BAN-THAT-2).
 */
import { useState, useEffect } from 'react';
import { banThatApi } from '../../utils/banThatApi';
import { useAuth } from '../../contexts/AuthContext';
import { bayGioVN } from '../../utils/ngayVN';
import { doiKho, khoNay } from '../../utils/khoQuay';
import { baoLoiTu } from '../../components/thongBaoKho.js';
import { NutVeTest } from '../../components/DaiTest';
import HoiPin from '../../components/HoiPin';
import LoiO from '../../components/LoiO';
import NutLui from '../../components/NutLui';
import TieuDeMan from '../../components/TieuDeMan';
import { FlaskConical } from 'lucide-react';
import { CACH_HEN, gioHen, cauHen, cauTuLuc } from './tinh';
import XoaThu from './XoaThu';

export default function BanThat() {
  const { user } = useAuth();
  const [cd, setCd] = useState(null);
  const [cach, setCach] = useState('khong');
  const [tuChon, setTuChon] = useState('');
  const [hoi, setHoi] = useState(false);
  const [loi, setLoi] = useState('');
  useEffect(() => { if (user?.role === 'owner') banThatApi.cheDo().then(setCd).catch((e) => setLoi(e.message)); }, [user?.role]);
  if (user?.role !== 'owner') return <div className="page-content">Chỉ chủ quán mở được màn này.</div>;

  const bam = () => {
    if (cach === 'tu_chon' && !tuChon) { setLoi('Chọn ngày giờ tự tắt trước'); return; }
    setLoi(''); setHoi(true);
  };
  const bat = async (pin) => { const r = await banThatApi.bat({ pin, hen_tat: gioHen(cach, tuChon, bayGioVN()) }); doiKho(r.phien); };
  return (
    <div>
      <header className="page-header"><div className="tieu-de-hang"><NutLui den="/quan-ly" ten="Cài đặt" /><TieuDeMan icon={FlaskConical} ten="Trạng thái quán" /></div></header>
      <div className="page-content bt-cot">
        {cd?.phien ? (
          <div className="card bt-test"><h2>Đang test</h2><p>Bật lúc {cauTuLuc(cd.bat_luc)}{cauHen(cd.hen_tat)}. {khoNay() === 'that' ? 'Trang này đang ở phần đơn thật. Quay lại test rồi bấm Kết thúc.' : <>Muốn tắt: bấm <b>Kết thúc</b> ở dải vàng đầu màn.</>}</p>
            <NutVeTest lop="btn btn-outline" /></div>
        ) : (
          <div className="card bt-test">
            <h2>Tạm dừng để test</h2>
            <p>Để tập cho nhân viên hoặc thử máy. Bật tắt bao nhiêu lần cũng được.</p>
            <ul>
              <li>Quầy làm việc trên <b>một bản sao</b> của số liệu thật: bán, huỷ, nạp ví, kho, báo cáo đều dùng được</li>
              <li>Kết thúc là mọi thứ <b>về đúng như trước lúc bật</b></li>
              <li>App khách vẫn nhận <b>đơn thật</b>. Dải đầu màn báo số đơn và có nút mở</li>
              <li>Tạm khoá: gọi Ahamove, hoàn chuyển khoản, mã QR nhận tiền, gửi tin khách, sửa Cài đặt, sổ thuế</li>
            </ul>
            <div className="bt-nhan">Tự tắt sau</div>
            <div className="bt-chon">{CACH_HEN.map(([ma, chu]) => <button key={ma} type="button" aria-pressed={cach === ma} onClick={() => setCach(ma)}>{chu}</button>)}</div>
            {cach === 'tu_chon' && <input className="input" type="datetime-local" aria-label="Giờ tự tắt" style={{ width: '100%', marginTop: 8 }} value={tuChon} onChange={(e) => setTuChon(e.target.value)} />}
            <LoiO loi={loi} />
            <button type="button" className="btn bt-nut" onClick={bam}>Tạm dừng để test</button>
          </div>
        )}
        {cd && !cd.phien && <XoaThu />}
        <p className="bt-nho">Chỉ chủ quán thấy trang này.</p>
      </div>
      <HoiPin mo={hoi} tieuDe="Bật test — gõ PIN chủ quán" ten="bật test" chay={bat} loiKhac={(e) => baoLoiTu('bật test', e)} dong={() => setHoi(false)} />
    </div>
  );
}
