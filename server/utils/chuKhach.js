/**
 * CHU-KHACH-1 — chữ POS gửi / in cho khách ở MÁY CHỦ (nội dung chuyển khoản QR, dòng giảm màn khách). Danh mục + luật ô = CHÍNH file quầy
 * client/src/utils/chuKhach.js, nạp bằng import() động (khuôn utils/dongHoaDon.js) — một nguồn, không chép.
 * Thêm ở đây: đọc khoá chu_khach_* trong kho, và KHOÁ đối soát của nội dung CK: chuỗi điền mẫu phải được webhook đọc ngược (sepay.docNoiDung — SePay
 * lẫn Tingee) ra ĐÚNG chuỗi chuẩn đã lưu ở phiên, kể cả khi ngân hàng bỏ dấu cách / đổi chữ thường. Không ra → cửa sửa từ chối, lúc dựng QR dùng chuỗi chuẩn.
 */
const path = require('path');
const { pathToFileURL } = require('url');
const { query } = require('../database');
const { noiDungCk } = require('./helpers');
const { docNoiDung } = require('./sepay');

const FILE_DANH_MUC = path.join(__dirname, '..', '..', 'client', 'src', 'utils', 'chuKhach.js');
let nap = null;
const danhMuc = () => (nap ||= import(pathToFileURL(FILE_DANH_MUC).href).catch((e) => { nap = null; throw e; }));

const CK_MAU = noiDungCk({ ngay: '2026-12-08', kenh: 'HD', so: 16 });   // 'TQDDEC08 HD0016' — mẫu xem trước + mẫu đọc ngược
const CK_MAU_APP = noiDungCk({ ngay: '2026-01-31', kenh: 'APP', so: 9999 });

/** Mọi khoá chu_khach_* đang lưu → { chu_khach_<khoá>: chữ } (dạng settings mà hàm danh mục đọc). */
async function docCaiDatChu() {
  const s = {};
  for (const r of await query("SELECT key, value FROM pos_settings WHERE key LIKE 'chu\\_khach\\_%' ESCAPE '\\'")) s[r.key] = r.value;
  return s;
}

/** Webhook đọc ngược chuỗi điền mẫu (nguyên / bỏ dấu cách / chữ thường) ra đúng chuỗi chuẩn? */
const docNguocDung = (chuoi, chuan) => [chuoi, chuoi.replace(/\s+/g, ''), chuoi.toLowerCase()].every((x) => docNoiDung(x).noiDung === chuan);

/** Nội dung CK trong QR của một phiên (chuan = noi_dung đã lưu). settings bỏ trống → đọc kho. Không đọc ngược đúng → chuỗi chuẩn. */
async function noiDungQr(chuan, settings) {
  const { dienCk } = await danhMuc();
  const qr = dienCk(settings || await docCaiDatChu(), chuan);
  return docNguocDung(qr, chuan) ? qr : chuan;
}

/** Chữ đã điền của một khoá (dòng giảm màn khách…). settings bỏ trống → đọc kho. */
async function chuDien(khoa, bien, settings) {
  return (await danhMuc()).chuDien(settings || await docCaiDatChu(), khoa, bien);
}

/** Kiểm thân sửa { khoá: chữ } — luật danh mục + khoá đọc ngược của CK. null | { code, error }. */
async function kiem(chu) {
  const { kiemChuKhach, dienCk, TIEN_TO_CHU_KHACH } = await danhMuc();
  const loi = kiemChuKhach(chu);
  if (loi || !String(chu.ck ?? '').trim()) return loi;
  const s = { [TIEN_TO_CHU_KHACH + 'ck']: chu.ck };
  return [CK_MAU, CK_MAU_APP].every((m) => docNguocDung(dienCk(s, m), m)) ? null
    : { code: 'CK_SAI_LUAT', error: 'Nội dung chuyển khoản này làm ngân hàng báo về không khớp được đơn — đổi chữ quanh {ma}' };
}

/** Bản xem trước của chữ máy chủ dựng, bằng CHÍNH hàm dùng thật (noiDungQr, chuDien). chu = thân đang sửa (chưa lưu) đè lên kho. */
async function xemTruoc(chu) {
  const { TIEN_TO_CHU_KHACH, CHU_KHACH } = await danhMuc();
  const s = { ...await docCaiDatChu(), ...Object.fromEntries(Object.entries(chu).map(([kk, v]) => [TIEN_TO_CHU_KHACH + kk, v])) };
  const bien = { hang: 'Vàng', ma: 'KM10', muc: '10%', ten: 'Khai trương' };   // ten: tên đợt mẫu (GIAM-DOT-1)
  const man_khach = [];
  for (const m of CHU_KHACH.filter((x) => x.nhom === 'Màn khách')) man_khach.push({ khoa: m.khoa, chu: await chuDien(m.khoa, bien, s) });
  return { ck: await noiDungQr(CK_MAU, s), man_khach };
}

module.exports = { danhMuc, docCaiDatChu, noiDungQr, chuDien, kiem, xemTruoc };
