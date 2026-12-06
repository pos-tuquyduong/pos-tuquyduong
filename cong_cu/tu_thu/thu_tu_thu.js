#!/usr/bin/env node
/**
 * TU-THU-1 — bài thử phần KHUNG của bộ tự thử cong_cu/tu_thu/ (KHÔNG mở trình duyệt: máy cổng không có Chromium; bộ tự thử bằng trình
 * duyệt chạy tay `node cong_cu/tu_thu/chay.js`, bài thử đột biến của nó ở viec/TU-THU-1/dot_bien.py). Chạy ở GỐC kho:
 *     node cong_cu/tu_thu/thu_tu_thu.js
 * Canh: gia_lap trao máy qua main({ thuMuc }) (App KH sẽ ghép đường này — đổi là bài đỏ) · khoá mạng chỉ 127.0.0.1 · Ahamove giả + xoá
 * biến cổng thật · ngân hàng giả ký đúng như máy chủ kiểm · báo cáo HTML · danh sách kịch bản đủ màn của phiếu.
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');

const TU = __dirname;
const GOC = path.join(TU, '..', '..');
const viet = (s) => process.stdout.write(s + '\n');
const ket = [];
const bang = (mong, that, nhan) => { if (JSON.stringify(mong) !== JSON.stringify(that)) throw new Error(`${nhan}: mong ${JSON.stringify(mong)}, thật ${JSON.stringify(that)}`); };
const dung = (dk, nhan) => { if (!dk) throw new Error(nhan); };
async function ca(ma, ten, fn) {
  try { await fn(); ket.push(true); viet(`  ✓ ${ma} ${ten}`); } catch (e) { ket.push(false); viet(`  ✗ ${ma} ${ten} — ${String(e && e.message || e).split('\n')[0].slice(0, 200)}`); }
}
const goiJson = async (url, method = 'GET', body) => {
  const r = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: body && JSON.stringify(body) });
  return { status: r.status, j: await r.json().catch(() => ({})) };
};
const BIEN = process.env;

async function main() {
  const tam = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_tu_thu_'));
  process.on('exit', () => fs.rmSync(tam, { recursive: true, force: true }));

  // G1 trước: nạp gia_lap (A1 an toàn) + dựng máy trên kho tạm — cùng đường cong_cu/tu_thu/chay.js dùng.
  let may;
  await ca('G1', 'gia_lap: main({ thuMuc }) dựng máy trên kho TẠM đó, trả ĐÚNG { goc, ctx, db }; máy trả lời, có dữ liệu mẫu', async () => {
    const { main: dungMay } = require(path.join(GOC, 'cong_cu', 'gia_lap', 'chay.js'));
    dung(typeof dungMay === 'function', 'gia_lap không xuất main');
    may = await dungMay({ thuMuc: tam });
    dung(/^http:\/\/127\.0\.0\.1:\d+\/api\/pos$/.test(may.goc), 'goc lạ: ' + may.goc);
    dung(fs.existsSync(path.join(tam, 'kho.db')), 'kho không nằm trong thuMuc truyền vào');
    bang(200, (await may.ctx.goi('chu', 'GET', '/settings')).status, 'GET /settings');
    dung(await may.db.queryOne("SELECT 1 AS co FROM pos_products WHERE name = 'Hồng Tân Sinh'"), 'thiếu dữ liệu mẫu');
    bang(['ctx', 'db', 'goc'], Object.keys(may).sort(), 'khoá main trả về');
  });

  let laNoiBo;
  await ca('N1', 'khoá mạng laNoiBo: 127.0.0.1 / localhost qua; Ahamove, SePay, tên miền quán, "127.0.0.1.<lạ>", chuỗi rác bị chặn', async () => {
    ({ laNoiBo } = require(path.join(TU, 'chay.js')));
    for (const u of ['http://127.0.0.1:5000/api/pos/orders', 'http://localhost:8080/']) bang(true, laNoiBo(u), u);
    for (const u of ['https://apistg.ahamove.com/v3/orders', 'https://my.sepay.vn/', 'https://pos-tuquyduong.io.vn/', 'http://127.0.0.1.lam-gia.com/', 'rác', undefined]) bang(false, laNoiBo(u), String(u));
  });
  await ca('N2', 'sau khi nạp bộ tự thử: fetch ra ngoài bị TỪ CHỐI (không mở kết nối); fetch 127.0.0.1 vẫn chạy', async () => {
    let loi = '';
    // .invalid không bao giờ phân giải (RFC 2606): trên bản chưa khoá bài cũng KHÔNG chạm dịch vụ thật nào
    try { await fetch('https://ahamove-tu-thu.invalid/v3/accounts/token'); } catch (e) { loi = e.message; }
    dung(/chặn gọi ra ngoài/.test(loi), 'fetch ra ngoài không bị khoá: ' + (loi || 'đi qua'));
    bang(200, (await fetch(may.goc.replace(/\/api\/pos$/, '/'))).status, 'fetch máy tự thử');
  });
  await ca('N3', 'đường song song của fetch: https.get / dns theo tên máy ngoài bị TỪ CHỐI; localhost vẫn phân giải', async () => {
    const loi = await new Promise((ok) => require('https').get('https://ahamove-tu-thu.invalid/', () => ok('đi qua')).on('error', (e) => ok(e.message)));
    dung(/chặn phân giải/.test(loi), 'https.get ra ngoài không bị khoá: ' + loi);
    let loi2 = '';
    try { await require('dns').promises.lookup('sepay-tu-thu.invalid'); } catch (e) { loi2 = e.message; }
    dung(/chặn phân giải/.test(loi2), 'dns.promises.lookup không bị khoá: ' + (loi2 || 'đi qua'));
    const dc = await new Promise((ok) => require('dns').lookup('localhost', (e, d) => ok(e ? e.message : d)));
    dung(/^(127\.0\.0\.1|::1)$/.test(dc), 'localhost không phân giải: ' + dc);
  });

  let aha;
  await ca('A1', 'Ahamove giả: xoá MỌI biến cổng thật + khoá App KH (AHAMOVE_ / SEPAY_ / TINGEE_ / PAYOS_ / CONG_QR / GUI_MA_KHACH / KH_JWT_ / KH_HOST) rồi trỏ Ahamove về 127.0.0.1', async () => {
    Object.assign(BIEN, { AHAMOVE_BASE_URL: 'https://api.ahamove.com', AHAMOVE_SDT: '0912345678', SEPAY_SO_TK: '1234', TINGEE_MA: 'x', PAYOS_MA: 'x',
      CONG_QR: 'payos', GUI_MA_KHACH: 'zalo', KH_JWT_SECRET: 'khoa-that', KH_HOST: 'app.vd' });
    const { dungAhamoveGia } = require(path.join(TU, 'ahamove_gia.js'));
    aha = await dungAhamoveGia();
    for (const k of ['SEPAY_SO_TK', 'TINGEE_MA', 'PAYOS_MA', 'CONG_QR', 'GUI_MA_KHACH', 'KH_JWT_SECRET', 'KH_HOST']) bang(undefined, BIEN[k], k);
    dung(BIEN.AHAMOVE_BASE_URL === aha.goc && /^http:\/\/127\.0\.0\.1:\d+$/.test(aha.goc), 'AHAMOVE_BASE_URL = ' + BIEN.AHAMOVE_BASE_URL);
    bang(aha.goc, BIEN.AHAMOVE_DIA_CHI_URL, 'AHAMOVE_DIA_CHI_URL');
    bang('0900000999', BIEN.AHAMOVE_SDT, 'AHAMOVE_SDT (số giả)');
  });
  await ca('A2', 'Ahamove giả trả đúng dạng: báo phí 23.000đ · 3.2 km, tạo chuyến, xem, huỷ; gợi ý địa chỉ có quán + người nhận', async () => {
    const p = await goiJson(aha.goc + '/v3/orders/estimates', 'POST', { services: [{ _id: 'SGN-BIKE' }], path: [{ address: 'a' }, { address: 'b' }] });
    bang([200, 23000, 3.2], [p.status, p.j[0]?.data?.total_price, p.j[0]?.data?.distance], 'báo phí');
    const t = await goiJson(aha.goc + '/v3/orders', 'POST', { path: [] });
    dung(t.status === 200 && /^AHA_GIA_\d+$/.test(t.j.order_id), 'tạo chuyến: ' + JSON.stringify(t.j));
    bang('ASSIGNING', (await goiJson(aha.goc + '/v3/orders/' + t.j.order_id)).j.status, 'trạng thái mới');
    bang(200, (await goiJson(aha.goc + '/v3/orders/' + t.j.order_id, 'DELETE')).status, 'huỷ chuyến');
    bang('CANCELLED', (await goiJson(aha.goc + '/v3/orders/' + t.j.order_id)).j.status, 'trạng thái sau huỷ');
    const g = await goiJson(aha.goc + '/dplaces/web/v2/autocomplete?text=x');
    bang(['GY0', 'GY1'], g.j.features.map((f) => f.properties.ref_id), 'gợi ý địa chỉ');
  });

  await ca('B1', 'ngân hàng giả: tin báo tiền về có chữ ký mà server/utils/sepay.js kiemBao CHẤP NHẬN; sửa một chữ của thân → kiemBao TỪ CHỐI', async () => {
    const { datNganHangGia } = require(path.join(TU, 'ngan_hang_gia.js'));
    const nh = datNganHangGia();
    bang('sepay', BIEN.CONG_QR, 'CONG_QR');
    let nhan;
    const ngheThu = http.createServer((req, res) => { const c = []; req.on('data', (d) => c.push(d)); req.on('end', () => { nhan = { h: req.headers, than: Buffer.concat(c) }; res.end('{}'); }); });
    await new Promise((ok) => ngheThu.listen(0, '127.0.0.1', ok));
    const st = await nh.tienVe(`http://127.0.0.1:${ngheThu.address().port}`, { noi_dung: 'TQD123456', con_lai: 27000, tao_luc: '2026-12-04T10:00:00' });
    ngheThu.close();
    bang(200, st, 'HTTP');
    const sepay = require(path.join(GOC, 'server', 'utils', 'sepay.js'));
    bang(true, sepay.kiemBao(nhan.h, nhan.than), 'kiemBao thân gốc');
    bang(false, sepay.kiemBao(nhan.h, Buffer.from(nhan.than.toString().replace('27000', '27001'))), 'kiemBao thân bị sửa');
    const b = JSON.parse(nhan.than);
    bang([27000, 'in', 'TQD123456'], [b.transferAmount, b.transferType, b.code], 'thân tin báo');
  });

  await ca('R1', 'báo cáo: dòng "ĐẠT 1 / 2 bước", bước hỏng tô đỏ + lý do (đã thoát HTML), tiêu đề đỏ; đủ bước thì tiêu đề xanh', async () => {
    const { vietBaoCao } = require(path.join(TU, 'bao_cao.js'));
    const ra = path.join(tam, 'bc');
    fs.mkdirSync(ra);
    vietBaoCao(ra, [{ kb: '02_ban_hang', khung: 'may_tinh', buoc: [{ ten: 'chạm món', dat: true, anh: 'anh/01.png' }, { ten: 'thu tiền', dat: false, lyDo: '<b>quá giờ', anh: '' }] }], { dat: 1, tong: 2, giay: 9 });
    const h = fs.readFileSync(path.join(ra, 'index.html'), 'utf8');
    dung(h.includes('<h1 class="do">Tự thử POS — ĐẠT 1 / 2 bước · 9 s</h1>'), 'thiếu tiêu đề đỏ ĐẠT 1 / 2');
    dung(/<figure class="hong"><figcaption>2\. thu tiền ✗ <b>&lt;b&gt;quá giờ<\/b>/.test(h), 'bước hỏng không tô đỏ / lý do không thoát HTML');
    dung(h.includes('<figure class="dat"><figcaption>1. chạm món ✓') && h.includes('src="anh/01.png"'), 'bước đạt thiếu ảnh');
    vietBaoCao(ra, [{ kb: 'x', khung: 'may_tinh', buoc: [{ ten: 'a', dat: true }] }], { dat: 1, tong: 1, giay: 1 });
    dung(fs.readFileSync(path.join(ra, 'index.html'), 'utf8').includes('<h1 class="xanh">'), 'đủ bước mà tiêu đề không xanh');
  });

  await ca('R2', 'thư mục báo cáo --ra: có file lạ → TỪ CHỐI, file còn nguyên; chưa có / rỗng → tạo; báo cáo cũ (có dấu) → dọn sạch rồi tạo lại', async () => {
    const { datThuMucBaoCao, DAU_BAO_CAO } = require(path.join(TU, 'chay.js'));
    const la = path.join(tam, 'ra_la');
    fs.mkdirSync(la);
    fs.writeFileSync(path.join(la, 'quan_trong.txt'), 'x');
    let loi = '';
    try { datThuMucBaoCao(la); } catch (e) { loi = e.message; }
    dung(/KHÔNG xoá/.test(loi), 'không từ chối thư mục có file lạ: ' + (loi || 'đi qua'));
    dung(fs.existsSync(path.join(la, 'quan_trong.txt')), 'file của người dùng bị xoá');
    const moi = path.join(tam, 'ra_moi');
    datThuMucBaoCao(moi);
    dung(fs.existsSync(path.join(moi, 'anh')) && fs.existsSync(path.join(moi, DAU_BAO_CAO)), 'thư mục mới thiếu anh/ hoặc dấu');
    fs.writeFileSync(path.join(moi, 'anh', 'cu.png'), 'x');
    datThuMucBaoCao(moi);
    bang([], fs.readdirSync(path.join(moi, 'anh')), 'ảnh cũ sau khi dọn');
    const rong = path.join(tam, 'ra_rong');
    fs.mkdirSync(rong);
    datThuMucBaoCao(rong);
    dung(fs.existsSync(path.join(rong, DAU_BAO_CAO)), 'thư mục rỗng không nhận');
  });

  await ca('K1', 'kịch bản: mỗi file "<số>_<tên>.js" xuất chay(); khung chỉ máy tính 1280 / điện thoại 390; đủ màn phiếu A2; có kịch bản chạy trên điện thoại', async () => {
    const tep = fs.readdirSync(path.join(TU, 'kich_ban')).filter((f) => f.endsWith('.js'));
    const khung = new Set();
    for (const f of tep) {
      dung(/^\d+_[a-z0-9_]+\.js$/.test(f), 'tên kịch bản sai khuôn: ' + f);
      const kb = require(path.join(TU, 'kich_ban', f));
      dung(typeof kb.chay === 'function', f + ' không xuất chay');
      for (const k of kb.khung || ['may_tinh']) { dung(['may_tinh', 'dien_thoai'].includes(k), `${f}: khung lạ ${k}`); khung.add(k); }
    }
    for (const m of ['dang_nhap', 'ban_hang', 'don_hang', 'khach', 'kho', 'giao_hang', 'cai_dat', 'man_khach']) dung(tep.some((f) => f.includes('_' + m)), 'thiếu kịch bản ' + m);
    bang(['dien_thoai', 'may_tinh'], [...khung].sort(), 'khung dùng');
  });

  const hong = ket.filter((x) => !x).length;
  viet(`${ket.length - hong} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
}

main().catch((e) => { viet('SẬP: ' + (e && e.stack || e)); process.exit(2); });
