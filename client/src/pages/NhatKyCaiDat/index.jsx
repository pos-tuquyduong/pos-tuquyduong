// NHATKY-CAIDAT-1 — Quản lý › Nhật ký Cài đặt: ai đổi gì, lúc nào, ở màn nào ("Ai · lúc · Màn › Mục: cũ → mới").
// Chủ quán xem; quản lý chỉ khi được bật quyền xem_nhat_ky_cai_dat (máy chủ chặn). Nút Khôi phục CHỈ chủ quán + PIN, chỉ các dòng máy chủ
// đánh dấu khoi_phuc_duoc — máy chủ dựng yêu cầu của CHÍNH cửa cũ, cửa đó kiểm lại hết và ghi thêm một dòng.
import { useEffect, useState } from 'react';
import { ScrollText, RotateCcw } from 'lucide-react';
import { nhatKyCaiDatApi } from '../../utils/api';
import { baoXong, baoLoiTu } from '../../components/thongBaoKho.js';
import NutLui from '../../components/NutLui';
import TieuDeMan from '../../components/TieuDeMan';
import HoiPin from '../../components/HoiPin';
import { useAuth } from '../../contexts/AuthContext';
import { chuDong } from './dong.js';

export default function NhatKyCaiDat() {
  const { user } = useAuth();   // QUYEN-THEM-1: quản lý được trao qt_khoi_phuc gõ PIN duyệt của mình (nút theo cờ khoi_phuc_duoc máy chủ)
  const [loc, setLoc] = useState({ man: '', ai: '', tu: '', den: '' });
  const [kq, setKq] = useState({ data: [], man: [], ai: [], con_nua: false });
  const [dang, setDang] = useState(false);
  const [hoi, setHoi] = useState(null);   // dòng đang chờ PIN để khôi phục

  const tai = async (them = false) => {
    setDang(true);
    try {
      const truoc = them && kq.data.length ? kq.data[kq.data.length - 1].id : '';
      const moi = await nhatKyCaiDatApi.ds({ ...loc, truoc_id: truoc });
      setKq(them ? { ...moi, data: [...kq.data, ...moi.data] } : moi);
    } catch (e) { baoLoiTu('tải nhật ký Cài đặt', e); } finally { setDang(false); }
  };
  useEffect(() => { tai(); }, [loc]);   // eslint-disable-line react-hooks/exhaustive-deps

  const doi = (k) => (e) => setLoc({ ...loc, [k]: e.target.value });
  return (
    <div>
      <header className="page-header"><div className="tieu-de-hang"><NutLui den="/quan-ly" ten="Cài đặt" /><TieuDeMan icon={ScrollText} ten="Nhật ký Cài đặt" phu="Ai đổi gì, lúc nào — giữ 12 tháng" /></div></header>
      <div className="page-content" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxWidth: 900 }}>
        <div className="card" style={{ padding: '0.75rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <select className="input" value={loc.man} onChange={doi('man')} aria-label="Lọc theo màn">
            <option value="">Mọi màn</option>{kq.man.map((m) => <option key={m} value={m}>{m}</option>)}
          </select>
          <select className="input" value={loc.ai} onChange={doi('ai')} aria-label="Lọc theo người">
            <option value="">Mọi người</option>{kq.ai.map((a) => <option key={a} value={a}>{a}</option>)}
          </select>
          <label>Từ <input className="input" type="date" value={loc.tu} onChange={doi('tu')} /></label>
          <label>đến <input className="input" type="date" value={loc.den} onChange={doi('den')} /></label>
        </div>
        <div className="card" style={{ padding: '0.5rem 0.75rem' }}>
          {kq.data.length === 0 && <div style={{ padding: '0.5rem 0' }}>{dang ? 'Đang tải…' : 'Chưa có thay đổi nào.'}</div>}
          {kq.data.map((d) => (
            <div key={d.id} style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', padding: '0.4rem 0', borderBottom: '1px solid var(--vien, #eee)' }}>
              <div style={{ flex: 1, wordBreak: 'break-word' }}>{chuDong(d)}</div>
              {d.khoi_phuc_duoc && <button className="btn btn-outline" onClick={() => setHoi(d)}><RotateCcw className="ic" size="1em" /> Khôi phục</button>}
            </div>
          ))}
          {kq.con_nua && <button className="btn btn-outline" disabled={dang} onClick={() => tai(true)} style={{ marginTop: '0.5rem' }}>Xem thêm</button>}
        </div>
      </div>
      <HoiPin mo={!!hoi} matKhau={user?.role !== 'owner'} ten="khôi phục" tieuDe={hoi ? `Khôi phục "${hoi.ten_muc}" về giá trị cũ?` : ''}
        chay={async (pin) => { await nhatKyCaiDatApi.khoiPhuc(hoi.id, pin); baoXong('Đã khôi phục giá trị cũ'); tai(); }}
        loiKhac={(e) => baoLoiTu('khôi phục', e)} dong={() => setHoi(null)} />
    </div>
  );
}
