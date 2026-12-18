#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  THỬ HOAN-TIEN-2b — màn quầy hoàn tiền: hàm thuần THẬT (client/src/utils/hoanTien.js) + thành phần VẼ THẬT (react → HTML tĩnh qua esbuild):
 *  nút Hoàn ở chi tiết đơn · hộp hoàn (3 cách theo máy chủ, PIN / người duyệt, mã lượt bấm mỗi hộp — treo theo đơn khi chưa rõ, khoá khi gửi) · khoản đã hoàn + phiếu chi /
 *  ảnh biên lai · thẻ Cần duyệt (số TK chỉ khi máy chủ gửi) · dòng Hoàn trả ở Sổ sách / Đối soát / Báo cáo "Hôm nay". Phần máy chủ: thu_HOANTIEN2.js [H39].
 * ═══════════════════════════════════════════════════════════════════════════
 *  BÀI NÀY PHẢI ĐỎ TRƯỚC KHI VÁ (K3). Chạy ở GỐC kho POS:  node cong_cu/thu_HOANTIEN2b.js   (--goc <thư mục> cho bản sao đột biến)
 *  Số mong đợi viết TAY. Ca "phải KHÔNG X" có ca đối chứng ngay cạnh (K3).
 * ═══════════════════════════════════════════════════════════════════════════
 */
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const iG = process.argv.indexOf('--goc');
const GOC = path.resolve(iG > 0 ? process.argv[iG + 1] : path.join(__dirname, '..'));
const CL = (...p) => path.join(GOC, 'client', 'src', ...p);
// dò nối TRÊN MÃ, bỏ chú thích: marker nằm trong chú thích không làm ca xanh (E13 · soát lần 1)
const boChuThich = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/.*$/gm, '$1');
const doc = (...p) => { try { return boChuThich(fs.readFileSync(CL(...p), 'utf8')); } catch { return ''; } };

let dat = 0, hong = 0;
const k = (ten, dung, them = '') => { if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); } };
const muc = (t) => console.log('\n' + t);
const js = (x) => JSON.stringify(x);
const chu = (h) => String(h || '').replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
const thu = (f) => { try { return f(); } catch (e) { return 'LỖI: ' + e.message; } };

// ── vỏ thay cho module có tác dụng phụ (api đọc localStorage lúc nạp) — ghi lại lời gọi ──
const VO = {
  'utils/api': `const g = (ten) => (...a) => { (globalThis.__H.goi = globalThis.__H.goi || []).push([ten, ...a]); return new Promise(() => {}); };
    export const api = { get: g('get'), post: g('post'), put: g('put'), delete: g('delete'), request: g('request'), getToken: () => '' };
    export const hoanApi = { docDon: g('hoan.docDon'), xin: g('hoan.xin'), inPhieu: g('hoan.inPhieu'), ganAnh: g('hoan.ganAnh'), anh: g('hoan.anh'), maMoi: () => 'ma-vo' };
    export const viecApi = new Proxy({}, { get: (t, ten) => g('viec.' + String(ten)) });
    export const reportsApi = new Proxy({}, { get: (t, ten) => g('reports.' + String(ten)) });
    export const productsApi = { list: g('products.list') };
    export const khoMaGhi = { doc: () => ({}), luu: () => {} }; export const cauDaGhi = g('cauDaGhi');`,
  'react-router-dom': 'export const useNavigate = () => () => {}; export const Link = () => null; export const useSearchParams = () => [new URLSearchParams(), () => {}]; export const useLocation = () => ({ pathname: "/" });',
};
async function napJsx(tep, ten) {
  try {
    const esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
    const khop = (p) => Object.keys(VO).find((kk) => p === kk || p.endsWith(kk));
    const kq = await esbuild.build({
      stdin: { resolveDir: path.join(GOC, 'client'), loader: 'js', contents: `import { ${ten.join(', ')} } from ${js(tep)};
        import { renderToStaticMarkup } from 'react-dom/server'; import { createElement } from 'react';
        export const ve = (C, p) => renderToStaticMarkup(createElement(C, p)); export { ${ten.join(', ')} };` },
      bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic', nodePaths: [path.join(GOC, 'client', 'node_modules')], logLevel: 'silent',
      define: { 'process.env.NODE_ENV': '"production"' },
      plugins: [{ name: 'vo', setup(b) {
        b.onResolve({ filter: /.*/ }, (a) => (khop(a.path) ? { path: khop(a.path), namespace: 'vo' } : undefined));
        b.onLoad({ filter: /.*/, namespace: 'vo' }, (a) => ({ contents: VO[a.path], loader: 'js' }));
      } }],
    });
    globalThis.__H = {};
    const mo = { exports: {} };
    new Function('module', 'exports', 'require', kq.outputFiles[0].text)(mo, mo.exports, require);
    return mo.exports;
  } catch (e) { return { loiNap: String(e.message).split('\n').slice(0, 3).join(' | ') }; }
}
const ve = (M, ten, p) => { if (!M || !M[ten]) return `KHÔNG CÓ ${ten}${M?.loiNap ? ' — ' + M.loiNap : ''}`; return thu(() => M.ve(M[ten], p)); };

async function main() {
  console.log('\nTHỬ HOAN-TIEN-2b — màn quầy hoàn tiền (hàm thuần thật + thành phần vẽ thật)');
  let H;
  try { H = await import(pathToFileURL(CL('utils', 'hoanTien.js')).href); } catch (e) { H = {}; }
  const co = (ten) => typeof H[ten] === 'function';
  k('B0 utils/hoanTien.js nạp được, đủ hàm', ['docSoTien', 'taiDuHoan', 'coNutHoan', 'formMoi', 'thieuGi', 'thanXin', 'taoGui', 'bamGui', 'htmlPhieuChi', 'inPhieuChi'].every(co),
    js(Object.keys(H)));
  const goiH = (ten, ...a) => (co(ten) ? thu(() => H[ten](...a)) : `không có ${ten}`);

  // ── dữ liệu mẫu đúng dạng máy chủ trả (server/hoan/duLieu.js docDon — KHÔNG có id đơn) ──
  const NGUOI = [{ username: 'chu', ten: 'Chủ quán', role: 'owner' }, { username: 'ql_a', ten: 'Quản lý A', role: 'manager' }];
  const DU_SV = { ma_don: 'ORD-20261218-0001', tran: 60000, khong_hoan: null, cach: ['tien_mat', 'chuyen_khoan'], nguoi_duyet: NGUOI, da_hoan: [] };
  const DU = { ...DU_SV, id: 5 };
  const DU_VI = { ...DU, cach: ['tien_mat', 'chuyen_khoan', 'vao_vi'] };

  muc('[NT1] Nút "Hoàn tiền" chỉ khi máy chủ trả còn hoàn > 0 — đơn sàn / đã hết không có; dữ liệu gắn đúng đơn');
  const nut = co('coNutHoan') ? [H.coNutHoan(DU, 5), H.coNutHoan({ ...DU, tran: 0, khong_hoan: { code: 'DON_SAN_KHONG_HOAN', error: 'Đơn sàn' } }, 5),
    H.coNutHoan({ ...DU, tran: 0, khong_hoan: { code: 'DON_KHONG_HOAN_DUOC', error: 'x' } }, 5), H.coNutHoan(DU, 6), H.coNutHoan(null, 5), H.coNutHoan({ ...DU, tran: 1 }, 5)] : null;
  k('B1 coNutHoan: còn 60.000 → có · đơn sàn (tran 0) → không · đã hoàn hết → không · dữ liệu của đơn khác → không · chưa tải → không · còn 1đ → có',
    js(nut) === '[true,false,false,false,false,true]', js(nut));
  let goiDoc = null;
  const du1 = co('taiDuHoan') ? await H.taiDuHoan(async (id) => { goiDoc = id; return { ...DU_SV }; }, 5).catch((e) => 'LỖI ' + e.message) : null;
  k('B1c taiDuHoan gọi máy chủ với id đơn và GẮN id vào kết quả (máy chủ không trả id) → coNutHoan mở nút', goiDoc === 5 && du1?.id === 5 && du1.tran === 60000
    && co('coNutHoan') && H.coNutHoan(du1, 5) === true, js({ goiDoc, du1 }));
  const ord = doc('pages', 'Orders.jsx');
  k('B1b Orders.jsx nối: taiDuHoan(hoanApi.docDon, …) khi mở chi tiết · nút theo coNutHoan(duHoan, selectedOrder.id) · <LyDoKhongHoan · <DaHoan · <HopHoan',
    /taiDuHoan\(hoanApi\.docDon, /.test(ord) && /coNutHoan\(duHoan, selectedOrder\.id\)/.test(ord) && /<LyDoKhongHoan /.test(ord) && /<DaHoan /.test(ord) && /<HopHoan /.test(ord));
  k('B1e đóng hộp hoàn (gửi được HAY lỗi mạng) → xoá số cũ + tải lại chi tiết: dongHoan cho cả dong lẫn xong; handleViewDetail setDuHoan(null) trước khi tải (soát lần 1 — mã mới trên số cũ ghi khoản thứ hai)',
    /const dongHoan = \(\) => \{ setMoHoan\(false\); handleViewDetail\(selectedOrder\); \};/.test(ord) && /<HopHoan [^>]*dong=\{dongHoan\}/.test(ord)
    && /xong=\{\(\) => \{ dongHoan\(\); loadOrders\(\); \}\}/.test(ord) && /const handleViewDetail = async \(order\) => \{\s*xemHoan\.current = order\.id;\s*setDuHoan\(null\);/.test(ord));
  const HH = await napJsx(CL('pages', 'Orders', 'HopHoan.jsx'), ['KhungHoan', 'LyDoKhongHoan', 'NenHoan']);
  const ly = ve(HH, 'LyDoKhongHoan', { du: { ...DU, tran: 0, khong_hoan: { code: 'DON_SAN_KHONG_HOAN', error: 'Đơn sàn — tiền do sàn giữ, không hoàn ở quầy' } } });
  const lyCon = ve(HH, 'LyDoKhongHoan', { du: DU }), lyNull = ve(HH, 'LyDoKhongHoan', { du: { ...DU, tran: 0 } });
  k('B1d chi tiết đơn không hoàn được → hiện đúng lời máy chủ (đơn sàn); còn hoàn được / không có lời → không vẽ gì',
    chu(ly).includes('Đơn sàn — tiền do sàn giữ, không hoàn ở quầy') && lyCon === '' && lyNull === '', `${chu(ly).slice(0, 120)} | ${lyCon.slice(0, 60)} | ${lyNull.slice(0, 60)}`);
  const lyMa = (code, error) => chu(ve(HH, 'LyDoKhongHoan', { du: { ...DU, tran: 0, khong_hoan: { code, error } } }));
  const ly3 = [lyMa('DON_CHUA_THU', 'Đơn còn nợ — thu nợ trước rồi mới hoàn'), lyMa('DON_KHONG_HOAN_DUOC', 'Đơn đã hoàn hết / đã huỷ — không hoàn thêm được'),
    lyMa('DON_CO_GOI', 'Đơn có gói / thẻ hội viên — không hoàn tiền, hãy dùng Huỷ đơn')];
  k('B1f lời chỉ cho đơn ĐÃ THU (ke_hoach §9.5): bill chưa thu (DON_CHUA_THU) → không vẽ · đơn huỷ / hoàn hết (DON_KHONG_HOAN_DUOC) → không vẽ · đơn có gói → vẽ lời',
    ly3[0] === '' && ly3[1] === '' && ly3[2].includes('Đơn có gói / thẻ hội viên — không hoàn tiền, hãy dùng Huỷ đơn'), js(ly3));

  muc('[NT2] Hộp hoàn: số tiền "25.000" · lý do · 3 cách THEO MÁY CHỦ · CK bắt số TK · màn KHÔNG tự chặn trần');
  const so = ['25.000', '25.000đ', '25 000', '25000', '85.001', '25,5', 'abc', '', '0', '-5'].map((s) => goiH('docSoTien', s));
  k('B2 docSoTien: "25.000" · "25.000đ" · "25 000" · "25000" → 25000 · "85.001" → 85001 · "25,5" / "abc" / "" / "0" / "-5" → null',
    js(so) === '[25000,25000,25000,25000,85001,null,null,null,null,null]', js(so));
  const f0 = co('formMoi') ? H.formMoi(DU, () => 'MA-1') : {};
  const dayDu = { ...f0, so: '25.000', ly_do: 'Khách trả ly', pin: '2468', nguoi_duyet: 'ql_a' };
  const pKhung = (them) => ({ du: DU, laChu: false, f: dayDu, dang: false, loi: '', doi: () => {}, gui: () => {}, dong: () => {}, ...them });
  const hKhong = ve(HH, 'KhungHoan', pKhung()), hCo = ve(HH, 'KhungHoan', pKhung({ du: DU_VI }));
  k('B3 khách không tài khoản (máy chủ trả 2 cách) → KHÔNG "Vào tài khoản"; máy chủ trả 3 cách → có; hiện "tối đa 60.000đ" của máy chủ',
    !chu(hKhong).includes('Vào tài khoản') && chu(hKhong).includes('Tiền mặt') && chu(hKhong).includes('Chuyển khoản') && chu(hCo).includes('Vào tài khoản')
    && chu(hKhong).includes('tối đa 60.000đ'), chu(hKhong).slice(0, 200));
  const ck = { ...dayDu, cach: 'chuyen_khoan' };
  const t4 = [goiH('thieuGi', ck, DU, false), goiH('thieuGi', { ...ck, so_tk: '0123456789' }, DU, false), goiH('thieuGi', { ...ck, so_tk: '0123456789', ngan_hang: 'VCB' }, DU, false),
    goiH('thieuGi', { ...dayDu, so: '85.001' }, { ...DU, tran: 85000 }, false), goiH('thieuGi', { ...dayDu, ly_do: '   ' }, DU, false), goiH('thieuGi', { ...dayDu, so: 'abc' }, DU, false)];
  k('B4 thieuGi: CK thiếu số TK → lời · thiếu ngân hàng → lời · đủ → null · 85.001 trên trần 85.000 → null (máy chủ quyết) · lý do trắng → lời · số sai → lời',
    typeof t4[0] === 'string' && /tài khoản/.test(t4[0]) && typeof t4[1] === 'string' && t4[2] === null && t4[3] === null && typeof t4[4] === 'string' && typeof t4[5] === 'string', js(t4));
  const hCk = ve(HH, 'KhungHoan', pKhung({ f: ck }));
  k('B4b chọn Chuyển khoản → có ô số tài khoản + ngân hàng; Tiền mặt → không', /Số tài khoản/.test(hCk) && /Ngân hàng/.test(hCk) && !/Số tài khoản/.test(hKhong));

  muc('[NT3] Chủ quán PIN làm thẳng · người khác chọn người duyệt · mã lượt bấm MỘT lần mỗi hộp · khoá khi đang gửi');
  const hChu = ve(HH, 'KhungHoan', pKhung({ laChu: true })), hNv = ve(HH, 'KhungHoan', pKhung()), hRong = ve(HH, 'KhungHoan', pKhung({ du: { ...DU, nguoi_duyet: [] } }));
  k('B5 chủ quán → ô PIN + "Hoàn ngay", không chọn người duyệt; nhân viên → chọn đúng danh sách máy chủ (Chủ quán, Quản lý A) + "Gửi duyệt", không ô PIN',
    /PIN chủ quán/.test(hChu) && chu(hChu).includes('Hoàn ngay') && !/<select/.test(hChu) && /<select/.test(hNv) && chu(hNv).includes('Quản lý A')
    && /value="ql_a"/.test(hNv) && chu(hNv).includes('Gửi duyệt') && !/PIN chủ quán/.test(hNv), chu(hNv).slice(0, 200));
  k('B5b danh sách người duyệt rỗng → câu "Không có ai duyệt được" và nút gửi KHOÁ', chu(hRong).includes('Không có ai duyệt được')
    && /<button[^>]*id="nut-gui-hoan"[^>]*disabled/.test(hRong), chu(hRong).slice(0, 160));
  const t6 = [goiH('thieuGi', { ...dayDu, pin: '' }, DU, true), goiH('thieuGi', dayDu, DU, true), goiH('thieuGi', { ...dayDu, nguoi_duyet: '' }, DU, false), goiH('thieuGi', dayDu, DU, false)];
  k('B6 chủ quán không PIN → lời; có PIN → null · nhân viên chưa chọn người duyệt → lời; đã chọn → null', typeof t6[0] === 'string' && t6[1] === null
    && typeof t6[2] === 'string' && t6[3] === null, js(t6));
  const b1 = goiH('thanXin', dayDu, 5, false), b2 = goiH('thanXin', { ...dayDu, so: '20.000' }, 5, false), bc = goiH('thanXin', { ...ck, so_tk: '0123 456 789', ngan_hang: 'VCB', ten_tk: 'AN' }, 5, true);
  const ma2 = co('formMoi') ? [H.formMoi(DU, () => 'A').ma_gui, H.formMoi(DU, () => 'B').ma_gui] : [];
  k('B7 thanXin: cùng hộp (đổi số giữa chừng) → CÙNG ma_gui "MA-1" · nhân viên gửi nguoi_duyet, không pin · chủ quán gửi pin, không nguoi_duyet · CK có tai_khoan · hai hộp → hai mã',
    b1?.ma_gui === 'MA-1' && b2?.ma_gui === 'MA-1' && b1.so_tien === 25000 && b2.so_tien === 20000 && b1.order_id === 5 && b1.nguoi_duyet === 'ql_a' && !('pin' in b1)
    && b1.cach === 'tien_mat' && !('tai_khoan' in b1) && bc?.pin === '2468' && !('nguoi_duyet' in bc) && bc.tai_khoan?.so_tk === '0123 456 789' && bc.tai_khoan.ngan_hang === 'VCB'
    && js(ma2) === '["A","B"]', js({ b1, b2, bc, ma2 }));
  const treo = [];
  const gui = co('taoGui') ? H.taoGui((than) => new Promise((ok, loi) => treo.push({ than, ok, loi }))) : null;
  let r7 = null;
  if (gui) {
    const p1 = gui({ ...dayDu, pin: '1111' }, 5, true);
    const r2 = await Promise.race([gui({ ...dayDu, pin: '1111' }, 5, true), new Promise((r) => setImmediate(() => r({ treo: true })))]);   // bỏ khoá → lượt 2 treo: báo đỏ, không sập
    const soLan = treo.length;
    treo[0]?.loi(Object.assign(new Error('Chỉ hoàn được tối đa 85.000đ'), { code: 'VUOT_TRAN' }));
    const r1 = await p1;
    const p3 = gui({ ...dayDu, so: '20.000' }, 5, true);
    treo[treo.length - 1]?.ok({ success: true, yeu_cau: { id: 9 } });
    const r3 = await p3;
    r7 = { soLan, boQua: r2?.boQua, loi: r1?.loi?.message, code: r1?.loi?.code, ma: treo.map((x) => x.than.ma_gui), kq: r3?.kq?.yeu_cau?.id, n: treo.length };
  }
  k('B7b taoGui: bấm lần 2 khi lượt 1 chưa xong → KHÔNG gọi máy chủ (1 lần gọi, lượt 2 bỏ qua) · lượt 1 lỗi → trả NGUYÊN lời máy chủ · bấm lại → gọi được, CÙNG ma_gui',
    r7?.soLan === 1 && r7.boQua === true && r7.loi === 'Chỉ hoàn được tối đa 85.000đ' && r7.code === 'VUOT_TRAN' && js(r7.ma) === '["MA-1","MA-1"]' && r7.kq === 9 && r7.n === 2, js(r7));
  let r7d = null;
  if (co('motLuot')) {
    let goi = 0, xong1 = null;
    const l = H.motLuot((x) => { goi++; return x === 'treo' ? new Promise((ok) => { xong1 = ok; }) : Promise.resolve(x + '!'); });
    const q1 = l('treo');
    const q2 = await Promise.race([l('b'), new Promise((r) => setImmediate(() => r({ treo: true })))]);
    xong1?.('a!');
    const q1k = await q1, q3 = await l('c');
    r7d = { goi, q2, q1: q1k.kq, q3: q3.kq };
  }
  k('B7d motLuot (khoá chung của hộp gửi + nút In phiếu chi / Gắn ảnh): gọi lần 2 khi lần 1 chưa xong → { boQua }, không gọi máy chủ; xong lần 1 → gọi lại được',
    r7d?.goi === 2 && r7d.q2?.boQua === true && r7d.q1 === 'a!' && r7d.q3 === 'c!', js(r7d));
  const hDang = ve(HH, 'KhungHoan', pKhung({ dang: true })), hMo = ve(HH, 'KhungHoan', pKhung());
  const thoiKhoa = (h) => /<button[^>]*disabled=""[^>]*>Thôi<\/button>/.test(h);
  k('B8b đang gửi → nút "Thôi" KHOÁ (không đóng hộp giữa lúc máy chủ đang ghi — soát lần 2); không gửi → "Thôi" bấm được',
    /<button[^>]*>Thôi<\/button>/.test(hDang) && thoiKhoa(hDang) && /<button[^>]*>Thôi<\/button>/.test(hMo) && !thoiKhoa(hMo));
  let r7e = null;
  if (co('soMaTreo')) {
    const kho = (() => { let ds = { x: { ma: 'KHAC', chuaRo: true } }; return { doc: () => ds, luu: (m) => { ds = m; } }; })();   // 'x' = mã ghiTien khác: giữ nguyên
    const so = H.soMaTreo(kho);
    let n = 0;
    const moi = () => 'M' + (++n);
    const a1 = so.lay(5, moi); const c1 = so.truoc(5, a1);               // M1 · đánh dấu TRƯỚC khi gửi
    const a1b = so.lay(5, moi);                                           // hộp bị gỡ khi lượt 1 còn bay → mở lại: M1
    const a1c = H.soMaTreo(kho).lay(5, moi);                              // F5 (sổ mới, cùng sổ phiên): M1
    so.sau(5, a1, { code: 'QUA_HAN', status: 0 }, c1);
    const b1 = so.lay(6, moi);                                            // đơn khác: M2
    const a2 = so.lay(5, moi); const c2 = so.truoc(5, a2);                // M1, đã treo
    so.sau(5, a2, { code: 'PIN_SAI', status: 400 }, c2);                  // 4xx lần gửi LẠI: vẫn treo
    const a3 = so.lay(5, moi); so.sau(5, a3, { code: 'KHOA_GUI_DA_DUNG', status: 409 }, so.truoc(5, a3));   // M1 → bỏ
    const a4 = so.lay(5, moi); so.sau(5, a4, { code: 'MAT_KET_NOI', status: 0 }, so.truoc(5, a4));          // M3 treo
    const a5 = so.lay(5, moi); so.sau(5, a5, undefined, so.truoc(5, a5));                                   // M3 → thành công bỏ
    const a6 = so.lay(5, moi); so.sau(5, a6, { code: 'VUOT_TRAN', status: 400 }, so.truoc(5, a6));          // M4 → 4xx lần ĐẦU bỏ
    const a7 = so.lay(5, moi); so.sau(5, a7, { code: 'LOI_MAY_CHU', status: 500 }, so.truoc(5, a7));        // M5 → 5xx giữ
    const a8 = so.lay(5, moi);
    r7e = { ma: [a1, a1b, a1c, b1, a2, a3, a4, a5, a6, a7, a8], c1, c2, kho: kho.doc() };
  }
  k('B7e mã treo theo đơn ĐÁNH DẤU TRƯỚC khi gửi, ở sổ phiên: hộp gỡ giữa chừng / F5 → CÙNG mã · đơn khác mã mới · 4xx lần gửi lại giữ · 409 bỏ · mất mạng giữ · thành công bỏ · 4xx lần đầu bỏ · 5xx giữ · mã khác trong sổ còn nguyên',
    js(r7e?.ma) === '["M1","M1","M1","M2","M1","M1","M3","M3","M4","M5","M5"]' && r7e.c1 === false && r7e.c2 === true
    && js(r7e.kho) === '{"x":{"ma":"KHAC","chuaRo":true},"hoan:5":{"ma":"M5","chuaRo":true}}', js(r7e));
  const tl = co('xetTraLoi') ? [{ boQua: true }, { loi: { code: 'KHOA_GUI_DA_DUNG' } }, { loi: { code: 'VUOT_TRAN' } }, { kq: { success: true, trung: true, hoan: { id: 1 } } },
    { kq: { success: true, hoan: { id: 1 } } }, { kq: { success: true, yeu_cau: { id: 2 } } }].map(H.xetTraLoi) : null;
  const bam = async (r) => {   // bamGui THẬT; việc của màn giả, ghi lại THỨ TỰ gọi
    const nk = [];
    const g = (ten) => (...a) => { nk.push([ten, ...a]); };
    const h = { gui: async () => { nk.push(['gui']); return r; }, maTreo: { truoc: g('truoc'), sau: g('sau') }, maMoi: () => 'MOI', cauDaGhi: async (p, them) => `TRUNG(${p}) ${them}`,
      baoXong: g('baoXong'), baoLoi: g('baoLoi'), lyDoLoi: (e) => 'LD:' + e.code, dong: g('dong'), xong: g('xong'), taiLai: g('taiLai'), dang: g('dang'), loi: g('loi'), vang: g('vang'),
      maGui: g('maGui') };
    await H.bamGui(h, { ...dayDu, ma_gui: 'M1' }, DU, { id: 5, code: 'DH5' }, true);
    return { viec: nk.map((x) => x[0]).join(','), nk };
  };
  const HOAN1 = { id: 1, so_tien: 25000, cach: 'tien_mat' }, D7 = 'dang,loi,vang,truoc,gui,sau,dang';
  const r7h = co('bamGui') ? { trung: await bam({ kq: { success: true, trung: true, hoan: HOAN1 } }), xong: await bam({ kq: { success: true, hoan: HOAN1 } }),
    dung: await bam({ loi: { code: 'KHOA_GUI_DA_DUNG', status: 409 } }), loi: await bam({ loi: { code: 'VUOT_TRAN', status: 400 } }), boQua: await bam({ boQua: true }) } : null;
  const cuoi = (x, ten) => x?.nk.filter((y) => y[0] === ten).pop() || [];
  const vangTrung = cuoi(r7h?.trung, 'vang')[1] || '';
  k('B7h bamGui (CẢ trình tự bấm gửi, gọi thật — soát lần 4): đánh dấu treo TRƯỚC khi gửi · trung → mã MỚI + đọc lại khoản / trần + câu vàng cauDaGhi(null, …), KHÔNG "Đã hoàn" / xong / đóng · xong → báo + xong · 409 → báo + đóng · lỗi → lời trong hộp · bỏ qua → giữ khoá',
    r7h?.trung.viec === `${D7},maGui,taiLai,vang` && r7h.xong.viec === `${D7},baoXong,xong` && r7h.dung.viec === `${D7},baoLoi,dong` && r7h.loi.viec === `${D7},loi`
    && r7h.boQua.viec === 'dang,loi,vang,truoc,gui' && js(cuoi(r7h.trung, 'truoc')) === '["truoc",5,"M1"]' && cuoi(r7h.trung, 'maGui')[1] === 'MOI'
    && vangTrung === `TRUNG(null) ${H.XEM_DA_HOAN}. Hoàn THÊM thì bấm lần nữa.` && cuoi(r7h.dung, 'baoLoi')[2] === H.XEM_DA_HOAN && cuoi(r7h.loi, 'loi')[1] === 'LD:VUOT_TRAN'
    && String(cuoi(r7h.xong, 'baoXong')[1]).startsWith('Đã hoàn 25.000đ tiền mặt — đơn DH5'), js(r7h && Object.fromEntries(Object.entries(r7h).map(([a, b]) => [a, b.viec]))));
  const hVang = vangTrung ? chu(ve(HH, 'KhungHoan', pKhung({ vang: vangTrung }))) : '';
  const xem = typeof H.XEM_DA_HOAN === 'string' ? H.XEM_DA_HOAN : '';
  k('B7g máy chủ trả `trung` (ĐÃ ghi từ lần bấm trước — CHONG-TRUNG-1 Câu 4 B) → KHÔNG "Đã hoàn": câu vàng vẽ trong hộp; lời chỉ chỗ xem đúng người xem được (yêu cầu chưa duyệt: chỉ người duyệt được chọn + chủ quán — soát lần 4); bỏ qua · 409 · lỗi · trung · xong · gửi duyệt',
    js(tl) === '["bo_qua","da_dung","loi","trung","xong","xong"]' && hVang.includes('TRUNG(null)') && hVang.includes('Hoàn THÊM thì bấm lần nữa')
    && xem.includes('chỉ người duyệt được chọn và chủ quán thấy') && !xem.includes('yêu cầu chờ duyệt ở'), `${js(tl)} ${hVang.slice(0, 80)} | ${xem}`);
  const hhT = doc('pages', 'Orders', 'HopHoan.jsx'), apiT = doc('utils', 'api.js'), htT = doc('utils', 'hoanTien.js');
  let MG = {};
  try { MG = await import(pathToFileURL(CL('utils', 'maGhi.js')).href); } catch { /* gốc chưa có */ }
  const bo = typeof MG.boMaGhi === 'function' ? [[undefined, false], [undefined, true], [{ code: 'KHOA_GUI_DA_DUNG', status: 409 }, true], [{ status: 400 }, false], [{ status: 499 }, false],
    [{ status: 400 }, true], [{ status: 500 }, false], [{ status: 0 }, false], [{ status: 399 }, false]].map(([l, t]) => MG.boMaGhi(l, t)) : null;
  k('B7i MỘT luật bỏ / giữ mã (utils/maGhi.js boMaGhi): thành công / 409 / 4xx lần đầu → bỏ · 4xx lần gửi lại / 5xx / mất mạng → giữ · api.js ghiTien VÀ hộp hoàn soMaTreo cùng gọi nó (soát lần 4)',
    js(bo) === '[true,true,true,true,true,false,false,false,false]' && /dat\(boMaGhi\(err, cu\?\.chuaRo\) \? null : \{ ma, chuaRo: true \}\);/.test(apiT)
    && /sau: \(id, ma, loi, cu\) => \{ if \(boMaGhi\(loi, cu\)\) dat\(id, null\); \}/.test(htT), js(bo));
  k('B7f HopHoan nối: sổ treo = sổ phiên của api.js (khoMaGhi) · mở hộp maTreo.lay(order.id, …) · bấm = bamGui với gui / maTreo / cauDaGhi / taiLai · Orders: taiLai đọc lại khoản / trần, hộp giữ khi trần về 0',
    /export const khoMaGhi = \{ doc: docMaGhi, luu: luuMaGhi \};/.test(apiT) && /const maTreo = soMaTreo\(khoMaGhi\);/.test(hhT)
    && /formMoi\(du, \(\) => maTreo\.lay\(order\.id, hoanApi\.maMoi\)\)/.test(hhT)
    && /bamGui\(\{ gui, maTreo, maMoi: hoanApi\.maMoi, cauDaGhi, baoXong, baoLoi, lyDoLoi, dong, xong, taiLai,/.test(hhT)
    && /<HopHoan [^>]*taiLai=\{\(\) => taiHoan\(selectedOrder\.id\)\}/.test(ord) && /\{moHoan && selectedOrder && duHoan\?\.id === selectedOrder\.id && \(/.test(ord));
  const ham = () => {};
  const nen = typeof HH?.NenHoan === 'function' ? [HH.NenHoan({ dang: true, dong: ham }).props.onClick, HH.NenHoan({ dang: false, dong: ham }).props.onClick] : null;
  k('B8c đang gửi → bấm NỀN không đóng hộp (onClick trống); không gửi → bấm nền đóng (soát lần 3)', !!nen && nen[0] === undefined && nen[1] === ham);
  k('B8 đang gửi → nút gửi KHOÁ + "Đang gửi…"; đối chứng: form đủ, không gửi → nút MỞ', /<button[^>]*id="nut-gui-hoan"[^>]*disabled/.test(hDang) && chu(hDang).includes('Đang gửi…')
    && /<button[^>]*id="nut-gui-hoan"/.test(hMo) && !/<button[^>]*id="nut-gui-hoan"[^>]*disabled/.test(hMo));
  const hLoi = ve(HH, 'KhungHoan', pKhung({ loi: 'Chỉ hoàn được tối đa 85.000đ' }));
  k('B7c lời máy chủ (vượt trần) hiện trong hộp đúng chữ', chu(hLoi).includes('Chỉ hoàn được tối đa 85.000đ'));

  muc('[NT4] Thẻ Cần duyệt: số tiền · cách · mã đơn · lý do; số TK CHỈ khi máy chủ gửi; duyệt xong có nút phiếu chi / ảnh từ `hoan`');
  const HD = await napJsx(CL('pages', 'Viec', 'HopDuyet.jsx'), ['TheHoan']);
  const y = { id: 3, loai: 'hoan_tien', mo_ta: 'Hoàn 25.000đ chuyển khoản · đơn ORD-1', ly_do: 'Khách trả ly', nguoi_xin: 'nv', xin_luc: '2026-12-18T09:00:00', cho_phut: 3,
    du_lieu: { so_tien: 25000, cach: 'chuyen_khoan', tai_khoan: '0123456789 · VCB · NGUYEN VAN A', ma_don: 'ORD-1' } };
  const hY = ve(HD, 'TheHoan', { y }), hY0 = ve(HD, 'TheHoan', { y: { ...y, du_lieu: { ...y.du_lieu, tai_khoan: null } } });
  k('B9 thẻ hoàn có số TK máy chủ gửi → "Số TK khách: 0123456789 · VCB · …" + số tiền / cách / mã đơn / lý do; máy chủ không gửi → không chữ "Số TK"',
    chu(hY).includes('Số TK khách: 0123456789 · VCB · NGUYEN VAN A') && chu(hY).includes('Hoàn 25.000đ chuyển khoản · đơn ORD-1') && chu(hY).includes('Khách trả ly')
    && !chu(hY0).includes('Số TK') && chu(hY0).includes('ORD-1'), `${chu(hY).slice(0, 200)} | ${chu(hY0).slice(0, 100)}`);
  const hd = doc('pages', 'Viec', 'HopDuyet.jsx');
  k('B9b HopDuyet: số TK chỉ vẽ ở MỘT chỗ (thẻ chờ — TheHoan); thẻ chờ loại hoàn dùng <TheHoan; duyệt xong loại hoàn giữ r.hoan (daHoan) → <NutKhoan h={vuaHoan}',
    (hd.match(/tai_khoan/g) || []).length === 1 && /<TheHoan /.test(hd) && /y\.loai === HOAN && r\.hoan\) daHoan\(r\.hoan\)/.test(hd) && /<NutKhoan h=\{vuaHoan\} \/>/.test(hd), String((hd.match(/tai_khoan/g) || []).length));

  muc('[NT5 · NT6 · NT7] Khoản đã hoàn: giờ · cách · số tiền · người duyệt · In phiếu chi (tiền mặt) · ảnh biên lai (CK, chỉ khi duoc_anh) · không bao giờ số TK');
  const KH = await napJsx(CL('components', 'KhoanHoan.jsx'), ['DaHoan', 'NutKhoan']);
  const DA = [{ id: 11, so_tien: 25000, cach: 'tien_mat', nguoi: 'chu', luc: '2026-12-18T09:15:00', lan_in: 1, co_anh: false, duoc_anh: true },
    { id: 12, so_tien: 10000, cach: 'chuyen_khoan', nguoi: 'ql_a', luc: '2026-12-18T10:20:00', lan_in: 0, co_anh: false, duoc_anh: true, tai_khoan: '9988776655 · ACB' }];
  const hDa = ve(KH, 'DaHoan', { du: { ...DU, da_hoan: DA } }), hDa0 = ve(KH, 'DaHoan', { du: DU });
  k('B10 danh sách khoản: "09:15 18/12 · Tiền mặt · 25.000đ · duyệt: chu" và "10:20 18/12 · Chuyển khoản · 10.000đ · duyệt: ql_a"; trường tai_khoan lạ KHÔNG vẽ; không khoản → trống',
    chu(hDa).includes('09:15 18/12 · Tiền mặt · 25.000đ · duyệt: chu') && chu(hDa).includes('10:20 18/12 · Chuyển khoản · 10.000đ · duyệt: ql_a')
    && !hDa.includes('9988776655') && hDa0 === '', chu(hDa).slice(0, 240));
  const nk = (h) => chu(ve(KH, 'NutKhoan', { h }));
  const n11 = [nk(DA[0]), nk(DA[1]), nk({ ...DA[1], co_anh: true }), nk({ ...DA[1], duoc_anh: false }), nk({ ...DA[1], co_anh: true, duoc_anh: false })];
  k('B11 tiền mặt → "In phiếu chi", không nút ảnh · CK chưa ảnh + được phép → "Gắn ảnh biên lai" · có ảnh → "Xem ảnh" · không duoc_anh → KHÔNG nút ảnh nào',
    /In phiếu chi/.test(n11[0]) && !/ảnh/i.test(n11[0]) && /Gắn ảnh biên lai/.test(n11[1]) && !/In phiếu chi/.test(n11[1]) && /Xem ảnh/.test(n11[2]) && !/Gắn ảnh/.test(n11[2])
    && !/ảnh/i.test(n11[3]) && !/ảnh/i.test(n11[4]), js(n11));
  const khT = doc('components', 'KhoanHoan.jsx');
  k('B11b NutKhoan khoá bấm đúp bằng motLuot (B7d): In phiếu chi / Gắn ảnh đi qua lượt — bấm đúp không ghi thêm lần in (soát lần 1)',
    /const \[luot\] = useState\(\(\) => motLuot\(/.test(khT) && /await luot\(viec, \.\.\.a\)/.test(khT) && /const inPhieu = lam\(/.test(khT) && /const ganAnh = lam\(/.test(khT)
    && !/khoa\.current/.test(khT));
  const P = { id: 11, lan_in: 1, in_lai: null, so_tien: 25000, ma_don: 'ORD-1', ngay_ban: '2026-12-16', ten_khach: 'An', ly_do: '<b>trả</b>', nguoi_xin: 'nv', nguoi_duyet: 'chu',
    luc: '2026-12-18T09:15:00', in_luc: '2026-12-18T09:16:00', nguoi_in: 'nv' };
  const t1 = goiH('htmlPhieuChi', P, 'Tứ Quý Đường'), t2 = goiH('htmlPhieuChi', { ...P, lan_in: 2, in_lai: 'IN LẠI · LẦN 2' }, 'Tứ Quý Đường');
  k('B12 phiếu chi: "PHIẾU CHI" · tên quán · mã đơn · 25.000đ · tiền mặt · người duyệt · hai dòng ký (khách nhận · nhân viên chi); lần 1 KHÔNG "IN LẠI"; lần 2 "IN LẠI · LẦN 2"',
    ['PHIẾU CHI', 'Tứ Quý Đường', 'ORD-1', '25.000đ', 'Tiền mặt', 'chu', 'Khách nhận', 'Nhân viên chi'].every((s) => chu(t1).includes(s)) && !/IN LẠI/.test(t1)
    && chu(t2).includes('IN LẠI · LẦN 2'), chu(t1).slice(0, 240));
  k('B12c chữ người gõ trong phiếu chi được thoát HTML (lý do "<b>trả</b>" không thành thẻ)', typeof t1 === 'string' && !t1.includes('<b>trả</b>') && t1.includes('&lt;b&gt;'));
  const inRa = [];
  const ip = co('inPhieuChi') ? await H.inPhieuChi(async (id) => ({ phieu: { ...P, id, lan_in: 2, in_lai: 'IN LẠI · LẦN 2' } }), 11, 'Quán', async (h) => { inRa.push(h); })
    .catch((e) => 'LỖI ' + e.message) : null;
  const inRa2 = [];
  const ip2 = co('inPhieuChi') ? await H.inPhieuChi(async () => { throw Object.assign(new Error('Phiếu chi chỉ cho khoản hoàn tiền mặt'), { code: 'KHONG_PHIEU_CHI' }); }, 12, 'Quán',
    async (h) => { inRa2.push(h); }).catch((e) => e.code) : null;
  k('B12b inPhieuChi: hỏi máy chủ TRƯỚC (số lần in của máy chủ — lần 2 ra "IN LẠI · LẦN 2") rồi mới in; máy chủ từ chối → KHÔNG in, lỗi về nơi gọi',
    inRa.length === 1 && chu(inRa[0]).includes('IN LẠI · LẦN 2') && ip?.lan_in === 2 && ip2 === 'KHONG_PHIEU_CHI' && inRa2.length === 0, js({ n: inRa.length, ip2 }));
  const kh = doc('components', 'KhoanHoan.jsx');
  const AN = await napJsx(CL('pages', 'Kho', 'anh.js'), ['ANH_VIEC']);
  let gioiHan = null;
  try { gioiHan = Number(eval(/const GIOI_HAN_ANH = ([^;]+);/.exec(fs.readFileSync(path.join(GOC, 'server', 'utils', 'anhMon.js'), 'utf8'))[1])); } catch { /* không đọc được */ }
  k('B15 ảnh biên lai thu nhỏ bằng ANH_VIEC (giữ khung) có trần = GIOI_HAN_ANH máy chủ (200 KB); KhoanHoan gửi qua hoanApi.ganAnh, xem qua XemAnh lay={hoanApi.anh} (hàm cố định — hàm viết tại chỗ làm useEffect chạy lại mãi)',
    gioiHan === 200 * 1024 && AN?.ANH_VIEC?.tran === gioiHan && /thuNhoAnh\(tep, ANH_VIEC\)/.test(kh) && /hoanApi\.ganAnh\(/.test(kh) && /<XemAnh [^>]*lay=\{hoanApi\.anh\}/.test(kh),
    js({ gioiHan, tran: AN?.ANH_VIEC?.tran }));
  const api = doc('utils', 'api.js');
  k('B15b hoanApi.ganAnh gửi BYTE ảnh thô (Content-Type theo khối, khuôn xongGiao) tới /hoan/:id/anh', /ganAnh: \(id, khoi\) => api\.request\(`\/hoan\/\$\{id\}\/anh`, \{ method: 'POST', headers: \{ 'Content-Type': khoi\.type \}, body: khoi \}\)/.test(api));
  const gv = doc('pages', 'Viec', 'GiaoViec.jsx');
  k('B15c K5: XemAnh nhận `lay` (mặc định viecApi.anhGiao — Giao việc gọi như cũ); lời lỗi (403) vẽ bằng LoiO', /export function XemAnh\(\{ id, dong, lay = viecApi\.anhGiao, ten = 'Ảnh khi xong việc' \}\)/.test(gv)
    && /lay\(id\)\.then/.test(gv) && /<LoiO loi=\{loi\} \/>/.test(gv));

  muc('[NT8] Hoàn trả theo NGÀY HOÀN — Sổ sách · Đối soát · Báo cáo "Hôm nay" (chỉ vẽ số máy chủ trả)');
  const SS = await napJsx(CL('components', 'SoSach.jsx'), ['BangSoSach']);
  const kq = { tu: '2026-12-18', den: '2026-12-18', tien_vao: { tien_mat: 100000, chuyen_khoan: 0, trong_do_nap: 0, trong_do_gift: 0 },
    ban_hang: { tong_ban: 150000, trong_do_san: 0, thuong_nap_da_dung: 5000, qua_chao_mung_da_dung: 0, hoan_tra: 25000, doanh_thu_that: 120000 },
    giu_ho: { tien_nap: 0, thuong_nap: 0, qua_chao_mung: 0 } };
  const hSs = chu(ve(SS, 'BangSoSach', { kq }));
  k('B13 Sổ sách có dòng "Hoàn trả (theo ngày hoàn) −25.000đ" giữa thưởng / quà và "Doanh thu thật 120.000đ" (150.000 − 5.000 − 25.000 = 120.000 — số máy chủ)',
    /Hoàn trả \(theo ngày hoàn\) −25\.000/.test(hSs) && /Quà chào mừng đã dùng[\s\S]*Hoàn trả[\s\S]*Doanh thu thật 120\.000/.test(hSs), hSs.slice(0, 300));
  const BC = await napJsx(CL('components', 'BaoCaoHoan.jsx'), ['DongHoanTien', 'TheHoanTra']);
  const hDs = chu(ve(BC, 'DongHoanTien', { h: { tien_mat: 25000, chuyen_khoan: 10000, vao_vi: 5000, so_khoan: 3 } })), hDs0 = ve(BC, 'DongHoanTien', { h: { tien_mat: 0, chuyen_khoan: 0, vao_vi: 0, so_khoan: 0 } });
  k('B14 Đối soát: "Hoàn tiền có duyệt (3 khoản)" tiền mặt 25.000đ · chuyển khoản 10.000đ · vào tài khoản 5.000đ; không khoản → không vẽ',
    hDs.includes('Hoàn tiền có duyệt (3 khoản)') && /tiền mặt 25\.000/.test(hDs) && /chuyển khoản 10\.000/.test(hDs) && /vào tài khoản 5\.000/.test(hDs) && hDs0 === '', hDs);
  const rp = { order_stats: { total_revenue: 85000 }, doanh_thu_thuan: 60000,
    hoan_tra: { tong: 25000, dong: [{ ma_don: 'ORD-20261216-0007', ngay_ban: '2026-12-16', so_tien: 25000, cach: 'tien_mat', nguoi: 'chu', luc: '2026-12-18T09:15:00' }] } };
  const hTr = chu(ve(BC, 'TheHoanTra', { report: rp })), hTr0 = chu(ve(BC, 'TheHoanTra', { report: { ...rp, doanh_thu_thuan: 85000, hoan_tra: { tong: 0, dong: [] } } }));
  k('B16 Báo cáo "Hôm nay": thẻ "Hoàn trả −25.000đ" + "Doanh thu thuần 60.000đ" + dòng "ORD-20261216-0007 · bán 16/12 · Tiền mặt · 25.000đ"; ngày không hoàn → "Hoàn trả 0đ", không dòng',
    /Hoàn trả −25\.000/.test(hTr) && /Doanh thu thuần 60\.000/.test(hTr) && hTr.includes('ORD-20261216-0007 · bán 16/12 · Tiền mặt · 25.000đ')
    && /Hoàn trả 0đ/.test(hTr0) && /Doanh thu thuần 85\.000/.test(hTr0) && !hTr0.includes('ORD-'), `${hTr} | ${hTr0}`);
  const ds = doc('components', 'DoiSoat.jsx'), rpt = doc('pages', 'Reports.jsx');
  k('B17 nối: DoiSoat vẽ <DongHoanTien h={t?.hoan_tien} /> (thẻ tự ẩn khi không khoản — B14) · Reports vẽ <TheHoanTra report={report} />',
    /<DongHoanTien h=\{t\?\.hoan_tien\} \/>/.test(ds) && /<TheHoanTra report=\{report\} \/>/.test(rpt));

  console.log(`\nTỔNG: ${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
}

main().catch((e) => { console.error('BÀI THỬ SẬP:', e); process.exit(2); });
