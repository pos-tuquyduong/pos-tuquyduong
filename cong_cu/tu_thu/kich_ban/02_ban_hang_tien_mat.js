/** Bán hàng tiền mặt: chọn món + topping + ghi chú, khách đưa tiền, xem trước rồi In, In lại. Số trên màn khớp máy chủ. */
module.exports = {
  khung: ['may_tinh', 'dien_thoai'],
  async chay(t) {
    const { trang } = t;
    await t.buoc('chuẩn bị: món Hồng Tân Sinh có topping Trân châu + ghi chú nhanh', async () => {
      await t.chuanBiTopping();
    });
    await t.buoc('nhân viên đăng nhập → màn Bán hàng', async () => {
      await t.dangNhap('staff');
      await trang.getByPlaceholder('Tìm khách: SĐT hoặc tên').waitFor();
    });
    await t.buoc('chạm món → khung chọn: thêm topping, ghi chú, 2 ly', async () => {
      await t.chamMon('Hồng Tân Sinh');
      await trang.locator('.bh-khung').getByRole('button', { name: 'Trân châu tu thu' }).click();
      await trang.locator('.bh-khung').getByRole('button', { name: 'Ít đá' }).click();
      await trang.getByPlaceholder('Ghi chú khác (tự gõ)').fill('mang về');
      await trang.getByRole('button', { name: 'Thêm một ly' }).click();
      await trang.locator('.bh-khung').getByRole('button', { name: /Thêm vào giỏ · 60\.000đ/ }).click();
    });
    await t.buoc('giỏ: 2 ly, tạm tính máy chủ 60.000đ, ghi chú hiện', async () => {
      await t.moGio();
      await t.thay('Giỏ · 2 ly');
      await trang.locator('.bh-dong-note', { hasText: 'Ít đá' }).first().waitFor();
      await t.choSo(t.dongTien('Tạm tính'), 60000, 'tạm tính trên màn');
    });
    let don;
    await t.buoc('tiền mặt: chọn "100.000đ" → trả lại 40.000đ', async () => {
      await trang.getByRole('button', { name: 'Tiền mặt' }).click();
      await trang.locator('.bh-to button', { hasText: '100.000đ' }).first().click();
      await t.thay('Trả lại 40.000đ');
    });
    await t.buoc('Đã nhận tiền → màn kết thúc, đơn ghi đúng ở máy chủ', async () => {
      const truoc = await t.so('SELECT COALESCE(MAX(id), 0) FROM pos_orders');
      await trang.getByRole('button', { name: 'Đã nhận tiền' }).click();
      await t.thay(/Đã thanh toán · đơn #/);
      don = await t.db.queryOne('SELECT * FROM pos_orders WHERE id > ? ORDER BY id DESC LIMIT 1', [truoc]);
      t.dung(don, 'máy chủ không có đơn mới');
      t.bang(60000, Number(don.total), 'tổng đơn');
      t.bang('cash', don.payment_method, 'cách trả');
      await t.thay('Trả lại khách');
      const traLai = t.soTien(await trang.locator('.bh-tra-lai b').innerText());
      t.bang(100000 - Number(don.total), traLai, 'trả lại trên màn = khách đưa − tổng máy chủ');
      const mon = await t.q('SELECT quantity, notes FROM pos_order_items WHERE order_id = ?', [don.id]);
      t.dung(mon.some((m) => Number(m.quantity) === 2 && /Ít đá/.test(m.notes || '') && /mang về/.test(m.notes || '')), 'dòng món sai: ' + JSON.stringify(mon));
    });
    await t.buoc('In hoá đơn → máy chủ ghi một lần in', async () => {
      await trang.getByRole('button', { name: /^In hoá đơn \(2 tờ\)/ }).click();
      await t.choIn(don.id, 1);
      await t.thay('IN LẠI · LẦN 2');   // tờ xem trước của lần in KẾ TIẾP
    });
    await t.buoc('Xem / In lại → hộp xem trước có "IN LẠI · LẦN 2"; bấm In lại → máy chủ ghi lần in 2', async () => {
      await trang.getByRole('button', { name: 'Xem / In lại hoá đơn' }).click();
      await trang.getByText('Xem trước hóa đơn').waitFor();
      await t.thay('IN LẠI · LẦN 2');
      await trang.getByRole('button', { name: /🖨 In lại$/ }).click();
      await t.choIn(don.id, 2);
    });
  },
};
