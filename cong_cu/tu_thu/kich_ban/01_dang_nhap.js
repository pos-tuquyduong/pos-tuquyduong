/** Đăng nhập các vai: sai mật khẩu báo lỗi; chủ quán vào được Quản lý; nhân viên vào Bán hàng. */
module.exports = {
  khung: ['may_tinh', 'dien_thoai'],
  async chay(t) {
    const { trang } = t;
    const nguoi = (ten) => t.db.queryOne('SELECT display_name, last_login FROM pos_users WHERE username = ?', [ten]);
    const truoc = await nguoi('admin');
    await t.buoc('sai mật khẩu → báo lỗi, ở lại màn Đăng nhập', async () => {
      await trang.goto(t.goc + '/login');
      await trang.getByPlaceholder('Nhập tên đăng nhập').fill('admin');
      await trang.getByPlaceholder('Nhập mật khẩu').fill('sai_mat_khau');
      await trang.locator('button.login-btn').click();
      await trang.locator('.login-error').waitFor({ timeout: 10000 });
      t.dung(trang.url().includes('/login'), 'rời màn Đăng nhập dù sai mật khẩu');
      t.bang(truoc.last_login, (await nguoi('admin')).last_login, 'máy chủ ghi lần đăng nhập dù sai mật khẩu');
    }, { choDo: true });   // bước CỐ Ý ra lỗi đỏ (.login-error)
    await t.buoc('nhân viên đăng nhập → màn Bán hàng, tên hiển thị đúng như máy chủ; máy chủ ghi lần đăng nhập', async () => {
      await t.db.run("UPDATE pos_users SET last_login = NULL WHERE username = 'nv_gia_lap'");   // giờ ghi theo giây: so có / không, không so hai giờ
      const nv = await nguoi('nv_gia_lap');
      await t.dangNhap('staff');
      await trang.getByPlaceholder('Tìm khách: SĐT hoặc tên').waitFor();
      if (t.khung === 'may_tinh') await t.thay(nv.display_name);
      t.dung((await nguoi('nv_gia_lap')).last_login, 'máy chủ không ghi lần đăng nhập');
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
