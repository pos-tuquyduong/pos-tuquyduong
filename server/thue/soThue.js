/**
 * THUE-MAU-1 — sổ doanh thu (chốt từng tháng) và số gõ vào eTax của MỘT hộ. Hai hộ khác chủ: không cộng, không bù trừ (chủ quán S4).
 * - Chốt: từ 00:05 ngày 1, sổ các tháng đã qua được ghi vào pos_thue_so. Không hẹn giờ riêng: `chotBu` chạy khi mở màn Thuế và theo nhịp máy chủ; máy ngủ qua
 *   đầu tháng thì chốt bù, theo thứ tự tháng. Chốt rồi không sửa — đơn cũ đổi sau đó đi vào dòng điều chỉnh của tháng đang mở (tinh.chenhSauChot).
 * - Loại hình KHÔNG nằm trong sổ: đổi loại hình chỉ chia lại số eTax của năm chưa nộp; tổng và sổ giữ nguyên. Năm đã nộp trả đúng số đã khai.
 */
const { getNow, addDaysToDateString } = require('../utils/helpers');
const { dsHo, tenHo } = require('../ho/duLieu');
const { kinhHo } = require('../ho/loc');
const { khoanThue, nhomCuaMon } = require('./duLieu');
const T = require('./tinh');

const GIO_CHOT = '00:05:00';
const SO_THANG_XEM = 3;         // màn (tháng đang mở) chỉ so lại ngần này tháng đã chốt cho nhanh; đơn cũ hơn bị đổi thì tới lúc CHỐT (so lại MỌI sổ) mới hiện thành điều chỉnh
const NAM_DAU = 2026;          // năm đầu của mẫu 01/TKN-CNKD + sổ S1a-HKD
const so = Number;
const loi = (status, code, error) => Object.assign(new Error(error), { status, code });

const congThang = (thang, n) => { const [y, m] = thang.split('-').map(Number), t = y * 12 + m - 1 + n; return `${Math.floor(t / 12)}-${String((t % 12) + 1).padStart(2, '0')}`; };
const cuoiThang = (thang) => addDaysToDateString(`${congThang(thang, 1)}-01`, -1);
/** Tháng cuối cùng đã đủ giờ chốt lúc `now`. */
const thangChotDuoc = (now) => congThang(now.slice(0, 7), now.slice(8, 10) === '01' && now.slice(11) < GIO_CHOT ? -2 : -1);

/** Các hộ của quán: [{ id, ten, ma_so_thue, dia_chi, nguoi_dai_dien, loc: id | null }] — quán một hộ: loc null (không lọc, đọc y câu gốc). */
async function cacHo(q) {
  const ds = await dsHo(q);
  return ds.map((h) => ({ id: h.id, ten: tenHo(ds, h.id), ma_so_thue: String(h.ma_so_thue || ''), dia_chi: String(h.dia_chi || ''), nguoi_dai_dien: String(h.nguoi_dai_dien || ''), dang_dung: h.dang_dung, loc: ds.length > 1 ? h.id : null }));
}

/** Doanh thu tính thuế đang tính được từ tháng `tu` tới ngày `den`: hàm thang → { ngay: [[ngày, số đơn, tiền, trong đó sàn, hoàn]], phan, tong }. */
async function docSong(q, ho, tu, den) {
  const theo = new Map(), doc = kinhHo(q.query, ho.loc);
  const o = (thang) => { if (!theo.has(thang)) theo.set(thang, { ngay: new Map(), khoan: [] }); return theo.get(thang); };
  const n = (ngay) => { const m = o(ngay.slice(0, 7)).ngay; if (!m.has(ngay)) m.set(ngay, [ngay, 0, 0, 0, 0]); return m.get(ngay); };
  for (let t = tu; `${t}-01` <= den; t = congThang(t, 1)) {   // từng tháng một: mỗi câu chỉ TRẢ đơn của một tháng (vẫn dò cả bảng vì lọc theo DATE(created_at)), quầy xen vào được giữa các tháng
    const cuoi = cuoiThang(t), kh = await khoanThue(q, doc, ho.loc, { tu: `${t}-01`, den: cuoi < den ? cuoi : den });
    for (const [ngay, sl] of kh.soDon) n(ngay)[1] = sl;
    for (const x of kh) { const d = n(x.ngay); d[2] += x.tien; if (x.san) d[3] += x.tien; if (x.loai === 'hoan') d[4] -= x.tien; o(x.ngay.slice(0, 7)).khoan.push([x.san, x.mon, x.tien]); }
  }
  return (thang) => { const t = theo.get(thang), phan = t ? T.gopPhan([t.khoan, 1]) : []; return { ngay: t ? [...t.ngay.values()].sort((a, b) => (a[0] < b[0] ? -1 : 1)) : [], phan, tong: T.tongPhan(phan) }; };
}

const docDong = (r) => ({ id: so(r.id), ho_id: so(r.ho_id), thang: r.thang, tong: so(r.tong), ma: r.ma, chot_luc: r.chot_luc, noi_dung: JSON.parse(r.noi_dung) });
/** Sổ đã chốt của hộ, từ tháng `tu` (mặc định tất cả), cũ trước. */
const docSo = (q, hoId, tu = '0000-00', den = '9999-12') => docSoTheo(q, 'ho_id = ? AND thang BETWEEN ? AND ? ORDER BY thang', [hoId, tu, den]);
/** Đọc sổ kèm các dòng điều chỉnh. `dk` = điều kiện + thứ tự (hằng của nơi gọi). */
async function docSoTheo(q, dk, thamSo) {
  const ds = (await q.query(`SELECT * FROM pos_thue_so WHERE ${dk}`, thamSo)).map(docDong), theo = new Map(ds.map((s) => [s.id, s.noi_dung.dieu_chinh = []]));
  if (ds.length) for (const d of await q.query(`SELECT * FROM pos_thue_so_dc WHERE so_id BETWEEN ? AND ? ORDER BY so_id, thang`, [Math.min(...theo.keys()), Math.max(...theo.keys())])) theo.get(so(d.so_id))?.push({ thang: d.thang, tien: so(d.tien), phan: JSON.parse(d.phan) });
  return ds;
}
/** Ghi một sổ + các dòng điều chỉnh trong MỘT giao dịch. false = tháng này lượt khác vừa chốt. */
async function ghiSo(csdl, ho, x, now) {
  const { dieu_chinh, ...noi_dung } = x.noi_dung, tx = await csdl.beginTransaction();
  try {
    const r = await tx.run('INSERT INTO pos_thue_so (ho_id, thang, tong, noi_dung, ma, chot_luc) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT(ho_id, thang) DO NOTHING', [ho.id, x.thang, x.tong, JSON.stringify(noi_dung), x.ma, now]);
    if (r.changes === 1) for (const d of dieu_chinh) await tx.run('INSERT INTO pos_thue_so_dc (so_id, thang, tien, phan) VALUES (?, ?, ?, ?)', [so(r.lastInsertRowid), d.thang, d.tien, JSON.stringify(d.phan)]);
    await tx.commit();
    return r.changes === 1;
  } catch (e) { await tx.rollback(); throw e; }
}

/** Dựng một sổ (chưa ghi): ngày của tháng + điều chỉnh các tháng đã chốt trước đó. */
function dungSo(ho, thang, song, daChot) {
  const s = song(thang), dieu_chinh = T.chenhSauChot(daChot, (k) => song(k).phan);
  const noi_dung = { ho: { ten: ho.ten, ma_so_thue: ho.ma_so_thue, dia_chi: ho.dia_chi, nguoi_dai_dien: ho.nguoi_dai_dien }, ngay: s.ngay, phan: s.phan, dieu_chinh };
  const x = { ho: ho.id, thang, tong: s.tong + dieu_chinh.reduce((t, d) => t + d.tien, 0), noi_dung };
  return { ...x, ma: T.maDoiChieu(x) };
}

/** Chốt mọi tháng đã qua mà chưa chốt, của mọi hộ. Chạy lại không đổi gì; hai lượt chồng nhau: UNIQUE(ho_id, thang) giữ sổ ghi trước. → số sổ vừa chốt */
async function chotBu(csdl, now = getNow()) {
  const cuoi = thangChotDuoc(now);
  let dem = 0;
  for (const ho of await cacHo(csdl)) {
    const [da] = await csdl.query('SELECT MAX(thang) AS t FROM pos_thue_so WHERE ho_id = ?', [ho.id]);
    if (da?.t && da.t >= cuoi) continue;
    let dau = da?.t ? congThang(da.t, 1) : null;
    if (!dau) {
      const [d] = await kinhHo(csdl.query, ho.loc)('SELECT MIN(created_at) AS luc FROM pos_orders');
      if (!d?.luc) continue;   // hộ chưa bán đơn nào
      dau = [String(d.luc).slice(0, 7), `${NAM_DAU}-01`].sort()[1];
    }
    if (dau > cuoi) continue;
    const so0 = await docSo(csdl, ho.id), song = await docSong(csdl, ho, so0[0]?.thang || dau, cuoiThang(cuoi));
    for (let t = dau; t <= cuoi; t = congThang(t, 1)) {
      const x = dungSo(ho, t, song, so0);
      if (!(await ghiSo(csdl, ho, x, now))) break;   // lượt khác vừa chốt tháng này → để lượt sau đọc lại từ đầu
      so0.push({ thang: t, noi_dung: x.noi_dung });
      dem++;
    }
  }
  return dem;
}

/** Tháng đang mở (chưa chốt) của hộ: như sổ, chưa có mã. */
async function thangDangMo(q, ho, now) {
  const thang = congThang(thangChotDuoc(now), 1), nay = now.slice(0, 7), so0 = await docSo(q, ho.id, congThang(thang, -SO_THANG_XEM));
  const song = await docSong(q, ho, so0[0]?.thang || thang, now.slice(0, 10)), x = dungSo(ho, thang, song, so0);
  // 5 phút đầu ngày 1: tháng cũ chưa chốt, tháng mới đã có đơn → hai tháng cùng mở (tháng mới chưa có gì để điều chỉnh)
  return [x, ...(nay > thang ? [dungSo(ho, nay, song, [])] : [])];
}

/** Các luật theo năm áp dụng: luật ban đầu + dòng chủ quán đặt (cùng năm thì dòng đặt thắng). */
async function docLuat(q) {
  const ds = (await q.query('SELECT tu_nam, moc, nghe FROM pos_thue_luat ORDER BY tu_nam')).map((l) => ({ tu_nam: so(l.tu_nam), moc: so(l.moc), nghe: JSON.parse(l.nghe), tu_dat: true }));
  return ds.some((l) => l.tu_nam === T.LUAT_GOC.tu_nam) ? ds : [{ ...T.LUAT_GOC, tu_dat: false }, ...ds];
}
/** Loại hình hộ đã cài: { quan, nhom: {}, mon: {} }. */
async function docNghe(q, hoId) {
  const cd = { quan: null, nhom: {}, mon: {} };
  for (const r of await q.query('SELECT loai, khoa, nghe FROM pos_thue_nghe WHERE ho_id = ?', [hoId])) { if (r.loai === 'quan') cd.quan = r.nghe; else cd[r.loai][r.khoa] = r.nghe; }
  return cd;
}
const docNop = async (q, hoId, nam) => (await q.query('SELECT * FROM pos_thue_nop WHERE ho_id = ? AND nam = ? AND huy_luc IS NULL', [hoId, nam]))
  .map((r) => ({ id: so(r.id), tong: so(r.tong), ngay_nop: r.ngay_nop, nguoi: r.nguoi, luc: r.luc, ...JSON.parse(r.noi_dung) }))[0] || null;

function kiemNam(nam, now) {
  const n = /^\d{4}$/.test(String(nam)) ? so(nam) : NaN;
  if (!(n >= NAM_DAU && n <= so(now.slice(0, 4)))) throw loi(400, 'NAM_SAI', 'Năm không hợp lệ hoặc ở tương lai');
  return n;
}

/** Các sổ của năm (đã chốt + đang mở): [{ thang, trang_thai: 'chot' | 'mo', tong, ma, chot_luc, noi_dung }]. */
async function soCuaNam(q, ho, nam, now) {
  const chot = (await docSo(q, ho.id, `${nam}-01`, `${nam}-12`)).map((x) => ({ ...x, trang_thai: 'chot' }));
  const mo = congThang(thangChotDuoc(now), 1).startsWith(`${nam}-`) || now.startsWith(`${nam}-`) ? (await thangDangMo(q, ho, now)).filter((x) => x.thang.startsWith(`${nam}-`)) : [];
  return [...chot, ...mo.filter((x) => !chot.some((c) => c.thang === x.thang)).map((x) => ({ ...x, ma: null, chot_luc: null, trang_thai: 'mo' }))];
}

/** Màn Thuế của năm: các tháng, tổng, số gõ eTax, mốc, đã nộp. Mọi tổng = Σ sổ → màn, sổ và số khai không thể lệch nhau. */
async function namThue(q, ho, namGo, now = getNow()) {
  const nam = kiemNam(namGo ?? now.slice(0, 4), now), ds = await soCuaNam(q, ho, nam, now), luat = T.luatCua(await docLuat(q), nam), nop = await docNop(q, ho.id, nam);
  const phan = T.gopPhan(...ds.flatMap((s) => [[s.noi_dung.phan, 1], ...s.noi_dung.dieu_chinh.map((d) => [d.phan, 1])]));
  const tong = ds.reduce((t, s) => t + s.tong, 0), du = ds.every((s) => s.trang_thai === 'chot') && (!ds.length || ds.at(-1).thang === `${nam}-12`);
  const etax = nop ? nop.etax : T.bangEtax(phan.map(([san, mon, tien]) => ({ san, mon, tien })), await nhomCuaMon(q), await docNghe(q, ho.id), luat).map((d) => ({ ...d, ...ten(luat, d.nghe) }));
  return { nam, ho: { id: ho.id, ten: ho.ten, ma_so_thue: ho.ma_so_thue, da_tat: !ho.dang_dung }, thang: ds.map(({ thang, trang_thai, tong: t, ma, chot_luc }) => ({ thang, trang_thai, tong: t, ma, chot_luc })),
    tong: nop ? nop.tong : tong, tong_so: tong, etax, moc: luat.moc, phan_tram: Math.floor((Math.max(0, tong) * 1000) / luat.moc) / 10, vuot: tong > luat.moc, nop_duoc: du && !nop, han_nop: T.hanNop(nam), den: nam === so(now.slice(0, 4)) ? now.slice(0, 10) : `${nam}-12-31`, con_no: await namConNo(q, ho, nam, now),
    nop: nop && { id: nop.id, ngay_nop: nop.ngay_nop, nguoi: nop.nguoi } };
}
/** Năm liền trước của năm nay đã bán mà chưa đánh dấu nộp → màn nhắc ngay cả khi đang xem năm nay; đang xem chính năm đó → null. */
async function namConNo(q, ho, dangXem, now) {
  const nam = so(now.slice(0, 4)) - 1;
  if (nam < NAM_DAU || nam === dangXem || await docNop(q, ho.id, nam)) return null;
  return (await q.query('SELECT 1 AS co FROM pos_thue_so WHERE ho_id = ? AND thang LIKE ? LIMIT 1', [ho.id, `${nam}-%`])).length ? { nam, han_nop: T.hanNop(nam) } : null;
}
const ten = (luat, ma) => { const n = luat.nghe.find((x) => x.ma === ma); return { ten: n.ten, goi: n.goi }; };

/** Một sổ tháng để xem / in / lưu. Tên, MST… giữ như lúc chốt; ô nào lúc chốt còn trống thì lấy ô đang có của hộ. */
async function motSo(q, ho, thang, now = getNow()) {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(String(thang ?? ''))) throw loi(400, 'THANG_SAI', 'Chọn tháng dạng YYYY-MM');
  const nam = kiemNam(thang.slice(0, 4), now), [chot] = await docSo(q, ho.id, thang, thang);   // tháng đã chốt: trả thẳng dòng sổ, không đọc lại đơn nào
  const s = chot ? { ...chot, trang_thai: 'chot' } : (await soCuaNam(q, ho, nam, now)).find((x) => x.thang === thang);
  if (!s) throw loi(404, 'CHUA_CO_SO', 'Tháng này chưa có sổ');
  return raTo(s, ho);
}
/** Dòng sổ → dữ liệu của tờ. */
function raTo(s, ho) {
  return { thang: s.thang, trang_thai: s.trang_thai, ma: s.ma, chot_luc: s.chot_luc, tong: s.tong, ho: Object.fromEntries(Object.entries(s.noi_dung.ho).map(([c, v]) => [c, v || ho[c]])), ngay: s.noi_dung.ngay,
    dieu_chinh: s.noi_dung.dieu_chinh.filter((d) => d.tien !== 0).map((d) => ({ thang: d.thang, tien: d.tien })) };
}

/** Các sổ đã chốt có id > `sau`, mọi hộ, cũ trước, tối đa `n` — cho việc gửi Drive. → { ds: [{ id, ho_id, …tờ }], con_nua } */
async function soChotSau(q, sau, n) {
  const ho = new Map((await cacHo(q)).map((h) => [h.id, h])), r = await docSoTheo(q, 'id > ? ORDER BY id LIMIT ?', [sau, n + 1]);
  return { ds: r.slice(0, n).map((x) => ({ id: x.id, ho_id: x.ho_id, ...raTo({ ...x, trang_thai: 'chot' }, ho.get(x.ho_id) || {}) })), con_nua: r.length > n };
}

/** Kiểm việc đánh dấu nộp (cửa gọi trước khi hỏi PIN, giao dịch ghi kiểm lại): `tong` = số chủ quán đọc trên eTax, phải bằng tổng máy tính lúc này. → namThue */
async function kiemNop(q, ho, { nam, tong, ngay_nop }, now = getNow()) {
  const x = await namThue(q, ho, nam, now);
  if (x.nop) throw loi(409, 'DA_DANH_DAU_NOP', 'Năm này đã đánh dấu nộp rồi');
  if (!x.nop_duoc) throw loi(409, 'CHUA_NOP_DUOC', `Năm ${x.nam} chưa chốt đủ sổ nên chưa nộp được`);
  if (!Number.isSafeInteger(tong) || tong !== x.tong) throw loi(409, 'TONG_KHONG_KHOP', `Tổng gõ vào không khớp: máy tính ${x.tong.toLocaleString('vi-VN')}đ`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(ngay_nop ?? '')) || ngay_nop > now.slice(0, 10) || ngay_nop <= `${x.nam}-12-31` || addDaysToDateString(ngay_nop, 0) !== ngay_nop) throw loi(400, 'NGAY_NOP_SAI', 'Ngày nộp không đúng');
  return x;
}
/** Đánh dấu đã nộp: giữ nguyên các số đã khai — sau này đổi loại hình, đổi món, số đã khai vẫn vậy. */
async function danhDauNop(tx, ho, b, nguoi, now = getNow()) {
  const x = await kiemNop(tx, ho, b, now);
  await tx.run('INSERT INTO pos_thue_nop (ho_id, nam, tong, noi_dung, ngay_nop, nguoi, luc) VALUES (?, ?, ?, ?, ?, ?, ?)', [ho.id, x.nam, x.tong, JSON.stringify({ etax: x.etax }), b.ngay_nop, nguoi, now]);
}
/** Bỏ đánh dấu (bấm nhầm): giữ dòng cũ làm vết. */
async function boNop(tx, hoId, nam, nguoi, now = getNow()) {
  const r = await tx.run('UPDATE pos_thue_nop SET huy_luc = ?, huy_nguoi = ? WHERE ho_id = ? AND nam = ? AND huy_luc IS NULL', [now, nguoi, hoId, so(nam)]);
  if (r.changes !== 1) throw loi(404, 'CHUA_DANH_DAU_NOP', 'Năm này chưa đánh dấu nộp');
}

/** Kiểm một lần đặt loại hình: loai 'quan' | 'nhom' | 'mon'; nghe null = theo nấc trên. Chỉ nhận mã có trong luật đã cài. → khoá đã chuẩn */
async function kiemNghe(tx, { loai, khoa, nghe }) {
  if (!['quan', 'nhom', 'mon'].includes(loai)) throw loi(400, 'LOAI_SAI', 'Chọn quán, nhóm món hoặc món');
  const k = loai === 'quan' ? '' : String(khoa ?? '').trim();
  if (loai === 'nhom' && (!k || !(await tx.query('SELECT 1 AS co FROM pos_products WHERE category = ? LIMIT 1', [k])).length)) throw loi(404, 'NHOM_KHONG_CO', 'Không thấy nhóm món này');
  if (loai === 'mon' && (!/^\d+$/.test(k) || !(await tx.query('SELECT 1 AS co FROM pos_products WHERE id = ?', [so(k)])).length)) throw loi(404, 'MON_KHONG_CO', 'Không thấy món này');
  if (!(nghe === null && loai !== 'quan') && !(await docLuat(tx)).some((l) => l.nghe.some((n) => n.ma === nghe))) throw loi(400, 'LOAI_HINH_SAI', 'Loại hình này không có trong luật thuế đã cài');
  return loai === 'mon' ? String(so(k)) : k;
}
async function datNghe(tx, hoId, b, nguoi, now = getNow()) {
  const k = await kiemNghe(tx, b), { loai, nghe } = b;
  if (nghe === null) return void await tx.run('DELETE FROM pos_thue_nghe WHERE ho_id = ? AND loai = ? AND khoa = ?', [hoId, loai, k]);
  await tx.run(`INSERT INTO pos_thue_nghe (ho_id, loai, khoa, nghe, nguoi, luc) VALUES (?, ?, ?, ?, ?, ?)
    ON CONFLICT(ho_id, loai, khoa) DO UPDATE SET nghe = excluded.nghe, nguoi = excluded.nguoi, luc = excluded.luc`, [hoId, loai, k, nghe, nguoi, now]);
}

const pv = (v) => Number.isSafeInteger(v) && v >= 0 && v <= 10000;
async function chanNamDaNop(tx, tuNam) {
  const [x] = await tx.query('SELECT MAX(nam) AS nam FROM pos_thue_nop WHERE huy_luc IS NULL', []);
  if (x?.nam != null && tuNam <= so(x.nam)) throw loi(409, 'NAM_DA_NOP', `Năm ${x.nam} đã nộp thuế rồi, chỉ đổi được luật từ năm ${so(x.nam) + 1}`);
}
/** Kiểm luật áp dụng từ năm `tu_nam` (hai hộ dùng chung — luật nhà nước). Loại hình mới (không có ma) được cấp mã m1, m2… không trùng mã nào trong các luật hay đang gán cho món (luật cũ đã bỏ mà món còn gán thì món không tự nhảy sang loại mới). → loại hình đã chuẩn */
async function kiemLuat(tx, { tu_nam, moc, nghe }, now = getNow()) {
  if (!Number.isSafeInteger(tu_nam) || tu_nam < NAM_DAU || tu_nam > so(now.slice(0, 4)) + 5) throw loi(400, 'NAM_SAI', `Năm áp dụng phải từ ${NAM_DAU}`);
  if (!Number.isSafeInteger(moc) || moc < 1) throw loi(400, 'MOC_SAI', 'Mốc doanh thu là số đồng lớn hơn 0');
  if (!Array.isArray(nghe) || !nghe.length || nghe.length > 20) throw loi(400, 'LOAI_HINH_TRONG', 'Cần ít nhất một loại hình');
  await chanNamDaNop(tx, tu_nam);
  const cu = (await docLuat(tx)).flatMap((l) => l.nghe.map((n) => n.ma)), dangGan = (await tx.query('SELECT DISTINCT nghe FROM pos_thue_nghe')).map((r) => r.nghe);
  let m = Math.max(0, ...[...cu, ...dangGan].map((x) => so(/^m(\d+)$/.exec(x)?.[1] || 0)));
  const ds = nghe.map((n) => {
    const goi = String(n?.goi ?? '').trim().slice(0, 80), tenNhaNuoc = String(n?.ten ?? '').trim().slice(0, 200) || goi;
    if (!goi || !pv(n.gtgt) || !pv(n.tncn)) throw loi(400, 'LOAI_HINH_SAI', 'Mỗi loại hình cần tên và hai tỷ lệ từ 0 đến 100 %');
    if (n.ma != null && !cu.includes(n.ma)) throw loi(400, 'LOAI_HINH_SAI', 'Mã loại hình không có');
    return { ma: n.ma ?? `m${++m}`, ten: tenNhaNuoc, goi, gtgt: n.gtgt, tncn: n.tncn };
  });
  if (new Set(ds.map((n) => n.ma)).size !== ds.length) throw loi(400, 'LOAI_HINH_SAI', 'Một loại hình ghi hai lần');
  return ds;
}
/** Thêm / sửa luật từ một năm. */
async function datLuat(tx, b, nguoi, now = getNow()) {
  const ds = await kiemLuat(tx, b, now);
  await tx.run(`INSERT INTO pos_thue_luat (tu_nam, moc, nghe, nguoi, luc) VALUES (?, ?, ?, ?, ?)
    ON CONFLICT(tu_nam) DO UPDATE SET moc = excluded.moc, nghe = excluded.nghe, nguoi = excluded.nguoi, luc = excluded.luc`, [b.tu_nam, b.moc, JSON.stringify(ds), nguoi, now]);
}
/** Bỏ dòng luật chủ quán đặt từ một năm → năm đó theo luật trước nó (năm đầu: về luật ban đầu). */
async function boLuat(tx, tuNam) {
  await chanNamDaNop(tx, so(tuNam));
  if ((await tx.run('DELETE FROM pos_thue_luat WHERE tu_nam = ?', [so(tuNam)])).changes !== 1) throw loi(404, 'LUAT_KHONG_CO', 'Không có luật áp dụng từ năm này');
}

module.exports = { cacHo, chotBu, namThue, motSo, kiemNop, danhDauNop, boNop, kiemNghe, datNghe, kiemLuat, docNghe, datLuat, boLuat, docLuat, soChotSau, congThang, thangChotDuoc };
