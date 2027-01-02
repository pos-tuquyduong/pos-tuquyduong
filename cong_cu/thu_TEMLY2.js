#!/usr/bin/env node
/**
 * THỬ TEM-LY-2 — tem dán ly mới (chủ quán duyệt 02.01.2027). Chạy ở GỐC kho POS:   node cong_cu/thu_TEMLY2.js
 *  [G] tên gọi trên tem: "Chị Lan", chưa có xưng hô → "Bạn Lan", không bao giờ họ tên đầy đủ
 *  [M] hoa_don.tem từ kho THẬT (database.js + libsql trên tệp tạm): tại quầy · App · giao · giao hộ người khác · kho lỗi
 *  [T] dungTem / dungBoIn: số ly cả đơn, cách nhận, ngày, dòng cuối, giờ từng nhóm; bill + phiếu pha chế KHÔNG đổi
 *  [V] vẽ THẬT bằng Chromium: mọi tem xấu nhất nằm gọn trong khổ, đủ số đơn · khách · món · ghi chú · topping
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const { pathToFileURL } = require('url');

const GOC = path.join(__dirname, '..');
const MAY_CHU = path.join(GOC, 'server');
const SRC = path.join(GOC, 'client', 'src');
const THU_MUC = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_temly2_'));
const FILE_KHO = path.join(THU_MUC, 'kho.db');
process.on('exit', () => { try { fs.rmSync(THU_MUC, { recursive: true, force: true }); } catch { /* bỏ qua */ } });
const duongKN = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
require.cache[duongKN] = { id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO } };
process.env.JWT_SECRET = 'thu_temly2_' + Date.now();
process.env.KH_JWT_SECRET = 'thu_temly2_kh_' + Date.now();

let dat = 0, hong = 0, chuaKiem = 0;
const k = (ten, dung, them = '') => { if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); } };
const muc = (t) => console.log('\n' + t);
const J = (x) => String(JSON.stringify(x));
const thu = (f) => { try { return f(); } catch (e) { return `NÉM ${e.message}`; } };
const doan = async (ten, f) => { try { await f(); } catch (e) { k(`${ten} không sập giữa chừng`, false, e.stack?.split('\n').slice(0, 2).join(' ')); } };
const nap = async (p) => { try { return await import(pathToFileURL(path.join(SRC, 'utils', p)).href); } catch (e) { return { loiNap: e.message }; } };
const nmCo = (ten) => { for (const g of [GOC, path.join(GOC, 'client'), '/home/claude/kh']) { try { return require(require.resolve(ten, { paths: [g] })); } catch { /* chỗ khác */ } } return null; };

const mon = (o = {}) => ({ product_id: 1, product_code: 'TRA', product_name: 'Trà An Nhiên', quantity: 1, notes: '', ...o });
const DON = (o = {}) => ({ id: 1, code: 'ORD-20270102-007', created_at: '2027-01-02T09:05:00', customer_name: 'Nguyễn Thị Lan', customer_phone: '0900000678', items: [mon()], ...o });
const NHOM = { TRA: 'tra', CAM: 'nuoc', BANH: 'banh' };

async function phanG() {
  muc('[G] tên gọi trên tem');
  let goi; try { ({ goiTrenTem: goi } = require(path.join(MAY_CHU, 'utils', 'temDon.js'))); } catch (e) { k('G0 có server/utils/temDon.js', false, e.code); return; }
  const ca = [
    ['G1 tên + xưng hô khách chọn trong App → "Chị Lan"', 'Nguyễn Thị Lan', 'chi', 'Chị Lan'],
    ['G2 chưa có xưng hô → "Bạn Lan" (chủ quán 02.01)', 'Nguyễn Thị Lan', null, 'Bạn Lan'],
    ['G3 quầy đã gõ sẵn "Chị Hà" → không thành "Chị Chị Hà" / "Bạn Chị Hà"', 'Chị Hà', null, 'Chị Hà'],
    ['G4 tên gõ sẵn thắng mã xưng hô', 'Cô Hoa', 'chi', 'Cô Hoa'],
    ['G5 tên đệm đôi giữ hai chữ', 'Phạm Minh Tuấn', 'anh', 'Anh Minh Tuấn'],
    ['G6 bỏ "Văn"', 'Trần Văn Nam', 'anh', 'Anh Nam'],
    ['G7 "Lan Anh" giữ nguyên, không thành "Chị Anh"', 'Lan Anh', 'chi', 'Chị Lan Anh'],
    ['G8 họ + tên hai chữ → bỏ họ', 'Lê Hoa', 'co', 'Cô Hoa'],
    ['G9 tên một chữ', 'Hoa', null, 'Bạn Hoa'],
    ['G10 gõ HOA hết / thường hết → viết hoa đầu chữ', 'NGUYỄN THỊ LAN', 'chi', 'Chị Lan'],
    ['G11 gõ thường hết', 'nguyễn thị lan', null, 'Bạn Lan'],
    ['G12 ghi chú trong ngoặc + biểu tượng bị bỏ', 'Lan 🌸 (tầng 3)', 'chi', 'Chị Lan'],
    ['G13 khoảng trắng thừa', '  Lan  ', 'chi', 'Chị Lan'],
    ['G14 khách lẻ → không gọi', 'Khách lẻ', null, ''], ['G15 trống → không gọi', '', 'chi', ''], ['G16 null → không gọi', null, null, ''], ['G17 chỉ có số → không gọi', '0900000678', null, ''],
    ['G18 tổ chức giữ nguyên tên, không xưng hô', 'Công ty Hoa Sen', null, 'Công ty Hoa Sen'],
    ['G19 tên gõ tổ hợp dấu rời (NFD) vẫn ra đúng', 'Nguyễn Thị Lan'.normalize('NFD'), 'chi', 'Chị Lan'],
    ['G20 tên chỉ có họ thường gặp (một chữ) → vẫn gọi', 'Dương', 'anh', 'Anh Dương'],
    ['G23 tên nhiều chữ: tối đa hai chữ cuối (không đọc ra họ tên đầy đủ)', 'Nguyễn Thị Minh Ngọc Lan', 'chi', 'Chị Ngọc Lan'],
    ['G24 số điện thoại gõ kèm tên KHÔNG ra tem', 'Lan 0900000999', 'chi', 'Chị Lan'], ['G25 số có dấu cách', 'Lan 0900 000 999', null, 'Bạn Lan'], ['G26 số đứng trước tên', '0900000999 Lan', null, 'Bạn Lan'],
    ['G27 tổ chức kèm số điện thoại → bỏ số', 'Công ty ABC 0900000999', null, 'Công ty ABC'],
    ['G28 họ ít gặp hơn cũng bỏ', 'Đinh Lan', 'chi', 'Chị Lan'], ['G29 tên gõ không dấu', 'Nguyen Van Nam', 'anh', 'Anh Nam'], ['G30 "Mai Thị Lan": trước "Thị" là họ', 'Mai Thị Lan', 'chi', 'Chị Lan'],
    ['G31 họ gõ ở cuối', 'Lan Anh Nguyễn', 'chi', 'Chị Lan Anh'],
    ['G32 ghi chú sau tên: nhà thuốc', 'Chị Lan nhà thuốc', null, 'Chị Lan'], ['G33 ghi chú: tầng 3', 'Chị Lan tầng 3', null, 'Chị Lan'], ['G34 ghi chú: kế toán', 'Chị Hà kế toán', null, 'Chị Hà'],
    ['G35 ghi chú sau dấu gạch', 'Chị Lan - Times City', null, 'Chị Lan'], ['G36 gõ thường hết kèm ghi chú', 'chị lan tầng 3', null, 'Chị Lan'],
    ['G37 "Ông" gõ sẵn', 'Ông Nguyễn Văn Ba', null, 'Ông Ba'], ['G38 "Bà Năm"', 'Bà Năm', null, 'Bà Năm'], ['G39 "BS Minh" → "Bác sĩ Minh"', 'BS Minh', null, 'Bác sĩ Minh'], ['G40 "Bé Na"', 'Bé Na', null, 'Bé Na'],
    ['G41 "Khách mới" → không gọi', 'Khách mới', null, ''], ['G42 ô tên chỉ gõ "Anh" → không gọi', 'Anh', 'anh', ''], ['G43 người tên Anh, xưng hô chị → vẫn gọi', 'Anh', 'chi', 'Chị Anh'],
    ['G44 "Hoàng Anh" không thành "Anh Anh"', 'Hoàng Anh', 'anh', 'Anh Hoàng Anh'], ['G45 "Trường Giang" là người, không phải trường học', 'Trường Giang', 'anh', 'Anh Trường Giang'],
    ['G48 gõ thường hết kèm số', 'lan 0900000999', null, 'Bạn Lan'], ['G49 ghi chú chữ thường bất kỳ', 'Chị Hà bán bún', null, 'Chị Hà'], ['G50 gõ thường hết, sau dấu gạch', 'lan - times city', null, 'Bạn Lan'],
    ['G51 "Khách Mới" viết hoa → không gọi', 'Khách Mới', null, ''],
    ['G52 bàn phím chỉ viết hoa chữ đầu', 'Nguyễn thị lan', 'chi', 'Chị Lan'], ['G53 "Chị lan"', 'Chị lan', null, 'Chị Lan'], ['G54 "Minh tuấn"', 'Minh tuấn', 'anh', 'Anh Minh Tuấn'],
    ['G55 tên Công, Chung không phải ghi chú', 'Phạm Văn Công', 'anh', 'Anh Công'], ['G56 "Kim Chung"', 'Kim Chung', 'chi', 'Chị Kim Chung'], ['G57 tên Bán', 'Nguyễn Thị Bán', null, 'Bạn Bán'],
    ['G58 không dấu: "Bao Tran" không bị coi là họ ở cuối', 'Bao Tran', 'chi', 'Chị Bao Tran'], ['G59 "Van Anh"', 'Van Anh', 'chi', 'Chị Van Anh'], ['G60 "Hoàng Nguyễn"', 'Hoàng Nguyễn', 'anh', 'Anh Hoàng'],
    ['G61 số dính liền tên', 'Lan0900000999', null, 'Bạn Lan'], ['G62 "Lan phòng 302"', 'Lan phòng 302', null, 'Bạn Lan'], ['G63 "Cô giáo Lan"', 'Cô giáo Lan', null, 'Cô Giáo Lan'],
    ['G64 tên Phòng', 'Nguyễn Văn Phòng', 'anh', 'Anh Phòng'], ['G65 tên Huỳnh, đủ họ ở đầu', 'Võ Kim Huỳnh', 'chi', 'Chị Kim Huỳnh'], ['G66 chỉ ghi vị trí → không gọi', 'Phòng 302', null, ''],
    ['G67 "Khach le" không dấu → không gọi', 'Khach le', null, ''], ['G68 số gõ kiểu toàn khổ', 'Lan ０９０００００９９９', null, 'Bạn Lan'], ['G69 "Chị Lan công an"', 'Chị Lan công an', null, 'Chị Lan'],
    ['G46 trường học thật giữ nguyên', 'Trường Tiểu học Kim Liên', 'chi', 'Trường Tiểu học Kim Liên'], ['G47 "anh Hải" chữ thường đầu', 'anh Hải', null, 'Anh Hải'],
  ];
  for (const [ten, t, ma, dung] of ca) { const r = thu(() => goi(t, ma)); k(ten, r === dung, J(r)); }
  // 46 tên gọi × 5 họ × 10 cách gõ: luôn ra đúng "Chị <tên>", không mất tên, không thành họ, không lộ số
  const TEN = 'Lan Hà Mai Hoa Hương Linh Trang Thảo Phương Ngọc Anh Dung Hạnh Hiền Yến Nga Thuý Vân Châu Giang Nam Tuấn Hùng Dũng Minh Đức Long Công Chung Sơn Hải Quân Khoa Bình Thắng Tùng Kiên Cường Phúc An Khánh Lễ Đường Số Khu Kế'.split(' ');
  const khongDau = (x) => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');
  const sai = [];
  for (const t of TEN) for (const ho of ['Nguyễn', 'Lê', 'Đinh', 'Hoàng', 'Mai']) {
    for (const [go, dung] of [[`${ho} Thị ${t}`, t], [`${ho} Văn ${t}`, t], [`${ho} thị ${t.toLowerCase()}`, t], [`Chị ${t}`, t], [`Chị ${t.toLowerCase()}`, t], [t, t], [`${t} 0900000999`, t],
      [`${ho} Ngọc ${t}`, `Ngọc ${t}`], [khongDau(`${ho} Thi ${t}`), khongDau(t)], [`${ho} Thị ${t}`.toUpperCase(), t]]) { const r = thu(() => goi(go, 'chi')); if (r !== `Chị ${dung}`) sai.push(`${go} → ${r}`); }
  }
  k('G70 46 tên × 5 họ × 10 cách gõ: 2.300 lượt đều gọi đúng tên', TEN.length === 46 && sai.length === 0, `${sai.length} sai: ${sai.slice(0, 6).join(' | ')}`);
  const dai = thu(() => goi('Alexandriana Wolfeschlegelsteinhausen', 'ban'));
  k('G21 tên dài: không quá 24 ký tự, vẫn có xưng hô', typeof dai === 'string' && [...dai].length <= 24 && dai.startsWith('Bạn '), J(dai));
  const ctDai = thu(() => goi('Công ty Cổ phần Thương mại Dịch vụ Hoa Sen', null));
  k('G22 tên tổ chức dài: cắt "…" trong 24 ký tự', [...ctDai].length === 24 && ctDai.endsWith('…'), J(ctDai));
  const { goiKhach } = require(path.join(MAY_CHU, 'thong_bao', 'loiGoi.js'));
  k('K1 lời gọi trong thông báo App giữ nguyên: đủ họ tên, không xưng hô thì không thêm "Bạn"', goiKhach({ name: 'Nguyễn Thị Hà', xung_ho: 'chi' }) === 'Chị Nguyễn Thị Hà ơi,' && goiKhach({ name: 'Hà' }) === 'Hà ơi,'
    && goiKhach({ name: 'Chị Hà', xung_ho: 'chi' }) === 'Chị Hà ơi,' && goiKhach({}) === 'Bạn ơi,');
}

async function phanM() {
  muc('[M] hoa_don.tem từ kho thật');
  const loi = console.error, log = console.log, canh = console.warn;
  console.error = () => {}; console.log = () => {}; console.warn = () => {};
  const db = require(path.join(MAY_CHU, 'database.js'));
  await db.initDatabase();
  console.error = loi; console.log = log; console.warn = canh;
  const rt = require(path.join(MAY_CHU, 'routes', 'hoaDon.js'));
  await db.run("INSERT INTO pos_customers (phone, name, xung_ho) VALUES ('0900000678', 'Nguyễn Thị Lan', 'chi')");
  let so = 0;
  const don = async (o = {}) => {
    so++;
    const d = { code: `ORD-20270102-${String(so).padStart(3, '0')}`, customer_phone: '0900000678', customer_name: 'Nguyễn Thị Lan', ...o };
    const id = Number((await db.run("INSERT INTO pos_orders (code, customer_phone, customer_name, subtotal, total, payment_method, status, payment_status, created_at) VALUES (?, ?, ?, 30000, 30000, 'cash', 'completed', 'paid', '2027-01-02T09:05:00')",
      [d.code, d.customer_phone, d.customer_name])).lastInsertRowid);
    await db.run("INSERT INTO pos_order_items (order_id, product_id, product_code, product_name, quantity, unit_price, total_price) VALUES (?, 1, 'TRA', 'Trà', 1, 30000, 30000)", [id]);
    return db.queryOne('SELECT * FROM pos_orders WHERE id = ?', [id]);
  };
  const tem = async (o) => (await rt.hoaDonCuaQuay(o)).tem;
  const q = await don();
  k('M1 đơn tại quầy của khách đã chọn xưng hô → { goi: "Chị Lan", nhan: "quay" }, không SĐT', J(await tem(q)) === J({ goi: 'Chị Lan', nhan: 'quay' }), J(await tem(q)));
  const a = await don({ code: 'ORD-20270102-APP001' });
  k('M2 đơn App khách tự lấy → nhan "app"', J(await tem(a)) === J({ goi: 'Chị Lan', nhan: 'app' }), J(await tem(a)));
  k('M3 khách lẻ → goi rỗng, vẫn có cách nhận', J(await tem(await don({ customer_phone: null, customer_name: 'Khách lẻ' }))) === J({ goi: '', nhan: 'quay' }));
  k('M4 khách có SĐT nhưng chưa có trong danh sách khách → "Bạn …"', (await tem(await don({ customer_phone: '0900000111', customer_name: 'Mai' })))?.goi === 'Bạn Mai');
  k('M5 bill trong App KH (dungHoaDon) KHÔNG có khối tem', !('tem' in await rt.dungHoaDon(q)));
  let T = {}; try { T = require(path.join(MAY_CHU, 'utils', 'temDon.js')); } catch { /* code gốc */ }
  const tc = async (o, hd) => (T.temCuaDon ? T.temCuaDon(o, hd) : null);
  k('M6 giao cho chính khách → "Chị Lan", nhan "giao", bốn số cuối', J(await tc(a, { giao: { nguoi_nhan: 'Nguyễn Thị Lan', sdt: '0900 000 678' } })) === J({ goi: 'Chị Lan', nhan: 'giao', duoi_sdt: '0678' }));
  const ho = await tc(a, { giao: { nguoi_nhan: 'Trần Văn Nam', sdt: '0900000222' } });
  k('M7 giao cho NGƯỜI KHÁC → tên + số người nhận, không lấy xưng hô của người đặt ("Chị Nam")', J(ho) === J({ goi: 'Bạn Nam', nhan: 'giao', duoi_sdt: '0222' }), J(ho));
  const cungSo = await tc(a, { giao: { nguoi_nhan: 'Trần Văn Nam', sdt: '0900000678' } });
  k('M7b giao cho người khác nhưng ghi CÙNG số → không lấy xưng hô của người đặt', cungSo?.goi === 'Bạn Nam', J(cungSo));
  const san = await tc(q, { kenh: { ten: 'GrabFood', ten_khach: 'Hoa' } });
  k('M8 đơn sàn → tên khách của sàn + tên sàn, không SĐT', J(san) === J({ goi: 'Bạn Hoa', nhan: 'san', san: 'GrabFood' }), J(san));
  k('M9 đơn sàn không có tên khách → rỗng (không lấy tên khách quầy)', (await tc(q, { kenh: { ten: 'GrabFood', ten_khach: null } }))?.goi === '');
  console.error = () => {};
  await db.run('ALTER TABLE pos_customers RENAME TO pos_customers_x');
  const loiKho = await tc(q, {});
  await db.run('ALTER TABLE pos_customers_x RENAME TO pos_customers');
  console.error = loi;
  k('M10 đọc khách lỗi → tem không tên, KHÔNG ném (hoá đơn, việc in vẫn chạy)', J(loiKho) === J({ goi: '', nhan: null }), J(loiKho));
  const { duLieuThu } = require(path.join(MAY_CHU, 'utils', 'hangDoiIn.js'));
  if (duLieuThu) k('M11 in thử: có tên mẫu trên tem', (await duLieuThu()).hoa_don.tem?.goi === 'Chị Lan');
  else k('M11 in thử: có tên mẫu trên tem', /tem: \{ goi: 'Chị Lan', nhan: 'quay' \}/.test(fs.readFileSync(path.join(MAY_CHU, 'utils', 'hangDoiIn.js'), 'utf8')));
}

async function phanT() {
  muc('[T] dungTem / dungBoIn');
  const I = await nap('inPhieu.js'), H = await nap('hoaDon.js');
  const KEM = { goi: 'Chị Lan', nhan: 'quay' };
  const bo = (don, st = {}, them = {}) => I.dungBoIn(don, st, { nhomTheoMa: NHOM, loai: ['tem'], kem: KEM, ...them })[0]?.trang || [];
  const st = (boIn, them = {}) => ({ invoice_print_set: JSON.stringify(boIn), ...them });
  const ba = DON({ items: [mon(), mon({ product_code: 'CAM', product_name: 'Nước ép cam' }), mon({ product_name: 'Trà gừng' })] });
  k('T1 ba món khác nhau → "Ly 1/3", "Ly 2/3", "Ly 3/3"', J(bo(ba).map((t) => t.ly)) === J(['Ly 1/3', 'Ly 2/3', 'Ly 3/3']), J(bo(ba).map((t) => t.ly)));
  const coBanh = DON({ items: [mon({ quantity: 2 }), mon({ product_code: 'BANH', product_name: 'Bánh', quantity: 5 })] });
  k('T2 món không in tem (bánh) không tính vào số ly', J(bo(coBanh, st({ khong_pha: ['banh'] })).map((t) => t.stt)) === J(['1/2', '2/2']));
  k('T3 in 2 bản: số ly không nhân đôi', J(bo(coBanh, st({ khong_pha: ['banh'], tem: { ban: 2 } })).map((t) => t.stt)) === J(['1/2', '2/2', '1/2', '2/2']));
  const t = bo(DON())[0] || {};
  k('T4 tên gọi, cách nhận, ngày, giờ', t.khach === 'Chị Lan' && t.nhan === 'Tại quầy' && t.ngay === '02/01' && t.gio === '09:05', J(t));
  const nhan = (kem) => bo(DON(), {}, { kem })[0]?.nhan;
  k('T5 App → "App, tự lấy" · giao → "Giao hàng" · sàn → tên sàn · không biết → trống', J([nhan({ nhan: 'app' }), nhan({ nhan: 'giao' }), nhan({ nhan: 'san', san: 'GrabFood' }), nhan({ nhan: null }), nhan(null)]) === J(['App, tự lấy', 'Giao hàng', 'GrabFood', '', '']));
  k('T6 đơn giao có bốn số cuối', bo(DON(), {}, { kem: { goi: 'Chị Lan', nhan: 'giao', duoi_sdt: '0678' } })[0]?.khach === 'Chị Lan · 0678');
  k('T7 họ tên đầy đủ và SĐT của đơn KHÔNG có ở đâu trên tem', !/Nguyễn|0900000678/.test(J(bo(DON(), { invoice_chu_tem_chan: 'Cảm ơn {ten_khach}' }))));
  k('T8 chữ sửa ở Chữ gửi khách: "Cốc {so}", "Mang đi"', (() => { const x = bo(DON(), { chu_khach_tem_ly: 'Cốc {so}', chu_khach_tem_quay: 'Mang đi' })[0]; return x?.ly === 'Cốc 1/1' && x.nhan === 'Mang đi'; })());
  const chan = (boIn, them, don = DON(), kem = KEM) => bo(don, st(boIn, them), { kem })[0]?.chan;
  k('T9 chưa gõ giờ (hôm nay) → KHÔNG có dòng cuối', chan({}, {}) === '');
  k('T10 nhóm có giờ → "Ngon nhất trong 2 giờ"', chan({ gio_ngon: { tra: 2 } }, {}) === 'Ngon nhất trong 2 giờ', J(chan({ gio_ngon: { tra: 2 } }, {})));
  k('T11 giờ lẻ in dấu phẩy: 1,5', chan({ gio_ngon: { tra: 1.5 } }, {}) === 'Ngon nhất trong 1,5 giờ');
  k('T12 chỉ nhóm có giờ mới in câu nhắc', (() => { const x = bo(ba, st({ gio_ngon: { nuoc: 1 } })); return x[0]?.chan === '' && x[1]?.chan === 'Ngon nhất trong 1 giờ' && x[2]?.chan === ''; })());
  k('T13 chủ quán tự viết câu không có {gio} → in trên MỌI tem dù chưa có giờ', chan({}, { invoice_chu_tem_chan: 'Cảm ơn {ten_khach}' }) === 'Cảm ơn Chị Lan');
  k('T14 chủ quán tự viết câu có {gio}: nhóm có giờ → điền; chưa có → không in', chan({ gio_ngon: { tra: 3 } }, { invoice_chu_tem_chan: 'Uống trong {gio} tiếng' }) === 'Uống trong 3 tiếng' && chan({}, { invoice_chu_tem_chan: 'Uống trong {gio} tiếng' }) === ''
    && chan({ gio_ngon: { tra: 3 } }, { invoice_chu_tem_chan: 'Uống trong { GIO } tiếng' }) === 'Uống trong 3 tiếng');
  k('T15 tắt dòng cuối → không in dù có giờ', chan({ gio_ngon: { tra: 2 } }, { invoice_an_tem_chan: 'true' }) === '');
  k('T16 khách lẻ: {ten_khach} → "quý khách"', chan({}, { invoice_chu_tem_chan: 'Cảm ơn {ten_khach}' }, DON(), { goi: '', nhan: 'quay' }) === 'Cảm ơn quý khách');
  const so = (v) => I.soGioNgon?.(v);
  k('T17 số giờ: "1,5" → 1.5 · "2" → 2 · 72 được · 73, 0, âm, chữ, 1.55 → null', J([so('1,5'), so('2'), so(72), so(73), so('0'), so('-1'), so('hai'), so('1.55'), so(''), so(null)]) === J([1.5, 2, 72, null, null, null, null, null, null, null]));
  k('T18 ô giờ: trống hợp lệ, gõ sai → có lời báo', I.kiemGioNgon?.({ a: '', b: '2' }) === null && /0,5 đến 72/.test(I.kiemGioNgon?.({ a: 'x' }) || ''));
  k('T19 cài đặt hỏng (giờ là chữ / mảng) → bỏ qua, không ném', chan({ gio_ngon: { tra: 'abc' } }, {}) === '' && chan({ gio_ngon: [1, 2] }, {}) === '');
  k('T20 bộ in chưa có giờ → docBoIn giữ đúng hình dạng cũ (không khoá thừa)', !('gio_ngon' in I.docBoIn({})) && I.docBoIn(st({ gio_ngon: { tra: '2' } })).gio_ngon?.tra === 2);
  const ll = bo(DON({ items: [mon({ id: 5 })], lam_lai: { luc: '2027-01-03T10:20:00', dong: [{ dong_id: 5, ly_do_chu: 'Rơi ly' }] } }))[0] || {};
  k('T21 tem làm lại: ngày giờ của lần làm lại, dải LÀM LẠI còn nguyên', ll.ngay === '03/01' && ll.gio === '10:20' && ll.dau === '↻ LÀM LẠI · Rơi ly', J(ll));
  k('T22 tem in lại còn nhãn "IN LẠI · LẦN 2"', bo(DON(), {}, { inLai: true, lan: 2 })[0]?.chuInLai === 'IN LẠI · LẦN 2');
  k('K2 đơn huỷ không ra tem', bo(DON({ status: 'cancelled' })).length === 0);
  const pc = I.dungBoIn(ba, st({ gio_ngon: { tra: 2 } }), { nhomTheoMa: NHOM, loai: ['bill', 'pha_che'], kem: KEM });
  k('K3 bill và phiếu pha chế không đổi khi có giờ / tên gọi', J(pc) === J(I.dungBoIn(ba, {}, { nhomTheoMa: NHOM, loai: ['bill', 'pha_che'] })) && Object.keys(pc[1].trang[0]).join() === 'kieu,ma,gio,dong,inLai');
  k('K4 chữ trong tờ bill không có {gio} / câu nhắc tem', !/Ngon nhất/.test(J(H.danhSachTo ? H.danhSachTo(H.HOA_DON_MAU_QUEN, {}) : '')));
  muc('[N] ba đường in đều truyền tên gọi; màn Cài đặt có ô sửa');
  const doc = (...p) => fs.readFileSync(path.join(SRC, ...p), 'utf8');
  k('N1 trình duyệt, trạm in, làm lại: dungBoIn nhận kem từ hoa_don.tem', /kem: hd\?\.tem/.test(doc('components', 'InvoicePrint.jsx')) && /kem: d\.hoa_don\?\.tem/.test(doc('components', 'HopLamLai.jsx')) && /kem: hd\?\.tem/.test(doc('pages', 'TramIn', 'VeTrang.jsx')));
  const cd = doc('pages', 'InvoiceSettings.jsx');
  k('N2 Cài đặt: ô giờ từng nhóm, gợi ý dòng cuối, chặn lưu khi gõ sai, lưu dạng số', /gio_ngon: \{ \.\.\.b\.gio_ngon, \[g\.ma\]: e\.target\.value \}/.test(cd) && /k === "tem_chan" \? CAU_NHAC_TEM/.test(cd) && /kiemGioNgon\(Object\.fromEntries\(Object\.entries\(boIn\.gio_ngon \|\| \{\}\)\.filter\(\(\[g\]\) => !boIn\.khong_pha\.includes\(g\)\)\)\)/.test(cd) && /soGioNgon\(v\)\]\)\.filter/.test(cd));
}

async function phanV() {
  muc('[V] vẽ thật (Chromium): tem xấu nhất vẫn gọn trong khổ');
  const I = await nap('inPhieu.js');
  const pw = nmCo('playwright') || nmCo('playwright-core');
  const exe = fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined;
  let tr = null; try { tr = pw && await pw.chromium.launch({ ...(exe ? { executablePath: exe } : {}), args: ['--no-sandbox'] }); } catch { /* không mở được */ }
  const DAI = 'Trà Dưỡng Nhan Thảo Mộc Hoa Cúc Mật Ong Đặc Biệt', GC = 'Ít đường, không đá, thêm gừng, mang ra xe giúp';
  const goc = { kieu: 'tem', rong: 50, cao: 30, ten: 'Trà An Nhiên', ghiChu: '', khach: 'Chị Lan', nhan: 'Tại quầy', ma: '007', ngay: '02/01', gio: '09:05', stt: '1/1', ly: 'Ly 1/1', inLai: false, chuInLai: 'IN LẠI · LẦN 2', dau: '', chan: '' };
  const cat = (s) => s.slice(0, 39) + '…';
  const TP4 = ['+ Nếp cẩm x2', '+ Hạt sen', '+ Kỷ tử', '+ Nhựa đào'];
  const ds = {
    thuong: {}, coGhiChu: { ghiChu: 'Ít đường' }, coChan: { chan: 'Ngon nhất trong 2 giờ', ghiChu: 'Ít đường', topping: ['+ Hạt sen'] },
    dai: { ten: cat(DAI), ghiChu: cat(GC), topping: TP4, chan: 'Ngon nhất trong 2 giờ' },
    tatCa: { ten: cat(DAI), ghiChu: cat(GC), topping: TP4, chan: 'Ngon nhất trong 2 giờ', dau: 'Tứ Quý Đường', combo: 'Trong Combo Sáng An Lành', inLai: true },
    giaoDai: { khach: 'Bạn Wolfeschlegelsteinhau · 0678', nhan: 'Giao hàng', ten: cat(DAI), ghiChu: cat(GC), topping: TP4.slice(0, 2), ly: 'Ly 12/24', stt: '12/24' },
    san: { ma: 'GF GF-48219KX7', soNoiBo: 'GF4821', nhan: 'ShopeeFood', ly: 'Ly 10/12', topping: TP4, ghiChu: cat(GC) },
    chuHoa: { ten: 'TRÀ DƯỠNG NHAN THẢO MỘC HOA CÚC MẬT ONG…', ghiChu: 'KHÔNG ĐƯỜNG KHÔNG ĐÁ THÊM GỪNG NÓNG NHÉ…' },
    haiDongGhiChu: { ghiChu: 'Ít đường\nMang ra xe' },
    sanDai: { ma: 'XX WWMMWW48219', soNoiBo: 'GF4821', nhan: 'ShopeeFood', ly: 'Ly 10/12' },
    inLaiDai: { inLai: true, chuInLai: 'IN LẠI THEO YÊU CẦU KHÁCH HÀNG Ở QUẦY · LẦN 2', topping: TP4, ghiChu: cat(GC) },
    coMoc: { ten: 'Trưởng Dưỡng Ươm Hương Sườn Thượng Hươ…', ghiChu: 'Đường đường đường được nước ngược ươn…', topping: TP4 },
    lamLai: { dau: '↻ LÀM LẠI · Khách đổi ý muốn ly khác…', ghiChu: cat(GC), topping: TP4 },
  };
  const KHO = [[50, 30], [40, 30], [60, 40], [35, 25]], tem = KHO.flatMap(([rong, cao]) => Object.entries(ds).map(([ten, o]) => [ten, { ...goc, rong, cao, ...o }]));
  k('V2 tem thường có dòng cuối thì in được dòng cuối (chỉ tem quá chật mới bỏ)', I.xepTem?.({ ...goc, ...ds.coChan }).chan === true && tem.some(([, t]) => t.chan && I.xepTem?.(t).chan === false));
  k('V3 tem ít chữ dùng cỡ chữ to nhất, không gộp topping', (() => { const x = I.xepTem?.({ ...goc, ...ds.coChan }); return x?.co.ten === 10.5 && x.gop === false && x.so === 15 && x.thu === 1; })());
  if (!tr) {   // cùng số ca với máy có Chromium (cổng A16 so số ca); ca này chỉ nói đúng phần nó kiểm
    chuaKiem++; console.log('  ⚠ CHƯA KIỂM: không có Chromium — chưa đo tem thật, V1 chỉ kiểm phép ước lượng');
    k(`V1 ${tem.length} tem: xepTem trả cách xếp dùng được (0 < thu ≤ 1) — CHƯA đo thật vì máy này không có Chromium`, tem.every(([, t]) => { const x = I.xepTem?.(t); return x?.thu > 0 && x.thu <= 1; }));
    return;
  }
  try {
    const esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
    const kq = esbuild.buildSync({ stdin: { contents: `import { VungTrang, taiLieuIn } from ${J(path.join(SRC, 'components', 'InPhieu.jsx'))}; import { renderToStaticMarkup } from 'react-dom/server'; import { createElement } from 'react';
      export const ve = (viec) => taiLieuIn('t', renderToStaticMarkup(createElement(VungTrang, { viec, cha: null })), viec.kho);`, resolveDir: path.join(GOC, 'client'), loader: 'js' },
      bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic', nodePaths: [path.join(GOC, 'client', 'node_modules')], define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env': '{}' }, logLevel: 'silent' });
    const mo = { exports: {} };
    new Function('module', 'exports', 'require', 'localStorage', kq.outputFiles[0].text)(mo, mo.exports, require, { getItem: () => null, setItem() {}, removeItem() {} });
    const trang = await tr.newPage();
    const raXau = [];
    let soTem = 0;
    for (const [ten, t] of tem) {
      await trang.setContent(mo.exports.ve({ loai: 'tem', kho: `${t.rong}x${t.cao}`, trang: [t] }));
      const r = await trang.evaluate(() => { const e = document.querySelector('.trang'), k = e.getBoundingClientRect();
        const con = [...e.querySelectorAll('*')].map((x) => x.getBoundingClientRect()); return { tran: Math.max(...con.map((c) => c.bottom)) - k.bottom, ngang: Math.max(...con.map((c) => c.right)) - k.right, cuon: e.scrollHeight - e.clientHeight, cuonN: e.scrollWidth - e.clientWidth, chu: e.innerText.replace(/\s+/g, ' ') }; });
      soTem++;
      const du = [t.ten, t.ghiChu, ...(t.topping || []).map((x) => x.replace(/^\+ /, '')), t.ly, t.gio, t.ngay, t.ma, t.khach, t.nhan, t.soNoiBo, t.dau, t.combo, t.inLai && t.chuInLai].filter(Boolean).every((x) => r.chu.includes(x.replace(/\s+/g, ' ')));
      if (r.tran > 0.5 || r.ngang > 0.5 || r.cuon > 1 || r.cuonN > 1 || !du) raXau.push(`${t.rong}x${t.cao} ${ten}: dọc ${r.tran.toFixed(1)} ngang ${r.ngang.toFixed(1)} cuộn ${r.cuon}/${r.cuonN} đủ chữ ${du}`);
    }
    k(`V1 ${soTem} tem (4 khổ × ${Object.keys(ds).length} kiểu xấu nhất): không tràn khổ, đủ số đơn · khách · cách nhận · món · combo · ghi chú · topping · số ly · dải đầu · nhãn in lại`, soTem === 4 * Object.keys(ds).length && raXau.length === 0, raXau.join(' | '));
  } finally { await tr.close(); }
}

(async () => {
  await doan('G', phanG); await doan('M', phanM); await doan('T', phanT); await doan('V', phanV);
  console.log(`\n${dat} đạt · ${hong} hỏng${chuaKiem ? ` · ${chuaKiem} CHƯA KIỂM` : ''}`);
  process.exit(hong ? 1 : 0);
})();
