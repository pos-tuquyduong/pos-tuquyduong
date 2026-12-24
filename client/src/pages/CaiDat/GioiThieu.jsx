// GIOI-THIEU-1 — Cài đặt › Voucher: GIỚI THIỆU BẠN BÈ qua App. Người được mời nhận voucher khi đăng ký App lần đầu (mẫu "được mời");
// người giới thiệu nhận voucher khi đơn đầu có tiền thật của bạn hoàn tất (mẫu "cảm ơn"), tối đa N lần / tháng. Mặc định tắt.
// CHỈ chủ quán sửa (máy chủ chặn lần nữa: 403 CHI_CHU_QUAN; bật thiếu / sai mẫu, trần sai → 400 CAI_DAT_KHONG_HOP_LE — server/routes/settings.js).
import { useEffect, useState } from 'react';
import { Handshake } from 'lucide-react';
import { api } from '../../utils/api';
import { useAuth } from '../../contexts/AuthContext';
import { baoXong, baoLoiTu } from '../../components/thongBaoKho.js';

const KHOA = { bat: 'gioi_thieu_bat', mauMoi: 'gioi_thieu_mau_moi', mauThuong: 'gioi_thieu_mau_thuong', tran: 'gioi_thieu_tran_thang' };   // khớp server/utils/gioiThieu.js KHOA_GIOI_THIEU

export default function GioiThieu() {
  const isAdmin = useAuth().hasPermission('qt_qua');   // QUYEN-THEM-1: chủ quán hoặc quản lý được trao "Quà chào mừng, giới thiệu bạn…"
  const [ds, setDs] = useState([]);
  const [f, setF] = useState({ bat: false, mauMoi: '', mauThuong: '', tran: '' });

  useEffect(() => {
    Promise.all([api.get('/rewards/mau'), api.get('/settings')]).then(([m, c]) => {
      const s = c.data || {};
      setDs(m.data || []);
      setF({ bat: String(s[KHOA.bat]) === '1', mauMoi: String(s[KHOA.mauMoi] ?? ''), mauThuong: String(s[KHOA.mauThuong] ?? ''), tran: String(s[KHOA.tran] ?? '') });
    }).catch((e) => baoLoiTu('tải cài đặt giới thiệu bạn bè', e));
  }, []);

  const doi = (k) => (e) => setF((x) => ({ ...x, [k]: k === 'bat' ? e.target.checked : e.target.value }));
  const luu = async () => {
    try {
      await api.put('/settings', { settings: { [KHOA.mauMoi]: f.mauMoi, [KHOA.mauThuong]: f.mauThuong, [KHOA.tran]: f.tran.trim(), [KHOA.bat]: f.bat ? '1' : '0' } });
      baoXong(f.bat ? 'Đã bật giới thiệu bạn bè' : 'Đã lưu — giới thiệu bạn bè đang tắt');
    } catch (e) { baoLoiTu('lưu giới thiệu bạn bè', e); }   // máy chủ từ chối → hiện nguyên lời máy chủ
  };

  const O = { padding: '0.4rem', border: '1px solid var(--vien)', borderRadius: 6, minWidth: 220, width: 'auto' };
  const chon = (id, k) => (
    <select id={id} value={f[k]} onChange={doi(k)} disabled={!isAdmin} style={O}>
      <option value="">— Chọn mẫu —</option>
      {ds.filter((m) => m.bat || String(m.id) === f[k]).map((m) => <option key={m.id} value={String(m.id)}>{m.ten} — {m.mo_ta}{m.bat ? '' : ' (đang tắt)'}</option>)}
    </select>
  );
  const dong = { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 8 };
  const mauBat = (k) => ds.some((m) => String(m.id) === f[k] && m.bat);
  const ngung = f.bat && ds.length > 0 && !(mauBat('mauMoi') && mauBat('mauThuong'));   // máy chủ coi như TẮT (gioiThieu.js docCaiDat)
  return (
    <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--vien)' }}>
      <div className="card-title" style={{ marginBottom: '0.5rem' }}><Handshake className="ic" size="1em" /> Giới thiệu bạn bè</div>
      <label style={{ ...dong, cursor: isAdmin ? 'pointer' : 'default' }}>
        <input type="checkbox" checked={f.bat} disabled={!isAdmin} onChange={doi('bat')} />
        <span>Bật giới thiệu bạn bè qua App</span>
      </label>
      {ngung && (
        <p style={{ color: 'var(--do)', fontSize: 13, margin: '0 0 8px' }}>
          Đang KHÔNG chạy: mẫu voucher đã chọn bị tắt hoặc đã xoá — chọn mẫu đang bật rồi Lưu.
        </p>
      )}
      <div style={dong}>
        <label htmlFor="gt-mau-moi">Voucher cho <b>người được mời</b> (nhận khi đăng ký App lần đầu):</label>
        {chon('gt-mau-moi', 'mauMoi')}
      </div>
      <div style={dong}>
        <label htmlFor="gt-mau-thuong">Voucher cho <b>người giới thiệu</b> (nhận khi đơn đầu của bạn hoàn tất):</label>
        {chon('gt-mau-thuong', 'mauThuong')}
      </div>
      <div style={dong}>
        <label htmlFor="gt-tran">Tối đa</label>
        <input id="gt-tran" type="number" min="1" max="999" placeholder="10" value={f.tran} disabled={!isAdmin} onChange={doi('tran')}
          style={{ ...O, minWidth: 0, width: 70, textAlign: 'right' }} />
        <span>lần thưởng / người giới thiệu / tháng</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <p style={{ color: 'var(--phu)', fontSize: 13, margin: 0, flex: 1 }}>
          Mức giảm, hạn dùng do mẫu quyết (sửa ở "Mẫu voucher" phía trên).{''}
        </p>
        {isAdmin && <button className="btn btn-outline" onClick={luu}>Lưu</button>}
      </div>
    </div>
  );
}
