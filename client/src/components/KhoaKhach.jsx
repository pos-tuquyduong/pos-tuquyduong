// KHOA-KH-1 — trang Khách hàng › Thêm…: chủ quán khoá / đình chỉ / mở / xoá tài khoản khách. CHỈ hiện với chủ quán (máy chủ chặn người khác
// 403 CHI_CHU_QUAN — màn chỉ để gọn). Mọi thao tác cần lý do (≤ 200 ký tự) + PIN chủ quán; xoá còn gõ XOA và xem trước số tiền / điểm / gói sẽ mất.
// Máy chủ kiểm hết (khoa_khach/duong.js) — màn chỉ gửi yêu cầu, không tự tính gì.
import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../utils/api';
import { ngayVN, hienNgayGio, congNgay } from '../utils/ngayVN';
import { dinhDangTien, dinhDangSo } from '../utils/hoaDon';
import { baoXong, baoLoiTu } from './thongBaoKho.js';

const VIEC = { khoa: '🔒 Khoá', mo: '🔓 Mở', xoa: '🗑 Xoá' };
const CHAN = { TK_GIA_DINH: 'Khách đang trong nhóm gia đình — gỡ người thân ra trước.', CON_DON_DANG_LAM: 'Khách còn đơn đang làm — xong đơn rồi mới xoá.' };
const TRONG = { lyDo: '', den: '', pin: '', xacNhan: '' };
// máy chủ lưu `den` = 'YYYY-MM-DDT00:00:00' của ngày SAU ngày cuối bị khoá (khoa_khach/tinh.js chuanHan) → hiện ngày cuối = lùi 1 ngày lịch (chỉ
// utils/ngayVN.js đụng Date — luật GIO-VN-1)
const ngayHet = (den) => congNgay(String(den).slice(0, 10), -1).split('-').reverse().join('/');

export default function KhoaKhach({ id, onDoi }) {
  let laChu = false;
  try { const { user } = useAuth(); laChu = user?.role === 'owner'; } catch { /* dựng ngoài AuthProvider → ẩn */ }
  const [tt, setTt] = useState(null);       // câu trả lời GET /khoa-khach/:id
  const [mo, setMo] = useState(null);       // 'khoa' | 'mo' | 'xoa' | null
  const [o, setO] = useState(TRONG);
  const [dangGui, setDangGui] = useState(false);

  const tai = async () => {
    try { setTt(await api.get(`/khoa-khach/${id}`)); } catch (e) { setTt(null); baoLoiTu('tải trạng thái tài khoản', e); }
  };
  useEffect(() => { setTt(null); setMo(null); setO(TRONG); if (laChu && id) tai(); }, [id, laChu]);   // eslint-disable-line react-hooks/exhaustive-deps -- chỉ theo khách

  if (!laChu || !id) return null;
  const doi = (k) => (e) => setO((x) => ({ ...x, [k]: k === 'pin' ? e.target.value.replace(/\D/g, '') : e.target.value }));
  const bat = (viec) => { setMo((m) => (m === viec ? null : viec)); setO(TRONG); };

  const gui = async () => {
    setDangGui(true);
    try {
      if (mo === 'khoa') {
        const r = await api.post(`/khoa-khach/${id}/khoa`, { ly_do: o.lyDo, den_ngay: o.den || null, pin: o.pin });
        baoXong(r.den ? `Đã đình chỉ tài khoản tới hết ngày ${o.den.split('-').reverse().join('/')}` : 'Đã khoá tài khoản');
      } else if (mo === 'mo') {
        await api.post(`/khoa-khach/${id}/mo`, { ly_do: o.lyDo || undefined, pin: o.pin });
        baoXong('Đã mở khoá tài khoản — khách đăng nhập lại App');
      } else {
        await api.post(`/khoa-khach/${id}/xoa`, { xac_nhan: o.xacNhan, ly_do: o.lyDo, pin: o.pin });
        baoXong('Đã xoá tài khoản khách');
      }
      const xoaXong = mo === 'xoa';
      setMo(null); setO(TRONG);
      if (!xoaXong) await tai();
      onDoi?.(xoaXong);   // true = đã xoá: trang Khách hàng đóng khung chi tiết (tên / SĐT cũ đã ẩn danh)
    } catch (e) {
      baoLoiTu(mo === 'khoa' ? 'khoá tài khoản' : mo === 'mo' ? 'mở khoá' : 'xoá tài khoản', e);
    } finally { setDangGui(false); }
  };

  const khung = { marginTop: '0.75rem', paddingTop: '0.75rem', borderTop: '1px dashed #e2e8f0', fontSize: '0.85rem' };
  const dong = { display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', marginTop: 6 };
  if (!tt) return <div style={khung}><div style={{ fontWeight: 600 }}>Tài khoản (chỉ chủ quán)</div><div style={{ color: '#94a3b8' }}>Đang tải…</div></div>;

  const x = tt.truoc_khi_xoa || {};
  const chan = CHAN[x.chan];
  const thieu = !o.lyDo.trim() && mo !== 'mo' ? 'Cần lý do' : o.pin.length < 4 ? 'Cần PIN chủ quán' : mo === 'xoa' && o.xacNhan !== 'XOA' ? 'Gõ XOA để xác nhận' : '';
  const mat = [
    x.so_du_vi > 0 && `Tiền trong tài khoản: ${dinhDangTien(x.so_du_vi)}`,
    x.qua_chao_mung?.so_tien > 0 && `Quà chào mừng: ${dinhDangTien(x.qua_chao_mung.so_tien)}`,
    x.diem > 0 && `Điểm: ${dinhDangSo(x.diem)}`,
    x.voucher_chua_dung > 0 && `Voucher chưa dùng: ${x.voucher_chua_dung}`,
    x.the && `Thẻ ${x.the.hang_ten}${x.the.het_han ? ` (hạn ${String(x.the.het_han).slice(0, 10).split('-').reverse().join('/')})` : ''}`,
    ...(x.goi_tra_truoc_con || []).map((g) => `Gói ${g.ten}: còn ${g.con_lai}`),
    x.qua_hien_vat_cho_nhan > 0 && `Quà hiện vật chờ nhận: ${x.qua_hien_vat_cho_nhan}`,
  ].filter(Boolean);

  return (
    <div style={khung}>
      <div style={{ fontWeight: 600 }}>Tài khoản (chỉ chủ quán)</div>
      <div style={{ marginTop: 4, padding: '6px 8px', borderRadius: 6, background: tt.khoa ? '#fee2e2' : '#ecfdf5', color: tt.khoa ? '#991b1b' : '#065f46' }}>
        {tt.khoa
          ? <>🔒 <b>Đang khoá</b> {tt.den ? `tới hết ngày ${ngayHet(tt.den)}` : '— tới khi chủ quán mở'}{tt.ly_do && <div>Lý do: {tt.ly_do}</div>}</>
          : <>✓ Đang hoạt động</>}
      </div>

      <div style={dong}>
        {!tt.khoa && <button type="button" className="btn btn-outline" onClick={() => bat('khoa')}>🔒 Khoá / đình chỉ</button>}
        {tt.khoa && <button type="button" className="btn btn-outline" onClick={() => bat('mo')}>🔓 Mở khoá</button>}
        <button type="button" className="btn btn-outline" style={{ color: '#b91c1c' }} onClick={() => bat('xoa')}>🗑 Xoá tài khoản</button>
      </div>

      {mo && (
        <div style={{ marginTop: 8, padding: 8, background: '#fff', border: '1px solid #e2e8f0', borderRadius: 8 }}>
          {mo === 'khoa' && (
            <>
              <div>Khoá xong: khách không đăng nhập / đặt đơn App được; quầy bán như khách lẻ, không trừ ví / không cộng điểm. Tiền, điểm, gói giữ nguyên.</div>
              <label style={{ display: 'block', marginTop: 6 }}>Tự mở sau ngày (để trống = khoá tới khi mở){' '}
                <input className="input" type="date" min={ngayVN()} value={o.den} onChange={doi('den')} aria-label="Đình chỉ tới hết ngày" style={{ width: 'auto' }} />
              </label>
            </>
          )}
          {mo === 'mo' && <div>Mở xong: khách đăng nhập lại App (phiên cũ đã hết khi khoá).</div>}
          {mo === 'xoa' && (
            <>
              {chan ? <div style={{ color: '#b91c1c', fontWeight: 600 }}>⚠️ {chan}</div> : (
                <>
                  <div style={{ fontWeight: 600, color: '#b91c1c' }}>Xoá là KHÔNG lấy lại được. Khách sẽ mất:</div>
                  {mat.length ? <ul style={{ margin: '4px 0 0 18px' }}>{mat.map((m) => <li key={m}>{m}</li>)}</ul> : <div>Không còn tiền / điểm / gói nào.</div>}
                  <div style={{ color: '#64748b', marginTop: 4 }}>Số đơn và sổ tiền cũ giữ nguyên cho Đối soát (không còn tên / SĐT).</div>
                </>
              )}
            </>
          )}
          {!(mo === 'xoa' && chan) && (
            <div style={dong}>
              <input className="input" maxLength={200} value={o.lyDo} onChange={doi('lyDo')} aria-label="Lý do"
                placeholder={mo === 'mo' ? 'Lý do mở (không bắt buộc)' : mo === 'xoa' ? 'Lý do xoá (vd khách nhờ quán xoá)' : 'Lý do khoá'} style={{ flex: '1 1 200px' }} />
              {mo === 'xoa' && <input className="input" value={o.xacNhan} onChange={doi('xacNhan')} aria-label="Gõ XOA" placeholder="Gõ XOA" style={{ width: 100 }} />}
              <input className="input" type="password" inputMode="numeric" maxLength={6} value={o.pin} onChange={doi('pin')} aria-label="PIN chủ quán" placeholder="PIN chủ quán" style={{ width: 120 }} />
              <button type="button" className="btn btn-primary" disabled={dangGui || !!thieu} onClick={gui}
                style={mo === 'xoa' ? { background: '#b91c1c', borderColor: '#b91c1c' } : undefined}>{dangGui ? 'Đang gửi…' : thieu || (mo === 'khoa' ? (o.den ? 'Đình chỉ' : 'Khoá') : mo === 'mo' ? 'Mở khoá' : 'Xoá vĩnh viễn')}</button>
            </div>
          )}
        </div>
      )}

      {tt.lich_su?.length > 0 && (
        <details style={{ marginTop: 8 }}>
          <summary>Nhật ký khoá ({tt.lich_su.length})</summary>
          {tt.lich_su.map((d) => (
            <div key={d.id} style={{ padding: '3px 0', borderBottom: '1px solid #f1f5f9' }}>
              {hienNgayGio(d.luc)} · {VIEC[d.viec] || d.viec} · {d.nguoi}{d.den ? ` · tự mở ${hienNgayGio(d.den)}` : ''} — {d.ly_do}
            </div>
          ))}
        </details>
      )}
    </div>
  );
}
