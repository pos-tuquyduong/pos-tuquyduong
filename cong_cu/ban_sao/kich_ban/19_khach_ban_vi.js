/** KHACH-TQ-1 — nhân viên tìm khách rồi bán bằng ví. Danh sách ở tab Khách và gợi ý ở Bán hàng không có số tiền nào; mở một khách thì thấy ví = máy chủ.
 *  Bán hai đơn trả đủ bằng tài khoản: đơn đầu đi từ tab Khách › "Bán hàng" (khách chọn sẵn), đơn sau chọn khách ngay ở Bán hàng như mọi ngày. */
const { banDon } = require('../quay.js');

const DON = [
  { ma: 'K1', ten: 'từ tab Khách bấm Bán hàng, trả đủ bằng tài khoản + PIN', khach: { vi: 200000 }, gio: [{ mon: 'A', sl: 1 }], quay: { cach: 'tai_khoan', tru_vi: true } },
  { ma: 'K2', ten: 'chọn khách ở Bán hàng, hạng Vàng, trả đủ bằng tài khoản + PIN', khach: { hang: 'vang', vi: 300000 }, gio: [{ mon: 'B', sl: 2 }], quay: { cach: 'tai_khoan', tru_vi: true } },
];
const CO_TIEN = /\d\.\d{3}\s*đ/;

module.exports = {
  ten: 'Nhân viên tìm khách → bán bằng ví; danh sách khách không lộ tiền',
  khung: ['may_tinh', 'dien_thoai'],
  DON,
  async chay(t) {
    const { trang } = t;
    const [K1, K2] = [await t.K.khach(DON[0].khach), await t.K.khach(DON[1].khach)];
    const chonNhuCu = t.chonKhach;
    await t.buoc('nhân viên đăng nhập → tab Khách: ô cuối là "Tất cả", không có ô tiền ví, không số tiền nào trên danh sách', async () => {
      await t.dangNhap('staff');
      await trang.goto(t.goc + '/customers');
      await trang.locator('.kq-o6 button', { hasText: 'Tất cả' }).click();
      await trang.locator('.kq-dau', { hasText: / khách$/ }).waitFor();
      const chu = await trang.locator('.kq').innerText();
      t.dung(!CO_TIEN.test(chu) && !chu.includes('Có tiền ví'), 'danh sách của nhân viên có tiền: ' + (CO_TIEN.exec(chu) || ['ô Có tiền ví'])[0]);
      t.bang(0, await trang.getByRole('button', { name: 'Nhắn tin' }).count(), 'nút Nhắn tin (nhân viên không có quyền)');
    });
    t.chonKhach = async (sdt) => {   // đơn K1: khách tới từ tab Khách, không gõ ở Bán hàng
      await trang.getByLabel('Tìm khách').fill(sdt);
      await trang.locator('.kh-dong', { hasText: sdt }).click();
      await t.choSo(trang.locator('.kq-b3 > div').first().locator('b'), await t.vi(sdt), 'ví trên màn một khách = ví máy chủ');
      await trang.locator('.kq-v4 button', { hasText: 'Bán hàng' }).click();
      await trang.getByPlaceholder('Tìm khách: SĐT hoặc tên').waitFor({ state: 'detached' });
    };
    await banDon(t, DON[0], K1);
    t.chonKhach = async (sdt) => {
      await trang.getByRole('button', { name: 'Đơn mới' }).click();
      const o = trang.getByPlaceholder('Tìm khách: SĐT hoặc tên');
      await o.fill(sdt);
      const goiY = trang.locator('.bh-goi-y button', { hasText: sdt }).first();
      await goiY.waitFor();
      t.dung(!CO_TIEN.test(await goiY.innerText()), 'gợi ý khách ở Bán hàng có số tiền');
      await chonNhuCu(sdt);
    };
    await banDon(t, DON[1], K2);
    t.chonKhach = chonNhuCu;
  },
};
