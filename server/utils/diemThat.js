const { tienDong } = require('./giaHang');   // SUA-TIEN-1: tiền một dòng — MỘT hàm cho điểm, hoàn, đền
/**
 * Điểm thưởng tính trên tiền khách trả cho đơn: tiền mặt + chuyển khoản + trừ tài khoản (tài khoản khách / tài khoản mẹ — CẢ hai ngăn tiền nạp
 * và thưởng nạp), KHÔNG tính phí giao. NAP-1 (chủ quán 01.11) đổi luật DIEM-THAT-1 24.10: phần trả bằng tài khoản nay CÓ điểm như tiền mặt
 * (lúc nạp KHÔNG tích — đơn nạp không cộng điểm ở orders.js, không phát mã bill).
 * Trần total: phép kiểm tổng của POST /orders cho lệch ±1đ, tiền mặt máy khách gửi thừa 1đ không được thêm điểm (chủ quán chốt 25.10 giữ trần
 * trong hàm chung — cả pay-debt, /nhan-diem). Thiếu `total` → trần 0 → 0 điểm (thà thiếu điểm hơn cộng sai).
 * MỘT hàm cho mọi chỗ cộng điểm: POST /orders, pay-debt (orders.js) và /nhan-diem (signup-codes.js).
 * `dong` là một dòng pos_orders (hoặc cùng các trường dưới); số nguyên đồng, không âm.
 */

const tienTraDon = (dong) => {
  // VI-QUA-1 (B5): phần trả bằng QUÀ CHÀO MỪNG (qua_amount — ví khách + ví mẹ) không phải tiền khách trả → không tính điểm. Đơn cũ: 0.
  const tra = (Number(dong.cash_amount) || 0) + (Number(dong.transfer_amount) || 0)
    + (Number(dong.balance_amount) || 0) + (Number(dong.parent_balance_amount) || 0) - (Number(dong.qua_amount) || 0);
  return Math.max(0, Math.round(Math.min(tra, Number(dong.total) || 0) - (Number(dong.shipping_fee) || 0)));
};

/** Dòng thẻ hạng có product_id = ID_THE_TU − id hạng (orders.js, membership_buy); dòng gói trả trước = −id gói, nằm giữa ID_THE_TU và 0. */
const ID_THE_TU = -1000000;

/** DIEM-MON-1: dòng đơn / món / gói / hạng có tích điểm không — cờ `tich_diem` 0 = tắt; thiếu / NULL (dữ liệu cũ) = bật. MỘT vị từ cho lúc bán và lúc trừ. */
const batDiem = (d) => d.tich_diem == null || Number(d.tich_diem) !== 0;

/**
 * DIEM-HESO-2 (chủ quán 13.12): hệ số điểm theo món. DIEM-HESO-3 (chủ quán 20.12, 1B): bậc 0,5 từ ×1 tới trần cứng HE_SO_DIEM_TOI_DA = 10 (không còn
 * "mức cao nhất"). heSoMon = hệ số cài ở món (pos_products.he_so_diem; thiếu / lạ → 1).
 * heSoDong = trọng số của DÒNG ĐƠN: cờ tich_diem của dòng mang luôn hệ số LÚC BÁN (0 = tắt, 1 … 10 bậc 0,5 = bật × n; NULL = dòng cũ = 1; lạ → 1) —
 * đổi hệ số món / đợt sau khi bán không đổi đơn cũ. MỘT vị từ cho lúc bán (tienHangDiem), lúc trừ (tienHoanTinhDiem) và mọi cửa ghi món / đợt.
 * 0,5 · 1,5 … là phân số nhị phân CHÍNH XÁC → lưu thẳng số thực trong cột cũ, không sai số; phép chia cuối đơn làm bằng số nguyên lớn (nhanChia).
 */
const HE_SO_DIEM_TOI_DA = 10;
const heSoDiemHopLe = (x) => typeof x === 'number' && Number.isInteger(x * 2) && x >= 1 && x <= HE_SO_DIEM_TOI_DA;
const heSoMon = (p) => (heSoDiemHopLe(Number(p?.he_so_diem)) ? Number(p.he_so_diem) : 1);
const heSoDong = (d) => (!batDiem(d) ? 0 : heSoDiemHopLe(Number(d.tich_diem)) ? Number(d.tich_diem) : 1);
/** DIEM-HESO-3 (4A): hệ số ghi vào dòng lúc bán = số LỚN hơn giữa hệ số món (0 = món tắt điểm — giữ 0) và k của đợt nhân điểm đang chạy; không nhân dồn. */
const heSoBan = (heSoMonDong, k) => (!Number(heSoMonDong) ? 0
  : Math.min(HE_SO_DIEM_TOI_DA, Math.max(Number(heSoMonDong), heSoDiemHopLe(Number(k)) ? Number(k) : 0)));
/** DIEM-HESO-3 (soát 1, K4): vị từ "loại đơn có tích điểm" (ngoài công tắc của quán) — không Giờ vàng / Flash, không đơn nạp, không bán gift card.
 * Điểm cộng ngay theo SĐT hoặc sau qua mã bill. Gọi ở: lúc bán + báo giá (orders.js donCoDiem, thêm điều kiện có SĐT), thu đủ nợ (orders.js pay-debt),
 * nhãn ×k trên bill (hoaDon.js). Hai chỗ cố ý KHÔNG gọi: phát mã bill (orders.js — đơn Giờ vàng vẫn có mã, lúc nhập mới báo DON_FLASH_KHONG_DIEM) và
 * nhập mã bill (utils/nhanDiem.js — mã lỗi riêng cho Flash). */
const loaiDonTichDiem = ({ flash, nap, gift }) => !flash && !nap && !gift;
/** DIEM-HESO-3 (soát 2, K4): MỘT luật đọc công tắc tích điểm — `cd` = dòng pos_settings { loyalty_enabled, loyalty_earn_per_amount }. Bật đúng 'true' VÀ
 * "bao nhiêu tiền = 1 điểm" là số ≥ 1 → trả số đó; khác → null (đơn không có điểm). Lúc bán (orders.js docCauHinhDiem), nhãn ×k bill (hoaDon.js),
 * dòng tính sẵn màn Kho (kho/duong.js) cùng gọi. (utils/nhanDiem.js còn luật cũ nhận cả '1' — Phát hiện, việc sau.) Đối soát (utils/doiSoat.js) CỐ Ý
 * đọc thẳng "tiền mỗi điểm", không qua hàm này: nó đếm điểm ĐÃ phát trong kỳ, kể cả khi bây giờ quán đã tắt tích điểm. */
const tienMoiDiem = (cd) => {
  const per = parseInt(cd?.loyalty_earn_per_amount, 10);
  return cd?.loyalty_enabled === 'true' && Number.isFinite(per) && per >= 1 ? per : null;
};

/**
 * DIEM-MON-1 — lúc bán: phần tiền hàng `tienHang` (total − phí giao) thuộc các dòng BẬT điểm, DIEM-HESO-2: mỗi dòng nhân hệ số lúc bán (heSoDong) →
 * kết quả có thể LỚN hơn tienHang (tới × HE_SO_DIEM_TOI_DA); mọi dòng ×1 → y cách cũ. Làm tròn xuống MỘT lần trên cả tổng (không từng dòng). Giá dòng = (giá flash || giá hạng || giá) × số
 * lượng; khoản giảm cấp đơn (mã cả đơn, mã 1 món) chia theo tỷ lệ; làm tròn xuống. Không dòng nào có giá (đơn chỉ lấy từ gói) → 0. Lưu vào
 * pos_orders.tien_hang_diem — đổi công tắc sau không đổi đơn cũ.
 * VOUCHER-2 (Q22, chủ quán 14.11): `giamMonThuong` = cờ giam_mon_thuong của đơn (cùng luật Q7 với utils/tienDaTra.js tienDaTraTheoDong) — dòng gói /
 * thẻ / nạp (product_id < 0) tính ĐỦ giá, phần còn lại của tienHang chia trên món thường. Mặc định false = cách chia cũ (đơn trước VOUCHER-2).
 * Làm tròn KHÁC tienDaTraTheoDong: ở đây làm tròn xuống MỘT lần trên tổng các món bật (bên kia từng dòng). DIEM-HESO-2: kết quả là tiền ĐÃ NHÂN hệ số
 * dòng → có thể lớn hơn tổng da_tra các dòng bật tới × HE_SO_DIEM_TOI_DA (mọi dòng ×1: chỉ hơn ≤ 1đ mỗi dòng như cũ); trừ điểm khi hoàn quy cùng đơn vị
 * (tienHoanTinhDiem) và làm tròn LÊN (diemTruKhiHoan) nên hoàn hết vẫn trừ đủ.
 */
const tienHangDiem = (dongDon, tienHang, giamMonThuong = false) => {
  const gia = dongDon.map(tienDong);
  const du = dongDon.map((d) => giamMonThuong && Number(d.product_id) < 0);   // dòng không nhận giảm → đủ giá
  const cong = (trongSo) => gia.reduce((t, g, i) => t + g * Number(trongSo(i)), 0);   // trongSo(i): 0 / 1 hoặc hệ số dòng
  // DIEM-HESO-3: trọng số ×2 (hệ số bậc nửa → số nguyên) — bat2 / batDu2 là số nguyên đồng; phép nhân–chia cuối qua nhanChia (số nguyên lớn), làm tròn xuống MỘT lần
  const tong = cong(() => 1), bat2 = cong((i) => heSoDong(dongDon[i]) * 2);
  if (!du.some(Boolean)) return nhanChia(bat2, tienHang, tong);
  const tongDu = cong((i) => du[i]), batDu2 = cong((i) => (du[i] ? heSoDong(dongDon[i]) * 2 : 0));
  const tongMon = tong - tongDu, traMon = Math.max(0, Math.min(tong, tienHang) - tongDu);   // cùng phần món như tienDaTraTheoDong
  // DIEM-HESO-2: trần tiền hàng chỉ cắt phần gói / thẻ (đủ giá, ×1) — phần món đã nhân hệ số được vượt; mọi dòng ×1 → đúng kết quả của trần cũ
  // min(tienHang, batDu + phần món) (traMon > 0 thì tổng đó ≤ tienHang; traMon = 0 thì phần món = 0).
  return Math.min(Math.max(0, tienHang), batDu2 / 2) + nhanChia(bat2 - batDu2, traMon, tongMon);
};
/** floor(a2 / 2 × b / c) bằng số nguyên lớn — tích a2 × b của đơn lớn × hệ số 10 vượt 2^53 (số thực làm sai 1đ). c ≤ 0 → 0. */
const nhanChia = (a2, b, c) => (c > 0 ? Number((soNguyen(a2) * soNguyen(b)) / (soNguyen(c) * 2n)) : 0);

/**
 * DIEM-MON-1: tiền tính điểm = tiền khách trả (tienTraDon) × phần tiền hàng của dòng bật (`tien_hang_diem` đã lưu lúc bán — tienHangDiem; DIEM-HESO-2: đã nhân hệ số)
 * / tiền hàng (total − phí giao), làm tròn. Đơn cũ (`tien_hang_diem` không có / NULL) → như trước. Tiền hàng ≤ 0 → 0 (không chia cho 0).
 * `dong` phải có tien_hang_diem nếu cột có (mọi chỗ gọi đọc SELECT * hoặc kê cột — signup-codes.js kiemDonCuaMa).
 */
const tienTinhDiem = (dong) => {
  const tra = tienTraDon(dong);
  if (dong.tien_hang_diem == null) return tra;
  const hang = (Number(dong.total) || 0) - (Number(dong.shipping_fee) || 0);
  return hang > 0 ? Math.round((tra * (Number(dong.tien_hang_diem) || 0)) / hang) : 0;
};

/**
 * NAP-1 (soát bảo mật, chủ quán 06.11 chọn (a)): tiền trả vào tài khoản `tienHoan` (duyệt hoàn, đền bù, kết thúc gói) → số điểm trừ = phần `diem` theo tỷ lệ
 * tienHoan / tienDiem (tiền tính điểm của đơn — tienTinhDiem), làm tròn LÊN, không quá `diem`. Phần tiền mặt / CK không hoàn giữ điểm.
 * DIEM-MON-1: tiền hoàn là phân số `tienHoan / mau` (tienHoanTinhDiem) → tỷ lệ (tienHoan / mau) / tienDiem; `mau` mặc định 1.
 */
/** Ép về số nguyên lớn — MỘT chỗ chặn NaN / Infinity / rỗng (→ 0), để BigInt không ném lỗi (soát vòng 3). */
const soNguyen = (x) => {
  if (typeof x === 'bigint') return x;
  const n = Number(x);
  return BigInt(Number.isFinite(n) ? Math.round(n) : 0);
};
const diemTruKhiHoan = (diem, tienHoan, tienDiem, mau = 1) => {
  // DIEM-MON-1 (soát vòng 2): tiền hoàn có thể là phân số tienHoan / mau → tính ceil bằng số nguyên lớn, không qua số thực (13 × 2076,92… / 13.500
  // ra 2,0000…04 → làm tròn lên 3).
  const tu = soNguyen(diem) * soNguyen(tienHoan), m = soNguyen(tienDiem) * soNguyen(mau);
  return diem > 0 && tu > 0n && m > 0n ? Math.min(diem, Number((tu + m - 1n) / m)) : 0;
};

/**
 * DIEM-MON-1 (chủ quán 09.11 CÁCH 2) — tiền đã trả vào tài khoản của đơn (sổ ví 'refund' + 'compensation'), quy về đơn vị "tiền tính điểm":
 * - gắn dòng BẬT: tính đủ; gắn dòng TẮT: bỏ (dòng đó không sinh điểm, không trừ); không gắn dòng (duyệt hoàn): theo PHẦN CÒN LẠI sau
 *   đền (chủ quán 09.11 Q4 = a) — × (tiền tính điểm − đền dòng bật) / (tiền trả − tổng đền): hoàn hết phần còn lại thì điểm về 0, thứ tự đền không đổi kết quả.
 * - Đền ('compensation') gắn món theo pos_damage_logs (action 'refund', damages.js ghi dòng nhật ký TRƯỚC khi gọi truDiemHoan).
 * - 'refund' của đơn CÓ dòng gói trả trước (product_id −1…−999999) = kết thúc gói (duyệt hoàn chặn đơn có gói / thẻ — refunds.js DON_CO_GOI) → gắn
 *   dòng gói; đơn khác → duyệt hoàn, không gắn dòng.
 * Đơn cũ (dòng không cờ = bật, tien_hang_diem NULL): tiền tính điểm = tiền trả → đúng tổng sổ ví như trước.
 * Trả phân số đúng { tu (BigInt), mau }: tiền quy đổi = tu / mau — không chia số thực (soát vòng 2), diemTruKhiHoan làm tròn một lần.
 */
async function tienHoanTinhDiem(tx, d, tienDiem) {
  // VI-QUA-1 (B5): phần QUÀ trả lại (cột qua) chưa từng sinh điểm → bỏ khỏi tiền hoàn / đền (cùng đơn vị với tienTraDon đã trừ qua_amount).
  const so = await tx.queryOne(`SELECT COALESCE(SUM(amount - qua), 0) AS n, COALESCE(SUM(CASE WHEN type = 'refund' THEN amount - qua ELSE 0 END), 0) AS hoan
    FROM pos_balance_transactions WHERE order_id = ? AND type IN ('refund', 'compensation')`, [d.id]);
  // HOAN-TIEN-2: khoản hoàn tiền mặt / CK có duyệt (sổ pos_hoan_tien — 'vao_vi' đã nằm ở sổ ví) cộng vào phần hoàn không gắn dòng
  const ngoai = Number((await tx.queryOne("SELECT COALESCE(SUM(so_tien), 0) AS n FROM pos_hoan_tien WHERE order_id = ? AND cach <> 'vao_vi'", [d.id]))?.n || 0);
  const hoan = Number(so?.hoan || 0) + ngoai, den = Number(so?.n || 0) - Number(so?.hoan || 0);
  const dong = await tx.query(`SELECT id, product_id, product_code, tich_diem, dong_cha_id, quantity, unit_price, flash_unit_price, tier_unit_price, gia_ct, combo_so
    FROM pos_order_items WHERE order_id = ?`, [d.id]);
  // TOPPING-1 (chat Q7): lần đền gắn theo mã của dòng LY; ly có topping → tiền đền chia theo giá dòng ly / topping, mỗi phần theo cờ điểm của chính
  // dòng đó. Mã không topping (mọi đơn cũ): mọi dòng cùng mã một cờ → phần tắt = cả hoặc không, y như trước.
  const gia = tienDong;
  const theoMa = new Map();   // mã → { tat, tong, coTat, them } — them: phần nhân thêm của dòng bật (giá × (hệ số − 1), DIEM-HESO-2)
  // COMBO-1c: món trong combo không đền riêng (damages.js COMBO_LAM_LAI) → lần đền luôn là của dòng LẺ cùng mã; topping trong combo bỏ theo dòng ly của nó.
  for (const ly of dong.filter((x) => x.dong_cha_id == null && x.combo_so == null)) {
    const m = theoMa.get(ly.product_code) || { tat: 0, tong: 0, coTat: false, them: 0 };
    for (const x of [ly, ...dong.filter((c) => c.dong_cha_id != null && Number(c.dong_cha_id) === Number(ly.id))]) {
      m.tong += gia(x);
      if (!batDiem(x)) { m.tat += gia(x); m.coTat = true; } else m.them += gia(x) * (heSoDong(x) - 1);
    }
    theoMa.set(ly.product_code, m);
  }
  let denTat = 0, denThem = 0;
  for (const l of await tx.query(`SELECT product_code, COALESCE(SUM(refund_amount), 0) AS n FROM pos_damage_logs WHERE order_id = ? AND action = 'refund'
    GROUP BY product_code`, [d.id])) {
    const m = theoMa.get(l.product_code);
    if (m) denTat += m.tong > 0 ? Math.round((Number(l.n) * m.tat) / m.tong) : m.coTat ? Number(l.n) : 0;
    if (m && m.tong > 0) denThem += Math.round((Number(l.n) * m.them) / m.tong);
  }
  const goi = dong.find((x) => Number(x.product_id) < 0 && Number(x.product_id) > ID_THE_TU);
  const denBat = den - Math.min(den, denTat) + denThem;   // DIEM-HESO-2: đền dòng bật quy theo hệ số lúc bán (cùng đơn vị với tienDiem)
  const conTra = tienTraDon(d) - den;   // Q4 = a: duyệt hoàn trả phần CÒN LẠI sau đền (soTienHoan) → quy theo phần còn lại
  const khongGan = goi ? 0 : hoan;
  const mau = conTra > 0 ? conTra : 1;   // phân số đúng { tu / mau } — không chia số thực (soát vòng 2)
  const gan = denBat + (goi && batDiem(goi) ? hoan : 0);   // gắn dòng bật — tính đủ
  const khongGanDiem = conTra > 0 ? soNguyen(khongGan) * soNguyen(Math.max(0, tienDiem - denBat)) : 0n;
  return { tu: soNguyen(gan) * soNguyen(mau) + khongGanDiem, mau };
}

/**
 * NAP-1 — trừ điểm khi tiền của đơn TRẢ VÀO TÀI KHOẢN (chủ quán 06.11: duyệt hoàn (a); đền bù, kết thúc gói có hoàn — "(a) + thêm hai file").
 * MỘT hàm cho refunds.js, damages.js, packages.js; gọi SAU khi đã ghi khoản trả vào ví, CÙNG giao dịch. Nhận điểm mã bill (signup-codes.js, chủ quán
 * 07.11) gọi lại ngay SAU khi cộng — điểm mã bill của đơn đã được đền / kết thúc gói cũng trừ theo phần đã trả vào tài khoản. Trả số điểm vừa trừ. CỘNG DỒN: tổng cần trừ =
 * diemTruKhiHoan(điểm đã cộng, tiền sổ ví 'refund' + 'compensation' của đơn (con, mẹ, cả 'hoan_goi') quy theo dòng — tienHoanTinhDiem, DIEM-MON-1 —,
 * tiền tính điểm), rồi trừ phần còn
 * thiếu so với dòng 'adjust' đã ghi — nhiều lần đền nhỏ không cộng dồn làm tròn. Chỉ tính dòng earn / adjust ghi TỪ lúc chạy bước 014_nap
 * (luật tiêu ví có điểm); dòng cũ tích theo luật "ví 0 điểm" → không trừ (LUAT §6.6). Dòng 'adjust' gắn đơn như huỷ (P24, I8 canh); số dư điểm
 * được âm. Trừ nhóm hạn xa nhất trước (không hạn → hạn muộn → hạn sớm). Mốc theo TÊN bước, không theo số.
 */
async function truDiemHoan(tx, don, nguoi, luc, lyDo, { khongAm = false, duoi = 'trừ điểm phần trả vào tài khoản' } = {}) {
  const moc = (await tx.queryOne("SELECT luc FROM pos_nang_cap WHERE ten = '014_nap'"))?.luc;
  if (!moc) return 0;
  const tienDiem = tienTinhDiem(don);
  const hoan = await tienHoanTinhDiem(tx, don, tienDiem);
  const nhom = await tx.query(`SELECT customer_phone, expires_at, SUM(CASE WHEN type = 'earn' THEN points ELSE 0 END) AS diem, SUM(points) AS con
    FROM pos_point_transactions WHERE order_id = ? AND type IN ('earn', 'adjust') AND created_at >= ?
    GROUP BY customer_phone, expires_at ORDER BY expires_at IS NULL DESC, expires_at DESC`, [don.id, moc]);
  const diem = nhom.reduce((t, r) => t + Number(r.diem || 0), 0);
  let conTru = diemTruKhiHoan(diem, hoan.tu, tienDiem, hoan.mau) - (diem -nhom.reduce((t, r) => t + Number(r.con || 0), 0));
  let daTru = 0;
  const soDu = {};   // HOAN-TIEN-2 (DIEMHOAN-1, chủ quán duyệt): khongAm → không trừ quá số điểm khách đang có (điểm đã tiêu không đòi lại)
  for (const r of nhom) {
    if (khongAm && !(r.customer_phone in soDu)) {
      soDu[r.customer_phone] = Math.max(0, Number((await tx.queryOne(require('./diemKhach').BALANCE_SQL, [r.customer_phone, luc]))?.points || 0));
    }
    const tru = Math.min(conTru, Number(r.con || 0), khongAm ? soDu[r.customer_phone] : Infinity);
    if (!(tru > 0)) continue;
    conTru -= tru;
    daTru += tru;
    if (khongAm) soDu[r.customer_phone] -= tru;
    await tx.run(`INSERT INTO pos_point_transactions (customer_phone, type, points, order_id, expires_at, reason, created_by, created_at)
      VALUES (?, 'adjust', ?, ?, ?, ?, ?, ?)`, [r.customer_phone, -tru, don.id, r.expires_at, `${lyDo} — ${duoi}`, nguoi, luc]);
  }
  return daTru;
}

module.exports = { tienTinhDiem, tienHangDiem, batDiem, heSoDiemHopLe, heSoMon, heSoDong, heSoBan, loaiDonTichDiem, tienMoiDiem, HE_SO_DIEM_TOI_DA, ID_THE_TU, diemTruKhiHoan, truDiemHoan };
