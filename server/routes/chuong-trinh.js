/**
 * CT-1a — chương trình đặc biệt (học sinh giỏi · sinh nhật · khác) + ngày sinh khách. Route này lưu cấu hình + hiển thị; ÁP ưu đãi ở đơn quầy là
 * CT-1b (routes/orders.js + utils/chuongTrinh.js + uuDai.tinhChuongTrinh). CT-1b thêm khuôn chung: giam_pt (ô gộp), món được miễn, chữ bill, kiểu,
 * kênh, 3 công tắc (hạng / điểm / voucher), ảnh bắt buộc khi bật (chỉ chủ quán tải), không thời hạn (ket_thuc trống), GET /dang-chay cho quầy.
 *
 * Cổng:
 *   · quầy /api/pos/chuong-trinh — JWT nhân viên + quyền manage_promotions (xem · thêm · sửa · bật/tắt · xoá · khoảng tuổi)
 *   · hàm dùng chung (xuất ra): datNgaySinh (App `PUT /api/kh/toi` và quầy `PUT /api/pos/v2/customers/:phone/ngay-sinh` cùng MỘT hàm),
 *     dsCongKhai (`GET /api/kh/chuong-trinh`), thanLoi (mã lỗi ngày sinh dùng chung hai cổng).
 * Ngày sinh nhập MỘT lần; đã có thì chỉ người có quyền sua_ngay_sinh sửa, bắt lý do; mỗi lần đặt / sửa ghi một dòng vào pos_ngay_sinh_sua
 * (chỉ thêm). KHÔNG lưu số căn cước. Ngày = giờ Việt Nam (getNow).
 */
const crypto = require('crypto');
const express = require('express');
const { query, queryOne, run, beginTransaction } = require('../database');
const { authenticate, checkPermission, loiMayChu } = require('../middleware/auth');
const { getNow } = require('../utils/helpers');
const anhThe = require('../utils/anhThe');   // CT-1b: ảnh chương trình — luật ảnh MỘT chỗ
const ctLuat = require('../utils/chuongTrinh');   // CT-1b: vị từ "đang chạy", bản chụp, kiểu / kênh, trần % hạng
const { giaHangMon } = require('../utils/giaHang');   // COMBO-1c
const { traCo, tenCo } = require('../utils/coLy');   // COMBO-1c
const combo = require('../utils/combo');   // COMBO-1a: kiểu Combo — dạng cấu hình, món có thật, giá lẻ, tên món cho quầy

const GIOI_HAN = {
  TEN_TOI_DA: 80, MO_TA_TOI_DA: 200, LY_DO_TOI_DA: 200,
  MIEN_MON_TOI_DA: 20,          // số món miễn / lần
  GIA_MIEN_TOI_DA: 10000000,    // trần "giá tối đa món miễn" (đồng)
  SO_LAN_TOI_DA: 99,            // số lần / kỳ
  TUOI_TRAN: 150,               // trần cứng của cài đặt khoảng tuổi
  NAM_NHO_NHAT: 1900,           // ngày trước năm này coi là gõ sai
  CHU_NGAN_TOI_DA: 40,          // CT-1b: chữ "người được miễn" / "giấy tờ" trên bill
  DS_NHOM_TOI_DA: 50, DS_MON_TOI_DA: 200, DS_HANG_TOI_DA: 50,   // CT-1b: món / nhóm được miễn, % theo hạng
};
const TUOI_MAC_DINH = { toi_thieu: 5, toi_da: 100 };   // chủ quán chốt 02.11; đổi ở thẻ Chương trình (khoá bên dưới)
const KHOA_TUOI = { toi_thieu: 'ct_tuoi_toi_thieu', toi_da: 'ct_tuoi_toi_da' };
const LOAI = ['sinh_nhat', 'hoc_sinh_gioi', 'khac'];
const KY_GIOI_HAN = ['moi_khach', 'ngay', 'nam_hoc', 'nam'];

// Mã lỗi ngày sinh — DÙNG CHUNG App (/api/kh/toi) và quầy: cùng tình huống → cùng code (LUAT_XAY_APP §2).
const LOI_NGAY_SINH = {
  NGAY_SINH_SAI: [400, 'Ngày sinh không đúng — nhập dạng năm-tháng-ngày, không ở tương lai, tuổi trong khoảng quán cho phép'],
  NGAY_SINH_DA_CO: [409, 'Ngày sinh đã nhập — chỉ quán sửa được, hãy đưa căn cước cho nhân viên'],
  KHACH_KHONG_TON_TAI: [404, 'Không tìm thấy khách'],
};
const LOI_QUAY = {
  LY_DO_BAT_BUOC: [400, `Sửa ngày sinh phải ghi lý do (1–${GIOI_HAN.LY_DO_TOI_DA} ký tự)`],
  CHUONG_TRINH_SAI: [400, 'Chương trình không hợp lệ'],
  CHUONG_TRINH_KHONG_CO: [404, 'Không tìm thấy chương trình'],
  CT_THIEU_ANH: [400, 'Chương trình đang bật phải có ảnh — tải ảnh trước rồi bật; muốn xoá ảnh thì tắt chương trình trước'],
  CT_KIEU_CHUA_LAM: [400, 'Kiểu combo chưa làm — chọn kiểu theo người'],   // COMBO-1a: đường lưu không còn trả mã này; giữ theo kế hoạch đã duyệt (ke_hoach mục 3, đoạn Cài đặt) — chưa nơi nào đọc, xoá ở việc dọn sau
  SDT_KHONG_HOP_LE: [400, 'SĐT không hợp lệ'],
};
/** { status, error, code } của một mã lỗi; `loi` thay lời mặc định bằng lời cụ thể hơn. */
function thanLoi(code, loi) {
  const [status, error] = LOI_NGAY_SINH[code] || LOI_QUAY[code];
  return { status, error: loi || error, code };
}
const traLoi = (res, l) => res.status(l.status).json({ success: false, error: l.error, code: l.code });

// ── Ngày ──────────────────────────────────────────────────────────────────
const homNay = () => getNow().slice(0, 10);

/** 'YYYY-MM-DD' đúng dạng VÀ là ngày có thật trên lịch (không 30.2, không 29.2 năm thường). */
function laNgayThat(s) {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const [y, m, d] = s.split('-').map(Number);
  if (y < GIOI_HAN.NAM_NHO_NHAT) return false;
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

/** Tuổi tròn của người sinh `ngaySinh` vào ngày `ngay` (cả hai 'YYYY-MM-DD'). */
function tuoiTai(ngaySinh, ngay) {
  const [y, m, d] = ngaySinh.split('-').map(Number);
  const [y2, m2, d2] = ngay.split('-').map(Number);
  return y2 - y - (m2 < m || (m2 === m && d2 < d) ? 1 : 0);
}

/** Khoảng tuổi cho phép: cài đặt của quán; thiếu / hỏng (chữ, min > max, quá trần) → mặc định. */
async function docKhoangTuoi() {
  const dong = await query('SELECT key, value FROM pos_settings WHERE key IN (?, ?)', [KHOA_TUOI.toi_thieu, KHOA_TUOI.toi_da]);
  const v = Object.fromEntries(dong.map((r) => [r.key, String(r.value ?? '').trim()]));
  const so = (s) => (/^\d{1,3}$/.test(s || '') ? Number(s) : NaN);
  const toiThieu = so(v[KHOA_TUOI.toi_thieu]), toiDa = so(v[KHOA_TUOI.toi_da]);
  return Number.isInteger(toiThieu) && Number.isInteger(toiDa) && toiThieu <= toiDa && toiDa <= GIOI_HAN.TUOI_TRAN
    ? { toi_thieu: toiThieu, toi_da: toiDa } : { ...TUOI_MAC_DINH };
}

/** Ngày sinh hợp lệ: ngày thật và tuổi hôm nay trong khoảng (ngày ở TƯƠNG LAI cho tuổi âm nên tự bị loại, kể cả khi mức tối thiểu là 0). */
function ngaySinhHopLe(giaTri, khoang) {
  if (!laNgayThat(giaTri)) return false;
  const tuoi = tuoiTai(giaTri, homNay());
  return tuoi >= khoang.toi_thieu && tuoi <= khoang.toi_da;
}

/**
 * Đặt / sửa ngày sinh của khách — MỘT hàm cho App và quầy, MỘT giao dịch: đọc giá trị cũ, ghi có điều kiện `ngay_sinh IS <cũ>` (hai máy cùng
 * lúc → một máy changes = 0 → NGAY_SINH_DA_CO), thêm dòng sổ. `choPhepSua` = chỗ gọi ĐÃ kiểm quyền sua_ngay_sinh; false thì chỉ ghi khi đang trống.
 * → { ngay_sinh } | { loi: { status, error, code } }
 */
async function datNgaySinh({ phone, ngaySinh, nguoi, lyDo, choPhepSua }) {
  if (!ngaySinhHopLe(ngaySinh, await docKhoangTuoi())) return { loi: thanLoi('NGAY_SINH_SAI') };
  const tx = await beginTransaction();
  try {
    const kh = await tx.queryOne('SELECT ngay_sinh FROM pos_customers WHERE phone = ?', [phone]);
    const tuChoi = async (code) => { await tx.rollback(); return { loi: thanLoi(code) }; };
    if (!kh) return await tuChoi('KHACH_KHONG_TON_TAI');
    const cu = kh.ngay_sinh ?? null;
    const lyDoSach = typeof lyDo === 'string' ? lyDo.trim() : '';
    if (cu !== null && !choPhepSua) return await tuChoi('NGAY_SINH_DA_CO');
    if (cu !== null && (!lyDoSach || [...lyDoSach].length > GIOI_HAN.LY_DO_TOI_DA)) return await tuChoi('LY_DO_BAT_BUOC');
    const luc = getNow();
    const ghi = await tx.run('UPDATE pos_customers SET ngay_sinh = ?, updated_at = ? WHERE phone = ? AND ngay_sinh IS ?', [ngaySinh, luc, phone, cu]);
    if (!ghi.changes) return await tuChoi('NGAY_SINH_DA_CO');
    await tx.run('INSERT INTO pos_ngay_sinh_sua (phone, cu, moi, ly_do, boi, luc) VALUES (?, ?, ?, ?, ?, ?)', [phone, cu, ngaySinh, cu === null ? null : lyDoSach, nguoi, luc]);
    await tx.commit();
    return { ngay_sinh: ngaySinh };
  } catch (err) {
    await tx.rollback();
    throw err;
  }
}

// ── Chương trình ──────────────────────────────────────────────────────────
const so = (v, tu, den) => typeof v === 'number' && Number.isInteger(v) && v >= tu && v <= den;
const laBool = (v) => v === true || v === false || v === 1 || v === 0;
const ngayHoacTrong = (v) => (v === undefined || v === null || v === '' ? null : v);
const MAC_DINH = { mo_ta: '', loai: 'khac', mien_so_mon: 0, mien_gia_toi_da: null, giam_ca_don_pt: 0, giam_con_lai_pt: 0, chi_tai_quan: true, can_xem_giay_to: false,
  gioi_han_ky: 'nam', gioi_han_so: 1, bat_dau: null, ket_thuc: null, dang_bat: false,
  // CT-1b: giam_pt = ô gộp "giảm % các món còn lại" (thay hai ô cũ — giữ cột cũ để đọc dữ liệu cũ); ba công tắc mặc định tắt; kiểu người chỉ tại quầy.
  giam_pt: 0, mien_nhom: [], mien_mon: [], ten_nguoi: '', giay_to: '', kieu: 'nguoi', kenh: 'quay', cong_hang: false, hang_pt: {}, tich_diem: false, cho_voucher: false,
  gia: null, o: [], mua_kem: [] };   // COMBO-1a: giá combo, các ô món, món mua kèm — chỉ kiểu combo (kiểu người: null / [] / [])
// CT-1b (kế hoạch §3.5): thân KHÔNG còn nhận hai ô % cũ — máy chủ chỉ ghi ô gộp giam_pt, hai cột cũ giữ nguyên giá trị đang có (đọc dữ liệu cũ)
const TRUONG = ['ten', ...Object.keys(MAC_DINH).filter((t) => !['giam_ca_don_pt', 'giam_con_lai_pt'].includes(t))];

/** Dòng kho → dạng trả ra (cờ 0/1 thành true/false). */
const dangApi = (r) => ({
  id: r.id, ma: r.ma, ten: r.ten, mo_ta: r.mo_ta || '', loai: r.loai,
  mien_so_mon: Number(r.mien_so_mon), mien_gia_toi_da: r.mien_gia_toi_da == null ? null : Number(r.mien_gia_toi_da),
  giam_ca_don_pt: Number(r.giam_ca_don_pt), giam_con_lai_pt: Number(r.giam_con_lai_pt),
  chi_tai_quan: !!r.chi_tai_quan, can_xem_giay_to: !!r.can_xem_giay_to, gioi_han_ky: r.gioi_han_ky, gioi_han_so: Number(r.gioi_han_so),
  bat_dau: r.bat_dau || null, ket_thuc: r.ket_thuc || null, dang_bat: !!r.dang_bat, tao_luc: r.tao_luc, sua_luc: r.sua_luc || null, sua_boi: r.sua_boi || null,
  giam_pt: Number(r.giam_pt) || 0, mien_nhom: ctLuat.docJson(r.mien_nhom, []), mien_mon: ctLuat.docJson(r.mien_mon, []), ten_nguoi: r.ten_nguoi || '',
  giay_to: r.giay_to || '', kieu: r.kieu || 'nguoi', kenh: r.kenh || 'quay', cong_hang: !!r.cong_hang, hang_pt: ctLuat.docJson(r.hang_pt, {}),
  tich_diem: !!r.tich_diem, cho_voucher: !!r.cho_voucher, khong_thoi_han: !r.ket_thuc,
  gia: r.gia == null ? null : Number(r.gia), o: ctLuat.docJson(r.o, []), mua_kem: ctLuat.docJson(r.mua_kem, []).map(Number),   // COMBO-1a
});
/** COMBO-1a: combo kèm giá lẻ cộng lại của các món mặc định (để thấy lợi) — chỉ hiển thị. Kiểu người giữ y bố cục. */
const kemGiaLe = (ds) => Promise.all(ds.map(async (r) => (r.kieu === 'combo' ? { ...r, gia_le: await combo.giaLe({ query, queryOne }, r.o) } : r)));
const chuNgan = (v) => typeof v === 'string' && [...v.trim()].length <= GIOI_HAN.CHU_NGAN_TOI_DA;
const laDsNhom = (v) => Array.isArray(v) && v.length <= GIOI_HAN.DS_NHOM_TOI_DA && v.every((x) => typeof x === 'string' && x.trim() && x.length <= GIOI_HAN.CHU_NGAN_TOI_DA);
const laDsMon = (v) => Array.isArray(v) && v.length <= GIOI_HAN.DS_MON_TOI_DA && v.every((x) => so(x, 1, Number.MAX_SAFE_INTEGER));
const laPtHang = (v) => !!v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length <= GIOI_HAN.DS_HANG_TOI_DA
  && Object.entries(v).every(([k, x]) => /^\d{1,9}$/.test(k) && so(x, 0, ctLuat.PT_HANG_TOI_DA));

/**
 * Kiểm TOÀN BỘ chương trình (thêm: mặc định + thân; sửa: dòng hiện có + thân). Thân chỉ nhận các trường trong TRUONG, kiểu phải ĐÚNG
 * (số là số nguyên, cờ là true/false). → { gt } (giá trị sạch, cờ thành 0/1) | { loi }
 */
function kiemChuongTrinh(goc, than) {
  const g = { ...MAC_DINH, ...goc };
  for (const t of TRUONG) if (than && t in than && than[t] !== undefined) g[t] = than[t];
  // CT-1b: "Không thời hạn" bật → ngày kết thúc trống; tắt → bắt buộc ngày kết thúc. Không gửi → theo ket_thuc như cũ.
  const khongHan = than?.khong_thoi_han;
  if (khongHan === true) g.ket_thuc = null;
  const ten = typeof g.ten === 'string' ? g.ten.trim() : '';
  const moTa = g.mo_ta == null ? '' : g.mo_ta;
  const batDau = ngayHoacTrong(g.bat_dau), ketThuc = ngayHoacTrong(g.ket_thuc);
  const dung = [
    ten && [...ten].length <= GIOI_HAN.TEN_TOI_DA,
    typeof moTa === 'string' && [...moTa.trim()].length <= GIOI_HAN.MO_TA_TOI_DA,
    LOAI.includes(g.loai),
    so(g.mien_so_mon, 0, GIOI_HAN.MIEN_MON_TOI_DA),
    g.mien_gia_toi_da === null || so(g.mien_gia_toi_da, 1, GIOI_HAN.GIA_MIEN_TOI_DA),
    so(g.giam_ca_don_pt, 0, 100), so(g.giam_con_lai_pt, 0, 100), so(g.giam_pt, 0, 100),
    g.kieu !== 'nguoi' || g.mien_so_mon > 0 || g.giam_pt > 0,   // ít nhất một ưu đãi (CT-1b: ô gộp giam_pt thay hai ô cũ); COMBO-1a: combo — ưu đãi là giá combo
    g.kieu !== 'combo' || combo.laCombo(g),   // COMBO-1a: giá, ô, mua kèm đúng dạng (món có thật kiểm ở route — cần đọc CSDL)
    khongHan === undefined || laBool(khongHan), khongHan !== false || ngayHoacTrong(g.ket_thuc) !== null,
    laDsNhom(g.mien_nhom), laDsMon(g.mien_mon), chuNgan(g.ten_nguoi), chuNgan(g.giay_to),
    ctLuat.KIEU.includes(g.kieu), ctLuat.KENH.includes(g.kenh), g.kieu !== 'nguoi' || g.kenh === 'quay',   // P24: kiểu người chỉ tại quầy
    laBool(g.cong_hang), laBool(g.tich_diem), laBool(g.cho_voucher), laPtHang(g.hang_pt),
    laBool(g.chi_tai_quan), laBool(g.can_xem_giay_to), laBool(g.dang_bat),
    KY_GIOI_HAN.includes(g.gioi_han_ky), so(g.gioi_han_so, 1, GIOI_HAN.SO_LAN_TOI_DA),
    batDau === null || laNgayThat(batDau), ketThuc === null || laNgayThat(ketThuc),
    batDau === null || ketThuc === null || batDau <= ketThuc,
  ];
  if (!dung.every(Boolean)) return { loi: thanLoi('CHUONG_TRINH_SAI') };
  return { gt: {
    ten, mo_ta: moTa.trim(), loai: g.loai, mien_so_mon: g.mien_so_mon, mien_gia_toi_da: g.mien_so_mon > 0 ? g.mien_gia_toi_da : null,
    giam_ca_don_pt: g.giam_ca_don_pt, giam_con_lai_pt: g.giam_con_lai_pt, chi_tai_quan: g.chi_tai_quan ? 1 : 0, can_xem_giay_to: g.can_xem_giay_to ? 1 : 0,
    gioi_han_ky: g.gioi_han_ky, gioi_han_so: g.gioi_han_so, bat_dau: batDau, ket_thuc: ketThuc, dang_bat: g.dang_bat ? 1 : 0,
    giam_pt: g.giam_pt, mien_nhom: JSON.stringify(g.mien_nhom.map((x) => x.trim())), mien_mon: JSON.stringify(g.mien_mon), ten_nguoi: g.ten_nguoi.trim(),
    giay_to: g.giay_to.trim(), kieu: g.kieu, kenh: g.kenh, cong_hang: g.cong_hang ? 1 : 0, hang_pt: JSON.stringify(g.hang_pt), tich_diem: g.tich_diem ? 1 : 0,
    cho_voucher: g.cho_voucher ? 1 : 0,
    ...(g.kieu === 'combo' ? { gia: g.gia, o: JSON.stringify(combo.chuanO(g.o)), mua_kem: JSON.stringify([...new Set(g.mua_kem)]) } : { gia: null, o: '[]', mua_kem: '[]' }),
  } };
}

/**
 * Danh sách cho App (GET /api/kh/chuong-trinh): chỉ chương trình ĐANG BẬT và TRONG thời gian chạy (ngày bắt đầu / kết thúc tính CẢ ngày đó,
 * giờ VN — vị từ chung ctLuat.SQL_DANG_CHAY). Danh sách TRẮNG mười trường (CT-1b thêm kieu, kenh, anh, bat_dau, ket_thuc; ket_thuc null = không
 * thời hạn) — không lộ mức ưu đãi, điều kiện, công tắc.
 */
async function dsCongKhai() {
  const nay = homNay();
  // COMBO-1c: combo ra App ở khoá riêng `combo` của /menu (dsComboApp) — danh sách này không bao giờ có combo (App cũ không biết kiểu đó).
  const dong = await query(`SELECT id, ma, ten, mo_ta, loai, kieu, kenh, bat_dau, ket_thuc FROM pos_chuong_trinh WHERE kieu <> 'combo' AND ${ctLuat.SQL_DANG_CHAY} ORDER BY id`, [nay, nay]);
  return (await anhThe.kemAnh({ query }, 'ct', dong)).map((r) => ({ ma: r.ma, ten: r.ten, mo_ta: r.mo_ta || '', loai: r.loai, dang_bat: true,
    kieu: r.kieu, kenh: r.kenh, anh: r.anh, bat_dau: r.bat_dau || null, ket_thuc: r.ket_thuc || null }));
}

/**
 * COMBO-1c — combo bán ở App hôm nay (kênh App / cả hai, CÙNG vị từ "đang chạy" với đường đơn combo.docComboChay) cho khoá `combo` của /api/kh/menu. Chỉ HIỂN
 * THỊ: tiền luôn do đường đơn tính lại. Danh sách TRẮNG: món theo mã App (unique_id), không id nội bộ, không % hạng. Tên / giá / tồn đọc từ MỘT lần đọc menu
 * (gồm món của nhóm tắt trên App — vẫn bán trong combo). Trả hàm (dsHang) → danh sách: /menu đọc cùng lượt với các phần khác rồi mới biết đủ hạng.
 */
async function dsComboApp() {
  const nay = homNay(), q = { query, queryOne };
  const dong = await query(`SELECT * FROM pos_chuong_trinh WHERE kieu = 'combo' AND kenh IN ('app', 'ca_hai') AND ${ctLuat.SQL_DANG_CHAY} ORDER BY id`, [nay, nay]);
  if (!dong.length) return () => [];
  const { layMenuQuay } = require('./products'), { hienTrenApp } = require('./kh');   // nạp muộn: chỉ cần khi có combo
  const menu = new Map((await layMenuQuay()).map((p) => [Number(p.id), p]));
  /** Giá lẻ + tên ngắn của cỡ: món đang bán lấy từ menu vừa đọc; món đã ngừng bán (chỉ món mặc định cần) tra riêng. */
  const giaCo = async (p, co) => {
    if (!menu.has(Number(p.id))) { const g = await traCo(q, p, co); return { gia: g.gia, ten_ngan: co ? g.co_ten_ngan : null }; }
    return co ? p.co?.find((c) => c.ma === co) || {} : { gia: p.price };
  };
  /** Một lựa chọn → { ma, co, ten, con_hang, gia (lẻ | null), ngung }. con_hang như món của /menu: kho chưa rõ → null (không chặn, như đặt đơn). */
  const tra = async (d) => {
    const p = menu.get(d.mon) || await queryOne('SELECT * FROM pos_products WHERE id = ?', [d.mon]);
    if (!p) return { ma: null, co: d.co, ten: '', con_hang: false, gia: null, ngung: true };
    const { gia, ten_ngan } = await giaCo(p, d.co), ngung = !menu.has(d.mon);
    const ton = p.khong_quan_kho ? true : typeof p.stock_quantity === 'number' ? p.stock_quantity > 0 : null;
    return { ma: `${p.sx_product_type}_${p.sx_product_id}`, co: d.co, ten: tenCo(p.name, ten_ngan), con_hang: !ngung && p.sellable && gia > 0 ? ton : false, gia: gia > 0 ? gia : null, ngung };
  };
  const raMon = ({ ma, co, ten, con_hang }, them = {}) => ({ ma, co, ten, ...them, con_hang });
  const ra = [];
  for (const r of await anhThe.kemAnh({ query }, 'ct', dong)) {
    const c = combo.chupCombo(r), o = [];
    for (const x of c.o) o.push({ ten: x.ten, md: await tra(x.mac_dinh), doi: (await Promise.all(x.doi.map(async (d) => ({ ...await tra(d), chenh: d.chenh })))).filter((d) => !d.ngung) });
    const le = o.map((x) => x.md.gia), du = le.every((g) => g > 0);
    ra.push({ ma: r.ma, ten: c.ten, loai: 'combo', anh: r.anh, mo_ta: r.mo_ta || '', gia: c.gia, ct: c, phan: du ? combo.chiaGiaCombo(c.gia, le) : null,   // CÙNG hàm chia với đơn
      gia_le: du ? le.reduce((t, g) => t + g, 0) : null, o: o.map((x) => ({ ten: x.ten, mac_dinh: raMon(x.md), doi: x.doi.map((d) => raMon(d, { chenh: d.chenh })) })),
      mua_kem: c.mua_kem.map((id) => menu.get(id)).filter((p) => p && hienTrenApp(p) && Number(p.nhom_hien_app) === 1).map((p) => p.unique_id),
      cong_giam_hang: c.cong_hang, tich_diem: c.tich_diem, cho_voucher: c.cho_voucher, kenh: c.kenh, han_tu: r.bat_dau || null, han_den: r.ket_thuc || null,
      het_hang: !du || o.some((x) => x.md.ngung || [x.md, ...x.doi].every((d) => d.con_hang === false)) });
  }
  // Giá hạng = giảm từng món (% riêng của combo, giaHangMon — CÙNG hàm với đơn) rồi cộng
  const giaHang = (ct, phan, h) => phan.reduce((t, g) => t + giaHangMon(g, ctLuat.ptHangCt(ct, h.id)), 0);
  return (dsHang) => ra.map(({ ct, phan, ...x }) => ({ ...x, gia_hang: phan ? dsHang.map((h) => ({ hang_id: h.id, gia: giaHang(ct, phan, h) })) : [] }));
}

const CAC_COT = ['ten', 'mo_ta', 'loai', 'mien_so_mon', 'mien_gia_toi_da', 'giam_ca_don_pt', 'giam_con_lai_pt', 'chi_tai_quan', 'can_xem_giay_to', 'gioi_han_ky', 'gioi_han_so', 'bat_dau', 'ket_thuc', 'dang_bat',
  'giam_pt', 'mien_nhom', 'mien_mon', 'ten_nguoi', 'giay_to', 'kieu', 'kenh', 'cong_hang', 'hang_pt', 'tich_diem', 'cho_voucher',   // CT-1b
  'gia', 'o', 'mua_kem'];   // COMBO-1a

const router = express.Router();
const quyen = [authenticate, checkPermission('manage_promotions')];
const nk = require('../utils/nhatKyCaiDat');   // NHATKY-CAIDAT-1
const nkCt = (id) => ({ cua: 'chuong_trinh', man: 'Chương trình', chup: (tx, kq) => ((id ?? kq?.lastInsertRowid) == null ? {}
  : nk.chupDong(tx, `SELECT id AS _id, ten AS _ten, ${CAC_COT.join(', ')} FROM pos_chuong_trinh WHERE id = ?`, [Number(id ?? kq.lastInsertRowid)])) });
const bao = (fn) => async (req, res) => {
  try {
    await fn(req, res);
  } catch (err) {
    console.error('Chương trình lỗi:', err.message);
    res.status(500).json({ success: false, error: 'Lỗi máy chủ', code: 'LOI_MAY_CHU' });
  }
};
const docDong = async (id) => (/^\d+$/.test(String(id)) ? queryOne('SELECT * FROM pos_chuong_trinh WHERE id = ?', [Number(id)]) : null);
// CT-1b: ảnh bắt buộc khi BẬT (P16–P18). Tạo mới chưa có id nên chưa thể có ảnh — tạo tắt, tải ảnh, rồi bật.
const coAnh = async (id) => !!(id && await queryOne("SELECT 1 AS co FROM pos_anh_the_them WHERE loai = 'ct' AND ma = ?", [Number(id)]));
const traCt = async (id) => (await anhThe.kemAnh({ query }, 'ct', await kemGiaLe([dangApi(await queryOne('SELECT * FROM pos_chuong_trinh WHERE id = ?', [Number(id)]))])))[0];
/** COMBO-1a: món của combo có thật (đang bán, có giá, không topping, đúng cỡ) — lúc thêm, lúc đổi ô / mua kèm, lúc bật. Tắt / đổi chữ không chặn (combo có món
 * vừa ngừng bán vẫn tắt được). → null | lỗi CHUONG_TRINH_SAI có lời cụ thể. */
const kiemMonCombo = async (g) => {
  const l = await combo.kiemMon({ query, queryOne }, JSON.parse(g.o), JSON.parse(g.mua_kem));
  return l ? thanLoi('CHUONG_TRINH_SAI', l) : null;
};

router.get('/', ...quyen, bao(async (req, res) => {
  const ds = await query('SELECT * FROM pos_chuong_trinh ORDER BY id');
  res.json({ success: true, data: await anhThe.kemAnh({ query }, 'ct', await kemGiaLe(ds.map(dangApi))), khoang_tuoi: await docKhoangTuoi() });
}));

// CT-1b: chương trình bán được ở quầy hôm nay (kiểu người — luôn kênh quầy, đang chạy; CÙNG vị từ với đường đơn chuongTrinh.docChuongTrinhChay) + món bật "không vào chương trình" — MỌI nhân viên đăng nhập đọc được (màn Bán
// hàng). Chỉ để hiển thị: tiền luôn do máy chủ tính lại ở đơn (orders.js).
router.get('/dang-chay', authenticate, bao(async (req, res) => {
  const nay = homNay();
  const ds = await query(`SELECT * FROM pos_chuong_trinh WHERE kieu = 'nguoi' AND ${ctLuat.SQL_DANG_CHAY} ORDER BY id`, [nay, nay]);
  const mon = await query('SELECT id FROM pos_products WHERE khong_vao_ct = 1 ORDER BY id');
  // COMBO-1a: combo bán ở quầy hôm nay (kênh quầy / cả hai, CÙNG vị từ với đường đơn combo.docComboChay) — khoá riêng, `data` giữ y như cũ.
  const cb = await query(`SELECT * FROM pos_chuong_trinh WHERE kieu = 'combo' AND kenh IN ('quay', 'ca_hai') AND ${ctLuat.SQL_DANG_CHAY} ORDER BY id`, [nay, nay]);
  const dsCb = [];
  for (const r of cb) dsCb.push(await combo.kemTen({ query, queryOne }, combo.chupCombo(r)));
  res.json({ success: true, data: await anhThe.kemAnh({ query }, 'ct', ds.map((r) => ctLuat.chupCt(r, nay))), mon_khong_vao_ct: mon.map((m) => Number(m.id)),
    combo: await anhThe.kemAnh({ query }, 'ct', dsCb) });
}));

// Khoảng tuổi cho ngày sinh (hai khoá cài đặt, ghi CÙNG LÚC trong một giao dịch). Đứng TRƯỚC /:id.
router.put('/khoang-tuoi', ...quyen, bao(async (req, res) => {
  const { toi_thieu: toiThieu, toi_da: toiDa } = req.body || {};
  if (!so(toiThieu, 0, GIOI_HAN.TUOI_TRAN) || !so(toiDa, 0, GIOI_HAN.TUOI_TRAN) || toiThieu > toiDa) return traLoi(res, thanLoi('CHUONG_TRINH_SAI', 'Khoảng tuổi không hợp lệ (số nguyên 0–150, tối thiểu ≤ tối đa)'));
  await nk.ghi(req, { cua: 'khoang_tuoi', man: 'Chương trình', chup: (tx) => nk.chupKhoa(tx, [KHOA_TUOI.toi_thieu, KHOA_TUOI.toi_da]) }, async (tx) => {
    for (const [khoa, v] of [[KHOA_TUOI.toi_thieu, toiThieu], [KHOA_TUOI.toi_da, toiDa]]) {
      await tx.run('INSERT INTO pos_settings (key, value, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at', [khoa, String(v), getNow()]);
    }
  });
  res.json({ success: true, khoang_tuoi: { toi_thieu: toiThieu, toi_da: toiDa } });
}));

router.post('/', ...quyen, bao(async (req, res) => {
  const kq = kiemChuongTrinh({}, req.body);
  if (kq.loi) return traLoi(res, kq.loi);
  const g = kq.gt;
  const loiMon = g.kieu === 'combo' ? await kiemMonCombo(g) : null;
  if (loiMon) return traLoi(res, loiMon);
  if (g.dang_bat) return traLoi(res, thanLoi('CT_THIEU_ANH'));
  const ma = 'ct_' + crypto.randomBytes(4).toString('hex');
  const ghi = await nk.ghi(req, nkCt(), (tx) => tx.run(`INSERT INTO pos_chuong_trinh (ma, ${CAC_COT.join(', ')}, tao_luc, sua_boi) VALUES (?, ${CAC_COT.map(() => '?').join(', ')}, ?, ?)`,
    [ma, ...CAC_COT.map((c) => g[c]), getNow(), req.user.username]));
  res.json({ success: true, chuong_trinh: await traCt(ghi.lastInsertRowid) });
}));

router.put('/:id', ...quyen, bao(async (req, res) => {
  const dong = await docDong(req.params.id);
  if (!dong) return traLoi(res, thanLoi('CHUONG_TRINH_KHONG_CO'));
  const kq = kiemChuongTrinh(dangApi(dong), req.body);
  if (kq.loi) return traLoi(res, kq.loi);
  const g = kq.gt;
  const doiMon = 'o' in (req.body || {}) || 'mua_kem' in (req.body || {}) || g.kieu !== dong.kieu || (g.dang_bat && !Number(dong.dang_bat));
  const loiMon = g.kieu === 'combo' && doiMon ? await kiemMonCombo(g) : null;
  if (loiMon) return traLoi(res, loiMon);
  if (g.dang_bat && !(await coAnh(dong.id))) return traLoi(res, thanLoi('CT_THIEU_ANH'));   // P1: chương trình cũ chưa ảnh vẫn chạy tới lần lưu kế tiếp
  await nk.ghi(req, nkCt(dong.id), (tx) => tx.run(`UPDATE pos_chuong_trinh SET ${CAC_COT.map((c) => `${c} = ?`).join(', ')}, sua_luc = ?, sua_boi = ? WHERE id = ?`,
    [...CAC_COT.map((c) => g[c]), getNow(), req.user.username, dong.id]));
  res.json({ success: true, chuong_trinh: await traCt(dong.id) });
}));

router.delete('/:id', ...quyen, bao(async (req, res) => {
  const dong = await docDong(req.params.id);
  if (!dong) return traLoi(res, thanLoi('CHUONG_TRINH_KHONG_CO'));
  const xoa = await nk.ghi(req, nkCt(dong.id), async (tx) => {
    await anhThe.xoaTheoMa(tx, 'ct', dong.id);   // CT-1b: xoá chương trình → ảnh theo, cùng giao dịch
    return tx.run('DELETE FROM pos_chuong_trinh WHERE id = ?', [dong.id]);
  });
  if (!xoa.changes) return traLoi(res, thanLoi('CHUONG_TRINH_KHONG_CO'));
  res.json({ success: true });
}));

// CT-1b: ảnh chương trình — PUT / DELETE /:ma/anh (CHỈ chủ quán) + GET công khai /anh/:id/:phienBan; đang bật thì không xoá ảnh được.
anhThe.gan(router, 'ct', { db: { queryOne, run }, loiGhi: (res, err) => loiMayChu(res, err, 'ảnh chương trình'),
  truocXoa: async (id) => ((await queryOne('SELECT dang_bat FROM pos_chuong_trinh WHERE id = ?', [id]))?.dang_bat
    ? { status: 400, body: { success: false, ...(({ status, ...b }) => b)(thanLoi('CT_THIEU_ANH')) } } : null) });

module.exports = router;
module.exports.datNgaySinh = datNgaySinh;
module.exports.dsCongKhai = dsCongKhai;
module.exports.dsComboApp = dsComboApp;   // COMBO-1c
module.exports.thanLoi = thanLoi;
