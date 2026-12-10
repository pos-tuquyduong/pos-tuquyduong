/**
 * THONG-BAO-KM-1 bước 2 — màn "Thông báo cho khách" (/thong-bao, Quản lý › Khuyến mãi; quyền gui_thong_bao_khach — máy chủ kiểm).
 * Khối: Người nhận (đếm khách) · Soạn tin · Sắp gửi (Sửa — quản lý trở lên, chủ quán 10.12 câu 12 · Huỷ) · Đã gửi ("Gửi lại tin này") · Tự động.
 * Mọi số luật lấy từ GET /thong-bao/khoi-tao; màn không viết cứng số nào.
 */
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, Plus, Pencil, Ban, RotateCcw } from 'lucide-react';
import TieuDeMan from '../../components/TieuDeMan';
import NutLui from '../../components/NutLui';
import LoiO from '../../components/LoiO';
import { api } from '../../utils/api';
import { hienNgayGio } from '../../utils/ngayVN';
import { baoXong, baoLoiTu, lyDoLoi } from '../../components/thongBaoKho.js';
import SoanTin from './SoanTin';
import { tenNhom, tenMo, trangThaiTin, tuTin } from './tinh';

const PHU = { color: 'var(--phu)', fontSize: 13 };
const DONG = { borderTop: '1px solid var(--vien)', padding: '0.6rem 0', display: 'flex', gap: 8, alignItems: 'flex-start', flexWrap: 'wrap' };

export default function ThongBaoKhach() {
  const [kt, setKt] = useState(null);
  const [nn, setNn] = useState(null);
  const [ds, setDs] = useState({ sap_gui: [], da_gui: [] });
  const [soan, setSoan] = useState(null);   // null | { ban, suaId? } — ban null = bước chọn loại
  const [taiLoi, setTaiLoi] = useState('');

  const tai = async () => {
    try {
      const [k, n, t] = await Promise.all([api.get('/thong-bao/khoi-tao'), api.get('/thong-bao/nguoi-nhan'), api.get('/thong-bao/tin')]);
      setKt(k); setNn(n); setDs(t); setTaiLoi('');
    } catch (e) { setTaiLoi(lyDoLoi(e)); baoLoiTu('tải màn thông báo', e); }
  };
  useEffect(() => { tai(); }, []);

  const huy = async (t) => {
    if (!window.confirm(`Huỷ tin "${t.tieu_de}"? Khách sẽ không nhận tin này.`)) return;
    try { await api.post(`/thong-bao/tin/${t.id}/huy`, {}); baoXong('Đã huỷ tin'); } catch (e) { baoLoiTu('huỷ tin', e); }
    tai();
  };
  const moSoan = (s) => { setSoan(s); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const nhom = (t) => tenNhom(t.gui_cho, kt && kt.nhom_khach);

  return (
    <div>
      <div className="tieu-de-hang"><NutLui den="/quan-ly" ten="Quản lý" /><TieuDeMan icon={Bell} ten="Thông báo cho khách" phu="Tin ưu đãi, món mới… tới điện thoại khách đã bật nhận tin" /></div>
      <LoiO loi={taiLoi && `Chưa tải được: ${taiLoi}`} />
      {kt && !kt.cai_dat.bat && (
        <div style={{ padding: '0.6rem 0.75rem', background: 'var(--vang-nhat)', border: '1px solid var(--vang)', borderRadius: 8, marginBottom: 12 }}>
          Công tắc <b>"Gửi thông báo cho khách"</b> đang TẮT — tin tới giờ sẽ không gửi (ghi "Lỡ giờ").{kt.la_chu_quan && <> Bật ở <Link to="/settings?the=appKh">Cài đặt › App khách hàng</Link>.</>}
        </div>
      )}
      {nn && (
        <div className="card" style={{ marginBottom: 12 }} data-viec="nguoi-nhan">
          <div className="card-title" style={{ marginBottom: 6 }}>Người nhận</div>
          <div><b>{nn.uu_dai}</b> khách bật "Ưu đãi &amp; tin mới" · <b>{nn.don_hang}</b> khách bật tin Đơn hàng</div>
          <div style={PHU}>iPhone {nn.ios} · Android {nn.android} · trình duyệt {nn.web} · {nn.tat_uu_dai_30} khách tắt ưu đãi trong 30 ngày qua</div>
        </div>
      )}
      {kt && (soan
        ? <SoanTin key={soan.suaId || 'moi'} kt={kt} ban={soan.ban} suaId={soan.suaId} dong={() => setSoan(null)} xong={() => { setSoan(null); tai(); }} />
        : <button type="button" className="btn btn-primary" style={{ marginBottom: 12 }} data-viec="soan" onClick={() => moSoan({ ban: null })}><Plus size={16} /> Soạn tin mới</button>)}

      <div className="card" style={{ marginBottom: 12 }}>
        <div className="card-title" style={{ marginBottom: 6 }}>Sắp gửi</div>
        {ds.sap_gui.length === 0 && <div style={PHU}>Chưa có tin hẹn nào.</div>}
        {ds.sap_gui.map((t) => (
          <div key={t.id} style={DONG} data-viec="tin-hen">
            <div style={{ flex: 1, minWidth: 200, overflowWrap: 'anywhere' }}>
              <b>{t.tieu_de}</b> — {t.noi_dung}
              <div style={PHU}>Gửi lúc {hienNgayGio(t.hen_luc)} · {nhom(t)} · mở {tenMo(t.mo)}{t.het_han && ` · hết hạn ${hienNgayGio(t.het_han)}`}</div>
              <div style={PHU}>Tạo bởi {t.tao_boi}{t.sua_boi && ` · sửa bởi ${t.sua_boi} lúc ${hienNgayGio(t.sua_luc)}`}</div>
            </div>
            {kt?.duoc_sua && <button type="button" className="btn btn-outline" data-viec="sua" onClick={() => moSoan({ ban: tuTin(t, true), suaId: t.id })}><Pencil size={14} /> Sửa</button>}
            <button type="button" className="btn btn-outline" data-viec="huy" onClick={() => huy(t)}><Ban size={14} /> Huỷ</button>
          </div>
        ))}
      </div>

      <div className="card" style={{ marginBottom: 12 }}>
        <div className="card-title" style={{ marginBottom: 6 }}>Đã gửi</div>
        {ds.da_gui.length === 0 && <div style={PHU}>Chưa gửi tin nào.</div>}
        {ds.da_gui.map((t) => (
          <div key={t.id} style={DONG}>
            <div style={{ flex: 1, minWidth: 200, overflowWrap: 'anywhere' }}>
              <b>{t.tieu_de}</b> — {t.noi_dung}
              <div style={PHU}>{trangThaiTin(t)} · {hienNgayGio(t.bat_dau_luc || t.hen_luc)} · {nhom(t)}</div>
              <div style={PHU}>Tới {t.so_ok}/{t.so_may} máy · {t.so_mo} lượt mở</div>
            </div>
            <button type="button" className="btn btn-outline" data-viec="gui-lai" onClick={() => moSoan({ ban: tuTin(t, false) })}><RotateCcw size={14} /> Gửi lại tin này</button>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="card-title" style={{ marginBottom: 6 }}>Tự động</div>
        <div style={DONG}>
          <div style={{ flex: 1 }}><b>Đơn đã sẵn sàng</b><div style={PHU}>Quầy bấm "Xong" đơn App khách tự đến lấy → khách nhận tin. Theo công tắc "Gửi thông báo cho khách".</div></div>
          {kt?.la_chu_quan && <Link className="btn btn-outline" to="/settings?the=appKh">Cài đặt</Link>}
        </div>
      </div>
    </div>
  );
}
