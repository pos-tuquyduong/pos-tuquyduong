/**
 * BAN-THAT-1 — chọn kho cho từng yêu cầu của quầy, đứng TRƯỚC mọi route /api/pos. Không có phiên test: không đổi gì.
 * Trang quầy luôn khai nó đang ở kho nào (X-Kho: '0' kho thật · '<số phiên>' bản sao · 'that' đang xem đơn thật giữa lúc test). Khai lệch với máy chủ →
 * 409 DOI_CHE_DO, trang tự tải lại (client/src/utils/khoQuay.js) — bill soạn ở kho này không bao giờ ghi sang kho kia.
 */
const { phienNay } = require('./phien');
const { voiKho, khoTest, thanKhoa } = require('./nguCanh');

// Luôn kho thật: đăng nhập, công tắc test, sao lưu (máy Google gọi ban đêm), đơn App + mã đăng nhập App của khách, máy nhận tin của nhân viên
const LUON_THAT = /^\/(auth|ban-that|backup|kh|thong-bao-nv|health)(\/|$)/;
// Cửa GHI bị khoá lúc test. Mọi cửa Cài đặt khác đi qua nhatKyCaiDat.ghi — chặn ở đó (nemKhoa) nên cửa mới không lọt.
const KHOA_CUA = [
  ['ahamove', /^\/giao-hang(\/|$)/], ['tin_khach', /^\/thong-bao(\/|$)/], ['thue', /^\/thue(\/|$)/],
  ['cai_dat', /^\/(settings|users|permissions|cai-dat-rieng|quang-cao|nd-khoa-sao-luu|don-thu|viec\/cai-dat|kho\/cai-dat-viec)(\/|$)/],
  ['hoan_ck', /^\/(hoan|viec\/yeu-cau)\/?$/, (b) => (b?.cach ?? b?.than?.cach) === 'chuyen_khoan'],
  ['qr', /^\/thanh-toan\/phien\/?$/, (b) => b?.cach === 'payos'],
];
const DOC = new Set(['GET', 'HEAD', 'OPTIONS']);
const duongCua = (req) => req.path.toLowerCase();   // Express không phân biệt hoa thường — so chữ thường, không thì gõ hoa là lách được khoá
const biKhoa = (req) => (DOC.has(req.method) ? null : KHOA_CUA.find(([, duong, khi]) => duong.test(duongCua(req)) && (!khi || khi(req.body)))?.[0] || null);
const cuaQuay = (req) => /^Bearer /.test(req.get('authorization') || '') || !!req.get('x-man-khach-khoa');
const doiCheDo = (res, phien) => res.status(409).json({ error: phien ? 'Quầy vừa chuyển sang chế độ test — đang tải lại trang' : 'Đã tắt test — đang tải lại trang', code: 'DOI_CHE_DO', phien });

/** Yêu cầu chạy trong bản sao. Ruột chặn (nemKhoa) → trả 423 dù cửa bắt lỗi kiểu nào. */
function chayTrenBanSao(kho, res, next) {
  voiKho(kho, () => {
    const k = khoTest(), json = res.json.bind(res);
    res.json = (than) => { if (k.khoa && res.statusCode >= 400) { res.status(423); return json(thanKhoa(k.khoa)); } return json(than); };
    next();
  });
}

function chonKho(req, res, next) {
  const p = phienNay(), duong = duongCua(req), khai = String(req.get('x-kho') || '0');
  if (LUON_THAT.test(duong) || !cuaQuay(req)) {
    if (p && !DOC.has(req.method)) {
      if (/^\/backup(\/|$)/.test(duong)) return res.status(423).json(thanKhoa('cai_dat'));   // khôi phục giữa lúc test: không
      if (/^\/kh(\/|$)/.test(duong) && khai !== 'that') return res.status(423).json(thanKhoa('don_app'));   // trang đang tập không bấm nhầm vào đơn App thật (đọc thì vẫn được — chuông)
    }
    return next();
  }
  if (!p) return khai === '0' || khai === 'that' ? next() : doiCheDo(res, 0);
  if (khai === 'that') return next();
  if (khai !== String(p.id)) return doiCheDo(res, p.id);
  if (p.trang_thai !== 'san_sang') return res.status(503).json({ error: 'Đang chuẩn bị bản test, chờ vài giây rồi bấm lại', code: 'DANG_DUNG_BAN_TEST' });
  const loai = biKhoa(req);
  if (loai) return res.status(423).json(thanKhoa(loai));
  return chayTrenBanSao(p.kho, res, next);
}

module.exports = { chonKho, LUON_THAT, KHOA_CUA, biKhoa };
