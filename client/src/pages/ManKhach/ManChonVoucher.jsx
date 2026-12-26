/**
 * QUET-2 — màn khách lúc chọn voucher (TRƯỚC khi thu; mẫu chủ quán duyệt 05.12). Trái: thẻ voucher của khách (câu mo_ta máy chủ dựng, hiện nguyên),
 * chạm để chọn / bỏ. Phải: món, tạm tính, dòng giảm, tạm tính sau giảm — mọi số lấy NGUYÊN từ máy chủ. Không nút thu, không QR.
 * Chỉ vẽ: chạm gửi lên qua onCham(id); dang = id đang chờ máy chủ trả lời; bao = lời máy chủ từ chối (dải vàng).
 * MANKHACH-3 (demo bản 4, chủ quán 23.12): không thẻ voucher (khách lẻ / khách chưa có voucher) → giỏ NGANG: trái danh sách món; phải tổng, "được N điểm"
 * (số máy chủ — chỉ có khi chắc đúng), gợi ý ăn kèm (chỉ XEM, không nút) + thông điệp từ nội dung `nd`. Chào tên + hạng khi máy chủ gửi (không SĐT / số dư).
 * Có thẻ voucher: giữ bố cục QUET-2, thêm hạng cạnh tên + cùng khối gợi ý / thông điệp (KhoiKem — một chỗ vẽ cho hai bố cục).
 */
import { useState } from 'react';
import { dinhDangSo } from '../../utils/hoaDon';   // LOI-NHO-1 C5: số điểm qua dinhDangSo (chat ghép SUA-TIEN-1, 25.12)
import { chuCaiDau } from './chiaTrang';   // CÙNG chữ cái đầu của ô Thực đơn lúc rảnh (ô OMon của TrangRanh bị thu_MANKHACHMENU1 S2 khoá trên mã nguồn — chỉ dùng chung hàm chữ)

const vnd = (n) => (Number(n) || 0).toLocaleString('vi-VN') + 'đ';

/** Dòng món + tạm tính + phí giao + giảm (dùng chung hai bố cục). */
function DongMon({ cv }) {
  return (
    <>
      {(cv.mon || []).map((m, i) => (
        <div key={i} className={`mk-dong${m.con ? ' mk-mo' : ''}`}><span style={m.con ? { paddingLeft: '1rem' } : undefined}>{m.so_luong} × {m.ten}</span>{!m.con && <span>{vnd(m.thanh_tien)}</span>}</div>
      ))}
      {cv.mon && <div className="mk-dong mk-mo"><span>Tạm tính</span><span>{vnd(cv.tam_tinh)}</span></div>}
      {cv.phi_giao > 0 && <div className="mk-dong"><span>Phí giao</span><span>{vnd(cv.phi_giao)}</span></div>}
      {(cv.giam || []).map((g, i) => (
        <div key={i} className="mk-dong mk-dong-giam"><span>{g.ten}</span><span>−{vnd(g.tien)}</span></div>
      ))}
    </>
  );
}

const DongDiem = ({ diem }) => (diem > 0 ? <div className="mk-diem">{`★ Đơn này bạn được ${dinhDangSo(diem)} điểm`}</div> : null);

/** Gợi ý ăn kèm (chỉ xem) + thông điệp — dùng chung hai bố cục. */
function KhoiKem({ nd }) {
  const goiY = nd?.goi_y || [];
  return (
    <>
      {goiY.length > 0 && (
        <section className="mk-kem">
          <div className="mk-kem-tieu-de">{nd.tieu_de_goi_y}</div>
          {goiY.map((m, i) => <MonKem key={i} m={m} />)}
        </section>
      )}
      {nd?.thong_diep && <div className="mk-thong-diep">{nd.thong_diep}</div>}
    </>
  );
}

/** Một món gợi ý: ảnh lỗi / chưa có ảnh → chữ cái đầu (như ô Thực đơn lúc rảnh). */
function MonKem({ m }) {
  const [hong, setHong] = useState(false);
  return (
    <div className="mk-kem-mon">
      <span className="mk-kem-anh">{m.anh && !hong ? <img src={m.anh} alt="" loading="lazy" onError={() => setHong(true)} /> : chuCaiDau(m.ten)}</span>
      <span className="mk-kem-ten">{m.ten}</span>
      <span className="mk-kem-gia">{vnd(m.gia)}</span>
    </div>
  );
}

/** MANKHACH-3: giỏ khi không có thẻ voucher — bố cục ngang của demo bản 4. */
function GioNgang({ cv, nd }) {
  return (
    <div className="mk-don-khung">
      {(nd?.ten_quan || cv.ten_khach) && (
        <header className="mk-dau">
          {nd?.ten_quan && <span className="mk-dau-ten">{nd.ten_quan}</span>}
          {cv.ten_khach && <span className="mk-chao">{`Chào ${cv.ten_khach}`}{cv.hang_khach && <span className="mk-hang">{`hạng ${cv.hang_khach}`}</span>}</span>}
        </header>
      )}
      <div className="mk-don">
        <div className="mk-ds"><DongMon cv={cv} /></div>
        <div className="mk-ben">
          {cv.tong != null && <div className="mk-dong mk-dong-tong"><span>Tổng cộng</span><span className="mk-tien">{vnd(cv.tong)}</span></div>}
          <DongDiem diem={cv.diem} />
          <KhoiKem nd={nd} />
        </div>
      </div>
    </div>
  );
}

export default function ManChonVoucher({ cv, nd = null, onCham, dang = null, bao = '' }) {
  if (!cv.the?.length) return <>{bao && <div className="mk-vang-bao">{bao}</div>}<GioNgang cv={cv} nd={nd} /></>;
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
        {cv.ten_khach && <div className="mk-vua mk-mo">Khách: {cv.ten_khach}{cv.hang_khach && ` · hạng ${cv.hang_khach}`}</div>}
        <DongMon cv={cv} />
        {cv.tong != null && <div className="mk-dong mk-dong-tong"><span>Tạm tính sau giảm</span><span className="mk-tien">{vnd(cv.tong)}</span></div>}
        <DongDiem diem={cv.diem} />
        <KhoiKem nd={nd} />
      </div>
    </div>
  );
}
