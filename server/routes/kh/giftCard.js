/**
 * QUA-TANG-1 — gift card ở App KH (mount trong routes/kh/index.js). Mua: dòng { loai: "gift" } của giỏ (donApp.js → đường bán quầy).
 * - GET  /gift-card          không token: mệnh giá đang bán.
 * - GET  /gift-card/da-mua   token: thẻ CHÍNH khách đã mua (SĐT lấy từ token, không từ tham số); mã đầy đủ khi chưa nhập, che giữa khi đã nhập / hết hạn / huỷ.
 * - POST /gift-card/nhap     token: nhập mã vào ví CHÍNH khách; giới hạn thử theo (IP thật, SĐT) — utils/giftCard.js nhapCoGioiHan.
 */
const { bao, loiMayChu } = require('./loi');
const { ipKhach } = require('../../utils/ipKhach');
const { giuLuotMenu } = require('../../utils/maKhach');
const G = require('../../utils/giftCard');

async function menhGia(req, res) {
  try {
    if (!giuLuotMenu(req.ip || '')) return bao(res, 'QUA_NHIEU_LAN');
    return res.json({ success: true, menh_gia: (await G.menhGiaBat()).map((m) => ({ ma: m.id, ten: m.ten, khach_tra: m.khach_tra, vao_tk: m.vao_tk })) });
  } catch (err) {
    return loiMayChu(res, err, 'kh gift-card');
  }
}

async function daMua(req, res) {
  try {
    const ds = await G.theCuaKhach(req.khach.phone);
    return res.json({ success: true, data: ds.map((t) => ({ ma_the: G.hienMa(t.ma, t.trang_thai !== 'chua_nhap'), menh_gia: t.vao_tk, mua_luc: t.mua_luc,
      trang_thai: t.trang_thai, het_han_nhap: t.het_han_nhap })) });
  } catch (err) {
    return loiMayChu(res, err, 'kh gift-card da-mua');
  }
}

async function nhap(req, res) {
  try {
    if (typeof req.body?.ma !== 'string' || req.body.ma.length > 200) return bao(res, 'YEU_CAU_KHONG_HOP_LE');
    const kq = await G.nhapCoGioiHan({ noi: `gift#${ipKhach(req) || ''}`, sdt: req.khach.phone, ma: req.body.ma, nguoi: 'app_kh' });
    if (kq.loi) return bao(res, kq.loi[1]);
    return res.json({ success: true, vao_tk: kq.vao_tk, so_du_vi: kq.so_du, da_nhap_truoc: kq.daNhapTruoc });
  } catch (err) {
    return loiMayChu(res, err, 'kh gift-card nhap');
  }
}

module.exports = { menhGia, daMua, nhap };
