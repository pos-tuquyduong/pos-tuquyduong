/** Màn khách: máy tính bảng (trang thứ hai) ghép bằng mã ở góc màn Bán hàng → lúc thu hiện món + số phải trả → tiền về hiện Cảm ơn → chủ quán thu hồi. */
module.exports = {
  async chay(t) {
    const { trang } = t;
    const man = await trang.context().newPage();   // máy tính bảng quay về phía khách: KHÔNG đăng nhập nhân viên
    man.on('pageerror', (e) => t.loiTrang.push('màn khách: ' + e.message));
    try {
      let ma;
      await t.buoc('nhân viên → Bán hàng → nút Màn khách → mã ghép 6 số', async () => {
        await t.dangNhap('staff');
        await trang.getByRole('button', { name: 'Ghép màn khách' }).click();
        const o = trang.locator('.bh-cai-dat div').filter({ hasText: /^\d{6}$/ });
        await o.waitFor();
        ma = (await o.innerText()).trim();
      });
      await t.buoc('máy tính bảng mở /man-khach → nhập mã → Ghép → máy chủ có một màn đã ghép', async () => {
        await man.goto(t.goc + '/man-khach');
        await man.locator('.mk-o-ma').fill(ma);
        await man.getByRole('button', { name: 'Ghép' }).click();
        await man.getByText('Ghép với máy quầy').waitFor({ state: 'detached' });
        t.bang(1, await t.so('SELECT COUNT(*) FROM pos_man_khach_may WHERE thu_hoi_luc IS NULL'), 'số màn đã ghép ở máy chủ');
      });
      await t.buoc('quầy: Lục Tân Khí → Chuyển khoản → Hiện mã QR → màn khách hiện "1 × Lục Tân Khí" + Cần thanh toán 20.000đ', async () => {
        await trang.keyboard.press('Escape');
        await t.themMon('Lục Tân Khí');
        await t.moGio();
        await trang.getByRole('button', { name: 'Chuyển khoản' }).click();
        await trang.getByRole('button', { name: 'Hiện mã QR · 20.000đ' }).click();
        await man.locator('.mk-qr-khung').waitFor();   // MANKHACH-3: giỏ đã hiện từ món đầu → chờ ĐÚNG màn QR rồi mới đọc số
        await man.locator('.mk-dong', { hasText: '1 × Lục Tân Khí' }).waitFor();
        await t.choSo(man.locator('.mk-dong-tong', { hasText: 'Cần thanh toán' }).locator('.mk-tien'), 20000, 'Cần thanh toán trên màn khách');   // cả số, không chuỗi con
        t.bang(20000, await t.so('SELECT con_lai FROM pos_phien_thanh_toan WHERE noi_dung IS NOT NULL ORDER BY id DESC LIMIT 1'), 'còn lại của phiên QR máy chủ');
        t.chup = man;   // ảnh các bước này: màn khách
      });
      await t.buoc('ngân hàng giả báo tiền về → quầy Đã thanh toán, màn khách "Cảm ơn quý khách · Đã nhận 20.000đ"', async () => {
        await t.tienVe();
        await t.thay(/Đã thanh toán · đơn #/);
        await man.getByText('Cảm ơn quý khách').waitFor();
        await man.getByText('Đã nhận 20.000đ').waitFor();
      });
      await t.buoc('chủ quán → Cài đặt Màn khách → Thu hồi → máy chủ ghi thu hồi, máy tính bảng về màn Ghép', async () => {
        t.chup = null;
        await trang.getByRole('button', { name: 'Đơn mới' }).click();
        await t.dangXuat();
        await t.dangNhap('owner');
        await trang.goto(t.goc + '/settings?the=manKhach');
        await trang.getByRole('button', { name: 'Thu hồi' }).first().click();
        await t.baoXanh('Đã thu hồi màn');
        t.bang(0, await t.so('SELECT COUNT(*) FROM pos_man_khach_may WHERE thu_hoi_luc IS NULL'), 'màn còn hiệu lực ở máy chủ');
        await man.getByText('Màn này đã bị thu hồi').waitFor({ timeout: 15000 });
      });
    } finally { t.chup = null; await man.close(); }
  },
};
