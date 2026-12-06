// THONG-BAO-1 — khối "Gửi thông báo cho khách" trong thẻ Cài đặt › App khách hàng (chỉ chủ quán): công tắc (mặc định TẮT), câu tin
// "Đơn đã sẵn sàng" (trống = câu mặc định của máy chủ; {ma} = số hoá đơn), và khoá APNs / Web Push đã cài chưa (khoá chỉ ở biến môi trường Render).
// Lưu 3 khoá tb_* qua PUT /settings — máy chủ cắt độ dài lúc đọc (utils/thongBao.js docCaiDat).
import { useEffect, useState } from 'react';
import { Save, Bell } from 'lucide-react';
import { api, thongBaoKhachApi } from '../../utils/api';
import { baoXong, baoLoiTu, lyDoLoi } from '../../components/thongBaoKho.js';
import LoiO from '../../components/LoiO';

const TIEU_DE_TOI_DA = 120, NOI_DUNG_TOI_DA = 200;   // = TB.TIEU_DE_TOI_DA / NOI_DUNG_TOI_DA máy chủ (ô gõ dài hơn cũng bị cắt ở máy chủ)

export default function ThongBaoKhach() {
  const [bat, setBat] = useState(false);
  const [tieuDe, setTieuDe] = useState('');
  const [noiDung, setNoiDung] = useState('');
  const [tt, setTt] = useState(null);   // { apns, web, mac_dinh }
  const [taiLoi, setTaiLoi] = useState('');
  const [dangLuu, setDangLuu] = useState(false);
  const [loi, setLoi] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const [s, t] = await Promise.all([api.get('/settings'), thongBaoKhachApi.trangThai()]);
        const cd = s.data || {};
        setBat(cd.tb_bat === '1'); setTieuDe(cd.tb_tieu_de || ''); setNoiDung(cd.tb_noi_dung || ''); setTt(t);
      } catch (e) { setTaiLoi(`Chưa tải được cài đặt thông báo: ${lyDoLoi(e)}`); baoLoiTu('tải cài đặt thông báo khách', e); }
    })();
  }, []);

  const luu = async () => {
    setDangLuu(true); setLoi('');
    try {
      await api.put('/settings', { settings: { tb_bat: bat ? '1' : '0', tb_tieu_de: tieuDe.trim(), tb_noi_dung: noiDung.trim() } });
      baoXong(`Đã lưu — gửi thông báo cho khách: ${bat ? 'BẬT' : 'tắt'}`);
    } catch (e) { setLoi(lyDoLoi(e)); baoLoiTu('lưu cài đặt thông báo khách', e); }
    finally { setDangLuu(false); }
  };

  const cai = (co) => (co ? <b style={{ color: 'var(--luc)' }}>đã cài</b> : <b style={{ color: 'var(--vang-dam)' }}>chưa cài</b>);
  return (
    <div style={{ marginTop: '1.5rem', borderTop: '1px solid var(--vien)', paddingTop: '1rem' }}>
      <div className="card-title" style={{ margin: '0 0 0.5rem' }}><Bell className="ic" size="1em" /> Gửi thông báo cho khách</div>
      <p style={{ color: 'var(--phu)', fontSize: 13, margin: '0 0 0.75rem' }}>
        Quầy bấm "Xong" một đơn App khách tự đến lấy → điện thoại khách hiện tin. Đơn giao và đơn quầy không gửi. Khoá gửi cài ở máy chủ (Render), không gõ ở đây.
      </p>
      <LoiO loi={taiLoi} />
      {tt && <div style={{ marginBottom: 8, fontSize: 14 }}>App iPhone (APNs): {cai(tt.apns)} · App web (Web Push): {cai(tt.web)}</div>}
      <label style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
        <input type="checkbox" checked={bat} onChange={(e) => setBat(e.target.checked)} /> Gửi thông báo cho khách
      </label>
      <div style={{ display: 'grid', gap: 8, maxWidth: 520, marginBottom: 8 }}>
        <input className="form-input" value={tieuDe} maxLength={TIEU_DE_TOI_DA} onChange={(e) => setTieuDe(e.target.value)}
          placeholder={tt?.mac_dinh?.tieu_de || 'Tiêu đề'} aria-label="Tiêu đề tin" />
        <input className="form-input" value={noiDung} maxLength={NOI_DUNG_TOI_DA} onChange={(e) => setNoiDung(e.target.value)}
          placeholder={tt?.mac_dinh?.noi_dung || 'Nội dung'} aria-label="Nội dung tin" />
        <div style={{ color: 'var(--phu)', fontSize: 12 }}>Để trống = câu mặc định (chữ mờ trong ô). {'{ma}'} = số hoá đơn của đơn.</div>
      </div>
      <button className="btn btn-primary" onClick={luu} disabled={dangLuu || !!taiLoi}>
        <Save size={16} /> {dangLuu ? 'Đang lưu…' : 'Lưu'}
      </button>
      <LoiO loi={loi} />
    </div>
  );
}
