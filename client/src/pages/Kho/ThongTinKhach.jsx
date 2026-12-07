/**
 * THONG-TIN-MON-1 — khối gập "Thông tin cho khách (App)" của trang món (Kho › Thiết lập › Món & công thức › <món>), ngay dưới thẻ "Thông tin bán".
 * MỘT chỗ sửa mọi thông tin món cho khách (trang Giá bán không còn form). Mở khối mới đọc máy chủ (GET /products/:id/thong-tin — cả món tắt bán);
 * form + nút Lưu riêng của khối (FormThongTinMon), không đi chung thanh Lưu của món. Không quyền sua_mon_gia → chỉ xem. Món chưa lưu → báo lưu trước.
 */
import { useState } from 'react';
import { productsApi } from '../../utils/api';
import { baoLoiTu } from '../../components/thongBaoKho.js';
import { FormThongTinMon } from '../../components/ThongTinMon';

export default function ThongTinKhach({ sp, duocSua }) {
  const [mo, setMo] = useState(false);
  const [mon, setMon] = useState(null);   // dữ liệu máy chủ — chưa đọc được thì KHÔNG vẽ form (lưu form rỗng sẽ xoá thông tin thật)
  const [dang, setDang] = useState(false);
  const moKhoi = async () => {
    if (mo) { setMo(false); return; }
    setMo(true);
    if (mon || dang) return;
    setDang(true);
    try { setMon(await productsApi.thongTin(sp.id)); } catch (e) { setMo(false); baoLoiTu('tải thông tin cho khách', e); } finally { setDang(false); }
  };
  return (
    <div className="card" style={{ padding: '1rem', marginBottom: '0.75rem' }}>
      {!sp ? <>
        <h3 className="card-title">Thông tin cho khách (App)</h3>
        <div className="kho-nho">Lưu món trước — rồi mở lại món để nhập mô tả, giới thiệu, video cho App.</div>
      </> : <>
        <button type="button" className="btn btn-outline" style={{ width: '100%', justifyContent: 'space-between' }} aria-expanded={mo} onClick={moKhoi}>
          Thông tin cho khách (App) {mo ? '▾' : '▸'}
        </button>
        {mo && dang && <p className="kho-nho">Đang tải…</p>}
        {mo && mon && <FormThongTinMon mon={mon} chiXem={!duocSua} onXong={(tt) => setMon({ ...mon, ...tt })} />}
      </>}
    </div>
  );
}
