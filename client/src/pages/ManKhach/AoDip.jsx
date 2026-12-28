/**
 * AO-MANKHACH-1 — áo dịp lễ của màn khách lúc rảnh: trang chào (nền, logo, lời chúc, hình bay) và hình góc ở trang Thực đơn. Mẫu chủ quán duyệt 27.12.2026.
 * Áo do máy chủ chọn theo bảng "Áo App" của App khách (server/ao/). Ảnh nào hỏng thì bỏ đúng ảnh đó: nền hỏng → nền kem thường, chữ đổi sang màu đọc được trên nền sáng.
 */
import { useId, useState } from 'react';

const VI_TRI = [[4, 14], [17, 70], [31, 9], [45, 62], [58, 20], [74, 48], [90, 26]];   // % ngang, % dọc (dọc chỉ dùng cho kiểu đứng tại chỗ)
const KIEU_VE = ['tuyet', 'khoi'];   // hai kiểu vẽ bằng màu, không cần hình
/** Ảnh hỏng → bỏ hẳn, không hiện khung vỡ. `doc` = hình dọc khi màn dựng đứng. */
function Anh({ u, doc, lop, hong, thay = null }) {
  const [loi, setLoi] = useState(false);
  if (!u || loi) return thay;
  const anh = <img className={lop} src={u} alt="" onError={() => { setLoi(true); hong?.(); }} />;
  return doc ? <picture><source media="(orientation: portrait)" srcSet={doc} />{anh}</picture> : anh;
}

function Bay({ ao }) {
  if (!ao.cd || (!ao.anh_roi && !KIEU_VE.includes(ao.cd))) return null;
  return (
    <div className={`mk-bay mk-bay-${ao.cd}`} aria-hidden="true">
      {VI_TRI.map(([x, y], i) => <i key={x} style={{ left: `${x}%`, '--y': `${y}%`, animationDelay: `${-i * 1.7}s`, ...(KIEU_VE.includes(ao.cd) ? {} : { backgroundImage: `url("${ao.anh_roi}")` }) }} />)}
    </div>
  );
}

// Băng rôn lụa — khuôn của App (components/BangRon.jsx): chữ thật chạy theo đường cong trên ảnh tấm lụa. Cỡ chữ ĐO bằng phông đang có trên máy này rồi mới co: chữ dài hơn
// đường cong thì trình duyệt bỏ hẳn chữ đầu / cuối. Chữ quá BANG_RON_TOI_DA hoặc ảnh lụa hỏng → chữ thường.
const BANG = {
  do: { w: 726, h: 292, duong: 'M84 110 Q364 126 644 110', rong: 490, coLon: 60, mau: '#FFE29A' },
  vang: { w: 730, h: 225, duong: 'M99 121 Q365 27 633 121', rong: 460, coLon: 56, mau: '#8E0A1F' },
};
const BANG_RON_TOI_DA = 28, RONG_CHU = 0.9;   // RONG_CHU: chưa đo được thì tính theo chữ in hoa rộng nhất — thà nhỏ còn hơn mất chữ
const PHONG = "Georgia, 'Times New Roman', serif";
/** Bề rộng `chu` ở cỡ 1px bằng phông của máy. */
function doRong(chu) {
  try { const c = document.createElement('canvas').getContext('2d'); c.font = `700 100px ${PHONG}`; return c.measureText(chu).width / 100 || chu.length * RONG_CHU; } catch { return chu.length * RONG_CHU; }
}
export const coChuBang = (chu, kieu, rong1 = doRong(chu)) => Math.min(BANG[kieu].coLon, Math.floor(BANG[kieu].rong / rong1));

/** Lời chúc + dòng dưới: trên băng rôn thì dòng dưới là khẩu hiệu của quán, chữ thường thì là dòng nhỏ của áo. */
function LoiChuc({ ao }) {
  const [hong, setHong] = useState(false), ma = `br${useId().replace(/\W/g, '')}`, b = ao.bang_ron, k = b && BANG[b.kieu];
  const nho = ao.nho ? <p className="mk-chao-nho">{ao.nho}</p> : null;
  if (!ao.chuc) return nho;
  if (!k || hong || ao.chuc.length > BANG_RON_TOI_DA) return <><b className="mk-chao-chuc">{ao.chuc}</b>{nho}</>;
  return (
    <div className="mk-bang" role="img" aria-label={ao.chuc}>
      <img src={b.anh} width={k.w} height={k.h} alt="" onError={() => setHong(true)} />
      <svg viewBox={`0 0 ${k.w} ${k.h}`} aria-hidden="true"><path id={ma} d={k.duong} fill="none" />
        <text fill={k.mau} fontSize={coChuBang(ao.chuc, b.kieu)} fontFamily={PHONG} textAnchor="middle"><textPath href={`#${ma}`} startOffset="50%">{ao.chuc}</textPath></text></svg>
      {b.duoi && <span className={`mk-bang-phu mk-bang-${b.kieu}`}>{b.duoi}</span>}
    </div>
  );
}

/** Nền: hình ngang (màn dựng đứng: hình dọc). Áo chưa có hình ngang → hình dọc ở giữa, hai bên là chính hình đó phóng mờ (như App trên màn rộng). */
function Nen({ ao, hong }) {
  if (ao.anh_nen) return <Anh u={ao.anh_nen} doc={ao.anh_doc} lop="mk-chao-nen" hong={hong} />;
  return <><Anh u={ao.anh_doc} lop="mk-chao-nen mk-chao-mo" hong={hong} /><Anh u={ao.anh_doc} lop="mk-chao-giuahinh" /></>;
}

export function TrangChao({ ao, tenQuan }) {
  const [nenHong, setNenHong] = useState(false), chiDoc = !ao.anh_nen;
  return (
    <div className={`mk-chao-khung${ao.toi && !nenHong ? ' mk-chao-toi' : ''}${ao.giua || chiDoc ? ' mk-chao-giua' : ''}${chiDoc ? ' mk-chao-chidoc' : ''}`} data-ao={ao.mau}>
      <Nen ao={ao} hong={() => setNenHong(true)} />
      <Bay ao={ao} />
      <div className="mk-chao-cum">
        <Anh u={ao.logo} lop="mk-chao-logo" />
        <Anh u={ao.chu} lop="mk-chao-ten" thay={tenQuan ? <span className="mk-chao-tenchu">{tenQuan}</span> : null} />
        <LoiChuc ao={ao} />
      </div>
    </div>
  );
}

export const HinhGoc = ({ ao }) => (ao ? <Anh u={ao.anh_goc} lop={`mk-goc${ao.cd ? '' : ' mk-goc-dung'}`} /> : null);
