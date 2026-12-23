// DANH-GIA-1 — thẻ Cài đặt "Đánh giá Google", CHỈ chủ quán. Mặc định TẮT: tắt thì App, bill, thông báo không có gì về đánh giá.
// Lưu 5 khoá danh_gia_* qua PUT /settings (máy chủ kiểm link Google + "bật cần link"; sai một khoá thì không ghi khoá nào).
// Nhật ký lời mời: GET /kh/danh-gia/nhat-ky. Google KHÔNG báo ai đã đánh giá thật — cột "đã đánh giá" là khách tự bấm trong App.
import { useState, useEffect } from 'react';
import { Save, Star } from 'lucide-react';
import { api } from '../../utils/api';
import { hienNgayGio } from '../../utils/ngayVN';
import { baoXong, baoLoiTu, lyDoLoi } from '../../components/thongBaoKho.js';
import LoiO from '../../components/LoiO';
import ThanhLuu from '../../components/ThanhLuu';
import useThayDoi from '../../components/useThayDoi';
import { chiBatDuoc } from './danhGia';
import { useAuth } from '../../contexts/AuthContext';

export default function DanhGiaGoogle() {
  // QUYEN-THEM-1: quản lý được trao qt_hoa_don sửa cài đặt; nhật ký lời mời (SĐT khách — máy chủ chỉ chủ quán) chỉ chủ quán tải / thấy
  const chu = useAuth().hasPermission('chi_chu_quan');
  const [dangTai, setDangTai] = useState(true);
  const [dangLuu, setDangLuu] = useState(false);
  const [taiLoi, setTaiLoi] = useState(false);   // chưa nạp được → KHÔNG cho Lưu (Lưu gửi đủ 5 khoá)
  const [loiO, setLoiO] = useState({});
  const [bat, setBat] = useState(false);
  const [link, setLink] = useState('');
  const [sauGio, setSauGio] = useState('');
  const [cachNgay, setCachNgay] = useState('');
  const [cauMoi, setCauMoi] = useState('');
  const [cauMacDinh, setCauMacDinh] = useState('');
  const [nhatKy, setNhatKy] = useState([]);
  const [coDoi, chup] = useThayDoi({ bat, link, sauGio, cachNgay, cauMoi });

  const tai = async () => {
    setDangTai(true);
    try {
      const [cd, nk] = await Promise.all([api.get('/settings'), chu ? api.get('/kh/danh-gia/nhat-ky') : {}]);
      const s = cd.data || {};
      const moi = { bat: s.danh_gia_bat === '1', link: s.danh_gia_link || '', sauGio: String(nk.cai_dat?.sau_gio ?? s.danh_gia_sau_gio ?? ''),
        cachNgay: String(nk.cai_dat?.cach_ngay ?? s.danh_gia_cach_ngay ?? ''), cauMoi: s.danh_gia_cau_moi || '' };
      setBat(moi.bat); setLink(moi.link); setSauGio(moi.sauGio); setCachNgay(moi.cachNgay); setCauMoi(moi.cauMoi);
      setCauMacDinh(nk.cai_dat?.cau_moi_mac_dinh || ''); setNhatKy(nk.data || []);
      chup(moi);
      setTaiLoi(false); setLoiO({});
    } catch (err) { setTaiLoi(true); setLoiO({ tai: lyDoLoi(err) }); baoLoiTu('tải cài đặt đánh giá Google', err); }
    finally { setDangTai(false); }
  };
  useEffect(() => { tai(); }, []);

  const luu = async () => {
    if (taiLoi) return;
    setLoiO({}); setDangLuu(true);
    try {
      await api.put('/settings', { settings: {
        danh_gia_bat: bat ? '1' : '0', danh_gia_link: link.trim(), danh_gia_cau_moi: cauMoi.trim(),
        // chủ quán gửi đủ như cũ (K5 — ô trống máy chủ xử lý như trước); quản lý: chưa đọc được số đang dùng (không có nhật ký, kho chưa có dòng) thì KHÔNG gửi
        ...(chu || String(sauGio).trim() ? { danh_gia_sau_gio: String(sauGio).trim() } : {}), ...(chu || String(cachNgay).trim() ? { danh_gia_cach_ngay: String(cachNgay).trim() } : {}),
      } });
      baoXong(bat ? 'Đã lưu — đã BẬT mời đánh giá Google' : 'Đã lưu — mời đánh giá Google đang TẮT');
      await tai();
    } catch (err) { setLoiO({ luu: lyDoLoi(err) }); baoLoiTu('lưu cài đặt đánh giá Google', err); }
    finally { setDangLuu(false); }
  };

  if (dangTai) return <div className="loading">Đang tải...</div>;
  const hang = { display: 'flex', alignItems: 'center', gap: 8, padding: '0.5rem 0', borderTop: '1px solid var(--vien)', flexWrap: 'wrap' };
  const phu = { fontSize: 12, color: 'var(--phu)' };
  return (
    <>
      <div className="card-title" style={{ margin: '0 0 0.5rem' }}><Star className="ic" size="1em" /> Đánh giá Google</div>
      <p style={{ color: 'var(--phu)', fontSize: 13, margin: '0 0 1rem' }}>
        Mời khách có tài khoản đánh giá quán trên Google Maps sau khi mua xong. <b>Đang tắt thì App, hoá đơn và thông báo không hiện gì.</b> Không quà, không
        viết sẵn câu đánh giá; mọi khách mời như nhau; đơn huỷ / hoàn tiền không mời. Lấy link ở Google Business Profile › "Xin đánh giá".
      </p>
      <LoiO loi={loiO.tai && `Chưa tải được cài đặt — tải lại trang trước khi sửa: ${loiO.tai}`} />

      <div style={{ ...hang, borderTop: 'none' }}>
        <div style={{ flex: 1, minWidth: 220 }}><div style={{ fontWeight: 600 }}>Link "Xin đánh giá" của Google</div>
          <div style={phu}>Chỉ nhận https://g.page/… hoặc https://search.google.com/local/writereview…</div></div>
        <input className="input" style={{ flex: 2, minWidth: 240 }} maxLength={300} value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://g.page/r/…/review" aria-label="Link Xin đánh giá" />
      </div>
      <label style={{ ...hang, fontWeight: 600 }}>
        <input type="checkbox" checked={bat} disabled={!bat && !chiBatDuoc(link)} onChange={(e) => setBat(e.target.checked)} />
        Bật mời đánh giá {!bat && !chiBatDuoc(link) && <span style={{ ...phu, fontWeight: 400 }}>(dán link rồi mới bật được)</span>}
      </label>
      <div style={hang}>
        <div style={{ flex: 1, minWidth: 220 }}>Mời sau khi đơn hoàn tất</div>
        <input type="number" className="input" style={{ width: 80, textAlign: 'right' }} min="1" value={sauGio} onChange={(e) => setSauGio(e.target.value)} aria-label="Số giờ" />
        <span>giờ</span>
      </div>
      <div style={hang}>
        <div style={{ flex: 1, minWidth: 220 }}>Mỗi khách tối đa 1 lần trong<div style={phu}>Khách đã mở link thì không mời lại nữa.</div></div>
        <input type="number" className="input" style={{ width: 80, textAlign: 'right' }} min="1" value={cachNgay} onChange={(e) => setCachNgay(e.target.value)} aria-label="Số ngày" />
        <span>ngày</span>
      </div>
      <div style={{ ...hang, fontWeight: 600 }}>Câu mời hiện trong App</div>
      <textarea className="input" rows={2} style={{ width: '100%' }} maxLength={200} value={cauMoi} placeholder={cauMacDinh} onChange={(e) => setCauMoi(e.target.value)} />
      <div style={phu}>Để trống = dùng câu mặc định (hiện mờ ở trên).</div>
      <LoiO loi={loiO.luu} />
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 12 }}>
        <button className="btn btn-primary" onClick={luu} disabled={dangLuu || taiLoi}><Save size={16} /> {dangLuu ? 'Đang lưu…' : 'Lưu'}</button>
      </div>

      {chu && <>
      <div style={{ ...hang, fontWeight: 600, marginTop: 16 }}>Nhật ký lời mời ({nhatKy.length})</div>
      <div style={{ ...phu, marginBottom: 6 }}>Google không báo ai đã đánh giá thật — cột "đã bấm" là khách tự bấm "Tôi đã đánh giá" trong App.</div>
      {nhatKy.length === 0 && <div style={{ color: 'var(--phu)', padding: '0.5rem 0' }}>Chưa có lời mời nào.</div>}
      {nhatKy.map((d) => (
        <div key={`${d.ma_don}`} style={hang}>
          <div style={{ flex: 1, minWidth: 160 }}><b>{d.ten}</b> · {d.sdt}<div style={phu}>Đơn {d.ma_don}</div></div>
          <div style={{ fontSize: 13 }}>Mời {hienNgayGio(d.moi_luc)}</div>
          <div style={{ fontSize: 13 }}>{d.mo_luc ? `Đã mở link ${hienNgayGio(d.mo_luc)}` : 'Chưa mở link'}</div>
          <div style={{ fontSize: 13 }}>{d.da_danh_gia_luc ? `Đã bấm ${hienNgayGio(d.da_danh_gia_luc)}` : 'Chưa bấm'}</div>
        </div>
      ))}
      </>}
      <ThanhLuu id="danh-gia-google" coDoi={coDoi} dangLuu={dangLuu} onLuu={luu} onBo={tai} />
    </>
  );
}
