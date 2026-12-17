/**
 * KENH-1a — phép tính HIỂN THỊ của đơn sàn ở quầy (máy chủ server/kenh/ tự tính lại lúc ghi đơn; màn hình không gửi số tiền nào ngoài
 * giá sửa tay từng dòng + giảm quán chịu do nhân viên gõ). Bảng giá kênh do máy chủ dựng (GET /kenh → bang_gia: mon · co · tp · rieng).
 */
export const MA_SAN_TOI_DA = 30;
export const MAU_MA_SAN = /^[A-Z0-9#-]{1,30}$/;   // cùng mẫu chuanMaSan máy chủ (server/kenh/tinh.js)

/** Mã đơn sàn chuẩn: bỏ khoảng trắng, chữ hoa; sai mẫu → ''. */
export const chuanMaSan = (v) => { const s = String(v ?? '').replace(/\s+/g, '').toUpperCase(); return MAU_MA_SAN.test(s) ? s : ''; };
// KENH-1b: dấu ngàn đúng mẫu — chấm HOẶC phẩy (một loại), nhóm 3 số, số đầu không 0 ("28.000", "1,500,000"). "1,5" / "28.00" / "028.000" không khớp → null (không đoán).
const MAU_DAU_NGAN = /^[1-9]\d{0,2}(?:\.\d{3})+$|^[1-9]\d{0,2}(?:,\d{3})+$/;
/** Số nguyên đồng từ ô gõ (mọi ô tiền của đơn sàn + báo cáo kênh); trống → 0; sai → null. */
export const soDong = (v) => {
  const s = String(v ?? '').trim();
  if (s === '') return 0;
  const b = MAU_DAU_NGAN.test(s) ? s.replace(/[.,]/g, '') : s;
  const n = /^\d+$/.test(b) ? Number(b) : NaN;
  return Number.isSafeInteger(n) ? n : null;
};
/** KENH-1b (soát vòng 1): ô "Giá riêng" ở Cài đặt › Kênh bán — đọc bằng soDong ("28.000" → 28000). Trống → { gia: null } (bỏ giá riêng, về giá theo %);
 *  số đồng nguyên > 0 → { gia }; sai / 0 → { loi } (KHÔNG coi ô sai là "bỏ giá riêng"). */
export const docGiaRieng = (v) => {
  if (String(v ?? '').trim() === '') return { gia: null };
  const n = soDong(v);
  return n > 0 ? { gia: n } : { loi: 'Giá riêng là số đồng nguyên lớn hơn 0 (để trống = theo %)' };
};
/** % phần nghìn → chữ "25%" / "4,5%". */
export { phanTram } from '../../utils/hoaDon.js';   // một hàm "% phần nghìn → chữ" (bill nội bộ dùng chung)

const thoat = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const dong = (n) => (Number(n) || 0).toLocaleString('vi-VN') + 'đ';
/** Tờ "In bảng giá" (A4) của một kênh: món có giá kênh trong bang_gia.mon (đã gồm giá riêng), theo thứ tự `mon`. Chữ thoát HTML. */
export const bangGiaIn = (kenh, mon) => `<div class="trang" style="padding:10mm;font-family:sans-serif"><h2 style="margin-bottom:6mm">Bảng giá ${thoat(kenh.ten)}</h2>`
  + `<table style="width:100%;border-collapse:collapse;font-size:15px">${(mon || []).filter((p) => kenh.bang_gia?.mon?.[p.id] != null)
    .map((p) => `<tr style="border-top:1px solid #ccc"><td style="padding:2mm 0">${thoat(p.name)}</td><td style="text-align:right;font-weight:700">${dong(kenh.bang_gia.mon[p.id])}</td></tr>`)
    .join('')}</table></div>`;

/** Giá kênh một ly của món ở cỡ `co` (mã cỡ; cỡ gốc / không cỡ → giá dòng mon, đã gồm giá riêng). Món không có trong bảng → null (không bán ở kênh). */
export const giaMonKenh = (bang, id, co) => (bang ? bang.co?.[`${id}:${co}`] ?? bang.mon?.[id] ?? null : null);
/** Giá kênh một phần topping trong ly. */
export const giaTpKenh = (bang, id) => (bang ? bang.tp?.[id] ?? null : null);

/** Một dòng giỏ ở kênh: { gia (giá kênh 1 ly), giaDung (giá sửa ?? giá kênh), tien (cả dòng gồm topping) }. Thiếu giá → gia null, tien 0. */
export function dongKenh(bang, d) {
  const gia = giaMonKenh(bang, d.product_id, d.co);
  const giaDung = d.gia_sua != null ? d.gia_sua : gia;
  const tp = (d.topping || []).reduce((s, t) => s + (giaTpKenh(bang, t.product_id) || 0) * t.so_phan * d.quantity, 0);
  return { gia, giaDung, tien: (giaDung || 0) * d.quantity + tp };
}

/** Tiền đơn sàn để HIỂN THỊ — cùng luật máy chủ tienDon: phí / thuế trên tổng giá kênh TRƯỚC giảm, làm tròn tới đồng. */
export function tienKenh(bang, gio, giam, kenh) {
  const tongKenh = gio.reduce((s, d) => s + dongKenh(bang, d).tien, 0);
  const phi = Math.round((tongKenh * Number(kenh?.phi_pn || 0)) / 1000);
  const thue = Math.round((tongKenh * Number(kenh?.thue_pn || 0)) / 1000);
  const tong = tongKenh - (giam || 0);
  return { tongKenh, giam: giam || 0, tong, phi, thue, ve: tong - phi - thue };
}

/** Lỗi ô "Giảm quán chịu" — '' khi hợp lệ. MỘT vị từ cho nút In sáng và thân gửi. */
export function loiGiam(v, tongKenh) {
  const g = soDong(v);
  if (g === null) return 'Giảm quán chịu là số đồng nguyên từ 0';
  return g > tongKenh ? 'Giảm quán chịu không lớn hơn tổng giá kênh' : '';
}

/** Có ghi được đơn sàn không (nút "Xem trước & In" sáng): có món, mọi món có giá kênh, mã sàn đúng mẫu, giảm hợp lệ. */
export const ghiDuocKenh = (bang, gio, maSan, giamGo) => gio.length > 0 && gio.every((d) => dongKenh(bang, d).giaDung != null)
  && !!chuanMaSan(maSan) && !loiGiam(giamGo, tienKenh(bang, gio, 0).tongKenh);

/** Thân POST /kenh/don — danh sách trắng khoá (máy chủ KHOA_THAN / KHOA_DONG): không khách, ví, mã, voucher, giá. `ma_gui` do api.ghiTien gắn. */
export const thanDonKenh = ({ kenh, gio, maSan, tenKhach, giamGo }) => ({
  kenh_id: kenh.id, ma_san: String(maSan).trim(), ten_khach: String(tenKhach || '').trim() || null, giam_quan: soDong(giamGo) || 0,
  items: gio.map((d) => ({
    product_id: d.product_id, sx_product_type: d.sx_product_type, sx_product_id: d.sx_product_id, quantity: d.quantity,
    note: d.note ? String(d.note).trim() : null,
    ...(d.co ? { co: d.co } : {}),
    ...(d.topping?.length ? { topping: d.topping.map((t) => ({ product_id: t.product_id, sx_product_type: t.sx_product_type, sx_product_id: t.sx_product_id, so_phan: t.so_phan })) } : {}),
    ...(d.gia_sua != null ? { gia_sua: d.gia_sua } : {}),
  })),
});
