/** CT-1c — chương trình đặc biệt ở màn Bán hàng, bấm thật: chưa có chương trình → không nút nào; Học sinh giỏi: hỏi giấy khen → chọn món miễn (thực đơn mờ món
 *  không hợp lệ) → giỏ hai phần → đảo món (nhãn đỏ, khoá thu, "↑ Món học sinh") → tiền mặt → in; Sinh nhật cả đơn bằng QR, màn khách cùng số; bỏ chương trình /
 *  bỏ khách / đổi kênh → giá thường; mã, voucher gỡ theo cài đặt chương trình; kênh / giao → nút mờ kèm lý do. Số trên màn + mọi nơi phía máy chủ so trọng tài khop (dung.js CT, trong_tai.js tinhDonCt). */
const { docSo, soKhac } = require('../quay.js');
const { CT, COMBO } = require('../../khop/dung.js');

const DON = {
  N1: { ma: 'N1', ct: 'HSG', gio: [{ mon: 'A', sl: 1 }, { mon: 'C', sl: 1 }], quay: { cach: 'tien_mat' } },                          // 0 + 14.750
  N2: { ma: 'N2', ct: 'SN', gio: [{ mon: 'A', sl: 1 }, { mon: 'C', sl: 1, topping: [{ mon: 'T1', phan: 1 }] }], quay: { cach: 'payos' } },   // 19.125 + 14.750 + 2.500
};

module.exports = {
  ten: 'Chương trình đặc biệt — Học sinh giỏi, Sinh nhật, đảo món, bỏ chương trình, màn khách',
  khung: ['may_tinh', 'dien_thoai'],
  DON: [],
  async chay(t) {
    const { trang } = t;
    const dt = t.khung === 'dien_thoai';
    if (!dt) await trang.setViewportSize({ width: 1024, height: 768 });   // phiếu: máy tính bảng 1024 + điện thoại 390
    const nut = (k) => trang.locator('.bh-ct button.bh-tab', { hasText: CT[k].ten });
    const veMon = async () => { if (dt) await trang.getByRole('button', { name: /Thêm món|Quay lại/ }).first().click(); };
    const phaiTra = (n, nhan) => t.choSo(t.dongTien(/^Phải trả/), n, nhan);
    const oMon = (k) => trang.locator('.bh-mon-bao', { has: trang.locator('.bh-mon-ten', { hasText: t.ten(k) }) }).first();
    const moBan = async () => { await trang.goto(t.goc + '/'); await trang.getByPlaceholder('Tìm khách: SĐT hoặc tên').waitFor(); await oMon('A').waitFor(); };
    /** Đọc giỏ (tạm tính, tổng, miễn, giảm) trên màn. */
    const docGio = async (tt) => {
      const g = { tam_tinh: await docSo(t, t.dongTien('Tạm tính')), tong: await docSo(t, t.dongTien(/^Phải trả/)) };
      if (tt.ct_mien) g.ct_mien = -(await docSo(t, t.dongTien(/^Miễn \d+ món/)));
      if (tt.ct_giam) g.ct_giam = -(await docSo(t, t.dongTien(/^Giảm \d+% (các món còn lại|cả đơn)/)));
      return g;
    };
    const batCt = async (k) => { await nut(k).click(); await trang.locator('.bh-ct-hoi').getByRole('button', { name: 'Đã xem', exact: true }).click(); };

    await t.buoc('chưa có chương trình nào chạy → màn Bán hàng không có hàng nút', async () => {
      await t.dangNhap('staff');
      if (t.K.ct) for (const id of Object.values(t.K.ct)) await t.m.db.run('UPDATE pos_chuong_trinh SET dang_bat = 0 WHERE id = ?', [id]);   // khung thứ hai chạy trên cùng kho
      await moBan();
      await trang.waitForTimeout(500);
      t.bang(0, await trang.locator('.bh-ct').count(), 'hàng nút chương trình');
    });
    await t.K.dungCt();
    for (const id of Object.values(t.K.ct)) await t.m.db.run('UPDATE pos_chuong_trinh SET dang_bat = 1 WHERE id = ?', [id]);

    // ── N1: Học sinh giỏi + người đi cùng ──
    let truoc, neo;
    const tt1 = t.tt(DON.N1, null), man1 = {};
    await t.buoc('N1: nút Học sinh giỏi → "Đã xem giấy khen?" → Chưa (không bật) → bấm lại → Đã xem → giỏ hiện phần học sinh', async () => {
      await moBan();
      await nut('HSG').click();
      await trang.locator('.bh-ct-hoi', { hasText: 'Đã xem giấy khen?' }).getByRole('button', { name: 'Chưa' }).click();
      t.bang('false', await nut('HSG').getAttribute('aria-pressed'), 'nút sau khi bấm Chưa');
      await batCt('HSG');
      t.bang('true', await nut('HSG').getAttribute('aria-pressed'), 'nút sau khi bấm Đã xem');
    });
    await t.buoc('N1: chưa đủ món miễn → món quá 40.000đ mờ, không bấm được; món hợp lệ bấm được', async () => {
      t.bang(true, await oMon('B').locator('button.bh-mon').isDisabled(), 'món B (45.000đ) khoá');
      t.bang(false, await oMon('A').locator('button.bh-mon').isDisabled(), 'món A (38.250đ) mở');
      truoc = await t.doc.chup(null);
      neo = await t.idCuoi();
      await t.themDong(DON.N1.gio[0]);
      t.bang(false, await oMon('B').locator('button.bh-mon').isDisabled(), 'đủ món miễn → món B mở');
      await t.themDong(DON.N1.gio[1]);
    });
    await t.buoc('N1: giỏ hai phần "Học sinh — miễn 1 món" · "Người đi cùng — giảm 50%", tổng 14.750', async () => {
      await t.moGio();
      await phaiTra(14750, 'phải trả N1');
      t.bang('Học sinh — miễn 1 món|Người đi cùng — giảm 50%', (await trang.locator('.bh-ct-phan').allInnerTexts()).join('|'), 'tiêu đề hai phần');
      t.bang('38.250đ 0đ|29.500đ 14.750đ', (await trang.locator('.bh-dong .bh-dong-tien').allInnerTexts()).map((x) => x.trim().replace(/\s+/g, ' ')).join('|'), 'giá gốc gạch + giá trả của từng dòng');
      t.bang(0, await trang.getByRole('button', { name: 'Giao hàng · Ahamove' }).count(), 'nút Giao hàng khi đang bật chương trình');
      t.bang(0, await trang.getByPlaceholder('Mã khuyến mãi (nếu có)').count(), 'ô mã (chương trình không cho voucher)');
      man1['màn Bán hàng'] = await docGio(tt1);
    });
    await t.buoc('N1: xoá món miễn → món kế lên thay (0đ); thêm món 45.000đ rồi xoá món kế → món đầu không hợp lệ: nhãn đỏ, không thu được', async () => {
      await trang.locator('.bh-dong', { hasText: t.ten('A') }).click();
      await trang.getByRole('button', { name: 'Xoá khỏi giỏ' }).click();
      await phaiTra(0, 'phải trả khi còn món C');
      await veMon();
      await t.themDong({ mon: 'B', sl: 1 });
      await t.moGio();
      await trang.locator('.bh-dong', { hasText: t.ten('C') }).click();
      await trang.getByRole('button', { name: 'Xoá khỏi giỏ' }).click();
      await trang.locator('.bh-ct-sai', { hasText: 'Món này không được miễn' }).waitFor();
      await trang.locator('.bh-ghi-chu-ngu', { hasText: 'Thử lại' }).waitFor();   // máy chủ đã trả lời từ chối (không phải đang chờ giá)
      const nutThu = trang.locator('.bh-to button', { hasText: 'Đúng tiền' }).or(trang.getByRole('button', { name: /^Đã nhận tiền|^Hiện mã QR|^Đơn 0đ/ }));
      t.bang(0, await nutThu.count(), 'nút thu còn bấm được (tờ tiền · Đã nhận tiền · Đơn 0đ)');
      t.bang('…', (await trang.locator('.bh-dong .bh-dong-tien').allInnerTexts()).map((x) => x.trim()).join('|'), 'máy chủ chưa trả giá → không đoán giá dòng');
      await trang.getByRole('button', { name: 'Chuyển khoản', exact: true }).click();
      t.bang(0, await nutThu.count(), 'nút thu còn bấm được sau khi chọn Chuyển khoản');
      await trang.getByRole('button', { name: 'Tiền mặt', exact: true }).click();
    }, { choDo: true });
    await t.buoc('N1: thêm món A → "↑ Món học sinh" đưa lên đầu → hết nhãn đỏ, phải trả 22.500', async () => {
      await veMon();
      await t.themDong({ mon: 'A', sl: 1 });
      await t.moGio();
      await trang.getByRole('button', { name: '↑ Món học sinh' }).click();
      await phaiTra(22500, 'phải trả sau khi đảo món');
      t.bang(0, await trang.locator('.bh-ct-sai').count(), 'nhãn đỏ');
      await trang.locator('.bh-dong', { hasText: t.ten('B') }).click();
      await trang.getByRole('button', { name: 'Xoá khỏi giỏ' }).click();
      await veMon();
      await t.themDong(DON.N1.gio[1]);
      await t.moGio();
      await phaiTra(14750, 'phải trả trước khi thu');
    });
    let d1;
    await t.soSau(async () => {
      await t.buoc('N1: Tiền mặt · Đúng tiền → Đã thanh toán; bill có "CHƯƠNG TRÌNH: …", MIỄN 1 MÓN, KHÔNG TÍCH ĐIỂM', async () => {
        await trang.getByRole('button', { name: 'Tiền mặt', exact: true }).click();
        await trang.locator('.bh-to button', { hasText: 'Đúng tiền' }).click();
        await trang.getByRole('button', { name: 'Đã nhận tiền' }).click();
        await t.thay(/Đã thanh toán · đơn #/);
        d1 = await t.donSau(neo);
        const to = trang.locator('.hoa-don-to:visible').first();
        await to.waitFor();
        const chu = (await to.innerText()).replace(/\s+/g, ' ');
        for (const c of [`CHƯƠNG TRÌNH: ${CT.HSG.ten}`, 'Đã xem giấy khen', 'HỌC SINH — MIỄN 1 MÓN', 'NGƯỜI ĐI CÙNG — GIẢM 50%', 'KHÔNG TÍCH ĐIỂM']) t.dung(chu.includes(c), `bill thiếu "${c}": ${chu.slice(0, 500)}`);
      });
    }, () => t.soDonMan('N1 quầy', d1 ? Number(d1.id) : 0, tt1, truoc, null, man1));
    await t.buoc('N1: In hoá đơn → máy chủ ghi lần in, xem lại "IN LẠI · LẦN 2"; Đơn mới → chương trình tự bỏ', async () => {
      await trang.getByRole('button', { name: /^In hoá đơn/ }).click();
      await t.choIn(d1.id, 1);
      await t.thay('IN LẠI · LẦN 2');
      await trang.getByRole('button', { name: 'Đơn mới' }).click();
      await nut('HSG').waitFor();
      t.bang('false', await nut('HSG').getAttribute('aria-pressed'), 'nút chương trình ở đơn mới');
    });

    // ── N2: Sinh nhật, khách, QR, màn khách ──
    const man = await trang.context().newPage();
    man.on('pageerror', (e) => t.loiTrang.push('màn khách: ' + e.message));
    const kh = await t.K.khach({ hang: 'vang' });
    const tt2 = t.tt(DON.N2, kh), man2 = {};
    let d2;
    try {
      await t.buoc('ghép màn khách (mã 6 số)', async () => {
        await trang.getByRole('button', { name: 'Ghép màn khách' }).click();
        const o = trang.locator('.bh-cai-dat div').filter({ hasText: /^\d{6}$/ });
        await o.waitFor();
        await man.goto(t.goc + '/man-khach');
        await man.locator('.mk-o-ma').fill((await o.innerText()).trim());
        await man.getByRole('button', { name: 'Ghép' }).click();
        await man.getByText('Ghép với máy quầy').waitFor({ state: 'detached' });
        await trang.getByRole('button', { name: 'Ghép màn khách' }).click();   // đóng ô mã (che ô khách trên điện thoại)
        await o.waitFor({ state: 'detached' });
      });
      truoc = await t.doc.chup(kh);
      neo = await t.idCuoi();
      const neoPhien = await t.so('SELECT COALESCE(MAX(id), 0) FROM pos_phien_thanh_toan');
      await t.soSau(async () => {
        await t.buoc('N2: khách Vàng → Sinh nhật (không hỏi giấy) → hai món + topping → một phần "Giảm 50% cả đơn", 36.375; màn khách cùng tên, cùng số', async () => {
          await t.chonKhach(kh.sdt);
          await nut('SN').click();
          t.bang(0, await trang.locator('.bh-ct-hoi').count(), 'câu hỏi giấy tờ');
          for (const g of DON.N2.gio) await t.themDong(g);
          await t.moGio();
          await phaiTra(36375, 'phải trả N2');
          t.bang('Giảm 50% cả đơn', (await trang.locator('.bh-ct-phan').allInnerTexts()).join('|'), 'tiêu đề');
          man2['màn Bán hàng'] = await docGio(tt2);
          const dong = man.locator('.mk-dong-giam', { hasText: CT.SN.ten });
          await dong.waitFor();
          await t.choSo(dong.locator('span').last(), -36375, 'dòng chương trình trên màn khách');
        });
        await t.buoc('N2: Chuyển khoản → QR trên màn khách 36.375 → tiền về → đơn ghi', async () => {
          await trang.getByRole('button', { name: 'Chuyển khoản', exact: true }).click();
          await trang.getByRole('button', { name: /^Hiện mã QR · 36\.375đ/ }).click();
          const can = man.locator('.mk-dong-tong', { hasText: 'Cần thanh toán' });
          await can.waitFor();
          man2['màn khách đang thu'] = { con_lai: t.soTien(await can.locator('span').last().innerText()) };
          const ph = await t.m.db.queryOne('SELECT * FROM pos_phien_thanh_toan WHERE id > ? ORDER BY id DESC LIMIT 1', [neoPhien]);
          t.dung(ph, 'máy chủ chưa có phiên QR');
          await t.m.nganHang.tienVe(t.m.gocGoc, ph);
          await t.thay(/Đã thanh toán · đơn #/);
          d2 = await t.donSau(neo);
        });
      }, () => t.soDonMan('N2 quầy', d2 ? Number(d2.id) : 0, tt2, truoc, kh, man2));
    } finally { await man.close(); }

    // ── bỏ chương trình · nút mờ ──
    const dangBat = async (k) => (await nut(k).getAttribute('aria-pressed')) === 'true';
    const oMa = trang.getByPlaceholder('Mã khuyến mãi (nếu có)');
    const gioN1 = async () => { for (const g of DON.N1.gio) await t.themDong(g); await t.moGio(); };
    const chip = trang.locator('.bh-chip-voucher');
    /** Chủ quán đổi cài đặt trong lúc giỏ đang mở → màn nạp lại khi quay lại cửa sổ (LAM-MOI-1). */
    const datChoVoucher = async (v) => { await t.m.db.run('UPDATE pos_chuong_trinh SET cho_voucher = ? WHERE id = ?', [v, t.K.ct.MO]); await trang.evaluate(() => window.dispatchEvent(new Event('focus'))); };

    await t.buoc('bật rồi bấm lại nút → giỏ về giá thường 67.750; mã 10.000đ gõ trước khi bật đã gỡ hẳn', async () => {
      const ma = await t.K.ma({ loai: 'fixed', gia_tri: 10000 });
      await moBan();
      await gioN1();
      await oMa.fill(ma);
      await oMa.press('Enter');
      await phaiTra(57750, 'phải trả khi có mã');
      await veMon();
      await batCt('HSG');
      await t.moGio();
      await phaiTra(14750, 'phải trả khi bật');
      t.bang(0, await oMa.count(), 'ô mã khi chương trình không cho');
      await veMon();
      await nut('HSG').click();
      await t.moGio();
      await phaiTra(67750, 'phải trả sau khi bỏ chương trình');
      t.bang(0, await trang.locator('.bh-ct-phan').count(), 'tiêu đề hai phần');
      t.bang('', await oMa.inputValue(), 'ô mã hiện lại, trống');
    });
    const kv = await t.K.khach({}), vc = await t.K.voucher(kv.sdt, { loai: 'fixed', gia_tri: 5000 });
    await t.buoc('khách lẻ bật chương trình rồi mới chọn khách → GIỮ; bấm Đổi khách → chương trình tự bỏ', async () => {
      await moBan();
      await batCt('HSG');
      await t.chonKhach(kv.sdt);
      t.bang(true, await dangBat('HSG'), 'nút sau khi chọn khách');
      await gioN1();
      await phaiTra(14750, 'phải trả sau khi chọn khách');
      await veMon();
      await trang.locator('.bh-khach').getByRole('button', { name: 'Đổi' }).click();
      t.bang(false, await dangBat('HSG'), 'nút sau khi bỏ khách');
      await t.moGio();
      await phaiTra(67750, 'phải trả sau khi bỏ khách');
    });
    await t.m.db.run("UPDATE pos_man_khach_may SET thu_hoi_luc = '2026-01-01T00:00:00' WHERE thu_hoi_luc IS NULL");   // bỏ ghép: đang ghép thì MÁY CHỦ gỡ voucher hộ (thu_CT1c G2) — ở đây thử phần của màn quầy
    await t.buoc('voucher đang chọn + bật chương trình không cho voucher → gỡ; bỏ chương trình → voucher không tự chọn lại', async () => {
      await moBan();
      await t.chonKhach(kv.sdt);
      await gioN1();
      await chip.first().click();
      await phaiTra(62750, 'phải trả khi có voucher 5.000đ');
      await veMon();
      await batCt('HSG');
      await t.moGio();
      await phaiTra(14750, 'phải trả khi bật');
      t.bang(0, await chip.count(), 'chip voucher');
      await veMon();
      await nut('HSG').click();
      await t.moGio();
      await phaiTra(67750, 'phải trả sau khi bỏ chương trình');
    });
    await t.buoc('tổng 0đ → không mời mã / voucher; thêm món → mời lại', async () => {
      await moBan();
      await t.chonKhach(kv.sdt);
      await batCt('MO');
      await t.themDong({ mon: 'A', sl: 1 });
      await t.moGio();
      await phaiTra(0, 'phải trả một món miễn');
      t.bang('0|0', `${await oMa.count()}|${await chip.count()}`, 'ô mã | chip voucher khi 0đ');
      await veMon();
      await t.themDong({ mon: 'C', sl: 1 });
      await t.moGio();
      await phaiTra(14750, 'phải trả hai món');
      t.bang('1|1', `${await oMa.count()}|${await chip.count()}`, 'ô mã | chip voucher khi có tiền');
    });
    await t.buoc('chủ quán tắt "cho voucher" giữa chừng → mã và voucher thôi gửi, giỏ vẫn tính được tiền', async () => {
      try {
        await chip.first().click();
        await phaiTra(9750, 'phải trả khi có voucher');
        await datChoVoucher(0);
        await chip.first().waitFor({ state: 'detached' });
        await phaiTra(14750, 'phải trả sau khi tắt (đang chọn voucher)');
        await datChoVoucher(1);
        await oMa.waitFor();
        await phaiTra(9750, 'phải trả khi mở lại');
        await chip.first().click();
        await oMa.fill('MA-KHONG-CO');
        await oMa.press('Enter');
        await phaiTra(14750, 'phải trả khi gõ mã không có');
        await datChoVoucher(0);
        await oMa.waitFor({ state: 'detached' });
        await phaiTra(14750, 'phải trả sau khi tắt (đang gõ mã)');
      } finally { await datChoVoucher(1); }
    });
    await t.buoc('món chủ quán tắt "cho vào chương trình" → ô thực đơn mờ khi chưa đủ món miễn', async () => {
      const tat = (v) => t.m.db.run('UPDATE pos_products SET khong_vao_ct = ? WHERE id = ?', [v, t.K.mon.A.id]);
      await tat(1);
      try {
        await moBan();
        await batCt('HSG');
        await oMon('A').locator('button.bh-mon[disabled]').waitFor();
        t.bang(false, await oMon('C').locator('button.bh-mon').isDisabled(), 'món C không tắt → bấm được');
      } finally { await tat(0); }
    });
    await t.buoc('voucher 10 % đang chọn + bật chương trình CHO voucher → gỡ voucher %, chỉ còn mời voucher tiền', async () => {
      await t.K.voucher(kv.sdt, { loai: 'percent', gia_tri: 10 });
      await moBan();
      await t.chonKhach(kv.sdt);
      await gioN1();
      t.bang(2, await chip.count(), 'số voucher mời khi chưa bật');
      await chip.filter({ hasText: '%' }).click();
      await phaiTra(60975, 'phải trả khi có voucher 10 %');
      await veMon();
      await batCt('MO');
      await t.moGio();
      await phaiTra(14750, 'phải trả khi bật');
      t.bang('1|0|0', `${await chip.count()}|${await chip.filter({ hasText: '%' }).count()}|${await trang.locator('.bh-chip-voucher.bh-chon').count()}`, 'chip | chip % | chip đang chọn');
    });
    await t.K.dungCombo();
    const LUC = '2026-01-01T08:00:00';
    await t.m.db.run("INSERT OR IGNORE INTO pos_membership_tiers (name, discount_percent, special_discount_percent, sort_order, is_active, cach_co, goi, quyen_loi, created_at, updated_at) VALUES ('Hạng chỉ cấp', 0, 0, 1, 1, 'chi_cap', '[]', '', ?, ?)", [LUC, LUC]);
    await t.m.db.run("INSERT INTO pos_goi_nap (ten, khach_tra, vao_tk, is_active, thu_tu, created_at, updated_at, updated_by) VALUES ('Nạp khớp', 100000, 110000, 1, 0, ?, ?, 'thu')", [LUC, LUC]);
    await t.m.db.run("INSERT INTO pos_gift_card_menh_gia (ten, khach_tra, vao_tk, is_active, thu_tu, created_at, updated_at, updated_by) VALUES ('Gift khớp', 100000, 110000, 1, 0, ?, ?, 'thu')", [LUC, LUC]);
    await t.buoc('giỏ có combo → nút chương trình mờ kèm lý do; bật chương trình → tab Combo, Nạp, Gift, Thẻ ẩn', async () => {
      const tab = trang.locator('button.bh-tab', { hasText: /^(Combo|Nạp tiền|Gift card|Thẻ thành viên)$/ });
      await moBan();
      await tab.filter({ hasText: 'Combo' }).click();
      await trang.locator('.bh-mon-bao', { hasText: COMBO.K1.ten }).locator('button.bh-mon').click();
      const khung = trang.locator('.bh-khung-combo');
      await khung.getByRole('button', { name: /^Thêm vào giỏ/ }).click();
      await khung.waitFor({ state: 'detached' });
      await trang.locator('.bh-ct', { hasText: 'Đơn có combo — bỏ combo trước' }).waitFor();
      t.bang(true, await nut('HSG').isDisabled() && await nut('SN').isDisabled(), 'hai nút khoá');
      await moBan();
      await tab.nth(3).waitFor();   // đủ 4 tab đơn riêng khi chưa bật
      await batCt('HSG');
      t.bang(0, await tab.count(), 'tab Combo / Nạp / Gift / Thẻ khi đang bật');
    });
    await t.buoc('đổi sang kênh sàn → chương trình tự bỏ, nút mờ kèm lý do; về Tại quầy → nút bấm lại được', async () => {
      await t.m.db.run("INSERT OR IGNORE INTO pos_kenh (ten, tien_to, mau, bat) VALUES ('Sàn khớp', 'SKH', '#0a7d33', 1)");
      await t.m.db.run("UPDATE pos_kenh SET bat = 1 WHERE tien_to = 'SKH'");
      try {
        await moBan();
        await batCt('HSG');
        await trang.getByRole('button', { name: 'Sàn khớp', exact: true }).click();
        await trang.locator('.bh-ct', { hasText: 'Đơn sàn không dùng chương trình' }).waitFor();
        t.bang('false|true', `${await dangBat('HSG')}|${await nut('HSG').isDisabled()}`, 'đang bật | mờ ở kênh sàn');
        await trang.getByRole('button', { name: '🏪 Tại quầy' }).click();
        await trang.getByPlaceholder('Tìm khách: SĐT hoặc tên').waitFor();
        t.bang('false|false', `${await dangBat('HSG')}|${await nut('HSG').isDisabled()}`, 'đang bật | mờ khi về Tại quầy');
      } finally { await t.m.db.run("UPDATE pos_kenh SET bat = 0 WHERE tien_to = 'SKH'"); }
      await moBan();
      await gioN1();
    });
    await t.buoc('bật giao hàng → các nút chương trình mờ, một câu lý do', async () => {
      await trang.getByRole('button', { name: 'Giao hàng · Ahamove' }).click();
      await veMon();
      await trang.locator('.bh-ct', { hasText: 'Đơn giao không dùng chương trình' }).waitFor();
      t.bang(true, await nut('HSG').isDisabled() && await nut('SN').isDisabled(), 'hai nút khoá');
    });

    // ── màn Đơn: nhãn + giá dòng; huỷ ──
    await t.buoc('📦 Đơn: tìm N1 → nhãn tên chương trình; chi tiết ghi đúng tiền đã trả', async () => {
      await t.dangXuat().catch(() => {});
      await t.dangNhap('owner');
      await trang.goto(t.goc + '/orders');
      await trang.locator('#tim-don').fill(d1.code);
      await t.thay(`🎓 ${CT.HSG.ten}`);
      await trang.getByTitle('Xem chi tiết').first().click();
      const hop = trang.locator('div[style*="position: fixed"]').filter({ hasText: 'Tổng cộng:' });
      await hop.getByText(d1.code).first().waitFor();
      await hop.getByText('14.750đ').first().waitFor();
      await hop.locator('h3', { hasText: new RegExp(`Sản phẩm\\s*·\\s*${CT.HSG.ten}`) }).waitFor();
    });
    const tr3 = await t.doc.chup(null);
    await t.buoc('huỷ N1 → báo cáo ngày trừ đúng 14.750', async () => {
      await trang.getByRole('button', { name: 'Huỷ đơn' }).first().click();
      await trang.getByRole('button', { name: 'Khách đổi ý' }).click();
      await trang.getByRole('button', { name: 'Huỷ đơn', exact: true }).last().click();
      for (let i = 0; i < 50 && (await t.m.db.queryOne('SELECT status FROM pos_orders WHERE id = ?', [d1.id])).status !== 'cancelled'; i++) await trang.waitForTimeout(200);
      t.bang('cancelled', (await t.m.db.queryOne('SELECT status FROM pos_orders WHERE id = ?', [d1.id])).status, 'trạng thái đơn');
    });
    const s3 = await t.doc.chup(null);
    t.ghiSo(soKhac('N1 huỷ', { 'báo cáo ngày': { bc_tong: s3.bc.tong - tr3.bc.tong } }, { bc_tong: -14750 }, { bc_tong: 'Báo cáo ngày đổi' }));
  },
};
