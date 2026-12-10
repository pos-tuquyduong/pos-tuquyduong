#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ XOA-TB-1 — khách tự xoá tài khoản thì xoá luôn MỌI máy nhận thông báo (tb_thiet_bi + bản chép _sao_luu_) trong CÙNG giao dịch, sau câu chặn;
 *  GET /toi/truoc-khi-xoa báo trước `qua_hien_vat_cho_nhan` = số phiếu quà hiện vật SẼ bị huỷ (so bằng số thực huỷ).
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ (main af67ebd7 / phiếu 4e47147: xoá tài khoản không đụng tb_thiet_bi, xem trước chưa có trường). Xanh ngay = vô giá trị (K3).
 *
 *  Chạy ở GỐC kho POS:   node cong_cu/thu_XOATB1.js [--may-chu <thư mục server>]
 *
 *  Khuôn thu_XOATK1.js: database.js thật + libsql thật trên file kho TẠM; chỉ thay ketNoiKho (P8). TZ=UTC (Render chạy UTC). Máy gieo THẲNG vào
 *  tb_thiet_bi (cửa đăng ký có công tắc + kiểm token — đã thử ở thu_THONGBAO1.js). So HTTP status + `code`, không dò lời báo.
 *  tb_thiet_bi KHÔNG khôi phục bằng file (chayLaiAnDanh không gặp bảng này) — đã khoá ở thu_THONGBAO1.js T30, không lặp ở đây.
 * ═══════════════════════════════════════════════════════════════════════════
 */
process.env.TZ = 'UTC';
const fs = require('fs');
const os = require('os');
const path = require('path');

const GOC = path.join(__dirname, '..');
const iMC = process.argv.indexOf('--may-chu');
const MAY_CHU = path.resolve(iMC > 0 ? process.argv[iMC + 1] : path.join(GOC, 'server'));
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_xoatb1_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const duongKN = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO },
};
const KHOA_NV = 'thu_xoatb1_nv_' + Date.now();
process.env.JWT_SECRET = KHOA_NV;
process.env.KH_JWT_SECRET = 'thu_xoatb1_kh_' + Date.now();
process.env.POS_SERVICE_API_KEY = 'khoa_dich_vu_thu_xoatb1';
process.env.GUI_MA_KHACH = 'gia';

const C = { do: '\x1b[31m', xanh: '\x1b[32m', dam: '\x1b[1m', het: '\x1b[0m' };
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ${C.xanh}✓${C.het} ${ten}`); } else { hong++; console.log(`  ${C.do}✗ ${ten}${them ? '  — ' + them : ''}${C.het}`); }
};
const muc = (t) => console.log(`\n${C.dam}${t}${C.het}`);
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
const imLang = () => { console.log = () => {}; console.error = () => {}; console.warn = () => {}; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };

async function main() {
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const db = require(path.join(MAY_CHU, 'database.js'));
  const { getNow } = require(path.join(MAY_CHU, 'utils', 'helpers.js'));
  await db.initDatabase();
  const R = (f) => path.join(MAY_CHU, 'routes', f);
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json());
  app.use('/api/pos/kh', require(R('kh/quay.js')));
  app.use('/api/kh', require(R('kh')));
  app.use('/api/kh', require(R('kh/loi.js')).loiTangKh);
  const xoaTK = require(path.join(MAY_CHU, 'utils', 'xoaTaiKhoan.js'));
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api`;
  noiLai();

  const tkNv = async (role) => {
    if (role !== 'owner') await db.run("INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES (?, 'x', ?, ?, 1)", ['xtb_' + role, role, role]);
    const u = await db.queryOne(role === 'owner' ? "SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1" : 'SELECT id FROM pos_users WHERE username = ?', ['xtb_' + role]);
    return jwt.sign({ userId: u.id }, KHOA_NV, { expiresIn: '1h' });
  };
  const nv = await tkNv('staff');
  let soSdt = 0;
  const sdtMoi = () => '09' + String(53000000 + (++soSdt)).padStart(8, '0');
  const goi = async (method, url, body, o = {}) => {
    const headers = { 'X-Forwarded-For': '10.0.0.' + ((soSdt % 200) + 1) };
    if (body !== undefined && !(body instanceof FormData)) headers['Content-Type'] = 'application/json';
    if (o.tk) headers.Authorization = 'Bearer ' + o.tk;
    imLang();
    try {
      const r = await fetch(goc + url, { method, headers, body: body === undefined ? undefined : body instanceof FormData ? body : JSON.stringify(body) });
      const tho = await r.text();
      let j = {}; try { j = JSON.parse(tho); } catch { /* không phải JSON */ }
      return { status: r.status, j };
    } finally { noiLai(); }
  };
  const moTa = (r) => `HTTP ${r.status}${r.j.code ? ' · ' + r.j.code : ''}`;
  const la = (r, status, code) => r.status === status && (code === undefined || r.j.code === code);
  // Khách MỚI qua mã quầy + mật khẩu → { sdt, id, tk, mk }
  const khachMK = async (ten) => {
    const sdt = sdtMoi(), mk = 'matkhau-xtb-' + soSdt;
    const ma = String((await goi('POST', '/pos/kh/cap-ma', { sdt }, { tk: nv })).j.ma);
    const d = await goi('POST', '/kh/dang-nhap/xac-minh', { sdt, ma, ten, xung_ho: 'chi' });
    const r = await goi('PUT', '/kh/mat-khau', { mat_khau_moi: mk }, { tk: d.j.token });
    return { sdt, id: (await db.queryOne('SELECT id FROM pos_customers WHERE phone = ?', [sdt]))?.id, tk: r.j.token, mk };
  };
  const xoa = (kh) => goi('POST', '/kh/toi/xoa-tai-khoan', { xac_nhan: 'XOA', mat_khau: kh.mk }, { tk: kh.tk });
  const truoc = (kh) => goi('GET', '/kh/toi/truoc-khi-xoa', undefined, { tk: kh.tk });
  const chay = async (ten, fn) => { try { await fn(); } catch (e) { noiLai(); k(`${ten}: bài chạy hết mục`, false, e.message); } };
  let soMay = 0;
  const themMay = async (khachId, loai) => {
    const dc = loai === 'apns' ? 'a'.repeat(60) + String(++soMay).padStart(4, '0') : `https://push.example.test/xtb/${++soMay}`;
    await db.run(`INSERT INTO tb_thiet_bi (khach_id, loai, dia_chi, p256dh, auth, ten_may, cho_phep, luc_tao, luc_dung) VALUES (?, ?, ?, ?, ?, 'máy thử', 1, ?, ?)`,
      [khachId, loai, dc, loai === 'webpush' ? 'p256dh-thu' : null, loai === 'webpush' ? 'auth-thu' : null, getNow(), getNow()]);
  };
  const mayCua = (khachId, bang = 'tb_thiet_bi') => db.query(`SELECT * FROM ${bang} WHERE khach_id = ? ORDER BY id`, [khachId]);
  const CHEP = '_sao_luu_047_tb_thiet_bi';   // bản chép của bước nâng cấp (khuôn themCot: _sao_luu_<NNN>_<bảng>)
  const t = getNow();

  // ═════════════════════════════════════════════════════════════════════════
  muc('[B] xoá tài khoản → xoá MỌI máy nhận thông báo của khách (bảng thật + bản chép), máy khách khác còn nguyên');
  await chay('B', async () => {
    const A = await khachMK('Khách Hai Máy'), Kh = await khachMK('Khách Bên Cạnh');
    await themMay(A.id, 'apns'); await themMay(A.id, 'webpush'); await themMay(Kh.id, 'apns');
    await db.run(`CREATE TABLE IF NOT EXISTS ${CHEP} AS SELECT * FROM tb_thiet_bi`);
    const khTruoc = JSON.stringify(await mayCua(Kh.id)), khChepTruoc = JSON.stringify(await mayCua(Kh.id, CHEP));
    k('B0 tiền đề: A có 2 máy (apns + webpush) ở bảng thật và bản chép; khách bên cạnh 1 máy',
      (await mayCua(A.id)).map((m) => m.loai).join() === 'apns,webpush' && (await mayCua(A.id, CHEP)).length === 2 && JSON.parse(khTruoc).length === 1);
    const r = await xoa(A);
    k('B1a xoá A → 200 da_xoa', la(r, 200) && r.j.da_xoa === true, moTa(r));
    const conA = await mayCua(A.id);
    k('B1b tb_thiet_bi: 0 dòng của A', conA.length === 0, `còn ${conA.length}`);
    k('B1c tb_thiet_bi: máy của khách bên cạnh GIỮ NGUYÊN (so bằng dòng)', JSON.stringify(await mayCua(Kh.id)) === khTruoc);
    const chepA = await mayCua(A.id, CHEP);
    k(`B3a ${CHEP}: 0 dòng của A`, chepA.length === 0, `còn ${chepA.length}`);
    k(`B3b ${CHEP}: dòng của khách bên cạnh GIỮ NGUYÊN`, JSON.stringify(await mayCua(Kh.id, CHEP)) === khChepTruoc);
  });

  muc('[B2] xoá bị chặn → rollback → máy KHÔNG bị xoá');
  await chay('B2', async () => {
    const G = await khachMK('Khách Đang Chờ Thu');
    await themMay(G.id, 'apns'); await themMay(G.id, 'webpush');
    await db.run(`INSERT INTO ${CHEP} SELECT * FROM tb_thiet_bi WHERE khach_id = ?`, [G.id]);
    const ph = Number((await db.run(`INSERT INTO pos_phien_thanh_toan (than, tong, phone, giu_vi, giu_vi_me, con_lai, cach, trang_thai, het_han, nguoi_tao, tao_luc)
      VALUES ('{}', 10000, ?, 0, 0, 10000, 'qr', 'cho', ?, 'thu', ?)`, [G.sdt, '2999-01-01T00:00:00', t])).lastInsertRowid);
    const truocG = JSON.stringify([await mayCua(G.id), await mayCua(G.id, CHEP)]);
    const r = await xoa(G);
    k('B2a còn phiên thanh toán đang chờ → 409 CON_DON_DANG_LAM, 2 máy (bảng thật + bản chép) còn nguyên', la(r, 409, 'CON_DON_DANG_LAM')
      && JSON.stringify([await mayCua(G.id), await mayCua(G.id, CHEP)]) === truocG, moTa(r));
    // câu chặn TRONG giao dịch (bỏ qua kiểm trước của cửa): gọi thẳng xoaTaiKhoan — phải { loi }, rollback, máy còn
    const kh = await db.queryOne('SELECT * FROM pos_customers WHERE id = ?', [G.id]);
    const kq = await xoaTK.xoaTaiKhoan(kh);
    k('B2c câu ghi có chặn (gọi thẳng xoaTaiKhoan) → { loi: CON_DON_DANG_LAM }, máy còn nguyên (xoá máy nằm SAU câu chặn, trong giao dịch)',
      kq.loi === 'CON_DON_DANG_LAM' && JSON.stringify([await mayCua(G.id), await mayCua(G.id, CHEP)]) === truocG, JSON.stringify(kq));
    await db.run("UPDATE pos_phien_thanh_toan SET trang_thai = 'huy' WHERE id = ?", [ph]);
    // ví gia đình: mẹ có máy, con trỏ parent_phone về mẹ
    const ME = await khachMK('Mẹ Có Máy'), CON = await khachMK('Con Của Mẹ');
    await db.run('UPDATE pos_customers SET parent_phone = ? WHERE id = ?', [ME.sdt, CON.id]);
    await themMay(ME.id, 'apns');
    const truocMe = JSON.stringify(await mayCua(ME.id));
    const rm = await xoa(ME);
    k('B2b chủ ví gia đình → 409 TK_GIA_DINH, máy còn nguyên', la(rm, 409, 'TK_GIA_DINH') && JSON.stringify(await mayCua(ME.id)) === truocMe, moTa(rm));
    const kqMe = await xoaTK.xoaTaiKhoan(await db.queryOne('SELECT * FROM pos_customers WHERE id = ?', [ME.id]));
    k('B2e câu ghi có chặn (gọi thẳng xoaTaiKhoan) → { loi: TK_GIA_DINH }, máy còn nguyên', kqMe.loi === 'TK_GIA_DINH' && JSON.stringify(await mayCua(ME.id)) === truocMe,
      JSON.stringify(kqMe));
    const r2 = await xoa(G);
    k('B2d hết việc đang làm → xoá được 200, máy của G hết (bảng thật + bản chép)', la(r2, 200) && !(await mayCua(G.id)).length && !(await mayCua(G.id, CHEP)).length, moTa(r2));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[B4] xoá máy nằm TRONG giao dịch xoá: câu xoá máy hỏng → CẢ lần xoá rollback (khách chưa ẩn danh, không nhật ký, máy còn)');
  await chay('B4', async () => {
    const H = await khachMK('Khách Máy Hỏng Xoá');
    await themMay(H.id, 'apns');
    await db.run(`INSERT INTO ${CHEP} SELECT * FROM tb_thiet_bi WHERE khach_id = ?`, [H.id]);
    const truocH = JSON.stringify([await mayCua(H.id), await mayCua(H.id, CHEP)]);
    // vòng sửa 2 (soát lần 2, nghi ngờ 1): trigger làm câu DELETE máy ném lỗi — đột biến tất định cho vế "cùng giao dịch" (xoá máy sau commit → khách đã
    // ẩn danh mà máy còn)
    await db.run("CREATE TRIGGER thu_xtb_chan_xoa_may BEFORE DELETE ON tb_thiet_bi BEGIN SELECT RAISE(ABORT, 'thu chan xoa may'); END");
    let nem = false;
    try { imLang(); await xoaTK.xoaTaiKhoan(await db.queryOne('SELECT * FROM pos_customers WHERE id = ?', [H.id])); } catch { nem = true; } finally { noiLai(); }
    await db.run('DROP TRIGGER thu_xtb_chan_xoa_may');
    const kh = await db.queryOne('SELECT phone FROM pos_customers WHERE id = ?', [H.id]);
    const nk = await db.queryOne('SELECT COUNT(*) AS n FROM pos_xoa_tai_khoan WHERE khach_id = ?', [H.id]);
    k('B4 câu xoá máy ném lỗi → xoaTaiKhoan ném, khách GIỮ SĐT (chưa ẩn danh), không dòng nhật ký xoá, máy (bảng thật + bản chép) còn nguyên',
      nem && kh?.phone === H.sdt && Number(nk.n) === 0 && JSON.stringify([await mayCua(H.id), await mayCua(H.id, CHEP)]) === truocH,
      JSON.stringify({ nem, phone: kh?.phone, nk: nk.n }));
  });

  // ═════════════════════════════════════════════════════════════════════════
  muc('[Q] GET /toi/truoc-khi-xoa · qua_hien_vat_cho_nhan = số phiếu quà hiện vật SẼ huỷ (cùng vị từ câu huỷ)');
  await chay('Q', async () => {
    const qua = Number((await db.run(`INSERT INTO pos_reward_catalog (name, points_cost, discount_value, loai, con, created_at)
      VALUES ('Ly sứ XTB', 10, 0, 'hien_vat', 5, ?)`, [t])).lastInsertRowid);
    const phieu = (sdt, ma, { loai = 'hien_vat', tt = 'chua_nhan', hh = '2999-12-31', hoan = null } = {}) => db.run(`INSERT INTO pos_doi_qua (customer_phone,
      reward_id, ten_qua, loai, diem, point_tx_id, ma, trang_thai, het_han, tao_luc, hoan_luc) VALUES (?, ?, 'Ly sứ XTB', ?, 10, 0, ?, ?, ?, ?, ?)`,
    [sdt, qua, loai, ma, tt, hh, t, hoan]);
    const Z = await khachMK('Khách Không Phiếu');
    const z = await truoc(Z);
    k('Q1 khách không phiếu, không máy → 200, qua_hien_vat_cho_nhan = 0 (số nguyên)', la(z, 200) && z.j.qua_hien_vat_cho_nhan === 0, `${moTa(z)} · ${z.j.qua_hien_vat_cho_nhan}`);
    const Q = await khachMK('Khách Có Phiếu');
    await phieu(Q.sdt, 'QA-XTB1'); await phieu(Q.sdt, 'QA-XTB2');                     // 2 phiếu sẽ huỷ
    await phieu(Q.sdt, 'QA-XTB3', { tt: 'da_nhan' });                                 // đã nhận
    await phieu(Q.sdt, 'QA-XTB4', { hoan: t });                                       // đã hoàn điểm
    await phieu(Q.sdt, 'QA-XTB5', { loai: 'voucher' });                               // loại không phải hien_vat
    await phieu(Q.sdt, 'QA-XTB6', { hh: '2000-01-01' });                              // quá hạn chưa hoàn → hoàn KHI ĐỌC điểm (màn này đọc điểm)
    const SDT_KHAC = '0911999888';                                                     // vòng sửa 1: phiếu chờ nhận của khách KHÁC — không đếm, không huỷ
    await phieu(SDT_KHAC, 'QA-XTB7');
    const x = await truoc(Q);
    k('Q2 2 phiếu chưa nhận còn hạn (+ đã nhận, đã hoàn, voucher, quá hạn được hoàn khi đọc) → qua_hien_vat_cho_nhan = 2',
      la(x, 200) && x.j.qua_hien_vat_cho_nhan === 2, `${moTa(x)} · ${x.j.qua_hien_vat_cho_nhan}`);
    k('Q4 trường cũ còn đủ (so_du_vi, qua_chao_mung, diem, voucher_chua_dung, the, goi_tra_truoc_con, don_dang_lam, chan)',
      ['so_du_vi', 'qua_chao_mung', 'diem', 'voucher_chua_dung', 'the', 'goi_tra_truoc_con', 'don_dang_lam', 'chan'].every((f) => f in x.j), Object.keys(x.j).join(','));
    const r = await xoa(Q);
    const K = 'XOA-' + Q.id;
    const huy = await db.query("SELECT ma FROM pos_doi_qua WHERE customer_phone = ? AND trang_thai = 'huy' ORDER BY ma", [K]);
    const nk = await db.queryOne('SELECT so_voucher FROM pos_xoa_tai_khoan WHERE khach_id = ?', [Q.id]);
    k('Q3 xoá → 200; số phiếu thực huỷ = qua_hien_vat_cho_nhan (so bằng: QA-XTB1, QA-XTB2), nhật ký so_voucher = 2',
      la(r, 200) && huy.length === x.j.qua_hien_vat_cho_nhan && huy.map((h) => h.ma).join() === 'QA-XTB1,QA-XTB2' && Number(nk?.so_voucher) === 2,
      `${moTa(r)} · ${JSON.stringify(huy)} · ${JSON.stringify(nk)}`);
    const khac = await db.queryOne("SELECT customer_phone, trang_thai FROM pos_doi_qua WHERE ma = 'QA-XTB7'");
    k('Q5 phiếu chờ nhận của khách KHÁC: không vào số đếm của Q (Q2 = 2), sau khi xoá Q vẫn chua_nhan, SĐT giữ nguyên',
      khac?.trang_thai === 'chua_nhan' && khac.customer_phone === SDT_KHAC && x.j.qua_hien_vat_cho_nhan === 2, JSON.stringify(khac));
    const rz = await xoa(Z);
    k('K5a khách không máy, không phiếu → xoá 200 như cũ', la(rz, 200) && rz.j.da_xoa === true, moTa(rz));
  });

  console.log(`\n${hong ? C.do : C.xanh}${C.dam}XOA-TB-1: ${dat} đạt · ${hong} hỏng · tổng ${dat + hong} ca${C.het}`);
  sv.close();
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ }
  process.exit(hong ? 1 : 0);
}

main().catch((e) => { noiLai(); console.error('✖ Bài thử sập:', e.stack || e.message); process.exit(2); });
