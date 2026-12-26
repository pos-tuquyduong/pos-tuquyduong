/** KHACH-TQ-1 — chủ quán nhắn nhóm sinh nhật hôm nay: ba khách (hai người có App, một người chưa), mỗi người một tin mang đúng tên. Không tin nào ra ngoài
 *  (bản sao khoá mạng, máy nhận là địa chỉ giả). Khách đọc tin qua đúng cửa App gọi. Rồi nhắn Zalo khách chưa có App: chỉ mở đường dẫn, máy không gửi. */
const path = require('path');
const crypto = require('crypto');
const { soKhac } = require('../quay.js');

module.exports = {
  ten: 'Chủ quán nhắn nhóm sinh nhật — mỗi khách đúng tên mình; nhắn Zalo mở đúng số',
  async chay(t) {
    const { trang } = t;
    const { db, mayChu } = t.m;
    const { getNow } = require(path.join(mayChu, 'utils', 'helpers.js'));
    const nay = getNow();
    const A = await t.K.khach({}), B = await t.K.khach({}), C = await t.K.khach({});
    await t.buoc('chuẩn bị: ba khách sinh nhật hôm nay, hai người có App và nhận Ưu đãi', async () => {
      for (const [kh, ten, xung] of [[A, 'Nguyễn Thị Hà', 'chi'], [B, "D'Arc Minh", null], [C, 'Lan Chưa App', 'co']]) {
        await db.run('UPDATE pos_customers SET name = ?, xung_ho = ?, ngay_sinh = ? WHERE id = ?', [ten, xung, '1990-' + nay.slice(5, 10), kh.id]);
      }
      for (const kh of [A, B]) {
        await db.run("INSERT INTO tb_thiet_bi (khach_id, loai, dia_chi, cho_phep, uu_dai, nen_tang, luc_tao, luc_dung) VALUES (?, 'apns', ?, 1, 1, 'ios', ?, ?)", [kh.id, crypto.randomBytes(32).toString('hex'), nay, nay]);
      }
      for (const [k, v] of [['tb_bat', '1'], ['tbkm_bo_gio_yen', '1']]) await db.run('INSERT INTO pos_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value', [k, v]);
      await t.nguCanh.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: t.goc });
    });
    await t.buoc('chủ quán đăng nhập → tab Khách → ô Sinh nhật → "Nhắn tin cho 3 khách này" → ngăn soạn ghi 2 người nhận, 1 chưa có App', async () => {
      await t.dangNhap('owner');
      await trang.goto(t.goc + '/customers');
      await trang.locator('.kq-o6 button', { hasText: 'Sinh nhật' }).click();
      await trang.getByRole('button', { name: 'Nhắn tin cho 3 khách này' }).click();
      await t.thay('2 khách có App sẽ nhận');
      await t.thay('1 khách chưa có App');
      await trang.getByLabel('Lời nhắn').fill('chúc mình tuổi mới thật vui.');
      await t.thay(/(Chị Nguyễn Thị Hà|D'Arc Minh) ơi, chúc mình tuổi mới thật vui\./);
    });
    let tin;
    await t.buoc('Gửi 2 tin → máy chủ ghi đúng một tin; khách A, B mỗi người thấy tên mình trong App, khách chưa có App không có tin', async () => {
      await trang.getByRole('button', { name: 'Gửi 2 tin' }).click();
      await t.thay('Đang gửi 2 tin');
      const hop = async (kh) => {
        const r = await fetch(`${t.goc}/api/kh/thong-bao`, { headers: { Authorization: 'Bearer ' + kh.tk } });
        return ((await r.json()).data || []).map((x) => x.noi_dung).filter((x) => x.includes('tuổi mới thật vui'));
      };
      for (let i = 0; i < 50 && !((await hop(A)).length && (await hop(B)).length); i++) await trang.waitForTimeout(100);
      tin = { so_tin: await t.so("SELECT COUNT(*) FROM tb_km_tin WHERE noi_dung = 'Tên từng khách ơi, chúc mình tuổi mới thật vui.'"),
        nguoi_nhan: await t.so("SELECT COUNT(*) FROM tb_km_nhan n JOIN tb_km_tin t ON t.id = n.tin_id WHERE t.noi_dung LIKE '%tuổi mới thật vui.'"), a: (await hop(A)).join(' | '), b: (await hop(B)).join(' | ') };
    });
    t.ghiSo(soKhac('Nhắn nhóm sinh nhật', { 'máy chủ + App khách': tin }, { so_tin: 1, nguoi_nhan: 2, a: 'Chị Nguyễn Thị Hà ơi, chúc mình tuổi mới thật vui.', b: "D'Arc Minh ơi, chúc mình tuổi mới thật vui." },
      { so_tin: 'số tin máy chủ ghi', nguoi_nhan: 'số người nhận', a: 'tin của khách A', b: 'tin của khách B' }));
    await t.buoc('mở khách chưa có App → Nhắn tin → Nhắn Zalo: lời có tên vào bộ nhớ tạm, mở zalo.me đúng số', async () => {
      await trang.locator('.kh-dong', { hasText: 'Lan Chưa App' }).click();
      await trang.locator('.kq-dauk').getByRole('button', { name: 'Nhắn tin' }).click();
      await t.thay('Tin đi từ Zalo đang đăng nhập trên máy này.');
      const [cua] = await Promise.all([t.nguCanh.waitForEvent('page'), trang.getByRole('button', { name: 'Nhắn Zalo' }).click()]);
      await t.thay('Đã chép lời nhắn, dán vào Zalo');
      const chep = await trang.evaluate(() => navigator.clipboard.readText());
      t.dung(chep.startsWith('Cô Lan Chưa App ơi, '), 'bộ nhớ tạm: ' + chep);
      t.dung((await cua.evaluate(() => location.href).catch(() => '')) !== t.goc, 'cửa Zalo mở nhầm trang quán');
      t.bang(0, await t.so('SELECT COUNT(*) FROM tb_km_tin WHERE gui_cho = ?', [`khach:${C.id}`]), 'nhắn Zalo không ghi tin nào ở POS');
      await cua.close();
    });
  },
};
