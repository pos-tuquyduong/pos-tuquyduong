/**
 * Góc màn Bán hàng mới: mã ghép màn khách. useQuayManKhach giữ quay_id của MÁY QUẦY này (localStorage), xin / làm mới mã định kỳ
 * và báo phiên QR cho máy chủ. Mọi lỗi mạng nuốt im: màn khách hỏng không bao giờ chặn bán hàng (CLAUDE.md §5.3).
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { Monitor } from 'lucide-react';
import { manKhachApi } from '../../utils/api';
import { docQuayId, ghiQuayId } from './luu';

const CHU_KY_LAM_MOI_MS = 4 * 60 * 1000;   // mã sống 10 phút (máy chủ) — làm mới giữa chừng để góc màn luôn hiện mã còn hạn
// LOI-NHO-1 A: đang chờ ghép (khung mã MỞ, hoặc vừa đóng mà chưa có màn nào) → hỏi mau để quầy thấy màn vừa ghép trong vài giây, không tải lại trang.
// Đã ghép + khung đóng → chỉ nhịp 4 phút ở trên (không tăng tải). Hỏi mau tối đa CHO_GHEP_MS tính từ lần MỞ khung cuối (bằng hạn mã — HAN_MA_PHUT
// ở server/utils/manKhach.js; quầy không đọc được hằng máy chủ): mã vừa thấy đã hết hạn thì thôi, kể cả khung để mở cả ca.
const NHIP_CHO_GHEP_MS = 4000;
const CHO_GHEP_MS = 10 * 60 * 1000;

export function useQuayManKhach() {
  const [q, setQ] = useState(null);
  const quayId = useRef(docQuayId());
  const lamMoi = useCallback(async (doiMa = false) => {
    try {
      const r = doiMa && quayId.current ? await manKhachApi.doiMa(quayId.current) : await manKhachApi.moQuay(quayId.current);
      if (r.quay_id !== quayId.current) { quayId.current = r.quay_id; ghiQuayId(r.quay_id); }
      setQ(r);
    } catch { /* màn khách không dùng được lúc này: quầy vẫn bán bình thường */ }
  }, []);
  useEffect(() => {
    lamMoi();
    const h = setInterval(lamMoi, CHU_KY_LAM_MOI_MS);
    return () => clearInterval(h);
  }, [lamMoi]);
  const baoPhien = useCallback((phienId) => {
    if (!quayId.current || !phienId) return;
    manKhachApi.baoPhien(quayId.current, phienId).catch(() => {});
  }, []);
  // QUET-2: voucher đang chọn ở máy chủ. Trả { kq } | { loi } (máy chủ từ chối, có code) | { mang } (chưa có quầy / mất mạng — quầy làm tại chỗ).
  const goi = useCallback(async (fn) => {
    if (!quayId.current) return { mang: true };
    try { return { kq: await fn(quayId.current) }; } catch (e) { return e.status ? { loi: e } : { mang: true }; }
  }, []);
  const baoGio = useCallback((than) => goi((id) => manKhachApi.baoGio(id, than)), [goi]);
  const hoiVoucher = useCallback(() => goi((id) => manKhachApi.hoiVoucher(id)), [goi]);
  const latVoucher = useCallback((ma) => goi((id) => manKhachApi.latVoucher(id, ma)), [goi]);
  const chotVoucher = useCallback((chon) => goi((id) => manKhachApi.chotVoucher(id, chon)), [goi]);
  const baoThu = useCallback((than, thu) => goi((id) => manKhachApi.baoThu(id, than, thu)), [goi]);   // MANKHACH-2b
  const moPin = useCallback((buoc, lai) => goi((id) => manKhachApi.moPin(id, buoc, lai)), [goi]);   // MANKHACH-2c: khách gõ PIN trên màn khách
  const layPin = useCallback((luot) => goi((id) => manKhachApi.layPin(id, luot)), [goi]);
  const dongPin = useCallback((luot) => goi((id) => manKhachApi.dongPin(id, luot)), [goi]);
  return { q, lamMoi, baoPhien, baoGio, hoiVoucher, latVoucher, chotVoucher, baoThu, moPin, layPin, dongPin };
}

export default function MaGhep({ q, lamMoi, moKhi }) {
  const [mo, setMo] = useState(false);
  const [choDen, setChoDen] = useState(0);   // mốc (ms) thôi hỏi mau; 0 = không chờ ghép
  const soMay = q?.may?.length || 0;
  useEffect(() => { if (moKhi) { setMo(true); lamMoi(); } }, [moKhi, lamMoi]);   // GIAO-DIEN-5 D4: menu "Thêm" › Màn khách mở sẵn khung mã ghép
  useEffect(() => { if (mo) setChoDen(Date.now() + CHO_GHEP_MS); }, [mo, moKhi]);   // khung vừa mở (nút hoặc menu Thêm) → hạn hỏi mau tính từ lúc này
  const choGhep = choDen > 0 && (mo || soMay === 0);
  useEffect(() => {
    if (!choGhep) return undefined;
    const h = setInterval(() => { if (Date.now() > choDen) setChoDen(0); else lamMoi(); }, NHIP_CHO_GHEP_MS);
    return () => clearInterval(h);
  }, [choGhep, choDen, lamMoi]);
  const bamNut = () => { if (!mo) lamMoi(); setMo(!mo); };
  return (
    <div style={{ position: 'relative', flex: 'none' }}>
      <button className="bh-nut-bd" onClick={bamNut} aria-label="Ghép màn khách">
        <Monitor size={18} /><span>Màn khách</span>{soMay > 0 && <i className="bh-nut-bd-so">{soMay}</i>}
      </button>
      {mo && (
        <div className="bh-cai-dat">
          <b>Ghép màn khách</b>
          {q ? (
            <>
              <div className="bh-ghi-chu-ngu">Trên máy tính bảng quay về phía khách, mở trang <b>/man-khach</b> rồi nhập mã:</div>
              <div style={{ fontSize: 34, letterSpacing: '0.25em', fontWeight: 800, textAlign: 'center' }}>{q.ma}</div>
              <div className="bh-ghi-chu-ngu">Mã có hạn vài phút.{soMay > 0 ? ` Đã ghép: ${q.may.map((m) => m.ten).join(', ')}.` : ' Chưa ghép màn nào.'}</div>
              <button className="bh-nut bh-phu" onClick={() => lamMoi(true)}>Đổi mã</button>
            </>
          ) : <div className="bh-ghi-chu-ngu">Chưa lấy được mã — kiểm tra mạng rồi mở lại.</div>}
        </div>
      )}
    </div>
  );
}
