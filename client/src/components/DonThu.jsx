/**
 * DON-THU-2 — "Đánh dấu đơn thử" ở chi tiết đơn (mục 📦 Đơn). Màn chỉ hiển thị + gửi; máy chủ kiểm lại mọi điều (chủ quán, PIN, trạng thái, tiền qua cổng).
 * - NutDonThu: chỉ CHỦ QUÁN, đơn completed, không phải đơn nạp → nút; bấm → ô PIN chủ quán (HoiPin) kèm lời báo trước; PIN đúng → ordersApi.danhDauThu → xong(kq).
 * - NhanDonThu: đơn thử → nhãn "Đơn thử" + ai đánh dấu, lúc nào (cancelled_by / cancelled_at — đơn thử là đơn huỷ mã 'don_thu').
 * - DongPhiGiaoThu: Đối soát — dòng riêng "Phí giao đơn thử" (giao.don_thu của máy chủ: phí Ahamove đã chạy + phí huỷ — tiền thật đã chi).
 * - DongDonThuKet: Đối soát — dòng "Đơn thử (tạo trong kỳ)" (huy_don.don_thu của máy chủ: số đơn + tiền mặt / CK ghi trên đơn).
 */
import { useState } from 'react';
import { ordersApi } from '../utils/api';
import HoiPin from './HoiPin';
import { hienNgayGio } from '../utils/ngayVN';
import { laDonThu, hienNutDonThu } from './viTuDonThu.js';

export { laDonThu };

export function NutDonThu({ don, vaiTro, laNap, xong, loiKhac }) {
  const [hoi, setHoi] = useState(false);
  if (!hienNutDonThu(don, vaiTro, laNap)) return null;
  return (
    <>
      <button type="button" onClick={() => setHoi(true)} style={{
        flex: 1, minWidth: '120px', padding: '0.75rem', background: 'var(--kem)', color: 'var(--phu)', border: '1px solid var(--vien)',
        borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold',
      }}>
        🧪 Đánh dấu đơn thử
      </button>
      <HoiPin mo={hoi} ten="đánh dấu đơn thử" dong={() => setHoi(false)} loiKhac={loiKhac}
        tieuDe={<>
          Đánh dấu đơn {don.code} là ĐƠN THỬ — gõ PIN chủ quán
          <div style={{ fontWeight: 400, fontSize: '0.85rem', color: 'var(--phu)', marginTop: 6 }}>
            Đơn không tính doanh thu, Đối soát; ví / điểm / voucher / gói trả lại, hàng về kho. Tiền mặt / chuyển khoản không trả ai — đơn coi như
            chưa bán. Khách thật đã trả tiền thật thì dùng Huỷ đơn. Không hoàn tác.
          </div>
        </>}
        chay={async (pin) => xong(await ordersApi.danhDauThu(don.id, pin))} />
    </>
  );
}

export function DongPhiGiaoThu({ giao }) {
  if (!(giao?.don_thu?.so_don > 0)) return null;
  return <div>Phí giao đơn thử · {giao.don_thu.so_don} đơn: {(Number(giao.don_thu.phi) || 0).toLocaleString('vi-VN')}đ (tiền thật đã trả Ahamove — đã nằm trong phí Ahamove thật / phí huỷ ở trên)</div>;
}

const tien = (n) => (Number(n) || 0).toLocaleString('vi-VN') + 'đ';

/** Đối soát (LUAT §5): đơn thử TẠO trong kỳ — tiền mặt / CK GHI TRÊN ĐƠN (gồm thu nợ); két bỏ phần bán theo ngày tạo, phần thu nợ theo ngày thu. */
export function DongDonThuKet({ huy }) {
  const t = huy?.don_thu;
  if (!(t?.so_don > 0)) return null;
  return (
    <div className="card mb-1">
      🧪 Đơn thử (tạo trong kỳ) · {t.so_don} đơn: tiền mặt <b>{tien(t.tien_mat)}</b> · chuyển khoản <b>{tien(t.chuyen_khoan)}</b> ghi trên đơn — coi như chưa
      bán, không tính vào két / sổ chuyển khoản ở trên (phần thu nợ bỏ theo ngày thu; đánh dấu đơn ngày cũ thì két ngày đó tính lại)
    </div>
  );
}

export function NhanDonThu({ don }) {
  if (!laDonThu(don)) return null;
  return (
    <div>
      <span style={{ background: 'var(--kem)', color: 'var(--phu)', border: '1px solid var(--vien)', padding: '2px 8px', borderRadius: '4px', fontSize: '0.8rem' }}>
        🧪 Đơn thử
      </span>
      <div style={{ fontSize: '0.75rem', color: 'var(--phu)', marginTop: 2 }}>Đánh dấu bởi {don.cancelled_by || '?'} lúc {hienNgayGio(don.cancelled_at)}</div>
    </div>
  );
}
