/**
 * BAOCAO-KM-1 — "Khuyến mãi có hiệu quả không?" (chủ quán D7, D8 = A, 02.01.2027). Chỉ SELECT.
 * Hai loại:
 *  - Theo ngày (Giờ vàng từng lần chạy · đợt giảm giá): N ngày đầu so N ngày liền trước, N = bội số của 7 (đủ các thứ trong tuần), tối đa 28.
 *  - Theo lượt (chương trình · mẫu voucher): đã tặng bao nhiêu, khách trả bao nhiêu, mấy khách mới, trong SO_NGAY_LUOT ngày qua.
 * Tiền = tiền món khách trả sau MỌI giảm giá, trừ hoàn, gói tính khi khách lấy — đúng khoản của sổ thuế (thue/duLieu.khoanThue, phần có món); tiền bán gói, thẻ, phí giao không vào.
 * Ly = ly của tab Món & người bán (duLieu.DK_LY). Lịch Giờ vàng dựng lại từ Nhật ký Cài đặt (các khoá flash_*), không bảng mới.
 */
const { getNow, addDaysToDateString: congNgay } = require('../utils/helpers');
const { sqlTinhDoanhThu } = require('../hoan/tinh');
const { khoanThue } = require('../thue/duLieu');
const { DK_LY } = require('./duLieu');

const SO_NGAY_TOI_DA = 28, TUAN = 7;
const TI_LE_NGAY_BAN = 0.7;      // mỗi bên phải có bán ít nhất 7 phần 10 số ngày
const CHENH_DANG_KE = 0.03;      // tiền mỗi ngày đổi dưới 3%: coi như không đổi
const SO_NGAY_LUOT = 90;
const SO_DOT_TOI_DA = 6;         // mỗi loại liệt kê ngần này lần gần nhất
const NGAY_TRON = 0.8, NGAY_CHAM = 0.2;   // một ngày: Giờ vàng mở từ 8 phần 10 khung trở lên = ngày trọn; dưới 2 phần 10 (bấm thử vài phút) = coi như ngày bán giá thường
const TI_LE_NGAY_GIAM = 0.5;      // kỳ có khuyến mãi: ít nhất nửa số ngày bán phải có khách mua giá giảm
const LY_DANG_KE = 0.5, TI_LE_LY = 0.05;   // phần khuyến mãi "đông hơn": thêm ít nhất nửa ly một ngày VÀ 5% so với trước — ít hơn là xê dịch thường ngày
const KHOA_GV = ['flash_enabled', 'flash_start', 'flash_end'];
const DT_O = sqlTinhDoanhThu('o');
const GIO_DUNG = /^([01]\d|2[0-3]):[0-5]\d$/;
const soNgay = (tu, den) => Math.round((Date.parse(den) - Date.parse(tu)) / 86400000) + 1;
const n = (v) => Number(v) || 0;

// ─── Phép thuần ───
const phut = (luc) => Date.parse(`${luc.slice(0, 16)}:00Z`) / 60000;
/** Nhật ký các khoá flash_* (cũ trước) + giá trị đang dùng → các đoạn Giờ vàng mở liền một khung [{ tu_luc, den_luc | null = đang mở, start, end }], cũ trước. Đoạn không rõ lúc bật (nhật ký không còn): bật từ ngày `dau`; `dau` null → bỏ. */
function doanGioVang(nhatKy, hienTai, dau = null) {
  const st = { ...hienTai }, ra = [];
  let den = null;
  for (let i = nhatKy.length - 1; i >= -1; i--) {
    const d = nhatKy[i], tu = d ? d.luc : dau && `${dau}T00:00:00`, { flash_start: start, flash_end: end } = st;
    if ((i < 0 || d.luc !== den) && tu && st.flash_enabled === 'true' && GIO_DUNG.test(start) && GIO_DUNG.test(end) && start !== end) ra.unshift({ tu_luc: tu, den_luc: den, start, end });
    if (d) { den = d.luc; st[d.khoa] = d.cu; }
  }
  return ra;
}
/** Các đoạn → các LẦN CHẠY, mới trước. Tính theo từng ngày: Giờ vàng mở bao nhiêu phần của khung (khung qua đêm = ngày mở khung). Một lần = các ngày liền nhau có mở CÙNG khung → bấm nhầm rồi sửa lại,
 *  tối tắt sáng bật, mỗi ngày hai khung luân phiên đều không cắt lần chạy.
 *  → [{ start, end, tu, den (ngày đầu / cuối có mở đáng kể), tron_tu, tron_den (ngày trọn đầu / cuối, tới hết hôm qua; chưa có → null), dang_chay, ngay: Set ngày có mở }] */
function lanGioVang(doan, homNay) {
  const mai = congNgay(homNay, 1), homQua = congNgay(homNay, -1), theo = new Map();
  for (const x of doan) {
    const k = `${x.start}-${x.end}`, m = theo.get(k) || new Map(), a = phut(x.tu_luc), b = x.den_luc ? phut(x.den_luc) : Infinity, cuoi = x.den_luc && x.den_luc.slice(0, 10) < mai ? x.den_luc.slice(0, 10) : mai;
    for (let d = congNgay(x.tu_luc.slice(0, 10), -1); d <= cuoi; d = congNgay(d, 1)) {
      const mo = phut(`${d}T${x.start}`), dong = phut(`${x.start < x.end ? d : congNgay(d, 1)}T${x.end}`), chung = Math.min(b, dong) - Math.max(a, mo);
      if (chung > 0) m.set(d, (m.get(d) || 0) + chung / (dong - mo));
    }
    theo.set(k, m);
  }
  const ra = [];
  for (const [k, m] of theo) {
    const [start, end] = k.split('-'), nhom = [];
    for (const d of [...m.keys()].sort()) { const g = nhom[nhom.length - 1]; if (g && congNgay(g[g.length - 1], 1) === d) g.push(d); else nhom.push([d]); }
    for (const g of nhom) {
      const cham = g.filter((d) => m.get(d) >= NGAY_CHAM), tron = g.filter((d) => m.get(d) >= NGAY_TRON && d <= homQua);
      if (cham.length) ra.push({ start, end, tu: cham[0], den: cham[cham.length - 1], tron_tu: tron[0] || null, tron_den: tron[tron.length - 1] || null, dang_chay: g[g.length - 1] === mai, ngay: new Set(g) });
    }
  }
  return ra.sort((x, y) => (x.den === y.den ? (x.tu < y.tu ? 1 : -1) : x.den < y.den ? 1 : -1));
}

/** Kỳ so: [tu, den] = những ngày trọn có giảm giá, `moc` = ngày đầu có giảm (kỳ "trước" dừng ở hôm trước đó), `sach` = số ngày bán giá thường liền trước `moc` → { so_ngay, n, truoc: {tu, den}, sau: {tu, den} }; chưa đủ một tuần → n = 0. */
function kySo(tu, den, moc = tu, sach = Infinity) {
  const so_ngay = tu && den && tu <= den ? soNgay(tu, den) : 0, k = Math.floor(Math.min(SO_NGAY_TOI_DA, so_ngay, Math.max(0, sach)) / TUAN) * TUAN;
  return { so_ngay, n: k, ...(k ? { truoc: { tu: congNgay(moc, -k), den: congNgay(moc, -1) }, sau: { tu, den: congNgay(tu, k - 1) } } : {}) };
}

/** Hai khung giờ có giờ chung không ([đầu, cuối); khung qua đêm = hai khúc). */
function chungGio(a, b) {
  const khuc = ([x, y]) => (x < y ? [[x, y]] : [[x, '24:00'], ['00:00', y]]);
  return khuc(a).some(([x, y]) => khuc(b).some(([u, v]) => x < v && u < y));
}

/** Hai bên { ngay_ban, ly (phần khuyến mãi), ly_ngay (cả ngày), tien } (tổng kỳ), sau.giam = tiền đã giảm trong kỳ → số trung bình MỖI NGÀY CÓ BÁN + kết luận. "Đông hơn" = thêm đáng kể (LY_DANG_KE và TI_LE_LY).
 *  Dời = đông hơn mà phần ngoài (giờ khác / món khác) mất từ nửa tới gấp đôi số ly thêm; mất hơn gấp đôi thì không phải chỉ do dời.
 *  tot  dong_hon: thu thêm, phần khuyến mãi đông hơn và góp ít nhất nửa số ly tăng
 *  xau  khong_dong: thu ít đi, không đông hơn · doi_gio: dời, mà không thu thêm · giam_nhieu: bán thêm thật, không bù được phần giảm
 *  ngang  khong_doi, dong_khong_loi: tiền gần như cũ · khong_nho: thu thêm mà không đông hơn · khac_nhieu: thu thêm, ly tăng chủ yếu ở phần ngoài · viec_khac: đông hơn mà thu ít đi, phần giảm giá không giải thích nổi
 *  cho  chưa đủ số. */
function ketLuan(k, truoc, sau) {
  if (!k.n) return { ket_luan: 'cho', ly_do: 'moi_chay' };
  const tron = (x) => Math.round(x * 10) / 10;   // như số trên màn: không nói "bán thêm 0 ly"
  const du = (x) => x.ngay_ban >= k.n * TI_LE_NGAY_BAN;
  if (!du(truoc)) return { ket_luan: 'cho', ly_do: 'truoc_it' };
  if (!du(sau)) return { ket_luan: 'cho', ly_do: 'sau_it' };
  const tb = (x) => ({ ly: x.ly / x.ngay_ban, ly_ngay: x.ly_ngay / x.ngay_ban, tien: x.tien / x.ngay_ban }), a = tb(truoc), b = tb(sau);
  if (!(a.tien > 0)) return { ket_luan: 'cho', ly_do: 'truoc_it' };
  const doi = Math.round(((b.tien - a.tien) / a.tien) * 1e6) / 1e6, them = tron(tron(b.ly) - tron(a.ly)), ngoai = tron((b.ly_ngay - b.ly) - (a.ly_ngay - a.ly));
  const dong = them >= LY_DANG_KE && them + 1e-9 >= a.ly * TI_LE_LY, mat = -ngoai, doiCho = dong && mat >= them / 2 && mat <= them * 2, doGiam = 2 * (n(sau.giam) / sau.ngay_ban) + 1e-6 >= a.tien - b.tien;
  const kq = doi >= CHENH_DANG_KE ? (!dong ? ['ngang', 'khong_nho'] : ngoai > them ? ['ngang', 'khac_nhieu'] : ['tot', 'dong_hon'])
    : doi <= -CHENH_DANG_KE ? (!dong ? ['xau', 'khong_dong'] : mat > them * 2 || !doGiam ? ['ngang', 'viec_khac'] : ['xau', doiCho ? 'doi_gio' : 'giam_nhieu'])
      : doiCho ? ['xau', 'doi_gio'] : ['ngang', dong ? 'dong_khong_loi' : 'khong_doi'];
  const cap = (t, lam) => [lam(a[t]), lam(b[t])];
  return { ket_luan: kq[0], ly_do: kq[1], ly: cap('ly', tron), ly_ngay: cap('ly_ngay', tron), tien_ngay: cap('tien', Math.round) };
}

// ─── Đọc ───
/** Phần chung mọi hộ: các lần Giờ vàng + các đợt giảm giá, mới trước, mỗi loại tối đa SO_DOT_TOI_DA. `chan` = ngày cuối của lần / đợt KHÁC cùng giờ / cùng món bắt đầu trước đó (kể cả lần không liệt kê, null = không có):
 *  kỳ "trước" không lấn tới ngày đó. */
async function docChung(csdl, homNay = getNow().slice(0, 10)) {
  const o = KHOA_GV.map(() => '?').join(', ');
  const [cd, nk, dots, mon, cuoiBan] = await Promise.all([
    csdl.query(`SELECT key, value FROM pos_settings WHERE key IN (${o})`, KHOA_GV),
    csdl.query(`SELECT luc, khoa, cu FROM pos_nhat_ky_cai_dat WHERE cua = 'cai_dat' AND khoa IN (${o}) ORDER BY luc, id`, KHOA_GV),
    csdl.query('SELECT id, ten, tu_ngay, den_ngay, bat FROM pos_dot_giam WHERE he_so_diem IS NULL AND tu_ngay < ? ORDER BY tu_ngay DESC, id DESC', [homNay]),
    csdl.query('SELECT dot_id, product_id FROM pos_dot_giam_mon'),
    csdl.query(`SELECT i.dot_id AS id, MAX(DATE(o.created_at)) AS cuoi FROM pos_order_items i JOIN pos_orders o ON o.id = i.order_id WHERE i.dot_id IN (SELECT id FROM pos_dot_giam WHERE COALESCE(bat, 0) = 0) AND ${DT_O} GROUP BY 1`),
  ]);
  const homQua = congNgay(homNay, -1), hienTai = Object.fromEntries(KHOA_GV.map((k) => [k, cd.find((c) => c.key === k)?.value ?? null]));
  let doan = doanGioVang(nk, hienTai);
  if (doanGioVang(nk, hienTai, homNay).length > doan.length) {   // đoạn đầu không rõ lúc bật → ngày đầu có bán giá Giờ vàng (cả quán: ngày bật là của quán)
    const [{ dau }] = await csdl.query(`SELECT MIN(DATE(o.created_at)) AS dau FROM pos_orders o WHERE o.flash_discount > 0 AND ${DT_O} AND (? IS NULL OR o.created_at < ?)`, [nk[0]?.luc ?? null, nk[0]?.luc ?? null]);
    doan = doanGioVang(nk, hienTai, dau || (nk.length ? null : homNay));
  }
  const cuaKhung = (luc) => doan.reduce((c, x) => (x.tu_luc <= luc ? x : c), null);   // lần mở gần nhất tính tới lúc đó
  const cacLan = lanGioVang(doan, homNay), gv = cacLan.map((x) => ({ ma: `gv:${x.tu}:${x.start}-${x.end}`, loai: 'gio_vang', ten: 'Giờ vàng', gio: [x.start, x.end], dang_chay: x.dang_chay, tu: x.tu, den: x.dang_chay ? (x.tu <= homQua ? homQua : null) : x.den,
    tron_tu: x.tron_tu, tron_den: x.tron_den, ngay_chung: [...x.ngay].filter((d) => cacLan.some((y) => y !== x && y.ngay.has(d))), cuaMinh: (luc) => { const c = cuaKhung(luc); return !!c && c.start === x.start && c.end === x.end; } }));
  const cuoi = new Map(cuoiBan.map((c) => [n(c.id), c.cuoi])), dot = [];
  for (const d of dots) {
    let den = d.den_ngay < homNay ? d.den_ngay : homQua;
    if (!n(d.bat)) { const c = cuoi.get(n(d.id)); if (!c) continue; if (c < den) den = c; }   // tắt giữa chừng: tới ngày cuối còn bán giá đợt; tắt khi chưa bán: bỏ
    dot.push({ ma: `dot:${d.id}`, loai: 'dot_giam', id: n(d.id), ten: d.ten, mon: mon.filter((m) => n(m.dot_id) === n(d.id)).map((m) => n(m.product_id)), dang_chay: !!n(d.bat) && d.den_ngay >= homNay, tu: d.tu_ngay, den, tron_tu: d.tu_ngay, tron_den: den });
  }
  const gan = (ds, cung) => ds.map((x) => ({ ...x, chan: ds.reduce((c, y) => (y !== x && y.tu < x.tu && cung(x, y) && y.den && (!c || y.den > c) ? y.den : c), null) })).filter((x) => x.tron_tu || x.dang_chay).slice(0, SO_DOT_TOI_DA);
  return { homNay, ds: [...gan(gv, (x, y) => chungGio(x.gio, y.gio)), ...gan(dot, (x, y) => x.mon.some((m) => y.mon.includes(m)))] };
}

/** Danh sách khuyến mãi đem ra xem được, mới trước. `doc` = hàm đọc đã lọc theo hộ; `chung` = docChung đã đọc sẵn (nhiều hộ: đọc một lần). */
async function danhSach(doc, csdl, chung = docChung(csdl)) {
  const { homNay, ds } = await chung, tuLuot = congNgay(homNay, -SO_NGAY_LUOT + 1), khoang = [tuLuot, homNay, SO_DOT_TOI_DA];
  const [ct, vc] = await Promise.all([
    doc(`SELECT d.chuong_trinh_id AS id, MAX(d.ten_ct) AS ten, MAX(d.luc) AS moi FROM pos_don_ct d JOIN pos_orders o ON o.id = d.order_id WHERE ${DT_O} AND DATE(o.created_at) BETWEEN ? AND ? GROUP BY 1 ORDER BY moi DESC LIMIT ?`, khoang),
    doc(`SELECT g.mau_id AS id, MAX(m.ten) AS ten, MAX(g.used_at) AS moi FROM pos_voucher_grants g JOIN pos_orders o ON o.id = g.used_order_id JOIN pos_mau_voucher m ON m.id = g.mau_id
      WHERE g.status = 'used' AND ${DT_O} AND DATE(o.created_at) BETWEEN ? AND ? GROUP BY 1 ORDER BY moi DESC LIMIT ?`, khoang),
  ]);
  return [...ds, ...ct.map((c) => ({ ma: `ct:${c.id}`, loai: 'chuong_trinh', id: n(c.id), ten: c.ten, tu: tuLuot, den: homNay })),
    ...vc.map((v) => ({ ma: `vc:${v.id}`, loai: 'voucher', id: n(v.id), ten: v.ten, tu: tuLuot, den: homNay }))];
}

/** Ly theo ngày của [tu, den]: cả ngày và phần khuyến mãi (Giờ vàng: trong giờ; đợt: các món của đợt). */
async function lyTheoNgay(doc, km, tu, den) {
  const gio = "substr(o.created_at, 12, 5)", phan = km.loai === 'gio_vang' ? (km.gio[0] < km.gio[1] ? `(${gio} >= ? AND ${gio} < ?)` : `(${gio} >= ? OR ${gio} < ?)`) : `oi.product_id IN (${km.mon.map(() => '?').join(', ') || 'NULL'})`;
  return doc(`SELECT DATE(o.created_at) AS ngay, SUM(oi.quantity) AS ly_ngay, SUM(CASE WHEN ${phan} THEN oi.quantity ELSE 0 END) AS ly
    FROM pos_order_items oi JOIN pos_orders o ON o.id = oi.order_id WHERE ${DK_LY} AND DATE(o.created_at) BETWEEN ? AND ? GROUP BY 1`, [...(km.loai === 'gio_vang' ? km.gio : km.mon), tu, den]);
}
/** Σ tiền món theo ngày → Map. */
async function tienTheoNgay(doc, csdl, ho, tu, den) {
  const ra = new Map();
  for (const x of await khoanThue(csdl, doc, ho, { tu, den })) if (x.mon > 0) ra.set(x.ngay, (ra.get(x.ngay) || 0) + x.tien);
  return ra;
}

/** Tiền đã giảm theo ngày của cả lần chạy (kể cả hôm nay) → Map(ngày → tiền > 0). Ngày có hai khung Giờ vàng: xếp từng đơn theo khung mở gần nhất trước lúc bán, không đếm hai lần. */
async function giamTheoNgay(km, { doc }) {
  const den = km.dang_chay ? getNow().slice(0, 10) : km.den, ra = new Map();
  if (km.loai === 'gio_vang') {
    for (const g of await doc(`SELECT DATE(o.created_at) AS ngay, SUM(o.flash_discount) AS n FROM pos_orders o WHERE ${DT_O} AND DATE(o.created_at) BETWEEN ? AND ? GROUP BY 1`, [km.tu, den])) ra.set(g.ngay, n(g.n));
    const chung = km.ngay_chung.filter((d) => ra.get(d) > 0);
    if (chung.length) {
      for (const d of chung) ra.set(d, 0);
      for (const g of await doc(`SELECT o.created_at AS luc, o.flash_discount AS n FROM pos_orders o WHERE ${DT_O} AND o.flash_discount > 0 AND DATE(o.created_at) IN (${chung.map(() => '?').join(', ')})`, chung)) if (km.cuaMinh(g.luc)) ra.set(g.luc.slice(0, 10), ra.get(g.luc.slice(0, 10)) + n(g.n));
    }
  } else {
    for (const g of await doc(`SELECT DATE(o.created_at) AS ngay, SUM((oi.unit_price - oi.dot_unit_price) * oi.quantity) AS n FROM pos_order_items oi JOIN pos_orders o ON o.id = oi.order_id WHERE ${DT_O} AND oi.dot_id = ? AND oi.dot_unit_price IS NOT NULL AND DATE(o.created_at) BETWEEN ? AND ? GROUP BY 1`, [km.id, km.tu, den])) ra.set(g.ngay, n(g.n));
  }
  return new Map([...ra].filter(([, v]) => v > 0).sort((x, y) => (x[0] < y[0] ? -1 : 1)));
}

/** Một khuyến mãi theo ngày → kết quả. Ngày đầu đem so = ngày TRỌN đầu tiên thật sự có khách mua giá giảm (bật mà chưa chọn món thì chưa phải khuyến mãi). `ho` = id hộ | null (quán một hộ). */
async function xemTheoNgay(km, { doc, csdl, ho }) {
  const giam = await giamTheoNgay(km, { doc }), dau = [...giam.keys()][0] || null, moc = dau || km.tu;
  const k = kySo(km.tron_tu && dau > km.tron_tu ? dau : km.tron_tu, km.tron_den, moc, km.chan ? soNgay(km.chan, moc) - 2 : Infinity);
  const ben = (kh, ly, tien) => { const trong = ly.filter((x) => x.ngay >= kh.tu && x.ngay <= kh.den && n(x.ly_ngay) > 0);
    return { ngay_ban: trong.length, ly: trong.reduce((t, x) => t + n(x.ly), 0), ly_ngay: trong.reduce((t, x) => t + n(x.ly_ngay), 0), tien: [...tien].reduce((t, [d, v]) => t + (d >= kh.tu && d <= kh.den ? v : 0), 0) }; };
  let kl = null;
  if (!k.n && k.so_ngay >= TUAN) kl = { ket_luan: 'cho', ly_do: dau ? 'truoc_da_giam' : 'chua_giam' };   // đủ ngày chạy mà trước đó chưa trọn tuần giá thường
  else if (k.n ? !dau : !k.so_ngay && km.tron_tu && soNgay(km.tron_tu, km.tron_den) >= TUAN) kl = { ket_luan: 'cho', ly_do: 'chua_giam' };   // mở cả tuần mà chưa ngày trọn nào có khách mua giá giảm
  else if (k.n) {
    const [ly, tien] = await Promise.all([lyTheoNgay(doc, km, k.truoc.tu, k.sau.den), tienTheoNgay(doc, csdl, ho, k.truoc.tu, k.sau.den)]), sau = ben(k.sau, ly, tien), co = [...giam].filter(([d]) => d >= k.sau.tu && d <= k.sau.den);
    kl = ketLuan(k, ben(k.truoc, ly, tien), { ...sau, giam: co.reduce((t, [, v]) => t + v, 0) });
    if (kl.ly && co.length < sau.ngay_ban * TI_LE_NGAY_GIAM) kl = { ket_luan: 'cho', ly_do: 'chua_giam' };
  }
  return { kieu: 'ngay', so_ngay: k.so_ngay, so_ngay_so: k.n, truoc: k.truoc || null, sau: k.sau || null, da_giam: Math.round([...giam.values()].reduce((t, v) => t + v, 0)), ...(kl || ketLuan(k)) };
}

/** Chương trình / mẫu voucher → số lượt. Khách trả = tiền món (không phí giao) trừ tiền đã hoàn, phần hoàn chia theo tỉ lệ món / phí giao như sổ thuế (thue/tinh.phanHoan); đơn đã hoàn hết: không đếm. Khách mới = số điện thoại chưa có đơn nào còn tính TRƯỚC đơn đó (cả quán). */
async function xemTheoLuot(km, { doc }) {
  const nguon = km.loai === 'chuong_trinh'
    ? `SELECT d.order_id AS don, d.sdt AS sdt, COALESCE(x.giam_ct, 0) AS tang FROM pos_don_ct d JOIN pos_orders x ON x.id = d.order_id WHERE d.chuong_trinh_id = ?`
    : "SELECT g.used_order_id AS don, g.customer_phone AS sdt, COALESCE(g.so_tien_giam, 0) AS tang FROM pos_voucher_grants g WHERE g.status = 'used' AND g.mau_id = ?";
  const [r] = await doc(`SELECT COUNT(*) AS don, SUM(y.tang) AS tang, SUM(CASE WHEN y.hoan > 0 THEN y.mon - ROUND(y.hoan * 1.0 * y.mon / y.total) ELSE y.mon END) AS tra,
      COUNT(DISTINCT CASE WHEN COALESCE(y.sdt, '') <> '' AND NOT EXISTS (SELECT 1 FROM main.pos_orders c WHERE c.customer_phone = y.sdt AND c.status <> 'cancelled' AND c.created_at < y.luc) THEN y.sdt END) AS moi
    FROM (SELECT t.sdt, t.tang, o.created_at AS luc, o.total, o.total - COALESCE(o.shipping_fee, 0) AS mon, COALESCE((SELECT SUM(h.so_tien) FROM pos_hoan_tien h WHERE h.order_id = o.id), 0) AS hoan
      FROM (SELECT don, MAX(sdt) AS sdt, SUM(tang) AS tang FROM (${nguon}) GROUP BY don) t JOIN pos_orders o ON o.id = t.don WHERE ${DT_O} AND DATE(o.created_at) BETWEEN ? AND ?) y
    WHERE y.hoan = 0 OR y.hoan < y.total`, [km.id, km.tu, km.den]);
  return { kieu: 'luot', so_don: n(r?.don), da_giam: Math.round(n(r?.tang)), khach_tra: Math.round(n(r?.tra)), khach_moi: n(r?.moi) };
}
const xem = (km, ng) => (km.loai === 'gio_vang' || km.loai === 'dot_giam' ? xemTheoNgay : xemTheoLuot)(km, ng);

/** Khuyến mãi KHÁC chạy chung thời gian đang so → tên (để màn nhắc: số so có thể lẫn). */
const chayChung = (km, kq, ds) => (kq.truoc ? [...new Set(ds.filter((x) => x.ma !== km.ma && (x.loai === 'gio_vang' || x.loai === 'dot_giam') && x.tu <= kq.sau.den && (x.dang_chay || x.den >= kq.truoc.tu))
  .map((x) => (x.loai === 'gio_vang' ? `Giờ vàng ${x.gio.join(' – ')}` : x.ten)))] : []);

/** Cửa màn: danh sách + kết quả của `ma` (không gửi / không còn → cái đầu). */
async function manKhuyenMai(doc, csdl, ho, ma) {
  const ds = await danhSach(doc, csdl), km = ds.find((x) => x.ma === ma) || ds[0] || null, kq = km && await xem(km, { doc, csdl, ho });
  const gon = ({ mon, id, tron_tu, tron_den, chan, ngay_chung, cuaMinh, ...x }) => x;   // eslint-disable-line no-unused-vars
  return { ds: ds.map(gon), chon: km ? { ...gon(km), ...kq, ...(kq.kieu === 'ngay' ? { chay_chung: chayChung(km, kq, ds) } : {}) } : null };
}

module.exports = { doanGioVang, lanGioVang, kySo, chungGio, ketLuan, docChung, danhSach, xem, chayChung, manKhuyenMai, SO_NGAY_LUOT, KHOA_GV };
