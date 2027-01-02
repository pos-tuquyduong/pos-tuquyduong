/**
 * BAOCAO-MON-1 — Báo cáo › Món & người bán (chủ quán duyệt bản bấm thử 3, 30.12.2026). Tổng kết trên cùng · chọn ngày · gợi ý · khung giờ · món · người bán.
 * Bấm một buổi / một món thì chi tiết mở ngay dưới dòng đó. Màn chỉ hiện số của GET /reports/mon; câu chữ ở chuMon.js. Người bán chỉ có khi máy chủ gửi (chủ quán).
 */
import { useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { reportsApi } from '../../utils/api';
import { dinhDangTien } from '../../utils/hoaDon';
import { lyDoLoi } from '../../components/thongBaoKho.js';
import ChonKy, { kyCua } from '../../components/ChonKy';
import ThuLai from '../../components/ThuLai';
import { SoCuaHo } from '../../components/NhanHo';
import { useDoiHo } from '../../components/hoQuay';
import { useAuth } from '../../contexts/AuthContext';
import SuaKhung from './SuaKhung';
import KhuyenMai from './KhuyenMai';
import { so, tienGon, gioKhung, tenKy, tenKyTruoc, soSanh, dinh, cauChuaBan, cauNoiBan, cauGoiY, tenBuoi } from './chuMon.js';

const SO_MON_DAU = 5;
const Thanh = ({ n, max, chinh = true }) => <span className="mn-thanh"><i className={chinh ? '' : 'phu'} style={{ width: `${max ? Math.max(n ? 3 : 0, Math.round((n / max) * 100)) : 0}%` }} /></span>;
const DongCt = ({ ten, ly, tien }) => <div className="mn-ct-dong"><span>{ten}</span><b>{so(ly)} ly</b><span className="mn-ct-tien">{dinhDangTien(tien)}</span></div>;

/** Dòng bấm mở: tên + số ly + thanh; chi tiết nằm ngay dưới. */
function DongMo({ ten, ly, max, chinh, mo, bam, duoi, children }) {
  return (
    <>
      <button type="button" className="mn-khung" aria-expanded={mo} onClick={bam}>
        <span className="mn-tren"><b>{ten}</b><span className="mn-so">{so(ly)} ly {mo ? <ChevronUp size={16} className="ic" /> : <ChevronDown size={16} className="ic" />}</span></span>
        <Thanh n={ly} max={max} chinh={chinh} />
        {duoi}
      </button>
      {mo && <div className="mn-ct">{children}</div>}
    </>
  );
}

/** Tổng kết trên cùng. */
function TomTat({ d, ky }) {
  const iDong = dinh(d.khung), K = d.khung_gio;
  return (
    <div className="card mb-2 mn-tom">
      <div className="mn-ky">{tenKy(ky)}</div>
      <div className="mn-to"><b>{so(d.ly)} ly</b><b>{tienGon(d.doanh_thu_thuan)}</b></div>
      <div className="mn-cau">{soSanh(d.ly, d.ky_truoc.ly, tenKyTruoc(d.ky_truoc))}.</div>
      {d.mon.length > 0 && <div className="mn-cau">Chạy nhất <b>{d.mon[0].ten}</b>.{iDong >= 0 && <> Đông nhất <b>{tenBuoi(K[iDong].ten)}</b>, {gioKhung(K[iDong])}.</>}</div>}
      {d.chua_ban.length > 0 && <div className="mn-cau">Chưa ai mua <b>{cauChuaBan(d.chua_ban)}</b>.</div>}
      <div className="mn-nho">Tiền là doanh thu đã trừ hoàn, bằng "Doanh thu thuần" ở tab Hàng ngày.{d.ly_goi > 0 && ` Số ly gồm ${so(d.ly_goi)} ly khách lấy từ gói đã mua.`}</div>
    </div>
  );
}

/** Các khối dưới ô chọn ngày. */
function ChiTiet({ d, taiLai }) {
  const [moKhung, setMoKhung] = useState(null);
  const [moMon, setMoMon] = useState(null);
  const [het, setHet] = useState(false);
  const [sua, setSua] = useState(false);
  const truoc = tenKyTruoc(d.ky_truoc), iDong = dinh(d.khung), K = d.khung_gio;
  const khung = [...d.khung.map((x, i) => ({ ...x, i, ten: `${K[i].ten}, ${gioKhung(K[i])}` })), ...(d.ngoai.ly > 0 ? [{ ...d.ngoai, i: 'ngoai', ten: 'Ngoài các giờ trên' }] : [])];
  const maxKhung = Math.max(...khung.map((x) => x.ly)), cua = (m, i) => (i === 'ngoai' ? m.ngoai : m.khung[i]);
  const dauKhung = (   // có cả khi khoảng ngày chưa bán ly nào
    <>
      <div className="mn-dau"><div className="card-title">Khung giờ bán chạy</div>{taiLai && !sua && <button type="button" className="btn btn-outline" onClick={() => setSua(true)}>Sửa giờ</button>}</div>
      {sua && <SuaKhung khung={K} dong={() => setSua(false)} xong={taiLai} />}
    </>
  );
  const goiY = cauGoiY(d.goi_y, K), lyTopping = d.topping.reduce((t, x) => t + x.phan, 0);
  return (
    <>
      {goiY.length > 0 && (
        <div className="card mb-2">
          <div className="card-title">Gợi ý cho bạn</div>
          {goiY.map((g) => <div key={g.khoa} className="mn-goi"><b>{g.chu}</b><span>{g.vi}</span></div>)}
          {d.ho && d.goi_y.chuan_bi.length > 0 && <div className="mn-nho">Số phần chỉ tính hộ đang bán. Hộ kia bán cùng món thì cộng thêm.</div>}
        </div>
      )}
      {d.mon.length === 0 ? <div className="card mb-2">{dauKhung}Khoảng này chưa bán ly nào.</div> : (
        <>
          <div className="card mb-2">
            {dauKhung}
            {khung.map((x) => (
              <DongMo key={x.i} ten={x.ten} ly={x.ly} max={maxKhung} chinh={x.i === iDong} mo={moKhung === x.i} bam={() => setMoKhung(moKhung === x.i ? null : x.i)}>
                {x.ly === 0 ? <p>Buổi này chưa bán ly nào.</p>
                  : d.mon.filter((m) => cua(m, x.i).ly > 0).sort((a, b) => cua(b, x.i).ly - cua(a, x.i).ly).map((m, n) => <DongCt key={m.id} ten={`${n + 1}. ${m.ten}`} {...cua(m, x.i)} />)}
              </DongMo>
            ))}
          </div>
          <div className="card mb-2">
            <div className="card-title">Món bán chạy</div>
            {(het ? d.mon : d.mon.slice(0, SO_MON_DAU)).map((m, n) => {
              const i = dinh(m.khung);
              return (
                <DongMo key={m.id} ten={`${n + 1}. ${m.ten}`} ly={m.ly} max={d.mon[0].ly} mo={moMon === m.id} bam={() => setMoMon(moMon === m.id ? null : m.id)}
                  duoi={<span className="mn-duoi"><span>{i >= 0 ? `Chạy nhất ${tenBuoi(K[i].ten)}` : 'Bán ngoài các khung giờ'}</span><span>{dinhDangTien(m.tien)}</span></span>}>
                  {m.khung.map((x, j) => <DongCt key={j} ten={`${K[j].ten}, ${gioKhung(K[j])}`} {...x} />)}
                  {m.ngoai.ly > 0 && <DongCt ten="Ngoài các giờ trên" {...m.ngoai} />}
                  <p>{cauNoiBan(m.kenh)} {soSanh(m.ly, m.ly_truoc, truoc)}.</p>
                </DongMo>
              );
            })}
            {d.mon.length > SO_MON_DAU && <button type="button" className="btn btn-outline mn-het" onClick={() => setHet(!het)}>{het ? 'Thu gọn' : `Xem đủ ${d.mon.length} món`}</button>}
            {lyTopping > 0 && <div className="mn-nho">Topping thêm vào ly: {d.topping.slice(0, 5).map((t) => `${t.ten} ${so(t.phan)}`).join(' · ')}{d.topping.length > 5 && ' …'}</div>}
            <div className="mn-nho">Tiền từng món là giá trên bill, chưa trừ giảm giá chung của đơn và tiền hoàn, nên cộng lại có thể khác doanh thu.</div>
          </div>
        </>
      )}
      {d.nguoi_ban && (
        <div className="card mb-2">
          <div className="card-title">Người bán</div>
          {d.nguoi_ban.length === 0 && <div>Khoảng này chưa ai bán.</div>}
          {d.nguoi_ban.map((n) => (
            <div key={n.ten || '—'} className="mn-dong">
              <div className="mn-tren"><b>{n.ten || 'Không ghi tên'}</b><span className="mn-so">{dinhDangTien(n.tien)}</span></div>
              <div className="mn-duoi"><span>{so(n.don)} đơn</span></div>
            </div>
          ))}
          <div className="mn-nho">Chỉ chủ quán thấy phần này. Tiền đã trừ hoàn.</div>
        </div>
      )}
    </>
  );
}

/** Cả màn theo một lượt tải (tách khỏi phần tải để bài thử vẽ được). Ô chọn ngày LUÔN ở cùng một vị trí trong cây: đổi ngày không dựng lại ô đang gõ. */
export function ThanMon({ d, ky, chonKy, cho = null, taiLai = null }) {
  return (
    <>
      {d && <TomTat d={d} ky={ky} />}
      {chonKy}
      {d ? <ChiTiet key={`${d.tu}|${d.den}`} d={d} taiLai={taiLai} /> : cho}
    </>
  );
}

export default function MonNguoiBan() {
  const [ky, setKy] = useState(() => kyCua('7days'));
  const [d, setD] = useState(null);
  const [loi, setLoi] = useState(null);
  const doiHo = useDoiHo(), chuQuan = useAuth().user?.role === 'owner';
  const luot = useRef(0);   // chỉ câu trả lời của lượt MỚI NHẤT được vẽ (đổi ngày / đổi hộ khi lượt cũ còn chạy)
  const tai = async () => {
    const l = ++luot.current;
    setLoi(null); setD(null);
    try { const r = await reportsApi.mon(ky); if (l === luot.current) setD(r); } catch (e) { console.error(e); if (l === luot.current) setLoi({ code: e.code, message: `Chưa tải được: ${lyDoLoi(e)}` }); }
  };
  useEffect(() => { tai(); }, [ky.tu, ky.den, doiHo]);   // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <>
      <SoCuaHo ho={d?.ho} />
      <ThanMon d={d} ky={ky} chonKy={<ChonKy ky={ky} doi={setKy} />} taiLai={chuQuan ? tai : null} cho={loi ? <ThuLai loi={loi} onThuLai={tai} /> : <div className="loading">Đang tải...</div>} />
      <KhuyenMai key={doiHo} />
    </>
  );
}
