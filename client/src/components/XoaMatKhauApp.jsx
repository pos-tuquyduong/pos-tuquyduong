/**
 * MATKHAU-1 (C1) — nút "Xoá mật khẩu App" trong khung chi tiết khách (Customers.jsx), dưới "Mã đăng nhập App".
 * Chỉ hiện khi có quyền xoa_pin_khach (chủ quán / quản lý — máy chủ kiểm quyền thật). Xác nhận MỘT bước; xoá xong mọi máy đang đăng nhập App
 * của khách bị đăng xuất, khách đăng nhập bằng mã rồi đặt mật khẩu mới. Không có "xem mật khẩu" — POS chỉ giữ băm.
 * FACEID-1 (chủ quán 25.12 21:20): khách còn máy đang bật Face ID / vân tay → hỏi luôn có gỡ các máy đó không (gỡ thì cần PIN chủ quán, như nút Gỡ);
 * không gỡ thì máy đó vẫn vào được App. Không máy nào, → hỏi xác nhận như cũ; không đọc được danh sách máy → như cũ + câu báo chưa kiểm được.
 */
import { useRef, useState } from 'react';
import { api } from '../utils/api';
import { baoXong, baoLoiTu } from './thongBaoKho.js';
import HoiPin from './HoiPin';

const CAU = 'Khách sẽ bị đăng xuất khỏi App và phải đăng nhập bằng mã rồi đặt mật khẩu mới.';

export default function XoaMatKhauApp({ sdt, id, khiGo }) {
  const [dangXoa, setDangXoa] = useState(false);
  const [may, setMay] = useState(null);     // tên các máy đang bật → mở ô hỏi "gỡ luôn?"
  const [hoiPin, setHoiPin] = useState(false);
  const dangBay = useRef(false);   // hai cú bấm sát nhau chỉ gửi một lần
  const duong = `/customers/phone/${encodeURIComponent(sdt)}/xoa-mat-khau`;

  const gui = async () => {
    try {
      const r = await api.post(duong, {});
      baoXong(r.da_xoa ? `Đã xoá mật khẩu App của ${sdt}` : `Khách ${sdt} chưa đặt mật khẩu App — không có gì để xoá`);
    } catch (err) { baoLoiTu('xoá mật khẩu App', err); }
  };
  const motLan = async (viec) => {
    if (dangBay.current) return;
    dangBay.current = true; setDangXoa(true);
    try { await viec(); } finally { dangBay.current = false; setDangXoa(false); }
  };
  const xoa = () => motLan(async () => {
    const ds = id ? await api.get(`/customers/${id}/passkey`).then((r) => r.data || [], (e) => { console.error('đọc máy Face ID', e); return null; }) : [];
    if (ds?.length) { setMay(ds.map((m) => m.ten_may)); return; }
    if (window.confirm(`Xoá mật khẩu App của khách ${sdt}?\n${CAU}${ds ? '' : '\n\nChưa kiểm được máy đang bật Face ID / vân tay — khách có thể còn máy vẫn vào được App. Xem lại mục 🔐 của khách sau khi xoá.'}`)) await gui();
  });
  const goHet = async (pin) => {   // PIN sai → ném, ô PIN vẫn mở, chưa xoá gì
    const r = await api.post(duong, { go_may: true, pin });
    baoXong(`${r.da_xoa ? 'Đã xoá mật khẩu App và gỡ' : 'Khách chưa đặt mật khẩu App. Đã gỡ'} ${r.so_may_go} máy Face ID / vân tay của ${sdt}`);
    if (khiGo) khiGo();
  };

  return (
    <>
      <button type="button" className="btn btn-outline" style={{ marginTop: '6px' }} onClick={xoa} disabled={dangXoa}>
        {dangXoa ? 'Đang xoá...' : 'Xoá mật khẩu App'}
      </button>
      {may && !hoiPin && (
        <div className="hoi-pin-nen" role="dialog" aria-modal="true" aria-label="Xoá mật khẩu App">
          <div className="hoi-pin">
            <div style={{ fontWeight: 700, marginBottom: 8 }}>Xoá mật khẩu App của khách {sdt}?</div>
            <div style={{ fontSize: 14, color: '#475569', lineHeight: 1.45 }}>{CAU}</div>
            <div style={{ fontSize: 14, marginTop: 8, lineHeight: 1.45 }}>Khách đang bật Face ID / vân tay trên <b>{may.length} máy</b> ({may.join(', ')}). Không gỡ thì các máy này <b>vẫn vào được App</b> của khách.</div>
            <div style={{ display: 'grid', gap: 8, marginTop: 12 }}>
              <button type="button" className="btn btn-primary" style={{ justifyContent: 'center' }} onClick={() => setHoiPin(true)}>Xoá mật khẩu và gỡ {may.length} máy</button>
              <button type="button" className="btn btn-outline" style={{ justifyContent: 'center' }} onClick={() => { setMay(null); motLan(gui); }}>Chỉ xoá mật khẩu</button>
              <button type="button" className="btn btn-outline" style={{ justifyContent: 'center' }} onClick={() => setMay(null)}>Huỷ</button>
            </div>
          </div>
        </div>
      )}
      <HoiPin mo={hoiPin} ten="xoá mật khẩu và gỡ máy" tieuDe="Xoá mật khẩu App và gỡ máy Face ID / vân tay" chay={goHet}
        loiKhac={(e) => baoLoiTu('xoá mật khẩu và gỡ máy', e)} dong={() => { setHoiPin(false); setMay(null); }} />
    </>
  );
}
