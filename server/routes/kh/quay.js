/**
 * KH-API-1 (D) — route NHÂN VIÊN (token quầy), gắn ở /api/pos/kh. Route xác thực bằng token KHÁCH chỉ nằm ở /api/kh (index.js cùng thư mục).
 * POST /cap-ma { sdt, pin?, pin_duyet? } — cấp mã đăng nhập App cho khách đứng ở quầy. OTP-QUAY-2 (chủ quán duyệt 24.12, thay Q7 "không giới hạn"):
 *   số đã có tài khoản → chỉ người có quyền "Cấp mã App" (chủ quán + quản lý được trao, 25.12) cấp, phải gõ PIN; trần ngày theo người cấp và theo SĐT (chủ quán không trần) — utils/capMaQuay.js.
 *   GET /gioi-han-ma (chỉ chủ quán) — trần đang áp, cho thẻ Cài đặt › App khách hàng.
 * KH-MUA-1: GET /don-app — đơn App đã trả (mọi nhân viên); POST /don-app/:id/dang-lam | /xong — đổi tiến trình, ghi người + giờ.
 *   Không gắn canCauHinhKhach: chưa cài khoá ký token khách thì quầy vẫn xem đơn App.
 * THONG-BAO-1: "Xong" đổi thật → SAU khi đã trả lời quầy mới xếp tin "Đơn đã sẵn sàng" (không chờ, không ném — utils/thongBao.js).
 *   GET /thong-bao (manage_settings) — khoá APNs / Web Push đã cài chưa + câu mặc định, cho thẻ Cài đặt › App khách hàng (không trả giá trị khoá).
 */
const express = require('express');
const { authenticate, checkPermission } = require('../../middleware/auth');
const { canCauHinhKhach } = require('../../middleware/khachAuth');
const { chuanSdt } = require('../../utils/maKhach');
const { capMaCoKiem, docGioiHan } = require('../../utils/capMaQuay');
const { bao, loiMayChu } = require('./loi');
const { chanKhoa } = require('../../khoa_khach/duLieu');   // KHOA-KH-1
const { dsQuay, doiTienTrinh } = require('../../utils/donApp');
const theVi = require('../../utils/theVi');
const danhGia = require('../../utils/danhGia');
const thongBao = require('../../utils/thongBao');
const { khoaApns, khoaWeb } = require('../../utils/khoaThongBao');

const router = express.Router();

router.post('/cap-ma', authenticate, canCauHinhKhach, async (req, res) => {
  try {
    const sdt = chuanSdt((req.body || {}).sdt);
    if (!sdt) return bao(res, 'SDT_KHONG_HOP_LE');
    if (await chanKhoa(res, sdt)) return;   // KHOA-KH-1: khách đang khoá không được cấp mã đăng nhập App (kể cả chủ quán, kể cả lượt vượt đã duyệt)
    const kq = await capMaCoKiem(req.user, req.body, req.ip || '');
    if (kq.loi) return res.status(kq.loi.status).json(kq.loi.body);
    res.json({ success: true, ...kq });
  } catch (err) {
    loiMayChu(res, err, 'cap-ma');
  }
});

router.get('/gioi-han-ma', authenticate, checkPermission('chi_chu_quan'), async (req, res) => {
  try {
    res.json({ success: true, ...(await docGioiHan()) });
  } catch (err) {
    loiMayChu(res, err, 'gioi-han-ma');
  }
});

router.get('/don-app', authenticate, async (req, res) => {
  try {
    res.json({ success: true, data: await dsQuay() });
  } catch (err) {
    loiMayChu(res, err, 'don-app');
  }
});

// WALLET-1: Cài đặt quán › App khách hàng hiện "Thẻ Ví Apple: đã cài / chưa cài" + công tắc. Chỉ trả hai cờ — không bao giờ chứng chỉ / mật khẩu / mã đội.
router.get('/the-vi/trang-thai', authenticate, async (req, res) => {
  try {
    res.json({ success: true, da_cai: theVi.daCai(), bat: await theVi.theViBat() });
  } catch (err) {
    loiMayChu(res, err, 'the-vi trang-thai');
  }
});

const doiBuoc = (buoc) => async (req, res) => {
  try {
    if (!(await doiTienTrinh(Number(req.params.id), buoc, req.user.username))) {
      return res.status(409).json({ error: 'Đơn đã đổi tiến trình hoặc chưa trả tiền — tải lại danh sách', code: 'DA_DOI_TIEN_TRINH' });
    }
    res.json({ success: true });
    if (buoc === 'xong') thongBao.donXong(Number(req.params.id));   // sau khi trả lời; không await, hàm tự bắt lỗi
  } catch (err) {
    loiMayChu(res, err, 'don-app tien-trinh');
  }
};
router.post('/don-app/:id/dang-lam', authenticate, doiBuoc('dang_lam'));
router.post('/don-app/:id/xong', authenticate, doiBuoc('xong'));

router.get('/thong-bao', authenticate, checkPermission('manage_settings'), (req, res) => {
  res.json({ success: true, apns: !!khoaApns(), web: !!khoaWeb(), mac_dinh: thongBao.MAC_DINH });
});

// DANH-GIA-1: nhật ký lời mời đánh giá Google — chỉ chủ quán (quyền chi_chu_quan: không vai trò nào có, chủ quán luôn qua).
router.get('/danh-gia/nhat-ky', authenticate, checkPermission('chi_chu_quan'), async (req, res) => {
  try {
    const cd = await danhGia.docCaiDat();   // số đang áp (mặc định nếu chưa đặt) — màn quầy không chép cứng 2 / 90
    res.json({ success: true, data: await danhGia.nhatKy(), cai_dat: { sau_gio: cd.sauGio, cach_ngay: cd.cachNgay, cau_moi_mac_dinh: danhGia.MAC_DINH.CAU_MOI } });
  } catch (err) {
    loiMayChu(res, err, 'danh-gia nhat-ky');
  }
});

module.exports = router;
