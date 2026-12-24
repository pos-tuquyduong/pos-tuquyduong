// GIAM-DOT-1 — thẻ Cài đặt "Đợt giảm giá" (nhóm Khuyến mãi, ngay sau Giờ vàng): danh sách đợt + trạng thái máy chủ tính, sửa một đợt (tên, ngày, kênh,
// bật / tắt, món: % 1–90 + ô "+ Hạng thẻ"). Không xoá đợt — chỉ tắt (chủ quán Q6). Lưu: máy chủ kiểm lại hết; món trùng đợt khác → hiện cảnh báo.
// DIEM-HESO-3 (3A): cùng màn có ĐỢT NHÂN ĐIỂM (×1,5 … ×10, chỉ chủ quán tạo / sửa — máy chủ chặn 403) — kiểu cố định lúc tạo; món trong đợt lấy số LỚN hơn
// giữa hệ số món và ×k (không nhân dồn, không đổi giá).
import { useState, useEffect } from 'react';
import { Save, Tag } from 'lucide-react';
import { dotGiamApi } from '../../utils/api';
import { baoXong, baoLoiTu, lyDoLoi } from '../../components/thongBaoKho.js';
import LoiO from '../../components/LoiO';
import { ngayVN } from '../../utils/ngayVN';
import { useAuth } from '../../contexts/AuthContext';
import { KENH, TRANG_THAI, monMoi, canNhac, dotMoi, thanDot, laDotDiem, tatCaMon, HE_SO_DOT } from './dotGiamTinh.js';
import { chuHeSo } from '../Kho/chung.js';

const tien = (n) => (Number(n) || 0).toLocaleString('vi-VN') + 'đ';

export default function DotGiam() {
  const { hasPermission } = useAuth();
  const laChu = hasPermission('qt_giam_gia');   // QUYEN-THEM-1: đợt nhân điểm — chủ quán hoặc quản lý được trao (máy chủ routes/dotGiam.js cùng mã)
  const [ds, setDs] = useState(null);
  const [monBan, setMonBan] = useState([]);
  const [sua, setSua] = useState(null);         // đợt đang sửa (bản sao) hoặc null
  const [canhBao, setCanhBao] = useState([]);
  const [loi, setLoi] = useState('');
  const [dangLuu, setDangLuu] = useState(false);

  const tai = async () => {
    try { const r = await dotGiamApi.ds(); setDs(r.data || []); setMonBan(r.mon_ban || []); setLoi(''); }
    catch (e) { setLoi(lyDoLoi(e)); baoLoiTu('tải đợt giảm giá', e); }
  };
  useEffect(() => { tai(); }, []);

  const doi = (kv) => setSua((d) => ({ ...d, ...kv }));
  const doiMon = (pid, kv) => setSua((d) => ({ ...d, mon: d.mon.map((m) => (m.product_id === pid ? { ...m, ...kv } : m)) }));
  const luu = async () => {
    setDangLuu(true); setLoi('');
    try {
      const r = sua.id ? await dotGiamApi.sua(sua.id, thanDot(sua)) : await dotGiamApi.tao(thanDot(sua));
      baoXong(`Đã lưu đợt "${r.dot.ten}"`); setCanhBao(r.canh_bao || []); setSua(null); await tai();
    } catch (e) { setLoi(lyDoLoi(e)); baoLoiTu('lưu đợt giảm giá', e); } finally { setDangLuu(false); }
  };

  if (!ds) return <div className="loading">{loi ? <><LoiO loi={`Chưa tải được đợt giảm giá: ${loi}`} /><button className="btn btn-outline" onClick={tai}>Tải lại</button></> : 'Đang tải...'}</div>;
  const tenMon = (pid) => monBan.find((m) => m.product_id === pid)?.ten || `Món #${pid}`;
  const giaMon = (pid) => monBan.find((m) => m.product_id === pid)?.gia || 0;
  const dong = { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginTop: 6 };
  return (
    <>
      <div className="card-title" style={{ margin: '0 0 0.5rem' }}><Tag className="ic" size="1em" /> Đợt giảm giá</div>
      <p style={{ color: 'var(--phu)', fontSize: 13, margin: '0 0 1rem' }}>
        Mỗi đợt chạy trọn các ngày đã chọn (giờ Việt Nam). Món có tích "+ Hạng thẻ": khách có hạng được giảm thêm trên giá đợt; không tích: khách được giá
        thấp hơn giữa giá đợt và giá hạng. Giờ vàng cùng lúc: lấy giá thấp hơn. Không xoá đợt — tắt khi không dùng.
        Đợt nhân điểm (chỉ chủ quán): món trong đợt được điểm ×k — món đã có hệ số cao hơn thì giữ hệ số món; không đổi giá, Giờ vàng vẫn 0 điểm.
      </p>
      {canhBao.length > 0 && <div className="card mb-1" style={{ borderColor: 'var(--vang)' }}>
        <b>Món trùng đợt khác đang bật (máy lấy {canhBao.some((c) => c.he_so != null) ? 'hệ số ×k lớn hơn' : '% cao hơn'}):</b>
        {canhBao.map((c) => <div key={`${c.product_id}-${c.dot_id}`}>{c.ten_mon} — đợt "{c.dot_ten}" {c.he_so != null ? `×${chuHeSo(c.he_so)}` : `${c.pt}%`}</div>)}
      </div>}
      {!sua && <div style={dong}>
        <button className="btn btn-primary" onClick={() => { setCanhBao([]); setSua(dotMoi(ngayVN())); }}>+ Đợt giảm giá</button>
        {laChu && <button className="btn btn-outline" onClick={() => { setCanhBao([]); setSua(dotMoi(ngayVN(), 2)); }}>+ Đợt nhân điểm</button>}
      </div>}
      {!sua && ds.map((d) => (
        <div key={d.id} style={{ border: '1px solid var(--vien)', borderRadius: 8, padding: '10px 12px', marginTop: 10, opacity: d.bat ? 1 : 0.6 }}>
          <div style={dong}><b style={{ flex: 1 }}>{d.ten}</b><small>{laDotDiem(d) ? 'Nhân điểm' : 'Giảm giá'}</small><span>{TRANG_THAI[d.trang_thai]}</span>
            <button className="btn btn-outline" disabled={laDotDiem(d) && !laChu} onClick={() => { setCanhBao([]); setSua({ ...d, mon: d.mon.map((m) => ({ ...m })) }); }}>Sửa</button></div>
          <div style={{ fontSize: 13, color: 'var(--phu)' }}>{d.tu_ngay} → {d.den_ngay} · {KENH.find(([k]) => k === d.kenh)?.[1]} · {d.so_mon} món{laDotDiem(d) ? ` · ×${chuHeSo(d.he_so_diem)}` : ''}</div>
        </div>
      ))}
      {sua && (
        <div style={{ border: '1px solid var(--vien)', borderRadius: 8, padding: '10px 12px', marginTop: 10 }}>
          <div style={dong}>
            <input className="input" style={{ flex: 1, minWidth: 180 }} value={sua.ten} placeholder="Tên đợt (vd Khai trương)" maxLength={60} onChange={(e) => doi({ ten: e.target.value })} />
            <label style={{ fontSize: 13 }}><input type="checkbox" checked={sua.bat} onChange={(e) => doi({ bat: e.target.checked })} /> {sua.bat ? 'Bật' : 'Tắt'}</label>
          </div>
          <div style={dong}>
            Từ <input type="date" className="input" value={sua.tu_ngay} onChange={(e) => doi({ tu_ngay: e.target.value })} />
            đến <input type="date" className="input" value={sua.den_ngay} onChange={(e) => doi({ den_ngay: e.target.value })} />
            <select className="input" value={sua.kenh} onChange={(e) => doi({ kenh: e.target.value })}>{KENH.map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select>
            {laDotDiem(sua) && <select className="input" aria-label="Nhân điểm" value={sua.he_so_diem} onChange={(e) => doi({ he_so_diem: Number(e.target.value) })}>
              {HE_SO_DOT.map((n) => <option key={n} value={n}>×{chuHeSo(n)}</option>)}</select>}
          </div>
          {sua.mon.map((m) => (
            <div key={m.product_id} style={dong}>
              {laDotDiem(sua) ? <span style={{ flex: 1, minWidth: 140 }}>{tenMon(m.product_id)}</span> : <>
              <span style={{ flex: 1, minWidth: 140 }}>{tenMon(m.product_id)} <small style={{ color: 'var(--phu)' }}>{tien(giaMon(m.product_id))} → {tien(Math.round(giaMon(m.product_id) * (1 - (Number(m.pt) || 0) / 100)))}</small></span>
              <input type="number" className="input" style={{ width: 70 }} min={1} max={90} step={1} value={m.pt} aria-label="% giảm" onChange={(e) => doiMon(m.product_id, { pt: e.target.value })} />%
              <label style={{ fontSize: 13 }}><input type="checkbox" checked={m.cong_hang} onChange={(e) => doiMon(m.product_id, { cong_hang: e.target.checked })} /> + Hạng thẻ</label></>}
              <button className="btn btn-outline" onClick={() => doi({ mon: sua.mon.filter((x) => x.product_id !== m.product_id) })}>Bỏ</button>
              {!laDotDiem(sua) && canNhac(m.pt) && m.cong_hang && <div style={{ width: '100%', fontSize: 12, color: 'var(--vang-dam)' }}>{canNhac(m.pt)}</div>}
            </div>
          ))}
          <div style={dong}>
            <select className="input" value="" onChange={(e) => { const sp = monBan.find((x) => x.product_id === Number(e.target.value)); if (sp) doi({ mon: [...sua.mon, monMoi(sp)] }); }}>
              <option value="">+ Thêm món…</option>
              {monBan.filter((x) => !sua.mon.some((m) => m.product_id === x.product_id)).map((x) => <option key={x.product_id} value={x.product_id}>{x.ten}{x.la_topping ? ' (topping)' : ''}</option>)}
            </select>
            {laDotDiem(sua) && <button className="btn btn-outline" onClick={() => doi({ mon: tatCaMon(sua, monBan) })}>+ Tất cả món</button>}
          </div>
          <LoiO loi={loi} />
          <div style={dong}>
            <button className="btn btn-primary" disabled={dangLuu} onClick={luu}><Save size={14} /> {dangLuu ? 'Đang lưu…' : 'Lưu đợt'}</button>
            <button className="btn btn-outline" disabled={dangLuu} onClick={() => { setSua(null); setLoi(''); }}>Huỷ</button>
          </div>
        </div>
      )}
    </>
  );
}
