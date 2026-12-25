/** Wifi quầy chập chờn (Q6 đã duyệt: cắt mạng MÁY QUẦY 5 giây — `setOffline` của trình duyệt; máy chủ vẫn chạy).
 *  O1 mất mạng TRƯỚC khi bấm "Đã nhận tiền" → màn báo lỗi, máy chủ chưa có đơn → có mạng lại, bấm lại → đúng một đơn.
 *  O2 bấm "Đã nhận tiền" rồi mất mạng NGAY (lệnh có thể đã tới máy chủ hoặc chưa) → có mạng lại, nhân viên làm tiếp (bấm lại nếu màn chưa xong)
 *     → đúng một đơn, tiền tính một lần (KET-NOI-1: đường ghi tiền không tự gửi lại khi không có mã chống trùng).
 *  O3 bấm "In hoá đơn" lúc mất mạng → giấy vẫn in (InvoicePrint.jsx: lỗi ghi nhật ký không chặn in — luật 5 lệnh in không mất); có mạng lại máy
 *     KHÔNG tự in lại / tự gửi lại (so PHẦN TĂNG của nhật ký in sau 5 giây có mạng = 0); in lại tay → tờ "IN LẠI · LẦN 2", máy chủ ghi thêm một lần.
 *     Số lần máy chủ ghi LÚC mất mạng chỉ là quan sát (hôm nay 0 — Phát hiện chờ chủ quán), KHÔNG khoá ở đây. */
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

    let khO2;
    for (const ca of [{ ma: 'O1', truoc: true }, { ma: 'O2', truoc: false }]) {
      const don = { gio: [{ mon: 'A', sl: 1 }], quay: { cach: 'tien_mat' } };
      const kh = await t.K.khach({});
      khO2 = kh;
      const tt = t.tt(don, kh);
      const truoc = await t.doc.chup(kh);
      let luc;
      await t.soSau(() => t.buoc(`${ca.ma}: chọn khách, món → Tiền mặt · Đúng tiền → ${ca.truoc ? 'MẤT MẠNG → bấm "Đã nhận tiền"' : 'bấm "Đã nhận tiền" → MẤT MẠNG ngay'} (5 giây)`, async () => {
        await banTienMat(kh, don.gio);
        const nut = trang.getByRole('button', { name: 'Đã nhận tiền' });
        if (ca.truoc) { await nc.setOffline(true); await nut.click(); } else { await nut.click(); await nc.setOffline(true); }
        luc = await soDon(kh.sdt);
        await trang.waitForTimeout(5000);
      }, { choDo: true }), () => ca.truoc && luc !== undefined && t.ghiSo(soMong(`${ca.ma} lúc mất mạng`, { 'sổ đơn (máy chủ)': { so_don: luc } }, { so_don: 0 })));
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
    const soIn = () => t.so('SELECT COUNT(*) FROM pos_invoice_logs WHERE order_id = ?', [id]);
    let lucMat;
    await t.buoc('O3: (đơn O2 vừa thu) MẤT MẠNG → bấm "In hoá đơn" → giấy vẫn in (lệnh in không mất), màn chuyển "Xem / In lại hoá đơn"', async () => {
      id = await t.so("SELECT id FROM pos_orders WHERE customer_phone = ? AND status <> 'cancelled' ORDER BY id DESC LIMIT 1", [khO2.sdt]);
      await nc.setOffline(true);
      await trang.getByRole('button', { name: /^In hoá đơn/ }).click();
      await trang.getByRole('button', { name: /^Xem \/ In lại hoá đơn/ }).waitFor();
      lucMat = await soIn();
    }, { choDo: true });
    let sauCho;
    await t.buoc('O3: CÓ MẠNG lại, chờ 5 giây → máy KHÔNG tự in lại / tự gửi lại', async () => {
      await nc.setOffline(false);
      await trang.waitForTimeout(5000);
      sauCho = await soIn();
    });
    t.ghiSo(soKhac('O3 có mạng lại 5 giây (không tự gửi lại lệnh in)', { 'nhật ký in (máy chủ)': { so_in_them: sauCho - lucMat } },
      { so_in_them: 0 }, { so_in_them: 'Số lần in máy chủ ghi THÊM sau khi có mạng' }));
    await t.buoc('O3: nhân viên bấm "Xem / In lại hoá đơn" → tờ ghi "IN LẠI · LẦN 2" → In lại → máy chủ ghi một lần in', async () => {
      await trang.getByRole('button', { name: /^Xem \/ In lại hoá đơn/ }).click();
      await t.thay('IN LẠI · LẦN 2');
      await trang.getByRole('button', { name: /In lại$/ }).last().click();
      await t.choIn(id, sauCho + 1);
      await trang.waitForTimeout(1000);
    });
    t.ghiSo(soKhac('O3 in lại khi có mạng', { 'nhật ký in (máy chủ)': { so_in_lai: (await soIn()) - sauCho } }, { so_in_lai: 1 },
      { so_in_lai: 'Số lần in máy chủ ghi THÊM khi in lại' }));   // so PHẦN TĂNG — số lúc mất mạng không khoá ở đây (soát vòng 2)
  },
};
