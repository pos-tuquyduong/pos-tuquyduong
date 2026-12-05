/** Kho: nhận hàng mua lẻ, pha chế (phiếu xuất), kiểm kê tối, sửa hàng loạt nguyên liệu. Số phiếu khớp máy chủ. */
module.exports = {
  async chay(t) {
    const { trang } = t;
    const phieu = (loai) => t.so('SELECT COUNT(*) FROM kho_phieu WHERE loai = ?', [loai]);
    const cho = async (loai, n) => {
      for (let i = 0; i < 50 && (await phieu(loai)) < n; i++) await trang.waitForTimeout(200);
      t.bang(n, await phieu(loai), `số phiếu ${loai} ở máy chủ`);
    };
    const the = (ten) => trang.locator('button', { hasText: ten }).first().click();
    await t.buoc('chủ quán → Kho → Việc hôm nay', async () => {
      await t.dangNhap('owner');
      await trang.goto(t.goc + '/kho');
      await t.thay('Việc hôm nay');
    });
    await t.buoc('Nhận hàng → Mua lẻ → NL thử 5000 kg giá 1.000đ → Nhận hàng → máy chủ có phiếu nhập', async () => {
      const truoc = await phieu('PN');
      await the('Nhận hàng');
      await trang.getByRole('button', { name: /Mua lẻ/ }).click();
      await trang.getByLabel('Chọn NL thử').check();
      const dong = trang.locator('.kho-dong.kho-chon');
      await dong.locator('input[type=number]').first().fill('5000');   // kho thử đã âm NL thử (dựng món thử) — nhận đủ để pha được
      await dong.locator('input[type=number]').nth(1).fill('1000');
      await trang.getByRole('button', { name: /Nhận hàng \(1 dòng\)/ }).click();
      await t.khongDo();
      await cho('PN', truoc + 1);
    });
    await t.buoc('Pha chế → chọn món → Xem phiếu & in → máy chủ có phiếu xuất', async () => {
      const truoc = await phieu('PX');
      await trang.goto(t.goc + '/kho');
      await the('Pha chế');
      await trang.getByLabel('Chọn Hồng Tân Sinh').check();
      await trang.getByRole('button', { name: /Xem phiếu & in \(1 món\)/ }).click();
      await t.baoXanh('Đã ghi phiếu xuất pha chế');
      await cho('PX', truoc + 1);
      const so = (await t.db.queryOne("SELECT so_phieu FROM kho_phieu WHERE loai = 'PX' ORDER BY id DESC LIMIT 1")).so_phieu;
      await t.thay(`${so} · Đã duyệt`);   // số phiếu trên màn = phiếu mới nhất ở máy chủ
    });
    await t.buoc('Việc hôm nay → Ca tối → việc kiểm kê → Làm → đếm từng dòng + lý do lệch → Chốt & in → phiếu KK', async () => {
      const truoc = await phieu('KK');
      await trang.goto(t.goc + '/kho');
      const ca = trang.getByRole('button', { name: 'Ca tối' });
      if (await ca.isVisible()) await ca.click();
      await trang.locator('.kho-the', { hasText: /kiểm kê/i }).getByRole('button', { name: 'Làm' }).click();
      const o = trang.getByLabel(/^Thực tế /);
      await o.first().waitFor();
      for (let i = 0; i < await o.count(); i++) await o.nth(i).fill('7');
      const ghi = trang.getByLabel(/^Ghi chú /);
      for (let i = 0; i < await ghi.count(); i++) await ghi.nth(i).fill('tự thử đếm');
      await trang.getByRole('button', { name: 'Chốt & in' }).click();
      await t.khongDo();
      await cho('KK', truoc + 1);
      await t.thay(/Bảng chốt cuối ngày/);
    });
    await t.buoc('Thiết lập → Nguyên liệu → Sửa hàng loạt → hạn dùng NL thử 45 ngày → Xem lại & lưu + lý do → máy chủ lưu', async () => {
      await trang.goto(t.goc + '/kho');
      await the('Thiết lập');
      await the('Nguyên liệu');
      await trang.getByRole('button', { name: /Sửa hàng loạt/ }).click();
      await trang.getByLabel('Hạn dùng (ngày) NL thử').fill('45');
      await t.thay('Đã sửa 1 ô trên 1 nguyên liệu');
      await trang.getByRole('button', { name: 'Xem lại & lưu' }).click();
      await trang.getByPlaceholder('Gõ lý do…').fill('tự thử sửa hàng loạt');
      await trang.getByRole('button', { name: 'Lưu', exact: true }).click();
      await t.khongDo();
      for (let i = 0; i < 50 && await t.so("SELECT han_ngay FROM kho_nguyen_lieu WHERE ten_chuan = 'nl thử'") !== 45; i++) await trang.waitForTimeout(200);
      t.bang(45, await t.so("SELECT han_ngay FROM kho_nguyen_lieu WHERE ten_chuan = 'nl thử'"), 'hạn dùng ở máy chủ');
    });
  },
};
