#!/usr/bin/env node
/**
 * ════════════════════════════════════════════════════════════════════════════
 *  THỬ COMBO-1c — bán combo trên App khách (cửa /api/kh, hợp đồng v74) + mọi nơi còn liệt kê món lẻ của combo
 * ════════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRƯỚC KHI VÁ (K3). Chạy ở GỐC kho POS:   node cong_cu/thu_COMBO1c.js [--chi B5a]
 *  Đột biến (viec/COMBO-1c/dot_bien.py) chép server/ + client/ + cong_cu/ ra thư mục tạm rồi chạy bài TRONG bản sao.
 *
 *  Khuôn: máy chủ THẬT (nguyên index.js) trên kho TẠM của bộ khớp tiền (cong_cu/khop/chay.js dungMay) — khoá mạng, Ahamove + ngân hàng GIẢ có chữ ký.
 *  Phép tính ở MỌI nơi (giỏ, bill, báo cáo, Đối soát…) nằm ở cong_cu/khop (đơn CB01…); bài này khoá HÀNH VI của cửa App + dữ liệu.
 *  Số tay ghi thẳng trong ca — KHÔNG chép công thức. Món: A Trà 30.000 (hai cỡ: M = giá gốc, L 35.000) · B Bánh 25.000 · C 40.000 · T1 topping 5.000 · M mua kèm 20.000.
 *  CB1 50.000: ô Trà (A · đổi A L +5.000) + ô Bánh (B · đổi C +3.000); hạng Vàng 5 % (hạng thường 10 %) → chia A 27.273 + B 22.727.
 *  CBA 40.000 chỉ bán ở App, tắt cộng hạng / tích điểm / voucher → chia A 21.819 + B 18.181.
 * ════════════════════════════════════════════════════════════════════════════
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');

const MT_GOC = { ...process.env };   // môi trường TRƯỚC khi dựng máy thử — cho tiến trình con chạy bộ khớp tiền (C2)
const { dungMay } = require('./khop/chay.js');   // nạp trước hết: khoá mạng + từ chối máy thật chạy ngay ở dòng này
const { dung, PIN, PIN_CHU } = require('./khop/dung.js');
const { BAT_BIEN } = require('./gia_lap/bat_bien.js');

const viet = (s) => process.stdout.write(s + '\n');
const iChi = process.argv.indexOf('--chi');
const CHI = iChi > 0 ? process.argv[iChi + 1].split(',') : null;
let dat = 0, hong = 0;
const k = (ten, dung_, them = '') => {
  if (dung_) { dat++; viet(`  ✓ ${ten}`); } else { hong++; viet(`  ✗ ${ten}${them ? '  — ' + String(them).slice(0, 700) : ''}`); }
};
const muc = (t) => viet('\n' + t);
const J = (x) => String(JSON.stringify(x));
const moTa = (r) => `HTTP ${r?.status}${r?.code ? ' · ' + r.code : ''}${r?.error ? ' · ' + r.error : ''}`;
const PNG = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), crypto.randomBytes(64)]);
const bo = (o, ...ks) => Object.fromEntries(Object.entries(o || {}).filter(([x]) => !ks.includes(x)));
const cong = (ds, f) => ds.reduce((t, x) => t + f(x), 0);

async function main() {
  const m = await dungMay();
  const K = await dung(m);
  const { db, ctx, goiKh } = m;
  const [A, B, C, T1, T2] = ctx.sp;
  const goi = (method, url, body) => ctx.goiThang('chu', method, url, body);
  const nap = (...p) => require(path.join(m.mayChu, ...p));
  const { getNow, addDaysToDateString } = nap('utils', 'helpers.js');
  const mot = (sql, a = []) => db.queryOne(sql, a);
  const so = async (sql, a = []) => Number(Object.values((await mot(sql, a)) || { x: NaN })[0]);
  const chay = async (ten, fn) => {
    if (CHI && !CHI.some((c) => ten.startsWith(c))) return;
    try { await fn(); } catch (e) { k(`${ten}: chạy hết mục`, false, e.stack?.split('\n').slice(0, 3).join(' | ')); }
  };
  await K.dat('gio_hd_lich', '');
  await K.dat('thanh_toan_payos_bat_buoc', '0');

  // ── Món ──
  for (const [p, g, ten] of [[A, 30000, 'Trà A'], [B, 25000, 'Bánh B'], [C, 40000, 'Bánh C'], [T1, 5000, 'Trân châu T'], [T2, 7000, 'Thạch T']]) {
    await db.run('UPDATE pos_products SET price = ?, name = ?, is_special_group = 0 WHERE id = ?', [g, ten, p.id]);
    p.name = ten;
  }
  await db.run("UPDATE pos_mon_co SET gia = 35000 WHERE san_pham_id = ? AND co_ma = 'lon'", [A.id]);
  const themMon = async (ten, gia, loai = 'tra') => {
    const id = Number((await db.run("INSERT INTO pos_products (code, name, category, price, is_active, la_topping, created_at, sx_product_type) VALUES (?, ?, ?, ?, 1, ?, '2026-01-01T00:00:00', 'pos')",
      ['cb1c_' + ten, ten, loai, gia, loai === 'topping' ? 1 : 0])).lastInsertRowid);
    await db.run('UPDATE pos_products SET sx_product_id = id WHERE id = ?', [id]);
    return mot('SELECT * FROM pos_products WHERE id = ?', [id]);
  };
  const M = await themMon('Nước M', 20000), N = await themMon('Món N', 10000);
  await require('./gia_lap/monThu').dungMonThu(db);
  /** Món làm sẵn, kho CHỈ `n` phần (khuôn thu_COMBO1a). */
  const monIt = async (ten, gia, n, loai) => {
    const p = await themMon(ten, gia, loai), duLieu = nap('kho', 'duLieu.js'), luc = getNow(), tx = await db.beginTransaction();
    try {
      const nl = await tx.queryOne("SELECT id FROM kho_nguyen_lieu WHERE ten_chuan = 'nl thử'");
      await duLieu.luuSanPham(tx, p.id, 'lam_san', null, [{ nguyen_lieu_id: Number(nl.id), luong: 0.001 }], luc);
      const kq = await duLieu.taoPhieuXuat(tx, { mon: [{ san_pham_id: p.id, so_phan: n }], nguoi: 'thu', tuDuyet: true, luc, lucLam: luc });
      if (kq.loi) throw new Error(J(kq.loi));
      await tx.commit();
    } catch (e) { await tx.rollback(); throw e; }
    return p;
  };
  const E = await monIt('Bánh E', 12000, 3), TL = await monIt('Topping hiếm', 6000, 4, 'topping');
  const KH0 = await themMon('Món chưa công thức', 15000);   // chưa có công thức → không bán được
  await db.run('UPDATE pos_products SET topping_cho_mon = ? WHERE id = ?', [J([T1.id, T2.id, TL.id]), A.id]);
  await db.run('UPDATE pos_products SET topping_cho_mon = NULL WHERE id IN (?, ?)', [B.id, C.id]);
  const ma = (p) => `${p.sx_product_type}_${p.sx_product_id}`;
  const VANG = K.hang.vang, KC = K.hang.kc;
  await db.run('UPDATE pos_membership_tiers SET discount_percent = 10, special_discount_percent = 10 WHERE id = ?', [VANG]);

  // ── Combo ──
  const anhCua = (id) => fetch(`${m.goc}/chuong-trinh/${id}/anh`, { method: 'PUT', body: PNG, headers: { 'Content-Type': 'image/png', Authorization: 'Bearer ' + ctx.token.chu } });
  const taoCt = async (than) => {
    const r = await goi('POST', '/chuong-trinh', { ...than, dang_bat: false });
    const id = r.chuong_trinh?.id;
    if (!id) throw new Error('không tạo được combo mẫu: ' + moTa(r));
    await anhCua(id);
    const b = await goi('PUT', `/chuong-trinh/${id}`, { dang_bat: true });
    if (b.status !== 200) throw new Error('không bật được combo mẫu: ' + moTa(b));
    return { id, ma: (await mot('SELECT ma FROM pos_chuong_trinh WHERE id = ?', [id])).ma };
  };
  const o = (ten, md, doi = []) => ({ ten, mac_dinh: { mon: md.id, co: null }, doi });
  const O1 = () => [o('Trà', A, [{ mon: A.id, co: 'lon', chenh: 5000 }]), o('Bánh', B, [{ mon: C.id, co: null, chenh: 3000 }])];
  const COMBO = (them = {}) => ({ ten: 'Combo Trà Bánh', mo_ta: 'Sáng no', kieu: 'combo', kenh: 'ca_hai', gia: 50000, o: O1(), mua_kem: [M.id], cong_hang: true, hang_pt: { [VANG]: 5 },
    tich_diem: true, cho_voucher: true, khong_thoi_han: true, ...them });
  const CB1 = await taoCt(COMBO());
  const CBA = await taoCt(COMBO({ ten: 'Combo App', kenh: 'app', gia: 40000, cong_hang: false, hang_pt: {}, tich_diem: false, cho_voucher: false, mua_kem: [] }));
  const CBQ = await taoCt(COMBO({ ten: 'Combo Quầy', kenh: 'quay' }));
  const CBE = await taoCt(COMBO({ ten: 'Combo Bánh E', gia: 35000, o: [o('Trà', A), o('Bánh', E)], mua_kem: [] }));
  const CBN = await taoCt(COMBO({ ten: 'Combo N', gia: 30000, o: [o('Trà', A, [{ mon: N.id, co: null, chenh: 0 }]), o('Bánh', B)], mua_kem: [N.id] }));
  const CBNM = await taoCt(COMBO({ ten: 'Combo N mặc định', gia: 30000, o: [o('Phụ', N), o('Bánh', B)], mua_kem: [] }));
  const CB0 = await taoCt(COMBO({ ten: 'Combo chưa bán được', gia: 30000, o: [o('Phụ', KH0), o('Bánh', B)], mua_kem: [] }));
  const TAT = await taoCt(COMBO({ ten: 'Combo Tắt' })), HET = await taoCt(COMBO({ ten: 'Combo Hết hạn' }));
  await goi('PUT', `/chuong-trinh/${TAT.id}`, { dang_bat: false });
  await db.run('UPDATE pos_chuong_trinh SET bat_dau = ?, ket_thuc = ? WHERE id = ?', ['2026-01-01', addDaysToDateString(getNow().slice(0, 10), -1), HET.id]);

  // ── Cách App gọi ──
  const x = (soO, p, co, tp) => ({ o: soO, ma: ma(p), ...(co !== undefined ? { co } : {}), ...(tp ? { topping: tp.map(([t, n]) => ({ ma: ma(t), so_phan: n })) } : {}) });
  const cb = (c, chon, sl = 1, them = {}) => ({ ma: c.ma, so_luong: sl, chon: chon || [x(0, A), x(1, B)], ...them });
  const le = (p, sl = 1, them = {}) => ({ ma: ma(p), so_luong: sl, ...them });
  const bao = (kh, mon, them = {}) => goiKh(kh.tk, 'POST', '/gio/bao-gia', { mon, cach_nhan: 'tai_quan', ...them });
  let soKhoa = 0;
  const khoaMoi = () => `thu-combo1c-${String(++soKhoa).padStart(6, '0')}`;
  const datDon = async (kh, mon, cach = 'qr', them = {}) => {
    const b = await bao(kh, mon, them);
    if (b.status !== 200) return { ...b, bao: b };
    const r = await goiKh(kh.tk, 'POST', '/don', { mon, cach_nhan: 'tai_quan', ...them, khoa_gui: khoaMoi(), cach_tra: cach, tong_da_xem: b.tong, ...(cach !== 'qr' ? { pin: PIN } : {}) });
    return { ...r, bao: b };
  };
  const phienCua = (maDon) => mot('SELECT p.* FROM pos_phien_thanh_toan p JOIN pos_don_app d ON d.phien_id = p.id WHERE d.ma = ?', [maDon]);
  const tienVe = async (maDon) => { await m.nganHang.tienVe(m.gocGoc, await phienCua(maDon)); return Number((await phienCua(maDon)).order_id) || null; };
  const xem = async (kh, maDon) => (await goiKh(kh.tk, 'GET', `/don/${maDon}`)).don || {};
  const dongGhi = (oid) => db.query('SELECT id, product_id, product_name, co_ma, quantity, unit_price, total_price, combo_so, dong_cha_id, notes FROM pos_order_items WHERE order_id = ? ORDER BY id', [oid]);
  /** Quầy bán cùng combo (POST /orders thẳng, tiền mặt). */
  const cq = (id, chon, sl = 1) => ({ combo_id: id, quantity: sl, chon });
  const xq = (soO, p, co, tp) => ({ o: soO, product_id: p.id, co: co || null, topping: (tp || []).map(([t, n]) => ({ product_id: t.id, so_phan: n })) });
  const banQuay = async (items, them = {}) => {
    const than = { items, payment_method: 'cash', ...them };
    const t = await goi('POST', '/orders/tinh-thu', than);
    return goi('POST', '/orders', { ...than, cash_amount: t.total, cash_received: Math.ceil((t.total || 0) / 1000) * 1000 });
  };

  // ════════════════════════════════════════════════════════════════════════
  muc('A — App đọc combo (GET /menu)');
  const khV = await K.khach({ hang: 'vang' });
  await chay('A1', async () => {
    const r = await goiKh(khV.tk, 'GET', '/menu');
    const ds = r.combo || [], c1 = ds.find((c) => c.ma === CB1.ma);
    k('A1a combo của App: ĐÚNG 17 trường, mã món = `ma` của /menu, tên kèm cỡ, chênh, giá lẻ 55.000 — so BẰNG', J(bo(c1, 'anh', 'gia_hang')) === J({ ma: CB1.ma, ten: 'Combo Trà Bánh', loai: 'combo',
      mo_ta: 'Sáng no', gia: 50000, gia_le: 55000,
      o: [{ ten: 'Trà', mac_dinh: { ma: ma(A), co: null, ten: 'Trà A', con_hang: true }, doi: [{ ma: ma(A), co: 'lon', ten: 'Trà A (L)', chenh: 5000, con_hang: true }] },
        { ten: 'Bánh', mac_dinh: { ma: ma(B), co: null, ten: 'Bánh B', con_hang: true }, doi: [{ ma: ma(C), co: null, ten: 'Bánh C', chenh: 3000, con_hang: true }] }],
      mua_kem: [ma(M)], cong_giam_hang: true, tich_diem: true, cho_voucher: true, kenh: 'ca_hai', han_tu: null, han_den: null, het_hang: false }), J(c1));
    k('A1a2 không lộ id nội bộ: không khoá nào tên id / mon / product_id / hang_pt', !/"(id|mon|product_id|hang_pt|cong_hang)":/.test(J(ds)) && ds.length > 0, J(ds).slice(0, 300));
    const mas = ds.map((c) => c.ma);
    k('A1b combo App / cả hai có mặt; combo kênh QUẦY, đang TẮT, HẾT HẠN không có', mas.includes(CB1.ma) && mas.includes(CBA.ma) && ![CBQ, TAT, HET].some((c) => mas.includes(c.ma)), J(mas));
    const hang = c1?.gia_hang || [], cua = (h) => hang.find((g) => g.hang_id === h)?.gia;
    const d = await datDon(khV, [cb(CB1)]);
    k('A1c giá hạng Vàng của combo 47.500 (5 % từng món: 25.909 + 21.591) = đúng tổng đơn THẬT của khách Vàng', cua(VANG) === 47500 && d.tong === 47500, `${J(hang)} · đơn ${d.tong}`);
    k('A1c2 hạng Kim Cương chưa cài % riêng cho combo → giá combo không giảm 50.000', cua(KC) === 50000, J(hang));
    const cba = ds.find((c) => c.ma === CBA.ma);
    k('A1c3 combo tắt cộng hạng: gia_hang mọi hạng = 40.000', (cba?.gia_hang || []).length >= 2 && cba.gia_hang.every((g) => g.gia === 40000) && cba.cong_giam_hang === false
      && cba.tich_diem === false && cba.cho_voucher === false, J(cba));
    // 50.008đ: phần chia 27.278 + 22.730 → giảm 5 % từng món 1.364 + 1.137 = 2.501 (giảm trên cả combo chỉ 2.500) → màn App phải hiện đúng số đơn sẽ tính
    await db.run('UPDATE pos_chuong_trinh SET gia = 50008 WHERE id = ?', [CB1.id]);
    const le8 = ((await goiKh(khV.tk, 'GET', '/menu')).combo || []).find((c) => c.ma === CB1.ma)?.gia_hang?.find((g) => g.hang_id === VANG)?.gia, d8 = await bao(khV, [cb(CB1)]);
    await db.run('UPDATE pos_chuong_trinh SET gia = 50000 WHERE id = ?', [CB1.id]);
    k('A1c4 giá hạng làm tròn TỪNG MÓN như đơn: combo 50.008 → 47.507 ở cả /menu lẫn báo giá', le8 === 47507 && d8.tong === 47507, `${le8} · ${d8.tong}`);
    const anh = c1?.anh, ra = anh ? await fetch(m.gocGoc + anh) : null;
    k('A1e ảnh combo qua đường ảnh sẵn có, tải được đúng ảnh đã đăng', !!ra && ra.status === 200 && Buffer.from(await ra.arrayBuffer()).equals(PNG), anh);
  });
  await chay('A1d', async () => {
    await db.run('UPDATE pos_products SET is_active = 0 WHERE id = ?', [N.id]);
    const kh = await K.khach({});
    const ds = (await goiKh(kh.tk, 'GET', '/menu')).combo || [];
    const n = ds.find((c) => c.ma === CBN.ma), nm = ds.find((c) => c.ma === CBNM.ma), c0 = ds.find((c) => c.ma === CB0.ma);
    k('A1d món ĐỔI ngừng bán tự rời khỏi ô + khỏi mua kèm, combo vẫn còn hàng', n?.het_hang === false && J(n.o[0].doi) === '[]' && J(n.mua_kem) === '[]', J(n));
    k('A1d2 món MẶC ĐỊNH ngừng bán → het_hang, vẫn đủ tên + mã để vẽ', nm?.het_hang === true && nm.o[0].mac_dinh.ten === 'Món N' && nm.o[0].mac_dinh.ma === ma(N), J(nm));
    const r = await bao(kh, [cb(CBNM, [x(0, N), x(1, B)])]);
    k('A1d3 đặt combo đó → máy chủ chặn COMBO_MON_NGUNG, lời nêu tên món', r.status === 400 && r.code === 'COMBO_MON_NGUNG' && /Món N/.test(r.error), moTa(r));
    k('A1d4 ô không còn món nào bán được (chưa công thức) → het_hang', c0?.het_hang === true && c0.o[0].mac_dinh.con_hang === false, J(c0));
    await db.run('UPDATE pos_products SET is_active = 1 WHERE id = ?', [N.id]);
    // Quán bỏ cỡ L của món đang là món MẶC ĐỊNH (soát lần 1): không còn giá lẻ để chia → đơn chắc chắn bị chặn, dù chọn món đổi → App phải thấy hết hàng
    const CBL = await taoCt(COMBO({ ten: 'Combo L', o: [{ ten: 'Trà', mac_dinh: { mon: A.id, co: 'lon' }, doi: [{ mon: C.id, co: null, chenh: 0 }] }, o('Bánh', B)], mua_kem: [T1.id, M.id] }));
    const menuL = async () => { const r_ = await goiKh(kh.tk, 'GET', '/menu'); return { c: (r_.combo || []).find((c) => c.ma === CBL.ma), data: (r_.data || []).map((p) => p.ma) }; };
    const coL = await menuL();
    k('A1f mua kèm chỉ gồm món App THẤY ở data[]: topping không bán riêng tự rời, món thường còn', J(coL.c?.mua_kem) === J([ma(M)]) && coL.data.includes(ma(M)) && !coL.data.includes(ma(T1)), J(coL.c?.mua_kem));
    await db.run("UPDATE pos_mon_co SET san_pham_id = -san_pham_id WHERE san_pham_id = ? AND co_ma = 'lon'", [A.id]);
    const matL = await menuL(), datL = await bao(kh, [cb(CBL, [x(0, C), x(1, B)])]);
    await db.run("UPDATE pos_mon_co SET san_pham_id = -san_pham_id WHERE san_pham_id = ? AND co_ma = 'lon'", [-A.id]);
    k('A1g món mặc định mất cỡ đã chọn: gia_le null và het_hang = true, đúng như đường đặt (chọn món đổi cũng 400); trước đó còn hàng', coL.c?.het_hang === false && coL.c.gia_le === 60000 && matL.c?.gia_le === null
      && matL.c.het_hang === true && datL.status === 400 && datL.code === 'COMBO_KHONG_HOP_LE', `${J(coL.c)} · ${J(matL.c)} · ${moTa(datL)}`);
    await goi('PUT', `/chuong-trinh/${CBL.id}`, { dang_bat: false });
  });
  await chay('A2', async () => {
    const kh = await K.khach({});
    const co = await goiKh(kh.tk, 'GET', '/menu');
    const bat = await db.query("SELECT id FROM pos_chuong_trinh WHERE kieu = 'combo' AND dang_bat = 1");
    await db.run("UPDATE pos_chuong_trinh SET dang_bat = 0 WHERE kieu = 'combo'");
    const khong = await goiKh(kh.tk, 'GET', '/menu');
    for (const c of bat) await db.run('UPDATE pos_chuong_trinh SET dang_bat = 1 WHERE id = ?', [c.id]);
    k('A2a App cũ: bỏ khoá `combo` ra thì /menu giống từng byte lúc quán chưa có combo nào', J(bo(co, 'combo')) === J(bo(khong, 'combo')) && co.combo?.length > 0);
    k('A2a2 không combo nào chạy → `combo: []`; các khoá cũ giữ đúng thứ tự', J(khong.combo) === '[]' && J(Object.keys(khong)) === J(['success', 'data', 'topping_toi_da_phan', 'nhu_cau_ds', 'nhom_ds', 'o_co_dinh', 'combo', 'status']),
      J(Object.keys(khong)));
    k('A2a3 `data[]` của /menu không lẫn combo', co.data.length > 0 && !co.data.some((d) => bat.length && [CB1, CBA, CBE].some((c) => c.ma === d.ma)));
    const ct = await goiKh(kh.tk, 'GET', '/chuong-trinh');
    k('A2b /chuong-trinh không có combo', Array.isArray(ct.data) && !J(ct.data).includes('combo'), J(ct.data));
  });
  await chay('A3', async () => {
    const kh = await K.khach({});
    const r = await bao(kh, [cb(CB1, [x(0, A), x(1, C, 'lon')])]);
    k('A3a cỡ cố định theo lựa chọn: xin cỡ L cho món không có lựa chọn cỡ L → COMBO_MON_KHONG_DOI', r.status === 400 && r.code === 'COMBO_MON_KHONG_DOI', moTa(r));
    const tran = Number((await goiKh(kh.tk, 'GET', '/menu')).topping_toi_da_phan);
    const vua = await bao(kh, [cb(CB1, [x(0, A, null, [[T1, tran]]), x(1, B)])]), qua = await bao(kh, [cb(CB1, [x(0, A, null, [[T1, tran + 1]]), x(1, B)])]);
    k(`A3b topping trong combo theo trần chung topping_toi_da_phan (${tran}): vừa trần được (50.000 + ${tran} × 5.000), hơn trần → TOPPING_SO_PHAN`,
      vua.tong === 50000 + tran * 5000 && qua.status === 400 && qua.code === 'TOPPING_SO_PHAN', `${vua.tong} · ${moTa(qua)}`);
    // Nhóm tắt "hiện trên App": món của nhóm vẫn bán TRONG combo App, đặt lẻ thì không (K5)
    await db.run("INSERT INTO pos_nhom_mon (ma, ten, thu_tu, hien_quay, hien_app, tao_luc) VALUES ('cb1c_an', 'Nhóm ẩn', 99, 1, 0, '2026-01-01T00:00:00')");
    const cu = (await mot('SELECT category FROM pos_products WHERE id = ?', [B.id])).category;
    await db.run("UPDATE pos_products SET category = 'cb1c_an' WHERE id = ?", [B.id]);
    const mn = await goiKh(kh.tk, 'GET', '/menu'), trong = await bao(kh, [cb(CB1)]), rieng = await bao(kh, [le(B)]);
    await db.run('UPDATE pos_products SET category = ? WHERE id = ?', [cu, B.id]);
    k('A3c món của nhóm ẩn trên App: không có ở data[], combo có nó vẫn bán 50.000, đặt lẻ → MON_KHONG_BAN', !mn.data.some((p) => p.ma === ma(B)) && mn.combo?.find((c) => c.ma === CB1.ma)?.het_hang === false
      && trong.tong === 50000 && rieng.code === 'MON_KHONG_BAN', `${moTa(trong)} · ${moTa(rieng)}`);
  });

  // ════════════════════════════════════════════════════════════════════════
  muc('B — báo giá, đặt đơn');
  const CHON2 = [x(0, A, 'lon', [[T1, 2]]), x(1, C)];
  await chay('B1a', async () => {
    const kh = await K.khach({});
    const d = await datDon(kh, [cb(CB1, CHON2, 2, { ghi_chu: ' ít đường ' })]);
    const oid = d.ma_don ? await tienVe(d.ma_don) : null;
    const q = await banQuay([{ ...cq(CB1.id, [xq(0, A, 'lon', [[T1, 2]]), xq(1, C)], 2), note: 'ít đường' }]);
    const app = oid ? await dongGhi(oid) : [], quay = q.order ? await dongGhi(q.order.id) : [];
    const gon = (ds) => ds.map((r) => [r.product_id, r.product_name, r.co_ma, r.quantity, r.unit_price, r.total_price, r.combo_so, r.dong_cha_id == null ? null : ds.findIndex((y) => y.id === r.dong_cha_id), r.notes]);
    k('B1a đơn App ghi ĐÚNG từng dòng như quầy bán cùng combo × 2: Trà L 27.273 + 5.000 · trân châu 4 × 5.000 · Bánh C 22.727 + 3.000; tổng 136.000',
      J(gon(app)) === J(gon(quay)) && J(app.map((r) => [r.unit_price, r.quantity, r.total_price])) === J([[32273, 2, 64546], [5000, 4, 20000], [25727, 2, 51454]]) && d.tong === 136000, `${J(gon(app))} ≠ ${J(gon(quay))} · ${d.tong} ${moTa(d)}`);
    k('B1a2 sổ combo của đơn App: 1 dòng, 2 suất, giá 50.000, chênh 8.000', J(await mot('SELECT combo_so, so_luong, gia, chenh, gia_le FROM pos_don_combo WHERE order_id = ?', [oid || 0]))
      === J({ combo_so: 1, so_luong: 2, gia: 50000, chenh: 8000, gia_le: 55000 }));
    k('B1a3 câu trả lời chốt đơn ở quầy không mang bản cấu hình combo nội bộ (combo_ct: % hạng từng hạng, giá lẻ)', q.order?.items?.length === 3 && !J(q).includes('combo_ct') && !J(q).includes('hang_pt'), J(q.order?.items?.[0]));
  });
  await chay('B1b', async () => {
    const kh = await K.khach({});
    const r = await bao(kh, [cb(CBQ)]);
    k('B1b combo chỉ bán ở QUẦY đặt từ App → 400 COMBO_KHONG_HOP_LE kèm câu', r.status === 400 && r.code === 'COMBO_KHONG_HOP_LE' && r.error.length > 10, moTa(r));
    const q = await goi('POST', '/orders/tinh-thu', { items: [cq(CBA.id, [xq(0, A), xq(1, B)])], payment_method: 'cash' });
    k('B1b2 ngược lại: combo chỉ bán ở App, quầy gửi → cùng mã', q.status === 400 && q.code === 'COMBO_KHONG_HOP_LE', moTa(q));
  });
  await chay('B1c', async () => {
    const kh = await K.khach({});
    const r = await bao(kh, [cb(CB1, null, 1, { gia: 1, don_gia: 1, unit_price: 1, combo_gia: 1 })]);
    k('B1c giá App gửi kèm dòng combo không được đọc: tổng vẫn 50.000', r.tong === 50000, `${r.tong} ${moTa(r)}`);
    const am = await bao(kh, [cb(CB1, [{ ...x(0, A), chenh: -5000 }, x(1, B)])]);
    k('B1c2 chênh âm nhét vào `chon` → YEU_CAU_KHONG_HOP_LE (danh sách trắng khoá)', am.status === 400 && am.code === 'YEU_CAU_KHONG_HOP_LE', moTa(am));
  });
  await chay('B2', async () => {
    const kh = await K.khach({});
    const du = await bao(kh, [cb(CBE, [x(0, A), x(1, E)], 2), le(E, 1)]), thieu = await bao(kh, [cb(CBE, [x(0, A), x(1, E)], 2), le(E, 2)]);
    k('B2a kho 3 bánh: 2 combo + 1 bánh lẻ = 3 → được; + 2 bánh lẻ = 4 → HET_HANG nêu đúng mã bánh', du.status === 200 && thieu.status === 400 && thieu.code === 'HET_HANG' && thieu.ma === ma(E), `${moTa(du)} · ${moTa(thieu)} ${thieu.ma}`);
    const nhieu = await bao(kh, [cb(CBE, [x(0, A), x(1, E)], 4)]);
    k('B2a2 chỉ combo cũng bị trần: 4 combo > 3 bánh → HET_HANG', nhieu.code === 'HET_HANG' && nhieu.ma === ma(E), moTa(nhieu));
    const tp = (n) => bao(kh, [cb(CB1, [x(0, A, null, [[TL, 1]]), x(1, B)], 2), le(A, n, { topping: [{ ma: ma(TL), so_phan: 2 }] })]);
    const t4 = await tp(1), t6 = await tp(2);
    k('B2b topping trong combo cộng dồn với topping ly lẻ: 2 + 2 = 4 vừa kho → được; 2 + 4 = 6 → HET_HANG nêu mã topping', t4.status === 200 && t6.code === 'HET_HANG' && t6.ma === ma(TL), `${moTa(t4)} · ${moTa(t6)} ${t6.ma}`);
  });
  await chay('B3a', async () => {
    const kh = await K.khach({});
    const v = await K.voucher(kh.sdt, { loai: 'fixed', gia_tri: 10000 });
    const d = await datDon(kh, [cb(CB1)], 'qr', { vouchers: [v] });
    const oid = d.ma_don ? await tienVe(d.ma_don) : 0;
    k('B3a voucher TIỀN dùng được với combo cho voucher: 50.000 − 10.000 = 40.000, voucher đã tiêu cho đúng đơn', d.tong === 40000 && await so('SELECT used_order_id FROM pos_voucher_grants WHERE code = ?', [v]) === oid && oid > 0,
      `${d.tong} ${moTa(d)}`);
  });
  await chay('B3b', async () => {
    const kh = await K.khach({});
    const pt = await K.voucher(kh.sdt, { loai: 'percent', gia_tri: 10 }), tien = await K.voucher(kh.sdt, { loai: 'fixed', gia_tri: 7000 });
    const b = await bao(kh, [cb(CB1)], { vouchers: [pt, tien] });
    k('B3b báo giá mềm: bỏ voucher %, giữ voucher tiền → 43.000; voucher_loi nêu đúng mã + câu đầy đủ', b.tong === 43000 && b.voucher_loi?.length === 1 && b.voucher_loi[0].ma === pt && b.voucher_loi[0].code === 'COMBO_CHI_VOUCHER_TIEN'
      && /giảm tiền/.test(b.voucher_loi[0].error), J([b.tong, b.voucher_loi]));
    const xet = Object.fromEntries((b.vouchers_xet || []).map((v) => [v.ma, v]));
    k('B3e vouchers_xet: voucher % mờ + lý do, voucher tiền dùng được', xet[pt]?.dung_duoc === false && xet[pt].ly_do?.length > 10 && xet[tien]?.dung_duoc === true, J(b.vouchers_xet));
    const d = await datDon(kh, [cb(CB1)], 'qr', { vouchers: [pt, tien] });
    if (d.ma_don) await tienVe(d.ma_don);
    k('B3b2 đặt được luôn với tổng đã báo; voucher % KHÔNG bị tính là đã dùng, voucher tiền đã dùng', d.tong === 43000 && (await mot('SELECT status FROM pos_voucher_grants WHERE code = ?', [pt])).status === 'available'
      && (await mot('SELECT status FROM pos_voucher_grants WHERE code = ?', [tien])).status === 'used', moTa(d));
  });
  await chay('B3c', async () => {
    const kh = await K.khach({});
    for (const [ten, o_] of [['mã % cả đơn', { loai: 'percent', gia_tri: 20 }], ['mã giảm một món', { loai: 'percent', gia_tri: 20, mot_mon: 'A' }]]) {
      const code = await K.ma(o_);
      const d = await datDon(kh, [cb(CB1), le(A)], 'qr', { ma_giam: code });
      if (d.ma_don) await tienVe(d.ma_don);
      k(`B3c ${ten} bị gỡ: tổng 80.000 đúng, ma_giam_loi COMBO_CHI_VOUCHER_TIEN, đặt được, mã không bị đếm lượt`, d.status === 200 && d.tong === 80000 && d.bao.ma_giam_loi?.code === 'COMBO_CHI_VOUCHER_TIEN'
        && await so('SELECT used_count FROM pos_discount_codes WHERE code = ?', [code]) === 0, `${d.tong} ${moTa(d)} ${J(d.bao?.ma_giam_loi)}`);
    }
    const tien = await K.ma({ loai: 'fixed', gia_tri: 15000 });
    const d = await datDon(kh, [cb(CB1)], 'qr', { ma_giam: tien });
    k('B3c2 mã TIỀN cả đơn dùng được: 35.000 (không gỡ oan)', d.status === 200 && d.tong === 35000 && d.bao.ma_giam_loi == null, `${d.tong} ${moTa(d)}`);
  });
  await chay('B3d', async () => {
    const kh = await K.khach({});
    const v = await K.voucher(kh.sdt, { loai: 'fixed', gia_tri: 10000 });
    const b = await bao(kh, [cb(CB1), cb(CBA)], { vouchers: [v] });
    k('B3d một combo tắt voucher → voucher tiền cũng bị gỡ (90.000), lý do nêu tên combo đó', b.tong === 90000 && b.voucher_loi?.[0]?.code === 'COMBO_CHI_VOUCHER_TIEN' && /Combo App/.test(b.voucher_loi[0].error), J([b.tong, b.voucher_loi]));
  });
  await chay('B4a', async () => {
    const kh = await K.khach({});
    const b = await bao(kh, [cb(CB1, CHON2, 2)]);
    k('B4a báo giá: combo MỘT dòng — tên, đơn giá 68.000, thành tiền 136.000 (Σ dòng máy chủ), thanh_phan đủ cỡ / chênh / topping — so BẰNG', J(b.dong) === J([{ ma: CB1.ma, ten: 'Combo Trà Bánh', co: null, so_luong: 2, don_gia: 68000,
      thanh_tien: 136000, tich_diem: true, thanh_phan: [
        { ma: ma(A), ten: 'Trà A (L)', co: 'lon', co_ten: 'L', chenh: 5000, topping: [{ ma: ma(T1), ten: 'Trân châu T', so_phan: 2, don_gia: 5000, thanh_tien: 20000 }] },
        { ma: ma(C), ten: 'Bánh C', co: null, co_ten: null, chenh: 3000, topping: [] }] }]), J(b.dong));
    k('B4a2 tam_tinh 136.000 = tong = Σ thanh_tien', b.tam_tinh === 136000 && b.tong === 136000, `${b.tam_tinh} ${b.tong}`);
  });
  const GIO_LAN = () => [le(M, 2), cb(CB1), le(B), cb(CBA, CHON2, 3), cb(CB1, [x(1, C), x(0, A)]), le(A, 1, { co: 'lon', topping: [{ ma: ma(T1), so_phan: 1 }] })];
  await chay('B4b', async () => {
    const kh = await K.khach({});
    const b = await bao(kh, GIO_LAN());
    k('B4b hai combo khác nhau + hai dòng CÙNG combo khác lựa chọn + món lẻ xen giữa: đúng thứ tự giỏ, đúng tiền từng dòng (40 · 50 · 25 · 174 · 53 · 35 nghìn)',
      J((b.dong || []).map((d) => [d.ma, d.so_luong, d.thanh_tien])) === J([[ma(M), 2, 40000], [CB1.ma, 1, 50000], [ma(B), 1, 25000], [CBA.ma, 3, 174000], [CB1.ma, 1, 53000], [ma(A), 1, 35000]]), J(b.dong));
    k('B4b2 món bên trong đúng combo của nó; ô gửi ngược thứ tự vẫn về đúng ô; món lẻ không có thanh_phan', J((b.dong || []).map((d) => (d.thanh_phan ? d.thanh_phan.map((t) => t.ten) : null)))
      === J([null, ['Trà A (M)', 'Bánh B'], null, ['Trà A (L)', 'Bánh C'], ['Trà A (M)', 'Bánh C'], null]), J(b.dong));
    k('B4b3 topping ly lẻ ở đúng ly lẻ; tổng 382.000', J(b.dong?.[5]?.topping) === J([{ ma: ma(T1), ten: 'Trân châu T', so_phan: 1, don_gia: 5000, thanh_tien: 5000 }]) && b.tong === 382000, `${b.tong}`);
  });
  await chay('B4c', async () => {
    const kh = await K.khach({ vi: 60000 });
    await db.run("UPDATE pos_membership_tiers SET goi = json_array(json_object('so_thang', 3, 'gia', 100000, 'bat', json('true'))), card_price = 100000 WHERE id = ?", [VANG]);
    const b = await bao(kh, [cb(CB1), { loai: 'the', hang_id: VANG, so_thang: 3 }]);
    k('B4c combo + thẻ hạng một giỏ: hai dòng đúng loại, không lẫn (K5)', b.status === 200 && b.dong?.[0]?.thanh_phan?.length === 2 && b.dong[1].loai === 'the' && b.dong[1].thanh_tien === 100000, `${moTa(b)} ${J(b.dong)}`);
    const d = await datDon(kh, [cb(CB1)], 'vi');
    k('B4c2 trả hết bằng tài khoản → đơn ngay, ví 60.000 → 10.000 (K5)', d.status === 200 && d.tien_trinh === 'da_tra' && (await goi('GET', `/wallets/${kh.sdt}`)).balance === 10000, moTa(d));
    const kh2 = await K.khach({ vi: 20000 });
    const h = await datDon(kh2, [cb(CB1)], 'vi_qr');
    const oid = h.ma_don ? await tienVe(h.ma_don) : 0;
    k('B4c3 trả một phần tài khoản + QR: giữ ví 20.000, còn 30.000 (K5)', h.giu_vi === 20000 && h.con_lai === 30000 && oid > 0, `${h.giu_vi} ${h.con_lai} ${moTa(h)}`);
  });

  // ════════════════════════════════════════════════════════════════════════
  muc('B5 — đọc lại đơn (danh sách, chi tiết, bill)');
  await chay('B5a', async () => {
    const kh = await K.khach({});
    const d = await datDon(kh, GIO_LAN());
    const truoc = await xem(kh, d.ma_don), dsT = (await goiKh(kh.tk, 'GET', '/don')).data?.[0];
    await tienVe(d.ma_don);
    const sau = await xem(kh, d.ma_don), dsS = (await goiKh(kh.tk, 'GET', '/don')).data?.[0];
    k('B5a món của đơn CHƯA trả và ĐÃ trả giống nhau từng byte', truoc.mon?.length === 6 && J(truoc.mon) === J(sau.mon), `${J(truoc.mon)} ≠ ${J(sau.mon)}`);
    const c = sau.mon?.[3];
    k('B5a2 dòng combo trong đơn đã trả: tên, 3 suất × (40.000 + 8.000 chênh + 10.000 topping) = 174.000, tắt điểm', c?.ten === 'Combo App' && c.so_luong === 3 && c.don_gia === 58000 && c.thanh_tien === 174000 && c.tich_diem === false && c.thanh_phan?.[0]?.topping?.[0]?.so_phan === 2, J(c));
    k('B5d App cũ cộng: Σ (thành tiền + topping của dòng) = tạm tính 382.000 ở cả hai trạng thái', [truoc, sau].every((r) => cong(r.mon || [], (x_) => x_.thanh_tien + cong(x_.topping || [], (t) => t.thanh_tien)) === 382000));
    k('B5d2 App cũ vẽ được: mọi dòng có đủ khoá cũ đúng kiểu; combo không có `loai`', (sau.mon || []).every((x_) => typeof x_.ten === 'string' && typeof x_.ma === 'string' && Number.isInteger(x_.so_luong) && Number.isInteger(x_.don_gia) && Number.isInteger(x_.thanh_tien)
      && 'co' in x_ && 'ghi_chu' in x_ && !('loai' in x_)), J(sau.mon));
    k('B5e so_mon đếm combo là một món: 2 + 1 + 1 + 3 + 1 + 1 = 9, mon_dau, giam không nhảy khi trả xong', dsT?.so_mon === 9 && dsS?.so_mon === 9 && dsT.mon_dau === 'Nước M' && dsS.mon_dau === 'Nước M' && dsT.giam === dsS.giam && dsS.giam === 0, J([dsT, dsS]));
  });
  await chay('B5b', async () => {
    const kh = await K.khach({});
    const r = await banQuay([cq(CB1.id, [xq(0, A, 'lon', [[T1, 1]]), xq(1, B)], 2), { product_id: M.id, quantity: 1 }], { customer_phone: kh.sdt });
    const code = r.order?.code, g = await xem(kh, code), ds = (await goiKh(kh.tk, 'GET', '/don')).data?.[0];
    k('B5b combo bán ở QUẦY hiện trong App: một dòng 120.000 (2 × (50.000 + 5.000 + 5.000)) + món lẻ', J((g.mon || []).map((x_) => [x_.ma, x_.ten, x_.so_luong, x_.don_gia, x_.thanh_tien])) === J([[CB1.ma, 'Combo Trà Bánh', 2, 60000, 120000], [ma(M), 'Nước M', 1, 20000, 20000]]), J(g.mon));
    k('B5b2 thành phần đủ cỡ, chênh, topping', J(g.mon?.[0]?.thanh_phan) === J([{ ma: ma(A), ten: 'Trà A (L)', co: 'lon', co_ten: 'L', chenh: 5000, topping: [{ ma: ma(T1), ten: 'Trân châu T', so_phan: 1, don_gia: 5000, thanh_tien: 10000 }] },
      { ma: ma(B), ten: 'Bánh B', co: null, co_ten: null, chenh: 0, topping: [] }]), J(g.mon?.[0]?.thanh_phan));
    k('B5e2 danh sách: so_mon 3, mon_dau = tên combo', ds?.so_mon === 3 && ds.mon_dau === 'Combo Trà Bánh', J(ds));
  });
  await chay('B5c', async () => {
    const kh = await K.khach({ hang: 'vang' });
    const d = await datDon(kh, [cb(CB1, CHON2, 2), cb(CBA), le(B)]);
    await tienVe(d.ma_don);
    const hd = (await xem(kh, d.ma_don)).hoa_don || [];
    const mon = hd.filter((x_) => x_.loai === 'mon').map((x_) => x_.trai);
    k('B5c bill App: combo một dòng có tên + số suất, món bên trong ngay dưới, chênh ghi rõ', mon[0] === '2 x Combo Trà Bánh' && /Trà A \(L\).*5\.000/.test(mon[1]) && !mon.includes('2 x Trà A (L)'), J(mon));
    k('B5c2 combo tắt điểm có dòng "không tích điểm", chỉ ở combo đó', hd.filter((x_) => /không tích điểm/i.test(x_.trai)).length === 1 && mon.findIndex((t) => /không tích điểm/i.test(t)) === mon.indexOf('1 x Combo App') + 1, J(mon));
    k('B5c3 không chữ "undefined" / "null" / "NaN" ở dòng nào', hd.length > 0 && !/undefined|null|NaN/.test(J(hd.map((x_) => [x_.trai, x_.phai, x_.ghi_chu]))), J(hd));
    const n = (s) => Number(String(s || '0').replace(/[^\d]/g, '')), goc = cong(hd.filter((x_) => x_.loai === 'mon'), (x_) => n(x_.phai));
    k('B5c4 Σ tiền các dòng món trên bill = tiền món máy chủ ghi sau hạng', goc > 0 && goc === d.tong, `${goc} ≠ ${d.tong} ${J(hd.filter((x_) => x_.loai === 'mon'))}`);
    k('B5c5 nhãn ưu đãi hạng ở ĐÚNG dòng: combo 1 "−5%", món lẻ "−10%", combo tắt cộng hạng không nhãn', /−5%/.test(hd.find((x_) => x_.trai === '2 x Combo Trà Bánh')?.nhan_uu_dai || '') && /−10%/.test(hd.find((x_) => x_.trai === '1 x Bánh B')?.nhan_uu_dai || '')
      && !hd.find((x_) => x_.trai === '1 x Combo App')?.nhan_uu_dai, J(hd.filter((x_) => x_.loai === 'mon')));
  });

  // ════════════════════════════════════════════════════════════════════════
  muc('B6 — khách đang quét QR mà quán đổi giá / sửa / tắt combo');
  await chay('B6', async () => {
    const kh = await K.khach({});
    const d = await datDon(kh, [cb(CB1)]);
    const chup = JSON.parse((await phienCua(d.ma_don))?.combo_chup || 'null');
    k('B6a0 phiên App lưu bản chụp combo kèm giá lẻ từng ô [30.000, 25.000]', J(chup?.[0]?.le) === '[30000,25000]' && chup[0].id === CB1.id, J(chup));
    await db.run('UPDATE pos_products SET price = 90000 WHERE id = ?', [B.id]);
    const oid = await tienVe(d.ma_don);
    await db.run('UPDATE pos_products SET price = 25000 WHERE id = ?', [B.id]);
    k('B6a đổi giá bánh 25.000 → 90.000 giữa chừng: đơn vẫn 50.000 = 27.273 + 22.727', J((oid ? await dongGhi(oid) : []).map((r) => r.unit_price)) === '[27273,22727]');
    const e = await datDon(kh, [cb(CB1, CHON2)]);
    await goi('PUT', `/chuong-trinh/${CB1.id}`, { gia: 99000, ten: 'Combo Đổi Tên' });
    await goi('PUT', `/chuong-trinh/${CB1.id}`, { dang_bat: false });
    const oid2 = await tienVe(e.ma_don), g = await xem(kh, e.ma_don);
    await goi('PUT', `/chuong-trinh/${CB1.id}`, { gia: 50000, ten: 'Combo Trà Bánh', dang_bat: true });
    k('B6b sửa giá 99.000 + đổi tên + tắt giữa chừng: đơn vẫn 68.000, bill giữ tên lúc đặt', oid2 > 0 && g.tong === 68000 && g.mon?.[0]?.ten === 'Combo Trà Bánh' && g.mon[0].thanh_tien === 68000, `${oid2} ${J(g.mon)}`);
  });

  // ════════════════════════════════════════════════════════════════════════
  muc('B7 — nơi khác còn liệt kê món lẻ');
  await chay('B7a', async () => {
    const kh = await K.khach({});
    const d = await datDon(kh, [cb(CB1, CHON2, 2, { ghi_chu: 'ít đá' }), le(M)]);
    await tienVe(d.ma_don);
    const r = (await goi('GET', '/kh/don-app')), don = (r.data || []).find((x_) => x_.ma === d.ma_don);
    k('B7a đơn App chờ ở quầy: người pha thấy combo một dòng + từng món bên trong (cỡ, topping)', J(don?.mon) === J([{ ten: 'Combo Trà Bánh', so_luong: 2, ghi_chu: 'ít đá', thanh_phan: [{ ten: 'Trà A (L)', topping: [{ ten: 'Trân châu T', so_phan: 2 }] }, { ten: 'Bánh C', topping: [] }] },
      { ten: 'Nước M', so_luong: 1, ghi_chu: null }]), J(don?.mon));
  });
  const datGiao = async (kh, mon) => {
    const bp = await goiKh(kh.tk, 'POST', '/giao/bao-phi', { dia_chi: 'Số 2 Đường thử combo, Ba Đình, Hà Nội' });
    if (bp.status !== 200) throw new Error('báo phí: ' + moTa(bp));
    const d = await datDon(kh, mon, 'qr', { cach_nhan: 'giao', giao: { ma_bao_phi: bp.ma_bao_phi, ten: 'Khách thử', sdt: kh.sdt } });
    return { d, oid: d.ma_don ? await tienVe(d.ma_don) : null };
  };
  await chay('B7b', async () => {
    const kh = await K.khach({});
    const { d, oid } = await datGiao(kh, [cb(CB1, CHON2, 2), le(B)]);
    const c = ((await goi('GET', '/giao-hang')).chuyen || []).find((x_) => Number(x_.order_id) === oid);
    k('B7b0 combo giao tận nơi đặt được (K5): 136.000 + 25.000 + phí 23.000', d.tong === 184000 && oid > 0, `${d.tong} ${moTa(d)}`);
    const chu = J(c?.mon);
    k('B7b đơn giao: mỗi combo một dòng "Combo Trà Bánh (Trà A (L) [Trân châu T x2] + Bánh C)" × 2, món lẻ riêng', c?.mon?.length === 2 && chu.includes('Combo Trà Bánh (Trà A (L) [Trân châu T x2] + Bánh C)') && chu.includes('Bánh B'), chu);
    k('B7b2 giờ gọi tài xế vẫn đếm từng ly phải pha: 2 suất × 2 món + 1 = 5', c?.so_mon === 5, `${c?.so_mon}`);
  });
  await chay('B7e', async () => {
    const kh = await K.khach({});
    const { oid } = await datGiao(kh, [cb(CB1), le(B)]);
    const gh = nap('utils', 'giaoHang.js'), don = await mot('SELECT * FROM pos_orders WHERE id = ?', [oid]), c = await mot('SELECT * FROM pos_giao_chuyen WHERE order_id = ?', [oid]);
    const tx = await db.beginTransaction();
    let ds;
    try {   // đo trong giao dịch rồi bỏ — không để lại hàng hỏng của đơn chưa huỷ
      await gh.chotHuyGiao(tx, { c, doDaPha: 'bo_di' }, don, { username: 'thu', display_name: 'thu' }, getNow());
      ds = await tx.query('SELECT product_code, quantity, unit_price, damage_value FROM pos_damage_logs WHERE order_id = ?', [oid]);
    } finally { await tx.rollback(); }
    k('B7e huỷ chuyến, đồ bỏ đi: bánh trong combo tính 22.727, bánh lẻ 25.000 — không gộp hai cái theo giá cao', cong(ds, (r) => r.damage_value) === 75000 && ds.length === 3, J(ds));
  });
  await chay('B7c', async () => {
    const kh = await K.khach({});
    await banQuay([cq(CB1.id, [xq(0, A), xq(1, B)], 2), { product_id: M.id, quantity: 3 }], { customer_phone: kh.sdt });
    const r = await goi('GET', `/v2/customers/${kh.sdt}/full`);
    const chu = J(r).match(/"mon_tom_tat":"([^"]*)"/)?.[1];
    k('B7c thẻ khách ở quầy: combo một mục, món lẻ như cũ', chu === 'Combo Trà Bánh (Trà A (M) + Bánh B) ×2, Nước M ×3', chu);
    const kh2 = await K.khach({});
    await banQuay([{ product_id: A.id, quantity: 2, topping: [{ product_id: T1.id, so_phan: 1 }] }, { product_id: M.id, quantity: 1 }], { customer_phone: kh2.sdt });
    const c2 = J(await goi('GET', `/v2/customers/${kh2.sdt}/full`)).match(/"mon_tom_tat":"([^"]*)"/)?.[1];
    k('B7c2 đơn không combo: chữ y như trước (K5)', c2 === 'Trà A (M) ×2, Trân châu T ×2, Nước M ×1', c2);
  });
  await chay('B7d', async () => {
    const r = await banQuay([cq(CB1.id, [xq(0, A, null, [[T1, 1]]), xq(1, B)], 2), { product_id: M.id, quantity: 1 }]);
    await db.run("UPDATE pos_orders SET payment_method = 'cho_thu', payment_status = 'pending', debt_amount = total, cash_amount = 0 WHERE id = ?", [r.order?.id]);
    const c = await goi('GET', '/orders/cho-thu'), don = (c.data || []).find((x_) => Number(x_.id) === Number(r.order?.id));
    const mon = don?.items;
    k('B7d bill chờ thu: combo một dòng, không lòi khoá nội bộ', J((mon || []).map((x_) => [x_.product_name, x_.quantity])) === J([['Combo Trà Bánh (Trà A (M) [Trân châu T] + Bánh B)', 2], ['Nước M', 1]]) && !/combo_so|dong_cha_id/.test(J(mon)), J(mon));
    await db.run("UPDATE pos_orders SET payment_method = 'cash', payment_status = 'paid', debt_amount = 0, cash_amount = total WHERE id = ?", [r.order?.id]);
  });

  // ════════════════════════════════════════════════════════════════════════
  muc('B8 — báo sự cố một món trong combo');
  await chay('B8', async () => {
    const kh = await K.khach({});
    const den = (oid, p, them) => goi('POST', '/damages', { order_id: oid, product_code: p.code, quantity: 1, reason: 'damaged', action: 'refund', refund_amount: 1000, ...them });
    const r = await banQuay([cq(CB1.id, [xq(0, A), xq(1, B)]), { product_id: B.id, quantity: 1 }], { customer_phone: kh.sdt }), oid = r.order?.id;
    const a = await den(oid, A, { co_ma: 'thuong' }), ghi = await den(oid, A, { co_ma: 'thuong', action: 'none', refund_amount: 0 });
    k('B8a món chỉ có trong combo: đền tiền lẫn "chỉ ghi nhận" đều bị từ chối, câu chỉ sang "Làm lại"', [a, ghi].every((x_) => x_.status === 400 && x_.code === 'COMBO_LAM_LAI' && /Làm lại/.test(x_.error)), `${moTa(a)} · ${moTa(ghi)}`);
    const saiCo = await den(oid, A, { co_ma: 'lon' });
    k('B8a3 hỏi cỡ mà đơn không có (đơn có cỡ M trong combo) → CO_KHONG_HOP_LE như món thường', saiCo.status === 400 && saiCo.code === 'CO_KHONG_HOP_LE', moTa(saiCo));
    k('B8a2 không ghi dòng sự cố, không cộng ví', await so('SELECT COUNT(*) FROM pos_damage_logs WHERE order_id = ?', [oid]) === 0 && (await goi('GET', `/wallets/${kh.sdt}`)).balance === 0);
    const qua = await den(oid, B, { refund_amount: 25001 }), hai = await den(oid, B, { quantity: 2, refund_amount: 25000 }), du = await den(oid, B, { refund_amount: 25000 });
    k('B8b bánh LẺ cùng mã vẫn đền được, trần chỉ tính bánh lẻ: 25.001 → VUOT_GIA · 2 cái → VUOT_SO_LUONG · 25.000 → được', qua.code === 'VUOT_GIA' && hai.code === 'VUOT_SO_LUONG' && du.status === 200, `${moTa(qua)} · ${moTa(hai)} · ${moTa(du)}`);
    // combo có giá phần chia CAO hơn món lẻ: trần không được mượn giá trong combo
    const cao = await taoCt(COMBO({ ten: 'Combo Cao', gia: 200000, mua_kem: [] }));
    const r2 = await banQuay([cq(cao.id, [xq(0, A), xq(1, B)]), { product_id: B.id, quantity: 1 }], { customer_phone: kh.sdt });
    const q2 = await den(r2.order?.id, B, { refund_amount: 25001 });
    await den(r2.order?.id, B, { action: 'none', refund_amount: 0 });
    k('B8b2 bánh trong combo chia 90.909 — trần đền + giá trị hàng hỏng của bánh LẺ vẫn 25.000', q2.code === 'VUOT_GIA' && await so('SELECT damage_value FROM pos_damage_logs WHERE order_id = ?', [r2.order?.id]) === 25000, moTa(q2));
    await goi('PUT', `/chuong-trinh/${cao.id}`, { dang_bat: false });
  });

  // ════════════════════════════════════════════════════════════════════════
  muc('C4 — sổ khớp sau huỷ / hoàn / làm lại');
  const ton = async (...ps) => { const ds = await fetch(`${m.goc}/products`, { headers: { Authorization: 'Bearer ' + ctx.token.chu } }).then((r) => r.json()); return ps.map((p) => (ds.products || ds).find((y) => y.id === p.id).stock_quantity); };
  const so2 = async (kh) => ({ vi: (await goi('GET', `/wallets/${kh.sdt}`)).balance, diem: (await goi('GET', `/loyalty/points/${kh.sdt}`)).points });
  const banVi = async (vi, tuyChon = {}) => {
    const kh = await K.khach({ vi });
    const v = tuyChon.voucher ? await K.voucher(kh.sdt, { loai: 'fixed', gia_tri: tuyChon.voucher }) : null;
    const t0 = await ton(A, B, C, T1);
    const d = await datDon(kh, tuyChon.mon || [cb(CB1, CHON2, 2)], 'vi', v ? { vouchers: [v] } : {});
    return { kh, v, t0, d, oid: Number((await phienCua(d.ma_don || ''))?.order_id) || 0 };
  };
  await chay('C4a', async () => {
    const { kh, v, t0, d, oid } = await banVi(200000, { voucher: 6000 });
    const s1 = await so2(kh), t1 = await ton(A, B, C, T1);
    k('C4a bán 136.000 − voucher 6.000 = 130.000: ví còn 70.000, +13 điểm; kho Trà −2, Bánh C −2, trân châu −4, Bánh B đứng yên', d.tong === 130000 && s1.vi === 70000 && s1.diem === 13
      && J(t1.map((n, i) => n - t0[i])) === '[-2,0,-2,-4]', `${d.tong} ${J(s1)} ${J(t1.map((n, i) => n - t0[i]))}`);
    const h = await goi('PUT', `/orders/${oid}/cancel`, { reason: 'COMBO-1c huỷ thử' });
    const s2 = await so2(kh);
    k('C4a2 huỷ: ví về 200.000, điểm về 0, kho về như trước', h.status === 200 && s2.vi === 200000 && s2.diem === 0 && J(await ton(A, B, C, T1)) === J(t0), `${moTa(h)} ${J(s2)}`);
    // luật voucher sau huỷ là luật chung của quầy (đơn món lẻ cùng voucher) — combo không được khác
    const l = await banVi(200000, { voucher: 6000, mon: [le(A, 2)] });
    await goi('PUT', `/orders/${l.oid}/cancel`, { reason: 'COMBO-1c huỷ thử' });
    const tt = async (code) => J(await mot('SELECT status, used_order_id IS NULL AS trong FROM pos_voucher_grants WHERE code = ?', [code]));
    k('C4a3 lượt voucher sau huỷ: cùng kết quả với đơn món lẻ', l.oid > 0 && await tt(v) === await tt(l.v), `${await tt(v)} ≠ ${await tt(l.v)}`);
  });
  await chay('C4b', async () => {
    const kh = await K.khach({}), q = await banQuay([cq(CB1.id, [xq(0, A, 'lon', [[T1, 2]]), xq(1, C)], 2)], { customer_phone: kh.sdt }), oid = q.order?.id;
    const s0 = await so2(kh);
    const r = await goi('POST', '/hoan', { ma_gui: `combo1choan${oid}`, order_id: oid, so_tien: 136000, cach: 'vao_vi', ly_do: 'COMBO-1c hoàn cả đơn', pin: PIN_CHU });
    const s = await so2(kh);
    k('C4b đơn tiền mặt 136.000 (+13 điểm) hoàn cả đơn vào tài khoản: ví 0 → 136.000, 13 điểm thu lại hết', s0.vi === 0 && s0.diem === 13 && r.status === 200 && s.vi === 136000 && s.diem === 0, `${moTa(r)} ${J(s0)} ${J(s)}`);
    const r2 = await goi('POST', '/hoan', { ma_gui: `combo1choanlai${oid}`, order_id: oid, so_tien: 1000, cach: 'vao_vi', ly_do: 'hoàn thêm', pin: PIN_CHU });
    k('C4b2 không hoàn được quá số đã trả', r2.status >= 400 && (await so2(kh)).vi === 136000, moTa(r2));
  });
  // Bổ sung phạm vi 27.12 (Phát hiện 1): đền món LẺ trùng mã với món trong combo → điểm trừ theo dòng LẺ, không trộn dòng trong combo. 10.000đ = 1 điểm.
  await chay('C4f', async () => {
    const tat = await taoCt(COMBO({ ten: 'Combo Tắt điểm', gia: 200000, tich_diem: false, mua_kem: [] })), bat = await taoCt(COMBO({ ten: 'Combo Bật điểm', gia: 200000, mua_kem: [] }));
    const banh = (n, them = {}) => ({ product_id: B.id, quantity: n, ...them }), AB = [xq(0, A), xq(1, B)];
    /** Bán tiền mặt rồi lần lượt từng bước: [số bánh lẻ đền, tiền] hoặc số tiền hoàn vào tài khoản. → [điểm lúc bán, điểm sau từng bước…] */
    const chuoi = async (items, buoc) => {
      const kh = await K.khach({}), oid = (await banQuay(items, { customer_phone: kh.sdt })).order?.id, ra = [(await so2(kh)).diem];
      for (const [i, b] of buoc.entries()) {
        const r = Array.isArray(b) ? await goi('POST', '/damages', { order_id: oid, product_code: B.code, quantity: b[0], reason: 'damaged', action: 'refund', refund_amount: b[1] })
          : await goi('POST', '/hoan', { ma_gui: `combo1cdiem${oid}x${i}`, order_id: oid, so_tien: b, cach: 'vao_vi', ly_do: 'hoàn sau đền', pin: PIN_CHU });
        ra.push(r.status === 200 ? (await so2(kh)).diem : moTa(r));
      }
      return J(ra);
    };
    const ca = async (ten, items, buoc, mong) => { const ra = await chuoi(items, buoc); k(ten, ra === J(mong), `${ra} ≠ ${J(mong)}`); };
    const voi = async (p_, cot, gt, fn) => { const cu = await mot(`SELECT ${cot} AS v FROM pos_products WHERE id = ?`, [p_.id]); await db.run(`UPDATE pos_products SET ${cot} = ? WHERE id = ?`, [gt, p_.id]);
      try { await fn(); } finally { await db.run(`UPDATE pos_products SET ${cot} = ? WHERE id = ?`, [cu.v, p_.id]); } };
    await ca('C4f combo TẮT điểm 200.000 (A + B) + 4 B lẻ: +10 điểm; đền cả 4 B lẻ 100.000 → 0', [cq(tat.id, AB), banh(4)], [[4, 100000]], [10, 0]);
    await ca('C4f2 cùng đơn, đền từng B lẻ 25.000: 10 → 7 → 5 → 2 → 0 (mỗi lần 2,5 điểm, làm tròn lên trên tổng)', [cq(tat.id, AB), banh(4)], [[1, 25000], [1, 25000], [1, 25000], [1, 25000]], [10, 7, 5, 2, 0]);
    await ca('C4f3 đền 1 B lẻ rồi hoàn nửa phần còn lại 137.500, rồi hoàn nốt: 10 → 7 → 3 → 0', [cq(tat.id, AB), banh(4)], [[1, 25000], 137500, 137500], [10, 7, 3, 0]);
    await voi(B, 'he_so_diem', 2, () => ca('C4f4 B lẻ nhân đôi điểm: +20; đền 1 B lẻ −5, đền nốt 3 → 0', [cq(tat.id, AB), banh(4)], [[1, 25000], [3, 75000]], [20, 15, 0]));
    await voi(B, 'topping_cho_mon', J([T1.id]), async () => {
      const lys = [cq(tat.id, [xq(0, A), xq(1, B, null, [[T1, 1]])]), banh(4, { topping: [{ product_id: T1.id, so_phan: 1 }] })];
      await ca('C4f5 B lẻ có topping (30.000/cái), B trong combo cũng có topping: +12; đền 1 cái −3, đền nốt 3 → 0', lys, [[1, 30000], [3, 90000]], [12, 9, 0]);
      await voi(T1, 'tich_diem', 0, () => ca('C4f6 topping TẮT điểm: +10; đền 2 cái 60.000 chỉ trừ phần bánh 50.000 (−5), đền nốt 2 → 0', lys, [[2, 60000], [2, 60000]], [10, 5, 0]));
    });
    await voi(B, 'tich_diem', 0, () => ca('C4f7b (giữ nguyên) như C4f7 nhưng dừng sau khi đền 4 B lẻ: giữ 10 điểm — phép I8 (C4d2) phải đồng ý', [cq(bat.id, AB), banh(4)], [[4, 100000]], [10, 10]));
    await voi(B, 'tich_diem', 0, () => ca('C4f7 (giữ nguyên) combo BẬT điểm + B TẮT điểm: +10 (chỉ phần Trà 109.091); đền cả 4 B lẻ → vẫn 10; hoàn nốt 200.000 → 0', [cq(bat.id, AB), banh(4)], [[4, 100000], 200000], [10, 10, 0]));
    await ca('C4f8 (giữ nguyên) combo BẬT điểm + B lẻ bật: +30; đền cả 4 B lẻ → 20', [cq(bat.id, AB), banh(4)], [[4, 100000]], [30, 20]);
    await ca('C4f9 (giữ nguyên) đơn KHÔNG combo, Bánh C 40.000 + 4 B: +14; đền 1 → 11, đền nốt 3 → 4', [{ product_id: C.id, quantity: 1 }, banh(4)], [[1, 25000], [3, 75000]], [14, 11, 4]);
    // Ly có dòng BẬT lẫn dòng TẮT điểm, đền MỘT PHẦN rồi dừng: máy chủ và phép tự kiểm I8 (Đối soát, khôi phục) phải ra cùng số.
    await voi(B, 'topping_cho_mon', J([T1.id]), async () => {
      const lyTp = (n) => banh(n, { topping: [{ product_id: T1.id, so_phan: 1 }] });
      await voi(T1, 'tich_diem', 0, async () => {
        await ca('C4g KHÔNG combo, 4 B lẻ kèm topping TẮT điểm: +10; đền 2 cái 60.000 → chỉ phần bánh 50.000 tính, còn 5', [lyTp(4)], [[2, 60000]], [10, 5]);
        await ca('C4g2 như trên, kèm combo TẮT điểm có B: +10, còn 5', [cq(tat.id, AB), lyTp(4)], [[2, 60000]], [10, 5]);
        await ca('C4g3 2 B trơn + 2 B có topping TẮT (cùng mã): +10; đền 44.000 → phần tắt 44.000 × 10/110 = 4.000, còn 6', [banh(2), lyTp(2)], [[2, 44000]], [10, 6]);
      });
      await voi(B, 'tich_diem', 0, () => ca('C4g4 ngược lại: B TẮT, topping BẬT: 4 cái +2; đền 2 cái 60.000 → phần topping 10.000, còn 1', [lyTp(4)], [[2, 60000]], [2, 1]));
    });
    const i8 = await BAT_BIEN.I8(ctx.q, {});
    k('C4g5 phép tự kiểm I8 đồng ý với MỌI đơn ở trên (C4f…, C4g…)', !i8.length, i8.join(' | '));
    // Kho CHƯA có cột combo_so (sao lưu cũ / máy chưa nâng cấp): I8 vẫn chạy, đơn không combo không bị báo.
    const thuMuc = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_combo1c_cu_')), tep = path.join(thuMuc, 'cu.db');
    try {
      const donCombo = (await db.query('SELECT DISTINCT o.code FROM pos_orders o JOIN pos_order_items i ON i.order_id = o.id WHERE i.combo_so IS NOT NULL')).map((r) => r.code);
      await db.run(`VACUUM INTO '${tep}'`);
      const cu = require(require.resolve('@libsql/client', { paths: [m.mayChu] })).createClient({ url: 'file:' + tep });
      await cu.execute('ALTER TABLE pos_order_items DROP COLUMN combo_so');
      const lech = (await BAT_BIEN.I8(async (sql) => (await cu.execute(sql)).rows, {})).filter((l) => !donCombo.some((c) => l.includes(c)));
      cu.close();
      k('C4g6 kho cũ chưa có cột combo_so: I8 chạy được, đơn không combo không bị báo oan', donCombo.length > 0 && !lech.length, lech.join(' | '));
    } finally { fs.rmSync(thuMuc, { recursive: true, force: true }); }
    for (const c of [tat, bat]) await goi('PUT', `/chuong-trinh/${c.id}`, { dang_bat: false });
  });
  await chay('C4c', async () => {
    const { kh, t0, d, oid } = await banVi(200000);
    const s1 = await so2(kh), dong = (await dongGhi(oid)).find((r) => r.product_id === C.id);
    await goi('POST', `/kh/don-app/${(await mot('SELECT id FROM pos_don_app WHERE ma = ?', [d.ma_don]))?.id}/dang-lam`);   // bếp đã nhận mới làm lại được
    const r = await goi('POST', '/kho/lam-lai', { ma_gui: `combo1clamlai${oid}`, order_id: oid, dong: [{ dong_id: dong.id, so_ly: 1, ly_do: 'pha_nham' }] });
    const t1 = await ton(A, B, C, T1);
    k('C4c làm lại một Bánh C trong combo: kho Bánh C trừ thêm đúng 1, tiền / điểm / đơn không đổi', r.status === 200 && J(t1.map((n, i) => n - t0[i])) === '[-2,0,-3,-4]' && J(await so2(kh)) === J(s1)
      && await so('SELECT total FROM pos_orders WHERE id = ?', [oid]) === d.tong, `${moTa(r)} ${J(t1.map((n, i) => n - t0[i]))}`);
  });

  // ════════════════════════════════════════════════════════════════════════
  muc('C5 — dữ liệu: sửa / xoá combo, đơn không combo');
  await chay('C5c', async () => {
    const kh = await K.khach({}), cbx = await taoCt(COMBO({ ten: 'Combo Sẽ Xoá', mua_kem: [] }));
    const d = await datDon(kh, [cb(cbx, CHON2)]);
    await tienVe(d.ma_don);
    const g0 = await xem(kh, d.ma_don);
    await goi('PUT', `/chuong-trinh/${cbx.id}`, { ten: 'Tên khác', gia: 77000 });
    k('C5c sửa tên + giá combo: đơn cũ + bill cũ không đổi một chữ', g0.mon?.length === 1 && J(await xem(kh, d.ma_don)) === J(g0));
    await goi('PUT', `/chuong-trinh/${cbx.id}`, { dang_bat: false });
    k('C5c2 tắt combo: đơn cũ không đổi', J(await xem(kh, d.ma_don)) === J(g0));
    const xoa = await goi('DELETE', `/chuong-trinh/${cbx.id}`), g1 = await xem(kh, d.ma_don);
    k('C5c3 xoá combo: đơn cũ giữ tên, tiền, món, bill (chỉ `ma` thành null — combo không còn)', xoa.status === 200 && J({ ...g0, mon: g0.mon.map((x_) => ({ ...x_, ma: null })) }) === J(g1), `${moTa(xoa)} ${J(g1.mon)}`);
  });
  await chay('C5b', async () => {
    const kh = await K.khach({});
    const d = await datDon(kh, [le(A, 2, { co: 'lon', ghi_chu: 'nóng', topping: [{ ma: ma(T1), so_phan: 1 }] }), le(M)]);
    await tienVe(d.ma_don);
    const g = await xem(kh, d.ma_don);
    k('C5b đơn KHÔNG combo đọc y hợp đồng v73: đúng khoá, đúng số (K5)', J(g.mon) === J([{ ma: ma(A), ten: 'Trà A (L)', co: 'lon', so_luong: 2, don_gia: 35000, thanh_tien: 70000, ghi_chu: 'nóng', topping: [{ ma: ma(T1), ten: 'Trân châu T', so_phan: 1, don_gia: 5000, thanh_tien: 10000 }] },
      { ma: ma(M), ten: 'Nước M', co: null, so_luong: 1, don_gia: 20000, thanh_tien: 20000, ghi_chu: null }]), J(g.mon));
    k('C5b2 báo giá giỏ không combo: đúng khoá cũ (K5)', J(d.bao?.dong) === J([{ ma: ma(A), co: 'lon', so_luong: 2, don_gia: 35000, thanh_tien: 70000, topping: [{ ma: ma(T1), ten: 'Trân châu T', so_phan: 1, don_gia: 5000, thanh_tien: 10000 }] },
      { ma: ma(M), co: null, so_luong: 1, don_gia: 20000, thanh_tien: 20000 }]), J(d.bao?.dong));
    const { bamGio } = nap('utils', 'donApp.js');
    const bam = (v) => crypto.createHash('sha256').update(J(v)).digest('hex');
    k('C5b3 băm giỏ App cũ không đổi công thức — khoá gửi đang sống không lệch (K5)', bamGio({ mon: [{ ma: 'x_1', so_luong: 2 }, { ma: 'y_2', so_luong: 1, ghi_chu: 'g', topping: [{ ma: 't', so_phan: 1 }], co: 'lon' }], cach_nhan: 'tai_quan', cach_tra: 'qr' })
      === bam([[['x_1', 2, null], ['y_2', 1, 'g', [{ ma: 't', so_phan: 1 }], { co: 'lon' }]], null, 'tai_quan', 'qr']));
  });

  // ════════════════════════════════════════════════════════════════════════
  muc('C6 — thân sai');
  await chay('C6', async () => {
    const kh = await K.khach({}), truoc = await so('SELECT COUNT(*) FROM pos_don_app');
    const sai = 'YEU_CAU_KHONG_HOP_LE', nho = [x(0, A), x(1, B)];
    for (const [ten, dong, ma_] of [
      ['a số lượng 0', cb(CB1, null, 0), sai], ['a2 số lượng −1', cb(CB1, null, -1), sai], ['a3 số lượng 1,5', cb(CB1, null, 1.5), sai],
      ['b thiếu một ô', cb(CB1, [x(0, A)]), 'COMBO_THIEU_O'], ['b2 trùng ô', cb(CB1, [x(0, A), x(0, A)]), 'COMBO_THIEU_O'], ['b3 ô không có', cb(CB1, [x(0, A), x(5, B)]), 'COMBO_THIEU_O'], ['b4 chon rỗng', cb(CB1, []), 'COMBO_THIEU_O'],
      ['c món ngoài ô', cb(CB1, [x(0, A), x(1, M)]), 'COMBO_MON_KHONG_DOI'], ['c2 mã món lạ', cb(CB1, [x(0, A), { o: 1, ma: 'khong_co_999' }]), 'COMBO_MON_KHONG_DOI'], ['c3 cỡ lạ', cb(CB1, [x(0, A, 'khong_co'), x(1, B)]), 'COMBO_MON_KHONG_DOI'],
      ['d combo tắt', cb(TAT), 'COMBO_KHONG_HOP_LE'], ['d2 combo hết hạn', cb(HET), 'COMBO_KHONG_HOP_LE'], ['d3 mã combo lạ', cb({ ma: 'ct_khongco' }), 'COMBO_KHONG_HOP_LE'],
      ['e chon không phải mảng', { ma: CB1.ma, so_luong: 1, chon: 'x' }, sai], ['e2 chon null', { ma: CB1.ma, so_luong: 1, chon: null }, sai], ['e3 ô là chữ', cb(CB1, [{ o: '0', ma: ma(A) }, x(1, B)]), sai],
      ['e4 quá 8 ô', cb(CB1, Array.from({ length: 9 }, (_, i) => x(i, A))), sai], ['e5 phần tử null', cb(CB1, [null, x(1, B)]), sai], ['e6 thiếu mã món', cb(CB1, [{ o: 0 }, x(1, B)]), sai],
      ['f topping ở cấp dòng combo', cb(CB1, null, 1, { topping: [{ ma: ma(T1), so_phan: 1 }] }), sai], ['f2 cỡ ở cấp dòng combo', cb(CB1, null, 1, { co: 'lon' }), sai],
      ['f3 topping lạ khoá', cb(CB1, [{ ...x(0, A), topping: [{ ma: ma(T1), so_phan: 1, gia: 0 }] }, x(1, B)]), sai], ['f4 topping không phải mảng', cb(CB1, [{ ...x(0, A), topping: {} }, x(1, B)]), sai],
      ['f5 topping món không nhận', cb(CB1, [x(0, A), x(1, B, null, [[T1, 1]])]), 'TOPPING_KHONG_CHO_MON'], ['f6 topping số phần 0', cb(CB1, [x(0, A, null, [[T1, 0]]), x(1, B)]), 'TOPPING_SO_PHAN'],
      ['g mã combo như món lẻ (không chon)', { ma: CB1.ma, so_luong: 1 }, 'MON_KHONG_BAN'], ['g2 món lẻ kèm chon', { ma: ma(A), so_luong: 1, chon: nho }, 'COMBO_KHONG_HOP_LE'],
    ]) {
      const r = await bao(kh, [dong]);
      k(`C6${ten} → ${ma_}`, r.status >= 400 && r.status < 500 && r.code === ma_ && typeof r.error === 'string' && r.error.length > 5, moTa(r));
    }
    const b = await bao(kh, [cb(CB1)]);
    const r = await goiKh(kh.tk, 'POST', '/don', { mon: [cb(CB1)], cach_nhan: 'tai_quan', khoa_gui: khoaMoi(), cach_tra: 'qr', tong_da_xem: 49000 });
    k('C6h tổng đã xem sai → 409 GIA_DA_DOI kèm báo giá đúng', b.tong === 50000 && r.status === 409 && r.code === 'GIA_DA_DOI' && r.bao_gia?.tong === 50000 && r.bao_gia.dong[0].thanh_phan.length === 2, moTa(r));
    k('C6i mọi thân sai ở trên không để lại đơn App nào', await so('SELECT COUNT(*) FROM pos_don_app') === truoc);
  });
  await chay('C6z', async () => {
    const kh = await K.khach({ vi: 200000 }), than = { mon: [cb(CB1)], cach_nhan: 'tai_quan', khoa_gui: khoaMoi(), cach_tra: 'vi', tong_da_xem: 50000, pin: PIN };
    const kq = await Promise.all([1, 2, 3].map(() => goiKh(kh.tk, 'POST', '/don', than)));
    const lai = await goiKh(kh.tk, 'POST', '/don', than);
    k('C6z ba lần gửi song song cùng khoá → MỘT đơn, ví trừ MỘT lần 50.000; gửi lại trả đúng đơn đó', await so("SELECT COUNT(*) FROM pos_orders WHERE customer_phone = ? AND status = 'completed'", [kh.sdt]) === 1
      && (await so2(kh)).vi === 150000 && lai.status === 200 && lai.trung === true, `${kq.map(moTa).join(' · ')} · lại ${moTa(lai)}`);
    const doi = await goiKh(kh.tk, 'POST', '/don', { ...than, mon: [cb(CB1, [x(0, A), x(1, C)])], tong_da_xem: 53000 });
    k('C6z2 cùng khoá nhưng ĐỔI món trong combo → KHOA_GUI_DA_DUNG (lựa chọn nằm trong dấu nhận giỏ)', doi.status === 409 && doi.code === 'KHOA_GUI_DA_DUNG', moTa(doi));
  });
  await chay('C6l', async () => {
    const { lyDoNgan } = nap('utils', 'donApp.js');
    k('C6l lời ngắn cho khách khi phiên hỏng vì combo: nói về combo, không đổ cho mã giảm / hết món', ['COMBO_KHONG_HOP_LE: Combo không có', 'COMBO_MON_NGUNG: Combo X: Bánh đã ngừng bán', 'COMBO_CHI_VOUCHER_TIEN: Đơn có combo chỉ dùng được voucher giảm tiền'].every((s) => /combo/.test(lyDoNgan(s)))
      && lyDoNgan('MA_HET_LUOT') === 'vì mã giảm giá không còn dùng được' && lyDoNgan('HET_HANG: Trà') === 'vì món đã hết hàng', lyDoNgan('COMBO_MON_NGUNG: x'));
    k('C6l2 món LẺ / mã giảm có chữ "combo" trong TÊN không bị nhận nhầm là lỗi combo (K5)', lyDoNgan('HET_HANG: Set Combo mini') === 'vì món đã hết hàng' && lyDoNgan('MA_HET_LUOT: Mã COMBO10') === 'vì mã giảm giá không còn dùng được',
      `${lyDoNgan('HET_HANG: Set Combo mini')} · ${lyDoNgan('MA_HET_LUOT: Mã COMBO10')}`);
  });

  // ════════════════════════════════════════════════════════════════════════
  muc('C4d — toàn sổ sau mọi ca');
  await chay('C4d', async () => {
    const ds = await db.query('SELECT DISTINCT order_id FROM pos_order_items WHERE combo_so IS NOT NULL'), lech = [];
    for (const { order_id: id } of ds) {
      const don = await mot('SELECT * FROM pos_orders WHERE id = ?', [id]), dong = await dongGhi(id), soCb = await db.query('SELECT * FROM pos_don_combo WHERE order_id = ?', [id]);
      const cua = (n) => dong.filter((r) => r.combo_so === n && r.dong_cha_id == null);
      if (cong(dong, (r) => r.total_price) !== don.subtotal) lech.push(`#${id} Σ dòng ≠ tạm tính`);
      if (new Set(dong.filter((r) => r.combo_so != null).map((r) => r.combo_so)).size !== soCb.length) lech.push(`#${id} số combo`);
      for (const c of soCb) {
        if (cong(cua(c.combo_so), (r) => r.total_price) !== c.so_luong * (c.gia + c.chenh)) lech.push(`#${id} combo ${c.combo_so} tiền`);
        if (cua(c.combo_so).length !== JSON.parse(c.thanh_phan).length) lech.push(`#${id} combo ${c.combo_so} số món`);
      }
    }
    k(`C4d ${CHI ? '' : '≥ 20 '}đơn có combo: Σ dòng = tạm tính; sổ combo khớp dòng hàng (số suất × (giá + chênh), số món)`, ds.length >= (CHI ? 1 : 20) && !lech.length, `${ds.length} đơn · ${lech.join(' · ')}`);
    const bb = [];
    for (const ten of Object.keys(BAT_BIEN)) for (const l of await BAT_BIEN[ten](ctx.q, ctx)) bb.push(`${ten}: ${l}`);
    k(`C4d2 ${Object.keys(BAT_BIEN).length} bất biến của giả lập (ví, điểm, kho, đơn, mã) đều đúng trên kho này`, !bb.length, bb.slice(0, 4).join(' | '));
    // Màn Đối soát (cửa thật): cộng combo từ DÒNG HÀNG (không đọc sổ pos_don_combo) theo từng chương trình rồi so với dòng combo của Đối soát
    const r = await goi('GET', '/reports/doi-soat?kieu=ngay'), tuDong = new Map();
    for (const c of await db.query(`SELECT c.chuong_trinh_id AS ct, i.order_id, i.combo_so, MIN(i.quantity) AS sl, SUM(i.total_price) AS tien FROM pos_order_items i JOIN pos_orders o ON o.id = i.order_id
        JOIN pos_don_combo c ON c.order_id = i.order_id AND c.combo_so = i.combo_so WHERE o.status = 'completed' AND i.dong_cha_id IS NULL GROUP BY i.order_id, i.combo_so`)) {
      const t = tuDong.get(Number(c.ct)) || { so_combo: 0, tien: 0 };
      tuDong.set(Number(c.ct), { so_combo: t.so_combo + Number(c.sl), tien: t.tien + Number(c.tien) });
    }
    const dsDS = new Map();
    for (const c of r.tien?.combo || []) { const t = dsDS.get(c.chuong_trinh_id) || { so_combo: 0, tien: 0 }; dsDS.set(c.chuong_trinh_id, { so_combo: t.so_combo + c.so_combo, tien: t.tien + c.tien }); }
    const xep = (mp) => J([...mp].sort((x_, y) => x_[0] - y[0]));
    k('C4e màn Đối soát hôm nay: không dòng ĐỎ nào; số combo + tiền combo từng chương trình = cộng lại từ dòng hàng (bán, huỷ, hoàn, làm lại đã chạy ở trên)', r.status === 200 && J(r.do) === '[]' && tuDong.size > 0
      && xep(dsDS) === xep(tuDong), `${moTa(r)} · đỏ ${J((r.do || []).slice(0, 3))} · ${xep(dsDS)} ≠ ${xep(tuDong)}`);
  });

  // ════════════════════════════════════════════════════════════════════════
  muc('C5a — sao lưu rồi khôi phục sang máy trống');
  await chay('C5a', async () => {
    const kh = await K.khach({}), d = await datDon(kh, [cb(CB1, CHON2), le(B)]);
    await tienVe(d.ma_don);
    const r = await fetch(`${m.goc}/backup/export-all`, { headers: { Authorization: 'Bearer ' + ctx.token.chu } }), tep = Buffer.from(await r.arrayBuffer());
    const cauHoi = [["pos_chuong_trinh", "SELECT * FROM pos_chuong_trinh ORDER BY id"], ['pos_don_combo', 'SELECT * FROM pos_don_combo ORDER BY order_id, combo_so'],
      ['dòng hàng', 'SELECT id, order_id, product_id, product_name, quantity, unit_price, total_price, combo_so, dong_cha_id, co_ma FROM pos_order_items ORDER BY id'], ['phiên', 'SELECT id, combo_chup FROM pos_phien_thanh_toan ORDER BY id']];
    const chup = async (kho) => { const ra = {}; for (const [ten, sql] of cauHoi) ra[ten] = J(await kho.query(sql)); return ra; };
    const goc0 = await chup(db);
    // Máy B: nạp LẠI mọi module máy chủ trên kho tạm khác (khuôn thu_KHOIPHUC1b dungMay)
    const thuMuc = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_combo1c_b_'));
    try {
      for (const p of Object.keys(require.cache)) if (p.startsWith(m.mayChu + path.sep)) delete require.cache[p];
      const duongKN = require.resolve(path.join(m.mayChu, 'ketNoiKho.js')), file = path.join(thuMuc, 'b.db');
      require.cache[duongKN] = { id: duongKN, filename: duongKN, loaded: true, exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + file } }), diaChiSX: () => '', FILE_THU: file } };
      const dbB = nap('database.js');
      await dbB.initDatabase();
      const tim = (t) => require(require.resolve(t, { paths: [m.mayChu] }));
      const express = tim('express'), app = express();
      app.use('/b', nap('routes', 'backup.js'));
      const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
      const chuB = await dbB.queryOne("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
      await dbB.run(`INSERT INTO pos_pin_chu_quan (id, pin_bam, sai, khoa_den, dat_boi, dat_luc) VALUES (1, ?, 0, NULL, 'thu', ?)
        ON CONFLICT(id) DO UPDATE SET pin_bam = excluded.pin_bam, sai = 0, khoa_den = NULL`, [tim('bcryptjs').hashSync('2468', 4), getNow()]);
      if (Number(chuB.id) !== Number((await mot("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1")).id)) throw new Error('chủ quán máy B khác id — thẻ của máy A không dùng được');
      const f = new FormData();
      f.append('file', new Blob([tep]), 'POS-backup-2026-12-26.xlsx');
      f.append('pin', '2468');
      const kq = await fetch(`http://127.0.0.1:${sv.address().port}/b/restore`, { method: 'POST', body: f, headers: { Authorization: 'Bearer ' + ctx.token.chu } }), than = await kq.json().catch(() => ({}));
      const sau = await chup(dbB);
      for (const [ten] of cauHoi) k(`C5a khôi phục: ${ten} nguyên vẹn từng dòng`, kq.status === 200 && goc0[ten].length > 50 && goc0[ten] === sau[ten], `HTTP ${kq.status} ${than.code || ''} ${than.error || ''} · ${goc0[ten].length} ≠ ${sau[ten].length}`);
      sv.close();
    } finally { fs.rmSync(thuMuc, { recursive: true, force: true }); }
  });

  // ════════════════════════════════════════════════════════════════════════
  muc('C1–C3 — trọng tài độc lập (cong_cu/khop) và đơn mẫu');
  await chay('C1', async () => {
    const T = require('./khop/trong_tai.js'), chia = T.chiaCombo || (() => []);
    k('C1a 59.000 cho 35.000 / 25.000 / 10.000 → 29.500 / 21.071 / 8.428, thiếu 1đ vào ô giá cao nhất = 29.501', J(chia(59000, [35000, 25000, 10000])) === J([29501, 21071, 8428]), J(chia(59000, [35000, 25000, 10000])));
    k('C1b hai ô bằng giá: đồng lẻ vào ô ĐỨNG TRƯỚC (75.001 → 37.501 / 37.500)', J(chia(75001, [45000, 45000])) === J([37501, 37500]), J(chia(75001, [45000, 45000])));
    k('C1c ô cao nhất đứng CUỐI vẫn nhận đồng lẻ (59.000 cho 10.000 / 25.000 / 35.000)', J(chia(59000, [10000, 25000, 35000])) === J([8428, 21071, 29501]), J(chia(59000, [10000, 25000, 35000])));
    const nguon = fs.readFileSync(path.join(__dirname, 'khop', 'trong_tai.js'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
    k('C1d trọng tài không nạp dòng nào của máy chủ (không require)', /chiaCombo/.test(nguon) && !/\brequire\s*\(/.test(nguon));
    // Chia ở máy chủ và trọng tài: hai bản viết riêng, 3.000 bộ giá phải ra y nhau
    const may = nap('utils', 'combo.js').chiaGiaCombo;
    let h = 7; const r = (n) => { h = (h * 48271) % 2147483647; return h % n; };
    const lech = [];
    for (let i = 0; i < 3000; i++) { const le = Array.from({ length: 1 + r(6) }, () => 1000 + r(90000)), gia = 1000 + r(300000); if (J(may(gia, le)) !== J(chia(gia, le))) lech.push(J({ gia, le })); }
    k('C1e 3.000 bộ giá ngẫu nhiên (1–6 ô): máy chủ chia = trọng tài chia, từng ô', !lech.length, lech.slice(0, 3).join(' '));
  });
  await chay('C2', async () => {
    const chayKhop = (...doi) => { const r = require('child_process').spawnSync(process.execPath, [path.join(__dirname, 'khop', 'chay.js'), ...doi], { encoding: 'utf8', timeout: 110000, env: MT_GOC }); return { ma: r.status, ra: String(r.stdout || '') }; };
    const r = chayKhop('--chi', 'CB'), t = /Khớp tiền: (\d+) đơn · (\d+) phép · (\d+) chỗ hỏng/.exec(r.ra) || [];
    k('C2a 21 đơn combo mẫu CB01…CB20: số tính tay = trọng tài = máy chủ ở MỌI nơi (giỏ, phiên, màn khách, sổ, bill, tờ in, ví, điểm, báo cáo, App), 0 lệch', r.ma === 0 && t[1] === '21' && Number(t[2]) > 9000 && t[3] === '0', `thoát ${r.ma} · ${t[0] || ''} · ${r.ra.split('\n').filter((l) => l.startsWith('✗')).slice(0, 4).join(' | ')}`);
    const { DON } = require('./khop/don_co_dinh.js'), cb = DON.filter((d) => /^CB/.test(d.ma));
    k('C2b đơn mẫu nào cũng có combo và có số TÍNH TAY [tạm tính, tổng, điểm]', cb.length === 21 && cb.every((d) => d.gio.some((g) => g.combo) && d.tay?.length === 3 && d.tay.every(Number.isInteger)), `${cb.length}`);
    const xuat = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_combo1c_xuat_')), x = chayKhop('--chi', 'CB14', '--xuat', xuat);
    const tep = fs.readdirSync(xuat).map((f) => fs.readFileSync(path.join(xuat, f), 'utf8'));
    fs.rmSync(xuat, { recursive: true, force: true });
    k('C2d xuất mẫu cho App (--xuat) chạy với đơn combo giao hàng: có dòng combo + tổng 81.530', x.ma === 0 && tep.length === 1 && tep[0].includes('thanh_phan') && tep[0].includes('81530'), `thoát ${x.ma} · ${tep.length} tệp`);
    const lechThu = chayKhop('--chi', 'CB03', '--thu-lech', '1');
    k('C2c đối chứng: trọng tài lệch 1đ → bộ so báo ✗ và thoát 1', lechThu.ma === 1 && /✗ CB03 .*Tổng phải trả/.test(lechThu.ra), lechThu.ra.slice(0, 200));
  });
  await chay('C3', async () => {
    const { sinh } = require('./khop/sinh.js'), co = (d) => d.gio.some((g) => g.combo);
    const a = sinh(40, 7, true), b = sinh(40, 7, true), cu = sinh(40, 7);
    k('C3a bộ sinh --combo: đơn nào cũng có combo, cùng hạt → cùng đơn; không cờ → không đơn nào có combo', a.every(co) && J(a.map((d) => d.chon)) === J(b.map((d) => d.chon)) && !cu.some(co));
    k('C3b đủ kiểu trong 40 đơn: đổi món, topping trong combo, số suất > 1, hai combo khác nhau, combo chung món lẻ', a.some((d) => d.gio.some((g) => g.chon?.some((x) => x.mon))) && a.some((d) => d.gio.some((g) => g.chon?.some((x) => x.topping)))
      && a.some((d) => d.gio.some((g) => g.combo && g.sl > 1)) && a.some((d) => new Set(d.gio.filter((g) => g.combo).map((g) => g.combo)).size > 1) && a.some((d) => d.gio.some((g) => !g.combo)));
    const nhieu = sinh(500, 4321, true).map((d) => d.quay || {});
    k('C3c 500 đơn --combo: đơn trừ tài khoản không kèm "tiền khách đưa" (ví trả đủ thì quầy không nhập tiền — trọng tài đòi tiền thối oan); vẫn có đơn trừ tài khoản và đơn khách đưa tiền',
      nhieu.every((q) => !(q.tru_vi && q.khach_dua)) && nhieu.some((q) => q.tru_vi) && nhieu.some((q) => q.khach_dua), `${nhieu.filter((q) => q.tru_vi && q.khach_dua).length} đơn`);
  });

  viet(`\nTỔNG: ${dat} đạt · ${hong} hỏng · ${dat + hong} ca`);
  try { fs.rmSync(m.thuMuc, { recursive: true, force: true }); } catch { /* kho tạm */ }
  return hong ? 1 : 0;
}

main().then((ma) => process.exit(ma), (e) => { viet(`SẬP: ${e && e.stack}`); process.exit(2); });
