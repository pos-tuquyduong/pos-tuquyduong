#!/usr/bin/env node
/**
 * KHOP-TIEN-1 — MỘT SỐ TIỀN MỌI NƠI. Dựng máy chủ THẬT trên kho TẠM (giả lập), đặt từng đơn ở quầy và qua App, đọc số ở mọi nơi hiện, so với
 * trọng tài tính tay (trong_tai.js) — lệch một đồng ở đâu in ra đó.
 *
 *  Chạy ở gốc kho:
 *    node cong_cu/khop/chay.js                    tầng nhanh — các đơn cố định (don_co_dinh.js)
 *    node cong_cu/khop/chay.js --chi D07          chỉ một / vài đơn (chuỗi con của mã)
 *    node cong_cu/khop/chay.js --so 500 --hat 7   tầng đầy đủ — 500 đơn sinh ngẫu nhiên có hạt (sinh.js), lệch thì thu nhỏ đơn
 *    node cong_cu/khop/chay.js --combo --so 500 --hat 7   500 đơn sinh, đơn nào cũng có combo (COMBO-1c)
 *    thêm --may-chu <thư mục server>               chạy trên bản sao (đột biến — viec/KHOP-TIEN-1/dot_bien.py)
 *    node cong_cu/khop/chay.js --chon '<bộ chọn>'   chạy lại MỘT đơn rút gọn (dòng "↳ rút gọn" in bộ chọn)
 *    thêm --xuat <thư mục mới>                     ghi mỗi đơn App một file mẫu cho chat App KH (xuat_mau_app.js, thu_app_kh.md)
 *    thêm --soi                                    in mọi số đọc được + số trọng tài của từng lần đặt (tra một dòng lệch)
 *    thêm --tho <thư mục mới>                      ghi câu trả lời thô từng lần đặt (bài thử thu_KHOPTIEN2.js W10)
 *
 *  AN TOÀN: nạp cong_cu/tu_thu/chay.js — khoá mạng (chỉ 127.0.0.1) + phép A1 của giả lập (thấy biến môi trường máy thật → từ chối, thoát 3);
 *  Ahamove / ngân hàng là máy GIẢ cục bộ; kho là file tạm, xoá khi xong. Không đọc tệp bí mật, không nối Turso.
 *  Thoát: 0 khớp hết · 1 có chỗ lệch · 2 sập · 3 từ chối chạy.
 */
const fs = require('fs');
const os = require('os');
const path = require('path');

const GOC = path.join(__dirname, '..', '..');
const thamSo = (ten, macDinh) => { const i = process.argv.indexOf(ten); return i > 0 ? process.argv[i + 1] : macDinh; };
const viet = (s) => process.stdout.write(s + '\n');

require('../tu_thu/chay.js');   // khoá mạng + A1 của giả lập chạy NGAY ở dòng này
const { dungAhamoveGia } = require('../tu_thu/ahamove_gia.js');
const { datNganHangGia } = require('../tu_thu/ngan_hang_gia.js');
const { datKhoaKhach } = require('./khoa_gia.js');
const { datQuay, datApp } = require('./dat.js');
const { tinhDon, tinhDonMem } = require('./trong_tai.js');
const { soDon, soMong, mong, dongTong, daiLuong, MA_CHAN, chanDung } = require('./so.js');
const { DON_2B, donSan } = require('./don_2b.js');   // KHOP-TIEN-2b
const { DON, dongTrongTai, traTrongTai, tatCt } = require('./don_co_dinh.js');
const { PER, CT, dung } = require('./dung.js');
const { taoDoc } = require('./doc_noi.js');
const sinh = require('./sinh.js');
const xuatMau = require('./xuat_mau_app.js');
const { BAT_BIEN } = require('../gia_lap/bat_bien.js');

const THU_LECH = Number(thamSo('--thu-lech', '0')) || 0;
const THO = thamSo('--tho', null);   // thư mục MỚI: ghi câu trả lời thô từng lần đặt (bài thử KHOP-TIEN-2 W10)
if (THO) fs.mkdirSync(THO, { recursive: true });

async function dungMay() {
  const thuMuc = fs.mkdtempSync(path.join(os.tmpdir(), 'khop_tien_'));
  const aha = await dungAhamoveGia();   // phí giao = số của hãng giao GIẢ (aha.phi), KHÔNG lấy số POS báo lại (soát vòng 2)
  const nganHang = datNganHangGia();
  datKhoaKhach();
  const mayChu = fs.realpathSync(path.resolve(thamSo('--may-chu', path.join(GOC, 'server'))));
  const { goc, ctx, db } = await require('../gia_lap/chay.js').main({ thuMuc });
  const gocGoc = goc.replace(/\/api\/pos$/, '');
  const goiKh = async (tk, method, url, body) => {
    const r = await fetch(gocGoc + '/api/kh' + url, { method, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tk },
      body: body ? JSON.stringify(body) : undefined });
    let j = {};
    try { j = await r.json(); } catch { /* không phải JSON */ }
    return { ...j, status: r.status };
  };
  return { thuMuc, goc, gocGoc, ctx, db, mayChu, goc_kho: path.join(mayChu, '..'), nganHang, goiKh, aha };
}


const coCombo = (don) => (don.gio || []).some((g) => g.combo);
/** COMBO-1c — sổ máy chủ của đơn có combo so TỪNG DÒNG với trọng tài (tổng đúng mà chia sai ô thì chỉ thấy ở đây): thành tiền gốc, thành tiền sau giảm, thuộc combo
 *  số mấy; và sổ pos_don_combo: (giá + chênh) × số suất = Σ các dòng món của combo đó. */
async function soDongCombo(nhan, K, id, tt) {
  const dong = (await K.db.query('SELECT quantity, unit_price, tier_unit_price, flash_unit_price, total_price, combo_so, dong_cha_id FROM pos_order_items WHERE order_id = ? ORDER BY id', [id])).map((d) => {
    const x = (v) => Number(v) * Number(d.quantity);
    return { goc: x(d.unit_price), tong: Number(d.total_price), cuoi: x(d.flash_unit_price || d.tier_unit_price || d.unit_price), combo: d.combo_so == null ? 0 : Number(d.combo_so), con: d.dong_cha_id != null };
  });
  const hong = [];
  if (dong.length !== tt.dong.length) hong.push(`✗ ${nhan} · Số dòng ghi ${dong.length} · trọng tài ${tt.dong.length}`);
  tt.dong.forEach((t, i) => {
    const d = dong[i] || {}, a = [d.goc, d.tong, d.cuoi, d.combo], b = [t.goc, t.goc, t.cuoi, t.combo || 0];
    if (a.join() !== b.join()) hong.push(`✗ ${nhan} · Dòng ghi ${i + 1} [gốc, thành tiền, sau giảm, combo số] ${a.join(' · ')} · trọng tài ${b.join(' · ')}`);
  });
  const so = await K.db.query('SELECT combo_so, so_luong, gia, chenh FROM pos_don_combo WHERE order_id = ? ORDER BY combo_so', [id]);
  for (const c of so) {
    const a = (Number(c.gia) + Number(c.chenh)) * Number(c.so_luong), b = dong.filter((d) => d.combo === Number(c.combo_so) && !d.con).reduce((s, d) => s + d.tong, 0);
    if (a !== b) hong.push(`✗ ${nhan} · Sổ combo ${c.combo_so}: (giá + chênh) × số suất = ${a} · Σ dòng món ${b}`);
  }
  if (so.length !== new Set(tt.dong.filter((t) => t.combo).map((t) => t.combo)).size) hong.push(`✗ ${nhan} · Số combo trong sổ ${so.length} khác trọng tài`);
  return { phep: tt.dong.length * 4 + so.length + 2, hong };
}

/** CT-1c — sổ máy chủ của đơn chương trình so TỪNG DÒNG với trọng tài (tổng đúng mà miễn nhầm món thì chỉ thấy ở đây): gốc, giá chương trình, sau giảm, phần. */
async function soDongCt(nhan, K, id, tt) {
  const dong = await K.db.query('SELECT quantity, unit_price, tier_unit_price, gia_ct, ct_phan FROM pos_order_items WHERE order_id = ? ORDER BY id', [id]);
  const a = dong.map((d) => [Number(d.unit_price) * Number(d.quantity), Number(d.gia_ct), Number(d.tier_unit_price ?? d.gia_ct) * Number(d.quantity), d.ct_phan].join());
  const b = tt.dong.map((t) => [t.goc, t.ct, t.cuoi, t.phan].join());
  return { phep: b.length + 1, hong: a.join(' | ') === b.join(' | ') ? [] : [`✗ ${nhan} · Dòng chương trình [gốc, giá, sau giảm, phần] ${a.join(' | ')} · trọng tài ${b.join(' | ')}`] };
}

/** Đặt + đọc + so MỘT lần đặt (một đơn, một kênh). Trả { phep, hong }. */
async function chayMot(K, doc, don, kenh) {
  const nhan = `${don.ma} ${kenh === 'quay' ? 'quầy' : 'App'}`;
  if (don.san) return donSan(K, doc, don, `${don.ma} sàn`);   // KHOP-TIEN-2b
  if (don.dac) return don.dac(K, doc, nhan);
  if (coCombo(don)) await K.dungCombo();
  if (don.ct) await K.dungCt();
  const kh = don.khach === null && kenh === 'quay' ? null : await K.khach(don.khach || {});
  const me = don.me ? await K.khach(don.me) : null;   // KHOP-TIEN-2b: trừ tài khoản mẹ
  if (me) await K.db.run('UPDATE pos_customers SET parent_phone = ? WHERE phone = ?', [me.sdt, kh.sdt]);
  const u = (don.truoc && await don.truoc(K, kh)) || {};
  if (don.tat) await tatCt(K, don.tat, 1);
  if (don.giao) {   // App giao hàng: báo phí qua Ahamove GIẢ — trọng tài lấy phí của chính máy giả (K.m.aha.phi), POS báo sai phí thì lệch
    const bp = await K.m.goiKh(kh.tk, 'POST', '/giao/bao-phi', { dia_chi: 'Số 2 Đường khớp tiền, Ba Đình, Hà Nội' });
    if (bp.status !== 200) return { phep: 1, hong: [`✗ ${nhan} · báo phí giao hỏng: HTTP ${bp.status} ${bp.code || ''} ${bp.error || ''}`] };
    u.giao = { phi: K.m.aha.phi, giam_aha: 0, ma_bao_phi: bp.ma_bao_phi };
  }
  try {
    const tra = traTrongTai(kenh, don);
    const dongTT = dongTrongTai(K, don, kh);
    const maTT = u.tt?.ma && typeof u.tt.ma.mot_mon === 'string'   // mã một món: mọi dòng ly của món đó là ứng viên
      ? { ...u.tt.ma, mot_mon: dongTT.map((d, i) => (d.mon === u.tt.ma.mot_mon ? i : -1)).filter((i) => i >= 0) } : u.tt?.ma || null;
    const tt = (kenh === 'app' ? tinhDonMem : tinhDon)({ dong: dongTT, ct: CT[don.ct] || null, ma: maTT, vouchers: u.tt?.vouchers || [], giao: u.giao || null,
      khach: kh ? { tk: true, kha_dung: kh.vi, qua: kh.qua || 0, kha_dung_me: me ? me.vi : 0 } : null, tra, diem: { per: PER } });
    const truoc = await doc.chup(kh);
    const kq = kenh === 'quay' ? await datQuay(K, don.gio, kh, { ma: u.ma, vouchers: u.vouchers || [], tra: don.quay, ct: don.ct || null, me })
      : await datApp(K, don.gio, kh, { ma: u.ma, vouchers: u.vouchers || [], tra: don.app, giao: u.giao || null });
    if (kq.boQua) return { phep: 0, hong: [], boQua: `${nhan}: bỏ ca — ${don.ten} (không dựng được lúc này)` };
    const hongDau = don.app?.truocDat && kenh === 'app' && !(kq.lanDau?.status === 409 && kq.lanDau?.code === 'GIA_DA_DOI')
      ? [`✗ ${nhan} · giá đổi giữa báo giá và đặt mà máy chủ không trả 409 GIA_DA_DOI (HTTP ${kq.lanDau?.status} ${kq.lanDau?.code || ''})`] : [];
    if (tt.chan) {   // chặn đúng = 4xx + ĐÚNG mã lỗi của luật (500, hết kho, mã khác ≠ chặn đúng)
      if (kq.ok) return { phep: 1, hong: [`✗ ${nhan} · luật CHẶN đơn (${tt.chan}) mà máy chủ vẫn ghi đơn #${kq.id}`] };
      const s = Number(kq.loi?.status);
      return s >= 400 && s < 500 && chanDung(MA_CHAN[tt.chan], kq.loi) ? { phep: 1, hong: [] }
        : { phep: 1, hong: [`✗ ${nhan} · luật CHẶN đơn (${tt.chan}, phải ${MA_CHAN[tt.chan] || 'chưa biết mã'}) mà máy chủ trả HTTP ${kq.loi?.status} ${kq.loi?.code || ''} ${String(kq.loi?.error || '').slice(0, 80)}`] };
    }
    if (!kq.ok) return { phep: 1, hong: [`✗ ${nhan} · máy chủ từ chối đơn hợp lệ: HTTP ${kq.loi?.status} ${kq.loi?.code || ''} ${String(kq.loi?.error || '').slice(0, 120)}`] };
    if (THU_LECH) tt.tong += THU_LECH;   // --thu-lech n: tự thử mã thoát (thu_KHOPTIEN1 K11) — trọng tài lệch n đồng phải ra dòng ✗ + thoát 1
    if (tra.cach === 'tien_mat' && tra.khach_dua == null) tt.tra_lai = (kq.khach_dua ?? tt.tien_mat_thu) - tt.tien_mat_thu;   // tờ tiền thu ngân đưa (dat.js)
    const sau = await doc.chup(kh);
    // đầu vào bộ kiểm TỰ có trước đơn (ảnh chụp trước + mã tự cài) — số mong mới của danh sách trắng (so.js mong)
    const ngu = { co_kh: !!kh, vi: truoc.vi, diem: truoc.diem, qua: truoc.qua, kha_dung: truoc.kha_dung, ma_giam: u.tt?.ma || null, cach_man: kq.man?.cach, dong_con: tt.dong_con || 0 };
    const noi = await doc.docDon(kq, truoc, sau, kh, ngu);
    const r = soDon(nhan, noi, tt, u.giao || null, ngu);
    if (THO) fs.writeFileSync(path.join(THO, `${nhan.replace(/\W+/g, '_')}.json`), JSON.stringify({ nhan, noi: noi._tho }));   // --tho: câu trả lời thô (W10)
    r.hong.unshift(...hongDau);
    if (don.ct) { const d = await soDongCt(nhan, K, kq.id, tt); r.phep += d.phep; r.hong.push(...d.hong); }
    if (coCombo(don)) { const d = await soDongCombo(nhan, K, kq.id, tt); r.phep += d.phep; r.hong.push(...d.hong); }
    if (don.tay) {   // số tính tay của đơn mẫu: trọng tài sai cùng kiểu với máy chủ thì chỉ thấy ở đây
      const ra = [tt.tam_tinh, tt.tong - THU_LECH, tt.diem];
      r.phep += 3;
      if (ra.join() !== don.tay.join()) r.hong.push(`✗ ${nhan} · Số tính tay [tạm tính, tổng, điểm] ${don.tay.join(' · ')} · trọng tài ${ra.join(' · ')}`);
    }
    if (don.app?.truocDat && kenh === 'app') r.phep += 1;
    if (don.ct) r.ct = { ten: CT[don.ct].ten, tien_mien: tt.ct_mien, tien_giam: tt.ct_giam };   // dòng chương trình ở Đối soát (cuối lượt)
    Object.assign(r, { tong_giu: tt.tong, so_giu: 1 });   // cho phép so tổng ngày (cuối lượt chạy)
    if (don.hau) {
      const h = await don.hau({ K, doc, kq, kh, tt, nhan, ngu });
      r.phep += h.phep;
      r.hong.push(...h.hong);
      if (h.huy) Object.assign(r, { tong_giu: 0, so_giu: 0, ct: null });
      r.hoan = h.hoan || 0;
    }
    if (process.argv.includes('--soi')) viet(`SOI ${nhan} ${JSON.stringify({ trong_tai: tt, noi, to: noi._to })}`);   // người tra lệch đọc
    if (K.xuat && kenh === 'app') xuatMau.ghi(K.xuat, { nhan, don, kq, kh: noi._kh, m: mong(tt, u.giao || null, ngu), hong: r.hong });
    return r;
  } finally {
    if (don.sau) await don.sau(K);
    if (don.tat) await tatCt(K, don.tat, 0);
  }
}

/** Cuối lượt: báo cáo ngày đổi đúng Σ các đơn còn giữ (D45), rồi 21 bất biến của giả lập trên toàn kho (cong_cu/gia_lap/bat_bien.js). */
async function tongNgay(K, ngay) {
  const bc = await K.ctx.goi('chu', 'GET', '/reports/daily');
  const a = ngay.truoc.order_stats || {}, b = bc.order_stats || {};
  // đơn hoàn tiền (HOAN-TIEN-2) vẫn ở ngày bán, phần hoàn trừ ở ngày hoàn (QĐ 17.12) → số đơn còn 'completed' bớt đơn đã hoàn hết — ở đây chỉ hoàn một phần
  const r = soMong('D45 cả ngày', { 'báo cáo ngày': { bc_tong: Number(b.total_revenue) - Number(a.total_revenue), so_don: Number(b.completed_orders) - Number(a.completed_orders),
    hoan_tra: Number(bc.hoan_tra?.tong) - Number(ngay.truoc.hoan_tra?.tong) } }, { bc_tong: ngay.tong, so_don: ngay.so, hoan_tra: ngay.hoan });
  if (ngay.ct.length) {   // CT-1c: Đối soát ngày — mỗi chương trình một dòng = Σ các đơn còn giữ của chương trình đó
    const ds = {};
    for (const c of ngay.ct) { const d = (ds[c.ten] ||= [0, 0, 0]); d[0]++; d[1] += c.tien_mien; d[2] += c.tien_giam; }
    const may = Object.fromEntries(((await K.ctx.goi('chu', 'GET', '/reports/doi-soat?kieu=ngay')).tien?.ct || []).map((c) => [c.ten, [c.so_don, c.tien_mien, c.tien_giam]]));
    for (const ten of new Set([...Object.keys(ds), ...Object.keys(may)])) {
      r.phep += 3;
      if (String(ds[ten]) !== String(may[ten])) r.hong.push(`✗ D45 cả ngày · Đối soát chương trình "${ten}" [số đơn, miễn, giảm] ${may[ten]} · trọng tài ${ds[ten]}`);
    }
  }
  for (const ten of Object.keys(BAT_BIEN)) {
    r.phep++;
    for (const l of await BAT_BIEN[ten](K.ctx.q, K.ctx)) r.hong.push(`✗ bất biến ${ten} · ${l}`);
  }
  return r;
}

const RUT_GON_TOI_DA = 5;   // tầng đầy đủ: rút gọn tối đa 5 loại lệch khác nhau (mỗi lần thử là một đơn thật)

async function chay() {
  const m = await dungMay();
  let phep = 0;
  const hong = [];
  try {
    const K = await dung(m);
    if (thamSo('--xuat', null)) K.xuat = xuatMau.chuanBi(thamSo('--xuat'));   // gói mẫu cho App KH (thu_app_kh.md)
    const doc = taoDoc(K);
    const chi = thamSo('--chi', null);
    const soNgauNhien = thamSo('--so', null);
    const chon = thamSo('--chon', null);
    const ds = chon ? [sinh.dungDon('RG', JSON.parse(chon))]
      : soNgauNhien ? sinh.sinh(Number(soNgauNhien), Number(thamSo('--hat', '1')), process.argv.includes('--combo')) : [...DON, ...DON_2B];
    let soDon = 0;
    const ngay = { truoc: await K.ctx.goi('chu', 'GET', '/reports/daily'), tong: 0, so: 0, hoan: 0, ct: [] };
    const daRut = new Set();
    const canRut = [];   // rút gọn chạy SAU phép tổng ngày — đơn thử của rút gọn không lẫn vào D45
    for (const don of ds) {
      if (chi && !chi.split(',').some((c) => don.ma.includes(c))) continue;
      soDon++;
      for (const kenh of don.kenh === 'ca_hai' ? ['quay', 'app'] : [don.kenh]) {
        const r = await chayMot(K, doc, don, kenh);
        const loai = r.hong.map(daiLuong).find((l) => !daRut.has(l));
        if (don.chon && !chon && loai && daRut.size < RUT_GON_TOI_DA) { daRut.add(loai); canRut.push({ don, kenh, loai }); }
        if (r.boQua) viet(`· ${r.boQua}`);
        ngay.tong += r.tong_giu || 0;
        ngay.so += r.so_giu || 0;
        ngay.hoan += r.hoan || 0;
        if (r.ct) ngay.ct.push(r.ct);
        phep += r.phep;
        hong.push(...r.hong);
        for (const h of r.hong) viet(h);
      }
    }
    const cuoi = await tongNgay(K, ngay);
    phep += cuoi.phep;
    hong.push(...cuoi.hong);
    for (const h of cuoi.hong) viet(h);
    for (const { don, kenh, loai } of canRut) {   // tầng đầy đủ: rút gọn về bản nhỏ nhất còn lệch CÙNG đại lượng
      const nho = await sinh.rutGon({ ...don.chon, kenh }, async (d) => (await chayMot(K, doc, d, kenh)).hong.some((h) => daiLuong(h) === loai));
      viet(`  ↳ rút gọn ${don.ma} · ${loai}: ${JSON.stringify(nho)}`);
    }
    const soHong = hong.filter((h) => h.startsWith('✗')).length;
    viet(dongTong(soDon, phep, soHong, process.uptime()));   // giây tính cả lúc dựng máy chủ
    return soHong ? 1 : 0;
  } finally {
    try { fs.rmSync(m.thuMuc, { recursive: true, force: true }); } catch { /* kho tạm */ }
  }
}

if (require.main === module) {
  chay().then((ma) => process.exit(ma), (e) => { viet(`Khớp tiền: SẬP — ${e && e.stack ? e.stack.split('\n').slice(0, 4).join(' · ') : e}`); process.exit(2); });
}
module.exports = { chay, chayMot, dungMay };
