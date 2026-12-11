/**
 * THONG-TIN-MON-1 · NHAN-RO-1 — khối gập "Mô tả hiển thị trên web" (trước là "Thông tin cho khách") của trang món (Kho › Thiết lập › Món & công thức › <món>), ngay dưới thẻ "Thông tin bán".
 * MỘT chỗ sửa mọi thông tin món cho khách (trang Giá bán không còn form). Mở khối mới đọc máy chủ (GET /products/:id/thong-tin — cả món tắt bán);
 * form + nút Lưu riêng của khối (FormThongTinMon), không đi chung thanh Lưu của món. Không quyền sua_mon_gia → chỉ xem. Món chưa lưu → báo lưu trước.
 */
import { useState } from 'react';
import { productsApi } from '../../utils/api';
import { baoLoiTu } from '../../components/thongBaoKho.js';
import { FormThongTinMon } from '../../components/ThongTinMon';
import HopHoi from './HopHoi';
import { hoiBo } from '../../utils/chuaLuu';

const DONG_NHO = 'Khách xem ở trang món trên web / App Tứ Quý Đường (tuquyduong.com).';   // NHAN-RO-1: nói rõ chữ hiện ở đâu

export default function ThongTinKhach({ sp, duocSua }) {
  const [mo, setMo] = useState(false);
  const [mon, setMon] = useState(null);   // dữ liệu máy chủ — chưa đọc được thì KHÔNG vẽ form (lưu form rỗng sẽ xoá thông tin thật)
  const [dang, setDang] = useState(false);
  const [coDoi, setCoDoi] = useState(false);   // QUAN-TT-1: form báo còn thay đổi chưa lưu → thu gọn phải hỏi
  const [hoi, setHoi] = useState(null);
  const moKhoi = async () => {
    if (mo) { if (coDoi) setHoi(hoiBo(() => { setCoDoi(false); setMo(false); })); else setMo(false); return; }
    setMo(true);
    if (mon || dang) return;
    setDang(true);
    try { setMon(await productsApi.thongTin(sp.id)); } catch (e) { setMo(false); baoLoiTu('tải mô tả hiển thị trên web', e); } finally { setDang(false); }
  };
  return (
    <div className="card" style={{ padding: '1rem', marginBottom: '0.75rem' }}>
      {!sp ? <>
        <h3 className="card-title">Mô tả hiển thị trên web</h3>
        <div className="kho-nho">{DONG_NHO}</div>
        <div className="kho-nho">Lưu món trước — rồi mở lại món để nhập mô tả hiển thị trên web.</div>
      </> : <>
        <button type="button" className="btn btn-outline" style={{ width: '100%', justifyContent: 'space-between' }} aria-expanded={mo} onClick={moKhoi}>
          Mô tả hiển thị trên web {mo ? '▾' : '▸'}
        </button>
        <div className="kho-nho" style={{ marginTop: 4 }}>{DONG_NHO}</div>
        {mo && dang && <p className="kho-nho">Đang tải…</p>}
        {mo && mon && <FormThongTinMon mon={mon} chiXem={!duocSua} onDoi={setCoDoi} onXong={(tt) => setMon({ ...mon, ...tt })} />}
        <HopHoi hoi={hoi} onO={() => setHoi(null)} />
      </>}
    </div>
  );
}
