// DON-GOP-1 — phần của màn "Đơn App" cũ còn giữ ở mục "📦 Đơn": công tắc "Máy ở quán" (lưu riêng máy này, mặc định tắt) + "Thử chuông"
// + báo tiền App vào ví khách (CK-NOIDUNG-1 / KHO-3a B3c: đơn App lỗi / huỷ / hết hạn → tiền về ví thay vì tạo đơn; không có nút, chỉ báo cho quầy).
// Danh sách đơn App thật nằm ở DanhSachDon — ở đây chỉ đọc các dòng 'vao_vi' của /kh/don-app (tải lại mỗi 15 giây, như khi còn màn riêng).
import { useState, useEffect } from 'react';
import { Ban, Wallet } from 'lucide-react';
import { api } from '../../utils/api';
import { baoLoiTu } from '../../components/thongBaoKho.js';
import { mayOQuan, datMayOQuan, keuViec } from '../../components/DonAppNoi';

const tien = (n) => Number(n || 0).toLocaleString('vi-VN') + 'đ';

export default function ThanhDonApp() {
  const [may, setMay] = useState(mayOQuan());
  const [vaoVi, setVaoVi] = useState([]);
  useEffect(() => {
    let con = true;
    const tai = () => api.get('/kh/don-app').then((r) => { if (con) setVaoVi((r.data || []).filter((d) => d.tien_trinh === 'vao_vi')); }).catch(() => {});   // CHỦ Ý nuốt lỗi: chỉ là thông báo phụ, danh sách đơn không phụ thuộc
    tai();
    const h = setInterval(tai, 15000);
    return () => { con = false; clearInterval(h); };
  }, []);
  const doiMay = (bat) => { datMayOQuan(bat); setMay(bat); };
  const thuChuong = async () => {
    try { await keuViec('don_app', { thu: true }); }   // AM-THANH-1: kêu đúng tiếng đã gán cho "Đơn App mới", kể cả khi đang tắt
    catch (e) { baoLoiTu('thử chuông', e); }
  };
  return (
    <>
      <div className="dg-may">
        <label><input type="checkbox" checked={may} onChange={(e) => doiMay(e.target.checked)} /> Máy ở quán (máy này kêu chuông khi có đơn App mới)</label>
        <button className="btn btn-outline" onClick={thuChuong}>Thử chuông</button>
      </div>
      {vaoVi.map((d) => {
        const het = /(?:HET_HANG|THIEU_NGUYEN_LIEU|CHUA_CO_CONG_THUC): ([^)]+)\)/.exec(d.ly_do || '');   // KHO-3a B3c: hoàn vì HẾT HÀNG → đỏ, nêu món
        return (
          <div key={d.id} className={`dg-vi${het ? ' het' : ''}`}>
            <strong>{het ? <Ban className="ic" size="1em" /> : <Wallet className="ic" size="1em" />} {d.so_hd || d.ma}</strong> · {d.ten_khach}
            {het ? ` · hết ${het[1]} — đã hoàn ${tien(d.so_tien)} vào ví khách` : ` · ${tien(d.so_tien)} vào ví khách`}
            <small> · {(d.gio || '').slice(11, 16)}</small>
            <div>{String(d.ly_do || '').replace(/\b(0\d{2})\d{4}(\d{3})\b/g, '$1****$2')}</div>
          </div>
        );
      })}
    </>
  );
}
