#!/usr/bin/env node
/**
 * ════════════════════════════════════════════════════════════════════════════
 *  THỬ KH-THEM-TT-2 — App khách thấy khoản hoàn MỘT PHẦN, tiền đền và "đã trả thực" (cửa /api/kh/don, hợp đồng v75)
 * ════════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRƯỚC KHI VÁ (K3). Chạy ở GỐC kho POS:   node cong_cu/thu_KHTHEMTT2.js [--chi C4,C5]
 *  Đột biến (viec/KH-THEM-TT-2/dot_bien.py) chép server/ + cong_cu/ ra thư mục tạm rồi chạy bài TRONG bản sao.
 *
 *  Khuôn: máy chủ THẬT (nguyên index.js) trên kho TẠM của bộ khớp tiền (cong_cu/khop/chay.js dungMay) — khoá mạng, ngân hàng GIẢ có chữ ký.
 *  Bán, hoàn (POST /hoan), đền (POST /damages), huỷ đều qua cửa thật; đơn nợ / ví mẹ / gói CŨ dựng bằng gia_lap/donCu.js.
 *  Mỗi ca so BA bên: số TÍNH TAY ghi thẳng trong ca = App trả (danh sách VÀ chi tiết) = cộng từ sổ (sổ hoàn, sổ ví, sổ sự cố). KHÔNG chép công thức máy chủ.
 *  Món: A 30.000 · B 25.000 (đơn chuẩn 55.000) · C 40.000; combo K1 59.000.
 * ════════════════════════════════════════════════════════════════════════════
 */
const fs = require('fs');
const path = require('path');

const { dungMay } = require('./khop/chay.js');   // nạp trước hết: khoá mạng + từ chối máy thật chạy ngay ở dòng này
const { dung, PIN, PIN_CHU } = require('./khop/dung.js');
const { datQuay, datApp, dongApp } = require('./khop/dat.js');
const { donCu } = require('./gia_lap/donCu.js');

const viet = (s) => process.stdout.write(s + '\n');
const iChi = process.argv.indexOf('--chi');
const CHI = iChi > 0 ? process.argv[iChi + 1].split(',') : null;
let dat = 0, hong = 0;
const k = (ten, dung_, them = '') => {
  if (dung_) { dat++; viet(`  ✓ ${ten}`); } else { hong++; viet(`  ✗ ${ten}${them ? '  — ' + String(them).slice(0, 600) : ''}`); }
};
const muc = (t) => viet('\n' + t);
const J = (x) => String(JSON.stringify(x));
const moTa = (r) => `HTTP ${r?.status}${r?.code ? ' · ' + r.code : ''}${r?.error ? ' · ' + r.error : ''}`;
const MOI = ['hoan_vao_tai_khoan_mot_phan', 'den_bu'];   // hai trường v75
const bo = (o, ks) => Object.fromEntries(Object.entries(o || {}).filter(([x]) => !ks.includes(x)));

async function main() {
  const m = await dungMay();
  const K = await dung(m);
  const { db, ctx, goiKh } = m;
  const goi = (method, url, body) => ctx.goiThang('chu', method, url, body);
  const nap = (...p) => require(path.join(m.mayChu, ...p));
  const { ghiVi, trongGiaoDich } = nap('routes', 'wallets.js');
  const mot = (sql, a = []) => db.queryOne(sql, a);
  const so = async (sql, a = []) => Number(Object.values((await mot(sql, a)) || { x: NaN })[0]);
  const chay = async (ten, fn) => {
    if (CHI && !CHI.some((c) => ten.startsWith(c))) return;
    try { await fn(); } catch (e) { k(`${ten}: chạy hết mục`, false, e.stack?.split('\n').slice(0, 3).join(' | ')); }
  };
  await K.dat('gio_hd_lich', '');
  await K.dat('thanh_toan_payos_bat_buoc', '0');
  for (const [p, g, ten] of [['A', 30000, 'Trà A'], ['B', 25000, 'Bánh B'], ['C', 40000, 'Bánh C']]) {
    await db.run('UPDATE pos_products SET price = ?, name = ?, is_special_group = 0 WHERE id = ?', [g, ten, K.mon[p].id]);
  }

  // ── Việc ở quầy (cửa thật) — hỏng thì ném, ca không chạy tiếp trên số sai ──
  const ok = (r, viec) => { if (r.status !== 200) throw new Error(`${viec}: ${moTa(r)}`); return r; };
  const AB = [{ mon: 'A', sl: 1 }, { mon: 'B', sl: 1 }];
  const ban = async (kh, gio = AB, tra = { cach: 'thang' }) => {
    const d = await datQuay(K, gio, kh, { tra });
    if (!d.ok) throw new Error(`bán: ${moTa(d.loi)}`);
    return d.id;
  };
  let lan = 0;
  const hoan = async (id, soTien, cach = 'vao_vi') => ok(await goi('POST', '/hoan', { ma_gui: `thu-khthemtt2-${++lan}-abcdef`, order_id: id, so_tien: soTien, cach, ly_do: 'Khách trả lại', pin: PIN_CHU,
    ...(cach === 'chuyen_khoan' ? { tai_khoan: { so_tk: '0011223344', ngan_hang: 'NH thử', ten: 'KHACH THU' } } : {}) }), `hoàn ${cach} ${soTien}`);
  const den = async (id, soTien, mon = 'A') => {
    const { product_code, co_ma } = await mot('SELECT product_code, co_ma FROM pos_order_items WHERE order_id = ? AND product_id = ? AND combo_so IS NULL LIMIT 1', [id, K.mon[mon].id]);
    return ok(await goi('POST', '/damages', { order_id: id, product_code, co_ma, quantity: 1, reason: 'quality', action: 'refund', refund_amount: soTien }), `đền ${soTien}`);
  };
  const huy = async (id) => ok(await goi('PUT', `/orders/${id}/cancel`, { ly_do_ma: 'pha_nham' }), 'huỷ');
  const maDon = async (id) => (await mot('SELECT d.ma FROM pos_don_app d JOIN pos_phien_thanh_toan p ON p.id = d.phien_id WHERE p.order_id = ?', [id]))?.ma
    || (await mot('SELECT code FROM pos_orders WHERE id = ?', [id])).code;
  const doc = async (kh, ma) => {
    const ct = await goiKh(kh.tk, 'GET', `/don/${ma}`), ds = await goiKh(kh.tk, 'GET', '/don');
    return { ct, don: ct.don, dong: (ds.data || []).find((x) => x.ma === ct.don?.ma) };
  };
  /** Cộng từ sổ — viết riêng, từng khoản một. */
  const soSach = async (id, sdt) => {
    const o = await mot('SELECT * FROM pos_orders WHERE id = ?', [id]);
    const vi = (loai) => so('SELECT COALESCE(SUM(amount), 0) FROM pos_balance_transactions WHERE order_id = ? AND customer_phone = ? AND type = ?', [id, sdt, loai]);
    const hoanTk = await so("SELECT COALESCE(SUM(so_tien), 0) FROM pos_hoan_tien WHERE order_id = ? AND cach = 'vao_vi'", [id]);
    const hoanHet = await so('SELECT COALESCE(SUM(so_tien), 0) FROM pos_hoan_tien WHERE order_id = ?', [id]);
    const suCo = await so("SELECT COALESCE(SUM(refund_amount), 0) FROM pos_damage_logs WHERE order_id = ? AND action = 'refund'", [id]);
    const huyRoi = o.status !== 'completed', tra = Number(o.total) - Number(o.debt_amount || 0);
    return { da_tra: tra, mp: huyRoi ? 0 : hoanTk, den: await vi('compensation'), sau: tra - hoanHet - suCo, vao: huyRoi ? await vi('refund') : null, suCo };
  };
  /** tay = { da_tra, mp (một phần vào TK), den, sau, vao (hoan_vao_tai_khoan), ngoai ([[cách, số]]), vi (số dư ví khách sau cùng) } — SỐ TÍNH TAY. */
  const kiem = async (ten, kh, id, tay) => {
    const { don, dong, ct } = await doc(kh, await maDon(id));
    const s = await soSach(id, kh.sdt), f = (d) => ({ da_tra: d?.da_tra, mp: d?.hoan_vao_tai_khoan_mot_phan, den: d?.den_bu, vao: d?.hoan_vao_tai_khoan, ngoai: (d?.hoan_ngoai || []).map((h) => [h.cach, h.so_tien]) });
    const mong = { da_tra: tay.da_tra, mp: tay.mp, den: tay.den, vao: tay.vao ?? null, ngoai: tay.ngoai || [] };
    k(`${ten} — App: chi tiết + danh sách = số tính tay`, J(f(don)) === J(mong) && J(f(dong)) === J(mong) && don?.da_tra_sau_hoan === tay.sau,
      `tay ${J({ ...mong, sau: tay.sau })} · chi tiết ${J({ ...f(don), sau: don?.da_tra_sau_hoan })} · danh sách ${J(f(dong))} · ${moTa(ct)}`);
    const sTay = { da_tra: tay.da_tra, mp: tay.mp, den: tay.den, sau: tay.sau, vao: tay.vao ?? null, suCo: tay.den };
    const viNay = await so('SELECT COALESCE(SUM(balance), 0) FROM pos_wallets WHERE phone = ?', [kh.sdt]);
    k(`${ten} — sổ hoàn / sổ ví / sổ sự cố cộng tay = số tính tay; ví khách ${tay.vi.toLocaleString('vi-VN')}`, J(s) === J(sTay) && viNay === tay.vi, `sổ ${J(s)} · tay ${J(sTay)} · ví ${viNay}`);
    return { don, dong };
  };

  // ═════════════════════════════════════════════════════════════════════════
  muc('[A] Đơn không hoàn, không đền: câu trả lời chỉ thêm đúng hai trường');
  await chay('A1', async () => {
    const kh = await K.khach(), id = await ban(kh);
    const { don, dong } = await kiem('A1 chưa hoàn gì (tiền mặt 55.000)', kh, id, { da_tra: 55000, mp: 0, den: 0, sau: 55000, vi: 0 });
    const o = await mot('SELECT code, created_at, so_hd FROM pos_orders WHERE id = ?', [id]).catch(() => mot('SELECT code, created_at FROM pos_orders WHERE id = ?', [id]));
    // Câu trả lời v74 viết tay (số, chữ) — so BẰNG nguyên câu, chỉ thêm hai trường mới; hoa_don khoá riêng ở A1c
    const CHUNG = { ma: o.code, so_hd: don.so_hd, ngay: o.created_at, tong: 55000, da_tra: 55000, trang_thai: 'completed', thanh_toan: 'paid', tien_trinh: 'xong', qr: null, tien_ve_cho_doi_soat: false,
      tien_ve_da_cong_vi: 0, thong_bao_tien_ve: null, hoan_vao_tai_khoan: null, hoan_vao_tai_khoan_mot_phan: 0, den_bu: 0, ly_do_huy: null, hoan_ngoai: [], cach_tra: null, giu_vi: null, con_lai: null,
      kenh: 'quay', cach_nhan: 'tai_quan', tra: [{ cach: 'tien_mat', so_tien: 55000 }], so_mon: 2, mon_dau: 'Trà A (M)', giam: 0, giao: null };
    const xep = (x) => J(Object.fromEntries(Object.entries(x).sort(([a], [b]) => (a < b ? -1 : 1))));
    k('A1a danh sách: nguyên câu trả lời của một đơn thường = bản v74 viết tay + hai trường mới (so bằng)', xep(dong) === xep(CHUNG), `${xep(dong)} ≠ ${xep(CHUNG)}`);
    const mon = (p, ten, gia, co = null) => ({ ma: `${K.mon[p].sx_product_type}_${K.mon[p].sx_product_id}`, ten, co, so_luong: 1, don_gia: gia, thanh_tien: gia, ghi_chu: null });
    const CT = { ...CHUNG, tra_qua_chao_mung: 0, da_tra_sau_hoan: 55000, mon: [mon('A', 'Trà A (M)', 30000, 'thuong'), mon('B', 'Bánh B', 25000)] };
    k('A1b chi tiết: nguyên câu trả lời (trừ tờ hoá đơn) = bản v74 viết tay + hai trường mới (so bằng)', xep(bo(don, ['hoa_don'])) === xep(CT), `${xep(bo(don, ['hoa_don']))} ≠ ${xep(CT)}`);
    k('A1c tờ hoá đơn trên App không thêm dòng / chữ nào về hoàn hay đền', don.hoa_don.length > 0 && don.hoa_don.some((d) => /55\.000/.test(d.phai || '')) && !/đền|hoàn/i.test(J(don.hoa_don)), J(don.hoa_don));
  });
  await chay('A2', async () => {   // mọi trường mới là số nguyên, ở mọi đơn của một trang có đủ loại đơn
    const kh = await K.khach(), a = await ban(kh), b = await ban(kh), c = await ban(kh);
    await hoan(a, 5000); await den(b, 6000); await huy(c);
    const ds = (await goiKh(kh.tk, 'GET', '/don')).data;
    k('A2 mọi đơn (đang có hoàn · có đền · đã huỷ) đều CÓ hai trường, là số nguyên ≥ 0, không null', ds.length === 3 && ds.every((d) => MOI.every((f) => Number.isInteger(d[f]) && d[f] >= 0)), J(ds.map((d) => MOI.map((f) => d[f]))));
  });

  muc('[B] Hoàn có duyệt vào tài khoản');
  await chay('B1', async () => {
    const kh = await K.khach(), id = await ban(kh);
    await hoan(id, 15000);
    const { don } = await kiem('B1 hoàn một phần 15.000 vào tài khoản', kh, id, { da_tra: 55000, mp: 15000, den: 0, sau: 40000, vi: 15000 });
    k('B1a đơn vẫn "xong", hoan_vao_tai_khoan vẫn null (nghĩa cũ: chỉ đơn đã huỷ mới có số)', don.tien_trinh === 'xong' && don.hoan_vao_tai_khoan === null, J(don));
  });
  await chay('B2', async () => {
    const kh = await K.khach(), id = await ban(kh, AB, { cach: 'payos' });
    await hoan(id, 15000); await hoan(id, 7000);
    await kiem('B2 hoàn hai lần 15.000 + 7.000 (đơn trả QR)', kh, id, { da_tra: 55000, mp: 22000, den: 0, sau: 33000, vi: 22000 });
  });
  await chay('B3', async () => {
    const kh = await K.khach(), id = await ban(kh);
    await hoan(id, 7000, 'tien_mat'); await hoan(id, 5000); await hoan(id, 4000, 'chuyen_khoan');
    await kiem('B3 tiền mặt 7.000 + tài khoản 5.000 + chuyển khoản 4.000', kh, id, { da_tra: 55000, mp: 5000, den: 0, sau: 39000, ngoai: [['tien_mat', 7000], ['chuyen_khoan', 4000]], vi: 5000 });
  });
  await chay('B4', async () => {
    const kh = await K.khach(), id = await ban(kh);
    await hoan(id, 55000);
    const { don } = await kiem('B4 hoàn HẾT 55.000 vào tài khoản', kh, id, { da_tra: 55000, mp: 0, den: 0, sau: 0, vao: 55000, vi: 55000 });
    k('B4a hoàn hết → App thấy đơn đã huỷ: một phần về 0, số nằm ở hoan_vao_tai_khoan (không hiện hai lần)', don.tien_trinh === 'da_huy', don.tien_trinh);
  });
  await chay('B5', async () => {
    const kh = await K.khach(), id = await ban(kh);
    await hoan(id, 15000); await huy(id);
    await kiem('B5 hoàn một phần 15.000 rồi huỷ (ví nhận nốt 40.000)', kh, id, { da_tra: 55000, mp: 0, den: 0, sau: 40000, vao: 55000, vi: 55000 });
  });
  await chay('B6', async () => {
    const kh = await K.khach(), id = await ban(kh);
    await huy(id);
    await kiem('B6 huỷ không đền, không hoàn trước: số như v74', kh, id, { da_tra: 55000, mp: 0, den: 0, sau: 55000, vao: 55000, vi: 55000 });
  });

  muc('[C] Tiền đền');
  await chay('C1', async () => {
    const kh = await K.khach(), id = await ban(kh);
    await den(id, 10000);
    await kiem('C1 đền một món 10.000', kh, id, { da_tra: 55000, mp: 0, den: 10000, sau: 45000, vi: 10000 });
    await den(id, 4000, 'B');
    await kiem('C1b đền thêm món thứ hai 4.000', kh, id, { da_tra: 55000, mp: 0, den: 14000, sau: 41000, vi: 14000 });
  });
  await chay('C2', async () => {
    const kh = await K.khach(), id = await ban(kh);
    await den(id, 10000); await hoan(id, 15000);
    await kiem('C2 đền 10.000 rồi hoàn một phần 15.000: hai số tách riêng', kh, id, { da_tra: 55000, mp: 15000, den: 10000, sau: 30000, vi: 25000 });
  });
  await chay('C3', async () => {
    const kh = await K.khach(), id = await ban(kh);
    await den(id, 10000); await hoan(id, 45000);
    await kiem('C3 đền 10.000 rồi hoàn nốt 45.000', kh, id, { da_tra: 55000, mp: 0, den: 10000, sau: 0, vao: 45000, vi: 55000 });
  });
  await chay('C4', async () => {
    const kh = await K.khach(), id = await ban(kh);
    await den(id, 10000); await huy(id);
    await kiem('C4 đền 10.000 rồi huỷ (ví nhận nốt 45.000): không trừ hai lần', kh, id, { da_tra: 55000, mp: 0, den: 10000, sau: 45000, vao: 45000, vi: 55000 });
  });
  await chay('C5', async () => {
    const kh = await K.khach(), id = await ban(kh);
    await den(id, 10000); await hoan(id, 5000); await hoan(id, 3000, 'tien_mat'); await huy(id);
    await kiem('C5 đền 10.000 + hoàn TK 5.000 + tiền mặt 3.000 rồi huỷ (ví nhận nốt 37.000)', kh, id, { da_tra: 55000, mp: 0, den: 10000, sau: 37000, vao: 42000, ngoai: [['tien_mat', 3000]], vi: 52000 });
  });

  muc('[D] Các loại đơn');
  await chay('D1', async () => {
    const kh = await K.khach({ qua: 20000 }), d = await datApp(K, AB, kh, { tra: { cach_tra: 'vi_qr' } });
    if (!d.ok) throw new Error(moTa(d.loi));
    await hoan(d.id, 10000); await den(d.id, 5000);
    const { don } = await kiem('D1 đơn App: quà chào mừng 20.000 + QR 35.000; hoàn 10.000, đền 5.000', kh, d.id, { da_tra: 55000, mp: 10000, den: 5000, sau: 40000, vi: 15000 });
    k('D1a phần trả bằng quà giữ nguyên 20.000', don.tra_qua_chao_mung === 20000, don.tra_qua_chao_mung);
  });
  const viMe = async (me, tm, phan) => {
    const M = await K.khach({ vi: 100000 }), con = await K.khach();
    await db.run('UPDATE pos_customers SET parent_phone = ? WHERE phone = ?', [M.sdt, con.sdt]);
    const p = (x) => ({ product_id: K.mon[x].id, sx_product_type: K.mon[x].sx_product_type, sx_product_id: K.mon[x].sx_product_id, quantity: 1 });
    const r = ok(await donCu(m.mayChu, { customer_phone: con.sdt, parent_phone: M.sdt, items: [p('A'), p('B')], payment_method: 'combined', parent_balance_amount: me, cash_amount: tm }), 'đơn ví mẹ');
    const id = r.body.order.id;
    for (const f of phan) await f(id);
    return { M, con, id, viMeCon: () => so('SELECT balance FROM pos_wallets WHERE phone = ?', [M.sdt]) };
  };
  await chay('D2', async () => {
    const x = await viMe(20000, 35000, [(id) => hoan(id, 10000), (id) => den(id, 8000)]);
    const { don } = await kiem('D2 ví mẹ 20.000 + tiền mặt 35.000; hoàn 10.000, đền 8.000', x.con, x.id, { da_tra: 55000, mp: 10000, den: 8000, sau: 37000, vi: 18000 });
    k('D2a không lộ tên, SĐT, số dư ví mẹ', !J(don).includes(x.M.sdt) && !J(don).includes('Khách khớp') && !J(don).includes('80000'), J(don));
    await huy(x.id);
    await kiem('D2b … rồi huỷ: còn 37.000, ví mẹ nhận trước 20.000, khách 17.000', x.con, x.id, { da_tra: 55000, mp: 0, den: 8000, sau: 37000, vao: 27000, vi: 35000 });
    k('D2c ví mẹ đủ lại 100.000; số về ví mẹ không nằm trong trường mới nào', (await x.viMeCon()) === 100000);
    // dòng của ví mẹ trên CÙNG đơn (mai sau có đường đền / hoàn về ví mẹ) không được cộng vào số của con
    await trongGiaoDich((tx) => ghiVi(tx, { phone: x.M.sdt, loai: 'compensation', soTien: 9000, orderId: x.id, ghiChu: 'thử: đền về ví mẹ', nguoi: 'thu' }));
    const sau = await doc(x.con, await maDon(x.id));
    k('D2d tiền đền về ví MẸ của đơn → App của con không hiện (đền vẫn 8.000 ở cả hai nơi)', sau.don.den_bu === 8000 && sau.dong.den_bu === 8000 && sau.don.da_tra_sau_hoan === 37000, `${sau.don.den_bu} · ${sau.dong.den_bu}`);
  });
  await chay('D3', async () => {
    const x = await viMe(40000, 15000, [(id) => den(id, 30000), huy]);
    await kiem('D3 ví mẹ 40.000 + tiền mặt 15.000, đền 30.000 (hơn phần khách trả) rồi huỷ: 25.000 còn lại về ví mẹ', x.con, x.id, { da_tra: 55000, mp: 0, den: 30000, sau: 25000, vao: 0, vi: 30000 });
  });
  await chay('D4', async () => {
    await K.dungCombo();
    const kh = await K.khach(), id = await ban(kh, [{ combo: 'K1', sl: 1 }, { mon: 'C', sl: 1 }]);
    await den(id, 12000, 'C'); await hoan(id, 9000);
    await kiem('D4 combo 59.000 + món lẻ 40.000: đền món lẻ 12.000, hoàn 9.000', kh, id, { da_tra: 99000, mp: 9000, den: 12000, sau: 78000, vi: 21000 });
  });
  await chay('D5', async () => {
    const kh = await K.khach();
    const p = (x) => ({ product_id: K.mon[x].id, sx_product_type: K.mon[x].sx_product_type, sx_product_id: K.mon[x].sx_product_id, quantity: 1 });
    const r = ok(await donCu(m.mayChu, { customer_phone: kh.sdt, items: [p('A'), p('B')], payment_method: 'combined', cash_amount: 25000, debt_amount: 30000 }), 'đơn nợ cũ');
    await kiem('D5 đơn nợ cũ: trả 25.000, nợ 30.000', kh, r.body.order.id, { da_tra: 25000, mp: 0, den: 0, sau: 25000, vi: 0 });
  });
  await chay('D6', async () => {
    const kh = await K.khach(), gio = { cach_nhan: 'tai_quan', mon: AB.map((g) => dongApp(K, g)) };
    const b = ok(await goiKh(kh.tk, 'POST', '/gio/bao-gia', gio), 'báo giá');
    const d = ok(await goiKh(kh.tk, 'POST', '/don', { ...gio, khoa_gui: 'thu-khthemtt2-chua-tra-1', cach_tra: 'qr', tong_da_xem: b.tong }), 'đặt đơn');
    const khong = (x) => x.don && x.dong && [x.don, x.dong].every((o) => o.hoan_vao_tai_khoan_mot_phan === 0 && o.den_bu === 0 && o.da_tra === 0 && J(o.hoan_ngoai) === '[]') && x.don.da_tra_sau_hoan === 0;
    const t = await doc(kh, d.ma_don);
    k('D6 đơn App chưa trả: mọi trường 0 / như cũ (hoan_vao_tai_khoan null)', khong(t) && t.don.tien_trinh === 'cho_tra' && t.don.hoan_vao_tai_khoan === null && t.don.con_lai === 55000, J(t.don));
    ok(await goiKh(kh.tk, 'POST', `/don/${d.ma_don}/huy`, {}), 'khách huỷ');
    const h = await doc(kh, d.ma_don);
    k('D6b khách tự huỷ đơn chưa trả: mọi trường 0 (hoan_vao_tai_khoan 0)', khong(h) && h.don.tien_trinh === 'da_huy' && h.don.hoan_vao_tai_khoan === 0, J(h.don));
  });
  await chay('D7', async () => {
    await db.run('UPDATE pos_products SET price = 38250 WHERE id = ?', [K.mon.A.id]);
    try {
      const kh = await K.khach(), id = await ban(kh, [{ mon: 'A', sl: 1 }]);
      const o = await mot('SELECT total FROM pos_orders WHERE id = ?', [id]);
      if (Number(o.total) !== 38250) throw new Error(`tổng đơn ${o.total}, cần 38.250 (số lẻ)`);
      const vi0 = await so('SELECT COALESCE(SUM(balance), 0) FROM pos_wallets WHERE phone = ?', [kh.sdt]);   // tiền thối lẻ có thể vào ví
      await hoan(id, 10001); await den(id, 5002);
      await kiem('D7 đơn số lẻ 38.250: hoàn 10.001, đền 5.002 — đúng từng đồng', kh, id, { da_tra: 38250, mp: 10001, den: 5002, sau: 23247, vi: vi0 + 15003 });
    } finally { await db.run('UPDATE pos_products SET price = 30000 WHERE id = ?', [K.mon.A.id]); }
  });
  await chay('D8', async () => {
    const goiId = Number((await db.run("INSERT INTO pos_packages (code, name, price, unit, total_qty, is_active) VALUES ('KHTT2', 'Gói thử', 200000, 'ly', 10, 1)")).lastInsertRowid);
    const kh = await K.khach();
    const r = ok(await donCu(m.mayChu, { customer_phone: kh.sdt, customer_name: 'K', items: [], package_buy: { package_id: goiId }, payment_method: 'cash', cash_amount: 200000 }), 'mua gói');
    const id = r.body.order.id, cp = await mot('SELECT id FROM pos_customer_packages WHERE order_id = ?', [id]);
    ok(await goi('PUT', `/packages/customer-packages/${cp.id}/cancel`, { reason: 'thử kết thúc gói', hoan: true }), 'kết thúc gói');
    const vao = await so("SELECT COALESCE(SUM(amount), 0) FROM pos_balance_transactions WHERE order_id = ? AND type = 'refund'", [id]);
    const { don, dong } = await doc(kh, await maDon(id));
    k('D8 kết thúc gói trả 200.000 vào ví (đơn chưa huỷ): KHÔNG phải hoàn có duyệt → một phần 0, đã trả thực như v74', vao === 200000 && don.tien_trinh === 'xong' && don.hoan_vao_tai_khoan_mot_phan === 0
      && dong.hoan_vao_tai_khoan_mot_phan === 0 && don.den_bu === 0 && don.da_tra_sau_hoan === 200000, `ví +${vao} · ${J(bo(don, ['hoa_don', 'mon']))}`);
  });
  await chay('D9', async () => {   // duyệt hoàn ví cũ (POST /refunds → approve): đơn thành "đã huỷ" trên App, chỉ phần ví về ví
    const lam = async (tienDen) => {
      const kh = await K.khach({ vi: 20000 }), id = await ban(kh, AB, { cach: 'tien_mat', tru_vi: true });
      if (tienDen) await den(id, tienDen);
      const y = ok(await goi('POST', '/refunds', { order_id: id, reason: 'thử' }), 'xin hoàn ví');
      ok(await goi('POST', `/refunds/${y.refund_id}/approve`, {}), 'duyệt hoàn ví');
      return { kh, id };
    };
    const a = await lam(0), b = await lam(10000);
    await kiem('D9 duyệt hoàn ví cũ (ví 20.000 + tiền mặt 35.000)', a.kh, a.id, { da_tra: 55000, mp: 0, den: 0, sau: 55000, vao: 20000, vi: 20000 });
    await kiem('D9b … đã đền 10.000 trước đó', b.kh, b.id, { da_tra: 55000, mp: 0, den: 10000, sau: 45000, vao: 10000, vi: 20000 });
  });
  await chay('D10', async () => {   // dữ liệu lệch (đền nhiều hơn số đã trả): không bao giờ hiện số âm
    const kh = await K.khach(), id = await ban(kh);
    await trongGiaoDich((tx) => ghiVi(tx, { phone: kh.sdt, loai: 'compensation', soTien: 60000, orderId: id, ghiChu: 'thử dữ liệu lệch', nguoi: 'thu' }));
    const { don } = await doc(kh, await maDon(id));
    k('D10 đền 60.000 trên đơn 55.000 (dữ liệu lệch) → đã trả thực 0, không âm; den_bu đúng sổ 60.000', don.da_tra_sau_hoan === 0 && don.den_bu === 60000, `${don.da_tra_sau_hoan} · ${don.den_bu}`);
  });

  muc('[E] Nhiều đơn một trang · đơn người khác');
  await chay('E1', async () => {
    const kh = await K.khach(), ids = [await ban(kh), await ban(kh), await ban(kh), await ban(kh)];
    await hoan(ids[0], 5000); await den(ids[1], 6000); await hoan(ids[2], 7000, 'tien_mat');
    const ds = (await goiKh(kh.tk, 'GET', '/don')).data, ma = await Promise.all(ids.map(maDon));
    const thay = ma.map((x) => { const d = ds.find((y) => y.ma === x); return [d?.hoan_vao_tai_khoan_mot_phan, d?.den_bu, (d?.hoan_ngoai || []).length]; });
    k('E1 bốn đơn một trang: số về ĐÚNG đơn (5.000 hoàn · 6.000 đền · chỉ tiền mặt · không gì)', J(thay) === J([[5000, 0, 0], [0, 6000, 0], [0, 0, 1], [0, 0, 0]]), J(thay));
  });
  await chay('S1', async () => {
    const a = await K.khach(), b = await K.khach(), id = await ban(a);
    await hoan(id, 5000); await den(id, 6000);
    const ma = await maDon(id), r = await goiKh(b.tk, 'GET', `/don/${ma}`), la = await goiKh(b.tk, 'GET', '/don/KHONG-CO-DON-NAY'), ds = await goiKh(b.tk, 'GET', '/don');
    k('S1 khách B đọc đơn của khách A → 404 y hệt đơn không tồn tại, không kèm số nào', r.status === 404 && J(r) === J(la) && !('don' in r), `${J(r)} · ${J(la)}`);
    k('S2 danh sách của khách B không có đơn của A', ds.status === 200 && ds.data.length === 0, J(ds.data));
    const cua = (await goiKh(a.tk, 'GET', `/don/${ma}`)).don;
    k('S3 chính khách A thấy đủ (hoàn 5.000 · đền 6.000 · đã trả thực 44.000)', cua?.hoan_vao_tai_khoan_mot_phan === 5000 && cua.den_bu === 6000 && cua.da_tra_sau_hoan === 44000, J(bo(cua, ['hoa_don', 'mon'])));
  });

  viet(`\nTỔNG: ${dat} đạt · ${hong} hỏng · ${dat + hong} ca`);
  try { fs.rmSync(m.thuMuc, { recursive: true, force: true }); } catch { /* kho tạm */ }
  return hong ? 1 : 0;
}

main().then((ma) => process.exit(ma), (e) => { viet(`SẬP: ${e && e.stack}`); process.exit(2); });
