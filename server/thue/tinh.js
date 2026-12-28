/**
 * THUE-MAU-1 — phép THUẦN của sổ thuế (không đọc / ghi CSDL). Bài thử cong_cu/thu_THUEMAU1.js.
 */
const crypto = require('crypto');

/** Luật ban đầu — KHÔNG sửa số ở đây khi luật đổi (năm cũ sẽ đổi theo): thêm dòng pos_thue_luat từ năm áp dụng (màn Loại hình). Loại hình theo mẫu 01/TKN-CNKD (Thông tư 89/2026); tỷ lệ GTGT / TNCN
 *  phần VẠN, chỉ để hiện — dùng khi vượt mốc, chủ quán xác nhận với kế toán. */
const LUAT_GOC = { tu_nam: 2026, moc: 1_000_000_000, nghe: [
  { ma: 'n4', ten: '(4) Sản xuất, vận tải, dịch vụ có gắn với hàng hoá, xây dựng có bao thầu nguyên vật liệu', goi: 'Đồ uống, món làm tại quán', gtgt: 300, tncn: 150 },
  { ma: 'n1', ten: '(1) Phân phối, cung cấp hàng hoá', goi: 'Hàng mua về bán lại', gtgt: 100, tncn: 50 },
  { ma: 'n2', ten: '(2) Dịch vụ, xây dựng không bao thầu nguyên vật liệu', goi: 'Dịch vụ không kèm hàng', gtgt: 500, tncn: 200 },
  { ma: 'nk', ten: 'Hoạt động kinh doanh khác', goi: 'Loại khác', gtgt: 200, tncn: 100 },
] };
const NGHE_MAC_DINH = 'n4';   // chủ quán S5 (28.12): mặc định MỌI món là đồ uống, món làm tại quán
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

/** Loại hình của một món: món đặt riêng → nhóm món đặt riêng → loại hình chính của hộ → mặc định. `cd` = { quan, nhom: { ma: nghe }, mon: { id: nghe } }.
 *  `nghe` = danh sách loại hình của luật năm đó: mã không còn trong luật thì bỏ qua (rơi về nấc sau). */
function ngheCuaMon(mon, nhom, cd = {}, nghe = LUAT_GOC.nghe) {
  const dung = (x) => (nghe.some((n) => n.ma === x) ? x : null);
  return (mon !== CHUNG && (dung(cd.mon?.[mon]) || dung(cd.nhom?.[nhom]))) || dung(cd.quan) || dung(NGHE_MAC_DINH) || nghe[0].ma;
}

/** Luật của năm: dòng có tu_nam lớn nhất ≤ nam; năm trước luật đầu tiên → luật đầu tiên. `ds` xếp sao cũng được. */
const luatCua = (ds, nam) => [...ds].sort((a, b) => b.tu_nam - a.tu_nam).find((l) => l.tu_nam <= nam) || [...ds].sort((a, b) => a.tu_nam - b.tu_nam)[0];

/** Các số gõ vào eTax: khoản [{ san, mon, tien }] → [{ san, nghe, tien }], tại chỗ trước, tiền lớn trước; bỏ dòng 0. Σ = Σ khoản. */
function bangEtax(khoan, nhomCua, cd, luat = LUAT_GOC) {
  const theo = new Map();
  for (const x of khoan) {
    const nghe = ngheCuaMon(x.mon, nhomCua.get(x.mon), cd, luat.nghe), k = `${x.san}|${nghe}`;
    const d = theo.get(k) || { san: x.san, nghe, tien: 0 };
    d.tien += x.tien;
    theo.set(k, d);
  }
  return [...theo.values()].filter((d) => d.tien !== 0).sort((a, b) => a.san - b.san || b.tien - a.tien || (a.nghe < b.nghe ? -1 : 1));
}

/** Hạn nộp tờ khai doanh thu năm: 31/01 năm sau, rơi vào thứ Bảy / Chủ nhật thì ngày làm việc kế tiếp (nghỉ Tết máy không biết — màn nhắc sớm). */
function hanNop(nam) {
  const d = new Date(Date.UTC(nam + 1, 0, 31));
  while ([0, 6].includes(d.getUTCDay())) d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}

/** Cộng nhiều danh sách phần [[san, mon, tien]] (nhân `dau`) → danh sách mới đã gộp, bỏ dòng 0, xếp cố định. */
function gopPhan(...ds) {
  const theo = new Map();
  for (const [phan, dau] of ds) for (const [san, mon, tien] of phan) { const k = `${san}|${mon}`; theo.set(k, (theo.get(k) || 0) + dau * tien); }
  return [...theo].filter(([, t]) => t !== 0).map(([k, t]) => [...k.split('|').map(Number), t]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
}
const tongPhan = (phan) => phan.reduce((t, x) => t + x[2], 0);

/**
 * Sổ đã chốt không sửa: đơn cũ bị huỷ / xoá / sửa SAU khi chốt → phần chênh của tháng đó. `song(thang)` = phần đang tính được lúc này; `so` = các sổ đã chốt
 * [{ thang, noi_dung: { phan, dieu_chinh } }]. Đã ghi cho tháng k = phần của sổ k + mọi điều chỉnh cho k ở các sổ sau. → [{ thang, tien, phan }] còn chênh.
 * Nhờ vậy Σ mọi sổ (kể cả điều chỉnh) = Σ doanh thu đang tính, từng đồng, dù sửa bao nhiêu lần.
 */
function chenhSauChot(so, song) {
  return so.map((k) => {
    const daGhi = [[k.noi_dung.phan, -1], ...so.flatMap((s) => s.noi_dung.dieu_chinh.filter((d) => d.thang === k.thang).map((d) => [d.phan, -1]))];
    const phan = gopPhan([song(k.thang), 1], ...daGhi);
    return { thang: k.thang, tien: tongPhan(phan), phan };
  }).filter((d) => d.phan.length);
}

/** Mã đối chiếu của sổ: băm hộ (số thứ tự), tháng, từng ngày, từng dòng điều chỉnh, tổng. Sửa một đồng là ra mã khác.
 *  Tên / MST / địa chỉ KHÔNG vào mã: chủ quán điền MST sau khi máy đã chốt sổ thì tờ sổ có MST mà mã vẫn khớp. */
function maDoiChieu({ ho, thang, tong, noi_dung: n }) {
  const chu = JSON.stringify([ho, thang, tong, n.ngay, n.dieu_chinh.filter((d) => d.tien !== 0).map((d) => [d.thang, d.tien])]);
  return crypto.createHash('sha256').update(chu).digest('hex').slice(0, 8).toUpperCase().replace(/(.{4})/, '$1-');
}

module.exports = { LUAT_GOC, NGHE_MAC_DINH, CHUNG, chiaNguyen, phanDon, phanHoan, ngheCuaMon, luatCua, hanNop, bangEtax, gopPhan, tongPhan, chenhSauChot, maDoiChieu };
