/**
 * QUET-2 — màn khách lúc chọn voucher (TRƯỚC khi thu; mẫu chủ quán duyệt 05.12). Trái: thẻ voucher của khách (câu mo_ta máy chủ dựng, hiện nguyên),
 * chạm để chọn / bỏ. Phải: món, tạm tính, dòng giảm, tạm tính sau giảm — mọi số lấy NGUYÊN từ máy chủ. Không nút thu, không QR.
 * Chỉ vẽ: chạm gửi lên qua onCham(id); dang = id đang chờ máy chủ trả lời; bao = lời máy chủ từ chối (dải vàng).
 */
const vnd = (n) => (Number(n) || 0).toLocaleString('vi-VN') + 'đ';

export default function ManChonVoucher({ cv, onCham, dang = null, bao = '' }) {
  const day = cv.so_chon >= cv.toi_da;
  return (
    <div className="mk-thu">
      {bao && <div className="mk-vang-bao">{bao}</div>}
      <div className="mk-vc">
        <div className="mk-to">{cv.cho_cham ? 'Voucher của bạn' : 'Voucher đang áp'}</div>
        {cv.cho_cham && <div className="mk-vua mk-mo">Chạm để chọn — đã chọn {cv.so_chon} / {cv.toi_da}</div>}
        <div className="mk-vc-luoi">
          {cv.the.map((t) => {
            const lop = `mk-vc-the${t.chon ? ' mk-vc-chon' : ''}${t.loi ? ' mk-vc-co-loi' : ''}${dang === t.id ? ' mk-vc-dang' : ''}`;
            const noi = (
              <>
                <span>{t.chon ? '✓ ' : ''}🎟 {t.mo_ta}</span>
                {t.loi && <small className="mk-vc-loi">{t.loi}</small>}
              </>
            );
            return cv.cho_cham
              ? <button key={t.id} className={lop} disabled={!t.chon && day} onClick={() => onCham(t.id)}>{noi}</button>
              : <div key={t.id} className={lop}>{noi}</div>;
          })}
        </div>
      </div>
      <div className="mk-ds">
        {cv.ten_khach && <div className="mk-vua mk-mo">Khách: {cv.ten_khach}</div>}
        {(cv.mon || []).map((m, i) => (
          <div key={i} className="mk-dong"><span>{m.so_luong} × {m.ten}</span><span>{vnd(m.thanh_tien)}</span></div>
        ))}
        {cv.mon && <div className="mk-dong mk-mo"><span>Tạm tính</span><span>{vnd(cv.tam_tinh)}</span></div>}
        {cv.phi_giao > 0 && <div className="mk-dong"><span>Phí giao</span><span>{vnd(cv.phi_giao)}</span></div>}
        {(cv.giam || []).map((g, i) => (
          <div key={i} className="mk-dong mk-dong-giam"><span>{g.ten}</span><span>−{vnd(g.tien)}</span></div>
        ))}
        {cv.tong != null && <div className="mk-dong mk-dong-tong"><span>Tạm tính sau giảm</span><span className="mk-tien">{vnd(cv.tong)}</span></div>}
      </div>
    </div>
  );
}
