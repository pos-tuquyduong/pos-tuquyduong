/**
 * KHOP-TIEN-2a — DANH SÁCH TRẮNG: mỗi nơi đọc một bảng xếp MỌI lá (số, chuỗi, đúng / sai, null) của câu trả lời máy chủ.
 *   'tong' / 'giam_hang?' / 'diem?co_kh'  → so với trọng tài (cú pháp bắt buộc của so.js canCo) — mỗi đường ĐÚNG MỘT đại lượng, không cộng ngầm
 *   ham(dl, [đường…], fn)                  → phép riêng (Σ dòng, tiền mặt + làm tròn…); fn(g, ngu) chỉ thấy đường đã khai (g trả [] cho đường khác);
 *                                            chạy khi có ít nhất một lá đã khai (luon: chạy cả khi không có)
 *   bo(lý do)                              → bỏ có chủ ý — chỉ lý do có tên trong LY_DO; 'nội bộ (Q3)' = cột không suy được số mong độc lập (CHƯA KIỂM)
 *   cho('2b' | '2c', việc)                 → phần đợt sau mới đọc: có số (≠ 0 / '' / null / false) = HỎNG
 *   sang(nơi)                              → cả nhánh do bảng nơi khác quét (cây món của tờ in, món / bill trong chi tiết đơn App)
 * Lá không có luật = "Trường chưa xếp" → HỎNG (máy chủ thêm trường thì bộ kiểm đỏ ngay). Đường: a.b · mảng a[] · mảng có trường phân biệt a[loai=x]
 * (loại MỚI = đường mới = chưa xếp) · a[don] = phần tử của đơn đang xét (khoá so với ngu.id / ngu.ma, không thành lá). Luật a[*].x áp cho mọi giá trị phân biệt.
 * null ở khối có luật con = khối vắng (đơn không có). Bảng được kiểm lúc nạp (kiemBang): đại lượng / điều kiện lạ, hai đường một đại lượng → NÉM.
 */
const { TEN, DK } = require('./so.js');
const { NOI, LY_DO, bo, cho, ham, sang, soTien, tuTo, diemTo } = require('./bang_noi.js');   // các bảng nơi (dữ liệu) — file này là bộ máy quét

// ── bộ máy ──────────────────────────────────────────────────────────────────
const khoaDl = (s) => s.split('?')[0];
const hamCua = (bang) => Object.values(bang.truong).filter((r) => r && r.ham);

/** Kiểm một bảng lúc nạp: đại lượng / điều kiện "?x" phải có tên, mỗi đại lượng một đường, luật phải đúng loại. Sai → NÉM (không chạy được với bảng sai). */
function kiemBang(ten, bang) {
  const da = new Set();
  const dl = (s) => {
    const [k, dk] = s.split('?');
    if (!TEN[k]) throw new Error(`${ten}: đại lượng lạ "${k}" (so.js TEN)`);
    if (dk && !TEN[dk] && !DK.includes(dk)) throw new Error(`${ten}: điều kiện lạ "${dk}" trong "${s}"`);
    if (da.has(k)) throw new Error(`${ten}: hai đường cùng đại lượng "${k}" — tách tên đại lượng, không cộng ngầm`);
    da.add(k);
  };
  for (const [d, r] of Object.entries(bang.truong)) {
    if (typeof r === 'string') dl(r);
    else if (r && r.ham) dl(r.ham);
    else if (!(r && (r.bo || r.cho || r.sang))) throw new Error(`${ten}: luật lạ ở "${d}"`);
    if (r && r.sang && !NOI[r.sang]) throw new Error(`${ten}: sang nơi lạ "${r.sang}"`);
  }
  return true;
}
for (const [ten, b] of Object.entries(NOI)) kiemBang(ten, b);

/** Mọi lá của câu trả lời (trong nhánh goc của bảng): { duong, loc (khoá thật để sửa bản sao), chiSo (chỉ số mảng), v }. */
function cacLa(bang, tho, ngu) {
  const out = [];
  const di = (v, duong, loc, chiSo, boKhoa) => {
    if (Array.isArray(v)) {
      const pb = bang.phan_biet?.[duong];
      v.forEach((el, i) => {
        let seg = '[]', bk = null;
        if (pb && pb.startsWith('don:')) {
          bk = pb.slice(4);
          if (!el || el[bk] !== (bk === 'ma' ? ngu.ma : ngu.id)) return;   // phần tử của đơn khác: không đọc
          seg = '[don]';
        } else if (pb) { seg = `[${pb}=${el?.[pb]}]`; bk = pb; }
        di(el, duong + seg, [...loc, i], [...chiSo, i], bk);
      });
      return;
    }
    if (v !== null && typeof v === 'object') {
      for (const [k, x] of Object.entries(v)) if (k !== boKhoa) di(x, duong ? `${duong}.${k}` : k, [...loc, k], chiSo, null);
      return;
    }
    out.push({ duong, loc, chiSo, v });
  };
  di(tho, '', [], [], null);
  const g = bang.goc;
  return g ? out.filter((l) => l.duong === g || l.duong.startsWith(g + '.') || l.duong.startsWith(g + '[')) : out;
}

const thanhVien = (bang) => new Set(hamCua(bang).flatMap((h) => h.duong));
/** Luật của một đường: đúng đường → thành viên ham → a[*] → nhánh sang nơi khác. */
function tim(bang, duong, tv) {
  const t = bang.truong;
  if (Object.hasOwn(t, duong) && !t[duong].ham) return t[duong];
  if (tv.has(duong)) return { thanh_vien: true };
  const sao = duong.replace(/\[[^\]=]+=[^\]]*\]/g, '[*]');
  if (sao !== duong && Object.hasOwn(t, sao) && !t[sao].ham) return t[sao];
  for (const [k, r] of Object.entries(t)) if (r && r.sang && (duong === k || duong.startsWith(k + '.') || duong.startsWith(k + '['))) return r;
  return null;
}
/** null ở đường có luật con (khối / mảng vắng của đơn không có). */
const coLuatCon = (bang, duong, tv) => [...Object.keys(bang.truong), ...tv].some((k) => k.startsWith(duong + '.') || k.startsWith(duong + '['));
const rong = (v) => v === null || v === 0 || v === '' || v === false;
const doiSo = (v) => (typeof v === 'string' ? soTien(v) : typeof v === 'boolean' ? Number(v) : v);

/** Quét một câu trả lời theo bảng nơi `ten`. Trả { so: { đại lượng: số }, hong: [câu] }. bangThay: bảng đã gỡ một đường (bài thử W2). */
function quet(ten, tho, ngu = {}, bangThay = null) {
  const bang = bangThay || NOI[ten];
  if (!bang) throw new Error(`nơi lạ "${ten}"`);
  const tv = thanhVien(bang);
  const la = cacLa(bang, tho, ngu);
  const theoDuong = new Map();
  for (const l of la) (theoDuong.get(l.duong) || theoDuong.set(l.duong, []).get(l.duong)).push(l);
  const so = {}, hong = [];
  for (const [duong, ls] of theoDuong) {
    const r = tim(bang, duong, tv);
    if (!r) {
      if (!(ls.every((l) => l.v === null) && coLuatCon(bang, duong, tv))) hong.push(`Trường chưa xếp · ${ten}: ${duong} (bang_noi.js)`);   // chỗ phải sửa = bảng
    } else if (r.cho) {
      for (const l of ls) if (!rong(l.v)) hong.push(`Trường chờ đợt sau mà có số · ${ten}: ${duong} = ${l.v} (${r.cho}: ${r.viec})`);
    } else if (typeof r === 'string') {
      if (ls.length > 1) hong.push(`Một đường nhiều lá · ${ten}: ${duong} (bang_noi.js)`);
      else if (ls[0].v !== null) so[khoaDl(r)] = doiSo(ls[0].v);
    }
  }
  for (const h of hamCua(bang)) {
    if (!h.luon && !h.duong.some((p) => theoDuong.has(p))) continue;
    const g = (p) => (h.duong.includes(p) ? (theoDuong.get(p) || []).map((l) => l.v) : []);
    g.la = (p) => (h.duong.includes(p) ? theoDuong.get(p) || [] : []);
    g.co = (tienTo) => la.some((l) => l.duong.startsWith(tienTo));   // có dòng của khoá (cấu trúc, không phải số)
    const v = h.fn(g, ngu);
    if (v !== undefined) so[khoaDl(h.ham)] = v;
  }
  return { so, hong };
}

/** Khai báo bắt buộc của nơi (so.js soKhaiBao): mọi đại lượng nơi đọc, kèm cú pháp "?" của bảng. */
const khai = (ten) => Object.values(NOI[ten].truong).flatMap((r) => (typeof r === 'string' ? [r] : r && r.ham ? [r.ham] : []));

/** Bản sao bảng `ten` đã gỡ đường `duong` (cả luật riêng lẫn tư cách thành viên ham) — bài thử W2. */
function goDuong(ten, duong) {
  const truong = {};
  for (const [k, r] of Object.entries(NOI[ten].truong)) {
    if (k === duong && !(r && r.ham)) continue;
    truong[k] = r && r.ham ? { ...r, duong: r.duong.filter((p) => p !== duong) } : r;
  }
  return { ...NOI[ten], truong };
}

/** Lá đang ĐỌC (đường xếp vào đại lượng, kể cả qua ham) + cách nhích nó trên bản sao — bài thử W10 (khai là đọc mà không ảnh hưởng số = lỗ). */
function laDoc(ten, tho, ngu = {}) {
  const bang = NOI[ten], tv = thanhVien(bang);
  return cacLa(bang, tho, ngu).filter((l) => { const r = tim(bang, l.duong, tv); return typeof r === 'string' || (r && r.thanh_vien); }).map((l) => ({
    duong: l.duong,
    dat: (sao) => {
      let o = sao;
      for (const k of l.loc.slice(0, -1)) o = o[k];
      const k = l.loc[l.loc.length - 1], v = o[k];
      o[k] = typeof v === 'number' ? v + 1 : v === null ? 1 : typeof v === 'boolean' ? !v
        : /\d/.test(String(v)) ? String(v).replace(/\d/g, (d) => (Number(d) + 1) % 10) : `${v}1`;   // chữ: nhích MỌI chữ số (số tiền nằm giữa câu cũng đổi)
    },
  }));
}

/** Hiệu sau − trước của nơi cộng dồn (báo cáo, ví, điểm): số → hiệu (null / vắng = 0); chuỗi / cờ → sau; mảng → phần tử MỚI (khoa_mang: hiệu theo khoá,
 *  bỏ phần tử không đổi). */
function hieu(a, b, khoaMang = {}, duong = '') {
  if (Array.isArray(b)) {
    const km = khoaMang[duong];
    if (km) {
      const ma = (x) => km.map((k) => x?.[k]).join('|');
      const cu = new Map((Array.isArray(a) ? a : []).map((x) => [ma(x), x]));
      return b.map((x) => hieu(cu.get(ma(x)), x, khoaMang, duong)).filter((x) => Object.values(x).some((v) => typeof v === 'number' && v !== 0));
    }
    const cu = new Set((Array.isArray(a) ? a : []).map((x) => JSON.stringify(x)));
    return b.filter((x) => !cu.has(JSON.stringify(x)));
  }
  if (b !== null && typeof b === 'object') return Object.fromEntries(Object.entries(b).map(([k, v]) => [k, hieu(a?.[k], v, khoaMang, duong ? `${duong}.${k}` : k)]));
  if (typeof b === 'number' || (b === null && typeof a === 'number')) return Number(b ?? 0) - Number(a ?? 0);
  return b;
}

module.exports = { NOI, LY_DO, bo, cho, ham, sang, quet, khai, kiemBang, goDuong, laDoc, hieu, soTien, tuTo, diemTo };
