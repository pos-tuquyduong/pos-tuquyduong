#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ CHU-KHACH-1 — chữ POS in / gửi cho KHÁCH nằm trong Cài đặt (đợt 1): danh mục một nguồn, mặc định = chữ cũ, cửa sửa + xem trước, quyền
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRÊN CODE CHƯA VÁ (chưa có danh mục, chỗ dựng còn chuỗi cứng, chưa có cửa /settings/chu-khach, chưa có quyền).
 *  Chạy ở GỐC kho POS:   node cong_cu/thu_CHUKHACH1.js [--may-chu <thư mục server của bản sao đột biến>]   (client/src cạnh server/)
 *
 *  A  TĨNH (không cần Chromium, không cần kho): chỗ dựng trong bảng kê không còn chuỗi cứng; đường đọc cài đặt in của trạm có khoá chu_khach_, bill App
 *     (ra /api/kh) KHÔNG có;
 *     cửa có cổng sua_chu_khach, đặt trước GET /:key; quyền trong danhSachQuyen (0/0); thẻ màn + 6 nhóm.
 *  B  HÀM THUẦN của quầy (esbuild, file thật): mặc định = chữ cũ (so BẰNG, chữ viết TAY); cài đặt → chữ mới; ô trống → mặc định; kiemChuKhach.
 *  C  MÁY CHỦ THẬT (database.js + libsql trên kho TẠM, khuôn thu_QUANTT1.js): cửa PUT / xem-trước, 400 + code, 403 quyền, PUT /settings song song,
 *     luật nội dung chuyển khoản + khoá đọc ngược bằng docNoiDung thật, nhãn màn khách.
 *  D  ĐƯỜNG THẬT: màn khách baoPhien (máy tính đơn giả số cố định), QR taoPhien (SePay: quầy dùng mẫu, App giữ chuỗi chuẩn), đầu ra dongHoaDonKhach
 *     (bill App giữ mặc định) và tramNhan (trạm in mang chữ đã sửa).
 *  So HTTP status + `code` (E12) — không dò câu lỗi.
 * ═══════════════════════════════════════════════════════════════════════════
 */
process.env.TZ = 'UTC';
const fs = require('fs');
const os = require('os');
const path = require('path');

const GOC = path.join(__dirname, '..');
const iMC = process.argv.indexOf('--may-chu');
const MAY_CHU = path.resolve(iMC > 0 ? process.argv[iMC + 1] : path.join(GOC, 'server'));
const CLIENT = path.join(MAY_CHU, '..', 'client', 'src');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_chukhach1_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
const duongKN = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
require.cache[duongKN] = {
  id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO },
};
const KHOA_NV = 'thu_chukhach1_nv_' + Date.now();
process.env.JWT_SECRET = KHOA_NV;
process.env.KH_JWT_SECRET = 'thu_chukhach1_kh_' + Date.now();
process.env.POS_SERVICE_API_KEY = 'khoa_dich_vu_thu_chukhach1';

let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const muc = (t) => console.log('\n' + t);
const logGoc = console.log, loiGoc = console.error, canhGoc = console.warn;
const imLang = () => { console.log = () => {}; console.error = () => {}; console.warn = () => {}; };
const noiLai = () => { console.log = logGoc; console.error = loiGoc; console.warn = canhGoc; };
const doc = (duong) => { try { return fs.readFileSync(duong, 'utf8'); } catch { return ''; } };
const js = (x) => JSON.stringify(x);
const chay = async (ten, fn) => { try { await fn(); } catch (e) { noiLai(); k(`${ten}: bài chạy hết mục`, false, e.message); } };
/** Bỏ chú thích (// … và /* … *\/) để phép tĩnh chỉ soi MÃ. */
const boChuThich = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/.*$/gm, '$1');
/** Thân một hàm theo tên (từ "function ten" tới hàm cấp đỉnh kế tiếp). */
const thanHam = (s, ten) => { const i = s.indexOf(`function ${ten}`); if (i < 0) return ''; const j = s.slice(i + 1).search(/\n(export |async |)(function |const [A-Za-z_]+ = )/); return s.slice(i, j < 0 ? undefined : i + 1 + j); };

/** Dựng nhiều tệp .js THẬT của quầy trong một gói (esbuild) → module. */
async function dungGoi(noiDung) {
  const esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
  const kq = await esbuild.build({ stdin: { contents: noiDung, resolveDir: GOC, loader: 'js' }, bundle: true, write: false, format: 'cjs', platform: 'node', logLevel: 'silent' });
  const mo = { exports: {} };
  new Function('module', 'exports', 'require', kq.outputFiles[0].text)(mo, mo.exports, require);
  return mo.exports;
}

// Chữ HÔM NAY (trước CHU-KHACH-1) — viết TAY từ code gốc c26f944, không đọc từ danh mục (K3: trọng tài không chép công thức)
const CU = { khach_le: 'Khách lẻ', cam_on_le: 'Cảm ơn quý khách!', voucher: 'Voucher VC1', ma_ahamove: 'Mã Ahamove', giam_ship: 'Giảm phí giao', ma_gd: 'Mã GD',
  giao: 'GIAO HÀNG: 12 Phố Huế', tem_lan: 'IN LẠI · LẦN 2', tem_dau_le: 'Chào quý khách' };
const CHUAN = 'TQDDEC08 HD0016';   // noiDungCk({ ngay: '2026-12-08', kenh: 'HD', so: 16 })

// Hoá đơn khách lẻ đủ các dòng của bảng kê (đúng hình dạng GET /hoa-don/:id)
const HD_LE = {
  quan: { ten: '', dia_chi: '', sdt: '' },
  don: { id: 1, code: 'ORD-20261208-HD0016', so_bill: 'HD0016', gio: '2026-12-08T09:30:00', nhan_vien: 'Thu', trang_thai: 'completed', ma_gd: 'FT123' },
  khach: { ten: 'Khách lẻ', sdt_che: '', la_khach_le: true, hang: null, phan_tram: null },
  mon: [{ so_luong: 1, ten: 'Trà', ghi_chu: '', gia_goc: 50000, gia_hang: null, thanh_tien_goc: 50000, thanh_tien: 50000 }],
  tien: { gia_goc: 50000, giam_hang: 0, giam_flash: 0, giam_ma: 20000, vouchers: [{ ma: 'VC1', so_tien: 20000 }], phi_giao: 10000, giam_ship: 5000, tong: 40000 },
  giao: { dia_chi: '12 Phố Huế', giam_aha: 8000 },
  thanh_toan: [{ loai: 'chuyen_khoan', so_tien: 40000 }], khach_dua: 0, tra_lai: 0, diem: null, ma_nhan_diem: null, so_lan_in: 1,
};
const DON_TEM = { code: 'ORD-20261208-HD0016', created_at: '2026-12-08T09:30:00', customer_name: 'Khách lẻ', customer_phone: '', items: [{ product_id: 1, product_code: 'T', product_name: 'Trà', quantity: 1 }] };

async function main() {
  // ── A · TĨNH ───────────────────────────────────────────────────────────────
  muc('A · chỗ dựng không còn chuỗi cứng; đường đọc song song; cửa + quyền + màn');
  const hd = boChuThich(doc(path.join(CLIENT, 'utils', 'hoaDon.js')));
  const dhd = thanHam(hd, 'dungHoaDon');
  k('A1 danh mục một nguồn client/src/utils/chuKhach.js có mặt', doc(path.join(CLIENT, 'utils', 'chuKhach.js')).includes('export'));
  const conHd = ["'Khách lẻ'", "'quý khách'", '`Voucher ${', "'Mã Ahamove'", "'Giảm phí giao'", "'Mã GD'", '`GIAO HÀNG: ${'].filter((x) => (dhd + thanHam(hd, 'chuTem')).includes(x));   // chỉ hai hàm dựng (hoá đơn MẪU xem trước có "Khách lẻ" là dữ liệu)
  k('A2 hoaDon.js (dungHoaDon / chuTem): hết 7 chuỗi cứng của bảng kê', dhd.length > 0 && conHd.length === 0, 'còn: ' + conHd.join(' '));
  const ip = boChuThich(doc(path.join(CLIENT, 'utils', 'inPhieu.js')));
  k('A3 inPhieu.js: nhãn tem in lại hết "· LẦN ${lan}" viết cứng', ip.includes('dungTem') && !ip.includes('LẦN ${lan}'));
  const mk = boChuThich(doc(path.join(MAY_CHU, 'utils', 'manKhach.js')));
  const conMk = ["'Giờ vàng'", "'Ưu đãi'", '`Mã ${', "'Hạng thành viên'", '`Hạng ${', 'Voucher giảm'].filter((x) => mk.includes(x));
  k('A4 manKhach.js (dòng giảm màn khách): hết 6 chuỗi cứng', mk.includes('dungTuThan') && conMk.length === 0, 'còn: ' + conMk.join(' '));
  const gc = boChuThich(doc(path.join(MAY_CHU, 'utils', 'giuCho.js')));
  k('A5 giuCho.js: QR không còn nhận thẳng noi_dung lưu (qua mẫu nội dung CK)', gc.includes('taoQr(') && !/noiDung:\s*phien\.noi_dung/.test(gc) && /noiDungQr\(/.test(gc));
  const hdi = boChuThich(doc(path.join(MAY_CHU, 'utils', 'hangDoiIn.js'))), dho = boChuThich(doc(path.join(MAY_CHU, 'utils', 'dongHoaDon.js')));   // bỏ chú thích: lời nhắc không phải câu đọc
  k('A6 trạm in (hangDoiIn docCaiDatIn) đọc khoá chu_khach_; bill App (dongHoaDon docCaiDat — ra /api/kh) KHÔNG đọc (phiếu: không đổi /api/kh — đầu ra hàm thật ở D5)',
    /chu\\*_khach/.test(thanHam(hdi, 'docCaiDatIn')) && !/chu\\*_khach/.test(thanHam(dho, 'docCaiDat')));
  const st = doc(path.join(MAY_CHU, 'routes', 'settings.js')), ck = doc(path.join(MAY_CHU, 'routes', 'chu-khach.js'));
  const iDung = st.indexOf("router.use('/chu-khach', require('./chu-khach'))"), iKey = st.indexOf("router.get('/:key'");
  const congPut = /router\.put\('\/', authenticate, checkPermission\('sua_chu_khach'\)/.test(ck), congXem = /router\.post\('\/xem-truoc', authenticate, checkPermission\('sua_chu_khach'\)/.test(ck);
  k('A7 settings.js gắn /chu-khach TRƯỚC GET /:key; routes/chu-khach.js: PUT / + POST /xem-truoc đều có cổng sua_chu_khach', iDung > 0 && iDung < iKey && congPut && congXem,
    js([iDung, iKey, congPut, congXem]));
  let quyen = null;
  try { quyen = require(path.join(MAY_CHU, 'utils', 'danhSachQuyen.js')).QUYEN.find((q) => q.key === 'sua_chu_khach'); } catch { /* thiếu */ }
  k('A8 quyền sua_chu_khach trong danhSachQuyen: quản lý 0 · nhân viên 0 (mặc định TẮT)', !!quyen && quyen.mac_dinh.manager === 0 && quyen.mac_dinh.staff === 0, js(quyen));
  const the = doc(path.join(CLIENT, 'pages', 'CaiDat', 'theCaiDat.js')), man = doc(path.join(CLIENT, 'pages', 'CaiDat', 'ChuKhach.jsx'));
  k('A9 thẻ Cài đặt chuKhach (quyền sua_chu_khach) + Settings.jsx vẽ màn', /chuKhach:\s*'sua_chu_khach'/.test(the) && /tab === 'chuKhach'/.test(doc(path.join(CLIENT, 'pages', 'Settings.jsx'))) && man.length > 0);
  const canMan = ['<HoaDonTo to={dungHoaDon(HD_MAU, caiDatXem', "dungTem(DON_TEM, {}, { khong_pha: [] }, nhan === 'quay', caiDatXem", '<VungTrang viec={{', "api.post('/settings/chu-khach/xem-truoc'", "api.put('/settings/chu-khach'",
    "setChu((c) => ({ ...c, [m.khoa]: '' }))", 'Về chữ mặc định', 'NHOM_CHU_KHACH.map(', "m.khoa === 'ck' ? daiCk("].filter((x) => !man.includes(x));
  k('A9b màn Chữ gửi khách: xem trước bằng hàm dựng THẬT (dungHoaDon + HoaDonTo, dungTem, cửa xem-trước), nút "Về chữ mặc định" từng ô, vẽ theo 6 nhóm, ô CK đếm sau khi điền mã', canMan.length === 0, 'thiếu: ' + canMan.join(' | '));
  k('A10 bộ kiểm (npm test) chạy bài này', doc(path.join(MAY_CHU, '..', 'kiem_tra_truoc_khi_giao.js')).includes("chayBaiThat('cong_cu/thu_CHUKHACH1.js')"));

  // ── B · HÀM THUẦN CỦA QUẦY ───────────────────────────────────────────────
  muc('B · mặc định = chữ cũ; cài đặt → chữ mới; ô trống → mặc định; luật ô');
  await chay('B', async () => {
    const P = await dungGoi(`export * from ${js(path.join(CLIENT, 'utils', 'hoaDon.js'))}; export { dungTem } from ${js(path.join(CLIENT, 'utils', 'inPhieu.js'))};
      export * as CK from ${js(path.join(CLIENT, 'utils', 'chuKhach.js'))};`);
    const to = (s) => P.dungHoaDon(HD_LE, s, { lien: 'khach' });
    const ten = (t, khoa) => [...t.tien, ...t.thanh_toan].find((d) => d.khoa === khoa)?.ten;
    const bo = (t) => [t.dau.khach, t.chan.find((c) => c.khoa === 'cam_on')?.chu, ten(t, 'voucher'), ten(t, 'ma_ahamove'), ten(t, 'giam_ship'), ten(t, 'ma_gd'), t.dau.giao];
    const CU_BO = [CU.khach_le, CU.cam_on_le, CU.voucher, CU.ma_ahamove, CU.giam_ship, CU.ma_gd, CU.giao];
    k('B1 bill MẶC ĐỊNH (cài đặt rỗng) = đúng 7 chữ hôm nay', js(bo(to({}))) === js(CU_BO), js(bo(to({}))));
    const moi = { chu_khach_khach_le: 'Khách vãng lai', chu_khach_quy_khach: 'bạn', chu_khach_voucher: 'Phiếu {ma}', chu_khach_ma_ahamove: 'Mã giao',
      chu_khach_giam_ship: 'Bớt phí ship', chu_khach_ma_gd: 'Mã ngân hàng', chu_khach_giao_hang: 'Giao tới {dia_chi}' };
    const MOI_BO = ['Khách vãng lai', 'Cảm ơn bạn!', 'Phiếu VC1', 'Mã giao', 'Bớt phí ship', 'Mã ngân hàng', 'Giao tới 12 Phố Huế'];
    k('B2 bill đọc chữ từ cài đặt chu_khach_* (7 dòng đổi theo)', js(bo(to(moi))) === js(MOI_BO), js(bo(to(moi))));
    const trong = Object.fromEntries(Object.keys(moi).map((kk) => [kk, '   ']));
    k('B3 ô chỉ có khoảng trắng → chữ mặc định (không in dòng trơ)', js(bo(to(trong))) === js(CU_BO), js(bo(to(trong))));
    const coTen = P.dungHoaDon({ ...HD_LE, khach: { ...HD_LE.khach, ten: 'Anh Nam' } }, moi, { lien: 'khach' }).dau.khach;
    k('B4 khách không SĐT mà CÓ tên gõ tay → giữ tên (chữ "Khách lẻ" chỉ thay cho đơn không tên)', coTen === 'Anh Nam', coTen);
    const tem = (s) => P.dungTem(DON_TEM, {}, { khong_pha: [] }, true, s, 2)[0];
    const temCu = tem({ invoice_chu_tem_dau: 'Chào {ten_khach}' });
    k('B5 tem MẶC ĐỊNH: "IN LẠI · LẦN 2" + {ten_khach} khách lẻ = "quý khách"', temCu.chuInLai === CU.tem_lan && temCu.dau === CU.tem_dau_le, js([temCu.chuInLai, temCu.dau]));
    const temMoi = tem({ invoice_chu_tem_dau: 'Chào {ten_khach}', chu_khach_tem_lan: 'lần thứ {lan}', chu_khach_quy_khach: 'bạn' });
    k('B6 tem đọc chu_khach_tem_lan + quy_khach', temMoi.chuInLai === 'IN LẠI · lần thứ 2' && temMoi.dau === 'Chào bạn', js([temMoi.chuInLai, temMoi.dau]));
    const C = P.CK;
    const loi = (chu) => C.kiemChuKhach(chu)?.code ?? null;
    k('B7 kiemChuKhach: khoá lạ → KHOA_LA; thẻ lạ → THE_LA; thiếu thẻ bắt buộc ({ma} voucher, {lan} tem, {dia_chi} giao) → THIEU_THE',
      loi({ khong_co: 'x' }) === 'KHOA_LA' && loi({ voucher: 'Phiếu {ten}' }) === 'THE_LA' && loi({ voucher: 'Phiếu' }) === 'THIEU_THE'
      && loi({ tem_lan: 'LẦN' }) === 'THIEU_THE' && loi({ giao_hang: 'GIAO' }) === 'THIEU_THE' && loi({ voucher: 'Phiếu {ma}', khach_le: '' }) === null,
      js([loi({ khong_co: 'x' }), loi({ voucher: 'Phiếu {ten}' }), loi({ voucher: 'Phiếu' }), loi({ tem_lan: 'LẦN' }), loi({ giao_hang: 'GIAO' })]));
    const nhom = C.NHOM_CHU_KHACH.map((n) => n.ten);
    k('B12 sáu nhóm theo nơi khách thấy, đúng thứ tự phiếu; mỗi ô thuộc một nhóm có thật', js(nhom) === js(['Hoá đơn', 'Tem ly', 'Chuyển khoản', 'Màn khách', 'Thông báo', 'Đánh giá Google'])
      && C.CHU_KHACH.every((m) => nhom.includes(m.nhom)), js(nhom));
    const tran = Object.fromEntries(C.CHU_KHACH.map((c) => [c.khoa, c.tran]));
    k('B8 trần độ dài vừa giấy 58 mm: dòng bill 42 · tem 20 · nội dung CK 25 · màn khách 40', tran.khach_le === 42 && tran.voucher === 42 && tran.giao_hang === 42
      && tran.tem_lan === 20 && tran.quy_khach === 20 && tran.ck === 25 && tran.mk_gio_vang === 40, js(tran));
    k('B9 trần: đúng 42 ký tự qua · 43 → QUA_DAI (ký tự có dấu đếm 1)', loi({ khach_le: 'Đ'.repeat(42) }) === null && loi({ khach_le: 'Đ'.repeat(43) }) === 'QUA_DAI');
    const CK_SAI = [['có dấu', 'TỨ {ma}', 'CK_SAI_LUAT'], ['chữ thường', 'tu quy {ma}', 'CK_SAI_LUAT'], ['ký tự lạ', 'TU-QUY {ma}', 'CK_SAI_LUAT'],
      ['thiếu {ma}', 'CAM ON', 'THIEU_THE'], ['hai {ma}', '{ma} {ma}', 'CK_SAI_LUAT'], ['dài 27 sau khi điền', 'ABCDEFGHIJ {ma}', 'CK_SAI_LUAT'], ['thẻ lạ', '{ten} {ma}', 'THE_LA'],
      ['dài 26 — mã App 16 ký tự (HD chỉ 25)', 'ABCDEFGHI {ma}', 'CK_SAI_LUAT']];
    const ckSai = CK_SAI.filter(([, m, code]) => loi({ ck: m }) !== code);
    k('B10 LUẬT NGÂN HÀNG của nội dung CK (quầy + máy chủ cùng hàm) → chặn đúng mã (8 ca; trần tính theo mã DÀI NHẤT — App)', ckSai.length === 0, 'lọt: ' + ckSai.map(([t, m]) => `${t}=${loi({ ck: m })}`).join(', '));
    const ckDung = ['{ma}', 'ABCDEFGH {ma}', 'TU QUY {ma}', '{ma} CAM ON', 'TQ {ma}', '{ma}1'].filter((m) => loi({ ck: m }) !== null);
    k('B11 luật ngân hàng cho qua mẫu đúng (kể cả đúng 25 ký tự sau khi điền mã App; "{ma}1" để lớp ĐỐI SOÁT máy chủ chặn — C4b)', ckDung.length === 0, 'chặn oan: ' + ckDung.join(' | '));
    k('B13 ô CK trên màn đếm độ dài SAU khi điền mã dài nhất: "{ma}" = 16, "ABCDEFGH {ma}" = 25', C.daiCk('{ma}') === 16 && C.daiCk('ABCDEFGH {ma}') === 25,
      js([C.daiCk?.('{ma}'), C.daiCk?.('ABCDEFGH {ma}')]));
  });

  // ── C · MÁY CHỦ THẬT ─────────────────────────────────────────────────────
  muc('C · cửa /settings/chu-khach, quyền, đường song song, CK đọc ngược, màn khách');
  imLang();
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const db = require(path.join(MAY_CHU, 'database.js'));
  await db.initDatabase();
  const app = express();
  app.use(express.json());
  app.use('/api/pos/settings', require(path.join(MAY_CHU, 'routes', 'settings.js')));
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api/pos/settings`;
  noiLai();
  const nguoi = async (ten, vaiTro) => {
    await db.run("INSERT INTO pos_users (username, password, display_name, role, is_active) VALUES (?, 'x', ?, ?, 1)", [ten, ten, vaiTro]);
    return jwt.sign({ userId: (await db.queryOne('SELECT id FROM pos_users WHERE username = ?', [ten])).id }, KHOA_NV, { expiresIn: '1h' });
  };
  const chuQuan = await db.queryOne("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1");
  const tkChu = jwt.sign({ userId: chuQuan.id }, KHOA_NV, { expiresIn: '1h' });
  const tkQl = await nguoi('thu_ql_chukhach1', 'manager'), tkQl2 = await nguoi('thu_ql2_chukhach1', 'manager'), tkNv = await nguoi('thu_nv_chukhach1', 'staff');
  const goi = async (method, url, body, tk) => {
    const headers = body !== undefined ? { 'Content-Type': 'application/json' } : {};
    if (tk) headers.Authorization = 'Bearer ' + tk;
    imLang();
    try {
      const r = await fetch(goc + url, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined });
      let j = {}; try { j = JSON.parse(await r.text()); } catch { /* không JSON */ }
      return { status: r.status, j };
    } finally { noiLai(); }
  };
  const mt = (r) => `HTTP ${r.status}${r.j.code ? ' · ' + r.j.code : ''}`;
  const sua = (chu, tk = tkChu) => goi('PUT', '/chu-khach', { chu }, tk);
  const kho = async (khoa) => (await db.queryOne('SELECT value FROM pos_settings WHERE key = ?', ['chu_khach_' + khoa]))?.value;

  await chay('C', async () => {
    // Quyền: quản lý có quyền ↔ quản lý không quyền (khác đúng MỘT dòng pos_permissions)
    await db.run("DELETE FROM pos_permissions WHERE permission = 'sua_chu_khach'");
    const khongQuyen = await sua({ khach_le: 'Khách A' }, tkQl);
    const nv = await sua({ khach_le: 'Khách A' }, tkNv);
    await db.run("INSERT INTO pos_permissions (role, permission, allowed) VALUES ('manager', 'sua_chu_khach', 1)");
    const coQuyen = await sua({ khach_le: 'Khách B' }, tkQl2);
    k('C1 quản lý KHÔNG quyền → 403 PERMISSION_DENIED; nhân viên → 403; quản lý CÓ quyền → 200 + ghi kho',
      khongQuyen.status === 403 && khongQuyen.j.code === 'PERMISSION_DENIED' && nv.status === 403 && coQuyen.status === 200 && (await kho('khach_le')) === 'Khách B',
      [mt(khongQuyen), mt(nv), mt(coQuyen)].join(' / '));
    const chu = await sua({ khach_le: 'Khách C', voucher: 'Phiếu {ma}' });
    k('C2 chủ quán luôn được (không cần dòng quyền) → 200, ghi chu_khach_<khoá>', chu.status === 200 && (await kho('khach_le')) === 'Khách C' && (await kho('voucher')) === 'Phiếu {ma}', mt(chu));
    const ve = await sua({ khach_le: '', voucher: 'Voucher {ma}' });
    k('C3 "Về chữ mặc định": ô trống / bằng mặc định → XOÁ khoá (theo mặc định danh mục)', ve.status === 200 && (await kho('khach_le')) === undefined && (await kho('voucher')) === undefined, mt(ve));
    await sua({ khach_le: 'Khách D' });
    const ca = [['thẻ lạ', { khach_le: 'Khách {sdt}' }, 'THE_LA'], ['thiếu thẻ', { voucher: 'Phiếu' }, 'THIEU_THE'], ['khoá lạ', { la: 'x' }, 'KHOA_LA'],
      ['quá dài', { khach_le: 'x'.repeat(43) }, 'QUA_DAI'], ['CK có dấu', { ck: 'TỨ {ma}' }, 'CK_SAI_LUAT'], ['CK dài 26 (mã App)', { ck: 'ABCDEFGHI {ma}' }, 'CK_SAI_LUAT'],
      ['không phải chữ', { khach_le: 5 }, 'CHU_SAI'], ['thân thiếu chu', null, 'CHU_SAI']];
    const kq = [];
    for (const [t, c, code] of ca) {
      const r = c === null ? await goi('PUT', '/chu-khach', {}, tkChu) : await sua({ ...c, quy_khach: 'bạn' });
      if (!(r.status === 400 && r.j.code === code)) kq.push(`${t}: ${mt(r)}`);
    }
    k('C4 máy chủ chặn 8 ca sai → 400 + code; sai MỘT ô thì không ghi ô nào', kq.length === 0 && (await kho('quy_khach')) === undefined && (await kho('khach_le')) === 'Khách D', kq.join(' · '));
    const song = await goi('PUT', '', { settings: { chu_khach_khach_le: 'Lén' } }, tkChu);
    const songCk = await goi('PUT', '', { settings: { chu_khach_ck: 'tu quy {ma}' } }, tkChu);   // khoá nguy hiểm nhất (QR) — tiền tố, không chỉ một khoá
    const thuong = await goi('PUT', '', { settings: { invoice_chu_cam_on: 'Cảm ơn {ten_khach}!' } }, tkChu);
    k('C5 đường song song: PUT /settings có khoá chu_khach_* → 400 DUNG_MAN_CHU_KHACH (không lách luật); khoá khác (In bill) vẫn 200',
      song.status === 400 && song.j.code === 'DUNG_MAN_CHU_KHACH' && (await kho('khach_le')) === 'Khách D' && songCk.status === 400 && songCk.j.code === 'DUNG_MAN_CHU_KHACH'
      && (await kho('ck')) === undefined && thuong.status === 200, [mt(song), mt(songCk), mt(thuong)].join(' / '));

    // Lớp ĐỐI SOÁT (chỉ máy chủ): đúng luật ngân hàng mà webhook đọc ngược KHÔNG ra mã (chữ số dính sau mã khi ngân hàng bỏ dấu cách)
    const doiSoat = [];
    for (const m of ['{ma}1', '{ma} 9A', '{ma}0']) { const r = await sua({ ck: m }); if (!(r.status === 400 && r.j.code === 'CK_SAI_LUAT')) doiSoat.push(`${m}: ${mt(r)}`); }
    const qua = await sua({ ck: '{ma} A9' });
    k('C4b lớp ĐỐI SOÁT máy chủ: "{ma}1" / "{ma} 9A" / "{ma}0" → 400 CK_SAI_LUAT (không ghi); "{ma} A9" (chữ đứng đầu) → 200',
      doiSoat.length === 0 && qua.status === 200 && (await kho('ck')) === '{ma} A9', doiSoat.join(' · ') + ' / ' + mt(qua));
    await sua({ ck: '' });

    // Nội dung CK: hàm máy chủ thật + docNoiDung thật (đọc ngược của webhook SePay / Tingee)
    const CKM = require(path.join(MAY_CHU, 'utils', 'chuKhach.js'));
    const { docNoiDung } = require(path.join(MAY_CHU, 'utils', 'sepay.js'));
    const qrMd = await CKM.noiDungQr(CHUAN);
    k('C6 QR MẶC ĐỊNH (chưa ai sửa) = đúng chuỗi chuẩn hôm nay', qrMd === CHUAN, qrMd);
    const r6 = await sua({ ck: 'TU QUY {ma}' });
    const qr = await CKM.noiDungQr(CHUAN);
    const nguoc = [qr, qr.replace(/\s+/g, ''), qr.toLowerCase()].map((x) => docNoiDung(x).noiDung);
    k('C7 mẫu "TU QUY {ma}" → QR "TU QUY TQDDEC08 HD0016"; webhook đọc ngược (nguyên / ngân hàng bỏ dấu cách / chữ thường) ra ĐÚNG chuỗi chuẩn đã lưu',
      r6.status === 200 && qr === 'TU QUY ' + CHUAN && nguoc.every((x) => x === CHUAN), js([mt(r6), qr, nguoc]));
    const lach = async (mau) => { await db.run("INSERT OR REPLACE INTO pos_settings (key, value) VALUES ('chu_khach_ck', ?)", [mau]); return CKM.noiDungQr(CHUAN); };
    const qrNH = await lach('tu quy {ma}'), qrDS = await lach('{ma}1');
    k('C8 KHOÁ lúc dùng (mẫu ghi thẳng vào kho, lách cửa): sai luật ngân hàng "tu quy {ma}" → chuỗi chuẩn; sai đối soát "{ma}1" → chuỗi chuẩn',
      qrNH === CHUAN && qrDS === CHUAN, js([qrNH, qrDS]));
    await db.run("DELETE FROM pos_settings WHERE key = 'chu_khach_ck'");

    // Xem trước: dựng bằng hàm thật (cùng noiDungQr / chuDien của máy chủ), KHÔNG ghi gì
    const xt = await goi('POST', '/chu-khach/xem-truoc', { chu: { ck: 'CAM ON {ma}', mk_gio_vang: 'Giờ hạnh phúc', mk_voucher: 'Phiếu giảm {muc}' } }, tkChu);
    const mkx = Object.fromEntries((xt.j.man_khach || []).map((d) => [d.khoa, d.chu]));
    k('C9 xem trước = hàm thật: CK "CAM ON TQDDEC08 HD0016", màn khách "Giờ hạnh phúc" / "Phiếu giảm 10%"; không ghi kho',
      xt.status === 200 && xt.j.ck === 'CAM ON ' + CHUAN && xt.j.ck === await CKM.noiDungQr(CHUAN, { chu_khach_ck: 'CAM ON {ma}' })
      && mkx.mk_gio_vang === 'Giờ hạnh phúc' && mkx.mk_voucher === 'Phiếu giảm 10%' && (await kho('ck')) === undefined && (await kho('mk_gio_vang')) === undefined, js([mt(xt), xt.j]));
    const xtSai = await goi('POST', '/chu-khach/xem-truoc', { chu: { mk_ma: 'Mã {sdt}' } }, tkChu);
    const xtQl = await goi('POST', '/chu-khach/xem-truoc', { chu: {} }, tkNv);
    k('C10 xem trước kiểm cùng luật (thẻ lạ → 400 THE_LA) và cùng cổng (nhân viên → 403)', xtSai.status === 400 && xtSai.j.code === 'THE_LA' && xtQl.status === 403, [mt(xtSai), mt(xtQl)].join(' / '));
    const md = Object.fromEntries(((await goi('POST', '/chu-khach/xem-truoc', { chu: {} }, tkChu)).j.man_khach || []).map((d) => [d.khoa, d.chu]));
    const MK_CU = { mk_gio_vang: 'Giờ vàng', mk_dot: 'Ưu đãi Khai trương', mk_hang: 'Hạng Vàng', mk_hang_chung: 'Hạng thành viên', mk_uu_dai: 'Ưu đãi', mk_ma: 'Mã KM10', mk_voucher: 'Voucher giảm 10%', mk_voucher_ship: 'Voucher giảm phí giao 10%' };
    k('C11 xem trước màn khách MẶC ĐỊNH (chuDien máy chủ — đường thật baoPhien ở D1/D2) = đúng 8 nhãn dòng giảm (7 cũ + mk_dot của GIAM-DOT-1, LUAT §6.7)', js(md) === js(MK_CU), js(md));
    const tenVc = await CKM.chuDien('mk_voucher', { muc: '' });
    k('C12 voucher không rõ mức giảm → "Voucher giảm" (không dấu cách thừa — như cũ)', tenVc === 'Voucher giảm', js(tenVc));
  });

  // D · đường THẬT (soát vòng 1): màn khách baoPhien → dungTuThan (chỉ máy tính đơn là giả — số cố định) · QR giuCho.taoPhien (SePay, kênh HD + APP)
  await chay('D', async () => {
    const luc = require(path.join(MAY_CHU, 'utils', 'helpers.js')).getNow();
    const datChu = (k2, v) => db.run("INSERT OR REPLACE INTO pos_settings (key, value) VALUES (?, ?)", ['chu_khach_' + k2, v]);
    const boChu = () => db.run("DELETE FROM pos_settings WHERE key LIKE 'chu\\_khach\\_%' ESCAPE '\\'");
    for (const [ma, pt] of [['VC10', 10], ['VS5', 5]]) await db.run("INSERT INTO pos_discount_codes (code, discount_type, discount_value, is_active) VALUES (?, 'percent', ?, 1)", [ma, pt]);
    const TINH = { total: 50000, chiTiet: { items: [], subtotal: 55000, flash_discount: 1000, tier_discount: 1000, customer_tier: 'Vàng', discount_code: 'KM10',
      discount_amount: 1000, vouchers: [{ ma: 'VC10', so_tien: 1000 }, { ma: 'VS5', ship: true, so_tien: 1000 }] } };
    const ORD = path.join(MAY_CHU, 'routes', 'orders.js'), MKP = path.join(MAY_CHU, 'utils', 'manKhach.js');
    const cuOrd = require.cache[ORD], cuMk = require.cache[MKP];
    require.cache[ORD] = { id: ORD, filename: ORD, loaded: true, exports: { ...(cuOrd?.exports || {}), taoDon: async () => TINH } };
    delete require.cache[MKP];
    const MK = require(MKP);
    if (cuOrd) require.cache[ORD] = cuOrd; else delete require.cache[ORD];
    if (cuMk) require.cache[MKP] = cuMk; else delete require.cache[MKP];
    await db.run('INSERT INTO pos_man_khach_quay (id, ma, ma_het_han, tao_luc) VALUES (?, ?, ?, ?)', ['q_ck1', 'X', luc, luc]);
    const ph = Number((await db.run(`INSERT INTO pos_phien_thanh_toan (than, tong, con_lai, cach, het_han, nguoi_tao, tao_luc)
      VALUES ('{"items":[]}', 50000, 50000, 'tien_mat', ?, 'chu', ?)`, [luc, luc])).lastInsertRowid);
    const giam = async () => { imLang(); try { await MK.baoPhien('q_ck1', ph, 'chu'); } finally { noiLai(); }
      return (JSON.parse((await db.queryOne("SELECT hien FROM pos_man_khach_quay WHERE id = 'q_ck1'")).hien || '{}').giam || []).map((d) => d.ten); };
    await boChu();
    const md = await giam();
    k('D1 màn khách (baoPhien thật) MẶC ĐỊNH: Giờ vàng · Hạng Vàng · Mã KM10 · Voucher giảm 10% · Voucher giảm phí giao 5%',
      js(md) === js(['Giờ vàng', 'Hạng Vàng', 'Mã KM10', 'Voucher giảm 10%', 'Voucher giảm phí giao 5%']), js(md));
    for (const [k2, v] of [['mk_gio_vang', 'Giờ hạnh phúc'], ['mk_hang', 'Thẻ {hang}'], ['mk_ma', 'Code {ma}'], ['mk_voucher', 'Phiếu {muc}'], ['mk_voucher_ship', 'Ship {muc}']]) await datChu(k2, v);
    const sua2 = await giam();
    k('D2 màn khách (baoPhien thật) đọc chữ cài đặt + điền thẻ: Giờ hạnh phúc · Thẻ Vàng · Code KM10 · Phiếu 10% · Ship 5%',
      js(sua2) === js(['Giờ hạnh phúc', 'Thẻ Vàng', 'Code KM10', 'Phiếu 10%', 'Ship 5%']), js(sua2));
    Object.assign(TINH.chiTiet, { customer_tier: null, discount_code: null, vouchers: [] });   // nhánh KHÔNG hạng · KHÔNG mã
    await boChu();
    const md4 = await giam();
    await datChu('mk_hang_chung', 'Thành viên'); await datChu('mk_uu_dai', 'Khuyến mãi');
    const sua4 = await giam();
    k('D4 màn khách nhánh không rõ hạng / không mã: mặc định "Hạng thành viên" · "Ưu đãi"; cài đặt → "Thành viên" · "Khuyến mãi"',
      js(md4) === js(['Giờ vàng', 'Hạng thành viên', 'Ưu đãi']) && js(sua4) === js(['Giờ vàng', 'Thành viên', 'Khuyến mãi']), js([md4, sua4]));
    const sp0 = await db.queryOne('SELECT id FROM pos_products ORDER BY id LIMIT 1');
    // D5 (soát vòng 3): ĐẦU RA của hàm export trên hai đường, kho có chu_khach_khach_le — bill App (dongHoaDonKhach → hoa_don[] của /api/kh) giữ chữ
    // MẶC ĐỊNH (phiếu: không đổi /api/kh); trạm in (tramNhan → du_lieu.settings mà trạm dựng tờ bằng hàm quầy) mang chữ đã sửa.
    await datChu('khach_le', 'KHÁCH QUÝ');
    const oid = Number((await db.run(`INSERT INTO pos_orders (code, created_at, created_by, customer_name, status, payment_status, payment_method, subtotal, total)
      VALUES ('ORD-CK1-D5', ?, 'chu', 'Khách lẻ', 'completed', 'paid', 'cash', 25000, 25000)`, [luc])).lastInsertRowid);
    await db.run(`INSERT INTO pos_order_items (order_id, product_id, product_name, quantity, unit_price, total_price) VALUES (?, ?, 'Trà', 1, 25000, 25000)`, [oid, sp0.id]);
    const o = await db.queryOne('SELECT * FROM pos_orders WHERE id = ?', [oid]);
    imLang();
    let billApp, tram;
    try {
      billApp = (await require(path.join(MAY_CHU, 'utils', 'dongHoaDon.js')).dongHoaDonKhach(o)).find((d) => d.loai === 'khach')?.phai;
      const HDI = require(path.join(MAY_CHU, 'utils', 'hangDoiIn.js'));
      await db.run(`INSERT INTO pos_lenh_in (order_id, loai, nguon, tao_luc, tao_boi) VALUES (?, 'bill', 'quay', ?, 'chu')`, [oid, luc]);
      const t = await HDI.docTram();
      const nhan = await HDI.tramNhan({ [HDI.mayCuaTo('bill', t.che_do)]: 'san_sang' }, null, []);
      tram = nhan?.lenh?.du_lieu?.settings?.chu_khach_khach_le ?? (nhan?.lenh ? 'thiếu khoá' : 'không nhận được lệnh');
    } finally { noiLai(); }
    k('D5 hàm THẬT: bill App (dongHoaDonKhach) dòng khách = "Khách lẻ" (mặc định, /api/kh không đổi); trạm in (tramNhan) nhận chu_khach_khach_le = "KHÁCH QUÝ"',
      billApp === 'Khách lẻ' && tram === 'KHÁCH QUÝ', js([billApp, tram]));
    await boChu();

    // QR thật: giuCho.taoPhien → sepay.taoQr; 62.08 VietQR = nội dung trong QR
    Object.assign(process.env, { CONG_QR: 'sepay', SEPAY_BIN: '970000', SEPAY_SO_TK: '9990001234', SEPAY_KHOA_WEBHOOK: 'thu_ck1_' + Date.now() });
    const { taoPhien } = require(path.join(MAY_CHU, 'utils', 'giuCho.js'));
    const sp = await db.queryOne('SELECT * FROM pos_products WHERE is_active = 1 ORDER BY id LIMIT 1');
    await db.run('UPDATE pos_products SET price = 25000, ton_gan_nhat = NULL WHERE id = ?', [sp.id]);
    await db.run("INSERT OR REPLACE INTO pos_settings (key, value) VALUES ('ban_khong_kiem_kho', '1')");   // kho TẠM không có công thức món — công tắc bán không kiểm kho (KHO-3a)
    const tlv = (s) => { const o = {}; let i = 0; while (i + 4 <= s.length) { const n = Number(s.slice(i + 2, i + 4)); o[s.slice(i, i + 2)] = s.slice(i + 4, i + 4 + n); i += 4 + n; } return o; };
    const qrCua = async (kenh) => {
      imLang();
      try {
        const r = await taoPhien({ don: { items: [{ product_id: sp.id, sx_product_type: sp.sx_product_type, sx_product_id: sp.sx_product_id, quantity: 1 }] }, cach: 'payos' }, 'chu', { kenh });
        const p = r.body?.phien || {};
        return { st: r.status, ...(r.status !== 200 ? { loi: r.body?.code || r.body?.error } : {}), nd: p.noi_dung, q: tlv(tlv(String(p.qr || ''))['62'] || '')['08'] };
      } finally { noiLai(); }
    };
    await datChu('ck', 'ABCDEFGH {ma}');   // 9 + mã App 16 = 25 = trần (ca ngay dưới; ngay trên: B10 "dài 26 — APP") — hợp lệ cho cả hai kênh
    const hd = await qrCua('HD'), app = await qrCua('APP');
    k('D3 QR thật (taoPhien SePay): quầy mang mẫu quán (noi_dung LƯU vẫn chuỗi chuẩn — webhook so BẰNG); phiên App giữ chuỗi chuẩn (ra /api/kh — phiếu: không đổi)',
      hd.st === 200 && / HD\d{4}$/.test(hd.nd || '') && hd.q === 'ABCDEFGH ' + hd.nd && app.st === 200 && / APP\d{4}$/.test(app.nd || '') && app.q === app.nd, js([hd, app]));
    await boChu();
  });

  sv.close();
  ket();
}

function ket() {
  console.log(`\nTỔNG: ${dat} đạt · ${hong} hỏng`);
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ }
  process.exit(hong ? 1 : 0);
}

main().catch((e) => {
  noiLai();
  console.error('BÀI SẬP:', e);
  console.log(`\nTỔNG: ${dat} đạt · ${hong + 1} hỏng`);
  try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ }
  process.exit(2);
});
