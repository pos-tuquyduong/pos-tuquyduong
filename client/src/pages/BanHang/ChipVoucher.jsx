// VOUCHER-2 (chủ quán Q14 12.11; bản mẫu ban_mau_pos — thu/thu_voucher.js): hàng chip voucher của khách, đặt NGAY DƯỚI ô mã khuyến mãi.
// "🎟 <mo_ta>" — câu máy chủ dựng, hiện nguyên. Bấm chọn / bấm lại bỏ; đủ N (Cài đặt voucher_toi_da) thì chip chưa chọn mờ; máy chủ báo một
// voucher không dùng được → viền đỏ + lý do. Chỉ vẽ — chọn / bỏ / lý do do màn Bán hàng giữ (đi vào khoá tinh-thu).
// VOUCHER-3 (chủ quán 10.12): xet = vouchers_xet của tinh-thu ({ ma → { dung_duoc, ly_do } }) — voucher chưa chọn mà không dùng được cho giỏ này
// thì MỜ, không bấm được, lý do NGAY DƯỚI chip (thay cho "chọn rồi mới báo bỏ ra").
export default function ChipVoucher({ vi, chon, loi, xet = {}, toiDa, onLat }) {
  if (!vi.length) return null;
  return (
    <div className="bh-chip-hang" style={{ padding: '0.3rem 0.9rem' }}>
      {vi.map((v) => {
        const dangChon = chon.includes(v.code), x = xet[v.code];
        const mo = !dangChon && !!x && !x.dung_duoc;
        const lyDo = mo ? x.ly_do : loi[v.code];
        return (
          <button key={v.code} className={`bh-chip bh-chip-voucher${dangChon ? ' bh-chon' : ''}`} disabled={!dangChon && (mo || (toiDa > 0 && chon.length >= toiDa))}
            onClick={() => onLat(v.code)} style={mo ? { opacity: 0.5 } : loi[v.code] ? { border: '2px solid var(--bh-do)' } : undefined}>
            🎟 {v.mo_ta}{lyDo && <small style={{ display: 'block', color: mo ? undefined : 'var(--bh-do)' }}>{lyDo}</small>}
          </button>
        );
      })}
      <span className="bh-ghi-chu-ngu">{toiDa > 0 ? `${chon.length}/${toiDa}` : chon.length} voucher</span>
    </div>
  );
}
