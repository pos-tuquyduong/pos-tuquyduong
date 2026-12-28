/**
 * THUE-MAU-1 — một sổ tháng → tờ S1a-HKD: các dòng trên tờ (màn, PDF, Excel dùng CHUNG `dongTo`), tệp PDF một trang A4, tệp Excel. Không tính tiền ở đây:
 * mọi số lấy từ sổ (soThue.motSo). pdfkit nạp lúc cần: thư viện hỏng thì chỉ nút Lưu PDF hỏng, quầy vẫn chạy.
 */
const path = require('path');

const MAU_SO = 'Mẫu số S1a-HKD';
const KEM_THEO = '(Kèm theo Thông tư số 152/2025/TT-BTC ngày 31 tháng 12 năm 2025 của Bộ trưởng Bộ Tài chính)';
const TEN_SO = 'SỔ DOANH THU BÁN HÀNG HÓA, DỊCH VỤ';
const tien = (n) => `${n < 0 ? '-' : ''}${String(Math.abs(n)).replace(/\B(?=(\d{3})+$)/g, '.')}`;
const ngayVN = (iso) => iso.slice(0, 10).split('-').reverse().join('/');
const thangVN = (t) => `${t.slice(5)}/${t.slice(0, 4)}`;

/** Diễn giải một ngày [ngày, số đơn, tiền, trong đó sàn, hoàn]. */
function dienGiai([, don, so, san, hoan]) {
  if (!don && hoan && so === -hoan) return `Hoàn tiền cho khách ${tien(hoan)}`;
  return `${don ? `Bán hàng trong ngày, ${don} đơn` : 'Doanh thu gói trả trước'}${san ? ` (trên sàn ${tien(san)})` : ''}${hoan ? `, đã trừ hoàn ${tien(hoan)}` : ''}`;
}
/** Các dòng của tờ: [{ ngay: 'dd/mm/yyyy' | '', dien_giai, tien }]. Σ tien = tổng của sổ. */
const dongTo = (so) => [...so.ngay.map((d) => ({ ngay: ngayVN(d[0]), dien_giai: dienGiai(d), tien: d[2] })),
  ...so.dieu_chinh.map((d) => ({ ngay: '', dien_giai: `Điều chỉnh tháng ${thangVN(d.thang)} (đơn đổi sau khi chốt sổ)`, tien: d.tien }))];
/** Dòng chân tờ. */
const chanTo = (so) => (so.trang_thai === 'chot' ? `Sổ chốt ${ngayVN(so.chot_luc)} · Mã đối chiếu ${so.ma} · Trang 1/1` : 'BẢN TẠM, CHƯA CHỐT SỔ · Trang 1/1');
/** Tên tệp: SoDoanhThu_TuQuyDuong_2026-10 (bản tạm: …_TAM). */
function tenTep(so) {
  const ho = String(so.ho.ten || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').replace(/^\s*ho kinh doanh\s+/i, '')
    .toLowerCase().split(/[^a-z0-9]+/).filter(Boolean).map((w) => w[0].toUpperCase() + w.slice(1)).join('');
  return `SoDoanhThu_${ho || 'HoKinhDoanh'}_${so.thang}${so.trang_thai === 'chot' ? '' : '_TAM'}`;
}

function tepExcel(so) {
  const XLSX = require('xlsx'), ds = dongTo(so);
  const ws = XLSX.utils.aoa_to_sheet([[TEN_SO], [`Hộ, cá nhân kinh doanh: ${so.ho.ten}`], [`Địa chỉ: ${so.ho.dia_chi}`], [`Mã số thuế: ${so.ho.ma_so_thue}`], [`Kỳ kê khai: Tháng ${thangVN(so.thang)}`], [],
    ['Ngày tháng', 'Diễn giải', 'Số tiền'], ...ds.map((d) => [d.ngay, d.dien_giai, d.tien]), ['', 'Tổng cộng', so.tong], [], [chanTo(so)]]);
  ws['!cols'] = [{ wch: 13 }, { wch: 60 }, { wch: 18 }];
  for (let i = 7; i <= 7 + ds.length; i++) ws[`C${i + 1}`].z = '#,##0';
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'S1a-HKD');
  return { buffer: XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' }), ten: `${tenTep(so)}.xlsx` };
}

const mm = (x) => (x * 72) / 25.4;
const LE = 20, RONG = 175, DAU_BANG = 57, DAY_BANG = 241, HANG = 5.45, DAY_DAU = 34;   // mm: lề trái, bề rộng chữ, khung bảng, đáy phần đầu tờ (tên sổ ở 35); dưới DAY_BANG là chỗ ký + chân tờ

/** Tờ S1a-HKD → Promise({ buffer, ten }). Luôn MỘT trang A4: tháng 31 ngày vừa khung; thêm dòng điều chỉnh thì hàng thấp lại cho vừa. */
function tepPdf(so) {
  const PDF = require('pdfkit');
  return new Promise((xong, hong) => {
    const d = new PDF({ size: 'A4', margin: 0, info: { Title: `Sổ doanh thu S1a-HKD tháng ${thangVN(so.thang)}`, Author: so.ho.ten } }), manh = [];
    d.on('data', (x) => manh.push(x)); d.on('error', hong); d.on('end', () => xong({ buffer: Buffer.concat(manh), ten: `${tenTep(so)}.pdf` }));
    for (const [t, f] of [['t', 'Regular'], ['b', 'Bold'], ['i', 'Italic']]) d.registerFont(t, path.join(__dirname, 'phong_chu', `LiberationSerif-${f}.ttf`));
    const X0 = mm(LE), W = mm(RONG);
    /** Chữ trong ô rộng w: dài quá thì nhỏ dần cho vừa (tối thiểu 6 pt), không tràn sang ô bên. */
    const motDong = (s, x, y, w, { f = 't', c = 10.5, a = 'left' } = {}) => {
      let co = c;
      while (co > 6 && d.font(f).fontSize(co).widthOfString(String(s)) > w) co -= 0.25;
      const dai = d.font(f).fontSize(co).widthOfString(String(s));
      d.text(String(s), a === 'left' ? x : a === 'right' ? x + w - dai : x + (w - dai) / 2, y + (c - co) / 2, { lineBreak: false });
    };
    const nhieuDong = (s, x, y, w, { f = 't', c = 10.5, a = 'left' } = {}) => { d.font(f).fontSize(c).text(String(s), x, y, { width: w, align: a }); return d.y; };
    // đầu tờ: bên trái hộ, bên phải mẫu số
    let y = mm(13);
    const dau = [['HỘ, CÁ NHÂN KINH DOANH: ', so.ho.ten], ['Địa chỉ: ', so.ho.dia_chi], ['Mã số thuế: ', so.ho.ma_so_thue]].map(([nhan, v]) => [nhan, String(v || '..............................')]);
    let cDau = 10;   // tên + địa chỉ dài: cả ba dòng nhỏ dần cho hết trên tên sổ (đo bằng chữ đậm = rộng nhất)
    const caoDau = () => { d.font('b').fontSize(cDau); return dau.reduce((t, [nhan, v]) => t + d.heightOfString(nhan + v, { width: mm(106) }) + 1, 0); };
    while (cDau > 6 && y + caoDau() > mm(DAY_DAU)) cDau -= 0.5;
    for (const [nhan, v] of dau) { d.font('b').fontSize(cDau).text(nhan, X0, y, { continued: true, width: mm(106) }).font('t').text(v); y = d.y + 1; }
    nhieuDong(MAU_SO, X0 + mm(112), mm(13), mm(63), { f: 'b', c: 10, a: 'center' });
    nhieuDong(KEM_THEO, X0 + mm(112), mm(17.5), mm(63), { f: 'i', c: 8.5, a: 'center' });
    motDong(TEN_SO, X0, mm(35), W, { f: 'b', c: 14, a: 'center' });
    motDong(`Địa điểm kinh doanh: ${so.ho.dia_chi || '..............................'}`, X0, mm(42), W, { a: 'center' });
    motDong(`Kỳ kê khai: Tháng ${thangVN(so.thang)}`, X0, mm(47), W, { a: 'center' });
    motDong('Đơn vị tính: đồng', X0, mm(52), W, { f: 'i', c: 10, a: 'right' });
    // bảng
    const ds = dongTo(so), cao = Math.min(HANG, (DAY_BANG - DAU_BANG) / (ds.length + 3)), co = Math.min(10.5, mm(cao) / 1.3);
    const cot = [X0, X0 + mm(28), X0 + mm(137), X0 + W], ke = (x1, y1, x2, y2) => d.moveTo(x1, y1).lineTo(x2, y2).lineWidth(0.4).stroke();
    const y0 = mm(DAU_BANG);
    y = y0; ke(X0, y, X0 + W, y);
    const hang = (o, f = 't', a = ['center', 'left', 'right']) => {
      o.forEach((s, i) => { if (s !== '') motDong(s, cot[i] + 4, y + (mm(cao) - co * 1.12) / 2, cot[i + 1] - cot[i] - 8, { f, c: co, a: a[i] }); });
      y += mm(cao); ke(X0, y, X0 + W, y);
    };
    const giua = ['center', 'center', 'center'];
    hang(['Ngày tháng', 'Diễn giải', 'Số tiền'], 'b', giua); hang(['A', 'B', '1'], 'i', giua);
    for (const x of ds) hang([x.ngay, x.dien_giai, tien(x.tien)]);
    hang(['', 'Tổng cộng', tien(so.tong)], 'b');
    for (const x of cot) ke(x, y0, x, y);
    // chỗ ký + chân tờ
    const xk = X0 + mm(95), wk = mm(80); y += mm(3);
    motDong('Ngày ..... tháng ..... năm .........', xk, y, wk, { f: 'i', a: 'center' });
    motDong('NGƯỜI ĐẠI DIỆN HỘ KINH DOANH/', xk, y + mm(5), wk, { f: 'b', a: 'center' });
    motDong('CÁ NHÂN KINH DOANH', xk, y + mm(9.5), wk, { f: 'b', a: 'center' });
    motDong('(Ký, ghi rõ họ tên, đóng dấu (nếu có))', xk, y + mm(14.5), wk, { f: 'i', c: 10, a: 'center' });
    motDong(chanTo(so), X0, mm(288), W, { c: 8.5 });
    d.end();
  });
}

module.exports = { MAU_SO, KEM_THEO, TEN_SO, dongTo, chanTo, tenTep, tepExcel, tepPdf };
