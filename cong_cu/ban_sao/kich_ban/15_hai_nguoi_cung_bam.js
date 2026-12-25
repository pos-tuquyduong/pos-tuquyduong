/** Bấm chồng ở quầy — mỗi ca: ĐÚNG một đơn, tiền tính một lần. Màn Bán hàng mới không có danh sách bill chưa thu (`grep -rn "payment_status"
 *  client/src/pages/BanHang/` rỗng, 23.12), nên "hai người cùng thu" là ba cách có thật:
 *  C1 nhân viên bấm đúp "Đã nhận tiền" · C2 tiền QR về đúng lúc nhân viên bấm "Xác nhận đã nhận tiền" bằng tay · C3 hai máy quầy cùng trừ MỘT
 *  tài khoản chỉ đủ cho một đơn (tài khoản không được âm). Số mong: trọng tài (tong) và "một" — không lấy số máy chủ trả. */
const { soMong } = require('../quay.js');

module.exports = {
  ten: 'Bấm chồng: bấm đúp, QR về cùng lúc xác nhận tay, hai máy cùng trừ một tài khoản',
  DON: [],
  async chay(t) {
    const { trang } = t;
    const soDon = (sdt) => t.so("SELECT COUNT(*) FROM pos_orders WHERE customer_phone = ? AND status <> 'cancelled'", [sdt]);
    await t.buoc('chủ quán đăng nhập → màn Bán hàng', async () => {
      await t.dangNhap('owner');
      await trang.getByPlaceholder('Tìm khách: SĐT hoặc tên').waitFor();
    });

    {   // C1
      const don = { gio: [{ mon: 'A', sl: 1 }, { mon: 'C', sl: 1 }], quay: { cach: 'tien_mat' } };
      const kh = await t.K.khach({});
      const tt = t.tt(don, kh);
      const truoc = await t.doc.chup(kh);
      await t.buoc('C1: chọn khách, chọn món → Tiền mặt · Đúng tiền → BẤM ĐÚP "Đã nhận tiền"', async () => {
        await t.chonKhach(kh.sdt);
        for (const g of don.gio) await t.themDong(g);
        await t.moGio();
        await trang.getByRole('button', { name: 'Tiền mặt', exact: true }).click();
        await trang.locator('.bh-to button', { hasText: 'Đúng tiền' }).click();
        await trang.getByRole('button', { name: 'Đã nhận tiền' }).dblclick();
        await t.thay(/Đã thanh toán · đơn #/);
        await trang.waitForTimeout(1500);   // lệnh thứ hai (nếu lọt) kịp ghi trước khi đếm
      });
      const sau = await t.doc.chup(kh);
      t.ghiSo(soMong('C1 bấm đúp', { 'sổ đơn': { so_don: await soDon(kh.sdt) }, 'báo cáo ngày': { bc_tong: sau.bc.tong - truoc.bc.tong } }, { so_don: 1, bc_tong: tt.tong }));
      await t.buoc('C1: Đơn mới', async () => {
        await trang.getByRole('button', { name: 'Đơn mới' }).click();
        await trang.getByPlaceholder('Tìm khách: SĐT hoặc tên').waitFor();
      });
    }

    {   // C2
      const don = { gio: [{ mon: 'B', sl: 1 }], quay: { cach: 'payos' } };
      const kh = await t.K.khach({});
      const tt = t.tt(don, kh);
      const truoc = await t.doc.chup(kh);
      const neo = await t.so('SELECT COALESCE(MAX(id), 0) FROM pos_phien_thanh_toan');
      await t.buoc('C2: chọn món → Chuyển khoản → Hiện mã QR → Xác nhận tay: tiền về (ngân hàng giả) ĐÚNG LÚC bấm "Xác nhận đã nhận tiền"', async () => {
        await t.chonKhach(kh.sdt);
        for (const g of don.gio) await t.themDong(g);
        await t.moGio();
        await trang.getByRole('button', { name: 'Chuyển khoản', exact: true }).click();
        await trang.getByRole('button', { name: /^Hiện mã QR · / }).click();
        await trang.getByRole('button', { name: /Xác nhận tay/ }).click();
        await trang.getByPlaceholder('Lý do xác nhận tay (bắt buộc)').fill('Bản sao: khách đưa màn hình chuyển khoản');
        const ph = await t.m.db.queryOne('SELECT * FROM pos_phien_thanh_toan WHERE id > ? ORDER BY id DESC LIMIT 1', [neo]);
        t.dung(ph, 'máy chủ chưa có phiên QR');
        await Promise.all([t.m.nganHang.tienVe(t.m.gocGoc, ph), trang.getByRole('button', { name: 'Xác nhận đã nhận tiền (ghi nhật ký)' }).click()]);
        await t.thay(/Đã thanh toán · đơn #/);
        await trang.waitForTimeout(1500);
      }, { choDo: true });   // bên thua có thể hiện lời "phiên đã chốt" — miễn một đơn
      const sau = await t.doc.chup(kh);
      t.ghiSo(soMong('C2 QR về cùng lúc xác nhận tay', { 'sổ đơn': { so_don: await soDon(kh.sdt) }, 'báo cáo ngày': { bc_tong: sau.bc.tong - truoc.bc.tong } },
        { so_don: 1, bc_tong: tt.tong }));
      await t.buoc('C2: Đơn mới', async () => {
        const nut = trang.getByRole('button', { name: 'Đơn mới' });
        if (await nut.count()) await nut.click();
        else await trang.goto(t.goc + '/');
        await trang.getByPlaceholder('Tìm khách: SĐT hoặc tên').waitFor();
      });
    }

    {   // C3
      const don = { gio: [{ mon: 'A', sl: 1 }], quay: { cach: 'tai_khoan', tru_vi: true } };
      const tt1 = t.tt(don, { vi: 10 ** 9 });
      const kh = await t.K.khach({ vi: tt1.tong + 1000 });   // đủ cho MỘT đơn, thiếu cho hai
      const tt = t.tt(don, kh);
      const t2 = await t.mayThuHai();
      const truoc = await t.doc.chup(kh);
      await t.buoc('C3: máy thứ hai (nhân viên) đăng nhập; cả hai máy chọn cùng khách, cùng món → Trừ tài khoản → Trả đủ bằng tài khoản → gõ PIN', async () => {
        await t2.dangNhap('staff');
        for (const b of [t, t2]) {
          await b.trang.getByPlaceholder('Tìm khách: SĐT hoặc tên').waitFor();
          await b.chonKhach(kh.sdt);
          for (const g of don.gio) await b.themDong(g);
          await b.moGio();
          await b.trang.getByRole('button', { name: 'Trừ tài khoản' }).click();
          await b.trang.getByRole('button', { name: 'Trả đủ bằng tài khoản' }).click();
          for (const so of t.PIN) await b.trang.locator('.bh-phim button', { hasText: new RegExp(`^${so}$`) }).click();
        }
      });
      await t.buoc('C3: hai máy CÙNG bấm Xác nhận → đúng một máy Đã thanh toán, tài khoản không âm', async () => {
        await Promise.all([t, t2].map((b) => b.trang.getByRole('button', { name: 'Xác nhận', exact: true }).click()));
        await trang.waitForTimeout(2500);
      }, { choDo: true });
      const sau = await t.doc.chup(kh);
      const xong = (await Promise.all([t, t2].map((b) => b.trang.getByText(/Đã thanh toán · đơn #/).count()))).filter((n) => n > 0).length;
      t.ghiSo(soMong('C3 hai máy cùng trừ một tài khoản', { 'sổ đơn': { so_don: await soDon(kh.sdt) }, 'màn hai máy (số máy Đã thanh toán)': { so_don: xong },
        'sổ ví': { vi_doi: sau.vi - truoc.vi }, 'báo cáo ngày': { bc_tong: sau.bc.tong - truoc.bc.tong } }, { so_don: 1, vi_doi: -tt.tru_vi, bc_tong: tt.tong }));
    }
  },
};
