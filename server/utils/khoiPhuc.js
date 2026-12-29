/**
 * SAOLUU-2 — khôi phục sao lưu Excel: MỘT vị từ cho xem trước và khôi phục (lapKeHoach), MỘT giao dịch cho cả lần khôi phục (thucHien).
 * - Đọc trang với ô trống = null (sheet_to_json mặc định BỎ ô trống → cột trống ở dòng đầu mất ở mọi dòng); ô chữ rỗng '' giữ ''.
 * - Cột = cột của trang ∩ cột bảng hiện tại (PRAGMA table_info); cột lạ / đã bỏ → cot_bo_qua.
 * - Tất cả hoặc không: xoá (con trước) + chèn (cha trước, theo thứ tự BACKUP_TABLES — libsql bật khoá ngoại) trong một giao dịch; dòng đầu
 *   tiên hỏng → rollback, ném lỗi có bang / trang / dong (số dòng Excel) / ly_do.
 * Luật trang tiền ở backup.js (trangTien), chạy TRƯỚC hàm này: tệp có trang tiền có dòng → chế độ sổ tiền (KHOIPHUC-1, dưới) — chỉ vào máy TRỐNG.
 */
const XLSX = require('xlsx');
const { query } = require('../database');
const { trongGiaoDich } = require('../routes/wallets');   // cùng khuôn giuCho.js: một giao dịch, lỗi thì rollback rồi ném tiếp
const { chuanHoaGio } = require('./chuanHoaGio');   // GIO-VN-1: bản sao lưu cũ còn giờ UTC → đổi giờ VN như bước 012
const { getNow } = require('./helpers');
const { quaConHan } = require('./viKhach');

// SAOLUU-NHE-1: trang của tệp nén (saoLuuNen.docTep) đã là các dòng — cùng khuôn với trang Excel đọc ra (ô trống = null, __rowNum__).
const docTrang = (ws) => (ws.dongSan ? [...ws.dongSan] : XLSX.utils.sheet_to_json(ws, { defval: null }));
const docMeta = (wb) => (wb.Sheets._Metadata ? docTrang(wb.Sheets._Metadata)[0] || {} : {});
// MỘT tên trang cho xuất và đọc lại: Excel cắt tên trang ở 31 ký tự (hai trang mã Ahamove dài hơn — trước KHOIPHUC-1 đọc lại không nhận ra).
const tenTrang = (t) => t.label.substring(0, 31);

// ─── KHOIPHUC-1: khôi phục sổ tiền vào máy TRỐNG (Turso hỏng → dựng lại từ tệp đêm) ───
// MỘT vị từ "máy trống" (phiếu 4 vế + chủ quán Q4): không đơn, không dòng sổ ví, không ví có số dư, không dòng điểm, không voucher đã phát,
// gói khách, thẻ đã mua, gift card đã bán. `q` = tx.query (khôi phục — câu ĐẦU của giao dịch, quyết định) hoặc query (xem trước — chỉ báo sớm).
const VE_TRONG = ['pos_orders', 'pos_balance_transactions', 'pos_point_transactions', 'pos_voucher_grants', 'pos_customer_packages',
  'pos_membership_purchases', 'pos_gift_card'];
async function mayTrong(q) {
  const r = await q(`SELECT ${VE_TRONG.map((b) => `(SELECT COUNT(*) FROM ${b})`).join(' + ')} + (SELECT COUNT(*) FROM pos_wallets WHERE balance <> 0) AS n`);
  return Number(r[0].n) === 0;
}
const LOI_MAY_CO = 'Máy đang có dữ liệu bán hàng — chỉ khôi phục sổ tiền vào máy trống';

/** Các dòng tệp sẽ chép của bảng `b` (rỗng nếu trang bị bỏ / không có). */
const dongSeChep = (keHoach, b) => keHoach.find((m) => m.table === b && m.status === 'se_khoi_phuc')?.dong || [];

/** Tóm tắt cho chủ quán (xem trước + dòng nhật ký) — đọc từ kế hoạch: điểm CÒN HẠN cùng điều kiện BALANCE_SQL (diemKhach.js); ví = số khách DÙNG
 *  ĐƯỢC: bớt quà chào mừng đã hết hạn chưa chốt, CÙNG vị từ quaConHan của ví (wallets.js khaDungVi). */
function tomTat(keHoach, wb) {
  const dong = (b) => dongSeChep(keHoach, b);
  const now = getNow();
  const don = dong('pos_orders');
  return {
    ngay_sao_luu: docMeta(wb).backup_date ?? null,
    so_don: don.length,
    ngay_don_cuoi: don.reduce((a, d) => (String(d.created_at ?? '') > a ? String(d.created_at) : a), '') || null,
    tong_vi: dong('pos_wallets').reduce((s, d) => s + Number(d.balance || 0) - (quaConHan(d, now) ? 0 : Number(d.qua || 0)), 0),
    tong_diem: dong('pos_point_transactions').filter((d) => d.expires_at === null || String(d.expires_at) > now).reduce((s, d) => s + Number(d.points || 0), 0),
  };
}

/** Khách có trong nhật ký xoá của TỆP mà dòng khách của tệp còn SĐT thật (tệp sửa tay) → chặn: không để anDanh viết lại sổ tiền vừa chép. */
function khachXoaConSo(keHoach, tienTo) {
  const daXoa = new Set(dongSeChep(keHoach, 'pos_xoa_tai_khoan').map((d) => Number(d.khach_id)));
  return dongSeChep(keHoach, 'pos_customers').filter((d) => daXoa.has(Number(d.id)) && !String(d.phone ?? '').startsWith(tienTo)).map((d) => Number(d.id));
}

/** Kiểm sổ TRONG giao dịch (chủ quán Q1 = b): nhóm ĐỎ → ném (rollback); LỆCH CŨ / CẦN XEM trả về để liệt kê. */
async function kiemSo(tx) {
  const so = await require('./doiSoat').lechToanSo(tx.query);   // nạp muộn: doiSoat nạp bat_bien lười, không kéo vào lúc khởi động
  if (so.do.length) throw Object.assign(new Error('Sổ lệch sau khi chép'), { soLech: so.do });
  return so;
}

// Lý do ngắn cho chủ quán — không trả nguyên lời SQLite (LUAT §4).
const LY_DO = [[/CHECK constraint/i, 'vi phạm CHECK (giá trị không được phép)'], [/NOT NULL constraint/i, 'thiếu giá trị bắt buộc (NOT NULL)'],
  [/UNIQUE constraint|PRIMARY KEY/i, 'trùng khoá (UNIQUE)'],
  [/datatype mismatch/i, 'sai kiểu dữ liệu']];
// Khoá ngoại: cùng một mã mà nghĩa NGƯỢC nhau — xoá bảng cha khi bảng khác còn trỏ tới, hay chèn dòng con trỏ tới dòng không có.
const lyDo = (err, dangXoa) => (/FOREIGN KEY constraint/i.test(String(err?.message))
  ? (dangXoa ? 'còn dữ liệu ở bảng khác trỏ tới bảng này (khoá ngoại)' : 'trỏ tới dữ liệu không có (khoá ngoại)')
  : (LY_DO.find(([m]) => m.test(String(err?.message))) || [null, 'dữ liệu không hợp lệ'])[1]);
// CHỈ lỗi DỮ LIỆU của dòng (ràng buộc / sai kiểu) mới báo "dòng N hỏng"; lỗi hạ tầng (mạng, Turso hết giờ, kho bận…) ném nguyên → 500 / 409.
const laLoiDuLieu = (err) => /^SQLITE_(CONSTRAINT|MISMATCH)/.test(String(err?.code));

/** Kế hoạch từng trang của file: { sheet, table, label, recognized, fileRows, status: 'se_khoi_phuc' | 'skipped', code?, reason?, cot, cot_bo_qua, dong, viTri }. */
async function lapKeHoach(wb, bangSaoLuu) {
  // KHO-1 (chủ quán 28.10): kho_* CHỈ khi kho TRỐNG — đo MỘT lần; đếm lỗi (thiếu bảng kho) → bỏ qua bảng kho. pos_nang_cap không bao giờ.
  const demKho = await query('SELECT (SELECT COUNT(*) FROM kho_phieu) + (SELECT COUNT(*) FROM kho_nguyen_lieu) AS n').catch(() => null);
  const khoTrong = !!demKho && Number(demKho[0].n) === 0;
  const keHoach = [];
  for (const sheet of wb.SheetNames) {
    if (sheet === '_Metadata') continue;
    const viTri = bangSaoLuu.findIndex((t) => tenTrang(t) === sheet);
    const bang = bangSaoLuu[viTri];
    const dong = docTrang(wb.Sheets[sheet]);
    const muc = { sheet, table: bang?.name || 'unknown', label: bang?.label || sheet, recognized: !!bang, fileRows: dong.length, viTri };
    const boQua = (code, reason) => keHoach.push({ ...muc, status: 'skipped', code, reason });
    if (!bang) { boQua('BANG_LA', 'Không nhận diện được bảng'); continue; }
    if (bang.name === 'pos_nang_cap') { boQua('NANG_CAP_KHONG_KHOI_PHUC', 'Sổ nâng cấp dữ liệu không khôi phục bằng file'); continue; }
    if (bang.name.startsWith('kho_') && !khoTrong) {
      if (demKho) boQua('KHO_CO_DU_LIEU', 'Bỏ qua bảng kho vì kho đang có dữ liệu');
      else boQua('KHO_KHONG_DEM_DUOC', 'Bỏ qua bảng kho vì không đếm được kho (thiếu bảng?)');
      continue;
    }
    const cotBang = new Set((await query(`PRAGMA table_info(${bang.name})`)).map((c) => c.name));
    if (!cotBang.size) { boQua('BANG_CHUA_CO', 'Bỏ qua vì cơ sở dữ liệu chưa có bảng này'); continue; }
    if (!dong.length) { boQua('TRANG_TRONG', 'Không có dữ liệu'); continue; }   // chủ quán 31.10: trang trống → bỏ qua, KHÔNG xoá bảng
    const cotTrang = Object.keys(dong[0]);
    const cot = cotTrang.filter((c) => cotBang.has(c));
    if (!cot.length) { boQua('KHONG_CO_COT_KHOP', 'Bỏ qua vì không cột nào của trang khớp bảng'); continue; }
    keHoach.push({ ...muc, status: 'se_khoi_phuc', dong, cot, cot_bo_qua: cotTrang.filter((c) => !cotBang.has(c)) });
  }
  return keHoach;
}

/** Chạy kế hoạch trong MỘT giao dịch. Lỗi dữ liệu → ném { loiDong: { bang, trang, dong, ly_do } }; lỗi khác (kho bận, mạng) → ném nguyên lỗi.
 *  banCu (file sao lưu ghi TRƯỚC GIO-VN-1) → đổi giờ cũ sang giờ VN như bước 012, cùng giao dịch; file mới khôi phục y nguyên.
 *  sauKhi(tx, bangDaKhoiPhuc) — XOA-TK-1 (chủ quán Q5): chạy CUỐI, cùng giao dịch (ẩn danh lại khách đã xoá); ném → không khôi phục gì.
 *  truocKhi(tx) — KHOIPHUC-1: câu ĐẦU của giao dịch (đo máy trống dưới khoá ghi); ném → không khôi phục gì. */
async function thucHien(keHoach, { banCu = false, truocKhi = null, sauKhi = null } = {}) {
  const lam = keHoach.filter((m) => m.status === 'se_khoi_phuc').sort((a, b) => a.viTri - b.viTri);
  await trongGiaoDich(async (tx) => {
    if (truocKhi) await truocKhi(tx);
    const chay = async (m, soDong, sql, args) => {   // soDong null = câu xoá bảng
      try { await tx.run(sql, args); } catch (err) {
        if (!laLoiDuLieu(err)) throw err;
        throw Object.assign(new Error(err.message), { loiDong: { bang: m.table, trang: m.sheet, dong: soDong, ly_do: lyDo(err, soDong === null) } });
      }
    };
    for (const m of [...lam].reverse()) await chay(m, null, `DELETE FROM ${m.table}`, []);
    for (const m of lam) {
      const sql = `INSERT INTO ${m.table} (${m.cot.map((c) => `"${c}"`).join(', ')}) VALUES (${m.cot.map(() => '?').join(', ')})`;
      for (const d of m.dong) await chay(m, d.__rowNum__ + 1, sql, m.cot.map((c) => d[c]));   // dòng Excel thật (__rowNum__ đếm từ 0, đã tính dòng trống bị bỏ)
    }
    if (banCu) await chuanHoaGio(tx, { saoLuu: false });   // bản gốc là chính file vừa nạp
    if (sauKhi) await sauKhi(tx, lam.map((m) => m.table));
  });
}

module.exports = { docTrang, docMeta, tenTrang, lapKeHoach, thucHien, mayTrong, LOI_MAY_CO, tomTat, khachXoaConSo, kiemSo };
