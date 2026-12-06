/**
 * BAO-1a + TB-XEP-1 — thông báo nổi, gắn MỘT lần ở Layout (<ThongBao />). Bốn chỗ cố định, không chồng lên nhau:
 *  giữa dưới (HopGiua: "Đã lưu…" xanh tự ẩn / lỗi đỏ có ×, chỉ MỘT) · góc phải trên (TheGoc: thẻ đơn App / ship / việc / duyệt)
 *  · trên cùng (DaiTren bọc từng thanh: chỉ thanh nặng nhất hiện + "(+n lỗi khác)"; DaiMang: mất kết nối) · 🔔 (NutChuong: sổ hôm nay).
 * Gọi từ mọi màn: import { baoXong, baoLoi, baoLoiTu, baoGoc } from '../components/thongBaoKho.js' (hàm gọi nằm ở thongBaoKho.js).
 */
import { useEffect, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { Bell, WifiOff } from 'lucide-react';
import {
  dangKy, laySnapshot, bo, layThe, theHien, boThe, layDai, datDai, goDai, bamMoHet, chonDai, layMang, datMang, layLichSu, danhDauDaXem,
} from './thongBaoKho.js';

const BIEU_TUONG = { app: '🔔', ship: '🛵', viec: '✅', duyet: '🟠' };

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
  const navigate = useNavigate();
  const the = useSyncExternalStore(dangKy, layThe, layThe);
  const { hien, them } = theHien(the);
  const mo = (t) => { boThe(t.id); if (t.toi) navigate(t.toi); };
  return the.length ? (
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

/** Bọc MỘT thanh trên cùng (nội dung + nút của thanh giữ nguyên): tự báo "nặng" lên kho; chỉ thanh nặng nhất hiện, kèm "(+n lỗi khác)" bấm mở hết. */
export function DaiTren({ id, nang, children }) {
  const dai = useSyncExternalStore(dangKy, layDai, layDai);
  useEffect(() => { datDai(id, nang); return () => goDai(id); }, [id, nang]);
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

/** 🔔: số = thông báo hôm nay chưa xem; bấm mở danh sách (cả cái đã tự ẩn), bấm một dòng → mở đúng chỗ. Đóng danh sách = đã xem hết. */
export function NutChuong({ lop = '', moBanDau = false }) {
  const navigate = useNavigate();
  const [mo, setMo] = useState(moBanDau);
  const ds = useSyncExternalStore(dangKy, layLichSu, layLichSu);
  const chua = ds.filter((x) => !x.xem).length;
  const dong = () => { setMo(false); danhDauDaXem(); };
  const khung = (
    <>
      <div className="chuong-nen" onClick={dong} />
      <div className="chuong-ds" role="dialog" aria-label="Thông báo hôm nay">
        {ds.length ? ds.map((x) => (
          <button key={x.id} type="button" className={`chuong-dong${x.xem ? '' : ' chuong-moi'}`} onClick={() => { dong(); if (x.toi) navigate(x.toi); }}>
            <span className="chuong-gio">{x.gio}</span>
            <span><b>{x.tieuDe}</b>{x.lyDo && <small>{x.lyDo}</small>}</span>
          </button>
        )) : <p className="chuong-rong">Hôm nay chưa có thông báo</p>}
      </div>
    </>
  );
  return (
    <span className={`chuong ${lop}`}>
      <button type="button" className="chuong-nut" aria-label="Thông báo hôm nay" aria-expanded={mo} onClick={mo ? dong : () => setMo(true)}>
        <Bell size={20} />{chua > 0 && <span className="chuong-so">{chua}</span>}
      </button>
      {mo && (typeof document === 'undefined' ? khung : createPortal(khung, document.body))}
    </span>
  );
}
