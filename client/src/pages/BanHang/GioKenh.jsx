/**
 * KENH-1a — cột giỏ khi đang bán theo kênh (bản mẫu khungKenh / khungXemSan / inVaGhiSan). Giá theo bảng giá kênh của MÁY CHỦ (chỉ hiển thị —
 * máy chủ tính lại lúc ghi). ✎ sửa giá từng dòng (ghi người sửa). Mã đơn sàn bắt buộc, tên khách tuỳ chọn, giảm quán chịu ≤ tổng giá kênh.
 * "Xem trước & In" → xem bill gắn túi + bill nội bộ (dựng bằng ĐÚNG hàm in thật) → bấm "In · ghi đơn" MỚI gọi máy chủ (luật 1 bản mẫu);
 * Quay lại = chưa ghi gì. Trùng mã sàn → ở lại màn xem trước, báo lời máy chủ. Không khách, ví, điểm, mã, voucher, giao, thu tiền ở quầy.
 */
import { useMemo, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { kenhApi } from '../../utils/api';
import { useAuth } from '../../contexts/AuthContext';
import { HoaDonTo } from '../../components/InvoicePreview';
import { danhSachTo } from '../../utils/hoaDon';
import { oSoDon } from '../../utils/inPhieu';
import { laCombo, soMonCua } from './combo';   // COMBO-1d
import { MA_SAN_TOI_DA, chuanMaSan, dongKenh, ghiDuocKenh, loiGiam, monXemTruoc, phanTram, soDong, thanDonKenh, tienKenh } from './kenh';

const vnd = (n) => (Number(n) || 0).toLocaleString('vi-VN') + 'đ';
const TEN_KHACH_TOI_DA = 60;

export default function GioKenh({ kenh, bang, gio, setGio, onMoDong, caiDatHoaDon, haiTrang, onThemMon, onXong }) {
  const { user } = useAuth();
  const [maSan, setMaSan] = useState('');
  const [tenKhach, setTenKhach] = useState('');
  const [giamGo, setGiamGo] = useState('');
  const [suaKey, setSuaKey] = useState(null);
  const [xem, setXem] = useState(false);
  const [loi, setLoi] = useState('');
  const [dangGui, setDangGui] = useState(false);

  const tongKenh = tienKenh(bang, gio, 0, kenh).tongKenh;
  const loiG = loiGiam(giamGo, tongKenh);
  const x = tienKenh(bang, gio, loiG ? 0 : soDong(giamGo), kenh);
  const duoc = ghiDuocKenh(bang, gio, maSan, giamGo);
  const maSai = maSan.trim() !== '' && !chuanMaSan(maSan);

  const datGiaSua = (key, v) => {
    setSuaKey(null);
    const d = gio.find((m) => m.key === key);
    if (!d) return;
    const gia = dongKenh(bang, { ...d, gia_sua: null }).gia;
    const s = String(v).trim();
    const n = soDong(s);
    if (s !== '' && n === null) { setLoi('Giá phải là số đồng nguyên từ 0 — dòng chưa đổi'); return; }
    setLoi('');
    setGio((g) => g.map((m) => (m.key !== key ? m : s === '' || n === gia ? { ...m, gia_sua: null, sua_boi: null } : { ...m, gia_sua: n, sua_boi: user?.username || '' })));
  };

  // Hoá đơn xem trước dựng như GET /hoa-don trả cho đơn sàn (cùng hàm danhSachTo / HoaDonTo của đường in thật). Số bill thật do máy chủ cấp lúc ghi.
  const hdXem = useMemo(() => (!xem ? null : {
    don: { so_bill: '', gio: null, nhan_vien: user?.username || '' },
    khach: { la_khach_le: true },
    ...monXemTruoc(bang, gio),   // COMBO-1d: món lẻ + combo (một dòng, món bên trong thụt vào)
    tien: { tong: x.tong },
    thanh_toan: x.tong > 0 ? [{ loai: 'san', so_tien: x.tong, ten: kenh.ten }] : [],
    ma_nhan_diem: null,
    kenh: { ten: kenh.ten, tien_to: kenh.tien_to, mau: kenh.mau, ma_san: maSan, o_so: oSoDon({ kenh: { tien_to: kenh.tien_to, ma_san: maSan } }),
      ten_khach: tenKhach.trim() || null, tong_gia_kenh: x.tongKenh, giam_quan: x.giam, phi_pn: kenh.phi_pn, thue_pn: kenh.thue_pn, phi: x.phi, thue: x.thue,
      du_kien_ve: x.ve, dong_sua: gio.filter((d) => d.gia_sua != null).map((d) => ({ ten: d.product_name, gia_kenh: dongKenh(bang, { ...d, gia_sua: null }).gia, gia: d.gia_sua, nguoi: d.sua_boi })) },
  }), [xem, gio, bang, kenh, maSan, tenKhach, x.tong, x.tongKenh, x.giam, x.phi, x.thue, x.ve, user?.username]);

  const inVaGhi = async () => {
    if (!duoc || dangGui) return;
    setDangGui(true); setLoi('');
    try {
      const r = await kenhApi.taoDon(thanDonKenh({ kenh, gio, maSan, tenKhach, giamGo }));
      onXong(r.order);
    } catch (e) {
      setLoi(e.message || 'Chưa ghi được đơn sàn');   // MA_SAN_TRUNG / KENH_TAT / GIA_SUA_SAI …: lời máy chủ, ở lại màn xem trước
    } finally { setDangGui(false); }
  };

  if (xem) {
    return (
      <div className="bh-cot-gio">
        <div className="bh-gio-dau"><b>Xem trước khi in</b><span style={{ color: kenh.mau, fontWeight: 800 }}>🛍 {kenh.ten} · {hdXem.kenh.o_so}</span></div>
        <div style={{ overflowY: 'auto', background: '#e5e7eb', padding: 6, borderRadius: 8, display: 'grid', gap: 6, justifyItems: 'center' }}>
          {danhSachTo(hdXem, caiDatHoaDon, { soTo: 2 }).map((t) => <HoaDonTo key={t.lien} to={t} size="58mm" logo={caiDatHoaDon.store_logo || ''} />)}
        </div>
        <div className="bh-ghi-chu-ngu" style={{ padding: '0.4rem 0.9rem' }}>Tem cốc + phiếu pha chế in cùng, như đơn quầy. Số bill do máy chủ cấp và kiểm mã đơn {kenh.ten} không trùng lúc bấm In. Không tích điểm, không ví, không vào két.</div>
        {loi && <div className="bh-loi"><span>✗ {loi}</span></div>}
        <div style={{ display: 'flex', gap: 8, padding: '0 0.9rem 0.9rem' }}>
          <button className="bh-nut bh-phu" style={{ flex: 1 }} disabled={dangGui} onClick={() => { setXem(false); setLoi(''); }}><ArrowLeft size={14} /> Quay lại</button>
          <button className="bh-nut" style={{ flex: 1.8, background: kenh.mau }} disabled={!duoc || dangGui} onClick={inVaGhi}>{dangGui ? 'Đang ghi…' : `🖨 In · ghi đơn ${kenh.ten}`}</button>
        </div>
      </div>
    );
  }

  return (
    <div className="bh-cot-gio">
      <div className="bh-gio-dau">
        <span>{haiTrang && <button className="bh-nut-nho" onClick={onThemMon}><ArrowLeft size={14} /> Thêm món</button>} Giỏ {kenh.ten} · {gio.reduce((s, m) => s + soMonCua(m), 0)} ly</span>
        <button className="bh-nut-nho" disabled={!gio.length} onClick={() => setGio([])}>Xoá hết</button>
      </div>
      <div className="bh-gio-ds">
        {gio.length === 0 && <div className="bh-trong">Chạm món để thêm vào giỏ — giá {kenh.ten}</div>}
        {gio.map((d) => {
          const k = dongKenh(bang, d);
          return (
            <div key={d.key} className="bh-dong" style={{ display: 'block' }}>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="bh-dong-ten" style={{ flex: 1, textAlign: 'left', background: 'none', border: 0, padding: 0 }} onClick={() => onMoDong(d)}>
                  <b>{d.quantity} x {d.product_name}</b>
                  {laCombo(d) && d.chon.map((x) => <div key={x.o} className="bh-combo-mon">· {x.ten}{x.chenh > 0 && d.gia_sua == null ? ` (+${vnd(x.chenh)})` : x.doi ? ' (đổi)' : ''}{x.topping.map((t) => ` + ${t.name}${t.so_phan > 1 ? ` ×${t.so_phan}` : ''}`).join('')}</div>)}
                  {(d.topping || []).map((t) => <div key={t.product_id} className="bh-dong-tp">+ {t.name}{t.so_phan > 1 ? ` ×${t.so_phan}` : ''}</div>)}
                  {d.note && <div className="bh-dong-note">{d.note}</div>}
                  {k.gia == null && <div className="bh-dong-note" style={{ color: 'var(--bh-do)' }}>{laCombo(d) ? `Combo không còn bán trên ${kenh.ten}` : `Món chưa có giá ${kenh.ten}`} — bỏ khỏi giỏ</div>}
                </button>
                <div className="bh-dong-tien"><b>{vnd(k.tien)}</b></div>
              </div>
              {suaKey === d.key ? (
                <input autoFocus inputMode="numeric" placeholder={laCombo(d) ? `Giá ${kenh.ten} mới cho 1 combo, chưa tính topping (đồng)` : `Giá ${kenh.ten} mới cho 1 ly (đồng)`} defaultValue={d.gia_sua ?? ''}
                  onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); }} onBlur={(e) => datGiaSua(d.key, e.target.value)}
                  style={{ width: '100%', minHeight: 36, border: '1px solid #fed7aa', borderRadius: 8, padding: '0 0.5rem', marginTop: 4 }} />
              ) : (
                <div style={{ fontSize: 12, marginTop: 2 }}>
                  <button className="bh-nut-nho" onClick={() => setSuaKey(d.key)}>✎ giá</button>
                  {d.gia_sua != null && <span style={{ color: '#b45309' }}> đã sửa · giá {kenh.ten} <s>{vnd(k.gia)}</s> → {vnd(d.gia_sua)} ({d.sua_boi})</span>}
                </div>
              )}
            </div>
          );
        })}
      </div>
      <div className="bh-chan-gio" style={{ border: `2px solid ${kenh.mau}`, borderRadius: 10, margin: '0 0.6rem 0.6rem', padding: '0.5rem 0' }}>
        <div className="bh-tien-dong" style={{ color: kenh.mau, fontWeight: 800 }}>🛍 Đơn {kenh.ten} · sàn tự giao · không tích điểm</div>
        <label className="bh-tien-dong" style={{ display: 'grid' }}>Mã đơn {kenh.ten} (bắt buộc)
          <input value={maSan} maxLength={MA_SAN_TOI_DA + 10} placeholder={`Gõ mã đơn trên app ${kenh.ten}`} onChange={(e) => setMaSan(e.target.value)}
            style={{ minHeight: 40, border: '1px solid var(--bh-vien)', borderRadius: 8, padding: '0 0.6rem' }} /></label>
        {maSai && <div className="bh-ghi-chu-ngu" style={{ padding: '0 0.9rem', color: 'var(--bh-do)' }}>Mã đơn chỉ gồm chữ, số, dấu - hoặc #, tối đa {MA_SAN_TOI_DA} ký tự</div>}
        <label className="bh-tien-dong" style={{ display: 'grid' }}>Tên khách (không bắt buộc)
          <input value={tenKhach} maxLength={TEN_KHACH_TOI_DA} onChange={(e) => setTenKhach(e.target.value)}
            style={{ minHeight: 40, border: '1px solid var(--bh-vien)', borderRadius: 8, padding: '0 0.6rem' }} /></label>
        <label className="bh-tien-dong" style={{ display: 'grid' }}>Giảm quán chịu (mã do sàn chịu thì bỏ qua)
          <input value={giamGo} inputMode="numeric" placeholder="0" onChange={(e) => setGiamGo(e.target.value)}
            style={{ minHeight: 40, border: '1px solid var(--bh-vien)', borderRadius: 8, padding: '0 0.6rem' }} /></label>
        {loiG && <div className="bh-ghi-chu-ngu" style={{ padding: '0 0.9rem', color: 'var(--bh-do)' }}>{loiG}</div>}
        {gio.length > 0 && (
          <>
            <div className="bh-tien-dong"><span>Tổng giá {kenh.ten}</span><b>{vnd(x.tongKenh)}</b></div>
            {x.giam > 0 && <div className="bh-tien-dong"><span>Giảm quán chịu</span><span>−{vnd(x.giam)}</span></div>}
            <div className="bh-tien-dong"><span>Khách trả {kenh.ten}</span><b>{vnd(x.tong)}</b></div>
            <div className="bh-tien-dong" style={{ color: 'var(--bh-mo, #64748b)' }}><span>Phí sàn {phanTram(kenh.phi_pn)}</span><span>−{vnd(x.phi)}</span></div>
            <div className="bh-tien-dong" style={{ color: 'var(--bh-mo, #64748b)' }}><span>Thuế sàn trừ {phanTram(kenh.thue_pn)}</span><span>−{vnd(x.thue)}</span></div>
            <div className="bh-tien-dong" style={{ fontWeight: 900 }}><span>Dự kiến về</span><span>{vnd(x.ve)}</span></div>
          </>
        )}
        <div style={{ textAlign: 'center', fontWeight: 800, color: '#16a34a', margin: '6px 0' }}>Đã thanh toán qua {kenh.ten} — không thu tiền ở quầy</div>
        {loi && <div className="bh-ghi-chu-ngu" style={{ padding: '0 0.9rem', color: 'var(--bh-do)' }}>{loi}</div>}
        <div style={{ padding: '0 0.9rem' }}>
          <button className="bh-nut" style={{ width: '100%', background: kenh.mau }} disabled={!duoc} onClick={() => { setLoi(''); setXem(true); }}>
            🖨 Xem trước &amp; In <small style={{ display: 'block', fontWeight: 400 }}>{maSan.trim() ? 'bấm In mới ghi đơn' : 'gõ mã đơn sàn để in'}</small>
          </button>
        </div>
      </div>
    </div>
  );
}
