// VIEC-DUYET-1 A7 — mục Việc thấy từ MỌI màn (gắn trong Layout, khuôn DonAppNoi.jsx): hỏi GET /viec/tom-tat mỗi NHIP_MS (Render ngủ khi không ai mở → hỏi
// theo nhịp, không websocket). Máy chủ trả id yêu cầu + phiếu kho mà NGƯỜI ĐANG ĐĂNG NHẬP duyệt được, tiếng theo loại, cờ im lặng ngoài giờ, và (chủ quán)
// các lượt quản lý đã duyệt "để biết". Id mới (chưa có trong tập đã thấy của máy + người này) → kêu tiếng của loại (trừ khi im lặng) + dải "Cần duyệt" đứng
// tới khi bấm. Khác đơn App: KHÔNG đòi cờ "Máy ở quán" — máy nào đang mở POS bằng tài khoản duyệt được đều kêu (chủ quán chốt A7).
// Máy / người chưa có tập (lần đầu) → chỉ ghi, không kêu dồn yêu cầu cũ. Dải "ℹ … đã duyệt" không tiếng, không nút làm — bấm ✕ là ẩn (nhớ theo máy).
import { useState, useEffect, useCallback } from 'react';
import { ClipboardCheck, Info, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { diHoacHoi } from '../utils/chuaLuu';
import { viecApi } from '../utils/api';
import { keuViec } from './DonAppNoi';

const NHIP_MS = 20000;
const docMay = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const ghiMay = (k, v) => { try { localStorage.setItem(k, v); } catch { /* trình duyệt chặn lưu — bỏ qua */ } };
const docTap = (k) => { const t = docMay(k); if (t === null) return null; try { return new Set(JSON.parse(t)); } catch { return null; } };

/** Id mới so với tập đã thấy; tập null (lần đầu) → không có gì mới. Thuần — bài thử gọi thẳng. */
export const idMoi = (ids, daThay) => (daThay ? (ids || []).filter((id) => !daThay.has(id)) : []);

/** Hỏi tóm tắt theo nhịp + kêu; trả { so, moi, deBiet, xemMoi, anDeBiet } cho Layout (số vàng ở menu + dải báo). */
export function useViec(nguoi) {
  const [tom, setTom] = useState({ so: 0, deBiet: [] });
  const [moi, setMoi] = useState(0);
  const kCho = `viec_da_thay:${nguoi}`, kPhieu = `viec_phieu_da_thay:${nguoi}`, kBiet = `viec_de_biet_da_xem:${nguoi}`;
  useEffect(() => {
    if (!nguoi) return undefined;
    let tat = false;
    const hoi = async () => {
      try {
        const t = await viecApi.tomTat();
        if (tat) return;
        const daXem = docTap(kBiet) || new Set();
        setTom({ so: Number(t.so) || 0, deBiet: (t.de_biet || []).filter((d) => !daXem.has(d.id)) });
        const choMoi = idMoi(t.cho_ids, docTap(kCho));
        const phieuMoi = idMoi(t.phieu_ids, docTap(kPhieu));
        ghiMay(kCho, JSON.stringify(t.cho_ids || []));
        ghiMay(kPhieu, JSON.stringify(t.phieu_ids || []));
        if (!choMoi.length && !phieuMoi.length) return;
        setMoi((n) => n + choMoi.length + phieuMoi.length);
        // CAN-DUYET-2: kêu tiếng của LOẠI yêu cầu mới (ví / hạng / huỷ gift → duyet_tien) — loại đầu tiên KHÔNG im lặng trong đợt mới
        const loaiMoi = choMoi.map((id) => t.cho_loai?.[id] || 'in_gift').find((l) => !t.im?.[l]);
        if (loaiMoi) await keuViec(t.am?.[loaiMoi]);
        else if (phieuMoi.length && !t.im?.phieu_kho) await keuViec(t.am?.phieu_kho);
      } catch { /* im lặng: nhịp hỏi hỏng không được làm hỏng màn hình — lần sau thử lại */ }
    };
    hoi();
    const h = setInterval(hoi, NHIP_MS);
    return () => { tat = true; clearInterval(h); };
  }, [nguoi, kCho, kPhieu, kBiet]);

  const xemMoi = useCallback(() => setMoi(0), []);
  const anDeBiet = useCallback((id) => {
    const daXem = docTap(kBiet) || new Set();
    daXem.add(id);
    ghiMay(kBiet, JSON.stringify([...daXem].slice(-200)));
    setTom((t) => ({ ...t, deBiet: t.deBiet.filter((d) => d.id !== id) }));
  }, [kBiet]);
  return { so: tom.so, moi, deBiet: tom.deBiet, xemMoi, anDeBiet };
}

const gio = (luc) => (luc ? luc.slice(11, 16) : '');

/** Dải trong luồng trang (không đè nút nào): "Cần duyệt: n yêu cầu mới" đứng tới khi bấm + các dòng "để biết" của chủ quán. */
export function DaiViec({ viec }) {
  const navigate = useNavigate();
  if (!viec.moi && !viec.deBiet.length) return null;
  return (
    <div role="status" className="dai-viec">
      {viec.moi > 0 && (
        <button type="button" className="dai-viec-cho" onClick={() => diHoacHoi(() => { viec.xemMoi(); navigate('/viec'); })}>   {/* QUAN-TT-1: hỏi TRƯỚC cả "đã xem" lẫn đi — [Ở lại] giữ dải */}
          <ClipboardCheck size={18} /> Cần duyệt: {viec.moi} yêu cầu mới — bấm để xem
        </button>
      )}
      {viec.deBiet.map((d) => (
        <div key={d.id} className="dai-viec-biet">
          <Info size={16} /> {d.nguoi_xu_ly} đã duyệt {d.loai === 'in_gift' || !d.mo_ta ? `in lại gift card ••••${d.ma_cuoi}${d.lan_in ? ` (lần ${d.lan_in})` : ''}` : d.mo_ta} lúc {gio(d.xu_ly_luc)}
          <button type="button" aria-label="Ẩn" onClick={() => viec.anDeBiet(d.id)}><X size={14} /></button>
        </div>
      ))}
    </div>
  );
}
