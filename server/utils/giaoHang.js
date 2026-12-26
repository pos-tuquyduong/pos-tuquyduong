/**
 * GIAO-1 — quy tắc giao hàng Ahamove ở quầy (chủ quán chốt 18–21.10, 24.10, 29.10, 05.11). MỘT chỗ đổi trạng thái chuyến: mọi câu ghi trạng thái
 * có điều kiện trạng thái cũ trong WHERE; câu GIÀNH quyền (gọi xe, tự tìm lại, nhận đơn, in tem) kiểm `changes`; trong lúc gọi xe mọi câu ghi
 * kèm dấu giữ quyền `goi_luc = <lúc giành>` — máy thua dừng, chuyến vừa tạo thì huỷ. Route chỉ nhận yêu cầu (routes/giao-hang.js); đường tạo /
 * huỷ / xoá / hoàn đơn gọi các hàm ở đây.
 *
 * Trạng thái: moi (đơn App — KH-MUA-2) → dang_pha → dang_goi (đang hỏi Ahamove) → tim_xe → doi_tai_xe → dang_giao → xong | giao_loi;
 *   chuyen_huy = chuyến Ahamove đã huỷ (quán huỷ / tài xế huỷ lần hai) — đơn chưa huỷ, quầy gọi lại hoặc huỷ đơn; huy = đơn đã huỷ;
 *   da_dong = thẻ giao lỗi quản lý đã đóng (chỉ rời màn — huỷ đơn vẫn bị chặn như giao_loi).
 * Tiền: phí ship của đơn = phí trong pos_giao_bao_phi (máy chủ hỏi Ahamove) — không phải số màn hình gửi; phí thật lúc gọi xe ≠ phí khách trả →
 *   `chenh` (dương = quán bù) cho Đối soát; phí huỷ chuyến quán chịu khi chuyến huỷ theo lệnh của quán (chủ quán Q9 07.11) — ghi MỘT lần mỗi mã
 *   chuyến (ghiPhiHuy), tách khỏi câu đổi trạng thái thẻ.
 */
const crypto = require('crypto');
const { query, queryOne, run, beginTransaction } = require('../database');
const { getNow } = require('./helpers');
const aha = require('./ahamove');
const { maViTriLenDau } = require('./maViTri');
const soDiaChi = require('./soDiaChi');   // SO-DIA-CHI-1: báo phí từ một địa chỉ của sổ
const { ghiHangHong } = require('../routes/damages');
const { docComboNhieu, gomDongCombo } = require('./combo');   // COMBO-1c
const { xacNhanNguoiDuyet } = require('./xacNhanDuyet');   // HUY-LIEN-2: "Huỷ — đã hoàn tiền ngoài máy" — chủ quán PIN, quản lý PIN duyệt (QUYEN-THEM-1; hàm chung Cần duyệt)
const viecTinh = require('../viec/tinh');   // HUY-LIEN-2 B6: ai tự huỷ đơn giao khách chưa tài khoản = ai duyệt loại huy_hoan_ngoai_may (Cài đặt việc)
const { laDonThu } = require('./danhDauThu');   // DON-THU-2: Đối soát giao — dòng riêng "Phí giao đơn thử"

const LOAI_XE = ['HAN-BIKE', 'HAN-EXPRESS'];
// KH-MUA-2 (chủ quán Q2 29.11): câu App hiện TRƯỚC khi khách đặt giao — sửa được ở Cài đặt (khoá giao_chu_khong_hoan), không có thì câu này.
const CHU_KHONG_HOAN = 'Đơn giao trả trước. Giao không thành công vì người nhận (không nghe máy, sai địa chỉ, từ chối nhận) thì quán không hoàn tiền.';
const CHU_KHONG_HOAN_TOI_DA = 300;
// GIAO-MA-1 (chủ quán 03–04.12): kho mã giảm phí Ahamove — mọi con số ở MỘT chỗ có tên.
const CHE_DO_MA = ['cho_khach', 'quan_giu'];    // cho khách (khách trả ít hơn) · quán giữ (khách trả đủ, quán hưởng phần giảm — Đối soát ghi riêng)
const MA_NGUONG = 100000;                       // tiền món khách thật trả từ mức này mới gắn mã (sửa được ở Cài đặt › Giao hàng)
const MA_SAP_HET = 5;                           // còn ≤ chừng này lượt → nhắc "sắp hết"
const MA_THU_TOI_DA = 3;                        // mỗi lần báo phí thử tối đa chừng này mã (mã hỏng → mã kế)
const MA_DAN_TOI_DA = 500;                      // một lần dán tối đa chừng này dòng
const MA_LUOT_TOI_DA = 10000;
const MAU_MA = /^[A-Za-z0-9_-]{2,40}$/;
const KIEU_GIAM = ['dong', 'phan_tram'];
const MAC_DINH = { km_toi_da: 10, gio_nhan: '', loai_xe: 'HAN-BIKE', phut_moi_mon: 2, phut_tim_xe: 6, phut_nhac: 15, diem_lay: null, sdt_quan: '',
  chu_khong_hoan: CHU_KHONG_HOAN, ma_bat: 0, ma_nguong: MA_NGUONG, ma_che_do: 'cho_khach' };
const BAO_PHI_HAN_PHUT = 30;
const GOI_TREO_GIAY = 180;           // "đang gọi" quá chừng này (máy gọi chết giữa chừng) → máy khác gọi lại được (có kiểm theo mã theo dõi). Một lần gọi
                                     // đi tối đa ~6 lời gọi Ahamove × 10 s (+ lấy lại token) — dài hơn thế; máy cũ về muộn thì thua dấu giữ quyền.
const TIM_XE_TOI_DA_GIAY = 600;      // tìm xe quá 10 phút → thẻ đỏ, cho "Tìm lại"
const DOC_LAI_GIAY = 60;             // dự phòng tin báo không tới: màn Giao hàng hỏi thì đọc lại chuyến quá 60 s chưa cập nhật
const DOC_LAI_TOI_DA = 3;            // mỗi lần hỏi đọc lại tối đa 3 chuyến
const DOC_LAI_TAY_GIAY = 5;          // nút "Tải lại" (GIAO-2 B4): đọc NGAY chuyến chưa đọc trong 5 s — bấm dồn không gọi Ahamove thêm
const DOC_LAI_TAY_TOI_DA = 8;        // nút "Tải lại": tối đa 8 chuyến mỗi lần bấm
const HAN_DOC_LAI_MS = 8000;         // hạn mỗi lời đọc chuyến (và lấy token cho lời đó) trong GET danh sách — chuyến + phí huỷ đọc SONG SONG nên thường
                                     // chờ ≤ 8 s (lấy token lần đầu: ≤ 16 s). Riêng nhánh tài xế huỷ → tự tìm lại gọi xe ngay trong lần hỏi đó: 3 lời gọi
                                     // nối nhau (traTheoMa, baoPhi, taoChuyen) mỗi lời hạn 10 s → lần hỏi đó có thể tới ~30 s. Trên 5,1 s đã thấy ở sự cố
                                     // 16.11 — CHƯA đo độ trễ thật (cột ms của log [GIAO]).
const LY_DO_TOI_THIEU = 3;
const SONG = ['dang_goi', 'tim_xe', 'doi_tai_xe', 'dang_giao'];   // còn chuyến (hoặc có thể còn) ở Ahamove
// Chuyến đã chạy = tài xế đã lấy hàng hoặc đã giao xong (theo DẤU GIỜ, không theo trạng thái — thẻ giao lỗi bị đóng khi hoàn tiền vẫn giữ phí):
// Ahamove tính phí chuyến; Đối soát chỉ cộng phí thật / chênh của các chuyến này.
const daChay = (x) => !!(x.lay_hang_luc || x.xong_luc);
const COT = { moi: 'moi', dang_pha: 'dang_pha', dang_goi: 'dang_pha', chuyen_huy: 'dang_pha', tim_xe: 'doi_tai_xe', doi_tai_xe: 'doi_tai_xe',
  dang_giao: 'dang_giao', giao_loi: 'dang_giao' };
const HANG = { tim_xe: 1, doi_tai_xe: 2, dang_giao: 3, xong: 4, giao_loi: 4 };

const loi = (status, code, error) => ({ loi: { status, body: { error, code } } });
const lechGiay = (luc, giay) => new Date(Date.parse(luc + 'Z') + giay * 1000).toISOString().slice(0, 19);   // giờ VN dạng T, cộng / trừ giây
const nguyen = (v, a, b) => /^\d{1,4}$/.test(String(v)) && Number(v) >= a && Number(v) <= b;
const laQuanLy = (u) => ['owner', 'manager'].includes(u?.role);
const lyDoHopLe = (x) => typeof x === 'string' && x.trim().length >= LY_DO_TOI_THIEU;
// HUY-LIEN-2 (B1): nhóm trạng thái thẻ quyết CÁCH huỷ đơn giao — MỘT chỗ cho cachHuyDon (màn + cổng huỷ) và huyChuyenGiao.
const CHUYEN_DANG_GOI = ['dang_goi', 'tim_xe', 'doi_tai_xe'];   // chuyến (có thể) còn ở Ahamove, tài xế chưa lấy hàng → huỷ chuyến trước
const DA_LAY_HANG = ['dang_giao', 'xong', 'giao_loi', 'da_dong'];   // tài xế đã lấy hàng (da_dong = thẻ giao lỗi đã đóng) → Xử lý sự cố
const DA_PHA = ['dang_pha', 'chuyen_huy'];   // đồ đã pha, chưa giao → chọn "Dùng cho đơn khác" / "Bỏ đi"
const CACH_HOAN_NGOAI_MAY = ['tien_mat', 'chuyen_khoan'];   // chủ quán đã hoàn bằng tiền mặt từ két / CK từ tài khoản quán

// ─── Cài đặt (khoá giao_* trong pos_settings) ───
const KIEM = {
  giao_km_toi_da: (v) => /^\d{1,2}(\.\d)?$/.test(String(v)) && Number(v) > 0 && Number(v) <= 50,
  giao_gio_nhan: (v) => v === '' || /^([01]\d|2[0-3]):[0-5]\d-([01]\d|2[0-3]):[0-5]\d$/.test(String(v)),
  giao_loai_xe: (v) => LOAI_XE.includes(String(v)),
  giao_phut_moi_mon: (v) => nguyen(v, 0, 30),
  giao_phut_tim_xe: (v) => nguyen(v, 0, 60),
  giao_phut_nhac: (v) => nguyen(v, 1, 120),
  giao_sdt_quan: (v) => v === '' || /^0\d{8,10}$/.test(String(v)),
  giao_chu_khong_hoan: (v) => typeof v === 'string' && v.trim().length > 0 && v.trim().length <= CHU_KHONG_HOAN_TOI_DA,   // KH-MUA-2
  giao_ma_bat: (v) => ['0', '1'].includes(String(v)),
  giao_ma_nguong: (v) => /^\d{1,9}$/.test(String(v)) && Number(v) > 0,
  giao_ma_che_do: (v) => CHE_DO_MA.includes(String(v)),
};
/** Kiểm khoá giao_* của PUT /settings — sai một khoá → câu báo (không ghi khoá nào). Điểm lấy hàng chỉ đặt qua POST /giao-hang/diem-lay. */
function kiemCaiDat(settings) {
  const sai = Object.entries(settings).find(([k, v]) => k.startsWith('giao_') && !(KIEM[k] && KIEM[k](v)));
  return sai ? `Cài đặt giao hàng ${sai[0]} không hợp lệ` : null;
}
async function docCaiDat() {
  const s = Object.fromEntries((await query("SELECT key, value FROM pos_settings WHERE key LIKE 'giao_%'")).map((r) => [r.key.slice(5), r.value]));
  let diemLay = null;
  try { diemLay = s.diem_lay ? JSON.parse(s.diem_lay) : null; } catch { /* hỏng → coi như chưa cài */ }
  const n = (k) => (s[k] != null && s[k] !== '' ? Number(s[k]) : MAC_DINH[k]);
  return { km_toi_da: n('km_toi_da'), gio_nhan: s.gio_nhan ?? MAC_DINH.gio_nhan, loai_xe: LOAI_XE.includes(s.loai_xe) ? s.loai_xe : MAC_DINH.loai_xe,
    phut_moi_mon: n('phut_moi_mon'), phut_tim_xe: n('phut_tim_xe'), phut_nhac: n('phut_nhac'), diem_lay: diemLay, sdt_quan: s.sdt_quan || '',
    chu_khong_hoan: String(s.chu_khong_hoan || '').trim() || MAC_DINH.chu_khong_hoan,
    ma_bat: s.ma_bat === '1' ? 1 : 0, ma_nguong: n('ma_nguong'), ma_che_do: CHE_DO_MA.includes(s.ma_che_do) ? s.ma_che_do : MAC_DINH.ma_che_do };
}
/** Giờ nhận đơn giao 'HH:MM-HH:MM' (qua nửa đêm được); rỗng = cả ngày. */
function trongGio(khung, luc) {
  if (!khung) return true;
  const p = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
  const [a, b] = khung.split('-').map(p), m = p(luc.slice(11, 16));
  return a <= b ? m >= a && m < b : m >= a || m < b;
}

// ─── GIAO-MA-1: kho mã giảm phí Ahamove (051_ma_ahamove.js) ───
// Một mã = một dòng pos_ma_ahamove (1 lượt khi dán danh sách; N lượt khi "một mã nhiều lượt"). Lượt đang chiếm = đã thuộc đơn ('dung') hoặc phiên thanh
// toán CÒN SỐNG đang giữ ('giu') — phiên huỷ / hết hạn / lỗi tự nhả, không timer (Render ngủ khi idle). Mọi câu giành lượt là MỘT câu INSERT…SELECT có điều
// kiện còn lượt + kiểm `changes` (hai người cùng bấm: một người thắng).
const homNay = () => getNow().slice(0, 10);
const DANG_CHIEM = `(d.trang_thai = 'dung' OR (d.trang_thai = 'giu' AND EXISTS (SELECT 1 FROM pos_phien_thanh_toan p
  WHERE p.id = d.phien_id AND p.trang_thai = 'cho' AND p.het_han > ?)))`;
const DEM_CHIEM = `(SELECT COUNT(*) FROM pos_ma_ahamove_dung d WHERE d.ma_id = m.id AND ${DANG_CHIEM})`;   // 1 tham số: bây giờ
const DUNG_DUOC = '(m.hong = 0 AND (m.han IS NULL OR m.han >= ?))';                                          // 1 tham số: hôm nay
const CON_LUOT = `(${DUNG_DUOC} AND m.luot_tong > ${DEM_CHIEM})`;                                           // tham số: [hôm nay, bây giờ]
const cheMa = (ma) => (ma.length <= 4 ? '*'.repeat(ma.length) : ma.length >= 10 ? ma.slice(0, 2) + '*'.repeat(ma.length - 4) + ma.slice(-2) : ma[0] + '*'.repeat(ma.length - 2) + ma.slice(-1));

/** Tổng lượt còn dùng được của CẢ kho (mã hỏng / hết hạn không tính; lượt đang giữ trừ ra) — một truy vấn, không cắt ở 1000 dòng của bảng. */
const conLuotMa = async () => Number((await queryOne(`SELECT COALESCE(SUM(m.luot_tong - ${DEM_CHIEM}), 0) AS n FROM pos_ma_ahamove m WHERE ${DUNG_DUOC}`, [getNow(), homNay()]))?.n) || 0;

/** Kho cho màn Cài đặt › Giao hàng. Nhân viên thường: mã che giữa (A3); quản lý / chủ quán: đủ. con = tổng lượt còn dùng được (mã hỏng / hết hạn không tính). */
async function docKhoMa(user) {
  const now = getNow(), ngay = now.slice(0, 10), cd = await docCaiDat();
  const ds = await query(`SELECT m.*, m.luot_tong - ${DEM_CHIEM} AS con FROM pos_ma_ahamove m ORDER BY (m.han IS NULL), m.han, m.id LIMIT 1000`, [now]);
  const hang = ds.map((m) => {
    const dungDuoc = !m.hong && (!m.han || m.han >= ngay);
    return { id: m.id, ma: laQuanLy(user) ? m.ma : cheMa(m.ma), kieu: m.kieu, kieu_giam: m.kieu_giam, gia_tri: m.gia_tri, tran: m.tran, luot_tong: m.luot_tong,
      con: Math.max(0, Number(m.con)), han: m.han, hong: m.hong, dung_duoc: dungDuoc };
  });
  const con = await conLuotMa();
  return { con, sap_het: !!cd.ma_bat && con <= MA_SAP_HET, ma_bat: cd.ma_bat, ds: hang };
}
/** Một dòng cho dải "sắp hết" ở màn Giao hàng — chỉ số, không mã. null = công tắc tắt. */
async function tomTatMa() {
  if (!(await docCaiDat()).ma_bat) return null;
  const con = await conLuotMa();
  return { con, sap_het: con <= MA_SAP_HET };
}
/** Mức giảm chủ quán khai + hạn dùng chung: dùng cho cả hai kiểu nhập. */
function kiemMucGiam(b) {
  const gt = Number(b?.gia_tri), tran = b?.tran == null || b.tran === '' ? null : Number(b.tran);
  if (!KIEU_GIAM.includes(b?.kieu_giam)) return loi(400, 'KIEU_GIAM_SAI', 'Chọn kiểu giảm: số đồng hoặc phần trăm');
  if (!Number.isInteger(gt) || gt < 1 || gt > 100000000 || (b.kieu_giam === 'phan_tram' && gt > 100)) return loi(400, 'MUC_GIAM_SAI', 'Mức giảm phải là số nguyên (phần trăm không quá 100)');
  if (b.kieu_giam === 'phan_tram' && !(Number.isInteger(tran) && tran >= 1)) return loi(400, 'TRAN_GIAM_SAI', 'Giảm theo phần trăm phải khai số đồng tối đa');
  let han = null;
  if (b.han != null && b.han !== '') {
    const ngay = new Date(b.han + 'T00:00:00Z');   // ngày không có thật ('2099-13-45') → Invalid Date: toISOString() sẽ ném — kiểm trước
    const ok = /^\d{4}-\d{2}-\d{2}$/.test(String(b.han)) && !Number.isNaN(ngay.getTime()) && ngay.toISOString().slice(0, 10) === b.han;
    if (!ok || b.han < homNay()) return loi(400, 'HAN_MA_SAI', 'Hạn dùng phải là ngày từ hôm nay trở đi');
    han = b.han;
  }
  return { kieu_giam: b.kieu_giam, gia_tri: gt, tran: b.kieu_giam === 'phan_tram' ? tran : null, han };
}
const INS_MA = `INSERT INTO pos_ma_ahamove (ma, kieu, kieu_giam, gia_tri, tran, luot_tong, han, tao_luc, nguoi_tao, lo) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
/** Dán danh sách: mỗi dòng một mã, mỗi mã MỘT lượt, chung hạn + mức giảm. Dòng rỗng bỏ; trùng (cả trong kho, không phân biệt hoa thường) và sai mẫu báo lại. */
/** `nhatKy(tx, lam)`: route bọc vòng ghi để ghi Nhật ký Cài đặt trong CÙNG giao dịch (mặc định: chạy thẳng). */
async function danMa(b, user, nhatKy = (tx, lam) => lam(tx)) {
  const m = kiemMucGiam(b);
  if (m.loi) return m;
  const dong = typeof b?.danh_sach === 'string' ? b.danh_sach.split(/[\r\n]+/).map((x) => x.trim()).filter(Boolean) : [];
  if (!dong.length) return loi(400, 'DANH_SACH_TRONG', 'Dán danh sách mã (mỗi dòng một mã)');
  if (dong.length > MA_DAN_TOI_DA) return loi(400, 'DANH_SACH_QUA_DAI', `Mỗi lần dán tối đa ${MA_DAN_TOI_DA} mã`);
  const now = getNow(), thay = new Set(), trung = [], sai = [];
  let them = 0;
  const tx = await beginTransaction();
  try {
    await nhatKy(tx, async () => {
      for (const ma of dong) {
        if (!MAU_MA.test(ma)) { sai.push(ma.slice(0, 60)); continue; }
        const khoa = ma.toUpperCase();
        if (thay.has(khoa) || await tx.queryOne('SELECT 1 AS co FROM pos_ma_ahamove WHERE UPPER(ma) = ?', [khoa])) { trung.push(ma); continue; }
        thay.add(khoa);
        await tx.run(INS_MA, [ma, 'mot_lan', m.kieu_giam, m.gia_tri, m.tran, 1, m.han, now, user?.username || null, now]);
        them++;
      }
    });
    await tx.commit();
  } catch (e) {
    await tx.rollback();
    if (/UNIQUE/i.test(String(e?.message))) return loi(409, 'MA_DA_CO', 'Có mã vừa được người khác thêm cùng lúc — dán lại danh sách');   // hai người cùng dán một mã (cùng khuôn nhieuLuotMa)
    throw e;
  }
  return { them, trung: trung.slice(0, 50), sai: sai.slice(0, 50) };
}
/** Một mã nhiều lượt: mã + số lượt + hạn + mức giảm. */
async function nhieuLuotMa(b, user, q = { run }) {
  const m = kiemMucGiam(b);
  if (m.loi) return m;
  const ma = typeof b?.ma === 'string' ? b.ma.trim() : '';
  if (!MAU_MA.test(ma)) return loi(400, 'MA_SAI', 'Mã gồm 2–40 chữ, số, gạch');
  const luot = Number(b.luot);
  if (!Number.isInteger(luot) || luot < 1 || luot > MA_LUOT_TOI_DA) return loi(400, 'LUOT_SAI', `Số lượt từ 1 đến ${MA_LUOT_TOI_DA}`);
  if (await queryOne('SELECT 1 AS co FROM pos_ma_ahamove WHERE UPPER(ma) = ?', [ma.toUpperCase()])) return loi(409, 'MA_DA_CO', 'Mã này đã có trong kho');
  const now = getNow();
  try { await q.run(INS_MA, [ma, 'nhieu_luot', m.kieu_giam, m.gia_tri, m.tran, luot, m.han, now, user?.username || null, now]); }
  catch (e) { if (/UNIQUE/i.test(String(e?.message))) return loi(409, 'MA_DA_CO', 'Mã này đã có trong kho'); throw e; }   // hai người cùng thêm một mã
  return { them: 1 };
}

/** Số tiền giảm CHỦ QUÁN khai trên phí gốc: không âm, không vượt phí gốc (số nguyên đồng). */
function giamKhai(m, phiGoc) {
  const x = m.kieu_giam === 'phan_tram' ? Math.min(Math.floor(phiGoc * Number(m.gia_tri) / 100), Number(m.tran) || 0) : Number(m.gia_tri);
  return Math.max(0, Math.min(x, phiGoc));
}
/** Báo phí: thử tối đa MA_THU_TOI_DA mã còn lượt (hết hạn trước dùng trước). Mỗi mã hỏi Ahamove một lần CÓ mã: giá khác giá gốc → giảm = chênh (nguồn
 *  'ahamove'); giá bằng / không có số → số chủ quán khai (nguồn 'khai'). Ahamove từ chối mã (4xx) → đánh dấu hỏng, thử mã kế; bận / mất mạng / khoá sai →
 *  KHÔNG gắn mã và KHÔNG đánh dấu hỏng (lỗi mạng ≠ lỗi mã). null = không mã. */
async function thuMa(diem, phiGoc) {
  const ds = await query(`SELECT m.* FROM pos_ma_ahamove m WHERE ${CON_LUOT} ORDER BY (m.han IS NULL), m.han, m.id LIMIT ${MA_THU_TOI_DA}`, [homNay(), getNow()]);
  for (const m of ds) {
    let giam, nguon;
    try {
      const x = await aha.baoPhi({ ...diem, maKm: m.ma });
      const chenh = x.phi > 0 ? phiGoc - x.phi : 0;
      [giam, nguon] = chenh > 0 ? [Math.min(chenh, phiGoc), 'ahamove'] : [giamKhai(m, phiGoc), 'khai'];
    } catch (e) {
      if (e.code === 'AHAMOVE_TU_CHOI') { await run('UPDATE pos_ma_ahamove SET hong = 1 WHERE id = ?', [m.id]); continue; }
      if (e.code !== 'AHAMOVE_THIEU_SO') return null;
      [giam, nguon] = [giamKhai(m, phiGoc), 'khai'];
    }
    return giam > 0 ? { id: m.id, giam, nguon } : null;
  }
  return null;
}
/** Tạo đơn (orders.js taoDon, SAU khi biết tiền món): mã của báo phí có áp cho đơn này không? tienMon = tiền món khách thật trả (sau hạng / mã / voucher
 *  món, chưa phí giao). null = không áp. Chốt phiên: áp khi và chỉ khi phiên có dòng giữ (số tiền phiên đã tính khi tạo). Tính thử (màn giỏ): chỉ áp khi mã
 *  còn lượt (số khách thấy là số thật). Đơn thẳng / tạo phiên: áp theo báo phí, KHÔNG đoán còn lượt — câu giành lượt trong giao dịch quyết (hết → 409
 *  MA_AHA_DA_HET), nên hai người tranh lượt cuối luôn ra một thắng một thua thay vì "tổng tiền tự đổi giữa chừng". */
async function maChoDon(bp, tienMon, { phienId = null, chiTinh = false, tinhThu = false } = {}) {
  if (!(bp.ma_aha_id && Number(bp.giam_aha) > 0)) return null;
  const chot = phienId && !chiTinh;
  let maId = bp.ma_aha_id, cheDo;
  if (chot) {   // chốt từ phiên: dòng giữ là bằng chứng phiên đã đủ ngưỡng + chế độ lúc tạo — KHÔNG đọc lại Cài đặt (đổi giữa chừng thì tổng lệch số khách đã thu)
    const giu = await queryOne("SELECT ma_id, che_do FROM pos_ma_ahamove_dung WHERE phien_id = ? AND trang_thai = 'giu' ORDER BY id LIMIT 1", [phienId]);
    if (!giu) return null;
    maId = giu.ma_id;
    cheDo = giu.che_do === 'quan_giu' ? 'quan_giu' : 'cho_khach';
  } else {
    const cd = await docCaiDat();
    if (!cd.ma_bat || tienMon < cd.ma_nguong) return null;
    cheDo = cd.ma_che_do;
  }
  if (!chot && tinhThu && !(await queryOne(`SELECT 1 AS co FROM pos_ma_ahamove m WHERE m.id = ? AND ${CON_LUOT}`, [maId, homNay(), getNow()]))) return null;
  const giam = Math.min(Number(bp.giam_aha), Number(bp.phi));
  return { ma_aha_id: maId, giam, che_do: cheDo, cho_khach: cheDo === 'cho_khach' };
}
/** Giành MỘT lượt cho phiên (giu) hoặc đơn (dung): một câu, kiểm changes. */
async function giuLuot(tx, { maId, phienId = null, orderId = null, trangThai, cheDo = null }) {
  const g = await tx.run(`INSERT INTO pos_ma_ahamove_dung (ma_id, phien_id, order_id, trang_thai, luc, che_do) SELECT m.id, ?, ?, ?, ?, ? FROM pos_ma_ahamove m
    WHERE m.id = ? AND ${CON_LUOT}`, [phienId, orderId, trangThai, getNow(), cheDo, maId, homNay(), getNow()]);
  return g.changes === 1;
}
/** Tạo phiên (giuCho.js, trong giao dịch tạo phiên): phiên giữ mã. false = mã vừa hết lượt → chỗ gọi huỷ giao dịch, trả 409 MA_AHA_DA_HET. */
const giuMaChoPhien = (tx, phienId, maId, cheDo) => giuLuot(tx, { maId, phienId, trangThai: 'giu', cheDo });
/** Chốt phiên: dòng giữ → thuộc đơn. Không đủ lượt (chốt muộn — phiên đã hết hạn, đơn khác lấy mất) → false: tiền khách đã thu theo giá đã giảm, đơn VẪN tạo,
 *  dòng giữ bỏ ('tra'), chuyến mất mã (ma_hong) → gọi xe không mã, quán bù. */
async function chuyenGiuSangDung(tx, phienId, orderId) {
  const g = await tx.run(`UPDATE pos_ma_ahamove_dung SET trang_thai = 'dung', order_id = ?, luc = ? WHERE phien_id = ? AND trang_thai = 'giu'
    AND (SELECT m.luot_tong FROM pos_ma_ahamove m WHERE m.id = pos_ma_ahamove_dung.ma_id) > (SELECT COUNT(*) FROM pos_ma_ahamove_dung d
      WHERE d.ma_id = pos_ma_ahamove_dung.ma_id AND d.id <> pos_ma_ahamove_dung.id AND ${DANG_CHIEM})`, [orderId, getNow(), phienId, getNow()]);
  if (g.changes === 1) return true;
  await tx.run("UPDATE pos_ma_ahamove_dung SET trang_thai = 'tra', luc = ? WHERE phien_id = ? AND trang_thai = 'giu'", [getNow(), phienId]);
  return false;
}
/** Nhả lượt của đơn khi huỷ / xoá / hoàn TRƯỚC khi gọi xe (chuyến chưa có mã Ahamove). Đã gọi xe → Ahamove đã nhận mã, không nhả. */
const nhaMa = (tx, orderId) => tx.run(`UPDATE pos_ma_ahamove_dung SET trang_thai = 'tra', luc = ? WHERE order_id = ? AND trang_thai = 'dung'
  AND NOT EXISTS (SELECT 1 FROM pos_giao_chuyen c WHERE c.order_id = ? AND c.ma_ahamove IS NOT NULL)`, [getNow(), orderId, orderId]);

// ─── Ô địa chỉ: MỘT hàm, hai cách (Q1 05.11) ───
/** Địa chỉ giao = chữ (cách 2 VĨNH VIỄN — QUYET 30.11: Ahamove không có API gợi ý địa chỉ): nhân viên xác nhận lại địa chỉ + km.
 *  SO-DIA-CHI-1: tuSo = chuỗi ghép từ sổ địa chỉ, trần 300 (mã + chữ 200 + phường 60). Chữ trả ra là chữ LƯU; ", Hà Nội" chỉ nối lúc gửi Ahamove (ahamove.js diemGiao). */
const DIA_CHI_TOI_DA = { GO: 200, SO: 300 };
async function phanGiaiDiaChi({ dia_chi: chu }, { tuSo = false } = {}) {
  const t = maViTriLenDau(typeof chu === 'string' ? chu.trim().replace(/\s+/g, ' ') : '');   // GIAO-MA-DAU-1: mã vị trí lên đầu TRƯỚC kiểm độ dài (chữ dài quá trần: hàm trả nguyên)
  if (t.length < 5 || t.length > (tuSo ? DIA_CHI_TOI_DA.SO : DIA_CHI_TOI_DA.GO)) return loi(400, 'DIA_CHI_TRONG', 'Nhập địa chỉ giao (số nhà, đường, phường / quận)');
  return { dia_chi: t, lat: null, lng: null, can_xac_nhan: true };
}
/** GIAO-LOI-1: lời báo lỗi Ahamove — MỘT chỗ. Bận (5xx / 429 / 408) và mất mạng (hết giờ, đứt) cùng lời chủ quán 01.12: đợi rồi bấm lại;
 *  chỉ khi Ahamove không nhận mới bảo sửa. `ly_do` nằm CẠNH body — chỉ cửa quầy (routes/giao-hang.js) trả ra; /api/kh giữ { error, code }. */
const CHU_AHAMOVE = {
  BAN: 'Máy chủ Ahamove đang bận — đợi 1 phút rồi bấm lại',
  TU_CHOI_DIA_CHI: 'Ahamove không nhận địa chỉ này — ghi rõ số nhà, phường rồi bấm lại',
  TU_CHOI_GOI_XE: 'Ahamove từ chối gọi xe — thử lại',
  KHOA_SAI: 'Khoá Ahamove của quán đang sai hoặc hết hạn — báo chủ quán kiểm Cài đặt › Giao hàng',   // GIAO-MA-TAI-1 (chủ quán 03.12)
};
const LY_DO_AHAMOVE = { AHAMOVE_BAN: 'ban', AHAMOVE_MAT_MANG: 'mat_mang' };   // còn lại: tu_choi
const chuAhamove = (code, chuTuChoi) => (code === 'AHAMOVE_KHOA_SAI' ? CHU_AHAMOVE.KHOA_SAI : LY_DO_AHAMOVE[code] ? CHU_AHAMOVE.BAN : chuTuChoi);
const loiAhamove = (e, chuTuChoi = CHU_AHAMOVE.TU_CHOI_DIA_CHI) => {
  if (e.code === 'AHAMOVE_CHUA_CAI') return loi(503, 'AHAMOVE_CHUA_CAI', 'Chưa cài Ahamove — báo chủ quán');
  if (e.code === 'AHAMOVE_KHOA_SAI') return loi(502, 'AHAMOVE_KHOA_SAI', CHU_AHAMOVE.KHOA_SAI);
  const kq = loi(502, 'AHAMOVE_LOI', chuAhamove(e.code, chuTuChoi));
  kq.loi.ly_do = LY_DO_AHAMOVE[e.code] || 'tu_choi';
  return kq;
};

/** Cửa gợi ý địa chỉ giữ hình dạng cũ cho màn quầy / App đang đọc: luôn "xác nhận chữ", không gợi ý (cách 1 đã bỏ — DIA-CHI-HN-1). */
const goiY = () => ({ cach: 'xac_nhan', goi_y: [] });
async function datDiemLay(b, q = { run }) {   // q: route truyền câu ghi bọc Nhật ký Cài đặt — giao dịch CHỈ quanh câu ghi, không quanh lời gọi Ahamove
  try {
    const d = await phanGiaiDiaChi(b || {});
    if (d.loi) return d;
    await q.run(`INSERT INTO pos_settings (key, value, updated_at) VALUES ('giao_diem_lay', ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value,
      updated_at = excluded.updated_at`, [JSON.stringify({ dia_chi: d.dia_chi, lat: d.lat, lng: d.lng }), getNow()]);
    return { diem_lay: { dia_chi: d.dia_chi, lat: d.lat, lng: d.lng } };
  } catch (e) { return loiAhamove(e); }
}

/** GIAO-4: phí báo cho KHÁCH chỉ nhận số nguyên > 0 — Ahamove báo 0 / âm (lỗi bên Ahamove) không thành "miễn phí giao" (chủ quán 19.11).
 *  Chỉ đường "Tính phí" — đường gọi xe giữ quy tắc riêng (phí 0 = chưa biết, GIAO-3 C). */
const phiHopLe = (phi) => Number.isInteger(phi) && phi > 0;
/** GIAO-TOA-DO-1: toạ độ cho khách / quầy XEM chỗ ghim = đúng cặp vừa lưu; thiếu một nửa, không phải số, ngoài khung Việt Nam → null (App ẩn "Xem chỗ ghim"). */
const KHUNG_VN = { lat: [8, 24], lng: [102, 110] };
const trongKhung = (x, [a, b]) => x >= a && x <= b;   // lat / lng đã qua so() của ahamove.js: số hữu hạn hoặc null (null >= a là false)
const toaDoXem = (lat, lng) => (trongKhung(lat, KHUNG_VN.lat) && trongKhung(lng, KHUNG_VN.lng) ? { lat, lng } : null);

/** "Tính phí": giờ nhận đơn → địa chỉ → Ahamove báo phí → quá km thì chặn → lưu báo phí (đơn dùng mã này).
 *  KH-MUA-2: khachId = khách App tạo báo phí (routes/kh/giao.js) — quầy không truyền (NULL); App chỉ dùng được báo phí có đúng khach_id của mình.
 *  SO-DIA-CHI-1: b.dia_chi_id → địa chỉ trong sổ (App: CHỈ sổ của khachId — của khách khác → 404 DIA_CHI_KHONG_CO; quầy: sổ mọi khách), chuỗi ghép
 *  (mã ĐẦU) đi cách 2; lưu dia_chi_id vào báo phí → ghiChuyenDon chụp tên địa chỉ ("Giao về"). */
async function taoBaoPhi(b, nguoi, { khachId = null } = {}) {
  if (!aha.daCai()) return loiAhamove({ code: 'AHAMOVE_CHUA_CAI' });
  const cd = await docCaiDat(), now = getNow();
  if (!trongGio(cd.gio_nhan, now)) return loi(400, 'NGOAI_GIO_GIAO', `Ngoài giờ nhận đơn giao (${cd.gio_nhan})`);
  if (!cd.diem_lay) return loi(409, 'CHUA_CAI_DIEM_LAY', 'Chưa cài điểm lấy hàng của quán — Cài đặt → Giao hàng');
  const loaiXe = LOAI_XE.includes(b?.loai_xe) ? b.loai_xe : cd.loai_xe;
  const coSo = b?.dia_chi_id != null;
  const so = coSo ? await soDiaChi.docChoBaoPhi(Number(b.dia_chi_id), khachId) : null;
  if (coSo && !so) return loi(404, 'DIA_CHI_KHONG_CO', soDiaChi.LOI_DIA_CHI.DIA_CHI_KHONG_CO[1]);
  try {
    const d = so ? await phanGiaiDiaChi({ dia_chi: soDiaChi.ghepDiaChi(so) }, { tuSo: true }) : await phanGiaiDiaChi(b || {});
    if (d.loi) return d;
    const bp = await aha.baoPhi({ lay: { ...cd.diem_lay, sdt: cd.sdt_quan }, giao: d, loaiXe });
    if (bp.km < 0) return loiAhamove({ code: 'AHAMOVE_BAN' });   // GIAO-MA-TAI-1 A2: km âm = báo phí "ma" — chỉ chặn ở đây (gọi xe không dùng km)
    if (!phiHopLe(bp.phi)) {   // TRƯỚC khi lưu báo phí: không dòng pos_giao_bao_phi nào mang phí ≤ 0
      console.warn(`[GIAO] phi_0 total_price=${bp.phi_tho.total_price} total_fee=${bp.phi_tho.total_fee}`);
      return loi(502, 'AHAMOVE_PHI_0', 'Ahamove báo phí 0đ — bấm Tính phí lại (nếu lặp lại, gọi Ahamove kiểm tra)');
    }
    const lat = d.lat ?? bp.lat, lng = d.lng ?? bp.lng;   // điểm gọi xe dùng (ghiChuyenDon chép sang pos_giao_chuyen) — MỘT biến cho lưu và trả
    const toaDo = toaDoXem(lat, lng);
    console.log(`[GIAO] toa_do ${toaDo ? 'co' : 'khong'}`);   // cả khi quá km (ghim bị đẩy ra xa) — chỉ có / không, không in toạ độ / địa chỉ
    if (bp.km > cd.km_toi_da) return loi(400, 'QUA_KHOANG_CACH', `Quá xa: ${bp.km} km (quán giao tối đa ${cd.km_toi_da} km)`);
    const maKm = cd.ma_bat ? await thuMa({ lay: { ...cd.diem_lay, sdt: cd.sdt_quan }, giao: d, loaiXe }, bp.phi) : null;   // GIAO-MA-1: SAU khi báo phí gốc hợp lệ và không quá km (không đốt mã cho địa chỉ bị chặn)
    const maBaoPhi = crypto.randomBytes(16).toString('hex'), hetHan = lechGiay(now, BAO_PHI_HAN_PHUT * 60);
    await run(`INSERT INTO pos_giao_bao_phi (ma, dia_chi, lat, lng, km, loai_xe, phi, het_han, nguoi_tao, tao_luc, khach_id, ma_aha_id, giam_aha, nguon_giam, dia_chi_id)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [maBaoPhi, d.dia_chi, lat, lng, bp.km, loaiXe, bp.phi, hetHan, nguoi, now, khachId, maKm?.id ?? null, maKm?.giam ?? null, maKm?.nguon ?? null, so ? so.id : null]);
    // giam_aha: số tiền khách được giảm phí nếu đơn đủ ngưỡng (null = không mã, hoặc công tắc "Quán giữ" — khách không thấy dòng giảm). Không bao giờ trả mã.
    return { ma_bao_phi: maBaoPhi, phi: bp.phi, km: bp.km, dia_chi: d.dia_chi, dia_chi_ahamove: bp.dia_chi, het_han: hetHan, can_xac_nhan: d.can_xac_nhan, loai_xe: loaiXe,
      toa_do: toaDo, giam_aha: maKm && cd.ma_che_do === 'cho_khach' ? maKm.giam : null };
  } catch (e) {
    // GIAO-MA-TAI-1 A3: chỉ lỗi ném từ ahamove.js (mã AHAMOVE_*) mới mang tên Ahamove; lỗi máy chủ quán (CSDL, mã) ném tiếp → cửa trả 500 lỗi chung
    if (!/^AHAMOVE_/.test(e?.code)) throw e;
    return loiAhamove(e.code === 'AHAMOVE_THIEU_SO' ? { code: 'AHAMOVE_BAN' } : e);   // A2: báo phí 200 thiếu số → chữ bận
  }
}

// ─── GIAO-MA-TAI-1 A7 (chủ quán 03.12 16:40): gộp MỌI lỗi gọi Ahamove trong CANH_BAO_PHUT phút thành MỘT cảnh báo ở quầy ───
// Ghi ở HAI cửa trả lời (routes/giao-hang.js tra, routes/kh/giao.js traLoi) + khoá sai ở BA đường đọc nền (ghiKhoaSaiNen). Trong bộ nhớ: khởi động lại thì mất (chủ quán chấp nhận), không bảng mới.
// Tuổi so bằng hiệu hai số ms của cùng đồng hồ máy chủ (không so chuỗi giờ đã lưu); `luc` hiển thị theo getNow. Không giữ tên / SĐT / địa chỉ.
const CANH_BAO_PHUT = 15;
const CANH_BAO_TOI_DA = 500;    // giữ tối đa 500 lần lỗi mới nhất (bộ nhớ không phình); bỏ lần cũ còn trong 15 phút → qua_tran (quầy hiện "500+")
const CANH_BAO_DS_TOI_DA = 20;  // danh sách lần lỗi trả cho quầy: 20 lần mới nhất
const LOAI_LOI_AHA = { AHAMOVE_KHOA_SAI: 'Khoá Ahamove sai', AHAMOVE_PHI_0: 'Ahamove báo phí 0đ', AHAMOVE_MAT_MANG: 'Mất kết nối Ahamove' };
const LOAI_LY_DO = { ban: 'Ahamove bận', mat_mang: 'Mất kết nối Ahamove', tu_choi: 'Ahamove từ chối' };
const loiGanDay = [];
const moc = { khoaSai: null, boDi: null };   // ms lần khoá sai cuối (giữ RIÊNG — không bị lỗi khác đẩy ra) · ms lần cuối bị bỏ vì chạm trần
const conHan = (ms, bayGio) => ms != null && bayGio - ms < CANH_BAO_PHUT * 60000;
/** l = kq.loi của các hàm trên. Chỉ ghi lỗi gọi Ahamove (không ghi AHAMOVE_CHUA_CAI, AHAMOVE_KHONG_HUY). nguon: bao_phi | diem_lay | goi_xe |
 *  huy_chuyen | doc_lai; khach: 'k<id khách App>' | 'd<mã đơn>' (gọi xe / huỷ chuyến) | null (quầy Tính phí, điểm lấy, đọc lại — đếm vào số
 *  lần, không vào số khách). */
function ghiLoiAhamove(l, nguon, khach = null, bayGio = Date.now()) {
  const code = l?.body?.code;
  const loai = code === 'AHAMOVE_LOI' ? LOAI_LY_DO[l.ly_do] || 'Ahamove lỗi' : LOAI_LOI_AHA[code];
  if (!loai) return;
  if (code === 'AHAMOVE_KHOA_SAI') moc.khoaSai = bayGio;
  loiGanDay.push({ ms: bayGio, luc: getNow(), nguon, loai, khach });
  if (loiGanDay.length > CANH_BAO_TOI_DA) moc.boDi = loiGanDay.shift().ms;
}
/** Đọc chuyến ở NỀN (danhSach, docLaiPhiHuy, nhanTinBao — không có cửa trả lời): CHỈ khoá sai vào thanh (để thanh đỏ); bận / mất mạng ở nền chỉ log. */
const ghiKhoaSaiNen = (e) => { if (e?.code === 'AHAMOVE_KHOA_SAI') ghiLoiAhamove(loiAhamove(e).loi, 'doc_lai'); };
/** null = không lỗi nào trong CANH_BAO_PHUT phút qua (cảnh báo tự hết). ds: mới nhất trước. */
function docCanhBao(bayGio = Date.now()) {
  const ds = loiGanDay.filter((x) => conHan(x.ms, bayGio));
  if (!ds.length) return null;
  return { phut: CANH_BAO_PHUT, so_lan: ds.length, qua_tran: conHan(moc.boDi, bayGio), so_khach: new Set(ds.map((x) => x.khach).filter(Boolean)).size,
    khoa_sai: conHan(moc.khoaSai, bayGio), loai: [...new Set(ds.map((x) => x.loai))],
    ds: ds.slice(-CANH_BAO_DS_TOI_DA).reverse().map(({ luc, nguon, loai }) => ({ luc, nguon, loai })) };
}

// ─── Nối đường tạo đơn (orders.js taoDon) ───
/** Lời các lỗi báo phí / người nhận — MỘT chỗ cho quầy (docBaoPhiDon) và App (routes/kh/loi.js — KH-MUA-2). */
const LOI_BAO_PHI = {
  BAO_PHI_KHONG_HOP_LE: 'Chưa tính phí giao (hoặc mã báo phí sai) — bấm Tính phí',
  BAO_PHI_DA_DUNG: 'Báo phí này đã dùng cho đơn khác — tính phí lại',
  BAO_PHI_HET_HAN: `Báo phí đã quá ${BAO_PHI_HAN_PHUT} phút — tính phí lại`,
  GIAO_THIEU_NGUOI_NHAN: 'Đơn giao cần tên và SĐT người nhận',
  MA_AHA_DA_HET: 'Mã giảm phí giao vừa được dùng hết — bấm Tính phí giao lại',   // GIAO-MA-1: hai đơn tranh lượt cuối của một mã
};
const loiBaoPhi = (code) => ({ loi: { error: LOI_BAO_PHI[code], code } });
/** Người nhận đơn giao hợp lệ: tên khác rỗng + SĐT 0 và 8–10 số. MỘT vị từ cho quầy (docBaoPhiDon) và App (donApp.docGiao — KH-MUA-2). */
const nguoiNhanHopLe = (ten, sdt) => !!String(ten || '').trim() && /^0\d{8,10}$/.test(String(sdt || '').trim());
/** Đọc báo phí cho đơn giao. boQuaHan: chốt phiên (tiền khách đã về — không từ chối vì hết hạn). kiemNguoiNhan: mọi đường trừ "tính thử". */
async function docBaoPhiDon(giao, { boQuaHan, kiemNguoiNhan }) {
  const bp = typeof giao?.ma_bao_phi === 'string' ? await queryOne('SELECT * FROM pos_giao_bao_phi WHERE ma = ?', [giao.ma_bao_phi]) : null;
  if (!bp) return loiBaoPhi('BAO_PHI_KHONG_HOP_LE');
  if (bp.order_id != null) return loiBaoPhi('BAO_PHI_DA_DUNG');
  if (!boQuaHan && bp.het_han <= getNow()) return loiBaoPhi('BAO_PHI_HET_HAN');
  if (kiemNguoiNhan && !nguoiNhanHopLe(giao.ten, giao.sdt)) return loiBaoPhi('GIAO_THIEU_NGUOI_NHAN');
  return bp;
}
/** Trong giao dịch tạo đơn: giành báo phí (một báo phí — một đơn) + ghi chuyến. false = báo phí vừa bị đơn khác dùng; 'ma_het' = mã Ahamove vừa hết lượt
 *  (GIAO-MA-1 — chỗ gọi rollback + 409). Đơn quầy → "Đang pha" (nhận lúc tạo). KH-MUA-2: báo phí của App (khach_id) → "Mới", chưa nhận — quầy bấm Nhận đơn.
 *  `bp.phi` = phí khách trả (sau mã Ahamove cho khách + voucher ship); `ma` = kết quả maChoDon (null = không mã); `phiGoc` = phí báo trước mọi giảm;
 *  `phienId` = chốt từ phiên (dòng giữ → thuộc đơn), không có = đơn thẳng (giành lượt ngay đây). */
async function ghiChuyenDon(tx, { orderId, giao, bp, now, ma = null, phienId = null, phiGoc = null }) {
  const g = await tx.run('UPDATE pos_giao_bao_phi SET order_id = ? WHERE ma = ? AND order_id IS NULL', [orderId, bp.ma]);
  if (g.changes !== 1) return false;
  const laApp = bp.khach_id != null;
  // SO-DIA-CHI-1: "Giao về" = tên địa chỉ CHỤP lúc tạo đơn — chỉ khi địa chỉ của báo phí thuộc ĐÚNG khách của đơn (nhân viên đổi khách sau khi tính phí → NULL)
  const giaoVe = bp.dia_chi_id == null ? null : (await tx.queryOne(`SELECT d.ten FROM pos_khach_dia_chi d JOIN pos_customers k ON k.id = d.khach_id
    JOIN pos_orders o ON o.customer_phone = k.phone WHERE d.id = ? AND o.id = ?`, [bp.dia_chi_id, orderId]))?.ten ?? null;
  await tx.run(`INSERT INTO pos_giao_chuyen (order_id, ma_bao_phi, ten_nhan, sdt_nhan, dia_chi, lat, lng, km, ghi_chu, loai_xe, trang_thai, nhan_luc, phi_khach, tao_luc,
      ma_aha_id, giam_aha, nguon_giam, che_do_aha, phi_goc, giao_ve) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [orderId, bp.ma, String(giao.ten).trim().slice(0, 100), String(giao.sdt).trim(), bp.dia_chi,
  bp.lat, bp.lng, bp.km, String(giao.ghi_chu || '').trim().slice(0, 300) || null, bp.loai_xe, laApp ? 'moi' : 'dang_pha', laApp ? null : now, bp.phi, now,
  ma?.ma_aha_id ?? null, ma?.giam ?? null, ma ? bp.nguon_giam : null, ma?.che_do ?? null, ma ? phiGoc : null, giaoVe]);
  if (!ma) return true;
  if (!phienId) return (await giuLuot(tx, { maId: ma.ma_aha_id, orderId, trangThai: 'dung', cheDo: ma.che_do })) ? true : 'ma_het';
  if (!(await chuyenGiuSangDung(tx, phienId, orderId))) {   // chốt muộn mất mã: đơn vẫn tạo theo giá đã thu
    await tx.run('UPDATE pos_giao_chuyen SET ma_aha_id = NULL, ma_hong = 1 WHERE order_id = ?', [orderId]);
  }
  return true;
}

// ─── Nối đường huỷ / xoá / hoàn đơn ───
/** HUY-LIEN-2 (B1): huỷ đơn giao theo CÁCH nào — MỘT vị từ cho màn (danh sách / chi tiết: giao.cach_huy) và cổng huỷ (kiemHuyDonGiao).
 *  order = dòng pos_orders, c = dòng pos_giao_chuyen | null, user = người đang xem / bấm. null = đơn không giao. Màn chỉ hiển thị; máy chủ kiểm lại lúc huỷ.
 *  → { cach: huy | chon_do_da_pha | huy_chuyen_truoc | xu_ly_su_co | hoan_ngoai_may, duoc (vai trò này làm được), chon_do (phải chọn đồ đã pha) }.
 *  hoan_ngoai_may — HUY-1 (Q8, 11.11): đơn giao KHÔNG có tài khoản khách đã trả tiền mặt / CK không hoàn vào ví được, két chỉ trả khách ĐẾN QUẦY;
 *  chủ quán 08.12: chỉ CHỦ QUÁN huỷ, ghi "đã hoàn tiền ngoài máy" (sổ pos_hoan_tien_mat, cột cach). B6 (10.12): `cd` = Cài đặt việc của loại
 *  huy_hoan_ngoai_may — "Quản lý hoặc chủ quán" thì quản lý cũng tự huỷ (xac_nhan pin_duyet — QUYEN-THEM-1); người không tự huỷ được thì "Gửi duyệt" (QUYEN-THEM-2: chọn đích danh một người duyệt). */
const CD_HUY_MAC_DINH = viecTinh.LOAI.huy_hoan_ngoai_may.macDinh;
const docCaiDatHuy = async (csdl) => (await require('../viec/duLieu').docCaiDat(csdl)).huy_hoan_ngoai_may;   // lười: viec/duLieu gọi lại route huỷ
function cachHuyDon(order, c, user, cd = CD_HUY_MAC_DINH) {
  if (!c) return null;
  const quanLy = laQuanLy(user);
  if (CHUYEN_DANG_GOI.includes(c.trang_thai)) return { cach: 'huy_chuyen_truoc', duoc: quanLy, chon_do: true };   // huỷ chuyến xong thẻ thành chuyen_huy
  if (DA_LAY_HANG.includes(c.trang_thai)) return { cach: 'xu_ly_su_co', duoc: quanLy, chon_do: false };
  const chonDo = DA_PHA.includes(c.trang_thai);
  if (!order.customer_phone && (Number(order.cash_amount) > 0 || Number(order.transfer_amount) > 0)) {
    const duoc = viecTinh.duocDuyet(user?.role, cd);
    return { cach: 'hoan_ngoai_may', duoc, chon_do: chonDo, ...(duoc ? { xac_nhan: user.role === 'owner' ? 'pin' : 'mat_khau' } : {}) };
  }
  return { cach: chonDo ? 'chon_do_da_pha' : 'huy', duoc: quanLy, chon_do: chonDo };
}
/** Đầu PUT /orders/:id/cancel (trong giao dịch). null = đơn không giao (đường cũ y nguyên). { loi } = chặn (thân kèm cach_huy — hộp tự chuyển
 *  nhánh). { c, doDaPha, hoanNgoaiMay } = cho huỷ. Quyết theo cachHuyDon — không chép điều kiện ở đây. */
async function kiemHuyDonGiao(tx, order, user, body) {
  const c = await tx.queryOne('SELECT * FROM pos_giao_chuyen WHERE order_id = ?', [order.id]);
  if (!c) return null;
  const k = cachHuyDon(order, c, user, await docCaiDatHuy(tx));
  const chan = (status, code, error) => ({ loi: { status, body: { error, code, cach_huy: k } } });
  if (!laQuanLy(user)) return chan(403, 'PERMISSION_DENIED', 'Huỷ đơn giao cần quản lý hoặc chủ quán');
  if (!lyDoHopLe(body?.reason)) return chan(400, 'LY_DO_BAT_BUOC', 'Nhập lý do huỷ (ít nhất 3 ký tự)');
  if (k.cach === 'huy_chuyen_truoc') return chan(409, 'HUY_CHUYEN_TRUOC', 'Đơn đang có chuyến Ahamove — bấm "Huỷ chuyến" trước rồi mới huỷ đơn');
  if (k.cach === 'xu_ly_su_co') return chan(409, 'DANG_GIAO_KHONG_HUY', 'Tài xế đã lấy hàng — không huỷ trên máy, dùng "Xử lý sự cố"');
  const hoan = body?.hoan_ngoai_may ?? null;
  if (k.cach === 'hoan_ngoai_may' && !(k.duoc && CACH_HOAN_NGOAI_MAY.includes(hoan))) {
    return chan(409, 'GIAO_KHONG_TAI_KHOAN', 'Đơn giao chưa có tài khoản khách — không huỷ trên máy, báo chủ quán (chủ quán: Huỷ đơn → "Huỷ — đã hoàn tiền ngoài máy")');
  }
  if (k.cach !== 'hoan_ngoai_may' && hoan !== null) return chan(409, 'KHONG_HOAN_NGOAI_MAY', 'Đơn này không huỷ theo cách "đã hoàn tiền ngoài máy"');
  if (k.chon_do && !['dung_lai', 'bo_di'].includes(body?.do_da_pha)) return chan(400, 'CHON_DO_DA_PHA', 'Chọn đồ đã pha: "Dùng cho đơn khác" hoặc "Bỏ đi"');
  return { c, doDaPha: k.chon_do ? body.do_da_pha : null, hoanNgoaiMay: k.cach === 'hoan_ngoai_may' ? hoan : null };
}
/** HUY-LIEN-2 (B2): route huỷ, TRƯỚC giao dịch (xác nhận ghi bộ đếm ngoài giao dịch), khi thân có hoan_ngoai_may: đọc đơn + cachHuyDon trước (lỗi kèm
 *  cach_huy để hộp tự sang nhánh) → vai trò tự huỷ được (B6: theo Cài đặt việc, mặc định chỉ chủ quán) → cách hợp lệ → đơn đúng nhánh (ngoài giao dịch —
 *  đơn không thuộc nhánh không tốn lượt) → chủ quán PIN / quản lý PIN duyệt (xacNhanNguoiDuyet). null = qua (giao dịch kiểm lại bằng kiemHuyDonGiao). */
async function kiemHoanNgoaiMay(orderId, user, body) {
  const cd = await docCaiDatHuy({ query });
  const order = await queryOne('SELECT * FROM pos_orders WHERE id = ?', [orderId]);
  const k = order ? cachHuyDon(order, await docChuyenDon(order.id), user, cd) : null;
  // lỗi kèm cach_huy hiện tại (Cài đặt việc / đơn vừa đổi) → hộp Huỷ đơn tự sang nhánh đúng (vd. sang "Gửi duyệt")
  if (!viecTinh.duocDuyet(user?.role, cd)) {
    return { loi: { status: 403, body: { error: 'Bạn không tự xác nhận "đã hoàn tiền ngoài máy" được — bấm "Gửi duyệt"', code: 'PERMISSION_DENIED', cach_huy: k } } };
  }
  if (!CACH_HOAN_NGOAI_MAY.includes(body.hoan_ngoai_may)) return loi(400, 'HOAN_NGOAI_MAY_SAI', 'Chọn đã hoàn bằng Tiền mặt (từ két) hoặc Chuyển khoản');
  if (!order) return null;   // giao dịch trả 404
  if (k?.cach !== 'hoan_ngoai_may') {
    return { loi: { status: 409, body: { error: 'Đơn này không huỷ theo cách "đã hoàn tiền ngoài máy"', code: 'KHONG_HOAN_NGOAI_MAY', cach_huy: k } } };
  }
  const sai = await xacNhanNguoiDuyet(user, body);
  return sai ? loi(sai[0], sai[1], sai[2]) : null;
}
/** Sau khi đơn đã chuyển 'cancelled' (cùng giao dịch): chuyến → huy; "Bỏ đi" → ghi hàng hỏng ĐÚNG món + số lượng (hàm chung damages.js). */
async function chotHuyGiao(tx, { c, doDaPha }, order, user, now) {
  await tx.run('UPDATE pos_giao_chuyen SET trang_thai = ?, huy_luc = ?, ly_do_huy = ?, do_da_pha = ? WHERE id = ? AND trang_thai = ?',
    ['huy', now, String(order.cancelled_reason || '').slice(0, 300), doDaPha, c.id, c.trang_thai]);
  await nhaMa(tx, order.id);   // GIAO-MA-1: huỷ trước khi gọi xe → lượt mã về kho
  if (doDaPha !== 'bo_di') return;
  const mon = await tx.query(`SELECT product_code, co_ma, MIN(product_name) AS ten, SUM(quantity) AS sl, MAX(unit_price) AS gia FROM pos_order_items
    WHERE order_id = ? AND product_id > 0 GROUP BY product_code, COALESCE(co_ma, ''), CASE WHEN combo_so IS NOT NULL THEN unit_price END`, [order.id]);   // CO-LY-1: mỗi cỡ một dòng hàng hỏng, giá đúng cỡ · COMBO-1c: món trong combo theo phần giá của nó, không gộp với món lẻ cùng mã
  for (const m of mon) {
    await ghiHangHong(tx, { order, product_code: m.product_code, coMa: m.co_ma ?? null, ten: m.ten, soLuong: Number(m.sl), gia: Number(m.gia), reason: 'other',
      reason_note: `Huỷ đơn giao ${order.code} — đồ đã pha bỏ đi`, action: 'none', refund: 0, user });
  }
}
/** DELETE /orders/:id: còn chuyến ở Ahamove → chặn; được xoá → xoá chuyến, nhả báo phí. Trả { loi } hoặc null. */
async function xoaDonGiao(tx, orderId) {
  const c = await tx.queryOne('SELECT trang_thai, ma_ahamove FROM pos_giao_chuyen WHERE order_id = ?', [orderId]);
  if (c && SONG.includes(c.trang_thai)) return { loi: { error: 'Đơn đang có chuyến Ahamove — huỷ chuyến trước', code: 'HUY_CHUYEN_TRUOC' } };
  // Đã từng gọi xe → dòng chuyến mang phí Ahamove / phí huỷ quán đã trả (sổ Đối soát) — không xoá; dùng Huỷ đơn.
  if (c?.ma_ahamove) return { loi: { error: 'Đơn giao đã gọi xe Ahamove — không xoá được (giữ sổ phí giao), dùng Huỷ đơn', code: 'DON_GIAO_DA_GOI_XE' } };
  await nhaMa(tx, orderId);   // GIAO-MA-1: TRƯỚC khi xoá chuyến (nhaMa đọc chuyến để biết đã gọi xe chưa)
  await tx.run('DELETE FROM pos_giao_chuyen WHERE order_id = ?', [orderId]);
  await tx.run('UPDATE pos_giao_bao_phi SET order_id = NULL WHERE order_id = ?', [orderId]);
  return null;
}
/** Q5 (05.11): đơn giao còn chuyến ở Ahamove không xin / duyệt hoàn tiền. */
const donGiaoDangChay = async (tx, orderId) => SONG.includes((await tx.queryOne('SELECT trang_thai FROM pos_giao_chuyen WHERE order_id = ?', [orderId]))?.trang_thai);
/** Duyệt hoàn tiền (refunds.js, cùng giao dịch, sau cổng đơn): chuyến không còn sống ở Ahamove (chưa gọi xe, đã huỷ chuyến, giao lỗi) → đóng (huy)
 *  để thẻ rời màn Giao hàng. giao_loi rời màn qua đây hoặc "Đóng thẻ" (dongThe). DON-THU-2: đánh dấu đơn thử đóng cùng cách, lý do "Đơn thử". */
const dongChuyenKhiHoan = async (tx, orderId, now, lyDo = 'Đã duyệt hoàn tiền') => {
  await nhaMa(tx, orderId);   // GIAO-MA-1: chưa gọi xe → lượt mã về kho (đã gọi xe → nhaMa không nhả)
  return tx.run(`UPDATE pos_giao_chuyen SET trang_thai = 'huy', huy_luc = ?, ly_do_huy = ?
    WHERE order_id = ? AND trang_thai IN ('moi', 'dang_pha', 'chuyen_huy', 'giao_loi')`, [now, lyDo, orderId]);
};

// ─── Phí huỷ chuyến (J, K — chủ quán Q8 + Q9 07.11) ───
/** Chuyến `d` đã huỷ theo lệnh của quán → cộng phí huỷ ĐÚNG MỘT lần cho mã chuyến (dấu 'PHI_HUY' trong pos_giao_tin), tách khỏi câu đổi trạng thái thẻ. */
async function ghiPhiHuy(chuyenId, d) {
  const tx = await beginTransaction();
  try {
    const g = await tx.run("INSERT OR IGNORE INTO pos_giao_tin (ma_ahamove, trang_thai, phu, luc) VALUES (?, 'PHI_HUY', '', ?)", [d.ma, getNow()]);
    if (g.changes === 1 && d.phi_huy) await tx.run('UPDATE pos_giao_chuyen SET phi_huy = phi_huy + ? WHERE id = ?', [Math.round(d.phi_huy), chuyenId]);
    await tx.commit();
  } catch (e) { await tx.rollback(); throw e; }
}
/** Lệnh huỷ của quán vừa thành công: đọc được chuyến đã huỷ → ghi phí ngay; không đọc được → "phí huỷ chưa rõ" (CHO_PHI_HUY), màn hỏi thì đọc lại. */
const ghiPhiHuyLenh = (chuyenId, ma, d) => (d?.trang_thai === 'CANCELLED' ? ghiPhiHuy(chuyenId, d)
  : run("INSERT OR IGNORE INTO pos_giao_tin (ma_ahamove, trang_thai, phu, luc) VALUES (?, 'CHO_PHI_HUY', ?, ?)", [ma, String(chuyenId), getNow()]));
const CHO_PHI_HUY = `SELECT t.id, t.ma_ahamove, t.phu FROM pos_giao_tin t WHERE trang_thai = 'CHO_PHI_HUY'
  AND NOT EXISTS (SELECT 1 FROM pos_giao_tin p WHERE p.ma_ahamove = t.ma_ahamove AND p.trang_thai = 'PHI_HUY')`;
/** Đọc lại chuyến chờ lâu nhất trước; chưa ra (chưa huỷ / Ahamove không trả) thì xếp xuống cuối — chuyến đọc mãi không ra không chặn chuyến sau. */
async function docLaiPhiHuy() {   // không bao giờ ném: mỗi dòng tự bắt + ghi log lỗi của mình (GIAO-2 B3)
  const ds = await query(CHO_PHI_HUY + ` ORDER BY t.luc, t.id DESC LIMIT ${DOC_LAI_TOI_DA}`).catch((e) => { logLoi('phi_huy', '-', 'đọc kho', e); return []; });
  await Promise.all(ds.map(async (t) => {   // song song, hạn ngắn (GIAO-2 B2)
    const d = await aha.docChuyen(t.ma_ahamove, HAN_DOC_LAI_MS).catch((e) => { logLoi('phi_huy', t.ma_ahamove, 'đọc Ahamove', e); ghiKhoaSaiNen(e); return null; });
    try {
      if (d?.trang_thai === 'CANCELLED') await ghiPhiHuy(Number(t.phu), d);
      else await run('UPDATE pos_giao_tin SET luc = ? WHERE id = ?', [getNow(), t.id]);
    } catch (e) { logLoi('phi_huy', t.ma_ahamove, 'ghi kho', e); }
  }));
}

// ─── Gọi xe (G) ───
const docChuyenDon = (orderId) => queryOne('SELECT * FROM pos_giao_chuyen WHERE order_id = ?', [orderId]);
const diemGiao = (c) => ({ dia_chi: c.dia_chi, lat: c.lat, lng: c.lng, ten: c.ten_nhan, sdt: c.sdt_nhan, ghi_chu: c.ghi_chu });

/** Bấm "Gọi tài xế" / "Tìm lại" / "Gọi lại". Giành quyền bằng MỘT câu ghi → hai máy cùng bấm chỉ một máy gọi Ahamove.
 *  `tu` = trạng thái thẻ màn đang thấy: thẻ đã đổi (vd quản lý vừa Huỷ chuyến mà màn khác còn nút "Tìm lại") → 409, không gọi gì. */
async function goiXe(orderId, loaiXe, tu) {
  const c = await docChuyenDon(orderId);
  if (!c) return loi(404, 'KHONG_PHAI_DON_GIAO', 'Không phải đơn giao');
  if (tu != null && tu !== c.trang_thai) return loi(409, 'TRANG_THAI_DA_DOI', 'Thẻ vừa đổi trạng thái — xem lại thẻ rồi bấm lại');
  const o = await queryOne('SELECT code, status, payment_status FROM pos_orders WHERE id = ?', [orderId]);
  if (o?.status !== 'completed') return loi(409, 'DON_KHONG_CON', 'Đơn đã huỷ / đã hoàn — không gọi xe');
  if (o.payment_status !== 'paid') return loi(409, 'CHUA_THU_DU', 'Đơn chưa thu đủ tiền — thu đủ rồi mới gọi xe');
  if (loaiXe != null && !LOAI_XE.includes(loaiXe)) return loi(400, 'LOAI_XE_SAI', 'Loại xe không hợp lệ');
  const now = getNow();
  // Câu giành kiểm lại đơn (hoàn / huỷ chen giữa lúc đọc ở trên và đây thì thua); goi_luc = now là dấu giữ quyền cho mọi câu ghi sau.
  const g = await run(`UPDATE pos_giao_chuyen SET trang_thai = 'dang_goi', goi_luc = ?, loi_mang = 0, loi = NULL, loai_xe = COALESCE(?, loai_xe)
    WHERE id = ? AND (trang_thai IN ('dang_pha', 'chuyen_huy') OR (trang_thai = 'dang_goi' AND (loi_mang = 1 OR goi_luc < ?))
      OR (trang_thai = 'tim_xe' AND goi_luc < ?))
      AND EXISTS (SELECT 1 FROM pos_orders WHERE id = pos_giao_chuyen.order_id AND status = 'completed' AND payment_status = 'paid')`,
  [now, loaiXe ?? null, c.id, lechGiay(now, -GOI_TREO_GIAY), lechGiay(now, -TIM_XE_TOI_DA_GIAY)]);
  if (g.changes !== 1) return loi(409, 'DANG_GOI_XE', 'Chuyến đang được gọi hoặc đã có xe — xem trạng thái trên thẻ');
  // Thẻ còn mã chuyến cũ (Tìm lại, hoặc Gọi lại thẻ treo — có thể chết giữa chừng): không bao giờ để hai chuyến cùng chạy.
  // Chỉ "Tìm lại" (tim_xe) gửi lệnh huỷ; lệnh huỷ đó thành công → phí huỷ (ghiPhiHuyLenh). Còn lại ĐỌC chuyến cũ: còn chạy / đã xong → NHẬN LẠI
  // (thẻ theo chuyến cũ, không gọi chuyến mới); đã huỷ theo lệnh quán → phí huỷ (một lần mỗi mã chuyến); "Tìm lại" mà chuyến vừa bị huỷ bởi việc
  // khác (quản lý Huỷ chuyến, tài xế, lệnh huỷ mất mạng) → KHÔNG gọi chuyến mới, thẻ theo tin huỷ; Gọi lại thẻ treo mà chuyến đã huỷ → gọi chuyến mới.
  if (['tim_xe', 'dang_goi'].includes(c.trang_thai) && c.ma_ahamove) {
    let daHuy = false;
    if (c.trang_thai === 'tim_xe') {
      try { await aha.huyChuyen(c.ma_ahamove, 'Quán tìm lại xe'); daHuy = true; } catch { /* không huỷ được: đọc chuyến cũ bên dưới */ }
    }
    const cu = await aha.docChuyen(c.ma_ahamove).catch(() => undefined);
    if (daHuy) await ghiPhiHuyLenh(c.id, c.ma_ahamove, cu);
    else if (cu === undefined) {   // không đọc được chuyến cũ: trả thẻ về như cũ, GIỮ goi_luc + loi_mang cũ (nút Tìm lại / Gọi lại còn, bấm lại được ngay)
      await run("UPDATE pos_giao_chuyen SET trang_thai = ?, goi_luc = ?, loi_mang = ?, loi = ? WHERE id = ? AND trang_thai = 'dang_goi' AND goi_luc = ?",
        [c.trang_thai, c.goi_luc, c.loi_mang, 'Không đọc được chuyến cũ ở Ahamove — bấm lại sau', c.id, now]);
      return loi(502, 'AHAMOVE_LOI', 'Không đọc được chuyến cũ ở Ahamove — thử lại');
    } else if (cu?.trang_thai === 'CANCELLED') {
      if (cu.nguoi_huy_la_quan) await ghiPhiHuy(c.id, cu);
      if (c.trang_thai === 'tim_xe') {
        const v = await run("UPDATE pos_giao_chuyen SET trang_thai = 'tim_xe', goi_luc = ? WHERE id = ? AND trang_thai = 'dang_goi' AND goi_luc = ?", [c.goi_luc, c.id, now]);
        if (v.changes === 1) {
          await capNhatTuAhamove(await docChuyenDon(c.order_id), cu);
          const sau = await docChuyenDon(c.order_id);   // tài xế huỷ lần đầu → máy vừa tự tìm lại một chuyến
          if (sau?.trang_thai === 'tim_xe' && sau.ma_ahamove !== c.ma_ahamove) return { ok: true, ma_ahamove: sau.ma_ahamove, tu_tim_lai: true };
        }
        return loi(409, 'CHUYEN_DA_HUY', 'Chuyến vừa bị huỷ ở Ahamove — xem lại thẻ rồi bấm Gọi lại');
      }
    } else if (cu) {
      return nhanLaiChuyenCu(c, cu, now);
    }
  }
  return taoChuyenMoi({ ...c, loai_xe: loaiXe || c.loai_xe }, o, c.trang_thai, now);
}

/** Chuyến cũ vẫn chạy ở Ahamove → thẻ theo nó: về 'tim_xe' (giữ quyền) rồi áp trạng thái đọc được (tài xế, đang giao, xong). */
async function nhanLaiChuyenCu(c, cu, khoa) {
  const n = await run(`UPDATE pos_giao_chuyen SET trang_thai = 'tim_xe', loi = NULL, loi_mang = 0, doc_luc = ? WHERE id = ? AND trang_thai = 'dang_goi'
    AND goi_luc = ? AND ma_ahamove = ?`, [getNow(), c.id, khoa, cu.ma]);
  if (n.changes !== 1) return loi(409, 'DANG_GOI_XE', 'Máy khác đã gọi lại chuyến này — xem trạng thái trên thẻ');
  await capNhatTuAhamove({ ...(await docChuyenDon(c.order_id)) }, cu);
  return { ok: true, ma_ahamove: cu.ma, nhan_lai: true };
}

/** Chuyến đang 'dang_goi' (đã giành lúc `khoa` = goi_luc): kiểm theo mã theo dõi (lần trước có thể đã tạo) → báo phí lại → tạo chuyến.
 *  Mọi câu ghi kèm `goi_luc = khoa`: máy về muộn (máy khác đã giành lại sau GOI_TREO_GIAY) thua — chuyến nó vừa tạo bị huỷ ngay. */
async function taoChuyenMoi(c, o, cu, khoa) {
  const ve = cu === 'dang_pha' || cu === 'dang_goi' ? 'dang_pha' : 'chuyen_huy';
  const giu = "id = ? AND trang_thai = 'dang_goi' AND goi_luc = ?";
  const thua = loi(409, 'DANG_GOI_XE', 'Máy khác đã gọi lại chuyến này — xem trạng thái trên thẻ');
  try {
    let tn = c.ma_theo_doi;
    if (tn) {
      const co = await aha.traTheoMa(tn);
      if (co && co.ma !== c.ma_ahamove && co.trang_thai !== 'CANCELLED') {   // lần trước đã tạo: còn chạy / đã giao xong → nhận lại, không gọi mới
        const n = await run(`UPDATE pos_giao_chuyen SET ma_ahamove = ?, trang_thai = 'tim_xe', phi_that = COALESCE(?, phi_that), chenh = COALESCE(?, phi_that) - phi_khach,
          loi = NULL, loi_mang = 0, doc_luc = ? WHERE ${giu}`, [co.ma, co.phi, co.phi, getNow(), c.id, khoa]);
        if (n.changes !== 1) return thua;
        await capNhatTuAhamove(await docChuyenDon(c.order_id), co);   // áp trạng thái đọc được (tài xế, đang giao, xong)
        return { ok: true, ma_ahamove: co.ma, nhan_lai: true };
      }
      if (co) tn = null;
    }
    if (!tn) {
      const lan = Number(c.lan_tim) + 1;
      tn = o.code + (lan > 1 ? '-' + lan : '');
      if ((await run(`UPDATE pos_giao_chuyen SET lan_tim = ?, ma_theo_doi = ? WHERE ${giu}`, [lan, tn, c.id, khoa])).changes !== 1) return thua;
    }
    const cd = await docCaiDat();
    const lay = { ...cd.diem_lay, sdt: cd.sdt_quan, ten: (await queryOne("SELECT value FROM pos_settings WHERE key = 'store_name'"))?.value || 'Quán' };
    const giao = { ...diemGiao(c), ma_theo_doi: tn };
    // GIAO-MA-1 B4: gửi mã của đơn (nếu còn và chưa hỏng). Ahamove từ chối khi gọi xe → gọi lại KHÔNG mã (khách đã trả theo giá có mã — không trả thêm, quán bù),
    // đánh dấu mã hỏng. Chỉ TỪ CHỐI mới thử lại không mã; mất mạng giữ nguyên đường cũ (không biết đã tạo chưa — lần "Gọi lại" kiểm theo mã theo dõi).
    const maKm = c.ma_aha_id && !c.ma_hong ? (await queryOne('SELECT ma FROM pos_ma_ahamove WHERE id = ? AND hong = 0', [c.ma_aha_id]))?.ma ?? null : null;
    const goiAha = async (km) => ({ bp: await aha.baoPhi({ lay, giao, loaiXe: c.loai_xe, maKm: km }), t: await aha.taoChuyen({ lay, giao, loaiXe: c.loai_xe, maKm: km }) });
    let kq, boMa = !!c.ma_aha_id && !c.ma_hong && !maKm;   // mã của đơn đã bị đánh hỏng (đơn khác) trước lúc gọi xe → gọi không mã, ghi ma_hong, quán bù
    try { kq = await goiAha(maKm); } catch (e) {
      if (!maKm || e.code !== 'AHAMOVE_TU_CHOI') throw e;
      kq = await goiAha(null);
      boMa = true;
    }
    const { bp, t } = kq;
    const phi = t.phi ?? (bp.phi > 0 ? bp.phi : null);   // GIAO-3 C: không biết phí → để trống, không ghi 0 ("quán dư" giả)
    const n = await run(`UPDATE pos_giao_chuyen SET ma_ahamove = ?, trang_thai = 'tim_xe', phi_that = ?, chenh = ? - phi_khach, loi = NULL, loi_mang = 0, doc_luc = ?,
      ma_hong = MAX(ma_hong, ?), tai_xe_ten = NULL, tai_xe_sdt = NULL, tai_xe_bien_so = NULL WHERE ${giu}`, [t.ma, phi, phi, getNow(), boMa ? 1 : 0, c.id, khoa]);
    if (boMa && n.changes === 1) await run('UPDATE pos_ma_ahamove SET hong = 1 WHERE id = ?', [c.ma_aha_id]);
    if (n.changes !== 1) {   // thua giành: chuyến vừa tạo không ai giữ → huỷ ngay (trừ khi máy thắng đã nhận chính chuyến này qua mã theo dõi);
      if ((await docChuyenDon(c.order_id))?.ma_ahamove !== t.ma) {   // lệnh huỷ của quán thành công → phí huỷ (Q9)
        const huy = await aha.huyChuyen(t.ma, 'Trùng chuyến — quán đã gọi chuyến khác').then(() => true, (e) => console.error('GIAO-1: không huỷ được chuyến trùng', t.ma, e.code));
        if (huy) await ghiPhiHuyLenh(c.id, t.ma, await aha.docChuyen(t.ma).catch(() => undefined));
      }
      return thua;
    }
    return { ok: true, ma_ahamove: t.ma };
  } catch (e) {
    if (e.code === 'AHAMOVE_MAT_MANG') {
      await run(`UPDATE pos_giao_chuyen SET loi_mang = 1, loi = ? WHERE ${giu}`,
        ['Mất kết nối Ahamove — chưa rõ đã gọi xe chưa. Bấm "Gọi lại" để máy kiểm rồi mới gọi', c.id, khoa]);
      return loi(504, 'AHAMOVE_MAT_MANG', 'Mất kết nối Ahamove — chưa rõ đã gọi xe chưa. Bấm "Gọi lại" để kiểm');
    }
    await run(`UPDATE pos_giao_chuyen SET trang_thai = ?, loi = ? WHERE ${giu}`,
      [ve, e.code === 'AHAMOVE_CHUA_CAI' ? 'Chưa cài Ahamove' : chuAhamove(e.code, CHU_AHAMOVE.TU_CHOI_GOI_XE), c.id, khoa]);
    return loiAhamove(e, CHU_AHAMOVE.TU_CHOI_GOI_XE);
  }
}

/** J bước "Đợi tài xế": quản lý / chủ quán + lý do → huỷ chuyến ở Ahamove (phí huỷ quán chịu) → chuyen_huy; quầy huỷ đơn tiếp. */
async function huyChuyenGiao(orderId, lyDo, user) {
  if (!laQuanLy(user)) return loi(403, 'PERMISSION_DENIED', 'Huỷ chuyến cần quản lý hoặc chủ quán');
  if (!lyDoHopLe(lyDo)) return loi(400, 'LY_DO_BAT_BUOC', 'Nhập lý do huỷ (ít nhất 3 ký tự)');
  const c = await docChuyenDon(orderId);
  if (c && DA_LAY_HANG.includes(c.trang_thai)) return loi(409, 'DANG_GIAO_KHONG_HUY', 'Tài xế đã lấy hàng — không huỷ được, dùng "Xử lý sự cố"');
  if (!c || !['tim_xe', 'doi_tai_xe'].includes(c.trang_thai) || !c.ma_ahamove) return loi(409, 'KHONG_CO_CHUYEN', 'Đơn không có chuyến Ahamove đang chạy');
  try { await aha.huyChuyen(c.ma_ahamove, lyDo.trim()); } catch (e) {
    return e.code === 'AHAMOVE_TU_CHOI' ? loi(409, 'AHAMOVE_KHONG_HUY', 'Ahamove không cho huỷ — có thể tài xế đã lấy hàng') : loiAhamove(e);
  }
  // Lệnh huỷ đã thành công: phí huỷ ghi NGAY, tách khỏi câu đổi trạng thái (thẻ vừa đổi vẫn không mất phí; không đọc được → chờ đọc lại).
  await ghiPhiHuyLenh(c.id, c.ma_ahamove, await aha.docChuyen(c.ma_ahamove).catch(() => undefined));
  const n = await run(`UPDATE pos_giao_chuyen SET trang_thai = 'chuyen_huy', loi = ? WHERE id = ? AND ma_ahamove = ? AND trang_thai IN ('tim_xe', 'doi_tai_xe')`,
    ['Quán đã huỷ chuyến: ' + lyDo.trim().slice(0, 200), c.id, c.ma_ahamove]);
  if (n.changes === 1) return { ok: true };
  // Thẻ vừa đổi: tin huỷ / máy khác đã đưa thẻ về chuyen_huy theo chính chuyến này → huỷ xong; đổi khác → báo quầy xem lại thẻ.
  const sau = await docChuyenDon(orderId);
  return sau?.trang_thai === 'chuyen_huy' && sau.ma_ahamove === c.ma_ahamove ? { ok: true }
    : loi(409, 'TRANG_THAI_DA_DOI', 'Chuyến cũ đã huỷ nhưng thẻ vừa đổi trạng thái — xem lại thẻ trước khi huỷ đơn');
}

// ─── Ahamove báo về (H) / đọc lại dự phòng ───
const trangThaiQuan = (d) => ({ IDLE: 'tim_xe', ASSIGNING: 'tim_xe', ACCEPTED: 'doi_tai_xe', CONFIRMING: 'doi_tai_xe', PAYING: 'doi_tai_xe', 'IN PROCESS': 'dang_giao',
  COMPLETED: d.diem_giao === 'FAILED' ? 'giao_loi' : 'xong' })[d.trang_thai] || null;

/** Áp trạng thái ĐỌC LẠI từ Ahamove lên chuyến. Một chiều (tin trễ / lùi bị bỏ), trừ ACCEPTED → ASSIGNING (Ahamove tìm tài xế khác). */
async function capNhatTuAhamove(c, d) {
  if (!d) return 'bỏ qua: Ahamove không có chuyến';
  if (d.ma !== c.ma_ahamove) return `bỏ qua: mã đọc về ${d.ma} lệch`;
  if (c.trang_thai === 'giao_loi') return capNhatTraHang(c, d);
  if (!['tim_xe', 'doi_tai_xe', 'dang_giao'].includes(c.trang_thai)) return `bỏ qua: thẻ ${c.trang_thai}`;
  const now = getNow();
  const doi = (g, tt) => (g.changes === 1 ? tt : `bỏ qua: thẻ vừa đổi (${c.trang_thai})`);   // trả điều đã làm — log [GIAO] in đúng giá trị này
  if (d.trang_thai === 'CANCELLED') {
    if (d.nguoi_huy_la_quan) await ghiPhiHuy(c.id, d);   // Q9: huỷ theo lệnh của quán (kể cả lệnh mất mạng, huỷ trên app Ahamove) — một lần mỗi mã
    if (c.trang_thai === 'dang_giao') {   // huỷ khi tài xế ĐÃ lấy hàng: hàng đang ngoài đường — KHÔNG tự gọi xe mới, báo quầy
      return doi(await run(`UPDATE pos_giao_chuyen SET trang_thai = 'giao_loi', loi = ? WHERE id = ? AND trang_thai = 'dang_giao' AND ma_ahamove = ?`,
        ['Ahamove huỷ chuyến khi tài xế đã lấy hàng — gọi tài xế / Ahamove' + (d.ly_do_huy ? ': ' + d.ly_do_huy : ''), c.id, c.ma_ahamove]), 'giao_loi');
    }
    if (!d.nguoi_huy_la_quan && !c.tu_tim_lai) {   // tài xế / Ahamove huỷ lần đầu (chưa lấy hàng) → tự tìm lại MỘT lần
      const g = await run(`UPDATE pos_giao_chuyen SET trang_thai = 'dang_goi', tu_tim_lai = 1, goi_luc = ? WHERE id = ? AND trang_thai = ?
        AND ma_ahamove = ? AND tu_tim_lai = 0`, [now, c.id, c.trang_thai, c.ma_ahamove]);
      if (g.changes !== 1) return doi(g);
      const o = await queryOne('SELECT code FROM pos_orders WHERE id = ?', [c.order_id]);
      const kq = await taoChuyenMoi({ ...c, tu_tim_lai: 1 }, o, 'chuyen_huy', now);
      if (kq.ok) await run('UPDATE pos_giao_chuyen SET loi = ? WHERE id = ? AND ma_ahamove = ?', ['Tài xế huỷ chuyến — máy đã tự tìm xe lại', c.id, kq.ma_ahamove]);
      return kq.ok ? `tự tìm lại ${kq.ma_ahamove}` : `tự tìm lại hỏng ${kq.loi?.body?.code || ''}`;
    }
    return doi(await run(`UPDATE pos_giao_chuyen SET trang_thai = 'chuyen_huy', loi = ? WHERE id = ? AND trang_thai = ? AND ma_ahamove = ?`,
      ['Tài xế / Ahamove huỷ chuyến — gọi lại hoặc huỷ đơn', c.id, c.trang_thai, c.ma_ahamove]), 'chuyen_huy');
  }
  const moi = trangThaiQuan(d);
  const tx = d.tai_xe;
  if (d.phi_tho.total_price !== c.phi_that) logPhi(c, d);
  // Một chiều, trừ: Ahamove tìm tài xế khác (doi_tai_xe → tim_xe) và đổi thẳng tài xế (doi_tai_xe → doi_tai_xe, SĐT tài xế khác).
  const doiTaiXe = moi === 'doi_tai_xe' && c.trang_thai === 'doi_tai_xe' && !!tx.sdt && tx.sdt !== c.tai_xe_sdt;
  if (!moi || !(HANG[moi] > HANG[c.trang_thai] || (c.trang_thai === 'doi_tai_xe' && moi === 'tim_xe') || doiTaiXe)) return `bỏ qua: giữ ${c.trang_thai}`;
  const veTim = moi === 'tim_xe' ? 1 : 0;   // Ahamove tìm tài xế khác: bỏ tài xế cũ khỏi thẻ
  return doi(await run(`UPDATE pos_giao_chuyen SET trang_thai = ?, tai_xe_ten = CASE WHEN ? THEN NULL ELSE COALESCE(?, tai_xe_ten) END,
    tai_xe_sdt = CASE WHEN ? THEN NULL ELSE COALESCE(?, tai_xe_sdt) END, tai_xe_bien_so = CASE WHEN ? THEN NULL WHEN ? THEN ? ELSE COALESCE(?, tai_xe_bien_so) END, co_xe_luc = CASE WHEN ? = 'doi_tai_xe' THEN COALESCE(co_xe_luc, ?) ELSE co_xe_luc END,
    lay_hang_luc = CASE WHEN ? = 'dang_giao' THEN ? ELSE lay_hang_luc END, xong_luc = CASE WHEN ? IN ('xong', 'giao_loi') THEN ? ELSE xong_luc END,
    phi_that = COALESCE(?, phi_that), chenh = COALESCE(?, phi_that) - phi_khach, doc_luc = ?, loi = CASE WHEN ? = 'giao_loi' THEN ? ELSE loi END,
    tra_hang = CASE WHEN ? = 'giao_loi' THEN ? ELSE tra_hang END, tra_hang_luc = CASE WHEN ? = 'giao_loi' AND ? = 'da_ve' THEN ? ELSE tra_hang_luc END
    WHERE id = ? AND trang_thai = ? AND ma_ahamove = ?`,
  [moi, veTim, tx.ten, veTim, tx.sdt, veTim, doiTaiXe ? 1 : 0, tx.bien_so, tx.bien_so, moi, now, moi, now, moi, now, d.phi, d.phi, now, moi, loiGiao(d),
    moi, d.tra_hang, moi, d.tra_hang, d.tra_luc || now, c.id, c.trang_thai, c.ma_ahamove]), moi);
}
/** GIAO-3 A: câu trên thẻ giao lỗi — kèm lý do Ahamove (fail_comment) nếu có. */
const loiGiao = (d) => 'Giao không thành công' + (d.ly_do ? ': ' + d.ly_do : '');
/** GIAO-3 B: thẻ giao_loi chỉ còn nhận tin trả hàng (IN_RETURN → RETURNED, một chiều: đã về quán thì thôi) và lý do Ahamove gửi muộn.
 *  KHÔNG đổi trạng thái thẻ, tiền, đơn, kho (chủ quán 02.11, Q6 06.11) — Đóng thẻ như cũ. */
async function capNhatTraHang(c, d) {
  const lyDo = d.trang_thai === 'COMPLETED' && d.diem_giao === 'FAILED' && d.ly_do ? loiGiao(d) : null;
  if (!d.tra_hang && !lyDo) return 'bỏ qua: giữ giao_loi';
  const g = await run(`UPDATE pos_giao_chuyen SET tra_hang = COALESCE(?, tra_hang), tra_hang_luc = CASE WHEN ? = 'da_ve' THEN ? ELSE tra_hang_luc END,
    loi = COALESCE(?, loi) WHERE id = ? AND trang_thai = 'giao_loi' AND ma_ahamove = ? AND COALESCE(tra_hang, '') <> 'da_ve'`,
  [d.tra_hang, d.tra_hang, d.tra_luc || getNow(), lyDo, c.id, c.ma_ahamove]);
  return g.changes === 1 ? `giao_loi · ${d.tra_hang || 'lý do'}` : 'bỏ qua: hàng đã về quán';
}

/** Nhật ký tin / đọc lại (GIAO-2 B3): mã chuyến + trạng thái Ahamove → điều capNhatTuAhamove ĐÃ làm — không SĐT / tên tài xế, không địa chỉ khách.
 *  Mã từ thân tin (chưa chắc của quán) cắt 40 ký tự. */
const logGiao = (nguon, ma, ttAha, kq, t0) => console.log(`[GIAO] ${nguon} ${String(ma).slice(0, 40)} ${ttAha} → ${kq} · ${Date.now() - t0}ms`);
/** GIAO-3 C3: phí đọc về khác phí trên thẻ — chỉ mã chuyến + SỐ (đã qua so()), không SĐT / tên / địa chỉ; chat thử đối chiếu trường phí thật. */
const logPhi = (c, d) => console.log(`[GIAO] phi ${String(c.ma_ahamove).slice(0, 40)} total_price=${d.phi_tho.total_price} total_fee=${d.phi_tho.total_fee}`
  + ` · thẻ ${c.phi_that} → ${d.phi ?? 'giữ'}`);
const logLoi = (nguon, ma, buoc, e) => console.error(`[GIAO] ${nguon} ${String(ma || '?').slice(0, 40)} lỗi ${e?.buoc || buoc}: ${e?.code || e?.name || 'LOI'}${e?.status ? ' HTTP ' + e.status : ''}`);
const buoc = (ten) => (e) => { throw Object.assign(e, { buoc: e.buoc || ten }); };

/** Tin báo về (chạy SAU khi cửa đã trả 200 — GIAO-2): chỉ lấy mã chuyến; trạng thái đọc lại bằng token của quán. Lặp (mã + trạng thái đọc lại +
 *  điểm giao + SĐT tài xế — Ahamove đổi tài xế thì ACCEPTED lần hai là tin MỚI) → không làm gì. Thẻ đang gọi xe: tin của chuyến CŨ (chuyến mới
 *  chưa có mã trên thẻ) — goiXe tự đọc chuyến cũ; không ghi sổ chống lặp; trạng thái sau khi gọi xe do đọc lại (danhSach) lo. */
async function nhanTinBao(ma) {
  const t0 = Date.now();
  const c = ma ? await queryOne('SELECT * FROM pos_giao_chuyen WHERE ma_ahamove = ?', [ma]).catch(buoc('đọc kho')) : null;
  if (!c) return logGiao('tin', ma || '-', '-', 'bỏ qua: không phải chuyến của quán', t0);   // hoặc chuyến cũ đã thay
  if (c.trang_thai === 'dang_goi') return logGiao('tin', ma, '-', 'bỏ qua: thẻ đang gọi xe', t0);
  const d = await aha.docChuyen(ma).catch((e) => { ghiKhoaSaiNen(e); return buoc('đọc Ahamove')(e); });
  if (!d) return logGiao('tin', ma, '-', 'bỏ qua: Ahamove không có chuyến', t0);
  const phu = `${d.diem_giao}|${d.tai_xe.sdt || ''}${d.tra_hang ? '|' + d.tra_hang : ''}`;   // GIAO-3 B2: tin trả hàng là tin MỚI; khoá cũ không đổi
  const moi = await run('INSERT OR IGNORE INTO pos_giao_tin (ma_ahamove, trang_thai, phu, luc) VALUES (?, ?, ?, ?)', [ma, d.trang_thai, phu, getNow()]).catch(buoc('ghi kho'));
  if (moi.changes !== 1) return logGiao('tin', ma, d.trang_thai, 'bỏ qua: tin lặp', t0);
  // Cập nhật thẻ hỏng (kho chập chờn) → gỡ dòng chống lặp vừa ghi: tin gửi lại / đọc lại vẫn áp được.
  const kq = await capNhatTuAhamove(c, d).catch(async (e) => {
    await run('DELETE FROM pos_giao_tin WHERE ma_ahamove = ? AND trang_thai = ? AND phu = ?', [ma, d.trang_thai, phu])
      .catch((e2) => logLoi('tin', ma, 'gỡ dòng chống lặp', e2));   // lỗi này không che lỗi gốc
    buoc('cập nhật thẻ')(e);
  });
  logGiao('tin', ma, d.trang_thai, kq, t0);
}
/** Cửa tin báo gọi SAU khi đã trả 200: xử lý trong cùng tiến trình, lỗi chỉ ghi log (không sập máy chủ). choTinBao — bài thử chờ phần nền xong. */
const tinDangXuLy = new Set();
/** Mã chuyến từ thân tin: chỉ chuỗi / số (thân dị dạng không làm ném lỗi), bỏ hậu tố `-n` của tin theo điểm, chỉ giữ chữ-số-gạch (log không bị chèn dòng). */
const maTin = (b) => {
  const x = b?._id ?? b?.order_id;
  return typeof x === 'string' || typeof x === 'number' ? String(x).replace(/-\d+$/, '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 40) : '';
};
function nhanTinBaoNen(b) {
  const ma = maTin(b);   // tính MỘT lần — hàm bắt lỗi chỉ dùng giá trị đã tính an toàn
  const p = nhanTinBao(ma).catch((e) => logLoi('tin', ma, 'xử lý tin', e)).finally(() => tinDangXuLy.delete(p));
  tinDangXuLy.add(p);
}
const choTinBao = () => Promise.all([...tinDangXuLy]);

// ─── Màn Giao hàng (E, F, I) ───
/** Giờ gợi ý gọi tài xế = giờ nhận + (món của nó + món các đơn đang pha trước nó) × phút/món − phút tìm xe; không sớm hơn giờ nhận. */
/** TOPPING-1: số món (ly) của một đơn để tính giờ gọi tài xế — dòng topping (dong_cha_id) không phải một ly. */
const soMonDon = (dong) => (dong || []).filter((x) => x.dong_cha_id == null).reduce((s, x) => s + Number(x.quantity || 0), 0);

function gioGoiTaiXe(nhanLuc, soMon, cd) {
  return lechGiay(nhanLuc, Math.max(0, soMon * cd.phut_moi_mon - cd.phut_tim_xe) * 60);
}
const TEN_TRA = { cash: 'Tiền mặt', transfer: 'Chuyển khoản', balance: 'Tài khoản' };

/** `docLaiNgay` = nút "Tải lại" (GIAO-2 B4): đọc chuyến chưa đọc trong DOC_LAI_TAY_GIAY; hẹn 15 s của màn: chuyến quá DOC_LAI_GIAY. */
async function danhSach(docLaiNgay = false) {
  const cd = await docCaiDat(), now = getNow();
  const moc = lechGiay(now, -(docLaiNgay ? DOC_LAI_TAY_GIAY : DOC_LAI_GIAY));
  const doc = () => query(`SELECT c.*, o.code, o.total, o.payment_method, o.payment_status,
      (SELECT b.khach_id FROM pos_giao_bao_phi b WHERE b.ma = c.ma_bao_phi) AS khach_app FROM pos_giao_chuyen c JOIN pos_orders o ON o.id = c.order_id
    WHERE c.trang_thai NOT IN ('xong', 'huy', 'da_dong') ORDER BY COALESCE(c.nhan_luc, c.tao_luc), c.id`);
  let ds = await doc();
  // GIAO-3 B3: cả thẻ giao_loi chưa "đã về quán" (tin RETURNED có thể lỡ) — xếp SAU thẻ đang chạy trong trần mỗi lần; đã về quán / đã đóng thì thôi.
  // Chỉ thẻ giao THẤT BẠI (có xong_luc — COMPLETED + FAILED); giao_loi do Ahamove HUỶ khi đang giao không có xong_luc, không bao giờ RETURNED.
  const can = [...ds.filter((x) => ['tim_xe', 'doi_tai_xe', 'dang_giao'].includes(x.trang_thai)), ...ds.filter((x) => x.trang_thai === 'giao_loi' && x.xong_luc && x.tra_hang !== 'da_ve')]
    .filter((x) => !x.doc_luc || x.doc_luc < moc).slice(0, docLaiNgay ? DOC_LAI_TAY_TOI_DA : DOC_LAI_TOI_DA);
  // Đọc SONG SONG, cả phí huỷ (một hạn HAN_DOC_LAI_MS, không cộng dồn theo số chuyến); câu giành doc_luc: hai máy / bấm dồn không đọc trùng.
  // Mỗi nhánh tự bắt lỗi của mình và ghi log đúng bước (Promise.all chỉ báo lỗi đầu) — hỏng thì giữ trạng thái cũ, lần sau đọc lại.
  const phiHuy = docLaiPhiHuy();
  const daDoc = await Promise.all(can.map(async (c) => {
    const g = await run('UPDATE pos_giao_chuyen SET doc_luc = ? WHERE id = ? AND (doc_luc IS NULL OR doc_luc < ?)', [now, c.id, moc])
      .catch((e) => logLoi('doc_lai', c.ma_ahamove, 'ghi kho', e));
    if (g?.changes !== 1) return false;
    const t0 = Date.now();
    const d = await aha.docChuyen(c.ma_ahamove, HAN_DOC_LAI_MS).catch((e) => {
      logLoi('doc_lai', c.ma_ahamove, 'đọc Ahamove', e);
      ghiKhoaSaiNen(e);
      return false;
    });
    if (d !== false) await capNhatTuAhamove(c, d).then((kq) => logGiao('doc_lai', c.ma_ahamove, d ? d.trang_thai : '-', kq, t0),
      (e) => logLoi('doc_lai', c.ma_ahamove, 'cập nhật thẻ', e));
    return true;
  }));
  if (daDoc.some(Boolean)) ds = await doc();
  await phiHuy;
  const mon = ds.length ? await query(`SELECT id, order_id, product_name, quantity, notes, dong_cha_id, combo_so FROM pos_order_items WHERE order_id IN (${ds.map(() => '?').join(',')}) ORDER BY id`,
    ds.map((c) => c.order_id)) : [];
  const combo = await docComboNhieu({ query }, ds.map((c) => c.order_id));   // COMBO-1c: thẻ giao ghi mỗi combo một dòng
  let monTruoc = 0;
  return ds.map((c) => {
    const dongDon = mon.filter((x) => x.order_id === c.order_id);
    const m = gomDongCombo(dongDon, combo.get(Number(c.order_id))).map((x) => ({ ten: x.dong_cha_id != null ? `+ ${x.product_name}` : x.product_name, sl: Number(x.quantity), ghi_chu: x.notes || '' }));
    const soMon = soMonDon(dongDon);   // số LY phải pha (giờ gọi tài xế) — đếm món thật bên trong combo
    let goiLuc = null;
    if (c.trang_thai === 'dang_pha' && c.nhan_luc) { monTruoc += soMon; goiLuc = gioGoiTaiXe(c.nhan_luc, monTruoc, cd); }
    return {
      id: c.id, order_id: c.order_id, code: c.code, trang_thai: c.trang_thai, cot: COT[c.trang_thai] || 'dang_pha', ten: c.ten_nhan, sdt: c.sdt_nhan,
      dia_chi: c.dia_chi, giao_ve: c.giao_ve || null, ghi_chu: c.ghi_chu || '', km: c.km, loai_xe: c.loai_xe, so_mon: soMon, mon: m, tong: c.total, thanh_toan: TEN_TRA[c.payment_method] || c.payment_method,
      phi_khach: c.phi_khach, phi_that: c.phi_that, chenh: c.phi_that == null ? c.chenh : chenhRieng(c), phi_huy: c.phi_huy, loi: c.loi,
      giam_aha: Number(c.giam_aha) || 0, che_do_aha: c.che_do_aha || null, ma_hong: !!c.ma_hong,   // GIAO-MA-1: thẻ hiện "mã −X" / "quán giữ −X" / "mã hỏng — quán bù" 
      tai_xe: { ten: c.tai_xe_ten, sdt: c.tai_xe_sdt, bien_so: c.tai_xe_bien_so }, nhan_luc: c.nhan_luc, goi_luc: c.goi_luc, goi_luc_goi_y: goiLuc,
      toi_gio: !!goiLuc && goiLuc <= now,
      nhac: c.trang_thai === 'dang_pha' && !!c.nhan_luc && lechGiay(c.nhan_luc, cd.phut_nhac * 60) <= now,
      tim_lau: c.trang_thai === 'tim_xe' && !!c.goi_luc && c.goi_luc < lechGiay(now, -TIM_XE_TOI_DA_GIAY),
      treo: c.trang_thai === 'dang_goi' && (!!c.loi_mang || (!!c.goi_luc && c.goi_luc < lechGiay(now, -GOI_TREO_GIAY))),   // quầy được bấm "Gọi lại"
      in_tem_luc: c.in_tem_luc, lan_in_tem: c.lan_in_tem, tra_hang: c.tra_hang || null, tra_hang_luc: c.tra_hang_luc || null,
      app: c.khach_app != null,   // KH-MUA-2: nhãn "App" trên thẻ
    };
  });
}
/** "Nhận đơn" (màn Giao hàng) = "Đang làm" (màn Đơn App) — MỘT việc (chủ quán Q1 Cách 1, 29.11): thẻ Mới → Đang pha VÀ đơn App '' → dang_lam
 *  trong MỘT giao dịch; câu giành là câu đổi thẻ (kiểm changes) — hai máy bấm ở hai màn cùng lúc: một máy thắng. donApp.doiTienTrinh gọi hàm này. */
async function nhanDon(orderId, nguoi = null) {
  const now = getNow(), tx = await beginTransaction();
  try {
    const g = await tx.run("UPDATE pos_giao_chuyen SET trang_thai = 'dang_pha', nhan_luc = ? WHERE order_id = ? AND trang_thai = 'moi'", [now, orderId]);
    if (g.changes !== 1) {
      await tx.rollback();
      return loi(409, 'KHONG_O_COT_MOI', 'Đơn đã được nhận hoặc không còn ở cột Mới');
    }
    await tx.run(`UPDATE pos_don_app SET tien_trinh_quay = 'dang_lam', nguoi_lam = ?, luc_lam = ? WHERE tien_trinh_quay = ''
      AND phien_id IN (SELECT id FROM pos_phien_thanh_toan WHERE order_id = ? AND trang_thai = 'da_thu')`, [nguoi, now, orderId]);
    await tx.commit();
    return { ok: true };
  } catch (e) { await tx.rollback(); throw e; }
}
/** Thẻ giao lỗi (Ahamove báo giao không thành / huỷ khi đã lấy hàng): quản lý / chủ quán đóng thẻ có lý do — CHỈ rời màn, không đụng tiền / đơn
 *  (chủ quán Q6 06.11; hoàn tiền đơn tiền mặt / CK chờ HUY-1). Thẻ da_dong vẫn chặn Huỷ đơn như giao_loi (kiemHuyDonGiao — Q8 07.11).
 *  Phí chuyến vẫn ở Đối soát (tính theo dấu giờ đã chạy). */
async function dongThe(orderId, lyDo, user) {
  if (!laQuanLy(user)) return loi(403, 'PERMISSION_DENIED', 'Đóng thẻ cần quản lý hoặc chủ quán');
  if (!lyDoHopLe(lyDo)) return loi(400, 'LY_DO_BAT_BUOC', 'Nhập lý do đóng thẻ (ít nhất 3 ký tự)');
  const g = await run("UPDATE pos_giao_chuyen SET trang_thai = 'da_dong', huy_luc = ?, loi = ? WHERE order_id = ? AND trang_thai = 'giao_loi'",
    [getNow(), 'Đã đóng thẻ: ' + lyDo.trim().slice(0, 200), orderId]);
  return g.changes === 1 ? { ok: true } : loi(409, 'KHONG_PHAI_GIAO_LOI', 'Chỉ đóng được thẻ giao lỗi');
}
/** Tem túi giao: lần đầu chỉ MỘT máy giành được (hai máy cùng mở màn); in lại thì đếm lần. */
async function inTem(orderId, lai) {
  const g = lai ? await run('UPDATE pos_giao_chuyen SET lan_in_tem = lan_in_tem + 1, in_tem_luc = COALESCE(in_tem_luc, ?) WHERE order_id = ?', [getNow(), orderId])
    : await run('UPDATE pos_giao_chuyen SET in_tem_luc = ?, lan_in_tem = 1 WHERE order_id = ? AND in_tem_luc IS NULL', [getNow(), orderId]);
  const c = await docChuyenDon(orderId);
  return { duoc: g.changes === 1, lan: c?.lan_in_tem || 0 };
}

// ─── Hoá đơn + Đối soát (K) ───
async function giaoTrenHoaDon(orderId) {
  const c = await docChuyenDon(orderId);
  // giam_aha: phần phí khách được giảm nhờ mã Ahamove (chỉ chế độ "cho khách") — hoá đơn vẽ phí gốc, dòng "Mã Ahamove −X", rồi giảm voucher ship.
  return c ? { dia_chi: c.dia_chi, nguoi_nhan: c.ten_nhan, sdt: c.sdt_nhan, ghi_chu: c.ghi_chu || '', giam_aha: c.che_do_aha === 'cho_khach' ? Number(c.giam_aha) || 0 : 0,
    giao_ve: c.giao_ve || null } : null;   // SO-DIA-CHI-1: bill "Giao về: <tên>"
}
/** GIAO-MA-1: phần "quán được Ahamove giảm" của chuyến CHẾ ĐỘ QUÁN GIỮ = min(mức giảm, phí gốc − phí thật): khách đã trả đủ phí gốc, Ahamove tính ít hơn → quán hưởng
 *  = phí gốc − phí thật, chỉ tới mức mã đã báo (thừa hơn nữa là "quán dư" thường). Chế độ khác = 0. */
const duocGiam = (c) => (c.che_do_aha === 'quan_giu' && Number(c.giam_aha) > 0 && c.phi_that != null
  ? Math.max(0, Math.min(Number(c.giam_aha), Number(c.phi_goc) - Number(c.phi_that))) : 0);
/** Chênh lệch THƯỜNG của chuyến (dương = quán bù): đã trừ phần quán được mã giảm — Đối soát và thẻ Giao hàng cùng dùng. */
const chenhRieng = (c) => Number(c.chenh || 0) + duocGiam(c);
/** Quán bù VÌ MÃ (B4): khách đã trả theo giá có mã (phí gốc − giảm); Ahamove tính hơn thế (mã bị từ chối lúc gọi xe, hoặc lệch số) → phần hơn quán chịu. */
const quanBuMa = (c) => (c.che_do_aha === 'cho_khach' && Number(c.giam_aha) > 0 && c.phi_that != null
  ? Math.max(0, Number(c.phi_that) - (Number(c.phi_goc) - Number(c.giam_aha))) : 0);
async function doiSoatGiao(q, tu, den) {
  const ds = await q(`SELECT c.*, o.code, o.status, o.shipping_fee, o.cancelled_reason, o.huy_ly_do_ma FROM pos_giao_chuyen c JOIN pos_orders o ON o.id = c.order_id
    WHERE DATE(o.created_at) BETWEEN ? AND ?`, [tu, den]);
  const tong = (f) => ds.reduce((s, x) => s + f(x), 0);
  const thu = ds.filter(laDonThu);   // DON-THU-2: phí Ahamove đã chạy + phí huỷ của đơn thử — tiền thật đã chi, VẪN nằm trong phi_that / phi_huy
  const choPhi = await q(CHO_PHI_HUY, []);
  return {
    so_don: ds.length,
    phi_khach: tong((x) => (x.status === 'completed' ? Number(x.shipping_fee || 0) : 0)),
    phi_that: tong((x) => (daChay(x) ? Number(x.phi_that || 0) : 0)),
    quan_bu: tong((x) => (daChay(x) ? Math.max(0, chenhRieng(x)) : 0)),
    quan_du: tong((x) => (daChay(x) ? Math.max(0, -chenhRieng(x)) : 0)),
    ma_aha: {   // GIAO-MA-1: số đơn có mã · phí khách được giảm · quán được Ahamove giảm (quán giữ) · quán bù vì mã (nằm TRONG quan_bu) · nguồn số giảm
      so_don: ds.filter((x) => Number(x.giam_aha) > 0).length,
      giam_khach: tong((x) => (x.status === 'completed' && x.che_do_aha === 'cho_khach' ? Number(x.giam_aha || 0) : 0)),
      quan_duoc_giam: tong((x) => (daChay(x) ? duocGiam(x) : 0)),
      quan_bu_ma: tong((x) => (daChay(x) ? quanBuMa(x) : 0)),
      theo_ahamove: ds.filter((x) => x.nguon_giam === 'ahamove').length, theo_khai: ds.filter((x) => x.nguon_giam === 'khai').length,
    },
    phi_huy: tong((x) => Number(x.phi_huy || 0)),
    phi_huy_chua_ro: choPhi.filter((t) => ds.some((x) => x.id === Number(t.phu))).length,   // lệnh huỷ thành công mà chưa đọc được phí
    don_thu: { so_don: thu.length, phi: thu.reduce((s, x) => s + (daChay(x) ? Number(x.phi_that || 0) : 0) + Number(x.phi_huy || 0), 0) },
    don_huy: ds.filter((x) => !laDonThu(x) && (x.trang_thai === 'huy' || x.status !== 'completed'))
      .map((x) => ({ code: x.code, ly_do: x.ly_do_huy || x.cancelled_reason || '', do_da_pha: x.do_da_pha, phi_huy: Number(x.phi_huy || 0) })),
  };
}

module.exports = {
  LOAI_XE, MAC_DINH, kiemCaiDat, docCaiDat, trongGio, goiY, datDiemLay, taoBaoPhi, docBaoPhiDon, ghiChuyenDon, cachHuyDon, docCaiDatHuy, CACH_HOAN_NGOAI_MAY, kiemHuyDonGiao, kiemHoanNgoaiMay, chotHuyGiao, xoaDonGiao,
  donGiaoDangChay, dongChuyenKhiHoan, laQuanLy, goiXe, dongThe, huyChuyenGiao, nhanTinBaoNen, choTinBao, gioGoiTaiXe, danhSach, nhanDon, inTem, giaoTrenHoaDon, doiSoatGiao,
  soMonDon, nguoiNhanHopLe, LOI_BAO_PHI, ghiLoiAhamove, docCanhBao,
  daChay,   // DOC-BAO-CAO-2: cửa đọc Chi Mai cộng phí thật cùng vị từ với doiSoatGiao
  docKhoMa, tomTatMa, danMa, nhieuLuotMa, maChoDon, giuMaChoPhien,   // GIAO-MA-1
};
