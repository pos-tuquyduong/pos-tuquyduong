/**
 * Thanh khách ngay trên màn: gõ SĐT / tên (trống = khách lẻ) hoặc Quét thẻ. KHÔNG tạo khách ở quầy (luật 6) —
 * không có nút "Thêm khách mới". Tra bằng API tìm khách customersV2Api.search.
 * KHACH-TQ-1 (mục D): cửa tìm không trả tiền ví cho người không xem báo cáo — khách gắn vào đơn ngay như cũ, BanHangMoi (chonKhach) đọc ví của riêng khách đó.
 */
import { useEffect, useRef, useState } from 'react';
import { Camera } from 'lucide-react';
import { customersApi, customersV2Api } from '../../utils/api';
import QrScanModal from '../../components/QrScanModal';
import TheKhach from '../../components/TheKhach';

const chuSo = (s) => String(s || '').replace(/\D/g, '');
const chuanSdt = (s) => { const p = chuSo(s); return p.startsWith('84') && p.length >= 11 ? '0' + p.slice(2) : p; };
const vnd = (n) => (Number(n) || 0).toLocaleString('vi-VN') + 'đ';

export default function ThanhKhach({ khach, hang, onChon, onBo }) {
  const [q, setQ] = useState('');
  const [ds, setDs] = useState([]);
  const [moQuet, setMoQuet] = useState(false);
  const lan = useRef(0);

  useEffect(() => {
    const tim = q.trim();
    if (!tim) return undefined;
    const luot = ++lan.current;
    const h = setTimeout(async () => {
      try {
        const data = await customersV2Api.search(tim);
        if (lan.current === luot) setDs(data.results || []);   // lượt tra cũ về muộn thì bỏ
      } catch { if (lan.current === luot) setDs([]); }
    }, 300);
    return () => clearTimeout(h);
  }, [q]);

  // KHOA-KH-1: khách đang bị chủ quán khoá → KHÔNG gắn vào đơn (máy chủ cũng chặn ở taoDon); báo một dòng, bán như khách lẻ
  const [khoa, setKhoa] = useState('');
  const chon = (c) => {
    lan.current++; setQ(''); setDs([]);
    if (c.khoa) { setKhoa(`${c.name || c.phone}: Tài khoản đang khoá — bán như khách lẻ`); return; }
    setKhoa(''); onChon(c);
  };

  // Quét thẻ: mã → SĐT → tra đúng SĐT bằng API tìm khách (customersV2Api.search). Trả chuỗi = lỗi hiện trong hộp quét.
  const quet = async (doc) => {
    const ma = String(doc || '').trim();
    if (/^QR-/i.test(ma)) return 'Mã kiểu cũ — mời khách mở mã mới trong app, hoặc tìm theo SĐT.';
    if (!/^[A-Za-z0-9-]+$/.test(ma)) return 'Không phải thẻ thành viên của quán.';
    const luot = ++lan.current;   // KHACH-TQ-1: đóng hộp quét rồi chọn người khác → thẻ tra chậm về muộn thì bỏ
    try {
      const kh = await customersApi.getByQR(ma);
      const data = await customersV2Api.search(kh.phone);
      const dong = (data.results || []).find((c) => chuanSdt(c.phone) === chuanSdt(kh.phone));
      if (!dong) return 'Khách chưa có trong danh sách quầy — tìm theo SĐT.';
      if (lan.current !== luot) return undefined;
      setMoQuet(false);
      chon(dong);
    } catch (err) {
      return err.status === 404 ? 'Không phải thẻ thành viên của quán.' : 'Không tra được thẻ — quét lại, hoặc tìm theo SĐT.';
    }
    return undefined;
  };

  if (khach) {
    return (
      <div className="bh-khach">
        {/* SO-DIA-CHI-1: thẻ khách gọn dùng chung (Bán hàng · 📦 Đơn · Khách hàng) */}
        <TheKhach khach={khach} hang={hang?.usable ? `${hang.tier_name || hang.name || 'Hạng'} · -${hang.discount_percent || 0}%` : null} onDoi={onBo} dangDocVi={khach.balance == null} />
      </div>
    );
  }
  return (
    <div className="bh-khach">
      <div className="bh-khach-o">
        <input value={q} onChange={(e) => { setQ(e.target.value); setKhoa(''); if (!e.target.value.trim()) { lan.current++; setDs([]); } }} placeholder="Tìm khách: SĐT hoặc tên" />
        <button className="bh-nut-nho" onClick={() => setMoQuet(true)} aria-label="Quét thẻ"><Camera size={16} /> <span className="bh-an-dt">Quét thẻ</span></button>
      </div>
      {ds.length > 0 && (
        <div className="bh-goi-y">
          {ds.map((c) => (
            <button key={c.phone} onClick={() => chon(c)}>
              <b>{c.name}</b> · {c.phone} {c.khoa ? <span className="bh-ghi-chu-ngu">· 🔒 đang khoá</span> : c.balance > 0 && <span className="bh-ghi-chu-ngu">· TK {vnd(c.balance)}</span>}
            </button>
          ))}
        </div>
      )}
      {khoa && <div className="bh-loi-nho">🔒 {khoa}</div>}
      {moQuet && <QrScanModal tieuDe="Quét thẻ thành viên" onResult={quet} onClose={() => { lan.current++; setMoQuet(false); }} />}
    </div>
  );
}
