/**
 * KH-SP-1 — thông tin NGẮN của món (nhu cầu, thể chất hợp, mô tả, công dụng, thành phần): kiểm đầu vào + đọc ra.
 * THE_CHAT cố định; bản sao cho giao diện ở client/src/utils/thongTinMon.js phải GIỐNG (bài thử cong_cu/thu_KHSP1.js so nguồn).
 * NHU-CAU-1: mã nhu cầu là DỮ LIỆU (bảng pos_nhu_cau — utils/nhuCau.js); chỗ gọi đọc danh sách mã rồi truyền vào chuanThongTin.
 * Thuần: không đụng CSDL. Cột pos_products: nhu_cau, the_chat (chuỗi JSON mảng mã), mo_ta, cong_dung, thanh_phan (chữ).
 */
const THE_CHAT = ['binh_hoa', 'khi_hu', 'duong_hu', 'am_hu', 'dam_thap', 'thap_nhiet', 'huyet_u', 'khi_uat', 'dac_bam'];
const GIOI_HAN = { mo_ta: 160, cong_dung: 160, thanh_phan: 200 };
const COT_THONG_TIN = ['nhu_cau', 'the_chat', 'mo_ta', 'cong_dung', 'thanh_phan'];

const demKyTu = (s) => [...s].length;

/**
 * Kiểm thân yêu cầu. Trường nào có khoá trong `b` thì được ghi; trường vắng giữ nguyên.
 * Trả { loi: '<MA>' } hoặc { doi: { <cột>: <giá trị ghi: chuỗi hoặc null> } } (rỗng / [] / null → null = xoá).
 * maNhuCau: mọi mã nhu cầu đang có trong bảng (kể cả mã ẩn — món giữ tick); vắng = [] → từ chối mọi mã nhu cầu (an toàn).
 */
function chuanThongTin(b, maNhuCau = []) {
  const doi = {};
  const danhSach = { nhu_cau: maNhuCau, the_chat: THE_CHAT };
  for (const cot of Object.keys(danhSach)) {
    if (!(cot in b)) continue;
    const v = b[cot];
    if (v === null || v === '' || (Array.isArray(v) && v.length === 0)) { doi[cot] = null; continue; }
    if (!Array.isArray(v) || v.some((m) => typeof m !== 'string' || !danhSach[cot].includes(m)) || new Set(v).size !== v.length) {
      return { loi: 'MA_KHONG_HOP_LE' };
    }
    doi[cot] = JSON.stringify(v);
  }
  for (const cot of Object.keys(GIOI_HAN)) {
    if (!(cot in b)) continue;
    const v = b[cot];
    if (v === null || v === undefined) { doi[cot] = null; continue; }
    if (typeof v !== 'string') return { loi: 'YEU_CAU_KHONG_HOP_LE' };
    const chu = v.trim();
    if (demKyTu(chu) > GIOI_HAN[cot]) return { loi: 'QUA_DAI' };
    doi[cot] = chu || null;
  }
  return { doi };
}

const docMang = (s) => {
  try { const m = JSON.parse(s); return Array.isArray(m) ? m.filter((x) => typeof x === 'string') : []; } catch { return []; }
};

/** Hàng pos_products (hoặc undefined) → { nhu_cau[], the_chat[], mo_ta, cong_dung, thanh_phan } — chưa có: [] / null. */
function docThongTin(hang) {
  const h = hang || {};
  return {
    nhu_cau: docMang(h.nhu_cau), the_chat: docMang(h.the_chat),
    mo_ta: h.mo_ta || null, cong_dung: h.cong_dung || null, thanh_phan: h.thanh_phan || null,
  };
}

module.exports = { THE_CHAT, GIOI_HAN, COT_THONG_TIN, chuanThongTin, docThongTin, docMang };
