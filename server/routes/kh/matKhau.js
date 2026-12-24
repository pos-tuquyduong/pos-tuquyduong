/**
 * MATKHAU-1 — ba cửa App KH về mật khẩu + PIN. Gắn ở index.js (đường viết thẳng ở đó — bài thử hợp đồng quét index.js):
 *   POST /dang-nhap/mat-khau (không token) · PUT /mat-khau (token) · PUT /pin (token).
 * SĐT LUÔN từ token (req.khach) — sdt / phone trong thân bị bỏ qua. Quy tắc ở utils/matKhauKhach.js; PIN qua utils/pinKhach.js (cùng hàm quầy).
 */
const { chuanSdt } = require('../../utils/maKhach');
const { kyTokenKhach, phienSo } = require('../../middleware/khachAuth');
const { luatMatKhau, coMatKhau, soMatKhau, dangNhapMatKhau, vuaXacMinh, datMatKhau } = require('../../utils/matKhauKhach');
const { datPin, kiemDangPin, kiemPin, laBam } = require('../../utils/pinKhach');
const { getNow } = require('../../utils/helpers');
const { bao, loiMayChu } = require('./loi');
const { khoaTaiKhoan, traKhoaApp } = require('../../khoa_khach/duLieu');   // KHOA-KH-1

const coGui = (v) => v !== undefined && v !== null && v !== '';
const traPin = (res, kq) => res.status(kq.loi[0]).json({ error: kq.loi[2], code: kq.loi[1] });

/** Token của cửa xác minh mã: thêm `xm` = giờ VN lúc xác minh (quên mật khẩu / quên PIN trong 10 phút). */
const tokenXacMinh = (kh) => kyTokenKhach(kh.id, { pv: phienSo(kh), xm: getNow() });

/** POST /dang-nhap/mat-khau { sdt, mat_khau } → { token, khach: hoSo }. */
const dangNhap = (hoSo) => async (req, res) => {
  try {
    const b = req.body || {};
    const sdt = chuanSdt(b.sdt);
    if (!sdt) return bao(res, 'SDT_KHONG_HOP_LE');
    const kq = await dangNhapMatKhau(sdt, b.mat_khau, req.ip || '');
    if (kq.loi) return bao(res, kq.loi);
    const khoa = await khoaTaiKhoan(kq.kh.id);   // KHOA-KH-1: mật khẩu đúng rồi mới báo khoá
    if (khoa) return traKhoaApp(res, khoa);
    res.json({ success: true, token: kyTokenKhach(kq.kh.id, { pv: phienSo(kq.kh) }), khach: hoSo(kq.kh) });
  } catch (err) {
    loiMayChu(res, err, 'kh dang-nhap mat-khau');
  }
};

/** PUT /mat-khau { mat_khau_moi, mat_khau_cu? } → { token } mới (mọi phiên cũ hết hạn). Đặt lần đầu: không cần gì; đổi: mật khẩu cũ HOẶC vừa xác minh mã. */
async function doiMatKhau(req, res) {
  try {
    const b = req.body || {}, kh = req.khach;
    const yeu = luatMatKhau(b.mat_khau_moi, kh.phone);
    if (yeu) return bao(res, yeu.loi);
    const lanDau = !coMatKhau(kh);
    if (!lanDau && !vuaXacMinh(req.tokenKhach)) {
      if (!coGui(b.mat_khau_cu)) return bao(res, 'CAN_MAT_KHAU_CU');
      const cu = await soMatKhau(kh.phone, kh.mat_khau_bam, b.mat_khau_cu, req.ip || '');
      if (cu.loi) return bao(res, cu.loi);
    }
    const kq = await datMatKhau(kh.id, b.mat_khau_moi, { lanDau });
    if (kq.loi) return bao(res, kq.loi);
    res.json({ success: true, token: kyTokenKhach(kh.id, { pv: kq.pv }) });
  } catch (err) {
    loiMayChu(res, err, 'kh mat-khau');
  }
}

/** PUT /pin { pin, pin_lai, pin_cu? } — đặt lần đầu như cũ; ĐỔI cần pin_cu đúng (đếm / khoá của pinKhach) HOẶC vừa xác minh mã. */
async function doiPin(req, res) {
  try {
    const b = req.body || {}, phone = req.khach.phone;
    let lanDau = true;
    if (vuaXacMinh(req.tokenKhach)) lanDau = false;
    else if (coGui(b.pin_cu) && laBam(req.khach.pin_code)) {   // chưa có PIN thì pin_cu bị bỏ qua → đặt lần đầu (màn App luôn có ô PIN cũ)
      const dang = kiemDangPin(b.pin, b.pin_lai);   // dạng PIN mới TRƯỚC — gõ sai dạng không tốn lượt PIN cũ
      if (dang) return traPin(res, dang);
      const cu = await kiemPin(phone, b.pin_cu);
      if (cu.loi) return traPin(res, cu);
      lanDau = false;
    }
    const kq = await datPin(phone, b.pin, b.pin_lai, { lanDau, viec: 'dat_app', nguoi: 'app_kh' });
    if (kq.loi) return kq.loi[1] === 'PIN_DA_CO' ? bao(res, 'CAN_PIN_CU') : traPin(res, kq);
    res.json({ success: true });
  } catch (err) {
    loiMayChu(res, err, 'kh pin');
  }
}

module.exports = { tokenXacMinh, dangNhap, doiMatKhau, doiPin };
