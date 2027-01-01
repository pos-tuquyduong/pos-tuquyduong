/**
 * POS System - Main Server
 * Hệ thống bán hàng cho Juice Delivery
 * 
 * THIẾT KẾ: phone làm định danh chính
 * - Số dư: pos_wallets + wallets.js
 * - Đã bỏ balance.js (route cũ dùng customer_id)
 */

require('dotenv').config();

const express = require('express');
const cors = require('cors');
const path = require('path');

const { initDatabase } = require('./database');
const { demKetNoi, doYeuCau, mocLoiKho, traLoiKho, bocFetchNgoai } = require('./database');   // KET-NOI-1
// KET-NOI-1 F1: thời gian gọi ra ngoài (SX, Ahamove, cổng QR — đều dùng fetch toàn cục) cộng vào dòng [CHAM] của yêu cầu đang chạy.
globalThis.fetch = bocFetchNgoai(globalThis.fetch);
const { ipKhach } = require('./utils/ipKhach');
const { getNow } = require('./utils/helpers');

// Import routes
const authRoutes = require('./routes/auth');
const customerRoutes = require('./routes/customers');
const productRoutes = require('./routes/products');
const orderRoutes = require('./routes/orders');
const donMoRongRoutes = require('./routes/don-mo-rong'); // POS-NEN-v1 (P19)
const refundRoutes = require('./routes/refunds');
const reportRoutes = require('./routes/reports');
const userRoutes = require('./routes/users');
const backupRoutes = require('./routes/backup');
// === ROUTES MỚI (Phase 2) - phone làm key chính ===
const walletsRoutes = require('./routes/wallets');
const registrationsRoutes = require('./routes/registrations');
const customersV2Routes = require('./routes/customers-v2');
// === ROUTES MỚI (Phase A) - Hệ thống hóa đơn ===
const settingsRoutes = require('./routes/settings');
// === ROUTES MỚI (Phase B) - Chiết khấu + Shipping ===
const discountCodesRoutes = require('./routes/discount-codes');
const rewardsRoutes = require('./routes/rewards');
const loyaltyRoutes = require('./routes/loyalty');
const flashRoutes = require('./routes/flash');
const tiersRoutes = require('./routes/tiers');
const productGroupsRoutes = require('./routes/product-groups');
const signupCodesRoutes = require('./routes/signup-codes');
const membershipRoutes = require('./routes/membership');
// === ROUTES MỚI (Phase E) - Báo cáo sự cố hàng hỏng ===
const damagesRoutes = require('./routes/damages');
const packagesRoutes = require('./routes/packages');
// POS-DODNO-v1: nguoi di doi so no
const soNoRoutes = require('./routes/so-no');

const app = express();
const PORT = process.env.PORT || 3000;
// KH-API-1 (Q5): sau proxy của Render, req.ip phải là IP khách (giới hạn xin / nhận mã theo IP) — tin ĐÚNG một tầng proxy.
// Số tầng proxy của Render máy chưa kiểm: lên production thì xem cột ip của pos_kh_lan_thu (nhận mã bill từ 2 mạng khác nhau).
app.set('trust proxy', 1);
// DANG-NHAP-2 vòng 2: sau Cloudflare, req.ip là IP máy Cloudflare — MỘT chỗ ở cửa vào ghi đè bằng IP thật (header Cloudflare); mọi đường dùng req.ip tự đúng.
app.use((req, res, next) => {
  Object.defineProperty(req, 'ip', { value: ipKhach(req), configurable: true, enumerable: true, writable: true });
  next();
});
// THONG-BAO-POS-1: lần ghi < 400 dưới /api (+ nhịp GET /viec/tom-tat) → quét Cần duyệt / đơn App mới, báo điện thoại nhân viên. TRƯỚC mọi route /api.
app.use('/api', require('./thong_bao_nv/duong').quetSau);
// ND-API-1: kho nội dung App KH — gắn TRƯỚC cors chung (origin '*'): router nd tự làm CORS chỉ hai tên miền App, thân, 404, lỗi
app.use('/api/nd', doYeuCau);   // KET-NOI-1 F1: /api/nd gắn trước bộ đọc thân chung — đo riêng ở đây (thu_KETNOI1 F1)
app.use('/api/nd', require('./nd/duong'));
// DOC-BAO-CAO-1: cửa CHỈ ĐỌC cho máy chủ app Chi Mai — TRƯỚC cors chung: không tiêu đề CORS, chỉ GET (còn lại 404), khoá riêng cmk_
app.use('/api/chimai', doYeuCau);
app.use('/api/chimai', require('./chimai/duong'));

// Middleware
// KH-NHANH-POS-1: trình duyệt nhớ kết quả hỏi trước (preflight) 2 giờ — không có thì Chrome chỉ nhớ 5 giây, mỗi lần App KH đổi tab mất thêm ~250 ms.
const CORS_NHO_PREFLIGHT_GIAY = 7200;
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  maxAge: CORS_NHO_PREFLIGHT_GIAY
}));
// SEPAY-1: webhook SePay ký trên thân THÔ — đọc thô cho RIÊNG đường này, TRƯỚC express.json (json thấy thân đã đọc thì bỏ qua).
app.use('/api/sepay/webhook', express.raw({ type: '*/*', limit: '100kb' }));
// TINGEE-1: webhook Tingee cũng ký trên thân (HMAC-SHA512) — đọc thô, cùng lý do.
app.use('/api/tingee/webhook', express.raw({ type: '*/*', limit: '100kb' }));
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true }));

// Request logging — P15-QR: che mã QR thành viên (sau /customers/qr/) để mã không nằm trong log
app.use((req, res, next) => {
  console.log(`${getNow()} | ${req.method} ${req.path.replace(/(\/customers\/qr\/).*/i, '$1***')}`);
  next();
});
// KET-NOI-1: đo mỗi yêu cầu /api/* + lỗi mạng tới kho → 503 KHO_MAT_KET_NOI. TRƯỚC mọi route /api/pos (/api/nd đo riêng ở trên).
app.use('/api', doYeuCau);
app.use('/api/pos', require('./utils/banQuay').noiBan());   // BAN-MOI-1: nói mình đang phục vụ bản quầy nào — trang cũ tự tải lại lúc rảnh
app.use('/api/pos', mocLoiKho);
app.use('/api/pos', require('./ban_that/cua').chonKho);   // BAN-THAT-1: lúc test, quầy làm việc trên bản sao — TRƯỚC mọi route

// API Routes
app.use('/api/pos/auth', authRoutes);
app.use('/api/pos/ban-that', require('./ban_that/duong'));   // BAN-THAT-1: bật / tắt test (chủ quán), chế độ đang chạy
app.use('/api/pos/customers', customerRoutes);
app.use('/api/pos/customers', require('./passkey/duong'));   // FACEID-1: máy khách đang bật Face ID / vân tay + Gỡ (PIN chủ quán)
app.use('/api/pos/products', productRoutes);
// POS-NEN-v1: gắn TRƯỚC orderRoutes — nếu sau, /orders/cho-thu bị /orders/:id hiểu là một mã đơn
app.use('/api/pos/orders', donMoRongRoutes);
app.use('/api/pos/orders', orderRoutes);
// KHACH-TQ-1 (D): hai cửa trả số dư của NHIỀU khách nằm trong file cửa có sẵn — cổng gắn CÙNG tiền tố, ngay trước cửa đó. /refunds/pending: bỏ số dư; /wallets (mọi ví): cần quyền xem báo cáo.
const { congHoan, congMoiVi } = require('./khach/tien');
app.use('/api/pos/refunds', congHoan);
app.use('/api/pos/refunds', refundRoutes);
// KHO-3a C1: SX đã ngắt — đường chỉ phục vụ SX (tồn kho SX, xuất / nhập CSV khách cho SX, đối chiếu vân tay SX) trả 410, không gọi SX.
const sxDaNgat = (req, res) => res.status(410).json({ error: 'Đã ngắt kết nối SX', code: 'SX_DA_NGAT' });
app.use('/api/pos/sync', sxDaNgat);
app.use('/api/pos/stock', sxDaNgat);
app.use('/api/pos/reports', reportRoutes);
app.use('/api/pos/users', userRoutes);
app.use('/api/pos/permissions', userRoutes);
app.use('/api/pos/backup', backupRoutes);
app.use('/api/pos/cai-dat-rieng', require('./chimai/caiDat'));   // DOC-BAO-CAO-1: màn Cài đặt riêng (chủ quán + PIN mỗi lần vào)
// === API MỚI (Phase 2) ===
app.use('/api/pos/wallets', congMoiVi);
app.use('/api/pos/wallets', walletsRoutes);
app.use('/api/pos/registrations', registrationsRoutes);
app.use('/api/pos/v2/customers', customersV2Routes);
app.use('/api/pos/khach', require('./khach/duong'));   // KHACH-TQ-1: tab Khách — tổng quan, sáu ô, danh sách từng trang (chỉ đọc)
// === API MỚI (Phase A) - Hệ thống hóa đơn ===
app.use('/api/pos/settings', settingsRoutes);
// === API MỚI (Phase B) - Chiết khấu + Shipping ===
app.use('/api/pos/discount-codes', discountCodesRoutes);
app.use('/api/pos/rewards', rewardsRoutes);
app.use('/api/pos/loyalty', loyaltyRoutes);
app.use('/api/pos/flash', flashRoutes);
app.use('/api/pos/tiers', tiersRoutes);
app.use('/api/pos/product-groups', productGroupsRoutes);
app.use('/api/pos/signup-codes', signupCodesRoutes);
app.use('/api/pos/membership', membershipRoutes);
// === API MỚI (Phase E) - Báo cáo sự cố hàng hỏng ===
app.use('/api/pos/damages', damagesRoutes);
app.use('/api/pos/packages', packagesRoutes);
app.use('/api/pos/so-no', soNoRoutes);   // POS-DODNO-v1
app.use('/api/pos/am-thanh', require('./routes/am-thanh'));   // AM-THANH-1: tiếng báo ở quầy (tải lên, gán cho việc; GET :id/:phienBan công khai)
app.use('/api/pos/doi-chieu', sxDaNgat);   // POS-DOICHIEU-v1 (vân tay SX) — KHO-3a: SX đã ngắt
app.use('/api/pos/kho', require('./kho/duong'));   // KHO-1: mục kho (server/kho/)
app.use('/api/pos/kenh', require('./kenh/duong'));   // KENH-1a: bán theo kênh (GrabFood…) — Cài đặt kênh, bảng giá, nhập đơn sàn
app.use('/api/pos/hoa-don', require('./routes/hoaDon'));   // HD-1: một cửa dữ liệu hoá đơn (chỉ đọc)
app.use('/api/pos/in', require('./routes/in'));   // P17: hàng đợi in + trạm in (khoá trạm riêng cho /may/*)
app.use('/api/pos/man-khach', require('./routes/man-khach'));   // MANKHACH-1: màn khách ghép máy quầy (chỉ hiển thị)
app.use('/api/pos/chuong-trinh', require('./routes/chuong-trinh'));   // CT-1a: thẻ Cài đặt Chương trình (chỉ lưu cấu hình; áp tại quầy là CT-1b)
app.use('/api/pos/goi-nap', require('./routes/goi-nap'));   // NAP-1: gói nạp tiền (Cài đặt sản phẩm; bán qua POST /orders goi_nap_id)
app.use('/api/pos/gift-card', require('./routes/gift-card'));   // QUA-TANG-1: gift card (mệnh giá, nhập mã, huỷ, in; bán qua POST /orders gift_card)
app.use('/api/pos/viec', require('./viec/duong'));   // VIEC-DUYET-1: mục Việc — hộp Cần duyệt, Cài đặt việc, sổ in
app.use('/api/pos/hoan', require('./hoan/duong'));   // HOAN-TIEN-2: hoàn tiền mặt / CK / vào tài khoản có duyệt
app.use('/api/pos/khoa-khach', require('./khoa_khach/duong'));   // KHOA-KH-1: chủ quán khoá / đình chỉ / mở / xoá tài khoản khách (chỉ chủ quán + PIN)
app.use('/api/pos/thue', require('./thue/duong'));   // THUE-MAU-1: sổ doanh thu, số gõ eTax, loại hình (ghi: chủ quán + PIN)
app.use('/api/pos/ho', require('./ho/duong'));   // DONVI-1a: hộ kinh doanh, khung giờ tự đổi hộ, đổi hộ ngay (chủ quán + PIN)
app.use('/api/pos/thong-bao', require('./thong_bao/duong'));   // THONG-BAO-KM-1: bảng gửi tin ưu đãi / tin quán cho khách
app.use('/api/pos/thong-bao-nv', require('./thong_bao_nv/duong').router);   // THONG-BAO-POS-1: "Báo về điện thoại này" — máy của chính người đăng nhập
app.use('/api/pos/quang-cao', require('./routes/quang-cao'));   // QC-APP-1: Cài đặt "Quảng cáo trên App" (manage_settings + PIN chủ quán)
app.use('/api/pos/kh', require('./routes/kh/quay'));   // KH-API-1: nhân viên cấp mã đăng nhập App cho khách
app.use('/api/pos/don-thu', require('./routes/don-thu'));   // KH-SDT-1: dọn dữ liệu thử trước khai trương (chỉ chủ quán)
app.use('/api/pos/nd-khoa-sao-luu', require('./nd/khoaSaoLuu'));   // ND-API-1: khoá sao lưu chỉ đọc nội dung App (chủ quán + PIN)
// KH-API-1: cổng App KH — MỌI route xác thực bằng token khách chỉ ở đây (LUAT_XAY_APP §3)
app.use('/api/kh', require('./routes/kh'));
app.use('/api/kh', require('./routes/kh/loi').loiTangKh);   // KH-API-1 (G): JSON hỏng / thân quá lớn của /api/kh → { error, code }
// P3: phiên thanh toán ở quầy (QR payOS / SePay / Tingee, xác nhận tay, PIN khách) + webhook payOS, SePay, Tingee công khai (chỉ tin chữ ký)
app.use('/api/pos/thanh-toan', require('./routes/thanh-toan'));
app.use('/api/payos/webhook', require('./routes/thanh-toan').webhook);
app.use('/api/sepay/webhook', require('./routes/thanh-toan').webhookSepay);   // SEPAY-1
// GIAO-1: giao hàng Ahamove (JWT quầy) + Ahamove báo về (công khai, chỉ tin header apikey = AHAMOVE_KHOA_BAO)
app.use('/api/pos/giao-hang', require('./routes/giao-hang'));
app.use('/api/pos/nhat-ky-cai-dat', require('./routes/nhat-ky-cai-dat'));   // NHATKY-CAIDAT-1: xem sổ thay đổi Cài đặt
app.use('/api/pos/nhat-ky-hoat-dong', require('./nhat_ky/duong'));   // NHAT-KY-1: ai làm gì — chỉ chủ quán, chỉ đọc
app.use('/api/giao-hang/ahamove-bao', require('./routes/giao-hang').webhook);
app.use('/api/tingee/webhook', require('./routes/thanh-toan').webhookTingee);   // TINGEE-1

// Health check
app.get('/api/pos/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: getNow(),
    version: '2.2.0',
    service: 'POS System',
    design: 'phone-based identity',
    ket_noi: demKetNoi(),   // KET-NOI-1: số lần rớt kho / đọc lại / chậm — không dữ liệu khách
    features: ['invoice-system', 'discount-shipping']
  });
});

// API info
app.get('/api/pos', (req, res) => {
  res.json({
    name: 'POS System API',
    version: '2.2.0',
    design: 'phone làm định danh chính',
    endpoints: {
      auth: '/api/pos/auth',
      customers: '/api/pos/customers',
      products: '/api/pos/products',
      orders: '/api/pos/orders',
      refunds: '/api/pos/refunds',
      wallets: '/api/pos/wallets',
      registrations: '/api/pos/registrations',
      'customers-v2': '/api/pos/v2/customers',
      settings: '/api/pos/settings',
      'discount-codes': '/api/pos/discount-codes',
      reports: '/api/pos/reports',
      users: '/api/pos/users'
    }
  });
});

// KH-UI-1: App KH cùng dịch vụ, phục vụ theo tên miền. Chỉ khi KH_HOST đặt VÀ Host khớp (bỏ cổng, không phân biệt hoa/thường)
// và đường không phải /api/ → app_kh/dist (file tĩnh, rồi index.html cho đường lạ). Còn lại đi tiếp xuống quầy như cũ.
// Đọc Host thô, không req.hostname (trust proxy sẽ tin X-Forwarded-Host).
const laYeuCauAppKh = (req) => {
  const hostKh = (process.env.KH_HOST || '').trim().toLowerCase();
  const host = String(req.headers.host || '').split(':')[0].toLowerCase();
  return !!hostKh && host === hostKh && !req.path.startsWith('/api/');
};
const phucVuAppKh = express.static(path.join(__dirname, '../app_kh/dist'));
app.use((req, res, next) => (laYeuCauAppKh(req) ? phucVuAppKh(req, res, next) : next()));
app.get('/{*splat}', (req, res, next) => (
  laYeuCauAppKh(req) ? res.sendFile(path.join(__dirname, '../app_kh/dist/index.html')) : next()
));

// Serve static files (for production)
app.use(express.static(path.join(__dirname, '../client/dist')));

// SPA fallback (Express 5 syntax)
app.get('/{*splat}', (req, res) => {
  if (!req.path.startsWith('/api/')) {
    res.sendFile(path.join(__dirname, '../client/dist/index.html'));
  } else {
    res.status(404).json({ error: 'API endpoint not found' });
  }
});

// Error handling
app.use((err, req, res, next) => {
  if (traLoiKho(res, err)) return;   // KET-NOI-1: lỗi mạng tới kho ném thẳng tới đây → 503 KHO_MAT_KET_NOI
  console.error('Error:', err.message);
  res.status(500).json({
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// Start server
async function startServer() {
  try {
    const dbPath = process.env.DB_PATH || './data/pos.db';
    await initDatabase(dbPath);
    console.log('✅ Database initialized');
    await require('./ban_that/phien').khoiDong();   // BAN-THAT-1: phiên test còn mở → dựng lại bản sao (hỏng thì chỉ ghi log, quầy mở trên kho thật)
    require('./thong_bao/gui').batNhip();   // THONG-BAO-KM-1: nhịp tin hẹn — chạy ngay (gửi bù sau khi ngủ) rồi mỗi phút
    require('./nd/hen').batNhip();   // ND-HEN-1: nhịp đăng nội dung App đã hẹn giờ — cùng khuôn
    require('./thue/hen').batNhip();   // THUE-MAU-1: chốt sổ doanh thu tháng trước (chốt bù khi máy ngủ qua đầu tháng)

    app.listen(PORT, () => {
      console.log('══════════════════════════════════════════════════');
      console.log(`  🚀 POS System Server v2.2`);
      console.log(`  📍 http://localhost:${PORT}`);
      console.log(`  📊 API: http://localhost:${PORT}/api/pos`);
      console.log(`  🔑 Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`  📱 Design: phone-based identity`);
      console.log(`  🧾 Feature: Invoice System (Phase A)`);
      console.log(`  💰 Feature: Discount + Shipping (Phase B)`);
      console.log('══════════════════════════════════════════════════');
      console.log('');
    });
  } catch (err) {
    console.error('❌ Failed to start server:', err.message);
    process.exit(1);
  }
}

startServer();
