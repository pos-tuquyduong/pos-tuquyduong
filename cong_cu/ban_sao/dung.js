/**
 * BAN-SAO-1 · dựng bản sao trong tiến trình này + bộ công cụ cho kịch bản trình duyệt.
 * Dùng lại, không chép: dungMay() của cong_cu/khop/chay.js (kho tạm, máy chủ POS thật qua gia_lap.main, Ahamove / ngân hàng / khoá khách giả —
 * nạp tu_thu ⇒ A1 + khoá fetch / dns), dung(m) của khop/dung.js (món, hạng, khách có ví / hạng, mã, giờ vàng), taoBo() của tự thử (bước + ảnh), trọng
 * tài + bộ so + 19 nơi đọc của khop. Thêm: mật khẩu nhân viên như tự thử, các hàm "đơn trên màn" so trọng tài.
 */
const { dungMay } = require('../khop/chay.js');
const { dung, PER, PIN } = require('../khop/dung.js');
const { taoDoc } = require('../khop/doc_noi.js');
const { tinhDon } = require('../khop/trong_tai.js');
const { dongTrongTai, traTrongTai } = require('../khop/don_co_dinh.js');
const { soDon, mong } = require('../khop/so.js');
const { soMong } = require('./quay.js');   // soMong có kiểm khoá lạ (khop bỏ qua im lặng)
const { MAT_KHAU, taoBo } = require('../tu_thu/chay.js');

async function dungBanSao() {
  const m = await dungMay();
  const K = await dung(m);
  const bcrypt = require(require.resolve('bcryptjs', { paths: [m.mayChu] }));
  await m.db.run('UPDATE pos_users SET password = ?', [await bcrypt.hash(MAT_KHAU, 4)]);
  const nguoi = Object.fromEntries((await m.db.query("SELECT role, username FROM pos_users WHERE username IN ('admin', 'nv_gia_lap')")).map((u) => [u.role, u.username]));
  return { m, K, doc: taoDoc(K), nguoi };
}

/** Bộ cho MỘT kịch bản trên MỘT trang: taoBo của tự thử + trọng tài. */
function moBo({ ban, trang, kq, ra, loiTrang }) {
  const { m, K, doc, nguoi } = ban;
  const t = taoBo({ trang, goc: m.gocGoc, may: { db: m.db, ctx: m.ctx }, nguoi, kq, ra, loiTrang, aha: m.aha, nganHang: m.nganHang });
  Object.assign(t, {
    K, doc, m, PIN,
    ten: (k) => K.mon[k].name,
    /** Trọng tài cho đơn quầy (cùng cách chayMot của khop gọi). don = { gio, quay: { cach, khach_dua?, tru_vi? } }. */
    tt(don, kh) {
      const tra = traTrongTai('quay', don);
      const tt = tinhDon({ dong: dongTrongTai(K, don, kh), ma: null, vouchers: [], giao: null,
        khach: kh ? { tk: true, kha_dung: kh.vi, qua: kh.qua || 0, kha_dung_me: 0 } : null, tra, diem: { per: PER } });
      if (tra.cach === 'tien_mat' && tra.khach_dua == null) tt.tra_lai = 0;   // "Đúng tiền": khách đưa = tiền mặt thu
      return tt;
    },
    /** Ghi kết quả so { phep, hong } vào bước VỪA xong (bước đạt mà có dòng lệch = ĐỎ trên Tổng duyệt). */
    ghiSo(r) {
      const b = kq.buoc[kq.buoc.length - 1];
      b.so = (b.so || 0) + r.phep;
      b.lech = [...(b.lech || []), ...r.hong];
    },
    /** So đơn vừa ghi: 19 nơi phía máy chủ (doc_noi) + các nơi TRÊN MÀN (man = { 'màn Bán hàng': { tong, … } }) với trọng tài.
     *  id = 0: bước thu tiền hỏng, không có đơn — VẪN so các số đã đọc trên màn (số sai trên màn thu thường là lý do bước hỏng). */
    async soDonMan(nhan, id, tt, truoc, kh, man = {}) {
      const may = id ? soDon(nhan, await doc.docDon({ id }, truoc, await doc.chup(kh), kh), tt, null) : { phep: 0, hong: [] };
      const tren = Object.keys(man).length ? soMong(nhan, man, mong(tt, null)) : { phep: 0, hong: [] };
      t.ghiSo({ phep: may.phep + tren.phep, hong: [...tren.hong, ...may.hong] });
    },
    /** Chọn khách theo SĐT. Thay chonKhach của tự thử: lớp `.bh-dai-khach` nó chờ không còn từ SO-DIA-CHI-1 (thẻ khách gọn TheKhach) — Phát hiện. */
    async chonKhach(sdt) {
      const o = trang.getByPlaceholder('Tìm khách: SĐT hoặc tên');
      if (!(await o.count())) await trang.locator('.bh-khach').getByRole('button', { name: 'Đổi' }).click();
      await o.fill(sdt);
      await trang.locator('.bh-goi-y button', { hasText: sdt }).first().click();
      await o.waitFor({ state: 'detached' });
    },
    /** id đơn lớn nhất hiện có — neo để lấy đơn VỪA tạo. */
    idCuoi: () => t.so('SELECT COALESCE(MAX(id), 0) FROM pos_orders'),
    async donSau(neo) {
      const d = await m.db.queryOne('SELECT * FROM pos_orders WHERE id > ? ORDER BY id DESC LIMIT 1', [neo]);
      t.dung(d, 'máy chủ không có đơn mới');
      return d;
    },
    /** Thêm một dòng giỏ qua màn: g = { mon: 'A', sl, co: 'lon'?, topping: [{ mon: 'T1', phan }] } — đúng dạng giỏ của khop. */
    async themDong(g) {
      const ten = t.ten(g.mon);
      const the = trang.locator('.bh-mon-bao', { has: trang.locator('.bh-mon-ten', { hasText: ten }) }).first();
      if (!(await the.isVisible())) await trang.locator('button.bh-tab', { hasText: 'Tất cả' }).click();
      if (g.co) await the.locator('.bh-nut-co').last().click(); else await the.locator('button.bh-mon').click();
      const khung = trang.locator('.bh-khung');
      await trang.waitForTimeout(200);
      if (!(await khung.count())) {
        for (let i = 1; i < g.sl; i++) await the.locator(g.co ? '.bh-nut-co >> nth=-1' : 'button.bh-mon').click();
        return;
      }
      for (const tp of g.topping || []) for (let i = 0; i < tp.phan; i++) await khung.getByRole('button', { name: t.ten(tp.mon), exact: true }).click();
      for (let i = 1; i < g.sl; i++) await khung.getByRole('button', { name: 'Thêm một ly' }).click();
      await khung.getByRole('button', { name: /^Thêm vào giỏ/ }).click();
      await khung.waitFor({ state: 'detached' });
    },
    /** Số trên màn Bán hàng (giỏ): tạm tính, phải trả, giảm hạng / giờ vàng khi có. */
    async soGio() {
      const doc1 = async (nhanDong) => {
        const o = trang.locator('.bh-tien-dong', { hasText: nhanDong }).locator('span').last();
        return (await o.count()) ? t.soTien(await o.first().innerText()) : undefined;
      };
      const r = { tam_tinh: await doc1('Tạm tính'), tong: await doc1(/^Phải trả/) };
      const gh = await doc1('Giảm hạng');
      if (gh !== undefined) r.giam_hang = -gh;
      const gv = await doc1('Giảm Giờ vàng');
      if (gv !== undefined) r.giam_gv = -gv;
      return r;
    },
  });
  return t;
}

module.exports = { dungBanSao, moBo };
