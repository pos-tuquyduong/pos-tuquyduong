/**
 * BAO-1a + TB-XEP-1 — thông báo nổi, gắn MỘT lần ở Layout (<ThongBao />). Bốn chỗ cố định, không chồng lên nhau:
 *  giữa dưới (HopGiua: "Đã lưu…" xanh tự ẩn / lỗi đỏ có ×, chỉ MỘT) · góc phải trên (TheGoc: thẻ đơn App / ship / việc / duyệt)
 *  · trên cùng (DaiTren bọc từng thanh: chỉ thanh nặng nhất hiện + "(+n lỗi khác)"; DaiMang: mất kết nối) · 🔔 (NutChuong: sổ hôm nay).
 * Gọi từ mọi màn: import { baoXong, baoLoi, baoLoiTu, baoGoc } from '../components/thongBaoKho.js' (hàm gọi nằm ở thongBaoKho.js).
 */
import { useEffect, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { useLocation, useNavigate } from 'react-router-dom';
import { hoiTruoc, diHoacHoi } from '../utils/chuaLuu';
import { Bell, WifiOff } from 'lucide-react';
import {
  dangKy, laySnapshot, bo, layThe, theHien, boThe, moThe, moToi, laManBanHang, chonVien, coChoVien, ganDauVien, bamChuongDangHien, layDai, dangKyDai, bamMoHet, chonDai, layMang, datMang, layLichSu, danhDauDaXem,
} from './thongBaoKho.js';
import { docViTri, taoKeo, kieuNut } from './chuongKeo.js';

const BIEU_TUONG = { app: '🔔', ship: '🛵', viec: '✅', duyet: '🟠' };

/** QUAN-TT-1: bấm thẻ / viên có chỗ mở mà còn thay đổi chưa lưu → hỏi TRƯỚC cả bỏ thẻ lẫn đi ([Ở lại] giữ thẻ); thẻ không chỗ mở → chỉ bỏ thẻ, không hỏi. */
const moTheHoi = (t, navigate) => (t.toi ? diHoacHoi(() => moThe(t, navigate)) : moThe(t, navigate));

function HopGiua() {
  const ds = useSyncExternalStore(dangKy, laySnapshot, laySnapshot);
  if (!ds.length) return null;
  return (
    <div className="thong-bao-giua">
      {ds.map((t) => (
        <div key={t.id} className={`thong-bao thong-bao-${t.loai}`} role={t.loai === 'loi' ? 'alert' : 'status'}>
          <span className="thong-bao-dau" aria-hidden="true">{t.loai === 'loi' ? '!' : '✓'}</span>
          <div className="thong-bao-chu">
            <div className="thong-bao-tieu-de">{t.tieuDe}</div>
            {t.lyDo && <div className="thong-bao-ly-do">{t.lyDo}</div>}
          </div>
          {t.loai === 'loi' && (
            <button type="button" className="thong-bao-dong" aria-label="Đóng thông báo" onClick={() => bo(t.id)}>×</button>
          )}
        </div>
      ))}
    </div>
  );
}

function TheGoc() {
  const navigate = useNavigate();   // hỏi trước khi đi: moTheHoi
  const { pathname } = useLocation();
  const the = useSyncExternalStore(dangKy, layThe, layThe);
  const { hien, them } = theHien(the);
  const mo = (t) => moTheHoi(t, navigate);
  return the.length && !laManBanHang(pathname) ? (   // Bán hàng: không thẻ nổi — thông báo vào viên ở thanh tiêu đề (VienBanHang)
    <div className="thong-bao-khung">
      {hien.map((t) => (
        <div key={t.id} className={`the-goc the-goc-${t.loai}`} role="status">
          <button type="button" className="chu-the" onClick={() => mo(t)}>{BIEU_TUONG[t.loai]} <span>{t.tieuDe}</span></button>
          <button type="button" className="thong-bao-dong" aria-label="Ẩn thẻ" onClick={() => boThe(t.id)}>×</button>
        </div>
      ))}
      {them > 0 && <div className="the-them">+{them} thông báo khác — xem ở 🔔</div>}
    </div>
  ) : null;
}

export default function ThongBao() {
  return (<><HopGiua /><TheGoc /></>);
}

/** Viên thông báo (thuần, thử được không cần trình duyệt): cái quan trọng nhất + "+n" mở sổ 🔔 + × ẩn. Chữ dài cắt "…" bằng CSS, title giữ đủ chữ. */
export function Vien({ the, them, dieuHuong, moChuong }) {
  return the ? (
    <span className={`vien-tb vien-tb-${the.loai}`} role="status">
      <button type="button" className="vien-chu" title={the.tieuDe} onClick={() => moTheHoi(the, dieuHuong)}>{BIEU_TUONG[the.loai]} <span>{the.tieuDe}</span></button>
      {them > 0 && <button type="button" className="vien-so" aria-label={`Còn ${them} thông báo khác — mở sổ hôm nay`} onClick={moChuong}>+{them}</button>}
      <button type="button" className="vien-dong" aria-label="Ẩn thẻ" onClick={() => boThe(the.id)}>×</button>
    </span>
  ) : null;
}

const moSoChuong = () => bamChuongDangHien(document.querySelectorAll('.chuong-nut'));

/** Gắn viên vào hàng tiêu đề của Bán hàng (`.bh-hang-quan`, do BanHangMoi.jsx vẽ — ngoài Phạm vi nên không sửa file đó): portal vào đúng hàng, CSS xếp chỗ bằng `order`;
 *  hàng có viên mang `data-co-vien` để điện thoại nhường chỗ chữ tiêu đề. Chỉ Layout gắn khi đang ở Bán hàng. */
export function VienBanHang() {
  const navigate = useNavigate();   // hỏi trước khi đi: Vien → moTheHoi
  const the = useSyncExternalStore(dangKy, layThe, layThe);
  const [hang, setHang] = useState(null);
  useEffect(() => {
    const tim = () => setHang(document.querySelector('.bh-hang-quan'));   // cùng phần tử → React không vẽ lại
    tim();
    const doi = typeof MutationObserver === 'undefined' ? null : new MutationObserver(tim);
    if (doi) doi.observe(document.body, { childList: true, subtree: true });
    return () => { if (doi) doi.disconnect(); };
  }, []);
  const { the: chon, them } = chonVien(the);
  const co = coChoVien(hang, chon);
  useEffect(() => ganDauVien(hang, co), [co, hang]);
  return co ? createPortal(<Vien the={chon} them={them} dieuHuong={navigate} moChuong={moSoChuong} />, hang) : null;
}

/** Bọc MỘT thanh trên cùng (nội dung + nút của thanh giữ nguyên): tự báo "nặng" lên kho; chỉ thanh nặng nhất hiện, kèm "(+n lỗi khác)" bấm mở hết. */
export function DaiTren({ id, nang, children }) {
  const dai = useSyncExternalStore(dangKy, layDai, layDai);
  useEffect(() => dangKyDai(id, nang), [id, nang]);
  const { hien, dau, them } = chonDai(dai, id);
  return hien ? (
    <>
      {children}
      {dau && them > 0 && (
        <button type="button" className="dai-them" onClick={bamMoHet}>{dai.moHet ? 'Thu gọn' : `(+${them} lỗi khác)`}</button>
      )}
    </>
  ) : null;
}

/** Dải "mất kết nối": trình duyệt báo offline hoặc lần hỏi máy chủ rớt mạng (nguồn khác gọi datMang). Nặng nhất. */
export function DaiMang() {
  const mat = useSyncExternalStore(dangKy, layMang, layMang);
  useEffect(() => {
    const doi = () => datMang('offline', navigator.onLine === false);
    doi();
    window.addEventListener('online', doi);
    window.addEventListener('offline', doi);
    return () => { window.removeEventListener('online', doi); window.removeEventListener('offline', doi); datMang('offline', false); };
  }, []);
  return mat ? (
    <DaiTren id="mang" nang={4}>
      <div role="alert" className="dai-mang"><WifiOff className="ic" size="1em" /> Mất kết nối tới máy chủ — kiểm tra mạng, quầy sẽ tự nối lại</div>
    </DaiTren>
  ) : null;
}

/** 🔔: số = thông báo hôm nay chưa xem; bấm mở danh sách (cả cái đã tự ẩn), bấm một dòng → mở đúng chỗ. Đóng danh sách = đã xem hết.
 *  keoDuoc (CHUONG-KEO-1, chỉ nút nổi điện thoại): chạm giữ rồi kéo, thả hít mép, nhớ chỗ trên máy; chạm nhẹ vẫn mở sổ (chuongKeo.js). */
export function NutChuong({ lop = '', moBanDau = false, keoDuoc = false }) {
  const navigate = hoiTruoc(useNavigate());   // QUAN-TT-1: còn thay đổi chưa lưu → hộp hỏi chung của Layout
  const [mo, setMo] = useState(moBanDau);
  const [vt, setVt] = useState(() => (keoDuoc ? docViTri() : null));
  const [dangKeo, setDangKeo] = useState(null);
  const [tay] = useState(() => (keoDuoc ? taoKeo(setDangKeo, setVt) : null));
  const ds = useSyncExternalStore(dangKy, layLichSu, layLichSu);
  const chua = ds.filter((x) => !x.xem).length;
  const dong = () => { setMo(false); danhDauDaXem(); };
  const khung = (
    <>
      <div className="chuong-nen" onClick={dong} />
      <div className="chuong-ds" role="dialog" aria-label="Thông báo hôm nay" data-phia={vt?.phia}>
        {ds.length ? ds.map((x) => (
          <button key={x.id} type="button" className={`chuong-dong${x.xem ? '' : ' chuong-moi'}`} onClick={() => { dong(); moToi(x, navigate); }}>
            <span className="chuong-gio">{x.gio}</span>
            <span><b>{x.tieuDe}</b>{x.lyDo && <small>{x.lyDo}</small>}</span>
          </button>
        )) : <p className="chuong-rong">Hôm nay chưa có thông báo</p>}
      </div>
    </>
  );
  return (
    <span className={`chuong ${lop}`} {...kieuNut(vt, dangKeo)}>
      <button type="button" className="chuong-nut" aria-label="Thông báo hôm nay" aria-expanded={mo} onPointerDown={tay?.xuong} onPointerMove={tay?.di} onPointerUp={tay?.tha} onPointerCancel={tay?.tha} onClick={(e) => { if (tay?.boBam(e)) return; if (mo) dong(); else setMo(true); }}>
        <Bell size={20} />{chua > 0 && <span className="chuong-so">{chua}</span>}
      </button>
      {mo && (typeof document === 'undefined' ? khung : createPortal(khung, document.body))}
    </span>
  );
}
