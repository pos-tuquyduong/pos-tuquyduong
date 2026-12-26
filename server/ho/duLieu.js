/**
 * DONVI-1a — đọc dữ liệu hộ kinh doanh. Hộ 1 = các khoá Thông tin quán ĐANG có (store_*, utils/thongTinQuan.js KHOA_QUAN — không chép, không
 * phải điền lại); hộ 2…n = bảng pos_ho_kd (bước 099). Lịch / hộ mặc định / đổi tay = khoá pos_settings KHOA_HO, CHỈ ghi qua server/ho/duong.js
 * (chủ quán + PIN) — PUT /settings chặn KHOA_RIENG; khôi phục tệp vào máy đang bán giữ nguyên giá trị đang dùng (máy trống: theo tệp).
 * `q` = bất kỳ thứ gì có query(sql, thamSo): giao dịch (tx) hoặc { query } của database.js.
 */
const { KHOA_QUAN } = require('../utils/thongTinQuan');
const { hoTheoGio, TONG, tongMacDinh } = require('./tinh');
const nhip = require('./nhip');

const TRUONG_HO = ['ten_ho_kd', 'nguoi_dai_dien', 'ma_so_thue', 'dia_chi', 'so_dkhkd', 'ngay_cap_dkhkd', 'noi_cap_dkhkd'];
const KHOA_LICH = 'ho_lich', KHOA_MAC_DINH = 'ho_mac_dinh', KHOA_DOI_TAY = 'ho_doi_tay';
// DONVI-1b: hộ ĐANG bán do máy chủ giữ (server/ho/doi.js ghi), tông màu từng hộ, công tắc dòng hộ trên bill, "Tiền đầu két" từng hộ
const KHOA_DANG_BAN = 'ho_dang_ban', KHOA_TONG = 'ho_tong_mau', KHOA_DONG_BILL = 'ho_dong_bill', KHOA_DAU_KET = 'ho_tien_dau_ket';
const KHOA_HO = [KHOA_LICH, KHOA_MAC_DINH, KHOA_DOI_TAY, KHOA_DANG_BAN, KHOA_TONG, KHOA_DONG_BILL, KHOA_DAU_KET];

const docJson = (s, macDinh) => { try { const v = JSON.parse(s); return v ?? macDinh; } catch (e) { return macDinh; } };

const docDoiTuong = (s) => { const v = docJson(s, null); return v && typeof v === 'object' && !Array.isArray(v) ? v : null; };

/** Cấu hình hộ: { lich, macDinh, doiTay, dangBan, dangBanTho, tong, dongBill, dauKet }. Khoá vắng / hỏng → quán một hộ (lịch rỗng, mặc định 1, không đổi
 *  tay, chưa có trạng thái đang bán). `dangBanTho` = nguyên chuỗi đang lưu — điều kiện của câu đổi hộ (hai máy cùng đổi chỉ một lần). */
async function docCauHinh(q) {
  const ds = await q.query(`SELECT key, value FROM pos_settings WHERE key IN (${KHOA_HO.map(() => '?').join(', ')})`, KHOA_HO);
  const v = Object.fromEntries(ds.map((r) => [r.key, r.value]));
  const lich = docJson(v[KHOA_LICH], []);
  const dangBan = docDoiTuong(v[KHOA_DANG_BAN]);
  return { lich: Array.isArray(lich) ? lich : [], macDinh: Number(v[KHOA_MAC_DINH]) || 1, doiTay: docDoiTuong(v[KHOA_DOI_TAY]),
    dangBan: Number(dangBan?.ho) > 0 ? { ...dangBan, ho: Number(dangBan.ho) } : null, dangBanTho: v[KHOA_DANG_BAN] ?? null,
    tong: docDoiTuong(v[KHOA_TONG]) || {}, dongBill: v[KHOA_DONG_BILL] === '1', dauKet: docDoiTuong(v[KHOA_DAU_KET]) || {} };
}

/** Tông màu của hộ: đã chọn (còn trong danh sách) → tông đó; chưa → mặc định theo hộ. */
const tongCua = (c, id) => (TONG.some((t) => t.ma === c.tong[id]) ? c.tong[id] : tongMacDinh(id));

/** DONVI-1b — MỘT vị từ "đổi hộ được chưa" (câu đổi ở doi.js và hoLuc dùng chung): không máy nào có giỏ dở, và máy chủ đã nghe đủ một vòng nhịp — hoặc hôm
 *  nay chưa bán đơn nào (đầu ngày: không có giỏ nào mở từ hộ cũ, khỏi để đơn đầu ngày rơi vào hộ hôm qua). */
async function duocDoi(q, now) {
  if (nhip.coGioDo()) return false;
  return nhip.duTuoi() || !(await q.query('SELECT 1 AS co FROM pos_orders WHERE created_at >= ? LIMIT 1', [`${now.slice(0, 10)}T00:00:00`])).length;
}

/** Hộ ĐANG bán lúc `now`: trạng thái máy chủ giữ; vắng trạng thái (quán một hộ / chưa quầy nào mở) → thẳng theo lịch như DONVI-1a. Lịch đã sang hộ khác mà
 *  không còn gì phải chờ (mọi quầy tắt) → hộ của lịch — đơn App lúc đó không kẹt ở hộ cũ. Chỉ đọc. → { ho, theo, den?, tu_luc? } */
async function hoDangBan(q, now, cauHinh) {
  const c = cauHinh || await docCauHinh(q);
  const dich = hoTheoGio(c, now);
  if (!c.dangBan) return dich;
  if (dich.ho === c.dangBan.ho) return { ...dich, tu_luc: c.dangBan.tu_luc };
  return await duocDoi(q, now) ? dich : { ho: c.dangBan.ho, theo: c.dangBan.theo, tu_luc: c.dangBan.tu_luc };
}

/** Id hộ gắn vào tiền vào lúc `now` (giờ VN của chính lần ghi) — đơn quầy, phiên thanh toán, App, sàn, nạp tay (chủ quán Q7: App / sàn = hộ đang bán). */
const hoLuc = async (q, now) => (await hoDangBan(q, now)).ho;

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

/** DONVI-1b (Q11, Q12) — dòng hộ kinh doanh trên bill ở quầy: hộ của ĐƠN (in lại vẫn hộ cũ), đủ tên · MST · địa chỉ, ô trống thì bỏ phần đó. Công tắc tắt
 *  (mặc định) → null: bill y như trước. App KH không đi qua đây. */
async function dongHoBill(q, hoId) {
  if (!(await docCauHinh(q)).dongBill) return null;
  const h = (await dsHo(q)).find((x) => x.id === (Number(hoId) || 1));
  const o = (v) => String(v || '').trim();
  return h ? [o(h.ten_ho_kd), o(h.ma_so_thue) && `MST ${o(h.ma_so_thue)}`, o(h.dia_chi)].filter(Boolean).join(' · ') || null : null;
}

module.exports = { TRUONG_HO, KHOA_HO, KHOA_LICH, KHOA_MAC_DINH, KHOA_DOI_TAY, KHOA_DANG_BAN, KHOA_TONG, KHOA_DONG_BILL, KHOA_DAU_KET, docCauHinh, tongCua, duocDoi,
  hoDangBan, hoLuc, dsHo, tenHo, dongHoBill };
