/** Bán hàng: mã khuyến mãi + chuyển khoản (QR SePay, ngân hàng giả báo tiền về) · bán thẻ hạng Vàng rồi đơn sau được giảm hạng. */
const KH = '0900000001';   // "Khách quen" của dữ liệu mẫu gia_lap

module.exports = {
  khung: ['may_tinh', 'dien_thoai'],
  async chay(t) {
    const { trang } = t;
    const ma = { may_tinh: 'TUTHUMT', dien_thoai: 'TUTHUDT' }[t.khung];   // mỗi khung một mã (hai khung dùng chung một kho)
    await t.buoc(`chuẩn bị: mã ${ma} giảm 10 % · thẻ Vàng 1 tháng 50.000đ`, async () => {
      const r = await t.api('chu', 'POST', '/discount-codes', { code: ma, discount_type: 'percent', discount_value: 10, usage_limit: 100 });
      t.dung(r.status === 200 || r.status === 201, 'tạo mã: HTTP ' + r.status + ' ' + (r.error || ''));
      const h = await t.api('chu', 'PUT', '/tiers', { pin: t.PIN_CHU, tiers: [{ id: 1, name: 'Vàng', discount_percent: 5, special_discount_percent: 0,
        sort_order: 1, cach_co: 'ban', goi: [{ so_thang: 1, gia: 50000, bat: true }] }] });
      t.dung(h.status === 200, 'đặt giá thẻ Vàng 1 tháng: HTTP ' + h.status + ' ' + (h.error || ''));
    });
    await t.buoc('nhân viên đăng nhập → Bán hàng', async () => {
      await t.dangNhap('staff');
      await trang.getByPlaceholder('Tìm khách: SĐT hoặc tên').waitFor();
    });
    await t.buoc(`Cam Tân Dưỡng 30.000đ + mã ${ma} → máy chủ giảm 3.000đ, phải trả 27.000đ`, async () => {
      await t.themMon('Cam Tân Dưỡng');
      await t.moGio();
      await trang.getByPlaceholder('Mã khuyến mãi (nếu có)').fill(ma);
      await trang.getByPlaceholder('Mã khuyến mãi (nếu có)').press('Enter');
      await t.thay(`Ưu đãi ${ma}`);
      await t.choSo(t.dongTien('Phải trả'), 27000, 'phải trả trên màn');
    });
    await t.buoc('Chuyển khoản → Hiện mã QR · 27.000đ → màn QR', async () => {
      await trang.getByRole('button', { name: 'Chuyển khoản' }).click();
      await trang.getByRole('button', { name: 'Hiện mã QR · 27.000đ' }).click();
      await t.thay('Chuyển khoản · 27.000đ');
    });
    await t.buoc('khách chuyển khoản (ngân hàng giả báo tiền về) → màn tự sang Đã thanh toán; đơn CK 27.000đ ghi mã', async () => {
      const truoc = await t.so('SELECT COALESCE(MAX(id), 0) FROM pos_orders');   // neo: chỉ nhận đơn VỪA tạo
      await t.tienVe();
      await t.thay(/Đã thanh toán · đơn #/);
      const d = await t.db.queryOne('SELECT * FROM pos_orders WHERE id > ? ORDER BY id DESC LIMIT 1', [truoc]);
      t.dung(d, 'máy chủ không có đơn mới');
      t.bang(27000, Number(d.total), 'tổng đơn');
      t.bang('transfer', d.payment_method, 'cách trả');
      t.bang(ma, d.discount_code, 'mã của đơn');
      await trang.getByRole('button', { name: 'Đơn mới' }).click();
    });
    await t.buoc('khách quen → tab Thẻ thành viên → Vàng → tiền mặt → máy chủ ghi mua hạng', async () => {
      await t.chonKhach(KH);
      await trang.locator('button.bh-tab', { hasText: 'Thẻ thành viên' }).click();
      await trang.locator('button.bh-mon', { hasText: 'Vàng' }).first().click();
      await t.moGio();
      await t.thuTienMat('Đúng tiền');
      await t.thay(/Đã thanh toán · đơn #/);
      t.dung(await t.so("SELECT COUNT(*) FROM pos_membership_purchases WHERE customer_phone = ?", [KH]) >= 1, 'máy chủ chưa ghi mua hạng');
      await trang.getByRole('button', { name: 'Đơn mới' }).click();
    });
    await t.buoc('đơn sau của khách quen: thẻ "Vàng · -5%" + dòng Giảm hạng Vàng −1.000đ trên 20.000đ', async () => {
      const truoc = await t.so('SELECT COALESCE(MAX(id), 0) FROM pos_orders');   // neo: chỉ nhận đơn VỪA tạo
      await t.chonKhach(KH);
      await trang.locator('.bh-dai-khach', { hasText: 'Vàng · -5%' }).waitFor();
      await t.themMon('Lục Tân Khí');
      await t.moGio();
      await t.choSo(t.dongTien('Giảm hạng Vàng'), -1000, 'dòng Giảm hạng Vàng (−1.000đ, có dấu trừ) trên màn');
      await t.thuTienMat('Đúng tiền');
      await t.thay(/Đã thanh toán · đơn #/);
      const d = await t.db.queryOne('SELECT * FROM pos_orders WHERE id > ? ORDER BY id DESC LIMIT 1', [truoc]);
      t.dung(d, 'máy chủ không có đơn mới');
      t.bang(19000, Number(d.total), 'tổng đơn có giảm hạng');
    });
  },
};
