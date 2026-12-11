/**
 * CO-LY-1 — cỡ ly: MỘT chỗ cho luật cỡ. Hàm nhận `csdl` = module database hoặc giao dịch (cùng query / queryOne / run) — khuôn kho/banHang.js.
 * - Danh sách cỡ là DỮ LIỆU (pos_co_ly, Cài đặt › Cỡ ly — chỉ chủ quán ghi). Cỡ gốc CO_GOC: giá = pos_products.price (một nguồn giá), hệ số 1,
 *   không ẩn, không xoá.
 * - Món bán nhiều cỡ ⇔ có ≥ 1 cỡ KHÁC gốc đang hiện trong pos_mon_co. MỘT vị từ (docCoMon) cho menu quầy, menu App, tra giá và kho.
 * - Máy chủ tự tra giá theo (món, cỡ) — traCo; không bao giờ tin giá màn gửi. Hệ số nguyên liệu KHÔNG ra ngoài (App chỉ thấy ma / ten / ten_ngan / gia).
 */
const { laToppingTheoNhom } = require('./topping');

const CO_GOC = 'thuong';
const HE_SO_TOI_DA = 5;
const TEN_CO_TOI_DA = 20;
const TEN_NGAN_TOI_DA = 3;
const MA_CO_TOI_DA = 20;

const sai = (status, code, error) => ({ sai: { status, code, error } });
const SAI_DS = sai(400, 'CO_KHONG_HOP_LE', 'Danh sách cỡ không hợp lệ');
const SAI_GIA = sai(400, 'GIA_KHONG_HOP_LE', 'Giá từng cỡ là số nguyên đồng > 0');
const SAI_HE_SO = sai(400, 'CO_KHONG_HOP_LE', `Hệ số lớn hơn 0, tối đa ${HE_SO_TOI_DA}, nhiều nhất 2 số lẻ`);
const laMa = (v) => typeof v === 'string' && v.length >= 1 && v.length <= MA_CO_TOI_DA;
const heSoHopLe = (v) => typeof v === 'number' && Number.isFinite(v) && v > 0 && v <= HE_SO_TOI_DA && Math.abs(v * 100 - Math.round(v * 100)) < 1e-9;
const chuGon = (v, toiDa) => (typeof v === 'string' && v.trim() && [...v.trim()].length <= toiDa ? v.trim() : null);

/** Tên dòng đơn / bill / màn khách: "Trà (L)" — món một cỡ giữ nguyên tên. */
const tenCo = (ten, coTenNgan) => (coTenNgan ? `${ten} (${coTenNgan})` : ten);

/** Danh sách cỡ của quán theo thứ tự (Cài đặt). goc = 1 ở cỡ gốc — màn quầy / Kho đọc cờ này, không viết cứng mã cỡ gốc. */
const docCo = (csdl) => csdl.query('SELECT ma, ten, ten_ngan, he_so_mac_dinh, thu_tu, hien, CASE WHEN ma = ? THEN 1 ELSE 0 END AS goc FROM pos_co_ly ORDER BY thu_tu, ma', [CO_GOC]);

/**
 * Món nhiều cỡ trong `dsMon` ([{ id, price }]) → Map id → [{ ma, ten, ten_ngan, gia, he_so }], cỡ gốc đứng đầu (gia = price, he_so = 1), rồi các cỡ
 * đang hiện theo thứ tự. Món không có trong Map = món một cỡ. spId: chỉ đọc dòng của một món (tra giá).
 */
async function docCoMon(csdl, dsMon, spId = null) {
  const ra = new Map();
  const goc = await csdl.queryOne('SELECT ma, ten, ten_ngan FROM pos_co_ly WHERE ma = ?', [CO_GOC]);
  if (!goc) return ra;
  const dong = await csdl.query(`SELECT mc.san_pham_id, c.ma, c.ten, c.ten_ngan, mc.gia, mc.he_so FROM pos_mon_co mc JOIN pos_co_ly c ON c.ma = mc.co_ma
    WHERE c.hien = 1 AND c.ma <> ?${spId == null ? '' : ' AND mc.san_pham_id = ?'} ORDER BY c.thu_tu, c.ma`, spId == null ? [CO_GOC] : [CO_GOC, spId]);
  const theoId = new Map(dsMon.map((p) => [Number(p.id), p]));
  for (const d of dong) {
    const p = theoId.get(Number(d.san_pham_id));
    if (!p) continue;
    if (!ra.has(p.id)) ra.set(p.id, [{ ma: goc.ma, ten: goc.ten, ten_ngan: goc.ten_ngan, gia: p.price, he_so: 1 }]);
    ra.get(p.id).push({ ma: d.ma, ten: d.ten, ten_ngan: d.ten_ngan, gia: Number(d.gia), he_so: Number(d.he_so) });
  }
  return ra;
}

/**
 * Giá + cỡ của một dòng món: không gửi cỡ (undefined / null) hoặc cỡ gốc → cỡ gốc; cỡ ẩn / món không bán cỡ đó / không phải chuỗi → 400 CO_KHONG_BAN.
 * Món một cỡ → co_* null (tên dòng không đổi). Trả { gia, he_so, co_ma, co_ten, co_ten_ngan } hoặc { loi: { status, body } } (khuôn giaBanRieng).
 */
async function traCo(csdl, product, co) {
  const muon = co === undefined || co === null ? CO_GOC : co;
  const ds = (await docCoMon(csdl, [product], product.id)).get(product.id);
  const c = ds ? ds.find((x) => x.ma === muon) : muon === CO_GOC ? { gia: product.price, he_so: 1 } : null;
  if (!c) return { loi: { status: 400, body: { error: `${product.name} không bán cỡ này`, code: 'CO_KHONG_BAN' } } };
  return { gia: c.gia, he_so: c.he_so, co_ma: c.ma ?? null, co_ten: c.ten ?? null, co_ten_ngan: c.ten_ngan ?? null };
}

/** Thân `co` của trang món: [{ ma, gia, he_so? }] (mảng rỗng = tắt nhiều cỡ). Hệ số chỉ chủ quán gửi (đổi lượng trừ kho — như công thức). → { ds } | { sai }. */
function kiemCoMon(ds, laChuQuan) {
  if (!Array.isArray(ds) || ds.some((c) => !c || typeof c !== 'object' || Array.isArray(c))) return SAI_DS;
  if (!laChuQuan && ds.some((c) => c.he_so !== undefined)) return sai(403, 'CHI_CHU_QUAN', 'Chỉ chủ quán sửa hệ số nguyên liệu của cỡ');
  const ra = [];
  for (const c of ds) {
    if (!laMa(c.ma) || c.ma === CO_GOC || ra.some((x) => x.ma === c.ma)) return SAI_DS;
    if (!Number.isInteger(c.gia) || c.gia <= 0) return SAI_GIA;
    if (c.he_so !== undefined && !heSoHopLe(c.he_so)) return SAI_HE_SO;
    ra.push({ ma: c.ma, gia: c.gia, he_so: c.he_so });
  }
  return { ds: ra };
}

/**
 * Ghi cỡ của món `id` TRONG giao dịch lưu món: thay cả danh sách. Không gửi hệ số → giữ hệ số cũ của món, chưa có thì lấy mặc định của cỡ.
 * Hệ số chỉ chủ quán đổi — theo ĐỐI TƯỢNG: người khác không được bỏ cỡ có hệ số KHÁC mặc định hiện tại của cỡ (bỏ rồi bật lại = hệ số về mặc định;
 * gồm cả dòng cũ khi chủ quán đổi mặc định sau — chặn có chủ ý, chủ quán bỏ được).
 */
async function ghiCoMon(tx, id, ds, laChuQuan = false) {
  const mon = await tx.queryOne('SELECT category FROM pos_products WHERE id = ?', [id]);
  if (ds.length && laToppingTheoNhom(mon?.category)) return sai(400, 'CO_KHONG_HOP_LE', 'Topping không bán theo cỡ');
  const macDinh = new Map((await tx.query('SELECT ma, he_so_mac_dinh FROM pos_co_ly')).map((c) => [c.ma, Number(c.he_so_mac_dinh)]));
  if (ds.some((c) => !macDinh.has(c.ma))) return sai(400, 'CO_KHONG_HOP_LE', 'Cỡ không có trong Cài đặt › Cỡ ly');
  const cu = new Map((await tx.query('SELECT co_ma, he_so FROM pos_mon_co WHERE san_pham_id = ?', [id])).map((c) => [c.co_ma, Number(c.he_so)]));
  if (!laChuQuan && [...cu].some(([ma, hs]) => !ds.some((c) => c.ma === ma) && hs !== macDinh.get(ma))) {
    return sai(403, 'CHI_CHU_QUAN', 'Hệ số nguyên liệu của cỡ này ở món khác mặc định hiện tại — chỉ chủ quán bỏ được cỡ này');
  }
  await tx.run('DELETE FROM pos_mon_co WHERE san_pham_id = ?', [id]);
  for (const c of ds) {
    await tx.run('INSERT INTO pos_mon_co (san_pham_id, co_ma, gia, he_so) VALUES (?, ?, ?, ?)', [id, c.ma, c.gia, c.he_so ?? cu.get(c.ma) ?? macDinh.get(c.ma)]);
  }
  return {};
}

/** Thân PUT Cài đặt › Cỡ ly: CẢ danh sách theo thứ tự. Cỡ mới không có `ma` → máy chủ đặt. → { ds } | { sai }. */
function kiemBangCo(ds) {
  if (!Array.isArray(ds) || !ds.length || ds.some((c) => !c || typeof c !== 'object' || Array.isArray(c))) return SAI_DS;
  const ra = [];
  for (const c of ds) {
    const ten = chuGon(c.ten, TEN_CO_TOI_DA);
    const tenNgan = chuGon(c.ten_ngan, TEN_NGAN_TOI_DA);
    if (!ten || !tenNgan) return sai(400, 'CO_KHONG_HOP_LE', `Tên cỡ 1–${TEN_CO_TOI_DA} ký tự, tên ngắn 1–${TEN_NGAN_TOI_DA} ký tự`);
    if (!heSoHopLe(c.he_so_mac_dinh)) return SAI_HE_SO;
    if (c.ma !== undefined && (!laMa(c.ma) || ra.some((x) => x.ma === c.ma))) return SAI_DS;
    ra.push({ ma: c.ma, ten, ten_ngan: tenNgan, he_so_mac_dinh: c.he_so_mac_dinh, hien: c.hien === 0 || c.hien === false ? 0 : 1 });
  }
  const goc = ra.find((c) => c.ma === CO_GOC);
  if (!goc || goc.hien !== 1 || goc.he_so_mac_dinh !== 1) return sai(400, 'CO_GOC_CO_DINH', 'Cỡ Thường luôn bán, hệ số 1 — không ẩn, không xoá được');
  return { ds: ra };
}

module.exports = { CO_GOC, HE_SO_TOI_DA, MA_CO_TOI_DA, tenCo, docCo, docCoMon, traCo, kiemCoMon, ghiCoMon, kiemBangCo };
