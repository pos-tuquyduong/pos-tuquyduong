#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  DIỄN TẬP KHOIPHUC-1 (nghiệm thu 9) — máy A bán THẬT (giả lập) → tệp sao lưu → máy B TRỐNG → khôi phục → B = A, sổ sạch
 * ═══════════════════════════════════════════════════════════════════════════
 *  Chạy ở GỐC kho POS (bộ kiểm chạy ở --day-du):   node cong_cu/thu_KHOIPHUC1_dien_tap.js
 *  Mỗi lượt của giả lập (LUOT, gia_lap/kich_ban.js) một cặp tiến trình — gia_lap/chay.js main() chỉ dựng được MỘT máy mỗi tiến trình:
 *    1. con A: máy chủ THẬT (index.js) + dữ liệu mẫu, chạy ĐÚNG các kịch bản của lượt (luồng bán thật, không tự chèn số), lượt 1 thêm đơn làm
 *       tròn (tiền lẻ chờ + vào ví) và một lượt làm lại ly (LAM-TRON-1, LAM-LAI-1 — chủ quán Q5); A phải SẠCH (cùng phép kiểm sổ của khôi phục),
 *       rồi /export-all THẬT ra tệp.
 *    2. con B: máy TRỐNG (initDatabase mới + route sao lưu thật), đặt PIN chủ quán, khôi phục tệp → 200, kiểm sổ trên B = 0 ĐỎ, mọi trang
 *       được chép BẰNG trang của A từng ô, trang có dòng mà bị bỏ chỉ là trang LUÔN BỎ (mã lý do), B không còn "trống".
 *    3. SAOLUU-NHE-1: con B thứ hai làm y như vậy với tệp NÉN của cửa tự động — mọi trang vẫn phải bằng tệp Excel của A từng ô.
 *  CHƯA KIỂM (in ra): đơn sàn — I6 chưa tính tiền sàn thu hộ (KENH-1 Q12), chủ quán Q2: chat thêm lúc ghép sau KENH-1b.
 * ═══════════════════════════════════════════════════════════════════════════
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');

const GOC = path.join(__dirname, '..');
const MAY_CHU = path.join(GOC, 'server');
const thamSo = (ten) => { const i = process.argv.indexOf(ten); return i > 0 ? process.argv[i + 1] : null; };
const ra = (s) => process.stdout.write(s + '\n');   // giả lập tắt console.log của tiến trình con
const PIN = '2468';
const BO_DUOC = new Set(['GAN_VOI_MAY_CU', 'NHAN_VIEN_KHONG_KHOI_PHUC', 'TIN_KM_KHONG_KHOI_PHUC', 'NANG_CAP_KHONG_KHOI_PHUC', 'TRANG_TRONG']);
// GAN_VOI_MAY_CU chỉ hợp lệ ở ĐÚNG 7 trang này (phiếu nghiệm thu 6 + chủ quán Q3) — trang tiền mà bị bỏ bằng mã đó là lỗi, không phải "luôn bỏ"
const TRANG_GAN_MAY = new Set(['PIN chủ quán', 'App - Máy nhận thông báo', 'POS - Máy NV nhận thông báo', 'Màn khách - Máy quầy',
  'Màn khách - Máy đã ghép', 'Trạm in - Cấu hình', 'Lệnh in (trạm in)']);
const TRANG_ND = 'Nội dung App (JSON)';   // nội dung App không đi qua /restore (khôi phục riêng ở /admin) — bỏ qua dạng BANG_LA

/** Trọng tài ĐỘC LẬP (soát vòng 3 lỗi 5): lặp thẳng BAT_BIEN (trừ I7 — như Đối soát), KHÔNG qua lechToanSo đang thử; mọi lệch, mọi nhóm
 *  (đỏ / lệch cũ / cần xem) — "mọi bất biến ĐẠT" của nghiệm thu 9 nghĩa là danh sách này rỗng. */
async function lechMoiNhom(q) {
  const BB = require(path.join(MAY_CHU, 'utils', 'doiSoat.js')).BAT_BIEN;
  const ra = [];
  for (const ten of Object.keys(BB)) if (ten !== 'I7') for (const l of await BB[ten](q, { thuc: true })) ra.push(`${ten}: ${l}`);
  return ra;
}

/** Con A: bán thật lượt k, tự kiểm sạch, xuất tệp vào thư mục `d`. */
async function conA(k, d) {
  const { main } = require('./gia_lap/chay.js');   // phép an toàn A1 của giả lập chạy ngay đây (biến máy thật → thoát 3)
  const A = await main({ thuMuc: d });
  const { KICH_BAN, LUOT } = require('./gia_lap/kich_ban.js');
  const c = A.ctx;
  for (const n of LUOT[k - 1]) {
    c.http = [];
    try { await KICH_BAN[n - 1].chay(c); } catch (e) { c.http.push('sập: ' + e.message); }
    // ghi chú, không tính hỏng: vài KB tự kiểm cả khung giả lập (vd KB10 cần trễ kho — chỉ vòng của chay.js bật). Sổ A sạch hay không do phép kiểm sổ dưới quyết.
    if (c.http.length) ra(`  · A${k} KB${n} ghi chú: ${c.http.join(' | ').slice(0, 200)}`);
  }
  if (k === 1) {   // chủ quán Q5: diễn tập có làm tròn + làm lại — qua route thật
    await A.db.run('UPDATE pos_products SET price = 42750 WHERE id = ?', [c.sp[0].id]);
    const le = await c.taoDon('làm tròn — tiền lẻ chờ', { items: [c.mon(0, 1)], payment_method: 'cash', cash_amount: 42750, cash_received: 43000 }, 'nv');
    await c.taoDon('làm tròn — tiền lẻ vào ví', { items: [c.mon(0, 1)], payment_method: 'cash', cash_amount: 42750, cash_received: 43000, customer_phone: '0900000001' }, 'nv');
    const dong = await A.db.queryOne('SELECT id FROM pos_order_items WHERE order_id = ? AND dong_cha_id IS NULL ORDER BY id LIMIT 1', [le.id]);
    // chủ quán: không vướng hạn mức dùng nội bộ (lamLai.js — nhân viên vượt → 409 chờ duyệt)
    const ll = await c.goi('chu', 'POST', '/kho/lam-lai', { order_id: le.id, dong: [{ dong_id: dong.id, so_ly: 1, ly_do: 'pha_nham' }], ma_gui: 'dien-tap-1' });
    if (ll.status !== 200 && ll.status !== 201) ra(`  ✗ A1 làm lại ly qua route thật: HTTP ${ll.status} ${ll.code || ''}`);
    // nghiệm thu 9: gift card bán ở quầy (mệnh giá là danh mục — chèn thẳng; bán qua route thật, thẻ vào tài khoản khách)
    const mg = await A.db.run("INSERT INTO pos_gift_card_menh_gia (ten, khach_tra, vao_tk, is_active, thu_tu, created_at, updated_at) VALUES ('Gift diễn tập', 100000, 100000, 1, 0, '2026-12-17T08:00:00', '2026-12-17T08:00:00')");
    const gb = await c.goi('chu', 'POST', '/orders', { items: [], gift_card: { menh_gia_id: Number(mg.lastInsertRowid), so_luong: 2 }, payment_method: 'cash',
      cash_amount: 200000, cash_received: 200000, customer_phone: '0900000001', customer_name: 'Khách diễn tập' });
    if (gb.status !== 200 && gb.status !== 201) ra(`  ✗ A1 bán gift card qua route thật: HTTP ${gb.status} ${gb.code || ''}`);
    // kế hoạch §5: đơn App KH + chuyến giao Ahamove cần dịch vụ ngoài (khách App / Ahamove) giả lập chưa có → CHÈN SQL một dòng mỗi loại (chuyến giao
    // gắn đơn vãng lai vừa bán; dòng đơn App không gắn phiên — phien_id NULL), không tiền mới — sổ A vẫn phải sạch; trang của chúng có dòng mà khôi
    // phục phải chép + so từng ô.
    await A.db.run(`INSERT INTO pos_don_app (ma, phone, khoa_gui, bam, than, phien_id, xong, tao_luc) VALUES ('DT-APP-1', '0900000001', 'dien-tap', 'bam', '{}', NULL, 1, '2026-12-17T09:00:00')`);
    await A.db.run(`INSERT INTO pos_giao_chuyen (order_id, ten_nhan, sdt_nhan, dia_chi, loai_xe, trang_thai, nhan_luc, xong_luc, tao_luc)
      VALUES (?, 'Khách diễn tập', '0900000001', '1 Phố Diễn Tập, Hà Nội', 'HAN-BIKE', 'xong', '2026-12-17T09:00:00', '2026-12-17T09:30:00', '2026-12-17T09:00:00')`, [le.id]);
  }
  const lechA = await lechMoiNhom(A.db.query);
  const dem = async (sql) => Number((await A.db.queryOne(sql)).n);
  const tom = { don: await dem('SELECT COUNT(*) AS n FROM pos_orders'), so_vi: await dem('SELECT COUNT(*) AS n FROM pos_balance_transactions'),
    diem: await dem('SELECT COUNT(*) AS n FROM pos_point_transactions'), lam_tron: await dem('SELECT COUNT(*) AS n FROM pos_orders WHERE lam_tron <> 0'),
    lam_lai: await dem('SELECT COUNT(*) AS n FROM kho_lam_lai'), gift: await dem('SELECT COUNT(*) AS n FROM pos_gift_card'),
    vi_me: await dem("SELECT COUNT(*) AS n FROM pos_orders WHERE parent_balance_amount > 0"), vi: await dem('SELECT COUNT(*) AS n FROM pos_wallets'),
    goi: await dem('SELECT COUNT(*) AS n FROM pos_customer_packages'), voucher: await dem('SELECT COUNT(*) AS n FROM pos_voucher_grants'),
    the: await dem('SELECT COUNT(*) AS n FROM pos_membership_purchases'), app: await dem('SELECT COUNT(*) AS n FROM pos_don_app'),
    giao: await dem('SELECT COUNT(*) AS n FROM pos_giao_chuyen') };
  const r = await fetch(A.goc + '/backup/export-all', { headers: { Authorization: 'Bearer ' + c.token.chu } });
  fs.writeFileSync(path.join(d, 'tep.xlsx'), Buffer.from(await r.arrayBuffer()));
  // SAOLUU-NHE-1: CÙNG kho A qua cửa tự động dạng nén (khoá thật) — máy B thứ hai khôi phục từ tệp này, so với cùng tệp Excel của A
  const khoa = await require(path.join(MAY_CHU, 'utils', 'khoaSaoLuuPos.js')).taoKhoa('dien_tap');
  const r2 = await fetch(A.goc + '/backup/tu-dong?dang=nen', { headers: { Authorization: 'Bearer ' + khoa } });
  const nen = Buffer.from(await r2.arrayBuffer());
  fs.writeFileSync(path.join(d, 'tep.jsonl.gz'), nen);
  fs.writeFileSync(path.join(d, 'a.json'), JSON.stringify({ do: lechA, tom, xuat: r.status === 200 && nen[0] === 0x1f && nen[1] === 0x8b ? r2.status : `Excel ${r.status}, nén ${r2.status} ${nen.subarray(0, 2).toString('hex')}` }));
}

/** Con B: máy trống (initDatabase mới, route sao lưu thật), khôi phục tệp của A, so. */
async function conB(k, d, dang) {
  const XLSX = require(path.join(GOC, 'node_modules', 'xlsx'));
  const express = require(path.join(GOC, 'node_modules', 'express'));
  const jwt = require(path.join(GOC, 'node_modules', 'jsonwebtoken'));
  const bcrypt = require(path.join(GOC, 'node_modules', 'bcryptjs'));
  process.env.JWT_SECRET = 'dien_tap_khoiphuc1_' + Date.now();
  const kn = require.resolve(path.join(MAY_CHU, 'ketNoiKho.js'));
  const file = path.join(d, `b_${dang}.db`);
  require.cache[kn] = { id: kn, filename: kn, loaded: true,
    exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + file } }), diaChiSX: () => '', FILE_THU: file } };
  console.log = () => {}; console.warn = () => {}; console.error = () => {};
  const db = require(path.join(MAY_CHU, 'database.js'));
  await db.initDatabase();
  const app = express();
  app.use('/api/pos/backup', require(path.join(MAY_CHU, 'routes', 'backup.js')));
  const sv = await new Promise((ok) => { const s = app.listen(0, () => ok(s)); });
  const goc = `http://127.0.0.1:${sv.address().port}/api/pos/backup`;
  const the = jwt.sign({ userId: (await db.queryOne("SELECT id FROM pos_users WHERE role = 'owner' ORDER BY id LIMIT 1")).id }, process.env.JWT_SECRET);
  await db.run("INSERT INTO pos_pin_chu_quan (id, pin_bam, sai, dat_boi, dat_luc) VALUES (1, ?, 0, 'chu', '2026-12-17T08:00:00')", [bcrypt.hashSync(PIN, 4)]);
  const { mayTrong } = require(path.join(MAY_CHU, 'utils', 'khoiPhuc.js'));
  const k1 = (ten, dung, them = '') => ra(`  ${dung ? '✓' : '✗'} [${dang}] ${ten}${!dung && them ? '  — ' + them : ''}`);
  const trongTruoc = await mayTrong(db.query);

  const tepA = fs.readFileSync(path.join(d, 'tep.xlsx'));
  const gui = dang === 'nen' ? 'tep.jsonl.gz' : 'tep.xlsx';
  const f = new FormData();
  f.append('file', new Blob([fs.readFileSync(path.join(d, gui))]), 'POS-backup-dien-' + gui);
  f.append('pin', PIN);
  const r = await fetch(goc + '/restore', { method: 'POST', headers: { Authorization: 'Bearer ' + the }, body: f });
  const j = await r.json().catch(() => ({}));
  // KHOIPHUC-1b (chat Q4 a): khôi phục liệt kê ĐỦ như màn Đối soát — kịch bản bán thật có xác nhận tay CK (XNT) và điều chỉnh ví / đổi cách trả (DC),
  // màn Đối soát hiện ở nhóm Cần xem → lời báo sau khôi phục cũng vậy; ngoài hai phép đó không được có dòng cần xem nào.
  const xem = (j.so_sach?.can_xem || []).map((l) => l.bat_bien);
  // Route trả tối đa 20 dòng mỗi nhóm → đòi so_can_xem ≤ 20 để "mọi dòng" là thật (soát vòng 2)
  k1(`B${k} máy B trống trước → khôi phục tệp của A → 200, so_sach: 0 đỏ · 0 lệch cũ · MỌI dòng cần xem (≤ 20, đủ cả) chỉ thuộc XNT / DC`, trongTruoc && r.status === 200 && j.so_sach?.do === 0
    && j.so_sach?.so_cu === 0 && xem.every((x) => x === 'XNT' || x === 'DC') && j.so_sach?.so_can_xem <= 20 && xem.length === j.so_sach?.so_can_xem,
  `trống ${trongTruoc} · HTTP ${r.status} ${j.code || ''} ${String(j.error || '').slice(0, 200)} ${JSON.stringify(j.so_sach || {})}`);
  ra(`  · B${k} XNT ${xem.filter((x) => x === 'XNT').length}`);   // cha cộng 4 lượt: phải ≥ 1 (lượt có kịch bản xác nhận tay chuyển khoản)
  const xb = await fetch(goc + '/export-all', { headers: { Authorization: 'Bearer ' + the } });
  const wbA = XLSX.read(tepA, { type: 'buffer' }), wbB = XLSX.read(Buffer.from(await xb.arrayBuffer()), { type: 'buffer' });
  const o = (wb, s) => JSON.stringify(wb.Sheets[s] ? XLSX.utils.sheet_to_json(wb.Sheets[s], { defval: null }) : null);
  const kq = j.results || [];
  const chep = kq.filter((x) => x.status === 'restored').map((x) => x.sheet);
  const lech = chep.filter((s) => o(wbA, s) !== o(wbB, s));
  k1(`B${k} ${chep.length} trang được chép — trang nào cũng BẰNG máy A từng ô`, chep.length > 0 && !lech.length, `lệch: ${lech.join(', ')}`);
  const boLa = kq.filter((x) => x.status === 'skipped' && !(BO_DUOC.has(x.code) && (x.code !== 'GAN_VOI_MAY_CU' || TRANG_GAN_MAY.has(x.sheet)))
    && !(x.code === 'BANG_LA' && (x.sheet === TRANG_ND || (dang === 'nen' && x.sheet === 'Nhật ký Cài đặt'))));   // sổ thay đổi Cài đặt: chỉ để xem
  // chiều ngược ("cho phép bỏ" ≠ "đòi phải bỏ"): trang gắn máy cũ / tin ưu đãi / nhân viên KHÔNG BAO GIỜ được chép
  const chepLa = kq.filter((x) => x.status !== 'skipped' && (TRANG_GAN_MAY.has(x.sheet) || /^tb_km_/.test(x.table) || x.table === 'pos_users'));
  k1(`B${k} trang bị bỏ chỉ là trang LUÔN BỎ / trống (PIN, máy nhận thông báo, màn khách, trạm in, nhân viên, tin ưu đãi, sổ nâng cấp) — và trang luôn bỏ không trang nào được chép`,
    !boLa.length && !chepLa.length, [...boLa.map((x) => `bỏ lạ ${x.sheet} (${x.code})`), ...chepLa.map((x) => `chép lạ ${x.sheet}`)].join(', '));
  const lechB = await lechMoiNhom(db.query);
  k1(`B${k} trọng tài độc lập (BAT_BIEN trực tiếp, trừ I7) trên B sau khôi phục: 0 lệch mọi nhóm`, !lechB.length, lechB.slice(0, 3).join(' | '));
  k1(`B${k} B không còn "trống" (khôi phục lần hai sẽ bị chặn)`, !(await mayTrong(db.query)));
  sv.close();
}

/** Cha: mỗi lượt một cặp con (A rồi B), các lượt chạy song song. */
function chayCon(vai, k, d, dang = 'excel') {
  return new Promise((ok) => {
    const p = spawn(process.execPath, [__filename, '--vai', vai, '--luot-dt', String(k), '--thu-muc', d, '--dang', dang], { cwd: GOC, env: { ...process.env, TMPDIR: d }, stdio: ['ignore', 'pipe', 'pipe'] });   // tệp tạm nằm trong thư mục của lượt, xoá cùng lượt
    let out = '';
    p.stdout.on('data', (b) => { out += b; });
    p.stderr.on('data', (b) => { out += b; });
    const han = setTimeout(() => p.kill('SIGKILL'), 240000);
    p.on('close', (ma) => { clearTimeout(han); ok({ ma, out }); });
  });
}

async function cha() {
  ra('DIỄN TẬP KHOIPHUC-1 — máy A bán thật → tệp → máy B trống → khôi phục → so');
  const { LUOT } = require('./gia_lap/kich_ban.js');
  let dat = 0, hong = 0;
  const dem = (s) => { for (const l of s.split('\n')) { if (/^\s*✓/.test(l)) dat++; if (/^\s*✗/.test(l)) hong++; } };
  const tam = [];
  let tongXnt = 0;
  const ket = await Promise.all(LUOT.map(async (luot, i) => {
    const k = i + 1;
    const d = fs.mkdtempSync(path.join(os.tmpdir(), `dien_tap_kp1_${k}_`));
    tam.push(d);
    const a = await chayCon('A', k, d);
    let dong = `\n[lượt ${k}] KB ${luot.join(',')}\n` + a.out.split('\n').filter((l) => /^\s*[✗·]/.test(l)).join('\n');
    let aj = null;
    try { aj = JSON.parse(fs.readFileSync(path.join(d, 'a.json'), 'utf8')); } catch { /* A sập */ }
    if (!aj) return dong + `\n  ✗ A${k} sập (thoát ${a.ma}): ${a.out.trim().split('\n').slice(-2).join(' · ').slice(0, 300)}`;
    const t = aj.tom;
    const coDu = t.don > 0 && t.so_vi > 0 && t.diem > 0 && (k !== 1 || (t.lam_tron >= 2 && t.lam_lai >= 1 && t.gift >= 2 && t.vi_me >= 1));
    dong += `\n  ${!aj.do.length && aj.xuat === 200 && coDu ? '✓' : '✗'} A${k} sạch sổ (trọng tài độc lập: 0 lệch mọi nhóm) + có dữ liệu tiền (${t.don} đơn · ${t.so_vi} dòng sổ ví · ${t.diem} dòng điểm`
      + ` · ${t.lam_tron} đơn làm tròn · ${t.lam_lai} lượt làm lại · ${t.gift} gift card · ${t.vi_me} đơn trừ ví mẹ) + xuất tệp 200${aj.do.length ? '  — ' + aj.do.slice(0, 3).join(' | ') : ''}`;
    const b = await chayCon('B', k, d);
    tongXnt += Number((/· B\d+ XNT (\d+)/.exec(b.out) || [])[1] || 0);
    const dongB = (x, ten) => { const bd = x.out.split('\n').filter((l) => /^\s*[✓✗]/.test(l)); return bd.length ? bd.join('\n') : `  ✗ B${k} ${ten} sập (thoát ${x.ma}): ${x.out.trim().split('\n').slice(-2).join(' · ').slice(0, 300)}`; };
    return `${dong}\n${dongB(b, 'excel')}\n${dongB(await chayCon('B', k, d, 'nen'), 'nen')}`;   // SAOLUU-NHE-1: máy trống thứ hai, tệp nén
  }));
  for (const s of ket) { ra(s); dem(s); }
  // nghiệm thu 9: 4 lượt GỘP lại phải phủ đủ loại dữ liệu kế hoạch §5 hứa (mỗi lượt khôi phục riêng — một loại rỗng ở mọi lượt = chưa diễn tập loại đó)
  const tong = {};
  for (const d of tam) { try { for (const [x, n] of Object.entries(JSON.parse(fs.readFileSync(path.join(d, 'a.json'), 'utf8')).tom)) tong[x] = (tong[x] || 0) + n; } catch { /* A sập — đã báo */ } }
  const LOAI = { don: 'đơn quầy', so_vi: 'sổ ví', vi: 'ví', vi_me: 'trừ ví mẹ', diem: 'điểm', goi: 'gói', the: 'thẻ hội viên', voucher: 'voucher', gift: 'gift card',
    lam_tron: 'làm tròn', lam_lai: 'làm lại', app: 'đơn App (chèn SQL)', giao: 'chuyến giao (chèn SQL)' };
  const thieu = Object.keys(LOAI).filter((x) => !(tong[x] > 0));
  const phu = `  ${thieu.length ? '✗' : '✓'} 4 lượt gộp phủ đủ loại dữ liệu: ${Object.entries(LOAI).map(([x, t]) => `${t} ${tong[x] || 0}`).join(' · ')}${thieu.length ? '  — thiếu: ' + thieu.map((x) => LOAI[x]).join(', ') : ''}`;
  ra('\n' + phu); dem(phu);
  // KHOIPHUC-1b (chat Q4 a): lời báo sau khôi phục khớp màn Đối soát — kịch bản xác nhận tay chuyển khoản hiện ở nhóm Cần xem (XNT)
  const xnt = `  ${tongXnt >= 1 ? '✓' : '✗'} 4 lượt gộp: khôi phục liệt kê ≥ 1 dòng cần xem XNT như màn Đối soát (có ${tongXnt})`;
  ra(xnt); dem(xnt);
  ra('\n  CHƯA KIỂM đơn sàn (đơn kênh, tiền sàn thu hộ): I6 chưa tính san_tra (KENH-1 Q12) — chủ quán Q2: thêm vào diễn tập lúc ghép sau KENH-1b');
  ra('  CHƯA KIỂM đơn App KH và chuyến giao Ahamove qua route THẬT: giả lập chưa có khách App / Ahamove giả — mỗi loại một dòng chèn SQL (lượt 1), chép + so từng ô');
  for (const d of tam) fs.rmSync(d, { recursive: true, force: true });
  ra(`\n  ${dat} đạt · ${hong} hỏng\n`);
  process.exit(hong || !dat ? 1 : 0);
}

const vai = thamSo('--vai');
if (!vai) cha().catch((e) => { ra('✖ Diễn tập sập: ' + (e && e.stack)); process.exit(2); });
else (vai === 'A' ? conA : conB)(Number(thamSo('--luot-dt')), thamSo('--thu-muc'), thamSo('--dang') || 'excel')
  .then(() => process.exit(0)).catch((e) => { ra(`  ✗ ${vai}${thamSo('--luot-dt')} sập: ${String(e && e.stack).slice(0, 400)}`); process.exit(1); });
