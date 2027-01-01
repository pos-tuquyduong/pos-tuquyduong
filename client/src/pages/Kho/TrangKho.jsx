/**
 * KHO-GON-3 — trang Kho: bốn nhóm mục kiểu trang Cài đặt, bên phải nói tình trạng (GET /kho/tom-tat), ô tìm ra cả mục lẫn nguyên liệu.
 * Luôn được giữ trên màn (ẩn khi mở mục con) để quay lại còn nguyên chỗ cuộn, chữ đang tìm; `hien` bật lại thì đọc tình trạng mới.
 */
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Warehouse } from 'lucide-react';
import TieuDeMan from '../../components/TieuDeMan';
import NutLui from '../../components/NutLui';
import NhomMuc from '../QuanLy/NhomMuc';
import { api } from '../../utils/api';
import { timTrong, nutDuyNhat } from '../QuanLy/menu';
import { DaiBanKhongKiem } from '../CaiDat/BanKhongKiemKho';
import { luoiKho, duongKho } from './mucKho';
import { boDau, so } from './chung';

const TIM_TOI_DA = 12;   // số nguyên liệu hiện dưới ô tìm — gõ thêm chữ để thu hẹp

export default function TrangKho({ hien, coQuyenKho, soChoDuyet, nhoCho }) {
  const dieuHuong = useNavigate();
  const [chuoi, setChuoi] = useState('');
  const [tt, setTt] = useState({});
  const [nl, setNl] = useState(null);   // nguyên liệu để tìm: chỉ đọc khi bắt đầu gõ
  // Chữ bên phải chỉ để nhìn cho tiện: đọc hỏng thì để trống / giữ số cũ, không báo lỗi che trang
  useEffect(() => { if (hien) api.get('/kho/tom-tat').then((r) => setTt(r.data || {})).catch((e) => console.warn('Chưa đọc được tình trạng kho:', e.message)); }, [hien]);
  const tim = boDau(chuoi.trim());
  const canNL = hien && !!tim;
  useEffect(() => { if (canNL) api.get('/kho/ton').then((r) => setNl(r.nguyen_lieu)).catch((e) => console.warn('Chưa đọc được nguyên liệu để tìm:', e.message)); }, [canNL]);

  const nhom = timTrong(luoiKho(coQuyenKho), chuoi);
  const thay = tim ? (nl || []).filter((n) => boDau(n.ten).includes(tim)) : [];
  const nhomNL = { ten: 'Nguyên liệu', icon: 'Leaf', mau: 'luc', nut: thay.slice(0, TIM_TOI_DA).map((n) => ({ ten: n.ten, icon: 'Leaf', to: duongKho({ the: n.id, ten: n.ten }),
    phu: { chu: `${so(n.ton_hien)} ${n.don_vi_hien || n.don_vi_luu}`, xau: n.am || n.duoi_toi_thieu } })) };
  const tatCa = [...nhom, nhomNL];
  const enter = (e) => {
    const nut = e.key === 'Enter' && nutDuyNhat(tatCa);
    if (nut) { nhoCho(); dieuHuong(nut.to); }
  };
  const ttDu = { ...tt, phieu: soChoDuyet > 0 ? { chu: `${soChoDuyet} chờ duyệt`, xau: true } : undefined };
  const the = (ds) => ds.map((g) => <NhomMuc key={g.ten} g={g} tt={ttDu} truocKhiDi={nhoCho} />);
  const phai = nhom.filter((g) => g.phai), trai = nhom.filter((g) => !g.phai);
  return (
    <div style={{ display: hien ? undefined : 'none' }}>
      <header className="page-header" style={{ flexWrap: 'wrap', gap: '0.5rem' }}>
        <div className="tieu-de-hang"><NutLui den="/" ten="màn trước" veTruoc chiDienThoai /><TieuDeMan icon={Warehouse} ten="Kho" /></div>
        <input type="search" className="input" style={{ maxWidth: 360, flex: '1 1 220px' }} value={chuoi} onChange={(e) => setChuoi(e.target.value)}
          onKeyDown={enter} placeholder="Tìm nhanh: cà rốt, nhận hàng…" aria-label="Tìm nhanh một mục hoặc một nguyên liệu" />
      </header>
      <div className="page-content">
        <DaiBanKhongKiem />
        {tim && thay.length > 0 && <div style={{ marginBottom: '0.75rem' }}>{the([nhomNL])}
          {thay.length > TIM_TOI_DA && <p className="kho-nho">Còn {thay.length - TIM_TOI_DA} thứ nữa, gõ thêm chữ để thấy.</p>}</div>}
        {tim && !nhom.length && !thay.length && nl && <p className="text-gray">Không có mục hay nguyên liệu nào khớp "{chuoi.trim()}".</p>}
        <div className={`ql-luoi kho-nha${phai.length && trai.length ? '' : ' mot-cot'}`}>
          {trai.length > 0 && <div>{the(trai)}</div>}
          {phai.length > 0 && <div>{the(phai)}</div>}
        </div>
      </div>
    </div>
  );
}
