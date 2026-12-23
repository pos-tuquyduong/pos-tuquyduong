/** Quầy — mọi cách trả trên màn Bán hàng: tiền mặt vãng lai (lẻ ≤ 500đ tròn xuống · > 500đ tròn lên → tiền thừa chờ mã bill), khách có tài khoản
 *  (tròn lên vào ví), hạng + cỡ L + topping qua chuyển khoản xác nhận tay, QR tiền về (ngân hàng giả), trừ tài khoản một phần + PIN, trả đủ bằng
 *  tài khoản. Mỗi đơn: số trên màn + 19 nơi máy chủ so trọng tài; đơn đầu in hoá đơn (đường in trình duyệt — trạm in tắt). */
const { banDon } = require('../quay.js');

const DON = [
  { ma: 'Q1', ten: 'vãng lai, tiền mặt, lẻ đúng 500đ → tròn xuống, khách đưa 50.000đ', khach: null, gio: [{ mon: 'C', sl: 1 }], quay: { cach: 'tien_mat', khach_dua: 50000 } },
  { ma: 'Q2', ten: 'vãng lai, tiền mặt, lẻ 750đ → tròn lên (tiền thừa chờ mã bill)', khach: null,
    gio: [{ mon: 'A', sl: 1, topping: [{ mon: 'T2', phan: 1 }] }, { mon: 'C', sl: 1 }], quay: { cach: 'tien_mat' } },
  { ma: 'Q3', ten: 'khách có tài khoản, tiền mặt lẻ 750đ → tròn lên vào ví', khach: {}, gio: [{ mon: 'A', sl: 1 }, { mon: 'C', sl: 1 }], quay: { cach: 'tien_mat' } },
  { ma: 'Q4', ten: 'hạng Vàng, cỡ L + topping 1 + 2 phần, chuyển khoản xác nhận tay', khach: { hang: 'vang' },
    gio: [{ mon: 'A', sl: 2, co: 'lon', topping: [{ mon: 'T1', phan: 1 }, { mon: 'T2', phan: 2 }] }], quay: { cach: 'ck_tay' } },
  { ma: 'Q5', ten: 'hạng Kim Cương, món nhóm đặc biệt, QR — ngân hàng giả báo tiền về', khach: { hang: 'kc' }, gio: [{ mon: 'A', sl: 1 }, { mon: 'B', sl: 1 }], quay: { cach: 'payos' } },
  { ma: 'Q6', ten: 'tài khoản 50.000đ: trừ một phần + PIN, còn lại tiền mặt', khach: { vi: 50000 }, gio: [{ mon: 'A', sl: 2 }, { mon: 'B', sl: 1 }],
    quay: { cach: 'tien_mat', tru_vi: true } },
  { ma: 'Q7', ten: 'hạng Vàng, trả đủ bằng tài khoản + PIN, món nhóm đặc biệt', khach: { hang: 'vang', vi: 300000 }, gio: [{ mon: 'B', sl: 3 }],
    quay: { cach: 'tai_khoan', tru_vi: true } },
];

module.exports = {
  ten: 'Quầy — mọi cách trả, làm tròn, hạng, cỡ + topping, trừ tài khoản',
  khung: ['may_tinh', 'dien_thoai'],
  DON,
  async chay(t) {
    const { trang } = t;
    await t.buoc('chủ quán đăng nhập → màn Bán hàng (nút "Xác nhận tay…" chỉ hiện cho quyền xac_nhan_ck_tay)', async () => {
      await t.dangNhap('owner');
      await trang.getByPlaceholder('Tìm khách: SĐT hoặc tên').waitFor();
    });
    for (const don of DON) {
      const kh = don.khach === null ? null : await t.K.khach(don.khach);
      const r = await banDon(t, don, kh);
      if (don.ma === 'Q1') {
        await t.buoc('Q1: In hoá đơn → hộp in trình duyệt (trạm in tắt), máy chủ ghi một lần in', async () => {
          await trang.getByRole('button', { name: /^In hoá đơn/ }).click();
          await t.choIn(r.don.id, 1);
          await t.thay('IN LẠI · LẦN 2');
        });
      }
      await t.buoc(`${don.ma}: Đơn mới`, async () => {
        await trang.getByRole('button', { name: 'Đơn mới' }).click();
        await trang.getByPlaceholder('Tìm khách: SĐT hoặc tên').waitFor();
      });
    }
  },
};
