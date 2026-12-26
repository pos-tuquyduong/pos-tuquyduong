/**
 * ANH-MON-1 — ô ảnh vuông bo góc của món (thẻ món, dòng giỏ, ô topping). Chỗ giữ chỗ CỐ ĐỊNH (kích thước viết sẵn → ảnh tải chậm không làm nhảy bố cục);
 * ảnh tải lười, không chặn bấm. Hoá đơn / tem KHÔNG dùng component này.
 * GIAO-DIEN-4 D2: chưa có ảnh / ảnh lỗi → HÌNH LY vẽ (ly, nước, đá, bóng) — màu nước + nền theo NHÓM món (`nhom` = mã nhóm của món, vd tea / coffee / juice).
 * Không thêm cột CSDL: bảng màu nằm ngay dưới, MỘT chỗ; nhóm lạ / không truyền nhóm → màu mặc định.
 */
import { useEffect, useId, useState } from 'react';
import { Wallet, Gift, CreditCard } from 'lucide-react';
import { baoXong, baoLoiTu } from '../../components/thongBaoKho.js';
import { BamXemAnh, NutTaiAnh } from '../../components/XemAnh';   // ANH-XEM-1

// DONVI-1b: nền ô ảnh theo tông của hộ (--mon-nen ở tong.css); tông đỏ son không đặt → màu của nhóm như cũ. Màu nước là màu đồ uống, không đổi.
const MAU_NHOM = {
  tea: { nuoc: '#d68a2f', nen: 'var(--mon-nen, #f6e7c8)' },      // hổ phách
  coffee: { nuoc: '#3d2418', nen: 'var(--mon-nen, #ead9cb)' },   // nâu cà phê
  juice: { nuoc: '#e2733a', nen: 'var(--mon-nen, #fde2cf)' },    // cam
};
const MAU_MAC_DINH = { nuoc: '#c4573b', nen: 'var(--mon-nen, #f3e3cf)' };

/** Màu nước + màu nền của một nhóm món. Nhóm lạ / rỗng / không truyền → màu mặc định. */
export const mauNhom = (nhom) => (typeof nhom === 'string' && Object.prototype.hasOwnProperty.call(MAU_NHOM, nhom) ? MAU_NHOM[nhom] : MAU_MAC_DINH);

/** Hình ly vẽ (cao `kich` px, tỉ lệ 84 : 104). Dùng ở ô ảnh món và ô icon của chip nhóm. */
export function HinhLy({ nhom, kich = 40 }) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '');   // mỗi ly một id gradient — nhiều ly cùng trang không lẫn màu
  const { nuoc } = mauNhom(nhom);
  return (
    <svg viewBox="0 0 84 104" width={Math.round((kich * 84) / 104)} height={kich} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`g${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={nuoc} stopOpacity=".75" /><stop offset="1" stopColor={nuoc} /></linearGradient>
      </defs>
      <ellipse cx="42" cy="99" rx="26" ry="4" fill="#7f1d1d" opacity=".12" />
      <path d="M18 36h48l-5 56a7 7 0 0 1-7 6H30a7 7 0 0 1-7-6z" fill="#fff" opacity=".6" stroke="#e8d6c0" strokeWidth="1.2" />
      <path d="M21.5 44h41l-4.3 47.5a5 5 0 0 1-5 4.5H30.8a5 5 0 0 1-5-4.5z" fill={`url(#g${id})`} />
      <rect x="29" y="52" width="11" height="11" rx="2.5" fill="#fff" opacity=".45" transform="rotate(-12 34 57)" />
      <rect x="43" y="58" width="10" height="10" rx="2.5" fill="#fff" opacity=".35" transform="rotate(10 48 63)" />
      <path d="M26 46l3.5 46" stroke="#fff" strokeWidth="3" opacity=".35" strokeLinecap="round" />
      <rect x="15" y="32" width="54" height="6" rx="3" fill="#fff" stroke="#e8d6c0" />
    </svg>
  );
}

export default function AnhMon({ anh, nhom, kich = 44, bieuTuong }) {   // ANH-THE-1: bieuTuong = hình thay hình ly khi chưa có ảnh (thẻ Nạp / Gift / Hạng)
  const [hong, setHong] = useState(null);   // đường dẫn đã tải lỗi — đổi ảnh (đường dẫn mới) thì thử lại
  const coAnh = !!anh && hong !== anh;
  return (
    <span className="bh-anh" aria-hidden="true" style={{ width: kich, height: kich, background: coAnh ? '#f1f5f9' : mauNhom(nhom).nen }}>
      {coAnh
        ? <img src={anh} alt="" loading="lazy" decoding="async" width={kich} height={kich} onError={() => setHong(anh)} />
        : bieuTuong || <HinhLy nhom={nhom} kich={Math.round(kich * 0.9)} />}
    </span>
  );
}

// ── ANH-THE-1: ảnh của gói Nạp tiền · mệnh giá Gift card · hạng thẻ · nhóm món (bảng pos_anh_the; luật ở server/utils/anhThe.js) ──
const BIEU_TUONG_THE = { nap: Wallet, gift: Gift, hang: CreditCard, qua: Gift, ct: Gift };   // CT-1b: ảnh chương trình   // ANH-APP-1: quà đổi điểm
/** Hình mặc định khi chưa có ảnh: ví (nạp tiền) · quà (gift) · thẻ (hạng) — không để ô xám trống. */
export function BieuTuongThe({ loai, co = 40 }) {
  const Hinh = BIEU_TUONG_THE[loai] || CreditCard;
  return <Hinh size={co} color="#b45309" strokeWidth={1.6} aria-hidden="true" />;
}

/** Ảnh nhỏ của tab nhóm ở màn Bán hàng: có ảnh → vẽ ảnh; chưa có / ảnh lỗi → con của nó (hình ly như cũ). */
export function AnhTab({ anh, children }) {
  const [hong, setHong] = useState(null);
  return anh && hong !== anh ? <img className="bh-tab-anh" src={anh} alt="" width={28} height={28} loading="lazy" onError={() => setHong(anh)} /> : children;
}

/** ANH-APP-1: tab chữ của màn Bán hàng (Topping · Nạp tiền · Thẻ thành viên): có ảnh → ô ảnh nhỏ trước chữ như tab nhóm; chưa ảnh → đúng nút chữ cũ. */
export function NutTab({ chon, anh, onClick, children }) {
  return (
    <button className={`bh-tab${anh ? ' bh-tab-co-ic' : ''}${chon ? ' bh-chon' : ''}`} onClick={onClick}>
      {anh && <i className="bh-tab-ic"><AnhTab anh={anh} /></i>}{children}
    </button>
  );
}

/**
 * Ô ảnh tròn ở màn Cài đặt (khuôn `.nc-anh-tron` của NHU-CAU-1). ANH-XEM-1: bấm ảnh = xem to (BamXemAnh); chủ quán đổi ảnh bằng nút riêng
 * "Đổi ảnh" / "Chọn ảnh" → `api.tai` (thu nhỏ ở máy như ảnh món rồi gửi máy chủ); có ảnh thì "Xoá ảnh" (`api.xoa`, chủ quán) + "Tải ảnh về" (mọi người,
 * qua `layTep` = api.taiTep màn đưa vào). Người khác xem + tải. `api` = anhTheApi của utils/api (màn cha đưa vào — file này KHÔNG nhập utils/api để các bài thử dựng riêng nó vẫn chạy).
 * `loai` = nap | gift | hang | nhom | o | qua; `ma` = id (nhóm: mã nhóm; ô cố định: tat_ca | nap | the | ban_chay | moi | hot | dac_biet | uu_dai). onDoi(đường dẫn mới | null).
 */
const NHAN_LOAI = { nap: 'gói nạp', gift: 'gift card', hang: 'hạng', nhom: 'nhóm', qua: 'quà', ct: 'chương trình' };   // ANH-XEM-1: tên ảnh trong hộp xem + tên tệp tải về
export function OAnhThe({ api, loai, ma, anh, ten, laChu, onDoi, layTep }) {
  const [dang, setDang] = useState(false);
  const tenTep = [NHAN_LOAI[loai], ten].filter(Boolean).join(' ');
  const hinh = anh ? <img src={anh} alt="" width={40} height={40} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
    : loai === 'nhom' ? <HinhLy kich={26} /> : <BieuTuongThe loai={loai} co={22} />;
  const chon = async (e) => {
    const tep = e.target.files && e.target.files[0];
    e.target.value = '';   // chọn lại đúng tệp đó vẫn kích hoạt
    if (!tep) return;
    setDang(true);
    try {
      const r = await api.tai(loai, ma, tep);
      onDoi(r.anh);
      baoXong(`Đã đổi ảnh ${ten}`);
    } catch (err) { baoLoiTu('tải ảnh', err); } finally { setDang(false); }
  };
  const bo = async () => {
    setDang(true);
    try { await api.xoa(loai, ma); onDoi(null); baoXong(`Đã bỏ ảnh ${ten}`); } catch (err) { baoLoiTu('xoá ảnh', err); } finally { setDang(false); }
  };
  return (
    <span className="at-o" data-oanh={loai}>
      <BamXemAnh anh={anh} ten={`Ảnh ${tenTep}`} tenTep={tenTep} layTep={layTep}><span className="nc-anh-tron" style={anh ? undefined : { cursor: 'default' }}>{hinh}</span></BamXemAnh>
      {laChu && <label className="btn btn-outline nc-nho" aria-label={`Đổi ảnh ${ten}`}>{dang ? 'Đang lưu…' : anh ? 'Đổi ảnh' : 'Chọn ảnh'}
        <input type="file" accept="image/*" disabled={dang} onChange={chon} style={{ display: 'none' }} /></label>}
      {laChu && anh && <button type="button" className="btn btn-outline nc-nho" disabled={dang} onClick={bo}>Xoá ảnh</button>}
      <NutTaiAnh anh={anh} tenTep={tenTep} layTep={layTep} nho />
    </span>
  );
}

/** ANH-APP-1: ảnh một ô cố định màn Bán hàng (`ma` = một trong 8 mã ô cố định) — tự đọc ảnh hiện tại (`api.oCoDinh`), sửa qua OAnhThe loại "o". Đọc lỗi → chưa ảnh. */
export function OAnhCoDinh({ api, ma, ten, laChu, layTep }) {
  const [anh, setAnh] = useState(undefined);
  useEffect(() => { api.oCoDinh().then((o) => setAnh(o[ma] ?? null), () => setAnh(null)); }, [api, ma]);
  if (anh === undefined) return null;
  return (
    <div className="kho-nho" style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '0.5rem 0' }}>
      Ảnh ô {ten} — hiện ở thanh nhóm màn Bán hàng và trên web <OAnhThe api={api} loai="o" ma={ma} anh={anh} ten={`ô ${ten}`} laChu={laChu} onDoi={setAnh} layTep={layTep} />
    </div>
  );
}
