/**
 * DONVI-1a — đọc dữ liệu hộ kinh doanh. Hộ 1 = các khoá Thông tin quán ĐANG có (store_*, utils/thongTinQuan.js KHOA_QUAN — không chép, không
 * phải điền lại); hộ 2…n = bảng pos_ho_kd (bước 099). Lịch / hộ mặc định / đổi tay = khoá pos_settings KHOA_HO, CHỈ ghi qua server/ho/duong.js
 * (chủ quán + PIN) — PUT /settings chặn KHOA_RIENG; khôi phục tệp vào máy đang bán giữ nguyên giá trị đang dùng (máy trống: theo tệp).
 * `q` = bất kỳ thứ gì có query(sql, thamSo): giao dịch (tx) hoặc { query } của database.js.
 */
const { KHOA_QUAN } = require('../utils/thongTinQuan');
const { hoTheoGio } = require('./tinh');

const TRUONG_HO = ['ten_ho_kd', 'nguoi_dai_dien', 'ma_so_thue', 'dia_chi', 'so_dkhkd', 'ngay_cap_dkhkd', 'noi_cap_dkhkd'];
const KHOA_LICH = 'ho_lich', KHOA_MAC_DINH = 'ho_mac_dinh', KHOA_DOI_TAY = 'ho_doi_tay';
const KHOA_HO = [KHOA_LICH, KHOA_MAC_DINH, KHOA_DOI_TAY];

const docJson = (s, macDinh) => { try { const v = JSON.parse(s); return v ?? macDinh; } catch (e) { return macDinh; } };

/** Cấu hình chọn hộ: { lich, macDinh, doiTay }. Khoá vắng / hỏng → quán một hộ (lịch rỗng, mặc định 1, không đổi tay). */
async function docCauHinh(q) {
  const ds = await q.query(`SELECT key, value FROM pos_settings WHERE key IN (${KHOA_HO.map(() => '?').join(', ')})`, KHOA_HO);
  const v = Object.fromEntries(ds.map((r) => [r.key, r.value]));
  const lich = docJson(v[KHOA_LICH], []);
  const doiTay = docJson(v[KHOA_DOI_TAY], null);
  return { lich: Array.isArray(lich) ? lich : [], macDinh: Number(v[KHOA_MAC_DINH]) || 1, doiTay: doiTay && typeof doiTay === 'object' ? doiTay : null };
}

/** Id hộ gắn vào tiền vào lúc `now` (giờ VN của chính lần ghi). */
const hoLuc = async (q, now) => hoTheoGio(await docCauHinh(q), now).ho;

/** Mọi hộ, hộ 1 đầu tiên: { id, ...TRUONG_HO, dang_dung }. */
async function dsHo(q) {
  const khoa = TRUONG_HO.map((t) => KHOA_QUAN[t]);
  const v = Object.fromEntries((await q.query(`SELECT key, value FROM pos_settings WHERE key IN (${khoa.map(() => '?').join(', ')})`, khoa))
    .map((r) => [r.key, r.value]));
  const ho1 = { id: 1, ...Object.fromEntries(TRUONG_HO.map((t) => [t, v[KHOA_QUAN[t]] ?? ''])), dang_dung: true };
  const khac = await q.query(`SELECT id, ${TRUONG_HO.join(', ')}, dang_dung FROM pos_ho_kd ORDER BY id`);
  return [ho1, ...khac.map((h) => ({ ...h, dang_dung: Number(h.dang_dung) === 1 }))];
}

/** CONG-HO-1: tên hộ cho người đọc (câu báo, dòng Cổng QR, lý do Đối soát) — tên hộ kinh doanh, trống → "hộ <id>". ds = kết quả dsHo đã đọc (khỏi đọc lại). */
const tenHo = (ds, id) => String(ds.find((h) => h.id === id)?.ten_ho_kd || '').trim() || `hộ ${id}`;

module.exports = { TRUONG_HO, KHOA_HO, KHOA_LICH, KHOA_MAC_DINH, KHOA_DOI_TAY, docCauHinh, hoLuc, dsHo, tenHo };
