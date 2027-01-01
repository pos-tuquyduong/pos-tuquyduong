/**
 * BAN-THAT-2 — "Bán thật (xoá số liệu thử)": xem trước → chọn Giữ / Xoá từng giao dịch hoặc "Tất cả" (chủ quán 01.01 F2) → tải bản sao → gõ chữ + PIN. Một lần trong đời quán.
 * Chưa chọn hết, chưa tải xong, gõ chưa đúng chữ: nút xoá đứng im và nói thiếu gì.
 */
import { useState, useEffect, useMemo } from 'react';
import { Check, Download, Trash2 } from 'lucide-react';
import { banThatApi } from '../../utils/banThatApi';
import { api } from '../../utils/api';
import { useChuaLuu } from '../../components/ThanhLuu';
import { baoXong, baoLoiTu } from '../../components/thongBaoKho.js';
import HoiPin from '../../components/HoiPin';
import LoiO from '../../components/LoiO';
import HopHoi from '../Kho/HopHoi';
import { cauTuLuc } from './tinh';
import { NHOM, datChon, chuaChon, thanGui, cong, conThieu, giuLuaChon } from './chonGiu';

const so = (n) => Number(n || 0).toLocaleString('vi-VN');
const MOI_LAN = 30;

function CapNut({ nhom, gia, ten, chon }) {
  return (
    <span className="bt-cap" role="group" aria-label={ten}>
      <button type="button" aria-pressed={gia === 'giu'} onClick={() => chon('giu')}>{nhom.giu}</button>
      <button type="button" className="do" aria-pressed={gia === 'xoa'} onClick={() => chon('xoa')}>{nhom.xoa}</button>
    </span>
  );
}

function MotNhom({ nhom, ds, chon, dat }) {
  const [hien, setHien] = useState(MOI_LAN);
  if (!ds.length) return null;
  const giaChung = ds.every((d) => chon[d.id] === chon[ds[0].id]) ? chon[ds[0].id] : undefined;
  return (
    <div className="bt-nhom">
      <div className="bt-dong bt-dau"><div><b>{nhom.ten} ({so(ds.length)})</b>{nhom.phu && <small>{nhom.phu}</small>}</div></div>
      <div className="bt-dong bt-tat"><div><b>Tất cả</b></div><CapNut nhom={nhom} gia={giaChung} ten={`Tất cả ${nhom.ten}`} chon={(g) => dat(ds.map((d) => d.id), g)} /></div>
      {ds.slice(0, hien).map((d) => (
        <div className="bt-dong" key={d.id}>
          <div><b>{d.ten}</b><small>{d.nhom === 'khach' ? [d.mo_ta, d.so_don > 0 && `${so(d.so_don)} đơn đi theo`].filter(Boolean).join(' · ') : [`${so(d.tien)}đ`, d.mo_ta, cauTuLuc(d.luc), d.ma_don?.split('-').pop()].filter(Boolean).join(' · ')}</small></div>
          <CapNut nhom={nhom} gia={chon[d.id]} ten={d.ten} chon={(g) => dat([d.id], g)} />
        </div>
      ))}
      {ds.length > hien && <button type="button" className="btn btn-outline bt-them" onClick={() => setHien((n) => n + MOI_LAN)}>Xem thêm {so(Math.min(MOI_LAN, ds.length - hien))} dòng</button>}
    </div>
  );
}

const dem = (...cap) => cap.filter(([n]) => n > 0).map(([n, chu]) => `${so(n)} ${chu}`).join(', ');   // thứ nào 0 thì khỏi kể
const cauXoa = (d) => [dem([d.don, 'đơn']), dem([d.phieu_kho, 'phiếu kho'], [d.lo, 'lô hàng']) + (d.lo ? ' (tồn về 0, kiểm kê lại một lần)' : ''), dem([d.dem_ket, 'lần đếm két'], [d.so_thue, 'sổ thuế tháng']),
  dem([d.viec_cu, 'việc các ngày cũ'], [d.yeu_cau, 'yêu cầu duyệt']), 'Lượt dùng mã, chương trình, quà', 'Nhật ký hoạt động', d.don_an ? `Không hỏi lại: ${so(d.don_an)} đơn đã huỷ, đã hoàn hết hoặc 0đ` : ''].filter(Boolean);
const cauGiu = (d) => [`Hồ sơ ${so(d.khach)} khách (khách thử thì xoá từng người ở màn Khách)`, 'Món, giá, ảnh, combo, khuyến mãi đã cài', 'Nguyên liệu, công thức, nhà cung cấp', 'Nhân viên, quyền, mọi Cài đặt, nội dung App'];

function DaBanThat({ dau, vuaXong }) {
  return (
    <div className="card"><h2>Đã bán thật</h2>
      <p>Bấm lúc {cauTuLuc(dau.luc)}, người bấm: {dau.nguoi}. Đã xoá {so(dau.tong_dong)} dòng số liệu thử, giữ {so(dau.giu_don)} đơn và {so(dau.giu_khach)} khách còn số.</p>
      {vuaXong && <p className="bt-luu-y">Kho đang là 0. Nhập hàng hoặc kiểm kê, pha chế xong thì quầy và App bán được.</p>}
      <p className="bt-nho">Việc này chỉ làm một lần, nút đã khoá hẳn. Tập cho nhân viên thì dùng "Tạm dừng để test" ở trên.</p>
    </div>
  );
}

export default function XoaThu() {
  const [x, setX] = useState(null);
  const [mo, setMo] = useState(false);
  const [chon, setChon] = useState({});
  const [keo, setKeo] = useState(0);
  const [daTai, setDaTai] = useState(false);
  const [dangTai, setDangTai] = useState(false);
  const [go, setGo] = useState('');
  const [hoi, setHoi] = useState(false);
  const [hoiKeo, setHoiKeo] = useState(null);
  const [loi, setLoi] = useState('');
  useChuaLuu('ban-that', Object.keys(chon).length > 0);
  const doc = async (cu) => {   // cu = màn đang hiện: có đơn mới thì chỉ hỏi thêm dòng mới
    try { const r = await banThatApi.xemXoaThu(); setX({ ...r, vua_xong: !!cu?.can_hang }); setChon((c) => (r.don_vi ? giuLuaChon(cu?.don_vi, r.don_vi, c) : {})); setKeo(0); setDaTai(false); } catch (e) { setLoi(e.message); }
  };
  useEffect(() => { doc(); }, []);
  const theoNhom = useMemo(() => NHOM.map((n) => ({ n, ds: (x?.don_vi || []).filter((d) => !d.an && d.nhom === n.ma) })), [x]);
  if (!x) return loi ? <div className="card"><LoiO loi={loi} /></div> : null;
  if (x.da_ban_that) return <DaBanThat dau={x.da_ban_that} vuaXong={x.vua_xong} />;

  const ap = (r) => { setChon(r.chon); setLoi(''); };
  const dat = (ids, gia) => {
    const r = datChon(x.don_vi, chon, ids, gia);
    if (gia === 'xoa' && r.keo + r.them) {   // không đơn nào tự thành Xoá mà không hỏi
      const noi = [r.keo && `${so(r.keo)} dòng đang chọn Giữ`, r.them && `${so(r.them)} dòng chưa chọn`].filter(Boolean).join(' và ');
      setHoiKeo({ tieuDe: 'Xoá cả đơn của khách này?', loi: `${noi} sẽ thành Xoá theo, vì khách của các đơn đó về 0.`, dongY: `Xoá cả ${so(r.keo + r.them)} dòng`, onDongY: () => { ap(r); setKeo(0); } });
      return;
    }
    ap(r); setKeo(r.keo);
  };
  const con = chuaChon(x.don_vi, chon), giu = cong(x.don_vi, chon, 'giu'), bo = cong(x.don_vi, chon, 'xoa');
  const taiBanSao = async () => {
    setDangTai(true); setLoi('');
    try { await api.download('/backup/export-all', 'POS-truoc-khi-ban-that.xlsx'); setDaTai(true); baoXong('Đã tải bản sao về máy'); } catch (e) { setLoi(`Chưa tải được bản sao: ${e.message}`); } finally { setDangTai(false); }
  };
  const thieu = conThieu({ x, chon, daTai, go });
  const bam = () => { if (thieu) { setLoi(thieu); return; } setLoi(''); setHoi(true); };
  const xoa = async (pin) => {
    const r = await banThatApi.xoaThu({ pin, go, ma: x.ma, ...thanGui(chon) });
    setChon({}); setX({ da_ban_that: r, vua_xong: x.can_hang }); baoXong('Đã xoá số liệu thử');
  };
  const hong = async (e) => { baoLoiTu('xoá số liệu thử', e); setLoi(e.message); await doc(x); setLoi(e.message); };   // mất mạng giữa chừng: đọc lại là biết đã xoá xong hay chưa
  return (
    <div className="card bt-xoa">
      <h2>Bán thật (xoá số liệu thử)</h2>
      <p>Bấm <b>một lần duy nhất</b>, trước ngày khai trương. Khác với test ở trên: xoá rồi không lấy lại được trên quầy.</p>
      {x.can_hang && <p className="bt-luu-y"><b>Bấm lúc quán đã đóng cửa.</b> Xoá xong kho về 0: phải nhập hàng hoặc kiểm kê, pha chế lại rồi mới bán được, cả ở quầy lẫn trên App.</p>}
      {!mo ? <button type="button" className="btn btn-outline bt-rong" onClick={() => setMo(true)}>Xem sẽ xoá gì, giữ gì</button> : (
        <>
          <div className="bt-hai">
            <div><b className="bt-do">Xoá</b><ul>{cauXoa(x.dem).map((c) => <li key={c}>{c}</li>)}</ul></div>
            <div><b className="bt-luc">Giữ</b><ul>{cauGiu(x.dem).map((c) => <li key={c}>{c}</li>)}</ul></div>
          </div>
          <h3>1. Chọn giữ hay xoá</h3>
          <p>Chọn từng dòng hoặc bấm "Tất cả". Khách đã trả tiền thật thì giữ.</p>
          {theoNhom.map(({ n, ds }) => <MotNhom key={n.ma} nhom={n} ds={ds} chon={chon} dat={dat} />)}
          <p className="bt-nho" role="status">{con ? `Còn ${so(con)} dòng chưa chọn.` : `Đã chọn hết: giữ ${so(giu.don)} đơn (${so(giu.tien)}đ), xoá ${so(bo.don)} đơn (${so(bo.tien)}đ).`}{keo > 0 && ` Vừa đổi ${so(keo)} dòng từ Xoá sang Giữ, vì đơn được giữ thì khách của đơn cũng phải giữ.`}</p>
          <h3>2. Tải bản sao đầy đủ</h3>
          <button type="button" className="btn btn-outline bt-rong" disabled={dangTai} onClick={taiBanSao}>{daTai ? <Check size={18} /> : <Download size={18} />} {dangTai ? 'Đang tải…' : daTai ? 'Đã tải. Tải lại' : 'Tải bản sao về máy'}</button>
          <p className="bt-nho">Có đủ mọi số liệu, trừ ảnh hoá đơn nhập, ảnh việc và ảnh biên lai hoàn tiền.</p>
          <h3>3. Gõ chữ {x.chu}</h3>
          <input className="input bt-go" value={go} autoCapitalize="characters" autoComplete="off" placeholder={x.chu} aria-label={`Gõ ${x.chu}`} onChange={(e) => { setGo(e.target.value); setLoi(''); }} />
          <LoiO loi={loi} />
          <button type="button" className="btn btn-danger bt-rong" onClick={bam}><Trash2 size={18} /> Xoá số liệu thử và bán thật</button>
          {thieu && !loi && <p className="bt-nho">{thieu}.</p>}
        </>
      )}
      <HopHoi hoi={hoiKeo} onO={() => setHoiKeo(null)} />
      <HoiPin mo={hoi} tieuDe={`Xoá ${so(bo.don)} đơn (${so(bo.tien)}đ), giữ ${so(giu.don)} đơn (${so(giu.tien)}đ). Gõ PIN chủ quán`} ten="xoá" chay={xoa} loiKhac={hong} dong={() => setHoi(false)} />
    </div>
  );
}
