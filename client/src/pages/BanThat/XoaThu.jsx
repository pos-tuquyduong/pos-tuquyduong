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
import { cauTuLuc } from './tinh';
import { NHOM, datChon, chuaChon, thanGui, soDonGiu, conThieu } from './chonGiu';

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
  dem([d.viec_cu, 'việc các ngày cũ'], [d.yeu_cau, 'yêu cầu duyệt']), 'Lượt dùng mã, chương trình, quà', 'Nhật ký hoạt động'].filter(Boolean);
const cauGiu = (d) => [`Hồ sơ ${so(d.khach)} khách (khách thử thì xoá từng người ở màn Khách)`, 'Món, giá, ảnh, combo, khuyến mãi đã cài', 'Nguyên liệu, công thức, nhà cung cấp', 'Nhân viên, quyền, mọi Cài đặt, nội dung App'];

export function DaBanThat({ dau }) {
  return (
    <div className="card"><h2>Đã bán thật</h2>
      <p>Bấm lúc {cauTuLuc(dau.luc)}, người bấm: {dau.nguoi}. Đã xoá {so(dau.tong_dong)} dòng số liệu thử, giữ {so(dau.giu_don)} đơn và {so(dau.giu_khach)} khách còn số.</p>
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
  const [loi, setLoi] = useState('');
  useChuaLuu('ban-that', Object.keys(chon).length > 0);
  const doc = () => banThatApi.xemXoaThu().then((r) => { setX(r); setChon({}); setKeo(0); setDaTai(false); setGo(''); return r; }).catch((e) => { setLoi(e.message); });
  useEffect(() => { doc(); }, []);
  const theoNhom = useMemo(() => NHOM.map((n) => ({ n, ds: (x?.don_vi || []).filter((d) => !d.an && d.nhom === n.ma) })), [x]);
  if (!x) return loi ? <div className="card"><LoiO loi={loi} /></div> : null;
  if (x.da_ban_that) return <DaBanThat dau={x.da_ban_that} />;

  const dat = (ids, gia) => { const r = datChon(x.don_vi, chon, ids, gia); setChon(r.chon); setKeo(r.keo); setLoi(''); };
  const con = chuaChon(x.don_vi, chon), giuDon = soDonGiu(x.don_vi, chon);
  const taiBanSao = async () => {
    setDangTai(true); setLoi('');
    try { await api.download('/backup/export-all', 'POS-truoc-khi-ban-that.xlsx'); setDaTai(true); baoXong('Đã tải bản sao về máy'); } catch (e) { setLoi(`Chưa tải được bản sao: ${e.message}`); } finally { setDangTai(false); }
  };
  const thieu = conThieu({ x, chon, daTai, go });
  const bam = () => { if (thieu) { setLoi(thieu); return; } setLoi(''); setHoi(true); };
  const xoa = async (pin) => {
    const r = await banThatApi.xoaThu({ pin, go, ma: x.ma, ...thanGui(chon) });
    setChon({}); setX({ da_ban_that: r }); baoXong('Đã xoá số liệu thử. Quầy bán thật từ bây giờ');
  };
  const hong = async (e) => { baoLoiTu('xoá số liệu thử', e); setLoi(e.message); if (e.code === 'DANH_SACH_DA_DOI' || e.code === 'DA_BAN_THAT') { await doc(); setLoi(e.message); } };
  return (
    <div className="card bt-xoa">
      <h2>Bán thật (xoá số liệu thử)</h2>
      <p>Bấm <b>một lần duy nhất</b>, trước ngày khai trương. Khác với test ở trên: xoá rồi không lấy lại được trên quầy.</p>
      {!mo ? <button type="button" className="btn btn-outline bt-rong" onClick={() => setMo(true)}>Xem sẽ xoá gì, giữ gì</button> : (
        <>
          <div className="bt-hai">
            <div><b className="bt-do">Xoá</b><ul>{cauXoa(x.dem).map((c) => <li key={c}>{c}</li>)}</ul></div>
            <div><b className="bt-luc">Giữ</b><ul>{cauGiu(x.dem).map((c) => <li key={c}>{c}</li>)}</ul></div>
          </div>
          <h3>1. Chọn giữ hay xoá</h3>
          <p>Chọn từng dòng hoặc bấm "Tất cả". Khách đã trả tiền thật thì giữ.</p>
          {theoNhom.map(({ n, ds }) => <MotNhom key={n.ma} nhom={n} ds={ds} chon={chon} dat={dat} />)}
          <p className="bt-nho" role="status">{con ? `Còn ${so(con)} dòng chưa chọn.` : `Đã chọn hết: giữ ${so(giuDon)} đơn.`}{keo > 0 && ` Vừa đổi theo ${so(keo)} dòng, vì đơn được giữ thì khách của đơn cũng phải giữ.`}</p>
          <h3>2. Tải bản sao đầy đủ</h3>
          <button type="button" className="btn btn-outline bt-rong" disabled={dangTai} onClick={taiBanSao}>{daTai ? <Check size={18} /> : <Download size={18} />} {dangTai ? 'Đang tải…' : daTai ? 'Đã tải. Tải lại' : 'Tải bản sao về máy'}</button>
          <h3>3. Gõ chữ {x.chu}</h3>
          <input className="input bt-go" value={go} autoCapitalize="characters" autoComplete="off" placeholder={x.chu} aria-label={`Gõ ${x.chu}`} onChange={(e) => { setGo(e.target.value); setLoi(''); }} />
          <LoiO loi={loi} />
          <button type="button" className="btn btn-danger bt-rong" onClick={bam}><Trash2 size={18} /> Xoá số liệu thử và bán thật</button>
          {thieu && !loi && <p className="bt-nho">{thieu}.</p>}
        </>
      )}
      <HoiPin mo={hoi} tieuDe={`Xoá hết, giữ ${so(giuDon)} đơn — gõ PIN chủ quán`} ten="xoá" chay={xoa} loiKhac={hong} dong={() => setHoi(false)} />
    </div>
  );
}
