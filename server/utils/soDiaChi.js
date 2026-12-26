/**
 * SO-DIA-CHI-1 (chủ quán duyệt 10.12) — SỔ ĐỊA CHỈ của khách: MỘT module cho App (routes/kh/diaChi.js) và quầy (routes/customers-v2.js).
 * Bảng pos_khach_dia_chi (bước 079). Luật:
 * - Tối đa SO_TOI_DA địa chỉ / khách — khoá TRONG câu ghi (INSERT … SELECT … WHERE COUNT < 5, giao dịch ghi độc quyền): hai lượt cùng lúc không vượt.
 * - Có vị trí (ma_vi_tri: App gửi riêng; quầy DÁN mã trong chữ → máy chủ tách — SDC-MA-1) → chữ không bắt buộc; không vị trí → chữ ≥ 5 ký tự
 *   (MỘT hàm kiểm cho App và quầy; CHECK ở CSDL là khoá cuối).
 * - MỘT mặc định: địa chỉ đầu tự mặc định; đặt mặc định mới bỏ cái cũ trong cùng giao dịch; xoá mặc định → địa chỉ id nhỏ nhất còn lại thành mặc định.
 * - pos_customers.address = chuỗi ghép của địa chỉ mặc định (mã ĐẦU — GIAO-MA-DAU-1) hoặc NULL — ghi lại trong CÙNG giao dịch mọi lần sửa sổ (App cũ,
 *   bill, quầy đọc address như cũ). Quầy không bao giờ nhận mã làm chữ: dsChoQuay bỏ ma_vi_tri, chữ qua boMaViTri.
 * - Mọi câu đọc / ghi theo (id, khach_id) — khách A chạm địa chỉ của B → 404 DIA_CHI_KHONG_CO (không lộ có hay không).
 */
const { query, queryOne, beginTransaction } = require('../database');
const { getNow } = require('./helpers');
const { boMaViTri, tachMaViTri, lamSachChu, MA_DAY_DU, MA_NUA_VOI } = require('./maViTri');

const SO_TOI_DA = 5;
const TEN_NHA = 'Nhà';   // tên địa chỉ tạo từ chuỗi cũ (bước 079, đường cũ, tạo khách)
const GIOI = { TEN: 30, CHU_TOI_THIEU: 5, CHU: 200, PHUONG: 60, GHI_CHU: 200 };
const LOI_DIA_CHI = {
  QUA_SO_DIA_CHI: [409, `Sổ địa chỉ đã đủ ${SO_TOI_DA} — xoá bớt một địa chỉ rồi thêm`],
  DIA_CHI_KHONG_CO: [404, 'Không tìm thấy địa chỉ này'],
  DIA_CHI_CAN_CHU: [400, `Chưa có vị trí — nhập số nhà, ngõ / ngách, tên đường (ít nhất ${GIOI.CHU_TOI_THIEU} ký tự)`],
  TEN_DIA_CHI_SAI: [400, `Tên địa chỉ từ 1 đến ${GIOI.TEN} ký tự`],
  MA_VI_TRI_SAI: [400, 'Mã vị trí không hợp lệ'],
  GHI_CHU_QUA_DAI: [400, `Ghi chú cho shipper tối đa ${GIOI.GHI_CHU} ký tự`],
};
const LOI_MA_QUAY = 'Mã vị trí chưa đúng — dán đủ mã khách gửi (vd 7PG7XRXQ+RC)';   // SDC-MA-1: lời riêng cửa quầy (App giữ lời LOI_DIA_CHI)
const CHU_QUA_DAI = { CHU: `Số nhà, ngõ / ngách, tên đường tối đa ${GIOI.CHU} ký tự`, PHUONG: `Phường / Xã tối đa ${GIOI.PHUONG} ký tự` };
const loi = (code, error) => ({ loi: { code, ...(error ? { error } : {}) } });

const chuan = lamSachChu;   // MỘT luật làm sạch cho mọi đường ghi sổ (maViTri.js — cả đường cũ, tạo khách, bước 079): sổ không lưu ký tự điều khiển
const dai = (s) => [...s].length;
// đếm KÝ TỰ như length(trim(chu)) của CHECK ở CSDL — không đơn vị UTF-16 ("Nhà😀" = 4, soát lần 1); chữ đã qua `chuan` nên không còn NUL
const coViTriHoacChu = (d) => !!d.ma_vi_tri || (typeof d.chu === 'string' && dai(d.chu.trim()) >= GIOI.CHU_TOI_THIEU);
/** Chuỗi gửi Ahamove / cột address: mã ĐẦU, rồi chữ, rồi phường — bỏ phần rỗng, nối ", ". */
const ghepDiaChi = (d) => [d.ma_vi_tri, d.chu, d.phuong].filter(Boolean).join(', ');

/** MỘT hàm kiểm thân yêu cầu cho App (choViTri) và quầy. Chỉ khoá CÓ trong thân mới xét (sửa từng phần); them = true thì bắt `ten`.
 *  → { cot: { ten?, ma_vi_tri?, chu?, phuong?, ghi_chu? }, macDinh } | { loi }. Chữ chứa mã: App → bỏ mã (vị trí đi qua ma_vi_tri riêng);
 *  quầy → TÁCH mã đầy đủ làm ma_vi_tri (SDC-MA-1, chủ quán 11.12), chữ không mã thì không đụng vị trí cũ, còn dấu mã thiếu / sai → MA_VI_TRI_SAI. */
function kiemDiaChi(b, { choViTri = false, them = false } = {}) {
  if (!b || typeof b !== 'object' || Array.isArray(b)) return loi('YEU_CAU_KHONG_HOP_LE');
  if (!choViTri && ('ma_vi_tri' in b || 'mac_dinh' in b)) return loi('YEU_CAU_KHONG_HOP_LE');   // quầy không lấy / sửa vị trí, không đổi mặc định (câu 7)
  const cot = {};
  const chuOi = (k) => (b[k] === null || b[k] === '' ? null : typeof b[k] === 'string' ? chuan(b[k]) || null : undefined);
  if (them || 'ten' in b) {
    const t = typeof b.ten === 'string' ? chuan(b.ten) : '';
    if (!t || dai(t) > GIOI.TEN) return loi('TEN_DIA_CHI_SAI');
    cot.ten = t;
  }
  if ('ma_vi_tri' in b) {
    const m = chuOi('ma_vi_tri');
    if (m === undefined || (m !== null && !MA_DAY_DU.test(m.toUpperCase()))) return loi('MA_VI_TRI_SAI');
    cot.ma_vi_tri = m && m.toUpperCase();
  }
  if ('chu' in b) {
    const c = chuOi('chu');
    if (c === undefined) return loi('YEU_CAU_KHONG_HOP_LE');
    const t = choViTri ? { ma: null, chu: c } : tachMaViTri(c);
    const chu = t.chu && boMaViTri(t.chu);   // App: bỏ mã; cả hai: bỏ phẩy / khoảng trắng hai đầu như luật cũ (soát lần 2)
    if (chu && dai(chu) > GIOI.CHU) return loi('DIA_CHI_QUA_DAI', CHU_QUA_DAI.CHU);   // độ dài báo TRƯỚC phép soi mã (soát lần 3)
    if (!choViTri && t.chu && MA_NUA_VOI.test(t.chu)) return loi('MA_VI_TRI_SAI', LOI_MA_QUAY);   // soi trên t.chu — boMaViTri bỏ mất mã rút gọn
    cot.chu = chu || null;
    if (t.ma) cot.ma_vi_tri = t.ma;
  }
  if ('phuong' in b) {
    const p = chuOi('phuong');
    if (p === undefined) return loi('YEU_CAU_KHONG_HOP_LE');
    if (p && dai(p) > GIOI.PHUONG) return loi('DIA_CHI_QUA_DAI', CHU_QUA_DAI.PHUONG);
    cot.phuong = p;
  }
  if ('ghi_chu' in b) {
    const g = chuOi('ghi_chu');
    if (g === undefined) return loi('YEU_CAU_KHONG_HOP_LE');
    if (g && dai(g) > GIOI.GHI_CHU) return loi('GHI_CHU_QUA_DAI');
    cot.ghi_chu = g;
  }
  // sửa: bỏ mặc định = đặt mặc định cho địa chỉ khác (false → 400); thêm: false = không đặt mặc định (form App gửi nguyên công tắc tắt — soát lần 2)
  if ('mac_dinh' in b && b.mac_dinh !== true && !(them && b.mac_dinh === false)) return loi('YEU_CAU_KHONG_HOP_LE');
  return { cot, macDinh: b.mac_dinh === true };
}

/** address của khách = chuỗi ghép của địa chỉ mặc định | NULL — gọi trong CÙNG giao dịch với mọi lần sửa sổ. */
async function dongBoAddress(tx, khachId) {
  const md = await tx.queryOne('SELECT ma_vi_tri, chu, phuong FROM pos_khach_dia_chi WHERE khach_id = ? AND mac_dinh = 1', [khachId]);
  await tx.run('UPDATE pos_customers SET address = ?, updated_at = ? WHERE id = ?', [md ? ghepDiaChi(md) : null, getNow(), khachId]);
}
async function datMacDinh(tx, khachId, id) {
  await tx.run('UPDATE pos_khach_dia_chi SET mac_dinh = 0 WHERE khach_id = ? AND mac_dinh = 1 AND id <> ?', [khachId, id]);
  await tx.run('UPDATE pos_khach_dia_chi SET mac_dinh = 1 WHERE id = ? AND khach_id = ?', [id, khachId]);
}
async function trongGiaoDich(lam) {
  const tx = await beginTransaction();
  try {
    const kq = await lam(tx);
    if (kq && kq.loi) await tx.rollback(); else await tx.commit();
    return kq;
  } catch (e) {
    await tx.rollback();
    throw e;
  }
}
const CAU_THEM = `INSERT INTO pos_khach_dia_chi (khach_id, ten, ma_vi_tri, chu, phuong, ghi_chu, mac_dinh, tao_luc, sua_luc, sua_boi)
  SELECT ?, ?, ?, ?, ?, ?, CASE WHEN EXISTS (SELECT 1 FROM pos_khach_dia_chi WHERE khach_id = ? AND mac_dinh = 1) THEN 0 ELSE 1 END, ?, ?, ?
  WHERE (SELECT COUNT(*) FROM pos_khach_dia_chi WHERE khach_id = ?) < ${SO_TOI_DA}`;
const themDong = (tx, khachId, d, nguoi, now) => tx.run(CAU_THEM,
  [khachId, d.ten, d.ma_vi_tri ?? null, d.chu ?? null, d.phuong ?? null, d.ghi_chu ?? null, khachId, now, now, nguoi, khachId]);

/** Thêm địa chỉ → { id } | { loi }. Địa chỉ đầu tự thành mặc định; mac_dinh: true (App) → thành mặc định.
 *  `sauKhi(tx)` (NHAT-KY-1, chỉ cửa quầy truyền): chạy trong CÙNG giao dịch khi ghi thành công — dòng Nhật ký hoạt động; App không truyền → như cũ. */
async function them(khachId, b, nguoi, { choViTri = false, sauKhi = null } = {}) {
  const k = kiemDiaChi(b, { choViTri, them: true });
  if (k.loi) return k;
  if (!coViTriHoacChu(k.cot)) return loi('DIA_CHI_CAN_CHU');
  return trongGiaoDich(async (tx) => {
    const kq = await themDong(tx, khachId, k.cot, nguoi, getNow());
    if (kq.changes !== 1) return loi('QUA_SO_DIA_CHI');
    const id = Number(kq.lastInsertRowid);
    if (k.macDinh) await datMacDinh(tx, khachId, id);
    await dongBoAddress(tx, khachId);
    if (sauKhi) await sauKhi(tx);
    return { id };
  });
}

/** Sửa từng phần địa chỉ CỦA khachId → { id } | { loi }. Kiểm "vị trí hoặc chữ" trên dòng SAU khi sửa. */
async function sua(khachId, id, b, nguoi, { choViTri = false, sauKhi = null } = {}) {
  const k = kiemDiaChi(b, { choViTri });
  if (k.loi) return k;
  const cot = Object.keys(k.cot);
  if (!cot.length && !k.macDinh) return loi('YEU_CAU_KHONG_HOP_LE');
  return trongGiaoDich(async (tx) => {
    const cu = await tx.queryOne('SELECT * FROM pos_khach_dia_chi WHERE id = ? AND khach_id = ?', [id, khachId]);
    if (!cu) return loi('DIA_CHI_KHONG_CO');
    if (!coViTriHoacChu({ ...cu, ...k.cot })) return loi('DIA_CHI_CAN_CHU');
    await tx.run(`UPDATE pos_khach_dia_chi SET ${cot.map((c) => `${c} = ?, `).join('')}sua_luc = ?, sua_boi = ? WHERE id = ?`,
      [...cot.map((c) => k.cot[c]), getNow(), nguoi, cu.id]);
    if (k.macDinh) await datMacDinh(tx, khachId, cu.id);
    await dongBoAddress(tx, khachId);
    if (sauKhi) await sauKhi(tx);
    return { id: cu.id };
  });
}

/** Xoá địa chỉ CỦA khachId → { id } | { loi }. Xoá trúng mặc định → địa chỉ id nhỏ nhất còn lại thành mặc định (câu 4). */
async function xoa(khachId, id) {
  return trongGiaoDich(async (tx) => {
    const cu = await tx.queryOne('SELECT id, mac_dinh FROM pos_khach_dia_chi WHERE id = ? AND khach_id = ?', [id, khachId]);
    if (!cu) return loi('DIA_CHI_KHONG_CO');
    await tx.run('DELETE FROM pos_khach_dia_chi WHERE id = ?', [cu.id]);
    if (Number(cu.mac_dinh) === 1) {
      await tx.run(`UPDATE pos_khach_dia_chi SET mac_dinh = 1 WHERE id = (SELECT MIN(id) FROM pos_khach_dia_chi WHERE khach_id = ?)`, [khachId]);
    }
    await dongBoAddress(tx, khachId);
    return { id: cu.id };
  });
}

/** Đường CŨ ghi một ô địa chỉ (App cũ PUT /toi dia_chi, quầy PUT /:phone/address): `chuoi` đã qua chuanDiaChi (chuỗi | null).
 *  Kiểm TRƯỚC khi ghi gì (route gọi chuoiCuHopLe trước, kèm `hienTai` = address đang có): bằng address đang có → { giu } (gửi lại nguyên — App cũ
 *  sửa tên / xưng hô gửi kèm; không kiểm, không ghi: địa chỉ cũ ngắn không có dòng sổ vẫn sửa được hồ sơ — soát lần 1); có chữ → { ma, chu }; null → xoá. */
const chuanCu = (v) => (typeof v === 'string' ? v.normalize('NFC').trim() || null : null);   // CÙNG phép chuẩn với chuanDiaChi (maKhach.js) cho cả hai vế
function chuoiCuHopLe(chuoi, hienTai) {
  if (hienTai !== undefined && chuanCu(chuoi) === chuanCu(hienTai)) return { giu: true };   // address cũ ghi THÔ (khoảng trắng thừa, NFD) — soát lần 2
  if (chuoi == null) return { xoa: true };
  const t = tachMaViTri(chuan(chuoi));   // cùng luật làm sạch với App mới (soát lần 3: một đầu vào, một kết quả)
  return coViTriHoacChu({ ma_vi_tri: t.ma, chu: t.chu }) ? { ma: t.ma, chu: t.chu } : loi('DIA_CHI_CAN_CHU');
}
/** Có chữ → sửa địa chỉ mặc định (sổ trống → tạo "Nhà" mặc định); null → xoá địa chỉ mặc định (câu 5). → { address } | { loi }. */
async function datTuChuoiCu(khachId, chuoi, nguoi, { sauKhi = null } = {}) {   // sauKhi: như them (không chạy khi { giu } / lỗi)
  return trongGiaoDich(async (tx) => {
    const hienTai = (await tx.queryOne('SELECT address FROM pos_customers WHERE id = ?', [khachId]))?.address ?? null;
    const t = chuoiCuHopLe(chuoi, hienTai);
    if (t.loi) return t;
    if (t.giu) return { address: hienTai };   // gửi lại nguyên địa chỉ đang có → không đụng sổ
    const md = await tx.queryOne('SELECT id FROM pos_khach_dia_chi WHERE khach_id = ? AND mac_dinh = 1', [khachId]);
    const now = getNow();
    if (t.xoa) {
      if (md) {
        await tx.run('DELETE FROM pos_khach_dia_chi WHERE id = ?', [md.id]);
        await tx.run(`UPDATE pos_khach_dia_chi SET mac_dinh = 1 WHERE id = (SELECT MIN(id) FROM pos_khach_dia_chi WHERE khach_id = ?)`, [khachId]);
      }
    } else if (md) {
      await tx.run('UPDATE pos_khach_dia_chi SET ma_vi_tri = ?, chu = ?, phuong = NULL, sua_luc = ?, sua_boi = ? WHERE id = ?', [t.ma, t.chu, now, nguoi, md.id]);
    } else if ((await themDong(tx, khachId, { ten: TEN_NHA, ma_vi_tri: t.ma, chu: t.chu }, nguoi, now)).changes !== 1) {
      return loi('QUA_SO_DIA_CHI');
    }
    await dongBoAddress(tx, khachId);
    if (sauKhi) await sauKhi(tx);
    return { address: (await tx.queryOne('SELECT address FROM pos_customers WHERE id = ?', [khachId]))?.address ?? null };
  });
}

/** Lúc TẠO khách có `address` (khachMoi.js taoKhach — mọi đường tạo khách): dòng "Nhà" mặc định trong cùng `db` (module hoặc giao dịch).
 *  Chuỗi không vị trí mà < 5 ký tự → không tạo dòng (giữ address như cũ — cùng luật bước 079). */
async function themKhiTaoKhach(db, khachId, chuoi, nguoi) {
  const t = chuoiCuHopLe(typeof chuoi === 'string' ? chuoi : null);
  if (t.loi || t.xoa) return;
  const now = getNow();
  if ((await themDong(db, khachId, { ten: TEN_NHA, ma_vi_tri: t.ma, chu: t.chu }, nguoi, now)).changes === 1) await dongBoAddress(db, khachId);
}

const docSo = (khachId, db = { query }) => db.query(`SELECT * FROM pos_khach_dia_chi WHERE khach_id = ? ORDER BY mac_dinh DESC, id`, [khachId]);
/** App: danh sách TRẮNG trường (dia_chi = chuỗi ghép, mã ĐẦU — như App đang gửi báo phí). */
const choApp = (d) => ({ id: d.id, ten: d.ten, dia_chi: ghepDiaChi(d), chu: d.chu ?? null, phuong: d.phuong ?? null, ma_vi_tri: d.ma_vi_tri ?? null,
  ghi_chu: d.ghi_chu ?? null, mac_dinh: Number(d.mac_dinh) === 1 });
const BAN_DO = 'https://www.google.com/maps/search/?api=1&query=';
/** Quầy: KHÔNG có ma_vi_tri, chữ đã bỏ mã; co_vi_tri + ban_do (đường dẫn mở bản đồ — máy chủ không gọi dịch vụ bản đồ nào). */
const choQuay = (d) => ({ id: d.id, ten: d.ten, chu: boMaViTri(d.chu ?? '') || null, phuong: d.phuong ?? null, ghi_chu: d.ghi_chu ?? null,
  mac_dinh: Number(d.mac_dinh) === 1, co_vi_tri: !!d.ma_vi_tri, ban_do: d.ma_vi_tri ? BAN_DO + encodeURIComponent(d.ma_vi_tri) : null });
const dsChoApp = async (khachId) => (await docSo(khachId)).map(choApp);
const dsChoQuay = async (khachId) => (await docSo(khachId)).map(choQuay);

/** Dòng sổ để báo phí — khachId (App) thì CHỈ dòng của chính khách; quầy (null) đọc được sổ mọi khách. → dòng | null */
const docChoBaoPhi = (id, khachId = null) => (Number.isInteger(id) && id > 0
  ? queryOne(`SELECT * FROM pos_khach_dia_chi WHERE id = ?${khachId != null ? ' AND khach_id = ?' : ''}`, khachId != null ? [id, khachId] : [id])
  : Promise.resolve(null));

module.exports = { SO_TOI_DA, GIOI, LOI_DIA_CHI, kiemDiaChi, ghepDiaChi, them, sua, xoa, chuoiCuHopLe, datTuChuoiCu, themKhiTaoKhach,
  dsChoApp, dsChoQuay, docChoBaoPhi, choQuay };
