/**
 * DONVI-1b — két theo hộ: mỗi hộ MỘT KHAY (chủ quán Q4). Chỉ thêm điều kiện lọc hộ vào công thức két đang có (utils/doiSoat.js cauDongTienSo) — không có
 * công thức tiền thứ hai. Tiền của một đơn luôn thuộc hộ của ĐƠN (thu bill cũ, huỷ, hoàn, đền sau khi đổi hộ vẫn vào / ra khay hộ của bill — Q5, Q6).
 *
 * MỐC HAI KHAY (mocHaiKhay) = lần mở két đầu tiên của một hộ ≥ 2. Trước mốc cả quán chung một khay → mọi tiền mặt thuộc khay hộ 1; chưa có mốc → Đối
 * soát dùng soKet cũ y nguyên.
 *
 * CA KHAY: khay có thể rút ra rồi mở lại trong ngày (sáng hộ 1 · trưa hộ 2 · chiều hộ 1) nên "ngày" của một khay chia ca ở mỗi lần đổi SANG hộ đó. Một lần
 * đếm thuộc ca chứa lúc đếm; đếm lại trong cùng ca → dòng mới nhất là số dùng (sổ chỉ thêm). Đếm khi khay ĐANG RÚT (hộ khác đang bán) thì chốt đúng lúc
 * đếm LẦN ĐẦU — bill cũ thu thêm sau đó nằm ở ca sau, không thành lệch oan; đếm lại ca đó = sửa số của đúng lúc ấy. Đếm khi hộ đang bán chốt tới hết
 * ca, như két một khay xưa nay.
 *
 * `doc(sql, thamSo)` → mảng dòng: chiDoc của Đối soát, tx.query, hoặc query của database.js. Giờ là chuỗi giờ VN; mốc gồm cả giây đó = chuỗi + '~'.
 */
const { addDaysToDateString } = require('../utils/helpers');

const so = (v) => Number(v || 0);
const HET_GIAY = '~';   // đứng sau mọi ký tự số → 'lúc < X~' gồm cả giây X
const dauNgay = (ngay) => `${ngay}T00:00:00`;
const HO = 'COALESCE(ho_id, 1)';
const LAY_DONG = 300;   // số dòng đếm / lần đổi gần nhất đọc về — một ngày một hộ chỉ vài dòng

const mocHaiKhay = async (doc) => (await doc(`SELECT MIN(luc) AS luc FROM pos_doi_soat_ghi WHERE loai = 'ket_mo' AND ${HO} > 1`))[0]?.luc || null;

/** Tiền mặt (hoặc CK) vào − ra khay hộ `ho` trong [tu, den). Tổng mọi hộ = tienTheoSo của cả quán (bài thử canh). */
async function tienKhay(doc, { ho, tu, den, moc }, cach = 'cash') {
  const { cauDongTienSo } = require('../utils/doiSoat');   // lười: doiSoat gọi lại file này
  const { sql, args } = cauDongTienSo(cach, (cotNgay) => ({ sql: `${cotNgay} BETWEEN ? AND ?`, args: [tu.slice(0, 10), den.slice(0, 10)] }), { kemHo: true });
  const [dk, ts] = moc === null ? ['ho = ?', [ho]] : ho === 1 ? ['(luc < ? OR ho = 1)', [moc]] : ['luc >= ? AND ho = ?', [moc, ho]];
  const r = await doc(`SELECT COALESCE(SUM(CASE WHEN loai = 'tra_ra' THEN -n ELSE n END), 0) AS n FROM (${sql}) WHERE luc >= ? AND luc < ? AND ${dk}`,
    [...args, tu, den, ...ts]);
  return so(r[0]?.n);
}

/** Các dòng đếm + lần đổi của hộ → các ca ĐÃ ĐẾM theo thứ tự: { dong (dòng dùng), lichSu, chot (sổ tính tới đây), dau, het }. Thuần. */
function xepCa(dong, doi, ho) {
  const caCua = (ky, luc) => {
    const mo = doi.filter((d) => Number(d.sang_ho) === ho && d.luc.slice(0, 10) === ky).map((d) => d.luc).sort();
    const moc = [dauNgay(ky), ...mo, dauNgay(addDaysToDateString(ky, 1))];
    let i = 0;
    while (i < moc.length - 2 && moc[i + 1] <= luc) i++;
    return { dau: moc[i], het: moc[i + 1] };
  };
  const dangRut = (luc) => { const truoc = doi.filter((d) => d.luc <= luc).pop(); return !!truoc && Number(truoc.tu_ho) === ho; };
  const ca = new Map();
  for (const g of dong) {   // cũ → mới: dòng sau cùng ca đè dòng trước
    if (g.loai === 'ket_mo') { ca.set(`mo${g.id}`, { dong: g, lichSu: [], chot: dauNgay(g.ky), dau: dauNgay(g.ky), het: dauNgay(g.ky), mo: true }); continue; }
    const dungNgay = String(g.luc).slice(0, 10) === g.ky;
    const c = caCua(g.ky, dungNgay ? g.luc : `${g.ky}T23:59:59`);
    const cu = ca.get(c.dau);
    const rut = cu?.rut || (dungNgay && dangRut(g.luc));
    ca.set(c.dau, { ...c, dong: g, lichSu: [g, ...(cu?.lichSu || [])], rut, chot: cu?.rut ? cu.chot : rut ? g.luc + HET_GIAY : c.het });
  }
  return [...ca.values()].sort((a, b) => (a.chot < b.chot ? -1 : a.chot > b.chot ? 1 : 0));
}

/** Dòng đếm (cũ → mới) tới hết ngày `ky` và các lần đổi có mặt hộ `ho` (cũ → mới). */
async function docKhay(doc, ho, ky) {
  const dong = await doc(`SELECT * FROM pos_doi_soat_ghi WHERE loai IN ('ket', 'ket_mo') AND ${HO} = ? AND ky <= ? ORDER BY ky DESC, id DESC LIMIT ${LAY_DONG}`, [ho, ky]);
  const doi = await doc(`SELECT id, tu_ho, sang_ho, luc, ket_may FROM pos_ho_doi WHERE (tu_ho = ? OR sang_ho = ?) AND luc < ? ORDER BY id DESC LIMIT ${LAY_DONG}`,
    [ho, ho, dauNgay(addDaysToDateString(ky, 1))]);
  dong.sort((a, b) => Number(a.id) - Number(b.id));
  return { dong, doi: doi.reverse() };
}

/** Tiền theo sổ của khay hộ `ho` tới `den` (không gồm `den`): "để lại" của ca đã đếm gần nhất + tiền mặt vào − ra từ đó. Chưa có mốc → null. */
async function soTai(doc, { ho, den, moc }) {
  const { dong, doi } = await docKhay(doc, ho, den.slice(0, 10));
  const c = xepCa(dong, doi, ho).filter((x) => x.chot <= den).pop();
  return c ? so(c.dong.de_lai) + await tienKhay(doc, { ho, tu: c.chot, den, moc }) : null;
}

/** Két khay hộ `ho` của ngày `ky` — cùng dạng soKet, thêm `cac_ca` khi trong ngày đếm nhiều ca. */
async function ketHo(doc, { ho, ky, moc }) {
  const { dong, doi } = await docKhay(doc, ho, ky);
  const tatCa = xepCa(dong, doi, ho);
  const hetNgay = dauNgay(addDaysToDateString(ky, 1));
  const cacCa = [];
  for (const [i, c] of tatCa.entries()) {
    if (c.mo || c.dong.ky !== ky) continue;
    const truoc = tatCa[i - 1] || null;
    const soTheoSo = truoc ? so(truoc.dong.de_lai) + await tienKhay(doc, { ho, tu: truoc.chot, den: c.chot, moc }) : null;
    const chenh = soTheoSo === null ? null : so(c.dong.so_tien) - soTheoSo;
    cacCa.push({ so_dem: so(c.dong.so_tien), de_lai: so(c.dong.de_lai), nguoi: c.dong.nguoi, luc: c.dong.luc, so_theo_so: soTheoSo, chenh, truoc, lichSu: c.lichSu,
      trang_thai: soTheoSo === null ? 'chua_co_moc' : chenh === 0 ? 'khop' : 'lech' });
  }
  const cuoi = cacCa[cacCa.length - 1] || null;
  const moc0 = cuoi ? cuoi.truoc : tatCa[tatCa.length - 1] || null;
  const lech = cacCa.find((c) => c.trang_thai === 'lech');
  return {
    ky, trang_thai: !cuoi ? 'chua_dem' : lech ? 'lech' : cuoi.trang_thai, so_dem: cuoi?.so_dem ?? null, de_lai: cuoi?.de_lai ?? null, nguoi: cuoi?.nguoi || null,
    luc: cuoi?.luc || null, moc: moc0 ? { ky: moc0.dong.ky, de_lai: so(moc0.dong.de_lai), mo_ket: !!moc0.mo } : null,
    so_theo_so: cuoi ? cuoi.so_theo_so : moc0 ? so(moc0.dong.de_lai) + await tienKhay(doc, { ho, tu: moc0.chot, den: hetNgay, moc }) : null, chenh: cuoi?.chenh ?? null,
    lich_su: cacCa.flatMap((c) => c.lichSu).sort((a, b) => Number(b.id) - Number(a.id)), cac_ca: cacCa.map(({ truoc: _t, lichSu: _l, ...c }) => c),
    tien_mat: await tienKhay(doc, { ho, tu: dauNgay(ky), den: hetNgay, moc }),
  };
}

/** Mọi lần chốt két đã đếm, cho "két sẽ lệch" lúc dọn dữ liệu thử (utils/donThu.js): dòng tiền { ho, luc } → { khay, chot: [{ ky, chot }] theo thứ tự }.
 *  Một khay (chưa có mốc) → mọi dòng về một dãy ngày đã đếm như trước. */
async function docChot(doc) {
  const moc = await mocHaiKhay(doc);
  if (!moc) {
    const chot = (await doc("SELECT DISTINCT ky FROM pos_doi_soat_ghi WHERE loai = 'ket' ORDER BY ky")).map((r) => ({ ky: r.ky, chot: dauNgay(addDaysToDateString(r.ky, 1)) }));
    return () => ({ khay: 1, chot });
  }
  const dong = await doc(`SELECT id, loai, ky, luc, de_lai, ${HO} AS ho FROM pos_doi_soat_ghi WHERE loai IN ('ket', 'ket_mo') ORDER BY id`);
  const doi = await doc('SELECT tu_ho, sang_ho, luc FROM pos_ho_doi ORDER BY id');
  const theoHo = new Map([...new Set(dong.map((g) => Number(g.ho)))].map((h) => [h, xepCa(dong.filter((g) => Number(g.ho) === h),
    doi.filter((d) => Number(d.tu_ho) === h || Number(d.sang_ho) === h), h).map((c) => ({ ky: c.dong.ky, chot: c.chot }))]));
  return (r) => { const khay = r.luc < moc ? 1 : Number(r.ho); return { khay, chot: theoHo.get(khay) || [] }; };
}

/** Khay ĐÃ RÚT của hộ khác hộ đang bán: { ho, tu_luc, ket_may (máy tính lúc rút), so_hien_tai (gồm bill cũ thu thêm sau đó), cho_dem, da_dem: { ky, luc } |
 *  null (lần đếm ĐẦU của lượt rút này — đếm lại là sửa số của đúng lần đó) }. */
async function khayRut(doc, { dangBan, now, moc }) {
  const ra = [];
  const ho = (await doc('SELECT DISTINCT tu_ho AS ho FROM pos_ho_doi ORDER BY tu_ho')).map((r) => Number(r.ho)).filter((h) => h !== dangBan);
  for (const h of ho) {
    const [d] = await doc('SELECT luc, ket_may FROM pos_ho_doi WHERE tu_ho = ? ORDER BY id DESC LIMIT 1', [h]);
    const [dem] = await doc(`SELECT ky, luc FROM pos_doi_soat_ghi WHERE loai = 'ket' AND ${HO} = ? AND luc >= ? ORDER BY id LIMIT 1`, [h, d.luc]);
    ra.push({ ho: h, tu_luc: d.luc, ket_may: d.ket_may == null ? null : so(d.ket_may), cho_dem: !dem, da_dem: dem ? { ky: dem.ky, luc: dem.luc } : null, so_hien_tai: await soTai(doc, { ho: h, den: now + HET_GIAY, moc }) });
  }
  return ra;
}

/** Hộ chưa có mốc két → tự ghi dòng "mở két" bằng "Tiền đầu két" của hộ (Q10; hộ có mốc rồi thì không đụng). Trong giao dịch đổi hộ. */
async function moKet(tx, ho, dauKet, now) {
  await tx.run(`INSERT INTO pos_doi_soat_ghi (loai, ky, so_tien, de_lai, da_so, ghi_chu, nguoi, luc, ho_id)
    SELECT 'ket_mo', ?, ?, ?, NULL, 'Mở két — tiền đầu két của hộ', 'may', ?, ? WHERE NOT EXISTS (SELECT 1 FROM pos_doi_soat_ghi WHERE loai IN ('ket', 'ket_mo') AND ${HO} = ?)`,
  [now.slice(0, 10), so(dauKet[ho]), so(dauKet[ho]), now, ho, ho]);
}

module.exports = { HET_GIAY, mocHaiKhay, tienKhay, xepCa, soTai, ketHo, docChot, khayRut, moKet };
