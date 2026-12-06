/**
 * KH-SP-1 — thông tin ngắn của món. Hai phần dùng chung:
 *  - NutThongTin: dấu ⓘ + thẻ xem ở màn Bán hàng (cũ VÀ mới). Món không có thông tin thì không vẽ gì; chạm ⓘ không thêm món vào giỏ.
 *  - FormThongTinMon: ô nhập ở Cài đặt → Sản phẩm (nút bấm nhu cầu / thể chất, 3 ô chữ có đếm ký tự còn lại, lưu một lần).
 * Mã + giới hạn: utils/thongTinMon.js (giống máy chủ). Tiền / luồng bán không đi qua đây.
 * NHU-CAU-1: danh sách nhu cầu đọc từ máy chủ (nhuCauApi.doc) — quầy đọc một lần khi mở thẻ ⓘ đầu tiên (giữ trong trang, Cài đặt sửa xong thì quenNhuCau);
 * form Nhập đọc mới mỗi lần mở.
 */
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { productsApi, nhuCauApi } from '../utils/api';
import { baoXong, baoLoiTu } from './thongBaoKho.js';   // BAO-1a
import { THE_CHAT, GIOI_HAN, tenNhuCau, tenTheChat, demKyTu, coThongTin } from '../utils/thongTinMon';

const dung = (e) => e.stopPropagation();
const CHU = [['mo_ta', 'Mô tả'], ['cong_dung', 'Công dụng'], ['thanh_phan', 'Thành phần']];

let hua = null;   // danh sách nhu cầu của quầy — một yêu cầu cho cả trang; lỗi thì lần mở sau đọc lại
const docNhuCau = () => (hua = hua || nhuCauApi.doc().then((r) => r.nhu_cau || []).catch((e) => { hua = null; throw e; }));
/** Cài đặt › Nhu cầu gọi sau khi lưu / xoá / đổi ảnh — thẻ ⓘ mở lần sau đọc tên mới. */
export const quenNhuCau = () => { hua = null; };

export function NutThongTin({ mon, kieu }) {
  const [mo, setMo] = useState(false);
  const [dsNc, setDsNc] = useState(null);   // null = chưa có tên → chưa hiện dòng Nhu cầu (không hiện mã thô)
  if (!coThongTin(mon)) return null;
  const dong = (e) => { e.stopPropagation(); setMo(false); };
  const moThe = (e) => {
    e.stopPropagation(); setMo(true);
    docNhuCau().then(setDsNc).catch((loi) => console.error('đọc danh sách nhu cầu:', loi.message));
  };
  const nhuCau = dsNc ? (mon.nhu_cau || []).filter((ma) => dsNc.some((x) => x.ma === ma)).map((ma) => tenNhuCau(ma, dsNc)) : [];
  return (
    <>
      <span
        role="button" tabIndex={0} aria-label={`Thông tin ${mon.name}`} title="Thông tin món"
        onClick={moThe}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); moThe(e); } }}
        style={{ position: 'absolute', width: 22, height: 22, lineHeight: '22px', textAlign: 'center', borderRadius: '50%', background: '#e0f2fe',
          color: '#0369a1', fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer', ...kieu }}
      >ⓘ</span>
      {mo && createPortal(
        <div onClick={dong} style={{ position: 'fixed', inset: 0, zIndex: 1200, background: 'rgba(0,0,0,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
          <div onClick={dung} style={{ background: '#fff', borderRadius: 12, padding: '1rem', maxWidth: 360, width: '100%', maxHeight: '80vh', overflowY: 'auto', boxShadow: '0 8px 30px rgba(0,0,0,0.25)' }}>
            <div style={{ fontWeight: 700, marginBottom: 8 }}>{mon.name}</div>
            <DongThongTin ten="Nhu cầu" noiDung={nhuCau.join(' · ')} />
            <DongThongTin ten="Thể chất hợp" noiDung={(mon.the_chat || []).map(tenTheChat).join(' · ')} />
            {CHU.map(([cot, ten]) => <DongThongTin key={cot} ten={ten} noiDung={mon[cot]} />)}
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}

const DongThongTin = ({ ten, noiDung }) => (noiDung ? (
  <div style={{ marginBottom: 6, fontSize: '0.9rem' }}><b style={{ color: '#475569' }}>{ten}: </b>{noiDung}</div>
) : null);

const nutChon = (bat) => ({
  fontSize: '0.8rem', padding: '3px 10px', borderRadius: 12, marginRight: 6, marginBottom: 6, cursor: 'pointer',
  background: bat ? '#dcfce7' : 'transparent', color: bat ? '#166534' : '#6b7280', border: bat ? '1px solid #86efac' : '1px dashed #d1d5db',
});

/** mon: một dòng của productsApi.list (có sx_product_type / sx_product_id). onXong(thongTinMoi) sau khi lưu thành công. */
export function FormThongTinMon({ mon, onXong }) {
  const [nhuCau, setNhuCau] = useState(mon.nhu_cau || []);
  const [theChat, setTheChat] = useState(mon.the_chat || []);
  const [chu, setChu] = useState({ mo_ta: mon.mo_ta || '', cong_dung: mon.cong_dung || '', thanh_phan: mon.thanh_phan || '' });
  const [dangLuu, setDangLuu] = useState(false);
  const [dsNc, setDsNc] = useState(null);   // danh sách nhu cầu (cả nhu cầu đang ẩn) — null = chưa tải được

  useEffect(() => {
    let song = true;
    nhuCauApi.doc().then((r) => { if (song) setDsNc(r.nhu_cau || []); }).catch((e) => baoLoiTu('tải danh sách nhu cầu', e));
    return () => { song = false; };
  }, []);

  const bat = (ds, set, ma) => { set(ds.includes(ma) ? ds.filter((x) => x !== ma) : [...ds, ma]); };
  const luu = async () => {
    setDangLuu(true);
    // Chưa tải được danh sách → KHÔNG gửi nhu_cau (máy chủ giữ nguyên tick cũ). Có danh sách → gửi mã còn trong bảng (gồm mã đang ẩn).
    const nc = dsNc ? { nhu_cau: nhuCau.filter((ma) => dsNc.some((x) => x.ma === ma)) } : {};
    try {
      const kq = await productsApi.updateThongTin({ sx_product_type: mon.sx_product_type, sx_product_id: mon.sx_product_id, name: mon.name, code: mon.code, ...nc, the_chat: theChat, ...chu });
      baoXong(`Đã lưu thông tin món ${mon.name}`);
      onXong?.({ nhu_cau: kq.nhu_cau, the_chat: kq.the_chat, mo_ta: kq.mo_ta, cong_dung: kq.cong_dung, thanh_phan: kq.thanh_phan });
    } catch (e) {
      baoLoiTu('lưu thông tin món', e);
    } finally {
      setDangLuu(false);
    }
  };
  const nhomNut = (tieuDe, ds, chon, set) => (
    <div style={{ marginBottom: 6 }}>
      <div style={{ fontSize: '0.8rem', color: '#6b7280', marginBottom: 4 }}>{tieuDe}</div>
      {ds.map((x) => <button key={x.ma} type="button" data-ma={x.ma} style={nutChon(chon.includes(x.ma))} onClick={() => bat(chon, set, x.ma)}>
        {x.ten}{x.hien === 0 ? ' (ẩn ở App)' : ''}</button>)}
    </div>
  );
  return (
    <div style={{ padding: '0.5rem 0.25rem' }}>
      {dsNc ? nhomNut('Nhu cầu', dsNc, nhuCau, setNhuCau)
        : <div style={{ fontSize: '0.8rem', color: '#6b7280', marginBottom: 6 }}>Nhu cầu: chưa tải được danh sách — lưu lúc này giữ nguyên nhu cầu cũ của món.</div>}
      {nhomNut('Thể chất hợp', THE_CHAT, theChat, setTheChat)}
      {CHU.map(([cot, ten]) => (
        <label key={cot} style={{ display: 'block', marginBottom: 6 }}>
          <span style={{ fontSize: '0.8rem', color: '#6b7280' }}>{ten} — còn {GIOI_HAN[cot] - demKyTu(chu[cot].trim())} ký tự</span>
          <textarea className="input" rows={2} style={{ width: '100%' }} value={chu[cot]}
            onChange={(e) => setChu({ ...chu, [cot]: e.target.value })} />
        </label>
      ))}
      <button type="button" className="btn btn-primary" onClick={luu}
        disabled={dangLuu || CHU.some(([cot]) => demKyTu(chu[cot].trim()) > GIOI_HAN[cot])}>
        {dangLuu ? 'Đang lưu...' : 'Lưu thông tin món'}
      </button>
    </div>
  );
}
