/**
 * VIEC-DUYET-1 A1 — màn "Việc" (/viec). Chủ quán / quản lý: tab Việc (GIAO-VIEC-1: việc được giao + nút +) · Cần duyệt · Việc hôm nay · Cài đặt việc.
 * Nhân viên: chỉ "Việc của tôi" (việc được giao + việc Kho hôm nay). "Việc hôm nay" DÙNG LẠI Kho/ViecHomNay.jsx (KHO-GON-1, không viết lại): nút "Làm" / thẻ nguyên liệu mở màn đó trong Kho
 * (/kho?muc=… · /kho?the=…). `?tab=` mở thẳng một tab (dấu trang cũ /kho?muc=viec chuyển về đây — Kho/index.jsx). Quyền kiểm ở máy chủ.
 */
import { useEffect, useState } from 'react';
import { ClipboardCheck } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import TieuDeMan from '../../components/TieuDeMan';
import NutLui from '../../components/NutLui';   // DT-LUI-1: mục "Việc & duyệt" nằm ở ngăn "Thêm" của điện thoại → màn con có ←
import { useAuth } from '../../contexts/AuthContext';
import { api } from '../../utils/api';
import ViecHomNay from '../Kho/ViecHomNay';
import HopDuyet from './HopDuyet';
import CaiDatViec from './CaiDatViec';
import GiaoViec from './GiaoViec';
import '../Kho/kho.css';

const TAB = [
  { ma: 'giao', ten: 'Việc' },   // GIAO-VIEC-1: việc được giao + nút (+)
  { ma: 'can-duyet', ten: 'Cần duyệt' },
  { ma: 'hom-nay', ten: 'Việc hôm nay' },
  { ma: 'cai-dat', ten: 'Cài đặt việc' },
];
const TU_VIEC = { state: { tu: 'Việc' } };   // KHO-GON-3: nhãn mũi tên ở màn Kho = nơi vừa rời
const HOI_SO_MOI_MS = 30000;   // huy hiệu diễn biến kho chưa xem — cùng nhịp vòng hỏi cũ của Kho (KHO-GON-1)

/** Tab mở được: nhân viên chỉ "hom-nay" (Việc của tôi); chủ / quản lý theo ?tab=, mã lạ → Cần duyệt. Thuần — bài thử gọi thẳng. */
export const tabDau = (muc, quanLy) => (!quanLy ? 'hom-nay' : TAB.some((t) => t.ma === muc) ? muc : 'can-duyet');

export default function Viec() {
  const { user, hasPermission } = useAuth();
  const vaiTro = user?.role;
  const quanLy = vaiTro === 'owner' || vaiTro === 'manager';
  const [timKiem] = useSearchParams();
  const navigate = useNavigate();
  const tab = tabDau(timKiem.get('tab'), quanLy);   // KHO-GON-3: thẻ nằm trên đường dẫn — sang Kho làm xong, bấm ← về đúng thẻ vừa đứng
  const setTab = (ma) => navigate(`/viec?tab=${ma}`, { replace: true });
  const [soMoi, setSoMoi] = useState(0);   // diễn biến kho chưa xem (huy hiệu cũ của tab Việc hôm nay ở Kho)
  useEffect(() => {
    if (!quanLy) return undefined;
    const hoi = () => api.get('/kho/dien-bien/so').then((r) => setSoMoi(r.chua_xem)).catch(() => {});   // lỗi thì giữ số cũ, lần hỏi sau thử lại
    hoi();
    const t = setInterval(hoi, HOI_SO_MOI_MS);
    return () => clearInterval(t);
  }, [quanLy]);
  const moTab = (ma) => navigate(`/kho?muc=${encodeURIComponent(ma)}`, TU_VIEC);
  const moThe = (id, ten) => navigate(`/kho?the=${encodeURIComponent(id)}&ten=${encodeURIComponent(ten || '')}`, TU_VIEC);

  return (
    <div>
      <header className="page-header">
        <div className="tieu-de-hang"><NutLui den="/" ten="màn trước" veTruoc chiDienThoai /><TieuDeMan icon={ClipboardCheck} ten={quanLy ? 'Việc & duyệt' : 'Việc của tôi'} /></div>
      </header>
      <div className="page-content">
        {quanLy && (
          <div className="kho-tabs">
            {TAB.map((t) => (
              <button key={t.ma} className={`kho-tab ${tab === t.ma ? 'on' : ''}`} onClick={() => setTab(t.ma)}>
                {t.ten}{t.ma === 'hom-nay' && soMoi > 0 && <span className="kho-huy-hieu">{soMoi}</span>}
              </button>
            ))}
          </div>
        )}
        {tab === 'giao' && quanLy && <GiaoViec vaiTro={vaiTro} nguoi={user?.username} />}
        {tab === 'can-duyet' && quanLy && <HopDuyet vaiTro={vaiTro} nguoi={user?.username} />}
        {!quanLy && <GiaoViec vaiTro={vaiTro} nguoi={user?.username} />}   {/* GIAO-VIEC-1 G3: Việc của tôi = việc được giao + việc Kho hôm nay bên dưới */}
        {tab === 'hom-nay' && <ViecHomNay vaiTro={vaiTro} moTab={moTab} doiSoMoi={setSoMoi} moThe={moThe} />}
        {tab === 'cai-dat' && quanLy && <CaiDatViec laChu={hasPermission('qt_giao_viec')} pinDuyet={vaiTro !== 'owner'} />}   {/* QUYEN-THEM-1: quản lý được trao sửa + PIN duyệt */}
      </div>
    </div>
  );
}
