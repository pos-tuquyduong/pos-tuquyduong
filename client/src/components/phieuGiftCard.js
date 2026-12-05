/**
 * QUA-TANG-1 · M5 — nội dung phiếu gift card khổ 80 mm (THUẦN: không React, không gọi máy chủ — bài thử cong_cu/thu_QUATANG1.js gọi thẳng).
 * In thật ở inGiftCard.js. QR = link nhận quà máy chủ dựng (`link_qr` — thư App KH 05.12). Lần in ≥ 2 → "IN LẠI · LẦN n" (luật thiết kế 4).
 */
import { qrSvg } from '../utils/veQr.js';

const vnd = (n) => (Number(n) || 0).toLocaleString('vi-VN') + 'đ';
const thoat = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/** 'YYYY-MM-DDTHH:mm:ss' (giờ VN, không hậu tố) → dd/mm/yyyy — cắt chuỗi, không qua Date (Render chạy UTC). */
export const ngayVn = (s) => (s ? `${s.slice(8, 10)}/${s.slice(5, 7)}/${s.slice(0, 4)}` : '');

/** HTML một tờ phiếu (thẻ = một dòng kết quả POST /gift-card/in: { ma_the, vao_tk, het_han_nhap, lan_in, link_qr }). */
export function toGiftCard(the, tenQuan) {
  return `<div class="trang" style="width:76mm;padding:3mm 2mm;font-family:Arial,sans-serif;text-align:center;page-break-after:always;color:#000">
  <div style="font-size:14px;font-weight:700">${thoat(tenQuan)}</div>
  <div style="font-size:20px;font-weight:800;letter-spacing:2px;margin:2mm 0 1mm">GIFT CARD</div>
  ${the.lan_in >= 2 ? `<div style="font-size:13px;font-weight:700;border:1px solid #000;margin:1mm 6mm;padding:0.5mm">IN LẠI · LẦN ${the.lan_in}</div>` : ''}
  <div style="font-size:13px">Trị giá <b>${vnd(the.vao_tk)}</b> vào tài khoản</div>
  <div style="font-size:22px;font-weight:800;font-family:monospace;margin:2mm 0">${thoat(the.ma_the)}</div>
  <div style="width:34mm;height:34mm;margin:0 auto">${qrSvg(the.link_qr)}</div>
  <div style="font-size:11px;margin-top:1.5mm">Quét mã hoặc nhập mã trong App Tứ Quý Đường, hoặc đưa mã cho quầy</div>
  <div style="font-size:12px;margin-top:1.5mm">Hạn nhập: <b>${ngayVn(the.het_han_nhap)}</b></div>
  <div style="font-size:11px;margin-top:1.5mm;font-style:italic">Mã dùng một lần — giữ kín như tiền mặt</div>
</div>`;
}
