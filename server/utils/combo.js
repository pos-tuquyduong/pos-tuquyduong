/**
 * COMBO-1a — luật của chương trình kiểu Combo (chủ quán duyệt kế hoạch 26.12). Combo = một bộ ô, mỗi ô một món mặc định + các món đổi kèm tiền chênh.
 * Máy chủ CHIA giá combo vào từng món bên trong (theo tỉ lệ giá lẻ món mặc định — Q3): mỗi món là DÒNG HÀNG THẬT mang phần tiền của nó, nên trừ kho,
 * điểm, huỷ / hoàn, Đối soát chạy qua đường sẵn có (khuôn TOPPING-1). Màn hình chỉ gửi "combo nào, ô nào chọn món gì, cỡ gì, topping gì":
 *   dòng items { combo_id, quantity, note, chon: [{ o, product_id | sx_product_type + sx_product_id, co, topping: [{ product_id, so_phan }] }] }.
 * Số tiền màn hình gửi (giá, chênh, unit_price) KHÔNG đọc. Giá combo là THAM SỐ (giaCua) — COMBO-1d gọi lại với giá sàn.
 * Dấu nội bộ combo_so / combo_gia / combo_ct do moCombo gắn: cửa taoDonGoc xoá chúng khỏi MỌI dòng màn hình gửi (boDauNoi) trước khi đọc (soát 1).
 */
const { SQL_DANG_CHAY, docJson } = require('./chuongTrinh');
const { traCo, tenCo, CO_GOC } = require('./coLy');
const { laTopping, gomTopping } = require('./topping');

const GIOI_HAN = { O_TOI_DA: 8, DOI_TOI_DA: 20, MUA_KEM_TOI_DA: 10, CHENH_TOI_DA: 1000000, GIA_TOI_DA: 10000000, TEN_O_TOI_DA: 40 };
const ID_TOI_DA = Number.MAX_SAFE_INTEGER;

const laSo = (v, tu, den) => Number.isInteger(v) && v >= tu && v <= den;
/** Cỡ gửi / lưu → null (cỡ Thường hoặc món một cỡ) | mã cỡ. MỘT vị từ cho lưu cấu hình và so lựa chọn lúc bán. */
const chuanCo = (co) => (co === undefined || co === null || co === CO_GOC ? null : co);
const laDongCombo = (i) => i != null && typeof i === 'object' && i.combo_id != null;
const loi = (code, error) => ({ loi: { error, code } });

/** Q3: phan_k = floor(gia × le_k / Σ le); phần lẻ cộng vào ô có giá lẻ lớn nhất (bằng nhau → ô đứng trước). Tổng các phần = gia, đúng từng đồng. */
function chiaGiaCombo(gia, le) {
  const tong = le.reduce((t, x) => t + x, 0);
  const phan = le.map((x) => Math.floor((gia * x) / tong));
  phan[le.indexOf(Math.max(...le))] += gia - phan.reduce((t, x) => t + x, 0);
  return phan;
}

// ── Cấu hình (Cài đặt › Chương trình) ──
const laCo = (v) => v === undefined || v === null || (typeof v === 'string' && /^[a-z0-9_]{1,20}$/.test(v));
const laLuaChon = (d, coChenh) => !!d && typeof d === 'object' && laSo(d.mon, 1, ID_TOI_DA) && laCo(d.co)
  && (!coChenh || laSo(d.chenh, 0, GIOI_HAN.CHENH_TOI_DA));   // Q12: chênh từ 0 (đổi miễn phí) trở lên
const laO = (o) => !!o && typeof o === 'object' && typeof o.ten === 'string' && !!o.ten.trim() && [...o.ten.trim()].length <= GIOI_HAN.TEN_O_TOI_DA
  && laLuaChon(o.mac_dinh, false) && Array.isArray(o.doi) && o.doi.length <= GIOI_HAN.DOI_TOI_DA && o.doi.every((d) => laLuaChon(d, true))
  && new Set([o.mac_dinh, ...o.doi].map((d) => `${d.mon}|${chuanCo(d.co)}`)).size === o.doi.length + 1;   // một (món, cỡ) một lần trong ô
/** Dạng cấu hình combo (không đọc CSDL): giá 1…10 triệu và ≥ số ô (Q11 — mỗi món ít nhất 1đ), 1…8 ô, mua kèm ≤ 10 id món. */
const laCombo = (g) => laSo(g.gia, 1, GIOI_HAN.GIA_TOI_DA) && Array.isArray(g.o) && g.o.length >= 1 && g.o.length <= GIOI_HAN.O_TOI_DA && g.o.every(laO)
  && g.gia >= g.o.length && Array.isArray(g.mua_kem) && g.mua_kem.length <= GIOI_HAN.MUA_KEM_TOI_DA && g.mua_kem.every((x) => laSo(x, 1, ID_TOI_DA));
/** Ô đã qua laCombo → dạng lưu (chỉ các khoá trong danh sách, cỡ chuẩn hoá). */
const chuanO = (o) => o.map((x) => ({ ten: x.ten.trim(), mac_dinh: { mon: x.mac_dinh.mon, co: chuanCo(x.mac_dinh.co) },
  doi: x.doi.map((d) => ({ mon: d.mon, co: chuanCo(d.co), chenh: d.chenh })) }));

/** Món của cấu hình có thật (đang bán, có giá, không phải topping, bán cỡ đó) → null | lời lỗi cụ thể. */
async function kiemMon(q, o, muaKem) {
  for (const x of o) {
    for (const d of [x.mac_dinh, ...x.doi]) {
      const p = await q.queryOne('SELECT * FROM pos_products WHERE id = ? AND is_active = 1', [d.mon]);
      if (!p || !(Number(p.price) > 0) || laTopping(p)) return `Ô "${x.ten}": món #${d.mon} không có, đã ngừng bán, chưa có giá hoặc là topping`;
      if ((await traCo(q, p, d.co)).loi) return `Ô "${x.ten}": ${p.name} không bán cỡ ${d.co}`;
    }
  }
  for (const id of muaKem) {
    if (!(await q.queryOne('SELECT 1 AS co FROM pos_products WHERE id = ? AND is_active = 1', [id]))) return `Món mua kèm #${id} không có hoặc đã ngừng bán`;
  }
  return null;
}

/** Giá lẻ cộng lại của các món mặc định (để khách thấy lợi) — null khi một món mặc định không còn tra được giá. */
async function giaLe(q, o) {
  let tong = 0;
  for (const x of o) {
    const p = await q.queryOne('SELECT * FROM pos_products WHERE id = ?', [x.mac_dinh.mon]);
    const g = p ? await traCo(q, p, x.mac_dinh.co) : null;
    if (!g || g.loi) return null;
    tong += g.gia;
  }
  return tong;
}

/** Bản chụp combo (đơn tính, phiên lưu combo_chup). Cùng khoá công tắc với bản chụp chương trình người (chuongTrinh.ptHangCt đọc được). */
const chupCombo = (r) => ({ id: Number(r.id), ten: r.ten, gia: Number(r.gia), o: docJson(r.o, []), mua_kem: docJson(r.mua_kem, []).map(Number), kenh: r.kenh,
  cong_hang: !!Number(r.cong_hang), hang_pt: docJson(r.hang_pt, {}), tich_diem: !!Number(r.tich_diem), cho_voucher: !!Number(r.cho_voucher) });

/** Combo đang chạy ngày `ngay`, bán ở `kenh` ('quay' | 'app') → bản chụp | null. CÙNG vị từ "đang chạy" với chương trình người. */
async function docComboChay(q, id, ngay, kenh) {
  if (!Number.isInteger(Number(id)) || Number(id) <= 0) return null;
  const r = await q.queryOne(`SELECT * FROM pos_chuong_trinh WHERE id = ? AND kieu = 'combo' AND kenh IN (?, 'ca_hai') AND ${SQL_DANG_CHAY}`, [Number(id), kenh, ngay, ngay]);
  return r ? chupCombo(r) : null;
}

/** Combo + tên món từng lựa chọn + giá lẻ + het_hang — /dang-chay cho quầy vẽ (chỉ hiển thị; tiền luôn tính lại ở đơn). */
async function kemTen(q, c) {
  const ten = async (d) => {
    const p = await q.queryOne('SELECT name, is_active FROM pos_products WHERE id = ?', [d.mon]);
    const co = d.co ? await q.queryOne('SELECT ten_ngan FROM pos_co_ly WHERE ma = ?', [d.co]) : null;
    return { ...d, ten: tenCo(p?.name || '', co?.ten_ngan), ngung: Number(p?.is_active) !== 1 };
  };
  const o = [];
  // Q13: ô đổi tự bỏ món ngừng bán; món MẶC ĐỊNH ngừng bán → het_hang (đơn gửi lên vẫn bị moCombo chặn COMBO_MON_NGUNG)
  for (const x of c.o) o.push({ ...x, mac_dinh: await ten(x.mac_dinh), doi: (await Promise.all(x.doi.map(ten))).filter((d) => !d.ngung) });
  return { ...c, o, gia_le: await giaLe(q, c.o), het_hang: o.some((x) => x.mac_dinh.ngung) };
}

/** Soát 1 (K4): dấu nội bộ của dòng combo — màn hình gửi thì bỏ (dòng thường mang combo_gia từng đặt được giá tuỳ ý). */
const DAU_NOI = ['combo_so', 'combo_gia', 'combo_ct'];
const boDauNoi = (it) => (it && typeof it === 'object' && !Array.isArray(it) && DAU_NOI.some((k) => k in it)
  ? Object.fromEntries(Object.entries(it).filter(([k]) => !DAU_NOI.includes(k))) : it);

/** layCombo(id) của một đơn: phiên có bản chụp → đọc bản chụp; phiên chốt / màn khách không chụp → null; còn lại (quầy, tính thử, tạo phiên) →
 *  combo đang chạy hôm nay ở kênh của đơn. */
const layComboCua = (q, phien, ngay, kenh) => (id) => {
  if (phien?.comboChup) return phien.comboChup.find((c) => Number(c.id) === Number(id)) || null;
  if (phien && !phien.chiTinh) return null;
  return docComboChay(q, id, ngay, kenh);
};

const timMon = (q, x) => (x?.sx_product_type && x.sx_product_id !== undefined
  ? q.queryOne('SELECT * FROM pos_products WHERE sx_product_type = ? AND sx_product_id = ?', [x.sx_product_type, x.sx_product_id])
  : q.queryOne('SELECT * FROM pos_products WHERE id = ?', [x?.product_id]));
const locTopping = (t) => ({ product_id: t?.product_id, sx_product_type: t?.sx_product_type, sx_product_id: t?.sx_product_id, so_phan: t?.so_phan });

/**
 * Cửa của taoDonGoc: thay MỖI dòng combo bằng N dòng món thường (lồng topping như món lẻ) mang combo_so (1, 2 …), combo_gia (phần chia + chênh —
 * giá một đơn vị máy chủ ghi), combo_ct (bản chụp). Dòng không phải combo giữ nguyên. layCombo(id) → bản chụp | null (đã xét đang chạy + kênh);
 * giaCua(bản chụp) → giá combo. → { items, combos: [{ so, ct, le: [giá lẻ từng ô], so_luong, gia, chenh, gia_le, thanh_phan }] } | { loi: { error, code } }
 */
async function moCombo(q, items, { layCombo, giaCua = (c) => c.gia }) {
  const ra = [], combos = [];
  for (const it of items) {
    if (!laDongCombo(it)) { ra.push(it); continue; }
    const ct = await layCombo(it.combo_id);
    if (!ct) return loi('COMBO_KHONG_HOP_LE', 'Combo không có, đang tắt, ngoài thời gian chạy hoặc không bán ở kênh này');
    const soO = ct.o.length, chon = Array.isArray(it.chon) ? it.chon : [];
    if (chon.length !== soO || !chon.every((x) => laSo(x?.o, 0, soO - 1)) || new Set(chon.map((x) => x.o)).size !== soO) {
      return loi('COMBO_THIEU_O', `${ct.ten}: chọn đủ mỗi ô đúng một món`);
    }
    const le = [], dong = [];
    // COMBO-1b (D1): bản chụp của phiên mang giá lẻ từng ô LÚC TẠO PHIÊN (`le`) → chốt chia theo số đó, đổi giá món khi khách đang quét QR không làm lệch.
    // Combo đọc từ Cài đặt và phiên cũ chưa có `le` → tra giá hôm nay như trước.
    const leChup = Array.isArray(ct.le) && ct.le.length === soO && ct.le.every((v) => v > 0) ? ct.le : null;
    for (let k = 0; k < soO; k++) {
      const o = ct.o[k], x = chon.find((y) => y.o === k), co = chuanCo(x.co);
      const p = await timMon(q, x);
      const lc = p && [{ ...o.mac_dinh, chenh: 0 }, ...o.doi].find((d) => Number(d.mon) === Number(p.id) && chuanCo(d.co) === co);
      if (!lc) return loi('COMBO_MON_KHONG_DOI', `${ct.ten}: món đã chọn không có trong ô "${o.ten}" — chọn lại`);
      const md = Number(p.id) === Number(o.mac_dinh.mon) ? p : await q.queryOne('SELECT * FROM pos_products WHERE id = ?', [o.mac_dinh.mon]);
      const ngung = [p, md].find((m) => !m || Number(m.is_active) !== 1);   // Q13: món đã chọn HOẶC món mặc định ngừng bán → combo hết hàng
      if (ngung !== undefined) return loi('COMBO_MON_NGUNG', `${ct.ten}: ${ngung?.name || 'món mặc định'} đã ngừng bán — combo tạm hết`);
      const g = leChup ? { gia: leChup[k] } : await traCo(q, md, o.mac_dinh.co);
      if (g.loi || !(g.gia > 0)) return loi('COMBO_KHONG_HOP_LE', `${ct.ten}: món mặc định của ô "${o.ten}" chưa có giá — báo chủ quán`);
      le.push(g.gia);
      dong.push({ product_id: p.id, quantity: it.quantity, ...(co ? { co } : {}), ...(k === 0 && it.note ? { note: it.note } : {}),
        ...(Array.isArray(x.topping) ? { topping: x.topping.map(locTopping) } : x.topping != null ? { topping: x.topping } : {}),   // không phải mảng: dongTopping báo lỗi
        chenh: Number(lc.chenh) || 0 });
    }
    const gia = giaCua(ct), phan = chiaGiaCombo(gia, le);
    if (phan.some((v) => !(v >= 1))) {   // giá món tăng sau lúc lưu → một món 0đ (luật đếm món gói 0đ khi huỷ) — chặn, ghi log cho chủ quán
      console.error(`COMBO-1a: combo #${ct.id} giá ${gia} chia ra phần 0đ (${phan.join(', ')}) — sửa giá combo`);
      return loi('COMBO_KHONG_HOP_LE', `${ct.ten}: giá combo thấp hơn số món — báo chủ quán sửa giá`);
    }
    const so = combos.length + 1;
    dong.forEach(({ chenh, ...d }, k) => ra.push({ ...d, combo_so: so, combo_gia: phan[k] + chenh, combo_ct: ct }));
    combos.push({ so, ct, le, so_luong: Number(it.quantity), gia, chenh: dong.reduce((t, d) => t + d.chenh, 0), gia_le: le.reduce((t, x) => t + x, 0),
      thanh_phan: dong.map((d, k) => ({ o: k, chenh: d.chenh })) });
  }
  return { items: ra, combos };
}

/** Sau vòng món của đơn: mỗi combo → { so, id, ten, so_luong, gia, chenh, gia_le, tich_diem, thanh_phan: [{ ten, chenh, topping?: [{ ten, so_phan }] }] }
 * — báo giá (chiTiet.combo) và sổ pos_don_combo (bill in lại đọc chữ LÚC BÁN). Tên món đọc từ dòng đơn (đã gồm cỡ, "Trà (L)"). */
function tomTatCombo(combos, orderItems) {
  return combos.map((c) => {
    const chinh = orderItems.filter((d) => d.combo_so === c.so && d.combo_ct);
    const thanh_phan = chinh.map((d, k) => {
      const viTri = orderItems.indexOf(d);
      const tp = orderItems.filter((t) => t.cha === viTri).map((t) => ({ ten: t.product_name, so_phan: t.so_phan }));
      return { ten: d.product_name, chenh: c.thanh_phan[k].chenh, ...(tp.length ? { topping: tp } : {}) };
    });
    return { so: c.so, id: c.ct.id, ten: c.ct.ten, so_luong: c.so_luong, gia: c.gia, chenh: c.chenh, gia_le: c.gia_le, tich_diem: c.ct.tich_diem, thanh_phan };
  });
}

/** Ghi sổ combo của đơn (chữ + giá BÁN THẬT) TRONG giao dịch ghi đơn — đơn quầy / App (orders.js) và đơn sàn (kenh/duLieu.js) cùng gọi. ds = tomTatCombo. */
async function ghiSoCombo(tx, orderId, ds, luc) {
  for (const c of ds) {
    await tx.run(`INSERT INTO pos_don_combo (order_id, combo_so, chuong_trinh_id, ten, so_luong, gia, chenh, gia_le, tich_diem, thanh_phan, luc)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [orderId, c.so, c.id, c.ten, c.so_luong, c.gia, c.chenh, c.gia_le, c.tich_diem ? 1 : 0, JSON.stringify(c.thanh_phan), luc]);
  }
}

/** Combo của NHIỀU đơn (một câu cho cả trang) → Map order_id → các combo — chữ + giá LÚC BÁN từ sổ pos_don_combo (đổi tên / giá combo sau không đổi
 *  bill, tem, chi tiết đơn). Đơn không combo không có trong Map. */
async function docComboNhieu(q, ids) {
  const so = (v) => Number(v) || 0;
  const ra = new Map();
  if (!ids.length) return ra;
  for (const c of await q.query(`SELECT order_id, combo_so, ten, so_luong, gia, chenh, gia_le, tich_diem, thanh_phan FROM pos_don_combo
      WHERE order_id IN (${ids.map(() => '?').join(',')}) ORDER BY combo_so`, ids)) {
    const id = Number(c.order_id);
    if (!ra.has(id)) ra.set(id, []);
    ra.get(id).push({ so: so(c.combo_so), ten: c.ten, so_luong: so(c.so_luong), gia: so(c.gia), chenh: so(c.chenh), gia_le: so(c.gia_le), tich_diem: !!so(c.tich_diem),
      thanh_phan: docJson(c.thanh_phan, []) });
  }
  return ra;
}
/** Combo của MỘT đơn. Đơn không combo → []. */
const docComboDon = async (q, orderId) => (await docComboNhieu(q, [orderId])).get(Number(orderId)) || [];

/** COMBO-1c — App gọi combo bằng MÃ chương trình: mã → { id, tich_diem }; mã lạ / không phải combo → không có trong Map (moCombo báo lỗi). */
async function docMaCombo(q, dsMa) {
  const ma = [...new Set(dsMa)];
  if (!ma.length) return new Map();
  return new Map((await q.query(`SELECT id, ma, tich_diem FROM pos_chuong_trinh WHERE kieu = 'combo' AND ma IN (${ma.map(() => '?').join(',')})`, ma))
    .map((c) => [c.ma, { id: Number(c.id), tich_diem: !!Number(c.tich_diem) }]));
}
/** Mã chương trình của từng combo trong MỘT đơn: combo_so → mã; chương trình đã xoá → không có trong Map. */
const docMaComboDon = async (q, orderId) => new Map((await q.query(
  'SELECT d.combo_so, c.ma FROM pos_don_combo d JOIN pos_chuong_trinh c ON c.id = d.chuong_trinh_id WHERE d.order_id = ?', [orderId])).map((r) => [Number(r.combo_so), r.ma]));

/** COMBO-1c: nơi chỉ liệt kê "tên · số lượng · ghi chú" (đơn giao, bill chờ thu) → mỗi combo MỘT dòng "Combo Sáng (Trà (L) [Trân châu x2] + Bánh)".
 *  `dong` = dòng pos_order_items của MỘT đơn theo id (cần id, product_name, quantity, notes, combo_so, dong_cha_id); dòng món lẻ giữ nguyên, đúng chỗ. */
function gomDongCombo(dong, combo = []) {
  const theoSo = new Map();
  for (const d of gomTopping(dong.filter((x) => x.combo_so != null))) theoSo.set(d.combo_so, [...(theoSo.get(d.combo_so) || []), d]);
  const tenMon = (d) => d.product_name + (d.topping.length ? ` [${d.topping.map((t) => `${t.dong.product_name}${t.so_phan > 1 ? ` x${t.so_phan}` : ''}`).join(', ')}]` : '');
  return dong.flatMap((d) => {
    if (d.combo_so == null) return [d];
    const ds = theoSo.get(d.combo_so);
    if (!ds) return [];   // dòng sau của combo đã gom
    theoSo.delete(d.combo_so);
    const c = combo.find((x) => x.so === Number(d.combo_so));
    return [{ ...d, product_name: `${c?.ten || 'Combo'} (${ds.map(tenMon).join(' + ')})`, quantity: c?.so_luong || d.quantity, notes: ds.map((x) => x.notes).filter(Boolean).join(', ') || null }];
  });
}

module.exports = { GIOI_HAN, docComboDon, docComboNhieu, docMaCombo, docMaComboDon, gomDongCombo, tomTatCombo, ghiSoCombo, chiaGiaCombo, laCombo, chuanO, kiemMon, giaLe, chupCombo, docComboChay, kemTen, moCombo, laDongCombo, chuanCo,
  boDauNoi, layComboCua };
