/** An toàn trước mọi kịch bản: trình duyệt KHÔNG ra được ngoài 127.0.0.1 kể cả ở trang không có route() (preconnect, service worker đi đường này). */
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
  },
};
