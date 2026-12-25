/** Bán thứ KHÔNG phải ly trên màn Bán hàng: gói Nạp tiền (tài khoản nhận vao_tk), thẻ hạng Vàng (khách lên hạng), Gift card (máy chủ phát một mã
 *  đúng mệnh giá); rồi một bill vãng lai tròn lên → khách mới nhập mã bill qua cửa App `/api/kh/nhap-ma-bill` (điểm × hệ số + tiền thừa vào tài khoản).
 *  Gói / mệnh giá / giá thẻ: bản sao TỰ cài qua đúng cửa chủ quán dùng (+ PIN). Số mong: số tự cài và trọng tài (`diemMaBill`) — không lấy số máy chủ trả. */
const { banDon, docSo, soKhac, soMong } = require('../quay.js');
const { diemMaBill } = require('../../khop/trong_tai.js');
const { HE_SO_MA_BILL } = require('../../khop/dung.js');

const NAP = { ten: 'Nạp bản sao 200k', khach_tra: 200000, vao_tk: 220000 };
const GIFT = { ten: 'Gift bản sao 100k', khach_tra: 100000, vao_tk: 100000 };
const THE = { so_thang: 1, gia: 100000 };
const MA_BILL = { ma: 'G4', ten: 'vãng lai tròn lên — bill có mã nhận điểm', khach: null, gio: [{ mon: 'A', sl: 1, topping: [{ mon: 'T2', phan: 1 }] }, { mon: 'C', sl: 1 }],
  quay: { cach: 'tien_mat', khach_dua: 100000 } };

module.exports = {
  ten: 'Thẻ hạng, nạp tài khoản, Gift card, mã bill nhận điểm trong App',
  DON: [MA_BILL],
  async chay(t) {
    const { trang } = t;
    await t.buoc('chủ quán cài gói Nạp, mệnh giá Gift card, gói thẻ Vàng 1 tháng (cửa máy chủ + PIN) → đăng nhập nhân viên', async () => {
      const ok = (r, viec) => t.dung(r.status === 200, `${viec}: máy chủ từ chối HTTP ${r.status} ${r.code || ''} ${r.error || ''}`);
      ok(await t.ctx.goi('chu', 'POST', '/goi-nap', { ...NAP, pin: t.PIN_CHU }), 'thêm gói nạp');
      ok(await t.ctx.goi('chu', 'POST', '/gift-card/menh-gia', { ...GIFT, pin: t.PIN_CHU }), 'thêm mệnh giá gift');
      const ds = (await t.ctx.goi('chu', 'GET', '/tiers')).data?.tiers || [];
      const vang = ds.find((h) => Number(h.id) === Number(t.K.hang.vang));
      t.dung(vang, 'không thấy hạng Vàng của bản sao');
      ok(await t.ctx.goi('chu', 'PUT', '/tiers', { pin: t.PIN_CHU, tiers: [{ id: vang.id, name: vang.name, discount_percent: vang.discount_percent,
        special_discount_percent: vang.special_discount_percent, sort_order: vang.sort_order, cach_co: 'ban', goi: [{ ...THE, bat: true }] }] }), 'đặt gói thẻ Vàng');
      await t.dangNhap('staff');
      await trang.getByPlaceholder('Tìm khách: SĐT hoặc tên').waitFor();
    });

    /** Chạm một ô của tab đặc biệt → giỏ → Tiền mặt · Đúng tiền → Đã nhận tiền. Trả số "Phải trả" trên màn và đơn máy chủ.
     *  Bước hỏng (vd máy chủ từ chối) thì số "Phải trả" đã đọc VẪN được so với tongMong trước khi lỗi ném tiếp (soát vòng 3). */
    const banO = async (ma, kh, tab, tenO, tongMong) => {
      let phaiTra;
      let d;
      await t.soSau(() => t.buoc(`${ma}: ${kh ? 'chọn khách → ' : ''}tab ${tab} → "${tenO}" → Tiền mặt · Đúng tiền → Đã nhận tiền`, async () => {
        const neo = await t.idCuoi();
        if (kh) await t.chonKhach(kh.sdt);
        await trang.getByRole('button', { name: tab }).click();
        await trang.locator('.bh-mon', { hasText: tenO }).first().click();
        await t.moGio();
        phaiTra = await docSo(t, t.dongTien(/^Phải trả/));
        await trang.getByRole('button', { name: 'Tiền mặt', exact: true }).click();
        await trang.locator('.bh-to button', { hasText: 'Đúng tiền' }).click();
        await trang.getByRole('button', { name: 'Đã nhận tiền' }).click();
        await t.thay(/Đã thanh toán · đơn #/);
        d = await t.donSau(neo);
      }), async () => {
        if (!d && phaiTra !== undefined) t.ghiSo(soMong(`${ma} (bước hỏng)`, { 'màn Bán hàng': { tong: phaiTra } }, { tong: tongMong }));
      });
      return { phaiTra, d };
    };
    const donMoi = (ma) => t.buoc(`${ma}: Đơn mới`, async () => {
      await trang.getByRole('button', { name: 'Đơn mới' }).click();
      await trang.getByPlaceholder('Tìm khách: SĐT hoặc tên').waitFor();
    });

    {   // G1 nạp
      const kh = await t.K.khach({});
      const truoc = await t.doc.chup(kh);
      const { phaiTra, d } = await banO('G1', kh, 'Nạp tiền', NAP.ten, NAP.khach_tra);
      const sau = await t.doc.chup(kh);
      t.ghiSo(soMong('G1 nạp', { 'màn Bán hàng': { tong: phaiTra }, 'đơn đã ghi': { tong: Number(d.total) }, 'sổ ví': { tien_ve_vi: sau.vi - truoc.vi } },
        { tong: NAP.khach_tra, tien_ve_vi: NAP.vao_tk }));
      await donMoi('G1');
    }
    {   // G2 thẻ Vàng
      const kh = await t.K.khach({});
      const { phaiTra, d } = await banO('G2', kh, 'Thẻ thành viên', `Vàng · ${THE.so_thang} tháng`, THE.gia);
      const mua = await t.so('SELECT COUNT(*) FROM pos_membership_purchases WHERE customer_phone = ? AND tier_id = ? AND order_id = ?', [kh.sdt, t.K.hang.vang, d.id]);
      t.ghiSo(soMong('G2 thẻ Vàng', { 'màn Bán hàng': { tong: phaiTra }, 'đơn đã ghi': { tong: Number(d.total) } }, { tong: THE.gia }));
      t.ghiSo(soKhac('G2 thẻ Vàng', { 'sổ thẻ máy chủ': { so_the: mua } }, { so_the: 1 }, { so_the: 'Số thẻ Vàng ghi cho khách' }));
      await donMoi('G2');
    }
    {   // G3 gift
      const { phaiTra, d } = await banO('G3', null, 'Gift card', GIFT.ten, GIFT.khach_tra);
      const g = await t.m.db.queryOne('SELECT COUNT(*) AS n, COALESCE(SUM(vao_tk), 0) AS vao FROM pos_gift_card WHERE order_id = ?', [d.id]);
      t.ghiSo(soMong('G3 gift card', { 'màn Bán hàng': { tong: phaiTra }, 'đơn đã ghi': { tong: Number(d.total) } }, { tong: GIFT.khach_tra }));
      t.ghiSo(soKhac('G3 gift card', { 'sổ gift card máy chủ': { so_the: Number(g.n), vao_tk: Number(g.vao) } }, { so_the: 1, vao_tk: GIFT.vao_tk },
        { so_the: 'Số gift card phát', vao_tk: 'Mệnh giá vào tài khoản' }));
      await donMoi('G3');
    }
    {   // G4 mã bill
      const { tt, don: d } = await banDon(t, MA_BILL, null);
      let noi;
      await t.buoc('G4: khách mới mở App → nhập mã 8 số in trên bill (cửa /api/kh/nhap-ma-bill) → điểm × hệ số + tiền thừa vào tài khoản', async () => {
        const ma = (await t.m.db.queryOne('SELECT code FROM pos_signup_codes WHERE order_id = ? ORDER BY id LIMIT 1', [d.id]))?.code;
        t.dung(ma, 'bill vãng lai không có mã nhận điểm');
        const kh2 = await t.K.khach({});
        const truoc = await t.doc.chup(kh2);
        const r = await t.m.goiKh(kh2.tk, 'POST', '/nhap-ma-bill', { ma });
        t.dung(r.status === 200, `máy chủ từ chối mã bill: HTTP ${r.status} ${r.code || ''} ${r.error || ''}`);
        const sau = await t.doc.chup(kh2);
        noi = { 'sổ ví': { tien_ve_vi: sau.vi - truoc.vi }, 'sổ điểm': { diem_doi: sau.diem - truoc.diem }, 'trả lời nhập mã': { tien_ve_vi: r.tien_thua, diem_doi: r.diem } };
      });
      t.ghiSo(soMong('G4 mã bill', noi, { tien_ve_vi: tt.tien_le === 'cho' ? tt.lam_tron : 0, diem_doi: diemMaBill(tt.diem, HE_SO_MA_BILL) }));   // sau bước: gắn vào bước vừa xong
    }
  },
};
