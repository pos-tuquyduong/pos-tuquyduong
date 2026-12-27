/**
 * KHOP-TIEN-2b — TRỌNG TÀI của đơn sàn, tự tính theo sổ quyết định (01.11 bảng giá kênh, Q3 phí / thuế trên tổng giá kênh TRƯỚC giảm quán chịu, Q5 giá riêng; COMBO-1 Q14 combo trên sàn).
 * KHÔNG nạp server/, KHÔNG nạp client/: số nguyên lớn, làm tròn nửa lên viết riêng. Lệch với máy chủ → một trong hai sai, tra sổ quyết định.
 * Vào: { cong, phi, thue (phần nghìn), giam, gio: [{ gia | combo: { gia, rieng, le[], chenh[] }, sl, giaSua, topping: [[{ gia, phan }] mỗi món một mảng] }] }
 */
const nuaLen = (tu, mau) => (2n * tu + mau) / (2n * mau);                       // tu / mau (không âm), nửa lên
const giaSan = (g, cong) => Number(nuaLen(BigInt(g) * BigInt(1000 + cong), 1000000n)) * 1000;   // + % rồi tròn 1.000đ
const phanNghin = (so, pn) => Number(nuaLen(BigInt(so) * BigInt(pn), 1000n));

/** Giá combo chia vào từng món theo giá lẻ Ở QUẦY của món mặc định; đồng lẻ dồn vào món đắt nhất, bằng nhau → món đứng trước. */
function chia(gia, le) {
  const tong = le.reduce((s, x) => s + BigInt(x), 0n), phan = le.map((x) => Number(BigInt(gia) * BigInt(x) / tong));
  let cao = 0;
  le.forEach((x, i) => { if (x > le[cao]) cao = i; });
  phan[cao] += gia - phan.reduce((s, x) => s + x, 0);
  return phan;
}

function tinhDonSan({ cong, phi, thue, giam, gio }) {
  const dong = [];
  let soCombo = 0, combo = 0;
  const tp = (ds, sl, c) => ds.forEach((t) => dong.push({ gia: giaSan(t.gia, cong), sl: t.phan * sl, combo: c }));
  for (const g of gio) {
    if (!g.combo) { dong.push({ gia: g.giaSua ?? giaSan(g.gia, cong), sl: g.sl, combo: 0 }); tp(g.topping[0], g.sl, 0); continue; }
    soCombo++;
    const c = g.combo, chenh = c.chenh.map((x) => (g.giaSua != null ? 0 : giaSan(x, cong)));   // sửa giá cả combo: đã gồm chênh
    const phan = chia(g.giaSua ?? c.rieng ?? giaSan(c.gia, cong), c.le);
    phan.forEach((p, i) => { dong.push({ gia: p + chenh[i], sl: g.sl, combo: soCombo }); combo += (p + chenh[i]) * g.sl; tp(g.topping[i], g.sl, soCombo); });
  }
  const kenh = dong.reduce((s, d) => s + d.gia * d.sl, 0), tong = kenh - giam;
  const p = phanNghin(kenh, phi), t = phanNghin(kenh, thue);
  return { dong, kenh, tong, phi: p, thue: t, ve: tong - p - t, combo };
}
module.exports = { tinhDonSan, giaSan, phanNghin, chia };
