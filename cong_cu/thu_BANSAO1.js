#!/usr/bin/env node
/**
 * BAN-SAO-1 — bài thử KHUNG của bản sao toàn hệ (cong_cu/ban_sao/). Không mở trình duyệt, không dựng bản sao đầy đủ (đó là lệnh riêng
 * `node cong_cu/ban_sao/chay.js` — phiếu: KHÔNG vào npm test). Chạy: node cong_cu/thu_BANSAO1.js
 *   [K] khoá chung (khoa.js): listen không host → 127.0.0.1 (tiến trình chính VÀ tiến trình con qua --require), host lạ → ném, kết nối tới
 *       địa chỉ ngoài viết thẳng / tên máy ngoài → hỏng, kết nối nội bộ vẫn qua (K5)
 *   [T] trang Tổng duyệt (tong_duyet.js): xanh / đỏ, dòng lệch, so với lần trước (MỚI / như lần trước / chưa có mốc), thiếu bằng chứng, câu đầu trang,
 *       ảnh nhúng, ket_qua.json; đọc kết quả tự thử (index.html) và khớp tiền (dòng ✗ + dòng tổng)
 *   [A] an toàn của lệnh chạy (chay.js): biến máy thật → TỪ CHỐI thoát 3 trước khi dựng (A1); thư mục tạm trong data/ → thoát 3 (A2); --ra lạ → thoát 3,
 *       không xoá gì; không nhắc tệp bí mật / Turso
 *   [W] mẫu nút GitHub (tong_duyet.yml): chỉ workflow_dispatch, quyền contents: read, không secrets, có tải trang lên, ghim mã commit
 *   [D] một dòng export taoBo của tự thử (Q4) — cùng bộ công cụ, không chép
 *   [S] hàm so số ngoài bảng của khop (soKhac) — lệch / thiếu số mong / không có số nào đều ra dòng ✗, không im lặng (K3)
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const GOC = path.join(__dirname, '..');
const BS = path.join(__dirname, 'ban_sao');
let dat = 0;
let hong = 0;
const k = (ten, ok, chiTiet = '') => {
  if (ok) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${chiTiet ? `\n      ${String(chiTiet).slice(0, 400)}` : ''}`); }
};
const muc = (t) => console.log(`\n${t}`);
const nap = (ten) => require(path.join(BS, ten));
const docTep = (p) => { try { return fs.readFileSync(p, 'utf8'); } catch { return ''; } };
// tiến trình con: môi trường sạch biến máy thật (A1 của gia_lap đọc biến môi trường) — chỉ giữ những gì node + trình duyệt (K6, A8) cần
const MT = Object.fromEntries(Object.entries(process.env).filter(([t]) => /^(PATH|HOME|LANG|TMPDIR|SystemRoot|NODE_PATH|PLAYWRIGHT_BROWSERS_PATH)$/.test(t)));
const nut = (args, tuy = {}) => spawnSync(process.execPath, args, { cwd: tuy.cwd || GOC, encoding: 'utf8', timeout: tuy.han || 60000, env: { ...MT, ...(tuy.env || {}) } });

// ── [K] khoá chung ─────────────────────────────────────────────────────────
function khoa() {
  muc('[K] khoá chung cong_cu/ban_sao/khoa.js');
  const kh = path.join(BS, 'khoa.js');
  const chayKhoa = (js) => nut(['--require', kh, '-e', js]);
  const r1 = chayKhoa("const h=require('http').createServer();h.listen(0,()=>{console.log('DC '+h.address().address);h.close()})");
  k('K1 listen(0) không host (qua --require) → nghe 127.0.0.1', /DC 127\.0\.0\.1/.test(r1.stdout), r1.stdout + r1.stderr);
  const r1b = chayKhoa("const h=require('net').createServer();h.listen({port:0},()=>{console.log('DC '+h.address().address);h.close()})");
  k('K1b listen({ port }) không host → 127.0.0.1', /DC 127\.0\.0\.1/.test(r1b.stdout), r1b.stdout + r1b.stderr);
  const r1c = chayKhoa("const h=require('http').createServer();h.listen(()=>{console.log('DC '+h.address().address);h.close()})");
  k('K1c listen(cb) không cổng không host → 127.0.0.1', /DC 127\.0\.0\.1/.test(r1c.stdout), r1c.stdout + r1c.stderr);
  const r2 = chayKhoa("try{require('http').createServer().listen(0,'0.0.0.0');console.log('NGHE')}catch(e){console.log('CHAN '+e.code)}");
  k('K2 listen(0, "0.0.0.0") → ném BAN_SAO_CHAN_MANG, không nghe', /CHAN BAN_SAO_CHAN_MANG/.test(r2.stdout) && !/NGHE/.test(r2.stdout), r2.stdout + r2.stderr);
  const r2b = chayKhoa("try{require('net').createServer().listen({port:0,host:'::'});console.log('NGHE')}catch(e){console.log('CHAN '+e.code)}");
  k('K2b listen({ host: "::" }) → ném', /CHAN BAN_SAO_CHAN_MANG/.test(r2b.stdout), r2b.stdout + r2b.stderr);
  const r3 = chayKhoa("const s=require('net').connect(80,'203.0.113.7');s.on('error',e=>console.log('LOI '+e.code));s.on('connect',()=>console.log('NOI'))");
  k('K3 net.connect tới IP ngoài viết thẳng → lỗi BAN_SAO_CHAN_MANG (không nối)', /LOI BAN_SAO_CHAN_MANG/.test(r3.stdout) && !/NOI/.test(r3.stdout), r3.stdout + r3.stderr);
  const r3b = chayKhoa("require('http').get('http://198.51.100.9/',()=>console.log('NOI')).on('error',e=>console.log('LOI '+e.code))");
  k('K3b http.get IP ngoài → lỗi BAN_SAO_CHAN_MANG', /LOI BAN_SAO_CHAN_MANG/.test(r3b.stdout), r3b.stdout + r3b.stderr);
  const r3c = chayKhoa("const s=require('net').connect({port:443,host:'example.com'});s.on('error',e=>console.log('LOI '+e.code));s.on('connect',()=>console.log('NOI'))");
  k('K3c net.connect tới TÊN máy ngoài → lỗi BAN_SAO_CHAN_MANG', /LOI BAN_SAO_CHAN_MANG/.test(r3c.stdout), r3c.stdout + r3c.stderr);
  const r4 = chayKhoa("const n=require('net');const h=n.createServer(c=>{c.end('ok')});h.listen(0,()=>{const s=n.connect(h.address().port,'127.0.0.1');s.on('data',d=>{console.log('NHAN '+d);h.close()});s.on('error',e=>console.log('LOI '+e.code))})");
  k('K4 (K5) kết nối 127.0.0.1 vẫn qua', /NHAN ok/.test(r4.stdout), r4.stdout + r4.stderr);
  const r4b = chayKhoa("const n=require('net');const h=n.createServer(c=>{c.end('ok')});h.listen(0,()=>{const s=n.connect({port:h.address().port,host:'localhost'});s.on('data',d=>{console.log('NHAN '+d);h.close()});s.on('error',e=>console.log('LOI '+e.code))})");
  k('K4b (K5) kết nối "localhost" vẫn qua', /NHAN ok/.test(r4b.stdout), r4b.stdout + r4b.stderr);
  const kk = nap('khoa.js');
  k('K5 laNoiBo: 127.0.0.1 / localhost / ::1 qua; 10.0.0.1, 127.0.0.2, "" không', ['127.0.0.1', 'localhost', '::1', '::ffff:127.0.0.1'].every((h) => kk.laNoiBo?.(h))
    && !['10.0.0.1', '127.0.0.2', '', '0.0.0.0', 'localhost.evil.com'].some((h) => kk.laNoiBo?.(h) !== false));
}

// ── [T] trang Tổng duyệt ───────────────────────────────────────────────────
async function trang() {
  muc('[T] trang Tổng duyệt cong_cu/ban_sao/tong_duyet.js');
  const T = nap('tong_duyet.js');
  const tam = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_bansao_'));
  try {
    fs.writeFileSync(path.join(tam, 'a.png'), 'gia');
    const kq = {
      luc: '2026-12-23T10:00:00', giay: 12, che_do: 'nhanh', hat: 7,
      muc: [
        { id: 'kb:10', nhom: 'kich_ban', ten: 'Quầy — mọi cách trả', buoc: [
          { ten: 'bước xanh', dat: true, anh: 'a.png', so: 5, lech: [] },
          { ten: 'bước lệch', dat: true, anh: 'a.png', so: 4, lech: ['✗ Q1 quầy · Tổng phải trả · màn Bán hàng 45.001đ · trọng tài 45.000đ'] }] },
        { id: 'kb:11', nhom: 'kich_ban', ten: 'Màn khách', buoc: [{ ten: 'bước hỏng #1234', dat: false, lyDo: 'không thấy chữ "Cảm ơn" ở đơn #1234', anh: 'a.png', so: 1, lech: [] }] },
        { id: 'kb:12', nhom: 'kich_ban', ten: 'Không ảnh', buoc: [{ ten: 'b', dat: true, anh: '', so: 2, lech: [] }] },
        { id: 'kb:13', nhom: 'kich_ban', ten: 'Không số', buoc: [{ ten: 'b', dat: true, anh: 'a.png', so: 0, lech: [] }] },
        { id: 'tu_thu:01[may_tinh]', nhom: 'tu_thu', ten: 'Tự thử 01', buoc: [{ ten: 'b', dat: true, anh: 'a.png' }] },
      ],
    };
    T.kiemBangChung(kq);
    const m12 = kq.muc.find((m) => m.id === 'kb:12');
    const m13 = kq.muc.find((m) => m.id === 'kb:13');
    const mTu = kq.muc.find((m) => m.id.startsWith('tu_thu'));
    k('T1 kịch bản không ảnh → thêm bước ĐỎ "thiếu bằng chứng: không có ảnh"', m12.buoc.some((b) => !b.dat && /thiếu bằng chứng.*ảnh/.test(b.lyDo)));
    k('T1b kịch bản không phép so số → thêm bước ĐỎ "thiếu bằng chứng: không có số"', m13.buoc.some((b) => !b.dat && /thiếu bằng chứng.*số/.test(b.lyDo)));
    k('T1c kịch bản đủ ảnh + số → không thêm bước; tự thử (không đếm số) → không thêm', kq.muc.find((m) => m.id === 'kb:10').buoc.length === 2 && mTu.buoc.length === 1);
    k('T2 bước "đạt" nhưng có dòng lệch trọng tài → ĐỎ', T.laDo(kq.muc[0].buoc[1]) && !T.laDo(kq.muc[0].buoc[0]) && T.laDo(kq.muc[0]));
    // so với lần trước: dòng lệch của kb:10 có ở lần trước, lỗi kb:11 thì không
    const cu = { muc: [{ id: 'kb:10', buoc: [{ ten: 'bước lệch', dat: true, lech: ['✗ Q1 quầy · Tổng phải trả · màn Bán hàng 45.001đ · trọng tài 45.000đ'] }] },
      { id: 'kb:11', buoc: [{ ten: 'bước hỏng #99', dat: false, lyDo: 'lỗi khác hẳn', lech: [] }] }] };
    T.soVoi(kq, cu);
    const b10 = kq.muc[0].buoc[1];
    const b11 = kq.muc[1].buoc[0];
    k('T3 --so-voi: dòng lệch có ở lần trước → "như lần trước"', b10.dongCu && b10.dongCu[0] === true, JSON.stringify(b10.dongCu));
    k('T3b --so-voi: lỗi bước không có ở lần trước → MỚI', b11.loiMoi === true, JSON.stringify(b11));
    const cu2 = { muc: [{ id: 'kb:11', buoc: [{ ten: 'bước hỏng #77', dat: false, lyDo: 'không thấy chữ "Cảm ơn" ở đơn #77', lech: [] }] }] };
    const kq2 = JSON.parse(JSON.stringify(kq));
    T.soVoi(kq2, cu2);
    k('T3c --so-voi: cùng lỗi, chỉ khác số đơn #… → "như lần trước"', kq2.muc[1].buoc[0].loiMoi === false, JSON.stringify(kq2.muc[1].buoc[0]));
    const kq2b = JSON.parse(JSON.stringify(kq));
    T.soVoi(kq2b, { muc: [{ id: 'kb:10', buoc: [{ ten: 'bước lệch', dat: true, lech: ['✗ Q1 quầy · Tổng phải trả · màn Bán hàng 45.002đ · trọng tài 45.000đ'] }] }] });
    k('T3d --so-voi: cùng chỗ nhưng SỐ lệch khác → MỚI (số tiền không bị chuẩn hoá)', kq2b.muc[0].buoc[1].dongCu?.[0] === false, JSON.stringify(kq2b.muc[0].buoc[1].dongCu));
    const dem = T.demDo(kq);
    k('T4 đếm: số tình huống đỏ + dòng MỚI / như lần trước', dem.tinhHuong === 5 && dem.mucDo === 4 && dem.moi === 3 && dem.cu === 1, JSON.stringify(dem));
    const cau = T.tomTat(kq);
    k('T5 câu đầu trang: bao nhiêu tình huống, mấy đỏ, MỚI / như lần trước', /5 tình huống/.test(cau) && /4 tình huống đỏ/.test(cau) && /3 chỗ ĐỎ MỚI/.test(cau) && /1 chỗ như lần trước/.test(cau), cau);
    const kq3 = JSON.parse(JSON.stringify(kq));
    delete kq3.co_moc;
    for (const m of kq3.muc) for (const b of m.buoc) { delete b.dongCu; delete b.loiMoi; }
    k('T5b không --so-voi → câu đầu ghi "chưa có mốc"', /chưa có mốc/.test(T.tomTat(kq3)), T.tomTat(kq3));
    const kqXanh = { luc: 'x', giay: 1, muc: [{ id: 'kb:10', nhom: 'kich_ban', ten: 'A', buoc: [{ ten: 'b', dat: true, anh: 'a.png', so: 1, lech: [] }] }] };
    k('T5c tất cả xanh → câu đầu "không tình huống nào đỏ"', /không tình huống nào đỏ/.test(T.tomTat(kqXanh)), T.tomTat(kqXanh));
    const nen = async (p) => `data:image/jpeg;base64,${Buffer.from('anh:' + path.basename(p)).toString('base64')}`;
    await T.vietTrang(tam, kq, nen);
    const html = docTep(path.join(tam, 'tong_duyet.html'));
    const js = JSON.parse(docTep(path.join(tam, 'ket_qua.json')) || '{}');
    k('T6 tong_duyet.html tự chứa: ảnh nhúng data:, không nạp tệp ngoài', html.includes('data:image/jpeg;base64,') && !/src="(?!data:)/.test(html) && !/<link /.test(html) && !/<script /.test(html));
    k('T6b trang có câu đầu, tên tình huống, dòng lệch, chữ MỚI', html.includes(T.tomTat(kq).slice(0, 30)) && html.includes('Quầy — mọi cách trả') && html.includes('trọng tài 45.000đ') && html.includes('MỚI'));
    k('T6c chữ trong trang được thoát (không chèn HTML từ lý do lỗi)', html.includes('&quot;Cảm ơn&quot;') && !html.includes('"Cảm ơn"'));
    k('T7 ket_qua.json đọc lại được: cùng số tình huống, cùng dòng lệch', Array.isArray(js.muc) && js.muc.length === 5 && js.muc[0].buoc[1].lech[0].includes('trọng tài 45.000đ'));
    // đọc tự thử: index.html của cong_cu/tu_thu/bao_cao.js (dựng bằng chính hàm đó — đổi định dạng bên kia thì ca này đỏ)
    const { vietBaoCao } = require(path.join(__dirname, 'tu_thu', 'bao_cao.js'));
    vietBaoCao(tam, [{ kb: '02_ban_hang', khung: 'may_tinh', buoc: [{ ten: 'chạm <món> & "thêm"', dat: true, anh: 'anh/01.png' }, { ten: 'thu', dat: false, lyDo: 'mong 1, thật 2', anh: 'anh/02.png' }] },
      { kb: '09_man_khach', khung: 'may_tinh', buoc: [{ ten: 'ghép', dat: true, anh: '' }] }], { dat: 2, tong: 3, giay: 5 });
    const tt = T.docTuThu(docTep(path.join(tam, 'index.html')), 'tu_thu');
    k('T8 đọc tự thử: 2 kịch bản, bước + ảnh + lý do + tên đã bỏ thoát', tt.length === 2 && tt[0].id === 'tu_thu:02_ban_hang[may_tinh]' && tt[0].buoc.length === 2
      && tt[0].buoc[0].ten === 'chạm <món> & "thêm"' && tt[0].buoc[0].anh === 'tu_thu/anh/01.png' && tt[0].buoc[1].dat === false && tt[0].buoc[1].lyDo === 'mong 1, thật 2'
      && tt[1].buoc[0].anh === '', JSON.stringify(tt));
    const tt0 = T.docTuThu('', 'tu_thu');
    k('T8b index.html rỗng / hỏng → một tình huống ĐỎ "không đọc được báo cáo tự thử"', tt0.length === 1 && T.laDo(tt0[0]) && /không đọc được/.test(tt0[0].buoc[0].lyDo), JSON.stringify(tt0));
    const ra = ['✗ D07 quầy · Tổng phải trả · giỏ quầy 45.000đ · trọng tài 45.001đ', '✗ D07 quầy · Điểm cộng · sổ điểm 3 điểm · trọng tài 4 điểm',
      '✗ D22 App · Tiền món · bill trong App 1đ · trọng tài 2đ', '  ↳ rút gọn S1 · X: {}', 'Khớp tiền: 43 đơn · 8765 phép · 3 chỗ hỏng · 11.1 s'].join('\n');
    const kp = T.docKhop(ra, { id: 'khop:nhanh', nhom: 'khop', ten: 'Khớp tiền 43 đơn' });
    k('T9 đọc khớp tiền: dòng tổng + gom dòng ✗ theo đơn (D07 quầy 2 dòng, D22 App 1 dòng)', kp.tong === 'Khớp tiền: 43 đơn · 8765 phép · 3 chỗ hỏng · 11.1 s' && kp.buoc.length === 2
      && kp.buoc[0].ten === 'D07 quầy' && kp.buoc[0].lech.length === 2 && kp.buoc[1].lech.length === 1 && kp.so === 8765, JSON.stringify(kp));
    const kpSap = T.docKhop('Khớp tiền: SẬP — lỗi gì đó', { id: 'khop:nhanh', nhom: 'khop', ten: 'x' });
    k('T9b khớp tiền không in dòng tổng (sập) → ĐỎ có lý do, không coi là xanh', T.laDo(kpSap) && kpSap.buoc.some((b) => !b.dat && /dòng tổng/.test(b.lyDo)), JSON.stringify(kpSap));
    const kpXanh = T.docKhop('Khớp tiền: 43 đơn · 8765 phép · 0 chỗ hỏng · 11.1 s', { id: 'khop:nhanh', nhom: 'khop', ten: 'x' });
    k('T9c khớp tiền 0 chỗ hỏng → xanh (một bước đạt mang dòng tổng)', !T.laDo(kpXanh) && kpXanh.buoc.length === 1, JSON.stringify(kpXanh));
    const kpLech = T.docKhop('✗ D01 quầy · Tổng phải trả · a 1đ · trọng tài 2đ\nKhớp tiền: 43 đơn · 10 phép · 0 chỗ hỏng · 1.0 s', { id: 'k', nhom: 'khop', ten: 'x' });
    k('T9d dòng tổng ghi 0 chỗ hỏng mà có dòng ✗ → vẫn ĐỎ (tin dòng ✗)', T.laDo(kpLech), JSON.stringify(kpLech));
  } finally { fs.rmSync(tam, { recursive: true, force: true }); }
}

// ── [A] an toàn của lệnh chạy ──────────────────────────────────────────────
function anToan() {
  muc('[A] an toàn cong_cu/ban_sao/chay.js');
  const CH = path.join(BS, 'chay.js');
  const bienThat = ['TURSO', 'DATABASE', 'URL'].join('_');   // tên biến máy thật mà A1 của gia_lap canh — giá trị giả, không phải khoá
  const r1 = nut([CH, '--nhanh'], { env: { [bienThat]: 'libsql://gia.invalid' } });
  k('A1 biến máy thật → thoát 3 + "TỪ CHỐI", không dựng gì (không có dòng "Tổng duyệt:")', r1.status === 3 && /TỪ CHỐI/.test(r1.stdout) && !/Tổng duyệt:/.test(r1.stdout), `thoát ${r1.status} · ${r1.stdout}${r1.stderr}`.slice(0, 300));
  const trongData = path.join(GOC, 'data', 'thu_bansao_tam');
  fs.mkdirSync(trongData, { recursive: true });
  let r2;
  try { r2 = nut([CH, '--nhanh'], { env: { TMPDIR: trongData } }); } finally { fs.rmSync(trongData, { recursive: true, force: true }); }
  k('A2 thư mục tạm nằm trong data/ của kho → thoát 3 + "TỪ CHỐI"', r2.status === 3 && /TỪ CHỐI/.test(r2.stdout), `thoát ${r2.status} · ${r2.stdout}${r2.stderr}`.slice(0, 300));
  const la = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_bansao_la_'));
  fs.writeFileSync(path.join(la, 'cua_toi.txt'), 'không được xoá');
  let r3;
  let conTep = false;
  try { r3 = nut([CH, '--nhanh', '--ra', la]); } finally { conTep = fs.existsSync(path.join(la, 'cua_toi.txt')); fs.rmSync(la, { recursive: true, force: true }); }
  k('A3 --ra thư mục có tệp lạ → thoát 3 + "TỪ CHỐI", tệp còn nguyên', r3.status === 3 && /TỪ CHỐI/.test(r3.stdout) && conTep, `thoát ${r3.status} · ${r3.stdout}${r3.stderr}`.slice(0, 300));
  const r4 = nut([CH, '--khong-co-co-nay']);
  k('A4 đối số lạ → thoát 3, in cách chạy', r4.status === 3 && /Cách chạy/.test(r4.stdout), `thoát ${r4.status} · ${r4.stdout}`.slice(0, 300));
  const tep = fs.existsSync(BS) ? fs.readdirSync(BS, { recursive: true }).filter((f) => /\.(js|yml|md)$/.test(f)) : [];
  const xau = tep.filter((f) => /(^|[^\w.])\.env\b|dotenv|libsql:\/\/|turso\.io/.test(docTep(path.join(BS, f))));   // tệp `.env` — không tính `process.env`
  k('A5 cong_cu/ban_sao/ không nhắc .env / dotenv / địa chỉ Turso', tep.length > 0 && !xau.length, xau.join(', ') || '(chưa có tệp)');

  // --so-voi đọc TRƯỚC khi dọn --ra (soát vòng 1: mốc trong --ra bị xoá rồi mới đọc → SẬP sau cả lượt chạy). --chi khong_co: qua được mọi kiểm đầu thì
  // lệnh dừng ngay ở "không có tình huống nào khớp" (thoát 2) — ca chặn phải là thoát 3 TRƯỚC đó.
  const tam = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_bansao_moc_'));
  try {
    const raCu = path.join(tam, 'ra');
    fs.mkdirSync(raCu);
    fs.writeFileSync(path.join(raCu, '.tu_thu_bao_cao'), '');   // dấu "thư mục báo cáo" của tự thử → lệnh được phép dọn thư mục này
    fs.writeFileSync(path.join(raCu, 'ket_qua.json'), '{"muc":[]}');
    const r6 = nut([CH, '--chi', 'khong_co', '--ra', raCu, '--so-voi', path.join(raCu, 'ket_qua.json')]);
    k('A6 --so-voi nằm trong --ra → thoát 3 "TỪ CHỐI … nằm trong --ra", mốc còn nguyên', r6.status === 3 && /TỪ CHỐI.*nằm trong --ra/.test(r6.stdout)
      && fs.existsSync(path.join(raCu, 'ket_qua.json')), `thoát ${r6.status} · ${r6.stdout}${r6.stderr}`.slice(0, 300));
    const r7 = nut([CH, '--chi', 'khong_co', '--ra', path.join(tam, 'ra7'), '--so-voi', path.join(tam, 'khong_co.json')]);
    k('A7 --so-voi không đọc được → thoát 3 "TỪ CHỐI" ngay, không dựng gì', r7.status === 3 && /TỪ CHỐI.*--so-voi/.test(r7.stdout) && !fs.existsSync(path.join(tam, 'ra7')),
      `thoát ${r7.status} · ${r7.stdout}${r7.stderr}`.slice(0, 300));
    fs.writeFileSync(path.join(tam, 'moc.json'), '{"muc":[]}');
    // A8 / A9: lượt không tình huống nào khớp không cần trình duyệt — chạy với thư mục trình duyệt RỖNG (máy cổng GitHub không có trình duyệt)
    const r8 = nut([CH, '--chi', 'khong_co', '--ra', path.join(tam, 'ra8'), '--so-voi', path.join(tam, 'moc.json')],
      { han: 120000, env: { PLAYWRIGHT_BROWSERS_PATH: khongTrinhDuyet(tam) } });
    k('A8 (K5) --so-voi hợp lệ, ngoài --ra → qua kiểm đầu (dừng ở "không có tình huống nào khớp", không TỪ CHỐI)', r8.status === 2
      && /không có tình huống nào khớp/.test(r8.stdout) && !/TỪ CHỐI/.test(r8.stdout), `thoát ${r8.status} · ${r8.stdout}${r8.stderr}`.slice(0, 300));
    // soát vòng 2: đứng NGOÀI gốc kho, đường dẫn tương đối — tiến trình trong (cwd gốc kho) phải nhận đường đã đổi tuyệt đối
    fs.writeFileSync(path.join(tam, 'moc9.json'), '{"muc":[]}');
    const r9 = nut([CH, '--chi', 'khong_co', '--ra', 'ra9_bansao', '--so-voi', 'moc9.json'], { han: 120000, cwd: tam, env: { PLAYWRIGHT_BROWSERS_PATH: khongTrinhDuyet(tam) } });
    const lacKho = fs.existsSync(path.join(GOC, 'ra9_bansao'));
    if (lacKho && fs.existsSync(path.join(GOC, 'ra9_bansao', '.tu_thu_bao_cao'))) fs.rmSync(path.join(GOC, 'ra9_bansao'), { recursive: true, force: true });   // dọn nếu bản lỗi tạo trong kho
    k('A9 (K5) đứng ngoài gốc kho, --so-voi / --ra tương đối → theo chỗ đứng: không TỪ CHỐI, thư mục kết quả ở chỗ đứng, không tạo trong kho',
      r9.status === 2 && /không có tình huống nào khớp/.test(r9.stdout) && !/TỪ CHỐI/.test(r9.stdout) && fs.existsSync(path.join(tam, 'ra9_bansao')) && !lacKho,
      `thoát ${r9.status} · trong kho: ${lacKho} · ${r9.stdout}${r9.stderr}`.slice(0, 300));
  } finally { fs.rmSync(tam, { recursive: true, force: true }); }
}

// ── [K6] khoá trong lệnh chạy thật: tiến trình chính VÀ tiến trình con của chay.js chạy dưới khoa.js ─────────────────────
// Soát vòng 1: các ca [K] chỉ thử tiến trình bài này tự mở bằng --require; gỡ đoạn chay.js tự gọi lại qua khoá, hay gỡ --require trong con(),
// thì không ca nào đỏ. Dò bằng tệp nạp sẵn (NODE_OPTIONS — tiến trình con thừa hưởng): mỗi tiến trình ghi lúc thoát "đã có khoá chưa, chạy tệp nào".
/** Thư mục trình duyệt Playwright RỖNG trong thư mục tạm của ca — tiến trình nào mở trình duyệt thì ném "Executable doesn't exist". */
const khongTrinhDuyet = (tam) => { const d = path.join(tam, 'khong_trinh_duyet'); fs.mkdirSync(d, { recursive: true }); return d; };

function khoaLenhThat() {
  muc('[K6] khoá trong lệnh chạy thật (cong_cu/ban_sao/chay.js --chi khop)');
  const tam = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_bansao_khoa_'));
  try {
    const doTham = path.join(tam, 'do_tham.js');
    const ghi = path.join(tam, 'tien_trinh.jsonl');
    fs.writeFileSync(doTham, `const fs = require('fs');
process.on('exit', () => { try { fs.appendFileSync(${JSON.stringify(ghi)}, JSON.stringify({ khoa: !!global[Symbol.for('ban_sao.khoa')], tep: process.argv[1] || '',
  than: Object.keys(require.cache).some((f) => f.endsWith(${JSON.stringify(path.join('playwright', 'index.js'))})) }) + '\\n'); } catch {} });\n`);
    // "thân" = tiến trình đã nạp playwright (chỉ thân chay() mở trình duyệt; vỏ ngoài tự gọi lại thì thoát trước khi tới đó)
    fs.writeFileSync(path.join(tam, 'moc.json'), '{"muc":[]}');   // cùng lượt chạy: --so-voi hợp lệ phải đi tới trang (K6c — soát vòng 2)
    // Không có trình duyệt Playwright (thư mục trình duyệt RỖNG — như máy chạy cổng GitHub, PR #265): --chi khop vẫn phải chạy tới trang (K6d)
    const r = nut([path.join(BS, 'chay.js'), '--chi', 'khop', '--ra', path.join(tam, 'ra'), '--so-voi', path.join(tam, 'moc.json')],
      { han: 300000, env: { NODE_OPTIONS: `--require ${doTham}`, PLAYWRIGHT_BROWSERS_PATH: khongTrinhDuyet(tam) } });
    const ds = docTep(ghi).split('\n').filter(Boolean).map((d) => JSON.parse(d));
    const chinh = ds.filter((d) => d.than);
    const con = ds.filter((d) => d.tep.endsWith(path.join('khop', 'chay.js')));
    const ct = `thoát ${r.status} · ${JSON.stringify(ds)} · ${(r.stdout || '').slice(-200)}`;
    k('K6a tiến trình chạy thân chay.js (dựng máy chủ, trình duyệt) có khoá — chay.js tự gọi lại qua --require khoa.js', chinh.length >= 1 && chinh.every((d) => d.khoa), ct);
    k('K6b tiến trình con (khớp tiền) có khoá — con() chạy qua --require khoa.js', con.length >= 1 && con.every((d) => d.khoa), ct);
    let kqJson = {};
    try { kqJson = JSON.parse(docTep(path.join(tam, 'ra', 'ket_qua.json'))); } catch { /* không có trang → ca đỏ */ }
    k('K6c --so-voi hợp lệ đi tới trang: ket_qua.json có co_moc, câu đầu trang nói "ĐỎ MỚI"', kqJson.co_moc === true && /ĐỎ MỚI/.test(docTep(path.join(tam, 'ra', 'tong_duyet.html'))),
      `co_moc ${kqJson.co_moc} · ${ct}`.slice(0, 300));
    k('K6d (K5) không có trình duyệt Playwright: --chi khop không mở trình duyệt, chạy tới trang (thoát 0/1, không SẬP)',
      (r.status === 0 || r.status === 1) && !/browserType\.launch|SẬP/.test(r.stdout || '') && fs.existsSync(path.join(tam, 'ra', 'tong_duyet.html')), ct.slice(0, 300));
  } finally { fs.rmSync(tam, { recursive: true, force: true }); }
}

// ── [W] mẫu nút GitHub ─────────────────────────────────────────────────────
// MỘT cách đọc khối YAML cho mọi phép canh mẫu nút (soát vòng 3: W1 và W2 từng có hai cách đọc, W1 dừng ở dòng trống → push lọt).
// Bỏ chú thích; khoá cấp đầu `ten:` (có / không nháy); khối = các dòng thụt lề sau nó, BỎ QUA dòng trống, dừng ở dòng không thụt lề đầu tiên.
const boChuYaml = (y) => String(y).replace(/#.*$/gm, '');
const khoaYaml = (ten) => new RegExp(`^["']?${ten}["']?\\s*:`);
function khoiYaml(y, ten) {
  const L = boChuYaml(y).split(/\r?\n/);
  const viTri = L.map((d, i) => (khoaYaml(ten).test(d) ? i : -1)).filter((i) => i >= 0);
  const con = [];
  for (const d of viTri.length ? L.slice(viTri[0] + 1) : []) { if (!d.trim()) continue; if (!/^\s/.test(d)) break; con.push(d); }
  const thut = Math.min(...con.map((d) => d.match(/^\s*/)[0].length));
  const khoaCon = con.filter((d) => d.match(/^\s*/)[0].length === thut).map((d) => (/^\s*["']?([\w-]+)["']?\s*:/.exec(d) || [])[1] || d.trim());
  return { so: viTri.length, con: con.map((d) => d.trim()), khoaCon };
}
// W1: đúng một khoá `on` cấp đầu, và khoá con cấp đầu của nó BẰNG đúng [workflow_dispatch]
const chiBam = (y) => { const o = khoiYaml(y, 'on'); return o.so === 1 && JSON.stringify(o.khoaCon) === '["workflow_dispatch"]'; };
// W2: khối permissions cấp đầu BẰNG ["contents: read"], và cả tệp chỉ một khoá permissions (mọi mức thụt lề, có / không nháy)
const quyenDung = (y) => JSON.stringify(khoiYaml(y, 'permissions').con) === '["contents: read"]'
  && (boChuYaml(y).match(/^\s*["']?permissions["']?\s*:/gm) || []).length === 1;
// W3: danh sách trắng — NGUYÊN tệp (cả chú thích) không có chữ secret / token ở bất kỳ dạng nào
const khongKhoa = (y) => String(y).length > 0 && !/secret|token/i.test(String(y));

function mauNut() {
  muc('[W] mẫu nút GitHub cong_cu/ban_sao/tong_duyet.yml');
  const y = docTep(path.join(BS, 'tong_duyet.yml'));
  const bo = boChuYaml(y);   // phần máy đọc (W4–W6)
  // MỖI phép có bộ biến thể: mỗi VẾ của phép có ít nhất một biến thể mà CHỈ vế đó bắt (soát vòng 3: vế che chéo nhau không có ca riêng)
  const thuBienThe = (phep, sai, dung) => {
    const lot = Object.keys(sai).filter((t) => phep(sai[t]));
    const tuChoiOan = Object.keys(dung).filter((t) => !phep(dung[t]));
    return { ok: !lot.length && !tuChoiOan.length, chiTiet: `lọt: ${lot.join(', ') || '-'} · từ chối oan: ${tuChoiOan.join(', ') || '-'}` };
  };
  const ON_DUNG = 'name: x\non:\n  workflow_dispatch:\n    inputs:\n      hat:\n        default: \'7\'\n';
  k('W1 chỉ chạy khi bấm: khối on: cấp đầu đúng một khoá workflow_dispatch, chỉ một khoá on', chiBam(y), JSON.stringify(khoiYaml(y, 'on')));
  const w1b = thuBienThe(chiBam, {
    'push ngay sau': ON_DUNG + '  push:\npermissions:\n',                                 // vế: cấp đầu BẰNG
    'push sau dòng trống': ON_DUNG + '\n  push:\npermissions:\n',                         // vế: bỏ qua dòng trống
    'push sau chú thích cột 0': ON_DUNG + '# ghi chú\n  push:\npermissions:\n',
    'pull_request_target sau dòng trống': ON_DUNG + '\n  pull_request_target:\npermissions:\n',
    'schedule': ON_DUNG + '  schedule:\n    - cron: "0 1 * * *"\npermissions:\n',
    'on: một dòng': 'name: x\non: [push, workflow_dispatch]\n',
    'khoá on thứ hai có nháy': ON_DUNG + 'permissions:\n  contents: read\n"on":\n  push:\n',          // vế: chỉ một khoá on
  }, { 'mẫu có dòng trống + chú thích trong khối': 'name: x\non:\n  # chỉ bấm tay\n\n  workflow_dispatch:\n    inputs: {}\npermissions:\n' });
  k('W1b phép W1 bắt mọi biến thể tự chạy (dòng trống, chú thích cột 0, một dòng, khoá on thứ hai) và nhận khối đúng có dòng trống / chú thích (K5)', w1b.ok, w1b.chiTiet);
  k('W2 khối permissions BẰNG đúng một dòng contents: read, chỉ một khoá permissions trong cả tệp', quyenDung(y), JSON.stringify(khoiYaml(y, 'permissions')));
  const w2b = thuBienThe(quyenDung, {
    'thêm quyền': 'permissions:\n  contents: read\n  actions: write\njobs:\n',                  // vế: khối BẰNG
    'sau dòng trống': 'permissions:\n  contents: read\n\n  actions: write\njobs:\n',            // vế: bỏ qua dòng trống
    'sau chú thích cột 0': 'permissions:\n  contents: read\n# ghi chú\n  actions: write\njobs:\n',
    'khối thứ hai trong jobs': 'permissions:\n  contents: read\njobs:\n  a:\n    permissions: write-all\n',   // vế: chỉ một khoá permissions
    'write-all một dòng': 'permissions: write-all\njobs:\n',
  }, {
    'dòng trống + chú thích sau khối': 'permissions:\n  contents: read\n\n# chú thích\njobs:\n',
    'chú thích cuối dòng': 'permissions:\n  contents: read   # chỉ đọc\njobs:\n',
    'chữ write trong tên bước (không phải quyền)': 'permissions:\n  contents: read\njobs:\n  a:\n    steps:\n      - name: write log\n',
  });
  k('W2b phép W2 bắt mọi biến thể thêm quyền (dòng trống, chú thích cột 0, khối thứ hai, write-all) và nhận khối đúng (K5)', w2b.ok, w2b.chiTiet);
  // W3 danh sách TRẮNG trên NGUYÊN tệp (cả chú thích — mẫu không cần chữ secret / token ở đâu cả): soát vòng 3 — bản cũ chỉ bắt 3 cách viết
  k('W3 không dùng khoá: cả tệp không có chữ secret / token (mọi dạng, không phân biệt hoa thường)', khongKhoa(y), (y.match(/.*(secret|token).*/gi) || []).join(' | ').slice(0, 200));
  const w3b = thuBienThe(khongKhoa, {
    'secrets chấm': 'env:\n  K: ${{ secrets.KHOA }}\n',
    'secrets chỉ mục': "env:\n  K: ${{ secrets['KHOA'] }}\n",
    'toJSON(secrets)': 'env:\n  K: ${{ toJSON(secrets) }}\n',
    'github.token': 'env:\n  GH: ${{ github.token }}\n',
    'GITHUB_TOKEN': 'env:\n  GH: ${{ env.GITHUB_TOKEN }}\n',
    'sau dấu # trong chuỗi': 'run: echo "#${{ secrets.KHOA }}"\n',
  }, { 'mẫu bình thường': 'env:\n  CHE_DO: ${{ inputs.che_do }}\n' });
  k('W3b phép W3 bắt mọi cách viết khoá (chấm, chỉ mục, toJSON, github.token, sau dấu #) và nhận mẫu bình thường (K5)', w3b.ok, w3b.chiTiet);
  k('W4 chạy đúng lệnh bản sao và tải thư mục trang lên Artifacts', /node cong_cu\/ban_sao\/chay\.js/.test(bo) && /actions\/upload-artifact@[0-9a-f]{40}/.test(bo) && /path:\s*tong_duyet/.test(bo));
  const dung = bo.match(/uses:\s*\S+/g) || [];
  k('W5 mọi action ghim theo mã commit 40 ký tự', dung.length >= 3 && dung.every((u) => /@[0-9a-f]{40}$/.test(u)), dung.join(' · '));
  k('W6 trang đỏ vẫn được tải lên (bước chạy continue-on-error, bước tải if: always())', /continue-on-error:\s*true/.test(bo) && /if:\s*always\(\)/.test(bo));
}

// ── [D] dùng chung bộ công cụ tự thử ───────────────────────────────────────
function dungChung() {
  muc('[D] dùng chung bộ công cụ tự thử (Q4)');
  const r = nut(['-e', "const m=require('./cong_cu/tu_thu/chay.js');console.log(typeof m.taoBo, typeof m.datThuMucBaoCao, typeof m.laNoiBo, m.MAT_KHAU ? 'MK' : '-', m.PIN_CHU ? 'PIN' : '-', m.KHUNG && m.KHUNG.may_tinh ? 'KHUNG' : '-')"]);
  k('D1 tu_thu/chay.js export taoBo (+ datThuMucBaoCao, laNoiBo như cũ, MAT_KHAU, PIN_CHU, KHUNG)', /^function function function MK PIN KHUNG/.test(r.stdout.trim()), r.stdout + r.stderr);
  const s = docTep(path.join(BS, 'dung.js'));
  const moi = fs.existsSync(BS) ? fs.readdirSync(BS, { recursive: true }).filter((f) => f.endsWith('.js')).map((f) => docTep(path.join(BS, f))).join('\n') : '';
  k('D2 dung.js dùng taoBo của tự thử, cong_cu/ban_sao/ không chép bộ công cụ (không có hàm taoBo riêng)', /require\('\.\.\/tu_thu\/chay\.js'\)/.test(s) && /taoBo\(/.test(s) && !/function taoBo/.test(moi));
}

// ── [S] so số ngoài bảng của khop ──────────────────────────────────────────
function soNgoaiBang() {
  muc('[S] so số ngoài bảng của khop (soKhac)');
  const { soKhac } = require(path.join(BS, 'quay.js'));
  const r1 = soKhac('X', { 'sổ': { so_the: 1, vao_tk: 100000 } }, { so_the: 1, vao_tk: 100000 });
  k('S1 khớp đủ → 2 phép, 0 dòng ✗', r1.phep === 2 && r1.hong.length === 0, JSON.stringify(r1));
  const r2 = soKhac('X', { 'sổ': { so_the: 1, vao_tk: 99999 } }, { so_the: 1, vao_tk: 100000 }, { vao_tk: 'Mệnh giá' });
  k('S2 lệch một đồng → đúng 1 dòng ✗ nêu nhãn, số thấy và số mong', r2.phep === 2 && r2.hong.length === 1 && /Mệnh giá · sổ 99999 · mong 100000/.test(r2.hong[0]), JSON.stringify(r2));
  const r3 = soKhac('X', { 'sổ': { so_the: 1, la: 5 } }, { so_the: 1 });
  k('S3 số không có giá trị mong → dòng ✗ (không bỏ qua im lặng như soMong của khop)', r3.hong.length === 1 && /số "la" không có giá trị mong/.test(r3.hong[0]), JSON.stringify(r3));
  const r4 = soKhac('X', { 'trả lời': { status: '409' } }, { status: 409 });
  k('S4 so tuyệt đối: chuỗi "409" ≠ số 409', r4.hong.length === 1, JSON.stringify(r4));
  const r5 = soKhac('X', { 'trả lời': {} }, { code: 'GIA_DA_DOI' });
  k('S5 không có số nào để so → dòng ✗', r5.phep === 0 && r5.hong.length === 1 && /không có số nào để so/.test(r5.hong[0]), JSON.stringify(r5));
  const r6 = soKhac('X', { 'trả lời': { code: 'GIA_DOI' } }, { code: 'GIA_DA_DOI' });
  k('S6 mã lỗi khác chữ → dòng ✗', r6.hong.length === 1, JSON.stringify(r6));
  const { soMong } = require(path.join(BS, 'quay.js'));
  const r7 = soMong('X', { 'sổ': { tong: 1000, so_the: 1 } }, { tong: 1000, so_the: 2 });
  k('S7 soMong của bản sao: khoá ngoài bảng khop → dòng ✗ (khop bỏ qua im lặng)', r7.hong.length === 1 && /số "so_the" ngoài bảng/.test(r7.hong[0]), JSON.stringify(r7));
  const r8 = soMong('X', { 'sổ': { tong: 1000 } }, { tong: 1000 });
  k('S8 soMong của bản sao: khoá trong bảng, khớp → không dòng ✗', r8.phep === 1 && r8.hong.length === 0, JSON.stringify(r8));
  const goc = fs.readdirSync(BS, { recursive: true }).filter((f) => f.endsWith('.js') && f !== 'quay.js')
    .filter((f) => /\{[^}]*\bsoMong\b[^}]*\}\s*=\s*require\([^)]*khop\/so\.js/.test(docTep(path.join(BS, f))));
  k('S9 trong cong_cu/ban_sao/ chỉ quay.js lấy soMong thẳng từ khop', goc.length === 0, goc.join(', '));
}

(async () => {
  if (!fs.existsSync(path.join(BS, 'khoa.js'))) {
    console.log('  ✗ chưa có cong_cu/ban_sao/ (khoá, trang Tổng duyệt, lệnh chạy)');
    console.log('\nBAN-SAO-1: 0 đạt · 1 hỏng');
    process.exit(1);
  }
  // mỗi nhóm chạy riêng: một nhóm sập (vd trên bản gốc chưa có hàm) là một dòng ✗, không che các nhóm sau (soát vòng 1: bằng chứng đỏ từng nhóm)
  for (const nhom of [khoa, khoaLenhThat, trang, anToan, mauNut, dungChung, soNgoaiBang]) {
    try { await nhom(); } catch (e) { k(`nhóm ${nhom.name} sập`, false, e && e.stack ? e.stack.split('\n').slice(0, 3).join(' · ') : e); }
  }
  console.log(`\nBAN-SAO-1: ${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
})().catch((e) => { console.log('  ✗ bài thử sập: ' + (e && e.stack || e)); console.log(`\nBAN-SAO-1: ${dat} đạt · ${hong + 1} hỏng`); process.exit(1); });
