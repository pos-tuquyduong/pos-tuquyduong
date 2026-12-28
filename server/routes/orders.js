/**
 * POS System - Order Routes
 * Quản lý đơn hàng bán lẻ
 *
 * THIẾT KẾ: phone làm định danh chính
 * - Thanh toán số dư dùng pos_wallets (theo phone)
 * - Không dùng pos_customers.balance
 *
 * TURSO MIGRATION: Tất cả database calls dùng await
 */

const express = require("express");
const { query, queryOne, run, beginTransaction } = require("../database");
const { hoLuc } = require("../ho/duLieu");   // DONVI-1a: hộ nhận tiền của đơn
const { hoDong, kinhHo, hoXemDon, ganTenHoKhac } = require("../ho/loc");   // DONVI-1c: danh sách / số đếm của hộ đang bán
const congHo = require("../ho/cong");   // DONVI-1b: huỷ / xoá đơn của hộ khác
const { authenticate, checkPermission, coQuyen } = require("../middleware/auth");
const { xetVoucherConDung, voucherDangGiu, VOUCHER_TOI_DA, layToiDaVoucher } = require("../utils/voucherCode");   // VOUCHER-2: kiểm voucher của đơn ở kiemVoucherDon (dưới taoDon)
const { lamTronTienMat, donKhongLamTron } = require("../utils/lamTron");   // LAM-TRON-1: làm tròn phần tiền mặt
const { docCauHinhTienThoi, xetTienThoi, hetHanTienThoi } = require("../utils/tienThoi");   // TIEN-THUA-2: không đủ tiền trả lại
const { findEligibleItemForGroup } = require("../utils/itemScopeDiscount");
const {
  generateOrderCode,
  taoMaDonTheoSo, // POS-MADON-v1
  getNow,
  getToday,
  normalizePhone,
} = require("../utils/helpers");
const banHang = require("../kho/banHang");   // KHO-3a: bán trừ kho POS trong giao dịch đơn, trả kho khi huỷ / xoá
const kenhDuLieu = require("../kenh/duLieu");   // KENH-1a: đơn sàn — một vị từ laDonKenh cho huỷ / xoá
const nhatKyDon = require("../utils/nhatKyDon"); // POS-NEN-v1 (P19)
const { ghiVi, loiGhi, ghiHoan, khaDungVi, trongGiaoDich } = require("./wallets"); // P26b: chỗ duy nhất ghi ví — GOI-2: khoản hoàn qua ghiHoan (chung với kết thúc gói)
const { soTienHoan, traLuotMa, tienMatHoan } = require("../utils/tienDaTra"); // P26c · HOAN-TIEN-2: tienMatHoan (LAM-TRON-1) dời về đây
const { ID_NAP_TU, sqlDonNap, laDonNap, LOI_NAP_KHONG_HOAN, loiTienThat, tenDongNap, donKhongDungQua } = require("../utils/viKhach"); // NAP-1: đơn nạp — một vị từ
const { quaSeTru } = require("../utils/quaChaoMung"); // SUA-TIEN-1 C5: phần quà sẽ trừ — MỘT hàm với báo giá App (donApp.quaDungDuoc)
const giftCard = require("../utils/giftCard"); // QUA-TANG-1: gift card — mọi quy tắc ở utils/giftCard.js
const { tinhUuDai, tinhChuongTrinh } = require("../utils/uuDai"); // UUDAI-1: giảm hạng + giảm mã — một hàm cho tạo đơn, tinh-thu, phiên payOS
const { kiemTraMe } = require("../utils/viMe"); // VI-ME-1: đối chiếu mẹ–con trước mọi lối tiền mẹ
const { chanKhoa, khoaTaiKhoanSdt, CAU_ME: CAU_KHOA_ME } = require("../khoa_khach/duLieu"); // KHOA-KH-1: khách / mẹ đang khoá — chặn ở taoDon + thu nợ; voucher chia sẻ của tài khoản đang khoá — chặn ở xetMotVoucher (theo CHỦ voucher)
const { tiLeHangMon, chonGioVang } = require("../utils/giaHang"); // KH-API-2: % hạng từng món — một hàm cho quầy và /api/kh/menu; GIAM-DOT-1: dòng nào lấy Giờ vàng
const { docDotNgay, tongTheoDot } = require("../utils/dotGiam"); // GIAM-DOT-1: đợt giảm giá đang chạy theo món; DIEM-HESO-3: + đợt nhân điểm (cùng câu)
const { daLayTheoLoai, vuotTheoLoai, goiDaKetThuc, LOI_GOI_DA_KET_THUC } = require("../utils/goiKhach"); // GOI-1
const { readFlashState } = require("../utils/flashState");
const { dongTopping, giaBanRieng, laTopping } = require("../utils/topping");   // TOPPING-1: luật topping một chỗ
const chuongTrinh = require("../utils/chuongTrinh");   // CT-1b: đơn chương trình đặc biệt ở quầy
const combo = require("../utils/combo");   // COMBO-1a: chương trình kiểu Combo — chia giá vào từng món, mọi luật ở utils/combo.js
const coLy = require("../utils/coLy");   // CO-LY-1: giá theo (món, cỡ) — một hàm cho mọi đường tạo đơn
const { getMembershipStatus, isTierUsable, goiBanDuoc, hanSauDong } = require("../utils/membershipStatus");
const { kiemDonCuaMa, maBillCuaVoucher } = require("./signup-codes"); // P20b: voucher từ mã bill — cùng phép kiểm với /claim, /nhan-diem
const { dungMaNhanDiem } = require("./hoaDon");   // LAM-TRON-1b: tờ dự phòng — CÙNG vị từ ô mã với bill chính
const { ghiMaBill, gioHetChu } = require("../utils/maBill");   // LAM-TRON-1b: mã bill 8 chữ số — một chỗ sinh + hạn

const router = express.Router();

// SO-LUONG-1: mọi số lượng POST /orders nhận (`quantity` món, `pkg_qty` gói) phải là số NGUYÊN ≥ 1 — quán bán theo ly / túi / hộp,
// không bán số lẻ (chủ quán chốt 14.10). Chuỗi số nguyên ("2", " 5") vẫn nhận vì màn hình / bài thử cũ có gửi chuỗi.
const soNguyenDuong = (x) => Number.isInteger(Number(x)) && Number(x) >= 1;

const { tienTinhDiem, tienHangDiem, batDiem, heSoMon, heSoBan, loaiDonTichDiem, tienMoiDiem, ID_THE_TU } = require("../utils/diemThat"); // DIEM-THAT-1: đối số `tong` của tinhDiemDon = tiền khách trả thật; DIEM-MON-1: chỉ phần dòng bật điểm
const donQuay = require("../utils/donQuay"); // DON-GOP-1: nguồn (App / quầy) + bước + đơn chờ từ hôm trước cho mục "Đơn"
const { COT_DON_NAP, COT_MON, COT_SO_MON } = donQuay;
const giaoHang = require("../utils/giaoHang"); // GIAO-1: đơn giao Ahamove — phí ship từ báo phí của máy chủ, chuyến, huỷ theo bước
const danhDauThu = require("../utils/danhDauThu"); // DON-THU-2: đơn thử — lý do cố định, chặn tiền qua cổng
const { kiemPinChuQuan } = require("../utils/pinChuQuan"); // DON-THU-2: đánh dấu đơn thử — PIN chủ quán (hàm chung)
const { chotDonDau } = require("../utils/gioiThieu"); // GIOI-THIEU-1: thưởng người giới thiệu khi đơn đầu hoàn tất — sau giao dịch đơn, không bao giờ ném

// P22-23: MỘT công thức điểm cho đơn thu đủ lúc tạo (POST /) và lúc thu đủ nợ (pay-debt) — đọc cài đặt LÚC GỌI.
// Trả { diem, han } hoặc null (tắt / cài sai / 0 điểm). Hạn 'quarter' = đầu quý tương ứng năm sau; khác → null (không hết hạn).
// VI-QUA-1: tách đôi — đọc cấu hình (NGOÀI giao dịch) + phép tính thuần (chạy được TRONG giao dịch sau khi biết phần quà thật). tinhDiemDon giữ lời gọi cũ.
async function docCauHinhDiem() {
  const loy = {};
  for (const r of await query(
    `SELECT key, value FROM pos_settings WHERE key IN ('loyalty_enabled','loyalty_earn_per_amount','loyalty_expiry_mode')`,
  )) loy[r.key] = r.value;
  const per = tienMoiDiem(loy);   // DIEM-HESO-3 (soát 2): một luật đọc công tắc với bill + màn Kho
  if (per == null) return null;
  return { per, mode: loy.loyalty_expiry_mode };
}
// `cauHinh` truyền vào (kể cả null = đang tắt) → KHÔNG đọc CSDL: gọi được trong giao dịch tạo đơn (VI-QUA-1).
async function tinhDiemDon(tong, luc, cauHinh = undefined) {
  return diemTheoCauHinh(tong, cauHinh === undefined ? await docCauHinhDiem() : cauHinh, luc);
}
function diemTheoCauHinh(tong, cfg, luc) {
  if (!cfg) return null;
  const diem = Math.floor(tong / cfg.per);
  if (!(diem > 0)) return null;
  let han = null;
  if (cfg.mode === 'quarter') {
    const y = parseInt(luc.slice(0, 4), 10);
    const m = parseInt(luc.slice(5, 7), 10);
    const qStart = m <= 3 ? 1 : m <= 6 ? 4 : m <= 9 ? 7 : 10;
    han = (y + 1) + '-' + (qStart < 10 ? '0' + qStart : '' + qStart) + '-01T00:00:00';
  }
  return { diem, han };
}

/**
 * GET /api/pos/orders
 * Danh sách đơn hàng. DONVI-1c — đã có hộ thứ hai: chỉ đơn của hộ ĐANG bán, CỘNG bill chưa thu + đơn App / giao còn việc của hộ kia (nhãn ten_ho_khac —
 * không được biến mất); ?ho=<id> (người có quyền) → đúng hộ đó. Lịch sử của MỘT khách (customer_phone) → mọi hộ.
 */
router.get("/", authenticate, async (req, res) => {
  try {
    const {
      date,
      from,
      to,
      customer_phone,
      status,
      page = 1,
      limit = 50,
      cho_cu,
    } = req.query;
    const xem = await hoXemDon({ query }, req.user, req.query.ho);
    if (xem?.loi) return res.status(xem.loi[0]).json({ error: xem.loi[2], code: xem.loi[1] });

    let sql = `
      SELECT o.*,
        ${COT_SO_MON("o")},
        ${COT_DON_NAP("o")},
        ${COT_MON("o")}
      FROM pos_orders o WHERE 1=1
    `;
    const params = [];

    if (date) {
      sql += ` AND DATE(o.created_at) = ?`;
      params.push(date);
    } else {
      if (from) {
        sql += ` AND DATE(o.created_at) >= ?`;
        params.push(from);
      }
      if (to) {
        sql += ` AND DATE(o.created_at) <= ?`;
        params.push(to);
      }
    }
    if (customer_phone) {
      sql += ` AND o.customer_phone = ?`;
      params.push(normalizePhone(customer_phone));
    }
    if (status) {
      sql += ` AND o.status = ?`;
      params.push(status);
    }

    if (xem && !customer_phone) {
      sql += ` AND (${hoDong("o.")} = ?${xem.chat ? "" : ` OR ${donQuay.sqlBillChoThu("o")} OR ${donQuay.sqlConViec("o")}`})`;
      params.push(xem.id);
    }

    sql += ` ORDER BY o.created_at DESC LIMIT ? OFFSET ?`;
    params.push(parseInt(limit), (page - 1) * limit);

    const orders = await query(sql, params);
    // DON-GOP-1: "Hôm nay" không giấu đơn App / giao chưa xong từ ngày trước (client gửi cho_cu=1 khi khoảng ngày chứa hôm nay); mục "Đơn" cần nguồn + bước
    const tuNgay = date || from;
    if (cho_cu === "1" && tuNgay) orders.push(...(await donQuay.donChoTuTruoc(tuNgay)).filter((o) => !xem?.chat || (Number(o.ho_id) || 1) === xem.id));
    await ganTenHoKhac({ query }, xem && xem.dangBan, orders);
    await donQuay.ganThongTinDon(orders, req.user);   // HUY-LIEN-2: giao.cach_huy theo vai trò người xem

    // Stats theo cùng khoảng thời gian filter
    let statsSql = `
      SELECT 
        COUNT(*) as order_count,
        COALESCE(SUM(total), 0) as total_revenue,
        SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) as cancelled_count
      FROM pos_orders 
      WHERE NOT ${sqlDonNap("pos_orders")}
    `;   // NAP-1: đơn nạp không là doanh thu
    const statsParams = [];
    if (date) {
      statsSql += ` AND DATE(created_at) = ?`;
      statsParams.push(date);
    } else if (from || to) {
      if (from) { statsSql += ` AND DATE(created_at) >= ?`; statsParams.push(from); }
      if (to) { statsSql += ` AND DATE(created_at) <= ?`; statsParams.push(to); }
    } else {
      statsSql += ` AND DATE(created_at) = ?`;   // GIO-VN-1: hôm nay theo giờ VN (máy chủ chạy UTC)
      statsParams.push(getToday());
    }
    const [todayStats] = await kinhHo(query, xem && xem.id)(statsSql, statsParams);

    res.json({ orders, todayStats, ...(xem ? xem.kem : {}) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/** HUY-1 (C): GET /api/pos/orders/ly-do-huy — danh sách lý do huỷ cho hộp Huỷ đơn (đứng TRƯỚC /:id). */
router.get("/ly-do-huy", authenticate, (req, res) => {
  res.json({ data: Object.entries(LY_DO_HUY).map(([ma, nhan]) => ({ ma, nhan })) });
});

/**
 * GET /api/pos/orders/:id
 * Chi tiết đơn hàng
 */
router.get("/:id", authenticate, async (req, res) => {
  try {
    const order = await queryOne("SELECT * FROM pos_orders WHERE id = ?", [
      req.params.id,
    ]);
    if (!order) {
      return res.status(404).json({ error: "Không tìm thấy đơn hàng", code: "KHONG_TIM_THAY_DON" });
    }

    const items = await query(
      "SELECT * FROM pos_order_items WHERE order_id = ?",
      [order.id],
    );
    await donQuay.ganThongTinDon([order], req.user);   // HUY-LIEN-2 (B1): chi tiết mang giao (bước + cach_huy MỚI) — hộp Huỷ đơn mở từ đây
    const comboDon = await combo.docComboDon({ query }, order.id);   // COMBO-1b: tem / chi tiết gom món theo combo — khoá này CHỈ có ở đơn có combo
    res.json({ ...order, items, ...(comboDon.length ? { combo: comboDon } : {}) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * POST /api/pos/orders
 * Tạo đơn hàng mới
 * Hỗ trợ: Thanh toán linh hoạt (số dư + tiền mặt/CK + ghi nợ)
 * Phase B: Hỗ trợ chiết khấu linh hoạt + phí ship
 * P3: thân route là hàm `taoDon` — chốt phiên thanh toán (utils/giuCho.js) đi ĐÚNG đường này, cùng mọi phép kiểm. `phien`:
 *   { chiTinh: true } → trả { total, chiTiet } trước phép đối chiếu tiền, không ghi gì (tạo phiên; UUDAI-1: tinh-thu đọc chiTiet);
 *   { chiTinh: true, tinhThu: true } → như trên — chỉ POST /tinh-thu dùng (KHO-3a: chỉ tính tiền không kiểm / trừ kho — chế độ chỉ tính nào cũng không);
 *   { id, vaoGiaoDich(tx, now), sauGhiDon(tx, orderId, orderCode) } → chốt phiên trong giao dịch tạo đơn.
 * BO-MAN-CU-1: `taoDon` = CỬA CHẶN của mọi lối tạo đơn (route thẳng, tinh-thu, phiên giữ / chốt, App, màn khách) — chủ quán 11.11 + 17.11:
 *   - gói (mua, lấy món từ gói, gia hạn): quầy tạm ngưng ở MỌI lối → 400 GOI_TAM_DUNG;
 *   - đường thẳng (`phien` null = POST /orders): chỉ tiền mặt. Trừ tài khoản khách / mẹ chỉ qua phiên có PIN, chuyển khoản chỉ qua phiên QR
 *     (hoặc xác nhận tay), không ghi nợ / chờ thu ("Không công nợ").
 *   Thân `taoDonGoc` giữ nguyên; ngoài cửa chặn chỉ bài thử dựng "đơn cũ" gọi thẳng nó (cong_cu/gia_lap/donCu.js) — thu_BOMANCU1 K1 khoá.
 */
async function taoDon(req, res, phien = null) {
  const b = req.body || {};
  if (b.package_buy || b.customer_package_id || (Array.isArray(b.items) && b.items.some((i) => i && i.from_package))) {
    return res.status(400).json({ error: "Quầy tạm ngưng gói", code: "GOI_TAM_DUNG" });
  }
  if (!phien) {
    if (Number(b.balance_amount) > 0 || Number(b.parent_balance_amount) > 0 || b.payment_method === "balance") {
      return res.status(400).json({ error: "Trừ tiền tài khoản phải qua phiên thanh toán có PIN khách", code: "VI_PHAI_QUA_PIN" });
    }
    // Mọi giá trị KHÁC rỗng / 0 đều là CK: số âm, chuỗi số, chuỗi chữ (NaN). Thân cộng `Number(x) || 0` nhưng GHI cột nguyên `x || 0` — chuỗi
    // lạ lọt vào cột thì báo cáo SUM đọc phần số đầu chuỗi (soát vòng 1 + 2).
    if (Number(b.transfer_amount || 0) !== 0 || b.payment_method === "transfer") {
      return res.status(400).json({ error: "Chuyển khoản phải qua QR", code: "CK_PHAI_QUA_PAYOS" });
    }
    if (Number(b.debt_amount) > 0 || b.payment_method === "debt" || b.payment_method === "cho_thu") {
      return res.status(400).json({ error: "Quầy không ghi nợ — khách trả đủ rồi mới in bill", code: "KHONG_GHI_NO" });
    }
  }
  // KHOA-KH-1: khách / mẹ đang bị chủ quán khoá → 403 ở MỌI lối tạo đơn, cả lúc chốt phiên tạo trước khi khoá (phiên → 'loi'; tiền App về sau
  // vào ví khách — thanh-toan.js vaoVi). Quầy bỏ khách khỏi đơn = bán như khách lẻ. SĐT chuẩn hoá như taoDonGoc (normalizePhone, trong khoaTaiKhoanSdt).
  try {
    if (await chanKhoa(res, b.customer_phone)) return undefined;
    if (await chanKhoa(res, b.parent_phone, CAU_KHOA_ME)) return undefined;
  } catch (err) {
    return loiGhi(res, err);
  }
  return taoDonGoc(req, res, phien);
}

async function taoDonGoc(req, res, phien = null) {
  try {
    const {
      customer_phone,
      customer_name,
      items: itemsGui = [],
      payment_method,
      discount = 0,
      discount_reason,
      notes,
      is_new_customer = false, // Flag để tạo registration cho khách mới
      // Các field mới cho thanh toán linh hoạt
      balance_amount = 0, // Số tiền trừ từ số dư
      cash_amount = 0, // Số tiền mặt
      transfer_amount = 0, // Số tiền chuyển khoản
      debt_amount = 0, // Số tiền ghi nợ
      due_date = null, // Hạn thanh toán (nếu ghi nợ)
      payment_status = "paid", // 'paid', 'partial', 'pending'
      // === Phase B: Chiết khấu + Shipping ===
      discount_type = null, // 'percent' | 'fixed' | null (dùng discount cũ)
      discount_value = 0, // Giá trị chiết khấu (% hoặc số tiền)
      discount_code = null, // Mã chiết khấu (nếu có)
      shipping_fee = 0, // Phí vận chuyển
      // === Số dư mẹ (khách con) ===
      parent_phone = null, // SĐT mẹ (nếu dùng số dư mẹ)
      parent_balance_amount = 0, // Số tiền trừ từ số dư mẹ
      // === Tiền khách đưa / tiền thối ===
      cash_received = 0, // Tiền khách đưa (TM)
      change_amount = 0, // Tiền thối
      giu_tien_thoi = false, // TIEN-THUA-2: quầy không đủ tiền trả lại, khách đồng ý để lại (≤ trần) — số do máy chủ tự tính
      // === Gói sản phẩm ===
      customer_package_id = null, // Giao từ gói → ID của customer_package
      package_buy = null, // Mua gói → { package_id, total_qty }
      // === TIER-1c: Mua thẻ hội viên (như 1 sản phẩm, cùng đơn với hàng thường) ===
      membership_buy = null, // { tier_id, so_thang } — HANG-1: chọn GÓI của hạng; giá do máy chủ tra
      // === NAP-1: bán gói nạp (đơn riêng, chỉ tiền mặt / CK) ===
      goi_nap_id = null, // mã gói nạp — giá + số vào tài khoản do máy chủ tra pos_goi_nap
      // === QUA-TANG-1: bán gift card (đơn riêng, chỉ tiền mặt / CK) — { menh_gia_id, so_luong }; giá + số vào TK do máy chủ tra ===
      gift_card = null,
      // === GIAO-1: đơn giao Ahamove — { ma_bao_phi, ten, sdt, ghi_chu }; phí ship lấy từ báo phí, KHÔNG từ shipping_fee ===
      giao = null,
      // === VOUCHER-2: danh sách mã voucher (ví voucher của khách) — tối đa N (Cài đặt voucher_toi_da); discount_code = MỘT mã khuyến mãi chung ===
      vouchers = null,
      // === CT-1b: đơn chương trình đặc biệt (chỉ quầy) — mức / % / số món miễn do máy chủ đọc từ Cài đặt, không từ thân yêu cầu ===
      chuong_trinh_id = null,
    } = req.body;

    // P3 (H, chủ quán chốt 22.10): một đơn KHÔNG trả kết hợp tiền mặt + chuyển khoản; tài khoản + MỘT cách cho phần còn lại thì được.
    if (Number(cash_amount) > 0 && Number(transfer_amount) > 0) {
      return res.status(400).json({ error: "Một đơn chỉ trả tiền mặt HOẶC chuyển khoản, không kết hợp", code: "TRA_KET_HOP" });
    }
    // CT-1b: đơn chương trình — cửa riêng TRƯỚC các phép kiểm khác (chương trình chạy, chỉ quầy, đã xem giấy tờ, không gộp, một ưu đãi, ngày sinh,
    // lượt); máy chủ tách N đơn vị đầu (món người được miễn) thành dòng số lượng 1. Chốt phiên dùng bản chụp lúc tạo phiên (phien.ctChup).
    // COMBO-1a soát 1 (K4): combo_so / combo_gia / combo_ct là dấu NỘI BỘ của moCombo — xoá khỏi mọi dòng màn hình gửi TRƯỚC mọi chỗ đọc (kể cả kiemDonCt).
    let items = Array.isArray(itemsGui) ? itemsGui.map(combo.boDauNoi) : itemsGui, ct = null, combos = [];
    // COMBO-1a: dòng combo → các món thật mang phần giá chia (combo.moCombo). Không gộp với chương trình người (Q9). Chốt phiên đọc bản chụp lúc tạo.
    if (Array.isArray(items) && items.some(combo.laDongCombo)) {
      if (chuong_trinh_id != null) return res.status(400).json({ error: "Đơn có combo không dùng chung chương trình khác", code: "COMBO_KHONG_GOP" });
      const ngayCb = String(phien?.taoLuc || getNow()).slice(0, 10), kenhCb = phien?.kenh === "app" ? "app" : "quay";
      const kq = await combo.moCombo({ query, queryOne }, items, { layCombo: combo.layComboCua({ query, queryOne }, phien, ngayCb, kenhCb) });
      if (kq.loi) return res.status(400).json(kq.loi);
      ({ items, combos } = kq);
    }
    if (chuong_trinh_id != null) {
      const kq = await chuongTrinh.kiemDonCt({ queryOne }, { ...req.body, items }, phien, { getNow, normalizePhone });   // items đã bỏ dấu nội bộ
      if (kq.loi) return res.status(400).json(kq.loi);
      ({ ct, items } = kq);
    }
    // NAP-1: đơn nạp = MỘT gói nạp, đơn riêng, có khách (SĐT đã chuẩn hoá — cùng biểu thức với chỗ ghi ví, SO-LUONG-1), chỉ tiền mặt / CK:
    // không ví / ví mẹ (vòng nạp bằng ví), không mã, không phí giao, không nợ. Chặn gộp (không tách dòng): giảm hạng / mã / điểm / huỷ / đền
    // của đơn món khỏi phải tách phần nạp — một vị từ `goi_nap_id` đủ cho mọi luật.
    if (goi_nap_id != null) {
      if (!normalizePhone(customer_phone)) {
        return res.status(400).json({ error: "Nạp tiền cần chọn khách (SĐT)", code: "NAP_CAN_KHACH" });
      }
      if ((Array.isArray(items) && items.length) || package_buy || membership_buy || customer_package_id || giao) {
        return res.status(400).json({ error: "Nạp tiền làm đơn riêng — không gộp với món, gói hay thẻ", code: "NAP_KHONG_GOP" });
      }
      // KH-NAP-1 (phiếu điểm 4): mã / voucher ở bước TÍNH THỬ (tinh-thu, báo giá App) → luật VOUCHER-2 sẵn có cho dòng không giảm (MA_KHONG_AP_MON_THUONG,
      // báo ở ma_loi / voucher_loi); đơn ghi thật / tạo phiên vẫn chặn cứng như NAP-1.
      if (Number(debt_amount) > 0 || Number(shipping_fee) > 0
        || (!phien?.tinhThu && (discount_code || (Array.isArray(vouchers) && vouchers.length)))) {
        return res.status(400).json({ error: "Nạp tiền chỉ trả tiền mặt hoặc chuyển khoản — không trừ tài khoản, không mã, không ghi nợ, không phí giao",
          code: "NAP_CHI_TIEN_MAT_QR" });
      }
    }
    // QUA-TANG-1: gift card = đơn riêng như gói nạp, chỉ tiền thật (B1); số thẻ nguyên 1..SO_THE_TOI_DA. Mệnh giá / thẻ KM cần khách / trần: khối dòng gift.
    if (gift_card != null) {
      if ((Array.isArray(items) && items.length) || package_buy || membership_buy || customer_package_id || giao || goi_nap_id != null) {
        return res.status(400).json({ error: "Gift card làm đơn riêng — không gộp với món, gói, thẻ hay nạp", code: "GIFT_KHONG_GOP" });
      }
      if (Number(debt_amount) > 0 || Number(shipping_fee) > 0
        || (!phien?.tinhThu && (discount_code || (Array.isArray(vouchers) && vouchers.length)))) {
        return res.status(400).json(loiTienThat({ gift_card }));
      }
      const sl = Number(gift_card.so_luong);
      if (!(Number.isInteger(sl) && sl >= 1 && sl <= giftCard.SO_THE_TOI_DA)) {
        return res.status(400).json({ error: `Số gift card mỗi đơn từ 1 đến ${giftCard.SO_THE_TOI_DA}`, code: "GIFT_CARD_KHONG_HOP_LE" });
      }
    }
    // KH-NAP-1: đơn có gói nạp / thẻ hạng không trừ số dư (khách, mẹ) dưới mọi dạng — MỘT vị từ với giuCho.taoPhien; đứng TRƯỚC cổng PIN / payOS.
    const tienThat = loiTienThat({ goi_nap_id, membership_buy, gift_card });
    if (tienThat && (Number(balance_amount) > 0 || Number(parent_balance_amount) > 0 || payment_method === "balance")) {
      return res.status(400).json(tienThat);
    }
    // P3 (Q1a): cổng "chuyển khoản chỉ qua QR, trừ tài khoản chỉ qua phiên có PIN" nay ở cửa chặn `taoDon` (BO-MAN-CU-1), luôn chạy.

    // Validate — cho phép items rỗng nếu đang mua gói / mua thẻ hội viên
    if ((!items || !Array.isArray(items) || items.length === 0) && !package_buy && !membership_buy && goi_nap_id == null && gift_card == null) {
      return res
        .status(400)
        .json({ error: "Đơn hàng phải có ít nhất 1 sản phẩm" });
    }
    // BAN-HANG-1: có `membership_buy` thì phải đủ hạng thẻ + SĐT đã chuẩn hoá (cùng khuôn cổng gói dưới) — cổng cũ chỉ chạy khi có `tier_id`
    // nên `{}` lọt: 1 món → đơn thường, `items: []` → đơn rỗng 0đ. SĐT chuẩn hoá vì khối ghi thẻ (`membershipTier && phone`) đòi `phone` (SO-LUONG-1).
    // HANG-1: phải chọn GÓI (so_thang) — gói khớp, giá, cách có hạng kiểm ở khối dòng thẻ bên dưới.
    if (membership_buy && !(membership_buy.tier_id && membership_buy.so_thang && normalizePhone(customer_phone))) {
      return res.status(400).json({ error: "Mua thẻ cần chọn hạng thẻ, gói và khách hàng", code: "THE_MUA_THIEU_THONG_TIN" });
    }
    // P26c (A3): một đơn vừa MUA gói mới vừa LẤY từ gói cũ thì trừ lượt cả hai gói — không cho, tách làm hai đơn.
    if (customer_package_id && package_buy && items.some((i) => i.from_package)) {   // gia hạn (bật gói cũ, không lấy) vẫn được
      return res.status(400).json({ error: "Một đơn không thể vừa mua gói mới vừa lấy từ gói cũ — hãy tách làm hai đơn",
        code: "GOI_MUA_VA_LAY_CUNG_DON" });
    }
    // SO-LUONG-1: mua gói phải đủ mã gói + SĐT khách — `package_buy: {}` lọt cổng `!package_buy` ở vòng món (`{}` truthy) nên món từ
    // gói 0đ mà không gói nào bị trừ lượt; thiếu SĐT thì thu tiền mà không tạo gói khách (khối tạo gói đòi `phone` = SĐT ĐÃ CHUẨN HOÁ —
    // kiểm giá trị thô thì `" "` lọt, soát độc lập vòng 1 bắt). Số gói nguyên ≥ 1
    // (`0.002` → gói 600đ), thiếu → 1 như cũ; `0` / "" nay 400. MỘT biến `pkgQty` cho cả tiền gói và vòng tạo gói (hết đường song song).
    if (package_buy && !(package_buy.package_id && normalizePhone(customer_phone))) {
      return res.status(400).json({ error: "Mua gói cần chọn gói và khách hàng", code: "GOI_MUA_THIEU_THONG_TIN" });
    }
    const pkgQty = Number(package_buy?.pkg_qty ?? 1);
    if (package_buy && !soNguyenDuong(pkgQty)) {
      return res.status(400).json({ error: "Số gói mua phải là số nguyên từ 1", code: "SL_KHONG_HOP_LE" });
    }
    // P22-23 (chủ quán chốt): mua gói / thẻ (cả gia hạn gói) phải THU ĐỦ — không ghi nợ, không "chờ thu". CÙNG vị từ quyết
    // trạng thái tiền ở dưới (`debt_amount > 0` → partial / pending); không tin `payment_status` máy khách gửi.
    if ((package_buy || membership_buy) && debt_amount > 0) {
      return res.status(400).json({ error: "Mua gói / thẻ hội viên phải thu đủ tiền — không ghi nợ, không để chưa thu",
        code: "GOI_THE_CHUA_THU_DU" });
    }
    // GIAO-1 (D): đơn giao thu đủ TRƯỚC rồi mới gọi xe (CÙNG vị từ nợ như gói / thẻ); phí ship = phí máy chủ đã báo (chốt phiên: bỏ qua hạn —
    // tiền khách đã về). Ghi chuyến + giành báo phí ở trong giao dịch dưới.
    let baoPhiGiao = null;
    if (giao) {
      if (debt_amount > 0) return res.status(400).json({ error: "Đơn giao phải thu đủ tiền trước khi giao", code: "GIAO_PHAI_THU_DU" });
      baoPhiGiao = await giaoHang.docBaoPhiDon(giao, { boQuaHan: !!phien && !phien.chiTinh, kiemNguoiNhan: !phien?.tinhThu });
      if (baoPhiGiao.loi) return res.status(400).json(baoPhiGiao.loi);
    }

    // Lấy thông tin sản phẩm và tính tổng
    const orderItems = [];
    let subtotal = 0;

    // ═══ POS-CONGDON-v1 · LO 3: goi phai DUNG CHU ════════════════════════
    // Truoc day tru luot theo ma goi gui len ma khong kiem chu. Nhan vien
    // chon nham khach la luot bi tru vao goi NGUOI KHAC, va nguoi bi tru
    // khong biet gi cho toi luc den lay hang ma may bao het luot.
    // Chan o DAY, truoc vong lap mon, vi vong lap moi la noi tinh 0d.
    if (customer_package_id) {
      const goiKH = await queryOne(
        `SELECT id, customer_phone, status, total_qty, delivered_qty
           FROM pos_customer_packages WHERE id = ?`,
        [customer_package_id],
      );
      if (!goiKH) {
        return res.status(400).json({
          error: "Khong tim thay goi nay. Hay chon lai goi cua khach.",
          code: "GOI_KHONG_TON_TAI",
        });
      }
      const sdtDon = normalizePhone(customer_phone);
      const sdtGoi = normalizePhone(goiKH.customer_phone);
      if (!sdtDon || sdtDon !== sdtGoi) {
        return res.status(400).json({
          error:
            "Goi nay thuoc ve khach khac, khong dung cho don nay duoc. " +
            "Hay chon lai dung khach, hoac bo cac mon lay tu goi ra khoi gio.",
          code: "GOI_KHONG_DUNG_CHU",
        });
      }
      if (goiKH.status !== "active") {
        return res.status(400).json({
          error: `Goi cua khach dang o trang thai "${goiKH.status}", khong dung duoc.`,
          code: "GOI_HET_HIEU_LUC",
        });
      }
      const conLai = Number(goiKH.total_qty || 0) - Number(goiKH.delivered_qty || 0);
      if (conLai <= 0) {
        return res.status(400).json({
          error: "Goi cua khach da giao het luot.",
          code: "GOI_HET_LUOT",
        });
      }
    }
    // ═══ het POS-CONGDON-v1 · LO 3 ═══════════════════════════════════════

    // ═══ POS-AUTHZ-v1: mon nao duoc phep lay tu goi ══════════════════════
    // Man ban hang da kiem viec nay (Sales.jsx:77) nhung MAY CHU thi chua —
    // khach co goi TRA, khai lay NUOC EP tu goi thi van duoc 0d.
    // null = goi khong khai danh sach mon -> KHONG kiem, cho qua nhu cu
    //        (goi cu tao truoc khi co tinh nang nay van ban binh thuong).
    let monDuocLayTuGoi = null;
    let dsGoi = [];   // GOI-1: danh sách loại kèm SL đã cài — chặn theo loại
    {
      let dsJson = null;
      if (customer_package_id) {
        const g = await queryOne(
          `SELECT p.package_items FROM pos_customer_packages cp
             JOIN pos_packages p ON p.id = cp.package_id
            WHERE cp.id = ?`,
          [customer_package_id],
        );
        dsJson = g?.package_items || null;
      } else if (package_buy && package_buy.package_id) {
        const p = await queryOne(
          "SELECT package_items FROM pos_packages WHERE id = ?",
          [package_buy.package_id],
        );
        dsJson = p?.package_items || null;
      }
      if (dsJson) {
        try {
          const ds = typeof dsJson === "string" ? JSON.parse(dsJson) : dsJson;
          if (Array.isArray(ds) && ds.length) {
            dsGoi = ds;
            monDuocLayTuGoi = new Set(
              ds.map((i) => `${i.sx_product_type}_${i.sx_product_id}`),
            );
          }
        } catch (e) {
          // Danh sach hong thi KHONG kiem — tha cho qua con hon chan nham
          // ca quay vi mot dong du lieu loi.
          console.error("package_items khong doc duoc:", e.message);
        }
      }
    }
    // ═══ het POS-AUTHZ-v1 · doc danh sach ════════════════════════════════

    for (const item of items) {
      let product;
      if (item.sx_product_type && item.sx_product_id !== undefined) {
        product = await queryOne(
          "SELECT * FROM pos_products WHERE sx_product_type = ? AND sx_product_id = ? AND is_active = 1",
          [item.sx_product_type, item.sx_product_id],
        );
      } else {
        product = await queryOne(
          "SELECT * FROM pos_products WHERE id = ? AND is_active = 1",
          [item.product_id],
        );
      }

      if (!product) {
        return res
          .status(400)
          .json({ error: "Sản phẩm không tồn tại hoặc đã ngừng bán" });
      }
      // SP từ gói (from_package=true) cho phép price=0
      if (!item.from_package && product.price <= 0) {
        return res
          .status(400)
          .json({ error: `Sản phẩm ${product.name} chưa có giá bán` });
      }

      // GOI-1 (A2): món lấy từ gói SL nguyên ≥ 1 — dòng âm cùng loại sẽ triệt tiêu phần vượt khi cộng "xin" theo loại. SO-LUONG-1: mở
      // cho MỌI món (0,5 / −1 làm tiền đơn giảm), một phép; mã GOI-1 giữ cho món từ gói. Ghi / cộng lượt dùng `sl` (số đã kiểm) — SL
      // dạng chuỗi (" 5") mà ghi bản gốc thì nối chuỗi.
      const sl = Number(item.quantity);
      if (!soNguyenDuong(sl)) {
        return res.status(400).json({ error: `Số lượng của ${product.name} phải là số nguyên từ 1`,
          code: item.from_package ? "GOI_SL_KHONG_HOP_LE" : "SL_KHONG_HOP_LE" });
      }

      // POS-DOIKHACH-v1: khai "lay tu goi" thi PHAI noi ro goi nao.
      // Thieu ma goi ma van cho 0d chinh la ke ho lam hang ra khoi cua,
      // khong thu tien, va KHONG goi nao bi tru luot (orders.js ~917).
      // Chan o day la tang cuoi: du man hinh co sot, tien van khong mat.
      // POS-CONGDON-v1: them ngoai le `package_buy`. Khach MUA GOI roi lay hang
      // ngay trong cung don thi goi chua ton tai nen chua co ma — nhung don van
      // hop le, may chu se tao goi va tru luot lan 1 o cuoi (orders.js ~951).
      if (item.from_package && !customer_package_id && !package_buy) {
        return res.status(400).json({
          error:
            `Sản phẩm ${product.name} khai là lấy từ gói nhưng không kèm gói nào. ` +
            `Hãy chọn lại gói của khách, hoặc bỏ món này ra khỏi giỏ.`,
          code: "TU_GOI_NHUNG_THIEU_GOI",
        });
      }

      // ═══ POS-AUTHZ-v1 · CONG DONG O DAY ════════════════════════════════
      // `item.from_package` chi la DE NGHI cua to khai. May chu xac nhan lai
      // mon do co that su nam trong goi khong roi moi cho 0d.
      if (item.from_package && monDuocLayTuGoi) {
        const khoaMon = `${product.sx_product_type}_${product.sx_product_id}`;
        if (!monDuocLayTuGoi.has(khoaMon)) {
          return res.status(400).json({
            error:
              `Sản phẩm ${product.name} KHÔNG nằm trong gói của khách, ` +
              `không thể lấy từ gói. Hãy bỏ món này ra khỏi giỏ hoặc bán như hàng lẻ.`,
            code: "MON_KHONG_TRONG_GOI",
          });
        }
      }
      // Gia 0 den tu BIEN NAY — da qua het cac phep kiem — chu KHONG den
      // thang tu co cua to khai. Day la khac biet that, khong phai doi ten.
      const layTuGoi = !!item.from_package;

      // Mix mode: SP từ gói → 0đ, SP lẻ → giá thường. TOPPING-1: topping đứng một mình = bán riêng (giá bán riêng, không có → 400).
      const rieng = layTuGoi || item.combo_so ? null : giaBanRieng(product);
      if (rieng?.loi) return res.status(rieng.loi.status).json(rieng.loi.body);
      // CO-LY-1: máy chủ tự tra giá theo (món, cỡ) — không gửi cỡ = cỡ Thường; gói chỉ lấy cỡ Thường (chủ quán chốt 11.12).
      const co = await coLy.traCo({ query, queryOne }, product, item.co);
      if (co.loi) return res.status(co.loi.status).json(co.loi.body);
      if (layTuGoi && co.co_ma && co.co_ma !== coLy.CO_GOC) {
        return res.status(400).json({ error: `Gói chỉ lấy cỡ Thường — ${product.name} cỡ khác bán như hàng lẻ`, code: "GOI_CHI_CO_THUONG" });
      }
      const unitPrice = item.combo_so ? item.combo_gia : layTuGoi ? 0 : rieng ? rieng.gia : co.gia;   // COMBO-1a: phần giá chia moCombo gắn (dấu màn hình gửi đã bỏ ở cửa)
      const itemTotal = unitPrice * sl;
      subtotal += itemTotal;

      orderItems.push({
        product_id: product.id,
        product_code: product.code,
        product_name: coLy.tenCo(product.name, co.co_ten_ngan),   // CO-LY-1: "Trà (L)" — bill, lịch sử, danh sách đơn đọc thẳng tên dòng
        co_ma: co.co_ma, co_ten: co.co_ten, co_ten_ngan: co.co_ten_ngan,
        unit: product.unit || 'túi',
        quantity: sl,
        unit_price: unitPrice,
        total_price: itemTotal,
        sx_product_type: product.sx_product_type,
        sx_product_id: product.sx_product_id,
        from_package: !!item.from_package,
        is_special_group: !!product.is_special_group,
        note: item.note ? String(item.note).trim().slice(0, 200) : null,
        tich_diem: batDiem(product) && (!item.combo_so || item.combo_ct.tich_diem) ? heSoMon(product) : 0,   // DIEM-MON-1: cờ món LÚC BÁN; DIEM-HESO-2: bật = hệ số món lúc bán (DIEM-HESO-3: 1 … 10 bậc 0,5; đợt áp sau); COMBO-1a: combo tắt tích điểm → món trong combo 0
        ...(item.combo_so ? { combo_so: item.combo_so, combo_ct: item.combo_ct } : {}),
      });
      // CT-1b: dữ liệu món cho phép tính chương trình (không ghi vào đơn — câu INSERT liệt kê cột): nhóm, giá cỡ Thường, topping, công tắc của món.
      if (ct) Object.assign(orderItems[orderItems.length - 1], { ct_mon: product.id, ct_nhom: product.category, ct_goc: Number(product.price),
        ct_topping: laTopping(product), ct_khong: Number(product.khong_vao_ct) === 1 });
      // TOPPING-1: topping của ly → dòng riêng ngay sau dòng cha, giá tra ở DB (không tin giá màn gửi), kiểm danh sách của món + số phần.
      const tp = await dongTopping(queryOne, { cha: product, ds: item.topping, sl, viTri: orderItems.length - 1, batDiem });
      if (tp.loi) return res.status(tp.loi.status).json(tp.loi.body);
      for (const d of tp.dong) { if (item.combo_so) d.combo_so = item.combo_so; orderItems.push(d); subtotal += d.total_price; }   // COMBO-1a: topping trong combo giá thường, mang số combo
    }

    // Mua gói → thêm line item cho gói
    // P26c (A6): số lượt theo gói ĐÃ CÀI (pos_packages.total_qty), bỏ qua số màn hình gửi; lấy ngay không vượt số lượt (A2).
    let soLuotGoi = 0;
    if (package_buy && package_buy.package_id) {
      const pkg = await queryOne('SELECT * FROM pos_packages WHERE id = ? AND is_active = 1', [package_buy.package_id]);
      if (!pkg) return res.status(400).json({ error: 'Gói sản phẩm không tồn tại' });
      soLuotGoi = Number(pkg.total_qty) || 0;
      if (soLuotGoi <= 0) return res.status(400).json({ error: 'Gói chưa cài số lượt — sửa gói ở Cài đặt trước khi bán', code: 'GOI_CHUA_CAI_LUOT' });
      if (orderItems.reduce((s, i) => s + (i.from_package ? i.quantity : 0), 0) > soLuotGoi) {
        return res.status(400).json({ error: `Gói chỉ có ${soLuotGoi} lượt — lấy ngay vượt số lượt`, code: 'GOI_HET_LUOT' });
      }
      // GOI-1 (A2): lấy ngay cũng không vượt từng loại — gói chưa có, đã lấy = 0; mua nhiều gói thì lấy ngay đổ vào gói đầu.
      const vuotMua = vuotTheoLoai(dsGoi, [], orderItems.filter((i) => i.from_package));
      if (vuotMua) return res.status(400).json(vuotMua);
      subtotal += pkg.price * pkgQty;
      orderItems.push({
        product_id: -pkg.id,
        product_code: pkg.code,
        product_name: `📦 ${pkg.name} (${soLuotGoi} ${pkg.unit})`,
        unit: 'gói',
        quantity: pkgQty,
        unit_price: pkg.price,
        total_price: pkg.price * pkgQty,
        sx_product_type: null,
        sx_product_id: null,
        is_package_item: true,
        tich_diem: batDiem(pkg) ? 1 : 0,   // DIEM-MON-1
      });
    }

    // TIER-1c: Mua thẻ hội viên → thêm line item cho thẻ (giống hệt cách mua gói)
    // HANG-1: bán theo GÓI — hạng `ban` đang bật, gói khớp số tháng + đang bán + có giá (goiBanDuoc, cùng vị từ với App KH /hang); giá dòng =
    // giá gói MÁY CHỦ TRA (không đọc giá máy khách). Khách đang có hạng còn hạn THỨ BẬC CAO HƠN → chặn; cùng hạng → cho (hạn cộng nối ở sổ).
    let membershipTier = null;
    let membershipGoi = null;
    if (membership_buy && membership_buy.tier_id) {
      membershipTier = await queryOne('SELECT * FROM pos_membership_tiers WHERE id = ? AND is_active = 1', [membership_buy.tier_id]);
      if (!membershipTier) return res.status(400).json({ error: 'Hạng thành viên không tồn tại hoặc đã bị xóa' });
      if (membershipTier.cach_co !== 'ban') {
        return res.status(400).json({ error: `Hạng ${membershipTier.name} chỉ chủ quán cấp, không bán`, code: 'HANG_CHI_CAP' });
      }
      membershipGoi = goiBanDuoc(membershipTier).find((g) => g.so_thang === Number(membership_buy.so_thang));
      if (!membershipGoi) {
        return res.status(400).json({ error: `Gói ${membership_buy.so_thang} tháng của hạng ${membershipTier.name} chưa bán (chưa có giá hoặc đang tắt)`, code: 'GOI_HANG_KHONG_BAN' });
      }
      const hangDangCo = await getMembershipStatus(query, queryOne, getNow, normalizePhone(customer_phone));
      if (isTierUsable(hangDangCo.status) && hangDangCo.thu_bac > Number(membershipTier.sort_order)) {
        return res.status(400).json({ error: `Khách đang có hạng ${hangDangCo.tier_name} cao hơn — không bán hạng ${membershipTier.name}`, code: 'DA_CO_HANG_CAO_HON' });
      }
      const cardPrice = membershipGoi.gia;
      subtotal += cardPrice;
      orderItems.push({
        product_id: ID_THE_TU - membershipTier.id, // né trùng với product_id thường và -pkg.id
        product_code: `THE-${membershipTier.name}`,
        product_name: `🎟️ Thẻ hội viên ${membershipTier.name} · ${membershipGoi.so_thang} tháng`,
        unit: 'thẻ',
        quantity: 1,
        unit_price: cardPrice,
        total_price: cardPrice,
        sx_product_type: null,
        sx_product_id: null,
        is_membership_item: true,
        tich_diem: batDiem(membershipTier) ? 1 : 0,   // DIEM-MON-1: một cờ cho cả hạng
      });
    }

    // NAP-1: gói nạp → MỘT dòng hàng, giá = "khách trả" máy chủ tra (gói đang bật); product_id −2000000 − id (ngoài dải gói / thẻ).
    let goiNap = null;
    if (goi_nap_id != null) {
      goiNap = await queryOne("SELECT * FROM pos_goi_nap WHERE id = ? AND is_active = 1", [goi_nap_id]);
      if (!goiNap) return res.status(400).json({ error: "Gói nạp không có hoặc đang tắt", code: "GOI_NAP_KHONG_CO" });
      subtotal += goiNap.khach_tra;
      orderItems.push({
        product_id: ID_NAP_TU - goiNap.id,
        product_code: `NAP-${goiNap.id}`,
        product_name: tenDongNap(goiNap),   // KH-NAP-1: một chỗ dựng tên (viKhach.js) — thân đơn App chưa trả dùng lại
        unit: "gói",
        quantity: 1,
        unit_price: goiNap.khach_tra,
        total_price: goiNap.khach_tra,
        sx_product_type: null,
        sx_product_id: null,
        is_nap_item: true,
      });
    }

    // QUA-TANG-1: gift card → MỘT dòng hàng (dải con của dải nạp: ID_GIFT_TU − mã mệnh giá — mọi khoá đơn nạp tự áp), giá = "khách trả" máy chủ tra.
    let giftBan = null;   // { mg, soLuong, km }
    if (gift_card != null) {
      const mg = await giftCard.menhGiaBan(gift_card.menh_gia_id);
      if (!mg) return res.status(400).json({ error: "Mệnh giá gift card không có hoặc đang tắt", code: "GIFT_KHONG_BAN" });
      giftBan = { mg, soLuong: Number(gift_card.so_luong), km: mg.vao_tk > mg.khach_tra };
      const sdtMua = normalizePhone(customer_phone);
      if (giftBan.km && !sdtMua) {
        return res.status(400).json({ error: "Thẻ khuyến mãi cần chọn khách (SĐT)", code: "GIFT_KM_CAN_KHACH" });
      }
      const tran = await giftCard.kiemTranKm({ queryOne }, sdtMua, giftBan.km ? giftBan.soLuong : 0);   // báo sớm; khoá thật trong giao dịch
      if (tran) return res.status(tran.status).json(tran.body);
      subtotal += mg.khach_tra * giftBan.soLuong;
      orderItems.push({
        product_id: giftCard.ID_GIFT_TU - mg.id,
        product_code: `GIFT-${mg.id}`,
        product_name: giftCard.tenDong(mg),
        unit: "thẻ",
        quantity: giftBan.soLuong,
        unit_price: mg.khach_tra,
        total_price: mg.khach_tra * giftBan.soLuong,
        sx_product_type: null,
        sx_product_id: null,
        is_nap_item: true,
      });
    }

    // CT-1b: giá từng dòng theo chương trình (hàm thuần tinhChuongTrinh) — giá gốc tra DB ở vòng trên, bản chụp ct; số màn hình gửi không đọc.
    let ketQuaCt = null;
    if (ct) {
      // CT-1c (mục 8): chốt phiên → danh sách món / topping "không vào chương trình" theo BẢN CHỤP lúc tạo phiên (Q9) — chủ quán bật công tắc món trong lúc khách
      // đang chuyển tiền thì đơn vẫn chốt đúng số khách đã trả. Phiên tạo trước bản này (bản chụp không có mon_khong) và đơn không qua phiên: công tắc hiện tại.
      if (ct.mon_khong) for (const it of orderItems) it.ct_khong = ct.mon_khong.includes(it.product_id);
      ct = { ...ct, mon_khong: orderItems.filter((it) => it.ct_khong).map((it) => it.product_id) };
      ketQuaCt = tinhChuongTrinh(orderItems.map((it) => ({ unit_price: it.unit_price, quantity: it.quantity, cha: it.cha ?? null, ten: it.product_name,
        mon_id: it.ct_mon, nhom: it.ct_nhom, gia_goc: it.ct_goc, la_topping: it.ct_topping, khong_vao_ct: it.ct_khong })), ct);
      if (ketQuaCt.loi) return res.status(400).json(ketQuaCt.loi);
      orderItems.forEach((it, i) => Object.assign(it, { gia_ct: ketQuaCt.gia[i], ct_phan: ketQuaCt.phan[i] }));
    }
    const giamCt = ketQuaCt ? ketQuaCt.tien_mien + ketQuaCt.tien_giam : 0;

    // === Phase B: Tính chiết khấu ===
    let finalDiscountType = discount_type;
    let finalDiscountValue = discount_value;
    let finalDiscountAmount = 0;
    let finalDiscountCode = null; // P26c (D3): chỉ lưu mã khi mã THẬT SỰ được áp
    let discountCodeId = null;
    let discountCodeScope = 'order'; // Bước 5: 'order' | 'item' — mặc định 'order' khớp hành vi cũ
    let discountCodeGroupId = null;
    let maTran = 0;     // UUDAI-1: max_discount của mã đã áp
    let maLoi = null;   // UUDAI-1: mã gõ vào mà không áp — tinh-thu báo cho giỏ (lời + code), POST / vẫn bỏ mã như cũ (D3 thu_P26c)

    // VOUCHER-2 (luật 10.11): mã / voucher chỉ tính trên MÓN THƯỜNG — không thẻ hạng, gói trả trước, gói nạp. MỘT vị từ cho mã chung + voucher.
    const khongGiam = (it) => !!(it.is_package_item || it.is_membership_item || it.is_nap_item);
    const tienMonThuong = orderItems.reduce((s, it) => s + (khongGiam(it) ? 0 : it.gia_ct != null ? it.gia_ct * it.quantity : it.total_price), 0);   // CT-1b: theo giá chương trình
    // VOUCHER-2: mã có dòng ví voucher (pos_voucher_grants) là VOUCHER — kể cả App / quầy cũ gửi ở ô mã (tương thích ngược: đơn vẫn ghi
    // discount_code như trước, nên hoàn lượt / bất biến I13 / hoá đơn đọc như cũ). Còn lại = mã khuyến mãi chung.
    if (vouchers != null && !(Array.isArray(vouchers) && vouchers.length <= VOUCHER_TOI_DA.tran && vouchers.every((v) => typeof v === "string" && v.trim() && v.length <= 32))) {
      return res.status(400).json({ error: "Danh sách voucher không hợp lệ", code: "VOUCHER_SAI_DANG" });
    }
    const maVoucher = [...new Set((vouchers || []).map((v) => v.trim().toUpperCase()))];
    let maChungGui = discount_code ? String(discount_code).trim() : null;
    let voucherOMa = null;   // voucher gửi ở ô mã (đường cũ) — ghi vào discount_code của đơn
    if (maChungGui && await queryOne("SELECT 1 AS co FROM pos_voucher_grants WHERE UPPER(code) = UPPER(?) LIMIT 1", [maChungGui])) {
      voucherOMa = maChungGui.toUpperCase();
      if (!maVoucher.includes(voucherOMa)) maVoucher.unshift(voucherOMa);
      maChungGui = null;
    }

    // Ưu tiên 1: Mã chiết khấu
    if (maChungGui) {
      const codeRecord = await queryOne(
        "SELECT * FROM pos_discount_codes WHERE UPPER(code) = UPPER(?) AND is_active = 1",
        [maChungGui],
      );

      if (codeRecord) {
        // P20b: voucher sinh từ mã in bill (dữ liệu cũ: cùng `code` với dòng pos_signup_codes ĐÃ claim; từ VOUCHER-2: mã riêng nối
        // mã bill qua grant khach_moi — cả hai tra trong maBillCuaVoucher) chỉ dùng được khi đơn gốc còn
        // completed + paid — cùng hàm kiểm với /claim, /nhan-diem. `claimed_at IS NOT NULL`: mã tay / voucher đổi điểm có thể
        // trùng chữ với mã bill chưa claim (mỗi nguồn chỉ kiểm trùng trong bảng mình) — không được chặn nhầm. Trả về TRƯỚC
        // giao dịch → không tạo đơn, used_count không tăng.
        const maBill = await maBillCuaVoucher(codeRecord.code);   // VOUCHER-2: cùng hàm với kiemVoucherDon (voucher mới qua grant khach_moi)
        if (maBill) {
          const kqDon = await kiemDonCuaMa(maBill);
          if (kqDon.loi) return res.status(400).json({ error: kqDon.loi.error, code: "MA_DON_GOC_KHONG_HOP_LE" });
        }
        // Kiểm tra hiệu lực
        // BUG-FIX (09.08.2026): trước đây dùng new Date().toISOString() = giờ UTC, lệch 7 tiếng
        // so với giờ Việt Nam — sửa bằng cách dùng đúng hàm dùng chung getToday() (đã có sẵn
        // trong helpers.js, đang được reports.js dùng đúng) thay vì tự viết lại logic tính ngày.
        // SUA-TIEN-1 P10 (chủ quán duyệt 23.12): phiên QR xét hạn mã theo NGÀY TẠO phiên (như đợt, Giờ vàng, voucher bên dưới) — QR đã báo giá có mã thì chốt đúng giá QR.
        const today = phien?.taoLuc ? String(phien.taoLuc).slice(0, 10) : getToday();
        let codeValid = true;

        if (codeRecord.valid_from && today < codeRecord.valid_from)
          codeValid = false;
        if (codeRecord.valid_to && today > codeRecord.valid_to)
          codeValid = false;
        if (
          codeRecord.usage_limit > 0 &&
          codeRecord.used_count >= codeRecord.usage_limit
        )
          codeValid = false;
        // Bước 5: đơn tối thiểu CHỈ áp dụng cho voucher giảm-cả-đơn — voucher giảm-1-món
        // không có khái niệm đơn tối thiểu (đã chốt lúc thiết kế).
        if (codeRecord.discount_scope !== 'item' && codeRecord.min_order > 0 && tienMonThuong < codeRecord.min_order)
          codeValid = false;
        if (!codeValid) maLoi = { error: "Mã hết hạn, hết lượt hoặc đơn chưa đủ tối thiểu", code: "MA_KHONG_AP_DUNG" };
        if (codeValid && tienMonThuong <= 0) {
          codeValid = false;
          maLoi = { error: LOI_KHONG_MON_THUONG, code: "MA_KHONG_AP_MON_THUONG" };
        }

        if (codeValid) {
          maTran = Number(codeRecord.max_discount) || 0;
          finalDiscountType = codeRecord.discount_type;
          finalDiscountValue = codeRecord.discount_value;
          finalDiscountCode = codeRecord.code;
          discountCodeId = codeRecord.id;
          discountCodeScope = codeRecord.discount_scope === 'item' ? 'item' : 'order';
          discountCodeGroupId = codeRecord.applicable_group_id || null;
        }
      } else {
        maLoi = { error: "Mã không tồn tại hoặc đã tắt", code: "MA_KHONG_TON_TAI" };
      }
    }

    // Normalize phone (chuyển lên sớm hơn — TIER-2 cần biết khách là ai trước khi tính chiết khấu)
    const phone = normalizePhone(customer_phone);

    // ═══ POS-CONGDON-v1 · LO 2: thoi tin muc giam gui len ════════════════
    // discount_type / discount_value cua to khai KHONG BAO GIO duoc dung: khong co ma chiet khau hop le thi don khong giam theo muc
    // nao. KHACH-CK-1 (chu quan 29.10): bo chiet khau rieng tung khach — may chu thoi doc muc giam trong ho so khach; uu dai cua
    // khach chi con hang thanh vien (TIER-2 ben duoi), ma giam, Gio vang.
    if (!discountCodeId) {
      finalDiscountType = null;
      finalDiscountValue = 0;
    }
    // ═══ het POS-CONGDON-v1 · LO 2 ═══════════════════════════════════════
    const normalizedParentPhone = parent_phone ? normalizePhone(parent_phone) : null;
    // VI-ME-1: có SĐT mẹ hoặc tiền mẹ → máy chủ đối chiếu pos_customers TRƯỚC mọi chỗ đọc / giữ / trừ ví mẹ — chạy cả ở chế độ chỉ tính
    // (tạo phiên giữ chỗ, màn khách) và lúc chốt phiên (taoDon ghi thật). Sai mẹ → 403 KHONG_PHAI_TK_ME, chưa ghi gì.
    if (parent_phone || Number(parent_balance_amount) > 0) {
      const sai = await kiemTraMe(phone, parent_phone);
      if (sai) return res.status(sai.status).json(sai.body);
    }

    // === TIER-2: Giảm theo HẠNG THÀNH VIÊN (tầng cùng mức F2, tự động) ===
    // Bám ĐÚNG luật F2 đã có: đơn có dính Flash (flashApplied=true) → KHÔNG cộng giảm hạng,
    // giống hệt cách F2 chặn voucher %. Đơn không dính Flash thì hạng vẫn áp bình thường dù
    // Flash đang chạy ở chỗ khác. Server tự quyết (không tin client) — client CHỈ được hiển thị
    // trước, số thật luôn do server tính lại ở đây.
    let tierDiscountAmount = 0;
    let tierApplied = false;
    let appliedTierName = null; // hóa đơn: hiện đúng tên hạng thật của khách (KH tự đổi tên ở Cài đặt)
    const tiLeHang = new Map(); // UUDAI-1: món → % hạng; tiền giảm + giá hạng từng món do tinhUuDai tính (bên dưới)
    // GIAM-DOT-1: hạng ĐỌC trước Giờ vàng (Q1: dòng có đợt chỉ lấy Giờ vàng khi thấp hơn giá luật B — cần % hạng của khách).
    let tier = null, tenHangKhach = null, idHangKhach = null;
    if (phone) {
      try {
        const membership = await getMembershipStatus(query, queryOne, () => String(phien?.taoLuc || getNow()), phone);   // SUA-TIEN-1 P10: hạng theo giờ TẠO phiên
        if (isTierUsable(membership.status)) {
          tier = await queryOne(
            "SELECT discount_percent, special_discount_percent FROM pos_membership_tiers WHERE id = ?",
            [membership.tier_id],
          );
          tenHangKhach = membership.tier_name;
          idHangKhach = membership.tier_id;   // CT-1b: % hạng riêng của chương trình theo id hạng
        }
      } catch (tierErr) {
        console.error("⚠️ TIER-2: lỗi tính giảm hạng (bỏ qua, đơn vẫn chạy):", tierErr.message);
        tier = null;
      }
    }
    const tiLeKhach = (it) => (tier && !khongGiam(it) ? tiLeHangMon(tier, it.is_special_group) : 0); // KH-API-2: cùng hàm với /api/kh/menu (kẹp 0–90)
    // GIAM-DOT-1: đợt đang chạy theo kênh của đơn (App chỉ khi phiên App) + ngày VN (phiên: ngày TẠO phiên — Q3). Đọc hỏng → ném (đơn 500, không bán sai giá).
    const dotNgay = await docDotNgay({ query }, String(phien?.taoLuc || getNow()).slice(0, 10), phien?.kenh === "app" ? "app" : "quay");
    const dotMon = dotNgay.gia;
    // DIEM-HESO-3 (chủ quán 20.12, 4A): đợt nhân điểm cùng ngày / kênh → hệ số dòng = số LỚN hơn giữa hệ số món và k (không nhân dồn); dòng tắt điểm giữ 0.
    // MỘT vòng cho mọi dòng món / topping (product_id > 0); dòng gói / thẻ / nạp (product_id âm) giữ nguyên. Đợt không vào bản đồ giá.
    // CT-1b (kế hoạch 9.2): đơn chương trình bật tích điểm = như đơn thường → đợt NHÂN ĐIỂM vẫn áp (đơn tắt điểm: tien_hang_diem 0, hệ số không dùng tới).
    for (const it of orderItems) if (Number(it.product_id) > 0) it.tich_diem = heSoBan(it.tich_diem, dotNgay.diem.get(Number(it.product_id))?.he_so);
    // CT-1b (luật a): đơn chương trình không vào đợt GIẢM GIÁ.
    const dotCua = (it) => (ct || it.combo_so ? null : dotMon.get(Number(it.product_id)) || null);   // COMBO-1a (Q5): món / topping trong combo không vào đợt; dòng thẻ / gói / nạp mang product_id âm → không bao giờ trong đợt; dòng 0đ, khong_giam: banGia bỏ qua

    // === F2: Giảm FLASH (tầng 1, tự động) — tính trước mọi chiết khấu (phương án A) ===
    // Chỉ giảm món có (type,id) có mức Giờ vàng (GIOVANG-1: % hoặc giá còn lại TỪNG MÓN — flashState.mon_gia), và ĐANG trong giờ VN.
    // GIOVANG-1 Q4 (chủ quán 18.12): chốt phiên xét giờ TẠO phiên như đợt (giá khách thấy lúc đặt = giá chốt); đơn quầy không phiên: giờ tạo đơn.
    // Server tự quyết (không tin client). Lỗi đọc flash → coi như không flash (đơn vẫn chạy).
    let flashDiscountAmount = 0;
    let flashApplied = false;
    try {
      const flashState = await readFlashState(query, () => String(phien?.taoLuc || getNow()));
      if (!ct && flashState.is_flash_now && flashState.co_giam) {   // CT-1b: đơn chương trình không vào Giờ vàng
        const mucCua = (it) => (!it.combo_so && it.sx_product_type != null && it.sx_product_id != null ? flashState.mon_gia[`${it.sx_product_type}_${it.sx_product_id}`] || null : null);   // COMBO-1a (Q5): không vào Giờ vàng
        // GIAM-DOT-1 (Q1): dòng có mức mà có đợt chỉ lấy Giờ vàng khi giá Giờ vàng thấp hơn hẳn giá luật B (chonGioVang, giaHang.js).
        const gv = chonGioVang(orderItems.map((it) => ({ gia: it.unit_price, tiLe: tiLeKhach(it), dot: dotCua(it), muc: mucCua(it) })));
        // Hóa đơn (04.08.2026): flash_unit_price = giá Giờ vàng một đơn vị từng món; subtotal vẫn theo unit_price gốc.
        // GIOVANG-1 Q2 (chủ quán 18.12): tổng giảm = Σ (giá − giá Giờ vàng) × số lượng THEO DÒNG — khớp từng dòng hoá đơn và màn quầy.
        orderItems.forEach((it, i) => {
          if (gv[i] == null) return;
          it.flash_unit_price = gv[i];
          flashDiscountAmount += (it.unit_price - gv[i]) * it.quantity;
        });
        flashApplied = flashDiscountAmount > 0;
      }
    } catch (flashErr) {
      console.error("⚠️ F2: lỗi đọc flash (bỏ qua, đơn vẫn chạy):", flashErr.message);
      flashApplied = false;
      flashDiscountAmount = 0;
    }

    if (ct) {   // CT-1b (P1, P2): hạng chỉ khi công tắc bật — % riêng của chương trình theo hạng, trên giá chương trình
      if (tier && ct.cong_hang) {
        appliedTierName = tenHangKhach;
        for (const it of orderItems) tiLeHang.set(it, chuongTrinh.ptHangCt(ct, idHangKhach));
      }
    } else if (!flashApplied && tier) {
      appliedTierName = tenHangKhach;
      for (const it of orderItems) {
        if (khongGiam(it)) continue; // không giảm giá thẻ / gói / gói nạp
        tiLeHang.set(it, it.combo_ct ? chuongTrinh.ptHangCt(it.combo_ct, idHangKhach) : tiLeKhach(it));   // COMBO-1a (Q4): món combo — % riêng của combo (0 khi tắt cộng hạng); topping theo hạng thường
      }
    }

    // Ưu tiên 2 cũ (chiết khấu từ request, rồi chiết khấu riêng trong hồ sơ khách) đã bỏ — xem LO 2 ở trên.

    // Ưu tiên 3: Chiết khấu cũ (discount số cố định) - backward compatible
    // ═══ POS-CONGDON-v1: TAT duong nay ══════════════════════════════════
    // `discount` lay THANG tu to khai, khong co nguon nao kiem chung — khai
    // bao nhieu duoc giam bay nhieu. Man ban hang LUON gui 0 (Sales.jsx:29
    // khoi tao 0, khong cho nao dat khac), nen tat di khong doi gi o quay.
    // Giu lai khoi de thay ro da tat co chu y, khong phai vo tinh xoa.
    if (false && !finalDiscountType && discount > 0) {
      finalDiscountType = "fixed";
      finalDiscountValue = discount;
    }
    // ═══ het POS-CONGDON-v1 · LO 2b ═════════════════════════════════════

    // F2: đang flash → CHẶN voucher kiểu %. Voucher TIỀN vẫn được.
    // Áp dụng cho CẢ voucher giảm-1-món (Bước 5) vì đọc finalDiscountType từ codeRecord.discount_type
    // như cũ, không phân biệt scope — tái dùng đúng điều kiện có sẵn, không viết luật riêng.
    // COMBO-1b (D2): BÁO GIÁ của giỏ có combo để khối combo bên dưới gỡ mã % kèm lý do (mềm); đơn thật và giỏ không combo giữ 400 như cũ.
    const goMaMem = combos.length > 0 && !!phien?.tinhThu && !!discountCodeId;
    if (flashApplied && finalDiscountType === "percent" && finalDiscountValue > 0 && !goMaMem) {
      return res.status(400).json({
        error: "Đang Giờ vàng — chỉ dùng được voucher/giảm giá kiểu TIỀN, không dùng kiểu %.",
      });
    }

    // VOUCHER-2: kiểm từng voucher (chính chủ, đã dùng, hạn, N, ship, món thường, tối thiểu, flash, một voucher %, nhóm món). POST / chốt phiên → 400
    // từng mã, đơn không lưu; tinh-thu / báo giá App → MỀM (voucher hỏng bỏ ra, voucher_loi báo từng mã — cùng khuôn ma_loi).
    const finalShippingFee = baoPhiGiao ? baoPhiGiao.phi : Math.max(0, Number(shipping_fee) || 0);   // GIAO-1: đơn giao bỏ qua số màn hình gửi
    // Q16: chốt từ phiên → xét hạn voucher theo NGÀY TẠO PHIÊN (giá phiên đã tính có voucher; hết hạn trong lúc giữ vẫn dùng được) + không tính phần
    // chính phiên này đang giữ. Đơn quầy / tạo phiên / tinh-thu: hôm nay, mọi phiên đang giữ đều chặn.
    const ctxVoucher = { orderItems, khongGiam, tienMonThuong, phone, flashApplied, coGiao: !!baoPhiGiao && finalShippingFee > 0,
      homNay: phien?.taoLuc ? String(phien.taoLuc).slice(0, 10) : getToday(), boPhienId: phien?.id || null };
    const kv = await kiemVoucherDon(maVoucher, ctxVoucher);
    const dsVoucher = kv.ds;
    if (voucherOMa && !dsVoucher.some((v) => v.code.toUpperCase() === voucherOMa)) {   // ô mã cũ: MỀM ở mọi đường, báo ở ma_loi như mọi mã gõ vào (P26c D3)
      const l = kv.loi.find((x) => x.ma === voucherOMa);
      if (l.code === "MA_DON_GOC_KHONG_HOP_LE") return res.status(400).json({ error: l.error, code: l.code });   // P20b: ô mã cứng như trước VOUCHER-2
      if (l.code === "VOUCHER_DANG_GIU" && !phien?.tinhThu) return res.status(400).json({ error: l.error, code: l.code, ma: l.ma });   // Q16: báo rõ, không thu đủ giá
      maLoi = { error: l.error, code: l.code };
      kv.loi = kv.loi.filter((x) => x !== l);
      voucherOMa = null;
    }
    if (kv.loi.length && !phien?.tinhThu) return res.status(400).json(kv.loi[0]);
    // CT-1b (P11, P12): đơn chương trình chỉ nhận mã / voucher TIỀN cả đơn — mã % bị chặn, mã / voucher theo món là ưu đãi thứ hai.
    if (ct && (discountCodeId && finalDiscountType === "percent" || dsVoucher.some((v) => v.loai === "percent"))) {
      return res.status(400).json({ error: "Đơn chương trình không dùng mã / voucher giảm %", code: "CT_KHONG_VOUCHER_PT" });
    }
    if (ct && (discountCodeId && discountCodeScope === "item" || dsVoucher.some((v) => Array.isArray(v.dong)))) {
      return res.status(400).json({ error: "Đơn chương trình không dùng mã / voucher giảm theo món", code: "CT_MOT_UU_DAI" });
    }
    // COMBO-1a (Q6, chủ quán 26.12): đơn có combo chỉ nhận mã / voucher TIỀN cả đơn, và chỉ khi MỌI combo bật "dùng voucher". Báo giá MỀM: gỡ đúng mã / voucher
    // không nhận (ma_loi / voucher_loi kèm lý do), vẫn tính đúng tổng không có chúng, không tiêu; đơn thật / tạo phiên → 400.
    if (combos.length) {
      const lMa = discountCodeId ? loiVoucherCombo(combos, finalDiscountType !== "percent" && discountCodeScope !== "item") : null;
      if (lMa && !phien?.tinhThu) return res.status(400).json(lMa);
      if (lMa) {
        maLoi = lMa;
        discountCodeId = null; finalDiscountCode = null; finalDiscountType = null; finalDiscountValue = 0; discountCodeScope = "order"; maTran = 0;
      }
      for (let i = dsVoucher.length - 1; i >= 0; i--) {
        const v = dsVoucher[i], l = loiVoucherCombo(combos, laVoucherTien(v));
        if (!l) continue;
        if (!phien?.tinhThu) return res.status(400).json({ ...l, ma: v.code });
        if (v.code.toUpperCase() === voucherOMa) { maLoi = l; voucherOMa = null; } else kv.loi.push({ ...l, ma: v.code, ly_do: l.error });
        dsVoucher.splice(i, 1);
      }
      // COMBO-1b (D2): voucher % đã rớt vì Giờ vàng / vì là % thứ hai — trong giỏ có combo, lý do thật là "combo không nhận %" (bỏ voucher kia đi vẫn không dùng được)
      const vePhanTram = (l) => ["VOUCHER_PHAN_TRAM_FLASH", "VOUCHER_PHAN_TRAM_HAI"].includes(l?.code);
      const lPt = loiVoucherCombo(combos, false);
      kv.loi = kv.loi.map((l) => (vePhanTram(l) ? { ...lPt, ma: l.ma, ly_do: lPt.error } : l));
      if (vePhanTram(maLoi)) maLoi = lPt;
    }

    // Bước 5: món được chọn để giảm (chỉ có giá trị khi discountCodeScope === 'item') —
    // khai báo ở đây để dùng lại lúc gắn signup_unit_price vào orderItems cho hóa đơn.
    let itemScopeTargetItem = null;

    // Voucher giảm-1-món: tìm đúng 1 món (giá cao nhất trong nhóm được phép, có mặt trong giỏ) — tiền giảm tính ở tinhUuDai.
    if (discountCodeScope === 'item' && discountCodeId) {
      // TOPPING-1 (chat Q3): mã "giảm 1 món" chỉ chọn LY — dòng topping không bao giờ là món được giảm.
      itemScopeTargetItem = await findEligibleItemForGroup(query, discountCodeGroupId, orderItems.filter((it) => it.cha == null));
      if (!itemScopeTargetItem) {
        return res.status(400).json({
          error: "Đơn này chưa có món nào được áp mã này",
          code: "MA_KHONG_CO_MON",
        });
      }
    }

    // UUDAI-1: "dùng chung với giá hạng" theo LOẠI mã (Cài đặt). VOUCHER-2: voucher (cả quà đổi điểm) luôn dùng chung — tính ở tinhUuDai sau mã.
    // CT-1b (P4, đã duyệt): đơn chương trình bật cả hạng lẫn voucher → LUÔN cộng dồn, không đọc cài đặt "dùng chung" (hai công tắc là ý chủ quán cho chương trình).
    let dungChung = true;
    if (discountCodeId && !ct) {
      const khoa = itemScopeTargetItem ? "uudai_chung_hang_item"
        : finalDiscountType === "percent" ? "uudai_chung_hang_percent" : "uudai_chung_hang_fixed";
      dungChung = (await queryOne("SELECT value FROM pos_settings WHERE key = ?", [khoa]))?.value !== "0";
    }
    const doiSoUuDai = {
      // CT-1b: đơn chương trình — ưu đãi (hạng / mã / voucher khi công tắc bật) chồng lên giá chương trình gia_ct
      dong: orderItems.map((it) => ({ unit_price: it.gia_ct ?? it.unit_price, quantity: it.quantity, ti_le_hang: tiLeHang.get(it) || 0, khong_giam: khongGiam(it),
        flash: it.flash_unit_price ?? null, dot_pt: it.flash_unit_price == null ? dotCua(it)?.pt : null, cong_hang: !!dotCua(it)?.cong_hang })),
      ma: discountCodeId ? { loai: finalDiscountType, gia_tri: Number(finalDiscountValue) || 0, tran: maTran,
        mot_mon: itemScopeTargetItem ? orderItems.indexOf(itemScopeTargetItem) : null } : null,
      dungChung, truTruoc: flashDiscountAmount, tenHang: appliedTierName || "", tenMa: finalDiscountCode || "",
      vouchers: dsVoucher, phiGiao: finalShippingFee,
    };
    const uuDaiVoiPhi = (phiGiao, vouchers = dsVoucher) => tinhUuDai({ ...doiSoUuDai, phiGiao, vouchers });   // GIAO-MA-1: MỘT chỗ gọi tinhUuDai — "cho khách" tính lại giam_ship với phí đã trừ mã Ahamove
    let uuDai = uuDaiVoiPhi(finalShippingFee);
    // VOUCHER-3 (6) (chủ quán 10.12): voucher giảm 0đ KHÔNG BAO GIỜ bị tiêu — theo món mà các món đã được giảm hết (Q24: VOUCHER_HET_MON) hoặc 0đ vì
    // % làm tròn / đơn hay phí giao đã giảm hết (VOUCHER_KHONG_GIAM). Ô mã cũ MỀM mọi đường, tinh-thu MỀM; chốt phiên (khách có thể đã trả) bỏ voucher
    // ra, đơn vẫn ghi, voucher còn nguyên; POST / tạo phiên → 400. Bỏ một voucher thì tính lại: phần chia theo món của voucher TRƯỚC nó có thể đổi (thứ tự
    // trừ dòng xét các voucher theo món đứng sau) nên tổng giảm có thể đổi — ở chốt phiên khi đó phép đối chiếu tiền trả 400 (xem trang_thai VOUCHER-3, Câu hỏi).
    const boVoucher0d = (phi) => {
      for (let i; (i = dsVoucher.findIndex((v, j) => !(uuDai.giam_voucher[j] > 0))) >= 0;) {
        const v = dsVoucher[i];
        const l = loiVoucher0d(v, uuDai.co_so[i]);
        if (v.code.toUpperCase() === voucherOMa) { maLoi = { error: l.error, code: l.code }; voucherOMa = null; }
        else if (phien?.tinhThu) kv.loi.push(l);
        else if (!phien || phien.chiTinh) return l;
        dsVoucher.splice(i, 1);
        uuDai = uuDaiVoiPhi(phi);
      }
      return null;
    };
    const loi0d = boVoucher0d(finalShippingFee);
    if (loi0d) return res.status(400).json(loi0d);
    const giamVoucher = dsVoucher.reduce((t, v, i) => t + (v.ship ? 0 : uuDai.giam_voucher[i]), 0);
    let giamShip = uuDai.giam_ship;
    let phiKhachTra = finalShippingFee - giamShip;   // VOUCHER-2: cột shipping_fee = phần khách trả; phần quán bù = cột giam_ship
    tierDiscountAmount = uuDai.giam_hang;
    tierApplied = tierDiscountAmount > 0;
    // Hóa đơn: giá hạng từng món CHỈ để hiển thị — không đổi unit_price gốc dùng tính subtotal/total.
    // GIAM-DOT-1: gia_hang = giá CUỐI của dòng (đợt rồi hạng) → tier_unit_price là giá khách trả một đơn vị (điểm, hoàn, bill đọc cột này);
    // dot_unit_price = giá sau đợt, trước hạng; ten_dot = tên đợt LÚC bán.
    orderItems.forEach((it, i) => {
      if (uuDai.gia_hang[i] != null) it.tier_unit_price = uuDai.gia_hang[i];
      if (uuDai.gia_dot[i] != null) Object.assign(it, { dot_unit_price: uuDai.gia_dot[i], dot_id: dotCua(it).id, ten_dot: dotCua(it).ten });
    });
    const giamDot = uuDai.giam_dot;
    if (uuDai.cach === "hang" && discountCodeId) {
      // Máy chọn giá hạng: mã KHÔNG tiêu, đơn không ghi mã → huỷ / hoàn không trả lượt (traLuotMa theo discount_code).
      discountCodeId = null;
      finalDiscountCode = null;
      finalDiscountType = null;
      finalDiscountValue = 0;
      itemScopeTargetItem = null;
    }
    // KHACH-CK-1: không mã thì không có mức giảm nào (LO 2) — chỉ còn giảm của mã.
    if (discountCodeId) finalDiscountAmount = uuDai.giam_ma;

    // Đảm bảo chiết khấu (voucher/tay) không vượt phần CÒN LẠI sau giảm flash + đợt + hạng
    finalDiscountAmount = Math.min(
      finalDiscountAmount,
      Math.max(0, subtotal - giamCt - flashDiscountAmount - giamDot - tierDiscountAmount),
    );
    // Hóa đơn: đánh dấu đúng dòng món được giảm (giá đã giảm hạng nếu dùng chung) — CHỈ hiển thị.
    if (itemScopeTargetItem) {
      itemScopeTargetItem.signup_unit_price = Math.max(0, (itemScopeTargetItem.tier_unit_price ?? itemScopeTargetItem.unit_price) - finalDiscountAmount);
    }

    // GIAO-MA-1: mã giảm phí Ahamove của báo phí — xét theo TIỀN MÓN khách thật trả (sau hạng / mã / voucher món; KHÔNG tính gói / thẻ / nạp / phí giao — chủ quán chốt 05.12). Chế độ "cho khách": trừ
    // vào phí gốc TRƯỚC, rồi voucher ship tính trên phần còn lại (tính lại lần hai thay kết quả lần đầu — chỉ phần voucher ship đổi); "quán giữ": khách trả đủ, chỉ chuyến ghi phần giảm.
    const maAha = baoPhiGiao ? await giaoHang.maChoDon(baoPhiGiao, Math.max(0, tienMonThuong - flashDiscountAmount - giamDot - tierDiscountAmount - finalDiscountAmount - giamVoucher),
      { phienId: phien?.id || null, chiTinh: !!phien?.chiTinh, tinhThu: !!phien?.tinhThu }) : null;
    const giamAha = maAha?.cho_khach ? maAha.giam : 0;
    if (giamAha > 0) {
      uuDai = uuDaiVoiPhi(finalShippingFee - giamAha);   // cả giam_ship LẪN giam_voucher[] của voucher ship đổi theo phí mới — sổ voucher / App / báo cáo đọc số này
      const loiAha = boVoucher0d(finalShippingFee - giamAha);   // VOUCHER-3 (6): voucher ship thành 0đ sau mã Ahamove — cùng luật (voucher món không đổi)
      if (loiAha) return res.status(400).json(loiAha);
      giamShip = uuDai.giam_ship;
      phiKhachTra = finalShippingFee - giamAha - giamShip;
    }

    // Tính total: subtotal - giảm flash - giảm hạng - chiết khấu - voucher + phí ship khách trả
    // POS-CONGDON-v1: phi van chuyen KHONG duoc am (finalShippingFee ep ve so >= 0 o tren, truoc khi kiem voucher).
    const total = Math.max(
      0,
      subtotal - giamCt - flashDiscountAmount - giamDot - tierDiscountAmount - finalDiscountAmount - giamVoucher + phiKhachTra,
    );
    // Cột 'discount'/'discount_amount' = TỔNG giảm (flash + hạng + mã + voucher món) để hoá đơn & báo cáo
    // hiển thị đúng (subtotal − discount + ship = total). 'flash_discount'/'tier_discount' giữ riêng để phân tích; voucher ship ở giam_ship.
    // CT-1b: + chương trình (cột giam_ct giữ riêng — mọi chỗ phân rã cột discount phải trừ nó: hoaDon.tinhGiam, tienDaTra, I20).
    const totalDiscountAmount = finalDiscountAmount + flashDiscountAmount + giamDot + tierDiscountAmount + giamVoucher + giamCt;   // GIAM-DOT-1: + đợt (cột giam_dot giữ riêng)
    // Đơn cũ gửi voucher ở ô mã: ghi mã + loại / trị giá của voucher vào discount_code như trước VOUCHER-2 (traLuotMa trả lượt theo cột này).
    const vOMa = voucherOMa ? dsVoucher.find((v) => v.code.toUpperCase() === voucherOMa) : null;
    const maGhiDon = finalDiscountCode ? { code: finalDiscountCode, loai: finalDiscountType, gia_tri: finalDiscountValue }
      : vOMa ? { code: vOMa.code, loai: vOMa.loai, gia_tri: vOMa.gia_tri } : null;
    // K5: voucher ở ô mã báo ra y như trước VOUCHER-2 — tiền giảm nằm ở discount_amount, không thêm dòng voucher riêng.
    const giamOMa = vOMa && !vOMa.ship ? uuDai.giam_voucher[dsVoucher.indexOf(vOMa)] : 0;
    const dongVoucher = dsVoucher.map((v, i) => ({ ma: v.code, so_tien: uuDai.giam_voucher[i], ship: v.ship })).filter((x, i) => !(dsVoucher[i] === vOMa && !x.ship));

    // Xử lý thanh toán số dư từ pos_wallets
    let actualBalanceAmount = 0;
    let balanceAfter = 0;
    const khongQuaDon = donKhongDungQua({ package_buy, membership_buy, goi_nap_id, gift_card });   // VI-QUA-1 (B3): đơn gói / thẻ / nạp không trả bằng quà

    // Tính toán số tiền thanh toán thực tế
    // Hỗ trợ cả payment_method cũ (backward compatible) và mới
    if (payment_method === "balance" && phone && !phien) {   // P3: chốt phiên trả tài khoản đi nhánh dưới (có cả phần ví mẹ)
      // Cách cũ: thanh toán toàn bộ bằng số dư
      const currentBalance = await khaDungVi({ queryOne }, phone, { khongQua: khongQuaDon });   // P3: số KHẢ DỤNG; VI-QUA-1: bớt quà không dùng được

      if (currentBalance < total) {
        return res.status(400).json({
          error: `Số dư không đủ. Khả dụng: ${currentBalance.toLocaleString('vi-VN')}đ, cần: ${total.toLocaleString('vi-VN')}đ`,
          code: "SO_DU_KHONG_DU",
        });
      }

      actualBalanceAmount = total;
    } else if (balance_amount > 0 && phone) {
      // Cách mới: thanh toán linh hoạt
      const currentBalance = await khaDungVi({ queryOne }, phone, { boQua: phien?.id || 0, khongQua: khongQuaDon });   // P3 + VI-QUA-1

      if (currentBalance < balance_amount) {
        return res.status(400).json({
          error: `Số dư không đủ. Khả dụng: ${currentBalance.toLocaleString('vi-VN')}đ`,
          code: "SO_DU_KHONG_DU",
        });
      }

      actualBalanceAmount = balance_amount;
    }

    // === Xử lý số dư mẹ (nếu có) ===
    let actualParentBalanceAmount = 0;
    let parentName = null;

    if (parent_balance_amount > 0 && normalizedParentPhone) {
      const parentCurrentBalance = await khaDungVi({ queryOne }, normalizedParentPhone, { boQua: phien?.id || 0, khongQua: khongQuaDon });

      if (parentCurrentBalance < parent_balance_amount) {
        return res.status(400).json({
          error: `Số dư mẹ không đủ. Khả dụng: ${parentCurrentBalance.toLocaleString('vi-VN')}đ`,
          code: "SO_DU_KHONG_DU",
        });
      }

      // Lấy tên parent để ghi log
      const parentReg = await queryOne(
        "SELECT name FROM pos_registrations WHERE phone = ?",
        [normalizedParentPhone],
      );
      parentName = parentReg?.name || normalizedParentPhone;

      actualParentBalanceAmount = parent_balance_amount;
    }

    // Xác định payment_status thực tế
    let finalPaymentStatus = payment_status;
    let finalDebtAmount = debt_amount;

    if (debt_amount > 0) {
      finalPaymentStatus = (actualBalanceAmount > 0 || actualParentBalanceAmount > 0) ? "partial" : "pending";
      finalDebtAmount = debt_amount;
    } else {
      finalPaymentStatus = "paid";
      finalDebtAmount = 0;
    }


    // DIEM-MON-1: lưu vào đơn — mọi lối cộng / trừ điểm đọc số này; Q22: đơn mới giam_mon_thuong = 1. DIEM-HESO-2 (soát 1): tính MỘT lần trước nhánh
    // báo giá — `donCoDiem` là MỘT vị từ cho điểm dự kiến (báo giá) và điểm lúc bán (dưới, thêm điều kiện thu đủ). NAP-1 (E): nạp không tích điểm.
    const ctKhongDiem = !!ct && !ct.tich_diem;   // CT-1b (NT4): chương trình tắt tích điểm → 0 điểm mọi đường (báo giá, lúc bán, tiền hàng tính điểm)
    const tienHangDiemDon = ctKhongDiem ? 0 : tienHangDiem(orderItems, total - phiKhachTra, true);
    const donCoDiem = !!phone && !ctKhongDiem && loaiDonTichDiem({ flash: flashApplied, nap: goiNap, gift: giftBan });   // DIEM-HESO-3: cùng vị từ loại đơn với nhãn ×k trên bill
    // P3: tạo phiên chỉ cần tổng máy chủ tính (mọi phép kiểm phía trên đã chạy), không ghi gì. UUDAI-1: tinh-thu đọc thêm `chiTiet`.
    if (phien?.chiTinh) {
      // VOUCHER-3 (chủ quán 10.12): tinh-thu / báo giá App / màn khách — mọi voucher đang có của khách { ma, dung_duoc, ly_do, code } theo giỏ này.
      const vouchersXet = phien.tinhThu && phone ? await xetVoucherVi(phone, ctxVoucher, kv, dsVoucher,
        (v) => uuDaiVoiPhi(finalShippingFee - giamAha, [...dsVoucher, v]), combos) : undefined;
      // DIEM-HESO-2 (chủ quán duyệt Q6 18.12): điểm cộng ngay khi đơn này thu đủ — CÙNG tienHangDiem / tienTinhDiem / diemTheoCauHinh với lúc bán, chưa gồm nhân
      // mã bill; Flash / nạp / gift / không SĐT / tích điểm tắt → 0. Chỉ báo giá (tinhThu) — tạo phiên không đọc thêm. SUA-TIEN-1 C5 (chủ quán 23.12): trừ sẵn phần
      // QUÀ CHÀO MỪNG sẽ trả (quaSeTru — cùng số qua_chao_mung_dung_duoc của App) để điểm hứa = điểm cộng thật.
      // Soát 2 (K4 — song song LOY-1): lỗi đọc cài đặt điểm KHÔNG làm hỏng báo giá — ghi log, báo 0.
      let diemDuKien;
      if (phien.tinhThu) {
        try {
          diemDuKien = (donCoDiem && diemTheoCauHinh(tienTinhDiem({ cash_amount: total, total, shipping_fee: phiKhachTra,
            tien_hang_diem: tienHangDiemDon, qua_amount: await quaSeTru(phone, total, { khongQua: khongQuaDon }) }), await docCauHinhDiem(), getNow())?.diem) || 0;
        } catch (loiDuKien) {
          console.error('⚠️ DIEM-HESO-2: lỗi tính điểm dự kiến (báo 0, không ảnh hưởng báo giá):', loiDuKien.message);
          diemDuKien = 0;
        }
      }
      return { total, ctChup: ct, comboChup: combos.length ? [...new Map(combos.map((c) => [c.ct.id, { ...c.ct, le: c.le }])).values()] : null,   // COMBO-1a: phiên lưu combo_chup; 1b (D1): kèm giá lẻ từng ô
        chiTiet: { subtotal, flash_discount: flashDiscountAmount, tier_discount: tierDiscountAmount, discount_amount: finalDiscountAmount + giamOMa,
        shipping_fee: phiKhachTra, giam_ship: giamShip, giam_aha: giamAha, ma_aha_id: maAha?.ma_aha_id ?? null, che_do_aha: maAha?.che_do ?? null,   // mã áp cho đơn (cả "quán giữ": khách không thấy giảm nhưng phiên vẫn giữ lượt)
        giam_voucher: giamVoucher - giamOMa, total, customer_tier: appliedTierName, discount_code: maGhiDon?.code || null,
        giam_dot: giamDot, dot: tongTheoDot(orderItems),   // GIAM-DOT-1: tổng + từng đợt (tên lúc bán)
        cach: uuDai.cach, cau_ghi: uuDai.cau_ghi, ma_loi: maLoi?.error || null, ma_loi_code: maLoi?.code || null,
        vouchers: dongVoucher, voucher_loi: kv.loi, vouchers_xet: vouchersXet, diem_du_kien: diemDuKien,
        chuong_trinh: ct ? { id: ct.id, ten: ct.ten, ten_nguoi: ct.ten_nguoi, giay_to: ct.giay_to, giam_ct: giamCt, tien_mien: ketQuaCt.tien_mien,
          tien_giam: ketQuaCt.tien_giam } : null,
        combo: combo.tomTatCombo(combos, orderItems).map(({ tich_diem, ...c }) => c),   // COMBO-1a: mỗi combo một mục (giỏ / bill gom theo combo_so)
        items: orderItems.map((it) => ({ product_id: it.product_id, quantity: it.quantity, unit_price: it.unit_price,
          tier_unit_price: it.tier_unit_price ?? null, flash_unit_price: it.flash_unit_price ?? null,
          dot_unit_price: it.dot_unit_price ?? null, ten_dot: it.ten_dot ?? null,
          cha: it.cha ?? null, so_phan: it.so_phan ?? null, co_ma: it.co_ma ?? null, co_ten_ngan: it.co_ten_ngan ?? null,
          gia_ct: it.gia_ct ?? null, ct_phan: it.ct_phan ?? null, combo_so: it.combo_so ?? null })) } };   // TOPPING-1: dòng topping → chỉ số dòng cha (quầy / App ghép dòng)
    }

    // ─── An toàn tiền bạc: đối chiếu tổng thanh toán máy khách gửi lên với total server tự tính ───
    // Máy khách hiện CHƯA biết Flash lúc tính tiền mặt/chuyển khoản/ghi nợ cần thu (tính trước khi
    // biết kết quả server). Nếu lệch (vd đang có Flash mà máy khách gửi số như không có Flash) →
    // từ chối tạo đơn, KHÔNG bao giờ âm thầm ghi sai số tiền thu của khách.
    const paymentSum = Math.round(
      (Number(cash_amount) || 0) +
      (Number(transfer_amount) || 0) +
      actualBalanceAmount +
      actualParentBalanceAmount +
      finalDebtAmount
    );
    if (Math.abs(paymentSum - total) > 1) {
      return res.status(400).json({
        error: `Số tiền thanh toán (${paymentSum.toLocaleString('vi-VN')}đ) không khớp tổng đơn hàng thật (${total.toLocaleString('vi-VN')}đ)` +
          (flashApplied ? ' — đang áp dụng Giờ vàng, vui lòng tải lại giỏ hàng rồi thử lại.' : '.'),
      });
    }
    // LAM-TRON-1: làm tròn PHẦN tiền mặt (một hàm — utils/lamTron.js, phiên tính cùng hàm). cash_amount giữ số chưa tròn; tiền mặt thật thu =
    // cash_amount + lam_tron. Khách có SĐT → lẻ vào ví (cùng giao dịch, dưới); nạp / gift không tròn; đơn không tiền mặt → NULL.
    // TIEN-THUA-2: bấm "không đủ tiền trả lại" → đơn KHÔNG làm tròn (chủ quán Q2 24.12 — một số): X = khách đưa − tiền mặt chính xác, ≤ trần (Cài đặt).
    // Máy chủ tự tính X (không tin change_amount quầy gửi); có SĐT → vào ví cùng giao dịch, khách lẻ → chờ nhận qua mã bill tới hạn ghi theo đơn.
    const coTienThoi = giu_tien_thoi === true;
    let tienThoi = null;
    if (coTienThoi) {
      const { tran, hanNgay } = await docCauHinhTienThoi({ query });
      const kq = xetTienThoi({ cashAmount: cash_amount, cashReceived: cash_received, tran,
        khongAp: donKhongLamTron({ goi_nap_id, gift_card }) || Number(transfer_amount) > 0 });
      if (kq.loi) return res.status(kq.loi.status).json({ error: kq.loi.error, code: kq.loi.code });
      tienThoi = { soTien: kq.soTien, trangThai: phone ? 'vao_vi' : 'cho', hanNgay };
    }
    const tron = !coTienThoi && Number(cash_amount) > 0 && !donKhongLamTron({ goi_nap_id, gift_card }) ? lamTronTienMat(Number(cash_amount), { vaoVi: !!phone }) : null;
    // Cùng cổng chốt phiên (thanh-toan.js TIEN_KHACH_DUA_THIEU): có ghi tiền khách đưa thì phải đủ số ĐÃ TRÒN — không ghi trả lại âm.
    const coKiemDua = tron && tron.lam_tron !== 0 && Number(cash_received) > 0;   // MỘT vị từ cho cổng và tiền trả lại
    if (coKiemDua && Number(cash_received) < Number(cash_amount) + tron.lam_tron) {
      return res.status(400).json({ error: 'Tiền khách đưa chưa đủ', code: 'TIEN_KHACH_DUA_THIEU' });
    }
    const tienTraLai = coTienThoi ? 0 : coKiemDua   // TIEN-THUA-2: khách để lại cả phần thừa — két không trả ra đồng nào
      ? Number(cash_received) - (Number(cash_amount) + tron.lam_tron) : change_amount;   // đường thẳng: trả lại theo số đã tròn (phiên đã tính sẵn)
    let soDuViSau = null;

    // ========== ATOMIC TRANSACTION: Tạo đơn hàng ==========
    // Tất cả thao tác DB (tạo đơn, trừ ví, ghi log) trong 1 transaction
    // Nếu bất kỳ bước nào lỗi → rollback tất cả, không mất tiền
    // POS-MADON-v1: so thu tu trong ngay thay cho 3 so ngau nhien.
    // Ngau nhien chi co 1.000 kha nang/ngay -> ban 40 don la hon nua so ngay
    // co trung -> UNIQUE chan -> don bi tu choi giua luc khach dang cho.
    // P26d (10): mã sinh TRONG giao dịch ghi bên dưới (câu đầu tiên) — sinh ngoài thì hai đơn cùng lúc trùng mã → 500.
    let orderCode;
    const now = getNow();
    // DONVI-1a: hộ nhận tiền — đơn chốt từ phiên mang hộ LÚC TẠO phiên (giuCho truyền hoId); đơn thẳng theo giờ ghi đơn. Đọc NGOÀI giao dịch.
    const hoDon = phien?.id ? phien.hoId : await hoLuc({ query }, now);

    // ─── LOY-1 Gói 2: chuẩn bị cộng điểm (đọc cấu hình NGOÀI transaction) ───
    // Đọc cấu hình TRƯỚC khi mở tx; VI-QUA-1: phép tính điểm (thuần, không đọc CSDL) chạy trong tx sau khi trừ ví, bọc try/catch
    // → một lỗi điểm KHÔNG BAO GIỜ rollback được một ca bán thật.
    let diemTao = null, cauHinhDiem = null, coDiem = false;
    try {
      // F2: đơn có giảm flash → KHÔNG cộng điểm (đơn chỉ mua món thường vẫn cộng bình thường).
      // P22-23: chỉ đơn THU ĐỦ lúc tạo (`finalPaymentStatus` máy chủ tự quyết theo nợ, ở trên) — đơn còn nợ cộng ở pay-debt khi thu đủ.
      // VI-QUA-1 (B5): số điểm tính TRONG giao dịch ngay sau khi trừ ví (biết chắc phần quà — không ước, không đua); ở đây chỉ đọc cấu hình.
      // NAP-1 (E): lúc nạp KHÔNG tích điểm (goiNap) — điểm tính khi khách tiêu tiền trong tài khoản.
      if (finalPaymentStatus === 'paid') coDiem = donCoDiem;
      if (coDiem) cauHinhDiem = await docCauHinhDiem();
    } catch (loyPrepErr) {
      console.error('⚠️ LOY-1: lỗi chuẩn bị điểm (bỏ qua, không ảnh hưởng đơn):', loyPrepErr.message);
      coDiem = false;
    }

    const tx = await beginTransaction();
    let orderId;
    let signupCode = null;   // mã in bill — LAM-TRON-1: đơn chờ nhận tiền thừa sinh trong giao dịch, đơn khác sinh sau (khối "Mã ưu đãi" bên dưới)
    let soGift = 0;   // QUA-TANG-1: số thẻ vừa sinh — kết quả đơn KHÔNG mang mã (vòng sửa 4: mã đầy đủ chỉ ra ở POST /gift-card/in, theo quyền in)

    try {
      // P26d (10): câu đầu của giao dịch — kho bận ở đây thì thử lại / 409. CK-NOIDUNG-1: phiên đã giữ số hoá đơn → đơn mang đúng số đó.
      const maDon = await taoMaDonTheoSo(tx, phien?.id, now);
      orderCode = maDon.code;

      // P3: chốt phiên — cổng MỘT lần (cho → da_thu, còn hạn) TRƯỚC khi trừ ví: báo lặp / hai báo cùng lúc / tiền mặt + webhook → một đơn.
      if (phien && !(await phien.vaoGiaoDich(tx, now))) {
        await tx.rollback();
        return res.status(409).json({ error: "Phiên thanh toán đã chốt, đã huỷ hoặc đã hết hạn", code: "PHIEN_DA_CHOT" });
      }

      // 0. Trừ số dư khách / mẹ — P26b: qua ghiVi, đọc số dư + kiểm đủ + trừ TƯƠNG ĐỐI trong giao dịch này (trước đây kiểm
      //    lại riêng rồi `SET balance = ?`). Làm TRƯỚC khi ghi đơn: thiếu → rollback, 400 trước khi đụng mã đơn. Dòng sổ gắn
      //    order_id ngay sau khi có đơn (bước 1).
      const dongSo = [];
      let quaDon = 0;
      for (const tru of [
        actualBalanceAmount > 0 && phone && { phone, ten: customer_name || null, soTien: actualBalanceAmount,
          ghiChu: "Thanh toán đơn hàng " + orderCode, nhan: "Số dư", khach: true },
        actualParentBalanceAmount > 0 && normalizedParentPhone && { phone: normalizedParentPhone, ten: parentName,
          soTien: actualParentBalanceAmount, ghiChu: `Trừ cho KH: ${customer_name || phone} - Đơn ${orderCode}`, nhan: "Số dư mẹ" },
      ].filter(Boolean)) {
        const r = await ghiVi(tx, { phone: tru.phone, ten: tru.ten, loai: "purchase", soTien: -tru.soTien,
          ghiChu: tru.ghiChu, nguoi: req.user.username, luc: now, cot: "total_spent", soCot: tru.soTien, khongAm: true, khongQua: khongQuaDon });
        if (r.thieu) {
          await tx.rollback();
          return res.status(400).json({ error: `${tru.nhan} không đủ. Khả dụng: ${r.khaDung.toLocaleString('vi-VN')}đ`, code: "SO_DU_KHONG_DU" });
        }
        if (tru.khach) balanceAfter = r.sau;
        dongSo.push(r.id);
        quaDon -= r.qua || 0;   // VI-QUA-1: phần quà (âm) của khoản trừ → đơn lưu phần trả bằng quà
      }
      try {   // VI-QUA-1 (B5): điểm trên tiền trả trừ phần quà — phép tính thuần; lỗi điểm không rollback đơn (LOY-1)
        if (coDiem) diemTao = await tinhDiemDon(tienTinhDiem({ cash_amount, transfer_amount, shipping_fee: phiKhachTra, total, balance_amount: actualBalanceAmount,
          parent_balance_amount: actualParentBalanceAmount, tien_hang_diem: tienHangDiemDon, qua_amount: quaDon }), now, cauHinhDiem);
      } catch (loyErr) {
        console.error('⚠️ LOY-1: lỗi tính điểm (bỏ qua, không ảnh hưởng đơn):', loyErr.message);
        diemTao = null;
      }

      // GOI-1 (A2): từng loại không vượt số đã cài — đếm trong CÙNG giao dịch với phép trừ lượt tổng (P26c A2, bên dưới), TRƯỚC
      // khi ghi đơn này (ghi rồi thì đếm cả chính nó). Hai quầy cùng lấy thì đơn sau thua.
      const monTuGoi = orderItems.filter((i) => i.from_package);
      if (customer_package_id && monTuGoi.length && dsGoi.length) {
        const vuot = vuotTheoLoai(dsGoi, await daLayTheoLoai(tx, customer_package_id), monTuGoi);
        if (vuot) {
          await tx.rollback();
          return res.status(400).json(vuot);
        }
      }

      // 1. Tạo đơn hàng
      const result = await tx.run(
        `INSERT INTO pos_orders (
          code, customer_phone, customer_name,
          subtotal, discount, discount_reason, total,
          discount_type, discount_value, discount_amount, flash_discount, tier_discount, customer_tier, discount_code, shipping_fee,
          payment_method, cash_amount, transfer_amount, balance_amount, debt_amount,
          parent_phone, parent_balance_amount,
          cash_received, change_amount,
          payment_status, due_date,
          customer_package_id, tien_hang_diem, giam_ship, giam_mon_thuong, qua_amount, giam_dot,
          lam_tron, tien_le_trang_thai, discount_code_id, ho_id, giam_ct,
          tien_thoi, tien_thoi_trang_thai, tien_thoi_het_han,
          status, notes, created_by, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'completed', ?, ?, ?)`,
        [
          orderCode, phone || null, customer_name || "Khách lẻ",
          subtotal, totalDiscountAmount, discount_reason || null, total,
          maGhiDon?.loai || null, maGhiDon?.gia_tri || 0, totalDiscountAmount,
          flashDiscountAmount, tierDiscountAmount, appliedTierName || null,
          maGhiDon?.code || null, phiKhachTra,
          payment_method === "debt" ? "debt" : payment_method,
          cash_amount || 0, transfer_amount || 0, actualBalanceAmount,
          finalDebtAmount,
          normalizedParentPhone || null, actualParentBalanceAmount,
          cash_received || 0, tienTraLai || 0,
          finalPaymentStatus, due_date || null,
          customer_package_id || null, tienHangDiemDon, giamShip, quaDon, giamDot,
          tron ? tron.lam_tron : null, tron?.trang_thai ?? null, discountCodeId || null,   // MA-GIAM-2: id mã đã tiêu (traLuotMa trả theo id)
          hoDon, ct ? giamCt : null,
          // TIEN-THUA-2: hạn ghi THEO ĐƠN lúc bán (đổi Cài đặt sau không đổi bill đã in); chỉ khách lẻ có hạn
          tienThoi ? tienThoi.soTien : null, tienThoi?.trangThai ?? null, tienThoi?.trangThai === 'cho' ? hetHanTienThoi(now, tienThoi.hanNgay) : null,
          notes || null, req.user.username, now,
        ],
      );
      orderId = Number(result.lastInsertRowid);
      // CK-NOIDUNG-1: gắn số hoá đơn vào đơn — một số không bao giờ thuộc hai đơn (ném → rollback cả đơn).
      if ((await tx.run('UPDATE pos_so_hoa_don SET order_id = ? WHERE id = ? AND order_id IS NULL', [orderId, maDon.soId])).changes !== 1) {
        throw new Error('CK-NOIDUNG-1: số hoá đơn đã gắn đơn khác');
      }
      for (const id of dongSo) await tx.run("UPDATE pos_balance_transactions SET order_id = ? WHERE id = ?", [orderId, id]);
      if (tron?.trang_thai === 'vao_vi') {   // LAM-TRON-1: phần lẻ tròn lên vào ví khách — cùng giao dịch (lỗi → rollback cả đơn)
        const r = await ghiVi(tx, { phone, ten: customer_name || null, loai: "tien_le", soTien: tron.lam_tron, orderId, cachTra: "cash",
          ghiChu: `Tiền lẻ đơn ${orderCode}`, nguoi: req.user.username, luc: now });
        balanceAfter = soDuViSau = r.sau;
      }
      if (tron?.trang_thai === 'cho') signupCode = await ghiMaBill(tx, orderId, phone, now);   // LAM-TRON-1: mã là chìa khoá nhận tiền thừa — sinh TRONG giao dịch
      if (tienThoi?.trangThai === 'vao_vi') {   // TIEN-THUA-2: tiền trả lại khách để lại vào ví — cùng giao dịch (lỗi → rollback cả đơn)
        const r = await ghiVi(tx, { phone, ten: customer_name || null, loai: "tien_thua", soTien: tienThoi.soTien, orderId, cachTra: "cash",
          ghiChu: `Tiền trả lại đơn ${orderCode}`, nguoi: req.user.username, luc: now });
        balanceAfter = soDuViSau = r.sau;
      }
      if (tienThoi?.trangThai === 'cho') {   // TIEN-THUA-2: mã là chìa khoá nhận tiền của khách — không có mã thì KHÔNG ghi đơn (rollback)
        signupCode = await ghiMaBill(tx, orderId, phone, now);
        if (!signupCode) throw new Error('TIEN-THUA-2: không sinh được mã bill cho tiền trả lại chờ nhận');
      }
      if (phien) await phien.sauGhiDon(tx, orderId, orderCode);   // P3: gắn đơn vào phiên (+ nhật ký xác nhận tay) cùng giao dịch
      // VOUCHER-2: chuyến ghi phí KHÁCH TRẢ (sau voucher ship) — chênh lệch đối soát tự gồm phần quán bù.
      const ghiGiao = baoPhiGiao ? await giaoHang.ghiChuyenDon(tx, { orderId, giao, bp: { ...baoPhiGiao, phi: phiKhachTra }, now, ma: maAha, phienId: phien?.id || null, phiGoc: finalShippingFee }) : true;
      if (ghiGiao === "ma_het") {   // GIAO-MA-1: lượt mã cuối vừa bị đơn khác lấy — giá đã tính theo mã nên KHÔNG đổi tổng giữa chừng: huỷ đơn, khách tính phí lại
        await tx.rollback();
        return res.status(409).json({ error: giaoHang.LOI_BAO_PHI.MA_AHA_DA_HET, code: "MA_AHA_DA_HET" });
      }
      if (!ghiGiao) {   // GIAO-1: một báo phí — một đơn
        await tx.rollback();
        return res.status(400).json({ error: giaoHang.LOI_BAO_PHI.BAO_PHI_DA_DUNG, code: "BAO_PHI_DA_DUNG" });   // KH-MUA-2: lời một chỗ (giaoHang.js)
      }

      // 2. Thêm chi tiết đơn hàng
      // Lưu ý: package virtual item có product_id âm (-pkg.id) — SQLite/Turso không enforce FK
      const idDong = [];   // TOPPING-1: id dòng đã ghi theo chỉ số orderItems — dòng topping ghi dong_cha_id = id dòng cha (cha luôn đứng trước)
      for (const item of orderItems) {
        const ghi = await tx.run(
          `INSERT INTO pos_order_items (
            order_id, product_id, product_code, product_name,
            quantity, unit_price, total_price, unit, notes, flash_unit_price, tier_unit_price, tich_diem, dong_cha_id, dot_unit_price, dot_id, ten_dot,
            co_ma, co_ten, co_ten_ngan, gia_ct, ct_phan, combo_so
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [orderId, item.product_id, item.product_code, item.product_name,
           item.quantity, item.unit_price, item.total_price, item.unit || 'túi', item.note || null,
           item.flash_unit_price || null, item.tier_unit_price || null, item.tich_diem ?? null,   // DIEM-MON-1: dòng nạp không cờ (đơn nạp 0 điểm, không gộp món)
           item.cha != null ? idDong[item.cha] : null, item.dot_unit_price ?? null, item.dot_id ?? null, item.ten_dot ?? null,
           item.co_ma ?? null, item.co_ten ?? null, item.co_ten_ngan ?? null, item.gia_ct ?? null, item.ct_phan ?? null, item.combo_so ?? null],
        );
        idDong.push(Number(ghi.lastInsertRowid));
      }
      // COMBO-1a: sổ combo của đơn — giá BÁN THẬT (gia: giá đã chia, 1d giá sàn), chênh, giá lẻ, thành phần + chữ lúc bán; CÙNG giao dịch ghi đơn.
      await combo.ghiSoCombo(tx, orderId, combo.tomTatCombo(combos, orderItems), now);

      // CT-1b (NT3): sổ lượt — ghi CÓ ĐIỀU KIỆN trong giao dịch ghi đơn (đơn chưa huỷ + phiên chờ khác < giới hạn); hai quầy cùng bấm lượt cuối → một đơn.
      // Không SĐT → không đếm. Chốt muộn (Q14 — phiên đã hết hạn / huỷ, khách đã chuyển tiền): kiemDonCt không chặn lượt; câu ghi CÓ điều kiện không ghi được
      // (lượt đã hết — biết NGAY trong giao dịch, không theo số đếm trước đó) → ghi lại bỏ điều kiện (`? = 1`) + nhật ký đơn "ct_vuot_luot" — tiền đã nhận, không bỏ đơn.
      if (ct) {
        const sdtCt = phone || null;
        const ghiSo = (boDieuKien) => tx.run(`INSERT INTO pos_don_ct (order_id, chuong_trinh_id, ten_ct, ten_nguoi, giay_to, mien_so_mon, giam_pt, sdt, ky, da_xem_giay_to,
          tich_diem, nv, tien_mien, tien_giam, luc) SELECT ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? WHERE ? IS NULL OR ? = 1 OR ${chuongTrinh.SQL_LUOT} < ?`,
        [orderId, ct.id, ct.ten, ct.ten_nguoi, ct.giay_to, ct.mien_so_mon, ct.giam_pt, sdtCt, ct.ky, req.body.da_xem_giay_to === true ? 1 : 0,
          ct.tich_diem ? 1 : 0, req.user.username, ketQuaCt.tien_mien, ketQuaCt.tien_giam, now,
          sdtCt, boDieuKien, ...chuongTrinh.thamSoLuot(ct, sdtCt, now, phien?.id), ct.gioi_han_so]);
        let ghiCt = await ghiSo(0);
        const vuotLuot = ghiCt.changes !== 1 && !!phien?.muon;
        if (vuotLuot) ghiCt = await ghiSo(1);
        if (ghiCt.changes !== 1) {
          await tx.rollback();
          return res.status(400).json({ error: `Khách đã dùng hết ${ct.gioi_han_so} lượt của chương trình trong kỳ`, code: "CT_HET_LUOT" });
        }
        if (vuotLuot) {
          await nhatKyDon.ghiNhatKy(orderId, "ct_vuot_luot", `Chốt muộn: khách đã trả theo giá chương trình "${ct.ten}" khi SĐT đã dùng hết ${ct.gioi_han_so} lượt trong kỳ — đơn vẫn ghi (Q14)`,
            req.user.username, { chuong_trinh_id: ct.id, sdt: sdtCt, ky: ct.ky, gioi_han_so: ct.gioi_han_so }, tx);
        }
      }

      // KHO-3a: trừ kho POS (một phiếu bán) CÙNG giao dịch — mọi lối vào (quầy, phiên, App, màn khách, chốt muộn, đơn cũ của bài thử) qua đúng dòng này.
      // Không đủ (tồn − phần giữ của phiên KHÁC) → rollback cả đơn, 400 HET_HANG / THIEU_NGUYEN_LIEU / CHUA_CO_CONG_THUC (chốt phiên: lưới B3c).
      const kho = await banHang.truKhoDon(tx, { orderId, items: orderItems, nguoi: req.user.username, luc: now });
      if (kho.loi) {
        await tx.rollback();
        return res.status(kho.loi.status).json(kho.loi.body);
      }

      // NAP-1: thu đủ → cộng ví NGAY trong giao dịch này (lỗi → rollback cả đơn): toàn bộ "vào tài khoản", phần hơn "khách trả" vào ngăn thưởng.
      if (goiNap) {
        const r = await ghiVi(tx, { phone, ten: customer_name || null, loai: "topup", soTien: goiNap.vao_tk, thuong: goiNap.vao_tk - goiNap.khach_tra,
          orderId, cachTra: Number(transfer_amount) > 0 ? "transfer" : "cash", ghiChu: `Nạp tiền đơn ${orderCode}`, nguoi: req.user.username,
          luc: now, cot: "total_topup", soCot: goiNap.vao_tk });
        balanceAfter = r.sau;
      }

      // QUA-TANG-1 (B3): trần thẻ KM kiểm LẠI trong giao dịch (khoá ghi độc quyền — hai đơn cùng lúc), rồi sinh mã. Ví người mua không đổi lúc bán.
      if (giftBan) {
        const tran = await giftCard.kiemTranKm(tx, phone, giftBan.km ? giftBan.soLuong : 0, now);
        if (tran) {
          await tx.rollback();
          return res.status(tran.status).json(tran.body);
        }
        soGift = (await giftCard.taoThe(tx, { mg: giftBan.mg, soLuong: giftBan.soLuong, orderId, sdt: phone, luc: now })).length;
      }

      // P26c (A2): trừ lượt gói TRONG giao dịch, có trần — hai quầy cùng lấy lượt cuối thì đơn sau thua 400, ví hoàn nguyên.
      const layTuGoi = orderItems.reduce((s, i) => s + (i.from_package ? i.quantity : 0), 0);
      if (customer_package_id && layTuGoi > 0) {
        const tru = await tx.run(
          `UPDATE pos_customer_packages SET delivered_qty = delivered_qty + ?,
             status = CASE WHEN delivered_qty + ? >= total_qty THEN 'completed' ELSE 'active' END, updated_at = ?
           WHERE id = ? AND status = 'active' AND delivered_qty + ? <= total_qty`,
          [layTuGoi, layTuGoi, now, customer_package_id, layTuGoi],
        );
        if (tru.changes !== 1) {
          await tx.rollback();
          return res.status(400).json({ error: "Gói của khách không còn đủ lượt cho đơn này", code: "GOI_HET_LUOT" });
        }
      }

      // 5. Tăng used_count mã chiết khấu
      if (discountCodeId) {
        // BUG-FIX (13.08.2026) — race condition: kiểm tra usage_limit lúc nãy (đầu hàm,
        // ngoài transaction) rồi mới tăng used_count ở đây (trong transaction) — nếu 2 đơn
        // dùng CHUNG 1 mã bấm gần như cùng lúc ở 2 quầy, cả 2 có thể cùng đọc used_count
        // CŨ trước khi bên kia kịp tăng, dẫn tới mã bị dùng vượt quá usage_limit cho phép.
        // Sửa theo ĐÚNG khuôn đã có sẵn ở trên cho "số dư ví" (dòng ~654: "Re-check ...
        // trong transaction (chống race condition)") — đọc lại used_count LẦN NỮA ngay
        // trong transaction (transaction "write" khoá ghi độc quyền, đọc lúc này chắc chắn
        // là số mới nhất, không có đơn nào khác chen ngang được), rồi mới quyết định tăng.
        const freshCode = await tx.queryOne(
          "SELECT usage_limit, used_count FROM pos_discount_codes WHERE id = ? AND is_active = 1",
          [discountCodeId],
        );
        // MA-GIAM-1 (A3): mã bị xoá / vô hiệu giữa phép kiểm (ngoài giao dịch) và đây → không giảm, không tạo đơn.
        if (!freshCode) {
          await tx.rollback();
          return res.status(400).json({
            error: `Mã giảm giá "${finalDiscountCode}" vừa bị xoá hoặc tắt. Vui lòng bỏ mã hoặc thử mã khác.`,
            code: "MA_GIAM_KHONG_CON",
          });
        }
        if (
          freshCode.usage_limit > 0 &&
          freshCode.used_count >= freshCode.usage_limit
        ) {
          await tx.rollback();
          return res.status(400).json({
            error: `Mã giảm giá "${finalDiscountCode}" vừa hết lượt dùng (có đơn khác vừa dùng trước). Vui lòng bỏ mã hoặc thử mã khác.`,
            code: "DISCOUNT_CODE_LIMIT_REACHED",
          });
        }
        await tx.run(
          "UPDATE pos_discount_codes SET used_count = used_count + 1, updated_at = ? WHERE id = ?",
          [now, discountCodeId],
        );
        // P26c (D4): voucher đổi điểm của mã này chuyển 'used', gắn đơn (huỷ / xoá / duyệt hoàn trả về — traLuotMa).
        // Từ VOUCHER-2 mọi mã có dòng ví đã tách sang danh sách voucher (tiêu ở câu dưới), nên tới đây không còn mã voucher — câu này giữ làm khoá
        // phòng thủ (và neo đột biến BV-D4-bo-voucher-used của viec/P26c), luôn được 0 dòng.
        await tx.run(
          "UPDATE pos_voucher_grants SET status = 'used', used_order_id = ?, used_at = ? WHERE UPPER(code) = UPPER(?) AND status = 'available'",
          [orderId, now, finalDiscountCode],
        );
      }

      // Q16: phiên chờ chuyển khoản tạo SAU lúc kiểm (chen giữa kiểm và giao dịch này) → đọc lại phần đang giữ TRONG giao dịch ghi, trước câu tiêu.
      const dangGiu = await voucherDangGiu(tx, dsVoucher.map((v) => v.code), phien?.id);
      if (dangGiu.length) {
        await tx.rollback();
        return res.status(400).json({ error: `Voucher ${dangGiu[0]}: đang được giữ cho một thanh toán chuyển khoản chưa xong — đợi tiền về hoặc huỷ phiên đó`,
          code: "VOUCHER_DANG_GIU", ma: dangGiu[0] });
      }
      // VOUCHER-2 (G): tiêu từng voucher TRONG giao dịch — điều kiện chặn đua viết ngay trong câu ghi, kiểm `changes`: hai đơn cùng voucher → một đơn.
      for (const [i, v] of dsVoucher.entries()) {
        const a = await tx.run(`UPDATE pos_discount_codes SET used_count = used_count + 1, updated_at = ?
          WHERE id = ? AND is_active = 1 AND (COALESCE(usage_limit, 0) <= 0 OR used_count < usage_limit)`, [now, v.id]);
        const b = a.changes === 1 ? await tx.run(`UPDATE pos_voucher_grants SET status = 'used', used_order_id = ?, used_at = ?, so_tien_giam = ?
          WHERE id = ? AND status = 'available'`, [orderId, now, uuDai.giam_voucher[i], v.grant_id]) : { changes: 0 };
        if (b.changes !== 1) {
          await tx.rollback();
          return res.status(400).json({ error: `Voucher ${v.code}: vừa được dùng ở đơn khác`, code: "VOUCHER_DA_DUNG", ma: v.code });
        }
      }

      // P26d (chủ quán thêm 18.10): gói / thẻ hội viên khách vừa trả tiền ghi TRONG giao dịch đơn — trước đây ghi sau commit và
      // nuốt lỗi → khách trả tiền mà không có gói / thẻ, quầy vẫn báo thành công. Lỗi ở đây → rollback cả đơn (409 / 500).
      // Gói: tạo customer_package khi mua gói (hỗ trợ mua nhiều gói)
      if (package_buy && package_buy.package_id && phone) {
        for (let i = 0; i < pkgQty; i++) {
          const cpResult = await tx.run(
            `INSERT INTO pos_customer_packages (customer_phone, package_id, order_id, total_qty, delivered_qty, status, created_at, updated_at)
             VALUES (?, ?, ?, ?, 0, 'active', ?, ?)`,
            [phone, package_buy.package_id, orderId, soLuotGoi, now, now]
          );
          const newCpId = Number(cpResult.lastInsertRowid);
          console.log(`📦 Created customer package #${newCpId} (${i + 1}/${pkgQty}) for ${phone}: ${soLuotGoi} SP`);

          // Giao lần 1 cùng đơn — chỉ áp dụng cho gói đầu tiên
          if (i === 0) {
            const firstDeliveryQty = orderItems.reduce((s, item) => s + (item.from_package ? item.quantity : 0), 0);
            if (firstDeliveryQty > 0) {
              await tx.run(
                `UPDATE pos_customer_packages
                 SET delivered_qty = ?,
                     status = CASE WHEN ? >= total_qty THEN 'completed' ELSE 'active' END,
                     updated_at = ?
                 WHERE id = ?`,
                [firstDeliveryQty, firstDeliveryQty, now, newCpId]
              );
              await tx.run('UPDATE pos_orders SET customer_package_id = ? WHERE id = ?', [newCpId, orderId]);
              console.log(`📦 First delivery: ${firstDeliveryQty} SP for package #${newCpId}`);
            }
          }
        }
      }

      // TIER-1c / HANG-1: mua gói thẻ → ghi MỘT dòng sổ (loai ban + số tháng). Hạn thật cộng lại từ sổ mỗi lần đọc (membershipStatus.js —
      // cộng nối, hai quầy cùng bán không mất kỳ); expires_at ghi hạn tính lúc ghi (chỉ API /nhat-ky trả ra; cộng tháng phép UTC — GIO-VN-1).
      if (membershipTier && phone) {
        const dongThe = { tier_id: membershipTier.id, tier_name: membershipTier.name, loai: 'ban', so_thang: membershipGoi.so_thang, purchased_at: now };
        const expiresAt = await hanSauDong(tx, phone, dongThe);

        await tx.run(
          `INSERT INTO pos_membership_purchases
            (customer_phone, tier_id, tier_name, price_paid, order_id, purchased_at, expires_at, created_by, loai, so_thang)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'ban', ?)`,
          [phone, membershipTier.id, membershipTier.name, membershipGoi.gia, orderId, now, expiresAt, req.user.username, membershipGoi.so_thang],
        );
        console.log(`🎟️ Đã ghi mua thẻ ${membershipTier.name} cho ${phone}, hết hạn ${expiresAt}`);
      }

      // 6. LOY-1 Gói 2: cộng điểm (đã tính sẵn NGOÀI tx). Bọc try/catch để lỗi ghi điểm
      //    KHÔNG kéo rollback đơn — tiền/đơn quan trọng hơn điểm thưởng.
      if (diemTao) {
        try {
          await tx.run(
            `INSERT INTO pos_point_transactions (
              customer_phone, type, points, order_id, expires_at, reason, created_by, created_at
            ) VALUES (?, 'earn', ?, ?, ?, ?, ?, ?)`,
            [phone, diemTao.diem, orderId, diemTao.han,
             `Tích điểm đơn ${orderCode}`, req.user.username, now],
          );
        } catch (loyErr) {
          console.error(`⚠️ Đơn ${orderCode} - Ghi điểm lỗi (bỏ qua, đơn vẫn hoàn tất):`, loyErr.message);
        }
      }

      // COMMIT - tất cả thành công → ghi vào DB
      await tx.commit();
      console.log(`✅ Đơn ${orderCode} - Transaction committed (order + wallet + log)`);

    } catch (txErr) {
      // BẤT KỲ lỗi nào → rollback tất cả, không mất tiền
      await tx.rollback();
      console.error(`❌ Đơn ${orderCode || '(chưa có mã)'} - Transaction rolled back:`, txErr.message);
      throw txErr;
    }

    // ========== SAU TRANSACTION: Các thao tác không quan trọng ==========
    if (phone) await chotDonDau(orderId);   // GIOI-THIEU-1 (B2): đơn đầu hoàn tất của người được mời → thưởng người giới thiệu (giao dịch riêng, lỗi chỉ log)

    // Tạo registration cho khách mới (không quan trọng, lỗi không ảnh hưởng đơn)
    if (is_new_customer && phone && customer_name) {
      try {
        const existingReg = await queryOne(
          "SELECT id, notes FROM pos_registrations WHERE phone = ? AND status = ?",
          [phone, "pending"],
        );
        if (existingReg) {
          const newNotes = existingReg.notes
            ? `${existingReg.notes}, ${orderCode}`
            : `Từ POS - Đơn hàng: ${orderCode}`;
          await run("UPDATE pos_registrations SET notes = ? WHERE id = ?", [
            newNotes, existingReg.id,
          ]);
        } else {
          await run(
            `INSERT INTO pos_registrations (phone, name, notes, status, created_by, created_at)
            VALUES (?, ?, ?, 'pending', ?, ?)`,
            [phone, customer_name, `Từ POS - Đơn hàng: ${orderCode}`,
             req.user.username, now],
          );
        }
      } catch (regErr) {
        console.error("Registration creation error:", regErr);
      }
    }

    // Bước 3 (08.08.2026) — Mã ưu đãi khách mới: in trên bill, đổi lấy tài khoản App KH.
    // INERT với đơn hàng — lỗi ở đây KHÔNG được làm hỏng đơn đã tạo xong, chỉ log rồi bỏ qua.
    // Luật: in cho MỌI đơn, trừ khi đơn có SĐT và SĐT đó đã từng claim ưu đãi này trước đây.
    try {
      let alreadyClaimed = !!signupCode;   // LAM-TRON-1: đơn chờ nhận tiền thừa đã có mã (sinh trong giao dịch) — một đơn một mã
      if (phone && !alreadyClaimed) {
        const claimedBefore = await queryOne(
          'SELECT id FROM pos_signup_codes WHERE claimed_phone = ? LIMIT 1',
          [phone]
        );
        alreadyClaimed = !!claimedBefore;
      }
      if (!alreadyClaimed && !goiNap && !giftBan) {   // NAP-1: đơn nạp không có mã bill (nạp không tích điểm, không ưu đãi)
        signupCode = await ghiMaBill({ queryOne, run }, orderId, phone, now);
      }
    } catch (signupErr) {
      console.error('Signup code creation error:', signupErr.message);
    }

    res.json({
      success: true,
      order: {
        id: orderId,
        code: orderCode,
        subtotal,
        discount_type: finalDiscountType,
        discount_value: finalDiscountValue,
        flash_discount: flashApplied ? flashDiscountAmount : 0,
        tier_discount: tierApplied ? tierDiscountAmount : 0,
        giam_dot: giamDot,
        dot: tongTheoDot(orderItems),
        customer_tier: appliedTierName,
        discount: totalDiscountAmount,
        discount_amount: finalDiscountAmount + giamOMa,
        discount_code: maGhiDon?.code || null,
        shipping_fee: phiKhachTra,
        giam_ship: giamShip,
        giam_aha: giamAha,
        vouchers: dongVoucher,
        total,
        items: orderItems.map(({ combo_ct: _, ...d }) => d),   // COMBO-1c: bản chụp combo là dữ liệu nội bộ của lúc tính, không trả ra màn hình
        balance_after: balanceAfter,
        nap: goiNap ? { vao_tk: goiNap.vao_tk, thuong: goiNap.vao_tk - goiNap.khach_tra } : null,
        so_gift_card: soGift,
        debt_amount: finalDebtAmount,
        payment_status: finalPaymentStatus,
        created_by: req.user.display_name || req.user.username,
        created_at: now,
        signup_code: phone ? null : signupCode,   // LAM-TRON-1b (S7): đơn có tài khoản đã tích điểm lúc bán — tờ dự phòng không in ô mã (bill chính cũng không)
        lam_tron: tron ? tron.lam_tron : null,   // LAM-TRON-1: ± làm tròn phần tiền mặt; quầy in "Làm tròn (tiền mặt)"
        tien_le_trang_thai: tron?.trang_thai ?? null,
        tien_thoi: tienThoi ? tienThoi.soTien : null,   // TIEN-THUA-2: tiền trả lại khách để lại (quầy in / màn kết thúc)
        tien_thoi_trang_thai: tienThoi?.trangThai ?? null,
        so_du_vi_sau: soDuViSau,
        // POS-NHANDIEM-UI-v1 → LAM-TRON-1b: chữ ô mã của tờ dự phòng dựng sẵn ở máy chủ — khách vãng lai nhập mã 8 số trong App trước giờ hết hạn để
        // nhận điểm (× hệ số, hoặc ×1 khi nhân điểm tắt) + tiền thừa. Ưu đãi khách mới qua mã bill đã tắt (bước 095).
        // Có ô hay không: CÙNG vị từ với bill chính (hoaDon.js dungMaNhanDiem — đơn đủ điểm, đã thu, Flash, tiền thừa chờ) — không dựng biểu thức riêng.
        ...(await (async () => {
          try {
            if (!signupCode || phone) return {};
            const don = await queryOne('SELECT * FROM pos_orders WHERE id = ?', [orderId]);
            const m = don && await dungMaNhanDiem(don);
            if (!m) return {};
            const thua = m.tien_thua || 0;
            const traLai = m.tien_thoi || 0;   // TIEN-THUA-2: tiền trả lại chờ nhận (đơn bấm nút) — hạn của mã đã theo đơn (het_han_luc)
            if (!m.diem && !thua && !traLai) return { ma_bill_het_han: m.het_han_luc };   // không có gì để nhận → không chữ ô mã → tờ không in ô (như bill chính)
            return { signup_nhan: m.diem ? 'MÃ NHẬN ĐIỂM' : 'MÃ NHẬN TIỀN THỪA', ma_bill_het_han: m.het_han_luc,
              signup_loi: `Nhập mã trong App trước ${gioHetChu(m.het_han_luc)}` + (thua ? ` · Tiền thừa +${thua}đ` : '') + (traLai ? ` · Tiền trả lại +${traLai}đ` : '') };
          } catch (e) {
            return {};   // lỗi đọc cấu hình KHÔNG được làm hỏng việc tạo đơn
          }
        })()),
      },
    });
  } catch (err) {
    console.error("Create order error:", err);
    loiGhi(res, err);
  }
}
router.post("/", authenticate, (req, res) => taoDon(req, res));

/**
 * VOUCHER-2 — kiểm danh sách voucher của MỘT đơn → { ds: [{ id, grant_id, code, loai, gia_tri, tran, ship, dong }], loi: [{ ma, code, error, ly_do }], toiDa }.
 * Thứ tự phép: có / bật → chính chủ (Q1) → đã dùng → hạn → tối đa N → ship cần đơn giao → món thường (luật 10.11) → tối thiểu (tiền món thường)
 * → % lúc Flash (F2) → một voucher % (Q4; voucher ship không tính — Q10) → nhóm / món chọn có trong giỏ (Q3). Chỉ đọc; tiêu ở giao dịch taoDon.
 */
const LOI_KHONG_MON_THUONG = "Mã / voucher chỉ áp cho món thường — không áp lên thẻ hạng, gói trả trước, nạp tiền";
async function kiemVoucherDon(maVoucher, ctx) {
  const ds = [], loi = [];
  if (!maVoucher.length) return { ds, loi };
  const dem = { so: 0, phanTram: 0, toiDa: await layToiDaVoucher() };   // VOUCHER-3 (1): N một nguồn (voucherCode.VOUCHER_TOI_DA)
  for (const ma of maVoucher) {
    const x = await xetMotVoucher(ma, ctx, dem);
    if (x.loi) { loi.push(x.loi); continue; }
    dem.so++;
    if (!x.v.ship && x.v.loai === "percent") dem.phanTram++;
    ds.push(x.v);
  }
  return { ds, loi, toiDa: dem.toiDa };
}

/**
 * VOUCHER-3 (chủ quán 10.12) — MỘT hàm xét MỘT voucher trên giỏ (tách từ vòng kiemVoucherDon): dùng cho voucher gửi lên VÀ cho voucher ví chưa chọn
 * (vouchers_xet — quầy / App vẽ mờ + lý do). dem = { so, phanTram, toiDa } của các voucher ĐÃ nhận. → { v } | { loi: { error, code, ma, ly_do }, ngoaiVi }
 * (ngoaiVi: voucher không còn dùng được ở ví — ví đã ẩn).
 */
async function xetMotVoucher(ma, { orderItems, khongGiam, tienMonThuong, phone, flashApplied, coGiao, homNay, boPhienId }, dem) {
  const mon = orderItems.map((it, i) => (khongGiam(it) ? -1 : i)).filter((i) => i >= 0);
  const v = await queryOne(`SELECT d.*, g.id AS grant_id, g.customer_phone AS chu, g.status AS trang_thai FROM pos_voucher_grants g
    JOIN pos_discount_codes d ON UPPER(d.code) = UPPER(g.code) WHERE UPPER(g.code) = ? ORDER BY g.id LIMIT 1`, [ma]);
  // Q17: có / bật · đơn gốc P20b · chính chủ · đã dùng · hạn · đang bị phiên khác giữ (Q16) — MỘT hàm với ví voucher (diemKhach.layVoucherKhach).
  const conDung = await xetVoucherConDung(v, { phone, homNay, boPhienId });
  const ship = !!Number(v?.giam_ship), phanTram = v?.discount_type === "percent";
  let dong = null;
  if (v && v.ap_dung && v.ap_dung !== "tat_ca") {
    let ids = [];
    try { ids = JSON.parse(v.ap_dung_ids || "[]").map(Number).filter(Number.isInteger); } catch { ids = []; }
    let khop = (it) => ids.includes(Number(it.product_id));
    if (v.ap_dung === "nhom") {
      const tv = ids.length ? await query(`SELECT sx_product_type, sx_product_id FROM pos_product_group_members WHERE group_id IN (${ids.map(() => "?").join(",")})`, ids) : [];
      const bo = new Set(tv.map((x) => `${x.sx_product_type}_${x.sx_product_id}`));
      khop = (it) => bo.has(`${it.sx_product_type}_${it.sx_product_id}`);
    }
    // TOPPING-1 (chat Q3): dòng topping theo khớp của LY cha — voucher nhóm "trà" giảm cả topping của ly trà.
    dong = mon.filter((i) => (khop(orderItems[i]) || (orderItems[i].cha != null && khop(orderItems[orderItems[i].cha]))) && orderItems[i].total_price > 0);
  }
  // KHOA-KH-1 (chốt 3): voucher chia sẻ được của tài khoản đang khoá không ai tiêu được (khách lẻ, khách khác, App) — chặn theo CHỦ voucher, ở đây (đường
  // bán) chứ không ở xetVoucherConDung (ví / xem trước xoá vẫn đếm voucher của khách như cũ).
  // Mã RIÊNG (không dùng TK_BI_KHOA): người dùng voucher có thể là khách KHÔNG bị khoá — App gặp TK_BI_KHOA thì đăng xuất (hợp đồng v67).
  const khoaChu = !conDung && v?.chu && (await khoaTaiKhoanSdt(v.chu)) ? ["VOUCHER_TK_KHOA", "Voucher của tài khoản đang khoá — không dùng được"] : null;
  const sai = conDung || khoaChu
    || (dem.so >= dem.toiDa ? ["VUOT_SO_VOUCHER", `Mỗi đơn dùng tối đa ${dem.toiDa} voucher`]
      : ship && !coGiao ? ["VOUCHER_SHIP_CAN_GIAO", "Voucher giao hàng chỉ dùng cho đơn giao"]
        : !ship && tienMonThuong <= 0 ? ["MA_KHONG_AP_MON_THUONG", LOI_KHONG_MON_THUONG]
          : Number(v.min_order) > tienMonThuong ? ["VOUCHER_CHUA_DU_DON", `Đơn chưa đủ tối thiểu ${Math.round(Number(v.min_order)).toLocaleString("vi-VN")}đ (tính trên món thường)`]
            : !ship && phanTram && flashApplied ? ["VOUCHER_PHAN_TRAM_FLASH", "Đang Giờ vàng — chỉ dùng được voucher giảm tiền, không dùng voucher %"]
              : !ship && phanTram && dem.phanTram >= 1 ? ["VOUCHER_PHAN_TRAM_HAI", "Mỗi đơn chỉ dùng một voucher giảm %"]
                : dong && !dong.length ? ["VOUCHER_KHONG_CO_MON", "Đơn chưa có món được áp voucher này"] : null);
  if (sai) return { loi: { error: `Voucher ${ma}: ${sai[1]}`, code: sai[0], ma, ly_do: sai[1] }, ngoaiVi: !!conDung };
  return { v: { id: v.id, grant_id: v.grant_id, code: v.code, loai: phanTram ? "percent" : "fixed", gia_tri: Number(v.discount_value) || 0,
    tran: Number(v.max_discount) || 0, ship, dong } };
}

/** VOUCHER-3 (6): lời cho voucher giảm 0đ. coSo = tinhUuDai.co_so — theo món mà CÁC MÓN của nó đã giảm hết giữ câu Q24 cũ; món còn tiền mà phần đơn đã
 *  giảm hết, hay % làm tròn ra 0 → "Không giảm được". */
function loiVoucher0d(v, coSo) {
  const hetMon = !!v.dong && !v.ship && !(coSo > 0);
  const ly_do = hetMon ? "Không còn món để giảm" : "Không giảm được trên đơn này (0đ)";
  return { error: hetMon ? `Voucher ${v.code} không còn món để giảm` : `Voucher ${v.code}: ${ly_do}`, code: hetMon ? "VOUCHER_HET_MON" : "VOUCHER_KHONG_GIAM",
    ma: v.code, ly_do };
}

/** COMBO-1a (Q6): voucher / mã giảm TIỀN cho cả đơn (không %, không theo món) — loại đơn có combo nhận. */
const laVoucherTien = (v) => v.loai !== "percent" && !Array.isArray(v.dong);
/** COMBO-1a (Q6, chủ quán 26.12): MỘT luật mã / voucher cho đơn có combo — chỉ nhận loại TIỀN cả đơn, và chỉ khi MỌI combo bật "dùng voucher". → null | { error, code }.
 *  Dùng ở khối voucher của taoDonGoc (mã + voucher đã chọn) và xetVoucherVi (voucher ví chưa chọn). */
function loiVoucherCombo(combos, laTien) {
  const tat = combos.find((c) => !c.ct.cho_voucher);
  if (tat) return { error: `${tat.ct.ten} không dùng chung mã / voucher giảm giá. Muốn dùng mã thì làm combo một đơn, món khác một đơn`, code: "COMBO_CHI_VOUCHER_TIEN" };
  if (combos.length && !laTien) {
    return { error: "Đơn có combo chỉ dùng được voucher giảm tiền cho cả đơn. Muốn dùng voucher % hoặc giảm theo món thì tách món ngoài combo sang đơn khác",
      code: "COMBO_CHI_VOUCHER_TIEN" };
  }
  return null;
}

/**
 * VOUCHER-3 (chủ quán 10.12): mọi voucher đang có ở ví khách → [{ ma, dung_duoc, ly_do, code }]. Đã chọn: theo kết quả xét của đơn. Chưa chọn: CÙNG
 * xetMotVoucher với các voucher đã nhận, rồi tính thử (thu(v) = tinhUuDai thêm v) — giảm 0đ cũng mờ. Voucher ví không còn dùng được → bỏ (ví ẩn).
 */
async function xetVoucherVi(phone, ctx, kv, dsVoucher, thu, combos = []) {
  const ra = new Map();
  for (const v of dsVoucher) ra.set(v.code.toUpperCase(), { ma: v.code, dung_duoc: true, ly_do: null, code: null });
  for (const l of kv.loi) ra.set(String(l.ma).toUpperCase(), { ma: l.ma, dung_duoc: false, ly_do: l.ly_do, code: l.code });
  const dem = { so: dsVoucher.length, phanTram: dsVoucher.filter((v) => !v.ship && v.loai === "percent").length, toiDa: kv.toiDa ?? await layToiDaVoucher() };
  const vi = await query("SELECT UPPER(code) AS code FROM pos_voucher_grants WHERE customer_phone = ? AND status = 'available' ORDER BY id DESC", [phone]);
  for (const { code } of vi) {
    if (ra.has(code)) continue;
    const x = await xetMotVoucher(code, ctx, dem);
    if (x.ngoaiVi) continue;
    if (x.loi) { ra.set(code, { ma: code, dung_duoc: false, ly_do: x.loi.ly_do, code: x.loi.code }); continue; }
    const lc = loiVoucherCombo(combos, laVoucherTien(x.v));   // COMBO-1a soát 1 (Q6 / 4c): CÙNG luật với voucher đã chọn — màn hình không chép luật
    if (lc) { ra.set(code, { ma: code, dung_duoc: false, ly_do: lc.error, code: lc.code }); continue; }
    const u = thu(x.v), i = dsVoucher.length;
    const l = u.giam_voucher[i] > 0 ? null : loiVoucher0d(x.v, u.co_so[i]);
    ra.set(code, { ma: code, dung_duoc: !l, ly_do: l?.ly_do || null, code: l?.code || null });
  }
  return [...ra.values()];
}

/**
 * UUDAI-1: POST /api/pos/orders/tinh-thu — giỏ hỏi trước số máy chủ sẽ tính (hạng, mã, cách đã chọn, câu ghi giỏ). Đi ĐÚNG taoDon ở chế
 * độ chỉ tính (cùng phép kiểm, cùng tinhUuDai) → số tinh-thu = số POST / ghi. Không ghi gì, không gọi SX; thân chỉ nhận các trường
 * của giỏ (không trường tiền → các nhánh ví / chuyển khoản / nợ không chạy).
 */
const TRUONG_TINH_THU = ["customer_phone", "customer_name", "items", "discount_code", "vouchers", "shipping_fee", "customer_package_id", "package_buy", "membership_buy", "giao", "goi_nap_id", "gift_card",
  "chuong_trinh_id", "da_xem_giay_to"];   // CT-1b: báo giá đơn chương trình (mức / % máy chủ tự đọc)
router.post("/tinh-thu", authenticate, async (req, res) => {
  const than = Object.fromEntries(TRUONG_TINH_THU.filter((x) => req.body?.[x] !== undefined).map((x) => [x, req.body[x]]));
  const kq = await taoDon({ body: than, user: req.user }, res, { chiTinh: true, tinhThu: true });
  if (!res.headersSent) res.json({ success: true, ...kq.chiTiet });
});
/**
 * POST /api/pos/orders/:id/pay-debt
 * Xác nhận thanh toán nợ cho đơn hàng — CHỈ tiền mặt (TIEN-KHOA-2; chuyển khoản → 400 THU_NO_CK_PHAI_QR)
 * - Cập nhật debt_amount, cash_amount
 * - Cập nhật payment_status thành 'paid' nếu hết nợ
 */
router.post("/:id/pay-debt", authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const { payment_method, amount } = req.body;

    // TIEN-KHOA-2 (chủ quán 18.11): thu nợ CHỈ tiền mặt — chuyển khoản phải qua QR, đường này không mở phiên QR.
    if (payment_method === "transfer") {
      return res.status(400).json({ error: "Thu nợ chuyển khoản phải qua QR — tạm thu tiền mặt", code: "THU_NO_CK_PHAI_QR" });
    }
    // Validate payment_method
    if (payment_method !== "cash") {
      return res
        .status(400)
        .json({
          error: "Phương thức thanh toán không hợp lệ — thu nợ chỉ nhận tiền mặt (cash)",
          code: "CACH_TRA_LA",
        });
    }

    // Kiểm tra đơn hàng
    const order = await queryOne("SELECT * FROM pos_orders WHERE id = ?", [id]);
    if (!order) {
      return res.status(404).json({ error: "Không tìm thấy đơn hàng", code: "KHONG_TIM_THAY_DON" });
    }
    if (await chanKhoa(res, order.customer_phone)) return;   // KHOA-KH-1: thu nợ cộng điểm / thưởng giới thiệu cho tài khoản — khách khoá thì chặn

    if (order.status !== "completed") {   // P26c (C1): đơn đã huỷ / đã hoàn không thu nợ
      return res.status(400).json({ error: "Đơn hàng đã bị hủy / đã hoàn tiền", code: "DON_KHONG_HOP_LE" });
    }

    if (order.payment_status === "paid") {
      return res
        .status(400)
        .json({ error: "Đơn hàng đã được thanh toán đầy đủ", code: "DA_THU_ROI" });
    }

    if (!order.debt_amount || order.debt_amount <= 0) {
      return res.status(400).json({ error: "Đơn hàng không có nợ", code: "DON_KHONG_NO" });
    }

    // P26d (chủ quán 19.10): amount gửi lên phải là số nguyên dương hữu hạn; không gửi = thu đủ. Ngoại lệ (K5): đúng bằng nợ trong
    // sổ — màn Lịch sử đơn gửi amount = debt_amount; nợ có thể lẻ (chiết khấu % không làm tròn, nợ lấy từ máy khách lúc tạo đơn).
    if (amount != null && amount !== order.debt_amount && !(Number.isInteger(amount) && amount > 0)) {
      return res.status(400).json({ error: "Số tiền thu phải là số nguyên dương", code: "SO_TIEN_KHONG_HOP_LE" });
    }

    const now = getNow();
    const paidAmount = amount || order.debt_amount;

    if (paidAmount > order.debt_amount) {
      return res
        .status(400)
        .json({
          error: `Số tiền thanh toán không được vượt quá nợ (${order.debt_amount.toLocaleString('vi-VN')}đ)`,
          code: "VUOT_QUA_NO",
        });
    }

    // Tính toán số nợ còn lại
    const remainingDebt = order.debt_amount - paidAmount;
    const newPaymentStatus = remainingDebt <= 0 ? "paid" : "partial";

    // Cập nhật đơn hàng
    // POS-NEN-v1 (P19): CHỐNG THU HAI LẦN. Trước đây câu UPDATE chỉ lọc theo id —
    // hai lệnh thu cùng lúc (bấm đúp, hay sau này payOS gọi webhook hai lần) cùng đọc
    // thấy "còn nợ 19.000đ" rồi cùng cộng tiền: đơn 19.000đ thành tiền mặt 38.000đ.
    // Đã chứng minh trên máy chủ thật với độ trễ mạng như Turso. Nay chỉ ghi khi nợ
    // trong sổ còn ĐÚNG bằng số vừa đọc, rồi kiểm số dòng bị đổi.
    const cotTien = "cash_amount";   // TIEN-KHOA-2: thu nợ chỉ tiền mặt (transfer bị chặn ở đầu route)
    // P22-23: thu ĐỦ đơn có SĐT, không Flash → cộng điểm theo cài đặt LÚC THU. Tính NGOÀI giao dịch như LOY-1; lỗi → bỏ điểm, vẫn thu.
    let diemThu = null;
    if (newPaymentStatus === "paid" && order.customer_phone && loaiDonTichDiem({ flash: Number(order.flash_discount) > 0 })) {   // DIEM-HESO-3: cùng vị từ lúc bán (nạp / gift không ghi nợ)
      try {
        diemThu = await tinhDiemDon(tienTinhDiem({ ...order, [cotTien]: (Number(order[cotTien]) || 0) + paidAmount }), now);
      } catch (loyPrepErr) {
        console.error(`⚠️ Đơn ${order.code} - lỗi chuẩn bị điểm khi thu nợ (bỏ qua):`, loyPrepErr.message);
      }
    }
    // P26d (chủ quán thêm 18.10): thu + nhật ký + sổ debt_payment trong MỘT giao dịch — trước đây ba lệnh tự commit, lỗi ở lệnh
    // 2 / 3 → 500 trong khi tiền đã thu (hoặc nuốt lỗi nhật ký). Nhật ký truyền tx: ghi trong giao dịch, lỗi thì rollback (Q6).
    const tx = await beginTransaction();
    try {
      const kqThu = await tx.run(
        `UPDATE pos_orders SET ${cotTien} = COALESCE(${cotTien}, 0) + ?, debt_amount = ?, payment_status = ?
          WHERE id = ? AND debt_amount = ? AND payment_status != 'paid' AND status = 'completed'`,
        [paidAmount, remainingDebt, newPaymentStatus, id, order.debt_amount],
      );
      if (kqThu.changes !== 1) {
        await tx.rollback();
        return res.status(409).json({
          error: "Đơn vừa được thu bởi một thao tác khác — tải lại để xem",
          code: "DA_THU_ROI",
        });
      }
      // P22-23: điểm trong CÙNG giao dịch với lần thu. Chặn đua hai tầng: UPDATE trên chỉ cho MỘT lần thu chuyển 'paid'; NOT EXISTS
      // trong câu ghi chặn cộng đôi đơn CŨ đã có điểm lúc tạo (luật cũ). Lỗi ghi điểm không làm hỏng lần thu (khuôn LOY-1).
      if (diemThu) {
        try {
          const kqDiem = await tx.run(
            `INSERT INTO pos_point_transactions (customer_phone, type, points, order_id, expires_at, reason, created_by, created_at)
             SELECT ?, 'earn', ?, ?, ?, ?, ?, ?
             WHERE NOT EXISTS (SELECT 1 FROM pos_point_transactions WHERE order_id = ? AND type = 'earn')`,
            [order.customer_phone, diemThu.diem, order.id, diemThu.han, `Tích điểm đơn ${order.code}`, req.user.username, now, order.id],
          );
          if (kqDiem.changes !== 1) console.log(`ℹ️ Đơn ${order.code} đã có điểm lúc tạo (luật cũ) — không cộng đôi`);
        } catch (loyErr) {
          console.error(`⚠️ Đơn ${order.code} - Ghi điểm khi thu nợ lỗi (bỏ qua, vẫn thu):`, loyErr.message);
        }
      }
      await nhatKyDon.ghiNhatKy(Number(id), "thu",
        `Thu ${nhatKyDon.tenCach(payment_method)} ${nhatKyDon.tien(paidAmount)}` +
          (remainingDebt > 0 ? ` · còn nợ ${nhatKyDon.tien(remainingDebt)}` : ""),
        req.user.username, { cach: payment_method, so_tien: paidAmount, con_no: remainingDebt }, tx);

      // Log giao dịch thanh toán nợ
      if (order.customer_phone) {
        await tx.run(
          `
          INSERT INTO pos_balance_transactions (
            customer_phone, customer_name, type, amount,
            balance_before, balance_after, order_id,
            notes, created_by, created_at
          ) VALUES (?, ?, 'debt_payment', ?, 0, 0, ?, ?, ?, ?)
        `,
          [
            order.customer_phone,
            order.customer_name,
            paidAmount,
            id,
            `Thanh toán nợ đơn ${order.code} bằng tiền mặt`,
            req.user.username,
            now,
          ],
        );
      }
      await tx.commit();
    } catch (txErr) {
      await tx.rollback();
      throw txErr;
    }
    if (newPaymentStatus === "paid") await chotDonDau(Number(id));   // GIOI-THIEU-1 (B2, K4): đơn nợ cũ thu đủ = hoàn tất

    res.json({
      success: true,
      message: "Đã xác nhận thanh toán thành công",
      data: {
        order_id: id,
        order_code: order.code,
        paid_amount: paidAmount,
        payment_method: payment_method,
        remaining_debt: remainingDebt,
        payment_status: newPaymentStatus,
      },
    });
  } catch (err) {
    console.error("Pay debt error:", err);
    loiGhi(res, err);   // P26d: bận → 409 KHO_BAN (giao dịch đã rollback); khác → 500 không lộ câu nội bộ
  }
});

// P26c: hoàn ví khi huỷ / xoá đơn còn hiệu lực — số tiền theo soTienHoan (Q4 gói, H2 = 1B toàn bộ vào ví, H4 trừ tiền đã đền),
// ví mẹ nhận trước. Đơn không gói, không đền: đúng như P26b (phần ví con + phần ví mẹ).
// HUY-1 (D, E — chủ quán 05.11): `huy` = { ma, chu } (chỉ route huỷ) → hoàn TOÀN BỘ đã trả: soTienHoan nhận cả tiền mặt + CK (vẫn trừ phần
// đền, mẹ nhận trước, đơn gói như cũ); phần ngoài ví chia tiền mặt (≤ cash_amount) rồi CK. Khách lẻ (không SĐT) → MỘT khoản trong sổ
// pos_hoan_tien_mat: tiền mặt từ két (lối duy nhất lấy tiền mặt ra khỏi két) hoặc — HUY-LIEN-2, chủ quán "đã hoàn tiền ngoài máy" đơn giao
// (`huy.hoanNgoai`) — chuyển khoản từ tài khoản quán (cột cach). Xoá đơn không truyền `huy` → y như cũ (K5). Trả { tai_khoan, tien_mat, chuyen_khoan }.
/** Phép chia khoản hoàn của huỷ (`huy` khác null) / xoá đơn — CHỈ ĐỌC. hoanVi ghi theo nó; HUY-LIEN-2 B6: hộp Cần duyệt hiện số hoàn ngoài máy (`ngoaiVi`). */
async function chiaHoan(tx, order, huy = null) {
  const meTra = order.parent_phone ? Number(order.parent_balance_amount || 0) : 0;
  const viCon = Number(order.balance_amount || 0), tienMat = tienMatHoan(order), ck = Number(order.transfer_amount || 0);
  const { me, con, coGoi } = await soTienHoan(tx, order, viCon + meTra + (huy ? tienMat + ck : 0));
  // Đơn mua gói: phần vượt số khách trả bằng ví (= phần tiền mặt / CK, H2) ghi dòng riêng cách 'hoan_goi', KHÔNG giảm total_spent
  // (nó chưa từng là tiền chi từ ví — soát vòng 1 lỗi 4). Đối soát: I11 canh phần ví, I19 canh cả đơn.
  const tuVi = coGoi || huy ? Math.min(con, viCon) : con;
  return { me, con, tuVi, ngoaiVi: con - tuVi, tienMat };
}
async function hoanVi(tx, order, nguoi, luc, viec, huy = null) {
  const { me, tuVi, tienMat, ...chia } = await chiaHoan(tx, order, huy);
  const ngoaiVi = huy?.thu ? 0 : chia.ngoaiVi;   // DON-THU-2 (Câu 1): đơn thử — tiền mặt / CK coi như chưa từng thu: không vào ví, không ra két
  if (huy && !order.customer_phone) {
    const cach = huy.hoanNgoai || 'tien_mat';
    if (ngoaiVi > 0) {
      await tx.run('INSERT INTO pos_hoan_tien_mat (order_id, so_tien, ly_do_ma, ly_do, nguoi, luc, cach) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [order.id, ngoaiVi, huy.ma, huy.chu, nguoi, luc, cach]);
    }
    return { tai_khoan: 0, tien_mat: cach === 'tien_mat' ? ngoaiVi : 0, chuyen_khoan: cach === 'chuyen_khoan' ? ngoaiVi : 0 };
  }
  const phanTienMat = huy ? Math.min(ngoaiVi, tienMat) : ngoaiVi;
  await ghiHoan(tx, order, { me, tuVi, tienMat: phanTienMat, ck: ngoaiVi - phanTienMat, huy: !!huy }, { nguoi, luc, ghiChu: `Hoàn tiền ${viec} đơn ${order.code}`,
    ghiChuMe: `Hoàn tiền mẹ ${viec} đơn ${order.code} (KH: ${order.customer_name})` });
  return { tai_khoan: me + tuVi + ngoaiVi, tien_mat: 0 };
}

/** LAM-TRON-1 — phần lẻ của đơn khi huỷ / đánh dấu thử (sau cổng trạng thái đơn — một lần). 'cho' → 'huy' (cổng `= 'cho'` + changes: lần nhận qua mã
 *  chen trước thì giữ 'da_nhan'); đơn thử có phần đã vào ví → dòng 'tien_le' âm (X6: đơn thử coi như chưa từng thu — ví có thể âm), → 'huy'.
 *  Ghi lại trạng thái vào `order` để chiaHoan (hoanVi) tính tiền mặt trả lại theo đúng trạng thái sau câu ghi. */
// TIEN-THUA-2: tiền trả lại khách để lại (đơn bấm "không đủ tiền trả lại") đi CÙNG luật với phần lẻ (QĐ 16.12) — một hàm, hai phần. Một đơn không bao
// giờ có cả hai (đơn bấm nút không làm tròn). Cột trạng thái là tên cố định trong danh sách này (không nội suy từ đầu vào).
const PHAN_TIEN_DON = [
  { cot: 'lam_tron', tt: 'tien_le_trang_thai', loaiVi: 'tien_le', chu: 'tiền lẻ' },
  { cot: 'tien_thoi', tt: 'tien_thoi_trang_thai', loaiVi: 'tien_thua', chu: 'tiền trả lại' },
];
async function huyTienLe(tx, order, opts) {
  for (const p of PHAN_TIEN_DON) await huyPhanTien(tx, order, p, opts);
}
async function huyPhanTien(tx, order, { cot, tt, loaiVi, chu }, { thu, nguoi, now }) {
  const lt = Number(order[cot] || 0);
  if (!(lt > 0)) return;
  if (order[tt] === 'cho') {
    const r = await tx.run(`UPDATE pos_orders SET ${tt} = 'huy' WHERE id = ? AND ${tt} = 'cho'`, [order.id]);
    if (r.changes === 1) { order[tt] = 'huy'; return; }
    // phòng thủ, không thể tới: `order` đọc trong cùng giao dịch ghi (huyDonTrongGiaoDich, BEGIN IMMEDIATE) nên không lần nhập mã nào chen được
    // giữa lúc đọc và câu UPDATE trên; vẫn đọc lại để chiaHoan không hoàn tiền mặt theo trạng thái cũ
    order[tt] = (await tx.queryOne(`SELECT ${tt} AS t FROM pos_orders WHERE id = ?`, [order.id]))?.t ?? null;
  }
  // LAM-TRON-1b: đơn thử có tiền thừa khách vãng lai ĐÃ nhận qua mã bill → dòng 'tien_thua' âm vào ví NGƯỜI đã nhận (SĐT của dòng ví) — cùng luật X6
  if (thu && order[tt] === 'da_nhan') {
    const nhan = await tx.queryOne("SELECT customer_phone FROM pos_balance_transactions WHERE order_id = ? AND type = 'tien_thua' AND amount > 0 ORDER BY id LIMIT 1", [order.id]);
    if (!nhan) return;
    const r = await tx.run(`UPDATE pos_orders SET ${tt} = 'huy' WHERE id = ? AND ${tt} = 'da_nhan'`, [order.id]);
    if (r.changes !== 1) return;
    await ghiVi(tx, { phone: nhan.customer_phone, ten: null, loai: "tien_thua", soTien: -lt, orderId: order.id, cachTra: "cash",
      ghiChu: `Thu hồi ${cot === 'lam_tron' ? 'tiền thừa' : chu} đơn thử ${order.code}`, nguoi, luc: now });
    order[tt] = 'huy';
    return;
  }
  if (thu && order[tt] === 'vao_vi' && order.customer_phone) {
    const r = await tx.run(`UPDATE pos_orders SET ${tt} = 'huy' WHERE id = ? AND ${tt} = 'vao_vi'`, [order.id]);
    if (r.changes !== 1) return;
    await ghiVi(tx, { phone: order.customer_phone, ten: order.customer_name || null, loai: loaiVi, soTien: -lt, orderId: order.id, cachTra: "cash",
      ghiChu: `Thu hồi ${chu} đơn thử ${order.code}`, nguoi, luc: now });
    order[tt] = 'huy';
  }
}

// HUY-1 (C): lý do huỷ — MỘT danh sách cho máy chủ, màn quầy (GET /orders/ly-do-huy) và App (nhãn, utils/donApp.js).
const LY_DO_HUY = { pha_nham: 'Pha nhầm món', bam_nham: 'Bấm nhầm', het_nguyen_lieu: 'Hết nguyên liệu', khach_doi_y: 'Khách đổi ý', khac: 'Khác' };
// KENH-1a: lý do CHỈ của đơn sàn — hằng riêng, không thêm vào LY_DO_HUY (danh sách đó trả nguyên cho quầy + App ở GET /ly-do-huy, donApp.js).
const LY_DO_SAN_HUY = { san_huy: 'Sàn huỷ' };
const LY_DO_DON_SAN = { ...LY_DO_HUY, ...LY_DO_SAN_HUY };
/** Thân huỷ → { ma, chu } hoặc null (thiếu / mã lạ / "khác" mà không ghi thêm). Thân cũ { reason } (màn Giao hàng) = "khác" + ghi thêm = reason.
 *  ds = danh sách lý do của đơn (mặc định LY_DO_HUY; đơn sàn thêm LY_DO_SAN_HUY). */
function docLyDoHuy(body, ds = LY_DO_HUY) {
  const moi = body?.ly_do_ma != null;
  const ma = moi ? String(body.ly_do_ma) : 'khac';
  const them = String((moi ? body.ghi_them : body?.reason) ?? '').trim().slice(0, 300);
  if (!Object.hasOwn(ds, ma) || (ma === 'khac' && !them)) return null;
  return { ma, chu: ma === 'khac' ? them : them ? `${ds[ma]} · ${them}` : ds[ma] };
}

const dongYeuCauHuy = (...a) => require("../viec/duLieu").dongYeuCauHuy(...a);   // require lười: viec/duLieu cũng gọi lại file này

/** Vai trò có quyền "Huỷ đơn" (cancel_order) — CÙNG vị từ coQuyen của checkPermission (chủ quán luôn có); mục Việc (nút Duyệt, chuông, kiểm trước
 *  mật khẩu — server/viec/duLieu.js coQuyenLoai) gọi cùng coQuyen với cùng mã quyền. */
const coQuyenHuy = (csdl, role) => coQuyen(csdl, role, "cancel_order");

/**
 * Huỷ một đơn — thân giao dịch của PUT /:id/cancel, CHỖ DUY NHẤT huỷ đơn (HUY-LIEN-2 B6: duyệt "huỷ đơn giao khách chưa tài khoản" ở mục Việc gọi CHÍNH
 * hàm này trong giao dịch của nó — server/viec/duLieu.js). Nơi gọi mở / chốt giao dịch; kiểm trước giao dịch (PIN, quyền hoàn ngoài máy) là việc của nơi gọi.
 * body = thân huỷ ({ ly_do_ma, ghi_them, do_da_pha, hoan_ngoai_may }) — mục Việc ghép "xin: <người xin>" vào ghi_them.
 * DONVI-1b: đơn của hộ khác qua cổng ho/cong.js — `hoXacNhan` = route đã kiểm PIN người bấm; `hoDaQua` = duyệt ở mục Việc (đã qua cổng lúc xin).
 * → { loi: { status, body } } (nơi gọi rollback) | { order, hoan }.
 * P26b: đọc đơn TRONG giao dịch; cổng DUY NHẤT là UPDATE có điều kiện `AND status = 'completed'` + kiểm số dòng đổi — đơn đã hoàn / đã huỷ / hai người
 * bấm huỷ cùng lúc: lệnh thua 400, ví không đổi, kho KHÔNG được trả lần hai (huyPhieuBan nằm sau cổng).
 */
async function huyDonTrongGiaoDich(tx, { orderId, user, body, now, thu = false, hoXacNhan = false, hoDaQua = false }) {
  // Cổng quyền "Huỷ đơn" của route đi THEO hàm (soát vòng 1): đường duyệt ở mục Việc không qua middleware checkPermission của route
  if (!(await coQuyenHuy(tx, user.role))) {
    return { loi: { status: 403, body: { error: "Bạn không có quyền thực hiện thao tác này", code: "PERMISSION_DENIED", required_permission: "cancel_order" } } };
  }
  let order, huyGiao, hoan;
  order = await tx.queryOne("SELECT * FROM pos_orders WHERE id = ?", [orderId]);
  if (!order) {
    return { loi: { status: 404, body: { error: "Không tìm thấy đơn hàng", code: "KHONG_TIM_THAY_DON" } } };
  }
  const chanHo = thu || hoDaQua ? null : await congHo.kiemHoDon(tx, order, user, hoXacNhan);   // DONVI-1b
  if (chanHo) return { loi: chanHo };
  if (await laDonNap(tx, order.id)) {   // NAP-1 (D): tiền nạp không hoàn — trước mọi câu đổi trạng thái / ví
    return { loi: { status: 400, body: LOI_NAP_KHONG_HOAN } };
  }
  // KENH-1a: đơn sàn (có dòng pos_don_kenh — không đọc payment_method) nhận thêm lý do "Sàn huỷ" + chọn đồ đã pha; tiền: sàn giữ (đơn không có cột tiền nào → không hoàn)
  const donSan = await kenhDuLieu.laDonKenh(tx, order.id);
  const lyDo = thu ? danhDauThu.LY_DO_THU : docLyDoHuy(body, donSan ? LY_DO_DON_SAN : LY_DO_HUY);   // DON-THU-2: đơn thử — lý do cố định
  if (thu) {   // DON-THU-2: tiền qua cổng thanh toán; đã đền / gói đã lấy lượt KHI đơn có tiền mặt / CK → dùng Huỷ; chuyến còn ở Ahamove → huỷ chuyến trước (cùng mã với xoá đơn)
    const chan = await danhDauThu.chanTienCong(tx, order.id) || await danhDauThu.chanDaHoan(tx, order.id)   // HOAN-TIEN-2: đã hoàn tiền có duyệt
      || await danhDauThu.chanDaDen(tx, order.id) || await danhDauThu.chanGoiDaLay(tx, order.id);
    if (chan) return chan;
    if (await giaoHang.donGiaoDangChay(tx, order.id)) {
      return { loi: { status: 409, body: { error: "Đơn đang có chuyến Ahamove — huỷ chuyến trước", code: "HUY_CHUYEN_TRUOC" } } };
    }
  }
  // HUY-1 (B): quản lý huỷ đơn TRONG NGÀY (giờ VN, cùng quy ước getNow với created_at); đơn ngày trước chỉ chủ quán.
  if (user.role !== "owner" && String(order.created_at || "").slice(0, 10) < now.slice(0, 10)) {
    return { loi: { status: 403, body: { error: "Đơn của ngày trước — chỉ chủ quán huỷ được", code: "HUY_DON_NGAY_TRUOC" } } };
  }
  // GIAO-1 (J): đơn giao — quản lý / chủ quán + lý do, huỷ theo bước chuyến; đơn không giao trả null, đường cũ y nguyên.
  // HUY-1: nhận lý do đã ghép (mã + ghi thêm); thiếu lý do thì cổng giao báo trước (≥ 3 ký tự), đơn thường báo ngay dưới — cùng mã lỗi.
  // DON-THU-2: đơn thử KHÔNG đi cổng giao (cachHuyDon chặn đơn đã giao xong / đòi hoàn ngoài máy) — chuyến đóng sau cổng trạng thái, phí đã chạy giữ.
  huyGiao = thu ? null : await giaoHang.kiemHuyDonGiao(tx, order, user, { ...body, reason: lyDo?.chu });
  if (huyGiao?.loi) return { loi: huyGiao.loi };
  if (body?.hoan_ngoai_may != null && !huyGiao) {   // HUY-LIEN-2: đơn không giao không có nhánh "đã hoàn tiền ngoài máy"
    return { loi: { status: 409, body: { error: 'Đơn này không huỷ theo cách "đã hoàn tiền ngoài máy"', code: 'KHONG_HOAN_NGOAI_MAY', cach_huy: null } } };
  }
  if (!lyDo) {   // HUY-1 (C): lý do bắt buộc — mã có sẵn, "khác" phải ghi thêm
    return { loi: { status: 400, body: { error: "Chọn lý do huỷ (chọn \"Khác\" thì ghi thêm)", code: "LY_DO_BAT_BUOC" } } };
  }
  // P26c (Q4): đơn MUA gói — chỉ owner hoặc vai trò có quyền refund_package (mặc định chỉ owner, H9).
  const cancelBuyPkgs = await tx.query("SELECT id, delivered_qty FROM pos_customer_packages WHERE order_id = ?", [order.id]);
  if (cancelBuyPkgs.length && user.role !== "owner") {
    const q = await tx.queryOne("SELECT allowed FROM pos_permissions WHERE role = ? AND permission = 'refund_package'", [user.role]);
    if (!q?.allowed) {
      return { loi: { status: 403, body: { error: "Huỷ đơn mua gói cần quyền hoàn gói trả trước", code: "PERMISSION_DENIED",
        required_permission: "refund_package" } } };
    }
  }
  // thụt lề hai dòng cuối câu giữ như bản route cũ: neo đột biến M11 của cong_cu/thu_gia_lap.js (file luật) khớp nguyên chuỗi
  const doi = await tx.run(
    `UPDATE pos_orders
    SET status = 'cancelled', cancelled_reason = ?, huy_ly_do_ma = ?, cancelled_by = ?, cancelled_at = ?
          WHERE id = ? AND status = 'completed'`,
          [lyDo.chu, lyDo.ma, user.username, now, order.id],
  );
  if (doi.changes !== 1) {
    return { loi: { status: 400, body: {
      error: order.status === "cancelled" ? "Đơn hàng đã được hủy trước đó"
        : `Đơn đang ở trạng thái "${order.status}" — không huỷ được`,
      code: "DON_KHONG_HUY_DUOC",
    } } };
  }
  if (huyGiao) await giaoHang.chotHuyGiao(tx, huyGiao, { ...order, cancelled_reason: lyDo.chu }, user, now);   // GIAO-1: chuyến → huy, "Bỏ đi" → hàng hỏng
  await huyTienLe(tx, order, { thu, nguoi: user.username, now });   // LAM-TRON-1: tiền thừa chờ nhận → huy (hoàn cùng tiền mặt); đơn thử thu hồi phần đã vào ví
  if (thu) await giaoHang.dongChuyenKhiHoan(tx, order.id, now, lyDo.chu);   // DON-THU-2: chuyến chưa gọi xe / đã huỷ chuyến / giao lỗi → đóng (huy), nhả mã; chuyến xong giữ nguyên; phí chuyến đã chạy vẫn tính (daChay)
  // KHO-3a B5: trả kho đúng lô (phiếu bán → huy) — đồ đã pha bỏ đi thì giữ phiếu, ghi hao hụt. Sau cổng trạng thái đơn: một lần.
  // KENH-1a: đơn sàn (không có chuyến giao — kiemHuyDonGiao trả null) chọn đồ đã pha như đơn giao: "bo_di" → giữ phiếu, ghi hao hụt; khác → hàng về kho
  if (donSan && !huyGiao) huyGiao = { doDaPha: body?.do_da_pha === 'bo_di' ? 'bo_di' : null };
  await banHang.huyPhieuBan(tx, order.id, { doDaPha: huyGiao?.doDaPha, nguoi: user.username, luc: now, lyDo: `Huỷ đơn ${order.code}: ${lyDo.chu}` });

  // GOI-2 (A4): gói của đơn đã kết thúc ở Báo cáo → Gói SP → tiền đã chốt theo gói, không huỷ (= không hoàn lần hai).
  if (cancelBuyPkgs.length && await goiDaKetThuc(tx, order.id)) {
    return { loi: { status: 400, body: LOI_GOI_DA_KET_THUC } };
  }
  // Hoàn lại vào ví khách / mẹ — P26b: qua ghiVi (tương đối, trong giao dịch này). P26c: số tiền theo soTienHoan. HUY-1: toàn bộ đã trả.
  hoan = await hoanVi(tx, order, user.username, now, thu ? "đánh dấu thử" : "hủy", { ...lyDo, hoanNgoai: huyGiao?.hoanNgoaiMay });
  await traLuotMa(tx, order);
  await truDiemDon(tx, order, user.username, now, "Huỷ");   // DON-THU-2 (Câu 2): App đọc NGUYÊN lý do điểm (/api/kh/diem) → đơn thử ghi như huỷ

  // ══ GÓI SP: Xử lý khi hủy đơn liên quan gói ══
  // Case 1: Đơn này là đơn "mua gói" → hủy TẤT CẢ customer_packages
  if (cancelBuyPkgs.length > 0) {
    for (const cp of cancelBuyPkgs) {
      if (cp.delivered_qty > 0) {
        await tx.run(
          `UPDATE pos_customer_packages SET status = 'cancelled', 
           notes = ?, updated_at = ? WHERE id = ?`,
          [`Hủy gói - đơn mua ${order.code} bị hủy (đã giao ${cp.delivered_qty})`, now, cp.id]
        );
      } else {
        await tx.run("DELETE FROM pos_customer_packages WHERE id = ?", [cp.id]);
        await tx.run("UPDATE pos_orders SET customer_package_id = NULL WHERE customer_package_id = ? AND id != ?", [cp.id, order.id]);
      }
    }
    console.log(`📦 Hủy đơn mua gói: ${cancelBuyPkgs.length} packages`);
  }

  // ══ TIER-1c: Hủy đơn có mua thẻ hội viên → xóa dòng đã ghi (khách không còn được giữ hạng
  // từ đơn đã hoàn tiền). Không vi phạm nguyên tắc "chỉ thêm dòng" — đây là sửa lỗi/hoàn tiền,
  // giống hệt cách gói SP đã xử lý ở trên. Không ảnh hưởng hạng hiện tại nếu khách đã mua thẻ
  // MỚI HƠN sau đó (dòng mới hơn vẫn còn nguyên, "mới nhất còn hạn" vẫn đúng).
  const cancelledMembership = await tx.queryOne(
    "SELECT id, tier_name FROM pos_membership_purchases WHERE order_id = ?", [order.id]
  );
  if (cancelledMembership) {
    await tx.run("DELETE FROM pos_membership_purchases WHERE id = ?", [cancelledMembership.id]);
    console.log(`🎟️ Hủy đơn mua thẻ ${cancelledMembership.tier_name} (đơn ${order.code})`);
  }

  // Case 2: Đơn này là đơn "giao từ gói" → trừ delivered_qty
  const cancelBuyPkgIds = cancelBuyPkgs.map(b => b.id);
  if (order.customer_package_id && !cancelBuyPkgIds.includes(order.customer_package_id)) {
    const cancelItems = await tx.query(
      `SELECT product_id, quantity, unit_price FROM pos_order_items WHERE order_id = ?`, [order.id]
    );
    const deliveredQty = (cancelItems || [])
      .filter(i => i.product_id > 0 && (i.unit_price === 0 || i.unit_price === null))
      .reduce((s, i) => s + i.quantity, 0);
    if (deliveredQty > 0) {   // GOI-2 (Q-C): gói đã kết thúc (cancelled) KHÔNG nhận lại túi — tiền đã chốt lúc kết thúc
      await tx.run(
        `UPDATE pos_customer_packages 
         SET delivered_qty = MAX(0, delivered_qty - ?),
             status = CASE WHEN status = 'completed' THEN 'active' ELSE status END,
             updated_at = ?
         WHERE id = ? AND status != 'cancelled'`,
        [deliveredQty, now, order.customer_package_id]
      );
      console.log(`📦 Hủy đơn giao: hoàn lại -${deliveredQty} SP cho package #${order.customer_package_id}`);
    }
  }

  // A4 (P26b): yêu cầu hoàn đang chờ của đơn → từ chối, CÙNG giao dịch — đơn đã huỷ không còn duyệt hoàn được.
  await tx.run(
    `UPDATE pos_refund_requests SET status = 'rejected', rejection_reason = 'Đơn đã huỷ', processed_by = ?, processed_at = ?
    WHERE order_id = ? AND status = 'pending'`,
    [user.username, now, order.id],
  );
  await dongYeuCauHuy(tx, order.id, user.username, now, "Đơn đã huỷ ở quầy");   // HUY-LIEN-2: cùng khuôn A4 cho yêu cầu "xin chủ quán duyệt huỷ"

  return { order, hoan };
}

/**
 * PUT /api/pos/orders/:id/cancel
 * Hủy đơn hàng - hoàn tiền vào pos_wallets + trả kho POS (KHO-3a)
 * ATOMIC: Hoàn ví + cập nhật trạng thái trong 1 transaction
 */
router.put(
  "/:id/cancel",
  authenticate,
  checkPermission("cancel_order"),
  async (req, res) => {
    try {
      const now = getNow();
      if (req.body?.hoan_ngoai_may != null) {   // HUY-LIEN-2 (B2): chủ quán + PIN, đơn đúng nhánh — TRƯỚC giao dịch (PIN ghi bộ đếm riêng)
        const chan = await giaoHang.kiemHoanNgoaiMay(req.params.id, req.user, req.body);
        if (chan) return res.status(chan.loi.status).json(chan.loi.body);
      }
      const ho = await congHo.xacNhanHoDon({ query }, req.params.id, req.user, req.body, req.body?.hoan_ngoai_may != null);   // DONVI-1b: nhánh trên đã kiểm PIN
      if (ho.chan) return res.status(ho.chan.status).json(ho.chan.body);

      // ========== ATOMIC TRANSACTION: Hoàn tiền + hủy đơn (huyDonTrongGiaoDich) ==========
      const tx = await beginTransaction();
      let order, hoan;
      try {
        const kq = await huyDonTrongGiaoDich(tx, { orderId: req.params.id, user: req.user, body: req.body, now, hoXacNhan: ho.daXacNhan });
        if (kq.loi) {
          await tx.rollback();
          return res.status(kq.loi.status).json(kq.loi.body);
        }
        ({ order, hoan } = kq);
        await tx.commit();
        console.log(`✅ Hủy đơn ${order.code} - Transaction committed`);
      } catch (txErr) {
        // P26b: Turso gửi BEGIN lười — kho bận lộ ra ở câu ĐẦU, lúc `order` chưa có. Đọc order ở đây phải chịu được undefined.
        await tx.rollback();
        console.error(`❌ Hủy đơn ${order?.code || '#' + req.params.id} - Rolled back:`, txErr.message);
        throw txErr;
      }

      res.json({ success: true, message: "Đã hủy đơn hàng", hoan });
    } catch (err) {
      loiGhi(res, err);
    }
  },
);

/**
 * DON-THU-2: PUT /api/pos/orders/:id/don-thu { pin } — "Đánh dấu đơn thử": chỉ chủ quán + PIN chủ quán (kiểm TRƯỚC giao dịch — PIN ghi bộ đếm riêng)
 * → CHÍNH hàm huỷ (huyDonTrongGiaoDich, thu: true) trong một giao dịch. Trả { success, message, hoan }.
 */
router.put("/:id/don-thu", authenticate, async (req, res) => {
  try {
    if (req.user.role !== "owner") return res.status(403).json({ error: "Chỉ chủ quán đánh dấu đơn thử", code: "CHI_CHU_QUAN" });
    const pin = await kiemPinChuQuan(req.body?.pin);
    if (pin.loi) return res.status(pin.loi[0]).json({ error: pin.loi[2], code: pin.loi[1] });
    const now = getNow();
    const kq = await trongGiaoDich(async (tx) => {
      const r = await huyDonTrongGiaoDich(tx, { orderId: req.params.id, user: req.user, body: {}, now, thu: true });
      return r.loi ? { huy: true, ...r } : r;   // huy → trongGiaoDich rollback
    });
    if (kq.loi) return res.status(kq.loi.status).json(kq.loi.body);
    res.json({ success: true, message: "Đã đánh dấu đơn thử", hoan: kq.hoan });
  } catch (err) {
    loiGhi(res, err);
  }
});

// P24 (chủ quán duyệt 24.10): đơn rời 'completed' bằng huỷ / xoá → trừ lại điểm đã cộng, cho phép số dư âm. CÙNG giao dịch, KHÔNG
// bọc try/catch: lỗi ghi → rollback cả lệnh, sổ điểm luôn cân. Dòng 'adjust' CÓ order_id dành RIÊNG cho trừ điểm theo đơn (huỷ / xoá; tiền trả vào tài khoản: duyệt hoàn, đền bù, kết thúc gói — utils/diemThat.js truDiemHoan) (I8 canh). Gom
// theo (SĐT, hạn): chép đúng hạn của earn (earn đã hết hạn → dòng trừ cũng hết hạn, số dư không đổi). Trừ phần CÒN LẠI của nhóm (earn + adjust > 0):
// không trừ lần hai, và đơn đã bị trừ một phần (đền bù / kết thúc gói — diemThat.js truDiemHoan) thì trừ nốt (NAP-1).
async function truDiemDon(tx, order, nguoi, now, viec) {
  await tx.run(
    `INSERT INTO pos_point_transactions (customer_phone, type, points, order_id, expires_at, reason, created_by, created_at)
     SELECT customer_phone, 'adjust', -SUM(points), order_id, expires_at, ?, ?, ?
     FROM pos_point_transactions
     WHERE order_id = ? AND type IN ('earn', 'adjust')
     GROUP BY customer_phone, expires_at HAVING SUM(points) > 0`,
    [`${viec} đơn ${order.code} — trừ lại điểm`, nguoi, now, order.id],
  );
}

/**
 * DELETE /api/pos/orders/:id
 * Xóa hẳn đơn hàng (chỉ owner) - hoàn tiền + hoàn kho
 * ATOMIC: Hoàn ví + xóa đơn trong 1 transaction
 */
router.delete("/:id", authenticate, async (req, res) => {
  try {
    if (req.user.role !== "owner") {
      return res
        .status(403)
        .json({ error: "Chỉ owner mới có quyền xóa đơn hàng" });
    }

    const now = getNow();
    const ho = await congHo.xacNhanHoDon({ query }, req.params.id, req.user, req.body);   // DONVI-1b
    if (ho.chan) return res.status(ho.chan.status).json(ho.chan.body);

    // ========== ATOMIC TRANSACTION: Hoàn tiền + xóa đơn ==========
    // P26b: đọc đơn + món TRONG giao dịch ghi (cổng duy nhất). Hoàn ví CHỈ khi đơn còn 'completed' — đơn đã hoàn / đã huỷ
    // (kể cả vừa bị huỷ ngay trước lệnh xoá) không được cộng ví lần nữa.
    const tx = await beginTransaction();
    let order, orderItems;
    try {
      order = await tx.queryOne("SELECT * FROM pos_orders WHERE id = ?", [req.params.id]);
      if (!order) {
        await tx.rollback();
        return res.status(404).json({ error: "Không tìm thấy đơn hàng", code: "KHONG_TIM_THAY_DON" });
      }
      const chanHo = await congHo.kiemHoDon(tx, order, req.user, ho.daXacNhan);   // DONVI-1b
      if (chanHo) {
        await tx.rollback();
        return res.status(chanHo.status).json(chanHo.body);
      }
      if (await laDonNap(tx, order.id)) {   // NAP-1 (D): đơn nạp không xoá — xoá là hoàn tiền nạp + mất dấu tiền vào két
        await tx.rollback();
        return res.status(400).json(LOI_NAP_KHONG_HOAN);
      }
      if (await kenhDuLieu.laDonKenh(tx, order.id)) {   // KENH-1a: đơn sàn là sổ tiền sàn trả sau — không xoá, chỉ huỷ
        await tx.rollback();
        return res.status(409).json({ error: 'Đơn sàn không xoá được — dùng Huỷ (lý do "Sàn huỷ")', code: 'DON_SAN_DUNG_HUY' });
      }
      // GIAO-1: đơn còn chuyến ở Ahamove không xoá; được xoá thì xoá chuyến + nhả báo phí (cùng giao dịch).
      const chanGiao = await giaoHang.xoaDonGiao(tx, order.id);
      if (chanGiao) {
        await tx.rollback();
        return res.status(409).json(chanGiao.loi);
      }

      // Lấy items trước khi xóa (trả lượt gói bên dưới)
      orderItems = await tx.query(
        "SELECT * FROM pos_order_items WHERE order_id = ?",
        [order.id],
      );

      if (order.status === "completed" && await goiDaKetThuc(tx, order.id)) {   // GOI-2 (A4): như huỷ — gói đã kết thúc thì không xoá đơn mua
        await tx.rollback();
        return res.status(400).json(LOI_GOI_DA_KET_THUC);
      }
      const chanHoan = await require("../hoan/duLieu").chanXoa(tx, order);   // XOA-HOAN-1 (require lười: hoan/duLieu gọi lại file này)
      if (chanHoan) {
        await tx.rollback();
        return res.status(chanHoan.loi[0]).json({ error: chanHoan.loi[2], code: chanHoan.loi[1] });
      }
      if (order.status === "completed") {
        await hoanVi(tx, order, req.user.username, now, "xóa");
        await traLuotMa(tx, order);
        await truDiemDon(tx, order, req.user.username, now, "Xoá");
      }
      // KHO-3a B5: xoá đơn CHƯA huỷ (mọi trạng thái khác — như đường hoàn kho SX cũ `status !== 'cancelled'`) → trả kho đúng lô; đơn đã huỷ đã trả lúc huỷ.
      if (order.status !== "cancelled") {
        await banHang.huyPhieuBan(tx, order.id, { nguoi: req.user.username, luc: now, lyDo: `Xoá đơn ${order.code}` });
      }

      // ══ GÓI SP: Hoàn lại delivered_qty hoặc xóa customer_package ══
      // Case 1: Đơn này là đơn "mua gói" → xóa TẤT CẢ customer_packages (có thể nhiều gói)
      const buyPkgs = await tx.query(
        "SELECT id FROM pos_customer_packages WHERE order_id = ?", [order.id]
      );
      if (buyPkgs && buyPkgs.length > 0) {
        for (const bp of buyPkgs) {
          await tx.run("UPDATE pos_orders SET customer_package_id = NULL WHERE customer_package_id = ? AND id != ?", [bp.id, order.id]);
        }
        await tx.run("DELETE FROM pos_customer_packages WHERE order_id = ?", [order.id]);
        console.log(`📦 Xóa ${buyPkgs.length} customer_packages (đơn mua gói bị xóa)`);
      }
      // Case 2: Đơn này là đơn "giao từ gói" → trừ delivered_qty
      const buyPkgIds = (buyPkgs || []).map(b => b.id);
      if (order.customer_package_id && !buyPkgIds.includes(order.customer_package_id) && order.status !== "cancelled") {   // P26c (A1): huỷ đã hoàn
        const deliveredQty = orderItems
          .filter(i => i.product_id > 0 && (i.unit_price === 0 || i.unit_price === null))
          .reduce((s, i) => s + i.quantity, 0);
        if (deliveredQty > 0) {   // GOI-2 (Q-C): như huỷ — không trả túi về gói đã kết thúc
          await tx.run(
            `UPDATE pos_customer_packages 
             SET delivered_qty = MAX(0, delivered_qty - ?),
                 status = CASE WHEN status = 'completed' THEN 'active' ELSE status END,
                 updated_at = ?
             WHERE id = ? AND status != 'cancelled'`,
            [deliveredQty, now, order.customer_package_id]
          );
          console.log(`📦 Hoàn lại -${deliveredQty} SP cho package #${order.customer_package_id}`);
        }
      }

      // Xóa records liên quan (tất cả bảng có FK → pos_orders)
      await tx.run("DELETE FROM pos_order_items WHERE order_id = ?", [order.id]);
      await tx.run("DELETE FROM pos_don_ct WHERE order_id = ?", [order.id]);   // CT-1b: đơn bị xoá → lượt trả lại
      await tx.run("DELETE FROM pos_don_combo WHERE order_id = ?", [order.id]);   // COMBO-1a: sổ combo đi theo đơn bị xoá
      await tx.run("DELETE FROM pos_refund_requests WHERE order_id = ?", [order.id]);
      await dongYeuCauHuy(tx, order.id, req.user.username, now, "Đơn đã bị xoá");   // HUY-LIEN-2: yêu cầu huỷ chờ → hết hiệu lực (không treo ở Cần duyệt)
      await tx.run("DELETE FROM pos_damage_logs WHERE order_id = ?", [order.id]);
      await tx.run("DELETE FROM pos_promotion_usage WHERE order_id = ?", [order.id]);
      await tx.run("DELETE FROM pos_invoice_logs WHERE order_id = ?", [order.id]);
      await tx.run("DELETE FROM pos_membership_purchases WHERE order_id = ?", [order.id]);   // P26c (C5): như huỷ đơn
      // P26c (C2, H5): mã bill CHƯA dùng của đơn bị xoá theo; mã ĐÃ dùng giữ làm vết (orders.js tra claimed_phone).
      await tx.run("DELETE FROM pos_signup_codes WHERE order_id = ? AND claimed_at IS NULL AND diem_nhan_luc IS NULL AND nhap_luc IS NULL", [order.id]);   // LAM-TRON-1b: mã nhận qua App giữ làm vết
      await tx.run("DELETE FROM pos_orders WHERE id = ?", [order.id]);

      await tx.commit();
      console.log(`✅ Xóa đơn ${order.code} - Transaction committed`);
    } catch (txErr) {
      await tx.rollback();
      console.error(`❌ Xóa đơn ${order?.code || '#' + req.params.id} - Rolled back:`, txErr.message);
      throw txErr;
    }

    res.json({ success: true, message: "Đã xóa đơn hàng" });
  } catch (err) {
    loiGhi(res, err);
  }
});

module.exports = router;
module.exports.taoDon = taoDon;   // P3: chốt phiên thanh toán (utils/giuCho.js)
module.exports.taoDonGoc = taoDonGoc;
module.exports.LY_DO_HUY = LY_DO_HUY;   // HUY-1: nhãn lý do huỷ cho App (utils/donApp.js)
module.exports.LY_DO_DON_SAN = LY_DO_DON_SAN;   // DONVI-1b: xin huỷ đơn sàn của hộ khác ở mục Việc
module.exports.docLyDoHuy = docLyDoHuy;   // HUY-LIEN-2 B6: mục Việc kiểm lý do lúc xin huỷ — cùng hàm route huỷ
module.exports.huyDonTrongGiaoDich = huyDonTrongGiaoDich;   // HUY-LIEN-2 B6: duyệt huỷ ở mục Việc gọi CHÍNH hàm huỷ này
module.exports.chiaHoan = chiaHoan;   // HUY-LIEN-2 B6: số hoàn ngoài máy hiện ở hộp Cần duyệt — cùng phép hoanVi
module.exports.huyTienLe = huyTienLe;   // HOAN-TIEN-2: khoản hoàn có duyệt đóng tiền thừa chờ nhận — cùng hàm huỷ
