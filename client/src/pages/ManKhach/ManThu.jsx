/**
 * Màn khách lúc thu: ĐÚNG chuỗi `qr` máy chủ trả (vẽ to), số phải trả, món, dòng giảm, đếm ngược. Không tự tính tiền —
 * danh sách món do máy chủ dựng; thiếu danh sách (giá vừa đổi) thì chỉ hiện tổng.
 * MANKHACH-2b: bước thu chưa có phiên — `cach` 'tien_mat' (phải trả / làm tròn / khách đưa / trả lại: số MÁY CHỦ) hoặc 'tai_khoan'
 * (chỉ hoá đơn + mời nhập PIN — chủ quán Q5 b). Không `cach` = phiên QR như cũ. "Cảm ơn" vẽ ở ManCamOn (ManChay dùng).
 * MANKHACH-2c: tai_khoan kèm `nhap_pin` → bàn phím PIN (BanPhimPin) thay dòng "Mời nhập PIN"; hoá đơn chỉ khi bước thu đã báo (có tổng).
 * Chữ ghép số viết bằng chuỗi mẫu (một nút chữ) — không chữ "thối", không số dư; lúc thu không mã bill (MANKHACH-3: mã nhận điểm chỉ ở Cảm ơn khách lẻ).
 */
import { useEffect, useMemo, useState } from 'react';
import { dinhDangSo } from '../../utils/hoaDon';   // LOI-NHO-1 C5: số điểm qua dinhDangSo (chat ghép SUA-TIEN-1, 25.12)
import TheQr from '../../components/TheQr';   // GIAO-DIEN-1 F: thẻ QR thương hiệu dùng chung
import { qrThuongHieuSvg } from '../../utils/veQrThuongHieu';   // MANKHACH-3: CÙNG phần vẽ QR của TheQr (thẻ TheQr ghi "thanh toán" — không hợp mã nhận điểm)
import logo from '../../assets/logo_TQD_bieu_tuong.png';
import BanPhimPin from './BanPhimPin';   // MANKHACH-2c
import { dinhDangDemNguoc } from '../BanHang/tinh';

const vnd = (n) => (Number(n) || 0).toLocaleString('vi-VN') + 'đ';

/** Hoá đơn bên phải: tên khách (nếu chủ quán bật), món, tạm tính, phí giao, dòng giảm; `children` = các dòng cuối của từng kiểu thu. */
function HoaDon({ thu, children }) {
  return (
    <div className="mk-ds">
      {thu.ten_khach && <div className="mk-vua mk-mo">Khách: {thu.ten_khach}</div>}
      {(thu.mon || []).map((m, i) => (
        <div key={i} className={`mk-dong${m.con ? ' mk-mo' : ''}`}><span style={m.con ? { paddingLeft: '1rem' } : undefined}>{m.so_luong} × {m.ten}</span>{!m.con && <span>{vnd(m.thanh_tien)}</span>}</div>
      ))}
      {thu.mon && <div className="mk-dong mk-mo"><span>Tạm tính</span><span>{vnd(thu.tam_tinh)}</span></div>}
      {thu.phi_giao > 0 && <div className="mk-dong"><span>Phí giao</span><span>{vnd(thu.phi_giao)}</span></div>}
      {(thu.giam || []).map((g, i) => (
        <div key={i} className="mk-dong mk-dong-giam"><span>{g.ten}</span><span>−{vnd(g.tien)}</span></div>
      ))}
      {children}
    </div>
  );
}

export default function ManThu({ thu, nhanLuc, onGuiPin }) {
  const [, nhip] = useState(0);
  useEffect(() => { const h = setInterval(() => nhip((n) => n + 1), 1000); return () => clearInterval(h); }, []);

  if (thu.cach === 'tai_khoan') {
    return (
      <div className="mk-thu">
        {thu.nhap_pin
          ? <BanPhimPin key={thu.nhap_pin.ma_luot} p={thu.nhap_pin} onGui={onGuiPin} />
          : <div className="mk-giua"><div className="mk-to">Thanh toán bằng tài khoản</div><div className="mk-vua mk-mo">Mời nhập PIN</div></div>}
        {thu.tong != null && <HoaDon thu={thu}><div className="mk-dong mk-dong-tong"><span>Tổng</span><span className="mk-tien">{vnd(thu.tong)}</span></div></HoaDon>}
      </div>
    );
  }
  if (thu.cach === 'tien_mat') {
    const lt = thu.lam_tron || 0;
    return (
      <div className="mk-thu">
        <div className="mk-giua">
          <div className="mk-to">Thanh toán tiền mặt</div>
          <div className="mk-tien">{vnd(thu.phai_tra)}</div>
          {thu.khach_dua > 0 && <div className="mk-vua">{`Khách đưa ${vnd(thu.khach_dua)}`}</div>}
          {thu.khach_dua > 0 && thu.tra_lai != null && <div className="mk-vua">{`Trả lại ${vnd(thu.tra_lai)}`}</div>}
          <div className="mk-vua mk-mo">Quý khách vui lòng kiểm tra hoá đơn</div>
        </div>
        <HoaDon thu={thu}>
          {lt !== 0 && (
            <div className="mk-dong"><span>{`Làm tròn (tiền mặt)${thu.vao_tk ? ' · cộng vào tài khoản' : ''}`}</span><span>{`${lt > 0 ? '+' : '−'}${vnd(Math.abs(lt))}`}</span></div>
          )}
          {thu.tien_thua > 0 && <div className="mk-dong mk-mo"><span>{`Tiền thừa ${vnd(thu.tien_thua)} — nhận bằng mã trên bill trong App`}</span></div>}
          <div className="mk-dong mk-dong-tong"><span>Phải trả</span><span className="mk-tien">{vnd(thu.phai_tra)}</span></div>
        </HoaDon>
      </div>
    );
  }
  // Đếm theo đồng hồ đơn điệu của máy này kể từ lúc nhận số của máy chủ — không tin đồng hồ ngày giờ của máy khách.
  const giay = Math.max(0, thu.con_giay - Math.floor((performance.now() - nhanLuc) / 1000));
  return (
    <div className="mk-thu">
      <div className="mk-qr-khung">
        <TheQr className="mk-the" qr={thu.qr} tien={thu.con_lai} noiDung={thu.noi_dung} khongVe="Không hiển thị được mã QR — nhờ nhân viên hỗ trợ" />
        <div className="mk-vua mk-mo">{giay > 0 ? `Còn ${dinhDangDemNguoc(giay)}` : 'Đang kiểm tra…'}</div>
      </div>
      <HoaDon thu={thu}>
        {thu.tru_tai_khoan > 0 && <div className="mk-dong mk-dong-giam"><span>Trừ tài khoản</span><span>−{vnd(thu.tru_tai_khoan)}</span></div>}
        <div className="mk-dong mk-dong-tong"><span>Cần thanh toán</span><span className="mk-tien">{vnd(thu.con_lai)}</span></div>
      </HoaDon>
    </div>
  );
}

/** MANKHACH-3 (C2 a): mã nhận điểm của khách lẻ — QR to `<địa chỉ App>/?ma=<mã>` (máy chủ dựng url; không url → chỉ mã số) + mã + hạn. */
function NhanDiem({ n }) {
  const svg = useMemo(() => (n.url ? qrThuongHieuSvg(n.url, logo) : ''), [n.url]);
  return (
    <div className="mk-nhan-diem">
      {svg && <div className="mk-qr-nhan" dangerouslySetInnerHTML={{ __html: svg }} />}
      <div className="mk-vua">{svg ? 'Quét bằng điện thoại để nhận điểm đơn này' : 'Nhận điểm đơn này trong App'}</div>
      <div className="mk-vua">{`Mã ${n.ma}${n.het_han_chu ? ` · trước ${n.het_han_chu}` : ''}`}</div>
    </div>
  );
}

/** "Cảm ơn" sau chốt (máy chủ dựng cam_on): trừ tài khoản (chỉ SAU chốt — Q3), đã nhận (bỏ dòng khi 0đ), khách đưa / trả lại, tiền thừa + giờ hết hạn mã.
 * MANKHACH-3: khách thành viên → điểm ĐÃ cộng thật; khách lẻ không tiền thừa → QR / mã nhận điểm (còn tiền thừa máy chủ không gửi mã).
 * TIEN-THUA-2: đơn bấm "không đủ tiền trả lại" → "Tiền trả lại … đã vào tài khoản" (có TK) / "Tiền trả lại … nhập mã" (khách lẻ). */
export function ManCamOn({ c }) {
  // TIEN-THUA-2 (Q6 + chủ quán 12:55): khách để lại tiền trả lại (vào tài khoản / nhận bằng mã) → bỏ dòng "Trả lại 0đ", thay bằng dòng tiền trả lại
  const traLaiDeLai = c.tien_thoi_vao_tk > 0 || c.tien_thua_tra_lai === true;
  return (
    <div className="mk-giua">
      <div className="mk-to">Cảm ơn quý khách</div>
      {c.tru_tai_khoan > 0 && <div className="mk-vua">{`Trừ tài khoản −${vnd(c.tru_tai_khoan)}`}</div>}
      {c.so_tien > 0 && <div className="mk-vua">{`Đã nhận ${vnd(c.so_tien)}`}</div>}
      {c.khach_dua > 0 && <div className="mk-vua">{`Khách đưa ${vnd(c.khach_dua)}`}</div>}
      {c.khach_dua > 0 && !traLaiDeLai && <div className="mk-vua">{`Trả lại ${vnd(c.tra_lai)}`}</div>}
      {c.tien_thoi_vao_tk > 0 && <div className="mk-vua">{`Tiền trả lại ${vnd(c.tien_thoi_vao_tk)} đã vào tài khoản`}</div>}
      {c.tien_thua > 0 && (
        <div className="mk-vua mk-mo">{`${c.tien_thua_tra_lai ? 'Tiền trả lại' : 'Tiền thừa'} ${vnd(c.tien_thua)} — nhập mã trên bill trong App${c.het_han_chu ? ` trước ${c.het_han_chu}` : ''}`}</div>
      )}
      {c.diem_da_cong > 0 && <div className="mk-diem">{`★ Đã cộng ${dinhDangSo(c.diem_da_cong)} điểm vào tài khoản`}</div>}
      {c.nhan_diem?.ma && <NhanDiem n={c.nhan_diem} />}
    </div>
  );
}
