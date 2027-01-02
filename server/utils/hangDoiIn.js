/**
 * P17 — hàng đợi in: MỌI quy tắc của lệnh in nằm ở đây (routes/in.js chỉ nhận yêu cầu, kiểm quyền, gọi hàm).
 * Luật bản mẫu (ban_mau_pos/DAC_TA.md): lệnh in không bao giờ mất (trạm tắt → chờ, bật lại tự in); máy báo lỗi → KHÔNG tự in lại, người bấm
 * "In lại"; tờ in lại ghi "IN LẠI · LẦN n". Bảng ở bước 059 (pos_lenh_in, pos_tram_in).
 * Thứ tự nhận (B1): đơn đang in dở → đơn quầy → đơn App; cùng nhóm theo id. "Tạm dừng in đơn App" chỉ giữ lệnh App lại (B4).
 * Đơn App vào hàng LƯỜI (themDonApp): mỗi lần trạm hỏi việc / quầy xem tóm tắt — một truy vấn phủ MỌI đường trả tiền của App, không móc vào route.
 */
const net = require('net');
const path = require('path');
const { pathToFileURL } = require('url');
const { query, queryOne, run } = require('../database');
const { getNow, truGiay, soHdCuaMa } = require('./helpers');
const { soHoaDonKeTiep, ghiLogHoaDon, demLanIn } = require('./soHoaDonIn');

const LOAI = ['bill', 'tem', 'pha_che'];   // tờ QUẦY gửi được (quayGuiIn)
// VIEC-DUYET-1: 'gift' = phiếu gift card in lại đã được DUYỆT (server/viec) — chỉ thêm bằng themLenhGift; order_id = đơn bán thẻ, to_so = id thẻ, lan = lần in
// của thẻ (UNIQUE cũ chặn in đôi), nguon 'quay'. Tờ mang mã đầy đủ: không có trên màn Trạm in / thanh báo (danhSach, tomTat), không In lại, không in tay.
// TRAM-GON-1: "Học lại khổ tem" = lệnh THỬ loại HOC_KHO (order ID_THU, nguon 'thu': cùng hàng đợi, giới hạn một lệnh chờ, hạn chờ, In lại). KHÔNG nằm
// trong LOAI (themDonApp / quayGuiIn chỉ tạo tờ thật). Trạm chỉ nhận khi CHÍNH lượt hỏi đó báo ho_tro có HOC_KHO — trạm cũ chưa cài lại không bao giờ
// nhận lệnh nó không hiểu. Cột pos_tram_in.ho_tro (bước 075) giữ lần báo gần nhất để màn Trạm in biết làm mờ nút.
const HOC_KHO = 'hoc_kho';
// TRAM-HOC-2: lệnh học khổ có CÁCH (máy tem thật bỏ qua GAPDETECT không tham số) — trạm dựng byte theo tên cách (tram_in/may_in.js, CÙNG danh sách
// + thứ tự = "Cách 1, 2, 3" của client/src/utils/tramIn.js). Lệnh lưu SỐ cách ở cột so_lan_in (lệnh thử không có lần in bill; NULL = nút chính = cách
// mặc định LÚC trạm nhận — đổi CACH_HOC_KHO_MAC_DINH là đổi cách của nút chính, không cài lại trạm). Chỉ trạm báo HOC_KHO_CACH mới nhận cách / lệnh có cách.
const HOC_KHO_CACH = 'hoc_kho_cach';
const CACH_HOC_KHO = ['gapdetect_so', 'gapdetect', 'autodetect'];
const CACH_HOC_KHO_MAC_DINH = 'gapdetect_so';
const HO_TRO = [HOC_KHO, HOC_KHO_CACH];   // khả năng trạm được báo (chữ lạ bỏ qua)
const LOAI_TRAM = [...LOAI, 'gift', HOC_KHO];
const KHONG_GIFT = "loai <> 'gift'";
const MAY_CUA = { bill: 'bill', tem: 'tem', pha_che: 'pc' };   // loại tờ → máy in (chế độ 3 máy: phiếu pha chế ra máy bill thứ hai ở chỗ pha)
const CHE_DO = [2, 3];                    // 2 máy: bill + tem, phiếu pha chế ra máy bill · 3 máy: phiếu pha chế ra máy riêng ('pc')
const TRAM_TAT_GIAY = 30;                 // trạm im quá chừng này → "Trạm in đang tắt" (trạm báo mỗi NHIP_BAO_GIAY)
const NHIP_BAO_GIAY = 5;                  // trạm hỏi việc + báo trạng thái máy theo nhịp này (A3: ≤ 15 s)
const DANG_IN_TOI_DA_GIAY = 120;          // lệnh đã nhận mà trạm không báo kết quả → lỗi (có thể đã ra nửa tờ — không tự in lại)
const SO_LIEN_TOI_DA = 2;                 // bill: liên khách + liên lưu (client/src/utils/hoaDon.js danhSachTo)
const TT_MAY = ['san_sang', 'het_giay', 'ket_giay', 'nap_mo', 'loi', 'mat_ket_noi'];
const DON_CON = "o.status NOT IN ('cancelled', 'refunded')";   // cùng danh sách với utils/donApp.js DON_CON
const NOI_BO = /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/;   // ba dải IPv4 nội bộ — cùng dải với tram_in/tim_may.js
// IN-THU-1: lệnh in thử = order_id ID_THU + nguon 'thu' — không đổi bảng; không đơn thật nào có id 0 (AUTOINCREMENT bắt đầu từ 1).
const ID_THU = 0;
const THU_CHO_TOI_DA_GIAY = 300;          // lệnh thử chờ quá chừng này (trạm tắt) → bỏ: tờ thử không được nằm chờ rồi tự ra giấy lúc nào không hay
// TRAM-GON-1: màn Trạm in nhận lệnh đã xong của SO_DON_XONG đơn gần nhất (mỗi lệnh thử tính một "đơn"), chọn trong CUA_SO_XONG lệnh đã xong mới nhất
// (cửa sổ giới hạn số dòng đọc mỗi nhịp 5 s — Turso tính theo dòng đọc); đơn đã chọn thì lấy ĐỦ mọi lệnh xong của nó.
const SO_DON_XONG = 30;
const CUA_SO_XONG = 200;

const so = (v) => Math.round(Number(v) || 0);
/** Có lệnh SAU cùng tờ với dòng `L` (cùng đơn + loại; cùng ly, hoặc lệnh cả đơn) thoả `dk` — lệnh đó in lại thay dòng L. Dùng trong câu SQL. */
// LAM-LAI-1: lệnh làm lại (to_so < 0 = −id lượt) là tờ RIÊNG — tờ cả đơn (to_so 0) in sau không thay nó, và nó không thay tờ nào của đơn
const lenhSauCungTo = (L, dk) => `EXISTS (SELECT 1 FROM pos_lenh_in m WHERE m.order_id = ${L}.order_id AND m.loai = ${L}.loai
  AND (m.to_so = ${L}.to_so OR (m.to_so = 0 AND ${L}.to_so >= 0)) AND m.id > ${L}.id${dk ? ` AND ${dk}` : ''})`;
const docJson = (s, macDinh) => { try { const x = JSON.parse(s || ''); return x && typeof x === 'object' ? x : macDinh; } catch { return macDinh; } };

/** Dòng cấu hình trạm (id = 1); chưa có → mặc định (không khoá, 2 máy). */
async function docTram() {
  const r = await queryOne('SELECT * FROM pos_tram_in WHERE id = 1');
  return { ma_bam: r?.ma_bam || null, tao_luc: r?.tao_luc || null, tao_boi: r?.tao_boi || null, bat_tu: r?.bat_tu || null,
    che_do: CHE_DO.includes(so(r?.che_do)) ? so(r.che_do) : 2, ip: docJson(r?.ip, {}), may: docJson(r?.may, {}), mac: docJson(r?.mac, {}),
    bao_luc: r?.bao_luc || null, tam_dung_app: so(r?.tam_dung_app) === 1, ho_tro: [].concat(docJson(r?.ho_tro, [])) };
}
const tramSong = (t) => !!t.bao_luc && t.bao_luc > truGiay(TRAM_TAT_GIAY);
/** MỘT chỗ quyết định "loại tờ → máy" theo chế độ: 3 máy = máy riêng; 2 máy = phiếu pha chế ra máy BILL (liên cắt rời). Mọi chế độ đều in đủ ba loại tờ. */
const mayCuaTo = (loai, cheDo) => ((loai === 'pha_che' && cheDo !== 3) || loai === 'gift' ? 'bill'   // gift: khổ 80 mm máy bill
  : loai === HOC_KHO ? 'tem' : MAY_CUA[loai]);

/** Thêm lệnh in cho MỘT tờ. lan = lớn nhất của cùng tờ + 1; lan > 1 luôn là in lại. UNIQUE → hai lượt đua chỉ một lượt ghi được.
 *  LAM-LAI-1: tờ làm lại (to_so âm) đếm "LẦN n" theo CHÍNH tờ đó (số lần đã có = lan lớn nhất), không theo bill của đơn. */
async function themMot(orderId, { loai, toSo = 0, soLien = 1, inLai = false, nguon, nguoi, soLanIn = null }) {
  const cu = so((await queryOne('SELECT MAX(lan) AS m FROM pos_lenh_in WHERE order_id = ? AND loai = ? AND to_so = ?', [orderId, loai, toSo]))?.m);
  const lan = cu + 1;
  const r = await run(`INSERT OR IGNORE INTO pos_lenh_in (order_id, loai, to_so, so_lien, lan, in_lai, nguon, tao_luc, tao_boi, so_lan_in)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [orderId, loai, toSo, soLien, lan, inLai || lan > 1 ? 1 : 0, nguon, getNow(), nguoi, toSo < 0 ? cu : soLanIn]);
  return r.changes === 1 ? Number(r.lastInsertRowid) : null;
}

/**
 * Quầy gửi in (cả lần đầu và in lại bất kỳ — B4b). `loai` = các loại tờ đã chọn; `soLien` = số liên bill của đơn này; `tem` = các ly chọn
 * in lại (bỏ trống = cả đơn). Trả { loi } (mã + câu) hoặc { ids }. Kiểm hợp lệ ở đây — màn hình chỉ gửi lựa chọn.
 */
async function quayGuiIn(orderId, { loai, soLien, tem, inLai }, nguoi) {
  const t = await docTram();
  const o = await queryOne('SELECT id FROM pos_orders WHERE id = ?', [orderId]);
  if (!o) return { loi: [404, 'KHONG_THAY_DON', 'Không tìm thấy đơn hàng'] };
  const chon = Array.isArray(loai) ? [...new Set(loai)] : [];
  if (!chon.length || chon.some((l) => !LOAI.includes(l))) return { loi: [400, 'LOAI_TO_SAI', 'Chọn ít nhất một tờ: bill, tem hoặc phiếu pha chế'] };
  const lien = soLien === undefined ? 1 : Number(soLien);
  if (!Number.isInteger(lien) || lien < 1 || lien > SO_LIEN_TOI_DA) return { loi: [400, 'SO_LIEN_SAI', `Số liên bill từ 1 đến ${SO_LIEN_TOI_DA}`] };
  const soLy = so((await queryOne('SELECT COALESCE(SUM(quantity), 0) AS n FROM pos_order_items WHERE order_id = ? AND dong_cha_id IS NULL', [orderId]))?.n);
  const dsTem = tem === undefined || tem === null ? [0] : Array.isArray(tem) ? [...new Set(tem)] : null;
  if (!dsTem || !dsTem.length || dsTem.some((k) => !Number.isInteger(k) || k < 0 || k > soLy)) return { loi: [400, 'TEM_SAI', 'Ly chọn in tem không có trong đơn'] };
  const ids = [];
  const soLanIn = await demLanIn(orderId);   // chốt MỘT lần cho cả lượt: mọi tờ cùng "LẦN n"
  for (const l of chon) {
    for (const toSo of l === 'tem' ? dsTem : [0]) {
      const id = await themMot(orderId, { loai: l, toSo, soLien: l === 'bill' ? lien : 1, inLai: !!inLai, nguon: 'quay', nguoi, soLanIn });
      if (id) ids.push(id);
    }
  }
  return { ids };
}

/**
 * IN-THU-1: thêm MỘT lệnh thử cho `loai`. Tối đa một lệnh chờ / đang in mỗi loại — điều kiện nằm TRONG câu ghi (hai người bấm cùng lúc chỉ một lệnh vào);
 * `lan` tính trong chính câu (UNIQUE chặn lượt đua còn lại). Trả id hoặc null (đang chờ). Không đơn, không "in lại", không đếm lần in.
 */
async function themThu(loai, nguoi, soCach = null) {
  const r = await run(`INSERT OR IGNORE INTO pos_lenh_in (order_id, loai, to_so, so_lien, lan, in_lai, nguon, tao_luc, tao_boi, so_lan_in)
    SELECT ?, ?, 0, 1, (SELECT COALESCE(MAX(lan), 0) + 1 FROM pos_lenh_in WHERE order_id = ? AND loai = ? AND to_so = 0), 0, 'thu', ?, ?, ?
    WHERE NOT EXISTS (SELECT 1 FROM pos_lenh_in WHERE order_id = ? AND loai = ? AND trang_thai IN ('cho', 'dang_in'))`,
  [ID_THU, loai, ID_THU, loai, getNow(), nguoi, soCach, ID_THU, loai]);
  return r.changes === 1 ? Number(r.lastInsertRowid) : null;
}
const DANG_CHO_THU = [409, 'DANG_CHO_IN_THU', 'Đang chờ in thử loại này — đợi tờ ra rồi bấm lại'];
const DANG_CHO_HOC = [409, 'DANG_CHO_HOC_KHO', 'Đang chờ học khổ tem — đợi máy tem chạy xong rồi bấm lại'];
const CHUA_HO_TRO = [409, 'TRAM_CHUA_HO_TRO', 'Cần cài lại trạm in để dùng nút này (Trạm in › Cài đặt trạm in › tải bộ cài)'];
const CACH_SAI = [400, 'CACH_HOC_KHO_SAI', 'Cách học khổ tem không có trong danh sách'];
const dangChoThu = (loai) => (loai === HOC_KHO ? DANG_CHO_HOC : DANG_CHO_THU);
/**
 * TRAM-GON-1: MỘT vị từ cho nút "Học lại khổ tem" và "In lại" lệnh học khổ — trạm (lần báo gần nhất) có hiểu loại lệnh thử này không.
 * TRAM-HOC-2: lệnh có cách (soCach ≥ 1) còn cần trạm hiểu cách.
 */
async function tramHieu(loai, soCach = null) {
  if (loai !== HOC_KHO) return true;
  const { ho_tro: ho } = await docTram();
  return ho.includes(HOC_KHO) && (!soCach || ho.includes(HOC_KHO_CACH));
}

/** IN-THU-1: quầy bấm "In thử <loại>" (TRAM-GON-1: hoặc "Học lại khổ tem" = loại HOC_KHO). Chưa bật trạm → như POST /lenh (route kiểm). Trả { loi } hoặc { ids }. */
async function quayGuiThu(loai, nguoi, cach) {
  if (!LOAI.includes(loai) && loai !== HOC_KHO) return { loi: [400, 'LOAI_TO_SAI', 'Chọn một loại tờ: bill, tem hoặc phiếu pha chế'] };
  // TRAM-HOC-2: `cach` tuỳ chọn, CHỈ cho học khổ, CHỈ tên trong danh sách trắng → số cách 1..n (không gửi = nút chính, NULL)
  const soCach = cach === undefined ? null : loai === HOC_KHO && CACH_HOC_KHO.includes(cach) ? CACH_HOC_KHO.indexOf(cach) + 1 : 0;
  if (soCach === 0) return { loi: CACH_SAI };
  if (!(await tramHieu(loai, soCach))) return { loi: CHUA_HO_TRO };
  await donHang();   // lệnh thử chờ quá hạn phải được bỏ TRƯỚC khi đếm "đang chờ"
  const id = await themThu(loai, nguoi, soCach);
  return id ? { ids: [id] } : { loi: dangChoThu(loai) };
}

/** Cài đặt in (invoice_print_set) → loại tờ có đang bật không; chưa cài = bật — cùng mặc định với client/src/utils/inPhieu.js docBoIn. */
const batTheo = (giaTri) => { const boIn = docJson(giaTri, {}); return (l) => (boIn[l]?.bat === undefined ? true : !!boIn[l].bat); };
/** LAM-LAI-1: tờ của lượt làm lại = phiếu pha chế + tem, chỉ loại đang bật ở Cài đặt in. */
const loaiLamLai = async (q) => ['pha_che', 'tem'].filter(batTheo((await q.queryOne("SELECT value FROM pos_settings WHERE key = 'invoice_print_set'"))?.value));

/**
 * Đơn App đã trả (sau mốc bat_tu), chưa huỷ / hoàn, chưa có lệnh nào → thêm lệnh theo Cài đặt in (invoice_print_set, invoice_so_to).
 * Cài đặt tắt MỌI loại tờ → dời mốc tới bây giờ: đơn App trả lúc đó không in, bật lại cũng không in bù cả loạt đơn đã phục vụ.
 */
async function themDonApp(t) {
  if (!t.bat_tu) return;
  const st = {};
  for (const r of await query("SELECT key, value FROM pos_settings WHERE key IN ('invoice_print_set', 'invoice_so_to')")) st[r.key] = r.value;
  const loaiIn = LOAI.filter(batTheo(st.invoice_print_set));
  if (!loaiIn.length) { await run('UPDATE pos_tram_in SET bat_tu = ? WHERE id = 1', [getNow()]); return; }
  const ds = await query(`SELECT o.id FROM pos_don_app a JOIN pos_phien_thanh_toan p ON p.id = a.phien_id JOIN pos_orders o ON o.id = p.order_id
    WHERE p.trang_thai = 'da_thu' AND p.luc_chot >= ? AND ${DON_CON} AND NOT EXISTS (SELECT 1 FROM pos_lenh_in l WHERE l.order_id = o.id AND l.${KHONG_GIFT} AND l.to_so >= 0)
    ORDER BY o.id LIMIT 20`, [t.bat_tu]);
  const soLien = so(st.invoice_so_to) === 1 ? 1 : 2;                         // cùng mặc định với client/src/utils/hoaDon.js soToTuCaiDat
  for (const d of ds) {
    for (const l of loaiIn) await themMot(d.id, { loai: l, soLien: l === 'bill' ? soLien : 1, nguon: 'app', nguoi: 'Đơn App' });
  }
}

/**
 * Dọn hàng (chạy trước mỗi lần đọc hàng — tramNhan, tomTat, kể cả khi khoá đã thu hồi): lệnh đang in mà trạm im quá DANG_IN_TOI_DA_GIAY →
 * lỗi MAT_KET_NOI (không tự in lại); lệnh chờ / lỗi của đơn đã xoá → bỏ; lệnh lỗi mà đã có lệnh SAU cùng tờ KẾT THÚC (in xong, lỗi, in tay,
 * bỏ) → bỏ — lệnh sau đến từ nút "In lại" hay in lại từ Lịch sử đơn đều như nhau. Lệnh sau còn chờ / đang in → lệnh lỗi GIỮ nguyên: thanh đỏ
 * ở quầy còn tới khi in lại xong (B2). Lệnh THỬ (IN-THU-1, không có đơn) không bị bỏ vì "đơn đã xoá"; riêng nó chờ quá
 * THU_CHO_TOI_DA_GIAY (trạm tắt) → bỏ với THU_QUA_HAN để tờ thử không nằm chờ rồi tự ra giấy.
 */
async function donHang() {
  await run(`UPDATE pos_lenh_in SET trang_thai = 'loi', ma_loi = 'MAT_KET_NOI', xong_luc = ? WHERE trang_thai = 'dang_in' AND nhan_luc < ?`,
    [getNow(), truGiay(DANG_IN_TOI_DA_GIAY)]);
  await run(`UPDATE pos_lenh_in SET trang_thai = 'bo', ma_loi = 'DON_DA_XOA', xong_luc = ? WHERE trang_thai IN ('cho', 'loi') AND nguon <> 'thu'
    AND NOT EXISTS (SELECT 1 FROM pos_orders o WHERE o.id = pos_lenh_in.order_id)`, [getNow()]);
  await run(`UPDATE pos_lenh_in SET trang_thai = 'bo', ma_loi = 'THU_QUA_HAN', xong_luc = ? WHERE nguon = 'thu' AND trang_thai = 'cho' AND tao_luc < ?`,
    [getNow(), truGiay(THU_CHO_TOI_DA_GIAY)]);
  await run(`UPDATE pos_lenh_in SET trang_thai = 'bo' WHERE trang_thai = 'loi'
    AND ${lenhSauCungTo('pos_lenh_in', "m.trang_thai NOT IN ('cho', 'dang_in')")}`);
}

/** Cài đặt hoá đơn + quán — trạm vẽ khuôn tờ từ đây (đơn thật và đơn mẫu cùng đọc). */
async function docCaiDatIn() {
  const settings = {};
  // CHU-KHACH-1: + chu_khach_* (chữ khách đọc trên bill / tem) — thiếu thì trạm in in chữ mặc định trong khi quầy in chữ đã sửa
  for (const r of await query("SELECT key, value FROM pos_settings WHERE key LIKE 'invoice\\_%' ESCAPE '\\' OR key LIKE 'store\\_%' ESCAPE '\\' OR key LIKE 'chu\\_khach\\_%' ESCAPE '\\'")) settings[r.key] = r.value;
  return settings;
}

const FILE_IN_PHIEU = path.join(__dirname, '..', '..', 'client', 'src', 'utils', 'inPhieu.js');
let napInPhieu = null;
/**
 * TRAM-GON-1: dữ liệu lệnh học khổ = khổ tem đang cài — docBoIn của quầy (một nguồn với đường in tem; nạp bằng import() như utils/dongHoaDon.js).
 * TRAM-HOC-2: trạm hiểu cách (`guiCach`) → thêm `cach` (số cách của lệnh, NULL = mặc định); trạm cũ nhận đúng dạng cũ { kho }.
 */
async function duLieuHocKho(soCach, guiCach) {
  const { docBoIn } = await (napInPhieu ||= import(pathToFileURL(FILE_IN_PHIEU).href).catch((e) => { napInPhieu = null; throw e; }));
  const { rong, cao, khe } = docBoIn(await docCaiDatIn()).tem;
  return { kho: { rong, cao, khe }, ...(guiCach ? { cach: CACH_HOC_KHO[soCach - 1] || CACH_HOC_KHO_MAC_DINH } : {}) };
}

/**
 * IN-THU-1: dữ liệu MẪU cho lệnh thử — đúng dạng duLieuVe (order + hoa_don + settings + nhom) cộng `thu: true` để trang vẽ (client/src/pages/TramIn/
 * VeTrang.jsx) ghi chữ "IN THỬ — KHÔNG PHẢI ĐƠN". Cố định: 1 ly trà 2 phần (topping + ghi chú) + 1 nước ép, giá mẫu; tên quán / khuôn bill là cài đặt thật.
 */
async function duLieuThu() {
  const settings = await docCaiDatIn();
  const gio = getNow();
  const dong = (id, ten, sl, gia, kem = {}) => ({ id, product_id: 0, product_code: `THU-${id}`, product_name: ten, quantity: sl, unit_price: gia, total_price: sl * gia,
    notes: '', dong_cha_id: null, ...kem });
  const items = [dong(1, 'Trà dưỡng nhan', 2, 48000, { notes: 'Ít đường, không đá' }), dong(2, 'Nếp cẩm', 2, 5000, { dong_cha_id: 1 }), dong(3, 'Nước ép cam', 1, 24000)];
  const tong = items.reduce((s, m) => s + m.total_price, 0);
  const order = { id: ID_THU, code: 'IN-THU', created_at: gio, created_by: 'In thử', customer_name: 'Khách lẻ', customer_phone: null, status: 'completed',
    payment_status: 'paid', payment_method: 'cash', subtotal: tong, total: tong, cash_amount: tong, cash_received: tong, change_amount: 0, items };
  const mon = (m, cha) => ({ so_luong: m.quantity, ten: m.product_name, ghi_chu: m.notes, gia_goc: m.unit_price, gia_hang: null, thanh_tien_goc: m.total_price, thanh_tien: m.total_price,
    ...(cha === undefined ? {} : { topping_cua: cha, so_phan: 1 }) });
  const hoa_don = {
    quan: { ten: settings.store_name || '', dia_chi: settings.store_address || '', sdt: settings.store_phone || '' },
    don: { id: ID_THU, code: order.code, so_bill: 'THỬ', gio, nhan_vien: order.created_by, trang_thai: 'completed', thanh_toan_trang_thai: 'paid', ma_gd: null },
    khach: { ten: 'Khách lẻ', sdt_che: '', la_khach_le: true, hang: null, phan_tram: null },
    mon: [mon(items[0]), mon(items[1], 0), mon(items[2])],
    tien: { gia_goc: tong, giam_hang: 0, giam_flash: 0, giam_ma: 0, ma_giam: null, phi_giao: 0, tong },
    thanh_toan: [{ loai: 'tien_mat', so_tien: tong }], khach_dua: tong, tra_lai: 0, diem: null, ma_nhan_diem: null, so_lan_in: 0, giao: null,
    tem: { goi: 'Chị Lan', nhan: 'quay' },   // TEM-LY-2: tên mẫu
  };
  return { order, hoa_don, settings, nhom: {}, thu: true };
}

/** Dữ liệu để trạm VẼ đúng một lệnh — chỉ đơn của lệnh đó (khoá trạm không đọc được gì khác). Lệnh thử → đơn mẫu. */
async function duLieuVe(orderId) {
  if (orderId === ID_THU) return duLieuThu();
  const { hoaDonCuaQuay } = require('../routes/hoaDon');   // nạp muộn: routes/hoaDon nạp signup-codes → tránh vòng nạp lúc khởi động
  const o = await queryOne('SELECT * FROM pos_orders WHERE id = ?', [orderId]);
  if (!o) return null;
  const items = await query('SELECT * FROM pos_order_items WHERE order_id = ? ORDER BY id', [orderId]);
  const settings = await docCaiDatIn();
  const ma = [...new Set(items.map((m) => m.product_code).filter(Boolean))];
  const nhom = ma.length ? Object.fromEntries((await query(`SELECT code, category FROM pos_products WHERE code IN (${ma.map(() => '?').join(',')})`, ma))
    .map((p) => [p.code, p.category])) : {};
  const hoaDon = await hoaDonCuaQuay(o);
  // KENH-1a: đơn sàn mang khối `kenh` của hoá đơn (tiền tố + mã sàn) — tem / phiếu pha chế in ô số "GF <mã sàn>" như đường in trình duyệt (GET /orders)
  // COMBO-1b: `combo` chỉ có ở đơn có combo — tem ly trong combo ghi thêm tên combo (cùng khoá với GET /orders/:id)
  return { order: { ...o, items, ...(hoaDon.kenh ? { kenh: hoaDon.kenh } : {}), ...(hoaDon.combo ? { combo: hoaDon.combo } : {}) }, hoa_don: hoaDon, settings, nhom };
}

const ipNoiBo = (ip) => typeof ip === 'string' && net.isIPv4(ip) && NOI_BO.test(ip);
/** MAC một máy thật: chuỗi dạng chuẩn trạm gửi (HOA, hai chấm), không 00…, không quảng bá / multicast (bit thấp của byte đầu). */
const macHopLe = (m) => typeof m === 'string' && /^([0-9A-F]{2}:){5}[0-9A-F]{2}$/.test(m) && m !== '00:00:00:00:00:00' && !(parseInt(m, 16) & 1);

/** VIEC-DUYET-1: dữ liệu vẽ MỘT tờ gift card (thẻ `theId`) — mã đầy đủ chỉ ra ở đây, cho trạm (khoá trạm). `lan` = lần in chốt lúc tạo lệnh
 *  (≥ 2 → tờ có "IN LẠI · LẦN n"). Thẻ không còn → null. */
async function duLieuGift(theId, lan) {
  const gift = await require('./giftCard').theChoTram(theId);   // nạp muộn: giftCard → wallets → … không nạp file này lúc khởi động
  if (!gift) return null;
  const st = await queryOne("SELECT value FROM pos_settings WHERE key = 'store_name'");
  return { gift: { ...gift, lan_in: lan }, ten_quan: st?.value || null };
}

/** LAM-LAI-1: dữ liệu vẽ tờ làm lại (lượt `id`) — đơn gốc nhưng items = CHỈ các ly làm lại (dòng món × số ly + topping theo tỉ lệ) và khối
 *  `lam_lai` (người, giờ, lý do từng dòng — lý do / tên món lấy cột chụp của lượt; tên, cỡ, topping của ly lấy dòng đơn hiện tại). Lượt / đơn không còn → null. */
async function duLieuLamLai(id) {
  const l = await queryOne('SELECT * FROM kho_lam_lai WHERE id = ?', [id]);
  const ve = l ? await duLieuVe(l.don_hang_id) : null;
  if (!ve) return null;
  const { LY_DO, lyLamLai } = require('../kho/lamLai');   // nạp muộn: kho/lamLai nạp file này
  const dong = await query('SELECT * FROM kho_lam_lai_dong WHERE lam_lai_id = ? ORDER BY id', [id]);
  // COMBO-1b: ghi chú của combo chỉ nằm ở món đầu — làm lại món khác của combo cũng phải mang ghi chú đó ra tem / phiếu
  const chuCombo = (i) => ve.order.items.find((x) => x.combo_so === i.combo_so && x.notes)?.notes;
  const items = lyLamLai(dong, ve.order.items)   // MỘT công thức với phần trừ kho
    .map((i) => (i.combo_so != null && i.dong_cha_id == null && chuCombo(i) ? { ...i, notes: chuCombo(i) } : i));
  const lamLai = { id: Number(l.id), nguoi: l.nguoi, luc: l.duyet_luc || l.luc, dong: dong.map((d) => ({ dong_id: Number(d.dong_id), ten: d.ten_mon,
    so_ly: Number(d.so_ly), ly_do: d.ly_do, ly_do_chu: d.ly_do === 'khac' ? d.ghi_chu : LY_DO[d.ly_do], ghi_chu: d.ghi_chu })) };
  return { ...ve, order: { ...ve.order, items, lam_lai: lamLai } };
}

/** LAM-LAI-1: trạm bật → lệnh phiếu pha chế + tem (loại đang bật ở Cài đặt in) của lượt `id`, TRONG giao dịch làm lại (cùng thành / cùng huỷ).
 *  to_so = −id (tờ riêng, không đụng khoá tờ của đơn). Trạm chưa bật → false (quầy in bằng trình duyệt — inTrinhDuyetLamLai). */
async function themLenhLamLai(tx, { orderId, id, nguoi }) {
  if (!(await tx.queryOne('SELECT ma_bam FROM pos_tram_in WHERE id = 1'))?.ma_bam) return false;
  for (const loai of await loaiLamLai(tx)) {
    await tx.run(`INSERT OR IGNORE INTO pos_lenh_in (order_id, loai, to_so, so_lien, lan, in_lai, nguon, tao_luc, tao_boi, so_lan_in)
      VALUES (?, ?, ?, 1, 1, 0, 'quay', ?, ?, 0)`, [orderId, loai, -id, getNow(), nguoi]);   // OR IGNORE: hai lần xếp đua (xepLenhLamLaiChuaIn) → một bộ
  }
  return true;
}

/** LAM-LAI-1 (luật in 5 — lệnh không bao giờ mất): trạm ĐANG bật mà lượt ĐÃ LÀM chưa có lệnh nào (làm / duyệt lúc trạm chưa bật, chưa in trình duyệt)
 *  → xếp lệnh cho trạm. Có lệnh rồi / không phải lượt đã làm / trạm tắt → null. → { so_to } (loại tờ đang bật ở Cài đặt in). */
async function xepLenhLamLaiChuaIn(id, nguoi) {
  const l = await queryOne("SELECT id, don_hang_id FROM kho_lam_lai WHERE id = ? AND trang_thai = 'da_lam'", [id]);
  if (!l || await queryOne('SELECT 1 AS c FROM pos_lenh_in WHERE order_id = ? AND to_so = ? LIMIT 1', [l.don_hang_id, -id])) return null;
  return (await themLenhLamLai({ queryOne, run }, { orderId: Number(l.don_hang_id), id, nguoi })) ? { so_to: (await loaiLamLai({ queryOne })).length } : null;
}

/** LAM-LAI-1: trạm CHƯA bật (đường gọi kiểm — duongLamLai) — mỗi lần quầy in tờ làm lại bằng trình duyệt ghi một lần in mỗi loại tờ (lệnh 'in_tay',
 *  to_so = −id) để tờ sau ghi đúng "IN LẠI · LẦN n" (luật 4). Đếm THEO TỪNG LOẠI TỜ như trạm (themMot: order_id + loai + to_so); lần in tính NGAY trong
 *  câu ghi (một câu = nguyên tử) → hai lần bấm đua nhau ra hai lần khác nhau, không trùng. Chỉ lượt ĐÃ LÀM → khác: null.
 *  → { du_lieu, to: [{ loai, lan, in_lai }] } (loại tờ đang bật ở Cài đặt in; tắt cả → to rỗng). */
async function inTrinhDuyetLamLai(id, nguoi) {
  const l = await queryOne("SELECT id, don_hang_id FROM kho_lam_lai WHERE id = ? AND trang_thai = 'da_lam'", [id]);
  const du = l ? await duLieuLamLai(id) : null;
  if (!du) return null;
  const to = [];
  for (const loai of await loaiLamLai({ queryOne })) {
    const r = await run(`INSERT INTO pos_lenh_in (order_id, loai, to_so, so_lien, lan, in_lai, nguon, tao_luc, tao_boi, so_lan_in, trang_thai, xu_ly_boi, xong_luc)
      SELECT ?, ?, ?, 1, m + 1, m > 0, 'quay', ?, ?, m, 'in_tay', ?, ? FROM (SELECT COALESCE(MAX(lan), 0) AS m FROM pos_lenh_in WHERE order_id = ? AND loai = ? AND to_so = ?)`,
      [l.don_hang_id, loai, -id, getNow(), nguoi, nguoi, getNow(), l.don_hang_id, loai, -id]);
    const lan = so((await queryOne('SELECT lan FROM pos_lenh_in WHERE id = ?', [Number(r.lastInsertRowid)]))?.lan);
    to.push({ loai, lan, in_lai: lan > 1 });
  }
  return { du_lieu: du, to };
}

/** VIEC-DUYET-1: lệnh in MỘT tờ gift card đã duyệt, TRONG giao dịch duyệt (tx) — duyệt và lệnh in cùng thành / cùng huỷ. → id lệnh. */
async function themLenhGift(tx, { orderId, theId, lan, nguoi }) {
  const r = await tx.run(`INSERT INTO pos_lenh_in (order_id, loai, to_so, so_lien, lan, in_lai, nguon, tao_luc, tao_boi, so_lan_in)
    VALUES (?, 'gift', ?, 1, ?, ?, 'quay', ?, ?, ?)`, [orderId, theId, lan, lan > 1 ? 1 : 0, getNow(), nguoi, lan]);
  return Number(r.lastInsertRowid);
}

/**
 * TRAM-MAC-1 — trạm báo `dia_chi` = { bill: { ip, mac, tu } } (tu = IP POS đang lưu mà trạm dựa vào). Từng máy:
 *   ip nội bộ + MAC hợp lệ + tu = IP đang lưu (sửa tay sau lúc trạm hỏi → bỏ) mới xét; cùng IP: chưa có MAC → HỌC; MAC khác → cảnh báo `canh`, KHÔNG đè;
 *   IP khác + MAC trùng → ĐỔI IP (máy khác đang cùng IP cũ — cùng một máy thật, vd pc = bill — đổi theo), ghi `doi`. KHÔNG tự đổi khi máy còn cảnh báo
 *   `canh` (chủ quán vừa đổi vai / thay máy) hoặc IP mới đang là IP lưu của máy KHÁC MAC — để chủ quán sửa tay.
 * Ghi một câu có điều kiện ip + mac như lúc đọc: đua với PUT /tram thì sửa tay thắng.
 */
async function hocDiaChi(bao) {
  if (!bao || typeof bao !== 'object' || !Object.keys(bao).length) return;
  const r = await queryOne('SELECT ip, mac FROM pos_tram_in WHERE id = 1');
  if (!r) return;
  const ip = docJson(r.ip, {});
  const mac = docJson(r.mac, {});
  let doi = false;
  for (const k of Object.values(MAY_CUA)) {
    const b = bao[k];
    if (!b || !ipNoiBo(b.ip) || !macHopLe(b.mac) || !ip[k] || b.tu !== ip[k]) continue;
    const m = { ...mac[k] };
    if (b.ip === ip[k]) {
      if (!m.mac) m.mac = b.mac;
      else if (m.mac === b.mac) { if (!m.canh) continue; delete m.canh; }
      else if (m.canh?.mac === b.mac) continue;
      else m.canh = { mac: b.mac, ip: b.ip, luc: getNow() };
    } else if (m.mac === b.mac && !m.canh && !Object.keys(ip).some((x) => ip[x] === b.ip && mac[x]?.mac !== b.mac)) {
      const cu = ip[k];
      for (const x of Object.keys(ip)) if (ip[x] === cu) ip[x] = b.ip;
      m.doi = { cu, moi: b.ip, luc: getNow() };
    } else continue;
    mac[k] = m;
    doi = true;
  }
  if (doi) await run('UPDATE pos_tram_in SET ip = ?, mac = ? WHERE id = 1 AND ip = ? AND mac = ?', [JSON.stringify(ip), JSON.stringify(mac), r.ip, r.mac]);
}

/**
 * Trạm hỏi việc + báo trạng thái máy (một yêu cầu — A3). `may` = { bill: 'san_sang' | … }; `diaChi` = cặp IP / MAC máy in (hocDiaChi — lỗi chỉ ghi log,
 * không chặn in: việc phụ không kéo đổ đường chính). Trả cấu hình + MỘT lệnh (hoặc null) cho máy đang sẵn
 * sàng. Nhận bằng câu ghi có điều kiện trang_thai = 'cho' + kiểm changes — hai lượt hỏi cùng lúc không nhận trùng lệnh.
 */
async function tramNhan(may, diaChi, hoTro) {
  try { await hocDiaChi(diaChi); } catch (e) { console.error('In TRAM-MAC-1 học địa chỉ:', e.message); }
  const trang = {};
  for (const k of Object.values(MAY_CUA)) if (TT_MAY.includes(may?.[k])) trang[k] = may[k];
  const hieu = HO_TRO.filter((x) => Array.isArray(hoTro) && hoTro.includes(x));   // TRAM-GON-1: trạm cũ không gửi → []
  await run('UPDATE pos_tram_in SET may = ?, bao_luc = ? WHERE id = 1', [JSON.stringify(trang), getNow()]);
  // TRAM-GON-1: ghi khả năng là việc PHỤ (cột bước 075) — câu riêng, lỗi chỉ ghi log, CHỈ ghi khi đổi (như hocDiaChi: không thêm dòng ghi Turso mỗi
  // nhịp); lọc lệnh dưới dùng `hieu` của CHÍNH lượt này
  try { await run('UPDATE pos_tram_in SET ho_tro = ? WHERE id = 1 AND ho_tro <> ?', [JSON.stringify(hieu), JSON.stringify(hieu)]); } catch (e) { console.error('In TRAM-GON-1 ghi ho_tro:', e.message); }
  const t = await docTram();
  await donHang();
  await themDonApp(t);
  const mac = Object.fromEntries(Object.entries(t.mac).filter(([, v]) => v?.mac).map(([k, v]) => [k, v.mac]));
  const cauHinh = { che_do: t.che_do, ip: t.ip, mac, nhip_giay: NHIP_BAO_GIAY };
  const loaiSan = LOAI_TRAM.filter((l) => trang[mayCuaTo(l, t.che_do)] === 'san_sang' && (l !== HOC_KHO || hieu.includes(HOC_KHO)));
  for (let lan = 0; lan < 3 && loaiSan.length; lan++) {
    const l = await queryOne(`SELECT l.* FROM pos_lenh_in l WHERE l.trang_thai = 'cho' AND l.loai IN (${loaiSan.map(() => '?').join(',')})
        AND (? = 0 OR l.nguon <> 'app') AND (l.loai <> ? OR l.so_lan_in IS NULL OR ? = 1)
      ORDER BY (l.nguon = 'thu') ASC, EXISTS (SELECT 1 FROM pos_lenh_in x WHERE x.order_id = l.order_id AND x.id <> l.id AND x.trang_thai IN ('da_in', 'dang_in')) DESC,
        (l.nguon = 'app') ASC, l.id ASC LIMIT 1`, [...loaiSan, t.tam_dung_app ? 1 : 0, HOC_KHO, hieu.includes(HOC_KHO_CACH) ? 1 : 0]);   // TRAM-HOC-2: lệnh có cách chỉ cho trạm hiểu cách
    if (!l) break;
    if ((await run("UPDATE pos_lenh_in SET trang_thai = 'dang_in', nhan_luc = ? WHERE id = ? AND trang_thai = 'cho'", [getNow(), l.id])).changes !== 1) continue;
    const du = l.loai === 'gift' ? await duLieuGift(so(l.to_so), so(l.lan)) : l.loai === HOC_KHO ? await duLieuHocKho(so(l.so_lan_in), hieu.includes(HOC_KHO_CACH))
      : so(l.to_so) < 0 ? await duLieuLamLai(-so(l.to_so)) : await duLieuVe(l.order_id);   // LAM-LAI-1: tờ làm lại
    return { cau_hinh: cauHinh, lenh: { id: l.id, loai: l.loai, may: mayCuaTo(l.loai, t.che_do), to_so: so(l.to_so), so_lien: so(l.so_lien), lan: so(l.lan),
      in_lai: so(l.in_lai) === 1, so_lan_in: l.so_lan_in === null || l.so_lan_in === undefined ? null : so(l.so_lan_in), du_lieu: du } };
  }
  return { cau_hinh: cauHinh, lenh: null };
}

/** Trạm báo kết quả MỘT lệnh đang in. ok → da_in (bill: ghi nhật ký hoá đơn như in qua trình duyệt); lỗi → loi + mã. false = lệnh không còn đang in. */
async function tramXong(id, ok, maLoi) {
  const r = await run(`UPDATE pos_lenh_in SET trang_thai = ?, ma_loi = ?, xong_luc = ? WHERE id = ? AND trang_thai = 'dang_in'`,
    [ok ? 'da_in' : 'loi', ok ? null : String(maLoi || 'loi').slice(0, 40), getNow(), id]);
  if (r.changes !== 1) return false;
  const l = await queryOne('SELECT l.*, o.code, o.invoice_number FROM pos_lenh_in l JOIN pos_orders o ON o.id = l.order_id WHERE l.id = ?', [id]);
  if (ok && l?.loai === 'bill') {   // IN-THU-1: lệnh thử không có dòng pos_orders → JOIN rỗng → không ghi nhật ký / số hoá đơn
    await ghiLogHoaDon({ order_id: l.order_id, order_code: l.code, invoice_number: l.invoice_number || (await soHoaDonKeTiep()).invoiceNumber,
      printed_by_name: l.tao_boi });
  }
  return true;
}

/**
 * "In lại" trên một lệnh (màn Trạm in) → thêm lệnh cùng tờ lần kế, nguồn QUẦY (người bấm — "Tạm dừng in đơn App" không giữ, như in lại từ
 * Lịch sử đơn). Lệnh lỗi: GIỮ loi, ghi người bấm (câu ghi có điều kiện — bấm lần hai / hai người cùng bấm / đã có lệnh SAU cùng tờ, vd in lại
 * từ Lịch sử đơn → 409: cùng vị từ lenhSauCungTo với so_loi_chua và cờ co_lenh_sau của màn); donHang bỏ nó khi lệnh mới kết thúc. Không thêm
 * được lệnh mới (đua với lượt gửi khác) → trả lại cờ, nút In lại còn nguyên.
 */
async function inLaiLenh(id, nguoi) {
  const l = await queryOne('SELECT * FROM pos_lenh_in WHERE id = ?', [id]);
  if (!l) return { loi: [404, 'KHONG_THAY_LENH', 'Không tìm thấy lệnh in'] };
  if (l.loai === 'gift') return { loi: [409, 'CAN_XIN_LAI', 'Phiếu gift card in lại phải xin duyệt lại (mục Việc › Cần duyệt)'] };
  if (l.trang_thai === 'bo') return { loi: [409, 'DA_XU_LY', 'Lệnh này đã có người in lại'] };
  const soCach = l.nguon === 'thu' ? so(l.so_lan_in) || null : null;   // TRAM-HOC-2: In lại lệnh học khổ giữ cách
  if (!(await tramHieu(l.loai, soCach))) return { loi: CHUA_HO_TRO };   // TRAM-GON-1: In lại lệnh học khổ = bấm lại nút — cùng kiểm
  const laLoi = l.trang_thai === 'loi';
  if (laLoi) {
    const r = await run(`UPDATE pos_lenh_in SET xu_ly_boi = ? WHERE id = ? AND trang_thai = ? AND xu_ly_boi IS NULL
      AND NOT ${lenhSauCungTo('pos_lenh_in')}`, [nguoi, id, 'loi']);
    if (r.changes !== 1) return { loi: [409, 'DA_XU_LY', 'Lệnh này đã có người in lại'] };
  } else if (!['da_in', 'in_tay'].includes(l.trang_thai)) return { loi: [409, 'DANG_CHO_IN', 'Lệnh đang chờ / đang in — chưa in lại được'] };
  const moi = l.nguon === 'thu' ? await themThu(l.loai, nguoi, soCach)   // IN-THU-1: in lại lệnh thử = lệnh thử mới (không đơn, không "IN LẠI")
    : await themMot(l.order_id, { loai: l.loai, toSo: so(l.to_so), soLien: so(l.so_lien), inLai: true, nguon: 'quay', nguoi, soLanIn: await demLanIn(l.order_id) });
  if (!moi && laLoi) await run('UPDATE pos_lenh_in SET xu_ly_boi = NULL WHERE id = ? AND trang_thai = ?', [id, 'loi']);
  if (!moi && l.nguon === 'thu') return { loi: dangChoThu(l.loai) };   // IN-THU-1: đã có lệnh thử chờ cùng loại — cùng câu trả lời với nút In thử
  return { ids: moi ? [moi] : [] };
}

/**
 * "In bằng máy này" (B3): ĐÚNG các lệnh quầy đã in bằng trình duyệt (danh sách id — không bao giờ cả đơn: tờ bỏ chọn / lệnh vào sau vẫn chờ
 * trạm) → in_tay; chỉ lệnh của đơn đó, đang chờ hoặc lỗi. Trả số lệnh đã đánh dấu (ít hơn số gửi = trạm đã nhận phần còn lại).
 */
async function inTay(orderId, ids, nguoi) {
  return (await run(`UPDATE pos_lenh_in SET trang_thai = 'in_tay', xu_ly_boi = ?, xong_luc = ? WHERE order_id = ? AND trang_thai IN ('cho', 'loi') AND ${KHONG_GIFT}
    AND id IN (${ids.map(() => '?').join(',')})`, [nguoi, getNow(), orderId, ...ids])).changes;
}

/** Chủ quán lưu chế độ máy (2 / 3) + địa chỉ mạng từng máy (đã kiểm ở route). MAC đã học GIỮ; ô IP để trống → quên MAC máy đó (thay máy in → học lại). */
async function luuCauHinh(cheDo, ip, q = { run }) {
  const mac = Object.fromEntries(Object.entries((await docTram()).mac).filter(([k]) => ip[k]));
  return q.run(`INSERT INTO pos_tram_in (id, che_do, ip, mac) VALUES (1, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET che_do = excluded.che_do, ip = excluded.ip, mac = excluded.mac`, [cheDo, JSON.stringify(ip), JSON.stringify(mac)]);
}

/** Tạm dừng / in tiếp đơn App (B4). Không tự bật lại. */
const datTamDungApp = (bat) => run('UPDATE pos_tram_in SET tam_dung_app = ? WHERE id = 1', [bat ? 1 : 0]);

/**
 * Tóm tắt cho thanh báo ở MỌI màn quầy: trạm bật?, sống?, số lỗi (so_loi_chua = chưa ai in lại: chưa bấm In lại, chưa có lệnh sau cùng tờ) /
 * chờ / đơn App chờ, trạng thái từng máy,
 * may_chan = máy KHÔNG sẵn sàng mà còn lệnh chờ của nó (hết giấy, nắp mở, chưa nối… — lệnh nằm chờ, quầy phải thấy: A3, B2).
 * Khoá đã thu hồi (bat false) vẫn đếm lệnh còn lại — không giấu lệnh chưa in.
 */
async function tomTat() {
  const t = await docTram();
  await donHang();
  if (t.ma_bam) await themDonApp(t);
  const dem = await queryOne(`SELECT SUM(l.trang_thai = 'loi') AS loi, SUM(l.trang_thai = 'loi' AND l.xu_ly_boi IS NULL AND NOT ${lenhSauCungTo('l')}) AS loi_chua,
      SUM(l.trang_thai = 'cho') AS cho, SUM(l.trang_thai = 'cho' AND l.nguon = 'app') AS cho_app FROM pos_lenh_in l WHERE l.trang_thai IN ('loi', 'cho') AND l.${KHONG_GIFT}`);
  const soDem = { so_loi: so(dem?.loi), so_loi_chua: so(dem?.loi_chua), so_cho: so(dem?.cho), so_app_cho: so(dem?.cho_app) };
  if (!t.ma_bam) return { bat: false, ...soDem };
  const song = tramSong(t);
  const may_chan = [];
  if (song) {
    const choTheoLoai = await query(`SELECT loai, COUNT(*) AS n FROM pos_lenh_in WHERE trang_thai = 'cho' AND ${KHONG_GIFT} AND (? = 0 OR nguon <> 'app') GROUP BY loai`,
      [t.tam_dung_app ? 1 : 0]);
    for (const may of Object.values(MAY_CUA)) {   // gộp theo MÁY: bill + phiếu pha chế cùng chờ máy bill (2 máy) = một mục
      const n = choTheoLoai.filter((r) => mayCuaTo(r.loai, t.che_do) === may).reduce((tong, r) => tong + so(r.n), 0);
      const tt = t.may[may] || 'mat_ket_noi';
      if (n > 0 && tt !== 'san_sang') may_chan.push({ may, tt, so: n });
    }
  }
  return { bat: true, tram_song: song, bao_luc: t.bao_luc, may: t.may, che_do: t.che_do, tam_dung_app: t.tam_dung_app, ...soDem, may_chan,
    hoc_kho: t.ho_tro.includes(HOC_KHO), hoc_kho_cach: t.ho_tro.includes(HOC_KHO_CACH) };   // TRAM-GON-1: false → nút "Học lại khổ tem" mờ · TRAM-HOC-2: dòng "Thử cách khác"
}

/**
 * Danh sách cho màn Trạm in: mọi lệnh chưa xong (chờ / đang in / lỗi — GIỮ tới khi có người in lại) + mọi lệnh xong của SO_DON_XONG đơn gần nhất (TRAM-GON-1). co_lenh_sau = đã có
 * lệnh SAU cùng tờ (in lại từ Lịch sử đơn / nút In lại) — màn không mời In lại nữa (client/src/utils/tramIn.js dangInLai).
 */
async function danhSach() {
  const cot = `l.id, l.order_id, l.loai, l.to_so, l.so_lien, l.lan, l.in_lai, l.nguon, l.trang_thai, l.ma_loi, l.tao_luc, l.tao_boi, l.xong_luc, l.xu_ly_boi, o.code,
    ${lenhSauCungTo('l')} AS co_lenh_sau`;
  const mo = await query(`SELECT ${cot} FROM pos_lenh_in l LEFT JOIN pos_orders o ON o.id = l.order_id
    WHERE l.trang_thai IN ('cho', 'dang_in', 'loi') AND l.${KHONG_GIFT} ORDER BY l.id DESC LIMIT 200`);
  // TRAM-GON-1: theo ĐƠN — khoá k = order_id (lệnh thử: −id, mỗi lệnh một chỗ); lấy đủ lệnh của đơn đã chọn qua chỉ mục order_id / khoá chính.
  const xong = await query(`WITH gan AS (SELECT id, CASE WHEN order_id = ${ID_THU} THEN -id ELSE order_id END AS k FROM pos_lenh_in
        WHERE trang_thai NOT IN ('cho', 'dang_in', 'loi') AND ${KHONG_GIFT} ORDER BY id DESC LIMIT ?),
      don AS (SELECT k FROM gan GROUP BY k ORDER BY MAX(id) DESC LIMIT ?)
    SELECT ${cot} FROM pos_lenh_in l LEFT JOIN pos_orders o ON o.id = l.order_id
    WHERE l.trang_thai NOT IN ('cho', 'dang_in', 'loi') AND l.${KHONG_GIFT}
      AND (l.order_id IN (SELECT k FROM don WHERE k > 0) OR l.id IN (SELECT -k FROM don WHERE k < 0)) ORDER BY l.id DESC`, [CUA_SO_XONG, SO_DON_XONG]);
  return [...mo, ...xong].map((l) => ({ ...l, so_bill: soHdCuaMa(l.code), in_lai: so(l.in_lai) === 1, co_lenh_sau: so(l.co_lenh_sau) === 1 }));
}

module.exports = { tramSong, duLieuVe, LOAI, CHE_DO, MAY_CUA, TT_MAY, NHIP_BAO_GIAY, TRAM_TAT_GIAY, DANG_IN_TOI_DA_GIAY, SO_LIEN_TOI_DA,
  docTram, mayCuaTo, luuCauHinh, quayGuiIn, quayGuiThu, tramNhan, tramXong, inLaiLenh, inTay, datTamDungApp, tomTat, danhSach, themLenhGift, themLenhLamLai, xepLenhLamLaiChuaIn, duLieuLamLai, inTrinhDuyetLamLai, loaiLamLai };
