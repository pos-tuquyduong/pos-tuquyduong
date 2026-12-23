/** Hai hộ kinh doanh (DONVI-1a): chủ quán thêm hộ 2 trên Cài đặt › Thông tin quán (+ PIN) → "Đổi hộ ngay" sang hộ 2 (+ PIN) → bán một đơn
 *  → máy chủ ghi đơn vào hộ 2; đổi về hộ 1 → đơn sau vào hộ 1. So: hộ của đơn ở máy chủ (pos_orders.ho_id) + chữ "Đang bán" trên Cài đặt.
 *  Kế hoạch ghi "tên / MST hộ trên tờ in" — tờ in hiện KHÔNG in ô pháp lý (client/src/utils/thongTinQuan.js: ô phapLy không có `hoaDon`) →
 *  so hộ của đơn thay; lệch kế hoạch ghi Phát hiện trong trang_thai. */
const { soKhac } = require('../quay.js');

const HO2 = { ten_ho_kd: 'Hộ bản sao số 2', dia_chi: 'Số 2 Đường Bản Sao, Hà Nội', ma_so_thue: '0109999999' };

module.exports = {
  ten: 'Đổi hộ kinh doanh — đơn ghi đúng hộ đang bán',
  DON: [],
  async chay(t) {
    const { trang } = t;
    const goPin = async () => {
      await trang.getByPlaceholder('PIN chủ quán').fill(t.PIN_CHU);
      await trang.getByRole('button', { name: 'Xác nhận', exact: true }).click();
    };
    const khung = () => trang.locator('.card').filter({ has: trang.locator('.card-title', { hasText: /^\s*Hộ kinh doanh\s*$/ }) });   // hộp Thông tin quán phía trên có ô cùng tên
    const moCaiDat = async () => {
      await trang.goto(t.goc + '/settings?the=gioHoatDong');
      await trang.getByText('Đang bán:').waitFor();
    };
    const doiHo = async (ten) => {
      await trang.getByLabel('Đổi sang hộ').selectOption({ label: ten });
      await trang.getByRole('button', { name: 'Đổi hộ ngay' }).click();
      await goPin();
      await t.thay(`Đang bán bằng ${ten}`);
    };
    const banMot = async (ma) => {
      const kh = await t.K.khach({});
      let id;
      await t.buoc(`${ma}: Bán hàng → chọn khách, một ly → Tiền mặt · Đúng tiền → Đã nhận tiền`, async () => {
        await trang.goto(t.goc + '/');
        await trang.getByPlaceholder('Tìm khách: SĐT hoặc tên').waitFor();
        const neo = await t.idCuoi();
        await t.chonKhach(kh.sdt);
        await t.themDong({ mon: 'A', sl: 1 });
        await t.moGio();
        await trang.getByRole('button', { name: 'Tiền mặt', exact: true }).click();
        await trang.locator('.bh-to button', { hasText: 'Đúng tiền' }).click();
        await trang.getByRole('button', { name: 'Đã nhận tiền' }).click();
        await t.thay(/Đã thanh toán · đơn #/);
        id = Number((await t.donSau(neo)).id);
      });
      return t.so('SELECT ho_id FROM pos_orders WHERE id = ?', [id]);
    };

    let ho2;
    await t.buoc('chủ quán → Cài đặt › Thông tin quán → Thêm hộ kinh doanh (tên, địa chỉ, MST) → Lưu + PIN → máy chủ có hộ 2', async () => {
      await t.dangNhap('owner');
      await moCaiDat();
      await khung().getByRole('button', { name: 'Thêm hộ kinh doanh' }).click();
      await khung().getByLabel('Tên hộ kinh doanh').fill(HO2.ten_ho_kd);
      await khung().getByLabel('Địa chỉ', { exact: true }).fill(HO2.dia_chi);
      await khung().getByLabel('Mã số thuế').fill(HO2.ma_so_thue);
      await khung().getByRole('button', { name: 'Lưu', exact: true }).click();
      await goPin();
      await trang.getByText(`MST ${HO2.ma_so_thue}`).waitFor();
      ho2 = await t.so('SELECT id FROM pos_ho_kd WHERE ten_ho_kd = ?', [HO2.ten_ho_kd]);
      t.dung(ho2 > 1, 'máy chủ chưa ghi hộ 2');
    });
    await t.buoc(`Đổi sang hộ ngay → chọn "${HO2.ten_ho_kd}" → PIN → "Đang bán" hiện hộ 2`, async () => {
      await doiHo(HO2.ten_ho_kd);
      await trang.locator('b', { hasText: HO2.ten_ho_kd }).first().waitFor();
    });
    const hoDon1 = await banMot('K1');
    t.ghiSo(soKhac('K1 đơn bán lúc đang hộ 2', { 'đơn đã ghi (máy chủ)': { ho: hoDon1 } }, { ho: ho2 }, { ho: 'Hộ của đơn' }));
    await t.buoc('chủ quán đổi về hộ 1 (Đổi hộ ngay + PIN)', async () => {
      await moCaiDat();
      const ten1 = (await trang.getByLabel('Đổi sang hộ').locator('option').nth(1).innerText()).trim();
      await doiHo(ten1);
    });
    const hoDon2 = await banMot('K2');
    t.ghiSo(soKhac('K2 đơn bán sau khi về hộ 1', { 'đơn đã ghi (máy chủ)': { ho: hoDon2 } }, { ho: 1 }, { ho: 'Hộ của đơn' }));
  },
};
