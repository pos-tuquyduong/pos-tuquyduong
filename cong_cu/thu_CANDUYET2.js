#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════════
 *  THỬ CAN-DUYET-2 — ba việc đang đòi PIN chủ quán đi qua hộp Cần duyệt: chỉnh số dư ví bằng tay (chinh_vi) · cấp / thu hồi hạng chỉ cấp
 *  (kim_cuong — KHOÁ "Chỉ chủ quán") · huỷ gift card (huy_gift). Xin → duyệt chạy ĐÚNG hàm của route cũ, một lần; quản lý cài "Quản lý hoặc chủ
 *  quán" làm thẳng bằng mật khẩu; route cũ giữ nguyên (K5).
 * ═══════════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ (gốc chưa có ba loại, cột du_lieu, nút "Gửi chủ quán duyệt"). Không Chromium: phần [T] đọc nguồn client.
 *  Chạy ở GỐC kho POS:   node cong_cu/thu_CANDUYET2.js   [--may-chu <bản sao server/>] [--src <bản sao client/src/>]  (đột biến viec/CAN-DUYET-2/dot_bien.py)
 *  Khuôn thu_VIECDUYET1.js: database.js + libsql thật trên kho TẠM (chỉ thay ketNoiKho — P8). Mục [C1]…[C4] ánh xạ Nghiệm thu của viec/CAN-DUYET-2/phieu.md
 *  (bảng ca: ke_hoach.md mục 3). [K5] = luồng hợp lệ phải KHÔNG bị chặn.
 * ═══════════════════════════════════════════════════════════════════════════════
 */
process.env.TZ = 'UTC';
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');

const GOC = path.join(__dirname, '..');
const thamSo = (ten, macDinh) => { const i = process.argv.indexOf(ten); return path.resolve(i > 0 ? process.argv[i + 1] : macDinh); };
const MAY_CHU = thamSo('--may-chu', path.join(GOC, 'server'));
const SRC = thamSo('--src', path.join(GOC, 'client', 'src'));
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_canduyet2_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const duongKN = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO },
};
const ngauNhien = () => crypto.randomBytes(12).toString('hex');
const KHOA_NV = 'thu_cd2_nv_' + ngauNhien();
process.env.JWT_SECRET = KHOA_NV;
process.env.KH_JWT_SECRET = 'thu_cd2_kh_' + ngauNhien();

let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const muc = (t) => console.log('\n' + t);
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
const imLang = () => { console.log = console.error = console.warn = () => {}; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };
const docSrc = (...p) => { try { return fs.readFileSync(path.join(SRC, ...p), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/[^\n]*/g, '$1'); } catch { return ''; } };

async function main() {
  // ═══════════════════════════════════════════════════════════════════ [T] tĩnh — chạy được trên cổng GitHub (không Chromium), đỏ trên gốc
  muc('[T] Nguồn client — nút cũ có "Gửi chủ quán duyệt", hộp vẽ mo_ta, cài đặt khoá Kim Cương, nhịp kêu theo loại');
  const vk = docSrc('components', 'ViKhach.jsx'), ch = docSrc('components', 'CapHang.jsx'), gk = docSrc('components', 'GiftCardKhach.jsx');
  const hp = docSrc('components', 'HoiPin.jsx'), xd = docSrc('components', 'xinDuyet.js'), api = docSrc('utils', 'api.js');
  const hd = docSrc('pages', 'Viec', 'HopDuyet.jsx'), cdv = docSrc('pages', 'Viec', 'CaiDatViec.jsx'), vn = docSrc('components', 'ViecNoi.jsx');
  k('T1 api.js: viecApi.xin(loai, du) gửi POST /viec/yeu-cau kèm loai', /xin: \(loai, du\) => api\.post\('\/viec\/yeu-cau', \{ loai, \.\.\.du \}\)/.test(api));
  k('T2 xinDuyet.js: useCachLam đọc cach_lam của /viec/tom-tat; guiXin gọi viecApi.xin', /export function useCachLam/.test(xd) && /cach_lam/.test(xd)
    && /export async function guiXin\(loai, du\)[\s\S]{0,80}viecApi\.xin\(loai, du\)/.test(xd)
    && /if \(!docChung \|\| docChung\.tk !== tk \|\| Date\.now\(\) - docChung\.luc > GIU_MS\)/.test(xd));   // soát vòng 2: đọc chung theo NGƯỜI đăng nhập
  // QUYEN-THEM-1 luật 12: Chỉnh ví xin được gửi một quản lý đã chọn (HopGuiDuyet) → nút "Gửi duyệt", không còn hứa "chủ quán"
  k('T3 ViKhach.jsx: nút Điều chỉnh hiện cả khi xin được / làm bằng mật khẩu; có nút "Gửi duyệt" (không "Gửi chủ quán duyệt") gọi guiXin(\'chinh_vi\'',
    /useCachLam\('chinh_vi'\)/.test(vk) && /Gửi duyệt/.test(vk) && !/Gửi chủ quán duyệt/.test(vk) && /guiXin\('chinh_vi'/.test(vk)
    && /\(hasPermission\('adjust_balance'\) \|\| cach === 'xin' \|\| cach === 'mat_khau'\) && <button[^>]*onClick=\{\(\) => mo\('chinh'\)\}>Điều chỉnh/.test(vk));
  k('T4 CapHang.jsx: khối cấp hiện khi có quyền HOẶC xin được; nút "Gửi chủ quán duyệt" gọi guiXin(\'kim_cuong\'', /useCachLam\('kim_cuong'\)/.test(ch)
    && /const hien = coQuyen \|\| cach === 'xin'/.test(ch) && /guiXin\('kim_cuong'/.test(ch) && /Gửi chủ quán duyệt/.test(ch));
  k('T5 GiftCardKhach.jsx: nút Huỷ mã cho chủ quán, người xin được, quản lý mật khẩu; xin qua guiXin(\'huy_gift\'', /useCachLam\('huy_gift'\)/.test(gk)
    && /t\.trang_thai === 'chua_nhap' && \(laChu \|\| cachHuy === 'xin' \|\| cachHuy === 'mat_khau'\) && <button/.test(gk) && /guiXin\('huy_gift'/.test(gk));
  // QUYEN-THEM-1: kiểu matKhau của HoiPin = PIN DUYỆT 6 số của quản lý; lỗi PIN duyệt (PIN_DUYET_SAI … QUA_NHIEU_LAN) báo dưới ô — vị từ ở components/loiPin.js
  const lp = docSrc('components', 'loiPin.js');
  k('T6 HoiPin.jsx: kiểu matKhau = PIN duyệt — lỗi PIN_DUYET_SAI / QUA_NHIEU_LAN báo dưới ô (loiPin.laLoiPinDuyet)', /matKhau/.test(hp)
    && /if \(matKhau \? laLoiPinDuyet\(e\) : laLoiPin\(e\)\) baoDuoiO\(e\)/.test(hp) && /laLoiPinDuyet = [^\n]*PIN_DUYET_SAI[^\n]*QUA_NHIEU_LAN/.test(lp));
  // ghép HUY-LIEN-2 11.12: dòng "Đã xử lý" vẽ tenDoiTuong cho loại huỷ đơn TRƯỚC nhánh in_gift / mo_ta
  k('T7 HopDuyet.jsx: thẻ chờ + dòng "Đã xử lý" của loại khác in_gift vẽ mo_ta', /\{y\.loai === 'in_gift' \? <b>[^\n]*: <b>\{y\.mo_ta\}<\/b>\}/.test(hd)
    && /\{(?:y\.loai === HUY \? tenDoiTuong\(y\) : )?y\.loai === 'in_gift' \? `gift card [^\n]*: y\.mo_ta\}/.test(hd) && /\{y\.loai === 'huy_gift' && <div[^\n]*Tiền KHÔNG tự hoàn/.test(hd));
  k('T8 CaiDatViec.jsx: ô "Ai duyệt" khoá theo khoaAiDuyet; ô "để biết" không còn chỉ in_gift', /disabled=\{!laChu \|\| !!l\.khoaAiDuyet\}/.test(cdv)
    && !/ma === 'in_gift' &&/.test(cdv) && /ma !== 'phieu_kho' && !l\.khoaAiDuyet/.test(cdv));
  k('T9 ViecNoi.jsx: kêu theo loại của id mới (cho_loai) — loại đầu tiên không im lặng; dải "để biết" vẽ mo_ta',
    /choMoi\.map\(\(id\) => t\.cho_loai\?\.\[id\][^\n]*\.find\(\(l\) => !t\.im\?\.\[l\]\)/.test(vn) && /d\.mo_ta/.test(vn) && !/t\.am\?\.in_gift/.test(vn));
  // soát vòng 1: làm thẳng ghi tiền → mã lượt bấm (ghiTien); mật khẩu KHÔNG vào khoá sessionStorage của ghiTien
  k('T10 api.js: lamThang qua api.ghiTien; vanTay bỏ pin, mat_khau lẫn pin_duyet; xinDuyet.lamBangMatKhau gọi viecApi.lamThang kèm pin_duyet (QUYEN-THEM-1)',
    /lamThang: \(loai, du\) => api\.ghiTien\('\/viec\/yeu-cau', \{ loai, \.\.\.du \}\)/.test(api)
    && /const vanTay = [^\n]*k === 'pin' \|\| k === 'mat_khau' \|\| k === 'pin_duyet' \? undefined/.test(api) && /viecApi\.lamThang\(loai, \{ \.\.\.du, pin_duyet: pinDuyet \}\)/.test(xd));
  // soát vòng 2: máy chủ trả `trung` ở đường mật khẩu → ViKhach theo CHONG-TRUNG-1 Câu 4 (đi qua xong: câu VÀNG, hộp vẫn mở) như đường PIN; huỷ gift báo "đã huỷ từ lần trước"
  k('T11 ViKhach.jsx: chinhMatKhau đi qua xong(...) (r.trung → câu vàng cauDaGhi, hộp mở); GiftCardKhach báo trung của huỷ bằng mật khẩu',
    /const chinhMatKhau = async \(matKhau\) => \{[\s\S]{0,200}await xong\(await lamBangMatKhau\('chinh_vi'/.test(vk)
    && /if \(r\.trung\) \{ setDaGhi\(await cauDaGhi\(/.test(vk)
    && /const r = await lamBangMatKhau\('huy_gift', du, mk\);\s*baoXong\(r\.trung \?/.test(gk));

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
  const R = (f) => require(path.join(MAY_CHU, 'routes', f));
  const app = express();
  app.use(express.json());
  for (const r of ['orders', 'wallets', 'membership', 'gift-card']) app.use('/api/pos/' + r, R(r + '.js'));
  app.use('/api/pos/viec', require(path.join(MAY_CHU, 'viec', 'duong.js')));
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api`;
  const T = require(path.join(MAY_CHU, 'viec', 'tinh.js'));
  const AM = require(path.join(MAY_CHU, 'utils', 'amThanh.js'));
  const XOA = require(path.join(MAY_CHU, 'utils', 'xoaTaiKhoan.js'));
  noiLai();

  const chu = await db.queryOne("SELECT id, username FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
  const ky = (id) => jwt.sign({ userId: id }, KHOA_NV, { expiresIn: '1h' });
  const nguoi = async (ten, vai, mk = 'x') => Number((await db.run("INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES (?, ?, ?, ?, 1)",
    [ten, mk === 'x' ? 'x' : bcrypt.hashSync(mk, 4), ten, vai])).lastInsertRowid);
  const tkChu = ky(chu.id), tkNv1 = ky(await nguoi('nv1_cd2', 'staff')), tkNv2 = ky(await nguoi('nv2_cd2', 'staff'));
  const tkQl = ky(await nguoi('ql_cd2', 'manager', MK_QL));
  // QUYEN-THEM-1 luật 8 (chủ quán duyệt 23.12): quản lý tự làm / duyệt bằng PIN DUYỆT 6 số (trường pin_duyet) — mật khẩu đăng nhập không còn nhận
  const PD_QL = '135791';
  try { await db.run("UPDATE pos_users SET pin_duyet_bam = ? WHERE username = 'ql_cd2'", [bcrypt.hashSync(PD_QL, 4)]); } catch { /* kho chưa có cột (bản trước QUYEN-THEM-1) */ }
  const goi = async (method, url, body, tk) => {
    const headers = body !== undefined ? { 'Content-Type': 'application/json' } : {};
    if (tk) headers.Authorization = 'Bearer ' + tk;
    imLang();
    try {
      const r = await fetch(goc + url, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined });
      let j = {}; try { j = JSON.parse(await r.text()) || {}; } catch { /* không phải JSON */ }
      return { status: r.status, j };
    } finally { noiLai(); }
  };
  const moTa = (r) => `HTTP ${r.status}${r.j.code ? ' · ' + r.j.code : ''}${r.j.error ? ' · ' + r.j.error : ''}`;
  const la = (r, status, code) => r.status === status && (code === undefined || r.j.code === code);
  const so = async (sql, p = []) => Number((await db.queryOne(sql, p).catch(() => null))?.n ?? -1);
  const chay = async (ten, fn) => { try { await fn(); } catch (e) { noiLai(); k(`${ten}: bài chạy hết mục`, false, e.message); } };
  // làm thẳng (có pin_duyet — QUYEN-THEM-1; trước là mat_khau) mà ca không tự đặt ma_gui → mã lượt bấm mới như quầy (api.ghiTien); ca muốn THIẾU mã thì đặt ma_gui: undefined
  const xin = (loai, du, tk = tkNv1) => goi('POST', '/pos/viec/yeu-cau',
    { loai, ...(du?.pin_duyet !== undefined && !('ma_gui' in du) ? { ma_gui: 'cd2-' + ngauNhien().slice(0, 12) } : {}), ...du }, tk);
  const duyet = (id, tk = tkChu, xac = { pin: PIN }) => goi('POST', `/pos/viec/yeu-cau/${id}/duyet`, xac, tk);
  const tuChoi = (id, tk = tkChu) => goi('POST', `/pos/viec/yeu-cau/${id}/tu-choi`, { ly_do: 'không cần' }, tk);
  const datCaiDat = (caiDat) => goi('PUT', '/pos/viec/cai-dat', { pin: PIN, cai_dat: caiDat }, tkChu);
  const yc = (id) => db.queryOne('SELECT * FROM pos_yeu_cau WHERE id = ?', [id]).catch(() => null);
  const soCho = (loai, sdt) => so("SELECT COUNT(*) AS n FROM pos_yeu_cau WHERE loai = ? AND khach_sdt = ? AND trang_thai = 'cho'", [loai, sdt]);
  const soDu = (sdt) => so('SELECT balance AS n FROM pos_wallets WHERE phone = ?', [sdt]);
  const soDong = (sdt) => so('SELECT COUNT(*) AS n FROM pos_balance_transactions WHERE customer_phone = ?', [sdt]);
  const soThe = (sdt) => so('SELECT COUNT(*) AS n FROM pos_membership_purchases WHERE customer_phone = ?', [sdt]);
  let soSdt = 0;
  const khach = async () => {
    const sdt = '09' + String(72000000 + (++soSdt)).padStart(8, '0');
    const r = await db.run('INSERT INTO pos_customers (phone, name, created_at) VALUES (?, ?, ?)', [sdt, 'Khách ' + sdt, getNow()]);
    return { sdt, id: Number(r.lastInsertRowid) };
  };
  const nap = (sdt, n) => goi('POST', '/pos/wallets/topup', { phone: sdt, amount: n, payment_method: 'cash' }, tkChu);
  const vi = (sdt, amount, reason = 'bù tiền thừa hôm qua') => ({ phone: sdt, amount, reason, customer_name: 'Khách thử' });

  // ═══════════════════════════════════════════════════════════════════
  muc('[C1] Ba loại mới trong LOAI — mặc định "Chỉ chủ quán", Kim Cương KHOÁ, một tiếng chung');
  await chay('C1', async () => {
    k('C1a LOAI đúng 12 loại theo thứ tự (danh sách trắng; huy_ho_khac từ DONVI-1b, huy_hoan_ngoai_may từ HUY-LIEN-2, giao_viec từ GIAO-VIEC-1 — ghép 11.12, lam_lai từ LAM-LAI-1, hoan_tien từ HOAN-TIEN-2, tang_tay từ TANG-TAY-1, vuot_cap_ma từ OTP-QUAY-2)', JSON.stringify(Object.keys(T.LOAI)) === '["in_gift","phieu_kho","chinh_vi","kim_cuong","huy_gift","huy_hoan_ngoai_may","huy_ho_khac","lam_lai","hoan_tien","tang_tay","vuot_cap_ma","giao_viec"]',
      JSON.stringify(Object.keys(T.LOAI)));
    const cd = (await goi('GET', '/pos/viec/cai-dat', undefined, tkChu)).j.cai_dat || {};
    k('C1b mặc định (không có dòng CSDL): ba loại mới "chu", hết hạn 240 phút; để biết ví 1 · Kim Cương 0 · huỷ gift 1; in_gift vẫn 30 phút',
      ['chinh_vi', 'kim_cuong', 'huy_gift'].every((m) => cd[m]?.ai_duyet === 'chu' && cd[m]?.het_han_phut === 240)
      && cd.chinh_vi.de_biet === 1 && cd.kim_cuong.de_biet === 0 && cd.huy_gift.de_biet === 1 && cd.in_gift?.het_han_phut === 30, JSON.stringify(cd));
    const a = await datCaiDat({ chinh_vi: { ai_duyet: 'ql' }, huy_gift: { ai_duyet: 'ql' } });
    k('C1c chủ quán + PIN đổi chỉnh ví / huỷ gift sang "Quản lý hoặc chủ quán" → 200, đọc lại ql', la(a, 200) && a.j.cai_dat?.chinh_vi?.ai_duyet === 'ql'
      && a.j.cai_dat?.huy_gift?.ai_duyet === 'ql', moTa(a));
    const b = await datCaiDat({ kim_cuong: { ai_duyet: 'ql' } });
    const doc = (await goi('GET', '/pos/viec/cai-dat', undefined, tkChu)).j;
    k('C1d đổi Kim Cương sang ql → 400 CAI_DAT_KHONG_HOP_LE, đọc lại vẫn chu', la(b, 400, 'CAI_DAT_KHONG_HOP_LE') && doc.cai_dat?.kim_cuong?.ai_duyet === 'chu', moTa(b));
    await db.run("INSERT OR REPLACE INTO pos_viec_cai_dat (loai, ai_duyet, de_biet, het_han_phut, im_ngoai_gio) VALUES ('kim_cuong', 'ql', 0, 240, 0)");
    const c = (await goi('GET', '/pos/viec/cai-dat', undefined, tkChu)).j;
    k('C1e dòng CSDL Kim Cương bị sửa tay thành ql → máy chủ vẫn đọc chu', c.cai_dat?.kim_cuong?.ai_duyet === 'chu', JSON.stringify(c.cai_dat?.kim_cuong));
    k('C1f màn cài đặt nhận cờ khoá của Kim Cương (loai.kim_cuong.khoaAiDuyet = chu); loại khác không khoá', c.loai?.kim_cuong?.khoaAiDuyet === 'chu'
      && !c.loai?.chinh_vi?.khoaAiDuyet && !c.loai?.huy_gift?.khoaAiDuyet);
    k('C1g một tiếng chung "duyet_tien" cho ba loại mới, có trong danh sách âm thanh', ['chinh_vi', 'kim_cuong', 'huy_gift'].every((m) => T.LOAI[m]?.am === 'duyet_tien')
      && AM.VIEC.some((v) => v.ma === 'duyet_tien'));
    await datCaiDat({ chinh_vi: { ai_duyet: 'chu' }, huy_gift: { ai_duyet: 'chu' } });
  });

  // ═══════════════════════════════════════════════════════════════════
  muc('[C2] Chỉnh ví tay — xin · một yêu cầu chờ · duyệt một lần · kiểm lại lúc duyệt · từ chối');
  await chay('C2-vi', async () => {
    const K = (await khach()).sdt, K2 = (await khach()).sdt, K3 = (await khach()).sdt, K4 = (await khach()).sdt;
    for (const s of [K, K2, K4]) await nap(s, 50000);
    const d0 = await soDong(K);
    const r1 = await xin('chinh_vi', vi(K, 10000));
    const y1 = r1.j.yeu_cau || {};
    k('C2 nhân viên xin chỉnh ví +10.000 → 200, yêu cầu chờ, du_lieu (số tiền, số dư lúc xin), mo_ta; ví CHƯA đổi', la(r1, 200) && r1.j.moi === true
      && y1.trang_thai === 'cho' && y1.du_lieu?.so_tien === 10000 && y1.du_lieu?.so_du === 50000 && /10\.000/.test(y1.mo_ta || '')
      && await soDu(K) === 50000 && await soDong(K) === d0, moTa(r1) + ' ' + JSON.stringify(y1));
    const r2 = await xin('chinh_vi', vi(K, 20000), tkNv2);
    k('C2 người khác xin tiếp cùng khách → cùng yêu cầu, moi:false, MỘT dòng chờ', la(r2, 200) && r2.j.yeu_cau?.id === y1.id && r2.j.moi === false
      && await soCho('chinh_vi', K) === 1, moTa(r2));
    const [a, b] = await Promise.all([xin('chinh_vi', vi(K2, 5000)), xin('chinh_vi', vi(K2, 5000), tkNv2)]);
    k('C2 hai người xin CÙNG LÚC cùng khách → một dòng chờ', la(a, 200) && la(b, 200) && a.j.yeu_cau?.id === b.j.yeu_cau?.id && await soCho('chinh_vi', K2) === 1,
      `${moTa(a)} / ${moTa(b)}`);
    const r3 = await xin('chinh_vi', vi(K3, 10000), tkQl);
    k('[K5] khách khác (quản lý xin khi "Chỉ chủ quán") → yêu cầu riêng, không chặn oan', la(r3, 200) && r3.j.moi === true && r3.j.yeu_cau?.id !== y1.id, moTa(r3));
    const sai = await Promise.all([xin('chinh_vi', vi(K4, 0)), xin('chinh_vi', vi(K4, 1000, 'ab')), xin('chinh_vi', vi('', 1000))]);
    k('C2 dữ liệu sai (số 0 · lý do 2 ký tự · không SĐT) → 400 đúng mã của route cũ, không dòng nào', la(sai[0], 400, 'SO_TIEN_KHONG_HOP_LE')
      && la(sai[1], 400, 'CAN_LY_DO') && la(sai[2], 400, 'SDT_KHONG_HOP_LE') && await soCho('chinh_vi', K4) === 0,
      sai.map(moTa).join(' / '));
    const am = await xin('chinh_vi', vi(K4, -60000));
    k('C2 xin trừ quá số dư khả dụng → 400 SO_DU_KHONG_DU, không dòng', la(am, 400, 'SO_DU_KHONG_DU') && await soCho('chinh_vi', K4) === 0, moTa(am));
    const tu = await xin('chinh_vi', vi(K4, 1000), tkChu);
    k('C2 chủ quán xin → 409 TU_LAM_DUOC (làm thẳng bằng PIN ở nút cũ)', la(tu, 409, 'TU_LAM_DUOC'), moTa(tu));
    const qlD = await duyet(y1.id, tkQl, { pin_duyet: PD_QL });
    // QUYEN-THEM-1 luật 12 (chủ quán duyệt): yêu cầu không chọn người duyệt → gửi chủ quán (nguoi_duyet_chon) — quản lý bị chặn ở cổng người duyệt, trước Cài đặt việc
    k('C4 quản lý duyệt chỉnh ví khi "Chỉ chủ quán" (yêu cầu gửi chủ quán — luật 12) → 403 NGUOI_DUYET_KHAC, ví không đổi', la(qlD, 403, 'NGUOI_DUYET_KHAC') && await soDu(K) === 50000, moTa(qlD));
    const nvD = await duyet(y1.id, tkNv2);
    k('C4 nhân viên duyệt → 403', nvD.status === 403, moTa(nvD));
    const [d1, d2] = await Promise.all([duyet(y1.id), duyet(y1.id)]);
    const dong = await db.query("SELECT * FROM pos_balance_transactions WHERE customer_phone = ? AND type = 'adjust' ORDER BY id", [K]);
    k('C2 chủ quán bấm Duyệt hai lần CÙNG LÚC → một 200 + một 409; ví +10.000 ĐÚNG một lần, một dòng sổ', [d1.status, d2.status].sort().join() === '200,409'
      && await soDu(K) === 60000 && dong.length === 1 && Number(dong[0].amount) === 10000, `${moTa(d1)} / ${moTa(d2)} · ${dong.length} dòng`);
    k('C2 dòng sổ ví ghi NGƯỜI DUYỆT, ghi chú có lý do + người xin + số yêu cầu', dong[0]?.created_by === chu.username
      && dong[0]?.notes === `bù tiền thừa hôm qua · xin: nv1_cd2, yêu cầu #${y1.id}`, JSON.stringify(dong[0]));
    const y1b = await yc(y1.id);
    k('C2 yêu cầu ghi cả người xin + người duyệt', y1b?.trang_thai === 'duyet' && y1b.nguoi_xin === 'nv1_cd2' && y1b.nguoi_xu_ly === chu.username, JSON.stringify(y1b));
    const lai = await duyet(y1.id);
    k('C2 bấm Duyệt lần nữa sau khi xong → 409 DA_XU_LY, ví không đổi', la(lai, 409, 'DA_XU_LY') && await soDu(K) === 60000, moTa(lai));
    // C4 / C5: quản lý (cài "Chỉ chủ quán") xin → chủ quán duyệt → ghi một lần
    const d3 = await duyet(r3.j.yeu_cau?.id);
    k('C4/C5 quản lý xin +10.000 → chủ quán Duyệt → ví +10.000, một dòng', la(d3, 200) && await soDu(K3) === 10000 && await soDong(K3) === 1, moTa(d3));
    // kiểm lại lúc duyệt: số dư đã đổi
    const yK2 = a.j.yeu_cau?.id;
    await nap(K2, 1000);
    const doi = await duyet(yK2);
    k('C2 số dư đổi sau lúc xin → 409 SO_DU_DA_DOI ("lúc xin 50.000đ, nay 51.000đ"), ví không đổi, yêu cầu VẪN chờ', la(doi, 409, 'SO_DU_DA_DOI')
      && /50\.000/.test(doi.j.error || '') && /51\.000/.test(doi.j.error || '') && await soDu(K2) === 51000 && (await yc(yK2))?.trang_thai === 'cho', moTa(doi));
    const dK2 = await soDong(K2);
    const tc = await tuChoi(yK2);
    k('C2 từ chối → 200, ví + sổ KHÔNG đổi', la(tc, 200) && (await yc(yK2))?.trang_thai === 'tu_choi' && await soDu(K2) === 51000 && await soDong(K2) === dK2, moTa(tc));
    const laiXin = await xin('chinh_vi', vi(K2, 5000));
    k('C2 sau từ chối xin lại được (khoá một-yêu-cầu-chờ nhả)', la(laiXin, 200) && laiXin.j.moi === true, moTa(laiXin));
    // âm quá khả dụng lúc duyệt (phần đang giữ cho phiên thanh toán tăng, số dư không đổi)
    const rAm = await xin('chinh_vi', vi(K4, -40000));
    await db.run(`INSERT INTO pos_phien_thanh_toan (than, tong, phone, giu_vi, con_lai, cach, het_han, nguoi_tao, tao_luc) VALUES ('{}', 20000, ?, 20000, 0, 'vi',
      '2099-01-01T00:00:00', 'thu', ?)`, [K4, getNow()]);
    const dAm = await duyet(rAm.j.yeu_cau?.id);
    k('C2 lúc duyệt khả dụng không đủ trừ → 400 SO_DU_KHONG_DU, ví không đổi, yêu cầu vẫn chờ', la(rAm, 200) && la(dAm, 400, 'SO_DU_KHONG_DU')
      && await soDu(K4) === 50000 && (await yc(rAm.j.yeu_cau?.id))?.trang_thai === 'cho', `${moTa(rAm)} / ${moTa(dAm)}`);
    await db.run("UPDATE pos_yeu_cau SET het_han = '2000-01-01T00:00:00' WHERE id = ?", [rAm.j.yeu_cau?.id]);
    const hh = await duyet(rAm.j.yeu_cau?.id);
    k('C2 yêu cầu quá hạn → 409 YEU_CAU_HET_HAN', la(hh, 409, 'YEU_CAU_HET_HAN'), moTa(hh));
    // route cũ giữ nguyên
    const nvCu = await goi('POST', '/pos/wallets/adjust', { ...vi(K, 1000), pin: PIN }, tkNv1);
    const chuKhongPin = await goi('POST', '/pos/wallets/adjust', vi(K, 1000), tkChu);
    const chuSaiPin = await goi('POST', '/pos/wallets/adjust', { ...vi(K, 1000), pin: '1111' }, tkChu);
    k('C4 gửi thẳng /wallets/adjust: nhân viên → 403; chủ quán thiếu / sai PIN → 400 PIN, ví không đổi', nvCu.status === 403 && chuKhongPin.status === 400
      && la(chuSaiPin, 400, 'PIN_CHU_QUAN_SAI') && await soDu(K) === 60000, `${moTa(nvCu)} / ${moTa(chuKhongPin)} / ${moTa(chuSaiPin)}`);
    const chuCu = await goi('POST', '/pos/wallets/adjust', { ...vi(K, -1000), pin: PIN }, tkChu);
    k('[K5] chủ quán ở quầy chỉnh ví bằng PIN như cũ → 200', la(chuCu, 200) && chuCu.j.balance === 59000 && await soDu(K) === 59000, moTa(chuCu));
    await db.run("UPDATE pos_permissions SET allowed = 1 WHERE role = 'staff' AND permission = 'adjust_balance'");
    const nvQuyen = await goi('POST', '/pos/wallets/adjust', { ...vi(K, 1000), pin: PIN }, tkNv1);
    await db.run("UPDATE pos_permissions SET allowed = 0 WHERE role = 'staff' AND permission = 'adjust_balance'");
    k('[K5] nhân viên được cấp quyền adjust_balance + PIN chủ quán → 200 như cũ', la(nvQuyen, 200) && await soDu(K) === 60000, moTa(nvQuyen));
    // khách tự xoá tài khoản khi còn yêu cầu chờ
    const kx = await khach();
    const rx = await xin('chinh_vi', vi(kx.sdt, 7000));
    imLang();
    const xoa = await XOA.xoaTaiKhoan({ id: kx.id, phone: kx.sdt }).catch((e) => ({ loi: e.message }));
    noiLai();
    const yx = await yc(rx.j.yeu_cau?.id);
    const dx = await duyet(rx.j.yeu_cau?.id);
    k('C2 khách xoá tài khoản → yêu cầu chờ thành "Từ chối — khách đã xoá tài khoản"; duyệt → 409 DA_XU_LY, KHÔNG đẻ lại ví', la(rx, 200) && xoa.daXoa === true
      && yx?.trang_thai === 'tu_choi' && yx.ly_do_tu_choi === 'Khách đã xoá tài khoản' && la(dx, 409, 'DA_XU_LY')
      && await so('SELECT COUNT(*) AS n FROM pos_wallets WHERE phone = ?', [kx.sdt]) === 0, `${JSON.stringify(xoa)} · ${JSON.stringify(yx)} · ${moTa(dx)}`);
  });

  // ═══════════════════════════════════════════════════════════════════
  muc('[C3] Quản lý khi cài "Quản lý hoặc chủ quán" làm thẳng bằng mật khẩu; tom-tat trả cach_lam');
  await chay('C3', async () => {
    const cl = async (tk) => (await goi('GET', '/pos/viec/tom-tat', undefined, tk)).j.cach_lam || {};
    const truoc = { chu: await cl(tkChu), ql: await cl(tkQl), nv: await cl(tkNv1) };
    k('C3 cach_lam khi "Chỉ chủ quán": chủ pin · quản lý xin · nhân viên xin (cả ba loại)', ['chinh_vi', 'kim_cuong', 'huy_gift'].every((m) => truoc.chu[m] === 'pin'
      && truoc.ql[m] === 'xin' && truoc.nv[m] === 'xin'), JSON.stringify(truoc));
    await datCaiDat({ chinh_vi: { ai_duyet: 'ql' }, huy_gift: { ai_duyet: 'ql' } });
    const sau = { ql: await cl(tkQl), nv: await cl(tkNv1) };
    k('C3 cài ql: quản lý chinh_vi / huy_gift = mat_khau, Kim Cương vẫn xin; nhân viên vẫn xin', sau.ql.chinh_vi === 'mat_khau' && sau.ql.huy_gift === 'mat_khau'
      && sau.ql.kim_cuong === 'xin' && sau.nv.chinh_vi === 'xin', JSON.stringify(sau));
    const K = (await khach()).sdt;
    await nap(K, 30000);
    const khong = await xin('chinh_vi', vi(K, 5000), tkQl);
    k('C3 quản lý (ql) xin mà không gõ mật khẩu → 409 TU_LAM_DUOC, không dòng', la(khong, 409, 'TU_LAM_DUOC') && await soCho('chinh_vi', K) === 0, moTa(khong));
    const saiMk = await xin('chinh_vi', { ...vi(K, 5000), pin_duyet: '000000' }, tkQl);
    k('C3 PIN duyệt sai → 400 PIN_DUYET_SAI, không ghi gì', la(saiMk, 400, 'PIN_DUYET_SAI') && await soDu(K) === 30000
      && await so('SELECT COUNT(*) AS n FROM pos_yeu_cau WHERE khach_sdt = ?', [K]) === 0, moTa(saiMk));
    // soát vòng 3: thân sai (không đọc CSDL) báo TRƯỚC mật khẩu như /adjust — gõ sai mật khẩu kèm thân sai không tốn lượt, không ghi
    const thanSai = await xin('chinh_vi', { ...vi(K, 5000, 'ab'), pin_duyet: '000000' }, tkQl);
    k('C3 cài ql: thân sai (lý do 2 ký tự) + PIN duyệt sai → 400 CAN_LY_DO trước PIN (không PIN_DUYET_SAI), không ghi', la(thanSai, 400, 'CAN_LY_DO')
      && await soDu(K) === 30000 && await so('SELECT COUNT(*) AS n FROM pos_yeu_cau WHERE khach_sdt = ?', [K]) === 0, moTa(thanSai));
    const thieuMa = await xin('chinh_vi', { ...vi(K, 5000), pin_duyet: PD_QL, ma_gui: undefined }, tkQl);
    k('C3 làm thẳng KHÔNG mã lượt bấm → 400 KHOA_GUI_SAI, không ghi (đường mới bắt buộc mã)', la(thieuMa, 400, 'KHOA_GUI_SAI') && await soDu(K) === 30000
      && await so('SELECT COUNT(*) AS n FROM pos_yeu_cau WHERE khach_sdt = ?', [K]) === 0, moTa(thieuMa));
    const MA_GUI = 'cd2-lam-thang-' + ngauNhien().slice(0, 8);
    const ok = await xin('chinh_vi', { ...vi(K, 5000), pin_duyet: PD_QL, ma_gui: MA_GUI }, tkQl);
    const dong = await db.query("SELECT * FROM pos_balance_transactions WHERE customer_phone = ? AND type = 'adjust'", [K]);
    const ycOk = await yc(Number(ok.j.yeu_cau?.id));
    k('C3 quản lý (ql) + mật khẩu đúng → làm ngay: ví +5.000 một dòng, sổ ghi quản lý; hộp có dòng "duyet" người xin = người duyệt', la(ok, 200)
      && ok.j.yeu_cau?.trang_thai === 'duyet' && ycOk?.nguoi_xin === 'ql_cd2' && ycOk?.nguoi_xu_ly === 'ql_cd2' && await soDu(K) === 35000
      && dong.length === 1 && dong[0].created_by === 'ql_cd2', moTa(ok));
    // soát vòng 2: kết quả làm thẳng được lưu vào pos_chong_trung (đi cả vào bản sao lưu) → danh sách trắng, KHÔNG SĐT / tên / số dư khách
    const luu = await db.queryOne('SELECT ket_qua FROM pos_chong_trung WHERE ma = ?', [MA_GUI]);
    k('C3 trả lời + kết quả lưu chống trùng chỉ { success, yeu_cau: { id, loai, trang_thai } } — không SĐT / tên khách', la(ok, 200)
      && JSON.stringify(Object.keys(ok.j).sort()) === '["success","yeu_cau"]' && JSON.stringify(Object.keys(ok.j.yeu_cau || {}).sort()) === '["id","loai","trang_thai"]'
      && typeof luu?.ket_qua === 'string' && !luu.ket_qua.includes(K) && !luu.ket_qua.includes('Khách thử'), JSON.stringify(ok.j) + ' · ' + luu?.ket_qua);
    // soát vòng 1 (K7): mất mạng sau khi ghi → quầy bấm lại ĐÚNG mã lượt bấm cũ → kết quả lần đầu, KHÔNG ghi thêm.
    // soát vòng 2: lần gửi lại gõ mật khẩu KHÁC — mật khẩu không thuộc thân băm, vẫn là "cùng lệnh"
    const lai = await xin('chinh_vi', { ...vi(K, 5000), pin_duyet: '999999', ma_gui: MA_GUI }, tkQl);
    k('C3 gửi lại lệnh làm thẳng cùng ma_gui → 200 trung, ví vẫn +5.000 một lần, một dòng sổ, một dòng yêu cầu', la(lai, 200) && lai.j.trung === true
      && lai.j.yeu_cau?.id === ok.j.yeu_cau?.id && await soDu(K) === 35000
      && await so("SELECT COUNT(*) AS n FROM pos_balance_transactions WHERE customer_phone = ? AND type = 'adjust'", [K]) === 1
      && await so("SELECT COUNT(*) AS n FROM pos_yeu_cau WHERE khach_sdt = ? AND trang_thai = 'duyet'", [K]) === 1, moTa(lai) + ' trung=' + lai.j.trung);
    // soát vòng 2 (K4): khoản TRỪ đúng bằng số dư — sau lần đầu khả dụng = 0; gửi lại phải nhận "đã làm", KHÔNG bị phép số dư chặn bằng lỗi
    const Kt = (await khach()).sdt;
    await nap(Kt, 7000);
    const MA_TRU = 'cd2-tru-' + ngauNhien().slice(0, 8);
    const tru1 = await xin('chinh_vi', { ...vi(Kt, -7000), pin_duyet: PD_QL, ma_gui: MA_TRU }, tkQl);
    const tru2 = await xin('chinh_vi', { ...vi(Kt, -7000), pin_duyet: PD_QL, ma_gui: MA_TRU }, tkQl);
    k('C3 trừ đúng bằng số dư rồi gửi lại cùng ma_gui → lần 2 200 trung (không 400 SO_DU_KHONG_DU), số dư 0, một dòng sổ', la(tru1, 200) && la(tru2, 200)
      && tru2.j.trung === true && await soDu(Kt) === 0
      && await so("SELECT COUNT(*) AS n FROM pos_balance_transactions WHERE customer_phone = ? AND type = 'adjust'", [Kt]) === 1, `${moTa(tru1)} / ${moTa(tru2)}`);
    const deBiet = (await goi('GET', '/pos/viec/tom-tat', undefined, tkChu)).j.de_biet || [];
    k('C4 (K4) chủ quán nhận "để biết" của lượt quản lý tự làm (loại chinh_vi, có mo_ta)', deBiet.some((d) => d.id === ok.j.yeu_cau?.id && d.loai === 'chinh_vi'
      && /5\.000/.test(d.mo_ta || '')), JSON.stringify(deBiet));
    const rNv = await xin('chinh_vi', { ...vi(K, 2000), nguoi_duyet: 'ql_cd2' });   // QUYEN-THEM-1 luật 12: nhân viên chọn quản lý này duyệt (chủ quán luôn duyệt được)
    const MA_CHO = 'cd2-dang-cho-' + ngauNhien().slice(0, 8);
    const dangCho = await xin('chinh_vi', { ...vi(K, 9000), pin_duyet: PD_QL, ma_gui: MA_CHO }, tkQl);
    k('C3 quản lý làm thẳng khi khách đang có yêu cầu chờ → 409 DANG_CHO_DUYET, không ghi', la(dangCho, 409, 'DANG_CHO_DUYET') && await soDu(K) === 35000, moTa(dangCho));
    const tuD = await duyet(rNv.j.yeu_cau?.id, tkNv1);
    const [q1, q2] = await Promise.all([duyet(rNv.j.yeu_cau?.id, tkQl, { pin_duyet: PD_QL }), duyet(rNv.j.yeu_cau?.id, tkChu)]);
    k('C3 cài ql: quản lý + chủ quán cùng duyệt → một 200; ví +2.000 đúng một lần', tuD.status === 403 && [q1.status, q2.status].sort().join() === '200,409'
      && await soDu(K) === 37000, `${moTa(q1)} / ${moTa(q2)}`);
    // soát vòng 2: lần làm thẳng LỖI trong giao dịch (409 DANG_CHO_DUYET) → rollback, KHÔNG lưu mã → hết chờ rồi bấm lại cùng mã = lệnh mới, làm được
    const choLai = await xin('chinh_vi', { ...vi(K, 9000), pin_duyet: PD_QL, ma_gui: MA_CHO }, tkQl);
    k('C3 lỗi trong giao dịch không lưu mã: hết yêu cầu chờ, gửi lại cùng ma_gui → 200 làm thật (không trung), ví +9.000', la(choLai, 200) && choLai.j.trung !== true
      && await soDu(K) === 46000 && await so("SELECT COUNT(*) AS n FROM pos_balance_transactions WHERE customer_phone = ? AND type = 'adjust'", [K]) === 3, moTa(choLai));
    const rQl = await xin('chinh_vi', vi(K, 1000), tkNv2);
    await datCaiDat({ chinh_vi: { ai_duyet: 'chu' }, huy_gift: { ai_duyet: 'chu' } });   // trả về mặc định cho các nhóm sau
    const Kr = (await khach()).sdt;   // khách riêng: không yêu cầu chờ nào — phép DUY NHẤT có thể chặn là cổng "cài ql" (K3)
    await nap(Kr, 30000);
    const mkChu = await xin('chinh_vi', { ...vi(Kr, 3000), pin_duyet: PD_QL }, tkQl);
    k('C3 cài lại "Chỉ chủ quán": quản lý gửi kèm mật khẩu → 403, không ghi', la(mkChu, 403) && await soDu(Kr) === 30000 && await soDu(K) === 46000
      && await so('SELECT COUNT(*) AS n FROM pos_yeu_cau WHERE khach_sdt = ?', [Kr]) === 0, moTa(mkChu));
    // soát vòng 2: quyền kiểm TRƯỚC mật khẩu — người không làm thẳng được gõ sai mật khẩu vẫn nhận 403, không tốn lượt gõ
    const mkSai = await xin('chinh_vi', { ...vi(Kr, 3000), pin_duyet: '000000' }, tkQl);
    k('C3 cài "Chỉ chủ quán": quản lý gõ SAI PIN duyệt → 403 KHONG_CO_QUYEN (không phải 400 PIN_DUYET_SAI)', la(mkSai, 403, 'KHONG_CO_QUYEN'), moTa(mkSai));
    // soát vòng 3 (K3): chốt quyền THỨ HAI trong giao dịch (xinViec) — đỡ trường hợp cài đặt đổi giữa route và giao dịch; route đã chặn trước nên gọi thẳng hàm
    const DLx = require(path.join(MAY_CHU, 'viec', 'duLieu.js'));
    const kx = typeof DLx.xinViec === 'function'
      ? await DLx.xinViec(db, { loai: 'chinh_vi', b: vi(Kr, 3000), nguoi: 'ql_cd2', vaiTro: 'manager', luc: getNow(), tuLam: true }) : null;
    k('C3 (K4) xinViec gọi thẳng: quản lý làm thẳng khi đang "Chỉ chủ quán" → loi 403 KHONG_CO_QUYEN, không ghi (chốt trong giao dịch)',
      kx?.loi?.[0] === 403 && kx.loi[1] === 'KHONG_CO_QUYEN' && await soDu(Kr) === 30000
      && await so('SELECT COUNT(*) AS n FROM pos_yeu_cau WHERE khach_sdt = ?', [Kr]) === 0, JSON.stringify(kx));
    // soát vòng 2: lần đầu đã làm khi còn "ql", chủ quán vừa đổi về "Chỉ chủ quán" → bấm lại cùng mã vẫn là "đã làm", không 403
    const laiSauDoi = await xin('chinh_vi', { ...vi(K, 5000), pin_duyet: PD_QL, ma_gui: MA_GUI }, tkQl);
    k('C3 gửi lại cùng ma_gui sau khi cài đặt đổi về "Chỉ chủ quán" → 200 trung, ví không đổi', la(laiSauDoi, 200) && laiSauDoi.j.trung === true
      && await soDu(K) === 46000, moTa(laiSauDoi));
    const cu = await goi('POST', '/pos/wallets/adjust', { ...vi(K, 1000), pin: PIN }, tkQl);
    k('[K5] route cũ /wallets/adjust giữ nguyên cổng: quản lý không quyền → 403', cu.status === 403, moTa(cu));
    await tuChoi(rQl.j.yeu_cau?.id);
  });

  // ═══════════════════════════════════════════════════════════════════
  muc('[C2-hang] Cấp / thu hồi hạng chỉ cấp — Kim Cương chỉ chủ quán duyệt, kiểm lại hạng lúc duyệt');
  await chay('C2-hang', async () => {
    const tier = async (ten, cach) => Number((await db.run(`INSERT INTO pos_membership_tiers (name, sort_order, is_active, cach_co, goi, created_at)
      VALUES (?, ?, 1, ?, '[]', ?)`, [ten, cach === 'chi_cap' ? 9 : 8, cach, getNow()])).lastInsertRowid);
    const KC = await tier('KC thử', 'chi_cap'), BAN = await tier('Bán thử', 'ban');
    const H1 = (await khach()).sdt, H2 = (await khach()).sdt, H3 = (await khach()).sdt, H4 = (await khach()).sdt;
    const cap = (sdt, du = {}) => ({ viec: 'cap', phone: sdt, tier_id: KC, so_thang: 3, ...du });
    const r1 = await xin('kim_cuong', cap(H1));
    k('C2 nhân viên xin cấp hạng chỉ cấp 3 tháng → 200 chờ, mo_ta có tên hạng; sổ thẻ chưa đổi', la(r1, 200) && r1.j.yeu_cau?.trang_thai === 'cho'
      && r1.j.yeu_cau?.du_lieu?.so_thang === 3 && /KC thử/.test(r1.j.yeu_cau?.mo_ta || '') && await soThe(H1) === 0, moTa(r1));
    const sai = await Promise.all([xin('kim_cuong', cap(H2, { so_thang: 61 })), xin('kim_cuong', cap(H2, { tier_id: BAN })),
      xin('kim_cuong', { viec: 'thu_hoi', phone: H2, tier_id: KC }), xin('kim_cuong', cap(H2, { viec: 'xoa' }))]);
    k('C2 số tháng 61 → SO_THANG_KHONG_HOP_LE · hạng bán → HANG_KHONG_PHAI_CHI_CAP · thu hồi khi không giữ → KHONG_CO_HANG_DE_THU_HOI · việc lạ → 400',
      la(sai[0], 400, 'SO_THANG_KHONG_HOP_LE') && la(sai[1], 400, 'HANG_KHONG_PHAI_CHI_CAP') && la(sai[2], 400, 'KHONG_CO_HANG_DE_THU_HOI') && sai[3].status === 400
      && await soCho('kim_cuong', H2) === 0, sai.map(moTa).join(' / '));
    const [a, b] = await Promise.all([xin('kim_cuong', cap(H2)), xin('kim_cuong', cap(H2, { so_thang: 6 }), tkNv2)]);
    k('C2 hai người xin CÙNG LÚC cấp hạng cho một khách → một dòng chờ', a.j.yeu_cau?.id === b.j.yeu_cau?.id && await soCho('kim_cuong', H2) === 1, `${moTa(a)} / ${moTa(b)}`);
    const ql = await duyet(r1.j.yeu_cau?.id, tkQl, { pin_duyet: PD_QL });
    k('C4 quản lý duyệt Kim Cương → 403 CAN_CHU_QUAN (kể cả dòng CSDL bị sửa thành ql)', la(ql, 403, 'CAN_CHU_QUAN') && await soThe(H1) === 0, moTa(ql));
    const mk = await xin('kim_cuong', { ...cap(H3), pin_duyet: PD_QL }, tkQl);
    k('C4 quản lý làm thẳng Kim Cương bằng mật khẩu → 403', la(mk, 403) && await soThe(H3) === 0, moTa(mk));
    const [d1, d2] = await Promise.all([duyet(r1.j.yeu_cau?.id), duyet(r1.j.yeu_cau?.id)]);
    const the = await db.query('SELECT * FROM pos_membership_purchases WHERE customer_phone = ?', [H1]);
    k('C2 chủ quán duyệt hai lần CÙNG LÚC → một 200; sổ thẻ ĐÚNG một dòng cap 3 tháng, người ghi = chủ quán', [d1.status, d2.status].sort().join() === '200,409'
      && the.length === 1 && the[0].loai === 'cap' && Number(the[0].so_thang) === 3 && the[0].created_by === chu.username, `${moTa(d1)} / ${moTa(d2)} · ${the.length}`);
    const rTh = await xin('kim_cuong', { viec: 'thu_hoi', phone: H1, tier_id: KC });
    const dTh = await duyet(rTh.j.yeu_cau?.id);
    k('C2 xin thu hồi khi khách đang giữ → duyệt → thêm một dòng thu_hoi', la(rTh, 200) && la(dTh, 200) && await soThe(H1) === 2
      && (await db.queryOne("SELECT COUNT(*) AS n FROM pos_membership_purchases WHERE customer_phone = ? AND loai = 'thu_hoi'", [H1])).n == 1, `${moTa(rTh)} / ${moTa(dTh)}`);
    // hạng đã đổi từ lúc xin: chủ quán cấp thẳng ở quầy trong lúc yêu cầu chờ
    await goi('POST', '/pos/membership/cap', { phone: H2, tier_id: KC, so_thang: 1, pin: PIN }, tkChu);
    const doi = await duyet(a.j.yeu_cau?.id);
    k('C2 khách đã được cấp sau lúc xin → 409 HANG_DA_DOI, sổ thẻ không thêm, yêu cầu vẫn chờ', la(doi, 409, 'HANG_DA_DOI') && await soThe(H2) === 1
      && (await yc(a.j.yeu_cau?.id))?.trang_thai === 'cho', moTa(doi));
    await goi('POST', '/pos/membership/cap', { phone: H3, tier_id: KC, so_thang: null, pin: PIN }, tkChu);
    const rH3 = await xin('kim_cuong', { viec: 'thu_hoi', phone: H3, tier_id: KC });
    await goi('POST', '/pos/membership/thu-hoi', { phone: H3, tier_id: KC, pin: PIN }, tkChu);
    const mat = await duyet(rH3.j.yeu_cau?.id);
    k('C2 khách đã bị thu hồi sau lúc xin → 400 KHONG_CO_HANG_DE_THU_HOI, sổ không thêm', la(rH3, 200) && la(mat, 400, 'KHONG_CO_HANG_DE_THU_HOI') && await soThe(H3) === 2,
      moTa(mat));
    const rH4 = await xin('kim_cuong', cap(H4));
    await db.run("UPDATE pos_membership_tiers SET cach_co = 'ban' WHERE id = ?", [KC]);
    const tat = await duyet(rH4.j.yeu_cau?.id);
    await db.run("UPDATE pos_membership_tiers SET cach_co = 'chi_cap' WHERE id = ?", [KC]);
    k('C2 hạng thôi "chỉ cấp" sau lúc xin → 400 HANG_KHONG_PHAI_CHI_CAP, không ghi', la(tat, 400, 'HANG_KHONG_PHAI_CHI_CAP') && await soThe(H4) === 0, moTa(tat));
    const tc = await tuChoi(rH4.j.yeu_cau?.id);
    k('C2 từ chối cấp hạng → sổ thẻ không đổi', la(tc, 200) && await soThe(H4) === 0, moTa(tc));
    const cu = await Promise.all([goi('POST', '/pos/membership/cap', { ...cap(H4), pin: PIN }, tkNv1), goi('POST', '/pos/membership/thu-hoi', { phone: H1, tier_id: KC, pin: PIN }, tkNv1),
      goi('POST', '/pos/membership/cap', { ...cap(H4), pin: '1111' }, tkChu)]);
    k('C4 gửi thẳng route cũ: nhân viên /cap, /thu-hoi → 403; chủ quán sai PIN → 400; không ghi', cu[0].status === 403 && cu[1].status === 403
      && la(cu[2], 400, 'PIN_CHU_QUAN_SAI') && await soThe(H4) === 0, cu.map(moTa).join(' / '));
    const ok = await goi('POST', '/pos/membership/cap', { ...cap(H4), pin: PIN }, tkChu);
    k('[K5] chủ quán cấp thẳng bằng PIN như cũ → 200', la(ok, 200) && await soThe(H4) === 1, moTa(ok));
  });

  // ═══════════════════════════════════════════════════════════════════
  muc('[C2-gift] Huỷ gift card qua Cần duyệt');
  await chay('C2-gift', async () => {
    const mg = await goi('POST', '/pos/gift-card/menh-gia', { pin: PIN, thu_tu: 0, ten: 'Gift 100k', khach_tra: 100000, vao_tk: 100000 }, tkChu);
    const KG = (await khach()).sdt;
    const don = await goi('POST', '/pos/orders', { customer_name: 'K', customer_phone: KG, items: [], payment_method: 'cash',
      gift_card: { menh_gia_id: mg.j.data?.id, so_luong: 5 }, cash_amount: 500000 }, tkNv1);
    const [G1, G2, G3, G4, G5] = await db.query('SELECT * FROM pos_gift_card WHERE order_id = ? ORDER BY id', [don.j.order?.id || 0]);
    if (!G5) { k('nền: bán 5 gift card', false, moTa(don)); return; }
    const huy = (id, du = {}) => ({ gift_id: id, ly_do: 'khách đổi ý', ...du });
    const daHuy = async (id) => (await db.queryOne('SELECT huy_luc FROM pos_gift_card WHERE id = ?', [id]))?.huy_luc != null;
    const r1 = await xin('huy_gift', huy(G1.id));
    k('C2 nhân viên xin huỷ thẻ → 200 chờ, 4 ký tự cuối, thẻ CHƯA huỷ', la(r1, 200) && r1.j.yeu_cau?.ma_cuoi === G1.ma.slice(-4) && !(await daHuy(G1.id)), moTa(r1));
    const sai = await Promise.all([xin('huy_gift', huy(G2.id, { ly_do: '' })), xin('huy_gift', huy(999999))]);
    k('C2 thiếu lý do → 400 GIFT_CAN_LY_DO; thẻ không có → 404 GIFT_KHONG_CO', la(sai[0], 400, 'GIFT_CAN_LY_DO') && la(sai[1], 404, 'GIFT_KHONG_CO'), sai.map(moTa).join(' / '));
    const [a, b] = await Promise.all([xin('huy_gift', huy(G3.id)), xin('huy_gift', huy(G3.id), tkNv2)]);
    k('C2 hai người xin huỷ CÙNG LÚC một thẻ → một dòng chờ', a.j.yeu_cau?.id === b.j.yeu_cau?.id
      && await so("SELECT COUNT(*) AS n FROM pos_yeu_cau WHERE loai = 'huy_gift' AND doi_tuong_id = ? AND trang_thai = 'cho'", [G3.id]) === 1);
    const ql = await duyet(r1.j.yeu_cau?.id, tkQl, { pin_duyet: PD_QL });
    k('C4 quản lý duyệt huỷ gift khi "Chỉ chủ quán" (yêu cầu gửi chủ quán — QUYEN-THEM-1 luật 12) → 403 NGUOI_DUYET_KHAC', la(ql, 403, 'NGUOI_DUYET_KHAC') && !(await daHuy(G1.id)), moTa(ql));
    const [d1, d2] = await Promise.all([duyet(r1.j.yeu_cau?.id), duyet(r1.j.yeu_cau?.id)]);
    const t1 = await db.queryOne('SELECT huy_boi, huy_ly_do FROM pos_gift_card WHERE id = ?', [G1.id]);
    k('C2 chủ quán duyệt hai lần CÙNG LÚC → một 200; thẻ huỷ, huy_boi = chủ quán, lý do có người xin', [d1.status, d2.status].sort().join() === '200,409'
      && t1?.huy_boi === chu.username && t1?.huy_ly_do === `khách đổi ý · xin: nv1_cd2, yêu cầu #${r1.j.yeu_cau?.id}`, `${moTa(d1)} / ${moTa(d2)} · ${JSON.stringify(t1)}`);
    const r2 = await xin('huy_gift', huy(G2.id));
    await goi('POST', '/pos/gift-card/nhap', { ma: G2.ma, phone: KG }, tkChu);
    const d3 = await duyet(r2.j.yeu_cau?.id);
    k('C2 thẻ đã nhập sau lúc xin → 409 GIFT_DA_NHAP, thẻ không huỷ, yêu cầu vẫn chờ', la(d3, 409, 'GIFT_DA_NHAP') && !(await daHuy(G2.id))
      && (await yc(r2.j.yeu_cau?.id))?.trang_thai === 'cho', moTa(d3));
    const tc = await tuChoi(a.j.yeu_cau?.id);
    k('C2 từ chối huỷ → thẻ không đổi', la(tc, 200) && !(await daHuy(G3.id)), moTa(tc));
    const cu = await Promise.all([goi('POST', `/pos/gift-card/${G4.id}/huy`, { ly_do: 'x', pin: PIN }, tkNv1), goi('POST', `/pos/gift-card/${G4.id}/huy`, { ly_do: 'x' }, tkChu)]);
    k('C4 gửi thẳng /gift-card/:id/huy: nhân viên → 403; chủ quán thiếu PIN → 400; thẻ không huỷ', cu[0].status === 403 && cu[1].status === 400 && !(await daHuy(G4.id)),
      cu.map(moTa).join(' / '));
    await datCaiDat({ huy_gift: { ai_duyet: 'ql' } });
    const MA_HUY = 'cd2-huy-' + ngauNhien().slice(0, 8);
    const mk = await xin('huy_gift', huy(G4.id, { pin_duyet: PD_QL, ma_gui: MA_HUY }), tkQl);
    k('C3 cài ql: quản lý huỷ thẳng bằng mật khẩu → thẻ huỷ, huy_boi = quản lý', la(mk, 200) && mk.j.yeu_cau?.trang_thai === 'duyet' && await daHuy(G4.id)
      && (await db.queryOne('SELECT huy_boi FROM pos_gift_card WHERE id = ?', [G4.id]))?.huy_boi === 'ql_cd2', moTa(mk));
    // soát vòng 2 (K4): thẻ đã huỷ bởi chính lần đầu — gửi lại cùng mã phải nhận "đã làm", không 409 GIFT_DA_HUY
    const mkLai = await xin('huy_gift', huy(G4.id, { pin_duyet: PD_QL, ma_gui: MA_HUY }), tkQl);
    k('C3 huỷ gift làm thẳng rồi gửi lại cùng ma_gui → 200 trung (không 409 GIFT_DA_HUY), một dòng yêu cầu', la(mkLai, 200) && mkLai.j.trung === true
      && await so("SELECT COUNT(*) AS n FROM pos_yeu_cau WHERE loai = 'huy_gift' AND doi_tuong_id = ?", [G4.id]) === 1, moTa(mkLai));
    await datCaiDat({ huy_gift: { ai_duyet: 'chu' } });
    const chuCu = await goi('POST', `/pos/gift-card/${G5.id}/huy`, { ly_do: 'x', pin: PIN }, tkChu);
    k('[K5] chủ quán huỷ thẳng bằng PIN như cũ → 200', la(chuCu, 200) && await daHuy(G5.id), moTa(chuCu));
  });

  // ═══════════════════════════════════════════════════════════════════
  muc('[C4-K4] Đường song song: tom-tat kêu loại mới, hộp không gãy, xin in gift vẫn chạy');
  await chay('K4', async () => {
    const K = (await khach()).sdt;
    const r = await xin('chinh_vi', vi(K, 4000));
    const tChu = (await goi('GET', '/pos/viec/tom-tat', undefined, tkChu)).j, tQl = (await goi('GET', '/pos/viec/tom-tat', undefined, tkQl)).j;
    const id = r.j.yeu_cau?.id;
    k('C4 (K4) tom-tat chủ quán có id yêu cầu ví + cho_loai = chinh_vi; quản lý (Chỉ chủ quán) không có', (tChu.cho_ids || []).includes(id)
      && tChu.cho_loai?.[id] === 'chinh_vi' && !(tQl.cho_ids || []).includes(id), JSON.stringify({ c: tChu.cho_ids, l: tChu.cho_loai }));
    // số đối tượng của yêu cầu theo SĐT là số thứ tự — cho TRÙNG id một thẻ gift có thật để hộp đọc nhầm thẻ thì lộ ra
    await db.run('UPDATE pos_yeu_cau SET doi_tuong_id = (SELECT MIN(id) FROM pos_gift_card) WHERE id = ?', [id]);
    const hop = await goi('GET', '/pos/viec/hop', undefined, tkChu);
    const the = (hop.j.cho || []).find((y) => y.id === id);
    k('C4 (K4) hộp Cần duyệt 200, thẻ ví có mo_ta + du_lieu, không đọc nhầm thẻ gift', la(hop, 200) && /4\.000/.test(the?.mo_ta || '') && the?.the_trang_thai == null
      && (hop.j.da_xu_ly || []).some((y) => y.loai === 'kim_cuong' && y.mo_ta), moTa(hop));
    const nv = await goi('GET', '/pos/viec/tom-tat', undefined, tkNv1);
    k('C4 nhân viên đọc tom-tat → 200, cach_lam có đủ năm loại (tang_tay từ TANG-TAY-1, vuot_cap_ma từ OTP-QUAY-2), không id nào để duyệt', la(nv, 200) && Object.keys(nv.j.cach_lam || {}).length === 5
      && (nv.j.cho_ids || []).length === 0, moTa(nv));
    const loaiLa = await xin('in_gift_gia', vi(K, 1));
    k('C4 loại lạ → 400 "Loại yêu cầu không có", không ghi', la(loaiLa, 400, 'YEU_CAU_KHONG_HOP_LE') && /Loại yêu cầu/.test(loaiLa.j.error || '')
      && await soCho('in_gift_gia', K) === 0, moTa(loaiLa));
    // chốt thứ hai (K4): route đã chặn loại lạ, nhưng kiemViec gọi thẳng với loại lạ + thân huỷ gift HỢP LỆ cũng phải trả lỗi, không rơi vào nhánh gift
    const DL = require(path.join(MAY_CHU, 'viec', 'duLieu.js'));
    const theKv = await db.queryOne('SELECT id FROM pos_gift_card WHERE nhap_luc IS NULL AND huy_luc IS NULL ORDER BY id DESC LIMIT 1');
    const kv = typeof DL.kiemViec === 'function' ? await DL.kiemViec(db, 'loai_la', { gift_id: theKv.id, ly_do: 'khách đổi ý' }, getNow()) : null;
    k('C4 (K4) kiemViec gọi thẳng với loại lạ + thân huỷ gift hợp lệ → loi 400 YEU_CAU_KHONG_HOP_LE', kv?.loi?.[0] === 400 && kv.loi[1] === 'YEU_CAU_KHONG_HOP_LE',
      JSON.stringify(kv));
    // soát vòng 1 (K4): dòng yêu cầu loại LẠ (dòng cũ / việc khác chưa gộp — vd huy_hoan_ngoai_may) trỏ vào một thẻ gift → duyệt KHÔNG được huỷ / in thẻ đó
    const theLa = await db.queryOne('SELECT id, lan_in FROM pos_gift_card WHERE nhap_luc IS NULL AND huy_luc IS NULL ORDER BY id DESC LIMIT 1');
    const lucLa = getNow();
    const rLa = await db.run(`INSERT INTO pos_yeu_cau (loai, doi_tuong_id, khach_sdt, ma_cuoi, ly_do_ma, ly_do, nguoi_xin, xin_luc, het_han)
      VALUES ('loai_la', ?, NULL, 'XXXX', 'khac', 'thử loại lạ', 'nv1_cd2', ?, '2999-01-01T00:00:00')`, [theLa.id, lucLa]);
    const dLa = await duyet(Number(rLa.lastInsertRowid));
    const sauLa = await db.queryOne('SELECT huy_luc, lan_in FROM pos_gift_card WHERE id = ?', [theLa.id]);
    k('C4 (K4) duyệt yêu cầu loại lạ → 400 YEU_CAU_KHONG_HOP_LE, thẻ gift KHÔNG bị huỷ / in, yêu cầu vẫn chờ', la(dLa, 400, 'YEU_CAU_KHONG_HOP_LE')
      && sauLa?.huy_luc == null && Number(sauLa?.lan_in || 0) === Number(theLa.lan_in || 0) && (await yc(Number(rLa.lastInsertRowid)))?.trang_thai === 'cho', moTa(dLa) + ' ' + JSON.stringify(sauLa));
  });

  noiLai();
  console.log(`\nCAN-DUYET-2: ${dat} đạt · ${hong} hỏng · tổng ${dat + hong} ca`);
  sv.close();
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ }
  process.exit(hong ? 1 : 0);
}

main().catch((e) => { noiLai(); console.error('✖ Bài thử sập:', e.stack || e.message); process.exit(2); });
