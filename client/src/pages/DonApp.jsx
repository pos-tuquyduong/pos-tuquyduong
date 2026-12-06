// KH-MUA-1 (H) — màn "Đơn App": đơn khách đặt qua App ĐÃ TRẢ (hôm nay + đơn chưa xong từ trước). Đơn chưa trả không hiện ở quầy.
// Mỗi đơn: mã, giờ, món + ghi chú, tên khách, đã trả bao nhiêu bằng gì; nút "Đang làm" → "Xong" (máy chủ ghi người + giờ, bấm trùng → 409).
// Công tắc "Máy ở quán" lưu riêng máy này (mặc định tắt) — chỉ máy bật mới kêu chuông. Tiếng / âm lượng ở Cài đặt › Giờ hoạt động.
// KH-THE-1: đơn có thẻ hạng hiện nhãn (máy chủ đã cấp hạng lúc thu, quầy không pha dòng thẻ); đơn chỉ có thẻ tới đây đã "Xong".
import { useState, useEffect } from 'react';
import { BellRing, Ban, Wallet, X } from 'lucide-react';
import { api } from '../utils/api';
import { baoXong, baoLoiTu } from '../components/thongBaoKho.js';   // BAO-1a
import { mayOQuan, datMayOQuan, keuViec } from '../components/DonAppNoi';
import HopHuyDon, { hienNutHuy } from '../components/HopHuyDon';   // HUY-1: huỷ đơn App qua cùng route huỷ của quầy (oid)
import { useAuth } from '../contexts/AuthContext';
import NutLui from '../components/NutLui';   // DT-LUI-1
import { NutCachPha } from '../components/CachPha';
import { useCachPha } from '../components/useCachPha';   // HUONG-DAN-PHA-1: khớp theo TÊN (/kh/don-app không trả id món)

const NHAN = { da_tra: ['Mới', 'var(--do)'], dang_lam: ['Đang làm', 'var(--vang-dam)'], xong: ['Xong', 'var(--luc)'], da_huy: ['Đã huỷ', 'var(--phu)'] };
const tien = (n) => Number(n || 0).toLocaleString('vi-VN') + 'đ';
const cachTra = (d) => (d.tra_vi && d.tra_qr ? `Ví ${tien(d.tra_vi)} + QR ${tien(d.tra_qr)}` : d.tra_vi ? 'Ví' : 'QR');

export default function DonApp() {
  const [ds, setDs] = useState([]);
  const [loi, setLoi] = useState('');
  const [dangBam, setDangBam] = useState(null);
  const [may, setMay] = useState(mayOQuan());
  const [huy, setHuy] = useState(null);
  const { user, hasPermission } = useAuth();
  const cachPha = useCachPha();
  // HUY-1 (B): luật hiện nút một chỗ (hienNutHuy); ngày theo giờ thu (gio) — máy chủ kiểm lại theo ngày tạo đơn
  const huyDuoc = (d) => d.oid && d.tien_trinh !== 'da_huy' && hienNutHuy(user, hasPermission, d.gio);

  const tai = async () => {
    try {
      setDs((await api.get('/kh/don-app')).data || []);
      setLoi('');
    } catch (e) { setLoi('Lỗi: ' + e.message); }
  };
  useEffect(() => {
    tai();
    const h = setInterval(tai, 15000);
    return () => clearInterval(h);
  }, []);

  const bam = async (d, buoc) => {
    setDangBam(d.id);
    try {
      await api.post(`/kh/don-app/${d.id}/${buoc}`, {});
      baoXong(buoc === 'xong' ? `Đã xong đơn App ${d.so_hd || d.ma_bill}` : `Đã nhận làm đơn App ${d.so_hd || d.ma_bill}`);
    } catch (e) { baoLoiTu(buoc === 'xong' ? 'báo xong đơn' : 'nhận làm đơn', e); }
    finally { setDangBam(null); tai(); }
  };
  const doiMay = (bat) => { datMayOQuan(bat); setMay(bat); };
  const thuChuong = async () => {
    try { await keuViec('don_app', { thu: true }); }   // AM-THANH-1: kêu đúng tiếng đã gán cho "Đơn App mới", kể cả khi đang tắt
    catch (e) { baoLoiTu('thử chuông', e); }
  };

  return (
    <div className="page">
      <div className="card">
        <div className="tieu-de-hang" style={{ marginBottom: '0.5rem' }}><NutLui den="/" ten="màn trước" veTruoc chiDienThoai /><div className="card-title" style={{ margin: 0 }}><BellRing className="ic" size="1em" /> Đơn App</div></div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', marginBottom: 12 }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600 }}>
            <input type="checkbox" checked={may} onChange={(e) => doiMay(e.target.checked)} />
            Máy ở quán (máy này kêu chuông khi có đơn mới)
          </label>
          <button className="btn btn-outline" onClick={thuChuong}>Thử chuông</button>
        </div>
        {loi && <div style={{ padding: 8, marginBottom: 8, background: 'var(--do-nhat)', borderRadius: 6 }}>{loi}</div>}
        {!ds.length && <p style={{ color: 'var(--phu)' }}>Chưa có đơn App nào hôm nay.</p>}
        {ds.map((d) => {
          // CK-NOIDUNG-1: tiền về được cộng vào tài khoản khách thay vì tạo đơn (đơn App lỗi / huỷ / hết hạn) — báo cho quầy, không có nút.
          // KHO-3a B3c: hoàn vì HẾT HÀNG (đã giữ mà hàng mất trước khi tiền về) → đỏ, nêu món; SĐT che giữa.
          if (d.tien_trinh === 'vao_vi') {
            const het = /(?:HET_HANG|THIEU_NGUYEN_LIEU|CHUA_CO_CONG_THUC): ([^)]+)\)/.exec(d.ly_do || '');
            return (
              <div key={d.id} style={{ border: `1px solid ${het ? 'var(--do)' : 'var(--vang)'}`, background: het ? 'var(--do-nhat)' : 'var(--vang-nhat)', borderRadius: 6, padding: '8px 10px', margin: '8px 0' }}>
                <strong>{het ? <Ban className="ic" size="1em" /> : <Wallet className="ic" size="1em" />} {d.so_hd || d.ma}</strong> · {d.ten_khach}
                {het ? ` · hết ${het[1]} — đã hoàn ${tien(d.so_tien)} vào ví khách` : ` · ${tien(d.so_tien)} vào ví khách`}
                <span style={{ color: 'var(--phu)', fontSize: 12 }}> · {(d.gio || '').slice(11, 16)}</span>
                <div style={{ fontSize: 13, marginTop: 2 }}>{String(d.ly_do || '').replace(/\b(0\d{2})\d{4}(\d{3})\b/g, '$1****$2')}</div>
              </div>
            );
          }
          const [nhan, mau] = NHAN[d.tien_trinh] || [d.tien_trinh, 'var(--phu)'];
          const dangCho = d.tien_trinh === 'da_tra' || d.tien_trinh === 'dang_lam';   // HUONG-DAN-PHA-1: nút Cách pha chỉ khi đơn còn chờ pha
          return (
            <div key={d.id} style={{ borderTop: '1px solid var(--vien)', padding: '10px 0' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'baseline' }}>
                <strong style={{ fontSize: 22 }}>{d.so_hd || d.ma_bill}</strong>
                <span style={{ color: 'var(--phu)', fontSize: 12 }}>{(d.gio || '').slice(11, 16)} · mã App {d.ma}</span>
                <span style={{ color: mau, fontWeight: 700, fontSize: 13 }}>{nhan}</span>
              </div>
              <div style={{ fontSize: 14, margin: '4px 0' }}>{d.ten_khach} · đã trả {tien(d.da_tra)} ({cachTra(d)})</div>
              {d.co_nap && <div style={{ fontSize: 13, color: 'var(--luc)', fontWeight: 600 }}>{d.co_nap} — {d.tien_trinh === 'da_huy' ? 'đơn đã huỷ' : 'đã vào tài khoản, không pha'}</div>}
              {d.co_gift && <div style={{ fontSize: 13, color: 'var(--luc)', fontWeight: 600 }}>{d.co_gift} — {d.tien_trinh === 'da_huy' ? 'đơn đã huỷ' : 'mã ở "Quà đã mua" của khách, không pha'}</div>}
              {d.co_the && <div style={{ fontSize: 13, color: 'var(--lam)', fontWeight: 600 }}>{d.co_the} — {d.tien_trinh === 'da_huy' ? 'đơn đã huỷ, thẻ đã thu hồi' : 'đã lên hạng, không pha'}</div>}
              <ul style={{ margin: '4px 0 6px 18px', padding: 0 }}>
                {d.mon.map((m, i) => (
                  <li key={i}>{m.so_luong} × {m.ten}{(m.topping || []).map((t) => <span key={t.ten}> · + {t.ten}{t.so_phan > 1 ? ` x${t.so_phan}` : ''}</span>)}{/* TOPPING-1 */}
                    {m.ghi_chu ? <em style={{ color: 'var(--vang-dam)' }}> — {m.ghi_chu}</em> : null} <NutCachPha mon={dangCho ? cachPha.theoTen(m.ten) : null} /></li>
                ))}
              </ul>
              {d.tien_trinh === 'da_tra' && (
                <button className="btn btn-primary" disabled={dangBam === d.id} onClick={() => bam(d, 'dang-lam')}>Đang làm</button>
              )}
              {d.tien_trinh === 'dang_lam' && (
                <button className="btn btn-primary" disabled={dangBam === d.id} onClick={() => bam(d, 'xong')}>Xong</button>
              )}
              {huyDuoc(d) && (
                <button className="btn btn-outline" style={{ color: 'var(--do)', marginLeft: 8 }} onClick={() => setHuy(d)}><X className="ic" size="1em" /> Huỷ đơn</button>
              )}
              {d.nguoi_lam && <div style={{ fontSize: 12, color: 'var(--phu)', marginTop: 4 }}>
                Làm: {d.nguoi_lam} {(d.luc_lam || '').slice(11, 16)}{d.nguoi_xong ? ` · Xong: ${d.nguoi_xong} ${(d.luc_xong || '').slice(11, 16)}` : ''}
              </div>}
            </div>
          );
        })}
      </div>
      {huy && (
        <HopHuyDon don={{ id: huy.oid, code: huy.so_hd || huy.ma_bill, ten_khach: huy.ten_khach, co_tai_khoan: true }}
          dong={() => setHuy(null)} xong={() => { setHuy(null); tai(); }} />
      )}
    </div>
  );
}
