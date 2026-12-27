// COMBO-1d — Cài đặt › Kênh bán: bảng combo của MỘT sàn (dưới bảng giá món). Mỗi combo: giá quầy · giá sàn · ô Giá riêng cả combo (trống = theo %) · Bán / Ngừng bán.
// Mặc định combo KHÔNG bán trên sàn nào. Giá do máy chủ dựng (bang_gia.combo); màn chỉ hiện và gửi { ban, gia } kèm PIN (nơi gọi mở hộp PIN qua onLuu).
import { useState } from 'react';
import { Power, Save } from 'lucide-react';
import { docGiaRieng, phanTram } from '../BanHang/kenh';

const vnd = (n) => (Number(n) || 0).toLocaleString('vi-VN') + 'đ';

export default function ComboKenh({ kenh, duocSua, onLuu, onLoi }) {
  const [go, setGo] = useState({});   // id combo → chữ đang gõ ở ô Giá riêng
  const ds = kenh.bang_gia?.combo || [];
  if (!ds.length) return null;
  // Gửi CẢ HAI giá trị (máy chủ ghi một dòng); lưu xong mới bỏ chữ đang gõ
  const luu = (c, ban) => {
    const { gia, loi } = docGiaRieng(go[c.id] ?? c.gia_rieng);
    onLoi(loi || '');
    if (!loi) onLuu(c, { ban, gia }, () => setGo((r) => { const n = { ...r }; delete n[c.id]; return n; }));
  };
  return (
    <div style={{ marginTop: '1.25rem' }}>
      <b>Combo trên {kenh.ten}</b>
      <p style={{ color: 'var(--phu)', fontSize: 13, margin: '2px 0 8px' }}>Giá sàn = giá quầy + {phanTram(kenh.cong_pn)} (làm tròn nghìn) hoặc giá riêng. Tiền chênh khi đổi món và topping cũng + {phanTram(kenh.cong_pn)}.</p>
      {ds.map((c) => (
        <div key={c.id} style={{ borderTop: '1px solid var(--vien)', padding: '0.6rem 0' }}>
          <div style={{ display: 'flex', gap: 8, alignItems: 'baseline', flexWrap: 'wrap' }}>
            <b style={{ flex: '1 1 160px' }}>{c.ten}</b>
            <span style={{ fontSize: 13 }}>quầy {vnd(c.gia_quay)}</span>
            <b style={{ color: kenh.mau }}>{vnd(c.gia)}{c.gia_rieng != null && <small> (riêng)</small>}</b>
          </div>
          <div style={{ fontSize: 13, color: 'var(--phu)' }}><b style={{ color: c.ban ? '#15803d' : 'inherit' }}>{c.ban ? '● đang bán' : '○ chưa bán'}</b> · {c.o.map((o) => o.mac_dinh.ten).join(' + ')}{!c.dang_chay && ' · chương trình đang tắt hoặc ngoài thời gian'}{c.het_hang && ' · có món mặc định ngừng bán'}</div>
          {duocSua && (
            <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginTop: 6, flexWrap: 'wrap' }}>
              <input className="input" inputMode="numeric" style={{ width: 130 }} placeholder="giá riêng" aria-label={`Giá riêng ${c.ten}`} value={go[c.id] ?? c.gia_rieng ?? ''} onChange={(e) => setGo((r) => ({ ...r, [c.id]: e.target.value }))} />
              {c.ban && go[c.id] !== undefined && <button className="btn btn-primary" onClick={() => luu(c, true)}><Save size={14} /> Lưu giá</button>}
              <button className={`btn ${c.ban ? 'btn-outline' : 'btn-primary'}`} onClick={() => luu(c, !c.ban)}><Power size={14} /> {c.ban ? 'Ngừng bán' : `Bán trên ${kenh.ten}`}</button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
