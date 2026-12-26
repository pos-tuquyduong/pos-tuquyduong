/**
 * OTP-QUAY-2 (chủ quán duyệt 24.12) — thẻ Cài đặt › App khách hàng: giới hạn cấp mã đăng nhập App ở quầy mỗi ngày (chỉ chủ quán; máy chủ chỉ cho
 * chủ quán GHI khoá ma_quay_* và đọc GET /kh/gioi-han-ma — giá trị không nhạy cảm, GET /settings chung vẫn trả như mọi khoá). Số đang áp đọc từ máy chủ (mặc định 30 / 5 nằm ở server/utils/capMaQuay.js — màn không viết cứng).
 */
import { useEffect, useState } from 'react';
import { api } from '../utils/api';
import { baoXong, baoLoiTu } from './thongBaoKho.js';

const chiSo = (v) => String(v).replace(/\D/g, '').slice(0, 3);

export default function GioiHanMaQuay() {
  const [so, setSo] = useState(null);   // { nguoi_ngay, sdt_ngay } — chuỗi khi đang gõ
  const [dang, setDang] = useState(false);
  useEffect(() => {
    api.get('/kh/gioi-han-ma').then((r) => setSo({ nguoi_ngay: String(r.nguoi_ngay), sdt_ngay: String(r.sdt_ngay) }))
      .catch((e) => baoLoiTu('tải giới hạn cấp mã', e));
  }, []);
  if (!so) return null;
  const luu = async () => {
    setDang(true);
    try {
      await api.put('/settings', { settings: { ma_quay_nguoi_ngay: so.nguoi_ngay, ma_quay_sdt_ngay: so.sdt_ngay } });
      baoXong('Đã lưu giới hạn cấp mã đăng nhập App');
    } catch (e) { baoLoiTu('lưu giới hạn cấp mã', e); } finally { setDang(false); }
  };
  const o = (khoa, nhan) => (
    <label style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 6 }}>
      <input className="input" type="text" inputMode="numeric" style={{ width: 80 }} aria-label={nhan} value={so[khoa]}
        onChange={(e) => setSo((s) => ({ ...s, [khoa]: chiSo(e.target.value) }))} />
      <span>{nhan}</span>
    </label>
  );
  return (
    <div style={{ marginBottom: '1rem', paddingBottom: '1rem', borderBottom: '1px solid #e2e8f0' }}>
      <b>Giới hạn cấp mã đăng nhập App ở quầy (mỗi ngày)</b>
      <div style={{ fontSize: '0.85rem', color: 'var(--phu)', marginTop: 2 }}>
        Vượt giới hạn thì nhân viên bấm "Xin cấp thêm" và chọn bạn hoặc một quản lý có quyền "Cấp mã App" (★ Quyền thêm) — người đó duyệt ở Việc › Cần duyệt.
        Chủ quán cấp không bị giới hạn.
      </div>
      {o('nguoi_ngay', 'mã / một người cấp')}
      {o('sdt_ngay', 'mã / một số điện thoại')}
      <button type="button" className="btn btn-primary" style={{ marginTop: 8 }} disabled={dang} onClick={luu}>{dang ? 'Đang lưu…' : 'Lưu giới hạn'}</button>
    </div>
  );
}
