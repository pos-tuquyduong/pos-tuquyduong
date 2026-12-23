/** Giờ vàng đổi khi giỏ đang mở: V1 giỏ mở lúc chưa có Giờ vàng → chủ quán bật → thu; V2 giỏ mở lúc đang Giờ vàng → chủ quán tắt → thu.
 *  Luật: quầy bấm thu theo số cũ → máy chủ từ chối, chưa ghi đơn, màn báo "Giá … vừa thay đổi"; giỏ tính lại → thu lại → màn và đơn máy chủ
 *  cùng số của giá mới. Số giỏ lúc mở so trọng tài của giá lúc mở. App: báo giá → Giờ vàng đổi → đặt với tổng cũ → máy chủ từ chối 409 GIA_DA_DOI, báo giá lại rồi đặt được. */
const { soKhac, docSo, soMong } = require('../quay.js');
const { mong } = require('../../khop/so.js');
const { datApp } = require('../../khop/dat.js');

const GV = { A: { pt: 20 } };
const DON = [
  { ma: 'V1', ten: 'giỏ mở khi chưa Giờ vàng → chủ quán BẬT → thu tiền mặt', khach: {}, gio: [{ mon: 'A', sl: 2 }, { mon: 'C', sl: 1 }], quay: { cach: 'tien_mat' },
    gv: GV, luc_mo: null },
  { ma: 'V2', ten: 'giỏ mở trong Giờ vàng → chủ quán TẮT → thu tiền mặt', khach: {}, gio: [{ mon: 'A', sl: 2 }], quay: { cach: 'tien_mat' }, gv: null, luc_mo: GV },
];

module.exports = {
  ten: 'Giờ vàng bật / tắt khi giỏ đang mở — màn lúc thu, đơn máy chủ và App cùng một giá',
  DON,
  async chay(t) {
    const { trang } = t;
    await t.buoc('chủ quán đăng nhập → màn Bán hàng', async () => {
      await t.dangNhap('owner');
      await trang.getByPlaceholder('Tìm khách: SĐT hoặc tên').waitFor();
    });
    const docGio = async (tt) => {
      const g = { tam_tinh: await docSo(t, t.dongTien('Tạm tính')), tong: await docSo(t, t.dongTien(/^Phải trả/)) };
      if (tt.giam_gv) g.giam_gv = -(await docSo(t, t.dongTien('Giảm Giờ vàng'), 3000));
      return g;
    };
    const thuDungTien = async () => {
      await trang.getByRole('button', { name: 'Tiền mặt', exact: true }).click();
      await trang.locator('.bh-to button', { hasText: 'Đúng tiền' }).click();
      await trang.getByRole('button', { name: 'Đã nhận tiền' }).click();
    };
    for (const don of DON) {
      await t.K.gioVang(don.luc_mo);
      const kh = await t.K.khach(don.khach);
      const ttMo = t.tt({ ...don, gv: don.luc_mo }, kh);
      const tt = t.tt(don, kh);
      t.don = null;   // không so lại đơn lượt trước khi bước thu hỏng
      let truoc;
      let neo;
      let gioMo;
      let gioSau;
      await t.soSau(() => t.buoc(`${don.ma}: ${don.ten} — chọn khách, chọn món → số giỏ theo giá lúc mở`, async () => {
        truoc = await t.doc.chup(kh);
        neo = await t.idCuoi();
        await t.chonKhach(kh.sdt);
        for (const g of don.gio) await t.themDong(g);
        await t.moGio();
        gioMo = await docGio(ttMo);
      }), () => gioMo && t.ghiSo(soMong(`${don.ma} giỏ lúc mở`, { 'màn Bán hàng': gioMo }, mong(ttMo, null))));   // đối số 2 của mong là phí giao (khop/so.js) — đơn quầy không giao
      await t.buoc(`${don.ma}: chủ quán ${don.gv ? 'BẬT' : 'TẮT'} Giờ vàng → quầy bấm thu theo số cũ → máy chủ từ chối, màn báo "Giá … vừa thay đổi", chưa có đơn`, async () => {
        await t.K.gioVang(don.gv);
        await thuDungTien();
        await t.thay('Giá hoặc số dư vừa thay đổi');
        t.bang(0, await t.so('SELECT COUNT(*) FROM pos_orders WHERE id > ?', [neo]), 'số đơn máy chủ ghi');
      }, { choDo: true });   // dải đỏ là CHỦ Ý ở bước này
      await t.soSau(() => t.buoc(`${don.ma}: giỏ tự tính lại theo giá mới → thu lại → Đã thanh toán`, async () => {
        await trang.getByRole('button', { name: 'Đóng' }).first().click();
        for (let i = 0; i < 25; i++) {   // giỏ hỏi lại máy chủ sau lần từ chối — chờ số "Phải trả" đổi sang giá mới
          gioSau = await docGio(tt);
          if (gioSau.tong === tt.tong) break;
          await trang.waitForTimeout(200);
        }
        await thuDungTien();
        await t.thay(/Đã thanh toán · đơn #/);
        t.don = await t.donSau(neo);
      }), () => t.soDonMan(`${don.ma} quầy`, t.don ? Number(t.don.id) : 0, tt, truoc, kh, gioSau ? { 'màn Bán hàng (sau khi tính lại)': gioSau } : {}));
      await t.buoc(`${don.ma}: Đơn mới`, async () => {
        await trang.getByRole('button', { name: 'Đơn mới' }).click();
        await trang.getByPlaceholder('Tìm khách: SĐT hoặc tên').waitFor();
      });
    }
    let kq;
    await t.buoc('App: báo giá (chưa Giờ vàng) → chủ quán bật Giờ vàng → đặt với tổng cũ → máy chủ 409 GIA_DA_DOI → báo giá lại → đặt được', async () => {
      await t.K.gioVang(null);
      const kh = await t.K.khach({ vi: 500000 });
      kq = await datApp(t.K, [{ mon: 'A', sl: 2 }], kh, { tra: { cach_tra: 'vi', truocDat: async (K) => K.gioVang(GV) } });
      t.dung(kq.lanDau, 'không có lần đặt với giá cũ');
    });
    t.ghiSo(soKhac('V3 App đặt với giá cũ', { 'trả lời lần đặt giá cũ': { status: kq.lanDau.status, code: kq.lanDau.code }, 'lần đặt sau báo giá lại': { ok: kq.ok } },
      { status: 409, code: 'GIA_DA_DOI', ok: true }, { status: 'Mã HTTP', code: 'Mã lỗi', ok: 'Ra đơn' }));
    await t.K.gioVang(null);
  },
};
