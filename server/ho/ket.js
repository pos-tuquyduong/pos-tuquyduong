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

const so = (v) => Number(v || 0);
const HET_GIAY = '~';   // đứng sau mọi ký tự số → 'lúc < X~' gồm cả giây X
const dauNgay = (ngay) => `${ngay}T00:00:00`;
const HO = 'COALESCE(ho_id, 1)';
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

/** Lần đếm `g` tính sổ tới lúc nào. */
const chotCua = (g, moc) => (g.loai === 'ket_mo' ? dauNgay(g.ky)
  : String(g.luc).slice(0, 10) === g.ky && moc !== null && g.ky >= moc.slice(0, 10) ? g.luc + HET_GIAY : dauNgay(addDaysToDateString(g.ky, 1)));
const xepChot = (dong, moc) => dong.map((g) => ({ ...g, chot: chotCua(g, moc) })).sort((a, b) => (a.chot < b.chot ? -1 : a.chot > b.chot ? 1 : Number(a.id) - Number(b.id)));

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
 *  ĐẾM LẠI = sửa số của lần trước trong ngày. Từ lần trước không có khoản tiền nào: số vừa đếm gần sổ TRƯỚC khi cất tiền hơn → sửa lần trước; gần "để lại" hơn
 *  → đã cất tiền rồi, là lần đếm mới của phần còn lại. Có tiền ở giữa: chỉ sửa khi lần trước KHỚP và số này bằng đúng sổ tính từ trước nó (khai cất tiền mà
 *  chưa cất). Lần trước LỆCH thì giữ nguyên dòng lệch — không để một lần đếm sau che mất tiền thừa / thiếu. */
async function ketHo(doc, { ho, ky, moc }) {
  const hetNgay = dauNgay(addDaysToDateString(ky, 1));
  const tien = (a, b) => docTien(doc, { ho, tu: a.chot, den: b.chot, moc });
  const ds = await docDem(doc, ho, ky, moc);
  const cac = [];   // { truoc, g, soSach, lichSu }
  let truoc = null;
  for (const g of ds) {
    if (g.loai !== 'ket_mo' && g.ky === ky) {
      const t = truoc && await tien(truoc, g);
      let ca = { truoc, g, soSach: t ? so(truoc.de_lai) + t.n : null, lichSu: [g] };
      const cu = cac[cac.length - 1];
      if (cu) {
        const soGop = cu.truoc ? so(cu.truoc.de_lai) + (await tien(cu.truoc, g)).n : null;
        const n = so(g.so_tien);
        const sua = t.dong > 0 ? n === soGop && so(cu.g.so_tien) === cu.soSach
          : soGop === null ? n !== ca.soSach : Math.abs(n - soGop) <= Math.abs(n - ca.soSach);
        if (sua) { ca = { truoc: cu.truoc, g, soSach: soGop, lichSu: [g, ...cu.lichSu] }; cac.pop(); }
      }
      cac.push(ca);
    }
    truoc = g;
  }
  const cacCa = cac.map(({ g, soSach }) => {
    const chenh = soSach === null ? null : so(g.so_tien) - soSach;
    return { so_dem: so(g.so_tien), de_lai: so(g.de_lai), nguoi: g.nguoi, luc: g.luc, so_theo_so: soSach, chenh, trang_thai: chenh === null ? 'chua_co_moc' : chenh === 0 ? 'khop' : 'lech' };
  });
  const cuoi = cacCa[cacCa.length - 1] || null;
  const moc0 = cuoi ? cac[cac.length - 1].truoc : truoc;
  const het = truoc && await docTien(doc, { ho, tu: truoc.chot, den: hetNgay, moc });
  const soHet = het ? so(truoc.de_lai) + het.n : null;
  return {
    ky, trang_thai: !cuoi ? 'chua_dem' : cacCa.some((c) => c.trang_thai === 'lech') ? 'lech' : cuoi.trang_thai, so_dem: cuoi?.so_dem ?? null, de_lai: cuoi?.de_lai ?? null,
    nguoi: cuoi?.nguoi || null, luc: cuoi?.luc || null, moc: moc0 ? { ky: moc0.ky, de_lai: so(moc0.de_lai), mo_ket: moc0.loai === 'ket_mo' } : null,
    so_theo_so: cuoi ? cuoi.so_theo_so : soHet, chenh: cuoi?.chenh ?? null, sau_dem: cuoi && het.dong > 0 ? soHet : null,
    lich_su: cac.flatMap((c) => c.lichSu).sort((a, b) => Number(b.id) - Number(a.id)), cac_ca: cacCa,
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
  const dong = await doc(`SELECT id, loai, ky, luc, ${HO} AS ho FROM pos_doi_soat_ghi WHERE loai IN ('ket', 'ket_mo') ORDER BY id`);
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
    const demSauRut = k.dem?.loai === 'ket' && k.dem.luc >= d.luc;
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

module.exports = { HET_GIAY, mocHaiKhay, tienKhay, soTai, ketHo, docChot, khayRut, moKet };
