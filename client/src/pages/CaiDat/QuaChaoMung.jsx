// VI-QUA-1 — Cài đặt › Điểm & quà › Điểm thưởng: QUÀ CHÀO MỪNG (tiền tặng vào ví một lần khi khách mới thật đăng ký App, có hạn).
// Mặc định trống + tắt. Công tắc khoá tới khi nhập đủ số tiền và số ngày. CHỈ chủ quán sửa (máy chủ chặn lần nữa: 403 CHI_CHU_QUAN,
// bật mà thiếu số → 400 CAI_DAT_KHONG_HOP_LE — server/routes/settings.js). Người khác chỉ xem.
import { useEffect, useState } from 'react';
import { api } from '../../utils/api';
import { useAuth } from '../../contexts/AuthContext';
import { baoXong, baoLoiTu } from '../../components/thongBaoKho.js';

const KHOA = { bat: 'qua_chao_mung_bat', soTien: 'qua_chao_mung_so_tien', soNgay: 'qua_chao_mung_so_ngay' };   // khớp server/utils/quaChaoMung.js KHOA_QUA
const soDuong = (v) => /^\d{1,9}$/.test(String(v ?? '').trim()) && Number(v) >= 1;   // cùng luật máy chủ (soDuong)

export default function QuaChaoMung() {
  const isAdmin = useAuth().hasPermission('qt_qua');   // QUYEN-THEM-1: chủ quán hoặc quản lý được trao "Quà chào mừng…" (máy chủ cùng mã)
  const [f, setF] = useState({ bat: false, soTien: '', soNgay: '' });

  useEffect(() => {
    api.get('/settings').then((r) => {
      const s = r.data || {};
      setF({ bat: String(s[KHOA.bat]) === '1', soTien: String(s[KHOA.soTien] ?? ''), soNgay: String(s[KHOA.soNgay] ?? '') });
    }).catch((e) => baoLoiTu('tải quà chào mừng', e));
  }, []);

  const duSo = soDuong(f.soTien) && soDuong(f.soNgay);
  const bat = f.bat && duSo;   // xoá số khi đang bật → coi như tắt (máy chủ cũng không cho lưu "bật mà trống")

  const luu = async () => {
    try {
      await api.put('/settings', { settings: { [KHOA.soTien]: f.soTien.trim(), [KHOA.soNgay]: f.soNgay.trim(), [KHOA.bat]: bat ? '1' : '0' } });
      setF((x) => ({ ...x, bat }));
      baoXong(bat ? `Đã bật quà chào mừng: ${Number(f.soTien).toLocaleString('vi-VN')}đ, dùng trong ${f.soNgay} ngày` : 'Đã lưu — quà chào mừng đang tắt');
    } catch (e) { baoLoiTu('lưu quà chào mừng', e); }
  };

  const o = { padding: '0.4rem', border: '1px solid var(--vien)', borderRadius: 6, width: 120, textAlign: 'right' };
  return (
    <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--vien)' }}>
      <div className="card-title" style={{ marginBottom: '0.5rem' }}>Quà chào mừng</div>
      <p style={{ color: 'var(--phu)', fontSize: 13, margin: '0 0 0.5rem' }}>
        Tiền tặng vào ví một lần cho khách MỚI đăng ký App. Trừ trước khi trả đơn; không mua gói, thẻ, nạp; không tích điểm; không đổi ra tiền; hết hạn thì mất.
      </p>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
        <label htmlFor="qua-so-tien">Số tiền (đ):</label>
        <input id="qua-so-tien" type="number" min="1" step="1000" value={f.soTien} disabled={!isAdmin} style={o}
          onChange={(e) => setF((x) => ({ ...x, soTien: e.target.value }))} />
        <label htmlFor="qua-so-ngay">Dùng trong (ngày):</label>
        <input id="qua-so-ngay" type="number" min="1" value={f.soNgay} disabled={!isAdmin} style={{ ...o, width: 80 }}
          onChange={(e) => setF((x) => ({ ...x, soNgay: e.target.value }))} />
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, cursor: isAdmin && duSo ? 'pointer' : 'default' }}>
          <input type="checkbox" checked={bat} disabled={!isAdmin || !duSo} onChange={(e) => setF((x) => ({ ...x, bat: e.target.checked }))} />
          <span>{bat ? 'Đang bật' : 'Đang tắt'}</span>
        </label>
        {isAdmin && <button className="btn btn-outline" onClick={luu}>Lưu</button>}
      </div>
      <p style={{ color: 'var(--phu)', fontSize: 13, margin: '0.5rem 0 0' }}>
        {!duSo ? 'Nhập đủ số tiền và số ngày thì mới bật được. ' : ''}{''}
      </p>
    </div>
  );
}
