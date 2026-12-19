/**
 * MANKHACH-2c · Bàn phím PIN trên màn khách. Phím CỐ ĐỊNH 1–9, 0 (Q1); chấm thay chữ số; "Xác nhận" khi đủ 4 số, không tự gửi (Q4);
 * bước mẹ chỉ ghi "tài khoản mẹ", không tên (Q3). PIN chỉ nằm trong state tới khi gửi — không lưu máy, không ghi log.
 * Máy chủ giữ PIN một lần cho quầy lấy; kiểm PIN vẫn ở máy chủ khi quầy tạo phiên. `p` = thu.nhap_pin { ma_luot, buoc, lai, da_gui }.
 */
import { useState } from 'react';
import { DO_DAI_PIN, nhapPhim } from '../BanHang/tinh';

const PHIM = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];

export default function BanPhimPin({ p, onGui }) {
  const [pin, setPin] = useState('');
  const [dang, setDang] = useState(false);
  if (p.da_gui) return <div className="mk-giua"><div className="mk-to">Đang kiểm tra PIN…</div></div>;

  const gui = async (than) => {
    if (dang) return;
    setDang(true);
    await onGui({ ma_luot: p.ma_luot, ...than });
    setPin(''); setDang(false);
  };
  return (
    <div className="mk-giua mk-pin">
      <div className="mk-to">{p.buoc === 'me' ? 'Mời nhập PIN tài khoản mẹ' : 'Mời quý khách nhập PIN'}</div>
      {p.lai && <div className="mk-vua mk-pin-loi">PIN chưa đúng — mời nhập lại</div>}
      <div className="mk-pin-cham" aria-label="PIN">{'●'.repeat(pin.length) || ' '}</div>
      <div className="mk-pin-phim">
        {PHIM.map((k) => <button key={k} disabled={dang} onClick={() => setPin((c) => nhapPhim(c, k))}>{k}</button>)}
        <button disabled={dang} onClick={() => setPin((c) => nhapPhim(c, '⌫'))}>Xoá</button>
      </div>
      <div className="mk-pin-nut">
        <button className="mk-pin-phu" disabled={dang} onClick={() => gui({ huy: true })}>Huỷ</button>
        <button className="mk-pin-xanh" disabled={dang || pin.length !== DO_DAI_PIN} onClick={() => gui({ pin })}>Xác nhận</button>
      </div>
    </div>
  );
}
