#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════════
 *  THỬ VIEC-DUYET-1 — mục "Việc": hộp Cần duyệt (xin in lại gift card từ xa · phiếu kho chờ duyệt), ai duyệt + âm thanh theo loại,
 *  lệnh in gift qua trạm in, sổ in của thẻ, thông báo theo nhịp.
 * ═══════════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ (gốc chưa có server/viec/, bảng pos_yeu_cau, lệnh in loại gift, mục menu "Việc"). Xanh ngay = vô giá trị (K3).
 *  Chạy ở GỐC kho POS:   node cong_cu/thu_VIECDUYET1.js   [--may-chu <bản sao server/>] [--src <bản sao client/src/>]  (đột biến viec/VIEC-DUYET-1/dot_bien.py)
 *  Khuôn thu_QUATANG1.js: database.js + libsql thật trên kho TẠM (chỉ thay ketNoiKho — P8); bán gift card thật qua POST /orders.
 *  Mỗi mục [A1]…[A8] ánh xạ mục Nghiệm thu cùng tên của viec/VIEC-DUYET-1/phieu.md (bảng ca ở ke_hoach.md mục 5 + 10.7). [K5] = luồng cũ phải KHÔNG bị chặn.
 * ═══════════════════════════════════════════════════════════════════════════════
 */
process.env.TZ = 'UTC';
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { pathToFileURL } = require('url');

const GOC = path.join(__dirname, '..');
const thamSo = (ten, macDinh) => { const i = process.argv.indexOf(ten); return path.resolve(i > 0 ? process.argv[i + 1] : macDinh); };
const MAY_CHU = thamSo('--may-chu', path.join(GOC, 'server'));
const SRC = thamSo('--src', path.join(GOC, 'client', 'src'));
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_viecduyet1_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const duongKN = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO },
};
const ngauNhien = () => crypto.randomBytes(12).toString('hex');
const KHOA_NV = 'thu_vd1_nv_' + ngauNhien();
process.env.JWT_SECRET = KHOA_NV;
process.env.KH_JWT_SECRET = 'thu_vd1_kh_' + ngauNhien();

let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const muc = (t) => console.log('\n' + t);
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
const imLang = () => { console.log = console.error = console.warn = () => {}; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };
const thuNap = (ten) => { try { return require(path.join(MAY_CHU, ...ten)); } catch { return null; } };   // gốc chưa có file → ca đỏ, bài không sập
const napEsm = async (p) => { try { return await import(pathToFileURL(p).href); } catch { return {}; } };

async function main() {
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const bcrypt = require(path.join(GOC, 'node_modules', 'bcryptjs'));
  const db = require(path.join(MAY_CHU, 'database.js'));
  const { getNow } = require(path.join(MAY_CHU, 'utils', 'helpers.js'));
  await db.initDatabase();
  const PIN = '2468', MK_QL = 'mat-khau-ql-' + ngauNhien().slice(0, 6);
  await db.run("INSERT OR REPLACE INTO pos_pin_chu_quan (id, pin_bam, sai, khoa_den, dat_boi, dat_luc) VALUES (1, ?, 0, NULL, 'thu', '2026-01-01T00:00:00')",
    [bcrypt.hashSync(PIN, 4)]);
  await require('./gia_lap/monThu').dungMonThu(db);

  const R = (f) => path.join(MAY_CHU, 'routes', f);
  const app = express();
  app.use(express.json());
  for (const r of ['orders', 'wallets']) app.use('/api/pos/' + r, require(R(r + '.js')));
  app.use('/api/pos/gift-card', require(R('gift-card.js')));
  app.use('/api/pos/am-thanh', require(R('am-thanh.js')));
  app.use('/api/pos/kho', require(path.join(MAY_CHU, 'kho', 'duong.js')));
  const viecRoute = thuNap(['viec', 'duong.js']);
  if (viecRoute) app.use('/api/pos/viec', viecRoute);
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api`;
  const H = require(path.join(MAY_CHU, 'utils', 'hangDoiIn.js'));
  const T = thuNap(['viec', 'tinh.js']) || {};
  const P = await napEsm(path.join(SRC, 'components', 'phieuGiftCard.js'));
  const M = await napEsm(path.join(SRC, 'pages', 'QuanLy', 'menu.js'));
  noiLai();

  // ── Dữ liệu nền ──────────────────────────────────────────────────────────
  const chu = await db.queryOne("SELECT id, username FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
  const ky = (id) => jwt.sign({ userId: id }, KHOA_NV, { expiresIn: '1h' });
  const nguoi = async (ten, vai, mk = 'x') => Number((await db.run("INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES (?, ?, ?, ?, 1)",
    [ten, mk === 'x' ? 'x' : bcrypt.hashSync(mk, 4), ten, vai])).lastInsertRowid);
  const tkChu = ky(chu.id), tkNv1 = ky(await nguoi('nv1_vd1', 'staff')), tkNv2 = ky(await nguoi('nv2_vd1', 'staff'));
  const idQl = await nguoi('ql_vd1', 'manager', MK_QL), tkQl = ky(idQl);
  const goi = async (method, url, body, tk) => {
    const headers = body !== undefined ? { 'Content-Type': 'application/json' } : {};
    if (tk) headers.Authorization = 'Bearer ' + tk;
    imLang();
    try {
      const r = await fetch(goc + url, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined });
      const tho = await r.text();
      let j = {}; try { j = JSON.parse(tho) || {}; } catch { /* không phải JSON */ }
      return { status: r.status, j, tho };
    } finally { noiLai(); }
  };
  const moTa = (r) => `HTTP ${r.status}${r.j.code ? ' · ' + r.j.code : ''}${r.j.error ? ' · ' + r.j.error : ''}`;
  const la = (r, status, code) => r.status === status && (code === undefined || r.j.code === code);
  const so = async (sql, p = []) => Number((await db.queryOne(sql, p).catch(() => null))?.n ?? -1);
  const chay = async (ten, fn) => { try { await fn(); } catch (e) { noiLai(); k(`${ten}: bài chạy hết mục`, false, e.message); } };
  const traLoi = [];   // mọi phản hồi của /viec/* + /gift-card/khach|don — quét mã ở [A8]
  const goiGhi = async (...a) => { const r = await goi(...a); traLoi.push({ url: a[1], tho: r.tho }); return r; };

  // Mệnh giá + bán thẻ (nv1 bán → nv1 là NGƯỜI BÁN)
  const mg = await goi('POST', '/pos/gift-card/menh-gia', { pin: PIN, thu_tu: 0, ten: 'Gift 100k', khach_tra: 100000, vao_tk: 100000 }, tkChu);
  const MG = mg.j.data?.id;
  let soSdt = 0;
  const khach = async () => {
    const sdt = '09' + String(61000000 + (++soSdt)).padStart(8, '0');
    await db.run('INSERT INTO pos_customers (phone, name, created_at) VALUES (?, ?, ?)', [sdt, 'Khách ' + sdt, getNow()]);
    return sdt;
  };
  const ban = async (sl, sdt, tk = tkNv1) => {
    const r = await goi('POST', '/pos/orders', { customer_name: 'K', items: [], payment_method: 'cash', ...(sdt ? { customer_phone: sdt } : {}),
      gift_card: { menh_gia_id: MG, so_luong: sl }, cash_amount: 100000 * sl }, tk);
    const oid = r.j.order?.id;
    return { oid, the: oid ? await db.query('SELECT * FROM pos_gift_card WHERE order_id = ? ORDER BY id', [oid]) : [], r };
  };
  const K1 = await khach();
  const don1 = await ban(6, K1);
  const [C1, C2, C3, C4, C5, C6] = don1.the;
  const donLe = await ban(1, null);   // khách lẻ
  const CL = donLe.the[0];
  k('nền: bán 6 thẻ cho khách + 1 thẻ khách lẻ (nv1 bán)', don1.the.length === 6 && !!CL, `${moTa(don1.r)} / ${moTa(donLe.r)}`);
  if (!C6 || !CL) { console.log('\n✖ không dựng được dữ liệu nền'); process.exit(2); }
  const inDau = await goi('POST', '/pos/gift-card/in', { ids: [C1.id, C3.id, C4.id, C5.id, C6.id], phone: K1 }, tkNv1);
  k('[K5] nhân viên in LẦN ĐẦU thẻ mình bán (không PIN) vẫn 200', la(inDau, 200) && (inDau.j.data || []).length === 5, moTa(inDau));
  const nhap = await goi('POST', '/pos/gift-card/nhap', { ma: C4.ma, phone: K1 }, tkChu);
  const huy = await goi('POST', `/pos/gift-card/${C5.id}/huy`, { ly_do: 'thử', pin: PIN }, tkChu);
  k('nền: C4 đã nhập, C5 đã huỷ', la(nhap, 200) && la(huy, 200), `${moTa(nhap)} / ${moTa(huy)}`);
  const viTruoc = { vi: await so('SELECT COALESCE(SUM(balance), 0) AS n FROM pos_wallets'), gd: await so('SELECT COUNT(*) AS n FROM pos_balance_transactions') };
  const xin = (id, tk = tkNv1, ly = { ly_do_ma: 'mat_phieu' }) => goiGhi('POST', '/pos/viec/yeu-cau', { gift_id: id, ...ly }, tk);
  const duyet = (id, tk, xac) => goiGhi('POST', `/pos/viec/yeu-cau/${id}/duyet`, xac, tk);
  const tuChoi = (id, tk, lyDo) => goiGhi('POST', `/pos/viec/yeu-cau/${id}/tu-choi`, lyDo === undefined ? {} : { ly_do: lyDo }, tk);
  const lenhGift = (theId) => db.query("SELECT * FROM pos_lenh_in WHERE loai = 'gift' AND to_so = ? ORDER BY id", [theId]).catch(() => []);
  const yc = (id) => db.queryOne('SELECT * FROM pos_yeu_cau WHERE id = ?', [id]).catch(() => null);
  // dựng ca: máy in đã in xong mọi lệnh gift của thẻ (khoá DANG_CHO_IN chặn xin lại khi lệnh còn chờ — soát 1 lỗi 6)
  const inXongHet = (theId) => db.run("UPDATE pos_lenh_in SET trang_thai = 'da_in' WHERE loai = 'gift' AND to_so = ? AND trang_thai IN ('cho', 'dang_in')", [theId]);
  const lanIn = async (theId) => Number((await db.queryOne('SELECT lan_in FROM pos_gift_card WHERE id = ?', [theId])).lan_in);
  const datCaiDat = (caiDat, tk = tkChu, pin = PIN) => goi('PUT', '/pos/viec/cai-dat', { pin, cai_dat: caiDat }, tk);
  const PIN_CHU = { pin: PIN }, MK = { mat_khau: MK_QL };

  // ═══════════════════════════════════════════════════════════════════
  muc('[A3] Xin in lại gift card — một thẻ một yêu cầu, lý do, thẻ đã nhập / huỷ không xin được');
  let Y1 = 0;
  await chay('A3', async () => {
    const r1 = await xin(C1.id);
    Y1 = r1.j.yeu_cau?.id;
    k('A3 nhân viên xin in lại thẻ đã in → 200, trạng thái "cho", 4 ký tự cuối', la(r1, 200) && r1.j.yeu_cau?.trang_thai === 'cho' && r1.j.yeu_cau?.ma_cuoi === C1.ma.slice(-4),
      moTa(r1));
    const r2 = await xin(C1.id, tkNv2);
    k('A3 bấm xin lần 2 (người khác) → cùng yêu cầu, MỘT dòng chờ', la(r2, 200) && r2.j.yeu_cau?.id === Y1
      && (await so("SELECT COUNT(*) AS n FROM pos_yeu_cau WHERE doi_tuong_id = ? AND trang_thai = 'cho'", [C1.id])) === 1, moTa(r2));
    const [d1, d2] = await Promise.all([xin(C3.id), xin(C3.id, tkNv2)]);
    k('A3 hai người xin CÙNG LÚC một thẻ → một dòng chờ', la(d1, 200) && la(d2, 200) && d1.j.yeu_cau?.id === d2.j.yeu_cau?.id
      && (await so('SELECT COUNT(*) AS n FROM pos_yeu_cau WHERE doi_tuong_id = ?', [C3.id])) === 1, `${moTa(d1)} / ${moTa(d2)}`);
    const sai1 = await xin(C6.id, tkNv1, { ly_do_ma: 'bay_ba' }), sai2 = await xin(C6.id, tkNv1, { ly_do_ma: 'khac' }),
      sai3 = await xin(C6.id, tkNv1, { ly_do_ma: 'khac', ly_do: 'x'.repeat(101) });
    k('A3 lý do lạ / "Khác" không ghi / ghi quá 100 ký tự → 400, không dòng nào', la(sai1, 400) && la(sai2, 400) && la(sai3, 400)
      && (await so('SELECT COUNT(*) AS n FROM pos_yeu_cau WHERE doi_tuong_id = ?', [C6.id])) === 0, `${moTa(sai1)} / ${moTa(sai2)} / ${moTa(sai3)}`);
    const daNhap = await xin(C4.id), daHuy = await xin(C5.id), khongCo = await xin(999999);
    k('A3 thẻ đã nhập / đã huỷ → 409 GIFT_KHONG_IN_DUOC; thẻ không có → 404', la(daNhap, 409, 'GIFT_KHONG_IN_DUOC') && la(daHuy, 409, 'GIFT_KHONG_IN_DUOC')
      && la(khongCo, 404, 'GIFT_KHONG_CO'), `${moTa(daNhap)} / ${moTa(daHuy)} / ${moTa(khongCo)}`);
    const tuIn = await xin(C2.id, tkNv1);
    k('A3 thẻ mình bán chưa in lần nào → 409 TU_IN_DUOC (tự bấm In phiếu như cũ)', la(tuIn, 409, 'TU_IN_DUOC'), moTa(tuIn));
    const khongToken = await goi('POST', '/pos/viec/yeu-cau', { gift_id: C1.id, ly_do_ma: 'mat_phieu' });
    k('A8 xin không đăng nhập → 401', khongToken.status === 401, moTa(khongToken));
    const tc0 = await tuChoi(Y1, tkQl);
    k('A3 từ chối không lý do → 400, yêu cầu vẫn chờ', la(tc0, 400) && (await yc(Y1))?.trang_thai === 'cho', moTa(tc0));
  });

  // ═══════════════════════════════════════════════════════════════════
  muc('[A2] Hộp Cần duyệt — gom yêu cầu gift + phiếu kho chờ duyệt');
  let PK = 0, PK_QL = 0;
  await chay('A2', async () => {
    const tao = (so, ai) => db.run("INSERT INTO kho_phieu (loai, so_phieu, trang_thai, nguoi_tao, tao_luc) VALUES ('PS', ?, 'cho_duyet', ?, ?)", [so, ai, getNow()]);
    PK = Number((await tao('PS-VD1-1', 'nv1_vd1')).lastInsertRowid);
    PK_QL = Number((await tao('PS-VD1-2', 'ql_vd1')).lastInsertRowid);
    const nv = await goiGhi('GET', '/pos/viec/hop', undefined, tkNv1);
    k('A2 nhân viên mở hộp → 403', nv.status === 403, moTa(nv));
    const h = await goiGhi('GET', '/pos/viec/hop', undefined, tkQl);
    const the = (h.j.cho || []).find((x) => x.id === Y1);
    k('A2 hộp của quản lý: thẻ gift có loại · ai xin · lúc · lý do · chờ bao lâu · 4 ký tự cuối', la(h, 200) && the?.loai === 'in_gift' && the.nguoi_xin === 'nv1_vd1'
      && !!the.xin_luc && the.ly_do === 'Khách yêu cầu in lại (mất phiếu)' && Number.isInteger(the.cho_phut) && the.ma_cuoi === C1.ma.slice(-4), JSON.stringify(the || h.j));
    const pk = (h.j.phieu_kho || []).map((p) => p.id);
    k('A2 hộp có phiếu kho chờ duyệt (đọc từ kho_phieu, không chép)', pk.includes(PK) && pk.includes(PK_QL), JSON.stringify(h.j.phieu_kho));
    k('A2 (soát 1) thẻ phiếu kho cũng có "chờ bao lâu" (cho_phut)', (h.j.phieu_kho || []).length > 0 && h.j.phieu_kho.every((p) => Number.isInteger(p.cho_phut)),
      JSON.stringify(h.j.phieu_kho));
  });

  // ═══════════════════════════════════════════════════════════════════
  muc('[A4] Ai duyệt — quyền theo cài đặt của loại, PIN / mật khẩu, người xin không tự duyệt, ai bấm trước thắng');
  await chay('A4', async () => {
    const nvD = await duyet(Y1, tkNv2, PIN_CHU);
    k('A4 nhân viên duyệt → 403', nvD.status === 403, moTa(nvD));
    const saiMk = await duyet(Y1, tkQl, { mat_khau: 'sai' });
    k('A4 quản lý gõ sai mật khẩu → 400 MAT_KHAU_SAI, yêu cầu vẫn chờ', la(saiMk, 400, 'MAT_KHAU_SAI') && (await yc(Y1))?.trang_thai === 'cho', moTa(saiMk));
    const qlCd = await datCaiDat({ in_gift: { ai_duyet: 'ql' } }, tkQl), saiPin = await datCaiDat({ in_gift: { ai_duyet: 'chu' } }, tkChu, '0000');
    k('A4 Cài đặt việc: quản lý sửa → 403; chủ quán sai PIN → 400', qlCd.status === 403 && la(saiPin, 400, 'PIN_CHU_QUAN_SAI'), `${moTa(qlCd)} / ${moTa(saiPin)}`);
    const chuCd = await datCaiDat({ in_gift: { ai_duyet: 'chu' } });
    const doc = await goi('GET', '/pos/viec/cai-dat', undefined, tkQl);
    k('A4 chủ quán + PIN đổi "Chỉ chủ quán" → 200, đọc lại đúng', la(chuCd, 200) && doc.j.cai_dat?.in_gift?.ai_duyet === 'chu', `${moTa(chuCd)} · ${JSON.stringify(doc.j)}`);
    const tt = await goiGhi('GET', '/pos/viec/tom-tat', undefined, tkQl), ttChu = await goiGhi('GET', '/pos/viec/tom-tat', undefined, tkChu);
    k('A7 loại "Chỉ chủ quán": số chờ của quản lý không có yêu cầu đó, của chủ quán có', la(tt, 200) && !(tt.j.cho_ids || []).includes(Y1)
      && (ttChu.j.cho_ids || []).includes(Y1), `${JSON.stringify(tt.j)} / ${JSON.stringify(ttChu.j)}`);
    const qlChan = await duyet(Y1, tkQl, MK);
    k('A4 quản lý duyệt loại "Chỉ chủ quán" → 403 CAN_CHU_QUAN (gọi thẳng route)', la(qlChan, 403, 'CAN_CHU_QUAN'), moTa(qlChan));
    await datCaiDat({ in_gift: { ai_duyet: 'ql' } });
    const ttQl = await goiGhi('GET', '/pos/viec/tom-tat', undefined, tkQl);
    k('A7 trả "Quản lý hoặc chủ quán": số chờ của quản lý có yêu cầu', (ttQl.j.cho_ids || []).includes(Y1) && Number(ttQl.j.so) >= 1, JSON.stringify(ttQl.j));
    const truoc = await lanIn(C1.id);
    const ok = await duyet(Y1, tkQl, MK);
    const ds = await lenhGift(C1.id);
    k('A4 quản lý duyệt (mật khẩu đúng) → 200; lần in +1; ĐÚNG một lệnh in gift, lần = lần in', la(ok, 200) && (await lanIn(C1.id)) === truoc + 1
      && ds.length === 1 && Number(ds[0].lan) === truoc + 1 && ds[0].nguon === 'quay', `${moTa(ok)} · ${JSON.stringify(ds)}`);
    k('A8 phản hồi duyệt KHÔNG chứa mã đầy đủ / 8 ký tự đầu', !ok.tho.includes(C1.ma) && !ok.tho.includes(C1.ma.slice(0, 8)), ok.tho.slice(0, 200));
    const lai = await duyet(Y1, tkChu, PIN_CHU);
    k('A4 bấm duyệt lần nữa → 409 DA_XU_LY, lời có tên người đã duyệt', la(lai, 409, 'DA_XU_LY') && String(lai.j.error).includes('ql_vd1'), moTa(lai));
    // tự duyệt
    const rQl = await xin(C6.id, tkQl, { ly_do_ma: 'may_in_loi' });
    const tuD = await duyet(rQl.j.yeu_cau?.id, tkQl, MK);
    k('A4 người xin tự duyệt yêu cầu của mình → 403 TU_DUYET', la(tuD, 403, 'TU_DUYET'), moTa(tuD));
    // hai người cùng duyệt
    const truoc6 = await lanIn(C6.id);
    const [a, b] = await Promise.all([duyet(rQl.j.yeu_cau?.id, tkChu, PIN_CHU), duyet(rQl.j.yeu_cau?.id, tkChu, PIN_CHU)]);
    const st = [a.status, b.status].sort();
    k('A4 hai lượt duyệt CÙNG LÚC → một 200 + một 409; lần in +1 đúng một lần; MỘT lệnh in', st[0] === 200 && st[1] === 409
      && (await lanIn(C6.id)) === truoc6 + 1 && (await lenhGift(C6.id)).length === 1, `${moTa(a)} / ${moTa(b)}`);
    // duyệt đua từ chối
    const rC3 = (await db.queryOne("SELECT id FROM pos_yeu_cau WHERE doi_tuong_id = ? AND trang_thai = 'cho'", [C3.id]))?.id;
    const [x, y] = await Promise.all([duyet(rC3, tkQl, MK), tuChoi(rC3, tkChu, 'không cần')]);
    k('A4 duyệt đua từ chối → một thắng (một 200, một 409)', [x.status, y.status].sort().join() === '200,409', `${moTa(x)} / ${moTa(y)}`);
    // ℹ để biết
    const db1 = await goiGhi('GET', '/pos/viec/tom-tat', undefined, tkChu);
    k('A4 quản lý duyệt + "để biết" bật (mặc định) → chủ quán có thẻ ℹ', (db1.j.de_biet || []).some((d) => d.id === Y1 && d.nguoi_xu_ly === 'ql_vd1'), JSON.stringify(db1.j));
    await datCaiDat({ in_gift: { de_biet: 0 } });
    const db2 = await goiGhi('GET', '/pos/viec/tom-tat', undefined, tkChu);
    k('A4 tắt "để biết" → không thẻ ℹ', la(db2, 200) && !(db2.j.de_biet || []).length, JSON.stringify(db2.j));
    await datCaiDat({ in_gift: { de_biet: 1 } });
    const sai = await datCaiDat({ in_gift: { ai_duyet: 'nv' } }), saiPhut = await datCaiDat({ in_gift: { het_han_phut: 0 } });
    k('A4 cài đặt giá trị lạ (ai duyệt "nv" / 0 phút) → 400', la(sai, 400) && la(saiPhut, 400), `${moTa(sai)} / ${moTa(saiPhut)}`);
    // phiếu kho
    await datCaiDat({ phieu_kho: { ai_duyet: 'chu' } });
    const khoChan = await goi('POST', `/pos/kho/phieu/${PK}/duyet`, {}, tkQl), khoChanTc = await goi('POST', `/pos/kho/phieu/${PK}/tu-choi`, { ly_do: 'x' }, tkQl);
    k('A4 phiếu kho "Chỉ chủ quán": quản lý gọi thẳng route Kho duyệt / từ chối → 403 CAN_CHU_QUAN', la(khoChan, 403, 'CAN_CHU_QUAN') && la(khoChanTc, 403, 'CAN_CHU_QUAN'),
      `${moTa(khoChan)} / ${moTa(khoChanTc)}`);
    await datCaiDat({ phieu_kho: { ai_duyet: 'ql' } });
    const khoTu = await goi('POST', `/pos/kho/phieu/${PK_QL}/duyet`, {}, tkQl);
    k('A4 người tạo phiếu duyệt phiếu của mình → 403 TU_DUYET (luật kho cũ)', la(khoTu, 403, 'TU_DUYET'), moTa(khoTu));
    const khoOk = await goi('POST', `/pos/kho/phieu/${PK}/duyet`, {}, tkQl);
    k('[K5] mặc định: quản lý duyệt phiếu kho như hôm nay → 200', la(khoOk, 200), moTa(khoOk));
    const am = await goi('GET', '/pos/am-thanh', undefined, tkNv1);
    const viec = Object.fromEntries((am.j.data?.viec || []).map((v) => [v.ma, v]));
    k('A4 âm thanh: thêm việc duyet_gift (mặc định Chuông) + duyet_kho + viec_moi; Đơn App giữ khoá don_app_chuong_*', viec.duyet_gift?.tieng === 'chuong' && !!viec.duyet_kho && !!viec.viec_moi
      && viec.don_app?.khoa_bat === 'don_app_chuong_bat', JSON.stringify(Object.keys(viec)));
  });

  // ═══════════════════════════════════════════════════════════════════
  muc('[A-CQ] Phiếu kho của QUẢN LÝ lúc tạo — "Chỉ chủ quán" thì chờ chủ quán duyệt (PS + DH); "Quản lý hoặc chủ quán" giữ như hôm nay; cùng vị từ với hộp');
  await chay('A-CQ', async () => {
    const nl = Number((await db.run(`INSERT INTO kho_nguyen_lieu (ten, ten_chuan, nhom_id, don_vi_luu, don_vi_hien, he_so_doi, gia_nhap, kiem_hang_ngay, dang_dung, tao_luc)
      VALUES ('NL acq', 'nl acq', NULL, 'g', 'g', 1, 1000, 1, 1, '2026-12-01T00:00:00')`)).lastInsertRowid);
    const tao = async (duong, than, tk) => {   // → { r, p: dòng kho_phieu vừa tạo } (tìm theo ma_gui — không đoán dạng thân trả về)
      const ma = 'acq-' + ngauNhien();
      const r = await goi('POST', `/pos/kho/${duong}`, { ...than, ma_gui: ma }, tk);
      return { r, p: await db.queryOne('SELECT id, loai, trang_thai, nguoi_tao FROM kho_phieu WHERE ma_gui = ?', [ma]).catch(() => null) };
    };
    const PS = { su_co: 'hong', muc: [{ nguyen_lieu_id: nl, luong: 1 }] };
    const DH_TRONG = { nguyen_lieu: [{ nguyen_lieu_id: nl, luong: 1 }], mon: [] };        // 1 × 1.000 đ — trong hạn mức đặt hàng mặc định 500.000
    const DH_VUOT = { nguyen_lieu: [{ nguyen_lieu_id: nl, luong: 600 }], mon: [] };      // 600 × 1.000 = 600.000 đ — vượt hạn mức
    const tt = (x) => x.p?.trang_thai;
    const hop = (tk) => goi('GET', '/pos/viec/hop', undefined, tk);

    await datCaiDat({ phieu_kho: { ai_duyet: 'chu' } });
    const psQl = await tao('phieu-phat-sinh', PS, tkQl), dhQl = await tao('phieu-dat', DH_TRONG, tkQl);
    k('A-CQ "Chỉ chủ quán": quản lý tạo phiếu PHÁT SINH → 200, phiếu CHỜ DUYỆT (không tự duyệt)', la(psQl.r, 200) && tt(psQl) === 'cho_duyet', `${moTa(psQl.r)} · ${tt(psQl)}`);
    k('A-CQ "Chỉ chủ quán": quản lý tạo phiếu ĐẶT HÀNG trong hạn mức → 200, phiếu CHỜ DUYỆT', la(dhQl.r, 200) && tt(dhQl) === 'cho_duyet', `${moTa(dhQl.r)} · ${tt(dhQl)}`);
    const hChu = await hop(tkChu), hQl = await hop(tkQl);
    const theChu = (hChu.j.phieu_kho || []).find((x) => x.id === psQl.p?.id), theQl = (hQl.j.phieu_kho || []).find((x) => x.id === psQl.p?.id);
    k('A-CQ phiếu của quản lý nằm ở hộp Cần duyệt: chủ quán bấm Duyệt được, chính quản lý KHÔNG (cùng vị từ duocDuyet với lúc tạo)', theChu?.duoc_duyet === true && theQl?.duoc_duyet === false,
      JSON.stringify({ chu: theChu, ql: theQl }));
    const psNv = await tao('phieu-phat-sinh', PS, tkNv1);
    k('[K5] "Chỉ chủ quán": nhân viên tạo phiếu phát sinh vẫn CHỜ DUYỆT như cũ', la(psNv.r, 200) && tt(psNv) === 'cho_duyet', `${moTa(psNv.r)} · ${tt(psNv)}`);
    const psChu = await tao('phieu-phat-sinh', PS, tkChu), dhChu = await tao('phieu-dat', DH_VUOT, tkChu);
    k('[K5] "Chỉ chủ quán": chủ quán tạo phiếu PS và phiếu ĐH (cả vượt hạn mức) → TỰ DUYỆT', la(psChu.r, 200) && tt(psChu) === 'da_duyet' && la(dhChu.r, 200) && tt(dhChu) === 'da_duyet',
      `${moTa(psChu.r)} · ${tt(psChu)} / ${moTa(dhChu.r)} · ${tt(dhChu)}`);
    // route SỬA phiếu cũng gọi nguoiCua (K4): chủ quán sửa phiếu PS đã duyệt lúc "Chỉ chủ quán" → 200, phiếu mới do CHÍNH chủ quán đứng tên, đã duyệt
    const suaChu = await goi('POST', `/pos/kho/phieu/${psChu.p?.id}/sua`, { ly_do: 'acq sua', su_co: 'hong', muc: [{ nguyen_lieu_id: nl, luong: 2 }] }, tkChu);
    const phieuMoi = await db.queryOne('SELECT trang_thai, nguoi_tao FROM kho_phieu WHERE loai = ? AND id > ? ORDER BY id DESC LIMIT 1', ['PS', psChu.p?.id]).catch(() => null);
    k('[K5] "Chỉ chủ quán": chủ quán SỬA phiếu phát sinh → 200, phiếu mới đã duyệt và đứng tên chủ quán (route sửa cũng đi qua nguoiCua)',
      la(suaChu, 200) && phieuMoi?.trang_thai === 'da_duyet' && phieuMoi?.nguoi_tao === psChu.p?.nguoi_tao, `${moTa(suaChu)} · ${JSON.stringify(phieuMoi)} · ${psChu.p?.nguoi_tao}`);
    // luồng hợp lệ cũ: nhân viên được cấp "Xuất kho không cần duyệt" ở "Ai được làm gì" (KHO-SUA-LOAT-1 B2) vẫn tự duyệt — Cài đặt việc chỉ đổi QUẢN LÝ
    await db.run("INSERT OR REPLACE INTO pos_permissions (role, permission, allowed, created_at) VALUES ('staff', 'kho_xuat_khong_duyet', 1, ?)", [getNow()]);
    const psNvQuyen = await tao('phieu-phat-sinh', PS, tkNv1);
    await db.run("DELETE FROM pos_permissions WHERE role = 'staff' AND permission = 'kho_xuat_khong_duyet'");
    k('[K5] "Chỉ chủ quán": nhân viên CÓ quyền "Xuất kho không cần duyệt" tạo phiếu PS → vẫn TỰ DUYỆT (quyền theo "Ai được làm gì" không bị chặn oan)', la(psNvQuyen.r, 200) && tt(psNvQuyen) === 'da_duyet',
      `${moTa(psNvQuyen.r)} · ${tt(psNvQuyen)}`);
    const chuDuyet = await goi('POST', `/pos/kho/phieu/${dhQl.p?.id}/duyet`, {}, tkChu);
    k('[K5] "Chỉ chủ quán": chủ quán duyệt phiếu ĐH của quản lý → 200, phiếu thành đã duyệt', la(chuDuyet, 200) && (await db.queryOne('SELECT trang_thai FROM kho_phieu WHERE id = ?', [dhQl.p?.id]))?.trang_thai === 'da_duyet', moTa(chuDuyet));

    await datCaiDat({ phieu_kho: { ai_duyet: 'ql' } });
    const psQl2 = await tao('phieu-phat-sinh', PS, tkQl), dhQl2 = await tao('phieu-dat', DH_TRONG, tkQl), dhVuot = await tao('phieu-dat', DH_VUOT, tkQl);
    k('[K5] "Quản lý hoặc chủ quán": quản lý tạo phiếu PS → TỰ DUYỆT như hôm nay', la(psQl2.r, 200) && tt(psQl2) === 'da_duyet', `${moTa(psQl2.r)} · ${tt(psQl2)}`);
    k('[K5] "Quản lý hoặc chủ quán": quản lý tạo phiếu ĐH trong hạn mức → TỰ DUYỆT', la(dhQl2.r, 200) && tt(dhQl2) === 'da_duyet', `${moTa(dhQl2.r)} · ${tt(dhQl2)}`);
    k('[K5] "Quản lý hoặc chủ quán": quản lý tạo phiếu ĐH VƯỢT hạn mức → vẫn chờ chủ quán (luật hạn mức cũ giữ)', la(dhVuot.r, 200) && tt(dhVuot) === 'cho_duyet', `${moTa(dhVuot.r)} · ${tt(dhVuot)}`);

    await db.run("DELETE FROM pos_viec_cai_dat WHERE loai = 'phieu_kho'");
    const psMacDinh = await tao('phieu-phat-sinh', PS, tkQl), dhMacDinh = await tao('phieu-dat', DH_TRONG, tkQl);
    k('[K5] MẶC ĐỊNH (chưa cài đặt gì cho phiếu kho): quản lý tạo PS / ĐH trong hạn mức → TỰ DUYỆT như hôm nay', tt(psMacDinh) === 'da_duyet' && tt(dhMacDinh) === 'da_duyet',
      `${tt(psMacDinh)} / ${tt(dhMacDinh)}`);
    await datCaiDat({ phieu_kho: { ai_duyet: 'ql' } });
  });

  // ═══════════════════════════════════════════════════════════════════
  muc('[A3·in] Lệnh in gift qua trạm — mã đầy đủ CHỈ ở lệnh của trạm, "IN LẠI · LẦN n", không In lại / in tay / gửi từ quầy');
  await chay('A3in', async () => {
    const kh = await goiGhi('GET', `/pos/gift-card/khach/${K1}`, undefined, tkNv1);
    const t1 = (kh.j.data || []).find((t) => t.id === C1.id);
    const dn = await goiGhi('GET', `/pos/gift-card/don/${don1.oid}`, undefined, tkNv1);
    const t1d = (dn.j.data || []).find((t) => t.id === C1.id);
    k('A3 trạm chưa in: thẻ báo "Đã duyệt · chờ máy in" ở hồ sơ khách và ở đơn', t1?.yeu_cau?.trang_thai === 'duyet' && t1.yeu_cau.lenh === 'cho'
      && t1d?.yeu_cau?.lenh === 'cho', JSON.stringify(t1?.yeu_cau) + ' / ' + JSON.stringify(t1d?.yeu_cau));
    // soát 1 — lỗi 6: thẻ còn lệnh in đã duyệt đang chờ máy → máy chủ KHÔNG nhận yêu cầu mới (khoá theo thẻ, không dựa vào ẩn nút)
    const soLenhC1 = (await lenhGift(C1.id)).length;
    const xinTrung = await xin(C1.id, tkNv2);
    k('A3 (soát 1) thẻ đang có lệnh in chờ máy → xin lại 409 DANG_CHO_IN, không thêm yêu cầu', la(xinTrung, 409, 'DANG_CHO_IN')
      && !(await db.queryOne("SELECT 1 AS c FROM pos_yeu_cau WHERE doi_tuong_id = ? AND trang_thai = 'cho'", [C1.id])) && (await lenhGift(C1.id)).length === soLenhC1, moTa(xinTrung));
    const hopCho = await goiGhi('GET', '/pos/viec/hop', undefined, tkQl);
    const xuLyC1 = (hopCho.j.da_xu_ly || []).find((y) => y.doi_tuong_id === C1.id && y.trang_thai === 'duyet');
    k('A3 (soát 1) "Đã xử lý hôm nay" báo trạng thái lệnh in của lượt duyệt: chờ máy in', xuLyC1?.lenh === 'cho', JSON.stringify(xuLyC1));
    const ds = await H.danhSach(), tom = await H.tomTat();
    k('A3 màn Trạm in / thanh báo không liệt kê lệnh gift (không nút In lại · In bằng máy này cho tờ mang mã)', !ds.some((l) => l.loai === 'gift')
      && tom.so_cho === 0, JSON.stringify(tom));
    const g1 = (await lenhGift(C1.id))[0];
    const nhan = await H.tramNhan({ bill: 'san_sang', tem: 'san_sang', pc: 'san_sang' });
    const L = nhan.lenh;
    k('A3 trạm nhận lệnh gift (máy bill), du_lieu có mã ĐẦY ĐỦ + lần in ≥ 2', L?.loai === 'gift' && L.may === 'bill' && L.id === Number(g1?.id)
      && L.du_lieu?.gift?.ma_the === `${C1.ma.slice(0, 4)}-${C1.ma.slice(4, 8)}-${C1.ma.slice(8)}` && Number(L.lan) >= 2, JSON.stringify(L).slice(0, 200));
    const to = P.toGiftCard ? P.toGiftCard(L.du_lieu.gift, 'Q') : '';
    k('A3 tờ vẽ từ du_lieu lệnh trạm (máy chủ chốt lan_in = lan của lệnh) có "IN LẠI · LẦN n"', Number(L.du_lieu.gift.lan_in) === Number(L.lan)
      && to.includes(`IN LẠI · LẦN ${L?.lan}`), to.slice(0, 80));
    const ve = fs.readFileSync(path.join(SRC, 'pages', 'TramIn', 'VeTrang.jsx'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/[^\n]*/g, '$1');
    k('A3 trang vẽ của trạm có nhánh gift dùng mẫu toGiftCard (không vẽ tờ mới)', /lenh\.loai === 'gift'/.test(ve) && /toGiftCard\(/.test(ve) && /from '\.\.\/\.\.\/components\/phieuGiftCard'/.test(ve)
      && !/lenh\.lan\b/.test(ve));
    await H.tramXong(L.id, true);
    const il = await H.inLaiLenh(L.id, 'ql_vd1');
    k('A3 In lại lệnh gift ở màn Trạm in → 409 CAN_XIN_LAI (mỗi tờ mang mã = một lần duyệt)', il.loi?.[0] === 409 && il.loi[1] === 'CAN_XIN_LAI', JSON.stringify(il));
    const g6 = (await lenhGift(C6.id))[0];
    const tay = await H.inTay(don1.oid, [Number(g6.id)], 'nv1_vd1');
    k('A3 "In bằng máy này" gửi id lệnh gift → không đánh dấu được (0)', tay === 0 && (await db.queryOne('SELECT trang_thai FROM pos_lenh_in WHERE id = ?', [g6.id])).trang_thai === 'cho', String(tay));
    const quay = await H.quayGuiIn(don1.oid, { loai: ['gift'] }, 'nv1_vd1');
    k('A3 quầy gửi in loại gift bằng đường in đơn → 400', quay.loi?.[0] === 400, JSON.stringify(quay));
    // Xin in thẻ người khác bán (chưa in lần nào) → lần 1, không "IN LẠI"
    const r2 = await xin(C2.id, tkNv2, { ly_do_ma: 'khac', ly_do: 'khách mua hộ' });
    const d2 = await duyet(r2.j.yeu_cau?.id, tkQl, MK);
    const l2 = (await lenhGift(C2.id))[0];
    while ((await H.tramNhan({ bill: 'san_sang' })).lenh) { /* lấy hết lệnh chờ */ }
    // soát 1 — lỗi 4 + 3: lệnh gift báo LỖI → hộp người duyệt thấy; xin lại được (K5); yêu cầu sau bị từ chối → thẻ thôi báo "máy in lỗi"
    await H.tramXong(Number(l2?.id), false, 'HET_GIAY');
    const hopLoi = await goiGhi('GET', '/pos/viec/hop', undefined, tkQl);
    const xuLyC2 = (hopLoi.j.da_xu_ly || []).find((y) => y.id === r2.j.yeu_cau?.id);
    const thC2 = async () => ((await goiGhi('GET', `/pos/gift-card/khach/${K1}`, undefined, tkNv1)).j.data || []).find((t) => t.id === C2.id);
    const truocLai = await thC2();
    k('A3 (soát 1) lệnh gift báo lỗi → "Đã xử lý hôm nay" và thẻ báo máy in lỗi', xuLyC2?.lenh === 'loi' && truocLai?.yeu_cau?.lenh === 'loi', JSON.stringify(xuLyC2) + ' / ' + JSON.stringify(truocLai?.yeu_cau));
    // soát 2: lệnh lỗi của lượt duyệt HÔM TRƯỚC vẫn ở hộp tới khi có người xử lý (không lọc theo ngày)
    await db.run('UPDATE pos_yeu_cau SET xu_ly_luc = ? WHERE id = ?', [new Date(Date.parse(getNow() + 'Z') - 86400000).toISOString().slice(0, 19), r2.j.yeu_cau?.id]);
    const hopHqua = await goiGhi('GET', '/pos/viec/hop', undefined, tkQl);
    k('A3 (soát 2) lệnh gift lỗi của lượt duyệt hôm qua vẫn hiện ở hộp', (hopHqua.j.da_xu_ly || []).some((y) => y.id === r2.j.yeu_cau?.id && y.lenh === 'loi'),
      JSON.stringify((hopHqua.j.da_xu_ly || []).map((y) => [y.id, y.lenh])));
    // soát 3: thẻ không còn in được (huỷ / nhập / hết hạn) → không ai xử lý được lệnh lỗi đó → thôi hiện (không thành dòng đỏ vĩnh viễn)
    await db.run('UPDATE pos_gift_card SET huy_luc = ? WHERE id = ?', [getNow(), C2.id]);
    const hopHuy = await goiGhi('GET', '/pos/viec/hop', undefined, tkQl);
    await db.run('UPDATE pos_gift_card SET huy_luc = NULL WHERE id = ?', [C2.id]);
    k('A3 (soát 3) thẻ đã huỷ → lệnh lỗi hôm qua của nó thôi hiện ở hộp', la(hopHuy, 200) && !(hopHuy.j.da_xu_ly || []).some((y) => y.id === r2.j.yeu_cau?.id),
      JSON.stringify((hopHuy.j.da_xu_ly || []).map((y) => [y.id, y.lenh])));
    const xinLai = await xin(C2.id, tkNv2, { ly_do_ma: 'may_in_loi' });
    k('[K5] (soát 1) lệnh lỗi → xin lại (Máy in lỗi) vẫn 200', la(xinLai, 200) && xinLai.j.yeu_cau?.trang_thai === 'cho', moTa(xinLai));
    await tuChoi(xinLai.j.yeu_cau?.id, tkQl, 'đã in tay');
    const sauTc = await thC2();
    k('A3 (soát 1) yêu cầu MỚI NHẤT bị từ chối → thẻ không còn báo "máy in lỗi" của lượt cũ', sauTc && sauTc.yeu_cau === null, JSON.stringify(sauTc?.yeu_cau));
    k('A3 "Xin in" thẻ người khác bán (chưa in) → lệnh lần 1, tờ không có "IN LẠI"', la(d2, 200) && Number(l2?.lan) === 1
      && !(P.toGiftCard ? P.toGiftCard({ ma_the: 'X', vao_tk: 1, het_han_nhap: '', link_qr: 'x', lan_in: Number(l2?.lan) }, 'Q') : 'IN LẠI').includes('IN LẠI'), moTa(d2));
    // thẻ bị nhập trong lúc yêu cầu chờ
    await inXongHet(C3.id);
    const r3 = await xin(C3.id, tkNv2);
    await goi('POST', '/pos/gift-card/nhap', { ma: C3.ma, phone: K1 }, tkChu);
    const truoc3 = await lanIn(C3.id), lenh3 = (await lenhGift(C3.id)).length;
    const d3 = await duyet(r3.j.yeu_cau?.id, tkQl, MK);
    k('A3 thẻ bị nhập lúc yêu cầu đang chờ → duyệt 409, rollback: yêu cầu vẫn chờ, lần in / lệnh in không đổi', la(d3, 409, 'GIFT_KHONG_IN_DUOC')
      && (await yc(r3.j.yeu_cau?.id))?.trang_thai === 'cho' && (await lanIn(C3.id)) === truoc3 && (await lenhGift(C3.id)).length === lenh3, moTa(d3));
    await tuChoi(r3.j.yeu_cau?.id, tkQl, 'thẻ đã nhập');
  });

  // ═══════════════════════════════════════════════════════════════════
  muc('[A3·hạn] Hết hạn sau N phút (Cài đặt việc), đúng mốc = hết');
  await chay('A3han', async () => {
    const r = await xin(C1.id);
    const y = await yc(r.j.yeu_cau?.id);
    const phut = y ? (Date.parse(y.het_han + 'Z') - Date.parse(y.xin_luc + 'Z')) / 60000 : -1;
    k('A3 mặc định hết hạn = xin_luc + 30 phút', phut === 30, JSON.stringify(y));
    const lui = (giay) => new Date(Date.parse(getNow() + 'Z') + giay * 1000).toISOString().slice(0, 19);
    k('A3 mốc: còn 1 giây (29:59) → còn hạn; đúng mốc (30:00) / quá 1 giây (30:01) → hết', !!T.conHan && T.conHan('2026-12-06T10:30:00', '2026-12-06T10:29:59')
      && !T.conHan('2026-12-06T10:30:00', '2026-12-06T10:30:00') && !T.conHan('2026-12-06T10:30:00', '2026-12-06T10:30:01'));
    await db.run('UPDATE pos_yeu_cau SET het_han = ? WHERE id = ?', [lui(-1), r.j.yeu_cau?.id]);
    const d = await duyet(r.j.yeu_cau?.id, tkQl, MK);
    const h = await goiGhi('GET', '/pos/viec/hop', undefined, tkQl);
    k('A3 quá hạn → duyệt 409 YEU_CAU_HET_HAN; hộp chuyển nó sang "đã xử lý" là hết hạn', la(d, 409, 'YEU_CAU_HET_HAN')
      && (h.j.da_xu_ly || []).some((x) => x.id === r.j.yeu_cau?.id && x.trang_thai === 'het_han') && !(h.j.cho || []).some((x) => x.id === r.j.yeu_cau?.id), moTa(d));
    const moi = await xin(C1.id);
    k('A3 hết hạn rồi xin lại được (yêu cầu mới)', la(moi, 200) && moi.j.yeu_cau?.id !== r.j.yeu_cau?.id, moTa(moi));
    await db.run('UPDATE pos_yeu_cau SET het_han = ? WHERE id = ?', [lui(60), moi.j.yeu_cau?.id]);
    const d2 = await duyet(moi.j.yeu_cau?.id, tkQl, MK);
    k('A3 còn hạn → duyệt 200', la(d2, 200), moTa(d2));
    await datCaiDat({ in_gift: { het_han_phut: 10 } });
    await inXongHet(C1.id);
    const r10 = await xin(C1.id);
    const y10 = await yc(r10.j.yeu_cau?.id);
    k('A3 số phút ở Cài đặt việc: đổi 10 → yêu cầu mới hết hạn sau 10 phút', y10 && (Date.parse(y10.het_han + 'Z') - Date.parse(y10.xin_luc + 'Z')) / 60000 === 10, JSON.stringify(y10));
    await tuChoi(r10.j.yeu_cau?.id, tkQl, 'thử xong');
    await datCaiDat({ in_gift: { het_han_phut: 30 } });
  });

  // ═══════════════════════════════════════════════════════════════════
  muc('[A5] Sổ in của thẻ — duyệt / từ chối / hết hạn; khách lẻ ở Đối soát; KHÔNG đụng ví');
  await chay('A5', async () => {
    const s = await goiGhi('GET', `/pos/viec/so-in?gift_id=${C1.id}`, undefined, tkQl);
    const dong = s.j.data || [];
    const d = dong.find((x) => x.trang_thai === 'duyet'), tc = dong.find((x) => x.trang_thai === 'tu_choi'), hh = dong.find((x) => x.trang_thai === 'het_han');
    k('A5 sổ in: dòng duyệt có ••••4 · lần n · lý do · người xin · người duyệt; dòng từ chối / hết hạn không có lần in', la(s, 200) && d?.ma_cuoi === C1.ma.slice(-4)
      && Number(d.lan_in) >= 2 && d.ly_do === 'Khách yêu cầu in lại (mất phiếu)' && d.nguoi_xin === 'nv1_vd1' && d.nguoi_xu_ly === 'ql_vd1'
      && tc && tc.lan_in == null && hh && hh.lan_in == null, JSON.stringify(dong).slice(0, 300));
    const kh = await goiGhi('GET', `/pos/gift-card/khach/${K1}`, undefined, tkNv1);
    const t1 = (kh.j.data || []).find((t) => t.id === C1.id);
    k('A5 hồ sơ khách: thẻ mang các dòng sổ in (Q5-A)', (t1?.so_in || []).length === dong.length && dong.length >= 3, JSON.stringify(t1?.so_in).slice(0, 200));
    const inThang = await goi('POST', '/pos/gift-card/in', { ids: [C1.id], phone: K1, pin: PIN }, tkChu);
    const s2 = await goiGhi('GET', `/pos/viec/so-in?gift_id=${C1.id}`, undefined, tkQl);
    k('[K5] chủ quán đứng ở quầy in thẳng "In lại (PIN)" vẫn 200; Q6: ghi thêm MỘT dòng sổ in "chủ quán in thẳng"', la(inThang, 200)
      && (s2.j.data || []).length === dong.length + 1 && (s2.j.data || []).some((x) => x.ly_do_ma === 'chu_in_thang' && x.nguoi_xu_ly === chu.username), moTa(inThang));
    // soát 2 (K4 + K5): chủ quán in thẳng khi lượt đã duyệt còn lệnh CHỜ máy → lệnh đó bỏ (trạm không in tờ thứ hai mang mã), thẻ xin lại được
    const rCho = await xin(C1.id, tkNv2);
    const dCho = await duyet(rCho.j.yeu_cau?.id, tkQl, MK);
    const lCho = (await lenhGift(C1.id)).pop();
    // soát 3 — mỗi vế của câu bỏ lệnh một ca: lệnh LỖI cũ của C1 cũng bỏ; lệnh gift chờ của thẻ KHÁC (C4) và lệnh tem chờ trùng số to_so giữ nguyên
    const lLoi = (await lenhGift(C1.id))[0];
    await db.run("UPDATE pos_lenh_in SET trang_thai = 'loi', ma_loi = 'HET_GIAY' WHERE id = ?", [lLoi?.id]);
    await db.run("INSERT INTO pos_lenh_in (order_id, loai, to_so, so_lien, lan, in_lai, nguon, trang_thai, tao_luc, tao_boi) VALUES (?, 'gift', ?, 1, 99, 1, 'duyet', 'cho', ?, 'thu')",
      [don1.oid, C4.id, getNow()]);
    await db.run("INSERT INTO pos_lenh_in (order_id, loai, to_so, so_lien, lan, in_lai, nguon, trang_thai, tao_luc, tao_boi) VALUES (?, 'tem', ?, 1, 99, 0, 'quay', 'cho', ?, 'thu')",
      [don1.oid, C1.id, getNow()]);
    const khac = async () => (await db.query("SELECT loai, trang_thai FROM pos_lenh_in WHERE tao_boi = 'thu' ORDER BY id")).map((l) => `${l.loai}:${l.trang_thai}`).join(',');
    const in2 = await goi('POST', '/pos/gift-card/in', { ids: [C1.id], phone: K1, pin: PIN }, tkChu);
    const loiSau = await db.queryOne('SELECT trang_thai FROM pos_lenh_in WHERE id = ?', [lLoi?.id]), khacSau = await khac();
    await db.run("DELETE FROM pos_lenh_in WHERE tao_boi = 'thu'");
    k('A3 (soát 3) in thẳng thẻ C1: lệnh LỖI cũ của C1 cũng bỏ; lệnh gift chờ của thẻ khác + lệnh tem trùng số giữ nguyên', la(in2, 200) && loiSau?.trang_thai === 'bo'
      && khacSau === 'gift:cho,tem:cho', `${loiSau?.trang_thai} · ${khacSau}`);
    const lSau = await db.queryOne('SELECT trang_thai FROM pos_lenh_in WHERE id = ?', [lCho?.id]);
    const xinSau = await xin(C1.id, tkNv2);
    k('A3 (soát 2) chủ quán in thẳng lúc lệnh duyệt còn chờ máy → lệnh đó bỏ, xin lại 200 (không 409 DANG_CHO_IN)', la(dCho, 200) && lCho?.trang_thai === 'cho'
      && la(in2, 200) && lSau?.trang_thai === 'bo' && la(xinSau, 200), `${moTa(dCho)} · ${lCho?.trang_thai} → ${lSau?.trang_thai} · ${moTa(xinSau)}`);
    const hopBo = await goiGhi('GET', '/pos/viec/hop', undefined, tkQl);
    const xBo = (hopBo.j.da_xu_ly || []).find((y) => y.id === rCho.j.yeu_cau?.id);
    k('A3 (soát 2) lệnh đã bỏ (có tờ khác thay) không báo "máy in lỗi" ở hộp', xBo && xBo.lenh === null, JSON.stringify(xBo));
    await tuChoi(xinSau.j.yeu_cau?.id, tkQl, 'thử xong');
    const rl = await xin(CL.id, tkNv2);
    const hom = getNow().slice(0, 10);
    const ky = await goiGhi('GET', `/pos/viec/so-in?tu=${hom}&den=${hom}`, undefined, tkChu);
    k('A5 thẻ khách lẻ: dòng sổ in theo kỳ (Đối soát › Gift card)', la(rl, 200) && (ky.j.data || []).some((x) => x.doi_tuong_id === CL.id && x.khach_sdt == null),
      moTa(ky));
    const nvSo = await goi('GET', `/pos/viec/so-in?gift_id=${C1.id}`, undefined, tkNv1);
    k('A5 nhân viên đọc sổ in theo kỳ / thẻ → 403', nvSo.status === 403, moTa(nvSo));
    const viSau = { vi: await so('SELECT COALESCE(SUM(balance), 0) AS n FROM pos_wallets'), gd: await so('SELECT COUNT(*) AS n FROM pos_balance_transactions') };
    k('A5 xin / duyệt / từ chối / hết hạn KHÔNG đụng ví / sổ ví (trừ lần nhập C3 = 1 dòng)', viSau.gd === viTruoc.gd + 1 && viSau.vi === viTruoc.vi + 100000,
      `${JSON.stringify(viTruoc)} → ${JSON.stringify(viSau)}`);
  });

  // ═══════════════════════════════════════════════════════════════════
  muc('[A7] Tóm tắt theo nhịp — nhân viên không có số hộp; im lặng ngoài giờ');
  await chay('A7', async () => {
    const nv = await goiGhi('GET', '/pos/viec/tom-tat', undefined, tkNv1);
    k('A7 nhân viên: 200, không có id yêu cầu cần duyệt', la(nv, 200) && !(nv.j.cho_ids || []).length && !(nv.j.de_biet || []).length, JSON.stringify(nv.j));
    k('A7 im lặng ngoài giờ: chỉ khi bật ô VÀ quán đang đóng', !!T.imLang && T.imLang({ im_ngoai_gio: 1 }, false) === true && T.imLang({ im_ngoai_gio: 1 }, true) === false
      && T.imLang({ im_ngoai_gio: 0 }, false) === false);
    const ql = await goiGhi('GET', '/pos/viec/tom-tat', undefined, tkQl);
    k('A7 tóm tắt có tiếng theo loại + cờ im', ql.j.am?.in_gift === 'duyet_gift' && typeof ql.j.im?.in_gift === 'boolean', JSON.stringify(ql.j));
  });

  // ═══════════════════════════════════════════════════════════════════
  muc('[A1] Menu — "Việc" giữa Đơn và Khách hàng; ngăn Thêm "Việc & duyệt"; số vàng; Kho link cũ');
  await chay('A1', async () => {
    const tat = () => true;
    const m = M.dungMenu ? M.dungMenu(tat) : { mayTinh: [], them: [] };
    const ten = m.mayTinh.map((x) => x.ten);
    k('A1 máy tính: "Việc" (/viec) đứng ngay trước "Khách hàng"', ten.indexOf('Việc') >= 0 && ten.indexOf('Việc') + 1 === ten.indexOf('Khách hàng')
      && m.mayTinh.find((x) => x.ten === 'Việc')?.to === '/viec', ten.join(' · '));
    const k0 = M.dungMenu ? M.dungMenu(() => false) : { mayTinh: [], them: [] };
    k('A1 nhân viên (không quyền gì) vẫn có mục Việc; điện thoại: ngăn Thêm có "Việc & duyệt"', k0.mayTinh.some((x) => x.to === '/viec')
      && (m.them || []).some((x) => x.to === '/viec' && x.ten === 'Việc & duyệt'));
    k('A1 số vàng: soDo("/viec") = số việc; 0 → 0; số đỏ của Đơn (/orders, DON-GOP-1) giữ như cũ và không lẫn số việc', M.soDo?.('/viec', { viec: 3 }) === 3 && M.soDo?.('/viec', { viec: 0 }) === 0
      && M.soDo?.('/orders', { donApp: 2, viec: 5 }) === 2 && M.soDo?.('/viec', { donApp: 2 }) === 0);
    k('A1 Kho link cũ "?muc=viec" → /viec (Kho vẫn mở được)', M.duongKhoCu?.('viec') === '/viec?tab=hom-nay' && M.duongKhoCu?.('ton') === null);
    // soát 2 (K4): nút Duyệt / số phiếu chờ ở Kho theo CÙNG Cài đặt việc với hộp (dò mã nguồn — màn không chạy được trong bài, ghi CHƯA KIỂM giao diện)
    const bo = (f) => fs.readFileSync(path.join(SRC, 'pages', 'Kho', f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/[^\n]*/g, '$1');
    const kx = bo('index.jsx'), xp = bo('XemPhieu.jsx');
    k('A4 (soát 2) Kho: quản lý duyệt phiếu chỉ khi Cài đặt việc "Phiếu kho" = Quản lý hoặc chủ quán (nút Duyệt + số phiếu chờ)',
      /viecApi\.caiDat\(\)[\s\S]{0,120}phieu_kho\?\.ai_duyet !== 'chu'/.test(kx) && /if \(!duyetDuoc\) \{ setChoDuyet\(\[\]\)/.test(kx)
      && /duyetDuoc=\{duyetDuoc\}/.test(kx) && /'cho_duyet' && quanLy && duyetDuoc && p\.nguoi_tao/.test(xp));
    k('[A-CQ] Màn xem phiếu: quản lý thấy dòng "Chờ chủ quán duyệt" khi phiếu chờ mà mình không duyệt được (không để phiếu treo im lặng)',
      /'cho_duyet' && quanLy && !duyetDuoc && <span[^>]*>Chờ chủ quán duyệt/.test(xp));
    const hn = await goi('POST', '/pos/kho/viec/hom-nay', {}, tkNv1);
    k('[K5] Việc hôm nay của nhân viên (KHO-GON-1) vẫn chạy', la(hn, 200) && Array.isArray(hn.j.viec), moTa(hn));
  });

  // ═══════════════════════════════════════════════════════════════════
  muc('[A8] Bảo mật — 401, không lộ mã, khoá sai PIN / mật khẩu dùng chung bộ đếm');
  await chay('A8', async () => {
    const khong = await Promise.all([['GET', '/pos/viec/hop'], ['GET', '/pos/viec/tom-tat'], ['GET', '/pos/viec/cai-dat'], ['PUT', '/pos/viec/cai-dat'],
      ['POST', `/pos/viec/yeu-cau/${Y1}/duyet`], ['POST', `/pos/viec/yeu-cau/${Y1}/tu-choi`], ['GET', '/pos/viec/so-in?gift_id=1']].map(([m, u]) => goi(m, u, m === 'GET' ? undefined : {})));
    k('A8 mọi route /viec không đăng nhập → 401', khong.every((r) => r.status === 401), khong.map((r) => r.status).join(','));
    const ma = [C1, C2, C3, C6, CL].map((t) => t.ma);
    const lo = traLoi.filter((r) => ma.some((m) => r.tho.includes(m) || (r.url.startsWith('/pos/viec') && r.tho.includes(m.slice(0, 8)))));
    k('A8 không phản hồi nào của /viec/* + /gift-card/khach|don chứa mã đầy đủ (và /viec không có cả 8 ký tự đầu)', traLoi.length > 20 && !lo.length,
      lo.map((r) => r.url).join(', '));
    const bang = JSON.stringify(await db.query('SELECT * FROM pos_yeu_cau').catch(() => [])) + JSON.stringify(await H.danhSach());
    k('A8 bảng yêu cầu + danh sách Trạm in không chứa mã đầy đủ', bang.length > 10 && !ma.some((m) => bang.includes(m)));
    await inXongHet(C6.id);
    const r = await xin(C6.id, tkNv1, { ly_do_ma: 'mat_phieu' });
    let cuoi = null;
    for (let i = 0; i < 6; i++) cuoi = await duyet(r.j.yeu_cau?.id, tkQl, { mat_khau: 'sai' });
    k('A8 quản lý sai mật khẩu liên tục → bị khoá 429 QUA_NHIEU_LAN (bộ đếm có sẵn)', la(cuoi, 429, 'QUA_NHIEU_LAN'), moTa(cuoi));
    for (let i = 0; i < 6; i++) cuoi = await duyet(r.j.yeu_cau?.id, tkChu, { pin: '0000' });
    k('A8 chủ quán sai PIN liên tục → 423 PIN_CHU_QUAN_KHOA (bộ đếm có sẵn); yêu cầu vẫn chờ', la(cuoi, 423, 'PIN_CHU_QUAN_KHOA')
      && (await yc(r.j.yeu_cau?.id))?.trang_thai === 'cho', moTa(cuoi));
  });

  noiLai();
  console.log(`\nVIEC-DUYET-1: ${dat} đạt · ${hong} hỏng · tổng ${dat + hong} ca`);
  sv.close();
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ }
  process.exit(hong ? 1 : 0);
}

main().catch((e) => { noiLai(); console.error('✖ Bài thử sập:', e.stack || e.message); process.exit(2); });
