/**
 * BAN-THAT-1 — câu lệnh đang chạy thuộc kho nào. Lúc test, yêu cầu của quầy chạy trong ngữ cảnh mang kho BẢN SAO; mọi thứ ngoài ngữ cảnh đó (App khách,
 * webhook, hẹn giờ của máy chủ) là kho thật. database.js đọc `khoTest()` ở MỘT chỗ, nên không cửa nào phải tự chọn kho.
 */
const { AsyncLocalStorage } = require('async_hooks');

const nguCanh = new AsyncLocalStorage();
/** { goc: { db, duong }, khoa } của bản sao, hoặc null = kho thật. */
const khoTest = () => nguCanh.getStore() || null;
const dangTest = () => khoTest() !== null;
const voiKho = (kho, lam) => nguCanh.run({ goc: kho, khoa: null }, lam);
const voiThat = (lam) => nguCanh.run(null, lam);

/**
 * Bộ nhớ trong tiến trình cũng phải theo kho: thứ nhớ từ bản sao mà đọc lại ở kho thật là số giả (đơn số 12 của bản sao ≠ đơn số 12 thật).
 * `theoKho(tao)` → hàm trả ngăn nhớ của kho đang chạy (ngăn của bản sao mất theo bản sao). `mapTheoKho()` → dùng y như một Map.
 */
function theoKho(tao) {
  const that = tao(), banSao = new WeakMap();
  return () => {
    const goc = khoTest()?.goc;
    if (!goc) return that;
    if (!banSao.has(goc)) banSao.set(goc, tao());
    return banSao.get(goc);
  };
}
function mapTheoKho() {
  const ngan = theoKho(() => new Map());
  return new Proxy(new Map(), { get: (_, ten) => { const m = ngan(), v = Reflect.get(m, ten, m); return typeof v === 'function' ? v.bind(m) : v; } });
}

const KHOA = {
  ahamove: 'Đang test — không gọi Ahamove thật',
  hoan_ck: 'Đang test — không hoàn tiền chuyển khoản thật. Chọn hoàn tiền mặt hoặc vào tài khoản để thử',
  qr: 'Đang test — không tạo mã QR nhận tiền thật. Chọn tiền mặt hoặc chuyển khoản xác nhận tay để thử',
  tin_khach: 'Đang test — không gửi tin cho khách',
  cai_dat: 'Đang test — không sửa Cài đặt. Tắt test rồi sửa',
  thue: 'Đang test — không chốt, không khai sổ thuế',
  don_app: 'Đơn App là đơn thật của khách. Bấm "Mở đơn thật" ở đầu màn rồi làm',
};
const thanKhoa = (loai) => ({ error: KHOA[loai], code: 'TEST_KHOA', loai });
/** Chặn trong ruột (lớp 2): nhớ lý do để cua.js trả 423 dù cửa bắt lỗi theo kiểu riêng của nó. */
function nemKhoa(loai) {
  const k = khoTest();
  if (k) k.khoa = loai;
  throw Object.assign(new Error(KHOA[loai]), { status: 423, code: 'TEST_KHOA' });
}

module.exports = { khoTest, dangTest, voiKho, voiThat, theoKho, mapTheoKho, KHOA, thanKhoa, nemKhoa };
