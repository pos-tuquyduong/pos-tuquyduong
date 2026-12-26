/**
 * CT-1b — luật dữ liệu của đơn chương trình đặc biệt (Học sinh giỏi, Sinh nhật…). Phép tính tiền thuần ở uuDai.js (tinhChuongTrinh); ở đây:
 *   · MỘT vị từ "đang chạy" (dang_bat + trong bat_dau..ket_thuc, CẢ ngày đầu / cuối, giờ VN; ket_thuc trống = không thời hạn) — App (dsCongKhai),
 *     quầy (/dang-chay) và đơn (docChuongTrinhChay) cùng dùng.
 *   · bản chụp cài đặt (chupCt) — đơn quầy đọc lúc bán; phiên thanh toán lưu ở ct_chup lúc TẠO phiên, chốt dùng bản chụp (Q8, Q9).
 *   · kỳ đếm lượt (Q5: năm học 01.09–31.08) · sinh nhật (Q6: 29/02 → 28/02 năm thường) · câu đếm lượt dùng chung đơn + phiên chờ (MỘT biểu thức).
 */
const SQL_DANG_CHAY = 'dang_bat = 1 AND (bat_dau IS NULL OR bat_dau <= ?) AND (ket_thuc IS NULL OR ket_thuc >= ?)';
const KIEU = ['nguoi', 'combo'];
const KENH = ['quay', 'app', 'ca_hai'];
const PT_HANG_TOI_DA = 90;   // trần % hạng của chương trình (P5) — cùng trần kẹp % hạng thường (tiLeHangMon)

const docJson = (s, macDinh) => { try { const v = JSON.parse(s); return v ?? macDinh; } catch { return macDinh; } };

/** Dòng pos_chuong_trinh + ngày bán → bản chụp đủ để tính đơn, chốt phiên, in bill. Không có số điện thoại. */
function chupCt(r, ngay) {
  return {
    id: Number(r.id), ten: r.ten, loai: r.loai, ten_nguoi: r.ten_nguoi || '', giay_to: r.giay_to || '',
    mien_so_mon: Number(r.mien_so_mon) || 0, mien_gia_toi_da: r.mien_gia_toi_da == null ? null : Number(r.mien_gia_toi_da), giam_pt: Number(r.giam_pt) || 0,
    mien_nhom: docJson(r.mien_nhom, []), mien_mon: docJson(r.mien_mon, []).map(Number),
    can_xem_giay_to: !!Number(r.can_xem_giay_to), gioi_han_ky: r.gioi_han_ky, gioi_han_so: Number(r.gioi_han_so) || 1,
    cong_hang: !!Number(r.cong_hang), hang_pt: docJson(r.hang_pt, {}), tich_diem: !!Number(r.tich_diem), cho_voucher: !!Number(r.cho_voucher),
    ky: kyCua(r.gioi_han_ky, ngay),
  };
}

/** Chương trình kiểu `nguoi` đang chạy ngày `ngay` → bản chụp | null (tắt / hết hạn / chưa tới / đã xoá / kiểu khác). */
async function docChuongTrinhChay(q, id, ngay) {
  if (!Number.isInteger(Number(id)) || Number(id) <= 0) return null;
  const r = await q.queryOne(`SELECT * FROM pos_chuong_trinh WHERE id = ? AND kieu = 'nguoi' AND ${SQL_DANG_CHAY}`, [Number(id), ngay, ngay]);
  return r ? chupCt(r, ngay) : null;
}

/** Kỳ đếm lượt của ngày 'YYYY-MM-DD'. Năm học bắt đầu 01.09 (Q5). */
function kyCua(loai, ngay) {
  const nam = Number(ngay.slice(0, 4)), thang = Number(ngay.slice(5, 7));
  if (loai === 'ngay') return ngay;
  if (loai === 'nam_hoc') return `nh${thang >= 9 ? nam : nam - 1}`;
  if (loai === 'moi_khach') return 'tat_ca';
  return String(nam);
}

/** Q6: `ngay` là sinh nhật của người sinh `ngaySinh`? 29/02 → 28/02 năm không nhuận. */
function laSinhNhat(ngaySinh, ngay) {
  const nam = Number(ngay.slice(0, 4));
  const nhuan = (nam % 4 === 0 && nam % 100 !== 0) || nam % 400 === 0;
  const md = ngaySinh.slice(5) === '02-29' && !nhuan ? '02-28' : ngaySinh.slice(5);
  return ngay.slice(5) === md;
}

/** Câu đếm lượt đã dùng (đơn chưa huỷ + phiên 'cho' còn hạn khác phiên đang chốt) — MỘT biểu thức cho tính thử, tạo phiên và câu ghi có điều kiện. */
const SQL_LUOT = `((SELECT COUNT(*) FROM pos_don_ct d JOIN pos_orders o ON o.id = d.order_id
    WHERE d.chuong_trinh_id = ? AND d.sdt = ? AND d.ky = ? AND o.status <> 'cancelled')
  + (SELECT COUNT(*) FROM pos_phien_thanh_toan p WHERE p.trang_thai = 'cho' AND p.het_han > ? AND p.id <> ? AND p.phone = ?
    AND json_extract(p.ct_chup, '$.id') = ? AND json_extract(p.ct_chup, '$.ky') = ?))`;
const thamSoLuot = (ct, sdt, bayGio, boPhienId) => [ct.id, sdt, ct.ky, bayGio, boPhienId || 0, sdt, ct.id, ct.ky];
const demLuot = async (q, ct, sdt, bayGio, boPhienId) => Number((await q.queryOne(`SELECT ${SQL_LUOT} AS n`, thamSoLuot(ct, sdt, bayGio, boPhienId))).n);

/** % hạng của chương trình cho hạng `idHang` (P5: hạng chưa điền / lạ → 0; kẹp 0–90). */
function ptHangCt(ct, idHang) {
  const v = Number(ct.hang_pt?.[String(idHang)]);
  return ct.cong_hang && Number.isInteger(v) && v > 0 ? Math.min(v, PT_HANG_TOI_DA) : 0;
}

const loiCt = (code, error) => ({ loi: { error, code } });

/**
 * Cửa của taoDonGoc cho đơn mang `chuong_trinh_id` — chạy TRƯỚC mọi phép kiểm khác của đơn (lỗi riêng của chương trình báo trước lỗi gộp chung).
 * phien: tham số phiên của taoDon (chốt phiên mang ctChup = bản chụp lúc tạo phiên; kenh 'app' = đơn App). Mọi số màn hình gửi (giá, %, số món) không đọc.
 * → { ct, items (đã tách: N đơn vị đầu mỗi dòng số lượng 1 — topping đi theo từng phần) } | { loi } — sổ lượt dùng `phone` của taoDonGoc (cùng normalizePhone)
 */
async function kiemDonCt(q, body, phien, { getNow, normalizePhone }) {
  const ngay = String(phien?.taoLuc || getNow()).slice(0, 10);
  if (phien?.kenh === 'app') return loiCt('CT_CHI_TAI_QUAN', 'Chương trình chỉ áp dụng tại quầy');
  const ct = phien?.ctChup ? (Number(phien.ctChup.id) === Number(body.chuong_trinh_id) ? phien.ctChup : null)
    : phien && !phien.chiTinh ? null : await docChuongTrinhChay(q, body.chuong_trinh_id, ngay);
  if (!ct) return loiCt('CT_KHONG_HOP_LE', 'Chương trình không có, đang tắt hoặc ngoài thời gian chạy');
  if (ct.can_xem_giay_to && body.da_xem_giay_to !== true) return loiCt('CT_CHUA_XEM_GIAY_TO', `Chưa xác nhận đã xem ${ct.giay_to || 'giấy tờ'}`);
  const items = Array.isArray(body.items) ? body.items : [];
  if (body.package_buy || body.membership_buy || body.customer_package_id || body.goi_nap_id != null || body.gift_card != null || body.giao
    || items.some((i) => i?.from_package)) {
    return loiCt('CT_KHONG_GOP', 'Đơn chương trình làm riêng — không gộp gói, thẻ, nạp, gift card hay giao hàng');
  }
  const coVoucher = !!(body.discount_code && String(body.discount_code).trim()) || (Array.isArray(body.vouchers) && body.vouchers.length > 0);
  if (coVoucher && !ct.cho_voucher) return loiCt('CT_MOT_UU_DAI', 'Đơn chương trình không dùng thêm mã giảm / voucher');
  const sdt = normalizePhone(body.customer_phone) || null;
  if (sdt && ct.loai === 'sinh_nhat') {
    const kh = await q.queryOne('SELECT ngay_sinh FROM pos_customers WHERE phone = ?', [sdt]);
    if (kh?.ngay_sinh && !laSinhNhat(kh.ngay_sinh, ngay)) return loiCt('CT_KHONG_DUNG_NGAY_SINH', 'Hôm nay không phải sinh nhật của khách');
  }
  // Q14: chốt muộn (phien.muon — khách ĐÃ trả tiền) không chặn lượt ở đây; câu ghi sổ lượt trong giao dịch đơn (orders.js) quyết vượt lượt + nhật ký.
  if (sdt && !phien?.muon && await demLuot(q, ct, sdt, getNow(), phien?.id) >= ct.gioi_han_so) {
    return loiCt('CT_HET_LUOT', `Khách đã dùng hết ${ct.gioi_han_so} lượt của chương trình trong kỳ`);
  }
  const tach = [];
  let con = ct.mien_so_mon;
  for (const it of items) {
    let sl = Number(it?.quantity);
    while (con > 0 && Number.isInteger(sl) && sl > 1) { tach.push({ ...it, quantity: 1 }); sl--; con--; }
    if (con > 0) con--;
    tach.push(sl === Number(it?.quantity) ? it : { ...it, quantity: sl });
  }
  return { ct, items: tach };
}

module.exports = { kiemDonCt, docChuongTrinhChay, SQL_DANG_CHAY, KIEU, KENH, PT_HANG_TOI_DA, chupCt, SQL_LUOT, thamSoLuot, demLuot, ptHangCt, docJson, kyCua, laSinhNhat };
