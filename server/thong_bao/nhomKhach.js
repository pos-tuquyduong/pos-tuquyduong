/**
 * THONG-BAO-KM-1 — nhóm khách = danh sách hàm đặt tên ở MỘT chỗ (luật cấu trúc 3). Thêm nhóm = thêm một phần tử NHOM; màn đọc danh sách từ máy chủ.
 * Mỗi nhóm → điều kiện SQL trên `pos_customers c` + tham số. Câu ĐẾM (ô Gửi cho, ô Người nhận) và câu LẬP danh sách gửi dùng CHUNG cauKhach (luật 3).
 * Luôn bỏ khách đã xoá tài khoản (phone `XOA-…`) — khách bị xoá hẳn dòng thì không còn trong pos_customers.
 */
const { hangNhieuKhach, isTierUsable } = require('../utils/membershipStatus');
const { SO_DU_DUNG } = require('../utils/docKhach');
const H = require('./hangSo');
const tinh = require('./tinh');

const soNguyen = (s, min, max) => (/^\d{1,4}$/.test(s || '') && Number(s) >= min && Number(s) <= max ? Number(s) : null);

const TRONG_DS = (ds) => ({ sql: 'c.phone IN (SELECT value FROM json_each(?))', ts: [JSON.stringify(ds)] });
/** KHACH-TQ-1: đơn được tính là một lần GHÉ (đơn thử là đơn huỷ) — bí danh bảng đơn truyền vào. Cùng điều kiện tab Khách (khach/duLieu.js). */
const DON_GHE = (a) => `${a}.status <> 'cancelled'`;

/** Ngày-tháng sinh rơi vào hôm nay … hôm nay + SINH_NHAT_TOI: [{ md: 'MM-DD', con }]. Sinh 29/02, năm không nhuận → mừng 28/02. */
function ngaySinhToi(luc, soNgay = H.SINH_NHAT_TOI) {
  const ra = [];
  for (let con = 0; con <= soNgay; con++) {
    const md = tinh.congNgay(luc, con).slice(5, 10);
    ra.push({ md, con });
    if (md === '02-28' && tinh.congNgay(luc, con + 1).slice(5, 10) !== '02-29') ra.push({ md: '02-29', con });
  }
  return ra;
}
const dkSinhNhat = (luc, soNgay) => {
  const ds = ngaySinhToi(luc, soNgay).map((x) => x.md);
  return { sql: `substr(c.ngay_sinh, 6, 5) IN (${ds.map(() => '?').join(', ')})`, ts: ds };
};

// chiXem: chỉ lọc danh sách, không gửi tin · canTien: cần quyền xem báo cáo (biết ai có tiền trong ví) · trongNgay: danh sách theo NGÀY gửi → không hẹn sang ngày khác
// (người đang thấy trên màn sẽ không phải người nhận) · mau: nhóm một khách, mã 'khach_<id>' (không dấu ':' — màn Thông báo mở lại tin bằng nguyên mã này).
const NHOM = [
  { ma: 'tat_ca', ten: 'Tất cả khách', khongSo: true, thamSo: async () => null, dieuKien: async () => ({ sql: '1 = 1', ts: [] }) },
  {
    ma: 'hang', ten: 'Theo hạng thẻ',
    thamSo: async (csdl) => ({ kieu: 'hang', lua_chon: (await csdl.query('SELECT id, name FROM pos_membership_tiers WHERE is_active = 1 ORDER BY sort_order, id'))
      .map((h) => ({ id: Number(h.id), ten: h.name })) }),
    // hạng HIỆN TẠI còn dùng được (cùng hàm danh sách khách của quầy)
    dieuKien: async (csdl, so, luc) => {
      const id = soNguyen(so, 1, 1e9);
      if (!id || !(await csdl.queryOne('SELECT 1 AS c FROM pos_membership_tiers WHERE id = ?', [id]))) return null;
      const ds = Object.entries(await hangNhieuKhach(csdl.query, () => luc)).filter(([, m]) => Number(m.tier_id) === id && isTierUsable(m.status)).map(([sdt]) => sdt);
      return TRONG_DS(ds);
    },
  },
  {
    ma: 'lau_chua_ghe', ten: 'Lâu chưa ghé',
    thamSo: async () => ({ kieu: 'so_ngay', ...H.LAU_CHUA_GHE }),
    // đã có ≥ 1 đơn không huỷ, đơn cuối cách ≥ n ngày ("mời quay lại" — khách chưa từng mua không tính)
    dieuKien: async (csdl, so, luc) => {
      const n = soNguyen(so, H.LAU_CHUA_GHE.min, H.LAU_CHUA_GHE.max);
      if (!n) return null;
      return { sql: `EXISTS (SELECT 1 FROM pos_orders o WHERE o.customer_phone = c.phone AND o.status <> 'cancelled')
        AND NOT EXISTS (SELECT 1 FROM pos_orders o WHERE o.customer_phone = c.phone AND o.status <> 'cancelled' AND o.created_at > ?)`, ts: [tinh.congNgay(luc, -n)] };
    },
  },
  // THONG-BAO-KM-2: tạo tài khoản trong KHACH_MOI_NGAY ngày (tính cả đúng mốc); created_at cũ dạng 'YYYY-MM-DD HH:MM:SS' → đổi về dạng getNow để so
  { ma: 'moi_30', ten: `Khách mới ${H.KHACH_MOI_NGAY} ngày`, khongSo: true, thamSo: async () => null,
    dieuKien: async (csdl, so, luc) => ({ sql: "REPLACE(c.created_at, ' ', 'T') >= ?", ts: [tinh.congNgay(luc, -H.KHACH_MOI_NGAY)] }) },
  // tháng sinh (ngay_sinh 'YYYY-MM-DD') = tháng của giờ gửi; chưa có ngày sinh → ngoài
  { ma: 'sinh_nhat_thang', ten: 'Sinh nhật trong tháng', khongSo: true, thamSo: async () => null,
    dieuKien: async (csdl, so, luc) => ({ sql: 'substr(c.ngay_sinh, 6, 2) = ?', ts: [luc.slice(5, 7)] }) },
  // KHACH-TQ-1 — các ô của tab Khách
  { ma: 'sinh_nhat_nay', ten: 'Sinh nhật hôm nay', khongSo: true, trongNgay: true, thamSo: async () => null, dieuKien: async (csdl, so, luc) => dkSinhNhat(luc, 0) },
  { ma: 'sinh_nhat_7', ten: `Sinh nhật ${H.SINH_NHAT_TOI} ngày tới`, khongSo: true, chiXem: true, dieuKien: async (csdl, so, luc) => dkSinhNhat(luc) },
  // hạng đang dùng sắp hết hạn (cùng nhãn của danh sách khách — membershipStatus.tinhHang)
  { ma: 'the_sap_het', ten: 'Thẻ sắp hết hạn', khongSo: true, thamSo: async () => null,
    dieuKien: async (csdl, so, luc) => TRONG_DS(Object.entries(await hangNhieuKhach(csdl.query, () => luc)).filter(([, m]) => m.status === 'expiring_soon').map(([sdt]) => sdt)) },
  { ma: 'khach_ruot', ten: 'Khách ruột', khongSo: true, thamSo: async () => null,
    dieuKien: async (csdl, so, luc) => ({ sql: `c.phone IN (SELECT o.customer_phone FROM pos_orders o WHERE ${DON_GHE('o')} AND substr(o.created_at, 1, 10) >= ?
      GROUP BY o.customer_phone HAVING COUNT(DISTINCT substr(o.created_at, 1, 10)) >= ?)`, ts: [tinh.congNgay(luc, 1 - H.KHACH_RUOT.trong).slice(0, 10), H.KHACH_RUOT.ngay_ghe] }) },
  { ma: 'co_tien_vi', ten: 'Khách còn tiền ví', khongSo: true, canTien: true, thamSo: async () => null,
    dieuKien: async (csdl, so, luc) => ({ sql: `c.phone IN (SELECT phone FROM pos_wallets WHERE ${SO_DU_DUNG} > 0)`, ts: [luc] }) },
  { mau: /^khach_(\d{1,12})$/, ten: 'Một khách', dieuKien: async (csdl, so) => ({ sql: 'c.id = ?', ts: [Number(so)] }) },
];
const nhomCua = (guiCho) => NHOM.find((x) => (x.mau ? x.mau.test(guiCho) : x.ma === String(guiCho).split(':')[0]));
/** Nhóm chỉ người được xem tiền mới lọc / đếm / gửi được. Chặn ở cửa (route) — nhịp gửi chạy không có người dùng. */
const canTien = (guiCho) => !!nhomCua(guiCho)?.canTien;
const guiDuoc = (guiCho) => !nhomCua(guiCho)?.chiXem;
const trongNgay = (guiCho) => !!nhomCua(guiCho)?.trongNgay;
const tenNhom = (guiCho) => nhomCua(guiCho)?.ten || guiCho;

/** Danh sách nhóm cho màn: [{ ma, ten, tham_so }]. xemTien = người gọi được xem báo cáo → có thêm nhóm "còn tiền ví". */
async function dsNhom(csdl, xemTien = false) {
  return Promise.all(NHOM.filter((n) => n.ma && !n.chiXem && (xemTien || !n.canTien)).map(async (n) => ({ ma: n.ma, ten: n.ten, tham_so: await n.thamSo(csdl) })));
}
/** 'tat_ca' | 'moi_30' | 'sinh_nhat_thang' (khongSo — không kèm số) | 'hang:<id>' | 'lau_chua_ghe:<n>' | 'khach_<id>' → { sql, ts } | null (nhóm sai). */
async function dieuKienNhom(csdl, guiCho, luc) {
  if (typeof guiCho !== 'string') return null;
  const [, so, thua] = guiCho.split(':');
  const n = nhomCua(guiCho);
  if (n?.mau) return n.dieuKien(csdl, n.mau.exec(guiCho)[1]);
  if (!n || thua !== undefined || ((so === undefined) !== !!n.khongSo)) return null;
  return n.dieuKien(csdl, so, luc);
}

/** Máy được ĐẨY tin ưu đãi (alias m): công tắc Ưu đãi bật + (Q9) App đã báo lại sau lần quán bật lại công tắc. MỘT vị từ cho đếm, lập danh sách, gửi, gửi thử. */
const mayUuDai = (batLai) => ({ sql: "m.uu_dai = 1 AND (? = '' OR m.luc_dung > ?)", ts: [batLai || '', batLai || ''] });

/** Câu chọn khách của nhóm: mỗi dòng { khach_id, co_may (có máy ưu đãi), da_day (tin đã / đang đẩy trong NGÀY VN của luc) }. */
function cauKhach(dk, cd, luc) {
  const m = mayUuDai(cd.bat_lai_luc);
  return {
    sql: `SELECT c.id AS khach_id,
        EXISTS (SELECT 1 FROM tb_thiet_bi m WHERE m.khach_id = c.id AND ${m.sql}) AS co_may,
        (SELECT COUNT(*) FROM tb_km_nhan n2 WHERE n2.khach_id = c.id AND n2.luc >= ? AND n2.luc < ? AND n2.trang_thai IN ('cho', 'dang', 'da')) AS da_day
      FROM pos_customers c WHERE c.phone NOT LIKE 'XOA-%' AND (${dk.sql})`,
    ts: [...m.ts, tinh.dauNgay(luc), tinh.congNgay(tinh.dauNgay(luc), 1), ...dk.ts],
  };
}
/** Số tin ưu đãi ĐÃ / ĐANG đẩy tới khách trong NGÀY VN của luc, trừ dòng boId — kiểm lại lúc ĐẨY (gui.js): gửi nốt sang ngày mới, hai tin đua.
 *  Chỉ đếm dòng đã giành ('dang', 'da' — luc = giờ đẩy; gui.js giành TRƯỚC rồi mới kiểm): tin sau thấy tin trước nên không đẩy quá trần.
 *  Rủi ro chiều ngược: hai tin cùng giành dòng của một khách rồi mới kiểm → mỗi tin thấy dòng của tin kia → cả hai dòng thành 'hop',
 *  khách không nhận đẩy tin nào trong hai tin đó (chỉ thiếu, không bao giờ thừa; tin vẫn nằm trong hộp tin). */
async function daDay(csdl, khachId, luc, boId) {
  const r = await csdl.queryOne("SELECT COUNT(*) AS n FROM tb_km_nhan WHERE khach_id = ? AND id <> ? AND luc >= ? AND luc < ? AND trang_thai IN ('dang', 'da')",
    [khachId, boId, tinh.dauNgay(luc), tinh.congNgay(tinh.dauNgay(luc), 1)]);
  return Number(r.n) || 0;
}
/** Trạng thái dòng nhận theo trần ngày: có máy + còn dưới trần → 'cho' (đẩy), còn lại → 'hop' (chỉ hộp tin). */
const TRANG_THAI_NHAN = "CASE WHEN co_may AND da_day < ? THEN 'cho' ELSE 'hop' END";

module.exports = { DON_GHE, ngaySinhToi, canTien, guiDuoc, trongNgay, tenNhom, dsNhom, dieuKienNhom, mayUuDai, cauKhach, daDay, TRANG_THAI_NHAN };
