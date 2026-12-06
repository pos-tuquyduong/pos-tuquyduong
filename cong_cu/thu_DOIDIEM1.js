#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ DOI-DIEM-1 — đổi điểm lấy quà: quà hiện vật (đếm "còn"), đổi ở quầy CẦN PIN khách, MỘT hàm đổi chung quầy + App + /redeem cũ,
 *  quà hết hạn chưa dùng → hoàn điểm (chạy khi đọc, đúng một lần), cửa /api/kh (App đổi voucher KHÔNG PIN — chủ quán 15:57).
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ (9835d23: chưa có cột loai / con, bảng pos_doi_qua, cửa /loyalty/doi-qua, /kh/qua). Xanh ngay = vô giá trị (K3).
 *
 *  Chạy ở GỐC kho POS:   node cong_cu/thu_DOIDIEM1.js            (--may-chu <thư mục server>: bản sao đột biến viec/DOI-DIEM-1/dot_bien.py)
 *
 *  Khuôn thu_MATKHAU1.js: database.js thật + libsql thật trên file kho TẠM; chỉ thay ketNoiKho (P8). TZ=UTC (Render chạy UTC).
 *  Thời gian trôi = sửa cột het_han (pos_doi_qua) + hạn của mã voucher về quá khứ. So HTTP status + `code` (E12), không dò lời — trừ B3 (câu chủ quán chốt).
 * ═══════════════════════════════════════════════════════════════════════════
 */
process.env.TZ = 'UTC';
const fs = require('fs');
const os = require('os');
const path = require('path');

const GOC = path.join(__dirname, '..');
const iMC = process.argv.indexOf('--may-chu');
const MAY_CHU = path.resolve(iMC > 0 ? process.argv[iMC + 1] : path.join(GOC, 'server'));
const CLIENT_SRC = path.join(MAY_CHU, '..', 'client', 'src');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_doidiem1_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const duongKN = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO },
};
const KHOA_NV = 'thu_doidiem1_nv_' + Date.now();
process.env.JWT_SECRET = KHOA_NV;
process.env.KH_JWT_SECRET = 'thu_doidiem1_kh_' + Date.now();
const KHOA_DV = 'khoa_dich_vu_thu_doidiem1';
process.env.POS_SERVICE_API_KEY = KHOA_DV;

const C = { do: '\x1b[31m', xanh: '\x1b[32m', dam: '\x1b[1m', het: '\x1b[0m' };
let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ${C.xanh}✓${C.het} ${ten}`); } else { hong++; console.log(`  ${C.do}✗ ${ten}${them ? '  — ' + them : ''}${C.het}`); }
};
const muc = (t) => console.log(`\n${C.dam}${t}${C.het}`);
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
const imLang = () => { console.log = () => {}; console.error = () => {}; console.warn = () => {}; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };
const PIN = '1357';

async function main() {
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const db = require(path.join(MAY_CHU, 'database.js'));
  const { getNow } = require(path.join(MAY_CHU, 'utils', 'helpers.js'));
  await db.initDatabase();
  const R = (f) => path.join(MAY_CHU, 'routes', f);
  const app = express();
  app.use(express.json());
  app.use('/api/pos/rewards', require(R('rewards.js')));
  app.use('/api/pos/loyalty', require(R('loyalty.js')));
  app.use('/api/kh', require(R('kh')));
  app.use('/api/kh', require(R('kh/loi.js')).loiTangKh);
  const pinKhach = require(path.join(MAY_CHU, 'utils', 'pinKhach.js'));
  const { kyTokenKhach } = require(path.join(MAY_CHU, 'middleware', 'khachAuth.js'));
  const { phatVoucher, mauTuQua } = require(path.join(MAY_CHU, 'utils', 'voucherCode.js'));
  const { BAT_BIEN } = require(path.join(MAY_CHU, '..', 'cong_cu', 'gia_lap', 'bat_bien.js'));   // bản sao đột biến mang theo bat_bien.js
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api`;
  noiLai();

  // ── Nhân viên: chủ quán (tạo quà) + nhân viên quyền THẤP NHẤT (đổi quà — chủ quán 3a) ──────────────────────
  await db.run("INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES ('dd1_nv', 'x', 'nv', 'staff', 1)");
  const tkNv = async (sql, a = []) => jwt.sign({ userId: (await db.queryOne(sql, a)).id }, KHOA_NV, { expiresIn: '1h' });
  const chu = await tkNv("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
  const nv = await tkNv("SELECT id FROM pos_users WHERE username = 'dd1_nv'");

  const goi = async (method, url, body, o = {}) => {
    const headers = {};
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    if (o.dv) headers['X-Service-Key'] = KHOA_DV;
    else if (o.tk !== null) headers.Authorization = 'Bearer ' + (o.tk || nv);
    imLang();
    try {
      const r = await fetch(goc + url, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined });
      let j = {}; try { j = await r.json(); } catch { /* không phải JSON */ }
      return { status: r.status, j };
    } finally { noiLai(); }
  };
  const moTa = (r) => `HTTP ${r.status}${r.j.code ? ' · ' + r.j.code : ''}${r.j.error && r.status >= 400 ? ' · ' + r.j.error : ''}`;
  const la = (r, status, code) => r.status === status && (code === undefined || r.j.code === code);
  // Gốc chưa vá thiếu cột / bảng → -1 (ca tự đỏ, bài không sập).
  const so = async (sql, a = []) => { try { return Number(Object.values((await db.queryOne(sql, a)) || { n: 0 })[0] || 0); } catch { return -1; } };

  let soSdt = 0;
  // Khách mới (có PIN mặc định) → { sdt, tk (token App) }
  const khachMoi = async ({ diem = 0, coPin = true } = {}) => {
    const sdt = '09' + String(52000000 + (++soSdt)).padStart(8, '0');
    const id = Number((await db.run('INSERT INTO pos_customers (phone, name, created_at) VALUES (?, ?, ?)', [sdt, 'Khách DD1 ' + soSdt, getNow()])).lastInsertRowid);
    if (coPin) await pinKhach.datPin(sdt, PIN, PIN, { lanDau: true, viec: 'dat_quay', nguoi: 'thu' });
    if (diem) await themDiem(sdt, diem);
    return { sdt, id, tk: kyTokenKhach(id) };
  };
  const themDiem = (sdt, n) => db.run("INSERT INTO pos_point_transactions (customer_phone, type, points, reason, created_by, created_at) VALUES (?, 'earn', ?, 'thử DOI-DIEM-1', 'thu', ?)", [sdt, n, getNow()]);
  const diem = (sdt) => so('SELECT COALESCE(SUM(points), 0) AS n FROM pos_point_transactions WHERE customer_phone = ?', [sdt]);
  const quaMoi = async (than) => goi('POST', '/pos/rewards', { valid_days: 30, ...than }, { tk: chu });
  const voucherMoi = async (ten, diemQua) => (await quaMoi({ name: ten, points_cost: diemQua, discount_type: 'fixed', discount_value: 10000 })).j.id;
  const hienVatMoi = async (ten, diemQua, con) => (await quaMoi({ name: ten, points_cost: diemQua, loai: 'hien_vat', con })).j.id;
  const con = (id) => so('SELECT con AS n FROM pos_reward_catalog WHERE id = ?', [id]);
  let soBam = 0;
  const doiQuay = (sdt, rewardId, them = {}) => goi('POST', '/pos/loyalty/doi-qua', { phone: sdt, reward_id: rewardId, pin: PIN, ma_bam: 'bam-' + (++soBam), ...them });
  const homNay = getNow().slice(0, 10);
  const homQua = (await db.queryOne("SELECT date(?, '-1 day') AS d", [homNay])).d;
  // Lùi hạn một phiếu (và mã voucher của nó) về ngày `ngay`.
  const datHan = async (phieuId, ngay) => {
    if (!phieuId) return;   // gốc chưa vá: chưa có phiếu — ca sau tự đỏ, bài không sập
    const p = await db.queryOne('SELECT ma, loai FROM pos_doi_qua WHERE id = ?', [phieuId]);
    await db.run('UPDATE pos_doi_qua SET het_han = ? WHERE id = ?', [ngay, phieuId]);
    if (p && p.loai === 'voucher') {
      await db.run('UPDATE pos_discount_codes SET valid_to = ? WHERE UPPER(code) = UPPER(?)', [ngay, p.ma]);
      await db.run('UPDATE pos_voucher_grants SET expires_at = ? WHERE UPPER(code) = UPPER(?)', [ngay, p.ma]);
    }
  };
  const phieuCuoi = async (sdt) => { try { return (await db.queryOne('SELECT * FROM pos_doi_qua WHERE customer_phone = ? ORDER BY id DESC LIMIT 1', [sdt])) || {}; } catch { return {}; } };
  const soHoan = async (sdt) => { try { return await so("SELECT COUNT(*) AS n FROM pos_point_transactions WHERE customer_phone = ? AND type = 'hoan_qua'", [sdt]); } catch { return -1; } };
  const docDiemQuay = (sdt) => goi('GET', `/pos/loyalty/points/${sdt}`);
  // Vòng soát 1 (lỗi 2): một lượt đổi quà (con − 1) chen vào ĐÚNG giữa câu đọc và câu ghi của PUT /rewards — tất định, không dựa may rủi.
  const kho = db.getDb();
  const exGoc = kho.execute.bind(kho);
  let chenDoi = null;   // id quà: câu đọc kế tiếp của nó → chạy UPDATE con − 1 trước khi trả kết quả
  kho.execute = async (cau) => {
    const r = await exGoc(cau);
    if (chenDoi && /^SELECT \* FROM pos_reward_catalog WHERE id = \?$/.test(String(cau.sql || cau).trim())) {
      const id = chenDoi; chenDoi = null;
      await exGoc({ sql: 'UPDATE pos_reward_catalog SET con = con - 1 WHERE id = ?', args: [id] });
    }
    return r;
  };

  // ═════════════════════════════════════════════════════════════════════════
  muc('[A] Kho quà — loại + còn');
  {
    const hv = await quaMoi({ name: 'Ly sứ A1', points_cost: 900, loai: 'hien_vat', con: 2 });
    const vc = await quaMoi({ name: 'Voucher A1', points_cost: 100, discount_type: 'fixed', discount_value: 20000 });
    const ds = await goi('GET', '/pos/rewards', undefined, { tk: chu });
    const dHv = (ds.j.data || []).find((q) => q.id === hv.j.id), dVc = (ds.j.data || []).find((q) => q.id === vc.j.id);
    k('A1a tạo quà hiện vật "còn 2" (không trị giá giảm) → 200; kho quà ghi loai hien_vat, con 2', la(hv, 200) && dHv?.loai === 'hien_vat' && Number(dHv?.con) === 2,
      `${moTa(hv)} · ${JSON.stringify(dHv && { loai: dHv.loai, con: dHv.con })}`);
    k('A1b (K5) tạo voucher KHÔNG gửi loai → 200, loai voucher, con null (quà cũ = voucher)', la(vc, 200) && dVc?.loai === 'voucher' && dVc?.con == null,
      `${moTa(vc)} · ${JSON.stringify(dVc && { loai: dVc.loai, con: dVc.con })}`);
    const thieu = await quaMoi({ name: 'Ly thiếu còn', points_cost: 10, loai: 'hien_vat' });
    const am = await quaMoi({ name: 'Ly còn âm', points_cost: 10, loai: 'hien_vat', con: -1 });
    const le = await quaMoi({ name: 'Ly còn lẻ', points_cost: 10, loai: 'hien_vat', con: 1.5 });
    const laLoai = await quaMoi({ name: 'Quà lạ', points_cost: 10, loai: 'tien_mat', con: 1 });
    // ô "Còn" để trống / chỉ dấu cách / chữ (K4 SO-LUONG-1: " " lọt qua Number(" ") = 0)
    const trang = await quaMoi({ name: 'Ly còn trắng', points_cost: 10, loai: 'hien_vat', con: '  ' });
    const conChu = await quaMoi({ name: 'Ly còn chữ', points_cost: 10, loai: 'hien_vat', con: '0x10' });
    const chuoiSo = await quaMoi({ name: 'Ly còn chuỗi số', points_cost: 10, loai: 'hien_vat', con: '4' });   // K5: màn gửi chuỗi số → qua
    k('A1f ô "Còn" chỉ dấu cách / "0x10" → 400; chuỗi "4" (màn gửi) → 200', la(trang, 400) && la(conChu, 400) && la(chuoiSo, 200),
      `${moTa(trang)} / ${moTa(conChu)} / ${moTa(chuoiSo)}`);
    k('A1c hiện vật thiếu / âm / lẻ "còn" → 400; loại lạ → 400 (KHÔNG thêm loại quà khác)', la(thieu, 400) && la(am, 400) && la(le, 400) && la(laLoai, 400),
      [thieu, am, le, laLoai].map(moTa).join(' / '));
    const sua = await goi('PUT', `/pos/rewards/${hv.j.id}`, { con: 5, loai: 'voucher' }, { tk: chu });
    const sau = await db.queryOne('SELECT loai, con FROM pos_reward_catalog WHERE id = ?', [hv.j.id]).catch(() => null);
    k('A1d sửa "còn" 2 → 5 được; gửi loai khác KHÔNG đổi loại', la(sua, 200) && sau?.loai === 'hien_vat' && Number(sau?.con) === 5, `${moTa(sua)} · ${JSON.stringify(sau)}`);
    const hvG = await hienVatMoi('Ly A1g', 10, 5);
    chenDoi = hvG;
    const tat = await goi('PUT', `/pos/rewards/${hvG}`, { is_active: 1 }, { tk: chu });
    k('A1g bật / tắt quà (không gửi "còn") trong lúc quầy vừa đổi 1 món → còn 4, KHÔNG dựng lại 5', la(tat, 200) && await con(hvG) === 4,
      `${moTa(tat)} · còn ${await con(hvG)} · chen ${chenDoi === null ? 'đã chạy' : 'CHƯA chạy'}`);
    chenDoi = null;
    const vcCon = await quaMoi({ name: 'Voucher gửi còn', points_cost: 10, discount_type: 'fixed', discount_value: 1000, con: 3 });
    k('A1e voucher gửi kèm "còn" → con vẫn null (voucher không đếm)', la(vcCon, 200)
      && (await db.queryOne('SELECT con FROM pos_reward_catalog WHERE id = ?', [vcCon.j.id]).catch(() => ({ con: 'loi' })))?.con == null, moTa(vcCon));
  }

  // ═════════════════════════════════════════════════════════════════════════
  muc('[B1/B2] Đổi ở quầy — MỘT hàm, PIN khách, trừ điểm + phiếu + còn trong MỘT giao dịch');
  {
    const hv = await hienVatMoi('Ly sứ B', 900, 2);
    const vc = await voucherMoi('Voucher B', 300);
    const kh = await khachMoi({ diem: 2000 });
    const d1 = await doiQuay(kh.sdt, hv);
    const p1 = await phieuCuoi(kh.sdt);
    k('B1a hiện vật + PIN đúng → 200, điểm 2000 → 1100, còn 2 → 1, phiếu chua_nhan có mã', la(d1, 200) && await diem(kh.sdt) === 1100 && await con(hv) === 1
      && p1?.loai === 'hien_vat' && p1?.trang_thai === 'chua_nhan' && /^QA-/.test(p1?.ma || '') && Number(d1.j.data?.diem_con) === 1100,
      `${moTa(d1)} · điểm ${await diem(kh.sdt)} · còn ${await con(hv)} · ${JSON.stringify(p1 && { ma: p1.ma, tt: p1.trang_thai })}`);
    const d2 = await doiQuay(kh.sdt, vc);
    const p2 = await phieuCuoi(kh.sdt);
    const g2 = p2 && await db.queryOne('SELECT * FROM pos_voucher_grants WHERE UPPER(code) = UPPER(?)', [p2.ma]);
    k('B1b voucher + PIN đúng → 200, có mã voucher trong ví (nguồn doi_diem), phiếu loai voucher cùng mã, điểm 800', la(d2, 200) && d2.j.data?.code === p2?.ma
      && g2?.status === 'available' && g2?.nguon === 'doi_diem' && Number(g2?.point_tx_id) === Number(p2?.point_tx_id) && await diem(kh.sdt) === 800,
      `${moTa(d2)} · ${JSON.stringify(p2 && { loai: p2.loai, ma: p2.ma })} · điểm ${await diem(kh.sdt)}`);

    const truoc = await diem(kh.sdt), conTruoc = await con(hv);
    const sai = await doiQuay(kh.sdt, hv, { pin: '0000' });
    const thieu = await doiQuay(kh.sdt, hv, { pin: undefined });
    k('B2a PIN sai → 400 PIN_SAI; thiếu PIN → 400 PIN_KHONG_HOP_LE; KHÔNG trừ điểm, KHÔNG trừ còn', la(sai, 400, 'PIN_SAI') && la(thieu, 400, 'PIN_KHONG_HOP_LE')
      && await diem(kh.sdt) === truoc && await con(hv) === conTruoc, `${moTa(sai)} / ${moTa(thieu)} · điểm ${await diem(kh.sdt)} · còn ${await con(hv)}`);
    const khKhongPin = await khachMoi({ diem: 2000, coPin: false });
    const kp = await doiQuay(khKhongPin.sdt, vc);
    k('B2b khách chưa đặt PIN → 400 CHUA_CO_PIN, điểm giữ 2000', la(kp, 400, 'CHUA_CO_PIN') && await diem(khKhongPin.sdt) === 2000, moTa(kp));

    const khBien = await khachMoi({ diem: 299 });
    const duoi = await doiQuay(khBien.sdt, vc);
    await themDiem(khBien.sdt, 1);
    const bang = await doiQuay(khBien.sdt, vc);
    k('B2c ngưỡng: 299 điểm đổi quà 300 → 400 KHONG_DU_DIEM (không dòng nào); đúng 300 → 200, còn 0', la(duoi, 400, 'KHONG_DU_DIEM') && la(bang, 200)
      && await diem(khBien.sdt) === 0 && await so("SELECT COUNT(*) AS n FROM pos_voucher_grants WHERE customer_phone = ?", [khBien.sdt]) === 1,
      `${moTa(duoi)} / ${moTa(bang)} · điểm ${await diem(khBien.sdt)}`);

    const khNhieu = await khachMoi({ diem: 900 });
    const ba = [await doiQuay(khNhieu.sdt, vc), await doiQuay(khNhieu.sdt, vc), await doiQuay(khNhieu.sdt, vc)];
    k('B2d (2a) đổi 3 lần liền trong ngày, đủ điểm → cả 3 lần 200, điểm 0 (không trần / ngày)', ba.every((r) => la(r, 200)) && await diem(khNhieu.sdt) === 0,
      ba.map(moTa).join(' / '));

    // Hết quà: hiện vật còn 1 → đổi → 0 → ẩn khỏi danh sách đổi; lần sau 409 HET_QUA, không trừ điểm.
    const hv1 = await hienVatMoi('Túi trà B', 10, 1);
    const kh2 = await khachMoi({ diem: 100 });
    const a = await doiQuay(kh2.sdt, hv1);
    const b = await doiQuay(kh2.sdt, hv1);
    const dsQuay = await goi('GET', `/pos/loyalty/qua/${kh2.sdt}`);
    const dsApp = await goi('GET', '/kh/qua', undefined, { tk: kh2.tk });
    const co = (r) => (r.j.data || []).some((q) => q.id === hv1);
    k('B2e còn 1 → đổi 200 → còn 0; đổi tiếp 409 HET_QUA, điểm chỉ trừ một lần', la(a, 200) && la(b, 409, 'HET_QUA') && await con(hv1) === 0 && await diem(kh2.sdt) === 90,
      `${moTa(a)} / ${moTa(b)} · còn ${await con(hv1)} · điểm ${await diem(kh2.sdt)}`);
    k('B2f (A1) quà hết (còn 0) biến khỏi danh sách đổi ở quầy và App; quà còn thì có', la(dsQuay, 200) && la(dsApp, 200) && !co(dsQuay) && !co(dsApp)
      && (dsQuay.j.data || []).some((q) => q.id === hv) && (dsApp.j.data || []).some((q) => q.id === hv), `${moTa(dsQuay)} / ${moTa(dsApp)}`);
    const mQ = (dsQuay.j.data || []).find((q) => q.id === vc), mH = (dsQuay.j.data || []).find((q) => q.id === hv);
    k('B2g danh sách đổi: 90 điểm → voucher 300 du_diem false (mờ), loai / diem / doi_o đúng (hiện vật doi_o quay)', mQ?.du_diem === false && mQ?.diem === 300
      && mQ?.loai === 'voucher' && mH?.doi_o === 'quay' && Number(dsQuay.j.diem) === 90, JSON.stringify({ mQ, mH, diem: dsQuay.j.diem }));

    const quaTat = await voucherMoi('Voucher tắt', 1);
    await goi('DELETE', `/pos/rewards/${quaTat}`, undefined, { tk: chu });
    const tat = await doiQuay(kh2.sdt, quaTat);
    k('B2h quà đã tắt → 404 QUA_KHONG_CO, không trừ điểm', la(tat, 404, 'QUA_KHONG_CO') && await diem(kh2.sdt) === 90, moTa(tat));
  }

  // ═════════════════════════════════════════════════════════════════════════
  muc('[B2 đua] bấm đôi · hai máy cùng món còn 1 · một khách hai quà');
  {
    const vc = await voucherMoi('Voucher bấm đôi', 100);
    const kh = await khachMoi({ diem: 500 });
    const [x, y] = await Promise.all([doiQuay(kh.sdt, vc, { ma_bam: 'cung-mot-lan' }), doiQuay(kh.sdt, vc, { ma_bam: 'cung-mot-lan' })]);
    const thang = [x, y].filter((r) => la(r, 200)).length, trung = [x, y].filter((r) => la(r, 409, 'DA_DOI_ROI')).length;
    k('D1a bấm đôi (cùng ma_bam, song song) → đúng 1 lần 200 + 1 lần 409 DA_DOI_ROI; trừ 100 điểm MỘT lần, 1 voucher', thang === 1 && trung === 1
      && await diem(kh.sdt) === 400 && await so('SELECT COUNT(*) AS n FROM pos_voucher_grants WHERE customer_phone = ?', [kh.sdt]) === 1,
      `${moTa(x)} / ${moTa(y)} · điểm ${await diem(kh.sdt)}`);
    const z = await doiQuay(kh.sdt, vc, { ma_bam: 'cung-mot-lan' });
    k('D1b gửi lại đúng ma_bam đó sau đó → 409 DA_DOI_ROI, điểm vẫn 400', la(z, 409, 'DA_DOI_ROI') && await diem(kh.sdt) === 400, moTa(z));

    const hv = await hienVatMoi('Ly cuối', 50, 1);
    const k1 = await khachMoi({ diem: 100 }), k2 = await khachMoi({ diem: 100 });
    const [r1, r2] = await Promise.all([doiQuay(k1.sdt, hv), doiQuay(k2.sdt, hv)]);
    const ok = [r1, r2].filter((r) => la(r, 200)).length, het = [r1, r2].filter((r) => la(r, 409, 'HET_QUA')).length;
    k('D1c hai máy cùng đổi món còn 1 → 1 thành công, 1 HET_QUA; còn 0 (không âm); chỉ người thắng mất điểm', ok === 1 && het === 1 && await con(hv) === 0
      && (await diem(k1.sdt)) + (await diem(k2.sdt)) === 150, `${moTa(r1)} / ${moTa(r2)} · còn ${await con(hv)}`);

    const qA = await voucherMoi('Voucher đua A', 80), qB = await voucherMoi('Voucher đua B', 80);
    const k3 = await khachMoi({ diem: 100 });
    const [s1, s2] = await Promise.all([doiQuay(k3.sdt, qA), doiQuay(k3.sdt, qB)]);
    k('D1d một khách đủ điểm cho MỘT lượt, đổi 2 quà song song → 1 qua, 1 KHONG_DU_DIEM; số dư 20 (không âm)',
      [s1, s2].filter((r) => la(r, 200)).length === 1 && [s1, s2].filter((r) => la(r, 400, 'KHONG_DU_DIEM')).length === 1 && await diem(k3.sdt) === 20,
      `${moTa(s1)} / ${moTa(s2)} · điểm ${await diem(k3.sdt)}`);

    // Vòng soát 1 (lỗi 1): vế "trừ còn" ghi TRƯỚC vế "trừ điểm" — vế sau hỏng thì vế trước phải lùi (một giao dịch)
    const hvT = await hienVatMoi('Ly thiếu điểm', 500, 2);
    const kT = await khachMoi({ diem: 100 });
    const rT = await doiQuay(kT.sdt, hvT);
    k('D1e hiện vật còn 2, khách thiếu điểm → 400 KHONG_DU_DIEM; còn VẪN 2, không phiếu, điểm 100', la(rT, 400, 'KHONG_DU_DIEM') && await con(hvT) === 2
      && await so('SELECT COUNT(*) AS n FROM pos_doi_qua WHERE customer_phone = ?', [kT.sdt]) === 0 && await diem(kT.sdt) === 100,
      `${moTa(rT)} · còn ${await con(hvT)} · điểm ${await diem(kT.sdt)}`);
    // Vòng soát 1 (lỗi 3): ma_bam gắn theo khách — hai khách trùng ma_bam không chặn nhau (K5)
    const vT = await voucherMoi('Voucher trùng bấm', 10);
    const kU = await khachMoi({ diem: 50 }), kV = await khachMoi({ diem: 50 });
    const u1 = await doiQuay(kU.sdt, vT, { ma_bam: 'trung-hai-khach' }), u2 = await doiQuay(kV.sdt, vT, { ma_bam: 'trung-hai-khach' });
    k('D1f hai khách KHÁC nhau gửi cùng ma_bam → cả hai 200 (không DA_DOI_ROI oan), mỗi người trừ 10', la(u1, 200) && la(u2, 200)
      && await diem(kU.sdt) === 40 && await diem(kV.sdt) === 40, `${moTa(u1)} / ${moTa(u2)}`);
  }

  // ═════════════════════════════════════════════════════════════════════════
  muc('[B1 cũ / K5] POST /loyalty/redeem gọi đúng hàm đổi chung');
  {
    const vc = await voucherMoi('Voucher redeem cũ', 100);
    const hv = await hienVatMoi('Ly qua cửa cũ', 10, 3);
    const kh = await khachMoi({ diem: 500 });
    const dv = await goi('POST', '/pos/loyalty/redeem', { phone: kh.sdt, reward_id: vc }, { dv: true });
    const p = await phieuCuoi(kh.sdt);
    k('K5a App cũ (khoá dịch vụ, KHÔNG PIN) đổi voucher → 200, trả code / grant_id / points_left như cũ, CÓ phiếu pos_doi_qua (đi qua hàm chung)',
      la(dv, 200) && typeof dv.j.data?.code === 'string' && Number.isInteger(dv.j.data?.grant_id) && dv.j.data?.points_left === 400 && p?.ma === dv.j.data?.code,
      `${moTa(dv)} · ${JSON.stringify(dv.j.data)}`);
    const nvKhongPin = await goi('POST', '/pos/loyalty/redeem', { phone: kh.sdt, reward_id: vc });
    const nvPin = await goi('POST', '/pos/loyalty/redeem', { phone: kh.sdt, reward_id: vc, pin: PIN });
    k('Q2a nhân viên gọi /redeem cũ KHÔNG PIN → 400 PIN_KHONG_HOP_LE (không trừ); có PIN đúng → 200', la(nvKhongPin, 400, 'PIN_KHONG_HOP_LE') && la(nvPin, 200)
      && await diem(kh.sdt) === 300, `${moTa(nvKhongPin)} / ${moTa(nvPin)} · điểm ${await diem(kh.sdt)}`);
    const cuHv = await goi('POST', '/pos/loyalty/redeem', { phone: kh.sdt, reward_id: hv }, { dv: true });
    k('K5b /redeem cũ (chỉ voucher) đổi quà hiện vật → 403 QUA_DOI_O_QUAY, còn giữ 3', la(cuHv, 403, 'QUA_DOI_O_QUAY') && await con(hv) === 3, moTa(cuHv));
  }

  // ═════════════════════════════════════════════════════════════════════════
  muc('[B3/C1] App KH — token là khách; voucher đổi KHÔNG PIN; hiện vật chỉ ở quầy');
  {
    const vc = await voucherMoi('Voucher App', 100);
    const hv = await hienVatMoi('Ly App', 100, 5);
    const A = await khachMoi({ diem: 500 }), B = await khachMoi({ diem: 500 });
    const ds = await goi('GET', '/kh/qua', undefined, { tk: A.tk });
    const mV = (ds.j.data || []).find((q) => q.id === vc), mH = (ds.j.data || []).find((q) => q.id === hv);
    k('C1a GET /kh/qua → điểm 500, voucher doi_o app + mo_ta, hiện vật doi_o quay + con', la(ds, 200) && Number(ds.j.diem) === 500 && mV?.doi_o === 'app'
      && typeof mV?.mo_ta === 'string' && mH?.doi_o === 'quay' && Number(mH?.con) === 5, `${moTa(ds)} · ${JSON.stringify({ mV, mH })}`);
    const d = await goi('POST', `/kh/qua/${vc}/doi`, { ma_bam: 'app-1' }, { tk: A.tk });
    k('B3a App đổi voucher KHÔNG gửi PIN → 200, có mã, điểm A 400', la(d, 200) && typeof d.j.data?.ma === 'string' && d.j.data?.loai === 'voucher'
      && Number(d.j.data?.diem_con) === 400 && await diem(A.sdt) === 400, `${moTa(d)} · ${JSON.stringify(d.j.data)}`);
    const h = await goi('POST', `/kh/qua/${hv}/doi`, {}, { tk: A.tk });
    k('B3b App đổi quà hiện vật → 403 QUA_DOI_O_QUAY, lời "Quà này đổi tại quầy"; không trừ điểm, còn 5', la(h, 403, 'QUA_DOI_O_QUAY')
      && h.j.error === 'Quà này đổi tại quầy' && await diem(A.sdt) === 400 && await con(hv) === 5, moTa(h));
    const gia = await goi('POST', `/kh/qua/${vc}/doi`, { phone: B.sdt, customer_phone: B.sdt, sdt: B.sdt }, { tk: A.tk });
    k('C1b khách A gửi SĐT của B trong thân → đổi bằng điểm của A (A 300), B KHÔNG mất điểm (500), voucher vào ví A', la(gia, 200)
      && await diem(A.sdt) === 300 && await diem(B.sdt) === 500 && await so('SELECT COUNT(*) AS n FROM pos_voucher_grants WHERE customer_phone = ?', [B.sdt]) === 0,
      `${moTa(gia)} · A ${await diem(A.sdt)} · B ${await diem(B.sdt)}`);
    await doiQuay(B.sdt, hv);   // phiếu hiện vật của B
    const xemA = await goi('GET', `/kh/qua-da-doi?phone=${B.sdt}&sdt=${B.sdt}`, undefined, { tk: A.tk });
    const maB = (await phieuCuoi(B.sdt))?.ma;
    k('C1c A xem "quà đã đổi" (kể cả gửi ?phone=B) → chỉ phiếu của A, KHÔNG lộ mã phiếu của B', la(xemA, 200) && (xemA.j.data || []).length === 2
      && !(xemA.j.data || []).some((p) => p.ma === maB), `${moTa(xemA)} · ${(xemA.j.data || []).length} phiếu`);
    const diemTruoc = await diem(A.sdt);
    const lanh = await goi('POST', `/kh/qua/${vc}/doi`, {}, { tk: null });
    const sai = await goi('POST', `/kh/qua/${vc}/doi`, {}, { tk: jwt.sign({ id: A.id }, 'khoa-sai') });
    const doiThat = await goi('POST', `/kh/qua/${vc}/doi`, {}, { tk: A.tk });
    k('C1d không token / token sai → 401, không trừ điểm; cùng lúc token đúng thì đổi được (đối chứng)', lanh.status === 401 && sai.status === 401
      && la(doiThat, 200) && await diem(A.sdt) === diemTruoc - 100, `${moTa(lanh)} / ${moTa(sai)} / ${moTa(doiThat)}`);
    const bamDoi = await Promise.all([goi('POST', `/kh/qua/${vc}/doi`, { ma_bam: 'app-doi' }, { tk: A.tk }), goi('POST', `/kh/qua/${vc}/doi`, { ma_bam: 'app-doi' }, { tk: A.tk })]);
    k('C1e App bấm đôi (cùng ma_bam) → 1 lần 200, 1 lần DA_DOI_ROI', bamDoi.filter((r) => la(r, 200)).length === 1
      && bamDoi.filter((r) => la(r, 409, 'DA_DOI_ROI')).length === 1 && await diem(A.sdt) === 100, bamDoi.map(moTa).join(' / '));
  }

  // ═════════════════════════════════════════════════════════════════════════
  muc('[B4] Quà hiện vật chờ nhận — quầy + App thấy, "Đã giao quà"');
  {
    const hv = await hienVatMoi('Ly sứ B4', 900, 2);
    const kh = await khachMoi({ diem: 1000 });
    await doiQuay(kh.sdt, hv);
    const p = await phieuCuoi(kh.sdt);
    const quay = await goi('GET', `/pos/loyalty/qua/${kh.sdt}`);
    const app = await goi('GET', '/kh/qua-da-doi', undefined, { tk: kh.tk });
    const pq = (quay.j.da_doi || []).find((x) => x.id === p?.id), pa = (app.j.data || []).find((x) => x.ma === p?.ma);
    k('B4a quầy (da_doi) + App (/kh/qua-da-doi) cùng thấy phiếu "cho_nhan", cùng mã', pq?.trang_thai === 'cho_nhan' && pa?.trang_thai === 'cho_nhan'
      && pq?.ma === p?.ma && pa?.ten === 'Ly sứ B4', JSON.stringify({ pq, pa }));
    const g1 = await goi('POST', `/pos/loyalty/qua-da-doi/${p?.id}/giao`, {});
    const g2 = await goi('POST', `/pos/loyalty/qua-da-doi/${p?.id}/giao`, {});
    const sau = await db.queryOne('SELECT trang_thai, nhan_boi FROM pos_doi_qua WHERE id = ?', [p?.id]).catch(() => null);
    k('B4b "Đã giao quà" (nhân viên) → 200, da_nhan, ghi người giao; bấm lần 2 → 409 QUA_KHONG_GIAO_DUOC', la(g1, 200) && la(g2, 409, 'QUA_KHONG_GIAO_DUOC')
      && sau?.trang_thai === 'da_nhan' && sau?.nhan_boi === 'dd1_nv', `${moTa(g1)} / ${moTa(g2)} · ${JSON.stringify(sau)}`);
    const appSau = await goi('GET', '/kh/qua-da-doi', undefined, { tk: kh.tk });
    k('B4c App thấy "da_nhan" sau khi giao', (appSau.j.data || []).find((x) => x.ma === p?.ma)?.trang_thai === 'da_nhan', moTa(appSau));
    const kh2 = await khachMoi({ diem: 1000 });
    await doiQuay(kh2.sdt, hv);
    const p2 = await phieuCuoi(kh2.sdt);
    await datHan(p2.id, homQua);
    const g3 = await goi('POST', `/pos/loyalty/qua-da-doi/${p2.id}/giao`, {});
    k('B4d phiếu đã quá hạn → giao 409 QUA_KHONG_GIAO_DUOC (đã hoàn điểm)', la(g3, 409, 'QUA_KHONG_GIAO_DUOC'), moTa(g3));
    const vc = await voucherMoi('Voucher B4', 10);
    await doiQuay(kh2.sdt, vc);
    const pv = await phieuCuoi(kh2.sdt);
    const g4 = await goi('POST', `/pos/loyalty/qua-da-doi/${pv.id}/giao`, {});
    k('B4e phiếu voucher → giao 409 (chỉ quà hiện vật có "Đã giao")', la(g4, 409, 'QUA_KHONG_GIAO_DUOC'), moTa(g4));

    // Vòng soát 1 (nghi ngờ): trạng thái voucher ở "Quà đã đổi" — chua_dung / da_dung / hoan_diem (App + quầy)
    const vT = await voucherMoi('Voucher trạng thái', 10);
    const kh3 = await khachMoi({ diem: 100 });
    const ma = [];
    for (let i = 0; i < 3; i++) ma.push((await goi('POST', `/kh/qua/${vT}/doi`, { ma_bam: 'tt-' + i }, { tk: kh3.tk })).j.data?.ma);
    await db.run("UPDATE pos_voucher_grants SET status = 'used' WHERE UPPER(code) = UPPER(?)", [ma[1] || '']);   // như đơn đã dùng mã
    await datHan((await db.queryOne('SELECT id FROM pos_doi_qua WHERE ma = ?', [ma[2] || '']).catch(() => null))?.id, homQua);
    const ds3 = (await goi('GET', '/kh/qua-da-doi', undefined, { tk: kh3.tk })).j.data || [];
    const tt = ma.map((m) => ds3.find((x) => x.ma === m)?.trang_thai);
    const vi3 = (await goi('GET', '/kh/voucher?all=1', undefined, { tk: kh3.tk })).j.data || [];
    k('B4g voucher ở "Quà đã đổi": chưa dùng → chua_dung · đã dùng → da_dung · quá hạn chưa dùng → hoan_diem; ví hiện mã hoàn là "expired"',
      tt.join(',') === 'chua_dung,da_dung,hoan_diem' && vi3.find((v) => String(v.code).toUpperCase() === String(ma[2]).toUpperCase())?.status === 'expired',
      `${tt.join(',')} · ví ${vi3.find((v) => String(v.code).toUpperCase() === String(ma[2]).toUpperCase())?.status}`);
  }

  // ═════════════════════════════════════════════════════════════════════════
  muc('[B5] Hết hạn chưa dùng → hoàn điểm khi đọc, đúng MỘT lần');
  {
    const vc = await voucherMoi('Voucher B5', 100);
    const hv = await hienVatMoi('Ly B5', 200, 3);
    const kh = await khachMoi({ diem: 1000 });
    await doiQuay(kh.sdt, vc);
    const p = await phieuCuoi(kh.sdt);
    await datHan(p.id, homNay);
    await docDiemQuay(kh.sdt);
    k('B5a voucher hết hạn ĐÚNG hôm nay (còn dùng được hết ngày) → CHƯA hoàn', await soHoan(kh.sdt) === 0 && await diem(kh.sdt) === 900, `hoàn ${await soHoan(kh.sdt)}`);
    await datHan(p.id, homQua);
    const r = await docDiemQuay(kh.sdt);
    const g = await db.queryOne('SELECT status FROM pos_voucher_grants WHERE UPPER(code) = UPPER(?)', [p.ma]);
    k('B5b hết hạn hôm qua → đọc điểm thấy 1000 (một dòng hoan_qua +100, không hạn), voucher hoan_diem', r.j.points === 1000 && await soHoan(kh.sdt) === 1
      && g?.status === 'hoan_diem' && await so("SELECT COUNT(*) AS n FROM pos_point_transactions WHERE customer_phone = ? AND type = 'hoan_qua' AND points = 100 AND expires_at IS NULL", [kh.sdt]) === 1,
      `${moTa(r)} · điểm ${r.j.points} · hoàn ${await soHoan(kh.sdt)} · grant ${g?.status}`);
    await docDiemQuay(kh.sdt); await goi('GET', '/kh/qua-da-doi', undefined, { tk: kh.tk }); await goi('GET', `/pos/loyalty/qua/${kh.sdt}`);
    const vi = await goi('GET', '/kh/voucher?all=1', undefined, { tk: kh.tk });
    k('B5c đọc thêm 3 lần ở 3 cửa → vẫn MỘT dòng hoàn; ví App hiện voucher đó "expired" (không phải "used")', await soHoan(kh.sdt) === 1 && await diem(kh.sdt) === 1000
      && (vi.j.data || []).find((v) => v.code === p.ma)?.status === 'expired', `hoàn ${await soHoan(kh.sdt)} · ${(vi.j.data || []).find((v) => v.code === p.ma)?.status}`);

    await doiQuay(kh.sdt, hv);
    const ph = await phieuCuoi(kh.sdt);
    await datHan(ph.id, homQua);
    const conTruoc = await con(hv);
    await Promise.all([docDiemQuay(kh.sdt), goi('GET', '/kh/qua-da-doi', undefined, { tk: kh.tk }), goi('GET', '/kh/diem', undefined, { tk: kh.tk })]);
    k('B5d hiện vật chưa nhận quá hạn, BA lượt đọc song song → đúng MỘT dòng hoàn +200, còn +1 (Q3)', await soHoan(kh.sdt) === 2 && await diem(kh.sdt) === 1000
      && await con(hv) === conTruoc + 1, `hoàn ${await soHoan(kh.sdt)} · điểm ${await diem(kh.sdt)} · còn ${conTruoc} → ${await con(hv)}`);

    const kh2 = await khachMoi({ diem: 1000 });
    await doiQuay(kh2.sdt, hv);
    const daNhan = await phieuCuoi(kh2.sdt);
    await goi('POST', `/pos/loyalty/qua-da-doi/${daNhan.id}/giao`, {});
    await datHan(daNhan.id, homQua);
    await doiQuay(kh2.sdt, vc);
    const daDung = await phieuCuoi(kh2.sdt);
    await db.run("UPDATE pos_voucher_grants SET status = 'used', used_order_id = 999999, used_at = ? WHERE UPPER(code) = UPPER(?)", [getNow(), daDung.ma]);
    await datHan(daDung.id, homQua);
    await docDiemQuay(kh2.sdt);
    k('B5e hiện vật ĐÃ nhận / voucher ĐÃ dùng rồi quá hạn → KHÔNG hoàn', await soHoan(kh2.sdt) === 0 && await diem(kh2.sdt) === 700, `hoàn ${await soHoan(kh2.sdt)}`);

    // Q1: voucher dùng cho đơn → đơn huỷ trả voucher về ví (đúng câu tienDaTra.js) → điểm KHÔNG hoàn lúc đó; hết hạn sau → hoàn.
    const kh3 = await khachMoi({ diem: 100 });
    await doiQuay(kh3.sdt, vc);
    const p3 = await phieuCuoi(kh3.sdt);
    await db.run("UPDATE pos_voucher_grants SET status = 'used', used_order_id = 999998, used_at = ? WHERE UPPER(code) = UPPER(?)", [getNow(), p3.ma]);
    await db.run("UPDATE pos_voucher_grants SET status = 'available', used_order_id = NULL, used_at = NULL, so_tien_giam = NULL WHERE used_order_id = ?", [999998]);
    await docDiemQuay(kh3.sdt);
    const luocHuy = await soHoan(kh3.sdt);
    await datHan(p3.id, homQua);
    await docDiemQuay(kh3.sdt);
    k('B5f (Q1) voucher trả về ví vì huỷ đơn: lúc huỷ KHÔNG hoàn; hết hạn sau đó chưa dùng → hoàn 100', luocHuy === 0 && await soHoan(kh3.sdt) === 1
      && await diem(kh3.sdt) === 100, `lúc huỷ ${luocHuy} · sau hạn ${await soHoan(kh3.sdt)}`);

    // Voucher đang bị phiên chờ chuyển khoản giữ (Q16: dùng được sau hạn) → không hoàn.
    const kh4 = await khachMoi({ diem: 100 });
    await doiQuay(kh4.sdt, vc);
    const p4 = await phieuCuoi(kh4.sdt);
    const hetPhien = (await db.queryOne("SELECT strftime('%Y-%m-%dT%H:%M:%S', ?, '+10 minutes') AS t", [getNow()])).t;
    await db.run(`INSERT INTO pos_phien_thanh_toan (than, tong, phone, con_lai, cach, trang_thai, het_han, nguoi_tao, tao_luc)
      VALUES (?, 1000, ?, 1000, 'payos', 'cho', ?, 'thu', ?)`, [JSON.stringify({ vouchers: [p4.ma] }), kh4.sdt, hetPhien, getNow()]);
    await datHan(p4.id, homQua);
    await docDiemQuay(kh4.sdt);
    k('B5g voucher quá hạn nhưng đang giữ cho phiên chuyển khoản → KHÔNG hoàn, voucher vẫn available', await soHoan(kh4.sdt) === 0
      && (await db.queryOne('SELECT status FROM pos_voucher_grants WHERE UPPER(code) = UPPER(?)', [p4.ma]))?.status === 'available', `hoàn ${await soHoan(kh4.sdt)}`);

    // Dữ liệu CŨ: voucher đổi điểm trước bước 050 (không có phiếu pos_doi_qua) → không hoàn bất ngờ (LUAT §6.6).
    const kh5 = await khachMoi({ diem: 100 });
    const tx = await db.beginTransaction();
    const pt = Number((await tx.run("INSERT INTO pos_point_transactions (customer_phone, type, points, reason, created_by, created_at) VALUES (?, 'redeem', -100, 'Đổi quà cũ', 'thu', ?)", [kh5.sdt, getNow()])).lastInsertRowid);
    const cu = await phatVoucher(tx, mauTuQua({ name: 'Quà cũ', discount_type: 'fixed', discount_value: 5000, valid_days: 1 }), kh5.sdt, 'doi_diem', { reward_id: vc, point_tx_id: pt });
    await tx.commit();
    await db.run('UPDATE pos_voucher_grants SET expires_at = ? WHERE UPPER(code) = UPPER(?)', [homQua, cu.code]);
    await db.run('UPDATE pos_discount_codes SET valid_to = ? WHERE UPPER(code) = UPPER(?)', [homQua, cu.code]);
    await docDiemQuay(kh5.sdt);
    k('B5h voucher đổi TRƯỚC bản này (không phiếu pos_doi_qua), quá hạn → KHÔNG hoàn', await soHoan(kh5.sdt) === 0 && await diem(kh5.sdt) === 0, `hoàn ${await soHoan(kh5.sdt)}`);

    // Hoàn trước → đơn tới sau dùng voucher bằng ĐÚNG câu tiêu của orders.js → 0 dòng (loại trừ nhau qua status = 'available').
    const g6 = await db.queryOne('SELECT id FROM pos_voucher_grants WHERE UPPER(code) = UPPER(?)', [p.ma]);
    const tieu = await db.run("UPDATE pos_voucher_grants SET status = 'used', used_order_id = ?, used_at = ?, so_tien_giam = ? WHERE id = ? AND status = 'available'", [1, getNow(), 0, g6?.id ?? 0]);
    k('B5i voucher đã hoàn điểm → câu tiêu voucher của đơn (orders.js) đổi 0 dòng — không vừa hoàn vừa dùng', tieu.changes === 0, `changes ${tieu.changes}`);
  }

  // ═════════════════════════════════════════════════════════════════════════
  muc('[Q4] Bất biến đối soát (bat_bien.js I8) hiểu quà hiện vật + dòng hoàn');
  {
    const lech = async () => { try { return await BAT_BIEN.I8((sql, a = []) => db.query(sql, a), {}); } catch (e) { return [`I8 sập: ${e.message}`]; } };
    const l0 = await lech();
    k('Q4a toàn bộ đổi / hoàn của bài (hiện vật, voucher, hoan_qua) → I8 KHÔNG lệch', l0.length === 0, l0.slice(0, 4).join(' | '));
    const kh = await khachMoi({ diem: 10 });
    await db.run("INSERT INTO pos_point_transactions (customer_phone, type, points, reason, created_by, created_at) VALUES (?, 'redeem', -7, 'mồ côi', 'thu', ?)", [kh.sdt, getNow()]);
    await db.run("INSERT INTO pos_point_transactions (customer_phone, type, points, reason, created_by, created_at) VALUES (?, 'hoan_qua', 7, 'hoàn mồ côi', 'thu', ?)", [kh.sdt, getNow()]);
    const l1 = await lech();
    k('Q4b dòng redeem không quà trỏ tới + dòng hoan_qua không phiếu trỏ tới → I8 VẪN báo cả hai', l1.some((d) => d.includes(kh.sdt) && d.includes('đổi điểm'))
      && l1.some((d) => d.includes('hoan_qua')), l1.slice(0, 4).join(' | '));
  }

  // ═════════════════════════════════════════════════════════════════════════
  muc('[A2/B2/B4] Màn quầy (đọc mã nguồn client/src)');
  // ═════════════════════════════════════════════════════════════════════════
  muc('[Vòng soát 2] điểm hết hạn · điểm vừa đủ · hạn quà hiện vật · App không đọc kho quà của khách khác');
  {
    const vc = await voucherMoi('Voucher 300 VS2', 300);
    // điểm hết hạn: vế `expires_at > now` trong câu ghi trừ điểm
    const kh = await khachMoi({ diem: 100 });
    await db.run("INSERT INTO pos_point_transactions (customer_phone, type, points, expires_at, reason, created_by, created_at) VALUES (?, 'earn', 500, ?, 'thử điểm hết hạn', 'thu', ?)", [kh.sdt, homQua, getNow()]);
    const r = await doiQuay(kh.sdt, vc);
    const soRedeem = await so("SELECT COUNT(*) AS n FROM pos_point_transactions WHERE customer_phone = ? AND type = 'redeem'", [kh.sdt]);
    k('D1g điểm còn hạn 100 + điểm HẾT HẠN hôm qua 500, đổi quà 300 → 400 KHONG_DU_DIEM; không dòng redeem, không phiếu', la(r, 400, 'KHONG_DU_DIEM')
      && soRedeem === 0 && !(await phieuCuoi(kh.sdt)).id, `${moTa(r)} · redeem ${soRedeem}`);
    // biên: điểm VỪA BẰNG giá quà
    const kh3 = await khachMoi({ diem: 300 });
    const ds = await goi('GET', `/pos/loyalty/qua/${kh3.sdt}`);
    const m = (ds.j.data || []).find((q) => q.id === vc);
    const r3 = await doiQuay(kh3.sdt, vc);
    k('B2k điểm VỪA BẰNG giá quà (300/300) → du_diem true; đổi 200, còn 0 điểm', la(ds, 200) && m?.du_diem === true && la(r3, 200) && await diem(kh3.sdt) === 0,
      `${JSON.stringify(m)} · ${moTa(r3)}`);
    // hạn quà hiện vật (cũng là mốc hoàn điểm) theo valid_days của quà
    const hv7 = (await quaMoi({ name: 'Hộp trà 7 ngày', points_cost: 10, loai: 'hien_vat', con: 2, valid_days: 7 })).j.id;
    const kh4 = await khachMoi({ diem: 50 });
    const r4 = await doiQuay(kh4.sdt, hv7);
    const p4 = await phieuCuoi(kh4.sdt);
    const han7 = (await db.queryOne("SELECT date(?, '+7 day') AS d", [homNay])).d;
    k('B2l hạn quà hiện vật theo valid_days của quà: 7 ngày → hết hạn ' + han7 + ' (không mặc định 30)', la(r4, 200) && String(p4.het_han || '').slice(0, 10) === han7,
      `${moTa(r4)} · het_han ${p4.het_han}`);
    // App: khách lấy từ token, kể cả cửa ĐỌC (LUAT §4)
    const A = await khachMoi({ diem: 70 }), B = await khachMoi({ diem: 900 });
    const x = await goi('GET', `/kh/qua?phone=${B.sdt}&customer_phone=${B.sdt}`, undefined, { tk: A.tk });
    k('C1f App khách A gửi ?phone= của B vào GET /kh/qua → vẫn điểm của A (70), không phải B (900)', la(x, 200) && Number(x.j.diem) === 70,
      `${moTa(x)} · diem ${x.j.diem}`);
  }

  // ═════════════════════════════════════════════════════════════════════════
  muc('[Vòng soát 3] hoàn đúng chủ phiếu · giao ngày cuối hạn · PUT "Còn" sai dạng · I8 so SĐT');
  {
    // hoàn quà quá hạn: đọc điểm A chỉ hoàn phiếu của A; phiếu của B chờ tới lượt đọc B
    const hvH = await hienVatMoi('Túi trà hoàn VS3', 40, 5);
    const A = await khachMoi({ diem: 100 }), B = await khachMoi({ diem: 100 });
    await doiQuay(A.sdt, hvH);
    await doiQuay(B.sdt, hvH);
    const pA = await phieuCuoi(A.sdt), pB = await phieuCuoi(B.sdt);
    await datHan(pA.id, homQua);
    await datHan(pB.id, homQua);
    await docDiemQuay(A.sdt);
    const sau1 = { hA: await soHoan(A.sdt), hB: await soHoan(B.sdt), dA: await diem(A.sdt), dB: await diem(B.sdt),
      choB: (await db.queryOne('SELECT hoan_luc FROM pos_doi_qua WHERE id = ?', [pB.id || 0]).catch(() => ({ hoan_luc: 'gốc chưa có bảng' })))?.hoan_luc ?? null };
    k('B5j A và B cùng có quà quá hạn: đọc điểm A → chỉ hoàn phiếu A (A 100), B chưa hoàn (B 60, phiếu B chưa hoan_luc)',
      sau1.hA === 1 && sau1.hB === 0 && sau1.dA === 100 && sau1.dB === 60 && sau1.choB == null, JSON.stringify(sau1));
    await docDiemQuay(B.sdt);
    k('B5k tới lượt đọc B → hoàn phiếu B cho B (B 100), A vẫn đúng một dòng hoàn', await soHoan(B.sdt) === 1 && await diem(B.sdt) === 100
      && await soHoan(A.sdt) === 1, `B hoàn ${await soHoan(B.sdt)} · điểm B ${await diem(B.sdt)} · A hoàn ${await soHoan(A.sdt)}`);

    // giao quà đúng NGÀY CUỐI hạn (het_han = hôm nay): chưa quá hạn, chưa hoàn → giao được
    const C = await khachMoi({ diem: 100 });
    await doiQuay(C.sdt, hvH);
    const pC = await phieuCuoi(C.sdt);
    await datHan(pC.id, homNay);
    await docDiemQuay(C.sdt);
    const gC = await goi('POST', `/pos/loyalty/qua-da-doi/${pC.id}/giao`, {});
    k('B4h giao quà đúng ngày cuối hạn → 200 da_nhan, không hoàn điểm', la(gC, 200) && await soHoan(C.sdt) === 0
      && (await db.queryOne('SELECT trang_thai FROM pos_doi_qua WHERE id = ?', [pC.id || 0]).catch(() => null))?.trang_thai === 'da_nhan', moTa(gC));

    // PUT /rewards sửa "Còn": số âm / dạng mũ / số âm dạng số → 400, còn giữ nguyên; "7" → 200
    const hvP = await hienVatMoi('Ly sửa còn VS3', 10, 3);
    const p1 = await goi('PUT', `/pos/rewards/${hvP}`, { con: '-1' }, { tk: chu });
    const p2 = await goi('PUT', `/pos/rewards/${hvP}`, { con: '1e2' }, { tk: chu });
    const p3 = await goi('PUT', `/pos/rewards/${hvP}`, { con: -2 }, { tk: chu });
    const conGiua = await con(hvP);
    const p4 = await goi('PUT', `/pos/rewards/${hvP}`, { con: '7' }, { tk: chu });
    k('A1h PUT "Còn" "-1" / "1e2" / -2 → 400, còn VẪN 3; "7" → 200, còn 7', la(p1, 400) && la(p2, 400) && la(p3, 400) && conGiua === 3
      && la(p4, 200) && await con(hvP) === 7, `${[p1, p2, p3, p4].map(moTa).join(' / ')} · còn giữa ${conGiua}`);

    // I8 (màn Đối soát) so SĐT dòng điểm với SĐT phiếu — dòng hoàn / dòng đổi hiện vật ghi sang SĐT khác phải LỆCH
    const lech = async () => { try { return await BAT_BIEN.I8((sql, a = []) => db.query(sql, a), {}); } catch (e) { return [`I8 sập: ${e.message}`]; } };
    const khac = await khachMoi();
    const hoanA = (await db.queryOne('SELECT hoan_point_tx_id AS id FROM pos_doi_qua WHERE id = ?', [pA.id || 0]).catch(() => null))?.id ?? 0;
    await db.run('UPDATE pos_point_transactions SET customer_phone = ? WHERE id = ?', [khac.sdt, hoanA]);
    const l1 = await lech();
    k('Q4c dòng hoan_qua ghi sang SĐT khác SĐT phiếu → I8 báo đúng dòng đó', hoanA > 0 && l1.some((d) => d.includes(`dòng hoan_qua #${hoanA} `)),
      `#${hoanA} · ${l1.slice(0, 3).join(' | ')}`);
    const doiC = Number(pC.point_tx_id) || 0;
    await db.run('UPDATE pos_point_transactions SET customer_phone = ? WHERE id = ?', [khac.sdt, doiC]);
    const l2 = await lech();
    k('Q4d dòng đổi quà HIỆN VẬT ghi sang SĐT khác SĐT phiếu → I8 báo đúng dòng đó', doiC > 0 && l2.some((d) => d.includes(`dòng đổi điểm #${doiC} `)),
      `#${doiC} · ${l2.slice(0, 3).join(' | ')}`);
  }

  {
    const doc = (f) => { try { return fs.readFileSync(path.join(CLIENT_SRC, f), 'utf8'); } catch { return ''; } };
    const st = doc('pages/Settings.jsx'), dq = doc('components/DoiQua.jsx'), cu = doc('pages/Customers.jsx');
    k('A2a Kho quà: chọn Loại (voucher / hiện vật) + ô "Còn" + cột Loại, Còn', /loai/.test(st) && /hien_vat/.test(st) && />\s*Loại\s*</.test(st) && />\s*Còn\s*</.test(st));
    k('A2b ô trị giá giảm chỉ hiện khi quà KHÔNG phải hiện vật (nhánh vẽ theo loai)', /rewardForm\.loai\s*!==\s*'hien_vat'\s*&&/.test(st));
    // gọi qua utils/api.js (gốc /api/pos) → đường trong file là '/loyalty/doi-qua'
    k('B2i hộp đổi quà: khách nhập PIN bằng ManPin, gửi /loyalty/doi-qua (utils/api.js) kèm ma_bam', /import ManPin/.test(dq) && /import \{[^}]*\bapi\b[^}]*\} from '\.\.\/utils\/api'/.test(dq)
      && /api\.post\(\s*['`]\/loyalty\/doi-qua['`]\s*,\s*\{[^}]*\bpin\b[^}]*\bma_bam\b[^}]*\}/.test(dq) && !/\bfetch\(/.test(dq));
    // B4 "hiện ở hồ sơ khách": khối Quà chờ nhận vẽ NGOÀI nhánh {mo && (…)} của kho quà, và DoiQua đặt NGOÀI panel "Thêm…" (vòng soát 1)
    const viTri = (s, m) => { const i = s.search(m); return i < 0 ? Infinity : i; };
    k('B4f "Quà chờ nhận" + "Đã giao quà" gọi /qua-da-doi/…/giao, vẽ TRƯỚC nhánh kho quà; <DoiQua đứng TRƯỚC panel "them" của hồ sơ',
      /Đã giao quà/.test(dq) && /\/loyalty\/qua-da-doi\/\$\{[^}]+\}\/giao/.test(dq)
      // vòng soát 2: neo chuỗi JSX riêng (chú thích đầu file cũng có chữ "Quà chờ nhận"); khối mở bằng ĐÚNG điều kiện choNhan, không kèm `mo`
      && /\.filter\(\(p\) => p\.trang_thai === 'cho_nhan'\)/.test(dq)   // vòng soát 3: bộ lọc là hành vi — chỉ phiếu chưa giao, chưa hoàn
      && /\{choNhan\.length > 0 && \(\s*<div[^\n]*\n\s*<div[^\n]*🎁 Quà chờ nhận \(/.test(dq)
      && viTri(dq, /🎁 Quà chờ nhận \(/) < viTri(dq, /\{mo && \(/) && viTri(cu, /<DoiQua\b/) < viTri(cu, /panel === 'them' &&/));
    k('B2j màn Khách dùng DoiQua, KHÔNG còn gọi /loyalty/redeem không PIN', /<DoiQua\b/.test(cu) && !/loyalty\/redeem/.test(cu));
  }

  sv.close();
  console.log(`\n${hong ? C.do : C.xanh}${dat} đạt · ${hong} hỏng · tổng ${dat + hong}${C.het}`);   // dạng dòng tổng cổng A16 đọc
  fs.rmSync(THU_MUC, { recursive: true, force: true });
  process.exit(hong ? 1 : 0);
}

main().catch((e) => { noiLai(); console.error('BÀI SẬP:', e && e.stack); process.exit(2); });
