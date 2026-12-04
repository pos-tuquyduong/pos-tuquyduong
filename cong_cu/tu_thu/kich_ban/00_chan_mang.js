/** Trước mọi kịch bản: trình duyệt KHÔNG ra được ngoài 127.0.0.1 kể cả ở trang không có route() (preconnect, service worker đi đường này);
 *  phép "không đỏ" của bộ chạy thấy đủ lớp lỗi của client; chính t.buoc tự bắt lỗi đỏ cuối bước (choDo thì không); t.choSo so cả số. */
module.exports = {
  async chay(t) {
    await t.buoc('trang KHÔNG route() mở tên máy ngoài → hỏng ở proxy chết (không ra ngoài); máy tự thử 127.0.0.1 vẫn mở', async () => {
      const trinh = t.trang.context().browser();
      const p = await trinh.newPage(), q = await trinh.newPage();   // ngữ cảnh mới: không có route() chặn của bộ chạy
      try {
        let loi = '';
        // .invalid không bao giờ phân giải: mất khoá thì lỗi khác (TUNNEL / NAME_NOT_RESOLVED) nhưng vẫn không chạm dịch vụ thật nào
        try { await p.goto('https://phong-chu-tu-thu.invalid/', { timeout: 8000 }); } catch (e) { loi = e.message.split('\n')[0]; }
        t.dung(/ERR_PROXY_CONNECTION_FAILED/.test(loi), 'trình duyệt không đi qua proxy chết: ' + (loi || 'tải được'));
        t.bang(200, (await q.goto(t.goc + '/login')).status(), 'mở máy tự thử');
      } finally { await p.close(); await q.close(); }
    });
    await t.buoc('phép "không đỏ" của mỗi bước: thấy lỗi Kho / Bán hàng / Màn khách đang hiện; ô lỗi rỗng hoặc ẩn thì không tính', async () => {
      for (const lop of ['kho-loi', 'bh-loi', 'gh-loi', 'mk-loi', 'loi-o', 'thong-bao-loi', 'login-error', 'alert-danger']) {
        await t.trang.setContent(`<div class="${lop}">Lỗi thử ${lop}</div>`);
        let loi = '';
        try { await t.khongDo(); } catch (e) { loi = e.message; }
        t.dung(loi.includes('Lỗi thử ' + lop), `khongDo không thấy .${lop}: ` + (loi || 'đi qua'));
      }
      await t.trang.setContent('<div class="mk-loi"></div><div class="kho-loi" style="display:none">ẩn</div>');   // cuối bước: buoc tự gọi khongDo → phải qua
    });
    await t.buoc('bộ công cụ: bước kết thúc khi màn còn lỗi đỏ → t.buoc ghi HỎNG; khai choDo → qua; choSo "127.000đ" ≠ 27.000 → hỏng, = 127.000 → qua; soTien giữ dấu "−", ô trống = NaN', async () => {
      // bước con là bước THỬ: lấy ra khỏi kq ngay (không tính vào tổng); ca 'phải hỏng' so đúng câu lỗi đỏ, không chỉ "có ném"
      await t.trang.setContent('<div class="kho-loi">Lỗi thử cuối bước</div>');
      let loi = '';
      try { await t.buoc('(thử) bước kết thúc khi màn đỏ', async () => {}); } catch (e) { loi = e.message; }
      const con = t.kq.buoc.pop();
      t.dung(con && con.ten === '(thử) bước kết thúc khi màn đỏ' && !con.dat && /có lỗi đỏ: Lỗi thử cuối bước/.test(loi), 't.buoc không tự bắt lỗi đỏ cuối bước: ' + (loi || 'đi qua'));
      loi = '';
      try { await t.buoc('(thử) bước cố ý đỏ', async () => {}, { choDo: true }); } catch (e) { loi = e.message; }
      const choDo = t.kq.buoc.pop();
      t.dung(choDo && choDo.ten === '(thử) bước cố ý đỏ' && choDo.dat && !loi, 'bước khai choDo vẫn bị chặn: ' + loi);
      await t.trang.setContent('<span class="so">127.000đ</span>');
      loi = '';
      try { await t.choSo(t.trang.locator('.so'), 27000, 'ô thử'); } catch (e) { loi = e.message; }
      t.bang('ô thử: mong 27000, thật 127000', loi, 'choSo so chuỗi con / bỏ qua');
      await t.choSo(t.trang.locator('.so'), 127000, 'ô thử đúng số');
      t.bang(-1000, t.soTien('−1.000đ'), 'soTien dấu trừ của màn (U+2212)');
      t.bang(1000, t.soTien('1.000đ'), 'soTien số dương');
      t.dung(Number.isNaN(t.soTien('đ')) && Number.isNaN(t.soTien('')), 'soTien ô không có chữ số phải NaN (không 0): ' + t.soTien(''));
      await t.trang.setContent('<p>sạch</p>');
    });
  },
};
