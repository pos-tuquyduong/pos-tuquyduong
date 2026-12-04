/** Đăng nhập các vai: sai mật khẩu báo lỗi; chủ quán vào được Quản lý; nhân viên vào Bán hàng. */
module.exports = {
  khung: ['may_tinh', 'dien_thoai'],
  async chay(t) {
    const { trang } = t;
    await t.buoc('sai mật khẩu → báo lỗi, ở lại màn Đăng nhập', async () => {
      await trang.goto(t.goc + '/login');
      await trang.getByPlaceholder('Nhập tên đăng nhập').fill('admin');
      await trang.getByPlaceholder('Nhập mật khẩu').fill('sai_mat_khau');
      await trang.locator('button.login-btn').click();
      await trang.locator('.login-error').waitFor({ timeout: 10000 });
      t.dung(trang.url().includes('/login'), 'rời màn Đăng nhập dù sai mật khẩu');
    });
    await t.buoc('nhân viên đăng nhập → màn Bán hàng, tên "Nhân viên 2"', async () => {
      await t.dangNhap('staff');
      await trang.getByPlaceholder('Tìm khách: SĐT hoặc tên').waitFor();
      if (t.khung === 'may_tinh') await t.thay('Nhân viên 2');
    });
    await t.buoc('đăng xuất → về màn Đăng nhập', async () => {
      await t.dangXuat();
      await trang.getByPlaceholder('Nhập mật khẩu').waitFor();
    });
    await t.buoc('chủ quán đăng nhập → mở Quản lý', async () => {
      await t.dangNhap('owner');
      await trang.goto(t.goc + '/quan-ly');
      await t.thay('Khách & thẻ');
      await t.thay('Cài đặt quán');
    });
  },
};
