// TIEN-THUA-2 — Cài đặt › Mã bill: "Không đủ tiền trả lại" (chủ quán Q5 24.12). Quầy không đủ tiền trả lại → khách đồng ý để lại tối đa TRẦN đồng: khách có tài
// khoản vào ví ngay; khách lẻ nhận (cả tiền lẫn điểm) bằng mã in trên bill trong N ngày, quá hạn thành của quán. CHỈ chủ quán sửa (máy chủ chặn lần nữa:
// 403 CHI_CHU_QUAN, ngoài khoảng → 400 CAI_DAT_KHONG_HOP_LE — server/routes/settings.js). Đổi số chỉ áp đơn MỚI (hạn ghi theo đơn lúc bán). Người khác chỉ xem.
import { useEffect, useState } from 'react';
import { api } from '../../utils/api';
import { useAuth } from '../../contexts/AuthContext';
import { baoXong, baoLoiTu } from '../../components/thongBaoKho.js';

// khớp server/utils/tienThoi.js (KHOA_TRAN, KHOA_HAN, MAC_DINH, KHOANG) — máy chủ là nơi kiểm thật
export const KHOA_TIEN_THOI = { tran: 'tien_thoi_tran', hanNgay: 'tien_thoi_han_ngay' };
export const KHOANG_TIEN_THOI = { tran: [1000, 200000], hanNgay: [1, 30] };
const MAC_DINH = { tran: '50000', hanNgay: '7' };
const trong = (v, [a, b]) => /^\d+$/.test(String(v ?? '').trim()) && Number(v) >= a && Number(v) <= b;
/** Thân gửi máy chủ — hàm thuần để bài thử so TÊN KHOÁ với máy chủ. */
export const thanLuu = (f) => ({ settings: { [KHOA_TIEN_THOI.tran]: String(f.tran).trim(), [KHOA_TIEN_THOI.hanNgay]: String(f.hanNgay).trim() } });

export default function TienThoi() {
  const { user } = useAuth();
  const laChu = user?.role === 'owner';
  const [f, setF] = useState({ tran: '', hanNgay: '' });

  useEffect(() => {
    api.get('/settings').then((r) => {
      const s = r.data || {};
      setF({ tran: String(s[KHOA_TIEN_THOI.tran] ?? MAC_DINH.tran), hanNgay: String(s[KHOA_TIEN_THOI.hanNgay] ?? MAC_DINH.hanNgay) });
    }).catch((e) => baoLoiTu('tải cài đặt tiền trả lại', e));
  }, []);

  const hopLe = trong(f.tran, KHOANG_TIEN_THOI.tran) && trong(f.hanNgay, KHOANG_TIEN_THOI.hanNgay);
  const luu = async () => {
    try {
      await api.put('/settings', thanLuu(f));
      baoXong(`Đã lưu: giữ tối đa ${Number(f.tran).toLocaleString('vi-VN')}đ, khách lẻ nhận trong ${f.hanNgay} ngày (áp cho đơn mới)`);
    } catch (e) { baoLoiTu('lưu cài đặt tiền trả lại', e); }
  };
  const [a, b] = KHOANG_TIEN_THOI.tran, [c, d] = KHOANG_TIEN_THOI.hanNgay;
  const o = { padding: '0.4rem', border: '1px solid var(--vien)', borderRadius: 6, width: 110 };

  return (
    <div className="card mb-1">
      <div className="card-title" style={{ marginBottom: '0.5rem' }}>Không đủ tiền trả lại</div>
      <p style={{ color: 'var(--phu)', fontSize: 13, margin: '0 0 0.5rem' }}>
        Quầy không đủ tiền trả lại, khách đồng ý để lại: khách có tài khoản → vào ví ngay; khách lẻ → nhập mã bill trong App để nhận (cả tiền và điểm), quá hạn thành của quán.
      </p>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 6 }}>
        <label htmlFor="tt-tran">Giữ tối đa mỗi đơn (đ, {a.toLocaleString('vi-VN')}–{b.toLocaleString('vi-VN')}):</label>
        <input id="tt-tran" type="number" min={a} max={b} step="1000" value={f.tran} onChange={(e) => setF((x) => ({ ...x, tran: e.target.value }))} style={o} disabled={!laChu} />
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <label htmlFor="tt-han">Khách lẻ nhận trong (ngày, {c}–{d}):</label>
        <input id="tt-han" type="number" min={c} max={d} step="1" value={f.hanNgay} onChange={(e) => setF((x) => ({ ...x, hanNgay: e.target.value }))} style={o} disabled={!laChu} />
        {laChu && <button className="btn btn-outline" onClick={luu} disabled={!hopLe}>Lưu</button>}
      </div>
      <p style={{ color: 'var(--phu)', fontSize: 13, margin: '0.5rem 0 0' }}>
        Đổi số chỉ áp cho đơn mới — bill đã in giữ hạn cũ.{laChu ? (hopLe ? '' : ' Số chưa đúng khoảng cho phép.') : ' Chỉ chủ quán sửa được.'}
      </p>
    </div>
  );
}
