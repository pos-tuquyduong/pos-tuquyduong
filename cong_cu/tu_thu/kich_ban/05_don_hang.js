/** Đơn hàng: tìm đơn, xem chi tiết (số khớp máy chủ), huỷ đơn có lý do, báo sự cố + hoàn tiền một ly. */
module.exports = {
  khung: ['may_tinh', 'dien_thoai'],
  async chay(t) {
    const { trang } = t;
    let a, b;
    await t.buoc('chuẩn bị: hai đơn tiền mặt (đường tạo đơn thật của máy chủ)', async () => {
      a = await t.ctx.taoDon('tự thử huỷ', { items: [t.ctx.mon(1, 1)], payment_method: 'cash', cash_amount: 20000 }, 'nv');
      b = await t.ctx.taoDon('tự thử hoàn', { items: [t.ctx.mon(0, 2)], payment_method: 'cash', cash_amount: 50000 }, 'nv');
    });
    // Hộp chi tiết đơn (lớp phủ position: fixed) — kiểm chữ / số TRONG hộp, không khớp nhầm dòng danh sách phía sau.
    const hop = () => trang.locator('div[style*="position: fixed"]').filter({ hasText: 'Tổng cộng:' });
    const moDon = async (d) => {
      await trang.goto(t.goc + '/orders');
      await trang.getByPlaceholder('Tìm mã đơn, SĐT, tên...').fill(d.code);
      await trang.getByTitle('Xem chi tiết').first().click();
      await hop().getByText(d.code).first().waitFor();
    };
    await t.buoc('chủ quán → Đơn hàng → tìm đơn → hộp chi tiết: "Tổng cộng" = tổng máy chủ 20.000đ', async () => {
      await t.dangNhap('owner');
      await moDon(a);
      t.bang(20000, Number(a.total), 'tổng máy chủ');
      await t.choSo(hop().locator('div:has(> span:text-is("Tổng cộng:")) > span').last(), Number(a.total), 'Tổng cộng trên hộp chi tiết');
    });
    await t.buoc('Huỷ đơn → chọn lý do → Huỷ đơn → máy chủ: đơn đã huỷ', async () => {
      await trang.getByRole('button', { name: 'Huỷ đơn' }).first().click();
      await t.thay(`Huỷ đơn ${a.code} — lý do (bắt buộc)`);
      await trang.getByRole('button', { name: 'Khách đổi ý' }).click();
      await trang.getByRole('button', { name: 'Huỷ đơn', exact: true }).last().click();   // nút của hộp lý do (vẽ sau thanh nút chi tiết)
      await t.khongDo();
      for (let i = 0; i < 50 && (await t.db.queryOne('SELECT status FROM pos_orders WHERE id = ?', [a.id])).status !== 'cancelled'; i++) await trang.waitForTimeout(200);
      t.bang('cancelled', (await t.db.queryOne('SELECT status FROM pos_orders WHERE id = ?', [a.id])).status, 'trạng thái đơn');
    });
    await t.buoc('đơn 2 ly → Xử lý sự cố → Hoàn tiền 1 ly 25.000đ → máy chủ ghi sự cố + hoàn', async () => {
      await moDon(b);
      await trang.getByRole('button', { name: 'Xử lý sự cố' }).click();
      await trang.locator('select').filter({ has: trang.locator('option', { hasText: 'Hoàn tiền' }) }).selectOption('refund');
      await trang.getByRole('button', { name: 'Xác nhận', exact: true }).click();
      await t.khongDo();
      for (let i = 0; i < 50 && !(await t.so('SELECT COUNT(*) FROM pos_damage_logs WHERE order_id = ?', [b.id])); i++) await trang.waitForTimeout(200);
      const s = await t.db.queryOne('SELECT * FROM pos_damage_logs WHERE order_id = ?', [b.id]);
      t.dung(s, 'máy chủ chưa ghi sự cố');
      t.bang(25000, Number(s.refund_amount), 'số hoàn');
    });
  },
};
