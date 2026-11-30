/**
 * KHO-1 → KHO-MON-1 — Món & công thức (Kho › Thiết lập). Danh sách theo nhóm món ở DanhSachMon.jsx; bấm món → MỘT màn sửa:
 *  - Thanh trên: "← Món & công thức" + "Kho › Thiết lập › Món & công thức › <tên>"; đang có thay đổi mà lui / đổi tab Kho → hộp hỏi trong màn
 *    (ThanhLuu ghi vào thayDoiKho — Kho/index.jsx hỏi khi đổi tab); đóng / tải lại trình duyệt → hộp beforeunload của trình duyệt (Q4).
 *  - Thanh Lưu dính đáy CHỈ khi có thay đổi (ThanhLuu + useThayDoi dùng chung). Lưu = MỘT yêu cầu POST / PUT /kho/mon (máy chủ kiểm quyền từng phần,
 *    một giao dịch). Topping đang dùng ra khỏi nhóm / món có topping vào nhóm Topping → máy chủ 409 CAN_XAC_NHAN → hỏi rồi gửi lại kèm xac_nhan_go.
 *  - Ảnh giữ đường riêng (ANH-MON-1: thu nhỏ ở máy, máy chủ kiểm + lưu ≤ 120 KB).
 */
import { useEffect, useMemo, useState } from 'react';
import { api } from '../../utils/api';
import { baoXong, baoLoiTu } from '../../components/thongBaoKho.js';   // BAO-1a
import ThanhLuu from '../../components/ThanhLuu';
import useThayDoi from '../../components/useThayDoi';
import DanhSachMon from './DanhSachMon';
import KhoiCongThuc, { dongGui } from './KhoiCongThuc';
import ToppingMon from './ToppingMon';
import ThanhLui from './ThanhLui';
import HopHoi from './HopHoi';
import { soGon } from './chung';   // KHO-GON-2 D5
import { thuNhoAnh, ANH_MON, CO_ANH, kb } from './anh';   // KHO-GON-2: thu nhỏ dùng chung

// Nhóm Topping = nhóm cố định — máy chủ đánh dấu co_dinh trong nhom_mon (utils/topping.js MA_NHOM_CO_DINH), màn không chép mã nhóm
const laNhomTopping = (dl, ma) => !!dl.nhom_mon.find((n) => n.ma === ma)?.co_dinh;
// Phần công thức (chỉ chủ quán) — chỉ gửi khi đổi; máy chủ kiểm quyền cùng tên trường (kho/mon.js PHAN_CONG_THUC)
const PHAN_CONG_THUC = ['kieu', 'dong', 'han_ngay', 'me_ra', 'me_ghi', 'cho_ban_thieu'];
const DON_VI_MON_MOI = 'ly';
const DON_VI_TOPPING = 'phần';

/** Ô ảnh trong màn sửa món: chọn / chụp → thu nhỏ → tải; hiện cỡ sau thu nhỏ; nút Xoá ảnh. Quyền do máy chủ kiểm (manage_settings). */
function AnhMonSua({ sp, onDoi }) {
  const [anh, setAnh] = useState(sp.anh || null);
  const [co, setCo] = useState(null);
  const [dang, setDang] = useState(false);
  const chon = async (e) => {
    const tep = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!tep || dang) return;
    setDang(true);
    try {
      const khoi = await thuNhoAnh(tep, ANH_MON);
      if (!khoi) throw new Error('Máy này không thu nhỏ được ảnh — thử ảnh khác');
      const kq = await api.request(`/products/${sp.id}/anh`, { method: 'PUT', headers: { 'Content-Type': khoi.type }, body: khoi });
      setAnh(kq.anh); setCo(kq.co); onDoi();
      baoXong(`Đã lưu ảnh ${sp.name}`);
    } catch (err) { baoLoiTu('tải ảnh', err); } finally { setDang(false); }
  };
  const xoa = async () => {
    if (dang) return;
    setDang(true);
    try { await api.delete(`/products/${sp.id}/anh`); setAnh(null); setCo(null); onDoi(); baoXong(`Đã xoá ảnh ${sp.name}`); }
    catch (err) { baoLoiTu('xoá ảnh', err); } finally { setDang(false); }
  };
  return (
    <div className="kho-hang" style={{ marginBottom: '0.75rem', alignItems: 'center' }}>
      <span style={{ width: 72, height: 72, borderRadius: 12, background: 'var(--vien)', overflow: 'hidden', flex: 'none', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
        {anh ? <img src={anh} alt="" width={72} height={72} style={{ objectFit: 'cover' }} /> : <span className="kho-nho">Chưa có</span>}
      </span>
      <label className="btn btn-outline">{dang ? 'Đang tải…' : anh ? 'Đổi ảnh' : 'Chọn / chụp ảnh'}
        <input type="file" disabled={dang} accept="image/*" onChange={chon} style={{ display: 'none' }} /></label>
      {anh && <button className="btn btn-outline" disabled={dang} onClick={xoa}>Xoá ảnh</button>}
      <span className="kho-nho">{co ? `Ảnh ${CO_ANH}×${CO_ANH} · ${kb(co)}` : `Ảnh được thu về ${CO_ANH}×${CO_ANH}`}</span>
    </div>
  );
}

export default function SanPham({ vaiTro }) {
  const chuQuan = vaiTro === 'owner';
  const quanLy = chuQuan || vaiTro === 'manager';
  const [dl, setDl] = useState(null);
  const [nl, setNl] = useState([]);
  const [loi, setLoi] = useState('');
  const [chon, setChon] = useState(null);   // id món | 'moi'

  const tai = () => Promise.all([api.get('/kho/san-pham'), api.get('/kho/nguyen-lieu')])
    .then(([sp, n]) => { setDl(sp); setNl(n.nguyen_lieu); return sp; }).catch((e) => setLoi(e.message));
  useEffect(() => { tai(); }, []);

  if (!dl) return loi ? <div className="kho-loi">{loi}</div> : <p className="text-gray">Đang tải…</p>;
  const sp = chon === 'moi' ? null : dl.san_pham.find((p) => p.id === chon);
  if (chon != null && (chon === 'moi' || sp)) {
    return <SuaMon key={chon} sp={sp} dl={dl} nl={nl} chuQuan={chuQuan} tai={tai} dong={() => setChon(null)} moMon={setChon} />;
  }
  return <DanhSachMon dl={dl} quanLy={quanLy} onMo={setChon} onThem={() => setChon('moi')} tai={tai} />;
}

/** Dữ liệu món → giá trị các ô của màn sửa (cũng là ảnh chụp để so "có thay đổi"). */
function oCua(sp, dl) {
  const laTp = laNhomTopping(dl, sp?.category);
  // Dữ liệu cũ: id trong danh sách mà món đó KHÔNG CÒN là topping → rơi ngay lúc nạp (cùng vị từ quầy / máy chủ: la_topping) — người dùng không có chip
  // để bỏ tick id đó (soát lần 2). Topping còn là topping nhưng đã ẩn thì giữ — hiện chip "· đã ẩn" để bỏ tick.
  const dsLaTopping = new Set(dl.san_pham.filter((p) => p.la_topping).map((p) => p.id));
  const tpHopLe = laTp ? [] : (sp?.topping_cho_mon || []).filter((id) => dsLaTopping.has(id));
  return {
    name: sp?.name ?? '', category: sp?.category ?? (dl.nhom_mon.find((n) => !n.co_dinh)?.ma || ''), price: sp?.price == null ? '' : String(sp.price), unit: sp?.unit || DON_VI_MON_MOI,
    is_active: sp ? Number(sp.is_active) === 1 : true,
    kieu: sp?.kieu ?? 'chua_dinh_luong', han_ngay: sp?.han_ngay == null ? '' : String(sp.han_ngay), me_ra: sp?.me_ra == null ? '' : String(sp.me_ra),
    me_ghi: sp?.me_ghi ?? '', cho_ban_thieu: Number(sp?.cho_ban_thieu) === 1,
    dong: (sp?.cong_thuc || []).map((d) => (d.nguyen_lieu_id ? { loai: 'nl', id: d.nguyen_lieu_id, so: soGon(d.luong_hien) } : { loai: 'sp', id: d.thanh_phan_id, so: soGon(d.luong) })),
    co_tp: tpHopLe.length > 0, topping: tpHopLe,
    ghi_chu_nhanh: sp?.ghi_chu_nhanh || [],
    ban_rieng: sp?.gia_ban_rieng != null, gia_ban_rieng: sp?.gia_ban_rieng == null ? '' : String(sp.gia_ban_rieng),
    mon_duoc_them: sp ? dl.san_pham.filter((p) => !p.la_topping && (p.topping_cho_mon || []).includes(sp.id)).map((p) => p.id) : [],
  };
}

function SuaMon({ sp, dl, nl, chuQuan, tai, dong, moMon }) {
  const goc = useMemo(() => oCua(sp, dl), [sp, dl]);
  const [f, setF] = useState(goc);
  const [coDoi, chup] = useThayDoi(f);
  const [dang, setDang] = useState(false);
  const [hoi, setHoi] = useState(null);
  const [donViKhac, setDonViKhac] = useState(null);   // null | chuỗi đang gõ "+ Khác"
  const [nhomMoi, setNhomMoi] = useState(null);   // null | tên nhóm đang gõ "+ Tạo nhóm mới…"
  useEffect(() => { chup(goc); }, [goc]);
  useEffect(() => {   // Q4: đóng / tải lại trang khi chưa lưu → trình duyệt hỏi (không vẽ được hộp riêng)
    if (!coDoi) return undefined;
    const chan = (e) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', chan);
    return () => window.removeEventListener('beforeunload', chan);
  }, [coDoi]);

  const nlTheo = useMemo(() => new Map(nl.map((n) => [n.id, n])), [nl]);
  const laTp = laNhomTopping(dl, f.category);
  const doi = (gt) => setF((x) => ({ ...x, ...gt }));
  const doiNhom = (ma) => doi({ category: ma, ...(laNhomTopping(dl, ma) && f.unit === DON_VI_MON_MOI && { unit: DON_VI_TOPPING }) });
  const tenNhom = dl.nhom_mon.find((n) => n.ma === f.category)?.ten;
  const donVi = [...new Set([...dl.don_vi_ban, f.unit].filter(Boolean))];
  const lui = () => (coDoi
    ? setHoi({ tieuDe: 'Chưa lưu thay đổi', loi: 'Bạn đã sửa món này mà chưa bấm Lưu. Quay lại thì các thay đổi sẽ mất.', dongY: 'Bỏ thay đổi, quay lại', onDongY: dong })
    : dong());

  // Soát lần 1 (K5): chỉ gửi phần ĐÃ ĐỔI — dữ liệu cũ (tên trùng, đơn vị dài, danh sách có topping / món đã ẩn) không chặn các lần lưu khác.
  const khac = (c) => !sp || JSON.stringify(f[c]) !== JSON.stringify(goc[c]);
  const than = () => {
    const b = {};
    if (khac('name')) b.name = f.name;
    if (khac('category')) b.category = f.category;
    if (khac('unit')) b.unit = f.unit;
    if (khac('is_active')) b.is_active = f.is_active ? 1 : 0;
    if (khac('price') && f.price !== '') b.price = Number(f.price);
    if (laTp) {
      if (khac('ban_rieng') || khac('gia_ban_rieng')) b.gia_ban_rieng = f.ban_rieng ? Number(f.gia_ban_rieng) : null;
      if (khac('mon_duoc_them')) b.mon_duoc_them = f.mon_duoc_them;
    } else {
      if (khac('co_tp') || khac('topping')) b.topping_cho_mon = f.co_tp ? f.topping : [];
      if (khac('ghi_chu_nhanh')) b.ghi_chu_nhanh = f.ghi_chu_nhanh;
    }
    if (chuQuan && PHAN_CONG_THUC.some(khac)) {
      Object.assign(b, { kieu: f.kieu, cong_thuc: dongGui(f.dong, nlTheo), han_ngay: f.kieu === 'lam_san' && f.han_ngay !== '' ? Number(f.han_ngay) : null,
        cho_ban_thieu: f.kieu === 'pha_tai_cho' && f.cho_ban_thieu ? 1 : 0 });
      if (f.kieu === 'lam_san') Object.assign(b, { me_ra: f.me_ra === '' ? null : Number(f.me_ra), me_ghi: f.me_ghi });
    }
    return b;
  };
  const luu = async (xacNhan = false) => {
    if (dang) return;
    setDang(true);
    try {
      const b = { ...than(), ...(xacNhan && { xac_nhan_go: true }) };
      const r = sp ? await api.put(`/kho/mon/${sp.id}`, b) : await api.post('/kho/mon', b);
      baoXong(sp ? `Đã lưu ${f.name}` : `Đã thêm món ${f.name}`);
      const moi = await tai();
      if (!sp) moMon(r.id);
      else if (moi) setF(oCua(moi.san_pham.find((p) => p.id === sp.id), moi));   // ô = số máy chủ giữ → thanh Lưu tắt
    } catch (e) {
      if (e.code === 'CAN_XAC_NHAN') {
        setHoi({ tieuDe: 'Vẫn chuyển nhóm?', loi: `${e.message}${e.ten?.length ? `: ${e.ten.join(', ')}` : ''}.`, dongY: 'Vẫn chuyển', onDongY: () => luu(true) });
      } else baoLoiTu(sp ? 'lưu món' : 'thêm món', e);
    } finally { setDang(false); }
  };
  const taoNhom = async () => {
    try { const r = await api.post('/products/nhom', { ten: nhomMoi }); setNhomMoi(null); await tai(); doiNhom(r.nhom.ma); baoXong(`Đã tạo nhóm ${r.nhom.ten}`); }
    catch (e) { baoLoiTu('tạo nhóm', e); }
  };
  const themDonVi = () => { const x = donViKhac.trim().toLowerCase(); if (x) doi({ unit: x }); setDonViKhac(null); };

  return (
    <div>
      <ThanhLui ten="Món & công thức" duong={`Kho › Thiết lập › Món & công thức › ${f.name || 'Món mới'}`} onLui={lui} />
      <div className="card" style={{ padding: '1rem', marginBottom: '0.75rem' }}>
        <h3 className="card-title">{sp ? 'Thông tin bán' : 'Thêm món'}</h3>
        {sp && <AnhMonSua sp={sp} onDoi={tai} />}
        <div className="kho-form">
          <label>Tên món<input className="input" value={f.name} onChange={(e) => doi({ name: e.target.value })} /></label>
          <label>Nhóm (tab ở màn Bán hàng và App)
            <select className="input" value={f.category} onChange={(e) => (e.target.value === '__moi' ? setNhomMoi('') : doiNhom(e.target.value))}>
              {!f.category && <option value="">— chọn nhóm —</option>}
              {dl.nhom_mon.map((n) => <option key={n.ma} value={n.ma}>{n.ten}</option>)}
              {f.category && !dl.nhom_mon.some((n) => n.ma === f.category) && <option value={f.category}>{f.category}</option>}
              <option value="__moi">+ Tạo nhóm mới…</option>
            </select></label>
          {nhomMoi != null && (
            <div className="kho-hang">
              <input className="input" autoFocus maxLength={40} placeholder="Tên nhóm mới" value={nhomMoi} onChange={(e) => setNhomMoi(e.target.value)} />
              <button type="button" className="btn btn-primary" disabled={!nhomMoi.trim()} onClick={taoNhom}>Tạo</button>
              <button type="button" className="btn btn-outline" onClick={() => setNhomMoi(null)}>Huỷ</button>
            </div>
          )}
          <label>{laTp ? 'Giá thêm vào ly (đồng / phần)' : 'Giá bán (đồng)'}
            <input className="input" type="number" min="0" step="1000" inputMode="numeric" value={f.price} onChange={(e) => doi({ price: e.target.value })} /></label>
        </div>
        <div className="kho-nho" style={{ margin: '0.75rem 0 0.4rem' }}>Bán theo (mặc định {laTp ? DON_VI_TOPPING : DON_VI_MON_MOI})</div>
        <div className="kho-chip-hang" role="group" aria-label="Bán theo">
          {donVi.map((d) => <button key={d} type="button" className="kho-chip" aria-pressed={f.unit === d} onClick={() => doi({ unit: d })}>{d}</button>)}
          {donViKhac == null
            ? <button type="button" className="kho-chip" onClick={() => setDonViKhac('')}>+ Khác</button>
            : <>
              <input className="input" autoFocus maxLength={12} style={{ maxWidth: '8rem' }} placeholder="vd hũ" value={donViKhac} onChange={(e) => setDonViKhac(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') themDonVi(); }} />
              <button type="button" className="btn btn-sm btn-outline" onClick={themDonVi}>Thêm</button>
            </>}
        </div>
        <label className="kho-cong-tac">
          <input type="checkbox" checked={f.is_active} onChange={(e) => doi({ is_active: e.target.checked })} />
          <span><b>Đang bán</b><small>Tắt = ẩn khỏi quầy và App</small></span>
        </label>
      </div>
      <KhoiCongThuc f={f} doi={doi} chuQuan={chuQuan} nl={nl} dsMon={dl.san_pham} spId={sp?.id} banTheo={f.unit} />
      <ToppingMon f={f} doi={doi} laTp={laTp} spId={sp?.id} tenNhom={tenNhom} coDoi={coDoi}
        dsTopping={dl.san_pham.filter((p) => p.la_topping && p.id !== sp?.id && (p.is_active || goc.topping.includes(p.id)))}
        dsMonThuong={dl.san_pham.filter((p) => !p.la_topping && p.is_active)} />
      <ThanhLuu id="kho-mon" coDoi={coDoi} dangLuu={dang} onLuu={() => luu(false)} onBo={() => (sp ? setF(goc) : dong())} />
      <HopHoi hoi={hoi} onO={() => setHoi(null)} />
    </div>
  );
}
