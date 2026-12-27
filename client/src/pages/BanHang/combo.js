/**
 * COMBO-1b — phép THUẦN của combo ở màn Bán hàng (không React, không gọi máy chủ). Bài thử: cong_cu/thu_COMBO1b.js.
 * Màn KHÔNG tính tiền combo: chỉ gửi "combo nào, mỗi ô chọn món gì, topping gì" (thanCombo) và cộng các dòng MÁY CHỦ trả về để hiện (tienDong).
 *
 * Dòng giỏ combo: { key, combo_id, combo (bản /chuong-trinh/dang-chay), product_name, unit_price: giá combo (số máy chủ, chỉ giữ chỗ lúc chờ), quantity, note,
 *   topping: [], chon: [{ o, product_id, co, ten, chenh, doi, topping: [toppingMoi] }] } — `chon` luôn xếp theo ô.
 */
const vnd = (n) => (Number(n) || 0).toLocaleString('vi-VN') + 'đ';

export const laCombo = (m) => m?.combo_id != null;

/** Các món chọn được của một ô: món mặc định đứng đầu, rồi các món đổi (máy chủ đã bỏ món ngừng bán). */
export const luaChonO = (o) => [{ ...o.mac_dinh, chenh: 0, macDinh: true }, ...(o.doi || [])];
export const nhanLuaChon = (d) => (d.macDinh ? 'mặc định' : Number(d.chenh) > 0 ? `+${vnd(d.chenh)}` : 'đổi miễn phí');
/** Lựa chọn `d` của ô thứ `i` → phần tử `chon`. Đổi món là bỏ topping của món cũ (topping theo CHÍNH món đó). */
export const chonMonO = (i, d) => ({ o: i, product_id: d.mon, co: d.co || null, ten: d.ten, chenh: Number(d.chenh) || 0, doi: !d.macDinh, topping: [] });
export const chonMacDinh = (cb) => cb.o.map((o, i) => chonMonO(i, luaChonO(o)[0]));
export const cungMon = (x, d) => x.product_id === d.mon && (x.co || null) === (d.co || null);

/** Khoá gộp: cùng combo + cùng lựa chọn từng ô + cùng topping + cùng ghi chú → MỘT dòng, cộng số lượng. */
const khoaTopping = (tp) => tp.map((t) => `${t.product_id}x${t.so_phan}`).sort().join('+');
export const khoaChonCombo = (m) => `cb${m.combo_id}|${m.chon.map((x) => `${x.product_id}:${x.co || ''}:${khoaTopping(x.topping)}`).join('|')}`;   // phần ảnh hưởng giá
export const khoaCombo = (m) => `${khoaChonCombo(m)}|${m.note || ''}`;

/** Dòng combo → phần tử `items` gửi máy chủ: ĐÚNG bốn khoá, không giá, không chênh. */
export const thanCombo = (m) => ({
  combo_id: m.combo_id, quantity: m.quantity, note: String(m.note || '').trim() || null,
  chon: m.chon.map((x) => ({ o: x.o, product_id: x.product_id, co: x.co || null, topping: x.topping.map((t) => ({ product_id: t.product_id, so_phan: t.so_phan })) })),
});

/** Số dòng máy chủ ghi cho MỘT dòng giỏ: combo = mỗi món bên trong một dòng + topping của nó; món thường = 1 + topping; thẻ = 1. */
export const soDongCua = (m) => (laCombo(m) ? m.chon.reduce((s, x) => s + 1 + x.topping.length, 0) : 1 + (m.the ? 0 : m.topping?.length || 0));
/** Số món (ly) của một dòng giỏ — combo đếm món bên trong. */
export const soMonCua = (m) => m.quantity * (laCombo(m) ? m.chon.length : 1);
/** Số phần của món / topping `id` nằm trong MỘT combo (để không bán quá tồn). */
export const phanTrongCombo = (chon, id) => chon.reduce((s, x) => s + (x.product_id === id ? 1 : 0) + (x.topping.find((t) => t.product_id === id)?.so_phan || 0), 0);

/** Vì sao `n` combo với lựa chọn này chưa bán được → câu báo; bán được → ''. con(p) = số còn dùng được của món / topping. */
export function thieuMon(chon, n, theoId, con) {
  const ds = [...new Set(chon.flatMap((x) => [x.product_id, ...x.topping.map((t) => t.product_id)]))].map((id) => theoId.get(id)).filter(Boolean);
  const chua = ds.find((p) => p.chua_cong_thuc);
  if (chua) return `${chua.name} chưa có công thức — chưa bán được`;   // cùng câu tinh.js kiemTraThem
  const het = ds.find((p) => phanTrongCombo(chon, p.id) * n > con(p));
  return het ? `${het.name} chỉ còn ${Math.max(0, con(het))} — không đủ cho ${n} combo` : '';
}

/** Thêm / sửa một dòng combo. `boKey` = dòng đang sửa (null = thêm mới). Trùng lựa chọn với dòng khác → cộng số lượng vào dòng đó. */
export function datCombo(gio, moi, boKey = null) {
  const cu = boKey == null ? null : gio.find((m) => m.key === boKey);
  const trung = gio.find((m) => laCombo(m) && m !== cu && khoaCombo(m) === khoaCombo(moi) && (m.gia_sua ?? null) === (moi.gia_sua ?? null));   // COMBO-1d: dòng sàn đã ✎ sửa giá không gộp với dòng khác giá
  if (trung) return gio.filter((m) => m !== cu).map((m) => (m === trung ? { ...m, quantity: m.quantity + moi.quantity } : m));
  return cu ? gio.map((m) => (m === cu ? { ...moi, key: cu.key } : m)) : [...gio, moi];
}

/** Cộng các dòng MÁY CHỦ trả của một dòng giỏ → { goc, tien } (giá chưa giảm / phải trả). */
export const tienDong = (ds) => ds.reduce((s, d) => ({ goc: s.goc + d.unit_price * d.quantity,
  tien: s.tien + (d.flash_unit_price ?? d.tier_unit_price ?? d.gia_ct ?? d.unit_price) * d.quantity }), { goc: 0, tien: 0 });

/** Dòng nền xanh của khung chọn: "Combo 59.000đ + chênh 10.000đ − hạng Vàng 5% → 65.550đ" — mọi số từ một lần tinh-thu của RIÊNG combo này (`r`).
 *  Topping ghi giá khách trả (hạng thường đã trừ) nên đứng SAU phần hạng của combo. `ptHang` = % riêng của combo theo hạng khách (cài ở Chương trình). */
export function cauTinhCombo(r, ptHang) {
  const c = r?.combo?.[0];
  if (!c || !Number.isFinite(r.total)) return '';
  const tp = tienDong((r.items || []).filter((d) => d.cha != null)).tien / Math.max(1, c.so_luong);
  const hang = Number(ptHang) > 0 && r.tier_discount > 0 ? ` − hạng ${r.customer_tier || ''} ${ptHang}%` : '';
  const trong = `Combo ${vnd(c.gia)}${c.chenh > 0 ? ` + chênh ${vnd(c.chenh)}` : ''}${hang}${tp > 0 ? ` + topping ${vnd(tp)}` : ''}`;
  return `${c.so_luong > 1 ? `${c.so_luong} × (${trong})` : trong} → ${vnd(r.total)}`;
}

// ── Tự gỡ mã / voucher không đi cùng combo (4c) — luật + lời của MÁY CHỦ, màn chỉ gỡ khỏi giỏ và nói rõ ──
export const MA_LOI_VOUCHER_COMBO = 'COMBO_CHI_VOUCHER_TIEN';
/** go = [[mã, lý do máy chủ]] → câu báo; không gỡ gì → ''. */
export const baoGoVoucher = (go) => (go.length ? `Đã gỡ ${go.map(([ma]) => ma).join(', ')}: ${[...new Set(go.map(([, lyDo]) => lyDo))].join(' · ')}. Mã chưa bị tính là đã dùng.` : '');
/** Trả lời tinh-thu → { goMa: gỡ ô mã gõ tay, go: [[mã, lý do]] }. Lý do khác (hết hạn, đã dùng…) giữ cách báo cũ. */
export function goVoucherTuTinhThu(r, ma, vcChon) {
  const chuMa = String(ma || '').trim().toUpperCase();
  const goMa = !!chuMa && r?.ma_loi_code === MA_LOI_VOUCHER_COMBO;
  const vc = (r?.voucher_loi || []).filter((x) => x.code === MA_LOI_VOUCHER_COMBO && vcChon.includes(x.ma));
  return { goMa, go: [...(goMa ? [[chuMa, r.ma_loi]] : []), ...vc.map((x) => [x.ma, x.error])] };
}
/** Màn khách đã ghép: voucher có trong danh sách quầy mà máy chủ bỏ ra VÌ COMBO (`viCombo` máy chủ trả) → [[mã, lý do]]. Bỏ vì lý do khác giữ cách báo cũ. */
export const goVoucherTuManKhach = (truoc, n, viCombo = []) => truoc.filter((ma) => !n.chon.includes(ma) && viCombo.includes(ma) && n.loi?.[ma]).map((ma) => [ma, n.loi[ma]]);
