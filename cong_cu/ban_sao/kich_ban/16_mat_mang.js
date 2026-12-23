/** Wifi quầy chập chờn (Q6 đã duyệt: cắt mạng MÁY QUẦY 5 giây — `setOffline` của trình duyệt; máy chủ vẫn chạy).
 *  O1 mất mạng TRƯỚC khi bấm "Đã nhận tiền" → màn báo lỗi, máy chủ chưa có đơn → có mạng lại, bấm lại → đúng một đơn.
 *  O2 bấm "Đã nhận tiền" rồi mất mạng NGAY (lệnh có thể đã tới máy chủ hoặc chưa) → có mạng lại, nhân viên làm tiếp (bấm lại nếu màn chưa xong)
 *     → đúng một đơn, tiền tính một lần (KET-NOI-1: đường ghi tiền không tự gửi lại khi không có mã chống trùng).
 *  O3 bấm "In hoá đơn" lúc mất mạng → có mạng lại, bấm lại → máy chủ ghi đúng một lần in (luật 5: lệnh in không mất, lỗi thì không tự in lại). */
const { soMong, soKhac } = require('../quay.js');

module.exports = {
  ten: 'Mất mạng máy quầy 5 giây lúc thu và lúc in — không mất lệnh, không thu hai lần',
  DON: [],
  async chay(t) {
    const { trang } = t;
    const nc = t.nguCanh;
    const soDon = (sdt) => t.so("SELECT COUNT(*) FROM pos_orders WHERE customer_phone = ? AND status <> 'cancelled'", [sdt]);
    const banTienMat = async (kh, gio) => {
      await t.chonKhach(kh.sdt);
      for (const g of gio) await t.themDong(g);
      await t.moGio();
      await trang.getByRole('button', { name: 'Tiền mặt', exact: true }).click();
      await trang.locator('.bh-to button', { hasText: 'Đúng tiền' }).click();
    };
    const xongChua = () => trang.getByText(/Đã thanh toán · đơn #/).count();
    const donMoi = (ma) => t.buoc(`${ma}: Đơn mới`, async () => {
      await trang.getByRole('button', { name: 'Đơn mới' }).click();
      await trang.getByPlaceholder('Tìm khách: SĐT hoặc tên').waitFor();
    });
    await t.buoc('nhân viên đăng nhập → màn Bán hàng', async () => {
      await t.dangNhap('staff');
      await trang.getByPlaceholder('Tìm khách: SĐT hoặc tên').waitFor();
    });

    for (const ca of [{ ma: 'O1', truoc: true }, { ma: 'O2', truoc: false }]) {
      const don = { gio: [{ mon: 'A', sl: 1 }], quay: { cach: 'tien_mat' } };
      const kh = await t.K.khach({});
      const tt = t.tt(don, kh);
      const truoc = await t.doc.chup(kh);
      let luc;
      await t.buoc(`${ca.ma}: chọn khách, món → Tiền mặt · Đúng tiền → ${ca.truoc ? 'MẤT MẠNG → bấm "Đã nhận tiền"' : 'bấm "Đã nhận tiền" → MẤT MẠNG ngay'} (5 giây)`, async () => {
        await banTienMat(kh, don.gio);
        const nut = trang.getByRole('button', { name: 'Đã nhận tiền' });
        if (ca.truoc) { await nc.setOffline(true); await nut.click(); } else { await nut.click(); await nc.setOffline(true); }
        luc = await soDon(kh.sdt);
        await trang.waitForTimeout(5000);
      }, { choDo: true });
      if (ca.truoc) t.ghiSo(soMong(`${ca.ma} lúc mất mạng`, { 'sổ đơn (máy chủ)': { so_don: luc } }, { so_don: 0 }));
      await t.buoc(`${ca.ma}: CÓ MẠNG lại → màn chưa xong thì đóng lời lỗi, bấm lại "Đã nhận tiền" → Đã thanh toán`, async () => {
        await nc.setOffline(false);
        await trang.waitForTimeout(1500);
        if (!(await xongChua())) {
          const dong = trang.getByRole('button', { name: 'Đóng' });
          if (await dong.count()) await dong.first().click();
          await trang.getByRole('button', { name: 'Đã nhận tiền' }).click();
        }
        await t.thay(/Đã thanh toán · đơn #/);
        await trang.waitForTimeout(1000);
      }, { choDo: true });
      const sau = await t.doc.chup(kh);
      t.ghiSo(soMong(`${ca.ma} sau khi có mạng`, { 'sổ đơn (máy chủ)': { so_don: await soDon(kh.sdt) }, 'báo cáo ngày': { bc_tong: sau.bc.tong - truoc.bc.tong } },
        { so_don: 1, bc_tong: tt.tong }));
      if (ca.ma === 'O1') await donMoi('O1');
    }

    let id;
    await t.buoc('O3: (đơn O2 vừa thu) MẤT MẠNG → bấm "In hoá đơn" → máy chủ chưa ghi lần in', async () => {
      id = Number((await t.donSau(0)).id);
      await nc.setOffline(true);
      await trang.getByRole('button', { name: /^In hoá đơn/ }).click();
      await trang.waitForTimeout(3000);
      t.bang(0, await t.so('SELECT COUNT(*) FROM pos_invoice_logs WHERE order_id = ?', [id]), 'số lần in máy chủ ghi lúc mất mạng');
    }, { choDo: true });
    await t.buoc('O3: CÓ MẠNG lại → đóng lời lỗi, bấm lại "In hoá đơn" → máy chủ ghi ĐÚNG một lần in', async () => {
      await nc.setOffline(false);
      await trang.waitForTimeout(1500);
      const dong = trang.getByRole('button', { name: 'Đóng' });
      if (await dong.count()) await dong.first().click();
      if (!(await t.so('SELECT COUNT(*) FROM pos_invoice_logs WHERE order_id = ?', [id]))) await trang.getByRole('button', { name: /^In hoá đơn|^Xem \/ In lại/ }).first().click();
      await t.choIn(id, 1);
      await trang.waitForTimeout(1500);
    }, { choDo: true });
    t.ghiSo(soKhac('O3 in sau khi có mạng', { 'nhật ký in (máy chủ)': { so_in: await t.so('SELECT COUNT(*) FROM pos_invoice_logs WHERE order_id = ?', [id]) } }, { so_in: 1 },
      { so_in: 'Số lần in' }));
  },
};
