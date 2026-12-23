/** Huỷ và hoàn tiền trên màn 📦 Đơn (chủ quán): bán trên màn Bán hàng như thường, rồi huỷ (khách có tài khoản → toàn bộ đã trả vào tài khoản; vãng lai →
 *  báo cáo bỏ đơn) và hoàn tiền ba cách (vào tài khoản · tiền mặt · chuyển khoản) với PIN chủ quán. Số mong: trọng tài KHOP-TIEN-1 (tienHuy,
 *  diemThuKhiHoan) — ví, điểm, báo cáo ngày, hoàn trả. Làm lại ly: tiền / điểm / báo cáo KHÔNG đổi, máy chủ ghi một lượt làm lại.
 *  BỎ QUA có lý do: đổi cách trả sau bán và hoàn tác 5 giây — màn quầy chưa có nút (`grep "doi-cach-tra\|Hoàn tác" client/src` 23.12 chỉ ra
 *  Settings / css); cửa API đổi cách trả đã được khop D35 thử. */
const { banDon } = require('../quay.js');
const { tienHuy, diemThuKhiHoan } = require('../../khop/trong_tai.js');
const { soMong } = require('../../khop/so.js');

const HUY = [
  { ma: 'H1', ten: 'khách có tài khoản, trừ tài khoản + tiền mặt lẻ vào ví → huỷ: mọi tiền đã trả vào tài khoản, thu điểm', khach: { vi: 30000 },
    gio: [{ mon: 'A', sl: 2 }, { mon: 'C', sl: 1 }], quay: { cach: 'tien_mat', tru_vi: true } },
  { ma: 'H2', ten: 'vãng lai tiền mặt → huỷ: báo cáo ngày bỏ đơn', khach: null, gio: [{ mon: 'B', sl: 1 }], quay: { cach: 'tien_mat' } },
];
const HOAN = [
  { ma: 'H3', cach: 'vao_vi', so: 20000, ten: 'hoàn 20.000đ vào tài khoản', khach: {}, gio: [{ mon: 'A', sl: 2 }, { mon: 'B', sl: 1 }], quay: { cach: 'tien_mat' } },
  { ma: 'H4', cach: 'tien_mat', so: 15000, ten: 'hoàn 15.000đ tiền mặt', khach: {}, gio: [{ mon: 'A', sl: 1 }, { mon: 'C', sl: 1 }], quay: { cach: 'ck_tay' } },
  { ma: 'H5', cach: 'chuyen_khoan', so: 10000, ten: 'hoàn 10.000đ chuyển khoản', khach: { hang: 'vang' }, gio: [{ mon: 'B', sl: 2 }], quay: { cach: 'ck_tay' } },
];
const LAM_LAI = { ma: 'H6', ten: 'Làm lại 1 ly pha nhầm — không thu thêm, tiền và điểm không đổi', khach: {}, gio: [{ mon: 'A', sl: 2 }], quay: { cach: 'tien_mat' } };
const TEN_CACH = { vao_vi: 'Vào tài khoản', tien_mat: 'Tiền mặt', chuyen_khoan: 'Chuyển khoản' };

module.exports = {
  ten: 'Huỷ đơn và hoàn tiền ba cách trên màn Đơn',
  DON: [...HUY, ...HOAN, LAM_LAI],
  async chay(t) {
    const { trang } = t;
    const hop = () => trang.locator('div[style*="position: fixed"]').filter({ hasText: 'Tổng cộng:' });
    const moDon = async (d) => {
      await trang.goto(t.goc + '/orders');
      await trang.locator('#tim-don').fill(d.code);
      await trang.getByTitle('Xem chi tiết').first().click();
      await hop().getByText(d.code).first().waitFor();
    };
    const veBanHang = async () => {
      await trang.goto(t.goc + '/');
      await trang.getByPlaceholder('Tìm khách: SĐT hoặc tên').waitFor();
    };
    const hoanTra = async () => Number((await t.ctx.goi('chu', 'GET', '/reports/daily')).hoan_tra?.tong) || 0;
    await t.buoc('chủ quán đăng nhập → màn Bán hàng', async () => {
      await t.dangNhap('owner');
      await trang.getByPlaceholder('Tìm khách: SĐT hoặc tên').waitFor();
    });
    for (const don of HUY) {
      const kh = don.khach === null ? null : await t.K.khach(don.khach);
      const { tt, don: d } = await banDon(t, don, kh);
      const truoc = await t.doc.chup(kh);
      await t.buoc(`${don.ma}: 📦 Đơn → mở đơn → Huỷ đơn → lý do "Khách đổi ý" → máy chủ: đã huỷ`, async () => {
        await moDon(d);
        await trang.getByRole('button', { name: 'Huỷ đơn' }).first().click();
        await trang.getByRole('button', { name: 'Khách đổi ý' }).click();
        await trang.getByRole('button', { name: 'Huỷ đơn', exact: true }).last().click();
        for (let i = 0; i < 50 && (await t.m.db.queryOne('SELECT status FROM pos_orders WHERE id = ?', [d.id])).status !== 'cancelled'; i++) await trang.waitForTimeout(200);
        t.bang('cancelled', (await t.m.db.queryOne('SELECT status FROM pos_orders WHERE id = ?', [d.id])).status, 'trạng thái đơn');
      });
      const sau = await t.doc.chup(kh);
      const h = tienHuy({ truVi: tt.tru_vi, truViMe: tt.tru_vi_me, tienMatThu: tt.tien_mat_thu, lamTron: tt.lam_tron, tienLe: tt.tien_le, chuyenKhoan: tt.chuyen_khoan, coTk: !!kh });
      const noi = { 'báo cáo ngày': { bc_tong: sau.bc.tong - truoc.bc.tong }, ...(kh ? { 'sổ ví': { tien_ve_vi: sau.vi - truoc.vi }, 'sổ điểm': { diem_doi: sau.diem - truoc.diem } } : {}) };
      t.ghiSo(soMong(`${don.ma} huỷ`, noi, { bc_tong: -tt.tong, tien_ve_vi: h.vaoTk, diem_doi: -tt.diem }));
      await t.buoc(`${don.ma}: về màn Bán hàng`, veBanHang);
    }
    for (const don of HOAN) {
      const kh = await t.K.khach(don.khach);
      const { tt, don: d } = await banDon(t, don, kh);
      const truoc = await t.doc.chup(kh);
      const ht0 = await hoanTra();
      await t.buoc(`${don.ma}: 📦 Đơn → mở đơn → ↩ Hoàn tiền → ${don.ten} + PIN chủ quán → Hoàn ngay`, async () => {
        await moDon(d);
        await trang.getByRole('button', { name: '↩ Hoàn tiền' }).click();
        await trang.getByPlaceholder('Số tiền hoàn (vd 25.000)').fill(String(don.so));
        await trang.getByPlaceholder('Lý do hoàn (bắt buộc)').fill('Bản sao: khách phàn nàn một ly');
        await trang.getByRole('button', { name: TEN_CACH[don.cach], exact: true }).click();
        if (don.cach === 'chuyen_khoan') {
          await trang.getByPlaceholder('Số tài khoản khách').fill('0123456789');
          await trang.getByPlaceholder('Ngân hàng').fill('Ngân hàng giả');
        }
        await trang.getByPlaceholder('PIN chủ quán').fill(t.PIN_CHU);
        await trang.getByRole('button', { name: 'Hoàn ngay' }).click();
        for (let i = 0; i < 50 && !(await t.so('SELECT COUNT(*) FROM pos_hoan_tien WHERE order_id = ?', [d.id])); i++) await trang.waitForTimeout(200);
        t.bang(don.so, await t.so('SELECT COALESCE(SUM(so_tien), 0) FROM pos_hoan_tien WHERE order_id = ?', [d.id]), 'máy chủ ghi khoản hoàn');
      });
      const sau = await t.doc.chup(kh);
      const tienTinhDiem = tt.tong - tt.qua_dung - tt.phi_khach;
      const noi = { 'sổ ví': { tien_ve_vi: sau.vi - truoc.vi }, 'sổ điểm': { diem_doi: sau.diem - truoc.diem },
        'báo cáo ngày': { bc_tong: sau.bc.tong - truoc.bc.tong, hoan_tra: (await hoanTra()) - ht0 } };
      t.ghiSo(soMong(`${don.ma} hoàn ${don.cach}`, noi, { tien_ve_vi: don.cach === 'vao_vi' ? don.so : 0,
        diem_doi: -diemThuKhiHoan(tt.diem, don.so, tienTinhDiem, truoc.diem), bc_tong: 0, hoan_tra: don.so }));
      await t.buoc(`${don.ma}: về màn Bán hàng`, veBanHang);
    }
    {
      const don = LAM_LAI;
      const kh = await t.K.khach(don.khach);
      const { don: d } = await banDon(t, don, kh);
      const truoc = await t.doc.chup(kh);
      await t.buoc(`${don.ma}: 📦 Đơn → mở đơn → ↻ Làm lại → tích ly, lý do "Pha nhầm" → In phiếu làm lại → máy chủ ghi một lượt`, async () => {
        await moDon(d);
        await trang.getByRole('button', { name: '↻ Làm lại' }).click();
        await trang.locator('label').filter({ hasText: '×' }).locator('input[type="checkbox"]').first().check();   // ô của dòng ly (trang còn ô "Máy ở quán" phía sau)
        await trang.getByRole('button', { name: 'Pha nhầm', exact: true }).click();
        await trang.getByRole('button', { name: '🖨 In phiếu làm lại' }).click();
        for (let i = 0; i < 50 && !(await t.so('SELECT COUNT(*) FROM kho_lam_lai WHERE don_hang_id = ?', [d.id])); i++) await trang.waitForTimeout(200);
        t.bang(1, await t.so('SELECT COUNT(*) FROM kho_lam_lai WHERE don_hang_id = ?', [d.id]), 'số lượt làm lại máy chủ ghi');
      });
      const sau = await t.doc.chup(kh);
      t.ghiSo(soMong(`${don.ma} làm lại`, { 'sổ ví': { vi_doi: sau.vi - truoc.vi }, 'sổ điểm': { diem_doi: sau.diem - truoc.diem },
        'báo cáo ngày': { bc_tong: sau.bc.tong - truoc.bc.tong } }, { vi_doi: 0, diem_doi: 0, bc_tong: 0 }));
    }
  },
};
