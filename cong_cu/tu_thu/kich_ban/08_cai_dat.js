/** Cài đặt chính: Giờ hoạt động (ô sai báo đỏ, không ghi; sửa đúng thì máy chủ lưu) · Điểm thưởng (tắt / bật tích điểm một món). */
const caiDat = async (t, khoa) => (await t.db.queryOne('SELECT value FROM pos_settings WHERE key = ?', [khoa]))?.value;

module.exports = {
  async chay(t) {
    const { trang } = t;
    await t.buoc('chủ quán → Cài đặt Giờ hoạt động → Dùng lịch tuần + Chủ nhật nghỉ + ngừng nhận 700 phút → Lưu → báo đỏ, máy chủ KHÔNG ghi', async () => {
      await t.dangNhap('owner');
      await trang.goto(t.goc + '/settings?the=gioHoatDong');
      await trang.getByLabel(/Dùng lịch tuần/).check();
      await trang.locator('div:has(> div:text-is("Chủ nhật"))').getByLabel('Nghỉ').check();
      await trang.locator('input[type=number][max="600"]').fill('700');
      await trang.getByRole('button', { name: 'Lưu', exact: true }).first().click();
      await t.baoDo('Chưa lưu giờ hoạt động được');
      await t.thay('Số phút ngừng nhận đơn phải từ 0 đến 600');
      t.dung(!(await caiDat(t, 'gio_hd_lich')), 'máy chủ đã ghi lịch dù ô sai');
    }, { choDo: true });   // bước này CỐ Ý ra lỗi đỏ
    await t.buoc('sửa 30 phút → Lưu → báo xanh; máy chủ: Chủ nhật nghỉ, Thứ Hai 07:00 → 22:00, ngừng 30 phút', async () => {
      await trang.locator('.thong-bao-loi').getByRole('button', { name: 'Đóng thông báo' }).click();   // báo đỏ ở lại tới khi bấm ×
      await trang.locator('input[type=number][max="600"]').fill('30');
      await trang.getByRole('button', { name: 'Lưu', exact: true }).first().click();
      await t.baoXanh('Đã lưu giờ hoạt động (lịch tuần)');
      const lich = JSON.parse(await caiDat(t, 'gio_hd_lich') || '{}');
      t.bang(true, lich[8]?.nghi, 'Chủ nhật nghỉ');
      t.bang('07:00-22:00', `${lich[2]?.mo}-${lich[2]?.dong}`, 'giờ Thứ Hai');
      t.bang('30', await caiDat(t, 'gio_hd_ngung_truoc_phut'), 'phút ngừng nhận đơn');
    });
    // công tắc của dòng (ô trong nhãn "Tích điểm" / "Không tích điểm"); bấm xong máy chủ mới ghi rồi nạp lại → click, không check()
    const dong = () => trang.locator('div:has(> span:text-is("Hồng Tân Sinh")) label input[type=checkbox]');
    const tich = () => t.so("SELECT tich_diem FROM pos_products WHERE name = 'Hồng Tân Sinh'");
    await t.buoc('Cài đặt Điểm thưởng → tắt tích điểm Hồng Tân Sinh → báo xanh, máy chủ ghi 0', async () => {
      await trang.goto(t.goc + '/settings?the=loyalty');
      await dong().click();
      await t.baoXanh('Đã tắt tích điểm cho 1 mục (Món)');
      t.bang(0, await tich(), 'tích điểm Hồng Tân Sinh');
    });
    await t.buoc('bật lại → báo xanh, máy chủ ghi 1 (trả kho tạm về như cũ cho kịch bản sau)', async () => {
      await dong().click();
      await t.baoXanh('Đã bật tích điểm cho 1 mục (Món)');
      t.bang(1, await tich(), 'tích điểm Hồng Tân Sinh');
    });
  },
};
