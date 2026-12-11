/**
 * THONG-BAO-POS-1 — hộp "Báo về điện thoại này" (mở từ khối tên người ở menu — Layout.jsx). Bật = xin quyền trình duyệt + đăng ký Web Push với khoá
 * công khai của quán + gửi máy chủ (POST /thong-bao-nv/may) kèm loại tin đã tích; Tắt = xoá máy ở máy chủ + huỷ đăng ký trình duyệt.
 * Loại tin máy chủ trả theo vai trò (Cần duyệt chỉ chủ quán / quản lý). iPhone chưa thêm POS ra Màn hình chính → hướng dẫn 3 bước (Web Push không chạy).
 * Tin tới + chạm tin: client/public/sw.js. Phép thuần: baoDienThoaiTinh.js. Gọi máy chủ qua `api` chung (utils/api.js — như Viec/index.jsx).
 */
import { useEffect, useState } from 'react';
import { Bell, X } from 'lucide-react';
import { api } from '../utils/api';
import { KHOA_MAY_ID, canThemManHinh, HUONG_DAN_IPHONE, loaiHien, tenMay, khoaSangMang } from './baoDienThoaiTinh';

const docId = () => { try { return Number(localStorage.getItem(KHOA_MAY_ID)) || null; } catch { return null; } };
const ghiId = (id) => { try { if (id) localStorage.setItem(KHOA_MAY_ID, String(id)); else localStorage.removeItem(KHOA_MAY_ID); } catch { /* trình duyệt chặn lưu — lần sau hộp hiện "chưa bật" */ } };
const hoTro = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const dangDungApp = () => window.navigator.standalone === true || !!window.matchMedia?.('(display-mode: standalone)').matches;

export default function BaoDienThoai({ dong }) {
  const [khoa, setKhoa] = useState(undefined);   // undefined: đang tải · null: quán chưa cài khoá Web Push
  const [loai, setLoai] = useState([]);
  const [chon, setChon] = useState([]);
  const [may, setMay] = useState(null);   // máy này ở máy chủ | null (chưa bật)
  const [ban, setBan] = useState(false);
  const [loi, setLoi] = useState('');
  const iphone = canThemManHinh({ ua: navigator.userAgent, standalone: dangDungApp(), cham: navigator.maxTouchPoints || 0 });

  useEffect(() => {
    Promise.all([api.get('/thong-bao-nv/khoa-web'), api.get('/thong-bao-nv/may')]).then(([k, m]) => {
      const ds = loaiHien(k.loai);
      const cua = (m.data || []).find((x) => x.id === docId()) || null;
      setKhoa(k.khoa_cong_khai);
      setLoai(ds);
      setMay(cua);
      setChon(cua ? cua.loai_tin : ds.filter((l) => l.duoc).map((l) => l.ma));
    }).catch((e) => { setKhoa(null); setLoi(e.message || 'Không tải được — thử lại'); });
  }, []);

  /** Đăng ký (hoặc đổi loại tin) máy này với máy chủ. */
  const gui = async (ds) => {
    const reg = await navigator.serviceWorker.ready;
    const sub = (await reg.pushManager.getSubscription()) || (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: khoaSangMang(khoa) }));
    // api.js JSON hoá sub → { endpoint, keys: { p256dh, auth } }
    const r = await api.post('/thong-bao-nv/may', { subscription: sub, ten_may: tenMay(navigator.userAgent), loai_tin: ds });
    ghiId(r.id);
    setMay({ id: r.id, loai_tin: ds });
  };
  const lam = (viec) => async () => {
    setBan(true);
    setLoi('');
    try { await viec(); } catch (e) { setLoi(e.message || 'Không làm được — thử lại'); } finally { setBan(false); }
  };
  const bat = lam(async () => {
    if ((await Notification.requestPermission()) !== 'granted') throw new Error('Trình duyệt chưa cho phép thông báo — vào cài đặt trang, cho phép Thông báo rồi bấm Bật lại');
    await gui(chon);
  });
  const tat = lam(async () => {
    // 404 KHONG_TIM_THAY = máy đã không còn ở máy chủ (dịch vụ đẩy báo hỏng → máy chủ tự gỡ): vẫn tắt ở trình duyệt
    if (may) await api.delete(`/thong-bao-nv/may/${may.id}`).catch((e) => { if (e.code !== 'KHONG_TIM_THAY') throw e; });
    const sub = await (await navigator.serviceWorker.ready).pushManager.getSubscription();
    if (sub) await sub.unsubscribe();
    ghiId(null);
    setMay(null);
  });
  const doiLoai = (ma) => {
    const ds = chon.includes(ma) ? chon.filter((x) => x !== ma) : [...chon, ma];
    setChon(ds);
    if (may) lam(() => gui(ds))();   // đang bật → lưu ngay
  };

  let than;
  if (iphone) {
    than = (
      <>
        <p>iPhone chỉ nhận thông báo khi POS được thêm ra Màn hình chính (iOS 16.4 trở lên):</p>
        <ol style={{ paddingLeft: '1.25rem', lineHeight: 1.6 }}>{HUONG_DAN_IPHONE.map((b) => <li key={b}>{b}</li>)}</ol>
      </>
    );
  } else if (!hoTro()) {
    than = <p>Trình duyệt này không nhận được thông báo. Dùng Chrome trên Android / máy tính, hoặc Safari trên iPhone đã thêm POS ra Màn hình chính.</p>;
  } else if (khoa === undefined) {
    than = <p className="text-muted">Đang tải…</p>;
  } else if (!khoa) {
    than = <p>Quán chưa cài khoá gửi thông báo (Web Push) — báo người làm kỹ thuật.</p>;
  } else {
    than = (
      <>
        <p className="text-muted">Nhận tin trên máy này kể cả khi đã đóng POS. Chạm tin để mở đúng màn.</p>
        {loai.map((l) => (
          <label key={l.ma} style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', padding: '0.35rem 0', opacity: l.duoc ? 1 : 0.5 }}>
            <input type="checkbox" checked={l.duoc && chon.includes(l.ma)} disabled={!l.duoc || ban} onChange={() => doiLoai(l.ma)} />
            {l.ten}{l.sap_co ? ' (sắp có)' : ''}
          </label>
        ))}
        <p style={{ marginTop: '0.75rem' }}><b>{may ? '🔔 Đang bật trên máy này' : 'Chưa bật trên máy này'}</b></p>
      </>
    );
  }

  return (
    <div className="modal-overlay" onClick={dong}>
      <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 440 }}>
        <div className="modal-header">
          <h3><Bell size={18} /> Báo về điện thoại này</h3>
          <button type="button" className="btn btn-outline" onClick={dong} aria-label="Đóng"><X size={16} /></button>
        </div>
        <div className="modal-body">
          {than}
          {loi && <p style={{ color: 'var(--do)' }}>{loi}</p>}
        </div>
        {!iphone && hoTro() && !!khoa && (
          <div className="modal-footer">
            {may
              ? <button type="button" className="btn btn-outline" disabled={ban} onClick={tat}>Tắt</button>
              : <button type="button" className="btn btn-primary" disabled={ban || !chon.length} onClick={bat}>Bật</button>}
          </div>
        )}
      </div>
    </div>
  );
}
