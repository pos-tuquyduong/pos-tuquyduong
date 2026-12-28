/**
 * THUE-MAU-1 — phép THUẦN của sổ thuế (không đọc / ghi CSDL). Bài thử cong_cu/thu_THUEMAU1.js.
 * Loại hình (nhóm nghề) theo mẫu 01/TKN-CNKD (Thông tư 89/2026). Tỷ lệ phần nghìn GTGT / TNCN chỉ để hiện, dùng khi vượt mốc — chủ quán xác nhận với kế toán.
 */
const NGHE = {
  n1: { ten: 'Phân phối, cung cấp hàng hoá', goi: 'Hàng mua về bán lại', gtgt_pn: 10, tncn_pn: 5 },
  n2: { ten: 'Dịch vụ, xây dựng không bao thầu nguyên vật liệu', goi: 'Dịch vụ không kèm hàng', gtgt_pn: 50, tncn_pn: 20 },
  n4: { ten: 'Sản xuất, vận tải, dịch vụ có gắn với hàng hoá, xây dựng có bao thầu nguyên vật liệu', goi: 'Đồ uống, món làm tại quán', gtgt_pn: 30, tncn_pn: 15 },
  nk: { ten: 'Hoạt động kinh doanh khác', goi: 'Loại khác', gtgt_pn: 20, tncn_pn: 10 },
};
const NGHE_MAC_DINH = 'n4';   // chủ quán S3 (28.12): món làm tại quán = nhóm (4)
const CHUNG = 0;              // "món" của phần không thuộc món nào: phí giao, thẻ hạng, đồng lẻ, gói hết quyền → loại hình chính của hộ

/** Chia nguyên đồng `tong` theo `trong` (≥ 0), giữ đúng tổng: phần i = mốc(i+1) − mốc(i). Trọng số toàn 0 → null. `tong` âm (hoàn) chia như số dương rồi đổi dấu. */
function chiaNguyen(tong, trong) {
  const w = trong.reduce((a, b) => a + b, 0);
  if (!(w > 0)) return null;
  const dau = tong < 0 ? -1 : 1, n = Math.abs(tong);
  let luy = 0, truoc = 0;
  return trong.map((x) => { luy += x; const m = Math.floor((n * luy) / w), phan = m - truoc; truoc = m; return dau * phan; });
}

/**
 * Một đơn còn tính doanh thu → [{ mon, tien }] (chưa bỏ dòng 0). `dong` = kết quả chiaDaTra (có da_tra), `laGoi(d)` = dòng mua gói trả trước.
 * Tiền bán gói KHÔNG vào đây (tính khi khách lấy). Phần còn lại sau khi chia món (phí giao, thẻ hạng, đồng lẻ) vào CHUNG → Σ = total − tiền bán gói.
 */
function phanDon(total, dong, laGoi) {
  const ra = dong.filter((d) => Number(d.product_id) > 0).map((d) => ({ mon: Number(d.product_id), tien: d.da_tra }));
  const goi = dong.filter(laGoi).reduce((t, d) => t + d.da_tra, 0);
  return [...ra, { mon: CHUNG, tien: Number(total) - goi - ra.reduce((t, x) => t + x.tien, 0) }];
}

/** Khoản hoàn `soTien` của đơn → trừ vào đúng các phần của đơn, theo tỉ lệ tiền; đơn không còn phần nào → CHUNG. */
function phanHoan(soTien, phan) {
  const co = phan.filter((x) => x.tien > 0), chia = chiaNguyen(-Number(soTien), co.map((x) => x.tien));
  return chia ? co.map((x, i) => ({ mon: x.mon, tien: chia[i] })) : [{ mon: CHUNG, tien: -Number(soTien) }];
}

/** Loại hình của một món: món đặt riêng → nhóm món đặt riêng → loại hình chính của hộ. `cd` = { quan, nhom: { ma: nghe }, mon: { id: nghe } }. */
function ngheCuaMon(mon, nhom, cd = {}) {
  const dung = (x) => (NGHE[x] ? x : null);
  return (mon !== CHUNG && (dung(cd.mon?.[mon]) || dung(cd.nhom?.[nhom]))) || dung(cd.quan) || NGHE_MAC_DINH;
}

/** Các số gõ vào eTax: khoản [{ san, mon, tien }] → [{ san, nghe, tien }], tại chỗ trước, tiền lớn trước; bỏ dòng 0. Σ = Σ khoản. */
function bangEtax(khoan, nhomCua, cd) {
  const theo = new Map();
  for (const x of khoan) {
    const nghe = ngheCuaMon(x.mon, nhomCua.get(x.mon), cd), k = `${x.san}|${nghe}`;
    const d = theo.get(k) || { san: x.san, nghe, tien: 0 };
    d.tien += x.tien;
    theo.set(k, d);
  }
  return [...theo.values()].filter((d) => d.tien !== 0).sort((a, b) => a.san - b.san || b.tien - a.tien || (a.nghe < b.nghe ? -1 : 1));
}

module.exports = { NGHE, NGHE_MAC_DINH, CHUNG, chiaNguyen, phanDon, phanHoan, ngheCuaMon, bangEtax };
