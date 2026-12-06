/** Giao hàng Ahamove GIẢ: nhập người nhận, chọn gợi ý địa chỉ, tính phí (máy chủ hỏi Ahamove giả), thu tiền, màn Giao hàng thấy chuyến. */
module.exports = {
  async chay(t) {
    const { trang } = t;
    await t.buoc('chủ quán → Cài đặt Giao hàng: "Ahamove đã cài (bản thử)" → Tìm địa chỉ quán → chọn gợi ý → điểm lấy hàng lưu', async () => {
      await t.dangNhap('owner');
      await trang.goto(t.goc + '/settings?the=giaoHang');
      await t.thay('bản thử');
      await trang.getByPlaceholder('Địa chỉ quán').fill('So 1 Quan tu thu');
      await trang.getByRole('button', { name: 'Tìm', exact: true }).click();
      await trang.getByRole('button', { name: 'Số 1 Quán tự thử, Ba Đình, Hà Nội' }).click();
      await trang.locator('b', { hasText: 'Số 1 Quán tự thử, Ba Đình, Hà Nội' }).waitFor();
      await t.khongDo();
      await t.dangXuat();
    });
    await t.buoc('nhân viên → Bán hàng → món → Giao hàng · Ahamove → người nhận + gợi ý địa chỉ', async () => {
      await t.dangNhap('staff');
      await t.themMon('Thanh Tân Dưỡng');
      await t.moGio();
      await trang.getByRole('button', { name: 'Giao hàng · Ahamove' }).click();
      await trang.getByPlaceholder('SĐT người nhận').fill('0933444555');
      await trang.getByPlaceholder('Tên người nhận').fill('Người nhận tự thử');
      await trang.getByPlaceholder(/Gõ địa chỉ rồi chọn/).fill('12 Ly Thuong Kiet');
      await trang.locator('.bh-giao .bh-goi-y button', { hasText: '12 Lý Thường Kiệt' }).click();
    });
    await t.buoc('Tính phí → "Phí giao Ahamove · 3.2 km 23.000đ" (Ahamove giả báo) → phải trả 58.000đ', async () => {
      await trang.getByRole('button', { name: 'Tính phí' }).click();
      await t.choSo(t.dongTien('Phí giao Ahamove · 3.2 km'), 23000, 'phí giao trên màn');
      await t.choSo(t.dongTien('Phải trả'), 58000, 'phải trả trên màn');
    });
    let don;
    await t.buoc('tiền mặt đúng tiền → đơn 58.000đ có phí ship 23.000đ ở máy chủ', async () => {
      const truoc = await t.so('SELECT COALESCE(MAX(id), 0) FROM pos_orders');   // neo: chỉ nhận đơn VỪA tạo
      await t.thuTienMat('Đúng tiền');
      await t.thay(/Đã thanh toán · đơn #/);
      don = await t.db.queryOne('SELECT * FROM pos_orders WHERE id > ? ORDER BY id DESC LIMIT 1', [truoc]);
      t.dung(don, 'máy chủ không có đơn mới');
      t.bang(58000, Number(don.total), 'tổng đơn');
      t.bang(23000, Number(don.shipping_fee), 'phí ship');
    });
    await t.buoc('màn Giao hàng: thẻ đơn có người nhận', async () => {
      await trang.goto(t.goc + '/giao-hang');
      await t.thay('Người nhận tự thử');
    });
  },
};
