/**
 * KH-SP-1 · THONG-TIN-MON-1 — thông tin món cho khách. Hai phần dùng chung:
 *  - NutThongTin: dấu ⓘ + thẻ xem ở màn Bán hàng (cũ VÀ mới). Món không có thông tin thì không vẽ gì; chạm ⓘ không thêm món vào giỏ.
 *  - FormThongTinMon: khối "Mô tả hiển thị trên web" của trang món Kho (Kho/ThongTinKhach.jsx — MỘT chỗ sửa, THONG-TIN-MON-1): mô tả ngắn, thành phần,
 *    công dụng, nhu cầu, hợp thể chất, giới thiệu dài (nhiều dòng), link video YouTube; đếm ký tự còn lại, lưu một lần. chiXem: không quyền → ô khoá, không nút Lưu.
 * Mã + giới hạn: utils/thongTinMon.js (giống máy chủ). Tiền / luồng bán không đi qua đây.
 * NHU-CAU-1: danh sách nhu cầu đọc từ máy chủ (nhuCauApi.doc) — quầy đọc một lần khi mở thẻ ⓘ đầu tiên (giữ trong trang, Cài đặt sửa xong thì quenNhuCau);
 * form Nhập đọc mới mỗi lần mở.
 * NHAN-MON-1: hàng ô tích "Nhãn món" (danh sách nhuCauApi.nhan — cả nhãn ẩn; tối đa toi_da của máy chủ: tích thêm → không thêm + dòng nhắc). Lưu chung
 * nút Lưu (`nhan[]` trong PUT /products/thong-tin); chưa tải được danh sách → KHÔNG gửi `nhan` (máy chủ giữ tích cũ).
 */
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { productsApi, nhuCauApi } from '../utils/api';
import { baoXong, baoLoiTu } from './thongBaoKho.js';   // BAO-1a
import { THE_CHAT, GIOI_HAN, tenNhuCau, tenTheChat, demKyTu, coThongTin } from '../utils/thongTinMon';
import { useChuaLuu } from './ThanhLuu';   // QUAN-TT-1: còn thay đổi chưa lưu → lui / đổi tab / đóng trang hỏi
import { coThayDoi } from '../utils/chuaLuu';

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

/** Ô chữ của form theo thứ tự phiếu THONG-TIN-MON-1 (nhu cầu + thể chất xen giữa — xem thân form). Giới hạn: GIOI_HAN (= máy chủ). */
const O_CHU = { mo_ta: 'Mô tả ngắn', thanh_phan: 'Thành phần', cong_dung: 'Công dụng', gioi_thieu: 'Giới thiệu dài' };
/** NHAN-RO-1: mỗi ô nói rõ chữ hiện ở đâu (web = App KH tuquyduong.com — hợp đồng /api/kh v4 · v37 · v42; quầy = thẻ ⓘ của NutThongTin ở trên). */
const WEB_QUAY = 'Hiện trên web + thẻ ⓘ ở quầy';
const GOI_Y = { mo_ta: WEB_QUAY, thanh_phan: WEB_QUAY, cong_dung: WEB_QUAY, nhu_cau: 'Khách lọc món theo nhu cầu trên web + thẻ ⓘ ở quầy', the_chat: WEB_QUAY,
  gioi_thieu: 'Chỉ trên web — đoạn giới thiệu, giữ xuống dòng', youtube: 'Chỉ trên web — nút xem video' };
const goiY = (o) => <span style={{ display: 'block', fontSize: '0.75rem', color: '#94a3b8', marginBottom: 2 }}>{GOI_Y[o]}</span>;   // span: nằm trong <label>

const giaTriForm = (m) => ({ nhuCau: [...(m.nhu_cau || [])].sort(), theChat: [...(m.the_chat || [])].sort(), nhan: [...(m.nhan || [])].sort((a, b) => a - b),
  chu: Object.fromEntries([...Object.keys(O_CHU), 'youtube'].map((cot) => [cot, m[cot] || ''])) });

/** mon: { sx_product_type, sx_product_id, name, code, nhu_cau[], the_chat[], mo_ta, cong_dung, thanh_phan, gioi_thieu, youtube, nhan[] (id — NHAN-MON-1) }.
 *  onXong(thongTinMoi) sau khi lưu thành công. chiXem: người không có sua_mon_gia — chỉ xem. onDoi(coDoi): báo còn / hết thay đổi chưa lưu (QUAN-TT-1). */
export function FormThongTinMon({ mon, onXong, onDoi, chiXem = false }) {
  const [goc, setGoc] = useState(() => giaTriForm(mon));   // lúc mở / lưu xong — so để biết "còn thay đổi chưa lưu"
  const [nhuCau, setNhuCau] = useState(goc.nhuCau);
  const [theChat, setTheChat] = useState(goc.theChat);
  const [chu, setChu] = useState(goc.chu);
  const [nhan, setNhan] = useState(goc.nhan);   // NHAN-MON-1: id nhãn đã tích
  const coDoi = !chiXem && coThayDoi(goc, { nhuCau: [...nhuCau].sort(), theChat: [...theChat].sort(), nhan: [...nhan].sort((a, b) => a - b), chu });   // bỏ tích rồi tích lại: thứ tự đổi, nội dung không
  useChuaLuu('thong-tin-mon', coDoi);
  useEffect(() => { onDoi?.(coDoi); }, [coDoi]);
  const [dangLuu, setDangLuu] = useState(false);
  const [dsNc, setDsNc] = useState(null);   // danh sách nhu cầu (cả nhu cầu đang ẩn) — null = chưa tải được
  const [dsNhan, setDsNhan] = useState(null);   // NHAN-MON-1: { ds (cả nhãn ẩn), toiDa } — null = chưa tải được
  const [nhac, setNhac] = useState(false);   // đã chạm nhãn vượt tối đa → dòng nhắc

  useEffect(() => {
    let song = true;
    nhuCauApi.doc().then((r) => { if (song) setDsNc(r.nhu_cau || []); }).catch((e) => baoLoiTu('tải danh sách nhu cầu', e));
    nhuCauApi.nhan().then((r) => { if (song && Array.isArray(r?.nhan)) setDsNhan({ ds: r.nhan, toiDa: r.toi_da }); }).catch((e) => baoLoiTu('tải danh sách nhãn món', e));
    return () => { song = false; };
  }, []);

  const conLai = (cot) => GIOI_HAN[cot] - demKyTu(chu[cot].trim());
  const bat = (ds, set, ma) => { set(ds.includes(ma) ? ds.filter((x) => x !== ma) : [...ds, ma]); };
  const nhanCon = () => nhan.filter((id) => dsNhan.ds.some((x) => x.id === id));   // bỏ id nhãn đã xoá
  const batNhan = (id) => {
    if (nhan.includes(id)) { setNhan(nhan.filter((x) => x !== id)); setNhac(false); return; }
    if (nhanCon().length >= dsNhan.toiDa) { setNhac(true); return; }
    setNhan([...nhan, id]);
  };
  const luu = async () => {
    setDangLuu(true);
    // Chưa tải được danh sách → KHÔNG gửi nhu_cau (máy chủ giữ nguyên tick cũ). Có danh sách → gửi mã còn trong bảng (gồm mã đang ẩn).
    const nc = dsNc ? { nhu_cau: nhuCau.filter((ma) => dsNc.some((x) => x.ma === ma)) } : {};
    if (dsNhan) nc.nhan = nhanCon();   // NHAN-MON-1: cùng luật — chưa tải danh sách thì không gửi
    try {
      const kq = await productsApi.updateThongTin({ sx_product_type: mon.sx_product_type, sx_product_id: mon.sx_product_id, name: mon.name, code: mon.code, ...nc, the_chat: theChat, ...chu });
      baoXong(`Đã lưu thông tin món ${mon.name}`);
      const moi = giaTriForm({ ...mon, ...kq });   // số máy chủ giữ (link dạng chuẩn…) → form + gốc mới, hết "chưa lưu"
      setGoc(moi); setNhuCau(moi.nhuCau); setTheChat(moi.theChat); setChu(moi.chu); setNhan(moi.nhan); setNhac(false);
      onXong?.({ nhu_cau: kq.nhu_cau, the_chat: kq.the_chat, mo_ta: kq.mo_ta, cong_dung: kq.cong_dung, thanh_phan: kq.thanh_phan, gioi_thieu: kq.gioi_thieu, youtube: kq.youtube, nhan: kq.nhan });
    } catch (e) {
      baoLoiTu('lưu thông tin món', e);   // YOUTUBE_SAI / QUA_DAI: lời của máy chủ
    } finally {
      setDangLuu(false);
    }
  };
  const nhomNut = (o, tieuDe, ds, chon, set) => (
    <div data-o={o} style={{ marginBottom: 6 }}>
      <div style={{ fontSize: '0.8rem', color: '#6b7280' }}>{tieuDe}</div>
      {goiY(o)}
      {ds.map((x) => <button key={x.ma} type="button" data-ma={x.ma} disabled={chiXem} style={nutChon(chon.includes(x.ma))} onClick={() => bat(chon, set, x.ma)}>
        {x.ten}{x.hien === 0 ? ' (đang ẩn trên web)' : ''}</button>)}
    </div>
  );
  const oChu = (cot, rows = 2) => (
    <label data-o={cot} style={{ display: 'block', marginBottom: 6 }}>
      <span style={{ fontSize: '0.8rem', color: '#6b7280' }}>{O_CHU[cot]} — còn {conLai(cot)} ký tự</span>
      {goiY(cot)}
      <textarea className="input" rows={rows} style={{ width: '100%' }} value={chu[cot]} disabled={chiXem}
        onChange={(e) => setChu({ ...chu, [cot]: e.target.value })} />
    </label>
  );
  return (
    <div style={{ padding: '0.5rem 0.25rem' }}>
      {oChu('mo_ta')}
      {oChu('thanh_phan')}
      {oChu('cong_dung')}
      {dsNc ? nhomNut('nhu_cau', 'Nhu cầu', dsNc, nhuCau, setNhuCau)
        : <div data-o="nhu_cau" style={{ fontSize: '0.8rem', color: '#6b7280', marginBottom: 6 }}>Nhu cầu: chưa tải được danh sách — lưu lúc này giữ nguyên nhu cầu cũ của món.</div>}
      {dsNhan ? (
        <div data-khoi="nhan" style={{ marginBottom: 6 }}>
          <div style={{ fontSize: '0.8rem', color: '#6b7280' }}>Nhãn món (mỗi món tối đa {dsNhan.toiDa})</div>
          <span style={{ display: 'block', fontSize: '0.75rem', color: '#94a3b8', marginBottom: 2 }}>Chip cạnh tên món ở màn Bán hàng + trên web</span>
          {dsNhan.ds.map((x) => <button key={x.id} type="button" data-nhan={x.id} disabled={chiXem} style={nutChon(nhan.includes(x.id))} onClick={() => batNhan(x.id)}>
            {x.ten}{x.hien === 0 ? ' (đang ẩn)' : ''}</button>)}
          {nhac && <div data-viec="nhac-toi-da" style={{ fontSize: '0.75rem', color: '#b45309' }}>Tối đa {dsNhan.toiDa} nhãn — bỏ tích một nhãn trước</div>}
        </div>
      ) : <div data-khoi="nhan" style={{ fontSize: '0.8rem', color: '#6b7280', marginBottom: 6 }}>Nhãn món: chưa tải được danh sách — lưu lúc này giữ nguyên nhãn cũ của món.</div>}
      {nhomNut('the_chat', 'Hợp thể chất', THE_CHAT, theChat, setTheChat)}
      {oChu('gioi_thieu', 6)}
      <label data-o="youtube" style={{ display: 'block', marginBottom: 6 }}>
        <span style={{ fontSize: '0.8rem', color: '#6b7280' }}>Link video YouTube</span>
        {goiY('youtube')}
        <input className="input" type="url" inputMode="url" style={{ width: '100%' }} placeholder="Dán link YouTube của món (youtube.com hoặc youtu.be)"
          value={chu.youtube} disabled={chiXem} onChange={(e) => setChu({ ...chu, youtube: e.target.value })} />
      </label>
      {!chiXem && (
        <button type="button" className="btn btn-primary" onClick={luu} disabled={dangLuu || Object.keys(chu).some((cot) => conLai(cot) < 0)}>
          {dangLuu ? 'Đang lưu...' : 'Lưu thông tin món'}
        </button>
      )}
    </div>
  );
}
