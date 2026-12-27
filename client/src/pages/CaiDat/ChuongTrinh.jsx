// CT-1a — thẻ Cài đặt "Chương trình": chương trình đặc biệt (học sinh giỏi, sinh nhật, khác) + khoảng tuổi cho ngày sinh khách.
// BAO-1b: báo qua thông báo chung; lỗi ô hiện dưới ô; form đang sửa có thanh "Có thay đổi chưa lưu".
// CT-1b: máy chủ áp ưu đãi vào đơn tại quầy (khuôn chung: món miễn + % các món còn lại, ba công tắc, % theo hạng, ảnh bắt buộc khi bật).
// COMBO-1b: đầu form chọn Kiểu — Ưu đãi theo người | Combo (FormCombo.jsx: món trong combo, cách giảm, mua kèm); phần chung giữ một chỗ.
// Máy chủ kiểm mọi giá trị (sai → 400, hiện nguyên lời báo); màn này chỉ gửi cấu hình — không tính tiền.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Plus, Save, Pencil, Trash2, Power, Gift } from 'lucide-react';
import { api, chuongTrinhApi, anhTheApi, hangApi, productsApi } from '../../utils/api';
import { useAuth } from '../../contexts/AuthContext';
import { OAnhThe } from '../BanHang/AnhMon';
import { baoXong, baoLoi, baoLoiTu, lyDoLoi } from '../../components/thongBaoKho.js';
import LoiO from '../../components/LoiO';
import ThanhLuu from '../../components/ThanhLuu';
import useThayDoi from '../../components/useThayDoi';
import { hienNgay } from '../../utils/ngayVN';
import FormCombo from './FormCombo';
import BanTrenSan, { PinBanSan, useBanSan } from '../Kenh/BanTrenSan';   // COMBO-1d
import { laLoiPin, laLoiPinDuyet } from '../../components/loiPin.js';
import { COMBO_TRONG, KENH, giaCombo, giaGocBo, luaChonMon, oCuaLoi, thanLuuCombo, thieuGi } from './comboForm.js';

const LOAI = { sinh_nhat: 'Sinh nhật', hoc_sinh_gioi: 'Học sinh giỏi', khac: 'Khác' };
const KY = { moi_khach: 'mỗi khách', ngay: 'mỗi ngày', nam_hoc: 'mỗi năm học', nam: 'mỗi năm' };
const TRONG = { ten: '', mo_ta: '', loai: 'khac', mien_so_mon: 0, mien_gia_toi_da: '', giam_pt: 0, can_xem_giay_to: false, gioi_han_ky: 'nam', gioi_han_so: 1,
  bat_dau: '', ket_thuc: '', khong_thoi_han: false, dang_bat: false, ten_nguoi: '', giay_to: '', mien_nhom: [], mien_mon: [],
  cong_hang: false, hang_pt: {}, tich_diem: false, cho_voucher: false, kieu: 'nguoi', ...COMBO_TRONG };
const KIEU = { nguoi: 'Ưu đãi theo người', combo: 'Combo' };
const CHU_XOA_MS = 4000;   // bấm Xoá lần một → nút đổi chữ; không bấm lần hai trong ngần này thì về như cũ

const tien = (n) => `${Number(n).toLocaleString('vi-VN')}đ`;
const nhanHan = (c) => (c.ket_thuc ? `Đến ${hienNgay(c.ket_thuc)}` : 'Không thời hạn');
const tomTat = (c) => {
  const u = [];
  const congTac = [c.cong_hang ? 'cộng giảm hạng' : null, c.tich_diem ? 'có tích điểm' : null, c.cho_voucher ? 'cho voucher tiền' : null];
  if (c.kieu === 'combo') return [`${c.gia_le > c.gia ? `giá lẻ ${tien(c.gia_le)} → ` : ''}combo ${tien(c.gia)}`, `${c.o.length} món`, c.mua_kem.length ? `mua kèm ${c.mua_kem.length} món` : null,
    ...congTac, c.bat_dau ? `từ ${hienNgay(c.bat_dau)}` : null].filter(Boolean).join(' · ');
  if (c.mien_so_mon > 0) u.push(`miễn ${c.mien_so_mon} món${c.mien_gia_toi_da ? ` (tối đa ${c.mien_gia_toi_da.toLocaleString('vi-VN')}đ/món)` : ''}`);
  if (c.giam_pt > 0) u.push(`giảm ${c.giam_pt}% các món còn lại`);
  const dk = ['chỉ tại quầy', c.can_xem_giay_to ? `phải xem ${c.giay_to || 'giấy tờ'}` : null, `${c.gioi_han_so} lần ${KY[c.gioi_han_ky]}`,
    ...congTac].filter(Boolean);
  const han = ` · chạy ${c.bat_dau || '…'} → ${c.ket_thuc || 'không thời hạn'}`;
  return `${u.join(' + ')} · ${dk.join(', ')}${han}`;
};

const chon = (ds, x) => (ds.includes(x) ? ds.filter((y) => y !== x) : [...ds, x]);   // bật / tắt một phần tử trong danh sách chọn

export default function CaiDatChuongTrinh() {
  const { user, hasPermission } = useAuth();
  const [ds, setDs] = useState([]);
  const [nguon, setNguon] = useState({ hang: [], nhom: [], mon: [], monCombo: [] });   // hạng thẻ, nhóm món, món đang bán — cho các ô chọn
  const [tuoi, setTuoi] = useState({ toi_thieu: 5, toi_da: 100 });
  const [taiLoi, setTaiLoi] = useState(false);
  const [form, setForm] = useState(null);   // null = đóng; { id?, ...trường } = đang thêm / sửa
  const [dangLuu, setDangLuu] = useState(false);
  const [loiO, setLoiO] = useState({});   // ô → câu lỗi dưới ô (ten / uu_dai / tuoi / tai)
  const [coDoi, chup] = useThayDoi(form);
  const [choXoa, setChoXoa] = useState(null);   // id chương trình đang chờ bấm Xoá lần hai

  const tai = async () => {
    try {
      const r = await chuongTrinhApi.danhSach();
      setDs(r.data || []);
      setTuoi(r.khoang_tuoi || { toi_thieu: 5, toi_da: 100 });
      setTaiLoi(false);
    } catch (e) { setTaiLoi(true); setLoiO((l) => ({ ...l, tai: lyDoLoi(e) })); baoLoiTu('tải danh sách chương trình', e); }
  };
  useEffect(() => {
    tai();
    Promise.all([hangApi.ds(), api.get('/products/nhom'), productsApi.list()])
      .then(([h, n, m]) => {
        const mon = (Array.isArray(m) ? m : m.data || []).filter((p) => !p.la_topping);
        setNguon({ hang: h.data?.tiers || [], nhom: (n.data || []).filter((g) => !g.co_dinh), mon: mon.filter((p) => !Number(p.khong_vao_ct)), monCombo: mon });   // combo: máy chủ nhận cả món "không vào chương trình"
      })   // GET /products trả mảng món đang bán
      .catch((e) => baoLoiTu('tải hạng thẻ / nhóm / món cho chương trình', e));
  }, []);
  useEffect(() => {
    if (choXoa === null) return undefined;
    const h = setTimeout(() => setChoXoa(null), CHU_XOA_MS);
    return () => clearTimeout(h);
  }, [choXoa]);

  const bs = useBanSan('combo', form?.kieu === 'combo' ? form.id || 0 : null);   // COMBO-1d: combo bán ở sàn nào, giá bao nhiêu
  const [hoiPin, setHoiPin] = useState(false);
  const daTao = useRef(null);   // combo mới đã tạo xong mà PIN sai → gõ lại PIN không tạo lần hai
  const sua = (truong, v) => setForm((cu) => ({ ...cu, [truong]: v }));
  const moForm = (f) => { daTao.current = null; setForm(f); chup(f); setLoiO((l) => ({ ...l, ten: '', form: '', combo: null })); };
  const mo = (c) => moForm(c ? { ...TRONG, ...c, ...(c.kieu === 'combo' ? {} : COMBO_TRONG), mien_gia_toi_da: c.mien_gia_toi_da ?? '', bat_dau: c.bat_dau || '', ket_thuc: c.ket_thuc || '' } : { ...TRONG });
  const laCombo = form?.kieu === 'combo';
  const chonCombo = useMemo(() => luaChonMon(nguon.monCombo), [nguon.monCombo]);
  const theoKhoa = useMemo(() => new Map(chonCombo.map((m) => [m.khoa, m])), [chonCombo]);
  const goc = laCombo ? giaGocBo(form.o, theoKhoa) : null, gia = laCombo ? giaCombo(form, goc) : null;
  const doiAnh = (id, a) => { setDs((d) => d.map((c) => (c.id === id ? { ...c, anh: a } : c))); };

  const luuCung = async (pin = null) => {   // pin: phần "Bán trên sàn" có đổi → lưu combo rồi lưu luôn phần đó
    const so = (v) => (v === '' || v === null ? null : Number(v));
    if (!String(form.ten || '').trim()) { setLoiO((l) => ({ ...l, ten: 'Nhập tên chương trình' })); baoLoi('Chưa lưu chương trình được', 'Nhập tên chương trình rồi bấm Lưu lại.'); return; }
    const thieu = laCombo ? thieuGi(form, gia) : null;
    if (thieu) { setLoiO((l) => ({ ...l, ten: '', form: thieu.o == null ? thieu.loi : '', combo: thieu })); baoLoi('Chưa lưu chương trình được', thieu.loi); return; }
    if (laCombo && bs.coDoi && !pin) { if (!bs.kiem()) setHoiPin(true); return; }
    setDangLuu(true); setLoiO((l) => ({ ...l, ten: '', form: '', combo: null }));
    const hangPt = Object.fromEntries(Object.entries(form.hang_pt || {}).filter(([, v]) => v !== '' && v != null).map(([k, v]) => [k, Number(v)]));
    const du = { ten: form.ten, mo_ta: form.mo_ta, loai: form.loai, mien_so_mon: so(form.mien_so_mon), mien_gia_toi_da: so(form.mien_gia_toi_da),
      giam_pt: so(form.giam_pt), can_xem_giay_to: !!form.can_xem_giay_to, ten_nguoi: form.ten_nguoi, giay_to: form.giay_to,
      mien_nhom: form.mien_nhom, mien_mon: form.mien_mon, cong_hang: !!form.cong_hang, hang_pt: form.cong_hang ? hangPt : {},
      tich_diem: !!form.tich_diem, cho_voucher: !!form.cho_voucher, khong_thoi_han: !!form.khong_thoi_han,
      gioi_han_ky: form.gioi_han_ky, gioi_han_so: so(form.gioi_han_so), bat_dau: form.bat_dau || null, ket_thuc: form.khong_thoi_han ? null : form.ket_thuc || null,
      dang_bat: !!form.dang_bat, ...(laCombo ? thanLuuCombo(form, gia) : { kieu: 'nguoi', kenh: 'quay' }) };
    try {
      const id = form.id || daTao.current;
      if (id) await chuongTrinhApi.sua(id, du); else daTao.current = (await chuongTrinhApi.them(du)).chuong_trinh.id;
      if (pin) await bs.luu(id || daTao.current, pin);
      baoXong(`Đã lưu chương trình ${form.ten}`);
      moForm(null); await tai();
    } catch (e) {
      if (pin && (laLoiPin(e) || laLoiPinDuyet(e) || e?.code === 'CAN_DAT_PIN_DUYET')) { setDangLuu(false); throw e; }   // PIN sai → ô PIN vẫn mở
      // lời máy chủ nói về một ô ("Ô "Trà": …") → hiện ngay ở ô đó, không thì cuối form
      const loi = lyDoLoi(e), i = laCombo ? oCuaLoi(form.o, loi) : -1;
      setLoiO((l) => ({ ...l, form: i < 0 ? loi : '', combo: i < 0 ? null : { o: i, loi } })); baoLoiTu('lưu chương trình', e);
    }
    setDangLuu(false);
  };
  const luu = () => luuCung();
  const batTat = async (c) => {
    setDangLuu(true);
    try { await chuongTrinhApi.sua(c.id, { dang_bat: !c.dang_bat }); baoXong(`Đã ${c.dang_bat ? 'tắt' : 'bật'} chương trình ${c.ten}`); await tai(); } catch (e) { baoLoiTu(`${c.dang_bat ? 'tắt' : 'bật'} chương trình`, e); }
    setDangLuu(false);
  };
  const xoa = async (c) => {
    if (choXoa !== c.id) { setChoXoa(c.id); return; }
    setChoXoa(null); setDangLuu(true);
    try { await chuongTrinhApi.xoa(c.id); baoXong(`Đã xoá chương trình ${c.ten}`); await tai(); } catch (e) { baoLoiTu('xoá chương trình', e); }
    setDangLuu(false);
  };
  const luuTuoi = async () => {
    setLoiO((l) => ({ ...l, tuoi: '' })); setDangLuu(true);
    try {
      const r = await chuongTrinhApi.datKhoangTuoi(Number(tuoi.toi_thieu), Number(tuoi.toi_da));
      setTuoi(r.khoang_tuoi); baoXong(`Đã lưu khoảng tuổi ${r.khoang_tuoi.toi_thieu}–${r.khoang_tuoi.toi_da}`);
    } catch (e) { setLoiO((l) => ({ ...l, tuoi: lyDoLoi(e) })); baoLoiTu('lưu khoảng tuổi', e); }
    setDangLuu(false);
  };

  const o = { display: 'flex', flexDirection: 'column', gap: 4, flex: '1 1 160px' };
  return (
    <>
      <div className="card-title" style={{ margin: '0 0 0.5rem' }}><Gift className="ic" size="1em" /> Chương trình đặc biệt — hiển thị trên App</div>
      <p style={{ color: 'var(--phu)', fontSize: 13, margin: '0 0 1rem' }}>
        Khai báo các chương trình đặc biệt (học sinh giỏi, sinh nhật…): miễn món cho người được miễn và giảm % các món còn lại của đơn; hoặc <b>combo</b> bán theo bộ. Máy chủ tự tính tiền khi bán tại quầy;
        App chỉ hiện “áp dụng tại quán” với ưu đãi theo người. Chương trình chạy khi đang <b>bật</b> (phải có ảnh) và nằm trong ngày bắt đầu – kết thúc.
      </p>
      <LoiO loi={loiO.tai && `Chưa tải được danh sách chương trình: ${loiO.tai}`} />

      {ds.map((c) => (
        <div key={c.id} style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', padding: '0.6rem 0', borderTop: '1px solid var(--vien)' }}>
          <OAnhThe api={anhTheApi} loai="ct" ma={c.id} anh={c.anh} ten={c.ten} laChu={user?.role === 'owner'} onDoi={(a) => doiAnh(c.id, a)} layTep={api.taiTep} />
          <div style={{ flex: '1 1 260px' }}>
            <b>{c.ten}</b> <span style={{ fontSize: 12, color: 'var(--phu)' }}>· {c.kieu === 'combo' ? '' : `${LOAI[c.loai]} · `}{c.dang_bat ? 'đang bật' : 'đang tắt'}</span>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', margin: '2px 0' }}>{[KIEU[c.kieu], KENH[c.kenh], nhanHan(c)].map((x) => <span key={x} className="badge badge-gray">{x}</span>)}</div>
            {c.mo_ta && <div style={{ fontSize: 13 }}>{c.mo_ta}</div>}
            <div style={{ fontSize: 12, color: 'var(--phu)' }}>{tomTat(c)}</div>
          </div>
          <button className="btn btn-outline" onClick={() => batTat(c)} disabled={dangLuu} title={c.dang_bat ? 'Tắt' : 'Bật'}><Power size={14} /> {c.dang_bat ? 'Tắt' : 'Bật'}</button>
          <button className="btn btn-outline" onClick={() => mo(c)}><Pencil size={14} /> Sửa</button>
          <button className="btn btn-outline" onClick={() => xoa(c)} disabled={dangLuu} style={choXoa === c.id ? { background: 'var(--do-nhat)', borderColor: 'var(--do)' } : undefined}>
            <Trash2 size={14} /> {choXoa === c.id ? 'Bấm lần nữa để xoá' : 'Xoá'}
          </button>
        </div>
      ))}
      {!ds.length && !taiLoi && <div style={{ color: 'var(--phu)' }}>Chưa có chương trình nào.</div>}
      {!form && <button className="btn btn-primary" style={{ marginTop: 8 }} onClick={() => mo(null)} disabled={taiLoi}><Plus size={14} /> Thêm chương trình</button>}

      {form && (
        <div style={{ marginTop: 12, padding: 12, border: '1px solid var(--vien)', borderRadius: 8 }}>
          <div style={{ fontWeight: 600, marginBottom: 8 }}>{form.id ? 'Sửa chương trình' : 'Chương trình mới'}</div>
          <div className="kho-chip-hang" role="group" aria-label="Kiểu chương trình" style={{ marginBottom: 8 }}>Kiểu
            {Object.entries(KIEU).map(([k, ten]) => <button key={k} type="button" className="kho-chip" style={{ minHeight: 44 }} aria-pressed={form.kieu === k} onClick={() => sua('kieu', k)}>{ten}</button>)}
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <label style={o}>Tên<input className="input" maxLength={80} value={form.ten} onChange={(e) => sua('ten', e.target.value)} /><LoiO loi={loiO.ten} /></label>
            {!laCombo && <label style={o}>Loại
              <select className="input" value={form.loai} onChange={(e) => sua('loai', e.target.value)}>{Object.entries(LOAI).map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select>
            </label>}
            <label style={{ ...o, flexBasis: '100%' }}>Mô tả ngắn (hiện trên App)<input className="input" maxLength={200} value={form.mo_ta} onChange={(e) => sua('mo_ta', e.target.value)} /></label>
          </div>
          {laCombo && <>
            <div style={{ fontWeight: 500, margin: '10px 0 4px' }}>Bán ở đâu</div>
            <div className="kho-chip-hang" role="group" aria-label="Bán ở đâu">
              {Object.entries(KENH).map(([k, ten]) => <button key={k} type="button" className="kho-chip" style={{ minHeight: 44 }} aria-pressed={form.kenh === k} onClick={() => sua('kenh', k)}>{ten}</button>)}
            </div>
            <BanTrenSan bs={bs} giaQuay={gia} duocSua={hasPermission('qt_ho_kenh')} />
            <FormCombo form={form} sua={sua} mon={chonCombo} dsMon={nguon.monCombo} theoKhoa={theoKhoa} goc={goc} gia={gia} loiO={loiO.combo} />
          </>}
          {!laCombo && <>
          <div style={{ fontWeight: 500, margin: '10px 0 4px' }}>Người được miễn</div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <label style={o}>Gọi là (vd “Học sinh”)<input className="input" maxLength={40} value={form.ten_nguoi} onChange={(e) => sua('ten_nguoi', e.target.value)} /></label>
            <label style={o}>Giấy tờ phải xem (vd “Giấy khen”)<input className="input" maxLength={40} value={form.giay_to} onChange={(e) => sua('giay_to', e.target.value)} /></label>
          </div>
          <div style={{ fontWeight: 500, margin: '10px 0 4px' }}>Ưu đãi (điền ít nhất một)</div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <label style={o}>Miễn bao nhiêu món<input type="number" className="input" min={0} max={20} value={form.mien_so_mon} onChange={(e) => sua('mien_so_mon', e.target.value)} /></label>
            <label style={o}>Giá tối đa món miễn — gồm cả topping (đồng; trống = không giới hạn; vượt thì khách trả phần vượt)
              <input type="number" className="input" min={1} value={form.mien_gia_toi_da} onChange={(e) => sua('mien_gia_toi_da', e.target.value)} /></label>
            <label style={o}>Giảm % các món còn lại (cả người đi cùng)<input type="number" className="input" min={0} max={100} value={form.giam_pt} onChange={(e) => sua('giam_pt', e.target.value)} /></label>
          </div>
          {Number(form.mien_so_mon) > 0 && <>
            <div style={{ fontSize: 13, margin: '8px 0 4px' }}>Món được miễn — không chọn gì = mọi món (trừ topping). Món bật “Không cho vào các chương trình khuyến mãi khác” ở Kho luôn tính giá thường.</div>
            <div className="kho-chip-hang" role="group" aria-label="Nhóm được miễn">
              {nguon.nhom.map((g) => <button key={g.ma} type="button" className="kho-chip" aria-pressed={form.mien_nhom.includes(g.ma)} onClick={() => sua('mien_nhom', chon(form.mien_nhom, g.ma))}>{g.ten}</button>)}
            </div>
            <div className="kho-chip-hang" role="group" aria-label="Món được miễn" style={{ marginTop: 4 }}>
              {nguon.mon.map((m) => <button key={m.id} type="button" className="kho-chip" aria-pressed={form.mien_mon.includes(m.id)} onClick={() => sua('mien_mon', chon(form.mien_mon, m.id))}>{m.name}</button>)}
            </div>
          </>}
          </>}
          <div style={{ fontWeight: 500, margin: '10px 0 4px' }}>Cộng thêm ưu đãi khác (mặc định tắt)</div>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <label><input type="checkbox" checked={!!form.cong_hang} onChange={(e) => sua('cong_hang', e.target.checked)} /> Cộng giảm hạng thẻ</label>
            <label><input type="checkbox" checked={!!form.tich_diem} onChange={(e) => sua('tich_diem', e.target.checked)} /> Cho tích điểm</label>
            <label><input type="checkbox" checked={!!form.cho_voucher} onChange={(e) => sua('cho_voucher', e.target.checked)} /> Cho dùng mã / voucher tiền (cả đơn)</label>
          </div>
          {form.cong_hang && <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 6 }}>
            {nguon.hang.map((h) => <label key={h.id} style={o}>% giảm hạng {h.name} trong {laCombo ? 'combo' : 'chương trình'} (trống = 0)
              <input type="number" className="input" min={0} max={90} value={form.hang_pt?.[h.id] ?? ''} onChange={(e) => sua('hang_pt', { ...form.hang_pt, [h.id]: e.target.value })} /></label>)}
          </div>}
          <div style={{ fontWeight: 500, margin: '10px 0 4px' }}>{laCombo ? 'Thời hạn' : 'Điều kiện'}</div>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-end' }}>
            {!laCombo && <>
            <label><input type="checkbox" checked={!!form.can_xem_giay_to} onChange={(e) => sua('can_xem_giay_to', e.target.checked)} /> Bắt buộc “đã xem giấy tờ”</label>
            <label style={o}>Số lần<input type="number" className="input" min={1} max={99} value={form.gioi_han_so} onChange={(e) => sua('gioi_han_so', e.target.value)} /></label>
            <label style={o}>Tính theo
              <select className="input" value={form.gioi_han_ky} onChange={(e) => sua('gioi_han_ky', e.target.value)}>{Object.entries(KY).map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select>
            </label>
            </>}
            <label style={o}>Từ ngày<input type="date" className="input" value={form.bat_dau} onChange={(e) => sua('bat_dau', e.target.value)} /></label>
            {!form.khong_thoi_han && <label style={o}>Đến ngày<input type="date" className="input" value={form.ket_thuc} onChange={(e) => sua('ket_thuc', e.target.value)} /></label>}
            <label><input type="checkbox" checked={!!form.khong_thoi_han} onChange={(e) => sua('khong_thoi_han', e.target.checked)} /> Không thời hạn</label>
          </div>
          <label style={{ display: 'block', marginTop: 8 }}><input type="checkbox" checked={!!form.dang_bat} onChange={(e) => sua('dang_bat', e.target.checked)} /> Bật ngay
            {!form.anh && <span style={{ fontSize: 12, color: 'var(--phu)' }}> — cần có ảnh: lưu (đang tắt), thêm ảnh ở danh sách rồi bật</span>}</label>
          <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
            <button className="btn btn-primary" onClick={luu} disabled={dangLuu}><Save size={14} /> {dangLuu ? 'Đang lưu…' : 'Lưu'}</button>
            <button className="btn btn-outline" disabled={dangLuu} onClick={() => moForm(null)}>Bỏ</button>
          </div>
          <LoiO loi={loiO.form} />
        </div>
      )}

      <div style={{ marginTop: 20, paddingTop: 12, borderTop: '1px solid var(--vien)' }}>
        <div style={{ fontWeight: 600 }}>Ngày sinh khách — khoảng tuổi cho phép</div>
        <p style={{ color: 'var(--phu)', fontSize: 13, margin: '4px 0 8px' }}>
          Ngày sinh nhập một lần (khách tự nhập trên App hoặc nhân viên nhập ở màn Khách hàng); sau đó chỉ chủ quán sửa. Ngày nằm ngoài khoảng tuổi này bị từ chối.
        </p>
        <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end', flexWrap: 'wrap' }}>
          <label style={o}>Từ (tuổi)<input type="number" className="input" min={0} max={150} value={tuoi.toi_thieu} onChange={(e) => setTuoi({ ...tuoi, toi_thieu: e.target.value })} /></label>
          <label style={o}>Đến (tuổi)<input type="number" className="input" min={0} max={150} value={tuoi.toi_da} onChange={(e) => setTuoi({ ...tuoi, toi_da: e.target.value })} /></label>
          <button className="btn btn-outline" onClick={luuTuoi} disabled={taiLoi || dangLuu}><Save size={14} /> Lưu khoảng tuổi</button>
        </div>
        <LoiO loi={loiO.tuoi} />
      </div>
      <ThanhLuu id="chuong-trinh" coDoi={coDoi || bs.coDoi} dangLuu={dangLuu} onLuu={luu} onBo={() => moForm(null)} />
      <PinBanSan laChu={user?.role === 'owner'} mo={hoiPin} chay={(pin) => luuCung(pin)} dong={() => { setHoiPin(false); if (daTao.current) { moForm(null); tai(); } }} />
    </>
  );
}
