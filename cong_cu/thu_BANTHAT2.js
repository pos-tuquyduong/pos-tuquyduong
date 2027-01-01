#!/usr/bin/env node
/**
 * THỬ BAN-THAT-2 — nút "Bán thật (xoá số liệu thử)": xoá đúng thứ phải xoá, không đụng thứ phải giữ, khách và đơn được giữ còn nguyên từng đồng.
 * BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ. Bật máy chủ thật trên kho tạm, bán thật mọi kiểu đơn của bộ khớp tiền + kịch bản quầy giả lập, rồi bấm nút qua cửa HTTP.
 * Trọng tài không đọc danh sách của code: chụp TỪNG DÒNG mọi bảng trước / sau, so theo đơn, theo khách; 22 bất biến sổ sách (gia_lap/bat_bien.js); danh sách bảng viết tay ở dưới.
 * Chạy ở GỐC kho: node cong_cu/thu_BANTHAT2.js
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const GOC = path.join(__dirname, '..');
const SV = path.join(GOC, 'server');
const { dungMay, chayMot } = require('./khop/chay.js');
const { dung, PIN_CHU = '9753' } = require('./khop/dung.js');
const { taoDoc } = require('./khop/doc_noi.js');
const { DON } = require('./khop/don_co_dinh.js');
const { DON_2B } = require('./khop/don_2b.js');
const { KICH_BAN } = require('./gia_lap/kich_ban.js');
const { BAT_BIEN } = require('./gia_lap/bat_bien.js');

let dat = 0, hong = 0;
const inRa = (s) => process.stdout.write(s + '\n');
const J = (v) => JSON.stringify(v, (_, x) => (typeof x === 'bigint' ? Number(x) : x));
const k = (ten, dung1, them = '') => { if (dung1) { dat++; inRa(`  ✓ ${ten}`); } else { hong++; inRa(`  ✗ ${ten}${them !== '' ? '  — ' + (typeof them === 'string' ? them : J(them)).slice(0, 600) : ''}`); } };
const chay = async (ten, fn) => { inRa('\n' + ten); try { await fn(); } catch (e) { k(`${ten}: mục chạy hết`, false, e.stack?.split('\n').slice(0, 3).join(' | ')); } };
const nap = (f) => { try { return require(path.join(SV, 'ban_that', f)); } catch { return null; } };

// Danh sách viết TAY (không đọc bang.js)
const PHAI_TRONG = ['kho_phieu', 'kho_phieu_dong', 'kho_lo', 'kho_anh_phieu', 'kho_chot', 'kho_dien_bien', 'kho_lam_lai', 'kho_lam_lai_dong', 'pos_thue_so', 'pos_thue_so_dc', 'pos_thue_nop',
  'pos_ho_doi', 'kho_dien_bien_xem', 'pos_export_logs', 'pos_nhat_ky_hoat_dong', 'pos_sync_logs', 'pos_stock_pending'];
const PHAI_NGUYEN = ['pos_products', 'pos_nhom_mon', 'pos_co_ly', 'pos_mon_co', 'pos_chuong_trinh', 'pos_kenh', 'pos_gia_kenh', 'pos_dot_giam', 'pos_packages', 'pos_goi_nap', 'pos_gift_card_menh_gia', 'pos_mau_voucher',
  'pos_membership_tiers', 'pos_quang_cao', 'pos_anh_mon', 'kho_nguyen_lieu', 'kho_cong_thuc', 'kho_san_pham', 'kho_dinh_muc', 'kho_nha_cung_cap', 'kho_quy_cach', 'kho_viec_mau', 'kho_nhat_ky_sua', 'pos_customers', 'pos_khach_dia_chi',
  'pos_kh_dong_y', 'pos_kh_passkey', 'pos_qua_da_nhan', 'pos_xoa_tai_khoan', 'pos_khoa_khach', 'tb_thiet_bi', 'tb_km_tin', 'pos_users', 'pos_permissions', 'pos_settings', 'pos_nhat_ky_cai_dat', 'pos_ho_kd', 'pos_thue_luat',
  'pos_thue_nghe', 'pos_tram_in', 'pos_chimai_khoa', 'pos_phien_test', 'pos_nang_cap', 'nd_ban', 'nd_anh'];
const BANG_KHACH = { pos_wallets: 'phone', pos_balance_transactions: 'customer_phone', pos_point_transactions: 'customer_phone', pos_voucher_grants: 'customer_phone', pos_customer_packages: 'customer_phone',
  pos_membership_purchases: 'customer_phone', pos_doi_qua: 'customer_phone' };

// bảng chỉ xoá một phần, hoặc đếm lại
const DUOC_DOI = ['pos_orders', 'pos_order_items', 'pos_order_log', 'pos_invoice_logs', 'pos_refund_requests', 'pos_damage_logs', 'pos_promotion_usage', 'pos_signup_codes', 'pos_gift_card', 'pos_giao_bao_phi', 'pos_giao_chuyen',
  'pos_ma_ahamove_dung', 'pos_lenh_in', 'pos_don_kenh', 'pos_don_ct', 'pos_don_combo', 'pos_hoan_tien', 'pos_hoan_tien_mat', 'pos_phien_thanh_toan', 'pos_don_app', 'pos_payos_su_kien', 'pos_tien_ve_xu_ly', 'pos_so_hoa_don',
  'pos_giao_tin', 'pos_discount_codes', 'pos_reward_catalog', 'pos_gioi_thieu', 'pos_yeu_cau', 'pos_man_khach_quay', 'kho_viec', 'kho_anh_viec', 'pos_doi_soat_ghi', 'pos_kenh_chuyen'];

(async () => {
  const m = await dungMay();   // đặt kho tạm TRƯỚC khi nạp mã máy chủ
  const X = nap('xoaThu.js'), BG = nap('bang.js'), DV = nap('donVi.js'), P = nap('phien.js');
  const { db, ctx } = m, q = (s, a) => db.query(s, a), mot = async (s, a) => Number(Object.values((await q(s, a))[0] || { x: NaN })[0]);
  const goi = (ai, mth, url, b) => (ctx.goiThang || ctx.goi)(ai, mth, url, b);
  const { getNow } = require(path.join(SV, 'utils', 'helpers.js'));
  const hongDung = [];   // kịch bản nào dựng hỏng cũng phải thấy
  for (const kb of KICH_BAN) await kb.chay(ctx).catch((e) => hongDung.push(`${kb.ten}: ${e.message}`));
  const K = await dung(m), doc = taoDoc(K);
  for (const [i, d] of [...DON.filter((_, j) => j % 3 === 0), ...DON_2B].entries()) for (const kenh of d.kenh === 'ca_hai' ? [i % 2 ? 'app' : 'quay'] : [d.kenh]) await chayMot(K, doc, d, kenh).catch((e) => hongDung.push(`${d.ma}: ${e.message}`));
  await db.run("INSERT INTO pos_users (id, username, password, display_name, role, is_active) VALUES (9100, 'ql_thu', 'x', 'Quản lý', 'manager', 1)");
  ctx.token.ql = require(path.join(GOC, 'node_modules', 'jsonwebtoken')).sign({ userId: 9100, pv: 0 }, process.env.JWT_SECRET);

  // ── số liệu thêm: thứ hai bộ trên chưa sinh ra
  const now = getNow(), nay = now.slice(0, 10), homQua = new Date(Date.parse(`${nay}T00:00:00Z`) - 864e5).toISOString().slice(0, 10);
  const chen = async (bang, o) => Number((await db.run(`INSERT INTO ${bang} (${Object.keys(o).join(', ')}) VALUES (${Object.keys(o).map(() => '?').join(', ')})`, Object.values(o))).lastInsertRowid);
  await K.dot(null); await K.gioVang(null);
  const chuyen = (order_id, them) => chen('pos_giao_chuyen', { order_id, ten_nhan: 'A', sdt_nhan: '0900000000', dia_chi: 'Hà Nội', loai_xe: 'BIKE', nhan_luc: now, tao_luc: now, phi_khach: 0, ...them });
  const phMau = (await q("SELECT * FROM pos_phien_thanh_toan WHERE cach = 'payos' LIMIT 1"))[0], phMoi = async (them) => { const { id: _b, ...cot } = phMau; return chen('pos_phien_thanh_toan', { ...cot, order_id: null, phone: null, phone_me: null, trang_thai: 'huy', ma_gui: null, ...them }); };
  const phaiDuoc = (r) => { if (!r.success) throw new Error('dựng đơn mẫu hỏng: ' + J(r)); return r; };
  const MON = [{ product_id: K.mon.C.id, sx_product_type: K.mon.C.sx_product_type, sx_product_id: K.mon.C.sx_product_id, quantity: 2 }];   // 2 × 29.500 = 59.000: chẵn nghìn, không sinh tiền lẻ vào ví
  const banLe = async (them = {}) => { const don = { items: MON, ...them }, t = phaiDuoc(await goi('chu', 'POST', '/orders/tinh-thu', don)); return phaiDuoc(await goi('chu', 'POST', '/orders', { ...don, payment_method: 'cash', cash_amount: t.total, cash_received: t.total })); };
  const mgR = await goi('chu', 'POST', '/gift-card/menh-gia', { pin: PIN_CHU, ten: 'Gift 100', khach_tra: 100000, vao_tk: 100000, thu_tu: 0 }), mg = (await q('SELECT MAX(id) AS id FROM pos_gift_card_menh_gia'))[0].id; if (!mg) throw new Error('mệnh giá gift: ' + J(mgR));
  const gift = await goi('chu', 'POST', '/orders', { gift_card: { menh_gia_id: mg, so_luong: 2 }, items: [], payment_method: 'cash', cash_amount: 200000 });
  phaiDuoc(gift); const donGift = gift.order.id, the = donGift ? await q('SELECT * FROM pos_gift_card WHERE order_id = ? ORDER BY id', [donGift]) : [];
  const khGift = await K.khach({});
  const nhapGift = the.length ? await goi('chu', 'POST', '/gift-card/nhap', { ma: the[0].ma, phone: khGift.sdt }) : {};
  const gift2 = (await goi('chu', 'POST', '/orders', { gift_card: { menh_gia_id: mg, so_luong: 1 }, items: [], payment_method: 'cash', cash_amount: 100000 })).order?.id;
  const quaId = await chen('pos_reward_catalog', { name: 'Cốc sứ', points_cost: 5, discount_type: 'fixed', discount_value: 0, is_active: 1, loai: 'hien_vat', con: 7, created_at: now });
  const khQua = await K.khach({}), khQua2 = await K.khach({});
  for (const s of [khQua.sdt, khQua2.sdt]) { await chen('pos_point_transactions', { customer_phone: s, type: 'earn', points: 20, reason: 'thử', created_by: 'thu', created_at: now });
    const tx = await chen('pos_point_transactions', { customer_phone: s, type: 'redeem', points: -5, reason: 'Đổi quà', created_by: 'thu', created_at: now });
    await chen('pos_doi_qua', { ma_bam: 'b' + s, customer_phone: s, reward_id: quaId, ten_qua: 'Cốc sứ', loai: 'hien_vat', diem: 5, point_tx_id: tx, ma: 'Q' + s, trang_thai: 'da_nhan', het_han: '2099-12-31T23:59:59', tao_luc: now }).catch((e) => inRa('  (phiếu quà: ' + e.message + ')')); }
  const veA = await chen('pos_payos_su_kien', { khoa: 'sepay:thu2_1', ma_payos: null, so_tien: 77000, ket_qua: 'khong_phien', du_lieu: '{}', luc: now });
  const veB = await chen('pos_payos_su_kien', { khoa: 'sepay:thu2_2', ma_payos: null, so_tien: 88000, ket_qua: 'khong_phien', du_lieu: '{}', luc: now });
  const veXong = await chen('pos_payos_su_kien', { khoa: 'sepay:thu2_3', ma_payos: null, so_tien: 99000, ket_qua: 'khong_phien', du_lieu: '{}', luc: now });
  await chen('pos_tien_ve_xu_ly', { su_kien_id: veXong, hanh_dong: 'xu_ly', cach: 'khac', ghi_chu: 'đã hoàn', nguoi: 'chu', luc: now });
  // đơn tiền mặt của khách có điểm (dây một chiều), đơn lẻ, đơn có mã chung
  const khDiem = await K.khach({}), donDiem = (await banLe({ customer_phone: khDiem.sdt, customer_name: 'Có điểm' })).order?.id;
  const donLe = (await banLe()).order?.id, donLe2 = (await banLe()).order?.id;
  const maChung = await K.ma({ loai: 'fixed', gia_tri: 9000 });
  const donMa1 = (await banLe({ discount_code: maChung })).order.id, donMa2 = (await banLe({ discount_code: maChung })).order.id;
  const khNap0 = await K.khach({ vi: 50000 });   // đã nạp rồi tiêu hết
  await db.run('UPDATE pos_orders SET created_at = ? WHERE id IN (?, ?)', [`${homQua}T09:00:00`, donLe, donMa1]);
  const thangTruoc = new Date(Date.UTC(Number(nay.slice(0, 4)), Number(nay.slice(5, 7)) - 2, 15)).toISOString().slice(0, 10);
  const donCu = (await banLe()).order?.id; await db.run('UPDATE pos_orders SET created_at = ? WHERE id = ?', [`${thangTruoc}T10:00:00`, donCu]);
  const donCu2 = (await banLe()).order?.id; await db.run('UPDATE pos_orders SET created_at = ? WHERE id = ?', [`${thangTruoc}T11:00:00`, donCu2]);
  const { chotBu } = require(path.join(SV, 'thue', 'soThue.js')); await chotBu(db, `${nay}T10:00:00`);
  await chen('pos_doi_soat_ghi', { loai: 'ket', ky: homQua, so_tien: 500000, de_lai: 200000, nguoi: 'chu', luc: `${homQua}T21:00:00` });
  for (const ngay of [homQua, nay]) await chen('kho_viec', { ngay, ten: `Lau bàn ${ngay}`, giao: 'ca_quay', loai: 'tay', thu_tu: 0, tao_luc: now }).catch((e) => inRa('  (việc: ' + e.message + ')'));
  await chen('pos_nhat_ky_hoat_dong', { luc: now, ai: 'nv', vai_tro: 'staff', loai: 'dang_nhap' }).catch((e) => inRa('  (nhật ký: ' + e.message + ')'));
  await chen('pos_gioi_thieu', { nguoi_moi: khDiem.sdt, duoc_moi: '0988000001', tao_luc: now });   // chưa chốt
  await chen('pos_gioi_thieu', { nguoi_moi: khDiem.sdt, duoc_moi: '0988000002', tao_luc: now, don_id: donLe2, chot_luc: now, ket_qua: 'da_phat' });
  await chen('pos_discount_codes', { code: 'TANGKHAC', discount_type: 'fixed', discount_value: 1000, usage_limit: 5, used_count: 3, is_active: 1, created_at: now });   // mã chung khác, lượt toàn đơn thử đã xoá

  /** Chụp mọi dòng mọi bảng: Map bảng → [chuỗi dòng]. */
  const chup = async () => { const ra = new Map(); for (const { name } of await q("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name")) ra.set(name, (await q(`SELECT * FROM "${name}"`)).map(J)); return ra; };
  const bamKho = (c, bo = []) => crypto.createHash('sha1').update(J([...c].filter(([t]) => !bo.includes(t)))).digest('hex');
  const sqlSeq = () => q('SELECT name, seq FROM sqlite_sequence ORDER BY name');
  const batBien = async () => { const ra = new Set(); for (const t of Object.keys(BAT_BIEN)) if (t !== 'I7') for (const l of await BAT_BIEN[t](ctx.q, { ...ctx, thuc: true })) ra.add(`${t} ${l}`); return ra; };   // I7: phiếu kho của đơn được giữ bị xoá là chủ ý (tồn về 0)
  const xem = (ai = 'chu') => goi(ai, 'GET', '/ban-that/xoa-thu');
  const gui = (than, ai = 'chu') => goi(ai, 'POST', '/ban-that/xoa-thu', { pin: PIN_CHU, go: 'BÁN THẬT', ...than });
  const chia = (dv, giu) => { const g = DV.keoTheo(dv, giu), h = dv.filter((d) => !d.an); return { giu: h.filter((d) => g.has(d.id)).map((d) => d.id), xoa: h.filter((d) => !g.has(d.id)).map((d) => d.id) }; };
  const dOf = (id) => `d:${id}`;
  const phaChe = async () => {   // như quầy thật sau khi xoá: nhận hàng rồi pha chế (tồn đã về 0)
    const ma = () => 'bt2-' + crypto.randomBytes(8).toString('hex'), ncc = (await q('SELECT id FROM kho_nha_cung_cap LIMIT 1'))[0]?.id || await chen('kho_nha_cung_cap', { ten: 'Chợ', dang_dung: 1 });
    const nl = (await q("SELECT id FROM kho_nguyen_lieu WHERE ten_chuan = 'nl thử'"))[0].id, n = await goi('chu', 'POST', '/kho/phieu-nhan', { ma_gui: ma(), nha_cung_cap_id: Number(ncc), dong: [{ nguyen_lieu_id: Number(nl), luong: 5, don_gia: 1000 }] });
    return n.status === 200 ? goi('chu', 'POST', '/kho/phieu-xuat', { ma_gui: ma(), mon: [{ san_pham_id: Number(K.mon.C.id), so_phan: 50 }] }) : n;
  };
  let x = null;

  await chay('A. Mọi bảng đều đã được xếp loại', async () => {
    k('A0 mọi kịch bản mẫu dựng được', hongDung.length === 0, hongDung);
    const ten = (await q("SELECT name FROM sqlite_master WHERE type = 'table'")).map((r) => r.name);
    k('A1 không bảng nào chưa kê', !!BG && BG.bangLa(ten).length === 0, BG?.bangLa(ten) || 'chưa có bang.js');
    const ke = BG ? [...BG.GIU, ...BG.XOA, ...Object.keys(BG.THEO_DON), ...Object.keys(BG.THEO_KHACH), ...BG.RIENG] : [];
    k('A2 mỗi bảng đúng một loại, không kê bảng không có', ke.length > 100 && new Set(ke).size === ke.length && ke.every((t) => ten.includes(t)), ke.filter((t) => !ten.includes(t)));
    const coDon = []; for (const t of ten.filter((y) => !/^(_sao_luu|sqlite)/.test(y))) if ((await q(`PRAGMA table_info("${t}")`)).some((c) => c.name === 'order_id')) coDon.push(t);
    k('A3 bảng nào có cột mã đơn cũng đi theo đơn, theo khách hoặc có câu riêng, không bị bỏ quên ở nhóm Giữ', !!BG && coDon.length > 20 && coDon.every((t) => !BG.GIU.includes(t)), coDon.filter((t) => BG?.GIU.includes(t)));
  });
  k('A4 nhóm Giữ = MỌI bảng trừ đúng các bảng viết tay ở đầu bài (dời một bảng sang nhóm khác là đỏ)', !!BG && J([...BG.GIU].sort()) === J((await q("SELECT name FROM sqlite_master WHERE type = 'table'")).map((r) => r.name)
    .filter((t) => !/^(_sao_luu|sqlite)/.test(t) && !PHAI_TRONG.includes(t) && !(t in BANG_KHACH) && !DUOC_DOI.includes(t)).sort()), BG?.GIU.filter((t) => DUOC_DOI.includes(t)));
  if (!X) return;

  await chay('B. Ai được mở, xem không ghi gì', async () => {
    const truoc = bamKho(await chup());
    k('B1 nhân viên, quản lý không xem được, không bấm được', (await xem('nv')).status === 403 && (await xem('ql')).status === 403 && (await gui({}, 'nv')).status === 403 && (await gui({}, 'ql')).status === 403);
    x = await xem();
    k('B2 chủ quán xem được, báo đúng số đơn', x.status === 200 && x.da_ban_that === null && x.dem.don === await mot('SELECT COUNT(*) FROM pos_orders') && x.dem.phieu_kho > 50, x.dem);
    k('B3 còn đơn App, chuyến giao đang làm → nói rõ', x.dang_do.some((c) => /đơn App/.test(c)), x.dang_do);
    const c = await gui({ ma: x.ma, ...chia(x.don_vi, []) });
    k('B4 đang làm dở mà bấm → từ chối', c.status === 409 && c.code === 'DANG_DO', c);
    k('B5 chưa ghi gì', bamKho(await chup()) === truoc);
  });
  await db.run("UPDATE pos_phien_thanh_toan SET trang_thai = 'huy' WHERE trang_thai = 'cho'");
  await db.run("UPDATE pos_don_app SET tao_luc = ? WHERE tien_trinh_quay <> 'xong'", [`${thangTruoc}T08:00:00`]);   // bỏ dở từ lâu: không chặn
  await db.run("UPDATE pos_giao_chuyen SET trang_thai = 'xong'");
  x = await xem(); const dv = x.don_vi, cua = (id) => dv.find((d) => d.id === id);

  await chay('C. Danh sách để chọn', async () => {
    k('C1 đơn App bỏ dở quá 12 giờ không chặn nữa', x.dang_do.length === 0, x.dang_do);
    k('C2 đơn lẻ tiền mặt là một dòng riêng, không dính ai', cua(dOf(donLe))?.nhom === 'tien_mat' && cua(dOf(donLe)).tien === 59000 && cua(dOf(donLe)).can.length === 0, cua(dOf(donLe)));
    k('C3 đơn tiền mặt của khách có điểm: dòng riêng, giữ đơn thì phải giữ khách', J(cua(dOf(donDiem))?.can) === J([`k:${khDiem.sdt}`]), cua(dOf(donDiem)));
    const conVi = await q("SELECT DISTINCT customer_phone AS s FROM pos_balance_transactions WHERE order_id IN (SELECT id FROM pos_orders WHERE status = 'completed')");
    k('C4 đơn dính sổ ví đi theo khách, không thành dòng riêng', conVi.length > 10 && (await q("SELECT DISTINCT order_id AS d FROM pos_balance_transactions WHERE order_id IS NOT NULL")).every((r) => !cua(dOf(r.d))));
    k('C5 gift card đã nhập dính với ví người nhập; gift chưa nhập là dòng riêng có ghi chú', nhapGift.status === 200 && !cua(dOf(donGift)) && cua(`k:${khGift.sdt}`)?.so_don === 1 && /1 gift card chưa nhập/.test(cua(dOf(gift2))?.mo_ta || ''), [nhapGift.status, cua(`k:${khGift.sdt}`), cua(dOf(gift2))]);
    k('C6 tiền về chưa rõ đơn nằm trong danh sách; khoản đã xử lý thì không', cua(`t:${veA}`)?.tien === 77000 && !!cua(`t:${veB}`) && !cua(`t:${veXong}`));
    const dh = (await q("SELECT id FROM pos_orders WHERE status = 'cancelled' LIMIT 1"))[0].id, dg = donLe2, tam = [];
    for (const [id, ma, n] of [[dh, 990011, 11], [dg, 990012, 12]]) tam.push([await phMoi({ order_id: id, trang_thai: 'da_thu', ma_payos: ma }), await chen('pos_payos_su_kien', { khoa: `sepay:thua_${n}`, ma_payos: ma, so_tien: 250000, ket_qua: 'chua_khop', du_lieu: '{}', luc: now })]);
    const c6b = (await xem()).don_vi; k('C6b tiền về dính đơn đã huỷ vẫn hỏi riêng (tiền thật chưa xử lý); dính đơn đang hỏi thì đi theo đơn', c6b.some((d) => d.id === `t:${tam[0][1]}`) && !c6b.some((d) => d.id === `t:${tam[1][1]}`));
    for (const [a, b] of tam) { await db.run('DELETE FROM pos_phien_thanh_toan WHERE id = ?', [a]); await db.run('DELETE FROM pos_payos_su_kien WHERE id = ?', [b]); }
    k('C7 khách hiện đúng số còn: ví, điểm, thẻ, gói', /Ví 50\.000đ/.test(cua(`k:${khNap0.sdt}`)?.mo_ta || '') && dv.some((d) => /Thẻ Vàng/.test(d.mo_ta)) && dv.some((d) => /còn \d+/.test(d.mo_ta)) && dv.some((d) => /voucher chưa dùng/.test(d.mo_ta)) && /15 điểm/.test(cua(`k:${khQua.sdt}`)?.mo_ta || ''), [cua(`k:${khNap0.sdt}`), cua(`k:${khQua.sdt}`)]);
    k('C8 đơn sàn, đơn App, chuyển khoản nằm nhóm có tiền vào tài khoản', dv.some((d) => d.nhom === 'ngan_hang' && /Sàn/.test(d.mo_ta)) && dv.some((d) => d.nhom === 'ngan_hang' && /App/.test(d.mo_ta)) && dv.every((d) => d.nhom !== 'tien_mat' || !/App|Chuyển khoản|Sàn/.test(d.mo_ta)));
    const huy = await q("SELECT id FROM pos_orders WHERE status = 'cancelled'"); k('C9 đơn đã huỷ không hỏi', huy.length > 3 && huy.every((r) => !cua(dOf(r.id)) || cua(dOf(r.id)).an));
    const moi = dv.flatMap((d) => d.can.map((c) => [d.id, c])); k('C10 dây chỉ trỏ tới dòng có thật', moi.length > 0 && moi.every(([, c]) => !!cua(c)));
  });

  await chay('C2. Mọi dây đơn ↔ khách', async () => {
    // mỗi dây dựng MỘT đơn tiền mặt không khách + đúng một dòng nối tới một khách riêng → chỉ dây đó nối được hai bên. Xong thì gỡ ra (không để sổ lệch cho mục sau)
    const go = [], noi = [];
    const them = async (ten, chat, lam) => { const kh = await K.khach({}), id = (await banLe()).order.id; await chen('pos_point_transactions', { customer_phone: kh.sdt, type: 'earn', points: 1, reason: 'dây', created_by: 'day', created_at: now }); go.push(...await lam(id, kh.sdt)); noi.push({ ten, chat, id, sdt: kh.sdt }); };
    const dongMoi = (bang, o) => chen(bang, o).then((id) => [`DELETE FROM ${bang} WHERE id = ${id}`]);
    await them('sổ ví (ví người nhà trả, hoàn, tiền lẻ)', true, (id, s) => dongMoi('pos_balance_transactions', { customer_phone: s, type: 'adjust', amount: 0, balance_before: 0, balance_after: 0, order_id: id, created_at: now }));
    await them('mua gói', true, (id, s) => dongMoi('pos_customer_packages', { customer_phone: s, package_id: 1, order_id: id, total_qty: 1, delivered_qty: 0, status: 'x', created_at: now }));
    await them('lấy từ gói', true, async (id, s) => { const g = await dongMoi('pos_customer_packages', { customer_phone: s, package_id: 1, total_qty: 1, delivered_qty: 0, status: 'x', created_at: now }); await db.run('UPDATE pos_orders SET customer_package_id = (SELECT MAX(id) FROM pos_customer_packages) WHERE id = ?', [id]); return [`UPDATE pos_orders SET customer_package_id = NULL WHERE id = ${id}`, ...g]; });
    await them('mua thẻ', true, (id, s) => dongMoi('pos_membership_purchases', { customer_phone: s, tier_id: K.hang.vang, tier_name: 'Vàng', price_paid: 0, order_id: id, purchased_at: now, expires_at: now }));
    await them('dùng voucher', true, (id, s) => dongMoi('pos_voucher_grants', { code: 'DAY1', customer_phone: s, status: 'used', granted_at: now, used_order_id: id }));
    await them('điểm', false, (id, s) => dongMoi('pos_point_transactions', { customer_phone: s, type: 'earn', points: 0, order_id: id, reason: 'dây', created_at: now }));
    await them('ví mẹ ghi trên đơn', false, async (id, s) => { await db.run('UPDATE pos_orders SET parent_phone = ? WHERE id = ?', [s, id]); return [`UPDATE pos_orders SET parent_phone = NULL WHERE id = ${id}`]; });
    for (const cot of ['claimed_phone', 'diem_nhan_phone', 'nhap_phone']) await them(`mã bill ${cot}`, false, async (id, s) => { const cu = await q('SELECT id FROM pos_signup_codes WHERE order_id = ?', [id]);
      if (cu.length) { await db.run(`UPDATE pos_signup_codes SET ${cot} = ? WHERE id = ?`, [s, cu[0].id]); return [`UPDATE pos_signup_codes SET ${cot} = NULL WHERE id = ${cu[0].id}`]; } return dongMoi('pos_signup_codes', { code: `DAY${cot}`, order_id: id, issued_at: now, [cot]: s }); });
    const d = await DV.docDonVi({ query: q }, { now: getNow(), theoKhach: BG.THEO_KHACH });
    for (const n of noi) { const a = [...d.trong].find(([, c]) => c.don.includes(Number(n.id)))[0], b = [...d.trong].find(([, c]) => c.sdt.includes(n.sdt))[0];
      k(`C2 dây ${n.ten}: ${n.chat ? 'đi cùng nhau thành một dòng' : 'giữ đơn thì phải giữ khách, khách thì tuỳ chọn'}`, n.chat ? a === b : a !== b && DV.keoTheo(d.donVi, [a]).has(b) && !DV.keoTheo(d.donVi, [b]).has(a), [a, b]); }
    for (const c of go) await db.run(c);
    x = await xem();   // các đơn mẫu vừa thêm là đơn thật của bài: danh sách mới
  });

  await chay('D. Từ chối: không xoá một dòng nào', async () => {
    const BO = ['pos_pin_chu_quan', 'pos_phien_test'], truoc = bamKho(await chup(), BO), het = chia(x.don_vi, []);   // hai bảng này ghi lượt gõ PIN, lượt test
    const thu = async (ten, than, ma, code, ai) => { const r = await gui({ ma: x.ma, ...het, ...than }, ai); k(ten, r.status === ma && r.code === code, r); };
    await thu('D1 sai PIN', { pin: '0000' }, 400, 'PIN_CHU_QUAN_SAI');
    await thu('D2 gõ sai chữ', { go: 'BAN THAT' }, 400, 'CHU_XAC_NHAN_SAI');
    await thu('D3 thiếu một dòng chưa chọn', { xoa: het.xoa.slice(1) }, 400, 'CHUA_CHON_HET');
    await thu('D4 một dòng vừa giữ vừa xoá', { giu: [het.xoa[0]] }, 400, 'CHUA_CHON_HET');
    await thu('D5 gửi dòng lạ', { xoa: [...het.xoa, 'd:999999'] }, 400, 'CHUA_CHON_HET');
    await thu('D6 giữ đơn mà xoá khách của đơn', { giu: [dOf(donDiem)], xoa: het.xoa.filter((i) => i !== dOf(donDiem)) }, 400, 'CHON_LECH');
    await thu('D7 danh sách cũ', { ma: 'x' }, 409, 'DANH_SACH_DA_DOI');
    await db.run('CREATE TABLE bang_moi_la (id INTEGER)'); await thu('D8 có bảng mới chưa ai xếp loại', {}, 500, 'BANG_CHUA_KE'); await db.run('DROP TABLE bang_moi_la');
    await goi('chu', 'POST', '/ban-that/bat', { pin: PIN_CHU }); await thu('D9 đang test', {}, 409, 'DANG_TEST'); await goi('chu', 'POST', '/ban-that/tat', {}); k('D9b đã tắt test', P.phienNay() === null);
    await db.run("CREATE TRIGGER hong BEFORE DELETE ON pos_orders BEGIN SELECT RAISE(ABORT, 'hong'); END"); const r = await gui({ ma: x.ma, ...het }); await db.run('DROP TRIGGER hong');
    k('D10 hỏng ở câu cuối → báo lỗi', r.status >= 500, r);
    await db.run("CREATE TRIGGER hong BEFORE DELETE ON pos_order_items BEGIN SELECT RAISE(ROLLBACK, 'kho tu huy'); END"); const r3 = await gui({ ma: x.ma, ...het }); await db.run('DROP TRIGGER hong');
    k('D10d kho tự huỷ giao dịch giữa loạt → báo lỗi (D11 soi kho y nguyên)', r3.status >= 500, r3);
    const phQr = await phMoi({ trang_thai: 'cho', het_han: '2099-01-01T00:00:00', ma_payos: 990009 }); await thu('D10b còn mã QR chờ khách quét', {}, 409, 'DANG_DO'); await db.run('DELETE FROM pos_phien_thanh_toan WHERE id = ?', [phQr]);
    const cg = await chuyen(donLe2, { trang_thai: 'dang_tim' }); await thu('D10c còn chuyến giao đang chạy', {}, 409, 'DANG_DO'); await db.run('DELETE FROM pos_giao_chuyen WHERE id = ?', [cg]);
    k('D11 sau mọi lần từ chối: kho y nguyên từng dòng', bamKho(await chup(), BO) === truoc && await mot('SELECT COUNT(*) FROM pos_ban_that') === 0);
    const don1 = (await banLe()).order?.id; const r2 = await gui({ ma: x.ma, ...het });
    k('D12 có đơn mới bán sau lúc xem → từ chối, đơn mới còn', r2.status === 409 && r2.code === 'DANH_SACH_DA_DOI' && await mot('SELECT COUNT(*) FROM pos_orders WHERE id = ?', [don1]) === 1, r2);
  });

  // thứ phải giữ một phần: sàn đã chuyển, mã Ahamove đã gọi xe, tiền về đã tự vào ví, màn khách đang nhớ phiên cũ
  const san = (await q("SELECT k.order_id, k.kenh_id, DATE(o.created_at) AS ngay FROM pos_don_kenh k JOIN pos_orders o ON o.id = k.order_id WHERE o.status = 'completed' ORDER BY k.id"))[0], tuan0 = (d, n) => new Date(Date.parse(`${d}T00:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
  const thu2 = tuan0(san.ngay, -((new Date(`${san.ngay}T00:00:00Z`).getUTCDay() + 6) % 7));
  const chuyenGiu = await chen('pos_kenh_chuyen', { kenh_id: san.kenh_id, tuan_tu: thu2, so_tien: 314170, nguoi: 'chu', luc: now }), chuyenBo = await chen('pos_kenh_chuyen', { kenh_id: san.kenh_id, tuan_tu: tuan0(thu2, -7), so_tien: 1000, nguoi: 'chu', luc: now });
  const maAha = await chen('pos_ma_ahamove', { ma: 'AHATHU', kieu: 'chung', kieu_giam: 'tien', gia_tri: 5000, luot_tong: 5, tao_luc: now, nguoi_tao: 'chu', lo: 'x' });
  const donAha = (await banLe()).order.id, donAha2 = (await banLe()).order.id;
  for (const [id, ma] of [[donAha, 'AHA-THAT'], [donAha2, null]]) { await chuyen(id, { ma_ahamove: ma, trang_thai: 'xong' }); await chen('pos_ma_ahamove_dung', { ma_id: maAha, order_id: id, trang_thai: 'dung', luc: now, che_do: 'quan_giu' }); }
  const khMuon = await K.khach({ vi: 60000 });
  const phVi = await phMoi({ phone: khMuon.sdt, ma_payos: 990001 }), phBo = await phMoi({ phone: khNap0.sdt, ma_payos: 990002 });
  for (const [ma, n] of [[990001, 1], [990002, 2]]) await chen('pos_payos_su_kien', { khoa: `sepay:vi_${n}`, ma_payos: ma, so_tien: 60000, ket_qua: 'vao_vi', ly_do: 'tiền về muộn', du_lieu: '{}', luc: now });
  await db.run("INSERT INTO pos_man_khach_quay (id, ma, ma_het_han, phien_id, hien, tao_luc) VALUES ('quay-bt2', '123456', '', ?, '{}', ?)", [phBo, now]);
  let giuDon = new Set(), giuSdt = new Set(), truoc = null, sau = null, seq = null;
  await chay('E. Giữ một phần', async () => {
    x = await xem(); const d2 = x.don_vi;
    const chonKhach = d2.filter((d) => d.nhom === 'khach' && !d.an).filter((_, i) => i % 3 === 0).map((d) => d.id);
    const muon = [...chonKhach, dOf(donDiem), dOf(donLe), dOf(donMa1), dOf(donCu), dOf(gift2), `t:${veA}`, `k:${khQua.sdt}`, `k:${khGift.sdt}`, `k:${khMuon.sdt}`, dOf(san.order_id), ...d2.filter((d) => d.nhom === 'ngan_hang' && d.id[0] === 'd').filter((_, i) => i % 2).map((d) => d.id)]
      .filter((i) => ![`k:${khQua2.sdt}`, `k:${khNap0.sdt}`, dOf(donAha), dOf(donAha2)].includes(i));
    const c = chia(d2, muon), g = DV.keoTheo(d2, c.giu);
    const { trong } = await DV.docDonVi({ query: q }, { now: getNow(), theoKhach: BG.THEO_KHACH });
    for (const id of g) { for (const d of trong.get(id).don) giuDon.add(Number(d)); for (const s of trong.get(id).sdt) giuSdt.add(s); }
    const bbTruoc = await batBien(); truoc = await chup(); seq = J(await sqlSeq());
    // đếm lượt gửi của giao dịch: lệnh gọi lúc không còn lệnh nào đang chờ = một vòng mạng mới (mỗi lệnh giả trễ 3 ms; lệnh vẫn chạy đúng thứ tự gọi)
    const TX = require(path.join(path.dirname(require.resolve('@libsql/client')), 'sqlite3.js')).Sqlite3Transaction.prototype, gocTx = {}, luotGui = { n: 0, cho: 0, ghi: [] };
    for (const ten of ['execute', 'batch', 'commit']) { gocTx[ten] = TX[ten]; TX[ten] = async function dem(...b2) { if (!luotGui.cho++) luotGui.n++; if (/^(DELETE|UPDATE)/.test(b2[0]?.sql || '')) luotGui.ghi.push(b2[0].sql); try { return await gocTx[ten].apply(this, b2); } finally { await new Promise((ok) => { setTimeout(ok, 3); }); luotGui.cho--; } }; }
    const r = await gui({ ma: x.ma, go: '  bán   thật ', ...c });
    Object.assign(TX, gocTx);
    sau = await chup();
    k('E0 giao dịch gửi ít lượt (kho ở xa): dưới 15 lượt', luotGui.n > 0 && luotGui.n < 15, luotGui.n);
    const thieuChot = luotGui.ghi.filter((c3) => !/WHERE (\([\s\S]*\) AND )?EXISTS \(SELECT 1 FROM pos_ban_that WHERE id = 1\)$/.test(c3) && !/^UPDATE pos_ban_that /.test(c3)); k('E0b mọi câu xoá, sửa đều có chốt "còn dấu của giao dịch này" (kho tự huỷ giữa loạt thì câu sau không xoá gì)', luotGui.ghi.length > 50 && thieuChot.length === 0, [luotGui.ghi.length, thieuChot.slice(0, 2)]);
    k('E1 bấm được (chữ thường, dư khoảng trắng vẫn nhận)', r.status === 200 && r.tong_dong > 500, r);
    const bbSau = [...await batBien()].filter((l) => !bbTruoc.has(l)); k('E2 sổ sách không lệch thêm chỗ nào', bbSau.length === 0, bbSau);
    k('E3 đơn còn lại đúng bằng các đơn được giữ', giuDon.size > 20 && J((await q('SELECT id FROM pos_orders ORDER BY id')).map((o) => Number(o.id))) === J([...giuDon].sort((a, b) => a - b)), [giuDon.size, sau.get('pos_orders').length]);
    k('E3b trong đó có các đơn chọn tay', [donDiem, donLe, donMa1, donCu, gift2].every((i) => giuDon.has(i)) && ![donLe2, donMa2, donCu2].some((i) => giuDon.has(i)));
    const cotDon = []; for (const t of sau.keys()) if (!/^_sao_luu/.test(t) && (await q(`PRAGMA table_info("${t}")`)).some((y) => y.name === 'order_id')) cotDon.push(t);
    const cuaDon = (c2, t) => c2.get(t).filter((d) => giuDon.has(Number(JSON.parse(d).order_id)));
    const lech = cotDon.filter((t) => !(t in BANG_KHACH) && J(cuaDon(truoc, t)) !== J(cuaDon(sau, t))); k('E4 đơn được giữ: mọi dòng món, in, giao, hoàn, phiên QR… còn nguyên từng chữ', cotDon.length > 20 && lech.length === 0, lech);
    const sot = cotDon.filter((t) => !(t in BANG_KHACH) && !['pos_so_hoa_don', 'pos_ma_ahamove_dung'].includes(t)).filter((t) => sau.get(t).some((d) => { const i = JSON.parse(d).order_id; return i != null && !giuDon.has(Number(i)); })); k('E5 đơn bị xoá: không sót dòng nào', sot.length === 0, sot);
    k('E5b chính dòng đơn được giữ không đổi', J(sau.get('pos_orders')) === J(truoc.get('pos_orders').filter((d) => giuDon.has(Number(JSON.parse(d).id)))));
    for (const [t, cot] of Object.entries(BANG_KHACH)) k(`E6 ${t}: khách được giữ còn đủ, khách về 0 sạch`, J(sau.get(t)) === J(truoc.get(t).filter((d) => giuSdt.has(JSON.parse(d)[cot]))), [truoc.get(t).length, sau.get(t).length]);
    k('E6b có cả khách giữ lẫn khách về 0', giuSdt.size > 15 && !giuSdt.has(khQua2.sdt) && await mot('SELECT COUNT(*) FROM pos_wallets WHERE phone = ?', [khNap0.sdt]) === 0 && truoc.get('pos_wallets').length > sau.get('pos_wallets').length);
    const doi = PHAI_NGUYEN.filter((t) => J(truoc.get(t)) !== J(sau.get(t))); k('E7 khách, món, khai báo kho, khuyến mãi, nhân viên, cài đặt: không đổi một chữ', doi.length === 0 && PHAI_NGUYEN.every((t) => sau.has(t)), doi);
    const conDong = PHAI_TRONG.filter((t) => sau.get(t).length); k('E8 kho, sổ thuế, nhật ký, đổi hộ: sạch', conDong.length === 0 && ['kho_phieu', 'kho_lo', 'pos_thue_so', 'pos_nhat_ky_hoat_dong'].every((t) => truoc.get(t).length > 0), conDong);
    k('E8b két, đối soát sạch', sau.get('pos_doi_soat_ghi').length === 0);
    k('E9 việc: ngày cũ xoá, hôm nay còn', sau.get('kho_viec').every((d) => JSON.parse(d).ngay >= nay) && sau.get('kho_viec').some((d) => JSON.parse(d).ngay === nay) && truoc.get('kho_viec').some((d) => JSON.parse(d).ngay === homQua));
    const ve = sau.get('pos_payos_su_kien').map((d) => Number(JSON.parse(d).id)); k('E10 tiền về chưa rõ đơn: khoản giữ còn, khoản xoá và khoản đã xử lý mất', ve.includes(veA) && !ve.includes(veB) && !ve.includes(veXong));
    k('E10b đơn QR được giữ vẫn còn báo tiền về của nó', (await q("SELECT p.ma_payos FROM pos_phien_thanh_toan p WHERE p.cach = 'payos' AND p.order_id IS NOT NULL")).length > 3
      && J(sau.get('pos_payos_su_kien').filter((d) => JSON.parse(d).ma_payos)) === J(truoc.get('pos_payos_su_kien').filter((d) => { const ma = JSON.parse(d).ma_payos; return ma && sau.get('pos_phien_thanh_toan').some((p) => J(JSON.parse(p).ma_payos) === J(ma)); })));
    k('E11 đơn App được giữ còn bản ghi App', await mot('SELECT COUNT(*) FROM pos_don_app') > 0 && await mot('SELECT COUNT(*) FROM pos_don_app WHERE phien_id NOT IN (SELECT id FROM pos_phien_thanh_toan)') === 0);
    k('E12 số hoá đơn hôm nay giữ hết (không cấp lại), ngày cũ không có đơn thì bỏ', J(sau.get('pos_so_hoa_don').filter((d) => JSON.parse(d).ngay === nay)) === J(truoc.get('pos_so_hoa_don').filter((d) => JSON.parse(d).ngay === nay)));
    const luot = async (code) => mot('SELECT used_count FROM pos_discount_codes WHERE code = ?', [code]); k('E13 lượt dùng mã đếm lại theo đơn còn: mã chung 2 → 1, mã toàn đơn thử → 0', await luot(maChung) === 1 && await luot('TANGKHAC') === 0, [await luot(maChung), await luot('TANGKHAC')]);
    const maVc = (c2) => new Set(c2.get('pos_voucher_grants').map((d) => JSON.parse(d).code.toUpperCase())), vcT = maVc(truoc), vcS = maVc(sau), ma2 = new Set(sau.get('pos_discount_codes').map((d) => JSON.parse(d).code.toUpperCase()));
    k('E14 voucher của khách về 0 chết hẳn (mã không dùng được nữa), của khách được giữ còn', [...vcT].some((c3) => !vcS.has(c3)) && [...vcT].filter((c3) => !vcS.has(c3)).every((c3) => !ma2.has(c3)) && [...vcS].every((c3) => ma2.has(c3) || !truoc.get('pos_discount_codes').some((d) => JSON.parse(d).code.toUpperCase() === c3)));
    k('E15 quà hiện vật phát ở lượt thử trả lại kho quà', await mot('SELECT con FROM pos_reward_catalog WHERE id = ?', [quaId]) === 8);
    k('E16 giới thiệu: lời mời chưa chốt còn, lời đã thưởng trên đơn thử thì bỏ', await mot("SELECT COUNT(*) FROM pos_gioi_thieu WHERE duoc_moi = '0988000001'") === 1 && await mot("SELECT COUNT(*) FROM pos_gioi_thieu WHERE duoc_moi = '0988000002'") === 0);
    const co = (t, cot, v) => sau.get(t).some((d) => JSON.parse(d)[cot] === v);
    k('E19 sổ "sàn đã chuyển": tuần còn đơn sàn được giữ thì giữ, tuần khác bỏ', giuDon.has(Number(san.order_id)) && co('pos_kenh_chuyen', 'id', chuyenGiu) && !co('pos_kenh_chuyen', 'id', chuyenBo));
    k('E20 mã Ahamove: chuyến đã gọi xe thật thì mã vẫn tính đã dùng, chưa gọi xe thì nhả', co('pos_ma_ahamove_dung', 'order_id', donAha) && !co('pos_ma_ahamove_dung', 'order_id', donAha2) && !giuDon.has(donAha));
    k('E21 tiền về đã tự cộng vào ví: giữ khách thì giữ cả báo tiền về, khách về 0 thì bỏ', co('pos_phien_thanh_toan', 'id', phVi) && co('pos_payos_su_kien', 'ma_payos', 990001) && !co('pos_phien_thanh_toan', 'id', phBo) && !co('pos_payos_su_kien', 'ma_payos', 990002));
    k('E22 màn khách không còn nhớ bill cũ, máy vẫn ghép', co('pos_man_khach_quay', 'id', 'quay-bt2') && !co('pos_man_khach_quay', 'phien_id', phBo));
    const khacTay = [...truoc.keys()].filter((t) => t !== 'pos_ban_that' && !PHAI_TRONG.includes(t) && !(t in BANG_KHACH) && !DUOC_DOI.includes(t) && J(truoc.get(t)) !== J(sau.get(t))); k('E7b mọi bảng khác (kể cả bản chép cũ) không đổi một chữ', khacTay.length === 0, khacTay);
    k('E17 số tự tăng không quay lại: mã đơn cũ không trỏ nhầm sang đơn mới', J((await sqlSeq()).filter((s) => s.name !== 'pos_doi_soat_ghi')) === J(JSON.parse(seq).filter((s) => s.name !== 'pos_doi_soat_ghi')));
    k('E18 khoá ngoại không gãy', (await q('PRAGMA foreign_key_check')).length === 0);
  });

  await chay('F. Khoá hẳn, quầy bán được ngay', async () => {
    const y = await xem(); k('F1 trang báo đã bán thật, không còn danh sách', y.da_ban_that?.giu_don === giuDon.size && !y.don_vi && !/0\d{9}/.test(J(y.da_ban_that)), y);
    const t2 = bamKho(await chup(), ['pos_pin_chu_quan']); const r = await gui({ ma: x.ma, giu: [], xoa: [] });
    k('F2 bấm lần hai → từ chối, không xoá gì', r.status === 409 && r.code === 'DA_BAN_THAT' && bamKho(await chup(), ['pos_pin_chu_quan']) === t2, r);
    const het1 = await goi('chu', 'POST', '/orders', { items: MON, payment_method: 'cash', cash_amount: 59000, cash_received: 59000 }); k('F2a kho về 0 thì chưa bán được, màn đã báo trước', het1.code === 'HET_HANG' && x.can_hang === true, [het1.code, x.can_hang]);
    const cu409 = await goi('chu', 'POST', '/don-thu/liet-ke', { truoc_ngay: homQua }); k('F2c công cụ dọn cũ đóng hẳn sau khi bán thật', cu409.status === 409 && cu409.code === 'DA_BAN_THAT', cu409);
    const pc = await phaChe(); k('F2b tồn về 0, pha chế phiếu mới là bán được ngay', pc.status === 200, pc);
    const cu = new Set(truoc.get('pos_orders').map((d) => JSON.parse(d).code)), moi = await banLe();
    k('F3 bán đơn mới được, số đơn không trùng đơn cũ', moi.success && !cu.has(moi.order.code) && moi.order.id > Math.max(...truoc.get('pos_orders').map((d) => JSON.parse(d).id)), moi.order?.code || moi);
    const h = await goi('chu', 'PUT', `/orders/${donDiem}/cancel`, { reason: 'thử huỷ đơn được giữ' }); k('F4 huỷ đơn được giữ vẫn chạy (kho đã xoá phiếu cũ)', h.status === 200, h);
    const s = (await q('SELECT phone, balance FROM pos_wallets WHERE balance > 0 LIMIT 1'))[0], v0 = Number(s.balance);
    const n = await goi('chu', 'POST', '/wallets/topup', { phone: s.phone, amount: 10000, payment_method: 'cash' }); k('F5 khách được giữ nạp thêm: cộng đúng lên số cũ', n.status === 200 && await mot('SELECT balance FROM pos_wallets WHERE phone = ?', [s.phone]) === v0 + 10000, n);
    const bb6 = [...await batBien()]; k('F6 sổ sách sau khi bán tiếp vẫn khớp', bb6.length === 0, bb6);
    await chotBu(db, `${nay}T10:00:00`); const so2 = await q('SELECT thang, tong FROM pos_thue_so'), cuTong = await mot('SELECT COALESCE(SUM(total), 0) FROM pos_orders WHERE created_at LIKE ?', [`${thangTruoc.slice(0, 7)}%`]);
    k('F7 sổ thuế tháng cũ chốt lại chỉ còn đơn được giữ', so2.length >= 1 && Number(so2.find((z) => z.thang === thangTruoc.slice(0, 7))?.tong) === cuTong && cuTong > 0, [so2, cuTong]);
    const ds = await goi('chu', 'GET', '/reports/doi-soat?kieu=ngay'); k('F8 màn Đối soát mở được, không dòng đỏ nào do lần xoá', ds.status === 200 && !J(ds.do || ds.kq?.do || []).includes('số trống'), (ds.do || []).slice(0, 3));
  });

  await chay('G. Hộ thứ hai đang bán', async () => {
    await db.run('DELETE FROM pos_ban_that'); await db.run("INSERT INTO pos_ho_kd (id, ten_ho_kd, dang_dung, tao_luc) VALUES (2, 'Hộ hai', 1, ?)", [now]).catch(() => {});
    const { KHOA_DANG_BAN } = require(path.join(SV, 'ho', 'duLieu.js'));
    const datHo = (ho) => db.run('INSERT INTO pos_settings (key, value, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value', [KHOA_DANG_BAN, J({ ho, tu_luc: now, theo: 'doi_tay' }), now]);
    await datHo(2); await chen('pos_doi_soat_ghi', { loai: 'ket_mo', ky: nay, so_tien: 0, de_lai: 0, nguoi: 'may', luc: now, ho_id: 2 });
    x = await xem(); const het = x.don_vi.filter((d) => !d.an).map((d) => d.id), c0 = await chup();
    const r = await gui({ ma: x.ma, giu: het, xoa: [] }); const c1 = await chup();
    k('G1 giữ tất cả: không mất đơn nào còn hiệu lực, không đổi ví, điểm, thẻ, gói', r.status === 200 && Object.keys(BANG_KHACH).every((t) => J(c0.get(t)) === J(c1.get(t))) && c0.get('pos_orders').filter((d) => JSON.parse(d).status === 'completed' && JSON.parse(d).total > 0).every((d) => c1.get('pos_orders').includes(d)), r);
    const mo = await q("SELECT ho_id, loai FROM pos_doi_soat_ghi"); k('G2 két của hộ đang bán mở lại, hai hộ vẫn hai khay', mo.length === 1 && Number(mo[0].ho_id) === 2 && mo[0].loai === 'ket_mo', mo);
    await datHo(1); await db.run('DELETE FROM pos_ban_that');
  });

  await chay('H. Xoá tất cả', async () => {
    x = await xem(); const r = await gui({ ma: x.ma, giu: [], xoa: x.don_vi.filter((d) => !d.an).map((d) => d.id) }); const c = await chup();
    const trong = ['pos_orders', 'pos_order_items', 'pos_gift_card', 'pos_don_app', 'pos_phien_thanh_toan', 'pos_signup_codes', 'pos_doi_soat_ghi', 'pos_payos_su_kien', 'pos_yeu_cau', ...Object.keys(BANG_KHACH), ...PHAI_TRONG];
    k('H1 không còn đơn, ví, điểm, thẻ, gói, kho nào', r.status === 200 && trong.every((t) => c.get(t).length === 0), trong.filter((t) => c.get(t).length));
    k('H2 khách, món, cài đặt còn nguyên', ['pos_customers', 'pos_products', 'kho_cong_thuc', 'pos_users'].every((t) => c.get(t).length > 0 && c.get(t).length >= truoc.get(t).length));
    k('H3 két một khay: không mở thừa', c.get('pos_doi_soat_ghi').length === 0);
    k('H4 không sổ nào lệch', (await batBien()).size === 0, [...await batBien()].slice(0, 3));
    await db.run('DELETE FROM pos_ban_that'); x = await xem(); const than = { ma: x.ma, giu: [], xoa: x.don_vi.filter((d) => !d.an).map((d) => d.id) };
    const [a, b] = await Promise.all([gui(than), gui(than)]); k('H5 hai máy cùng bấm: đúng một máy được', [a.status, b.status].sort().join() === '200,409', [a, b]);
  });

  await chay('H2. Gửi nhiều câu một lượt trong giao dịch', async () => {
    const mo = () => db.beginTransaction(), dem = () => mot("SELECT COUNT(*) FROM pos_settings WHERE key LIKE 'bt2_%'"), ghi = (k2, v) => ['INSERT INTO pos_settings (key, value) VALUES (?, ?)', [k2, v]];
    let t = await mo(); const r = await t.nhieu([ghi('bt2_a', '1'), ["UPDATE pos_settings SET value = value || 'x' WHERE key = ?", ['bt2_a']], ["SELECT value FROM pos_settings WHERE key = 'bt2_a'"], ghi('bt2_b', null)]);
    k('H2a đúng thứ tự: câu sau thấy câu trước, kết quả trả đúng chỗ', r.length === 4 && r[0].changes === 1 && r[2].rows[0].value === '1x' && r[3].changes === 1, r); await t.rollback();
    k('H2b huỷ thì không còn dòng nào', await dem() === 0);
    t = await mo(); let loi2 = ''; try { await t.nhieu([ghi('bt2_a', '1'), ['INSERT INTO bang_khong_co VALUES (1)'], ghi('bt2_b', '2')]); } catch (e) { loi2 = e.message; } await t.rollback();
    k('H2c một câu hỏng → báo đúng lỗi, huỷ sạch', /bang_khong_co/.test(loi2) && await dem() === 0, loi2);
    t = await mo(); k('H2d danh sách rỗng', J(await t.nhieu([])) === '[]'); await t.nhieu([ghi('bt2_a', '1')]); await t.commit(); k('H2e chốt thì còn', await dem() === 1); await db.run("DELETE FROM pos_settings WHERE key LIKE 'bt2_%'");
  });

  await chay('I. Số hoá đơn, sao lưu', async () => {
    const { soHoaDonKeTiep } = require(path.join(SV, 'utils', 'soHoaDonIn.js')), nam = nay.slice(0, 4); await phaChe(); const d1 = (await banLe()).order.id;
    await db.run('DELETE FROM pos_invoice_logs'); k('I1 chưa in tờ nào: số 1', (await soHoaDonKeTiep()).nextNumber === 1);
    await chen('pos_invoice_logs', { order_id: d1, order_code: 'x', invoice_number: `00057/${nam}`, printed_at: now }); k('I2 giữ tờ số 57 thì tờ sau là 58, không in lại số cũ', (await soHoaDonKeTiep()).nextNumber === 58);
    for (let i = 0; i < 60; i++) await chen('pos_invoice_logs', { order_id: d1, order_code: 'x', invoice_number: `00057/${nam}`, printed_at: now }); k('I3 số dòng nhiều hơn số lớn nhất: đếm như trước', (await soHoaDonKeTiep()).nextNumber === 62);
    const bk = fs.readFileSync(path.join(SV, 'routes', 'backup.js'), 'utf8'); k('I4 dấu "đã bán thật" có trong sao lưu, tệp cũ không gỡ được', (bk.match(/'pos_ban_that'/g) || []).length === 2);
  });

  await chay('J. Màn chọn', async () => {
    const { pathToFileURL } = require('url'), CL = path.join(GOC, 'client', 'src', 'pages');
    const U = await import(pathToFileURL(path.join(CL, 'BanThat', 'chonGiu.js')).href);
    const ds = [{ id: 'd1', can: ['k1'], so_don: 1, nhom: 'tien_mat' }, { id: 'd2', can: ['k1', 'an'], so_don: 1, nhom: 'tien_mat' }, { id: 'd3', can: [], so_don: 1, nhom: 'tien_mat' }, { id: 'k1', can: ['k2'], so_don: 2, nhom: 'khach' }, { id: 'k2', can: [], so_don: 0, nhom: 'khach' }, { id: 'an', an: true, can: ['k3'], so_don: 0 }, { id: 'k3', can: [], so_don: 0, nhom: 'khach' }];
    let r = U.datChon(ds, {}, ['d1'], 'giu'); k('J1 giữ đơn → khách của đơn tự giữ, đi hết dây', J(r.chon) === J({ d1: 'giu', k1: 'giu', k2: 'giu' }) && r.keo === 0 && r.them === 2, r);
    k('J1b máy chủ cũng đi hết dây, không dừng ở một bậc', J([...DV.keoTheo(ds, ['d1'])].sort()) === J(['d1', 'k1', 'k2']) && J([...DV.keoTheo(ds, ['d2'])].sort()) === J(['an', 'd2', 'k1', 'k2', 'k3']));
    r = U.datChon(ds, r.chon, ['k2'], 'xoa'); k('J2 xoá khách → đơn cần khách đó tự xoá, báo số dòng đổi theo', J(r.chon) === J({ d1: 'xoa', k1: 'xoa', k2: 'xoa', d2: 'xoa' }) && r.keo === 2 && r.them === 1, r);
    r = U.datChon(ds, {}, ['d2'], 'giu'); k('J3 đi xuyên qua dòng ẩn, không gửi dòng ẩn', J(Object.keys(r.chon).sort()) === J(['d2', 'k1', 'k2', 'k3']), r);
    r = U.datChon(ds, { d1: 'giu', k1: 'giu', k2: 'giu' }, ['d1'], 'xoa'); k('J4 xoá đơn thì khách vẫn giữ được', J(r.chon) === J({ d1: 'xoa', k1: 'giu', k2: 'giu' }), r);
    const moi = U.NHOM.reduce((c, n) => U.datChon(dv, c, dv.filter((d) => !d.an && d.nhom === n.ma).map((d) => d.id), 'giu').chon, {}); k('J5 bấm "Tất cả" ở ba nhóm là chọn hết, gửi đi máy chủ nhận', U.chuaChon(dv, moi) === 0 && !X.docChon(dv, U.thanGui(moi)).loi);
    let ngauNhien = {}, hat = 7; const rd = (n) => { hat = (hat * 1103515245 + 12345) % 2147483648; return hat % n; }; const hien = dv.filter((d) => !d.an); let sai = 0;
    for (let i = 0; i < 400; i++) { ngauNhien = U.datChon(dv, ngauNhien, [hien[rd(hien.length)].id], rd(2) ? 'giu' : 'xoa').chon; if (i % 20 === 19) { const day = U.datChon(dv, {}, hien.filter((d) => !ngauNhien[d.id]).map((d) => d.id), 'xoa').chon; const c = { ...day, ...ngauNhien }; const t = U.thanGui(c); if (U.chuaChon(dv, ngauNhien) === 0 && X.docChon(dv, t).loi) sai++; if ([...DV.keoTheo(dv, U.thanGui(ngauNhien).giu)].some((id) => ngauNhien[id] === 'xoa')) sai++; } }
    k('J6 bấm lung tung 400 lần: không bao giờ ra lựa chọn mà máy chủ từ chối', sai === 0, sai);
    const X0 = { dang_test: false, dang_do: [], don_vi: ds, chu: 'BÁN THẬT' }, du = U.datChon(ds, {}, ds.filter((d) => !d.an).map((d) => d.id), 'xoa').chon, t = (o) => U.conThieu({ x: X0, chon: du, daTai: true, go: 'bán thật', ...o });
    const c9 = { d1: 'giu', k1: 'giu', k2: 'xoa' }; k('J7a có đơn mới: dòng y như cũ giữ lựa chọn, dòng mới hoặc đã đổi hỏi lại', J(U.giuLuaChon(ds, [ds[0], { ...ds[3], so_don: 9 }, ds[4], { id: 'moi', can: [], so_don: 1 }], c9)) === J({ d1: 'giu', k2: 'xoa' }) && J(U.giuLuaChon(null, ds, {})) === '{}');
    k('J7b cộng đúng số đơn, số tiền sẽ giữ, sẽ xoá', J(U.cong([{ id: 'a', so_don: 2, tien: 5000 }, { id: 'b', so_don: 1, tien: 700 }, { id: 'c', so_don: 1, tien: 1 }], { a: 'giu', b: 'xoa' }, 'giu')) === J({ don: 2, tien: 5000 }));
    k('J7 thiếu gì nói nấy, đủ cả mới bấm được', t({}) === '' && /test/.test(t({ x: { ...X0, dang_test: true } })) && /2 đơn App/.test(t({ x: { ...X0, dang_do: ['2 đơn App chưa làm xong'] } })) && /Còn 6 dòng/.test(t({ chon: {} })) && /bản sao/.test(t({ daTai: false })) && /Gõ chữ/.test(t({ go: 'ban that' })), [t({}), t({ chon: {} })]);
    k('J8 gõ kiểu iPhone (dấu rời) vẫn nhận', U.dungChu('BÁN THẬT'.normalize('NFD'), 'BÁN THẬT') && !U.dungChu('BÁN', 'BÁN THẬT'));
    const man = fs.readFileSync(path.join(CL, 'BanThat', 'XoaThu.jsx'), 'utf8'), trang = fs.readFileSync(path.join(CL, 'BanThat', 'BanThat.jsx'), 'utf8'), menu = fs.readFileSync(path.join(CL, 'QuanLy', 'menu.js'), 'utf8');
    k('J9 nút xoá luôn qua phép "còn thiếu", rồi mới hỏi PIN', /const bam = \(\) => \{ if \(thieu\) \{ setLoi\(thieu\); return; \} setLoi\(''\); setHoi\(true\); \};/.test(man) && /conThieu\(\{ x, chon, daTai, go \}\)/.test(man) && /onClick=\{bam\}/.test(man) && (man.match(/setHoi\(true\)/g) || []).length === 1);
    k('J9b đơn khác (đang Giữ hoặc chưa chọn) không bao giờ tự thành Xoá: phải qua hộp hỏi', /if \(gia === 'xoa' && r\.keo \+ r\.them\) \{[\s\S]{0,420}setHoiKeo\([\s\S]{0,420}return;\s*\}\s*ap\(r\)/.test(man) && /<HopHoi hoi=\{hoiKeo\}/.test(man));
    k('J9c ô PIN nói rõ xoá bao nhiêu đơn, bao nhiêu tiền; màn báo trước kho về 0', /tieuDe=\{`Xoá \$\{so\(bo\.don\)\} đơn \(\$\{so\(bo\.tien\)\}đ\)/.test(man) && /x\.can_hang && /.test(man) && /đóng cửa/.test(man));
    k('J10 nút nằm ở trang Trạng thái quán, ẩn lúc đang test; menu không còn mục "Dọn dữ liệu thử" cũ', /\{cd && !cd\.phien && <XoaThu \/>\}/.test(trang) && !/Dọn dữ liệu thử/.test(menu));
  });
})().catch((e) => k('bài sập', false, e.stack)).finally(() => { inRa(`\n  ${dat} đạt · ${hong} hỏng\n`); process.exit(hong || !dat ? 1 : 0); });
