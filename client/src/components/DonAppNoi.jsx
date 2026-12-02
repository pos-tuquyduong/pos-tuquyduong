// KH-MUA-1 (H) — đơn App về quầy, thấy từ MỌI màn (gắn trong Layout): hỏi GET /api/pos/kh/don-app mỗi NHIP_MS. GIAO-DIEN-1 A: hiện bằng DẢI
// ở đầu trang (DaiDonApp) + số đỏ ở menu, không còn nút nổi; "mới" = đơn đã trả chưa bấm "Đang làm" (bấm Xem → /don-app). Render ngủ khi không ai mở → hỏi theo nhịp, không websocket.
// Chuông chỉ kêu ở máy bật "Máy ở quán" (lưu riêng máy, mặc định tắt) VÀ Cài đặt chuông bật; kêu MỘT lần mỗi đơn mới. "Mới" = id CHƯA có
// trong tập id đã thấy ở danh sách quầy (localStorage). Danh sách chỉ có đơn ĐÃ TRẢ, nên đơn vào tập đúng lúc trả xong — không theo id lúc tạo
// (đơn tạo trước mà trả sau vẫn kêu — soát vòng 1). Tải lại trang không kêu lại; máy chưa có tập thì lần đầu chỉ ghi, không kêu dồn đơn cũ.
import { useState, useEffect } from 'react';
import { Bell } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { api } from '../utils/api';
import { tomDonApp, hienDai, chuDai } from '../utils/donAppDai';

export const TIENG_CHUONG = [['ding', 'Ding'], ['chuong', 'Chuông hai tiếng'], ['bip', 'Bíp ba lần']];   // cùng danh sách server/routes/settings.js
export const AM_LUONG_MAC_DINH = 70;
const NHIP_MS = 15000;
const KHOA_MAY = 'may_o_quan';
const KHOA_DA_THAY = 'don_app_da_thay';   // JSON mảng id đơn đã thấy ở danh sách quầy

const docMay = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const ghiMay = (k, v) => { try { localStorage.setItem(k, v); } catch { /* trình duyệt chặn lưu — bỏ qua */ } };
export const mayOQuan = () => docMay(KHOA_MAY) === '1';
export const datMayOQuan = (bat) => ghiMay(KHOA_MAY, bat ? '1' : '0');

// [tần số Hz, bắt đầu sau (giây), dài (giây)] — tiếng tạo bằng Web Audio, không tệp, không thư viện.
const NOT = { ding: [[880, 0, 0.6]], chuong: [[660, 0, 0.35], [880, 0.35, 0.6]], bip: [[1000, 0, 0.15], [1000, 0.25, 0.15], [1000, 0.5, 0.15]] };

export function keuChuong(tieng, amLuong = AM_LUONG_MAC_DINH) {
  const muc = Math.max(0, Math.min(100, Number(amLuong) || 0)) / 100;
  if (!muc) return;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const ac = new AC();
    if (ac.resume) ac.resume();   // Chrome tạo AudioContext ở trạng thái treo khi chưa có thao tác người dùng
    for (const [tan, sau, dai] of NOT[tieng] || NOT.ding) {
      const o = ac.createOscillator();
      const g = ac.createGain();
      o.frequency.value = tan;
      o.connect(g);
      g.connect(ac.destination);
      const t = ac.currentTime + sau;
      g.gain.setValueAtTime(muc, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dai);
      o.start(t);
      o.stop(t + dai);
    }
    setTimeout(() => ac.close(), 2000);
  } catch { /* trình duyệt chặn âm thanh — im lặng, không làm vỡ màn */ }
}

/** Hỏi đơn App theo nhịp + kêu chuông; trả { soMoi, soViVe, somNhatPhut } cho Layout (dải báo + số đỏ ở menu). */
export function useDonApp() {
  const [ds, setDs] = useState([]);
  useEffect(() => {
    let tat = false;
    const hoi = async () => {
      try {
        const ds = (await api.get('/kh/don-app')).data || [];
        if (tat) return;
        setDs(ds);
        let daThay = null;
        const tho = docMay(KHOA_DA_THAY);   // null = máy chưa có tập (lần đầu) → chỉ ghi, không kêu
        try { daThay = tho === null ? null : new Set(JSON.parse(tho)); } catch { daThay = null; }
        const moi = ds.filter((d) => daThay && !daThay.has(d.id));
        ghiMay(KHOA_DA_THAY, JSON.stringify(ds.map((d) => d.id)));   // danh sách ≤ 100 đơn: chỉ cần nhớ đúng các id đang có
        if (!daThay || !mayOQuan() || !moi.some((d) => d.tien_trinh === 'da_tra' || d.tien_trinh === 'vao_vi')) return;
        const s = (await api.get('/settings')).data || {};
        if (s.don_app_chuong_bat !== '0') keuChuong(s.don_app_chuong_tieng, s.don_app_chuong_am_luong ?? AM_LUONG_MAC_DINH);
      } catch { /* im lặng: đài báo hỏng không được làm hỏng màn hình */ }
    };
    hoi();
    const h = setInterval(hoi, NHIP_MS);
    return () => { tat = true; clearInterval(h); };
  }, []);

  return tomDonApp(ds, Date.now());
}

const dungRong = () => { try { return window.matchMedia('(min-width: 640px)').matches; } catch { return true; } };

/** Dải nằm TRONG luồng trang (không nổi, không đè nút nào); không có đơn mới → không hiện gì. */
export function DaiDonApp({ tom }) {
  const navigate = useNavigate();
  const [rong, setRong] = useState(dungRong);
  useEffect(() => {
    const mq = window.matchMedia ? window.matchMedia('(min-width: 640px)') : null;
    if (!mq) return undefined;
    const doi = () => setRong(mq.matches);
    mq.addEventListener('change', doi);
    return () => mq.removeEventListener('change', doi);
  }, []);
  if (!hienDai(tom)) return null;
  return (
    <div role="status" style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, padding: '6px 12px', fontWeight: 700, fontSize: 13,
      background: tom.soMoi ? 'var(--do)' : 'var(--vang)', color: 'var(--trang)',
    }}>
      <span><Bell className="ic" size="1em" /> {chuDai(tom, rong)}</span>
      <button onClick={() => navigate('/don-app')} title="Đơn khách đặt qua App, đã trả tiền"
        style={{ border: 'none', borderRadius: 999, padding: '4px 14px', fontWeight: 700, fontSize: 13, cursor: 'pointer', background: 'var(--trang)', color: 'var(--do-dam)' }}>
        Xem
      </button>
    </div>
  );
}
