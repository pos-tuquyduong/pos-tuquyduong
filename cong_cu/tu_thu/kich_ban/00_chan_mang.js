/** Trước mọi kịch bản: trình duyệt KHÔNG ra được ngoài 127.0.0.1 kể cả ở trang không có route() (preconnect, service worker đi đường này);
 *  phép "không đỏ" của bộ chạy thấy đủ lớp lỗi của client. */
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
      for (const lop of ['kho-loi', 'bh-loi', 'gh-loi', 'mk-loi', 'loi-o', 'thong-bao-loi']) {
        await t.trang.setContent(`<div class="${lop}">Lỗi thử ${lop}</div>`);
        let loi = '';
        try { await t.khongDo(); } catch (e) { loi = e.message; }
        t.dung(loi.includes('Lỗi thử ' + lop), `khongDo không thấy .${lop}: ` + (loi || 'đi qua'));
      }
      await t.trang.setContent('<div class="mk-loi"></div><div class="kho-loi" style="display:none">ẩn</div>');   // cuối bước: buoc tự gọi khongDo → phải qua
    });
  },
};
