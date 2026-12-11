/**
 * KH-MUA-2 — cửa giao Ahamove của App KH. File này CHỈ nhận yêu cầu, giữ lượt và trả lời; quy tắc ở utils/giaoHang.js (CÙNG hàm của quầy:
 * docCaiDat, goiY, taoBaoPhi). Route gắn ở kh/index.js (một chỗ — bài thử hợp đồng quét file đó):
 *   GET  /giao/cai-dat   (không token)  — App biết giao có mở, km tối đa, giờ nhận, câu "không hoàn" (chủ quán Q2 29.11)
 *   GET  /giao/dia-chi   (token khách)  — gợi ý địa chỉ Ahamove; chưa có khoá gợi ý → goi_y: false, data: [] (App cho gõ chữ)
 *   POST /giao/bao-phi   (token khách)  — báo phí gắn khách token (khach_id); thân chỉ nhận dia_chi / ma_goi_y / dia_chi_id (xe theo Cài đặt quán)
 * Trần lượt trong bộ nhớ (giuLuotBoNho của maKhach.js — chống quá tải / gọi Ahamove dồn, không phải khoá tiền): giữ lượt TRƯỚC khi gọi Ahamove,
 * theo khách VÀ theo IP thật (req.ip = ipKhach — DANG-NHAP-2). Câu trả là danh sách TRẮNG: không loại xe, không lời Ahamove; toạ độ chỉ `toa_do`
 * của báo phí (GIAO-TOA-DO-1 — điểm Ahamove tính km và gọi xe, đã kiểm khung VN, có thể null).
 * GIAO-MA-TAI-1 A7: lỗi Ahamove trả cho App được ghi vào cảnh báo gộp 15 phút ở quầy (traLoi → gh.ghiLoiAhamove, khách = 'k<id>').
 */
const { giuLuotBoNho, giuLuotMenu } = require('../../utils/maKhach');
const { getNow } = require('../../utils/helpers');
const gh = require('../../utils/giaoHang');
const aha = require('../../utils/ahamove');
const { bao, loiMayChu } = require('./loi');

const PHUT = 60 * 1000, GIO = 60 * PHUT;
const GIOI_GIAO = {
  GOI_Y_KHACH: 60, GOI_Y_IP: 300, GOI_Y_CUA_SO_MS: PHUT,   // gợi ý: App hỏi theo từng chữ gõ
  BAO_PHI_KHACH: 20, BAO_PHI_IP: 60, BAO_PHI_CUA_SO_MS: GIO,   // báo phí: mỗi lượt một lần hỏi Ahamove + một dòng pos_giao_bao_phi
};
const giuLuot = (loai, req, tranKhach, tranIp, ms) => giuLuotBoNho(`giao_${loai}:k:${req.khach.id}`, tranKhach, ms)
  && giuLuotBoNho(`giao_${loai}:ip:${req.ip || ''}`, tranIp, ms);
const traLoi = (res, kq, nguon, khachId) => {   // lỗi của giaoHang.js: chỉ { error, code }
  gh.ghiLoiAhamove(kq.loi, nguon, 'k' + khachId);   // GIAO-MA-TAI-1 A7: lỗi Ahamove của App vào cảnh báo gộp ở quầy (khách không có nút báo lỗi)
  return res.status(kq.loi.status).json(kq.loi.body);
};

async function caiDat(req, res) {
  try {
    if (!giuLuotMenu(req.ip || '')) return bao(res, 'QUA_NHIEU_LAN');
    const cd = await gh.docCaiDat();
    const mo = aha.daCai() && !!cd.diem_lay;
    res.json({ success: true, mo, dang_nhan: mo && gh.trongGio(cd.gio_nhan, getNow()), gio_nhan: cd.gio_nhan, km_toi_da: cd.km_toi_da,
      goi_y: aha.coGoiY(), chu_khong_hoan: cd.chu_khong_hoan });
  } catch (err) {
    loiMayChu(res, err, 'kh giao cai-dat');
  }
}

async function diaChi(req, res) {
  try {
    if (!giuLuot('goi_y', req, GIOI_GIAO.GOI_Y_KHACH, GIOI_GIAO.GOI_Y_IP, GIOI_GIAO.GOI_Y_CUA_SO_MS)) return bao(res, 'QUA_NHIEU_LAN');
    const kq = await gh.goiY(req.query.q);
    if (kq.loi) return traLoi(res, kq, 'goi_y', req.khach.id);
    res.json({ success: true, goi_y: kq.cach === 'goi_y', data: kq.goi_y.map((x) => ({ ma: x.ma, dia_chi: x.dia_chi })) });
  } catch (err) {
    loiMayChu(res, err, 'kh giao dia-chi');
  }
}

async function baoPhi(req, res) {
  try {
    if (!giuLuot('bao_phi', req, GIOI_GIAO.BAO_PHI_KHACH, GIOI_GIAO.BAO_PHI_IP, GIOI_GIAO.BAO_PHI_CUA_SO_MS)) return bao(res, 'QUA_NHIEU_LAN');
    const b = req.body || {};
    // SO-DIA-CHI-1: dia_chi_id = địa chỉ trong sổ CỦA khách token (taoBaoPhi lọc theo khachId — của khách khác → 404 DIA_CHI_KHONG_CO)
    const kq = await gh.taoBaoPhi({ dia_chi: b.dia_chi, ma_goi_y: b.ma_goi_y, dia_chi_id: b.dia_chi_id }, `app_kh:${req.khach.id}`, { khachId: req.khach.id });
    if (kq.loi) return traLoi(res, kq, 'bao_phi', req.khach.id);
    res.json({ success: true, ma_bao_phi: kq.ma_bao_phi, phi: kq.phi, km: kq.km, het_han: kq.het_han, dia_chi: kq.dia_chi,
      dia_chi_ahamove: kq.dia_chi_ahamove, can_xac_nhan: kq.can_xac_nhan, toa_do: kq.toa_do,
      giam_ma_ahamove: kq.giam_aha });   // GIAO-MA-1 (hợp đồng v33): số đồng | null — số GIẢM NẾU đơn đủ ngưỡng (báo phí chưa biết giỏ); không bao giờ trả mã
  } catch (err) {
    loiMayChu(res, err, 'kh giao bao-phi');
  }
}

module.exports = { caiDat, diaChi, baoPhi };
