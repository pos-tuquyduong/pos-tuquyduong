/** Đơn App qua ĐÚNG các cửa App KH gọi (`/api/kh`: báo giá → đặt → tiền QR về qua ngân hàng giả / trừ ví; giao hàng: báo phí qua Ahamove giả) —
 *  phần tiền chạy bằng chính `chayMot` của KHOP-TIEN-1 (19 nơi, gồm bill trong App). Rồi màn quầy: 📦 Đơn → tab App (giao: tab Giao) thấy đơn, số tiền dòng đơn
 *  = trọng tài; đơn nhận tại quán: Nhận → Xong. Dòng đỏ RIÊNG "đã trả mà không có đơn": phiên App đã có tiền (sự kiện ngân hàng hoặc giữ ví)
 *  mà không ra đơn. Không có ảnh màn App (App KH thật để đợt 1b — Q1). */
const { chayMot } = require('../../khop/chay.js');
const { soMong } = require('../quay.js');

const DON = [
  { ma: 'A1', ten: 'App nhận tại quán, trả QR', khach: { hang: 'vang' }, gio: [{ mon: 'A', sl: 2 }, { mon: 'C', sl: 1 }], app: { cach_tra: 'qr' } },
  { ma: 'A2', ten: 'App nhận tại quán, trả hết bằng ví', khach: { vi: 300000 }, gio: [{ mon: 'B', sl: 2 }], app: { cach_tra: 'vi' } },
  { ma: 'A3', ten: 'App giao hàng (Ahamove giả), trả QR', khach: {}, gio: [{ mon: 'A', sl: 1 }, { mon: 'B', sl: 1 }], app: { cach_tra: 'qr' }, giao: true },
];

module.exports = {
  ten: 'Đơn App qua cửa /api/kh — tiền 19 nơi, màn quầy nhận đơn, "đã trả mà không có đơn"',
  DON,
  async chay(t) {
    const { trang } = t;
    await t.buoc('nhân viên đăng nhập (máy quầy chờ đơn App)', async () => {
      await t.dangNhap('staff');
      await trang.getByPlaceholder('Tìm khách: SĐT hoặc tên').waitFor();
    });
    for (const don of DON) {
      const neo = await t.so('SELECT COALESCE(MAX(id), 0) FROM pos_don_app');
      let r = { phep: 0, hong: [] };
      let p;
      // phần so chạy CẢ khi bước đặt sập (soSau): đơn không ra vẫn phải xét "đã trả mà không có đơn"; lỗi bước ném tiếp sau khi so
      await t.soSau(() => t.buoc(`${don.ma}: ${don.ten} — App báo giá → đặt → trả (cửa /api/kh)`, async () => { r = await chayMot(t.K, t.doc, don, 'app'); }), async () => {
        p = await t.m.db.queryOne(`SELECT d.ma, p.id AS phien, p.order_id, p.giu_vi, p.ma_payos FROM pos_don_app d JOIN pos_phien_thanh_toan p ON p.id = d.phien_id
          WHERE d.id > ? ORDER BY d.id DESC LIMIT 1`, [neo]);
        t.ghiSo({ phep: r.phep + 1, hong: [...r.hong, ...(p ? [] : [`✗ ${don.ma} App · máy chủ không có phiên App mới`])] });
        if (!p) return;
        const daTra = Number(p.giu_vi) > 0 || (p.ma_payos != null && await t.so('SELECT COUNT(*) FROM pos_payos_su_kien WHERE ma_payos = ?', [p.ma_payos])) > 0;
        t.ghiSo({ phep: 1, hong: daTra && !p.order_id ? [`✗ ${don.ma} App · đã trả mà không có đơn (phiên #${p.phien}, mã ${p.ma})`] : [] });
      });
      if (!p || !p.order_id) continue;
      const d = await t.m.db.queryOne('SELECT * FROM pos_orders WHERE id = ?', [p.order_id]);
      let tienDong;
      await t.soSau(() => t.buoc(`${don.ma}: máy quầy → 📦 Đơn → tab ${don.giao ? 'Giao' : 'App'} → thấy đơn ${d.code}${don.giao ? '' : ' → Nhận → Xong'}`, async () => {
        await trang.goto(t.goc + '/orders');
        await trang.locator(`button[data-loc="${don.giao ? 'giao' : 'app'}"]`).click();
        const dong = trang.locator('.dg-dong', { hasText: d.customer_phone }).first();
        await dong.waitFor();
        tienDong = t.soTien(await dong.locator('.dg-tien').innerText());
        if (!don.giao) {
          await dong.getByRole('button', { name: /^Nhận/ }).click();
          await dong.getByRole('button', { name: '→ Xong' }).click();
          await dong.getByRole('button', { name: '→ Xong' }).waitFor({ state: 'detached' });
        }
      }), () => tienDong !== undefined && t.ghiSo(soMong(`${don.ma} App trên màn quầy`, { 'dòng đơn ở 📦 Đơn': { tong: tienDong } }, { tong: r.tong_giu })));
    }
  },
};
