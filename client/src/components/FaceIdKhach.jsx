// FACEID-1 — trang Khách hàng, dưới đơn gần đây: máy của khách đang bật "Đăng nhập bằng Face ID / vân tay" (demo chủ quán duyệt 25.12). Không máy nào (hoặc chưa
// tải được) → không hiện gì. Gỡ: chủ quán / quản lý (quyền xoa_pin_khach) + PIN chủ quán — máy chủ kiểm thật (server/passkey/duong.js) và ghi sổ ai gỡ, lúc nào.
import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../utils/api';
import { hienNgayGio } from '../utils/ngayVN';
import HoiPin from './HoiPin';
import { baoXong, baoLoiTu } from './thongBaoKho.js';

const ngay = (luc) => hienNgayGio(luc, { day: '2-digit', month: '2-digit', year: 'numeric' });
const ngayGio = (luc) => `${luc.slice(8, 10)}/${luc.slice(5, 7)} ${luc.slice(11, 16)}`;   // giờ VN dạng YYYY-MM-DDTHH:mm:ss — cắt chuỗi, không đổi múi giờ

export default function FaceIdKhach({ id }) {
  const { hasPermission } = useAuth();
  const [ds, setDs] = useState([]);
  const [go, setGo] = useState(null);   // máy đang hỏi PIN để gỡ

  useEffect(() => {
    let con = true;   // đổi khách trong lúc tải: câu trả lời của khách cũ không được hiện ở khách mới
    api.get(`/customers/${id}/passkey`).then((r) => { if (con) setDs(r.data || []); }, (e) => { if (con) baoLoiTu('tải máy Face ID / vân tay', e); });
    return () => { con = false; };
  }, [id]);

  if (!ds.length) return null;

  const goMay = async (pin) => {
    try { await api.delete(`/customers/${id}/passkey/${go.id}`, { pin }); } catch (e) { if (e.code !== 'PASSKEY_KHONG_CO') throw e; }   // khách vừa tự tắt → coi như đã gỡ
    setDs((x) => x.filter((m) => m.id !== go.id));
    baoXong(`Đã gỡ Face ID / vân tay trên ${go.ten_may}`);
  };

  return (
    <div style={{ marginTop: 10, padding: '10px 12px', border: '1px solid #e2e8f0', borderRadius: 12, background: '#f8fafc' }}>
      <div style={{ fontWeight: 700, fontSize: 15 }}>🔐 Đăng nhập bằng Face ID / vân tay <span style={{ fontWeight: 500, color: '#16a34a', fontSize: 13 }}>· đang bật {ds.length} máy</span></div>
      {ds.map((m) => (
        <div key={m.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 0', borderBottom: '1px dashed #e2e8f0' }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <b style={{ display: 'block' }}>{m.ten_may}</b>
            <small style={{ color: '#64748b' }}>Bật {ngay(m.bat_luc)} · {m.dung_luc ? `dùng gần nhất ${ngayGio(m.dung_luc)}` : 'chưa dùng lần nào'}</small>
          </div>
          {hasPermission('xoa_pin_khach') && <button type="button" className="btn btn-outline" onClick={() => setGo(m)}>Gỡ</button>}
        </div>
      ))}
      <div style={{ fontSize: 13, color: '#64748b', marginTop: 6, lineHeight: 1.4 }}>Khách mất máy hoặc nhờ quán tắt → bấm Gỡ (cần PIN chủ quán). Khách bị đăng xuất khỏi App, đăng nhập lại bằng mật khẩu hoặc mã như cũ.</div>
      <HoiPin mo={!!go} ten="gỡ" chay={goMay} loiKhac={(e) => baoLoiTu('gỡ Face ID / vân tay', e)} dong={() => setGo(null)} tieuDe={go && <>
        Gỡ Face ID / vân tay trên {go.ten_may}?
        <div style={{ fontWeight: 400, fontSize: 14, color: '#475569', marginTop: 6 }}>Khách sẽ không vào App bằng Face ID / vân tay trên máy này nữa. App đăng xuất ở mọi máy của khách, khách đăng nhập lại bằng mật khẩu / mã.</div>
      </>} />
    </div>
  );
}
