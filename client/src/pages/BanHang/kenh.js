/**
 * KENH-1a — phép tính HIỂN THỊ của đơn sàn ở quầy (máy chủ server/kenh/ tự tính lại lúc ghi đơn; màn hình không gửi số tiền nào ngoài
 * giá sửa tay từng dòng + giảm quán chịu do nhân viên gõ). Bảng giá kênh do máy chủ dựng (GET /kenh → bang_gia: mon · co · tp · rieng).
 */
import { cungMon, laCombo, luaChonO, thanCombo } from './combo.js';   // COMBO-1d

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
/** KENH-1b (soát vòng 1): ô "Giá riêng" ở Cài đặt › Bán trên sàn — đọc bằng soDong ("28.000" → 28000). Trống → { gia: null } (bỏ giá riêng, về giá theo %);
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
  + `<table style="width:100%;border-collapse:collapse;font-size:15px">${[...(mon || []).filter((p) => kenh.bang_gia?.mon?.[p.id] != null).map((p) => ({ name: p.name, gia: kenh.bang_gia.mon[p.id] })),
    ...(kenh.bang_gia?.combo || []).filter((c) => c.ban && c.dang_chay).map((c) => ({ name: c.ten, gia: c.gia }))]   // COMBO-1d: combo đang bán ở kênh in sau các món
    .map((p) => `<tr style="border-top:1px solid #ccc"><td style="padding:2mm 0">${thoat(p.name)}</td><td style="text-align:right;font-weight:700">${dong(p.gia)}</td></tr>`)
    .join('')}</table></div>`;

/** COMBO-1d — giá sàn máy tự tính cho ô gợi ý ở mục Bán trên sàn: chép công thức giaKenh máy chủ (server/kenh/tinh.js — bài thử so từng số). Máy chủ tính lại. */
export const giaSanTuTinh = (giaQuay, congPn) => (Number(giaQuay) > 0 ? Math.round((Number(giaQuay) * (1000 + Number(congPn))) / 1000000) * 1000 : null);

/** % của kênh: máy chủ lưu PHẦN NGHÌN số nguyên, màn gõ phần trăm. 45 → "4,5"; "4,5" → 45; quá một chữ số sau dấu phẩy ("4,55") → null (báo lỗi, KHÔNG làm tròn im lặng). */
export const veChu = (pn) => String(Number(pn) / 10).replace('.', ',');
export const raPn = (v) => { const s = String(v ?? '').trim().replace(',', '.'); if (s === '') return null; const x = Number(s) * 10; return Number.isFinite(x) && Math.abs(x - Math.round(x)) < 1e-9 ? Math.round(x) : null; };

/** COMBO-1d — bảng điều khiển sàn: danh sách món + combo để chọn. ds = GET /kenh/tat-ca (cả sàn đang tắt — chọn món, đặt giá TRƯỚC rồi mới bật), mon = GET /products
 *  (món có giá quầy, nhóm hiện ở quầy; topping chỉ khi bán riêng) → [{ khoa: 'mon:7', loai, id, ten, quay (giá quầy), co (món nhiều cỡ), nhom, san: [{ kenh_id, ten, cong_pn, ban, gia_rieng }] }]. */
export function dsBanSan(ds, mon) {
  const san = (lay) => (ds || []).map((k) => ({ kenh_id: k.id, ten: k.ten, cong_pn: k.cong_pn, ...lay(k.bang_gia || {}) }));
  const cb = (ds?.[0]?.bang_gia?.combo || []).map((c) => ({ khoa: `combo:${c.id}`, loai: 'combo', id: c.id, ten: c.ten, quay: c.gia_quay, tat: !c.dang_chay, nhom: { ma: 'combo', ten: 'Combo', tt: -1 },
    san: san((b) => { const x = b.combo.find((y) => y.id === c.id); return { ban: x.ban, gia_rieng: x.gia_rieng }; }) }));
  return [...cb, ...(mon || []).filter((p) => p.la_topping || p.nhom_hien_quay !== 0).map((p) => ({ p, quay: Number(p.la_topping ? p.gia_ban_rieng : p.price) })).filter(({ quay }) => quay > 0)
    .map(({ p, quay }) => ({ khoa: `mon:${p.id}`, loai: 'mon', id: p.id, ten: p.name, quay, co: (p.co || []).length > 1,
      nhom: { ma: `n:${p.category || ''}`, ten: p.nhom_ten || p.category || 'Khác', tt: p.nhom_thu_tu ?? 9999 },
      san: san((b) => ({ ban: !(b.ngung || []).includes(p.id), gia_rieng: b.rieng?.[p.id] ?? null })) }))];
}
/** Gom theo nhóm như tab màn Bán hàng (combo đứng đầu, rồi thứ tự nhóm) → [{ ma, ten, mon: [dòng dsBanSan] }]. */
export function gomNhomSan(ds) {
  const m = new Map();
  for (const d of ds) { if (!m.has(d.nhom.ma)) m.set(d.nhom.ma, { ...d.nhom, mon: [] }); m.get(d.nhom.ma).mon.push(d); }
  return [...m.values()].sort((a, b) => a.tt - b.tt).map(({ ma, ten, mon }) => ({ ma, ten, mon }));
}

/** Giá kênh một ly của món ở cỡ `co` (mã cỡ; cỡ gốc / không cỡ → giá dòng mon, đã gồm giá riêng). Món không có trong bảng → null (không bán ở kênh). */
export const giaMonKenh = (bang, id, co) => (bang ? bang.co?.[`${id}:${co}`] ?? bang.mon?.[id] ?? null : null);
/** Giá kênh một phần topping trong ly. */
export const giaTpKenh = (bang, id) => (bang ? bang.tp?.[id] ?? null : null);

/** COMBO-1d: combo của dòng giỏ ở giá kênh → { gia, chenh } một combo (chưa topping); combo / món đã chọn không còn bán ở kênh → null. */
export function giaComboKenh(bang, d) {
  const cb = (bang?.combo || []).find((c) => c.id === d.combo_id);
  if (!cb || cb.het_hang || cb.o.length !== d.chon.length) return null;
  const chon = d.chon.map((x) => luaChonO(cb.o[x.o]).find((y) => cungMon(x, y)));
  return chon.every(Boolean) ? { gia: cb.gia, chenh: chon.reduce((s, y) => s + Number(y.chenh), 0) } : null;
}
const dsTopping = (d) => (laCombo(d) ? d.chon.flatMap((x) => x.topping) : d.topping || []);

/** Một dòng giỏ ở kênh: { gia (giá kênh 1 ly), giaDung (giá sửa ?? giá kênh), tien (cả dòng gồm topping) }. Thiếu giá → gia null, tien 0. */
export function dongKenh(bang, d) {
  const cb = laCombo(d) ? giaComboKenh(bang, d) : null;
  const gia = laCombo(d) ? (cb ? cb.gia + cb.chenh : null) : giaMonKenh(bang, d.product_id, d.co);   // combo: giá CẢ combo gồm chênh
  const giaDung = d.gia_sua != null ? d.gia_sua : gia;
  const tp = dsTopping(d).reduce((s, t) => s + (giaTpKenh(bang, t.product_id) || 0) * t.so_phan * d.quantity, 0);
  return { gia, giaDung, tien: (giaDung || 0) * d.quantity + tp };
}

/** COMBO-1d: dòng nền xanh của khung chọn combo ở kênh (cộng từ bảng giá máy chủ dựng): "Combo 74.000đ + chênh 13.000đ + topping 6.000đ → 93.000đ". */
export function cauComboKenh(bang, d) {
  const g = giaComboKenh(bang, d);
  if (!g) return '';
  const tp = dsTopping(d).reduce((s, t) => s + (giaTpKenh(bang, t.product_id) || 0) * t.so_phan, 0);
  const trong = `Combo ${dong(g.gia)}${g.chenh > 0 ? ` + chênh ${dong(g.chenh)}` : ''}${tp > 0 ? ` + topping ${dong(tp)}` : ''}`;
  return `${d.quantity > 1 ? `${d.quantity} × (${trong})` : trong} → ${dong((g.gia + g.chenh + tp) * d.quantity)}`;
}

/** Một đơn vị `mon` của hoá đơn xem trước: combo → các món bên trong cùng `combo_so` (tiền cả combo đặt ở món đầu — tờ gộp combo một dòng), món lẻ → một dòng;
 *  topping theo sau. → { mon, combo } cùng khuôn GET /hoa-don. */
export function monXemTruoc(bang, gio) {
  const mon = [], combo = [];
  const themTp = (cua, tps, sl, them) => tps.forEach((t) => mon.push({ topping_cua: cua, so_luong: t.so_phan * sl, so_phan: t.so_phan, ten: t.name,
    thanh_tien: (giaTpKenh(bang, t.product_id) || 0) * t.so_phan * sl, ...them }));
  for (const d of gio) {
    const { giaDung } = dongKenh(bang, d);
    if (!laCombo(d)) { mon.push({ so_luong: d.quantity, ten: d.product_name, ghi_chu: d.note || '', thanh_tien: giaDung * d.quantity }); themTp(mon.length - 1, d.topping || [], d.quantity, {}); continue; }
    const so = combo.length + 1;
    const cb = (bang?.combo || []).find((c) => c.id === d.combo_id);
    combo.push({ so, ten: d.product_name, so_luong: d.quantity, tich_diem: false,
      thanh_phan: d.chon.map((x) => ({ chenh: d.gia_sua != null ? 0 : Number(cb && luaChonO(cb.o[x.o]).find((y) => cungMon(x, y))?.chenh) || 0 })) });
    d.chon.forEach((x, i) => {
      mon.push({ combo_so: so, so_luong: d.quantity, ten: x.ten, ghi_chu: i === 0 ? d.note || '' : '', thanh_tien: i === 0 ? giaDung * d.quantity : 0 });
      themTp(mon.length - 1, x.topping, d.quantity, { combo_so: so });
    });
  }
  return { mon, ...(combo.length ? { combo } : {}) };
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
export const ghiDuocKenh = (bang, gio, maSan, giamGo) => gio.length > 0 && gio.every((d) => dongKenh(bang, d)[laCombo(d) ? 'gia' : 'giaDung'] != null)   // combo đã tắt ở sàn: dù đã sửa giá cũng không ghi được
 
  && !!chuanMaSan(maSan) && !loiGiam(giamGo, tienKenh(bang, gio, 0).tongKenh);

/** Thân POST /kenh/don — danh sách trắng khoá (máy chủ KHOA_THAN / KHOA_DONG): không khách, ví, mã, voucher, giá. `ma_gui` do api.ghiTien gắn. */
export const thanDonKenh = ({ kenh, gio, maSan, tenKhach, giamGo }) => ({
  kenh_id: kenh.id, ma_san: String(maSan).trim(), ten_khach: String(tenKhach || '').trim() || null, giam_quan: soDong(giamGo) || 0,
  items: gio.map((d) => (laCombo(d) ? { ...thanCombo(d), ...(d.gia_sua != null ? { gia_sua: d.gia_sua } : {}) } : {
    product_id: d.product_id, sx_product_type: d.sx_product_type, sx_product_id: d.sx_product_id, quantity: d.quantity,
    note: d.note ? String(d.note).trim() : null,
    ...(d.co ? { co: d.co } : {}),
    ...(d.topping?.length ? { topping: d.topping.map((t) => ({ product_id: t.product_id, sx_product_type: t.sx_product_type, sx_product_id: t.sx_product_id, so_phan: t.so_phan })) } : {}),
    ...(d.gia_sua != null ? { gia_sua: d.gia_sua } : {}),
  })),
});
