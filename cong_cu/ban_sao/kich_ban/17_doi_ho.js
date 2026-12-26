/** Hai hộ kinh doanh (DONVI-1a): chủ quán thêm hộ 2 trên Cài đặt › PIN chủ quán › Cài đặt riêng (+ PIN) → "Đổi hộ ngay" sang hộ 2 (+ PIN) → bán một đơn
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
    const moCaiDat = async () => {
      await trang.goto(t.goc + '/settings?the=pin');
      await trang.getByRole('button', { name: 'Vào Cài đặt riêng' }).click();
      await goPin();
      await trang.getByText('Đang bán:').waitFor();
    };
    const doiHo = async (id) => {   // nhãn lựa chọn: "Hộ <id> · <tên>" (HoKinhDoanh.jsx tenHo)
      await trang.getByLabel('Đổi sang hộ').selectOption(String(id));
      await trang.getByRole('button', { name: 'Đổi hộ ngay' }).click();
      await goPin();
      await t.thay(`Đang bán bằng Hộ ${id} · `);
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
    await t.buoc('chủ quán → PIN chủ quán › Cài đặt riêng (+ PIN) → Thêm hộ kinh doanh (tên, địa chỉ, MST) → Lưu + PIN → máy chủ có hộ 2', async () => {
      await t.dangNhap('owner');
      await moCaiDat();
      await trang.getByText('Lịch chuyển hộ theo giờ').waitFor();   // chủ quán 26.12: mục lịch luôn thấy, kể cả khi mới có một hộ
      await trang.getByText('Thêm hộ thứ hai ở trên thì đặt được').waitFor();
      await trang.getByRole('button', { name: 'Thêm hộ kinh doanh' }).click();
      // ô của hộ mới là ô CUỐI trang
      await trang.getByLabel('Tên hộ kinh doanh').last().fill(HO2.ten_ho_kd);
      await trang.getByLabel('Địa chỉ', { exact: true }).last().fill(HO2.dia_chi);
      await trang.getByLabel('Mã số thuế').last().fill(HO2.ma_so_thue);
      await trang.getByRole('button', { name: 'Lưu', exact: true }).last().click();
      await goPin();
      await trang.getByText(`MST ${HO2.ma_so_thue}`).waitFor();
      ho2 = await t.so('SELECT id FROM pos_ho_kd WHERE ten_ho_kd = ?', [HO2.ten_ho_kd]);
      t.dung(ho2 > 1, 'máy chủ chưa ghi hộ 2');
    });
    await t.buoc(`Đổi sang hộ ngay → chọn "${HO2.ten_ho_kd}" → PIN → "Đang bán" hiện hộ 2`, async () => {
      await doiHo(ho2);
      await trang.locator('b', { hasText: `Hộ ${ho2} · ${HO2.ten_ho_kd}` }).first().waitFor();
    });
    const hoDon1 = await banMot('K1');
    t.ghiSo(soKhac('K1 đơn bán lúc đang hộ 2', { 'đơn đã ghi (máy chủ)': { ho: hoDon1 } }, { ho: ho2 }, { ho: 'Hộ của đơn' }));
    await t.buoc('chủ quán đổi về hộ 1 (Đổi hộ ngay + PIN)', async () => {
      await moCaiDat();
      await doiHo(1);
    });
    const hoDon2 = await banMot('K2');
    t.ghiSo(soKhac('K2 đơn bán sau khi về hộ 1', { 'đơn đã ghi (máy chủ)': { ho: hoDon2 } }, { ho: 1 }, { ho: 'Hộ của đơn' }));
    // Cuối cùng (không ảnh hưởng hai đơn trên): đặt lịch chuyển hộ bằng tay trên màn → mở lại màn vẫn thấy đúng lịch.
    await t.buoc('Lịch chuyển hộ: Thêm giờ chuyển ×2 (06:00–12:00 hộ 1 · 12:00–19:00 hộ 2) → Lưu lịch + PIN → tải lại màn thấy đúng', async () => {
      await moCaiDat();
      await trang.getByText('Chưa đặt giờ chuyển nào.').waitFor();
      const dong = [['12:00', 1], ['19:00', ho2]];
      for (let i = 0; i < dong.length; i++) {
        await trang.getByRole('button', { name: 'Thêm giờ chuyển' }).click();
        await trang.getByLabel(`Đến (khung ${i + 1})`).fill(dong[i][0]);
        await trang.getByLabel(`Hộ (khung ${i + 1})`).selectOption(String(dong[i][1]));
      }
      await trang.getByRole('button', { name: 'Lưu lịch' }).click();
      await goPin();
      await t.thay('Đã lưu lịch chuyển hộ');
      await moCaiDat();
      const doc = async (nhan) => trang.getByLabel(nhan).inputValue();
      const co = [];
      for (const i of [1, 2]) co.push([await doc(`Từ (khung ${i})`), await doc(`Đến (khung ${i})`), await doc(`Hộ (khung ${i})`)].join(' '));
      t.dung(co.join(' | ') === `06:00 12:00 1 | 12:00 19:00 ${ho2}`, `lịch đọc lại: ${co.join(' | ')}`);
    });
  },
};
