/**
 * KHO-1 → KHO-MON-1 — Món & công thức (Kho › Thiết lập). Danh sách theo nhóm món ở DanhSachMon.jsx; bấm món → MỘT màn sửa:
 *  - Thanh trên: "← Món & công thức" + "Kho › Thiết lập › Món & công thức › <tên>"; đang có thay đổi mà lui / đổi tab Kho → hộp hỏi trong màn
 *    (ThanhLuu ghi vào thayDoiKho — Kho/index.jsx hỏi khi đổi tab); đóng / tải lại trình duyệt → hộp beforeunload của trình duyệt (Q4).
 *  - Thanh Lưu dính đáy CHỈ khi có thay đổi (ThanhLuu + useThayDoi dùng chung). Lưu = MỘT yêu cầu POST / PUT /kho/mon (máy chủ kiểm quyền từng phần,
 *    một giao dịch). Topping đang dùng ra khỏi nhóm / món có topping vào nhóm Topping → máy chủ 409 CAN_XAC_NHAN → hỏi rồi gửi lại kèm xac_nhan_go.
 *  - Ảnh giữ đường riêng (ANH-MON-1 → ANH-MON-2: thu nhỏ ở máy, tối đa 1000 × 1000, tự hạ chất lượng; máy chủ kiểm + lưu ≤ 200 KB).
 *  - KHO-THE-1: C2 dòng xanh "Đang bán ở quầy" / đỏ "Chưa bán được: …" (máy chủ /kho/mon/:id/trang-thai — đúng vị từ quầy, theo dữ liệu ĐÃ LƯU; chủ quán 5A:
 *    hết hàng là dòng vàng riêng), bấm lý do → cuộn tới ô. C3 khối ít dùng gập dưới "Thêm chi tiết ▸" (chỉ gập — thân gửi đi không đổi; có giá trị → mở sẵn). KHO-TOPPING-HIEN-1: khối Topping KHÔNG gập nữa (luôn hiện sau Cách pha).
 *    C4 ô ảnh hiện cả khi "+ Thêm món": giữ ảnh, Lưu = tạo món MỘT lần rồi tải ảnh (luuMonKemAnh — ảnh lỗi không tạo món hai lần).
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { api } from '../../utils/api';
import { baoXong, baoLoiTu } from '../../components/thongBaoKho.js';   // BAO-1a
import ThanhLuu from '../../components/ThanhLuu';
import useThayDoi from '../../components/useThayDoi';
import DanhSachMon from './DanhSachMon';
import KhoiCongThuc, { dongGui } from './KhoiCongThuc';
import KhoiCachPha from './KhoiCachPha';   // HUONG-DAN-PHA-1
import ToppingMon from './ToppingMon';
import GiaTheoHang from './GiaTheoHang';   // BH-3: dòng "Giá theo hạng" dưới ô giá — số do máy chủ tính
import ThanhLui from './ThanhLui';
import HopHoi from './HopHoi';
import { coChuaLuu } from '../../components/thayDoiKho.js';
import XoaMon from './XoaMon';   // XOA-MON-1
import ThongTinKhach from './ThongTinKhach';   // THONG-TIN-MON-1: mô tả hiển thị trên web — MỘT chỗ sửa
import BangCo from './BangCo';   // CO-LY-1
import BanTrenSan, { PinBanSan, useBanSan } from '../Kenh/BanTrenSan';   // COMBO-1d: bán trên sàn nào, giá bao nhiêu — ngay trong form món
import { laLoiPin, laLoiPinDuyet } from '../../components/loiPin.js';
import { oCua, HE_SO_DIEM, chuHeSo, dongTinhDiem, buocCuaO, laNhomTopping, DON_VI_MON_MOI, kieuSauDoiNhom, luuMonKemAnh, luuAnhVe, coLoiCongThuc } from './chung';   // KHO-MON-1: ô của màn sửa món (hàm thuần — bài thử gọi thật)
import { thuNhoAnh, ANH_MON, CO_ANH, kb } from './anh';   // KHO-GON-2: thu nhỏ dùng chung
import { BamXemAnh, NutTaiAnh } from '../../components/XemAnh';   // ANH-XEM-1: bấm ảnh = xem to

// Phần công thức (chỉ chủ quán) — chỉ gửi khi đổi; máy chủ kiểm quyền cùng tên trường (kho/mon.js PHAN_CONG_THUC)
const PHAN_CONG_THUC = ['kieu', 'dong', 'han_ngay', 'me_ra', 'me_ghi', 'cho_ban_thieu'];
const DON_VI_TOPPING = 'phần';
/** C2: mã lý do (máy chủ) → id ô để cuộn tới. */
const O_LY_DO = { CHUA_GIA: 'kho-o-gia', CHUA_CACH_LAM: 'kho-o-cach-lam', CONG_THUC_RONG: 'kho-o-cong-thuc', TAT_BAN: 'kho-o-dang-ban', NHOM_AN: 'kho-o-nhom' };
const cuonToi = (ma) => document.getElementById(O_LY_DO[ma])?.scrollIntoView({ behavior: 'smooth', block: 'center' });

/** C2 — dòng trạng thái của món ĐÃ LƯU (cái quầy đang thấy). `dl` đổi (sau Lưu) → hỏi lại. */
function DongTrangThai({ spId, dl, coDoi }) {
  const [tt, setTt] = useState(null);
  useEffect(() => {
    if (!spId) return undefined;
    let con = true;
    api.get(`/kho/mon/${spId}/trang-thai`).then((r) => con && setTt(r)).catch(() => con && setTt(null));
    return () => { con = false; };
  }, [spId, dl]);
  if (!spId) return <div className="kho-trang-thai">Món mới — bấm Lưu xong máy kiểm "bán được chưa".</div>;
  if (!tt) return null;
  return (
    <>
      <div className={`kho-trang-thai ${tt.ban_duoc ? 'xanh' : 'do'}`}>
        {tt.ban_duoc ? 'Đang bán ở quầy' : <>Chưa bán được: {tt.ly_do.map((l, i) => <span key={l.ma}>{i > 0 && ' · '}
          <button type="button" className="kho-link" onClick={() => cuonToi(l.ma)}>{l.chu}</button></span>)}</>}
        {coDoi && <span className="kho-nho"> (bấm Lưu để kiểm lại)</span>}
      </div>
      {tt.het_hang && <div className="kho-trang-thai vang">{tt.ma_het === 'HET_THANH_PHAM' ? 'Đang hết thành phẩm — quầy báo hết hàng' : 'Đang thiếu nguyên liệu — quầy báo hết hàng'}</div>}
    </>
  );
}

/** C4 — ô ảnh khi THÊM món: chọn / chụp → thu nhỏ ngay, giữ trong màn; gửi sau khi tạo món. */
function AnhMonMoi({ onGiu }) {
  const [xem, setXem] = useState(null);
  const chon = async (e) => {
    const tep = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!tep) return;
    try {
      const khoi = await thuNhoAnh(tep, ANH_MON);
      if (!khoi) throw new Error('Máy này không thu nhỏ được ảnh — thử ảnh khác');
      setXem(URL.createObjectURL(khoi)); onGiu(khoi);
    } catch (err) { baoLoiTu('chọn ảnh', err); }
  };
  return (
    <div className="kho-hang" style={{ marginBottom: '0.75rem', alignItems: 'center' }}>
      <BamXemAnh anh={xem} ten="Ảnh món mới"><span className="kho-o-anh">{xem ? <img src={xem} alt="" width={64} height={64} /> : <span className="kho-nho">Chưa có</span>}</span></BamXemAnh>
      <label className="btn btn-outline">{xem ? 'Đổi ảnh' : 'Chọn / chụp ảnh'}<input type="file" accept="image/*" onChange={chon} style={{ display: 'none' }} /></label>
      {xem && <button type="button" className="btn btn-outline" onClick={() => { setXem(null); onGiu(null); }}>Bỏ ảnh</button>}
      <span className="kho-nho">Ảnh hiện ở quầy và trên App</span>
    </div>
  );
}

/** Ô ảnh trong màn sửa món: chọn / chụp → thu nhỏ → tải; hiện cỡ sau thu nhỏ; nút Xoá ảnh. Quyền do máy chủ kiểm (sua_mon_gia). */
function AnhMonSua({ sp, onDoi }) {
  const [anh, setAnh] = useState(sp.anh || null);
  const [co, setCo] = useState(null);
  const [dang, setDang] = useState(false);
  const [dangTaiVe, setDangTaiVe] = useState(false);   // ANH-TAI-1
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
  const taiVe = async () => {   // ANH-TAI-1: chỉ đọc — tải bản POS đang lưu về máy
    if (dangTaiVe) return;
    setDangTaiVe(true);
    try { const { blob, kieu } = await api.taiTep(anh); luuAnhVe(blob, kieu, sp.name); } catch (err) { baoLoiTu('tải ảnh về', err); } finally { setDangTaiVe(false); }
  };
  const GHI_CHU_TAI = `Bản POS đang lưu (tối đa ${CO_ANH}×${CO_ANH})`;
  return (
    <div className="kho-hang" style={{ marginBottom: '0.75rem', alignItems: 'center' }}>
      <BamXemAnh anh={anh} ten={`Ảnh món ${sp.name}`} tenTep={sp.name} layTep={api.taiTep}><span style={{ width: 72, height: 72, borderRadius: 12, background: 'var(--vien)', overflow: 'hidden', flex: 'none', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
        {anh ? <img src={anh} alt="" width={72} height={72} style={{ objectFit: 'cover' }} /> : <span className="kho-nho">Chưa có</span>}
      </span></BamXemAnh>
      <label className="btn btn-outline">{dang ? 'Đang tải…' : anh ? 'Đổi ảnh' : 'Chọn / chụp ảnh'}
        <input type="file" disabled={dang} accept="image/*" onChange={chon} style={{ display: 'none' }} /></label>
      {anh && <button className="btn btn-outline" disabled={dang} onClick={xoa}>Xoá ảnh</button>}
      {anh && <button className="btn btn-outline" disabled={dangTaiVe} title={GHI_CHU_TAI} onClick={taiVe}>{dangTaiVe ? 'Đang tải…' : 'Tải ảnh về'}</button>}
      {anh && <span className="kho-nho">{GHI_CHU_TAI}</span>}
      <span className="kho-nho">Ảnh hiện ở quầy và trên App</span>
      <span className="kho-nho">{co ? `Ảnh tối đa ${CO_ANH}×${CO_ANH} · ${kb(co)}` : `Ảnh được thu về tối đa ${CO_ANH}×${CO_ANH}`}</span>
    </div>
  );
}

/** ANH-XEM-1: người chỉ xem (không quyền "Sửa món, giá") vẫn xem to + tải ảnh món — không đổi / xoá được. */
function AnhMonXem({ sp }) {
  return (
    <div className="kho-hang" style={{ marginBottom: '0.75rem', alignItems: 'center' }}>
      <BamXemAnh anh={sp.anh} ten={`Ảnh món ${sp.name}`} tenTep={sp.name} layTep={api.taiTep}><img src={sp.anh} alt="" width={72} height={72} style={{ objectFit: 'cover', borderRadius: 12 }} /></BamXemAnh>
      <NutTaiAnh anh={sp.anh} tenTep={sp.name} layTep={api.taiTep} />
    </div>
  );
}

export default function SanPham({ vaiTro, hasPermission }) {
  const chuQuan = vaiTro === 'owner';
  const duocSua = hasPermission('sua_mon_gia');   // QUYEN-RA-1 L5: lưu món, nhóm, ảnh, trạng thái món, chép nhóm — cùng cổng máy chủ
  const quanLy = chuQuan || vaiTro === 'manager';
  const [dl, setDl] = useState(null);
  const [nl, setNl] = useState([]);
  const [loi, setLoi] = useState('');
  const [chon, setChon] = useState(null);   // id món | 'moi'

  const tai = () => Promise.all([api.get('/kho/san-pham'), api.get('/kho/nguyen-lieu')])
    .then(([sp, n]) => { setDl(sp); setNl(n.nguyen_lieu); return sp; }).catch((e) => setLoi(e.message));
  const taiNL = () => api.get('/kho/nguyen-lieu').then((n) => setNl(n.nguyen_lieu));   // KHO-THE-1 C1: CHỈ danh sách nguyên liệu — món đang sửa giữ nguyên
  useEffect(() => { tai(); }, []);

  if (!dl) return loi ? <div className="kho-loi">{loi}</div> : <p className="text-gray">Đang tải…</p>;
  const sp = chon === 'moi' ? null : dl.san_pham.find((p) => p.id === chon);
  if (chon != null && (chon === 'moi' || sp)) {
    return <SuaMon key={chon} sp={sp} dl={dl} nl={nl} chuQuan={chuQuan} duocSua={duocSua} tai={tai} taiNL={taiNL} dong={() => setChon(null)} moMon={setChon} hasPermission={hasPermission} />;
  }
  return <DanhSachMon dl={dl} quanLy={quanLy} onMo={setChon} onThem={() => setChon('moi')} tai={tai} />;
}

function SuaMon({ sp, dl, nl, chuQuan, duocSua = true, tai, taiNL, dong, moMon, hasPermission = () => false }) {   // hasPermission: index.jsx truyền xuống (ghép XOA-MON-1 — màn không tự gọi useAuth)
  const goc = useMemo(() => oCua(sp, dl), [sp, dl]);
  const [f, setF] = useState(goc);
  const [doiMon, chup] = useThayDoi(f);
  const [dang, setDang] = useState(false);
  const [hoi, setHoi] = useState(null);
  const [donViKhac, setDonViKhac] = useState(null);   // null | chuỗi đang gõ "+ Khác"
  const [nhomMoi, setNhomMoi] = useState(null);   // null | tên nhóm đang gõ "+ Tạo nhóm mới…"
  const [anhMoi, setAnhMoi] = useState(null);   // C4: ảnh giữ khi thêm món
  const [moChiTiet, setMoChiTiet] = useState(false);   // C3
  const bs = useBanSan('mon', sp?.id ?? 0);   // COMBO-1d
  const coDoi = doiMon || bs.coDoi;   // món hoặc phần "Bán trên sàn" có thay đổi chưa lưu
  const [hoiPin, setHoiPin] = useState(false);
  const daTao = useRef(null);   // món mới đã tạo xong mà PIN sai → gõ lại PIN không tạo món lần hai
  const duocXoa = hasPermission('manage_settings');   // XOA-MON-1: cùng quyền máy chủ kiểm ở POST /products/:id/xoa (ghép QUYEN-RA-1: giữ manage_settings)
  useEffect(() => { chup(goc); }, [goc]);
  useEffect(() => {   // Q4: đóng / tải lại trang khi chưa lưu → trình duyệt hỏi (không vẽ được hộp riêng)
    if (!coDoi) return undefined;
    const chan = (e) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', chan);
    return () => window.removeEventListener('beforeunload', chan);
  }, [coDoi]);

  const nlTheo = useMemo(() => new Map(nl.map((n) => [n.id, n])), [nl]);
  const laTp = laNhomTopping(dl, f.category);
  const doi = (gt) => setF((x) => ({ ...x, ...(typeof gt === 'function' ? gt(x) : gt) }));   // gt: phần đổi, hoặc hàm (bản hiện tại) → phần đổi
  const doiNhom = (ma) => doi({ category: ma, kieu: kieuSauDoiNhom(dl, ma, f.kieu), ...(laNhomTopping(dl, ma) && f.unit === DON_VI_MON_MOI && { unit: DON_VI_TOPPING }) });
  // C3: khối ít dùng gập; đang có giá trị khác mặc định → mở sẵn (không giấu thứ đang bật)
  const chiTiet = moChiTiet || f.kieu === 'lam_san' || f.cho_ban_thieu
    || (f.unit !== DON_VI_MON_MOI && f.unit !== DON_VI_TOPPING);
  const tenNhom = dl.nhom_mon.find((n) => n.ma === f.category)?.ten;
  const donVi = [...new Set([...dl.don_vi_ban, f.unit].filter(Boolean))];
  const lui = () => ((coDoi || coChuaLuu())   // QUAN-TT-1: coChuaLuu — khối "Mô tả hiển thị trên web" có nút Lưu riêng, ghi sổ chưa lưu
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
    if (khac('khong_vao_ct')) b.khong_vao_ct = f.khong_vao_ct ? 1 : 0;   // CT-1b
    if (khac('cach_pha')) b.cach_pha = buocCuaO(f.cach_pha);   // HUONG-DAN-PHA-1: ngoài khối chủ quán — ai sửa được món thì sửa được cách pha
    if (khac('price') && f.price !== '') b.price = Number(f.price);
    if (khac('he_so_diem')) b.he_so_diem = f.he_so_diem;   // DIEM-HESO-2
    if (laTp) {
      if (khac('ban_rieng') || khac('gia_ban_rieng')) b.gia_ban_rieng = f.ban_rieng ? Number(f.gia_ban_rieng) : null;
      if (khac('mon_duoc_them')) b.mon_duoc_them = f.mon_duoc_them;
    } else {
      if (khac('co_tp') || khac('topping')) b.topping_cho_mon = f.co_tp ? f.topping : [];
      if (khac('ghi_chu_nhanh')) b.ghi_chu_nhanh = f.ghi_chu_nhanh;
    }
    // CO-LY-1: giá từng cỡ theo quyền giá món; hệ số chỉ chủ quán gửi (máy chủ 403 nếu không phải). Món chuyển vào nhóm Topping → bỏ cỡ.
    if (laTp ? goc.co_nhieu : khac('co_nhieu') || khac('co')) {
      b.co = !laTp && f.co_nhieu ? f.co.map((c) => ({ ma: c.ma, gia: Number(c.gia), ...(chuQuan && c.he_so !== '' && { he_so: Number(c.he_so) }) })) : [];
    }
    if (chuQuan && PHAN_CONG_THUC.some(khac)) {
      Object.assign(b, { kieu: f.kieu, cong_thuc: dongGui(f.dong, nlTheo), han_ngay: f.kieu === 'lam_san' && f.han_ngay !== '' ? Number(f.han_ngay) : null,
        cho_ban_thieu: f.kieu === 'pha_tai_cho' && f.cho_ban_thieu ? 1 : 0 });
      if (f.kieu === 'lam_san') Object.assign(b, { me_ra: f.me_ra === '' ? null : Number(f.me_ra), me_ghi: f.me_ghi });
    }
    return b;
  };
  const luu = async (xacNhan = false, pin = null) => {   // pin: phần "Bán trên sàn" có đổi → lưu món rồi lưu luôn phần đó
    if (dang) return;
    // KHO-DON-VI-2 B2: dòng công thức gõ sai (chữ đỏ) → không lưu (dongGui sẽ bỏ dòng đó — mất nguyên liệu khỏi công thức)
    if (chuQuan && coLoiCongThuc(f.dong, nlTheo)) { baoLoiTu('lưu món', new Error('Còn dòng công thức gõ chưa đúng (chữ đỏ) — sửa rồi lưu')); return; }
    setDang(true);
    try {
      const b = { ...than(), ...(xacNhan && { xac_nhan_go: true }) };
      const r = sp ? (doiMon || !pin ? await api.put(`/kho/mon/${sp.id}`, b) : { id: sp.id }) : daTao.current || (daTao.current = await luuMonKemAnh(api, b, anhMoi));
      if (pin) await bs.luu(sp ? sp.id : r.id, pin);
      baoXong(sp ? `Đã lưu ${f.name}` : `Đã thêm món ${f.name}`);
      if (r.loiAnh) baoLoiTu('lưu ảnh', new Error('Món đã thêm nhưng chưa lưu được ảnh — chọn lại ảnh trong món'));
      const moi = await tai();
      if (!sp) moMon(r.id);
      else if (moi) setF(oCua(moi.san_pham.find((p) => p.id === sp.id), moi));   // ô = số máy chủ giữ → thanh Lưu tắt
      else { chup(f); baoLoiTu('tải lại món sau khi lưu', new Error('Đã lưu — chưa tải lại được số mới, bấm ← rồi mở lại món')); }   // soát lần 3
    } catch (e) {
      if (pin && (laLoiPin(e) || laLoiPinDuyet(e) || e?.code === 'CAN_DAT_PIN_DUYET')) throw e;   // PIN sai → ô PIN vẫn mở
      if (e.code === 'CAN_XAC_NHAN') {
        setHoi({ tieuDe: 'Vẫn chuyển nhóm?', loi: `${e.message}${e.ten?.length ? `: ${e.ten.join(', ')}` : ''}.`, dongY: 'Vẫn chuyển', onDongY: () => luu(true, pin).catch((x) => baoLoiTu('lưu giá trên sàn', x)) });
      } else baoLoiTu(sp ? 'lưu món' : 'thêm món', e);
    } finally { setDang(false); }
  };
  const bamLuu = () => { if (!bs.coDoi) return luu(false); if (!bs.kiem()) setHoiPin(true); return undefined; };
  const taoNhom = async () => {
    try { const r = await api.post('/products/nhom', { ten: nhomMoi }); setNhomMoi(null); await tai(); doiNhom(r.nhom.ma); baoXong(`Đã tạo nhóm ${r.nhom.ten}`); }
    catch (e) { baoLoiTu('tạo nhóm', e); }
  };
  const themDonVi = () => { const x = donViKhac.trim().toLowerCase(); if (x) doi({ unit: x }); setDonViKhac(null); };

  return (
    <div>
      <ThanhLui ten="Món & công thức" duong={`Kho › Thiết lập › Món & công thức › ${f.name || 'Món mới'}`} onLui={lui} />
      {duocSua ? <DongTrangThai spId={sp?.id} dl={dl} coDoi={coDoi} /> : <div className="kho-trang-thai">Bạn chỉ xem được — cần quyền "Sửa món, giá, nhóm món" để lưu.</div>}
      <div className="card" style={{ padding: '1rem', marginBottom: '0.75rem' }}>
        <h3 className="card-title">{sp ? 'Thông tin bán' : 'Thêm món'}</h3>
        {duocSua && (sp ? <AnhMonSua sp={sp} onDoi={tai} /> : <AnhMonMoi onGiu={setAnhMoi} />)}
        {!duocSua && sp?.anh && <AnhMonXem sp={sp} />}
        <div className="kho-form">
          <label>Tên món<input className="input" value={f.name} onChange={(e) => doi({ name: e.target.value })} /></label>
          <label>Nhóm (tab ở màn Bán hàng và App)
            <select className="input" id="kho-o-nhom" value={f.category} onChange={(e) => (e.target.value === '__moi' ? setNhomMoi('') : doiNhom(e.target.value))}>
              {!f.category && <option value="">— chọn nhóm —</option>}
              {dl.nhom_mon.map((n) => <option key={n.ma} value={n.ma}>{n.ten}</option>)}
              {f.category && !dl.nhom_mon.some((n) => n.ma === f.category) && <option value={f.category}>{f.category}</option>}
              {duocSua && <option value="__moi">+ Tạo nhóm mới…</option>}
            </select></label>
          {nhomMoi != null && (
            <div className="kho-hang">
              <input className="input" autoFocus maxLength={40} placeholder="Tên nhóm mới" value={nhomMoi} onChange={(e) => setNhomMoi(e.target.value)} />
              <button type="button" className="btn btn-primary" disabled={!nhomMoi.trim()} onClick={taoNhom}>Tạo</button>
              <button type="button" className="btn btn-outline" onClick={() => setNhomMoi(null)}>Huỷ</button>
            </div>
          )}
          <label>{laTp ? 'Giá thêm vào ly (đồng / phần)' : 'Giá bán (đồng)'}
            <input className="input" id="kho-o-gia" type="number" min="0" step="1000" inputMode="numeric" value={f.price} onChange={(e) => doi({ price: e.target.value })} /></label>
          {(!laTp || f.ban_rieng) && <BanTrenSan bs={bs} duocSua={duocSua && hasPermission('qt_ho_kenh')} giaQuay={laTp ? f.gia_ban_rieng : f.price} coKhac={f.co_nhieu && !laTp ? 'Ô giá là của cỡ thường, cỡ khác máy tự tính theo %.' : ''} />}
          {sp && <GiaTheoHang spId={sp.id} dl={dl} coDoi={khac('price') || khac('co_nhieu') || khac('co')} />}
          <label>Hệ số điểm (khách mua món này được điểm gấp mấy lần)
            <select className="input" id="kho-o-he-so-diem" value={f.he_so_diem} onChange={(e) => doi({ he_so_diem: Number(e.target.value) })}>
              {HE_SO_DIEM.map((n) => <option key={n} value={n}>×{chuHeSo(n)}{n === 1 ? ' (thường)' : ''}</option>)}
            </select></label>
          {/* DIEM-HESO-3: dòng tính sẵn — ẩn khi món đang tắt tích điểm (tich_diem 0; NULL = bật, như batDiem) hoặc quán tắt điểm (tien_moi_diem null) */}
          {(sp?.tich_diem == null || Number(sp.tich_diem) !== 0) && dongTinhDiem(f.price, f.he_so_diem, dl?.tien_moi_diem, f.unit)
            && <div className="kho-nho">{dongTinhDiem(f.price, f.he_so_diem, dl?.tien_moi_diem, f.unit)}</div>}
        </div>
        {chiTiet && <>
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
        </>}
        <label className="kho-cong-tac" id="kho-o-dang-ban">
          <input type="checkbox" checked={f.is_active} onChange={(e) => doi({ is_active: e.target.checked })} />
          <span><b>Đang bán</b><small>Tắt = ẩn khỏi quầy và App</small></span>
        </label>
        {sp && goc.is_active && !f.is_active && <div className="kho-nho kho-thieu">Lưu thì món ẩn khỏi quầy và App</div>}   {/* KHO-TOPPING-HIEN-1 A4: chỉ món ĐÃ LƯU đang bán */}
        <label className="kho-cong-tac" id="kho-o-khong-vao-ct">   {/* CT-1b (P6 A): máy chủ tính giá thường cho món bật trong mọi đơn chương trình */}
          <input type="checkbox" checked={f.khong_vao_ct} onChange={(e) => doi({ khong_vao_ct: e.target.checked })} />
          <span><b>Không cho vào các chương trình khuyến mãi khác</b><small>Bật = món luôn tính giá thường trong mọi chương trình</small>
            <small>Giờ vàng, đợt giảm giá và giá hạng vẫn áp bình thường</small></span>   {/* MT2 — chủ quán duyệt 23.12 */}
        </label>
      </div>
      <ThongTinKhach sp={sp} duocSua={duocSua} />
      <KhoiCongThuc f={f} doi={doi} chuQuan={chuQuan} nl={nl} dsMon={dl.san_pham} monDaXoa={dl.da_xoa} spId={sp?.id} banTheo={f.unit} chiTiet={chiTiet} taiNL={taiNL} />
      <KhoiCachPha f={f} doi={doi} gioiHan={dl.gioi_han_cach_pha} />
      {!chiTiet && <button type="button" className="btn btn-outline kho-chi-tiet" onClick={() => setMoChiTiet(true)}>
        Thêm chi tiết ▸ <span className="kho-nho">bán theo · làm sẵn theo lô · hạn · cho bán khi thiếu</span></button>}
      {!laTp && <BangCo f={f} doi={doi} dsCo={dl.co_ly} chuQuan={chuQuan} duocSua={duocSua} />}
      <ToppingMon f={f} doi={doi} laTp={laTp} spId={sp?.id} tenNhom={tenNhom} coDoi={coDoi} duocSua={duocSua}
        dsTopping={dl.san_pham.filter((p) => p.la_topping && p.id !== sp?.id && (p.is_active || goc.topping.includes(p.id)))}
        dsMonThuong={dl.san_pham.filter((p) => !p.la_topping && p.is_active)} />
      {sp && duocXoa && <XoaMon sp={sp} xong={async () => { await tai(); dong(); }} />}
      {duocSua && <ThanhLuu id="kho-mon" coDoi={coDoi} dangLuu={dang} onLuu={bamLuu} onBo={() => (sp ? (setF(goc), bs.bo()) : dong())} />}
      <PinBanSan laChu={chuQuan} mo={hoiPin} chay={(pin) => luu(false, pin)} dong={() => { setHoiPin(false); if (daTao.current) { tai(); moMon(daTao.current.id); } }} />
      <HopHoi hoi={hoi} onO={() => setHoi(null)} />
    </div>
  );
}
