/** Khách: chủ quán tạo khách, nạp ví ở quầy (gói nạp), khách đặt PIN + trả bằng tài khoản, đổi quà lấy voucher, dùng voucher khi bán. */
const SDT = '0911222333';
const TEN = 'Khách tự thử';

module.exports = {
  async chay(t) {
    const { trang } = t;
    await t.buoc('chuẩn bị: gói nạp "Nạp 100k tu thu" (vào ví 110.000đ) + quà "Giảm 10k tu thu" 2 điểm', async () => {
      const g = await t.api('chu', 'POST', '/goi-nap', { ten: 'Nạp 100k tu thu', khach_tra: 100000, vao_tk: 110000, pin: t.PIN_CHU });
      t.dung(g.status === 200, 'tạo gói nạp: HTTP ' + g.status + ' ' + (g.error || ''));
      const q = await t.api('chu', 'POST', '/rewards', { name: 'Giảm 10k tu thu', points_cost: 2, discount_type: 'fixed', discount_value: 10000, valid_days: 30 });
      t.dung(q.status === 200, 'tạo quà: HTTP ' + q.status + ' ' + (q.error || ''));
    });
    await t.buoc('chủ quán: Khách hàng → Thêm khách → Lưu → máy chủ có khách', async () => {
      await t.dangNhap('owner');
      await trang.goto(t.goc + '/customers');
      await trang.getByRole('button', { name: 'Thêm khách' }).click();
      await trang.getByPlaceholder('0901234567').fill(SDT);
      await trang.getByPlaceholder('Nguyễn Thị A').fill(TEN);
      await trang.getByRole('button', { name: 'Lưu khách hàng' }).click();
      await t.khongDo();
      await trang.getByText('Thêm khách hàng mới').waitFor({ state: 'hidden' });
      t.bang(1, await t.so('SELECT COUNT(*) FROM pos_customers WHERE phone = ? AND name = ?', [SDT, TEN]), 'số khách vừa tạo');
    });
    await t.buoc('Bán hàng: chọn khách → tab Nạp tiền → gói → Đúng tiền → ví máy chủ 110.000đ', async () => {
      await trang.goto(t.goc + '/');
      await t.chonKhach(SDT);
      await trang.getByRole('button', { name: 'Nạp tiền' }).click();
      await t.chamMon('Nạp 100k tu thu');
      await t.moGio();
      await t.thuTienMat('Đúng tiền');
      await t.thay(/Đã thanh toán · đơn #/);
      t.bang(110000, await t.vi(SDT), 'ví sau nạp');
      await trang.getByRole('button', { name: 'Đơn mới' }).click();
    });
    let don;
    await t.buoc('bán 1 ly Lục Tân Khí 20.000đ → Trừ tài khoản → khách đặt PIN 2 lần → trả đủ', async () => {
      const truoc = await t.so('SELECT COALESCE(MAX(id), 0) FROM pos_orders');   // neo: chỉ nhận đơn VỪA tạo
      await t.chonKhach(SDT);
      await t.thay('Tài khoản 110.000đ');
      await t.themMon('Lục Tân Khí');
      await t.moGio();
      await trang.getByRole('button', { name: 'Trừ tài khoản' }).click();
      await trang.getByRole('button', { name: 'Trả đủ bằng tài khoản' }).click();
      await t.bamPin('2468', 'Xác nhận');   // máy chủ trả CHUA_CO_PIN → màn chuyển sang đặt PIN
      await t.thay('Khách chưa có PIN — mời khách đặt PIN 4 số');
      await t.bamPin('2468', 'Tiếp');
      await t.bamPin('2468', 'Đặt PIN');
      await t.thay('Đã đặt PIN — nhập lại PIN để xác nhận');
      await t.bamPin('2468', 'Xác nhận');
      await t.thay(/Đã thanh toán · đơn #/);
      don = await t.db.queryOne('SELECT * FROM pos_orders WHERE id > ? ORDER BY id DESC LIMIT 1', [truoc]);
      t.dung(don, 'máy chủ không có đơn mới');
      t.bang(SDT, don.customer_phone, 'khách của đơn');
      t.bang(20000, Number(don.total), 'tổng đơn');
    });
    await t.buoc('màn kết thúc: "còn 90.000đ" khớp ví máy chủ; PIN đã lưu', async () => {
      const vi = await t.vi(SDT);
      t.bang(90000, vi, 'ví sau trừ');
      await t.thay(/Trừ tài khoản 20\.000đ · còn 90\.000đ/);
      t.dung(await t.so("SELECT COUNT(*) FROM pos_customers WHERE phone = ? AND COALESCE(pin_code, '') LIKE '$2%'", [SDT]) === 1, 'máy chủ chưa lưu PIN');
      await trang.getByRole('button', { name: 'Đơn mới' }).click();
    });
    let ma;
    await t.buoc('Khách hàng → mở khách → Đổi quà → Đổi → PIN khách → mã voucher hiện, máy chủ ghi mã', async () => {
      const diem = await t.so('SELECT COALESCE(SUM(points), 0) FROM pos_point_transactions WHERE customer_phone = ?', [SDT]);
      t.dung(diem >= 2, `khách chỉ có ${diem} điểm sau 2 đơn`);
      await trang.goto(t.goc + '/customers');
      await trang.getByLabel('Tìm khách').fill(SDT);
      await trang.locator('.kh-dong', { hasText: SDT }).click();
      await t.choSo(trang.locator('div:has(> div:text-is("Số dư")) > b'), await t.vi(SDT), 'số dư trên chi tiết khách = ví máy chủ');
      await trang.getByRole('button', { name: 'Thêm…' }).click();
      await trang.getByRole('button', { name: '🎫 Đổi quà' }).click();
      await t.thay('Giảm 10k tu thu');
      await trang.getByRole('button', { name: 'Đổi', exact: true }).click();
      await t.thay('Mời khách nhập PIN 4 số');   // DOI-DIEM-1 (#146): đổi quà ở quầy cần PIN khách
      await t.bamPin('2468', 'Xác nhận');
      await t.thay(/✅ Mã voucher: /);
      ma = (await trang.getByText(/✅ Mã voucher: /).innerText()).replace(/.*Mã voucher:\s*/, '').trim();
      t.bang(1, await t.so('SELECT COUNT(*) FROM pos_voucher_grants WHERE code = ? AND customer_phone = ?', [ma, SDT]), 'mã voucher ở máy chủ');
    });
    await t.buoc('Bán hàng: chọn khách → chạm chip voucher → giảm 10.000đ → tiền mặt → đơn ghi voucher', async () => {
      const truoc = await t.so('SELECT COALESCE(MAX(id), 0) FROM pos_orders');   // neo: chỉ nhận đơn VỪA tạo
      await trang.goto(t.goc + '/');
      await t.chonKhach(SDT);
      await t.themMon('Cam Tân Dưỡng');
      await t.moGio();
      await trang.locator('.bh-chip-voucher').first().click();
      await t.thay(`Voucher ${ma}`);
      await t.choSo(t.dongTien('Phải trả'), 20000, 'phải trả trên màn');
      await t.thuTienMat('Đúng tiền');
      await t.thay(/Đã thanh toán · đơn #/);
      const d = await t.db.queryOne('SELECT * FROM pos_orders WHERE id > ? ORDER BY id DESC LIMIT 1', [truoc]);
      t.dung(d, 'máy chủ không có đơn mới');
      t.bang(20000, Number(d.total), 'tổng đơn có voucher');
      t.bang(Number(d.id), await t.so('SELECT used_order_id FROM pos_voucher_grants WHERE code = ?', [ma]), 'voucher gắn vào đơn');
    });
  },
};
