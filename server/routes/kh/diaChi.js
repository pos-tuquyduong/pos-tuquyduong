/**
 * SO-DIA-CHI-1 — cửa SỔ ĐỊA CHỈ của App KH. File này CHỈ nhận yêu cầu, giữ lượt và trả lời; luật ở utils/soDiaChi.js (CÙNG hàm của quầy).
 * Route khai ở kh/index.js (một chỗ — bài thử hợp đồng quét file đó), sau cổng token khách: khách lấy từ token, KHÔNG từ tham số / thân.
 *   POST   /toi/dia-chi      — thêm (≤ 5; địa chỉ đầu tự mặc định; mac_dinh: true → thành mặc định)
 *   PUT    /toi/dia-chi/:id  — sửa từng phần; { mac_dinh: true } = đặt mặc định; ghi chú App đang giữ tạm gửi lên bằng cửa này
 *   DELETE /toi/dia-chi/:id  — xoá (xoá mặc định → địa chỉ tạo sớm nhất còn lại thành mặc định)
 * Mọi câu trả lời thành công: { success, dia_chi_ds, dia_chi } — dia_chi = chuỗi ghép của mặc định (= khach.dia_chi của GET /toi).
 * Trần lượt GHI trong bộ nhớ (giuLuotBoNho — chống quá tải, không phải khoá tiền): theo khách VÀ theo IP thật (req.ip = ipKhach).
 */
const { giuLuotBoNho } = require('../../utils/maKhach');
const soDiaChi = require('../../utils/soDiaChi');
const { bao, loiMayChu } = require('./loi');

const GIOI_SO = { KHACH: 30, IP: 120, CUA_SO_MS: 60 * 60 * 1000 };   // lượt ghi / giờ
const giuLuot = (req) => giuLuotBoNho(`dia_chi:k:${req.khach.id}`, GIOI_SO.KHACH, GIOI_SO.CUA_SO_MS)
  && giuLuotBoNho(`dia_chi:ip:${req.ip || ''}`, GIOI_SO.IP, GIOI_SO.CUA_SO_MS);
const idDiaChi = (req) => (/^\d{1,9}$/.test(req.params.id) ? Number(req.params.id) : null);

const cua = (ten, lam) => async (req, res) => {
  try {
    if (!giuLuot(req)) return bao(res, 'QUA_NHIEU_LAN');
    const kq = await lam(req);
    if (kq.loi) { const { code, ...them } = kq.loi; return bao(res, code, them); }
    const ds = await soDiaChi.dsChoApp(req.khach.id);
    const md = ds.find((d) => d.mac_dinh);
    res.json({ success: true, dia_chi_ds: ds, dia_chi: md ? md.dia_chi : null });
  } catch (err) {
    loiMayChu(res, err, `kh dia-chi ${ten}`);
  }
};
const khongCo = { loi: { code: 'DIA_CHI_KHONG_CO' } };

const themDiaChi = cua('them', (req) => soDiaChi.them(req.khach.id, req.body, `app_kh:${req.khach.id}`, { choViTri: true }));
const suaDiaChi = cua('sua', (req) => (idDiaChi(req) === null ? khongCo
  : soDiaChi.sua(req.khach.id, idDiaChi(req), req.body, `app_kh:${req.khach.id}`, { choViTri: true })));
const xoaDiaChi = cua('xoa', (req) => (idDiaChi(req) === null ? khongCo : soDiaChi.xoa(req.khach.id, idDiaChi(req))));

module.exports = { themDiaChi, suaDiaChi, xoaDiaChi, GIOI_SO };
