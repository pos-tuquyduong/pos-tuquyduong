/**
 * Màn "Đã thanh toán · đơn #<số>" (DAC_TA_BAN_HANG_2410 mục 1.16). Hoá đơn vẽ bằng thành phần HD-1 từ GET /hoa-don/:id (cùng số với bản in):
 * tab Tờ khách · Tờ lưu · Tem ly, chọn 2 tờ (mặc định theo cài đặt) hoặc 1 tờ cho riêng đơn này. Nút In mở InvoicePrint sẵn có ở chế độ tự in
 * (đường in duy nhất của quầy — lỗi máy in không đụng tới đơn). Lưới món khoá tới khi In xong (cờ daIn do cha giữ).
 */
import { useEffect, useMemo, useState } from 'react';
import InvoicePrint from '../../components/InvoicePrint';
import GiftCardKhach from '../../components/GiftCardKhach';
import { HoaDonTo } from '../../components/InvoicePreview';
import { hoaDonApi } from '../../utils/api';
import { danhSachTo, gioHetHan, soToTuCaiDat } from '../../utils/hoaDon';
import { dungBoIn, KHOA_BO_IN } from '../../utils/inPhieu';

const vnd = (n) => (Number(n) || 0).toLocaleString('vi-VN') + 'đ';
const TAB = [['khach', 'Tờ khách'], ['luu', 'Tờ lưu'], ['tem', 'Tem ly']];

/** Cài đặt cho riêng lần in này: số tờ đã chọn + tự mở in (bấm In là in ngay, không hỏi lại). */
function caiDatLanIn(caiDat, soTo) {
  let luu = {};
  try { luu = JSON.parse(caiDat?.[KHOA_BO_IN] || '{}') || {}; } catch { /* hỏng → mặc định */ }
  return { ...caiDat, invoice_so_to: String(soTo), [KHOA_BO_IN]: JSON.stringify({ ...luu, tu_mo: true }) };
}

export default function ManKetThuc({ don, caiDatHoaDon, nhomTheoMa, daIn, onIn, onDonMoi }) {
  const { order, successInfo } = don;
  const [hd, setHd] = useState(null);
  const [loiHd, setLoiHd] = useState(false);
  const [tab, setTab] = useState('khach');
  const [soTo, setSoTo] = useState(() => soToTuCaiDat(caiDatHoaDon));
  const [moIn, setMoIn] = useState(!!don.tuIn);   // KENH-1a: đơn sàn — bấm "In · ghi đơn" ở màn xem trước là in luôn
  // KENH-1b: đơn sàn luôn 2 tờ (bill túi + bill nội bộ) — không chọn 1 tờ. MỘT vị từ cho chip / tab / nút / bản in, gồm cả hoá đơn máy chủ (`hd.kenh` —
  // vị từ của danhSachTo): đọc đơn lỗi thì `order` là dòng giỏ không `kenh`, hoá đơn vẫn nói là đơn sàn.
  const laDonSan = !!(hd?.kenh || order.kenh);
  const tenSan = hd?.kenh?.ten || order.kenh?.ten;   // tiêu đề — cùng nguồn với vị từ trên (soát vòng 3)
  const soToDung = laDonSan ? 2 : soTo;

  useEffect(() => {
    let huy = false;
    hoaDonApi.lay(order.id).then((r) => { if (!huy) setHd(r.hoa_don); }).catch(() => { if (!huy) setLoiHd(true); });
    return () => { huy = true; };
  }, [order.id]);

  const cacTo = useMemo(() => (hd ? danhSachTo(hd, caiDatHoaDon, { inLai: daIn, soTo: soToDung }) : []), [hd, caiDatHoaDon, daIn, soToDung]);
  const soTem = useMemo(() => dungBoIn(order, caiDatHoaDon, { nhomTheoMa, loai: ['tem'] })[0]?.trang.length || 0, [order, caiDatHoaDon, nhomTheoMa]);
  const soDon = order.invoice_number || order.code;
  const tabDangXem = tab === 'luu' && soToDung === 1 ? 'khach' : tab;

  return (
    <div className="bh-xong">
      <h2>{laDonSan ? `Đã ghi đơn ${tenSan} · #${soDon}` : `Đã thanh toán · đơn #${soDon}`}</h2>
      <div>{order.customer_name} · Tổng {vnd(order.total)}</div>
      {successInfo.paymentMethod === 'cash' && (
        <div className="bh-tra-lai">Trả lại khách<b>{vnd(successInfo.change)}</b></div>
      )}
      {Number(order.tien_thoi) > 0 && (   // TIEN-THUA-2: đơn bấm "không đủ tiền trả lại" — số + nơi tiền đi, đọc từ đơn máy chủ vừa ghi
        <div className="bh-ghi-chu-ngu">
          {order.tien_thoi_trang_thai === 'vao_vi'
            ? `Khách để lại ${vnd(order.tien_thoi)} tiền trả lại — đã vào tài khoản${!(successInfo.balanceUsed > 0) && successInfo.balanceAfter !== undefined ? ` · còn ${vnd(successInfo.balanceAfter)}` : ''}`
            : `Khách để lại ${vnd(order.tien_thoi)} tiền trả lại — khách nhập mã bill trong App${gioHetHan(order.tien_thoi_het_han) ? ` trước ${gioHetHan(order.tien_thoi_het_han)}` : ''}`}
        </div>
      )}
      {successInfo.balanceUsed > 0 && (
        <div className="bh-ghi-chu-ngu">Trừ tài khoản {vnd(successInfo.balanceUsed)}{successInfo.balanceAfter !== undefined ? ` · còn ${vnd(successInfo.balanceAfter)}` : ''}</div>
      )}
      {don.gift && (   // QUA-TANG-1 · M2: mã của đơn (che giữa) + In phiếu — mã đầy đủ chỉ có trên tờ in
        <div style={{ width: '100%', textAlign: 'left' }}>
          <b>Gift card của đơn</b>
          <GiftCardKhach orderId={order.id} khachLe={!order.customer_phone} />
        </div>
      )}
      <div className="bh-chip-hang">
        {TAB.filter(([ma]) => !(ma === 'luu' && soToDung === 1)).map(([ma, ten]) => (
          <button key={ma} className={`bh-chip${tabDangXem === ma ? ' bh-chon' : ''}`} onClick={() => setTab(ma)}>{ten}</button>
        ))}
      </div>
      <div style={{ maxHeight: 260, overflowY: 'auto', background: '#e5e7eb', padding: 6, borderRadius: 8, maxWidth: '100%' }}>
        {loiHd && <div className="bh-ghi-chu-ngu">Chưa tải được dữ liệu hoá đơn — vẫn in được bằng bố cục cũ.</div>}
        {!hd && !loiHd && <div className="bh-ghi-chu-ngu">Đang tải hoá đơn…</div>}
        {tabDangXem !== 'tem' && cacTo.filter((t) => t.lien === tabDangXem).map((t) => <HoaDonTo key={t.lien} to={t} size="58mm" logo={caiDatHoaDon.store_logo || ''} />)}
        {tabDangXem === 'tem' && (soTem > 0
          ? <div className="bh-ghi-chu-ngu">{soTem} tem — mỗi ly một tem, in cùng hoá đơn.</div>
          : <div className="bh-ghi-chu-ngu">Đơn này không có tem ly.</div>)}
      </div>
      {!laDonSan && (
        <div className="bh-chip-hang">
          {[2, 1].map((n) => <button key={n} className={`bh-chip${soTo === n ? ' bh-chon' : ''}`} onClick={() => setSoTo(n)}>{n} tờ</button>)}
        </div>
      )}
      <button className="bh-nut" onClick={() => setMoIn(true)}>{daIn ? 'Xem / In lại hoá đơn' : `In hoá đơn (${soToDung} tờ) + ${soTem} tem`}</button>
      <button className="bh-nut bh-phu" onClick={onDonMoi}>Đơn mới</button>
      {!daIn && <div className="bh-ghi-chu-ngu">Bấm In để mở lại lưới món. Đơn đã ghi rồi.</div>}
      {moIn && (
        <InvoicePrint
          order={order}
          settings={caiDatLanIn(caiDatHoaDon, soToDung)}
          nhomTheoMa={nhomTheoMa}
          successInfo={daIn ? undefined : successInfo}
          inLai={daIn}
          onClose={() => setMoIn(false)}
          onPrintComplete={() => { onIn(); setMoIn(false); }}
        />
      )}
    </div>
  );
}
