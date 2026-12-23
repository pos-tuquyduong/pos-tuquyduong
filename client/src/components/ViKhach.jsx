/**
 * ViKhach — khu "Ví" trong ô chi tiết một khách (GIAO-DIEN-1 C), thay màn Số dư cũ: số dư · Lịch sử ví · Điều chỉnh · Nạp tay (thử).
 * Quyền như cũ: xem số dư = view_customer_balance, Điều chỉnh = adjust_balance + PIN chủ quán (TIEN-KHOA-2, ô HoiPin); "Nạp tay (thử)" CHỈ chủ quán.
 * Máy chủ vẫn là bên kiểm quyền thật (POST /wallets/topup + /adjust). `onDoi` = tải lại danh sách khách sau khi ví đổi.
 * CAN-DUYET-2: người không có quyền / không có PIN → "Gửi duyệt" (Việc › Cần duyệt; chọn người duyệt — QUYEN-THEM-1 luật 12); quản lý khi "Chỉnh ví" cài "Quản lý hoặc chủ quán" → PIN duyệt.
 */
import { useState } from 'react';
import { walletsApi, cauDaGhi } from '../utils/api';
import { useAuth } from '../contexts/AuthContext';
import { hienNgayGio } from '../utils/ngayVN';
import { dinhDangTien } from '../utils/hoaDon';   // LOI-NHO-1 C: số tiền một kiểu "107.750đ" (không theo ngôn ngữ máy)
import { X, Wallet, Scale, ScrollText } from 'lucide-react';
import { baoXong, baoLoiTu } from './thongBaoKho.js';   // BAO-1a
import HoiPin from './HoiPin';
import HopGuiDuyet from './HopGuiDuyet';
import { useCachLam, guiXin, lamBangMatKhau } from './xinDuyet';

const tien = dinhDangTien;
const ngayGio = (d) => (d ? hienNgayGio(d, { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' }) : '-');

function KhungModal({ tieuDe, dong, children, rong }) {
  return (
    <div className="modal-overlay" onClick={dong}>
      <div className="modal" onClick={(e) => e.stopPropagation()} style={rong ? { maxWidth: '600px' } : undefined}>
        <div className="modal-header">
          <div className="modal-title">{tieuDe}</div>
          <button className="btn btn-outline" onClick={dong}><X size={16} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

export default function ViKhach({ khach, onDoi }) {
  const { hasPermission, user } = useAuth();
  const [cua, setCua] = useState(null);   // null | 'nap' | 'chinh' | 'lichsu'
  const [nhap, setNhap] = useState({ amount: '', text: '' });
  const [dang, setDang] = useState(false);
  const [gd, setGd] = useState({ dang: false, ds: [] });
  const [guiDuyet, setGuiDuyet] = useState(false);   // QUYEN-THEM-1 luật 12: hộp chọn MỘT người duyệt trước khi xin
  const [hoiPin, setHoiPin] = useState(false);   // Điều chỉnh: bấm Xác nhận → hỏi PIN chủ quán / PIN duyệt của quản lý (theo tuLam) rồi mới gửi
  const cach = useCachLam('chinh_vi');   // CAN-DUYET-2: 'pin' | 'mat_khau' | 'xin' | null (chưa đọc được)
  const [daGhi, setDaGhi] = useState('');   // CHONG-TRUNG-1 Câu 4: câu VÀNG khi máy chủ trả trùng

  if (!hasPermission('view_customer_balance') || !khach?.phone) return null;
  const tuLam = cach === 'mat_khau' ? 'mat_khau' : hasPermission('adjust_balance') ? 'pin' : null;   // làm thẳng bằng gì; null = chỉ xin được
  const ten = khach.name || khach.phone;
  const mo = (c) => { setCua(c); setNhap({ amount: '', text: '' }); setHoiPin(false); setGuiDuyet(false); setDaGhi(''); };

  const moLichSu = async () => {
    mo('lichsu');
    setGd({ dang: true, ds: [] });
    try { setGd({ dang: false, ds: (await walletsApi.transactions(khach.phone)).transactions || [] }); } catch { setGd({ dang: false, ds: [] }); }
  };
  const xong = async (r, viec, so, cauThem) => {
    if (r.trung) { setDaGhi(await cauDaGhi(khach.phone, cauThem)); onDoi?.(); return; }   // Câu 4 (B): không báo "Đã …", hộp vẫn mở — bấm lần nữa là lệnh MỚI
    baoXong(`${viec} ${tien(so)} cho ${ten}.${r.balance == null ? '' : ` Số dư mới: ${tien(r.balance)}`}`);
    setCua(null);
    onDoi?.();
  };
  // HoiPin: PIN sai / khoá báo ngay dưới ô (ô vẫn mở); lỗi khác ném ra → loiKhac.
  const chinhCoPin = async (pin) => {
    const r = await walletsApi.adjust({ phone: khach.phone, amount: parseInt(nhap.amount), customer_name: khach.name, reason: nhap.text, pin });
    await xong(r, 'Đã điều chỉnh', r.adjusted, 'Nếu cần điều chỉnh THÊM, bấm Xác nhận điều chỉnh lần nữa.');
  };
  const duVi = () => ({ phone: khach.phone, amount: parseInt(nhap.amount), customer_name: khach.name, reason: nhap.text });
  const chinhMatKhau = async (matKhau) => {   // máy chủ không trả số dư ở đường này (kết quả được lưu chống trùng) — onDoi đọc lại
    const so = parseInt(nhap.amount);
    await xong(await lamBangMatKhau('chinh_vi', duVi(), matKhau), 'Đã điều chỉnh', so,
      'Nếu cần điều chỉnh THÊM, bấm Xác nhận điều chỉnh lần nữa.');
  };
  const xinVi = () => setGuiDuyet(true);   // chọn người duyệt (mặc định chủ quán) ở HopGuiDuyet rồi mới gửi — lỗi gửi hiện dưới hộp
  const gui = async (e, nap) => {
    e.preventDefault();
    setDaGhi('');
    if (!nap && !tuLam) { await xinVi(); return; }
    if (!nap) { setHoiPin(true); return; }
    setDang(true);
    try {
      const so = parseInt(nhap.amount);
      await xong(await walletsApi.topup({ phone: khach.phone, amount: so, customer_name: khach.name, notes: nhap.text, payment_method: 'cash' }), 'Đã nạp', so,
        'Nếu khách muốn nạp THÊM, bấm Nạp lần nữa.');
    } catch (err) { baoLoiTu('nạp tiền', err); } finally { setDang(false); }
  };

  const bieuMau = (nap) => (
    <form onSubmit={(e) => gui(e, nap)}>
      <div className="modal-body">
        {daGhi && <div role="status" style={{ border: '1px solid var(--vang)', background: 'var(--vang-nhat)', color: 'var(--vang-dam)', borderRadius: 6, padding: '8px 10px', margin: '0 0 8px' }}>{daGhi}</div>}
        <div className="form-group"><label className="form-label">Khách hàng</label><input className="input" value={`${ten} - ${khach.phone}`} disabled /></div>
        <div className="form-group">
          <label className="form-label">{nap ? 'Số tiền nạp *' : 'Số tiền điều chỉnh *'}</label>
          <input type="number" className="input" value={nhap.amount} onChange={(e) => setNhap({ ...nhap, amount: e.target.value })} required
            placeholder={nap ? '500000' : 'VD: 50000 hoặc -30000'} {...(nap ? { min: '1000', step: '1000' } : {})} />
          <div className="text-sm text-gray mt-1">{nap ? (nhap.amount && `= ${tien(parseInt(nhap.amount || 0))}`) : 'Nhập số dương để tăng, số âm để giảm'}</div>
        </div>
        <div className="form-group">
          <label className="form-label">{nap ? 'Lý do / Ghi chú' : 'Lý do điều chỉnh *'}</label>
          <input className="input" value={nhap.text} onChange={(e) => setNhap({ ...nhap, text: e.target.value })}
            placeholder={nap ? 'VD: Nạp trước 2 tháng' : 'VD: Sửa lỗi nhập sai, bù trừ...'} {...(nap ? {} : { required: true, minLength: 3 })} />
        </div>
      </div>
      <div className="modal-footer">
        <button type="button" className="btn btn-outline" onClick={() => setCua(null)}>Hủy</button>
        {!nap && tuLam && cach === 'xin' && (
          <button type="button" className="btn btn-outline" disabled={dang} onClick={(e) => e.currentTarget.form.reportValidity() && xinVi()}>Gửi duyệt</button>
        )}
        <button type="submit" className={`btn ${nap ? 'btn-success' : 'btn-warning'}`} disabled={dang}>
          {dang ? 'Đang xử lý...' : nap ? 'Xác nhận nạp tiền' : tuLam ? 'Xác nhận điều chỉnh' : 'Gửi duyệt'}
        </button>
      </div>
    </form>
  );

  return (
    <div style={{ marginTop: '0.75rem', paddingTop: '0.75rem', borderTop: '1px dashed var(--vien)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <div style={{ fontWeight: 600 }}><Wallet className="ic" size="1em" /> Ví: <span style={{ color: khach.balance > 0 ? 'var(--luc)' : 'var(--phu)' }}>{tien(khach.balance)}</span></div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <button className="btn btn-outline" style={{ padding: '4px 10px', fontSize: '0.78rem' }} onClick={moLichSu}>Lịch sử ví</button>
          {(hasPermission('adjust_balance') || cach === 'xin' || cach === 'mat_khau') && <button className="btn btn-warning" style={{ padding: '4px 10px', fontSize: '0.78rem' }} onClick={() => mo('chinh')}>Điều chỉnh</button>}
          {user?.role === 'owner' && <button className="btn btn-primary" style={{ padding: '4px 10px', fontSize: '0.78rem' }} onClick={() => mo('nap')}>Nạp tay (thử)</button>}
        </div>
      </div>

      {cua === 'nap' && <KhungModal tieuDe={<><Wallet className="ic" size="1em" /> Nạp tay (thử)</>} dong={() => setCua(null)}>{bieuMau(true)}</KhungModal>}
      {cua === 'chinh' && <KhungModal tieuDe={<><Scale className="ic" size="1em" /> Điều chỉnh số dư</>} dong={() => setCua(null)}>{bieuMau(false)}</KhungModal>}
      <HoiPin mo={hoiPin && cua === 'chinh'} matKhau={tuLam === 'mat_khau'} ten="điều chỉnh số dư"
        tieuDe={tuLam === 'mat_khau' ? 'Điều chỉnh số dư — gõ PIN duyệt của bạn' : 'Điều chỉnh số dư — gõ PIN chủ quán'}
        chay={tuLam === 'mat_khau' ? chinhMatKhau : chinhCoPin} loiKhac={(err) => baoLoiTu('điều chỉnh số dư', err)} dong={() => setHoiPin(false)} />
      {guiDuyet && cua === 'chinh' && <HopGuiDuyet loai="chinh_vi" tieuDe={`Xin điều chỉnh ví ${ten}: ${tien(parseInt(nhap.amount) || 0)}`}
        gui={(n) => guiXin('chinh_vi', { ...duVi(), nguoi_duyet: n }).then(() => setCua(null))} dong={() => setGuiDuyet(false)} />}
      {cua === 'lichsu' && (
        <KhungModal tieuDe={<><ScrollText className="ic" size="1em" /> Lịch sử ví - {ten}</>} dong={() => setCua(null)} rong>
          <div className="modal-body">
            {gd.dang ? <div className="loading">Đang tải...</div> : gd.ds.length === 0 ? <div className="text-gray text-center">Chưa có giao dịch nào</div> : (
              <table className="table">
                <thead><tr><th>Thời gian</th><th>Loại</th><th style={{ textAlign: 'right' }}>Số tiền</th><th style={{ textAlign: 'right' }}>Số dư</th><th>Ghi chú</th></tr></thead>
                <tbody>
                  {gd.ds.map((t) => (
                    <tr key={t.id}>
                      <td className="text-sm">{ngayGio(t.created_at)}</td>
                      <td><span className={`badge ${{ topup: 'badge-success', gift_card: 'badge-success', purchase: 'badge-warning', refund: 'badge-info' }[t.type] || 'badge-gray'}`}>{{ topup: 'Nạp', gift_card: 'Gift card', purchase: 'Mua', refund: 'Hoàn' }[t.type] || t.type}</span></td>
                      <td style={{ textAlign: 'right' }}><span style={{ color: t.amount > 0 ? 'var(--luc)' : 'var(--do)', fontWeight: 600 }}>{t.amount > 0 ? '+' : ''}{tien(t.amount)}</span></td>
                      <td style={{ textAlign: 'right' }} className="text-gray">{tien(t.balance_after)}</td>
                      <td className="text-sm">{t.notes || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </KhungModal>
      )}
    </div>
  );
}
