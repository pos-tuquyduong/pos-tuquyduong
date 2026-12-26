/**
 * SO-DIA-CHI-1 — THẺ KHÁCH GỌN dùng chung ở Bán hàng (ThanhKhach), 📦 Đơn (Orders) và Khách hàng (Customers) — bản mẫu chủ quán duyệt 08.12 (tu_lieu mục 4).
 * Luôn hiện: tên (+ xưng hô) · chip hạng · SĐT che · ô Ví · ô Điểm · MỘT dòng địa chỉ mặc định "<biểu tượng> <tên>: <chữ>".
 * Ba nút dòng ▸ đóng sẵn: "Địa chỉ (n)" · "Thông tin khách" · "Lịch sử đơn" — nội dung chỉ dựng khi mở (thông tin / lịch sử tải lúc mở).
 * Mã vị trí KHÔNG BAO GIỜ hiện làm chữ (diaChiHien); địa chỉ có vị trí → chip "đã xác định vị trí" + "Xem vị trí trên bản đồ ›".
 * Quầy thêm / sửa chữ + ghi chú cho shipper (máy chủ kiểm quyền sua_khach); không xoá, không đổi mặc định (việc của khách trong App). Mã vị trí khách gửi
 * nhân viên DÁN vào ô chữ → máy chủ tách làm vị trí (SDC-MA-1); ô sửa địa chỉ đã có vị trí chỉ báo "Đã xác định được vị trí giao hàng", không hiện mã.
 */
import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { api, soDiaChiApi, customersV2Api } from '../utils/api';
import { BIEU_TUONG, SO_TOI_DA, VI_TRI_CHU, XEM_BAN_DO, baoSoDoi, chuCuaSo, dongDiaChi } from '../utils/diaChi';
import { baoXong, lyDoLoi } from './thongBaoKho.js';
import './theKhach.css';

const vnd = (n) => (n == null ? '—' : (Number(n) || 0).toLocaleString('vi-VN') + 'đ');   // chưa biết → "—", không bịa 0đ (CLAUDE.md §5.8)
export const XUNG_HO = { anh: 'Anh', chi: 'Chị', co: 'Cô', chu: 'Chú', bac: 'Bác', em: 'Em', ban: 'Bạn' };
const GIOI_TINH = { nu: 'Nữ', nam: 'Nam', khac: 'Khác', khong_noi: 'Không muốn nói' };
export const sdtChe = (p) => { const s = String(p || ''); return s.length >= 8 ? `${s.slice(0, 3)}•••${s.slice(-4)}` : s; };
const ngayVn = (x) => (x ? String(x).slice(0, 10).split('-').reverse().join('/') : '—');
const TRONG = { id: 0, ten: 'Nhà', chu: '', phuong: '', ghi_chu: '', co_vi_tri: false };
const DONG = { dc: false, tt: false, ls: false };   // ba ngăn ▾ ĐÓNG sẵn (tu_lieu mục 4) — lúc dựng và mỗi lần đổi khách

/** chiDiaChi (KHACH-TQ-1): tab Khách đã tự hiện tên, ví, điểm → chỉ vẽ địa chỉ mặc định + sổ địa chỉ mở sẵn.
 *  dangDocVi (KHACH-TQ-1): màn Bán hàng đang đọc ví khách này → thẻ không đọc lần nữa. */
export default function TheKhach({ khach: vao, hang, hangPhu, onDoi, chiDiaChi = false, dangDocVi = false }) {
  const sdt = vao?.phone || '';
  const [them, setThem] = useState(null);         // màn chỉ có tên + SĐT (📦 Đơn) → tự tải ví / điểm / xưng hô
  let coQuyenSua = false;   // máy chủ kiểm quyền thật (sua_khach); nút Thêm / Sửa chỉ để gọn màn
  try { coQuyenSua = !!useAuth().hasPermission('sua_khach'); } catch { /* dựng ngoài AuthProvider (bài thử màn) → chỉ xem */ }
  const [so, setSo] = useState(null);            // sổ địa chỉ (null = đang tải)
  const [mo, setMo] = useState(DONG);
  const [tt, setTt] = useState(null);            // { ngay_sinh, email, gioi_tinh } — tải khi mở
  const [ls, setLs] = useState(null);            // 3 đơn gần nhất — tải khi mở
  const [sua, setSua] = useState(null);          // form thêm / sửa một địa chỉ
  const [loi, setLoi] = useState('');

  const khach = vao && { ...them, ...Object.fromEntries(Object.entries(vao).filter(([, v]) => v != null)) };
  useEffect(() => {
    setThem(null);
    if (sdt && vao.balance == null && !dangDocVi) {
      customersV2Api.get(sdt).then((c) => setThem(c || null))
        .catch((e) => { if (e?.status !== 404) setLoi(`Chưa tải được ví / điểm: ${lyDoLoi(e)}`); });   // 404 = SĐT chưa là khách → không báo
    }
  }, [sdt]);   // eslint-disable-line react-hooks/exhaustive-deps -- chỉ theo khách
  useEffect(() => {
    setSo(null); setTt(null); setLs(null); setSua(null); setLoi(''); setMo(DONG);
    if (!sdt) return undefined;
    let con = true;
    soDiaChiApi.ds(sdt).then((r) => { if (con) setSo(r.data || []); }).catch((e) => { if (con) { setSo([]); if (e?.code !== 'KHACH_KHONG_TON_TAI') setLoi(`Chưa tải được sổ địa chỉ: ${lyDoLoi(e)}`); } });   // SĐT chưa là khách = không có sổ
    return () => { con = false; };
  }, [sdt]);

  const taiDon = () => customersV2Api.getFull(sdt).then((r) => {
    setLs((r.orders || []).slice(0, 3));
    setTt((t) => ({ ...t, ngay_sinh: r.customer?.ngay_sinh || null }));
  }).catch((e) => { setLs([]); setLoi(lyDoLoi(e)); });
  const bat = (k) => {
    setMo((m) => ({ ...m, [k]: !m[k] }));
    if (k === 'tt' && !tt?.da) {
      api.get(`/v2/customers/${encodeURIComponent(sdt)}/ho-so`).then((r) => setTt((t) => ({ ...t, email: r.email, gioi_tinh: r.gioi_tinh, da: true })))
        .catch((e) => setLoi(lyDoLoi(e)));
      if (!ls) taiDon();
    }
    if (k === 'ls' && !ls) taiDon();
  };
  const luu = async () => {
    const goc = so.find((d) => d.id === sua.id) || TRONG;
    const than = {};
    for (const k of ['ten', 'chu', 'phuong', 'ghi_chu']) if ((sua[k] || '') !== (goc[k] || '') || !sua.id) than[k] = sua[k] || null;
    if (sua.co_vi_tri) delete than.phuong;
    if (!Object.keys(than).length) { setSua(null); return; }
    setLoi('');
    try {
      const r = sua.id ? await soDiaChiApi.sua(sdt, sua.id, than) : await soDiaChiApi.them(sdt, than);
      setSo(r.data || []); setSua(null); baoXong('Đã lưu địa chỉ'); baoSoDoi(sdt);
    } catch (e) { setLoi(lyDoLoi(e)); }
  };

  if (!khach) return null;
  const md = (so || []).find((d) => d.mac_dinh);
  const nut = (k, nhan, than) => (
    <div className="the-mo">
      <button type="button" className="the-nut" onClick={() => bat(k)}>{mo[k] ? '▾' : '▸'} {nhan}</button>
      {mo[k] && <div className="the-than">{than}</div>}
    </div>
  );
  const o = (k, nhan, thuocTinh = {}) => (
    <label className="the-o-nhap">{nhan}<input className="input" value={sua[k] || ''} onChange={(e) => setSua({ ...sua, [k]: e.target.value })} aria-label={nhan} placeholder={nhan} {...thuocTinh} /></label>
  );
  const xh = XUNG_HO[khach.xung_ho];
  // màn không truyền hạng (📦 Đơn) → lấy membership của câu trả lời khách (docKhach); màn truyền null = không hiện (Bán hàng: hạng không dùng được)
  const m = khach.membership;
  const chipHang = hang !== undefined ? hang : m?.tier_name && m.status !== 'none' ? `${m.tier_name}${m.status === 'expired' ? ' · hết hạn' : ''}` : null;
  const macDinh = <div className="the-md">{md ? dongDiaChi(md) : <span className="the-phu">{so ? 'Chưa có địa chỉ giao' : 'Đang tải địa chỉ…'}</span>}</div>;
  const baoLoiThe = loi && <div className="bh-loi-nho">{loi}</div>;
  const soDiaChi = (
    <>
      {(so || []).map((d) => (
        <div key={d.id} className="dc-mot">
          <b>{BIEU_TUONG[d.ten] || '📍'} {d.ten}</b>
          {d.mac_dinh && <span className="chip-nho">mặc định</span>}
          {d.co_vi_tri && <span className="chip-nho xanh">đã xác định vị trí</span>}
          <div>{chuCuaSo(d)}</div>
          {d.ghi_chu && <div className="dc-gc">Shipper: {d.ghi_chu}</div>}
          {d.ban_do && <a className="dc-bd" href={d.ban_do} target="_blank" rel="noreferrer">{XEM_BAN_DO}</a>}
          {coQuyenSua && <button type="button" className="bh-nut-nho" onClick={() => setSua({ ...TRONG, ...d, chu: d.chu || '', phuong: d.phuong || '', ghi_chu: d.ghi_chu || '' })}>Sửa</button>}
        </div>
      ))}
      {so && !so.length && <div className="the-phu">Chưa có địa chỉ.</div>}
      {coQuyenSua && !sua && so && so.length < SO_TOI_DA && <button type="button" className="bh-nut-nho" onClick={() => setSua({ ...TRONG, ten: so.length ? 'Khác' : 'Nhà' })}>＋ Thêm địa chỉ</button>}
      {sua && (
        <div className="dc-form">
          {o('ten', 'Tên địa chỉ', { maxLength: 30, list: 'the-kh-ten' })}
          <datalist id="the-kh-ten"><option value="Nhà" /><option value="Cơ quan" /><option value="Khác" /></datalist>
          {sua.co_vi_tri && <div className="dc-khoa">📍 {VI_TRI_CHU}</div>}
          {o('chu', 'Số nhà, ngõ / ngách, tên đường', { maxLength: 200 })}
          {!sua.co_vi_tri && o('phuong', 'Phường / Xã', { maxLength: 60 })}
          {o('ghi_chu', 'Ghi chú cho shipper', { maxLength: 200, placeholder: 'VD: Toà B tầng 5, gọi trước khi tới' })}
          <div className="bh-to">
            <button type="button" className="bh-nut bh-xanh" onClick={luu}>Lưu</button>
            <button type="button" className="bh-nut bh-phu" onClick={() => setSua(null)}>Huỷ</button>
          </div>
        </div>
      )}
    </>
  );
  if (chiDiaChi) return <div className="the-kh">{macDinh}{baoLoiThe}<div className="the-than">{soDiaChi}</div></div>;

  return (
    <div className="the-kh">
      <div className="the-dau">
        <b>{xh ? `${xh} ` : ''}{khach.name || 'Khách'}</b>
        {chipHang && <span className="chip-hang">{chipHang}</span>}
        <span className="the-sdt">{sdtChe(sdt)}</span>
        {onDoi && <button type="button" className="bh-nut-nho" style={{ marginLeft: 'auto' }} onClick={onDoi}>Đổi</button>}
      </div>
      {hangPhu && <div className="the-phu">{hangPhu}</div>}
      {/* KHOA-KH-1: chủ quán đang khoá tài khoản — quầy bán như khách lẻ (máy chủ chặn trừ ví / tích điểm); không hiện lý do */}
      {khach.khoa && <div className="bh-loi-nho">🔒 Tài khoản đang khoá — bỏ khách khỏi đơn, bán như khách lẻ</div>}
      <div className="the-o">
        <div><small>Ví</small><b>{vnd(khach.balance)}</b></div>
        <div><small>Điểm</small><b>{khach.points != null ? (Number(khach.points) || 0).toLocaleString('vi-VN') : '—'}</b></div>
      </div>
      {macDinh}
      {baoLoiThe}
      {nut('dc', `Địa chỉ (${so ? so.length : '…'})`, soDiaChi)}
      {nut('tt', 'Thông tin khách', (
        <>
          <div>Ngày sinh: {ngayVn(tt?.ngay_sinh ?? khach.ngay_sinh)}</div>
          <div>Email: {tt?.email || '—'}</div>
          <div>Giới tính: {GIOI_TINH[tt?.gioi_tinh] || tt?.gioi_tinh || '—'}</div>
        </>
      ))}
      {nut('ls', 'Lịch sử đơn', ls == null ? 'Đang tải…' : ls.length ? ls.map((d) => (
        <div key={d.id}>{ngayVn(d.created_at)} · {d.code}{d.mon_tom_tat ? ` · ${d.mon_tom_tat}` : ''} · {d.giao_ve ? `🛵 ${d.giao_ve}` : Number(d.co_giao) ? '🛵 giao' : 'tại quầy'}</div>
      )) : 'Chưa có đơn.')}
    </div>
  );
}
