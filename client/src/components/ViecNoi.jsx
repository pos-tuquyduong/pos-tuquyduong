// VIEC-DUYET-1 A7 — mục Việc thấy từ MỌI màn (gắn trong Layout, khuôn DonAppNoi.jsx): hỏi GET /viec/tom-tat mỗi NHIP_MS (Render ngủ khi không ai mở → hỏi
// theo nhịp, không websocket). Máy chủ trả id yêu cầu + phiếu kho mà NGƯỜI ĐANG ĐĂNG NHẬP duyệt được, tiếng theo loại, cờ im lặng ngoài giờ, và (chủ quán)
// các lượt quản lý đã duyệt "để biết". Id mới (chưa có trong tập đã thấy của máy + người này) → kêu tiếng của loại (trừ khi im lặng) + dải "Cần duyệt" đứng
// tới khi bấm. Khác đơn App: KHÔNG đòi cờ "Máy ở quán" — máy nào đang mở POS bằng tài khoản duyệt được đều kêu (chủ quán chốt A7).
// Máy / người chưa có tập (lần đầu) → chỉ ghi, không kêu dồn yêu cầu cũ. Dải "ℹ … đã duyệt" không tiếng, không nút làm — bấm ✕ là ẩn (nhớ theo máy).
// HUY-LIEN-2 B6: kêu theo LOẠI của yêu cầu mới (cho_loai); người xin huỷ đơn thấy kết quả hôm nay (ket_qua — máy chủ chỉ trả yêu cầu của chính người
// đăng nhập): "Đã duyệt — hoàn <cách> <số> cho khách" / từ chối / hết hiệu lực / hết hạn; bấm ✕ là ẩn (nhớ theo máy).
import { useState, useEffect, useCallback } from 'react';
import { ClipboardCheck, Info, X, AlarmClock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { diHoacHoi } from '../utils/chuaLuu';
import { viecApi } from '../utils/api';
import { keuViec } from './DonAppNoi';
import { coTieng, nhacCua, laMayChung, thamCa } from '../pages/Viec/tinhGiao';   // GIAO-VIEC-1 G4

const NHIP_MS = 20000;
const docMay = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const ghiMay = (k, v) => { try { localStorage.setItem(k, v); } catch { /* trình duyệt chặn lưu — bỏ qua */ } };
const docTap = (k) => { const t = docMay(k); if (t === null) return null; try { return new Set(JSON.parse(t)); } catch { return null; } };

/** Id mới so với tập đã thấy; tập null (lần đầu) → không có gì mới. Thuần — bài thử gọi thẳng. */
export const idMoi = (ids, daThay) => (daThay ? (ids || []).filter((id) => !daThay.has(id)) : []);

/** Hỏi tóm tắt theo nhịp + kêu; trả { so, moi, deBiet, xemMoi, anDeBiet } cho Layout (số vàng ở menu + dải báo). */
export function useViec(nguoi) {
  const [tom, setTom] = useState({ so: 0, deBiet: [], ketQua: [] });
  const [moi, setMoi] = useState(0);
  const [nhac, setNhac] = useState(null);   // GIAO-VIEC-1: { nguoi, ds } — chỉ vẽ khi nguoi = người đang đăng nhập (nhacCua)
  const kCho = `viec_da_thay:${nguoi}`, kPhieu = `viec_phieu_da_thay:${nguoi}`, kBiet = `viec_de_biet_da_xem:${nguoi}`, kKetQua = `viec_ket_qua_da_xem:${nguoi}`;
  const kKiem = `viec_kiem_da_thay:${nguoi}`, kNhac = `viec_nhac_da_thay:${nguoi}`;
  useEffect(() => {
    if (!nguoi) return undefined;
    let tat = false;
    const hoi = async () => {
      try {
        const t = await viecApi.tomTat(thamCa());
        if (tat) return;
        const daXem = docTap(kBiet) || new Set();
        const daXemKq = docTap(kKetQua) || new Set();
        setTom({ so: Number(t.so) || 0, deBiet: (t.de_biet || []).filter((d) => !daXem.has(d.id)), ketQua: (t.ket_qua || []).filter((d) => !daXemKq.has(d.id)) });
        // GIAO-VIEC-1 G4: nhắc sắp hạn / quá hạn — thẻ im lặng luôn vẽ; tiếng chỉ máy riêng (không phải máy dùng chung ở quầy) và trong giờ.
        // Ngoài giờ KHÔNG ghi "đã thấy" → mở cửa kêu một lần cho các nhắc gom lại.
        const ds = t.nhac || [];
        setNhac({ nguoi, ds });
        const khoa = ds.map((x) => `${x.id}:${x.muc}`);
        if (!t.im?.giao_viec) {
          const nhacMoi = idMoi(khoa, docTap(kNhac));
          ghiMay(kNhac, JSON.stringify(khoa));
          if (nhacMoi.length && coTieng(laMayChung(), false)) await keuViec(t.am?.giao_viec);
        }
        const kiemMoi = idMoi(t.kiem_ids, docTap(kKiem));
        ghiMay(kKiem, JSON.stringify(t.kiem_ids || []));
        if (kiemMoi.length) setMoi((n) => n + kiemMoi.length);   // việc chờ kiểm mới → dải "Cần duyệt" (tiếng của việc được giao, như trên)
        if (kiemMoi.length && coTieng(laMayChung(), !!t.im?.giao_viec)) await keuViec(t.am?.giao_viec);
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
  }, [nguoi, kCho, kPhieu, kBiet, kKetQua, kKiem, kNhac]);

  const xemMoi = useCallback(() => setMoi(0), []);
  const anDeBiet = useCallback((id) => {
    const daXem = docTap(kBiet) || new Set();
    daXem.add(id);
    ghiMay(kBiet, JSON.stringify([...daXem].slice(-200)));
    setTom((t) => ({ ...t, deBiet: t.deBiet.filter((d) => d.id !== id) }));
  }, [kBiet]);
  const anKetQua = useCallback((id) => {
    const daXem = docTap(kKetQua) || new Set();
    daXem.add(id);
    ghiMay(kKetQua, JSON.stringify([...daXem].slice(-200)));
    setTom((t) => ({ ...t, ketQua: t.ketQua.filter((d) => d.id !== id) }));
  }, [kKetQua]);
  const dsNhac = nhacCua(nhac, nguoi);
  return { so: tom.so + dsNhac.length, moi, deBiet: tom.deBiet, ketQua: tom.ketQua, xemMoi, anDeBiet, anKetQua, nhac: dsNhac };
}

const gio = (luc) => (luc ? luc.slice(11, 16) : '');
const CACH_HOAN = { tien_mat: 'tiền mặt', chuyen_khoan: 'chuyển khoản' };
/** Lời kết quả yêu cầu huỷ của người xin (B6). Thuần — bài thử gọi thẳng. */
export const loiKetQua = (d) => {
  if (d.trang_thai === 'duyet') return `Đơn ${d.ma_cuoi}: ${d.nguoi_xu_ly} đã duyệt huỷ — hoàn ${CACH_HOAN[d.cach_hoan] || ''} ${Number(d.so_tien || 0).toLocaleString('vi-VN')}đ cho khách`;
  if (d.trang_thai === 'tu_choi') return `Đơn ${d.ma_cuoi}: ${d.nguoi_xu_ly} từ chối huỷ — ${d.ly_do_tu_choi || ''}`;
  if (d.trang_thai === 'het_hieu_luc') return `Đơn ${d.ma_cuoi}: yêu cầu huỷ hết hiệu lực — ${d.ly_do_tu_choi || 'đơn đã đổi'}`;
  return `Đơn ${d.ma_cuoi}: yêu cầu huỷ hết hạn, chưa ai duyệt — đơn giữ nguyên`;
};

/** Dải trong luồng trang (không đè nút nào): "Cần duyệt: n yêu cầu mới" đứng tới khi bấm + các dòng "để biết" của chủ quán. */
export function DaiViec({ viec }) {
  const navigate = useNavigate();
  const nhac = viec.nhac || [];
  if (!viec.moi && !viec.deBiet.length && !viec.ketQua?.length && !nhac.length) return null;
  const qua = nhac.filter((x) => x.muc === 'qua').length;
  return (
    <div role="status" className="dai-viec">
      {viec.moi > 0 && (
        <button type="button" className="dai-viec-cho" onClick={() => diHoacHoi(() => { viec.xemMoi(); navigate('/viec'); })}>   {/* QUAN-TT-1: hỏi TRƯỚC cả "đã xem" lẫn đi — [Ở lại] giữ dải */}
          <ClipboardCheck size={18} /> Cần duyệt: {viec.moi} yêu cầu mới — bấm để xem
        </button>
      )}
      {nhac.length > 0 && (   /* GIAO-VIEC-1 G4: một dòng nhỏ, không tiếng ở đây — tiếng (nếu có) đã kêu ở useViec */
        <button type="button" className="dai-viec-biet" style={{ border: 0, cursor: 'pointer', textAlign: 'left' }}
          onClick={() => diHoacHoi(() => navigate('/viec?tab=giao'))}>
          <AlarmClock size={16} /> {nhac.length - qua > 0 && `${nhac.length - qua} việc sắp tới hạn`}{nhac.length - qua > 0 && qua > 0 && ' · '}
          {qua > 0 && `${qua} việc quá hạn`}: {nhac.slice(0, 2).map((x) => `${x.ten} (${gio(x.han_luc)})`).join(', ')}{nhac.length > 2 && '…'}
        </button>
      )}
      {viec.deBiet.map((d) => (
        <div key={d.id} className="dai-viec-biet">
          <Info size={16} /> {d.loai === 'huy_hoan_ngoai_may'
            ? `${d.nguoi_xu_ly} đã duyệt huỷ đơn ${d.ma_cuoi} — hoàn ${CACH_HOAN[d.cach_hoan] || ''} ${Number(d.so_tien || 0).toLocaleString('vi-VN')}đ lúc ${gio(d.xu_ly_luc)}`
            : `${d.nguoi_xu_ly} đã duyệt ${d.loai === 'in_gift' || !d.mo_ta ? `in lại gift card ••••${d.ma_cuoi}${d.lan_in ? ` (lần ${d.lan_in})` : ''}` : d.mo_ta} lúc ${gio(d.xu_ly_luc)}`}
          <button type="button" aria-label="Ẩn" onClick={() => viec.anDeBiet(d.id)}><X size={14} /></button>
        </div>
      ))}
      {(viec.ketQua || []).map((d) => (
        <div key={'k' + d.id} className="dai-viec-biet">
          <Info size={16} /> {loiKetQua(d)}
          <button type="button" aria-label="Ẩn" onClick={() => viec.anKetQua(d.id)}><X size={14} /></button>
        </div>
      ))}
    </div>
  );
}
