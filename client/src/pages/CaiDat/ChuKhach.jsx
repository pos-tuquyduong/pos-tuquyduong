// CHU-KHACH-1 — Cài đặt › Chữ gửi khách: mọi chữ POS in / gửi cho khách mà chưa có ô sửa ở màn khác, nhóm theo nơi khách thấy.
// Danh mục, mặc định, thẻ, trần, luật CK: utils/chuKhach.js (máy chủ nạp CHÍNH file đó để kiểm lại). Ô trống = chữ mặc định (chữ mờ).
// Xem trước bằng hàm dựng THẬT: bill = dungHoaDon + HoaDonTo, tem = dungTem; nội dung CK + màn khách = POST /settings/chu-khach/xem-truoc
// (noiDungQr / chuDien của máy chủ). Lưu: PUT /settings/chu-khach (quyền sua_chu_khach).
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Save, RotateCcw } from 'lucide-react';
import { api } from '../../utils/api';
import { CHU_KHACH, NHOM_CHU_KHACH, TIEN_TO_CHU_KHACH, kiemChuKhach, daiCk } from '../../utils/chuKhach.js';
import { dungHoaDon } from '../../utils/hoaDon.js';
import { dungTem } from '../../utils/inPhieu.js';
import { HoaDonTo } from '../../components/InvoicePreview';
import { VungTrang } from '../../components/InPhieu';
import { baoXong, baoLoiTu, lyDoLoi } from '../../components/thongBaoKho.js';
import LoiO from '../../components/LoiO';

// Bill MẪU (số giả, đúng hình dạng GET /hoa-don/:id): khách lẻ, đơn giao, voucher, mã Ahamove, voucher ship, mã GD — đủ mọi dòng của nhóm Hoá đơn
const HD_MAU = {
  quan: { ten: '', dia_chi: '', sdt: '' },
  don: { id: 0, code: 'ORD-20260101-HD0016', so_bill: 'HD0016', gio: '2026-01-01T09:30:00', nhan_vien: 'Thu ngân', trang_thai: 'completed', ma_gd: 'FT26001123' },
  khach: { ten: 'Khách lẻ', sdt_che: '', la_khach_le: true, hang: null, phan_tram: null },
  mon: [{ so_luong: 1, ten: 'Trà dưỡng nhan', ghi_chu: '', gia_goc: 48000, gia_hang: null, thanh_tien_goc: 48000, thanh_tien: 48000 }],
  tien: { gia_goc: 48000, giam_hang: 0, giam_flash: 0, giam_ma: 10000, vouchers: [{ ma: 'VC8K2', so_tien: 10000 }], phi_giao: 15000, giam_ship: 5000, tong: 53000 },
  giao: { dia_chi: '12 Phố Huế, Hai Bà Trưng', giam_aha: 5000 },
  thanh_toan: [{ loai: 'chuyen_khoan', so_tien: 53000 }], khach_dua: 0, tra_lai: 0, diem: null, ma_nhan_diem: null, so_lan_in: 1,
};
const DON_TEM = { code: 'ORD-20260101-HD0016', created_at: '2026-01-01T09:30:00', customer_name: '', customer_phone: '', items: [{ product_id: 1, product_name: 'Trà dưỡng nhan', quantity: 1 }] };
const MAY_CHU = ['Chuyển khoản', 'Màn khách'];   // nhóm do máy chủ dựng → xem trước qua máy chủ
// Ô CK đếm SAU khi điền mã dài nhất (trần 25 là của chuỗi trong QR, không phải của mẫu); ô khác đếm ký tự gõ
const dem = (m, s) => (m.khoa === 'ck' ? daiCk(String(s ?? '').trim() || m.mac_dinh) : [...String(s ?? '').trim()].length);

export default function ChuKhach() {
  const [caiDat, setCaiDat] = useState(null);
  const [chu, setChu] = useState({});
  const [xt, setXt] = useState(null);
  const [loiXt, setLoiXt] = useState('');
  const [taiLoi, setTaiLoi] = useState('');
  const [loi, setLoi] = useState('');
  const [dangLuu, setDangLuu] = useState(false);

  const nap = async () => {
    try {
      const s = (await api.get('/settings')).data || {};
      setCaiDat(s);
      setChu(Object.fromEntries(CHU_KHACH.map((m) => [m.khoa, s[TIEN_TO_CHU_KHACH + m.khoa] || ''])));
    } catch (e) { setTaiLoi(`Chưa tải được chữ gửi khách: ${lyDoLoi(e)}`); baoLoiTu('tải chữ gửi khách', e); }
  };
  useEffect(() => { nap(); }, []);

  // Cài đặt "như thể đã lưu" cho xem trước bill / tem (hàm thật của quầy)
  const caiDatXem = useMemo(() => ({ ...caiDat, ...Object.fromEntries(Object.entries(chu).map(([k, v]) => [TIEN_TO_CHU_KHACH + k, v])) }), [caiDat, chu]);
  const chuMayChu = useMemo(() => Object.fromEntries(CHU_KHACH.filter((m) => MAY_CHU.includes(m.nhom)).map((m) => [m.khoa, chu[m.khoa] ?? ''])), [chu]);
  useEffect(() => {
    if (!caiDat) return undefined;
    const hen = setTimeout(() => {
      api.post('/settings/chu-khach/xem-truoc', { chu: chuMayChu }).then((r) => { setXt(r); setLoiXt(''); }).catch((e) => setLoiXt(lyDoLoi(e)));
    }, 400);
    return () => clearTimeout(hen);
  }, [caiDat, chuMayChu]);

  const luu = async () => {
    const sai = kiemChuKhach(chu);
    if (sai) { setLoi(sai.error); return; }
    setDangLuu(true); setLoi('');
    try {
      await api.put('/settings/chu-khach', { chu });
      baoXong('Đã lưu chữ gửi khách');
      await nap();
    } catch (e) { setLoi(lyDoLoi(e)); baoLoiTu('lưu chữ gửi khách', e); }
    finally { setDangLuu(false); }
  };

  if (taiLoi) return <LoiO loi={taiLoi} />;
  if (!caiDat) return <div className="loading">Đang tải...</div>;
  const temMau = ['quay', 'app', 'giao'].map((nhan) => dungTem(DON_TEM, {}, { khong_pha: [] }, nhan === 'quay', caiDatXem, 2, { goi: nhan === 'quay' ? '' : 'Chị Lan', nhan })[0]);   // tem mẫu: tại quầy (in lại) · App · giao
  const mk = Object.fromEntries((xt?.man_khach || []).map((d) => [d.khoa, d.chu]));
  const xem = {
    'Hoá đơn': <div style={{ maxWidth: 320 }}><HoaDonTo to={dungHoaDon(HD_MAU, caiDatXem, { lien: 'khach' })} size="58mm" /></div>,
    'Tem ly': <div style={{ zoom: 1.5, display: 'flex', flexWrap: 'wrap', gap: 4 }}>{temMau.map((t, i) => <div key={i} style={{ border: '1px solid var(--vien)' }}><VungTrang viec={{ loai: 'tem', trang: [t] }} cha={null} /></div>)}</div>,
    'Chuyển khoản': <div className="o-xem">Nội dung trong QR: <b>{xt?.ck ?? '…'}</b></div>,
    'Màn khách': <div className="o-xem">{CHU_KHACH.filter((m) => m.nhom === 'Màn khách').map((m) => <div key={m.khoa}>{mk[m.khoa] ?? '…'}</div>)}</div>,
  };

  return (
    <div>
      <p style={{ color: 'var(--phu)', fontSize: 13, margin: '0 0 0.75rem' }}>
        Chữ khách đọc trên bill, tem, mã QR chuyển khoản và màn khách. Để trống = chữ mặc định (chữ mờ trong ô). Thẻ trong ngoặc nhọn (vd {'{ma}'}) được điền tự động.
      </p>
      {NHOM_CHU_KHACH.map((n) => {
        const o = CHU_KHACH.filter((m) => m.nhom === n.ten);
        return (
          <section key={n.ten} style={{ borderTop: '1px solid var(--vien)', padding: '0.75rem 0' }}>
            <div className="card-title" style={{ margin: '0 0 0.5rem' }}>{n.ten}</div>
            {n.da_co && <div style={{ fontSize: 13, marginBottom: 8 }}>Đã có ô sửa: <Link to={n.da_co.to}>{n.da_co.ten} →</Link></div>}
            {o.map((m) => (
              <div key={m.khoa} style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center', marginBottom: 6 }}>
                <label style={{ flex: '1 1 220px', fontSize: 13 }}>{m.nhan}{m.the.length ? ` · thẻ: ${m.the.map((x) => `{${x}}`).join(' ')}` : ''}</label>
                <input className="form-input" style={{ flex: '2 1 240px' }} value={chu[m.khoa] ?? ''} placeholder={m.mac_dinh} aria-label={m.nhan}
                  onChange={(e) => setChu((c) => ({ ...c, [m.khoa]: e.target.value }))} />
                <small style={{ color: dem(m, chu[m.khoa]) > m.tran ? 'var(--do)' : 'var(--phu)' }}>{dem(m, chu[m.khoa])}/{m.tran}</small>
                <button type="button" className="btn btn-outline" disabled={!chu[m.khoa]} onClick={() => setChu((c) => ({ ...c, [m.khoa]: '' }))}>
                  <RotateCcw size={14} /> Về chữ mặc định
                </button>
              </div>
            ))}
            {xem[n.ten] && <div style={{ marginTop: 6 }}><small style={{ color: 'var(--phu)' }}>Xem trước</small>{xem[n.ten]}</div>}
            {MAY_CHU.includes(n.ten) && <LoiO loi={loiXt} />}
          </section>
        );
      })}
      <button className="btn btn-primary" onClick={luu} disabled={dangLuu}><Save size={16} /> {dangLuu ? 'Đang lưu…' : 'Lưu'}</button>
      <LoiO loi={loi} />
    </div>
  );
}
