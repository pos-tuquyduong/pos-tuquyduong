/**
 * KHO-MON-1 — MỘT chỗ cho luật ghi món: thông tin bán (tên, nhóm, đơn vị, đang bán, topping, ghi chú), giá (qua ghiGia), công thức kho và
 * đường "lưu một lần" của màn Món & công thức. Route cũ (POST / PUT /products, PUT /products/price, PUT /kho/san-pham/:id) và đường gộp
 * (POST / PUT /kho/mon) gọi CÙNG các hàm này — không chép luật.
 *   - Topping ⇔ nhóm Topping: la_topping do máy chủ TỰ đặt theo category ở mọi câu ghi (utils/topping.js laToppingTheoNhom).
 *   - Chuyển topping đang được thêm vào món khác RA khỏi nhóm / món có danh sách topping VÀO nhóm: lần đầu 409 CAN_XAC_NHAN (không ghi),
 *     gửi lại kèm xac_nhan_go → gỡ / xoá danh sách trong CÙNG giao dịch.
 *   - Quyền từng phần: phần công thức (PHAN_CONG_THUC) chỉ chủ quán — kiểm TRƯỚC khi mở giao dịch; còn lại theo cổng manage_settings của route.
 */
const { getNow } = require('../utils/helpers');
const { docDs, docGhiChuNhanh, MA_NHOM_TOPPING, laToppingTheoNhom } = require('../utils/topping');
const tinh = require('./tinh');
const duLieu = require('./duLieu');
const cachPha = require('./cachPha');   // HUONG-DAN-PHA-1
const nk = require('../utils/nhatKyCaiDat');
const coLy = require('../utils/coLy');   // CO-LY-1: giá / hệ số từng cỡ của món
const { heSoDiemHopLe, HE_SO_DIEM_TOI_DA } = require('../utils/diemThat');   // DIEM-HESO-2: hệ số điểm theo món

const LOAI_MON_POS = 'pos';   // KHO-3a A4: món tạo ở POS — khoá (LOAI_MON_POS, id) thay khoá SX
const DON_VI_BAN_MAC_DINH = ['ly', 'chai', 'gói', 'phần'];   // chip "Bán theo" có sẵn (chủ quán 29.11)
const KHOA_DON_VI_BAN = 'kho_don_vi_ban';   // pos_settings: mảng JSON đơn vị quán thêm bằng "+ Khác"
const DON_VI_DAI_TOI_DA = 12;
const ME_GHI_TOI_DA = 60;   // KHO-GON-2: ghi chú mẻ (vd "+ 5 L nước")
const TOPPING_MOI_MON_TOI_DA = 30;
const PHAN_CONG_THUC = ['kieu', 'cong_thuc', 'han_ngay', 'cho_ban_thieu', 'me_ra', 'me_ghi'];   // chỉ chủ quán (như PUT /kho/san-pham/:id)

const loi = (status, code, error, them = {}) => ({ loi: [status, { error, code, ...them }] });
const huy = (l) => ({ huy: true, ...l });
const tenMon = (v) => (typeof v === 'string' && v.trim() && [...v.trim()].length <= 100 ? v.trim().replace(/\s+/g, ' ') : null);
const chuNgan = (v, macDinh) => (typeof v === 'string' && v.trim() && v.trim().length <= 30 ? v.trim() : macDinh);
/** MỘT vị từ "trùng tên món đang bán" cho tạo và sửa (boId: món đang sửa). */
const tenTrung = async (csdl, ten, boId = 0) => !!(await csdl.queryOne('SELECT 1 AS co FROM pos_products WHERE is_active = 1 AND name = ? AND id <> ?', [ten, boId]));
/** Nhóm có thật? (đọc trong CÙNG giao dịch với câu ghi món). */
const coNhom = async (csdl, ma) => !!(await csdl.queryOne('SELECT 1 AS co FROM pos_nhom_mon WHERE ma = ?', [ma]));
const LOI_TEN = loi(400, 'TEN_KHONG_HOP_LE', 'Tên món từ 1 tới 100 ký tự');
const LOI_NHOM = loi(400, 'NHOM_KHONG_CO', 'Nhóm không có trong danh sách');
const LOI_TRUNG = loi(400, 'TEN_TRUNG', 'Đã có món đang bán cùng tên');
const LOI_GIA = loi(400, 'GIA_KHONG_HOP_LE', 'Giá là số nguyên đồng ≥ 0');
const LOI_YEU_CAU = loi(400, 'YEU_CAU_KHONG_HOP_LE', 'Thông tin món không hợp lệ');
const LOI_TOPPING = loi(400, 'TOPPING_KHONG_HOP_LE', 'Chỉ tick được topping đang bán cho món thường (topping không có topping)');
const LOI_KHONG_THAY = loi(404, 'KHONG_THAY', 'Không thấy món');
const LOI_DA_XOA = loi(409, 'MON_DA_XOA', 'Món đã xoá — khôi phục ở "Món đã xoá" trước khi sửa');
/** XOA-MON-1: MỘT vị từ "món đã xoá" (dòng đọc kèm da_xoa) cho mọi đường ghi món. */
const daXoa = (p) => Number(p?.da_xoa) === 1;

// ── Đơn vị "Bán theo" ──
/** Đơn vị hợp lệ → chuỗi đã gọn (chữ thường, 1–12 ký tự), hoặc null. */
function donViBan(v) {
  const s = typeof v === 'string' ? v.trim().replace(/\s+/g, ' ').toLowerCase() : '';
  return s && [...s].length <= DON_VI_DAI_TOI_DA ? s : null;
}
const donViQuanThem = async (csdl) => docDs((await csdl.queryOne('SELECT value FROM pos_settings WHERE key = ?', [KHOA_DON_VI_BAN]))?.value)
  .map(donViBan).filter(Boolean);
async function docDonViBan(csdl) {
  return [...new Set([...DON_VI_BAN_MAC_DINH, ...(await donViQuanThem(csdl))])];
}
async function themDonViBan(tx, dv) {
  if ((await docDonViBan(tx)).includes(dv)) return;
  await tx.run('INSERT INTO pos_settings (key, value, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at',
    [KHOA_DON_VI_BAN, JSON.stringify([...(await donViQuanThem(tx)), dv]), getNow()]);
}

// ── Thông tin bán ──
/** Thân sửa món → { doi, dsTp, boTopping } hoặc { loi }. `la_topping` (thân kiểu TOPPING-1) = cách nói cũ của "vào / ra nhóm Topping". */
function kiemMon(b) {
  const doi = {};
  if ('name' in b) { if (!tenMon(b.name)) return LOI_TEN; doi.name = tenMon(b.name); }
  if ('category' in b) doi.category = chuNgan(b.category, null);
  if ('unit' in b) doi.unit = chuNgan(b.unit, null);
  if ('sort_order' in b) doi.sort_order = Number.isInteger(Number(b.sort_order)) ? Number(b.sort_order) : null;
  if ('is_active' in b) doi.is_active = [0, 1].includes(Number(b.is_active)) ? Number(b.is_active) : null;
  // CT-1b (P6 A): "Không cho vào các chương trình khuyến mãi khác" — bật = món luôn tính giá thường trong đơn chương trình (uuDai.tinhChuongTrinh)
  if ('khong_vao_ct' in b) doi.khong_vao_ct = [0, 1, true, false].includes(b.khong_vao_ct) ? Number(b.khong_vao_ct) : null;
  if (Object.values(doi).some((v) => v == null)) return LOI_YEU_CAU;
  let boTopping = false;
  if ('la_topping' in b) {
    if (![0, 1, true, false].includes(b.la_topping)) return loi(400, 'YEU_CAU_KHONG_HOP_LE', 'Cờ topping chỉ nhận 0 / 1');
    if (!('category' in b)) { if (Number(b.la_topping) === 1) doi.category = MA_NHOM_TOPPING; else boTopping = true; }
  }
  if ('gia_ban_rieng' in b) {
    if (b.gia_ban_rieng !== null && b.gia_ban_rieng !== '' && !(Number.isInteger(b.gia_ban_rieng) && b.gia_ban_rieng > 0)) {
      return loi(400, 'GIA_KHONG_HOP_LE', 'Giá bán riêng là số nguyên đồng > 0, để trống = không bán riêng');
    }
    doi.gia_ban_rieng = b.gia_ban_rieng === '' ? null : b.gia_ban_rieng;
  }
  if ('he_so_diem' in b) {   // DIEM-HESO-2: cùng vị từ với lúc tính điểm (diemThat.heSoDiemHopLe) — DIEM-HESO-3: 1 … 10 bậc 0,5, không ép chuỗi
    if (!heSoDiemHopLe(b.he_so_diem)) return loi(400, 'HE_SO_DIEM_SAI', `Hệ số điểm từ 1 tới ${HE_SO_DIEM_TOI_DA}, bước 0,5`);
    doi.he_so_diem = b.he_so_diem;
  }
  if ('ghi_chu_nhanh' in b) {
    const g = docGhiChuNhanh(b.ghi_chu_nhanh);
    if (!g) return loi(400, 'GHI_CHU_KHONG_HOP_LE', 'Ghi chú nhanh: tối đa 12 nút, mỗi nút 1–30 ký tự, không trùng');
    doi.ghi_chu_nhanh = JSON.stringify(g);
  }
  const dsTp = 'topping_cho_mon' in b ? b.topping_cho_mon : undefined;
  if (dsTp !== undefined && !(Array.isArray(dsTp) && dsTp.length <= TOPPING_MOI_MON_TOI_DA && dsTp.every((x) => Number.isInteger(x) && x > 0) && new Set(dsTp).size === dsTp.length)) {
    return loi(400, 'TOPPING_KHONG_HOP_LE', 'Danh sách topping không hợp lệ');
  }
  if (dsTp !== undefined) doi.topping_cho_mon = JSON.stringify(dsTp);
  return { doi, dsTp, boTopping };
}

/** Món đang có topping `id` trong danh sách — đọc trong giao dịch. */
async function monDungTopping(tx, id) {
  return (await tx.query("SELECT id, name, topping_cho_mon, da_xoa FROM pos_products WHERE topping_cho_mon IS NOT NULL AND topping_cho_mon <> '[]'"))
    .filter((p) => docDs(p.topping_cho_mon).map(Number).includes(id));
}
/** Gỡ topping `id` khỏi danh sách của các món `dung` — trong giao dịch. ghiMon (topping ra khỏi nhóm) và xoaMon dùng CHUNG. */
async function goTopping(tx, dung, id) {
  for (const p of dung) {
    await tx.run('UPDATE pos_products SET topping_cho_mon = ?, updated_at = ? WHERE id = ?', [JSON.stringify(docDs(p.topping_cho_mon).map(Number).filter((x) => x !== id)), getNow(), p.id]);
  }
}

/** Ghi phần thông tin bán của món `id` (đã kiemMon) — trong giao dịch. Trả {} hoặc { huy, loi }. */
async function ghiMon(tx, id, { doi: doiVao, dsTp, boTopping }, xacNhanGo = false) {
  const doi = { ...doiVao };
  const cu = await tx.queryOne('SELECT name, is_active, category, la_topping, topping_cho_mon, da_xoa FROM pos_products WHERE id = ?', [id]);
  if (!cu) return huy(LOI_KHONG_THAY);
  if (daXoa(cu)) return huy(LOI_DA_XOA);   // XOA-MON-1: giữ bất biến "đã xoá ⇒ không bán" — ghiMon là chỗ duy nhất ghi is_active của món đã có
  // Vị từ tenTrung: đổi tên, HOẶC hiện lại món đang ẩn. Món đang bán chỉ đổi thứ tự / nhóm thì không xét (dữ liệu cũ có thể đã trùng — K5).
  const hienLai = doi.is_active === 1 && Number(cu.is_active) !== 1;
  if ((doi.name || hienLai) && await tenTrung(tx, doi.name || cu.name, id)) return huy(LOI_TRUNG);
  if (doi.category !== undefined && doi.category !== cu.category && !(await coNhom(tx, doi.category))) return huy(LOI_NHOM);
  const laTp = laToppingTheoNhom(doi.category ?? cu.category);
  const truocTp = laToppingTheoNhom(cu.category) === 1 || Number(cu.la_topping) === 1;
  const dsCu = docDs(cu.topping_cho_mon).map(Number);
  if (boTopping && laTp) return huy(loi(400, 'CAN_CHON_NHOM', 'Món đang ở nhóm Topping — chọn nhóm mới để đưa ra'));
  doi.la_topping = laTp;
  if (truocTp && !laTp) {   // B3: topping RA khỏi nhóm — gỡ khỏi các món đang thêm nó, sau khi người dùng xác nhận
    const dung = (await monDungTopping(tx, id)).filter((p) => Number(p.id) !== id);
    const hoi = dung.filter((p) => !daXoa(p));   // XOA-MON-1: chỉ hỏi về món chủ quán còn thấy; món đã xoá vẫn bị gỡ (topping không còn là topping)
    if (hoi.length && !xacNhanGo) {
      return huy(loi(409, 'CAN_XAC_NHAN', `${cu.name} đang được thêm vào ${hoi.length} món — vẫn chuyển thì gỡ khỏi các món đó`, { so_mon: hoi.length, ten: hoi.map((p) => p.name) }));
    }
    await goTopping(tx, dung, id);
  }
  if (laTp && !truocTp && dsCu.length) {   // B3: món thường có danh sách topping riêng VÀO nhóm Topping — topping không có topping
    if (!xacNhanGo) {
      const ten = (await tx.query(`SELECT name FROM pos_products WHERE id IN (${dsCu.map(() => '?').join(', ')})`, dsCu)).map((r) => r.name);
      return huy(loi(409, 'CAN_XAC_NHAN', `${cu.name} đang có ${dsCu.length} topping riêng — vào nhóm Topping thì danh sách này bị xoá`, { so_mon: dsCu.length, ten }));
    }
    doi.topping_cho_mon = '[]';
  }
  // TOPPING-1: mọi id trong danh sách GỬI LÊN phải là topping đang bán, không trỏ chính nó; topping không có topping. Danh sách cũ có topping đã ẩn
  // không chặn các lần sửa KHÁC (chỉ kiểm khi thân gửi danh sách — thu_TOPPING1 T05d / T05e); màn Món chỉ gửi danh sách khi nó đổi (soát KHO-MON-1 lần 1).
  if (dsTp && dsTp.length && (laTp || dsTp.includes(id)
    || Number((await tx.queryOne(`SELECT COUNT(*) AS n FROM pos_products WHERE is_active = 1 AND la_topping = 1 AND id IN (${dsTp.map(() => '?').join(', ')})`, dsTp)).n) !== dsTp.length)) {
    return huy(LOI_TOPPING);
  }
  await tx.run(`UPDATE pos_products SET ${Object.keys(doi).map((c) => c + ' = ?').join(', ')}, updated_at = ? WHERE id = ?`, [...Object.values(doi), getNow(), id]);
  return {};
}

/** Món MỚI (POST /products, POST /kho/mon): khoá (LOAI_MON_POS, id), mã POS<id>; la_topping theo nhóm. Trả { id } hoặc { huy, loi }. */
async function taoMon(tx, b) {
  const ten = tenMon(b.name);
  if (!ten) return huy(LOI_TEN);
  const gia = b.price == null || b.price === '' ? 0 : Number(b.price);
  if (!Number.isInteger(gia) || gia < 0) return huy(LOI_GIA);
  const nhom = chuNgan(b.category, 'juice');
  if (await tenTrung(tx, ten)) return huy(LOI_TRUNG);
  if (!(await coNhom(tx, nhom))) return huy(LOI_NHOM);
  const luc = getNow();
  const ins = await tx.run(`INSERT INTO pos_products (code, name, category, price, unit, is_active, sort_order, la_topping, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [`MOI-${luc}-${Math.random().toString(36).slice(2, 8)}`, ten, nhom, gia, chuNgan(b.unit, 'ly'),
    b.is_active === 0 || b.is_active === '0' ? 0 : 1, Number.isInteger(Number(b.sort_order)) ? Number(b.sort_order) : 0, laToppingTheoNhom(nhom), luc, luc]);
  const id = Number(ins.lastInsertRowid);
  await tx.run('UPDATE pos_products SET code = ?, sx_product_type = ?, sx_product_id = ? WHERE id = ?', [`POS${id}`, LOAI_MON_POS, id, id]);
  return { id };
}

/** Hàm giá: ghi giá bán theo khoá (sx_product_type, sx_product_id) — PUT /products/price và đường gộp dùng CHUNG. */
const ghiGia = (csdl, khoa, gia) => csdl.run('UPDATE pos_products SET price = ?, updated_at = ? WHERE sx_product_type = ? AND sx_product_id = ?',
  [gia, getNow(), khoa.sx_product_type, khoa.sx_product_id]);

// ── Công thức kho ──
/** Dòng công thức thân gửi → [{ nguyen_lieu_id | thanh_phan_id, luong }] hoặc null. */
function docDong(dongVao) {
  const dong = Array.isArray(dongVao) ? dongVao.map((d) => ({ nguyen_lieu_id: Number(d?.nguyen_lieu_id) || null,
    thanh_phan_id: Number(d?.thanh_phan_id) || null, luong: Number(d?.luong) })) : null;
  return !dong || dong.some((d) => !(d.luong > 0) || !Number.isFinite(d.luong) || !d.nguyen_lieu_id === !d.thanh_phan_id) ? null : dong;
}
const LOI_DONG = loi(400, 'DONG_CONG_THUC_SAI', 'Dòng công thức sai: mỗi dòng một nguyên liệu HOẶC một sản phẩm, lượng > 0');

/** Thân công thức → phần đã kiểm, hoặc { loi }. Không gửi han_ngay / cho_ban_thieu / me_* / nhom_id = giữ như đang có. */
function kiemCongThuc(b) {
  const { kieu, cong_thuc: dongVao = [] } = b;
  if (!tinh.KIEU_SAN_PHAM.includes(kieu)) return loi(400, 'KIEU_SAI', 'Kiểu sản phẩm không hợp lệ');
  // KHO-2a: null / '' = bỏ hạn; còn lại số NGUYÊN ngày > 0 (addDaysToDateString cắt phần lẻ — 0.5 ngày thành lô hết hạn ngay)
  const hanNgay = 'han_ngay' in b ? tinh.soNgayNguyen(b.han_ngay) : undefined;
  if (hanNgay === null && b.han_ngay !== null && b.han_ngay !== '') return loi(400, 'HAN_SAI', `Hạn dùng phải là số ngày nguyên từ 1 tới ${tinh.HAN_NGAY_TOI_DA}`);
  const choBanThieu = 'cho_ban_thieu' in b ? [0, 1].indexOf(Number(b.cho_ban_thieu)) : undefined;   // KHO-3a B8
  if (choBanThieu === -1) return loi(400, 'CHO_BAN_THIEU_SAI', 'Cho bán khi thiếu nguyên liệu chỉ nhận 0 hoặc 1');
  const me = {};   // KHO-GON-2 A4
  if ('me_ra' in b) me.me_ra = b.me_ra === null || b.me_ra === '' ? null : Number(b.me_ra);
  if ('me_ghi' in b) me.me_ghi = String(b.me_ghi ?? '').trim() || null;
  if ((me.me_ra !== undefined && me.me_ra !== null && !(Number.isFinite(me.me_ra) && me.me_ra > 0)) || (me.me_ghi && me.me_ghi.length > ME_GHI_TOI_DA)) {
    return loi(400, 'ME_SAI', `Mỗi mẻ ra phải là số lớn hơn 0 (hoặc để trống); ghi chú mẻ tối đa ${ME_GHI_TOI_DA} ký tự`);
  }
  const dong = docDong(dongVao);
  if (!dong) return LOI_DONG;
  const nhomId = 'nhom_id' in b ? (b.nhom_id == null || b.nhom_id === '' ? null : Number(b.nhom_id)) : undefined;
  return { ct: { kieu, nhomId, hanNgay, choBanThieu, me, dong } };
}

/** Kiểm vòng + món / nguyên liệu có thật, rồi ghi công thức — trong giao dịch. Trả {} hoặc { huy, loi }. */
async function ghiCongThuc(tx, spId, { kieu, nhomId, hanNgay, choBanThieu, me, dong }) {
  if (await duLieu.demThieu(tx, 'pos_products', [spId, ...dong.filter((d) => d.thanh_phan_id).map((d) => d.thanh_phan_id)])
    || await duLieu.demThieu(tx, 'kho_nguyen_lieu', dong.filter((d) => d.nguyen_lieu_id).map((d) => d.nguyen_lieu_id))
    || (nhomId != null && await duLieu.demThieu(tx, 'kho_nhom_cong_thuc', [nhomId]))) {
    return huy(loi(400, 'KHONG_THAY', 'Món, nguyên liệu hoặc nhóm không có'));
  }
  const vong = await kiemVong(tx, spId, dong);
  if (vong) return huy(vong);
  await duLieu.luuSanPham(tx, spId, kieu, nhomId, dong, getNow(), hanNgay, choBanThieu, me);
  return {};
}

/** Công thức `dong` của món `spId` (đè bảng đang có) → { bang } hoặc lỗi vòng lặp (có tên chuỗi món). */
async function kiemVong(csdl, spId, dong) {
  const bang = await duLieu.docBangCongThuc(csdl);
  bang[spId] = dong.map((d) => (d.nguyen_lieu_id ? { nguyen_lieu_id: d.nguyen_lieu_id, luong: d.luong } : { thanh_phan_id: d.thanh_phan_id, luong: d.luong }));
  try {
    tinh.trienKhai({ goc: spId, bang }, 1);
    return null;
  } catch (e) {
    if (e.code !== 'CONG_THUC_VONG_LAP') throw e;
    return loi(400, 'CONG_THUC_VONG_LAP', `Công thức vòng lặp: ${(await duLieu.tenSanPham(csdl, e.chuoi)).join(' → ')}`);
  }
}

// ── Lưu một lần (màn Món & công thức) ──
const COT_TAO = ['name', 'category', 'unit', 'is_active', 'price'];
/** Kiểm cả thân TRƯỚC khi mở giao dịch: quyền từng phần, giá, đơn vị, thông tin bán, công thức. → phần đã kiểm hoặc { loi }. */
function kiemLuuMon(b, vaiTro, taoMoi) {
  const coCongThuc = PHAN_CONG_THUC.some((c) => c in b);
  if (coCongThuc && vaiTro !== 'owner') return loi(403, 'CHI_CHU_QUAN', 'Chỉ chủ quán sửa công thức, cách làm, hạn dùng, mẻ và "cho bán khi thiếu"');
  if (coCongThuc && !('kieu' in b && 'cong_thuc' in b)) return loi(400, 'YEU_CAU_KHONG_HOP_LE', 'Lưu công thức phải gửi đủ cách làm và các dòng công thức');
  const p = { xacNhanGo: b.xac_nhan_go === true };
  if ('co' in b) {   // CO-LY-1: giá từng cỡ theo quyền giá món (route); hệ số chỉ chủ quán (kiemCoMon)
    const c = coLy.kiemCoMon(b.co, vaiTro === 'owner');
    if (c.sai) return loi(c.sai.status, c.sai.code, c.sai.error);
    p.co = c.ds;
    p.coChuQuan = vaiTro === 'owner';
  }
  if ('price' in b) {
    if (!Number.isInteger(b.price) || b.price < 0) return LOI_GIA;
    p.gia = b.price;
  }
  const than = Object.fromEntries(['name', 'category', 'is_active', 'gia_ban_rieng', 'ghi_chu_nhanh', 'topping_cho_mon', 'he_so_diem', 'khong_vao_ct']   // CT-1b: khong_vao_ct
    .filter((c) => c in b).map((c) => [c, b[c]]));
  if ('unit' in b) {
    p.donVi = donViBan(b.unit);
    if (!p.donVi) return loi(400, 'DON_VI_KHONG_HOP_LE', `Bán theo: 1 tới ${DON_VI_DAI_TOI_DA} ký tự`);
    than.unit = p.donVi;
  }
  if (taoMoi) {
    if (!tenMon(b.name)) return LOI_TEN;
    p.tao = { ...Object.fromEntries(COT_TAO.filter((c) => c in than).map((c) => [c, than[c]])), price: p.gia ?? 0 };
    for (const c of COT_TAO) delete than[c];
  }
  p.mon = kiemMon(than);
  if (p.mon.loi) return p.mon;
  if (coCongThuc) {
    const { nhom_id: _boNhomCongThuc, ...ctThan } = b;   // màn món không còn nhóm công thức (A3) — đường gộp không đổi nhom_id
    const k = kiemCongThuc(ctThan);
    if (k.loi) return k;
    p.ct = k.ct;
  }
  if ('cach_pha' in b) {   // HUONG-DAN-PHA-1: quyền theo cổng manage_settings của route (không thuộc PHAN_CONG_THUC)
    const c = cachPha.kiem(b.cach_pha);
    if (c.loi) return c;
    p.cachPha = c.buoc;
  }
  if ('mon_duoc_them' in b) {
    const ds = b.mon_duoc_them;
    if (!(Array.isArray(ds) && ds.every((x) => Number.isInteger(x) && x > 0) && new Set(ds).size === ds.length)) return LOI_TOPPING;
    p.monDuocThem = ds;
  }
  return p;
}

/** B5: topping `id` → đúng danh sách món được thêm (tick / bỏ tick ở từng món) — trong giao dịch, đọc ngay trước khi ghi. */
async function ghiMonDuocThem(tx, id, ds) {
  const t = await tx.queryOne('SELECT category FROM pos_products WHERE id = ?', [id]);
  if (!t || !laToppingTheoNhom(t.category)) return huy(loi(400, 'YEU_CAU_KHONG_HOP_LE', '"Món được thêm topping này" chỉ dành cho món ở nhóm Topping'));
  // XOA-MON-1: món đã xoá ngoài cuộc — màn không thấy nó thì không phải bỏ tick (khôi phục về nguyên); màn CŨ còn gửi id vừa xoá thì bỏ qua id đó
  const tat = await tx.query('SELECT id, is_active, topping_cho_mon, da_xoa FROM pos_products WHERE COALESCE(la_topping, 0) = 0');
  const mon = tat.filter((p) => !daXoa(p));
  const boQua = new Set(tat.filter(daXoa).map((p) => Number(p.id)));
  ds = ds.filter((x) => !boQua.has(x));
  const muon = new Set(ds);
  const theoId = new Map(mon.map((p) => [Number(p.id), p]));
  // Mỗi id phải là món thường; món ĐÃ có topping này được giữ dù đang ẩn (dữ liệu cũ — K5); tick MỚI chỉ cho món đang bán.
  if (ds.some((x) => { const p = theoId.get(x); return !p || (!docDs(p.topping_cho_mon).map(Number).includes(id) && Number(p.is_active) !== 1); })) return huy(LOI_TOPPING);
  for (const p of mon) {
    const cu = docDs(p.topping_cho_mon).map(Number);
    const co = cu.includes(id);
    if (co === muon.has(Number(p.id))) continue;
    const moi = co ? cu.filter((x) => x !== id) : [...cu, id];
    if (moi.length > TOPPING_MOI_MON_TOI_DA) return huy(loi(400, 'TOPPING_KHONG_HOP_LE', `Mỗi món tối đa ${TOPPING_MOI_MON_TOI_DA} topping`));
    await tx.run('UPDATE pos_products SET topping_cho_mon = ?, updated_at = ? WHERE id = ?', [JSON.stringify(moi), getNow(), p.id]);
  }
  return {};
}

/** Ghi mọi phần đã kiểm trong MỘT giao dịch (id null = món mới). Bất kỳ phần nào hỏng → { huy, loi } (trongGiaoDich rollback cả). */
async function ghiLuuMon(tx, idVao, p, nguoi) {
  let id = idVao;
  if (id == null) {
    const t = await taoMon(tx, p.tao);
    if (t.loi) return t;
    id = t.id;
  }
  if (Object.keys(p.mon.doi).length || p.mon.boTopping || p.xacNhanGo) {
    const r = await ghiMon(tx, id, p.mon, p.xacNhanGo);
    if (r.loi) return r;
  } else {
    const c = await tx.queryOne('SELECT da_xoa FROM pos_products WHERE id = ?', [id]);
    if (!c) return huy(LOI_KHONG_THAY);
    if (daXoa(c)) return huy(LOI_DA_XOA);   // XOA-MON-1: màn sửa món (PUT /kho/mon) không ghi vào món đã xoá — cùng vị từ với ghiMon. Đường giá SX / ảnh / PUT /kho/san-pham không chặn: không đường nào ghi is_active
  }
  if (p.gia !== undefined && idVao != null
    && !(await ghiGia(tx, await tx.queryOne('SELECT sx_product_type, sx_product_id FROM pos_products WHERE id = ?', [id]), p.gia)).changes) {
    return huy(loi(409, 'KHONG_GHI_DUOC_GIA', 'Món này chưa có khoá giá — không ghi được giá, báo người làm kỹ thuật'));   // khoá SX NULL (soát lần 1)
  }
  if (p.donVi) await themDonViBan(tx, p.donVi);
  if (p.co) {
    const r = await coLy.ghiCoMon(tx, id, p.co, p.coChuQuan);
    if (r.sai) return huy(loi(r.sai.status, r.sai.code, r.sai.error));
  }
  if (p.ct) {
    const r = await ghiCongThuc(tx, id, p.ct);
    if (r.loi) return r;
  }
  if (p.monDuocThem) {
    const r = await ghiMonDuocThem(tx, id, p.monDuocThem);
    if (r.loi) return r;
  }
  if (p.cachPha) await cachPha.ghi(tx, id, p.cachPha, { nguoi, luc: getNow() });
  return { id };
}

/**
 * KHO-THE-1 C2 (chủ quán 5A): món có đang bán ở quầy không — đỏ / xanh lấy THẲNG từ dòng của món trong menu quầy (products.js menuQuay: có trong menu
 * && sellable — KHÔNG viết vị từ thứ hai); lý do tách theo đúng banHang.chuaSan. Hết hàng (stock_quantity = 0 máy chủ trả) là dòng VÀNG riêng.
 * Trả null khi không có món.
 */
const LY_DO_BAN = { TAT_BAN: 'đang tắt bán', NHOM_AN: 'nhóm của món đang ẩn ở quầy', CHUA_GIA: 'chưa có giá', CHUA_CACH_LAM: 'chưa chọn cách làm',
  CONG_THUC_RONG: 'công thức chưa có nguyên liệu' };
async function trangThaiBan(csdl, spId, xoa = false) {   // xoa: thêm hai trường của hộp hỏi Xoá món (chỉ lúc bấm — đếm đơn quét pos_order_items)
  const p = await csdl.queryOne(`SELECT p.id, p.price, p.is_active, s.kieu FROM pos_products p LEFT JOIN kho_san_pham s ON s.pos_product_id = p.id
    WHERE p.id = ?`, [spId]);
  if (!p) return null;
  const dong = (await require('../routes/products').menuQuay()).find((x) => Number(x.id) === spId);   // nạp muộn: products.js nạp kho/banHang
  const ma = [];
  if (Number(p.is_active) !== 1) ma.push('TAT_BAN');
  else if (!dong) ma.push('NHOM_AN');
  if (!(typeof p.price === 'number' && p.price > 0)) ma.push('CHUA_GIA');
  if (!p.kieu || p.kieu === 'chua_dinh_luong') ma.push('CHUA_CACH_LAM');
  else if (require('./banHang').chuaSan({ id: spId, kieu: p.kieu }, await duLieu.docBangCongThuc(csdl))) ma.push('CONG_THUC_RONG');
  const het = !!dong && dong.stock_quantity === 0 && !dong.khong_quan_kho;
  return { ban_duoc: !!dong && dong.sellable === true, ly_do: ma.map((m) => ({ ma: m, chu: LY_DO_BAN[m] })), het_hang: het,
    ma_het: het ? (p.kieu === 'lam_san' ? 'HET_THANH_PHAM' : 'THIEU_NGUYEN_LIEU') : null,
    // XOA-MON-1: cho hộp hỏi "Xoá món" — số ĐƠN cũ có món (không đếm dòng), món chưa xoá đang dùng món này làm thành phần công thức
    ...(xoa && { so_don: Number((await csdl.queryOne('SELECT COUNT(DISTINCT order_id) AS n FROM pos_order_items WHERE product_id = ?', [spId])).n),
    thanh_phan_cua: (await csdl.query(`SELECT DISTINCT p.name FROM kho_cong_thuc c JOIN pos_products p ON p.id = c.san_pham_id
      WHERE c.thanh_phan_id = ? AND COALESCE(p.da_xoa, 0) = 0 ORDER BY p.name`, [spId])).map((r) => r.name) }) };
}

// ── XOA-MON-1: xoá MỀM / khôi phục (route POST /products/:id/xoa · /khoi-phuc và xoá nhóm kèm món gọi CÙNG hàm) ──
/** Một dòng nhật ký sửa món (kho_nhat_ky_sua, đối tượng 'mon') — cùng chỗ cachPha.ghi ghi. ai = { nguoi, luc }. */
async function ghiNhatKyXoa(tx, p, cu, moi, { nguoi, luc }) {
  const { ghiNhatKy, maLuotMoi } = require('./ghiNguyenLieu');   // nạp muộn: ghiNguyenLieu nạp duLieu, duLieu nạp cachPha
  await ghiNhatKy(tx, { id: p.id, ten: p.name, truong: 'da_xoa', cu, moi }, { doiTuong: 'mon', lyDo: moi === '1' ? 'Xoá món' : 'Khôi phục món', nguoi, luc, maLuot: maLuotMoi(luc) });
}
/** Xoá món `id`: da_xoa 1 + is_active 0 (món đã xoá tự ra khỏi mọi chỗ "đang bán"), gỡ khỏi topping của món khác, nhật ký. Đã xoá → {} (lặp lại được);
 *  điều kiện "chưa xoá" nằm trong câu ghi — hai người cùng bấm chỉ một lượt ghi. Trả {} hoặc { huy, loi }. */
async function xoaMon(tx, id, ai) {
  const p = await tx.queryOne('SELECT id, name FROM pos_products WHERE id = ?', [id]);
  if (!p) return huy(LOI_KHONG_THAY);
  const r = await tx.run('UPDATE pos_products SET da_xoa = 1, is_active = 0, xoa_luc = ?, xoa_boi = ?, updated_at = ? WHERE id = ? AND COALESCE(da_xoa, 0) = 0',
    [ai.luc, ai.nguoi, ai.luc, id]);
  if (!r.changes) return {};
  await goTopping(tx, await monDungTopping(tx, id), id);
  await ghiNhatKyXoa(tx, p, '0', '1', ai);
  return {};
}
/** Khôi phục: da_xoa 0, is_active GIỮ 0 (chủ quán tự bật bán lại). Trùng tên món đang bán (CÙNG vị từ tenTrung) → 409 TEN_TRUNG. Chưa xoá → {}. */
async function khoiPhucMon(tx, id, ai) {
  const p = await tx.queryOne('SELECT id, name, da_xoa FROM pos_products WHERE id = ?', [id]);
  if (!p) return huy(LOI_KHONG_THAY);
  if (!daXoa(p)) return {};
  if (await tenTrung(tx, p.name, id)) return huy(loi(409, 'TEN_TRUNG', 'Đã có món đang bán cùng tên — đổi tên món kia trước rồi khôi phục'));
  const r = await tx.run('UPDATE pos_products SET da_xoa = 0, xoa_luc = NULL, xoa_boi = NULL, updated_at = ? WHERE id = ? AND da_xoa = 1', [ai.luc, id]);
  if (r.changes) await ghiNhatKyXoa(tx, p, '1', '0', ai);
  return {};
}

/** NHATKY-CAIDAT-1: ảnh chụp các cột cài đặt của món (mỗi món một đối tượng 'mon:<id>') — mọi cửa ghi món dùng chung; món mới / mất tự thành _tao / _xoa.
 *  `loc` = { dk, ts }: chỉ các món cửa chạm (giá loạt, giá một món, thứ tự một nhóm) — giữ giao dịch ghi ngắn trên Turso. Không có `loc` = CẢ bảng:
 *  tạo / sửa / chép món còn sửa topping_cho_mon của món KHÁC (ghiMon, ghiLuuMon). */
const chupMon = (tx, loc) => nk.chupDong(tx, `SELECT 'mon:' || id AS _id, name AS _ten, name, category, unit, sort_order,
  is_active, price, gia_ban_rieng, is_special_group, ghi_chu_nhanh, topping_cho_mon, he_so_diem, khong_vao_ct FROM pos_products${loc ? ` WHERE ${loc.dk}` : ''}`, loc ? loc.ts : []);
/** (bí danh huong_dan_pha: utils/ không nhắc tên cột cách pha — HUONG-DAN-PHA-1 A3e.) Công thức kho của MỘT món: dòng kho_san_pham + các dòng công thức gộp thành một mảng [nguyên liệu, món con, lượng] (xếp cố định). */
const chupCongThuc = (tx, spId) => (spId == null ? {} : nk.chupDong(tx, `SELECT 'cong_thuc:' || sp.pos_product_id AS _id,
  'Công thức ' || COALESCE(p.name, sp.pos_product_id) AS _ten, sp.kieu, sp.nhom_id, sp.han_ngay, sp.cho_ban_thieu, sp.me_ra, sp.me_ghi, sp.cach_pha AS huong_dan_pha,
  (SELECT json_group_array(json_array(c.nguyen_lieu_id, c.thanh_phan_id, c.luong)) FROM (SELECT * FROM kho_cong_thuc WHERE san_pham_id = ?
    ORDER BY nguyen_lieu_id, thanh_phan_id) c) AS cong_thuc
  FROM kho_san_pham sp LEFT JOIN pos_products p ON p.id = sp.pos_product_id WHERE sp.pos_product_id = ?`, [Number(spId), Number(spId)]));
/** spId (hoặc kq.id của món vừa tạo): kèm công thức của món đó (đường gộp /kho/mon lưu cả hai trong một lượt). Kèm khoá đơn vị quán thêm
 *  (themDonViBan ghi trong cùng lượt lưu món). */
const nkMon = (cua, man = 'Kho › Món', spId = null, loc = null) => ({ cua, man, chup: async (tx, kq) => ({ ...await chupMon(tx, loc),
  ...await chupCongThuc(tx, spId ?? kq?.id), ...await nk.chupKhoa(tx, [KHOA_DON_VI_BAN]) }) });
/** Lọc chupMon theo khoá SX (sx_product_type:sx_product_id) — cửa giá dùng khoá này thay id. `doiTuong` ('mon:<id>' của dòng đang khôi phục):
 *  luôn chụp món đó, để thân gửi món khác bị bắt là KHOI_PHUC_SAI chứ không lẫn thành DA_DOI_SAU. */
const locKhoaSx = (ds, doiTuong = null) => ({
  dk: `(sx_product_type || ':' || sx_product_id IN (${ds.map(() => '?').join(', ') || 'NULL'}) OR 'mon:' || id = ?)`,
  ts: [...ds.map((p) => `${p.sx_product_type}:${p.sx_product_id}`), doiTuong] });

module.exports = { nkMon, locKhoaSx, chupCongThuc, trangThaiBan, LOAI_MON_POS, DON_VI_BAN_MAC_DINH, KHOA_DON_VI_BAN, PHAN_CONG_THUC, ME_GHI_TOI_DA, tenMon, chuNgan, coNhom, kiemMon, ghiMon, taoMon,
  ghiGia, docDong, kiemCongThuc, ghiCongThuc, kiemVong, donViBan, docDonViBan, kiemLuuMon, ghiLuuMon, xoaMon, khoiPhucMon };
