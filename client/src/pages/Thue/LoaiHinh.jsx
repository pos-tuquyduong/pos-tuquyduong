// THUE-MAU-1 — tab "Loại hình" (S5): cả quán một loại, nhóm / món nào khác thì chọn riêng; luật (mốc, tỷ lệ, danh sách loại hình) theo năm áp dụng. Chỉ chủ quán + PIN.
import { useEffect, useState } from 'react';
import { thueApi } from '../../utils/api';
import { baoXong, baoLoiTu, lyDoLoi } from '../../components/thongBaoKho.js';
import HoiPin from '../../components/HoiPin';
import LoiO from '../../components/LoiO';
import { so, vnd, docSo, chuPt, docPt } from './chung';

/** Loại hình đang tính cho một món: món → nhóm → quán (như máy chủ, chỉ để hiện chữ "khác quán"). */
const cuaMon = (dat, m, quan) => dat.mon[m.id] || dat.nhom[m.nhom] || quan;

function BangLuat({ luat }) {
  return <table className="thue-tl"><thead><tr><th>Loại hình</th><th>GTGT</th><th>TNCN</th></tr></thead><tbody>{luat.nghe.map((n) => <tr key={n.ma}><td>{n.goi}</td><td>{chuPt(n.gtgt)}%</td><td>{chuPt(n.tncn)}%</td></tr>)}</tbody></table>;
}

/** Ô nhập luật mới: năm, mốc, tỷ lệ từng loại hình, thêm loại hình. `luu(thân)` nhận dữ liệu đã đọc đúng. */
function NhapLuat({ goc, namDau, luu, thoi }) {
  const [nam, setNam] = useState(String(namDau + 1));   // luật mới thường áp dụng từ năm sau
  const [moc, setMoc] = useState(so(goc.moc));
  const [ds, setDs] = useState(() => goc.nghe.map((n) => ({ ma: n.ma, ten: n.ten, goi: n.goi, gtgt: chuPt(n.gtgt), tncn: chuPt(n.tncn) })));
  const [loi, setLoi] = useState('');
  const sua = (i, o, v) => setDs(ds.map((n, j) => (j === i ? { ...n, [o]: v } : n)));
  const kiem = () => {
    const n = /^\d{4}$/.test(nam.trim()) ? Number(nam) : 0, m = docSo(moc), nghe = ds.map((x) => ({ ...(x.ma ? { ma: x.ma, ten: x.ten } : {}), goi: x.goi.trim(), gtgt: docPt(x.gtgt), tncn: docPt(x.tncn) }));
    if (n < namDau) { setLoi(`Năm phải từ ${namDau}. Các năm trước giữ nguyên.`); return; }
    if (!m) { setLoi('Gõ mốc doanh thu một năm.'); return; }
    if (nghe.some((x) => !x.goi || x.gtgt === null || x.tncn === null)) { setLoi('Còn ô trống hoặc tỷ lệ chưa đúng (ví dụ 1,5).'); return; }
    setLoi(''); luu({ tu_nam: n, moc: m, nghe });
  };
  return (
    <div className="thue-luat">
      <div className="thue-hang"><label>Áp dụng từ năm<input className="input" inputMode="numeric" aria-label="Áp dụng từ năm" value={nam} onChange={(e) => setNam(e.target.value)} /></label>
        <label>Mốc mới (đồng)<input className="input" inputMode="numeric" aria-label="Mốc mới" value={moc} onChange={(e) => setMoc(docSo(e.target.value) === null ? '' : so(docSo(e.target.value)))} /></label></div>
      <table className="thue-tl"><thead><tr><th>Loại hình</th><th>GTGT %</th><th>TNCN %</th></tr></thead><tbody>{ds.map((n, i) => { const t = n.goi || `loại mới ${i + 1}`; return (
        <tr key={i}><td>{n.ma ? n.goi : <input className="input" placeholder="Tên loại hình mới" aria-label={`Tên loại hình ${i + 1}`} value={n.goi} onChange={(e) => sua(i, 'goi', e.target.value)} />}</td>
          <td><input className="input" inputMode="decimal" aria-label={`GTGT ${n.ma ? t : i + 1}`} value={n.gtgt} onChange={(e) => sua(i, 'gtgt', e.target.value)} /></td>
          <td><input className="input" inputMode="decimal" aria-label={`TNCN ${n.ma ? t : i + 1}`} value={n.tncn} onChange={(e) => sua(i, 'tncn', e.target.value)} /></td></tr>); })}</tbody></table>
      <LoiO loi={loi} />
      <div className="thue-hang"><button type="button" className="btn btn-outline" onClick={() => setDs([...ds, { ma: null, goi: '', gtgt: '', tncn: '' }])}>Thêm loại hình</button>
        <button type="button" className="btn btn-primary" onClick={kiem}>Lưu</button><button type="button" className="btn btn-outline" onClick={thoi}>Thôi</button></div>
    </div>
  );
}

export default function LoaiHinh({ d, chuQuan, daDoi }) {
  const [x, setX] = useState(null);
  const [loi, setLoi] = useState('');
  const [viec, setViec] = useState(null);   // { ten, lam(pin) } đang chờ PIN
  const [nhap, setNhap] = useState(false);
  const tai = async () => { setLoi(''); try { setX(await thueApi.loaiHinh()); } catch (e) { setLoi(lyDoLoi(e)); } };
  useEffect(() => { tai(); }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  if (loi) return <p className="thue-buoc">Chưa tải được: {loi}. <button type="button" className="btn btn-outline" onClick={tai}>Tải lại</button></p>;
  if (!x) return <p className="thue-buoc">Đang tải…</p>;
  const quan = x.dat.quan || x.mac_dinh;
  const nghe = [...new Map(x.luat.flatMap((l) => l.nghe.map((n) => [n.ma, n]))).values()], ten = (ma) => nghe.find((n) => n.ma === ma)?.goi || ma;
  const khac = x.mon.filter((m) => cuaMon(x.dat, m, quan) !== quan).length;
  const dat = (than, chu) => setViec({ ten: chu, lam: async (pin) => { const r = await thueApi.datLoaiHinh({ ...than, pin }); setX({ ...x, dat: r.dat }); baoXong('Đã lưu. Các số ở tab Gõ vào eTax đã chia lại, tổng không đổi'); daDoi(); } });
  const luat = (lam, chu) => setViec({ ten: chu, lam: async (pin) => { const r = await lam(pin); setX({ ...x, luat: r.luat }); setNhap(false); baoXong('Đã lưu luật thuế'); daDoi(); } });
  const chon = (nhan, v, macDinh, than) => (
    <select className="input" aria-label={nhan} disabled={!chuQuan} value={v || ''} onChange={(e) => dat({ ...than, nghe: e.target.value || null }, nhan)}>
      {macDinh && <option value="">{macDinh}</option>}{nghe.map((n) => <option key={n.ma} value={n.ma}>{n.goi}</option>)}</select>);
  return (
    <>
      {d.nop ? <div className="thue-bao xong"><b>Năm {d.nam} đã nộp nên khoá.</b> Đổi loại hình từ nay chỉ tính cho năm chưa nộp.</div>
        : <div className="thue-bao">{chuQuan ? 'Đổi xong máy hỏi PIN chủ quán, rồi chia lại các năm chưa nộp.' : 'Chỉ chủ quán đổi được phần này.'} Tổng doanh thu và sổ không đổi.</div>}
      <div className="thue-buoc"><h3>1. Cả quán đang tính là</h3>{chon('Loại hình chính của quán', quan, '', { loai: 'quan' })}
        <p className="thue-nho">Mọi món, kể cả món thêm sau này, tự theo loại này. Bạn không phải làm gì thêm.</p></div>
      <div className="thue-buoc"><h3>2. Có món nào khác loại không?</h3><span className="thue-nho">{khac ? `Đang có ${khac} món tính khác quán.` : 'Chưa có, tất cả theo quán.'} Khi bán thêm hàng khác (trà gói, bình nước mua về bán lại) thì bấm vào nhóm để đổi.</span></div>
      {x.nhom.map((g) => { const mon = x.mon.filter((m) => m.nhom === g.ma), loai = [...new Set(mon.map((m) => cuaMon(x.dat, m, quan)))]; return (
        <details key={g.ma} className="thue-nhom"><summary><b>{g.ten}</b> <small>· {loai.some((l) => l !== quan) ? loai.map(ten).join(' và ') : 'theo quán'}</small></summary>
          {g.ma && <div className="thue-mon"><b>Cả nhóm</b>{chon(`Loại hình nhóm ${g.ten}`, x.dat.nhom[g.ma], 'Theo quán', { loai: 'nhom', khoa: g.ma })}</div>}
          {mon.map((m) => <div key={m.id} className="thue-mon"><span>{m.ten}</span>{chon(`Loại hình ${m.ten}`, x.dat.mon[m.id], 'Theo nhóm', { loai: 'mon', khoa: String(m.id) })}</div>)}</details>); })}
      <div className="thue-buoc"><h3>3. Luật thuế theo từng năm</h3>
        {x.luat.map((l) => <div key={l.tu_nam} className="thue-luat"><p><b>Từ {l.tu_nam}</b> · mốc {vnd(l.moc)} một năm cho mỗi hộ. {chuQuan && l.tu_dat && <button type="button" className="btn btn-outline" aria-label={`Bỏ luật từ ${l.tu_nam}`} onClick={() => luat((pin) => thueApi.boLuat(l.tu_nam, pin), `Bỏ luật từ năm ${l.tu_nam}`)}>Bỏ</button>}</p><BangLuat luat={l} /></div>)}
        <p className="thue-nho">Tỷ lệ chỉ dùng khi vượt mốc. Hai hộ dùng chung luật này. Xác nhận với kế toán khi luật đổi.</p>
        {chuQuan && (nhap ? <NhapLuat goc={x.luat.at(-1)} namDau={d.nop ? d.nam + 1 : d.nam} luu={(than) => luat((pin) => thueApi.datLuat({ ...than, pin }), `Luật thuế từ năm ${than.tu_nam}`)} thoi={() => setNhap(false)} />
          : <button type="button" className="btn btn-outline" onClick={() => setNhap(true)}>Luật đổi thì thêm mức mới</button>)}</div>
      <HoiPin mo={!!viec} tieuDe={viec?.ten} ten="lưu" chay={(pin) => viec.lam(pin)} loiKhac={(e) => baoLoiTu('lưu phần thuế', e)} dong={() => setViec(null)} />
    </>
  );
}
