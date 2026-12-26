/**
 * NHAT-KY-1 — đọc / ghi CSDL của màn Nhật ký hoạt động ("ai làm gì", chỉ chủ quán).
 * ĐỌC: gom các sổ ĐÃ CÓ (phiếu luật 2 — không chép thành bản thứ hai): mỗi sổ MỘT câu nhỏ (ORDER BY giờ ↓, id ↓, LIMIT 51), chạy song song, trộn ở
 *   máy chủ theo (giờ, hạng nguồn, id) — tinh.js con trỏ. Không bao giờ chọn cột bí mật (ma_bam, tai_khoan, anh, details JSON nguyên, ngày sinh).
 * GHI: chỉ việc CHƯA có sổ (sửa thông tin khách ở quầy, đăng nhập nhân viên) vào bảng chỉ-thêm pos_nhat_ky_hoat_dong (bước 108), qua MỘT hàm `ghi`
 *   gọi TRONG giao dịch của thao tác (lỗi ghi = rollback cả lần sửa). Thêm việc mới: thêm một phần tử NGUON (sổ riêng) hoặc gọi `ghi` + LOAI ở tinh.js.
 */
const db = require('../database');
const { getNow } = require('../utils/helpers');
const { TEN_CONG } = require('../utils/congQr');
const tinh = require('./tinh');

const BANG = 'pos_nhat_ky_hoat_dong';
const TRANG = 50;
const NGAY = /^\d{4}-\d{2}-\d{2}$/;
const TOI_DA_TIM = 60;
const TOI_DA_KHACH_THEO_TEN = 20;
const TOI_DA_NGUOI = 200;
const ds = (a) => a.map((x) => `'${x}'`).join(', ');   // chỉ hằng số trong file (không chữ người dùng)

// Mỗi sổ một phần tử. ma: tên nguồn (khoá dòng trên màn); luc / id: cột giờ / khoá (mặc định 'luc' / 'id'); ai / sdt / maDon: cột người / SĐT khách / mã đơn (lọc + ô tìm);
// nhom: { nhóm lọc: điều kiện thêm | null } — nguồn không có nhóm đang lọc thì không đọc; dk: điều kiện luôn có.
const NGUON = [
  { ma: 'cai_dat', bang: 'pos_nhat_ky_cai_dat', cot: 'id, luc, ai, cua, man, khoa, ten_muc, cu, moi, kieu', ai: 'ai', timThem: ['ten_muc'],
    nhom: { tai_khoan_nv: `cua IN (${ds(tinh.CUA_TAI_KHOAN)})`, quyen: "cua = 'quyen'", cai_dat: `cua NOT IN (${ds([...tinh.CUA_TAI_KHOAN, 'quyen'])})` },
    ra: tinh.raCaiDat },
  { ma: 'quyen_them', bang: 'pos_quyen_them_nk', cot: 'id, luc, ai, username, quyen, bat', ai: 'ai', timThem: ['username'], nhom: { quyen: null },
    ra: tinh.raQuyenThem },
  { ma: 'cap_ma', bang: 'pos_kh_ma_dang_nhap', cot: 'id, sdt, cap_boi, tao_luc, nguon, vuot_yc_id', luc: 'tao_luc', ai: 'cap_boi', sdt: 'sdt', dk: "nguon IN ('quay', 'quay_chan')",   // OTP-QUAY-2: + lần bị chặn
    nhom: { ma_app: null }, ra: tinh.raCapMa },   // KHÔNG chọn ma_bam
  // khách tự xoá trên App (người = "Khách (App)"). Chủ quán xoá (KHOA-KH-1) dùng CÙNG hàm xoaTaiKhoan nên cũng có dòng ở đây — dòng đó hiện ở nguồn khoa_kh
  // (có người + lý do), không hiện lại ở đây: một khách chỉ xoá được một lần (xoaTaiKhoan chặn DA_XOA).
  { ma: 'xoa_tk', bang: 'pos_xoa_tai_khoan', cot: 'id, khach_id, luc', nhom: { tai_khoan_kh: null }, ra: tinh.raXoaTk,
    dk: "NOT EXISTS (SELECT 1 FROM pos_khoa_khach k WHERE k.khach_id = pos_xoa_tai_khoan.khach_id AND k.viec = 'xoa')" },
  { ma: 'khoa_kh', bang: 'pos_khoa_khach k LEFT JOIN pos_customers c ON c.id = k.khach_id',   // KHOA-KH-1: khoá / đình chỉ / mở / chủ quán xoá
    cot: 'k.id, k.khach_id, k.viec, k.den, k.ly_do, k.nguoi, k.luc, c.phone AS sdt, c.name AS ten', luc: 'k.luc', id: 'k.id', ai: 'k.nguoi', sdt: 'c.phone',
    timThem: ['k.ly_do', 'c.name'], nhom: { tai_khoan_kh: null }, ra: tinh.raKhoaKh },
  { ma: 'xoa_khach', bang: 'pos_sync_logs',
    cot: "id, created_by, created_at, json_extract(details, '$.phone') AS sdt, json_extract(details, '$.name') AS ten, json_extract(details, '$.ly_do') AS ly_do",
    luc: 'created_at', ai: 'created_by', sdt: "json_extract(details, '$.phone')", timThem: ["json_extract(details, '$.name')"], dk: "type = 'xoa_khach'",
    nhom: { tai_khoan_kh: null }, ra: tinh.raXoaKhach },   // KHÔNG trả details nguyên (có qr_code)
  { ma: 'hoan_tien', bang: 'pos_hoan_tien', cot: 'id, ma_don, ngay_ban, khach_sdt, so_tien, cach, nguoi, luc', ai: 'nguoi', sdt: 'khach_sdt', maDon: 'ma_don',
    nhom: { hoan_tien: null }, ra: tinh.raHoanTien },   // KHÔNG chọn tai_khoan, anh
  { ma: 'hoan_vi', bang: 'pos_refund_requests r LEFT JOIN pos_orders o ON o.id = r.order_id',
    cot: 'r.id, r.customer_phone, r.refund_amount, r.status, r.processed_by, r.processed_at, r.rejection_reason, o.code, o.created_at AS ngay_don',
    luc: 'r.processed_at', id: 'r.id', ai: 'r.processed_by', sdt: 'r.customer_phone', maDon: 'o.code',
    // hai lần MÁY tự từ chối (huỷ đơn — orders.js; hoàn có duyệt — hoan/duLieu.js) chạy CÙNG giao dịch việc thật (đã hiện ở dòng huỷ đơn / hoàn tiền):
    // nhận theo chữ máy VÀ dấu cấu trúc (cùng người + cùng giờ) — người gõ tay đúng chữ máy vẫn hiện (lý do từ chối tay là chữ tự do, refunds.js)
    dk: "r.status = 'approved' OR (r.status = 'rejected' AND NOT ("
      + "(r.rejection_reason IS 'Đơn đã huỷ' AND o.status IS 'cancelled' AND o.cancelled_at IS r.processed_at AND o.cancelled_by IS r.processed_by)"
      + " OR (COALESCE(r.rejection_reason, '') LIKE 'Đơn đã hoàn tiền có duyệt%'"
      + " AND EXISTS (SELECT 1 FROM pos_hoan_tien h WHERE h.order_id = r.order_id AND h.luc = r.processed_at AND h.nguoi = r.processed_by))))",
    nhom: { hoan_tien: null }, ra: tinh.raHoanVi },
  { ma: 'huy_don', bang: 'pos_orders', cot: 'id, code, total, cancelled_by, cancelled_at, cancelled_reason, huy_ly_do_ma, created_at', luc: 'cancelled_at',
    ai: 'cancelled_by', sdt: 'customer_phone', maDon: 'code', timThem: ['customer_name'], dk: "status = 'cancelled'", nhom: { huy_don: null }, ra: tinh.raHuyDon },
  { ma: 'vi', bang: 'pos_balance_transactions', cot: 'id, customer_phone, customer_name, type, amount, notes, created_by, created_at', luc: 'created_at',
    ai: 'created_by', sdt: 'customer_phone', timThem: ['customer_name'],
    // nạp tay = topup không gắn đơn, người không phải cổng tiền về (nhân viên đã xoá tài khoản vẫn hiện)
    dk: `type IN ('adjust', 'compensation') OR (type = 'topup' AND order_id IS NULL AND created_by NOT IN (${ds(Object.keys(TEN_CONG))}))`,
    nhom: { vi_diem: null }, ra: tinh.raVi },
  { ma: 'yeu_cau', bang: 'pos_yeu_cau', cot: 'id, loai, khach_sdt, nguoi_xin, trang_thai, nguoi_xu_ly, xu_ly_luc, ly_do_tu_choi', luc: 'xu_ly_luc',
    ai: 'nguoi_xu_ly', sdt: 'khach_sdt', timThem: ['nguoi_xin'],
    // chỉ duyet / tu_choi (het_han không người; het_hieu_luc = người huỷ đơn, đã hiện); lần DUYỆT chỉnh ví / hoàn tiền / huỷ hoàn ngoài máy đã hiện ở sổ của việc đó
    dk: "trang_thai IN ('duyet', 'tu_choi') AND loai NOT IN ('giao_viec', 'phieu_kho') AND NOT (trang_thai = 'duyet' AND loai IN ('chinh_vi', 'hoan_tien', 'huy_hoan_ngoai_may', 'huy_ho_khac'))",
    nhom: { vi_diem: "loai = 'tang_tay' AND trang_thai = 'duyet'", duyet: "NOT (loai = 'tang_tay' AND trang_thai = 'duyet')" }, ra: tinh.raYeuCau },
  { ma: 'pin', bang: 'pos_nhat_ky_pin', cot: 'id, phone, viec, ly_do, nguoi, luc', ai: 'nguoi', sdt: 'phone', nhom: { sua_khach: null }, ra: tinh.raPin },
  { ma: 'ngay_sinh', bang: 'pos_ngay_sinh_sua', cot: 'id, phone, boi, luc', ai: 'boi', sdt: 'phone', nhom: { sua_khach: null }, ra: tinh.raNgaySinh },   // KHÔNG chọn cu / moi
  { ma: 'hoat_dong', bang: BANG, cot: 'id, luc, ai, loai, khach_sdt, chi_tiet', ai: 'ai', sdt: 'khach_sdt', timThem: ['chi_tiet'],
    nhom: Object.fromEntries(tinh.NHOM.map((n) => n.ma).map((m) => [m, Object.keys(tinh.LOAI).filter((l) => tinh.LOAI[l].nhom === m)])
      .filter(([, l]) => l.length).map(([m, l]) => [m, `loai IN (${ds(l)})`])),
    ra: tinh.raHoatDong },
];
const NHOM_MA = new Set(tinh.NHOM.map((n) => n.ma));
const thoatLike = (s) => `%${s.replace(/[\\%_]/g, (c) => '\\' + c)}%`;
const cotTim = (n) => [n.ai, n.sdt, n.maDon, ...(n.timThem || [])].filter(Boolean);

/** Câu đọc của nguồn hạng h theo bộ lọc → { sql, ts } | null (nguồn không liên quan bộ lọc). */
function cauDoc(n, h, loc) {
  if (loc.nhom && !(loc.nhom in n.nhom)) return null;
  if (loc.ai && !n.ai) return null;
  if (loc.tim && !cotTim(n).length) return null;
  const luc = n.luc || 'luc', id = n.id || 'id';
  const dk = [`${luc} >= ?`, `${luc} <= ?`], ts = [`${loc.tu}T00:00:00`, `${loc.den}T23:59:59`];
  if (n.dk) dk.push(`(${n.dk})`);
  if (loc.nhom && n.nhom[loc.nhom]) dk.push(`(${n.nhom[loc.nhom]})`);
  if (loc.ai) { dk.push(`${n.ai} = ?`); ts.push(loc.ai); }
  if (loc.tim) {
    const hoac = cotTim(n).map((c) => `${c} LIKE ? ESCAPE '\\'`);
    ts.push(...cotTim(n).map(() => thoatLike(loc.tim)));
    if (n.sdt && loc.sdtTheoTen.length) { hoac.push(`${n.sdt} IN (${loc.sdtTheoTen.map(() => '?').join(', ')})`); ts.push(...loc.sdtTheoTen); }
    if (n.ai && loc.tkTheoTen.length) { hoac.push(`${n.ai} IN (${loc.tkTheoTen.map(() => '?').join(', ')})`); ts.push(...loc.tkTheoTen); }
    dk.push(`(${hoac.join(' OR ')})`);
  }
  if (loc.sau) { const c = tinh.dkConTro(loc.sau, h, luc, id); dk.push(c.sql); ts.push(...c.ts); }
  return { sql: `SELECT ${n.cot}, ${luc} AS _luc, ${id} AS _id FROM ${n.bang} WHERE ${dk.join(' AND ')} ORDER BY ${luc} DESC, ${id} DESC LIMIT ${TRANG + 1}`, ts };
}

/** Bộ lọc từ query string → { loc } | { loi }. Không gửi ngày = HÔM NAY theo giờ máy chủ (getNow). */
function docBoLoc(q = {}) {
  const chu = (v) => (typeof v === 'string' && v.trim() ? v.trim().slice(0, TOI_DA_TIM) : null);
  const coTu = NGAY.test(String(q.tu || '')), coDen = NGAY.test(String(q.den || ''));
  const tu = coTu ? q.tu : coDen ? q.den : getNow().slice(0, 10);   // chỉ chọn "đến" → một ngày đó
  const den = coDen ? q.den : tu;
  if (tu > den) return { loi: 'NGAY_SAI' };
  if (q.nhom && !NHOM_MA.has(q.nhom)) return { loi: 'NHOM_SAI' };
  const sau = q.sau ? tinh.docConTro(q.sau) : null;
  if (q.sau && !sau) return { loi: 'CON_TRO_SAI' };
  return { loc: { tu, den, nhom: q.nhom || null, ai: chu(q.ai), tim: chu(q.tim), sau, sdtTheoTen: [], tkTheoTen: [] } };
}

/** Một trang (50 dòng, mới trước) + con trỏ trang sau; trang đầu kèm danh sách người để lọc. */
async function docTrang(loc) {
  if (loc.tim && /\p{L}/u.test(loc.tim)) {   // ô tìm có chữ → thêm SĐT của khách trùng tên (một câu, có trần)
    loc.sdtTheoTen = (await db.query(`SELECT phone FROM pos_customers WHERE name LIKE ? ESCAPE '\\' LIMIT ${TOI_DA_KHACH_THEO_TEN}`, [thoatLike(loc.tim)]))
      .map((r) => r.phone);
  }
  if (loc.tim) {   // ô tìm → thêm tài khoản nhân viên trùng TÊN HIỂN THỊ (một câu, có trần — danh sách người cũng chỉ TOI_DA_NGUOI)
    loc.tkTheoTen = (await db.query(`SELECT username FROM pos_users WHERE display_name LIKE ? ESCAPE '\\' LIMIT ${TOI_DA_NGUOI}`, [thoatLike(loc.tim)]))
      .map((r) => r.username);
  }
  const co = await bangDangCo();
  const phan = await Promise.all(NGUON.map(async (n, h) => {
    const c = co && !bangCua(n).every((b) => co.has(b)) ? null : cauDoc(n, h, loc);
    if (!c) return [];
    return (await db.query(c.sql, c.ts)).map((r) => ({ luc: String(r._luc), hang: h, id: Number(r._id), ai: n.ai ? r[n.ai.replace(/^\w+\./, '')] ?? null : null,
      coCot: !!n.ai, nguon: n.ma, ...n.ra(r) }));
  }));
  const tron = phan.flat().sort(tinh.sapXep);
  const trang = tron.slice(0, TRANG);
  const conNua = tron.length > TRANG;
  await ganTen(trang);
  return {
    data: trang.map(({ hang, id, coCot, ...d }) => ({ ma: `${d.nguon}:${id}`, ...d })),
    con_nua: conNua, sau: conNua ? tinh.ghiConTro(trang[trang.length - 1]) : null,
    ngay: { tu: loc.tu, den: loc.den },
    ...(loc.sau ? {} : { nguoi: await db.query(`SELECT username, display_name FROM pos_users ORDER BY display_name, username LIMIT ${TOI_DA_NGUOI}`), nhom: tinh.NHOM }),
  };
}

/** Tên hiển thị người làm (tài khoản → tên nhân viên) và tên khách cho dòng chỉ có SĐT — mỗi thứ một câu, tối đa một trang. */
async function ganTen(trang) {
  const ten = [...new Set(trang.map((d) => d.ai).filter(Boolean))];
  const nv = ten.length ? new Map((await db.query(`SELECT username, display_name FROM pos_users WHERE username IN (${ten.map(() => '?').join(', ')}) LIMIT ${TRANG}`, ten))
    .map((r) => [r.username, r.display_name])) : new Map();
  const sdt = [...new Set(trang.filter((d) => d.doi?.kieu === 'khach' && d.doi.chu === d.doi.sdt).map((d) => d.doi.sdt))];
  const kh = sdt.length ? new Map((await db.query(`SELECT phone, name FROM pos_customers WHERE phone IN (${sdt.map(() => '?').join(', ')}) LIMIT ${TRANG}`, sdt))
    .map((r) => [r.phone, r.name])) : new Map();
  for (const d of trang) {
    const t = tinh.tenNguoi(d.ai, d.coCot);
    d.ai_ten = nv.get(d.ai) ? `${nv.get(d.ai)} (${d.ai})` : t;
    if (d.doi?.kieu === 'khach' && kh.get(d.doi.sdt) && d.doi.chu === d.doi.sdt) d.doi.chu = `${kh.get(d.doi.sdt)} · ${d.doi.sdt}`;
  }
}

// ─── GHI ───
/** Bước nâng cấp hỏng (bộ chạy dừng ở bước đó) → tập bảng đang có, để bỏ nguồn thiếu bảng thay vì làm cả màn 500; không bước hỏng → null (mọi bảng có,
 *  không tốn câu đọc). Bảng của một nguồn = mọi tên pos_… trong bang + dk + điều kiện nhóm (bảng chỉ dùng trong điều kiện cũng tính). */
async function bangDangCo() {
  if (!db.layNangCapHong()) return null;
  return new Set((await db.query("SELECT name FROM sqlite_master WHERE type = 'table' LIMIT 1000")).map((r) => r.name));
}
const bangCua = (n) => [...new Set(`${n.bang} ${n.dk || ''} ${Object.values(n.nhom).filter(Boolean).join(' ')}`.match(/\bpos_\w+/g))];

/** Bảng nhật ký có chưa? Không bước nâng cấp nào hỏng → mọi bước đã chạy → có (không tốn câu đọc). Có bước hỏng (bộ chạy DỪNG ở bước đó —
 *  nang_cap/chay.js, có thể trước bước tạo bảng) → hỏi sqlite_master; chưa có thì GHI bỏ qua (ĐỌC: bangDangCo bỏ mọi nguồn thiếu bảng): đăng nhập / sửa khách / màn
 *  vẫn chạy (luật "quầy vẫn mở", database.js — khuôn gift-card.js). Gọi qua db.layNangCapHong() (không chép hàm ra) để luôn đọc trạng thái hiện tại. */
async function coBang(csdl = db) {
  if (!db.layNangCapHong()) return true;
  return !!(await csdl.queryOne("SELECT 1 AS c FROM sqlite_master WHERE type = 'table' AND name = ?", [BANG]));
}
/** MỘT hàm ghi: gọi TRONG giao dịch của thao tác. `nguoi` = req.user (hoặc { username, role } lúc đăng nhập). */
async function ghi(tx, nguoi, { loai, khach_sdt = null, chi_tiet = null }) {
  if (!tinh.LOAI[loai]) throw new Error(`Nhật ký hoạt động: loại lạ ${loai}`);
  if (!(await coBang(tx))) return;
  await tx.run(`INSERT INTO ${BANG} (luc, ai, vai_tro, loai, khach_sdt, chi_tiet) VALUES (?, ?, ?, ?, ?, ?)`,
    [getNow(), nguoi?.username ?? null, nguoi?.role ?? null, loai, khach_sdt, chi_tiet]);
}
/** Ảnh chụp khách (theo id hoặc phone) + hoá đơn (khi `hoaDon`) — dùng trong giao dịch. */
async function chupKhach(tx, { id, phone }, hoaDon = false) {
  const kh = await tx.queryOne(`SELECT * FROM pos_customers WHERE ${id != null ? 'id' : 'phone'} = ?`, [id != null ? id : phone]);
  if (!hoaDon) return { kh };
  const hd = await tx.queryOne('SELECT ten_don_vi, ma_so_thue, dia_chi, email_nhan FROM pos_khach_hoa_don WHERE phone = ?', [kh?.phone ?? phone]);
  return { kh, hd: hd || null };
}
/** Hai ảnh chụp → ghi "Sửa thông tin khách · <tên ô>" nếu có ô đổi (không đổi gì → không ghi). */
async function ghiSuaKhach(tx, nguoi, truoc, sau) {
  const doi = tinh.tenODoi(truoc, sau);
  if (doi.length) await ghi(tx, nguoi, { loai: 'sua_khach', khach_sdt: sau?.kh?.phone ?? truoc?.kh?.phone ?? null, chi_tiet: doi.join(' · ') });
}
/** Cửa sửa khách bằng câu trần → MỘT giao dịch: chụp trước · lam(tx) · chụp sau · ghi (lam ném / trả { huy } → trongGiaoDich rollback cả dòng ghi). */
const suaKhach = (req, khoa, lam, { hoaDon = false } = {}) => require('../routes/wallets').trongGiaoDich(async (tx) => {   // nạp lười như nhatKyCaiDat.ghi
  const truoc = await chupKhach(tx, khoa, hoaDon);
  const kq = await lam(tx);
  await ghiSuaKhach(tx, req.user, truoc, await chupKhach(tx, khoa, hoaDon));
  return kq;
});
/** Móc `sauKhi` cho hàm dùng chung tự mở giao dịch (soDiaChi): ghi nhãn cố định (bảng khác pos_customers). */
const sauKhiSuaKhach = (req, khach_sdt, chi_tiet) => (tx) => ghi(tx, req.user, { loai: 'sua_khach', khach_sdt, chi_tiet });

module.exports = { BANG, TRANG, NGUON, docBoLoc, docTrang, ghi, chupKhach, ghiSuaKhach, suaKhach, sauKhiSuaKhach };
