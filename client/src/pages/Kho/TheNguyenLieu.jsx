/**
 * KHO-GON-2 D1–D2 → KHO-THE-1 — MỘT thẻ cho mỗi nguyên liệu: thêm · sửa · nhập · xem (bản thử chủ quán chốt 30.11).
 *  - id = 'moi' (A1): Tên · Nhóm · Đơn vị (chip g · ml · cái + đơn vị đã thêm) · Nhà cung cấp · Ảnh · "Đang có sẵn" (khối nhập, không bắt buộc) →
 *    MỘT yêu cầu POST /kho/nguyen-lieu (máy chủ tạo nguyên liệu + phiếu nhận trong một giao dịch) → mở thẻ vừa tạo.
 *  - thẻ đang có (A3): đầu thẻ ảnh · tên · nhóm · đơn vị · nhà cung cấp — bút chì sửa tại chỗ (chủ / quản lý; PUT chỉ gửi ô đã đổi). "Đang có N" chữ to +
 *    "+ Nhập" (khối nhập mở NGAY trong thẻ, điền sẵn theo lô trước, "Lưu lô mới" = POST /kho/phieu-nhan) · "− Xuất / hao hụt" (màn con) · "Chỉnh tồn".
 *  - Lịch sử lô (A5): Lô số K · nhập dd.mm · còn / nhập · số đã gõ · giá · hạn · nhà cung cấp · người nhập; lô hết mờ "dùng hết dd.mm". Rồi lịch sử nhập / xuất.
 * KHO-SUA-LOAT-1 D1 / D2: Lưu · Ngừng dùng · Xoá hẳn đi qua hộp "cũ → mới + Lý do" (HopLyDo, cùng hộp với bảng sửa loạt) → PUT / DELETE có ly_do; ô tên / nhóm /
 *  nhà cung cấp / đơn vị + Ngừng dùng / Xoá chỉ hiện khi máy chủ cho sửa (duoc_sua); ảnh + quy cách giữ như cũ. Dưới lịch sử lô: "Nhật ký sửa" (NhatKySua).
 * Điều hướng (mũi tên, tiêu đề, đường dẫn) do index.jsx giữ; `man` = màn con đang mở (null = thẻ); onTen báo tên nguyên liệu lên tiêu đề màn.
 */
import { useEffect, useState } from 'react';
import { Pencil } from 'lucide-react';
import { api } from '../../utils/api';
import { baoXong, baoLoiTu } from '../../components/thongBaoKho.js';
import { so, tien, gio, maGuiMoi, SU_CO, TEN_SU_CO, TRANG_THAI, dongSo, dvMacDinh, luuCua, nhapKhiDoiChip, daDoiChu } from './chung';
import { useGuiPhieu } from './guiPhieu';   // QUYEN-THEM-2: phiếu chờ duyệt → hỏi gửi ai duyệt
import ChonDonVi from './ChonDonVi';   // KHO-DON-VI-1
import ChonCo from './ChonCo';
import ChinhTonTay from './ChinhTonTay';
import OSoLuong from '../../components/OSoLuong';   // KHO-DON-VI-2
import { chipTheoGo, ghiChuSo } from '../../utils/soLuong.js';
import { useChuaLuu } from '../../components/ThanhLuu';   // rời màn khi đang gõ dở → được hỏi
import KhoiNhapLo, { oNhapMoi, dongNhap, nhapHopLe } from './KhoiNhapLo';
import { AnhNho, KhoiAnh } from './AnhNguyenLieu';
import QuyCach from './QuyCach';
import { guiAnhNguyenLieu } from './anh';
import HopLyDo from './HopLyDo';   // KHO-SUA-LOAT-1
import NhatKySua from './NhatKySua';

const NHAN = { du: 'Đủ', duoi_nguong: 'Dưới ngưỡng', het: 'Hết' };
const TEN_LOAI = { PN: 'Nhận hàng', PX: 'Pha chế', PS: 'Phát sinh', KK: 'Kiểm kê / chỉnh tay' };
const CHIP_GOC = ['g', 'ml', 'cái'];
/** Ô đơn vị của khối "Đang có sẵn" khi CHƯA có nguyên liệu: theo chip (chỉ để xem trước — máy chủ tự đặt và tự đổi, tinh.donViTuChip). */
const dsTuChip = (c) => (c === 'g' ? [{ don_vi: 'g', so_luu: 0.001 }, { don_vi: 'kg', so_luu: 1 }] : c === 'ml' ? [{ don_vi: 'ml', so_luu: 0.001 }, { don_vi: 'lít', so_luu: 1 }]
  : c ? [{ don_vi: c, so_luu: 1 }] : []);
const ddmm = (luc) => (luc ? `${luc.slice(8, 10)}.${luc.slice(5, 7)}` : '');

/** A1 — thêm nguyên liệu bằng chính thẻ. */
function TheMoi({ dl, taiDl, goiY, onTao }) {
  const [f, setF] = useState({ ten: '', nhom: null, ncc: null, chip: 'g' });
  const [n, setN] = useState({ so: '', dv: 'g', gia: '', han: '', ncc: null });
  const [khoi, setKhoi] = useState(null);
  const [dang, setDang] = useState(false);
  const [maGui] = useState(maGuiMoi);
  const ds = dsTuChip(f.chip);
  const coNhap = n.so !== '';
  useChuaLuu('kho-the-moi', !dang && (f.ten !== '' || coNhap));
  const doiChip = (c) => {
    if (c === f.chip) return;   // bấm lại chip đang chọn: không xoá giá, không đổi đơn vị khối nhập
    setF({ ...f, chip: c }); setN(nhapKhiDoiChip(n, dsTuChip(c)[0].don_vi));   // giá theo đơn vị cũ không còn nghĩa → ô giá trống
  };
  const luu = async () => {
    if (dang) return;
    setDang(true);
    try {
      const r = await api.post('/kho/nguyen-lieu', { ten: f.ten, don_vi: f.chip, nhom_id: f.nhom, nha_cung_cap_id: f.ncc,
        ...(coNhap && { nhap: { ...dongNhap(n, ds), nha_cung_cap_id: n.ncc ?? f.ncc, ma_gui: maGui } }) });
      baoXong(`Đã thêm ${f.ten}${coNhap ? ' — kho đã cộng' : ''}`);
      if (khoi) await guiAnhNguyenLieu(r.id, khoi).catch((e) => baoLoiTu('lưu ảnh (nguyên liệu đã thêm — chọn lại ảnh trong thẻ)', e));
      onTao(r.id, f.ten.trim());
    } catch (e) {
      baoLoiTu('thêm nguyên liệu', e.code === 'TEN_TRUNG' ? new Error(`Đã có nguyên liệu "${f.ten.trim()}" (có thể đang ngừng dùng) — tìm ở danh sách`) : e);
    } finally { setDang(false); }
  };
  return (
    <div className="kho-the-nl">
      <h3 className="card-title">Thêm nguyên liệu</h3>
      <label className="kho-nho">Tên<input className="input" autoFocus value={f.ten} onChange={(e) => setF({ ...f, ten: e.target.value })} style={{ width: '100%' }} /></label>
      <div className="kho-nho kho-muc-nho">Nhóm</div>
      <ChonCo ds={dl.nhom} value={f.nhom} onChange={(v) => setF({ ...f, nhom: v })} duong="nhom" nhan="Nhóm" themDuoc onThem={taiDl} />
      <div className="kho-nho kho-muc-nho">Đơn vị định lượng</div>
      <div className="kho-chip-hang" role="group" aria-label="Đơn vị định lượng">
        {[...new Set([...CHIP_GOC, ...goiY])].map((c) => <button key={c} type="button" className="kho-chip" aria-pressed={f.chip === c} onClick={() => doiChip(c)}>{c}</button>)}
      </div>
      <div className="kho-nho kho-muc-nho">Nhà cung cấp hay mua</div>
      <ChonCo ds={dl.nha_cung_cap} value={f.ncc} onChange={(v) => setF({ ...f, ncc: v })} duong="nha-cung-cap" nhan="Nhà cung cấp" themDuoc onThem={taiDl} />
      <div className="kho-nho kho-muc-nho">Ảnh (không bắt buộc)</div>
      <KhoiAnh id={null} suaDuoc onGiu={setKhoi} giu={!!khoi} />
      <h4 className="kho-muc">Đang có sẵn <span className="kho-nho">(không bắt buộc — gõ số thì máy ghi luôn lô số 1)</span></h4>
      <KhoiNhapLo f={n} doi={(gt) => setN({ ...n, ...gt })} ds={ds} donViLuu={ds[ds.length - 1]?.don_vi} nccDs={dl.nha_cung_cap} themDuoc={false} onThemNcc={taiDl} />
      <div className="kho-chan">
        <button className="btn btn-primary kho-nut-lon" disabled={dang || !f.ten.trim() || (coNhap && !nhapHopLe(n, ds))} onClick={luu}>{dang ? 'Đang lưu…' : 'Lưu'}</button>
      </div>
    </div>
  );
}

/** A3 — sửa tại chỗ đầu thẻ (chủ / quản lý). Gửi CHỈ ô đã đổi, dạng { cu, moi } (cu = số máy chủ trả — 409 khi người khác vừa sửa); đơn vị khoá khi
 *  nguyên liệu đã có lô / phiếu / công thức (máy chủ cũng chặn). KHO-SUA-LOAT-1: mọi lần ghi qua HopLyDo (lý do bắt buộc). */
function SuaDauThe({ n, dl, taiDl, goiY, xong, dong }) {
  const [f, setF] = useState({ ten: n.ten, nhom: n.nhom_id, ncc: n.nha_cung_cap_id, chip: null });
  const [dang, setDang] = useState(false);
  const [hop, setHop] = useState(null);   // { tieuDe, dong, lam(lyDo), loi }
  const goc = dl.nguyen_lieu.find((x) => x.id === n.id);
  const sua = !!dl.duoc_sua;
  useChuaLuu('kho-sua-the', sua && !dang && (daDoiChu(f.ten, n.ten) || (f.nhom ?? null) !== (n.nhom_id ?? null) || (f.ncc ?? null) !== (n.nha_cung_cap_id ?? null) || (!!f.chip && f.chip !== n.don_vi)));
  const tenNhom = (id) => dl.nhom.find((x) => x.id === id)?.ten ?? 'Chưa xếp nhóm';
  const tenNcc = (id) => dl.nha_cung_cap.find((x) => x.id === id)?.ten ?? 'Chưa chọn';
  const loiHop = (e) => setHop((h) => h && { ...h, loi: e.message });   // lỗi hiện cả trong hộp (giữ lý do đã gõ) lẫn thông báo
  const ghiSua = async (thayDoi, lyDo, tin) => {
    if (dang) return;
    setDang(true);
    try { await api.put(`/kho/nguyen-lieu/${n.id}`, { thay_doi: thayDoi, ly_do: lyDo }); baoXong(tin); setHop(null); await xong(); }
    catch (e) { baoLoiTu('lưu nguyên liệu', e); loiHop(e); } finally { setDang(false); }
  };
  const ghiXoa = async (lyDo) => {
    if (dang) return;
    setDang(true);
    try { await api.delete(`/kho/nguyen-lieu/${n.id}`, { ly_do: lyDo }); baoXong(`Đã xoá nguyên liệu ${n.ten}`); setHop(null); dong(); }
    catch (e) { baoLoiTu('xoá nguyên liệu', e); loiHop(e); } finally { setDang(false); }
  };
  const gui = (thayDoi, dongXem, tin) => setHop({ tieuDe: `Lưu ${n.ten}`, dong: dongXem, lam: (lyDo) => ghiSua(thayDoi, lyDo, tin) });
  const luu = () => {
    const t = {}, d = [];
    const them = (k, nhan, cu, moi, chu) => { t[k] = { cu, moi }; d.push({ ten: n.ten, nhan, cu: chu(cu), moi: chu(moi) }); };
    if (daDoiChu(f.ten, n.ten)) them('ten', 'Tên', n.ten, f.ten.trim(), (x) => x);   // "đã đổi?" so chữ THÔ (chung.daDoiChu) — tên cũ có khoảng trắng thừa không bị gửi kèm
    if ((f.nhom ?? null) !== (n.nhom_id ?? null)) them('nhom_id', 'Nhóm', n.nhom_id ?? null, f.nhom ?? null, tenNhom);
    if ((f.ncc ?? null) !== (n.nha_cung_cap_id ?? null)) them('nha_cung_cap_id', 'Nhà cung cấp', n.nha_cung_cap_id ?? null, f.ncc ?? null, tenNcc);
    if (f.chip && f.chip !== n.don_vi) them('don_vi', 'Đơn vị', n.don_vi, f.chip, (x) => x);
    return d.length ? gui(t, d, `Đã lưu ${f.ten.trim()}`) : xong();
  };
  const doiDung = () => gui({ dang_dung: { cu: n.dang_dung ? 1 : 0, moi: n.dang_dung ? 0 : 1 } },
    [{ ten: n.ten, nhan: 'Đang dùng', cu: n.dang_dung ? 'Đang dùng' : 'Ngừng dùng', moi: n.dang_dung ? 'Ngừng dùng' : 'Đang dùng' }], n.dang_dung ? `Đã ngừng dùng ${n.ten}` : `Đã dùng lại ${n.ten}`);
  const xoa = () => setHop({ tieuDe: `Xoá hẳn ${n.ten}?`, dong: [{ ten: n.ten, nhan: 'Xoá', cu: n.ten, moi: 'Xoá hẳn' }],
    lam: ghiXoa });
  return (
    <div className="kho-khoi-nhap">
      {hop && <HopLyDo tieuDe={hop.tieuDe} dong={hop.dong} loi={hop.loi} dang={dang} onLuu={hop.lam} onThoi={() => setHop(null)} />}
      {sua && <>
      <label className="kho-nho">Tên<input className="input" value={f.ten} onChange={(e) => setF({ ...f, ten: e.target.value })} style={{ width: '100%' }} /></label>
      <div className="kho-nho kho-muc-nho">Nhóm</div>
      <ChonCo ds={dl.nhom} value={f.nhom} onChange={(v) => setF({ ...f, nhom: v })} duong="nhom" nhan="Nhóm" themDuoc onThem={taiDl} />
      <div className="kho-nho kho-muc-nho">Nhà cung cấp hay mua</div>
      <ChonCo ds={dl.nha_cung_cap} value={f.ncc} onChange={(v) => setF({ ...f, ncc: v })} duong="nha-cung-cap" nhan="Nhà cung cấp" themDuoc onThem={taiDl} />
      <div className="kho-nho kho-muc-nho">Đơn vị định lượng: <b>{n.don_vi}</b>{n.co_du_lieu && ' (đã có lô / phiếu / công thức — không đổi được)'}</div>
      {!n.co_du_lieu && <div className="kho-chip-hang" role="group" aria-label="Đổi đơn vị định lượng">
        {[...new Set([...CHIP_GOC, ...goiY])].map((c) => <button key={c} type="button" className="kho-chip" aria-pressed={f.chip === c} onClick={() => setF({ ...f, chip: f.chip === c ? null : c })}>{c}</button>)}
      </div>}
      </>}
      <div className="kho-nho kho-muc-nho">Ảnh</div>
      <KhoiAnh id={n.id} anh={n.anh} ten={n.ten} suaDuoc onDoi={xong} />
      {goc && <QuyCach nl={goc} ds={(dl.quy_cach || []).filter((q) => q.nguyen_lieu_id === n.id)} ten={(dl.ten_quy_cach_them || {})[n.id] || []} tai={taiDl} />}
      {sua && <div className="kho-hang" style={{ marginTop: '0.75rem' }}>
        <button className="btn btn-primary" disabled={dang || !f.ten.trim()} onClick={luu}>{dang ? 'Đang lưu…' : 'Lưu'}</button>
        <button className="btn btn-outline" disabled={dang} onClick={doiDung}>{n.dang_dung ? 'Ngừng dùng' : 'Dùng lại'}</button>
        <button className="btn btn-outline" disabled={dang} onClick={xoa}>Xoá hẳn</button>
      </div>}
    </div>
  );
}

export default function TheNguyenLieu({ id, man, moMan, veThe, vaiTro, onTen, onTao, dong }) {
  const suaDuoc = vaiTro === 'owner' || vaiTro === 'manager';
  const [the, setThe] = useState(null);
  const [ton, setTon] = useState(null);
  const [dl, setDl] = useState(null);
  const [goiY, setGoiY] = useState([]);
  const [loi, setLoi] = useState('');
  const [dang, setDang] = useState(false);
  const [sua, setSua] = useState(false);
  const [nhap, setNhap] = useState(null);   // null = khối nhập đóng; { so, dv, gia, han, ncc }
  const [f, setF] = useState({ so: '', ghi_chu: '', su_co: 'hong', lo_id: '', dv: '' });
  const [maGui, setMaGui] = useState(maGuiMoi);
  const { guiPhieu, hopChon } = useGuiPhieu();

  const taiDl = () => api.get('/kho/nguyen-lieu').then(setDl).catch((e) => setLoi(e.message));
  const taiLai = () => (id === 'moi' ? Promise.resolve() : Promise.all([api.get(`/kho/nguyen-lieu/${id}/the`), api.get('/kho/ton')])
    .then(([t, k]) => { setThe(t); setTon(k); return t; }).catch((e) => setLoi(e.message)));
  useEffect(() => {
    setThe(null); setSua(false); setNhap(null);
    taiDl();
    if (suaDuoc) api.get('/kho/quy-cach/goi-y').then((r) => setGoiY(r.ten || [])).catch(() => {});
    taiLai();
  }, [id]);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { setF({ so: '', ghi_chu: '', su_co: 'hong', lo_id: '', dv: '' }); setMaGui(maGuiMoi()); }, [man, id]);   // đổi nguyên liệu → bỏ đơn vị đã chọn

  useChuaLuu('kho-the', !dang && ((!!man && (f.so !== '' || f.ghi_chu !== '')) || !!nhap?.so));
  const tenNL = the?.nguyen_lieu.ten;
  useEffect(() => { if (tenNL && onTen) onTen(tenNL); }, [tenNL]);   // eslint-disable-line react-hooks/exhaustive-deps

  if (id === 'moi') return dl ? <TheMoi dl={dl} taiDl={taiDl} goiY={goiY} onTao={onTao} /> : loi ? <div className="kho-loi">{loi}</div> : <p>Đang tải…</p>;
  if (!the || !ton || !dl) return loi ? <div className="kho-loi">{loi}</div> : <p>Đang tải…</p>;
  const n = the.nguyen_lieu;
  const thuTon = ton.nguyen_lieu.find((x) => x.id === id);
  const nDv = { he_so_doi: n.he_so_doi, don_vi_luu: n.don_vi_luu, don_vi_hien: n.don_vi_hien, don_vi_chon: n.don_vi_chon };
  const dv = f.dv || dvMacDinh(nDv.don_vi_chon);
  const xong = async (tin) => { baoXong(tin); if (man) veThe(); await taiLai(); };   // đang ở thẻ (nhập lô) thì đứng yên, xem số mới
  const gui = async (viec, lam, tin) => {
    if (dang) return;
    setDang(true);
    try { if ((await lam()) !== null) await xong(tin); } catch (e) { baoLoiTu(viec, e); } finally { setDang(false); }   // null = bấm Huỷ ở hộp gửi ai duyệt
  };
  const luuLo = () => gui('nhập lô', async () => {
    await api.post('/kho/phieu-nhan', { ma_gui: maGui, nha_cung_cap_id: nhap.ncc, dong: [{ nguyen_lieu_id: id, ...dongNhap(nhap, n.don_vi_chon) }] });
    setNhap(null); setMaGui(maGuiMoi());   // chỉ khi máy chủ nhận — lỗi thì giữ ô đã gõ, bấm lại cùng ma_gui không ghi đôi
  }, `Đã nhập ${n.ten} — kho đã cộng`);
  const xuat = () => gui('ghi xuất / hao hụt', () => guiPhieu('/kho/phieu-phat-sinh', { ma_gui: maGui, su_co: f.su_co, ghi_chu: f.ghi_chu || null,
    muc: [{ ...(f.su_co === 'het_han' && f.lo_id ? { lo_id: Number(f.lo_id) } : { nguyen_lieu_id: id }), ...dongSo(nDv, f.so, dv, 'luong') }] },
  `Phiếu xuất ${n.ten} cần duyệt — gửi ai duyệt?`), `Đã ghi xuất ${n.ten}`);
  const soOk = luuCua(nDv, f.so, dv) > 0;   // KHO-DON-VI-2: đọc "1,5kg" — lỗi / rỗng = NaN
  // "+ Thêm" đơn vị (ChonDonVi báo lên): nối vào danh sách của thẻ — không sửa mảng máy chủ gửi; lần tải sau máy chủ gửi kèm
  const themDv = (x) => setThe((t) => ({ ...t, nguyen_lieu: { ...t.nguyen_lieu, don_vi_chon: [...t.nguyen_lieu.don_vi_chon, x] } }));

  if (man === 'xuat') {
    return (
      <div className="kho-the-nl">
        {hopChon}
        <h3 className="card-title">Xuất / hao hụt · {n.ten}</h3>
        <div className="kho-tabs">{Object.entries(SU_CO).map(([ma, ten]) => <button key={ma} className={`kho-tab ${f.su_co === ma ? 'on' : ''}`} onClick={() => setF({ ...f, su_co: ma })}>{ten}</button>)}</div>
        {f.su_co === 'het_han' && (
          <select className="input" value={f.lo_id} onChange={(e) => setF({ ...f, lo_id: e.target.value })} style={{ width: '100%', marginBottom: '0.5rem' }}>
            <option value="">— chọn lô hết hạn —</option>
            {the.lo.map((l) => <option key={l.id} value={l.id}>lô còn {so(l.con_hien)} {n.don_vi} · {l.han_dung ? `hạn ${gio(l.han_dung)}` : 'không hạn'}</option>)}
          </select>
        )}
        <div className="kho-dong">
          <OSoLuong placeholder={n.don_vi} aria-label="Số xuất" nl={nDv} macDinh={nDv.don_vi_chon?.length ? dv : undefined} value={f.so}
            onChange={(v, kq) => setF({ ...f, so: v, ...(nDv.don_vi_chon?.length && { dv: chipTheoGo(kq, dv) }) })} />
          {nDv.don_vi_chon?.length ? <ChonDonVi ds={nDv.don_vi_chon} value={dv} onChange={(v) => setF({ ...f, dv: v })} ten={n.ten} themDuoc={suaDuoc} nguyenLieuId={id} onThem={(x) => { themDv(x); setF({ ...f, dv: x.don_vi }); }} />
            : <span>{n.don_vi}</span>}
          <input className="input" placeholder={f.su_co === 'khac' ? 'Ghi rõ chuyện gì (bắt buộc)' : 'Ghi chú'} value={f.ghi_chu} onChange={(e) => setF({ ...f, ghi_chu: e.target.value })} />
        </div>
        <p className="kho-ghi-chu-so">{ghiChuSo(!!nDv.don_vi_chon?.length)}</p>
        <div className="kho-chan">
          <button className="btn btn-primary kho-nut-lon" disabled={dang || !soOk || (f.su_co === 'khac' && !f.ghi_chu.trim()) || (f.su_co === 'het_han' && !f.lo_id)} onClick={xuat}>
            {dang ? 'Đang gửi…' : `Ghi ${TEN_SU_CO[f.su_co].charAt(0).toLowerCase()}${TEN_SU_CO[f.su_co].slice(1)}`}</button>
        </div>
      </div>
    );
  }
  if (man === 'chinh' && thuTon) return <ChinhTonTay ton={ton} thu={thuTon} thoi={veThe} xong={() => xong(`Đã chỉnh tồn ${n.ten}`)} />;

  return (
    <div className="kho-the-nl">
      <div className="kho-hang" style={{ alignItems: 'center' }}>
        <AnhNho id={n.id} anh={n.anh} co={56} xem={n.ten} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div>{!n.dang_dung && <b>Ngừng dùng · </b>}{n.nhom_ten || 'Chưa xếp nhóm'} · đơn vị {n.don_vi}{n.nha_cung_cap_ten && ` · mua ở ${n.nha_cung_cap_ten}`}</div>
        </div>
        {suaDuoc && <button className="btn btn-sm btn-outline" aria-label="Sửa nguyên liệu" onClick={() => setSua(!sua)}><Pencil className="ic" size="1em" /></button>}
      </div>
      {sua && <SuaDauThe n={n} dl={dl} taiDl={taiDl} goiY={goiY} xong={async () => { setSua(false); await taiDl(); await taiLai(); }} dong={dong} />}
      <div className="kho-hang" style={{ alignItems: 'baseline' }}>
        <span>Đang có</span>
        <span className="kho-ton-to">{so(n.ton_hien)} {n.don_vi}</span>
        <span className={`kho-nhan-ton ${n.nhan}`}>{NHAN[n.nhan]}</span>
        {n.ton_toi_thieu != null && <span className="kho-nho">ngưỡng {so(n.ton_toi_thieu / (n.he_so_doi || 1))} {n.don_vi}</span>}
        {'gia_nhap' in n && n.gia_nhap != null && <span className="kho-nho">· {tien(n.gia_nhap)}/{n.don_vi_luu}</span>}
      </div>
      {the.cho_duyet.length > 0 && (
        <div className="kho-canh">Phiếu chờ duyệt: {the.cho_duyet.map((p) => `${p.so_phieu} ${p.tang ? '+' : '−'}${so(p.luong_hien)} ${n.don_vi} (${p.nguoi_tao})`).join(' · ')}</div>
      )}
      <div className="kho-hang">
        <button className="btn btn-primary" onClick={() => setNhap(nhap ? null : oNhapMoi(n.don_vi_chon, the.lo_truoc))}>+ Nhập</button>
        <button className="btn btn-outline" onClick={() => moMan('xuat')}>− Xuất / hao hụt</button>
        {ton.duoc_chinh_tay && <button className="btn btn-outline" onClick={() => moMan('chinh')}>Chỉnh tồn</button>}
      </div>
      {nhap && (
        <div className="card kho-khoi-the">
          <b>Nhập thêm</b>
          <div className="kho-nho">Ai nhận cũng cộng kho NGAY — người nhận chịu trách nhiệm; chủ / quản lý thấy ở Diễn biến.</div>
          <KhoiNhapLo f={nhap} doi={(gt) => setNhap({ ...nhap, ...gt })} ds={n.don_vi_chon} donViLuu={n.don_vi_luu} homNay={the.hom_nay} nccDs={dl.nha_cung_cap}
            themDuoc={suaDuoc} nguyenLieuId={id} onThemNcc={taiDl} onThemDv={themDv} />
          <div className="kho-chan"><button className="btn btn-primary kho-nut-lon" disabled={dang || !nhapHopLe(nhap, n.don_vi_chon)} onClick={luuLo}>
            {dang ? 'Đang gửi…' : 'Lưu lô mới'}</button></div>
        </div>
      )}
      <h4 className="kho-muc">Lịch sử lô</h4>
      {!the.lich_su_lo.length && <p className="kho-nho">Chưa nhập lô nào.</p>}
      {the.lich_su_lo.map((l) => (
        <div key={l.id} className={`kho-lo ${l.con <= 1e-9 ? 'het' : ''}`}>
          <div className="kho-dong"><b style={{ flex: 1 }}>Lô số {l.so_lo} · nhập {ddmm(l.tao_luc)}</b>
            <span>{l.con <= 1e-9 ? 'hết' : `còn ${so(l.con_hien)} / ${so(l.so_luong_hien)} ${n.don_vi}`}</span></div>
          <div className="kho-nho">{[l.so_go != null && l.don_vi_go ? `${so(l.so_go)} ${l.don_vi_go}` : `${so(l.so_luong_hien)} ${n.don_vi}`,
            'gia_von' in l && l.gia_von != null && `${tien(l.gia_von)}/${n.don_vi_luu}`, l.han_dung ? `hạn ${ddmm(l.han_dung)}` : 'không hạn', l.nha_cung_cap,
            l.nguoi && `${l.nguoi} nhập`, l.dung_het && `dùng hết ${ddmm(l.dung_het)}`].filter(Boolean).join(' · ')}</div>
        </div>
      ))}
      <NhatKySua duong={`/kho/nguyen-lieu/${id}`} lamMoi={the} />
      <h4 className="kho-muc">Dùng cho món</h4>
      {!the.dung_cho_mon.length && <p className="kho-nho">Chưa có công thức nào dùng nguyên liệu này.</p>}
      {the.dung_cho_mon.map((m) => (
        <div key={m.san_pham_id} className="kho-dong"><span style={{ flex: 1 }}>{m.ten}</span>
          <span className="kho-nho">1 phần {so(m.mot_phan_hien)} {n.don_vi} · đủ khoảng <b>{so(m.du_phan)}</b> phần</span></div>
      ))}
      <h4 className="kho-muc">Lịch sử nhập / xuất</h4>
      {the.lich_su.map((d) => (
        <div key={d.phieu_id} className="kho-dong kho-nho"><span style={{ flex: 1 }}>{gio(d.luc)} · {d.so_phieu} · {TEN_LOAI[d.loai] || d.loai}{d.su_co && ` (${TEN_SU_CO[d.su_co] || d.su_co})`}</span>
          <b>{d.so_luong > 0 ? '+' : '−'}{so(Math.abs(d.so_luong_hien))} {n.don_vi}</b>
          <span>· {d.nguoi}{d.trang_thai !== 'da_duyet' && ` · ${TRANG_THAI[d.trang_thai] || d.trang_thai}`}{d.ghi_chu && ` · ${d.ghi_chu}`}</span></div>
      ))}
    </div>
  );
}
