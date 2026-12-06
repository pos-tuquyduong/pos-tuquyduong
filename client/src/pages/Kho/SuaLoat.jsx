/**
 * KHO-SUA-LOAT-1 C1–C5 — bảng sửa hàng loạt (màn Nguyên liệu bật chế độ sửa; bản thử 7KniQwymzMznWXs1ZmTwsK tab 1). Cột: Tên · Nhóm · Nhà cung cấp ·
 * Giá hiện hành (đ / đơn vị lưu) · Hạn dùng (ngày) · Báo sắp hết dưới (đơn vị HIỆN — đổi ×/÷ he_so_doi lúc gửi) · Đang dùng · Đang có (chỉ xem).
 * Ô đổi tô vàng; tick + "Áp ±x %" (apPhanTram — chung.js) chỉ đổi ô trên màn; "Xem lại & lưu" → HopLyDo → MỘT PUT /kho/nguyen-lieu.
 * "cu" gửi = SỐ THÔ máy chủ trả (không qua đổi đơn vị — không 409 oan vì làm tròn). 409 / lỗi dòng → tô đỏ dòng `id`, GIỮ ô đang sửa.
 * Còn ô chưa lưu: đổi tab hỏi (datChuaLuu — Kho/index.jsx), đóng trình duyệt hỏi (beforeunload), bấm thoát bảng hỏi (HopHoi).
 * KHO-SUA-LOAT-2: "Đang có" là ô gõ (đơn vị HIỆN) khi máy chủ cho chỉnh tay (kiem.duoc_chinh_tay) — số đầu = số máy chủ dùng (mayGhi, gồm phiếu chờ);
 * ô đổi đi CÙNG yêu cầu PUT (chinh_ton + mốc + ma_gui — thanLuu), máy chủ ghi một giao dịch. Ô "Chọn tất cả" (dòng đang hiện) · nút "Tên" ▲▼ (bamTen).
 * KHO-DON-VI-2: "Báo sắp hết dưới" và "Đang có" là ô lượng chung (OSoLuong — gõ "10kg", "1,5", rời ô hiện "10.000 g"); ô lỗi → khoá "Xem lại & lưu".
 */
import { useEffect, useMemo, useState } from 'react';
import { api } from '../../utils/api';
import { baoXong, baoLoiTu } from '../../components/thongBaoKho.js';
import { datChuaLuu } from '../../components/thayDoiKho.js';
import { so, soGon, apPhanTram, daDoiChu, maGuiMoi, mayGhi, daDoiTon, thanLuu, trangThaiChon, chonTatCa, dongSo, dvMacDinh } from './chung';
import HopLyDo from './HopLyDo';
import HopHoi from './HopHoi';
import OSoLuong from '../../components/OSoLuong';
import { docSoLuong, oHien, ghiChuSo } from '../../utils/soLuong.js';

const CHU_Y_LUU = 'sua-loat';
const soHoacNull = (x) => (x === '' || x == null ? null : Number(x));
/** Mỗi cột: nhãn, ô gõ (form ↔ giá trị máy chủ). doc = giá trị thô → chữ trong ô; ve = chữ trong ô → giá trị gửi máy chủ. */
const COT = [
  { k: 'nhom_id', nhan: 'Nhóm', loai: 'nhom' },
  { k: 'nha_cung_cap_id', nhan: 'Nhà cung cấp', loai: 'ncc' },
  { k: 'gia_nhap', nhan: 'Giá hiện hành', loai: 'so', dv: (n) => `đ/${n.don_vi_luu}` },
  { k: 'han_ngay', nhan: 'Hạn dùng (ngày)', loai: 'so', buoc: '1' },   // số ngày nguyên 1…3650 (máy chủ: tinh.soNgayNguyen)
  { k: 'ton_toi_thieu', nhan: 'Báo sắp hết dưới', loai: 'luong' },   // KHO-DON-VI-2: lưu theo đơn vị lưu, ô theo đơn vị HIỆN
  { k: 'dang_dung', nhan: 'Đang dùng', loai: 'dung' },
];
const heSo = (n) => Number(n.he_so_doi) || 1;
const oCua = (n, c) => (n[c.k] == null ? '' : c.loai === 'luong' ? oHien(Number(n[c.k]) / heSo(n), n) : c.loai === 'so' ? soGon(n[c.k])
  : String(c.loai === 'dung' ? Number(n[c.k]) ? 1 : 0 : n[c.k]));
const guiCua = (n, c, o) => (c.loai === 'dung' ? Number(o) : c.loai === 'luong' ? docSoLuong(o, n).so_luu : c.loai === 'so' ? (o === '' ? null : Number(soGon(o))) : soHoacNull(o));
const loiLuong = (n, c, o) => c?.loai === 'luong' && !!docSoLuong(o, n).loi;
const TAI_LAI = ['DA_CO_NGUOI_SUA', 'KHO_TON_DOI', 'KHO_DA_KIEM', 'KHO_MOC_SAI'];   // lỗi "số vừa đổi" → nút tải lại, giữ ô đang gõ
const thoCua = (n, k) => (k === 'dang_dung' ? (Number(n[k]) ? 1 : 0) : n[k] == null ? null : k === 'ten' ? n[k] : Number(n[k]));

export default function SuaLoat({ dl, ds, ton, kiem = {}, tenChieu = null, bamTen, thoat, taiLai }) {
  const [sua, setSua] = useState({});   // id → { trường: chữ trong ô }
  const [tonGo, setTonGo] = useState({});   // id → chữ trong ô "Đang có"
  const maGui = useMemo(maGuiMoi, [sua, tonGo]);   // MỘT chỗ: ô nào đổi (gõ, Áp %, bỏ hết, lưu xong) → mã mới; gửi lại y hệt (mất mạng) = cùng mã → máy chủ trả lần đã ghi
  const [chon, setChon] = useState(() => new Set());
  const [pt, setPt] = useState('');
  const [xem, setXem] = useState(false);
  const [dang, setDang] = useState(false);
  const [loiDong, setLoiDong] = useState(null);   // { id, error }
  const [hoi, setHoi] = useState(null);
  const theoId = new Map(dl.nguyen_lieu.map((n) => [n.id, n]));
  const tenNhom = (id) => dl.nhom.find((x) => x.id === Number(id))?.ten ?? 'Chưa xếp nhóm';
  const tenNcc = (id) => dl.nha_cung_cap.find((x) => x.id === Number(id))?.ten ?? 'Chưa chọn';

  const oTen = (n) => sua[n.id]?.ten ?? n.ten;
  const o = (n, c) => sua[n.id]?.[c.k] ?? oCua(n, c);
  /** Các ô đã đổi THẬT (giá trị gửi khác số thô) → [{ n, k, cu, moi, chu }]. */
  const doi = Object.entries(sua).flatMap(([id, x]) => {
    const n = theoId.get(Number(id));
    if (!n) return [];
    return Object.keys(x).flatMap((k) => {
      const c = COT.find((y) => y.k === k);
      if (loiLuong(n, c, x[k])) return [];   // ô lỗi không vào danh sách — đếm ở soLoi, khoá nút
      const moi = k === 'ten' ? x.ten.trim() : guiCua(n, c, x[k]);
      const cu = thoCua(n, k);
      if (k === 'ten' ? !moi || !daDoiChu(x.ten, cu) : (moi == null ? cu == null : cu != null && Math.abs(moi - cu) < 1e-9)) return [];
      return [{ n, k, cu, moi }];
    });
  });
  const duocTon = !!kiem.duoc_chinh_tay;
  const dvCua = (n) => n.don_vi_hien || n.don_vi_luu;
  const mayCua = (n) => mayGhi(kiem, { id: n.id, he_so_doi: n.he_so_doi, ton_hien: ton.get(n.id)?.ton_hien });
  const oTon = (n) => tonGo[n.id] ?? oHien(mayCua(n).so, n);
  const doiTon = duocTon ? Object.entries(tonGo).flatMap(([id, go]) => {
    const n = theoId.get(Number(id));
    const k = n && docSoLuong(go, n);
    return n && !k.loi && daDoiTon(go, mayCua(n).so, n) ? [{ n, go, moi: k.so_hien, may: mayCua(n).so }] : [];
  }) : [];
  const soLoi = Object.entries(sua).reduce((t, [id, x]) => t + Object.keys(x).filter((k) => loiLuong(theoId.get(Number(id)), COT.find((y) => y.k === k), x[k])).length, 0)
    + (duocTon ? Object.entries(tonGo).filter(([id, go]) => theoId.get(Number(id)) && docSoLuong(go, theoId.get(Number(id))).loi).length : 0);
  const soO = doi.length + doiTon.length;
  const soNL = new Set([...doi, ...doiTon].map((d) => d.n.id)).size;
  const daDoi = (n, k) => doi.some((d) => d.n.id === n.id && d.k === k);
  const coDoi = soO > 0;
  const tc = trangThaiChon(ds, chon);

  useEffect(() => { datChuaLuu(CHU_Y_LUU, coDoi); }, [coDoi]);
  useEffect(() => () => datChuaLuu(CHU_Y_LUU, false), []);
  useEffect(() => {
    if (!coDoi) return undefined;
    const chan = (e) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', chan);
    return () => window.removeEventListener('beforeunload', chan);
  }, [coDoi]);

  const datO = (n, k, v) => setSua((s) => ({ ...s, [n.id]: { ...s[n.id], [k]: v } }));
  const datTon = (n, v) => setTonGo((s) => ({ ...s, [n.id]: v }));
  const tick = (id) => setChon((s) => { const t = new Set(s); if (t.has(id)) t.delete(id); else t.add(id); return t; });
  const ap = () => setSua((s) => {
    const kq = { ...s };
    const cGia = COT.find((c) => c.k === 'gia_nhap');
    for (const id of chon) {
      const n = theoId.get(id);
      if (!n || o(n, cGia) === '') continue;
      kq[id] = { ...kq[id], gia_nhap: String(apPhanTram(Number(o(n, cGia)), Number(String(pt).replace(',', '.')))) };
    }
    return kq;
  });
  const boHet = () => { setSua({}); setTonGo({}); setChon(new Set()); setLoiDong(null); };
  const thoatBang = () => (coDoi ? setHoi({ tieuDe: 'Chưa lưu thay đổi', loi: `Còn ${soO} ô chưa lưu. Thoát bảng thì các thay đổi sẽ mất.`, dongY: 'Bỏ thay đổi, thoát',
    onDongY: () => { datChuaLuu(CHU_Y_LUU, false); thoat(); } }) : thoat());
  const chu = (n, k, v) => (k === 'ten' ? v : k === 'nhom_id' ? tenNhom(v) : k === 'nha_cung_cap_id' ? tenNcc(v) : k === 'dang_dung' ? (v ? 'Đang dùng' : 'Ngừng dùng')
    : v == null ? '(trống)' : k === 'ton_toi_thieu' ? oHien(v / heSo(n), n) : k === 'gia_nhap' ? `${so(v)} đ/${n.don_vi_luu}` : `${so(v)} ngày`);
  const nhan = (k) => (k === 'ten' ? 'Tên' : COT.find((c) => c.k === k).nhan);
  const luu = async (lyDo) => {
    const theo = new Map();
    for (const d of doi) theo.set(d.n.id, { ...theo.get(d.n.id), id: d.n.id, [d.k]: { cu: d.cu, moi: d.moi } });
    const chinhTon = doiTon.map((d) => { const t = ton.get(d.n.id) || d.n; return { nguyen_lieu_id: d.n.id, ...dongSo({ ...d.n, ...t }, d.go, dvMacDinh(t.don_vi_chon), 'thuc') }; });
    setDang(true);
    try {
      const r = await api.put('/kho/nguyen-lieu', thanLuu([...theo.values()], chinhTon, lyDo, kiem, maGui));
      baoXong(`Đã lưu ${chinhTon.length ? soNL : r.so_dong ?? soNL} nguyên liệu`);
      setSua({}); setTonGo({}); setChon(new Set()); setXem(false); setLoiDong(null);
      datChuaLuu(CHU_Y_LUU, false);
      taiLai();
    } catch (e) {
      baoLoiTu('lưu bảng sửa', e);
      setLoiDong({ id: e.id ?? null, error: e.message, taiLai: TAI_LAI.includes(e.code) });
      setXem(false);
    } finally { setDang(false); }
  };

  return (
    <div>
      <div className="kho-hang">
        <button className="btn btn-outline" onClick={thoatBang}>Xong (thoát bảng)</button>
        <span className="kho-nho" aria-live="polite">{soO ? `Đã sửa ${soO} ô trên ${soNL} nguyên liệu` : 'Chưa sửa ô nào'}</span>
      </div>
      <div className="kho-hang">
        <span>Giá các dòng đã tick</span>
        <input className="input kho-hep kho-o-go" inputMode="decimal" aria-label="Phần trăm" placeholder="±%" value={pt} onChange={(e) => setPt(e.target.value)} />
        <span>%</span>
        <button className="btn btn-outline" disabled={!chon.size || !Number.isFinite(Number(String(pt).replace(',', '.'))) || String(pt).trim() === ''} onClick={ap}>Áp</button>
        <button className="btn btn-outline" disabled={!Object.keys(sua).length && !Object.keys(tonGo).length && !chon.size} onClick={boHet}>Bỏ hết</button>
        <button className="btn btn-primary" disabled={!coDoi || soLoi > 0} onClick={() => setXem(true)}>Xem lại &amp; lưu</button>
        {soLoi > 0 && <span className="kho-loi">Còn {soLoi} ô gõ chưa đúng — sửa chữ đỏ trước khi lưu</span>}
      </div>
      <p className="kho-ghi-chu-so">{ghiChuSo(false)}</p>
      {loiDong && <div className="kho-loi" role="alert">{loiDong.error}{loiDong.taiLai && <> · <button type="button" className="btn btn-sm btn-outline"
        onClick={() => { setLoiDong(null); taiLai(); }}>Tải lại để thấy số mới</button> <span className="kho-nho">(ô đang sửa vẫn giữ)</span></>}</div>}
      <div className="kho-bang-sua-khung">
        <table className="kho-bang-sua">
          <thead>
            <tr>
              <th className="kho-cot-ten"><span className="kho-o-dv">
                <label className="kho-o-tick"><input type="checkbox" aria-label="Chọn tất cả dòng đang hiện" checked={tc === 'het'} aria-checked={tc === 'mot_phan' ? 'mixed' : tc === 'het'}
                  ref={(el) => { if (el) el.indeterminate = tc === 'mot_phan'; }} disabled={!ds.length} onChange={() => setChon((s) => chonTatCa(ds, s))} /></label>
                <button type="button" className="kho-nut-ten" onClick={bamTen}>{`Tên${tenChieu === 'az' ? ' ▲' : tenChieu === 'za' ? ' ▼' : ''}`}</button>
              </span></th>
              {COT.map((c) => <th key={c.k}>{c.nhan}</th>)}
              <th>Đang có</th>
            </tr>
          </thead>
          <tbody>
            {ds.map((n) => (
              <tr key={n.id} className={loiDong?.id === n.id ? 'loi' : ''}>
                <td className="kho-cot-ten"><span className="kho-o-dv">
                  <label className="kho-o-tick"><input type="checkbox" checked={chon.has(n.id)} onChange={() => tick(n.id)} aria-label={`Chọn ${n.ten}`} /></label>
                  <input className={`input kho-o-go ${daDoi(n, 'ten') ? 'doi' : ''}`} aria-label={`Tên ${n.ten}`} value={oTen(n)} onChange={(e) => datO(n, 'ten', e.target.value)} />
                </span></td>
                {COT.map((c) => (
                  <td key={c.k}>
                    {c.loai === 'luong' && <OSoLuong className={`input kho-o-go ${daDoi(n, c.k) ? 'doi' : ''}`} aria-label={`${c.nhan} ${n.ten}`} nl={n}
                      value={o(n, c)} onChange={(v) => datO(n, c.k, v)} />}
                    {c.loai === 'so' && <span className="kho-o-dv"><input className={`input kho-o-go ${daDoi(n, c.k) ? 'doi' : ''}`} type="number" min="0" step={c.buoc || 'any'}
                      inputMode="decimal" aria-label={`${c.nhan} ${n.ten}`} value={o(n, c)} onChange={(e) => datO(n, c.k, e.target.value)} />
                      {c.dv && <span className="kho-nho">{c.dv(n)}</span>}</span>}
                    {c.loai === 'nhom' && <select className={`input kho-o-go ${daDoi(n, c.k) ? 'doi' : ''}`} aria-label={`Nhóm ${n.ten}`} value={o(n, c)} onChange={(e) => datO(n, c.k, e.target.value)}>
                      <option value="">Chưa xếp nhóm</option>{dl.nhom.map((x) => <option key={x.id} value={String(x.id)}>{x.ten}</option>)}</select>}
                    {c.loai === 'ncc' && <select className={`input kho-o-go ${daDoi(n, c.k) ? 'doi' : ''}`} aria-label={`Nhà cung cấp ${n.ten}`} value={o(n, c)}
                      onChange={(e) => datO(n, c.k, e.target.value)}><option value="">Chưa chọn</option>
                      {dl.nha_cung_cap.filter((x) => x.dang_dung || x.id === n.nha_cung_cap_id).map((x) => <option key={x.id} value={String(x.id)}>{x.ten}</option>)}</select>}
                    {c.loai === 'dung' && <select className={`input kho-o-go ${daDoi(n, c.k) ? 'doi' : ''}`} aria-label={`Đang dùng ${n.ten}`} value={o(n, c)}
                      onChange={(e) => datO(n, c.k, e.target.value)}><option value="1">Có</option><option value="0">Ngừng</option></select>}
                  </td>
                ))}
                {duocTon ? <td><OSoLuong className={`input kho-o-go ${daDoiTon(tonGo[n.id], mayCua(n).so, n) ? 'doi' : ''}`} aria-label={`Đang có ${n.ten}`} nl={n}
                  value={oTon(n)} onChange={(v) => datTon(n, v)} />
                  {mayCua(n).cho ? <div className="kho-nho">gồm phiếu chờ {mayCua(n).cho > 0 ? '+' : '−'}{so(Math.abs(mayCua(n).cho))}</div> : null}</td>
                  : <td className="kho-mo">{so(ton.get(n.id)?.ton_hien)} {dvCua(n)}</td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {xem && <HopLyDo dong={[...doi.map((d) => ({ ten: d.n.ten, nhan: nhan(d.k), cu: chu(d.n, d.k, d.cu), moi: chu(d.n, d.k, d.moi) })),
        ...doiTon.map((d) => ({ ten: d.n.ten, nhan: 'Đang có', cu: oHien(d.may, d.n), moi: oHien(d.moi, d.n) }))]} dang={dang}
        onLuu={luu} onThoi={() => setXem(false)} />}
      <HopHoi hoi={hoi} onO={() => setHoi(null)} />
    </div>
  );
}
