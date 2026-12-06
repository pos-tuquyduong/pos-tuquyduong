/**
 * QUA-TANG-1 · M2 (sau khi thu) + M3 (hồ sơ khách) + in lại ở Lịch sử đơn — MỘT thành phần cho danh sách gift card.
 * - `phone`: thẻ khách ĐÃ MUA ("Quà đã mua") + ô nhập mã vào tài khoản khách (gõ hoặc quét QR — máy chủ nhận cả link `…?ma=` lẫn mã trần).
 * - `orderId`: thẻ của một đơn (màn kết thúc / Lịch sử đơn — cho khách lẻ in lại khi mất phiếu).
 * Mã ở danh sách luôn CHE giữa (máy chủ che); mã đầy đủ chỉ ra trên tờ in (inGiftCard). Chỉ thẻ chưa nhập. Nút in theo cờ máy chủ `in_lan_dau` (người xem là
 * người bán, chưa in lần nào): "In phiếu" không PIN; còn lại chỉ chủ quán qua PIN — "In (PIN)" (thẻ người khác / App bán) hoặc "In lại" (Q-S4, vòng sửa 4).
 * Huỷ mã chỉ chủ quán + lý do + PIN, tiền KHÔNG tự hoàn (chủ quán C3). Lỗi máy chủ hiện đúng lời máy chủ.
 */
import { useEffect, useState, useCallback } from 'react';
import { Gift, Printer, Ban } from 'lucide-react';
import { giftCardApi } from '../utils/api';
import { useAuth } from '../contexts/AuthContext';
import { baoXong, baoLoiTu, lyDoLoi } from './thongBaoKho.js';
import { inGiftCard, ngayVn } from './inGiftCard';
import HoiPin from './HoiPin';
import LoiO from './LoiO';

const vnd = (n) => (Number(n) || 0).toLocaleString('vi-VN') + 'đ';
const TRANG_THAI = { chua_nhap: ['Chưa nhập', '#15803d', '#dcfce7'], da_nhap: ['Đã nhập', '#475569', '#e2e8f0'],
  het_han: ['Hết hạn', '#92400e', '#fef3c7'], da_huy: ['Đã huỷ', '#b91c1c', '#fee2e2'] };

export default function GiftCardKhach({ phone, orderId, khachLe = false, onDaNhap }) {
  const { user, hasPermission } = useAuth();
  const laChu = user?.role === 'owner';
  const duocNhap = !!phone && hasPermission('topup_balance');   // máy chủ đòi cùng quyền nạp tiền — không có thì ẩn ô (khỏi 403)
  const [ds, setDs] = useState(null);
  const [loiTai, setLoiTai] = useState('');
  const [ma, setMa] = useState('');
  const [ketQua, setKetQua] = useState(null);   // { ok, chu }
  const [dang, setDang] = useState(false);
  const [hoiPin, setHoiPin] = useState(null);

  const tai = useCallback(async () => {
    try { setDs((await (phone ? giftCardApi.cuaKhach(phone) : giftCardApi.cuaDon(orderId))).data || []); setLoiTai(''); } catch (e) { setLoiTai(lyDoLoi(e)); }
  }, [phone, orderId]);
  useEffect(() => { tai(); }, [tai]);

  const nhap = async (e) => {
    e.preventDefault();
    if (!ma.trim() || dang) return;
    setDang(true); setKetQua(null);
    try {
      const r = await giftCardApi.nhap(phone, ma.trim());
      setKetQua({ ok: true, chu: r.da_nhap_truoc ? `Mã này khách đã nhập trước đó (${vnd(r.vao_tk)}) — số dư ${vnd(r.so_du_vi)}`
        : `Đã cộng ${vnd(r.vao_tk)} vào tài khoản — số dư mới ${vnd(r.so_du_vi)}` });
      setMa(''); onDaNhap?.(r);
    } catch (err) { setKetQua({ ok: false, chu: lyDoLoi(err) }); } finally { setDang(false); }
  };
  const ngu = phone ? { phone } : { order_id: Number(orderId) };
  const inThe = async (ids) => {   // in LẦN ĐẦU không PIN: máy chủ chỉ cho người bán (in_lan_dau)
    try { const n = await inGiftCard(ids, ngu); baoXong(`Đã gửi ${n} phiếu gift card ra hộp in`); await tai(); } catch (err) { baoLoiTu('in phiếu gift card', err); }
  };
  const inPin = (t) => setHoiPin({ tieuDe: t.lan_in > 0 ? `In lại mã ${t.ma_the} (lần ${t.lan_in + 1}) — gõ PIN chủ quán` : `In mã ${t.ma_the} (thẻ không do bạn bán) — gõ PIN chủ quán`,
    viec: async (pin) => { const n = await inGiftCard([t.id], { ...ngu, pin }); baoXong(`Đã gửi ${n} phiếu gift card ra hộp in`); await tai(); } });
  const huy = (t) => {
    const lyDo = (window.prompt(`Lý do huỷ mã ${t.ma_the}?`) || '').trim();
    if (!lyDo) return;
    setHoiPin({ tieuDe: `Huỷ mã ${t.ma_the} — tiền KHÔNG tự hoàn: hoàn tay cho khách và ghi Đối soát. Gõ PIN chủ quán`,
      viec: async (pin) => { await giftCardApi.huy(t.id, lyDo, pin); baoXong(`Đã huỷ mã ${t.ma_the}`); await tai(); } });
  };
  const chuaNhap = (ds || []).filter((t) => t.trang_thai === 'chua_nhap');
  const chuaIn = chuaNhap.filter((t) => t.in_lan_dau === 1);

  return (
    <div style={{ display: 'grid', gap: 8 }}>
      {duocNhap && (
        <form onSubmit={nhap} style={{ display: 'flex', gap: 8 }}>
          <input className="form-input" value={ma} maxLength={200} onChange={(e) => setMa(e.target.value)} placeholder="Nhập mã gift card (gõ hoặc quét QR)"
            autoComplete="off" style={{ flex: 1 }} />
          <button className="btn btn-primary" disabled={dang || !ma.trim()}><Gift size={16} /> {dang ? 'Đang nhập…' : 'Nhập'}</button>
        </form>
      )}
      {ketQua && <div style={{ fontSize: 14, color: ketQua.ok ? '#15803d' : 'var(--do)' }}>{ketQua.chu}</div>}
      {khachLe && chuaNhap.length > 0 && <div style={{ color: 'var(--do)', fontWeight: 600, fontSize: 14 }}>Khách lẻ: phải in phiếu — mã chỉ có trên tờ này</div>}
      {phone && <b style={{ marginTop: 4 }}>Quà đã mua</b>}
      <LoiO loi={loiTai && `Chưa tải được gift card: ${loiTai}`} />
      {ds && ds.length === 0 && <div style={{ color: 'var(--phu)', fontSize: 13 }}>Chưa có gift card nào.</div>}
      {(ds || []).map((t) => {
        const [nhan, mau, nen] = TRANG_THAI[t.trang_thai] || [t.trang_thai, '#475569', '#e2e8f0'];
        return (
          <div key={t.id} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '0.5rem 0.7rem', border: '1px dashed var(--vien)', borderRadius: 10, flexWrap: 'wrap' }}>
            <div style={{ flex: 1, minWidth: 180 }}>
              <span style={{ fontFamily: 'ui-monospace, monospace', fontWeight: 700, letterSpacing: 1 }}>{t.ma_the}</span>
              <span style={{ marginLeft: 8, fontSize: 12, fontWeight: 600, padding: '1px 8px', borderRadius: 999, color: mau, background: nen }}>{nhan}</span>
              <div style={{ fontSize: 13, color: 'var(--phu)' }}>Nhận {vnd(t.vao_tk)} · mua {ngayVn(t.mua_luc)} · hạn nhập {ngayVn(t.het_han_nhap)}{t.lan_in > 0 ? ` · đã in ${t.lan_in} lần` : ''}</div>
            </div>
            {t.trang_thai === 'chua_nhap' && t.in_lan_dau === 1 && <button className="btn btn-outline" onClick={() => inThe([t.id])}><Printer size={14} /> In phiếu</button>}
            {t.trang_thai === 'chua_nhap' && t.in_lan_dau !== 1 && laChu && <button className="btn btn-outline" onClick={() => inPin(t)}><Printer size={14} /> {t.lan_in > 0 ? 'In lại' : 'In (PIN)'}</button>}
            {t.trang_thai === 'chua_nhap' && laChu && <button className="btn btn-outline" onClick={() => huy(t)}><Ban size={14} /> Huỷ mã</button>}
          </div>
        );
      })}
      {chuaIn.length > 1 && <div><button className="btn btn-primary" onClick={() => inThe(chuaIn.map((t) => t.id))}><Printer size={16} /> In {chuaIn.length} phiếu chưa in</button></div>}
      <HoiPin mo={!!hoiPin} tieuDe={hoiPin?.tieuDe} chay={(p) => hoiPin.viec(p)} ten="gift card" loiKhac={(e) => baoLoiTu('gift card', e)} dong={() => setHoiPin(null)} />
    </div>
  );
}
