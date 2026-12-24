/**
 * QUA-TANG-1 · M2 (sau khi thu) + M3 (hồ sơ khách) + in lại ở Lịch sử đơn — MỘT thành phần cho danh sách gift card.
 * - `phone`: thẻ khách ĐÃ MUA ("Quà đã mua") + ô nhập mã vào tài khoản khách (gõ hoặc quét QR — máy chủ nhận cả link `…?ma=` lẫn mã trần).
 * - `orderId`: thẻ của một đơn (màn kết thúc / Lịch sử đơn — cho khách lẻ in lại khi mất phiếu).
 * Mã ở danh sách luôn CHE giữa (máy chủ che); mã đầy đủ chỉ ra trên tờ in (inGiftCard). Chỉ thẻ chưa nhập. Nút in theo cờ máy chủ `in_lan_dau` (người xem là
 * người bán, chưa in lần nào): "In phiếu" không PIN; còn lại chỉ chủ quán qua PIN — "In (PIN)" (thẻ người khác / App bán) hoặc "In lại" (Q-S4, vòng sửa 4).
 * Huỷ mã chỉ chủ quán + lý do + PIN, tiền KHÔNG tự hoàn (chủ quán C3). Lỗi máy chủ hiện đúng lời máy chủ.
 * VIEC-DUYET-1 A3/A5: người KHÔNG phải chủ quán bấm "Xin in lại" / "Xin in" (HopXinIn) → yêu cầu vào hộp Cần duyệt; trạng thái theo máy chủ (`yeu_cau`:
 * đang chờ duyệt · đã duyệt, chờ máy in · máy in lỗi); dưới mỗi thẻ là sổ in (`so_in` — ••••4 cuối, không đụng sổ ví).
 * CAN-DUYET-2: "Huỷ mã" cũng hiện cho người xin được (gửi chủ quán duyệt) và quản lý khi "Huỷ gift card" cài "Quản lý hoặc chủ quán" (PIN duyệt — QUYEN-THEM-1).
 */
import { useEffect, useState, useCallback } from 'react';
import { Gift, Printer, Ban } from 'lucide-react';
import { giftCardApi } from '../utils/api';
import { useAuth } from '../contexts/AuthContext';
import { baoXong, baoLoiTu, lyDoLoi } from './thongBaoKho.js';
import { inGiftCard, ngayVn } from './inGiftCard';
import HoiPin from './HoiPin';
import HopXinIn from './HopXinIn';
import HopGuiDuyet from './HopGuiDuyet';
import LoiO from './LoiO';
import { useCachLam, guiXin, lamBangMatKhau } from './xinDuyet';

const vnd = (n) => (Number(n) || 0).toLocaleString('vi-VN') + 'đ';
// VIEC-DUYET-1: trạng thái yêu cầu xin in gần nhất của thẻ (máy chủ trả) → [lời, màu] | null
const trangThaiXin = (t) => {
  const y = t.yeu_cau;
  if (!y || t.trang_thai !== 'chua_nhap') return null;
  if (y.trang_thai === 'cho') return ['Đang chờ duyệt in', '#b45309'];
  if (y.lenh === 'cho') return ['Đã duyệt · chờ máy in', '#1d4ed8'];
  if (y.lenh === 'loi') return ['Máy in báo lỗi — bấm "Xin in lại", chọn "Máy in lỗi"', 'var(--do)'];
  return null;
};
const KQ = { cho: 'đang chờ duyệt', duyet: 'duyệt', tu_choi: 'từ chối', het_han: 'hết hạn' };
/** Một dòng sổ in: "In lại phiếu ••••4821 · lần 3 · lý do · NV xin · <ai> duyệt". */
const dongSoIn = (y) => [`${y.ly_do_ma === 'chu_in_thang' ? 'Chủ quán in' : 'In lại'} phiếu ••••${y.ma_cuoi}`, y.lan_in ? `lần ${y.lan_in}` : null, y.ly_do,
  y.ly_do_ma === 'chu_in_thang' ? null : `${y.nguoi_xin} xin`,
  y.trang_thai === 'cho' || y.trang_thai === 'het_han' ? KQ[y.trang_thai] : `${y.nguoi_xu_ly} ${KQ[y.trang_thai] || y.trang_thai}${y.ly_do_tu_choi ? ` (${y.ly_do_tu_choi})` : ''}`,
  `${ngayVn(y.xin_luc)}`].filter(Boolean).join(' · ');
const TRANG_THAI = { chua_nhap: ['Chưa nhập', '#15803d', '#dcfce7'], da_nhap: ['Đã nhập', '#475569', '#e2e8f0'],
  het_han: ['Hết hạn', '#92400e', '#fef3c7'], da_huy: ['Đã huỷ', '#b91c1c', '#fee2e2'] };

export default function GiftCardKhach({ phone, orderId, khachLe = false, onDaNhap }) {
  const { user, hasPermission } = useAuth();
  const laChu = user?.role === 'owner';
  const inThang = hasPermission('qt_goi_nap');   // QUYEN-THEM-1: in lại phiếu thẳng (máy chủ /gift-card/in cùng mã) — quản lý được trao gõ PIN duyệt
  const duocNhap = !!phone && hasPermission('topup_balance');   // máy chủ đòi cùng quyền nạp tiền — không có thì ẩn ô (khỏi 403)
  const [ds, setDs] = useState(null);
  const [loiTai, setLoiTai] = useState('');
  const [ma, setMa] = useState('');
  const [ketQua, setKetQua] = useState(null);   // { ok, chu }
  const [dang, setDang] = useState(false);
  const [hoiPin, setHoiPin] = useState(null);
  const [xinIn, setXinIn] = useState(null);   // thẻ đang mở ô xin in
  const [guiDuyet, setGuiDuyet] = useState(null);   // QUYEN-THEM-1 luật 12: { du, ma } — xin huỷ chọn MỘT người duyệt
  const cachHuy = useCachLam('huy_gift');   // 'pin' | 'mat_khau' | 'xin' | null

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
  const inPin = (t) => setHoiPin({ matKhau: !laChu, tieuDe: `${t.lan_in > 0 ? `In lại mã ${t.ma_the} (lần ${t.lan_in + 1})` : `In mã ${t.ma_the} (thẻ không do bạn bán)`} — gõ ${laChu ? 'PIN chủ quán' : 'PIN duyệt của bạn'}`,
    viec: async (pin) => { const n = await inGiftCard([t.id], { ...ngu, pin }); baoXong(`Đã gửi ${n} phiếu gift card ra hộp in`); await tai(); } });
  const huy = (t) => {
    const lyDo = (window.prompt(`Lý do huỷ mã ${t.ma_the}?`) || '').trim();
    if (!lyDo) return;
    const du = { gift_id: t.id, ly_do: lyDo };
    if (!laChu && cachHuy === 'xin') { setGuiDuyet({ du, ma: t.ma_the }); return; }
    if (!laChu) {   // cachHuy === 'mat_khau'
      setHoiPin({ matKhau: true, tieuDe: `Huỷ mã ${t.ma_the} — tiền KHÔNG tự hoàn: hoàn tay cho khách và ghi Đối soát. Gõ PIN duyệt của bạn`,
        viec: async (mk) => {
          const r = await lamBangMatKhau('huy_gift', du, mk);
          baoXong(r.trung ? `Mã ${t.ma_the} đã huỷ từ lần bấm trước — không làm thêm` : `Đã huỷ mã ${t.ma_the}`);
          await tai();
        } });
      return;
    }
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
            {t.trang_thai === 'chua_nhap' && t.in_lan_dau !== 1 && inThang && <button className="btn btn-outline" onClick={() => inPin(t)}><Printer size={14} /> {t.lan_in > 0 ? 'In lại' : 'In (PIN)'}</button>}
            {t.trang_thai === 'chua_nhap' && t.in_lan_dau !== 1 && !inThang && t.yeu_cau?.trang_thai !== 'cho' && (t.yeu_cau?.trang_thai !== 'duyet' || t.yeu_cau.lenh !== 'cho') && (
              <button className="btn btn-outline" onClick={() => setXinIn({ ...t, lyDoMacDinh: t.yeu_cau?.lenh === 'loi' ? 'may_in_loi' : 'mat_phieu' })}>
                <Printer size={14} /> {t.lan_in > 0 ? 'Xin in lại' : 'Xin in'}</button>
            )}
            {t.trang_thai === 'chua_nhap' && (laChu || cachHuy === 'xin' || cachHuy === 'mat_khau') && <button className="btn btn-outline" onClick={() => huy(t)}><Ban size={14} /> Huỷ mã</button>}
            {trangThaiXin(t) && <div style={{ flexBasis: '100%', fontSize: 13, fontWeight: 600, color: trangThaiXin(t)[1] }}>{trangThaiXin(t)[0]}</div>}
            {(t.so_in || []).length > 0 && (
              <div style={{ flexBasis: '100%', fontSize: 12, color: 'var(--phu)' }}>
                {t.so_in.map((y) => <div key={y.id}>{dongSoIn(y)}</div>)}
              </div>
            )}
          </div>
        );
      })}
      {chuaIn.length > 1 && <div><button className="btn btn-primary" onClick={() => inThe(chuaIn.map((t) => t.id))}><Printer size={16} /> In {chuaIn.length} phiếu chưa in</button></div>}
      {xinIn && <HopXinIn the={xinIn} xong={tai} dong={() => setXinIn(null)} />}
      {guiDuyet && <HopGuiDuyet loai="huy_gift" tieuDe={`Xin huỷ mã ${guiDuyet.ma} — tiền KHÔNG tự hoàn`}
        gui={(n) => guiXin('huy_gift', { ...guiDuyet.du, nguoi_duyet: n }).then(tai)} dong={() => setGuiDuyet(null)} />}
      <HoiPin mo={!!hoiPin} matKhau={!!hoiPin?.matKhau} tieuDe={hoiPin?.tieuDe} chay={(p) => hoiPin.viec(p)} ten="gift card" loiKhac={(e) => baoLoiTu('gift card', e)} dong={() => setHoiPin(null)} />
    </div>
  );
}
