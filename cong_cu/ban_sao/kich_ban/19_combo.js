/** COMBO-1b — chủ quán tạo combo trên Cài đặt › Chương trình (form, ảnh, bật) → quầy bán bằng tiền mặt (mã % đang gõ bị tự gỡ, có báo) → bán bằng QR cho
 *  khách hạng Vàng (đổi món, cộng giảm hạng) → làm lại MỘT món trong combo → huỷ đơn. Số trên khung chọn, giỏ, bill, máy chủ, báo cáo ngày so với số
 *  TÍNH TAY dưới đây (trọng tài khop chưa biết combo); cuối cùng Đối soát ngày không thêm dòng đỏ nào.
 *
 *  Món mẫu (khop/dung.js): A 38.250 (cỡ L 49.500) · C 29.500 · B 45.000 · T1 5.000. Combo "Bữa sáng bản sao" 60.000 = Trà (A; đổi A cỡ L +5.000)
 *  + Bánh (C; đổi B +10.000), cộng giảm hạng Vàng 5 %. Gốc 38.250 + 29.500 = 67.750. Chia: A 33.875 (gồm 1đ dư) + C 26.125.
 *  X1 tiền mặt: 60.000 + T1 5.000 = 65.000. X2 QR, Vàng, đổi C → B: 60.000 + 10.000 = 70.000 − 5 % = 66.500 (A 32.181 + B 34.319); điểm 6. */
const { docSo, soKhac } = require('../quay.js');

const TEN = 'Bữa sáng bản sao';
const GIA = { combo: 60000, goc: 67750 };
const ANH_1x1 = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
const NHAN = { goc: 'Giá gốc bộ mặc định', gia: 'Giá combo', tong: 'Tổng', chia: 'Tiền từng món máy chủ ghi', dong_combo: 'Dòng combo', bc_tong: 'Báo cáo ngày đổi', diem: 'Điểm đổi', do_them: 'Dòng đỏ Đối soát thêm' };

/** Tạo combo trên form Cài đặt › Chương trình rồi thêm ảnh, bật. Trả id. (Bộ chụp ảnh viec/COMBO-1b/chup_anh.js gọi chung.) */
async function dienForm(t) {
  const { trang } = t;
  const ten = (k) => new RegExp('^' + t.ten(k).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '.* · ');
  const chon = async (nhan, k, co) => {
    const o = trang.getByLabel(nhan, { exact: true });
    const gt = await o.locator('option').filter({ hasText: ten(k) }).evaluateAll((ds, c) => ds.map((x) => x.value).find((v) => v.endsWith('|' + c)), co || '');
    await o.selectOption(gt);
  };
  await trang.getByRole('button', { name: 'Thêm chương trình' }).click();
  await trang.getByRole('group', { name: 'Kiểu chương trình' }).getByRole('button', { name: 'Combo', exact: true }).click();
  await trang.getByLabel('Tên', { exact: true }).fill(TEN);
  await trang.getByLabel('Mô tả ngắn (hiện trên App)').fill('Trà và bánh buổi sáng');
  const o1 = trang.locator('[data-o-combo="0"]'), o2 = trang.locator('[data-o-combo="1"]');
  if (!(await o2.count())) await trang.getByRole('button', { name: 'Thêm ô' }).click();
  await o1.getByLabel('Tên ô').fill('Trà');
  await o2.getByLabel('Tên ô').fill('Bánh');
  await chon('Món mặc định của ô Trà', 'A');
  await chon('Thêm món được đổi vào ô Trà', 'A', 'lon');
  await o1.getByLabel(/^Tiền chênh/).fill('5000');
  await chon('Món mặc định của ô Bánh', 'C');
  await chon('Thêm món được đổi vào ô Bánh', 'B');
  await o2.getByLabel(/^Tiền chênh/).fill('10000');
  await trang.getByLabel('Giá combo (đồng)').fill(String(GIA.combo));
  await trang.getByLabel('Thêm món mua kèm').selectOption(String(t.K.mon.B.id));
  await trang.getByLabel('Cộng giảm hạng thẻ').check();
  await trang.getByLabel(/^% giảm hạng Vàng trong combo/).last().fill('5');
  await trang.getByLabel('Cho tích điểm').check();
  await trang.getByLabel('Cho dùng mã / voucher tiền (cả đơn)').check();
  await trang.getByLabel('Không thời hạn').check();
}
async function luuVaBat(t) {
  const { trang } = t;
  await trang.locator('button.btn-primary', { hasText: /^\s*Lưu\s*$/ }).first().click();
  await t.baoXanh(`Đã lưu chương trình ${TEN}`);
  await trang.getByLabel(`Đổi ảnh ${TEN}`).locator('input[type="file"]').setInputFiles({ name: 'combo.png', mimeType: 'image/png', buffer: t.anhCombo || ANH_1x1 });
  await t.baoXanh(`Đã đổi ảnh ${TEN}`);
  await trang.locator('div', { has: trang.getByLabel(`Đổi ảnh ${TEN}`) }).last().locator('xpath=ancestor-or-self::div[.//button[@title="Bật"]][1]').getByTitle('Bật').click();
  await t.baoXanh(`Đã bật chương trình ${TEN}`);
  return t.so("SELECT id FROM pos_chuong_trinh WHERE ten = ? AND kieu = 'combo'", [TEN]);
}
/** Nhóm Combo → chạm combo → khung chọn mở. */
async function moKhung(t) {
  await t.trang.locator('button.bh-tab', { hasText: 'Combo' }).click();
  await t.trang.locator('.bh-mon-bao', { hasText: TEN }).locator('button.bh-mon').click();
  const khung = t.trang.locator('.bh-khung-combo');
  await khung.waitFor();
  return khung;
}

module.exports = {
  ten: 'Combo — tạo trên Cài đặt, bán tiền mặt + QR, tự gỡ mã %, làm lại một món, huỷ',
  DON: [], TEN, dienForm, luuVaBat, moKhung,
  async chay(t) {
    const { trang } = t;
    const doiSoat = async () => {
      const r = await t.ctx.goi('chu', 'GET', '/reports/doi-soat?kieu=ngay');
      return { do: r.so_luong?.do ?? (r.do || []).length, co: r.status === 200 };
    };
    const chiaCua = async (id) => (await t.q('SELECT quantity, unit_price, tier_unit_price, combo_so FROM pos_order_items WHERE order_id = ? ORDER BY id', [id]))
      .map((x) => `${x.tier_unit_price || x.unit_price}${x.combo_so == null ? '' : '#' + x.combo_so}`).join(' + ');
    /** Dòng combo + tổng trên tờ hoá đơn đang xem ở màn kết thúc: "1 x Bữa sáng bản sao" … tiền. */
    const billMan = async () => {
      await t.thay(`1 x ${TEN}`);
      const to = await trang.locator('.bh').getByText(`1 x ${TEN}`).first().evaluate((el) => { let x = el; while (x && !/Cảm ơn|TỔNG|THANH TOÁN/i.test(x.innerText || '')) x = x.parentElement; return x ? x.innerText : ''; });
      return to.replace(/\s+/g, ' ');
    };
    const ds0 = await doiSoat();

    await t.buoc('chủ quán → Cài đặt › Chương trình → Thêm → Kiểu Combo: 2 ô, món đổi + chênh, giá 60.000, mua kèm, 3 công tắc', async () => {
      await t.dangNhap('owner');
      await trang.locator('.bh-mon-bao', { hasText: t.ten('A') }).first().waitFor();
      await trang.waitForTimeout(500);
      t.bang(0, await trang.locator('button.bh-tab', { hasText: 'Combo' }).count(), 'nhóm Combo khi quán chưa có combo');
      await trang.goto(t.goc + '/settings?the=chuongTrinh');
      await dienForm(t);
      const chu = (await trang.getByRole('status').filter({ hasText: 'Bộ mặc định' }).innerText()).replace(/\s+/g, ' ');
      const m = /gốc ([\d.]+)đ → combo ([\d.]+)đ/.exec(chu) || [];
      t.dung(m[1], 'form chưa hiện "gốc … → combo …": ' + chu);
      await trang.getByRole('button', { name: 'Giảm %', exact: true }).click();
      await trang.getByLabel('Giảm bao nhiêu %').fill('10');
      await trang.getByRole('button', { name: 'Giảm số tiền', exact: true }).click();
      t.bang('', await trang.getByLabel('Giảm bao nhiêu đồng').inputValue(), 'đổi cách giảm → ô số trống (10 % không thành 10 đồng)');
      await trang.getByRole('button', { name: 'Giá combo cố định', exact: true }).click();
      t.bang(GIA.goc, t.soTien(m[1]), 'giá gốc trên form'); t.bang(GIA.combo, t.soTien(m[2]), 'giá combo trên form');
    });
    let id;
    await t.buoc('Lưu → chọn ảnh → Bật → máy chủ có combo đang bán', async () => {
      id = await luuVaBat(t);
      const c = ((await t.ctx.goi('chu', 'GET', '/chuong-trinh/dang-chay')).combo || []).find((x) => Number(x.id) === id);
      t.dung(c, 'máy chủ không trả combo vừa bật');
      t.bang(GIA.combo, c.gia, 'giá combo máy chủ giữ'); t.bang(GIA.goc, c.gia_le, 'giá lẻ bộ mặc định');
    });

    // ── X1: mã % đang gõ → thêm combo → tự gỡ; tiền mặt 65.000 ──
    const ma = await t.K.ma({ loai: 'percent', gia_tri: 10 });
    await t.buoc(`X1: Bán hàng → một ly, gõ mã ${ma} (−10 %) → số giảm hiện trên giỏ`, async () => {
      await trang.goto(t.goc + '/');
      await trang.getByPlaceholder('Tìm khách: SĐT hoặc tên').waitFor();
      await t.themDong({ mon: 'C', sl: 1 });
      await t.moGio();
      await trang.getByPlaceholder('Mã khuyến mãi (nếu có)').fill(ma);
      await trang.getByPlaceholder('Mã khuyến mãi (nếu có)').press('Enter');
      await t.choSo(t.dongTien(`Ưu đãi ${ma}`), -2950, 'giảm 10 % của 29.500');
    });
    await t.buoc('X1: thêm combo (topping vào ly trà) → giỏ TỰ GỠ mã và báo rõ mã nào, vì sao; tổng không còn giảm', async () => {
      const khung = await moKhung(t);
      await khung.locator('.bh-o-combo').first().getByRole('button', { name: t.ten('T1'), exact: true }).click();
      await khung.getByRole('status').filter({ hasText: 'Combo 60.000đ + topping 5.000đ → 65.000đ' }).waitFor();
      await khung.getByPlaceholder('Ghi chú cho combo').fill('ít đá');
      await khung.getByRole('button', { name: /^Thêm vào giỏ/ }).click();
      await trang.locator('.bh-loi', { hasText: `Đã gỡ ${ma}: Đơn có combo chỉ dùng được voucher giảm tiền cho cả đơn` }).first().waitFor();
      await t.choSo(t.dongTien(/^Phải trả/), 94500, 'phải trả 29.500 + 65.000');
      t.bang('', await trang.getByPlaceholder('Mã khuyến mãi (nếu có)').inputValue(), 'ô mã sau khi gỡ');
      t.bang(0, await t.so('SELECT used_count FROM pos_discount_codes WHERE code = ?', [ma]), 'lượt mã đã dùng');
    }, { choDo: true });
    const bc0 = await t.doc.chup(null);
    let don1, neo = await t.idCuoi();
    await t.buoc('X1: bỏ ly lẻ, thu tiền mặt đúng 65.000 → bill MỘT dòng combo, món bên trong thụt vào', async () => {
      await trang.locator('.bh-dong', { hasText: t.ten('C') }).filter({ hasNotText: TEN }).first().click();
      await trang.getByRole('button', { name: 'Xoá khỏi giỏ' }).click();
      await t.choSo(t.dongTien(/^Phải trả/), 65000, 'phải trả sau khi bỏ ly lẻ');
      await trang.getByRole('button', { name: 'Tiền mặt', exact: true }).click();
      await trang.locator('.bh-to button', { hasText: 'Đúng tiền' }).click();
      await trang.getByRole('button', { name: 'Đã nhận tiền' }).click();
      await t.thay(/Đã thanh toán · đơn #/);
      don1 = await t.donSau(neo);
      t.bang('ít đá', (await t.q('SELECT notes FROM pos_order_items WHERE order_id = ? AND combo_so = 1 ORDER BY id', [don1.id]))[0].notes, 'ghi chú combo máy chủ giữ');
      const bill = await billMan();
      t.dung(new RegExp(`1 x ${TEN} ?60\\.000đ`).test(bill), 'bill không có dòng combo 60.000đ: ' + bill.slice(0, 400));
      t.dung(bill.includes('· ' + t.ten('C')) && /\+ .* ?5\.000đ/.test(bill), 'bill thiếu món bên trong / topping: ' + bill.slice(0, 400));
    });
    const bc1 = await t.doc.chup(null);
    t.ghiSo(soKhac('X1 combo tiền mặt', { 'đơn đã ghi': { tong: Number(don1.total), chia: await chiaCua(don1.id) }, 'báo cáo ngày': { bc_tong: bc1.bc.tong - bc0.bc.tong },
      'sổ combo': { dong_combo: await t.so('SELECT COUNT(*) FROM pos_don_combo WHERE order_id = ? AND gia = 60000 AND so_luong = 1', [don1.id]) } },
    { tong: 65000, chia: '33875#1 + 5000#1 + 26125#1', bc_tong: 65000, dong_combo: 1 }, NHAN));
    await t.buoc('X1: In hoá đơn → máy chủ ghi lần in; xem lại thấy "IN LẠI · LẦN 2"', async () => {
      await trang.getByRole('button', { name: /^In hoá đơn/ }).click();
      await t.choIn(don1.id, 1);
      await t.thay('IN LẠI · LẦN 2');
      await trang.getByRole('button', { name: 'Đơn mới' }).click();
      await trang.getByPlaceholder('Tìm khách: SĐT hoặc tên').waitFor();
    });

    // ── X2: khách Vàng, đổi bánh, QR 66.500 ──
    const kh = await t.K.khach({ hang: 'vang' });
    const tr2 = await t.doc.chup(kh);
    let don2;
    neo = await t.idCuoi();
    const neoPhien = await t.so('SELECT COALESCE(MAX(id), 0) FROM pos_phien_thanh_toan');
    await t.buoc('X2: khách hạng Vàng → combo đổi bánh (+10.000đ) → dòng nền xanh, giỏ, tổng cùng 66.500', async () => {
      await t.chonKhach(kh.sdt);
      const khung = await moKhung(t);
      await khung.locator('.bh-o-combo').nth(1).locator('button', { hasText: t.ten('B') }).click();
      await khung.getByRole('status').filter({ hasText: 'Combo 60.000đ + chênh 10.000đ − hạng Vàng 5% → 66.500đ' }).waitFor();
      await khung.getByRole('button', { name: /^Thêm vào giỏ/ }).click();
      await t.choSo(t.dongTien(/^Phải trả/), 66500, 'phải trả');
      t.bang(66500, await docSo(t, trang.locator('.bh-dong-combo .bh-dong-tien b')), 'tiền dòng combo trong giỏ');
      t.dung((await trang.locator('.bh-dong-combo').innerText()).includes(`${t.ten('B')} (+10.000đ)`), 'dòng giỏ chưa ghi món đổi + chênh');
    });
    await t.buoc('X2: mở lại dòng combo từ giỏ: vẫn đúng lựa chọn → Lưu, giỏ không đổi', async () => {
      await trang.locator('.bh-dong-combo').click();
      const khung = trang.locator('.bh-khung-combo');
      await khung.locator('.bh-o-combo').nth(1).locator('button[aria-pressed="true"]', { hasText: t.ten('B') }).waitFor();
      await khung.getByRole('button', { name: /^Lưu/ }).click();
      t.bang(1, await trang.locator('.bh-dong-combo').count(), 'số dòng combo');
      await t.choSo(t.dongTien(/^Phải trả/), 66500, 'phải trả sau khi lưu lại');
    });
    await t.buoc('X2: Chuyển khoản → ngân hàng giả báo tiền về → đơn ghi, bill dòng combo 66.500', async () => {
      await trang.getByRole('button', { name: 'Chuyển khoản', exact: true }).click();
      await trang.getByRole('button', { name: /^Hiện mã QR · 66\.500đ/ }).click();
      let ph = null;
      for (let i = 0; i < 50 && !ph; i++) { ph = await t.m.db.queryOne('SELECT * FROM pos_phien_thanh_toan WHERE id > ? ORDER BY id DESC LIMIT 1', [neoPhien]); if (!ph) await trang.waitForTimeout(200); }
      t.dung(ph, 'máy chủ chưa có phiên QR');
      await t.m.nganHang.tienVe(t.m.gocGoc, ph);
      await t.thay(/Đã thanh toán · đơn #/);
      don2 = await t.donSau(neo);
      const bill = await billMan();
      t.dung(new RegExp(`1 x ${TEN} .*66\\.500đ`).test(bill) && bill.includes('(+10.000đ)'), 'bill X2: ' + bill.slice(0, 400));
    });
    const s2 = await t.doc.chup(kh);
    t.ghiSo(soKhac('X2 combo QR hạng Vàng', { 'đơn đã ghi': { tong: Number(don2.total), chia: await chiaCua(don2.id) }, 'báo cáo ngày': { bc_tong: s2.bc.tong - tr2.bc.tong },
      'sổ điểm': { diem: s2.diem - tr2.diem } }, { tong: 66500, chia: '32181#1 + 34319#1', bc_tong: 66500, diem: 6 }, NHAN));

    // ── làm lại một món của X1, huỷ X2 ──
    const moDon = async (d) => {
      await trang.goto(t.goc + '/orders');
      await trang.locator('#tim-don').fill(d.code);
      await t.thay(`${TEN} (`);
      await trang.getByTitle('Xem chi tiết').first().click();
      await trang.locator('div[style*="position: fixed"]').filter({ hasText: 'Tổng cộng:' }).getByText(d.code).first().waitFor();
    };
    await t.buoc('X1: 📦 Đơn (danh sách ghi tên combo + món bên trong) → ↻ Làm lại → món có nhãn "trong combo" → làm lại một món, tiền không đổi', async () => {
      await moDon(don1);
      await trang.getByRole('button', { name: '↻ Làm lại' }).click();
      const dong = trang.locator('label').filter({ hasText: 'trong combo' });
      await dong.first().waitFor();
      t.bang(2, await dong.count(), 'số món có nhãn "trong combo"');
      await dong.filter({ hasText: t.ten('A') }).locator('input[type="checkbox"]').check();
      await trang.getByRole('button', { name: 'Pha nhầm', exact: true }).click();
      await trang.getByRole('button', { name: '🖨 In phiếu làm lại' }).click();
      for (let i = 0; i < 50 && !(await t.so('SELECT COUNT(*) FROM kho_lam_lai WHERE don_hang_id = ?', [don1.id])); i++) await trang.waitForTimeout(200);
      t.bang(1, await t.so('SELECT COALESCE(SUM(so_ly), 0) FROM kho_lam_lai_dong WHERE lam_lai_id IN (SELECT id FROM kho_lam_lai WHERE don_hang_id = ?)', [don1.id]), 'số ly làm lại');
    });
    await t.buoc('Báo cáo: món bán trong combo ghi nhỏ "gồm x ly bán trong combo, tính theo phần chia"', async () => {
      await trang.goto(t.goc + '/hom-nay');
      await trang.getByText(/gồm \d+ ly bán trong combo, tính theo phần chia/).first().waitFor();
    });
    const tr3 = await t.doc.chup(kh);
    await t.buoc('X2: Huỷ đơn → tiền về tài khoản khách, báo cáo ngày bỏ cả combo', async () => {
      await moDon(don2);
      await trang.getByRole('button', { name: 'Huỷ đơn' }).first().click();
      await trang.getByRole('button', { name: 'Khách đổi ý' }).click();
      await trang.getByRole('button', { name: 'Huỷ đơn', exact: true }).last().click();
      for (let i = 0; i < 50 && (await t.m.db.queryOne('SELECT status FROM pos_orders WHERE id = ?', [don2.id])).status !== 'cancelled'; i++) await trang.waitForTimeout(200);
      t.bang('cancelled', (await t.m.db.queryOne('SELECT status FROM pos_orders WHERE id = ?', [don2.id])).status, 'trạng thái đơn');
    });
    const s3 = await t.doc.chup(kh), ds1 = await doiSoat();
    t.ghiSo(soKhac('X2 huỷ + X1 làm lại', { 'báo cáo ngày': { bc_tong: s3.bc.tong - tr3.bc.tong }, 'sổ điểm': { diem: s3.diem - tr3.diem }, 'sổ ví': { tong: s3.vi - tr3.vi },
      'Đối soát ngày': { do_them: ds0.co && ds1.co ? ds1.do - ds0.do : 'không đọc được' } }, { bc_tong: -66500, diem: -6, tong: 66500, do_them: 0 }, NHAN));

    // ── mua kèm · hết hàng · tắt combo (không ghi đơn nào) ──
    await t.buoc('Mua kèm: bấm trong khung chọn → món LẺ giá thường vào giỏ, khung combo vẫn mở', async () => {
      await trang.goto(t.goc + '/');
      await trang.getByPlaceholder('Tìm khách: SĐT hoặc tên').waitFor();
      const khung = await moKhung(t);
      await khung.locator('button', { hasText: '＋ ' + t.ten('B') }).filter({ hasText: '45.000đ' }).click();
      await trang.locator('.bh-khung:not(.bh-khung-combo)').getByRole('button', { name: /^Thêm vào giỏ/ }).click();
      await khung.locator('button', { hasText: 'trong giỏ 1' }).waitFor();
      await khung.getByRole('button', { name: 'Đóng' }).click();
      t.bang(0, await trang.locator('.bh-dong-combo').count(), 'số dòng combo (chưa thêm combo)');
      await t.choSo(t.dongTien(/^Phải trả/), 45000, 'phải trả món mua kèm');
      await trang.getByRole('button', { name: 'Xoá hết' }).click();
    });
    await t.buoc('Món mặc định ngừng bán → ô combo mờ, "Hết hàng", không bấm được; chủ quán tắt combo → nhóm Combo biến mất', async () => {
      await t.m.db.run('UPDATE pos_products SET is_active = 0 WHERE id = ?', [t.K.mon.C.id]);
      await trang.goto(t.goc + '/');
      await trang.locator('button.bh-tab', { hasText: 'Combo' }).click();
      const o = trang.locator('.bh-mon-bao', { hasText: TEN });
      await o.getByText('Hết hàng').waitFor();
      t.bang(true, await o.locator('button.bh-mon').isDisabled(), 'ô combo khoá');
      await t.m.db.run('UPDATE pos_products SET is_active = 1 WHERE id = ?', [t.K.mon.C.id]);
      t.bang(200, (await t.ctx.goi('chu', 'PUT', `/chuong-trinh/${id}`, { dang_bat: false })).status, 'tắt combo');
      await trang.goto(t.goc + '/');
      await trang.locator('.bh-mon-bao', { hasText: t.ten('A') }).first().waitFor();
      await trang.waitForTimeout(500);
      t.bang(0, await trang.locator('button.bh-tab', { hasText: 'Combo' }).count(), 'nhóm Combo sau khi tắt');
    });
  },
};
