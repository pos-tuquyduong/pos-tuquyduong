/**
 * THONG-BAO-KM-1 — cửa App KH của hộp tin (handler ở đây, route khai ở routes/kh/index.js — bài thử hợp đồng quét file đó):
 *   GET  /thong-bao/chung        KHÔNG token (B12): tin "Tất cả khách" còn hạn — chung trần lượt / IP với /menu
 *   POST /thong-bao/:id/cham     KHÔNG token, KHÔNG danh tính: đếm một lượt mở { nen_tang, tu? } — chung trần lượt / IP với /menu
 *   GET  /thong-bao              token: hộp tin của chính khách (khách từ token)
 * Công tắc quán tb_bat tắt → cả ba 404 KHONG_TIM_THAY (như thietBi.js).
 */
const csdl = require('../database');
const { getNow } = require('../utils/helpers');
const { giuLuotMenu } = require('../utils/maKhach');
const { bao, loiMayChu } = require('../routes/kh/loi');
const H = require('./hangSo');
const duLieu = require('./duLieu');

const cua = (ten, fn, { gioiHan = false } = {}) => async (req, res) => {
  try {
    if (gioiHan && !giuLuotMenu(req.ip || '')) return bao(res, 'QUA_NHIEU_LAN');
    if (!(await duLieu.docCaiDatKm(csdl)).bat) return bao(res, 'KHONG_TIM_THAY');
    return await fn(req, res);
  } catch (err) {
    return loiMayChu(res, err, ten);
  }
};

const chung = cua('kh thong-bao chung', async (req, res) => res.json({ success: true, data: await duLieu.hopChung(csdl, getNow()) }), { gioiHan: true });

const cham = cua('kh thong-bao cham', async (req, res) => {
  const b = req.body || {};
  if (!H.NEN_TANG.includes(b.nen_tang) || (b.tu !== undefined && b.tu !== null && !H.TU_CHAM.includes(b.tu))) return bao(res, 'YEU_CAU_KHONG_HOP_LE');
  if (!(await duLieu.ghiCham(csdl, String(req.params.id), b.nen_tang, b.tu, getNow()))) return bao(res, 'KHONG_TIM_THAY');
  return res.json({ success: true });
}, { gioiHan: true });

const hop = cua('kh thong-bao', async (req, res) => res.json({ success: true, data: await duLieu.hopKhach(csdl, req.khach, getNow()) }));

module.exports = { chung, cham, hop };
