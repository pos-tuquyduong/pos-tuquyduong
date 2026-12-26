/**
 * DONVI-1b — két theo hộ: mỗi hộ MỘT KHAY (chủ quán Q4). Chỉ thêm điều kiện lọc hộ vào công thức két đang có (utils/doiSoat.js cauDongTienSo) — không có
 * công thức tiền thứ hai. Tiền của một đơn luôn thuộc hộ của ĐƠN (thu bill cũ, huỷ, hoàn, đền sau khi đổi hộ vẫn vào / ra khay hộ của bill — Q5, Q6).
 *
 * MỐC HAI KHAY (mocHaiKhay) = lần mở két đầu tiên của một hộ ≥ 2. Trước mốc cả quán chung một khay → mọi tiền mặt thuộc khay hộ 1; chưa có mốc → Đối
 * soát dùng soKet cũ y nguyên.
 *
 * MỖI LẦN ĐẾM CHỐT ĐÚNG LÚC ĐẾM: sổ của một lần đếm = "để lại" của lần đếm ngay trước + tiền vào − ra từ lúc đó tới lúc này. Vì vậy khay rút ra, mở lại,
 * thu bill cũ, đếm mấy lần trong ngày đều nối tiếp nhau — không tiền nào bị tính hai lần hay rơi giữa hai lần. "Đếm lại" (sửa số vừa ghi) nhận ra trong
 * ketHo. Dòng đếm bù cho ngày trước, và dòng của thời một khay, chốt tới hết ngày của nó như két cũ.
 *
 * `doc(sql, thamSo)` → mảng dòng: chiDoc của Đối soát, tx.query, hoặc query của database.js. Giờ là chuỗi giờ VN; mốc gồm cả giây đó = chuỗi + '~'.
 */
const { addDaysToDateString } = require('../utils/helpers');
const { hoDong } = require('./loc');

const so = (v) => Number(v || 0);
const HET_GIAY = '~';   // đứng sau mọi ký tự số → 'lúc < X~' gồm cả giây X
const dauNgay = (ngay) => `${ngay}T00:00:00`;
const HO = hoDong();
const LAY_DONG = 300;   // số dòng đếm / lần đổi gần nhất đọc về — một ngày một hộ chỉ vài dòng

const mocHaiKhay = async (doc) => (await doc(`SELECT MIN(luc) AS luc FROM pos_doi_soat_ghi WHERE loai = 'ket_mo' AND ${HO} > 1`))[0]?.luc || null;

/** Tiền mặt (hoặc CK) vào − ra khay hộ `ho` trong [tu, den): { n: tổng, dong: số khoản }. Tổng mọi hộ = tienTheoSo của cả quán (bài thử canh). */
async function docTien(doc, { ho, tu, den, moc }, cach = 'cash') {
  const { cauDongTienSo } = require('../utils/doiSoat');   // lười: doiSoat gọi lại file này
  const { sql, args } = cauDongTienSo(cach, (cotNgay) => ({ sql: `${cotNgay} BETWEEN ? AND ?`, args: [tu.slice(0, 10), den.slice(0, 10)] }), { kemHo: true });
  const [dk, ts] = moc === null ? ['ho = ?', [ho]] : ho === 1 ? ['(luc < ? OR ho = 1)', [moc]] : ['luc >= ? AND ho = ?', [moc, ho]];
  const r = await doc(`SELECT COALESCE(SUM(CASE WHEN loai = 'tra_ra' THEN -n ELSE n END), 0) AS n, COUNT(CASE WHEN n <> 0 THEN 1 END) AS dong FROM (${sql}) WHERE luc >= ? AND luc < ? AND ${dk}`,
    [...args, tu, den, ...ts]);
  return { n: so(r[0]?.n), dong: so(r[0]?.dong) };
}
const tienKhay = async (...a) => (await docTien(...a)).n;

/** Ngày của thời MỘT khay (trước ngày mở két hộ thứ hai): mỗi ngày một số đếm, lần cuối thay lần trước. */
const laMotKhay = (ky, moc) => ky < moc.slice(0, 10);

/** Lần đếm `g` tính sổ tới lúc nào. */
const chotCua = (g, moc) => (g.loai === 'ket_mo' ? dauNgay(g.ky)
  : String(g.luc).slice(0, 10) === g.ky && moc !== null && g.ky >= moc.slice(0, 10) ? g.luc + HET_GIAY : dauNgay(addDaysToDateString(g.ky, 1)));
/** Gắn `chot` rồi xếp theo thứ tự chốt. DONVI-1c: dòng "Sửa số vừa đếm" (lan_dem 'sua') chốt ĐÚNG lúc của lần đếm nó sửa (dòng két liền trước cùng ngày) — tiền
 *  vào sau lần đếm đó không lẫn vào số đang sửa, và vẫn được tính cho lần đếm sau. `dong` = dòng của MỘT hộ. */
function xepChot(dong, moc) {
  const truoc = new Map();   // ngày → chốt của lần đếm liền trước
  const ds = [...dong].sort((a, b) => Number(a.id) - Number(b.id)).map((g) => {
    const chot = g.lan_dem === 'sua' && truoc.has(g.ky) ? truoc.get(g.ky) : chotCua(g, moc);
    if (g.loai === 'ket') truoc.set(g.ky, chot);
    return { ...g, chot };
  });
  return xepTheoChot(ds);
}
const xepTheoChot = (ds) => ds.sort((a, b) => (a.chot < b.chot ? -1 : a.chot > b.chot ? 1 : Number(a.id) - Number(b.id)));

/** Các lần đếm + mở két của hộ tới hết ngày `ky`, theo thứ tự chốt. */
const docDem = async (doc, ho, ky, moc) => xepChot(await doc(`SELECT * FROM pos_doi_soat_ghi WHERE loai IN ('ket', 'ket_mo') AND ${HO} = ? AND ky <= ? ORDER BY ky DESC, id DESC LIMIT ${LAY_DONG}`, [ho, ky]), moc);

/** Khay hộ `ho` lúc `den`: { dem: lần đếm gần nhất | null, so: tiền phải có = "để lại" + vào − ra từ đó | null (chưa có mốc), dong: số khoản tiền từ lần đếm đó }. */
async function khayLuc(doc, { ho, den, moc }) {
  const dem = (await docDem(doc, ho, den.slice(0, 10), moc)).filter((g) => g.chot <= den).pop() || null;
  if (!dem) return { dem, so: null, dong: 0 };
  const t = await docTien(doc, { ho, tu: dem.chot, den, moc });
  return { dem, so: so(dem.de_lai) + t.n, dong: t.dong };
}
const soTai = async (doc, loc) => (await khayLuc(doc, loc)).so;

/** Két khay hộ `ho` của ngày `ky` — cùng dạng soKet, thêm `cac_ca` (mỗi lần đếm một dòng) và `sau_dem` (đếm rồi mà còn tiền vào / ra: giờ phải có bao nhiêu).
 *  Mỗi lần đếm NỐI TỪ một mốc (`goc`: mở két / lần đếm trước nào đó): sổ = "để lại" của mốc + tiền từ mốc tới nay; các lần đếm nằm giữa là gõ nhầm, chỉ còn trong
 *  lịch sử. Chọn mốc:
 *  DONVI-1c — người đếm đã bấm nút (`lan_dem`) thì theo ĐÚNG nút, không đoán: 'moi' → lần gần nhất (lần trước lệch thì dòng lệch còn nguyên), 'sua' → mốc của lần
 *  đang sửa. (a) (b) chỉ còn cho dòng CŨ chưa có lựa chọn; dòng không có lựa chọn đứng sau một dòng có lựa chọn cùng ngày → 'moi'.
 *  (a) số vừa đếm không bằng sổ nối từ lần gần nhất mà bằng ĐÚNG sổ nối từ một mốc cũ hơn → mốc ấy (gần nhất trước, kể cả
 *  mốc đã bị (b) thay);
 *  (b) từ lần trước không có khoản tiền nào, và lần trước không cất tiền, hoặc số vừa đếm gần sổ trước khi cất hơn là gần "để lại" → sửa số lần trước: mốc của nó, hoặc
 *  lần đếm liền trước nó nếu số vừa đếm gần hơn (vừa cất tiền rồi gõ dư số 0);
 *  còn lại → lần gần nhất (lần đếm mới; lần trước lệch thì dòng lệch giữ nguyên). Ngày của thời một khay: luôn là mốc đầu ngày, như soKet.
 *  Đếm KHỚP rồi thì bỏ các mốc đã bị thay mà chuỗi của nó có dòng lệch — số về sau trùng tình cờ với chúng không được xoá dòng thừa / thiếu thật. */
async function ketHo(doc, { ho, ky, moc }) {
  const hetNgay = dauNgay(addDaysToDateString(ky, 1)), motKhay = laMotKhay(ky, moc);
  const ds = await docDem(doc, ho, ky, moc), trongNgay = ds.filter((g) => g.loai !== 'ket_mo' && g.ky === ky);
  let truoc = ds.filter((g) => !trongNgay.includes(g)).pop() || null;
  let goc = [{ g: truoc, tong: 0, cac: [] }];   // tong: tiền vào − ra từ đầu dãy tới mốc; cac: các lần đếm tính tới mốc, mỗi lần { o: mốc nối, vao, g }
  const soCua = ({ o, vao }) => (o.g ? so(o.g.de_lai) + vao : null);
  let tong = 0, coChon = false;
  for (const g of trongNgay) {
    coChon = coChon || !!g.lan_dem;
    const t = truoc ? await docTien(doc, { ho, tu: truoc.chot, den: g.chot, moc }) : { n: 0, dong: 0 };
    tong += t.n;
    const n = so(g.so_tien), ganNhat = goc[goc.length - 1], lanTruoc = ganNhat.cac[ganNhat.cac.length - 1];
    const noi = (o) => soCua({ o, vao: tong - o.tong });
    let o = ganNhat;
    if (motKhay) [o] = goc;
    else if (coChon) o = g.lan_dem === 'sua' && lanTruoc ? lanTruoc.o : ganNhat;
    else if (lanTruoc) {
      const khongCat = so(ganNhat.g.de_lai) === so(ganNhat.g.so_tien), lienTruoc = goc[goc.length - 2];
      const xa = (x) => (noi(x) === null ? Infinity : Math.abs(n - noi(x)));
      const mocCu = xa(lienTruoc) < xa(lanTruoc.o) ? lienTruoc : lanTruoc.o;
      const sua = t.dong === 0 && (khongCat || xa(lanTruoc.o) <= xa(ganNhat));   // (b)
      o = (n !== noi(ganNhat) && goc.findLast((x) => noi(x) === n)) || (sua ? mocCu : ganNhat);   // (a) trước
    }
    const cac = [...o.cac, { o, vao: tong - o.tong, g }];
    if (coChon) { /* đã nói rõ sửa hay đếm mới — không đoán nên không bỏ mốc nào */ } else if (n === noi(o)) goc = goc.filter((x) => cac.some((c) => c.o === x) || x.cac.every((c) => soCua(c) === so(c.g.so_tien)));
    goc.push({ g, tong, cac });
    truoc = g;
  }
  const { cac } = goc[goc.length - 1];
  const cacCa = cac.map((c) => {
    const { g } = c, soSach = soCua(c);
    const chenh = soSach === null ? null : so(g.so_tien) - soSach;
    return { so_dem: so(g.so_tien), de_lai: so(g.de_lai), nguoi: g.nguoi, luc: g.luc, so_theo_so: soSach, chenh, trang_thai: chenh === null ? 'chua_co_moc' : chenh === 0 ? 'khop' : 'lech' };
  });
  const cuoi = cacCa[cacCa.length - 1] || null;
  const moc0 = cuoi ? cac[cac.length - 1].o.g : truoc;
  const het = truoc && await docTien(doc, { ho, tu: truoc.chot, den: hetNgay, moc });
  const soHet = het ? so(truoc.de_lai) + het.n : null;
  return {
    ky, mot_khay: motKhay, trang_thai: !cuoi ? 'chua_dem' : cacCa.some((c) => c.trang_thai === 'lech') ? 'lech' : cuoi.trang_thai, so_dem: cuoi?.so_dem ?? null, de_lai: cuoi?.de_lai ?? null,
    nguoi: cuoi?.nguoi || null, luc: cuoi?.luc || null, moc: moc0 ? { ky: moc0.ky, de_lai: so(moc0.de_lai), mo_ket: moc0.loai === 'ket_mo' } : null,
    so_theo_so: cuoi ? cuoi.so_theo_so : soHet, chenh: cuoi?.chenh ?? null, sau_dem: cuoi && het.dong > 0 ? soHet : null,
    lich_su: trongNgay.sort((a, b) => Number(b.id) - Number(a.id)), cac_ca: cacCa,
    tien_mat: await tienKhay(doc, { ho, tu: dauNgay(ky), den: hetNgay, moc }),
  };
}

/** Các hộ đã có khay két tới ngày `ngay` (hộ 1 luôn có). */
const hoCoKhay = async (doc, ngay) => new Set([1, ...(await doc(`SELECT DISTINCT ${HO} AS ho FROM pos_doi_soat_ghi WHERE loai IN ('ket', 'ket_mo') AND ky <= ?`, [ngay])).map((r) => Number(r.ho))]);

/** Mọi lần chốt két đã đếm, cho "két sẽ lệch" lúc dọn dữ liệu thử (utils/donThu.js): dòng tiền { ho, luc } → { khay, chot: [{ ky, chot }] theo thứ tự }.
 *  Một khay (chưa có mốc) → mọi dòng về một dãy ngày đã đếm như trước. */
async function docChot(doc) {
  const moc = await mocHaiKhay(doc);
  if (!moc) {
    const chot = (await doc("SELECT DISTINCT ky FROM pos_doi_soat_ghi WHERE loai = 'ket' ORDER BY ky")).map((r) => ({ ky: r.ky, chot: dauNgay(addDaysToDateString(r.ky, 1)) }));
    return () => ({ khay: 1, chot });
  }
  const dong = await doc(`SELECT id, loai, ky, luc, lan_dem, ${HO} AS ho FROM pos_doi_soat_ghi WHERE loai IN ('ket', 'ket_mo') ORDER BY id`);
  const theoHo = new Map([...new Set(dong.map((g) => Number(g.ho)))].map((h) => [h, xepChot(dong.filter((g) => Number(g.ho) === h), moc).map(({ ky, chot }) => ({ ky, chot }))]));
  return (r) => { const khay = r.luc < moc ? 1 : Number(r.ho); return { khay, chot: theoHo.get(khay) || [] }; };
}

/** Khay ĐÃ RÚT của hộ khác hộ đang bán: { ho, tu_luc, ket_may (máy tính lúc rút; null khi đã đếm sau lúc rút), so_hien_tai (gồm bill cũ thu thêm sau đó),
 *  cho_dem (chưa đếm lần nào, hoặc còn khoản tiền vào / ra từ lần đếm gần nhất) }. */
async function khayRut(doc, { dangBan, now, moc }) {
  const ra = [];
  const ho = (await doc('SELECT DISTINCT tu_ho AS ho FROM pos_ho_doi ORDER BY tu_ho')).map((r) => Number(r.ho)).filter((h) => h !== dangBan);
  for (const h of ho) {
    const [d] = await doc('SELECT luc, ket_may FROM pos_ho_doi WHERE tu_ho = ? ORDER BY id DESC LIMIT 1', [h]);
    const k = await khayLuc(doc, { ho: h, den: now + HET_GIAY, moc });
    const demSauRut = k.dem?.loai === 'ket' && (k.dem.lan_dem === 'sua' ? k.dem.chot : k.dem.luc) >= d.luc;   // sửa số của lần đếm TRƯỚC khi rút ≠ đếm sau khi rút
    ra.push({ ho: h, tu_luc: d.luc, ket_may: demSauRut || d.ket_may == null ? null : so(d.ket_may), cho_dem: k.dem?.loai !== 'ket' || k.dong > 0, so_hien_tai: k.so });
  }
  return ra;
}

/** Hộ chưa có mốc két → tự ghi dòng "mở két" bằng "Tiền đầu két" của hộ (Q10; hộ có mốc rồi thì không đụng). Trong giao dịch đổi hộ. */
async function moKet(tx, ho, dauKet, now) {
  await tx.run(`INSERT INTO pos_doi_soat_ghi (loai, ky, so_tien, de_lai, da_so, ghi_chu, nguoi, luc, ho_id)
    SELECT 'ket_mo', ?, ?, ?, NULL, 'Mở két — tiền đầu két của hộ', 'may', ?, ? WHERE NOT EXISTS (SELECT 1 FROM pos_doi_soat_ghi WHERE loai IN ('ket', 'ket_mo') AND ${HO} = ?)`,
  [now.slice(0, 10), so(dauKet[ho]), so(dauKet[ho]), now, ho, ho]);
}

module.exports = { HET_GIAY, laMotKhay, mocHaiKhay, tienKhay, soTai, ketHo, hoCoKhay, docChot, khayRut, moKet };
