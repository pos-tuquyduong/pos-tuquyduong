/**
 * KHOP-TIEN-1 — TRỌNG TÀI: tự tính tay số tiền / điểm / ví của một đơn theo SỔ QUYẾT ĐỊNH của chủ quán (QUYET_DINH_CHU_QUAN.md, số dòng ghi ở từng hàm
 * là của HEAD ed6177c). KHÔNG nạp gì trong server/ — bản tính độc lập có chủ đích (phiếu mục 2): lệch với máy chủ thì một trong hai sai, người đọc dòng
 * lệch tra sổ quyết định để biết bên nào.
 * BẢY LUẬT CHÉP TỪ CODE MÁY CHỦ (sổ QĐ không nói — trọng tài KHÔNG độc lập ở các chỗ này, máy chủ sai thì bộ kiểm không bắt; soát vòng 1 + 2):
 *   (1) Giờ vàng ở một dòng → tắt hạng CẢ đơn (QĐ 57-58 chỉ nói "không cộng thêm giảm hạng"; phần "cả đơn" lấy từ uuDai.js)
 *   (2) mã một món chọn ly giá cao nhất (itemScopeDiscount.js findEligibleItemForGroup)
 *   (3) đơn Giờ vàng 0 điểm (diemThat.js loaiDonTichDiem)
 *   (4) đợt không "+ Hạng", đợt và hạng BẰNG nhau → lấy đợt (giaLuatB; QĐ 488-493 chỉ nói "mức lợi hơn"; uuDai.js banGia "bằng → đợt")
 *   (5) mã KHÔNG dùng chung, mã và hạng BẰNG nhau → giữ hạng (chonMaHayHang; QĐ 95-96 chỉ nói "cách lợi hơn")
 *   (6) mã giảm KIỂU % trong Giờ vàng → chặn (QĐ 216 chỉ nói VOUCHER %; orders.js F2 chặn cả mã %)
 *   (7) App xét voucher MỀM: bỏ voucher % trong Giờ vàng, hai voucher % → giữ cái đầu, mã hỏng → bỏ mã (tinhDonMem; quầy chặn cả đơn)
 *   (8) COMBO-1c, thứ tự chặn ở quầy khi đơn có combo: mã % trong Giờ vàng → voucher % trong Giờ vàng → hai voucher % → luật combo (orders.js; chủ quán chỉ
 *       chốt "đơn có combo chỉ nhận mã / voucher tiền")
 * Lệch do một trong các luật này → đọc code máy chủ + hỏi chủ quán, đừng coi trọng tài là đúng.
 *
 * Mọi số là SỐ NGUYÊN ĐỒNG. Mỗi phép % làm tròn tới 1đ, nửa lên (Math.round) — chủ quán duyệt 22.12 (phiếu, Q2). Giảm hạng làm tròn theo DÒNG.
 *
 * Đầu vào một đơn (đã quy về số — người dựng đơn tra giá / % từ dữ liệu mẫu, không hỏi máy chủ):
 *   ct = { mien, toi_da, pt, tich_diem, cho_voucher } | vắng — đơn chương trình (CT-1c): dong mang topping lồng, xem moDongCt
 *   dong[i] = { gia (giá MỘT đơn vị theo cỡ), sl, loai: 'mon' | 'topping' | 'the' | 'nap' | 'gift', h (% hạng áp cho dòng, 0 = không),
 *               he_so (hệ số điểm lúc bán, 0 = tắt), gv: { pt } | { tru } | null, dot: { pt, cong_hang } | null }
 *   dòng combo (COMBO-1c) = { loai: 'combo', gia (giá combo), sl, h (% hạng RIÊNG của combo), tich_diem, cho_voucher,
 *               o: [{ le (giá lẻ món MẶC ĐỊNH của ô), chenh, he_so, topping: [{ gia, phan, h, he_so }] }] } — moDong mở ra từng món
 *   ma = { loai: 'percent' | 'fixed', gia_tri, tran, mot_mon: chỉ số dòng | null, dung_chung } | { sai: true } (mã không có thật) | null
 *   voucher_toi_da = số voucher tối đa một đơn (QĐ 216, Cài đặt) — vắng = 3
 *   vouchers = [{ loai, gia_tri, tran, ship, dong: [chỉ số dòng] | null }]
 *   giao = { phi, giam_aha } | null
 *   khach = { tk (có tài khoản), kha_dung, qua (quà chào mừng trong kha_dung), kha_dung_me }
 *   tra = { cach: 'tien_mat' | 'ck' | 'tai_khoan', tru_vi, tru_vi_me, khach_dua }
 *   diem = { per (bao nhiêu đồng = 1 điểm) | null }
 */

const pt = (so, phanTram) => Math.round(so * phanTram / 100);   // một phép %, nửa lên — Q2 (22.12)
const laMonThuong = (d) => d.loai === 'mon' || d.loai === 'topping';

/** Combo, chủ quán duyệt 26.12 (phiếu COMBO-1 mục 4a, câu Q3): giá combo chia cho từng ô theo tỉ lệ giá lẻ món MẶC ĐỊNH, bỏ phần lẻ dưới 1đ;
 *  số đồng còn thiếu dồn hết vào ô có giá lẻ cao nhất, bằng nhau → ô đứng trước. Σ phần = giá combo. Số nguyên lớn: không dính sai số dấu phẩy. */
function chiaCombo(gia, le) {
  const tong = le.reduce((s, x) => s + BigInt(x), 0n);
  const phan = le.map((x) => Number(BigInt(gia) * BigInt(x) / tong));
  let cao = 0;
  for (let i = 1; i < le.length; i++) if (le[i] > le[cao]) cao = i;
  phan[cao] = gia - phan.reduce((s, x, i) => (i === cao ? s : s + x), 0);
  return phan;
}

/** Dòng combo → từng món (Q3: phần chia + chênh của món ĐÃ CHỌN) và topping (giá thường, chốt 3). Q4: món nhận % riêng của combo, topping nhận % hạng thường.
 *  Q5: không dòng nào vào Giờ vàng / đợt. Q7: combo tắt điểm → món 0 điểm, topping vẫn theo hệ số của nó. `combo` = combo thứ mấy trong đơn. */
function moDong(dong) {
  let so = 0;
  return dong.flatMap((d) => {
    if (d.loai !== 'combo') return [d];
    so++;
    const phan = chiaCombo(d.gia, d.o.map((x) => x.le));
    const chung = { gv: null, dot: null, combo: so };
    return d.o.flatMap((x, k) => [{ gia: phan[k] + x.chenh, sl: d.sl, loai: 'mon', h: d.h, he_so: d.tich_diem ? x.he_so : 0, ...chung },
      ...(x.topping || []).map((t) => ({ gia: t.gia, sl: t.phan * d.sl, loai: 'topping', h: t.h, he_so: t.he_so, ...chung }))]);
  });
}

/** 4c (Q6): đơn có combo chỉ nhận mã / voucher TIỀN cho cả đơn, và chỉ khi MỌI combo bật "cho voucher". */
const comboNhan = (dsCombo, v) => dsCombo.every((c) => c.cho_voucher) && v.loai === 'fixed' && v.mot_mon == null && !v.dong;
function chanCombo(dsCombo, ma, vouchers, flash) {
  const pt100 = vouchers.filter((v) => v.loai === 'percent' && !v.ship);
  if (flash && ma && ma.loai === 'percent') return 'ma_phan_tram_trong_gio_vang';
  if (flash && pt100.length) return 'voucher_phan_tram_trong_gio_vang';
  if (pt100.length > 1) return 'hai_voucher_phan_tram';
  return [ma, ...vouchers].some((v) => v && !comboNhan(dsCombo, v)) ? 'combo_chi_voucher_tien' : null;
}

/** Tiền giảm hạng của một dòng. SUA-TIEN-1 Q4 (chủ quán chốt "từng ly", ghi trong phiếu SUA-TIEN-1): làm tròn trên MỘT ly rồi nhân số lượng — MỌI đơn (KHOP-TIEN-2b: trước
 *  đó đơn không combo còn tính theo dòng như quyết định cũ 22.12, sinh 228 dòng lệch giả). */
const giamHangDong = (gia, sl, h) => (h > 0 ? pt(gia, h) * sl : 0);

/** QĐ 57-58, 363, 485-487: giá Giờ vàng một đơn vị. { pt } → giá × (1 − pt%); { tru } ("giá còn lại") → cỡ Thường = giá còn lại, cỡ khác giữ
 *  chênh lệch (tru = giá Thường − giá còn lại). Không thấp hơn giá dòng / ≤ 0 → không có Giờ vàng. Topping chỉ giảm khi chính nó có mức. */
function giaGioVang(gia, muc) {
  if (!muc || !(gia > 0)) return null;
  const g = muc.pt > 0 ? gia - pt(gia, muc.pt) : muc.tru > 0 ? gia - muc.tru : null;
  return g != null && g > 0 && g < gia ? g : null;
}

/** QĐ 488-493, 508 (luật B): giá dòng sau đợt + hạng. Trả { nen (giá đơn vị sau đợt, hoặc giá gốc), dungDot, giamHang (theo DÒNG) }.
 *  Có tích "+ Hạng": hạng tính tiếp trên giá đợt. Không tích: lấy cách LỢI hơn (đợt HOẶC hạng); bằng nhau → đợt. */
function giaLuatB(gia, sl, h, dot) {
  const giam = (g) => giamHangDong(g, sl, h);
  const gd = dot && dot.pt > 0 ? gia - pt(gia, dot.pt) : null;
  if (gd == null) return { nen: gia, dungDot: false, giamHang: giam(gia) };
  if (h > 0 && !dot.cong_hang) {
    const chiHang = gia * sl - giam(gia);
    if (chiHang < gd * sl) return { nen: gia, dungDot: false, giamHang: giam(gia) };
    return { nen: gd, dungDot: true, giamHang: 0 };
  }
  return { nen: gd, dungDot: true, giamHang: giam(gd) };
}

/** QĐ 91-92, 133-135, 200-203 + 57-58: giá từng dòng. Đơn có Giờ vàng ở bất kỳ dòng nào → tắt hạng CẢ đơn (CHÉP TỪ CODE — QĐ 57-58 chỉ nói "Giờ vàng
 *  KHÔNG cộng thêm giảm hạng"). Dòng có đợt chỉ lấy Giờ vàng khi giá Giờ vàng thấp hơn hẳn giá luật B (QĐ 491 "Trùng Giờ vàng: giá thấp hơn").
 *  Dòng thẻ / nạp / gift / gói: đủ giá. */
function giaCacDong(dong) {
  const xet = (coHang) => dong.map((d) => {
    if (!laMonThuong(d)) return null;
    const g = giaGioVang(d.gia, d.gv);
    if (g == null) return null;
    if (!d.dot) return g;
    const b = giaLuatB(d.gia, d.sl, coHang ? d.h : 0, d.dot);
    return g * d.sl < b.nen * d.sl - b.giamHang ? g : null;
  });
  let gv = xet(true);
  const flash = gv.some((g) => g != null);
  if (flash) gv = xet(false);
  return dong.map((d, i) => {
    const goc = d.gia * d.sl;
    if (!laMonThuong(d)) return { goc, gv: null, dot: null, giamGv: 0, giamDot: 0, giamHang: 0, cuoi: goc, flash };
    if (gv[i] != null) return { goc, gv: gv[i], dot: null, giamGv: (d.gia - gv[i]) * d.sl, giamDot: 0, giamHang: 0, cuoi: gv[i] * d.sl, flash };
    const b = giaLuatB(d.gia, d.sl, flash ? 0 : d.h, d.dot);
    const giamDot = b.dungDot ? (d.gia - b.nen) * d.sl : 0;
    return { goc, gv: null, dot: b.dungDot ? b.nen : null, giamGv: 0, giamDot, giamHang: b.giamHang, cuoi: goc - giamDot - b.giamHang, flash };
  });
}

/** Mã một món: dòng LY (không topping) giá gốc một ly CAO NHẤT trong các dòng đủ điều kiện, bằng nhau lấy dòng đầu (CHÉP TỪ CODE —
 *  utils/itemScopeDiscount.js findEligibleItemForGroup; sổ QĐ không nói). `ds` = chỉ số dòng đủ điều kiện (một số = một dòng). */
function dongMotMon(ds, dong) {
  return [].concat(ds).filter((i) => dong[i].loai === 'mon').reduce((tot, i) => (tot == null || dong[i].gia > dong[tot].gia ? i : tot), null);
}

/** QĐ 95-96 + 239-240 + 363: mã giảm chung trên tiền MÓN THƯỜNG còn lại (sau Giờ vàng / đợt / hạng — QĐ 492 "Mã / voucher tính tiếp trên giá sau
 *  đợt"). Mã một món: trên giá MỘT ly đã giảm của dòng đó (QĐ 364 "giảm 1 món chỉ tính ly"). Trả số tiền mã giảm, ≤ phần còn lại. */
function tienMa(ma, dong, cacDong, coHang) {
  const cd = cacDong(coHang);
  const con = dong.reduce((s, d, i) => s + (laMonThuong(d) ? cd[i].cuoi : 0), 0);
  let g;
  if (ma.mot_mon != null) {
    const i = dongMotMon(ma.mot_mon, dong);
    const r = cd[i];
    const motLy = Math.round(r.cuoi / dong[i].sl);
    g = ma.loai === 'percent' ? pt(motLy, ma.gia_tri) : Math.min(ma.gia_tri, motLy);
  } else if (ma.loai === 'percent') {
    g = pt(con, ma.gia_tri);
    if (ma.tran > 0) g = Math.min(g, ma.tran);
  } else g = ma.gia_tri;
  return Math.max(0, Math.min(g, con));
}

/** QĐ 95 (26.10): mã và giá hạng — máy chọn cách LỢI hơn cho khách (dung_chung = cài đặt loại mã cho dùng chung → cả hai). Bằng nhau → giữ hạng. */
function chonMaHayHang(dong, ma) {
  const cacDong = (coHang) => giaCacDong(coHang ? dong : dong.map((d) => ({ ...d, h: 0 })));
  const coH = cacDong(true);
  const giamHang = coH.reduce((s, r) => s + r.giamHang, 0);
  if (!ma) return { coHang: true, cac: coH, giamMa: 0 };
  if (giamHang === 0) return { coHang: true, cac: coH, giamMa: tienMa(ma, dong, cacDong, true) };
  if (ma.dung_chung) return { coHang: true, cac: coH, giamMa: tienMa(ma, dong, cacDong, true) };
  const khongH = cacDong(false);
  const uuDaiChiMa = khongH.reduce((s, r) => s + r.giamDot, 0) + tienMa(ma, dong, cacDong, false);
  const uuDaiHang = coH.reduce((s, r) => s + r.giamDot + r.giamHang, 0);
  return uuDaiChiMa > uuDaiHang ? { coHang: false, cac: khongH, giamMa: uuDaiChiMa - khongH.reduce((s, r) => s + r.giamDot, 0) } : { coHang: true, cac: coH, giamMa: 0 };
}

/** QĐ 216-219, 302-303, 239: voucher. Tiền trước (theo thứ tự gửi) rồi % trên phần còn lại; tổng ≤ tiền món; voucher theo món chỉ trên phần CÒN LẠI
 *  của món đó (QĐ 302). Voucher ship: chỉ dòng phí giao, SAU mã Ahamove (QĐ 219-222). Trả { tung: [số giảm từng voucher], giamMon, giamShip }. */
function apVoucher(vouchers, conMon, conDong, phiSauAha) {
  const tung = vouchers.map(() => 0);
  const thuTu = vouchers.map((v, i) => i).filter((i) => !vouchers[i].ship)
    .sort((a, b) => (vouchers[a].loai === 'fixed' ? 0 : 1) - (vouchers[b].loai === 'fixed' ? 0 : 1));
  const cd = [...conDong];
  for (const i of thuTu) {
    const v = vouchers[i];
    const tren = Math.min(conMon, v.dong ? v.dong.reduce((s, d) => s + cd[d], 0) : conMon);
    let g = v.loai === 'fixed' ? v.gia_tri : pt(tren, v.gia_tri);
    if (v.loai === 'percent' && v.tran > 0) g = Math.min(g, v.tran);
    g = Math.max(0, Math.min(g, tren));
    tung[i] = g;
    conMon -= g;
    if (v.dong) { let t = g; for (const d of v.dong) { const b = Math.min(t, cd[d]); cd[d] -= b; t -= b; } }
  }
  let phi = phiSauAha;
  vouchers.forEach((v, i) => {
    if (!v.ship) return;
    let g = v.loai === 'fixed' ? v.gia_tri : pt(phiSauAha, v.gia_tri);
    if (v.loai === 'percent' && v.tran > 0) g = Math.min(g, v.tran);
    g = Math.max(0, Math.min(g, phi));
    tung[i] = g;
    phi -= g;
  });
  return { tung, giamMon: tung.reduce((s, g, i) => s + (vouchers[i].ship ? 0 : g), 0), giamShip: phiSauAha - phi };
}

/** QĐ 540-544 (LAM-TRON-1, 16.12): chỉ phần trả TIỀN MẶT; MỘT lần trên số cuối, tới 1.000đ. Có tài khoản: luôn lên, lẻ vào ví. Vãng lai: lẻ 1–500
 *  xuống, 501–999 lên → tiền thừa chờ mã bill. Đơn nạp / mua gift card không làm tròn. Trả { lamTron (±), tienLe: 'vao_vi' | 'cho' | null }. */
function lamTron(tienMat, coTk, khongTron = false) {
  const le = tienMat % 1000;
  if (khongTron || !(tienMat > 0) || le === 0) return { lamTron: 0, tienLe: null };
  if (coTk) return { lamTron: 1000 - le, tienLe: 'vao_vi' };
  return le <= 500 ? { lamTron: -le, tienLe: null } : { lamTron: 1000 - le, tienLe: 'cho' };
}

/** QĐ 131, 136-138, 241, 295-297: trừ tài khoản TRƯỚC rồi tiền mặt / QR; quà chào mừng trừ trước trong ví; đơn có thẻ / nạp / gift: CẢ đơn không trừ
 *  số dư. Trả { truVi, truViMe, quaDung, conLai }. */
function chiaTra(tong, khach, tra, coChiTienThat) {
  if (coChiTienThat || !khach) return { truVi: 0, truViMe: 0, quaDung: 0, conLai: tong };
  const truVi = tra.tru_vi ? Math.min(khach.kha_dung || 0, tong) : 0;
  const truViMe = tra.tru_vi_me ? Math.min(khach.kha_dung_me || 0, tong - truVi) : 0;
  return { truVi, truViMe, quaDung: Math.min(khach.qua || 0, truVi), conLai: tong - truVi - truViMe };
}

/** SUA-TIEN-1 C5 (chủ quán 23.12): điểm DỰ KIẾN ở giỏ / báo giá trừ sẵn quà chào mừng khách đang có (chưa biết khách trả cách nào). Khách trả tiền mặt không đụng ví
 *  thì điểm cộng thật NHIỀU hơn số hứa, không bao giờ ít hơn. */
const quaSeTru = (khach, tong) => (khach ? Math.min(khach.qua || 0, khach.kha_dung || 0, tong) : 0);

/** QĐ 92, 136, 204, 290, 543, 561-564: điểm = tiền khách trả THẬT (tiền mặt trước làm tròn + CK + tài khoản, KHÔNG phần quà, KHÔNG phí giao), phân
 *  theo giá dòng; dòng tắt điểm không tính, dòng × hệ số; làm tròn xuống MỘT lần cuối đơn. Đơn nạp / gift: 0. Đơn Giờ vàng: 0 (CHÉP TỪ CODE
 *  diemThat.js loaiDonTichDiem — sổ QĐ không nói). Tính bằng số nguyên lớn. */
function diemDon({ cac, dong, tong, phiKhach, quaDung, per, flash }) {
  if (!per || flash || dong.some((d) => d.loai === 'nap' || d.loai === 'gift')) return 0;
  const tienHang = tong - phiKhach;
  const tra = Math.max(0, tong - quaDung - phiKhach);
  const tongGia = cac.reduce((s, r) => s + r.cuoi, 0);
  if (!(tienHang > 0) || !(tongGia > 0)) return 0;
  const trongSo2 = cac.reduce((s, r, i) => s + BigInt(r.cuoi) * BigInt(Math.round(dong[i].he_so * 2)), 0n);
  return Number((BigInt(tra) * trongSo2) / (BigInt(tongGia) * 2n * BigInt(per)));
}

/** Số của phần combo trong đơn (cộng mọi combo, đã nhân số suất). dong_con = số dòng bill KHÔNG ghi tiền: mỗi món bên trong một dòng, thêm một dòng "không tích
 *  điểm" cho combo tắt điểm. */
const soCombo = (dsCombo, dong) => {
  const tong = (f) => dsCombo.reduce((s, c) => s + f(c) * c.sl, 0), chenh = (c) => c.o.reduce((s, x) => s + x.chenh, 0);
  return { combo_gia: tong((c) => c.gia + chenh(c)), combo_le: tong((c) => c.o.reduce((s, x) => s + x.le, 0)), combo_chenh: tong(chenh), combo_mon: tong((c) => c.o.length),
    combo_topping: dong.reduce((s, d) => s + (d.combo && d.loai === 'topping' ? d.gia * d.sl : 0), 0), dong_con: dsCombo.reduce((s, c) => s + c.o.length + (c.tich_diem ? 0 : 1), 0) };
};

/** CT-1c — đơn chương trình đặc biệt, tính theo sổ quyết định 149 · 567–569 và phiếu CT-1b / CT-1c (Q1, Q2, 24.12), KHÔNG chép uuDai.js:
 *  · N ly đầu giỏ = phần miễn. Một ly miễn: giá ly + topping của ly gộp chung, quán chịu tới `toi_da`, khách trả phần VƯỢT (toi_da null = chịu hết). Phần chịu trả ly trước,
 *    còn lại mới tới topping theo thứ tự; một topping nhiều phần thì chia đều, lẻ dưới 1đ bỏ cho khách. Topping tự tắt chương trình: luôn giá thường, không ăn vào phần chịu.
 *  · Ly sau đó và topping của nó: bớt pt % từng ly. Món tắt chương trình: ly giá thường (topping của nó cũng giá thường).
 *  · Ly miễn đầu phải có giá niêm yết cỡ THƯỜNG ≤ toi_da và không tắt chương trình (Q2). Không Giờ vàng, không đợt. Hạng: chỉ % riêng của chương trình, trên giá sau chương trình.
 *  dong[i] = { gia, gia_thuong, sl, h, he_so, tat, topping: [{ gia, phan, he_so, tat }] }. Trả từng dòng đã mở: { goc, cuoi, giamCt, giamHang, phan, … } hoặc { chan }. */
function moDongCt(dong, ct) {
  const ra = [];
  let conMien = ct.mien;
  const day = (gia, sl, sau, phan, h, he_so, loai) => {
    const hang = h > 0 ? pt(sau, h) : 0;
    ra.push({ gia, sl, loai, he_so, phan, ct: sau, giamCt: (gia - sau) * sl, giamHang: hang * sl, goc: gia * sl, cuoi: (sau - hang) * sl });
  };
  for (const d of dong) {
    let sl = d.sl;
    while (sl > 0) {
      const mien = conMien > 0;
      if (mien && (d.tat || !(d.gia > 0) || (ct.toi_da != null && d.gia_thuong > ct.toi_da))) return { chan: 'ct_mon_dau' };
      const n = mien ? 1 : sl;
      sl -= n;
      if (mien) conMien--;
      const phan = mien ? 'mien' : d.tat ? 'thuong' : 'giam';
      let quanChiu = ct.toi_da == null ? Infinity : ct.toi_da;
      const chiu = (tien) => { const x = Math.min(quanChiu, tien); quanChiu -= x; return tien - x; };
      const bot = (g) => g - pt(g, ct.pt);
      day(d.gia, n, phan === 'mien' ? chiu(d.gia) : phan === 'giam' ? bot(d.gia) : d.gia, phan, d.h, d.he_so, 'mon');
      for (const t of d.topping || []) {
        const p = t.tat ? 'thuong' : phan;
        day(t.gia, t.phan * n, p === 'mien' ? Math.floor(chiu(t.gia * t.phan) / t.phan) : p === 'giam' ? bot(t.gia) : t.gia, p, d.h, t.he_so, 'topping');
      }
    }
  }
  return { dong: ra };
}
function tinhDonCt(don) {
  const { ct, ma = null, vouchers = [], khach = null, tra = { cach: 'tien_mat' }, diem = {} } = don;
  if ((ma || vouchers.length) && !ct.cho_voucher) return { chan: 'ct_mot_uu_dai' };
  const mo = moDongCt(don.dong, ct);
  if (mo.chan) return mo;
  if ([ma, ...vouchers].some((v) => v && v.loai === 'percent')) return { chan: 'ct_khong_voucher_pt' };
  const cac = mo.dong, tong_ = (f) => cac.reduce((s, r) => s + f(r), 0);
  const tamTinh = tong_((r) => r.goc), giamHang = tong_((r) => r.giamHang), con = tong_((r) => r.cuoi);
  const giamMa = ma ? Math.min(ma.gia_tri, con) : 0;
  const v = apVoucher(vouchers, con - giamMa, cac.map((r) => r.cuoi), 0);
  const tong = con - giamMa - v.giamMon;
  const c = chiaTra(tong, khach, tra, false);
  const lt = tra.cach === 'tien_mat' ? lamTron(c.conLai, !!(khach && khach.tk)) : { lamTron: 0, tienLe: null };
  const tienMatThu = tra.cach === 'tien_mat' ? c.conLai + lt.lamTron : 0;
  const phan = (p) => tong_((r) => (r.phan === p ? r.giamCt : 0));
  return {
    tam_tinh: tamTinh, giam_gv: 0, giam_dot: 0, giam_hang: giamHang, giam_ma: giamMa, giam_voucher: v.giamMon, giam_ship: 0, giam_aha: 0, voucher_tung: v.tung, phi_khach: 0, tong,
    flash: false, co_hang: giamHang > 0, tru_vi: c.truVi, tru_vi_me: c.truViMe, qua_dung: c.quaDung, con_lai: c.conLai, lam_tron: lt.lamTron, tien_le: lt.tienLe,
    tien_mat_thu: tienMatThu, chuyen_khoan: tra.cach === 'tien_mat' ? 0 : c.conLai, tra_lai: tra.cach === 'tien_mat' && tra.khach_dua != null && c.conLai > 0 ? tra.khach_dua - tienMatThu : 0,
    diem: ct.tich_diem ? diemDon({ cac, dong: cac, tong, phiKhach: 0, quaDung: c.quaDung, per: diem.per, flash: false }) : 0,
    diem_du_kien: ct.tich_diem ? diemDon({ cac, dong: cac, tong, phiKhach: 0, quaDung: quaSeTru(khach, tong), per: diem.per, flash: false }) : 0,
    dong: cac.map((r) => ({ goc: r.goc, gv: null, dot: null, giam_hang: r.giamHang, cuoi: r.cuoi, ct: r.ct, phan: r.phan })),
    giam_ct: phan('mien') + phan('giam'), ct_mien: phan('mien'), ct_giam: phan('giam'), ct_khong_diem: !ct.tich_diem,
  };
}

/** Cả đơn. Trả mọi số mà các nơi hiện phải khớp, hoặc { chan: '<lý do>' } khi luật CHẶN đơn (vd voucher % trong Giờ vàng). */
function tinhDon(don) {
  if (don.ct) return tinhDonCt(don);   // CT-1c
  const { vouchers = [], giao = null, khach = null, tra = { cach: 'tien_mat' }, diem = {} } = don;
  const ma = don.ma && !don.ma.sai ? don.ma : null;   // KHOP-TIEN-2b: mã không có thật → bán như không mã (POST /orders bỏ mã, tinh-thu báo lỗi cho giỏ — D3 thu_P26c)
  if (vouchers.length > (don.voucher_toi_da ?? 3)) return { chan: 'qua_so_voucher' };   // QĐ 216
  const dsCombo = don.dong.filter((d) => d.loai === 'combo');
  const dong = moDong(don.dong);
  if (dsCombo.length) {
    const chan = chanCombo(dsCombo, ma, vouchers, giaCacDong(dong).some((r) => r.flash));
    if (chan) return { chan };
  }
  const tamTinh = dong.reduce((s, d) => s + d.gia * d.sl, 0);
  if (ma && ma.mot_mon != null && dongMotMon(ma.mot_mon, dong) == null) return { chan: 'ma_khong_co_mon' };   // quầy: 400 MA_KHONG_CO_MON
  const chon = chonMaHayHang(dong, ma);
  const cac = chon.cac;
  const flash = cac.some((r) => r.flash);
  if (flash && ma && ma.loai === 'percent') return { chan: 'ma_phan_tram_trong_gio_vang' };   // CHÉP TỪ CODE (6): QĐ 216 chỉ nói voucher %, orders.js F2 chặn cả mã %
  if (flash && vouchers.some((v) => v.loai === 'percent' && !v.ship)) return { chan: 'voucher_phan_tram_trong_gio_vang' };
  if (vouchers.filter((v) => v.loai === 'percent' && !v.ship).length > 1) return { chan: 'hai_voucher_phan_tram' };   // QĐ 218: một voucher % mỗi đơn
  const coChiTienThat = dong.some((d) => d.loai === 'the' || d.loai === 'nap' || d.loai === 'gift');
  if (coChiTienThat && (tra.tru_vi || tra.tru_vi_me)) return { chan: 'don_chi_tien_that' };
  const sum = (k) => cac.reduce((s, r) => s + r[k], 0);
  const giamGv = sum('giamGv'), giamDot = sum('giamDot'), giamHang = sum('giamHang');
  const conMon = Math.max(0, dong.reduce((s, d, i) => s + (laMonThuong(d) ? cac[i].cuoi : 0), 0) - chon.giamMa);
  const phiGoc = giao ? giao.phi : 0;
  const giamAha = giao ? Math.min(giao.giam_aha || 0, phiGoc) : 0;
  const v = apVoucher(vouchers, conMon, cac.map((r, i) => (laMonThuong(dong[i]) ? r.cuoi : 0)), phiGoc - giamAha);
  const phiKhach = phiGoc - giamAha - v.giamShip;
  const tong = Math.max(0, tamTinh - giamGv - giamDot - giamHang - chon.giamMa - v.giamMon + phiKhach);
  const c = chiaTra(tong, khach, tra, coChiTienThat);
  const khongTron = dong.some((d) => d.loai === 'nap' || d.loai === 'gift');
  const lt = tra.cach === 'tien_mat' ? lamTron(c.conLai, !!(khach && khach.tk), khongTron) : { lamTron: 0, tienLe: null };
  const tienMatThu = tra.cach === 'tien_mat' ? c.conLai + lt.lamTron : 0;
  const traLai = tra.cach === 'tien_mat' && tra.khach_dua != null && c.conLai > 0 ? tra.khach_dua - tienMatThu : 0;   // tài khoản đã trả đủ thì không ai cầm tiền khách (KHOP-TIEN-2b)
  return {
    tam_tinh: tamTinh, giam_gv: giamGv, giam_dot: giamDot, giam_hang: giamHang, giam_ma: chon.giamMa, giam_voucher: v.giamMon, giam_ship: v.giamShip,
    giam_aha: giamAha, voucher_tung: v.tung, phi_khach: phiKhach, tong, flash, co_hang: chon.coHang,
    tru_vi: c.truVi, tru_vi_me: c.truViMe, qua_dung: c.quaDung, con_lai: c.conLai,
    lam_tron: lt.lamTron, tien_le: lt.tienLe, tien_mat_thu: tienMatThu, chuyen_khoan: tra.cach === 'tien_mat' ? 0 : c.conLai, tra_lai: traLai,
    diem: diemDon({ cac, dong, tong, phiKhach, quaDung: c.quaDung, per: diem.per, flash }),
    diem_du_kien: diemDon({ cac, dong, tong, phiKhach, quaDung: coChiTienThat ? 0 : quaSeTru(khach, tong), per: diem.per, flash }),
    dong: cac.map((r, i) => ({ goc: r.goc, gv: r.gv, dot: r.dot, giam_hang: r.giamHang, cuoi: r.cuoi, ...(dong[i].combo ? { combo: dong[i].combo } : {}) })),
    ...(dsCombo.length ? soCombo(dsCombo, dong) : {}),
  };
}

/** App (báo giá + đặt) xét voucher MỀM: voucher luật chặn bị bỏ ra, đơn vẫn đặt với phần còn lại (quầy: chặn cả đơn). Bỏ % trong Giờ vàng; hai voucher %
 *  → giữ cái đầu; mã giảm không áp được thì bỏ mã. LẶP tới khi hết chặn — các luật mềm XẾP CHỒNG (Giờ vàng + mã % + voucher % → bỏ cả hai; soát vòng 3,
 *  tầng đầy đủ S307). Trả kết quả tinhDon của đơn sau khi bỏ. */
function boMem(d, chan) {
  if (chan === 'qua_so_voucher') return { ...d, vouchers: d.vouchers.slice(0, d.voucher_toi_da ?? 3) };   // App: nhận N cái đầu theo thứ tự khách chọn
  if (['ma_khong_co_mon', 'ma_phan_tram_trong_gio_vang'].includes(chan)) return { ...d, ma: null };   // mã hỏng: báo ma_giam_loi, đặt không mã
  if (chan === 'voucher_phan_tram_trong_gio_vang') return { ...d, vouchers: d.vouchers.filter((v) => v.ship || v.loai !== 'percent') };
  if (chan === 'hai_voucher_phan_tram') {
    const dau = d.vouchers.findIndex((v) => !v.ship && v.loai === 'percent');
    return { ...d, vouchers: d.vouchers.filter((v, i) => v.ship || v.loai !== 'percent' || i === dau) };
  }
  if (chan === 'combo_chi_voucher_tien') {   // 4c: tự gỡ đúng mã / voucher combo không nhận, vẫn tính tổng đúng
    const dsCombo = d.dong.filter((x) => x.loai === 'combo'), nhan = (v) => comboNhan(dsCombo, v);
    return { ...d, ma: d.ma && nhan(d.ma) ? d.ma : null, vouchers: d.vouchers.filter(nhan) };
  }
  return null;   // luật chặn cứng (đơn chỉ tiền thật) — App cũng chặn
}
function tinhDonMem(don) {
  let d = don;
  let kq = tinhDon(d);
  while (kq.chan && (d = boMem(d, kq.chan))) kq = tinhDon(d);   // mỗi vòng bỏ hẳn một phần → tối đa 3 vòng
  return kq;
}

/** QĐ 545-546: điểm khi nhập mã bill = điểm đơn × hệ số đơn đầu (hệ số 1 = không nhân); tiền thừa chờ (nếu có) vào ví. Làm tròn xuống. */
const diemMaBill = (diemDonGoc, heSo = 1) => Math.floor(diemDonGoc * Math.round(heSo * 2) / 2);

/** QĐ 548-551 (HOAN-TIEN-2): điểm thu lại theo TỈ LỆ tiền hoàn / tiền tính điểm, làm tròn LÊN, không quá điểm đang có (không âm). */
function diemThuKhiHoan(diemDaCong, tienHoan, tienTinhDiem, diemDangCo) {
  if (!(tienTinhDiem > 0) || !(tienHoan > 0)) return 0;
  const tru = Math.min(diemDaCong, Math.ceil(diemDaCong * tienHoan / tienTinhDiem));
  return Math.min(tru, Math.max(0, diemDangCo));
}

/** QĐ 169-172, 544, 548: tiền trả lại khi HUỶ. Khách có tài khoản: TOÀN BỘ đã trả (ví + tiền mặt thật + CK) vào tài khoản; phần lẻ đã vào ví để
 *  nguyên (không tính vào tiền trả lại); vãng lai: tiền mặt đúng số đã thu. Trả { vaoTk, tienMat }. */
function tienHuy({ truVi, truViMe, tienMatThu, lamTron: lt, tienLe, chuyenKhoan, coTk }) {
  const thatTra = tienMatThu - (tienLe === 'vao_vi' ? lt : 0) + chuyenKhoan;
  return coTk ? { vaoTk: truVi + truViMe + thatTra, tienMat: 0 } : { vaoTk: 0, tienMat: thatTra };
}

module.exports = { pt, chiaCombo, moDong, giaGioVang, giaLuatB, giaCacDong, chonMaHayHang, apVoucher, lamTron, chiaTra, diemDon, moDongCt, tinhDon, tinhDonMem, diemMaBill, diemThuKhiHoan, tienHuy };
