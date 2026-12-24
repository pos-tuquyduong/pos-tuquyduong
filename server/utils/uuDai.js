/**
 * UUDAI-1 — MỘT hàm quyết giảm hạng + giảm mã của một đơn (chủ quán chốt 26.10, DAC_TA_BAN_HANG_2410 mục 1.5–1.6).
 * Hàm thuần: không đọc DB, không đọc giờ. Tạo đơn, tinh-thu, phiên payOS đều đi qua taoDon (orders.js) → gọi đúng hàm này.
 * - Dùng chung: hạng tính trước, mã tính trên phần CÒN LẠI sau hạng (mã 1 món: trên giá đơn vị đã giảm hạng của món đó).
 * - Không dùng chung: tính hai cách (chỉ hạng / chỉ mã), lấy tổng THẤP hơn; bằng nhau → giữ hạng.
 */
const { computeItemDiscountAmount } = require('./itemScopeDiscount');

const inTien = (n) => `${Math.round(n).toLocaleString('vi-VN')}đ`;

/** SUA-TIEN-1 C1 (chủ quán 23.12) — tiền giảm `pt` % của MỘT đơn vị giá `gia`: làm tròn SỐ GIẢM nửa lên tới 1đ (giá dương → Math.round), rồi người gọi
 *  lấy giá trừ đi — KHÔNG làm tròn giá sau giảm. MỘT hàm cho mọi phép %: hạng (theo từng ly), đợt, Giờ vàng (giaHang.js giaGioVang), mã %, voucher %. */
const giamPhanTram = (gia, pt) => Math.round(gia * pt / 100);

/**
 * @param {object} p
 * @param {Array<{unit_price:number, quantity:number, ti_le_hang:number}>} p.dong  ti_le_hang đã kẹp 0–90; 0 = món không giảm hạng
 * @param {null|{loai:'percent'|'fixed', gia_tri:number, tran:number, mot_mon:number|null}} p.ma  mot_mon = chỉ số dòng được giảm 1 món
 * @param {boolean} p.dungChung  cài đặt của loại mã (quà đổi điểm: người gọi truyền true)
 * @param {number} [p.truTruoc]  giảm Flash đã trừ trước
 * VOUCHER-2 (chủ quán 08–12.11): dong[].khong_giam = dòng thẻ hạng / gói / nạp — mã và voucher KHÔNG tính trên dòng đó (luật 10.11);
 *   dong[].flash = giá Flash một đơn vị (nếu có). Voucher (luôn dùng chung với giá hạng, như quà đổi điểm trước đây) tính SAU mã chung:
 *   voucher TIỀN theo thứ tự gửi → MỘT voucher % trên phần còn lại; voucher có `dong` (chỉ số dòng — nhóm / món chọn) tính trên tiền CÒN LẠI của các dòng đó sau voucher theo món trước (Q24);
 *   mỗi khoản ≤ phần món còn lại → tổng giảm ≤ tiền món thường. Voucher ship chỉ giảm phí giao, cộng dồn ≤ phiGiao.
 * @param {Array<{loai:'percent'|'fixed', gia_tri:number, tran:number, ship:boolean, dong:number[]|null}>} [p.vouchers]
 * @param {number} [p.phiGiao]
 * @returns {{ giam_hang:number, gia_hang:Array<number|null>, giam_ma:number, cach:'ca_hai'|'hang'|'ma'|'khong', loi_hon:number, cau_ghi:string,
 *   giam_voucher:number[], co_so:number[], giam_ship:number }}  giam_voucher[i] = tiền voucher thứ i giảm (cùng thứ tự `vouchers`); co_so: xem tinhVoucher
 */
function tinhUuDai({ dong, ma, dungChung, truTruoc = 0, tenHang = '', tenMa = '', vouchers = [], phiGiao = 0 }) {
  const tamTinh = dong.reduce((s, d) => s + (d.khong_giam ? 0 : d.unit_price * d.quantity), 0);
  // GIAM-DOT-1 (luật B): hai bản giá dòng — H (có hạng) và K (không hạng) — mỗi bản { gia[i] giá cuối | null, dot[i] giá đợt | null, giamDot, giamHang }.
  const H = banGia(dong, true), K = banGia(dong, false);
  const giamHang = H.giamHang;

  const tinhMa = (coHang) => {
    const B = coHang ? H : K;
    const conLai = Math.max(0, tamTinh - truTruoc - B.giamDot - (coHang ? giamHang : 0));
    let g;
    if (ma.mot_mon != null) {
      const gia = B.gia[ma.mot_mon] ?? dong[ma.mot_mon].unit_price;
      g = computeItemDiscountAmount(ma.loai, ma.gia_tri, gia);
    } else if (ma.loai === 'percent') {
      g = giamPhanTram(conLai, ma.gia_tri);
      if (ma.tran > 0) g = Math.min(g, ma.tran);
    } else {
      g = Math.max(0, Number(ma.gia_tri) || 0);
    }
    return Math.min(g, conLai);
  };

  let cach, loiHon = 0;
  if (!ma) cach = giamHang > 0 ? 'hang' : 'khong';
  else if (giamHang === 0) cach = 'ma';
  else if (dungChung) cach = 'ca_hai';
  else {
    const chiMa = K.giamDot + tinhMa(false), coHang = H.giamDot + giamHang;   // Q4: so trọn ưu đãi hai cách (đợt tính ở cả hai)
    loiHon = Math.abs(chiMa - coHang);
    cach = chiMa > coHang ? 'ma' : 'hang';
  }
  const B = cach === 'hang' || cach === 'ca_hai' ? H : K;
  const giam_hang = B === H ? giamHang : 0;
  const giam_ma = cach === 'ma' || cach === 'ca_hai' ? tinhMa(cach === 'ca_hai') : 0;

  let cau_ghi = '';
  if (cach === 'ca_hai') cau_ghi = `Giá hạng ${tenHang} và mã ${tenMa} dùng chung`;
  else if (ma && giamHang > 0 && cach === 'ma') {
    cau_ghi = `Dùng mã ${tenMa} (giảm ${inTien(giam_ma)}) thay giá hạng ${tenHang} — lợi hơn ${inTien(loiHon)}`;
  } else if (ma && cach === 'hang') {
    cau_ghi = `Dùng giá hạng ${tenHang} (giảm ${inTien(giamHang)}), không dùng mã ${tenMa} — lợi hơn ${inTien(loiHon)}`;
  }
  const { giam_voucher, co_so, giam_ship } = tinhVoucher(dong, vouchers, Math.max(0, tamTinh - truTruoc - B.giamDot - giam_hang - giam_ma), phiGiao,
    (i) => (dong[i].flash ?? B.gia[i] ?? dong[i].unit_price) * dong[i].quantity);
  return { giam_hang, gia_hang: B.gia, giam_dot: B.giamDot, gia_dot: B.dot, giam_ma, cach, loi_hon: loiHon, cau_ghi, giam_voucher, co_so, giam_ship };
}

/**
 * GIAM-DOT-1 — giá từng dòng theo luật B (chủ quán chốt). dong[i].dot_pt = % đợt (1–90) hoặc trống; dong[i].cong_hang = ô "+ Hạng thẻ".
 * Dòng khong_giam (thẻ / gói / nạp) hoặc giá 0 (lấy từ gói) → không đợt.
 * coHang = false: dòng có đợt → giá đợt; không hạng.
 * coHang = true:  tích → hạng tính trên giá đợt; không tích → giá THẤP hơn giữa đợt và hạng (bằng → đợt); không đợt → hạng như cũ.
 * Đơn không dòng nào có đợt → y hệt trước GIAM-DOT-1 (gia = giá hạng hoặc null).
 */
function banGia(dong, coHang) {
  const gia = [], dot = [];
  let giamDot = 0, giamHang = 0;
  dong.forEach((d, i) => {
    const g = d.unit_price, q = d.quantity, h = coHang ? d.ti_le_hang : 0;
    const gd = d.dot_pt > 0 && !d.khong_giam && g > 0 ? g - giamPhanTram(g, d.dot_pt) : null;   // C1: làm tròn số giảm
    // SUA-TIEN-1 Q4 (chủ quán 23.12): giảm hạng THEO TỪNG LY — giá ly = nền − giảm một ly (số nguyên), tiền dòng = giá ly × SL, nên
    // tier_unit_price × SL = phần hạng của tổng đơn đúng từng đồng (bill, điểm, hoàn, App đọc cùng số).
    const giamLy = (nen) => giamPhanTram(nen, h);
    let dungDot = gd != null, nen = g;
    if (dungDot && h > 0 && !d.cong_hang) dungDot = !(g - giamLy(g) < gd);   // không tích: hạng thắng khi THẤP hơn hẳn
    if (dungDot) { nen = gd; giamDot += (g - gd) * q; }
    const coH = h > 0 && (!dungDot || d.cong_hang);
    if (coH) giamHang += giamLy(nen) * q;
    dot[i] = dungDot ? gd : null;
    gia[i] = coH ? nen - giamLy(nen) : dot[i];
  });
  return { gia, dot, giamDot, giamHang };
}

/**
 * Phần voucher của tinhUuDai (thứ tự: tiền → % → ship). con = tiền món thường còn lại sau Flash / hạng / mã; giaDong(i) = tiền dòng i sau Flash / hạng.
 * co_so[i] lúc tới lượt voucher i (VOUCHER-3, để người gọi chọn câu cho voucher 0đ): theo món = tiền CÁC MÓN của nó còn lại (0 → VOUCHER_HET_MON); cả đơn = phần
 * đơn còn lại; ship không ghi (loiVoucher0d không đọc). Số giảm tính trên min(phần đơn còn, co_so).
 */
function tinhVoucher(dong, vouchers, con, phiGiao, giaDong) {
  const giam_voucher = vouchers.map(() => 0);
  const co_so = vouchers.map(() => 0);
  // Q24 (chủ quán 14.11): conDong[i] = tiền dòng i CÒN LẠI sau các voucher theo món đã áp — voucher theo món sau chỉ giảm trên phần này.
  // Voucher cả đơn chỉ trừ `con`, không đụng conDong (giữ như trước Q24).
  const conDong = dong.map((d, i) => (d.khong_giam ? 0 : giaDong(i)));
  // VOUCHER-3 (5): thứ tự TÍNH (tiền rồi %, giữ thứ tự gửi trong mỗi loại); voucher theo món trừ TRƯỚC ở dòng ít voucher theo món SAU nó phủ nhất
  // (cùng số → theo danh sách voucher phủ) — kết quả không phụ thuộc thứ tự món trong giỏ.
  const thuTu = vouchers.map((v, i) => i).filter((i) => !vouchers[i].ship).sort((a, b) => (vouchers[a].loai === 'fixed' ? 0 : 1) - (vouchers[b].loai === 'fixed' ? 0 : 1));
  thuTu.forEach((i, k) => {
    const v = vouchers[i];
    co_so[i] = v.dong ? v.dong.reduce((s, d) => s + conDong[d], 0) : con;
    const tren = Math.min(con, co_so[i]);
    let g = v.loai === 'fixed' ? Math.max(0, Number(v.gia_tri) || 0) : giamPhanTram(tren, v.gia_tri);
    if (v.loai === 'percent' && v.tran > 0) g = Math.min(g, v.tran);
    g = Math.min(g, tren);
    giam_voucher[i] = g;
    con -= g;
    if (!v.dong) return;
    const sau = thuTu.slice(k + 1).filter((j) => vouchers[j].dong);
    const phu = (d) => sau.filter((j) => vouchers[j].dong.includes(d)).join(',');
    const soPhu = (d) => (phu(d) ? phu(d).split(',').length : 0);
    let tru = g;
    for (const j of [...v.dong].sort((a, b) => soPhu(a) - soPhu(b) || (phu(a) < phu(b) ? -1 : phu(a) > phu(b) ? 1 : 0))) {
      const t = Math.min(tru, conDong[j]); conDong[j] -= t; tru -= t;
    }
  });
  let phi = Math.max(0, Number(phiGiao) || 0);
  vouchers.forEach((v, i) => {
    if (!v.ship) return;
    let g = v.loai === 'fixed' ? Math.max(0, Number(v.gia_tri) || 0) : giamPhanTram(phiGiao, v.gia_tri);
    if (v.loai === 'percent' && v.tran > 0) g = Math.min(g, v.tran);
    g = Math.min(g, phi);
    giam_voucher[i] = g;
    phi -= g;
  });
  return { giam_voucher, co_so, giam_ship: Math.max(0, Number(phiGiao) || 0) - phi };
}

/**
 * CT-1b — giá từng dòng của đơn chương trình (hàm thuần). dong[i] = { unit_price, quantity, cha (chỉ số dòng ly | null), ten, mon_id, nhom, gia_goc (giá cỡ Thường),
 * la_topping, khong_vao_ct }; ct = bản chụp (chuongTrinh.chupCt). Máy chủ đã tách dòng để N đơn vị đầu mỗi dòng số lượng 1.
 * - N dòng ly đầu = phần MIỄN: phải hợp lệ (không tắt chương trình, có giá, cỡ Thường ≤ giá tối đa, thuộc nhóm / món được miễn — cả hai rỗng = mọi món không
 *   phải topping), không thì { loi } CT_MON_DAU_KHONG_HOP_LE. Q1 (chủ quán 22.12): ly + topping của ly tính CHUNG trong giá tối đa — ly trả max(0, giá − tối đa),
 *   phần tối đa còn lại phủ tiếp các dòng topping theo thứ tự; dòng topping nhiều phần chia đều, phần lẻ đồng làm tròn XUỐNG (không thu quá). Tối đa trống = miễn hết.
 * - Dòng ly sau phần miễn (+ topping của nó): giảm pt % — giá = g − giamPhanTram(g, pt) (làm tròn số giảm, SUA-TIEN-1 C1); món bật "không vào chương trình" giữ giá thường.
 *   Topping theo ly của nó, TRỪ topping tự bật công tắc → luôn giá thường, kể cả trên ly miễn / giảm (chủ quán 24.12, câu hỏi lần 3 câu 1 = a).
 * → { gia[], phan[] ('mien' | 'giam' | 'thuong'), tien_mien, tien_giam } | { loi: { error, code } }
 */
function tinhChuongTrinh(dong, ct) {
  const gia = [], phan = [], phu = new Map();
  const toiDa = ct.mien_gia_toi_da == null ? Infinity : ct.mien_gia_toi_da;
  const giam = (g) => g - giamPhanTram(g, ct.giam_pt);   // SUA-TIEN-1 C1 (chủ quán 23.12): MỘT hàm % — làm tròn SỐ GIẢM nửa lên (chat ghép CT-1b, 25.12)
  const coDs = ct.mien_nhom.length > 0 || ct.mien_mon.length > 0;
  const hopLe = (d) => !d.khong_vao_ct && d.unit_price > 0 && d.gia_goc <= toiDa
    && (coDs ? ct.mien_nhom.includes(d.nhom) || ct.mien_mon.includes(Number(d.mon_id)) : !d.la_topping);
  let conMien = ct.mien_so_mon;
  for (let i = 0; i < dong.length; i++) {
    const d = dong[i];
    if (d.cha != null) {
      phan[i] = d.khong_vao_ct ? 'thuong' : phan[d.cha];   // chủ quán 24.12: topping tự bật công tắc → giá thường, không ăn phần tối đa của ly
      if (phan[i] === 'mien') {
        const tong = d.unit_price * d.quantity, con = phu.get(d.cha), tru = Math.min(con, tong);
        phu.set(d.cha, con - tru);
        gia[i] = Math.floor((tong - tru) / d.quantity);
      } else gia[i] = phan[i] === 'giam' ? giam(d.unit_price) : d.unit_price;
      continue;
    }
    if (conMien > 0) {
      if (!hopLe(d)) {
        return { loi: { error: `Món đầu phải là món của ${ct.ten_nguoi || 'người được miễn'}: ${d.ten} không áp dụng chương trình — đưa món hợp lệ lên đầu`,
          code: 'CT_MON_DAU_KHONG_HOP_LE', mon: d.ten } };
      }
      conMien--;
      phan[i] = 'mien';
      gia[i] = Math.max(0, d.unit_price - toiDa);
      phu.set(i, Math.max(0, toiDa - d.unit_price));
    } else if (d.khong_vao_ct) {
      phan[i] = 'thuong';
      gia[i] = d.unit_price;
    } else {
      phan[i] = 'giam';
      gia[i] = giam(d.unit_price);
    }
  }
  const tong = (p) => dong.reduce((s, d, i) => s + (phan[i] === p ? (d.unit_price - gia[i]) * d.quantity : 0), 0);
  return { gia, phan, tien_mien: tong('mien'), tien_giam: tong('giam') };
}

module.exports = { tinhUuDai, giamPhanTram, tinhChuongTrinh };
