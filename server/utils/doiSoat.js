/**
 * ĐỐI SOÁT (DOI-SOAT-1) — chạy các bất biến sổ sách của giả lập (cong_cu/gia_lap/bat_bien.js, MỘT bản — chủ quán chốt 18.10) trên
 * dữ liệu THẬT, chỉ ĐỌC. Màn hình chỉ BÁO, không bao giờ tự sửa số. Hàm ghi duy nhất của file này là `ghiMoi` (một dòng vào pos_doi_soat_ghi);
 * đánh dấu "Đã xử lý" / "Mở lại" dòng tiền về ghi ở utils/tienVeDaXuLy.js (DOISOAT-XULY-1) — file này chỉ đọc sổ đó.
 *
 * Ba nhóm dòng lệch: `do` (đỏ) · `can_xem` (vàng — bất biến so với trạng thái HIỆN TẠI nên có thể oan) · `cu` (vàng — dòng cũ hơn
 * ngày bản vá tương ứng có hiệu lực, `AP_DUNG_TU`), cộng nhóm `da_xu_ly` (xám — dòng CK chủ quán đã đánh dấu xử lý, xepDong). Kết quả XANH khi
 * `do` rỗng và két không chênh.
 * Bất biến trả chuỗi (không có ngày) nên ngày suy từ chữ mô tả bằng bảng KHOA riêng từng bất biến; dòng không suy được ngày thì
 * ĐỎ ở mọi kỳ (không bao giờ ẩn một lệch). Ngày = sự việc MỚI NHẤT của đối tượng (lệch mới trên đơn cũ không thành "LỆCH CŨ").
 * Đổi chữ mô tả trong bat_bien.js thì cập nhật KHOA — bài thử C4 canh từng bất biến.
 */
const { AsyncLocalStorage } = require('async_hooks');
const db = require('../database');
const { getToday, getNow, addDaysToDateString, chuoiSoHd } = require('./helpers');
const { LY_DO_HAI_CONG, LY_DO_TK_KHAC, congCuaKhoa, TEN_CONG } = require('./congQr');
const { doiSoatGiao } = require('./giaoHang');   // GIAO-1 (K)
const { sqlDonNap, sqlDonGift, sqlQuaHetHan } = require('./viKhach');   // NAP-1: đơn nạp — một vị từ · QUA-TANG-1: đơn gift (dải con)
const giftCard = require('./giftCard');   // QUA-TANG-1 (D1): đối soát gift card — MỘT hàm (soLieu)
const { sqlTinhDoanhThu, SQL_HOAN_TRA } = require('../hoan/tinh');   // HOAN-TIEN-2 Q13 cách B: đơn hoàn tiền ở ngày bán, hoàn trả theo ngày hoàn
const kenhDuLieu = require('../kenh/duLieu');   // KENH-1b: sổ "sàn đã chuyển" (đọc — một hàm với báo cáo kênh)
const kenhTinh = require('../kenh/tinh');
const { CACH_XU_LY, LOAI_BAO, SQL_MOI_NHAT } = require('./tienVeDaXuLy');   // DOISOAT-XULY-1: sổ "đã xử lý" dòng tiền về (chỉ đọc ở đây)
const ketHo = require('../ho/ket');   // DONVI-1b: két theo hộ (mỗi hộ một khay)
const hoDuLieu = require('../ho/duLieu');
const { hoDong, hoCuaDon, hoVi, kinhHo, hoDangXem } = require('../ho/loc');   // DONVI-1c: lọc theo hộ một chỗ
const { sqlKhongThu } = require('./danhDauThu');   // DON-THU-2: đơn thử coi như chưa từng bán — ra khỏi két, sổ CK, "huỷ — hoàn vào tài khoản"
// Nạp LƯỜI (lúc chạy đối soát, không phải lúc khởi động máy chủ): thiếu cong_cu/ thì chỉ màn Đối soát báo lỗi, máy chủ vẫn lên
// (lỗi downstream không cascade); và bản sao đột biến của thu_gia_lap.js chỉ chép server/ nên nạp lúc khởi động sẽ làm sập chúng.
const batBien = () => require('../../cong_cu/gia_lap/bat_bien.js').BAT_BIEN;

const TRAN_KET = 1000000000;       // số tiền két nhập tay tối đa (đồng)
const TRAN_DONG = 200;             // số dòng lệch trả về mỗi nhóm (đếm vẫn đủ ở so_luong)
const NHAC_KHO = 'Kiểm kê kho thật: đếm tồn ở xưởng rồi đối chiếu với số kho bên SX (số kho nằm ở SX, màn này không có).';

// I7 cần số liệu kho SX của giả lập (SX giả nhận bao nhiêu lần) — dữ liệu thật không có; đối chiếu SX ↔ POS đã có ở doi-chieu.js.
const BO_QUA = { I7: 'Cần số liệu nhận của kho SX — đối chiếu SX ↔ POS làm ở doi-chieu.js (đã có), không viết đường mới.' };
// Dùng ctx.thuc: bỏ vế so với "số quầy tự đếm" của giả lập (xem bat_bien.js).
const RUT_GON = new Set(['I9', 'I13', 'I14']);
// So với trạng thái HIỆN TẠI (danh mục quà, mã giảm, đơn hoàn) nên có thể đỏ oan → nhóm CẦN XEM (chủ quán chốt 18.10).
const CAN_XEM = new Set(['I12', 'I13', 'I14']);
// Ngày đầu tiên bản vá tương ứng chạy trọn = ngày gộp (TIEN_DO_POS.json) + 1. Dòng có ngày TRƯỚC mốc → "LỆCH CŨ". null = chưa có nguồn → không vàng.
// Ngày gộp lấy từ sổ việc; kho nông nên CHƯA đối chiếu với git log (chat soát kiểm lúc duyệt PR).
const AP_DUNG_TU = {
  I1: '2026-09-28',   // P20
  I2: '2026-10-14',   // P26c H5
  I3: null,
  I4: '2026-09-28',   // P21
  I5: '2026-09-28',   // P21
  I6: null,
  I8: '2026-10-03',   // luật điểm chốt 02.10 (kèm D2)
  I9: '2026-09-24',   // P19 (nhật ký đơn)
  I11: '2026-10-04',  // P26b
  I12: null,
  I13: '2026-10-14',  // P26c H7
  I14: '2026-10-15',  // GOI-1 / GOI-2
  I15: null,
  I16: null,
  I17: '2026-10-04',  // P26b
  I18: '2026-10-14',  // P26c
  I19: '2026-10-14',  // P26c
  I20: '2026-11-15',  // VOUCHER-3 — VOUCHER-2 gộp 15.11 (PR #95); đơn trước đó không có so_tien_giam / giam_ship đủ
  I21: null,          // LAM-TRON-1 — cột mới, đơn cũ NULL (không dòng ví lẻ) không lệch
  I23: null,          // CT-1b — đơn chương trình mới có từ bước 102 (trước đó không có dòng pos_don_ct / gia_ct nào)
  I22: null,          // KENH-1b — đơn sàn: kênh mặc định tắt, chưa đơn sàn nào trên quầy thật trước bất biến này → không có dữ liệu cũ
  D1: '2026-10-17',   // P20c
  DEN: null,          // luôn CẦN XEM (không đỏ) — không cần mốc
  CK: null,           // P3 — bảng mới, không có dòng cũ
  SO: null,           // CK-NOIDUNG-1 — sổ số hoá đơn mới, không có dòng cũ
  XNT: null,          // P3 — luôn CẦN XEM
  DC: null,           // TIEN-KHOA-2 — luôn CẦN XEM
};

const so = (x) => Number(x || 0);
const tien = (x) => so(x).toLocaleString('vi-VN') + 'đ';

function loiDS(status, code, error) {
  return Object.assign(new Error(error), { status, code });
}

// Mọi câu SQL của lượt chạy đi qua đây: không mở đầu SELECT / WITH, hoặc có từ khoá ghi ở bất kỳ đâu (SQLite chạy cả lệnh ghi
// mở đầu bằng WITH) → ném lỗi. Trước khi soi, thay chú thích, chuỗi '…' và tên trong "…" / `…` / […] bằng khoảng trắng: chữ trong dữ liệu
// không bị bắt oan, và dấu ' nằm trong một tên không nuốt được phần lệnh phía sau.
// DOISOAT-NHANH: mỗi lượt chayDoiSoat một ngữ cảnh { buoc, cau, het, tinHieu } — câu của lượt có hạn giờ, đếm theo lượt (hai lượt chồng nhau
// không cộng lẫn). Ngoài lượt (soSach của Báo cáo ngày / sổ sách) KHÔNG hạn giờ — như mọi câu đọc ngoài Đối soát (phiếu D2, Cấm).
const HAN = { CAU_DOI_SOAT_MS: 15000, LUOT_DOI_SOAT_MS: 50000 };   // một lần gửi câu · cả lượt (< HAN_DOI_SOAT_MS 60 s của màn DoiSoat.jsx)
const luotDS = new AsyncLocalStorage();
const TU_GHI = /\b(insert|update|delete|replace\s+into|create|drop|alter|attach|detach|pragma|vacuum|reindex)\b/i;
function kiemChiDoc(sql) {   // MỘT luật chỉ-đọc: Đối soát (chiDoc) + kiểm sổ trong giao dịch khôi phục (lechToanSo)
  const dau = String(sql).replace(/\/\*[\s\S]*?\*\/|--[^\n]*|'(?:[^']|'')*'|"(?:[^"]|"")*"|`[^`]*`|\[[^\]]*\]/g, ' ').trim();
  if (!/^(SELECT|WITH)\b/i.test(dau) || TU_GHI.test(dau)) throw new Error('Đối soát chỉ được ĐỌC: ' + dau.slice(0, 40));
}
function chiDoc(sql, args = []) {
  kiemChiDoc(sql);
  const l = luotDS.getStore();
  if (!l) return db.query(sql, args);
  const n = ++l.cau;
  return db.query(sql, args, { ms: HAN.CAU_DOI_SOAT_MS, het: l.het }).catch((err) => {
    throw err.code === 'KHO_QUA_HAN' ? quaHan(l.buoc, n) : err;
  });
}
function quaHan(buoc, n) {
  console.warn(`[DOISOAT] qua_han buoc ${buoc} cau ${n}`);   // chỉ tên bước + thứ tự câu trong lượt (không SQL, không tham số)
  return loiDS(503, 'DOI_SOAT_QUA_HAN', `Đối soát quá lâu ở bước ${buoc} — thử lại sau`);
}
// Một bước của lượt: người gọi đã bỏ đi → dừng (B3); xong → một dòng đo (A1, chỉ tên + số). Mốc cả lượt (B2) do từng câu tự canh (chiDoc → het).
async function buoc(l, ten, viec) {
  if (l.tinHieu && l.tinHieu.aborted) {
    console.warn(`[DOISOAT] bo_giua ${ten}`);
    throw loiDS(499, 'DOI_SOAT_BO_GIUA', 'Người gọi đã bỏ đi — dừng đối soát');
  }
  l.buoc = ten;
  const t = Date.now(), c = l.cau;
  const kq = await viec();
  console.log(`[DOISOAT] buoc ${ten} · ${Date.now() - t} ms · ${l.cau - c} câu`);
  return kq;
}

// ─── Kỳ ngày / tuần (thứ 2 → CN) / tháng, tính bằng lịch trên chuỗi ngày (không dính múi giờ máy) ───
const DANG_NGAY = /^(\d{4})-(\d{2})-(\d{2})$/;
function ngayHopLe(s) {
  const m = DANG_NGAY.exec(String(s));
  if (!m) return false;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return d.getUTCFullYear() === +m[1] && d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3];
}
const thuTrongTuan = (s) => new Date(Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10))).getUTCDay();   // 0 = CN

function tinhKy(kieu, ngay) {
  if (!['ngay', 'tuan', 'thang'].includes(kieu)) throw loiDS(400, 'DOI_SOAT_KIEU_SAI', 'Kiểu đối soát chỉ nhận ngay, tuan hoặc thang');
  const n = ngay || getToday();
  if (!ngayHopLe(n)) throw loiDS(400, 'DOI_SOAT_KY_SAI', 'Ngày không đúng dạng YYYY-MM-DD');
  if (kieu === 'ngay') return { kieu, tu: n, den: n };
  if (kieu === 'tuan') {
    const tu = addDaysToDateString(n, -((thuTrongTuan(n) + 6) % 7));
    return { kieu, tu, den: addDaysToDateString(tu, 6) };
  }
  const cuoi = new Date(Date.UTC(+n.slice(0, 4), +n.slice(5, 7), 0)).getUTCDate();
  return { kieu, tu: n.slice(0, 8) + '01', den: n.slice(0, 8) + String(cuoi).padStart(2, '0') };
}

// ─── Tiền theo sổ ───
// Một quy tắc cho tiền mặt và chuyển khoản (cach = 'cash' | 'transfer'); chủ quán chốt 18.10 (B): tiền thật vào két trong kỳ =
// bán + nạp ví + thu nợ theo NGÀY THU − trả ra. Thu nợ cộng thẳng vào cột tiền của đơn GỐC (orders.js pay-debt) nên bán phải trừ phần thu.
// NAP-1: tiền gói nạp bán ở quầy nằm ở CỘT TIỀN của đơn nạp (vào `ban`, đổi cách trả theo đơn) — nạp ví chỉ đếm dòng topup KHÔNG gắn đơn (nạp tay).
// DON-THU-2 (chủ quán Câu 1, 10.12): đơn thử coi như CHƯA TỪNG BÁN — `ban` và `thu_no` bỏ đơn thử (đánh dấu đơn của ngày cũ thì két ngày đó tính lại).
// LAM-TRON-1 + TIEN-THUA-2: tiền mặt THẬT của đơn = cash_amount + lam_tron + tien_thoi (cột cash_amount giữ số chưa tròn; tien_thoi = tiền trả lại khách
// để lại ở két; đơn cũ NULL = 0). Báo cáo › Hàng ngày (reports.js COT_CACH_TRA, cột cash) dùng CÙNG biểu thức.
// SUA-TIEN-1 P1: MỘT công thức dòng tiền cho két / sổ CK (tienTheoSo) và két "sẽ lệch" khi dọn dữ liệu thử (donThu.js) — trước đây donThu chép riêng
// nên đếm hai lần dòng nạp của gói nạp và vẫn tính đơn thử. Mỗi dòng: loai (ban / thu_no / nap_vi / tra_ra — tra_ra số dương), khoa ('d<id đơn>' hoặc
// 's<sđt>' cho nạp tay), ngay (ngày của dòng tiền), n. loc(cotNgay, cotDon, cotSdt) → { sql, args }: điều kiện chèn vào TỪNG câu con (Đối soát lọc
// theo ngày; dọn thử lọc theo đơn, riêng nạp tay theo SĐT) — không bọc bảng tạm nên Đối soát vẫn dùng chỉ mục ngày như cũ.
// DONVI-1b: `kemHo` → mỗi dòng thêm `ho` (hộ của ĐƠN; nạp tay: hộ của dòng ví; NULL = hộ 1) + `luc` (giờ của dòng tiền) cho két theo hộ (ho/ket.js). Không
// truyền → câu y nguyên.
function cauDongTienSo(cach, loc, { kemHo = false } = {}) {
  const cot = cach === 'cash' ? 'o.cash_amount + COALESCE(o.lam_tron, 0) + COALESCE(o.tien_thoi, 0)' : 'o.transfer_amount';   // TIEN-THUA-2: + tiền trả lại khách để lại ở két (chat ghép 25.12)
  const cachHoan = cach === 'cash' ? 'tien_mat' : 'chuyen_khoan';
  const jTien = `CASE WHEN json_valid(l.chi_tiet) THEN (CASE WHEN json_extract(l.chi_tiet, '$.cach') = ? THEN json_extract(l.chi_tiet, '$.so_tien') END) END`;
  const cau = (loai, khoa, ngay, n, tu, dk, cotDon, cotSdt, argsN = []) => {
    const l = loc(ngay, cotDon, cotSdt);
    const them = kemHo ? `, ${cotDon ? hoCuaDon(cotDon) : hoDong()} AS ho`
      + `, REPLACE(substr(${ngay.slice('DATE('.length, -1)}, 1, 19), ' ', 'T') AS luc` : '';
    return { sql: `SELECT '${loai}' AS loai, ${khoa} AS khoa, ${ngay} AS ngay, ${n} AS n${them} FROM ${tu} WHERE ${dk} AND ${l.sql}`, args: [...argsN, ...l.args] };
  };
  const phan = [
    cau('ban', `'d' || o.id`, 'DATE(o.created_at)', `${cot} - (SELECT COALESCE(SUM(${jTien}), 0) FROM pos_order_log l WHERE l.order_id = o.id AND l.loai = 'thu')`,
      'pos_orders o', sqlKhongThu('o'), 'o.id', null, [cach]),
    cau('thu_no', `'d' || l.order_id`, 'DATE(l.luc)', jTien, 'pos_order_log l',   // DON-THU-2: thu nợ của đơn thử không tính
      `l.loai = 'thu' AND NOT EXISTS (SELECT 1 FROM pos_orders o WHERE o.id = l.order_id AND NOT (${sqlKhongThu('o')}))`, 'l.order_id', null, [cach]),
    cau('nap_vi', `'s' || customer_phone`, 'DATE(created_at)', 'amount', 'pos_balance_transactions',
      `type = 'topup' AND order_id IS NULL AND COALESCE(payment_method, 'cash') = '${cach}'`, null, 'customer_phone'),
    // Đơn huỷ TRƯỚC HUY-1 (huy_ly_do_ma NULL): huỷ chỉ hoàn VÍ phần khách trả bằng ví; tiền mặt / CK của đơn thường không vào đâu → trả tận
    // tay. Đơn MUA GÓI hoàn phần tiền mặt / CK vào ví khách (dòng 'hoan_goi') nên két không ra. "Đơn mua gói" nhận theo DÒNG HÀNG gói
    // (product_id = −pkg.id), KHÔNG theo gói khách: huỷ đơn mua gói xoá luôn gói khách chưa giao lượt nào (orders.js, route huỷ).
    // HUY-1: đơn huỷ có mã lý do hoàn toàn bộ vào ví khách → két không ra; khách lẻ → khoản pos_hoan_tien_mat theo ngày ghi — HUY-LIEN-2: cột cach
    // ('tien_mat' ra két / 'chuyen_khoan' ra tài khoản quán — chủ quán "đã hoàn tiền ngoài máy") trừ đúng sổ của nó.
    // HOAN-TIEN-2: khoản hoàn có duyệt tiền mặt (ra két lúc DUYỆT — chủ quán Q7) / chuyển khoản (ra tài khoản quán) theo ngày duyệt; 'vao_vi' không ra đâu
    cau('tra_ra', `'d' || o.id`, 'DATE(o.cancelled_at)', cot, 'pos_orders o', `o.status = 'cancelled' AND o.huy_ly_do_ma IS NULL
      AND NOT EXISTS (SELECT 1 FROM pos_order_items oi WHERE oi.order_id = o.id AND oi.product_id < 0 AND oi.product_id > -1000000)`, 'o.id', null),
    cau('tra_ra', `'d' || order_id`, 'DATE(luc)', 'so_tien', 'pos_hoan_tien_mat', `cach = '${cachHoan}'`, 'order_id', null),
    cau('tra_ra', `'d' || order_id`, 'DATE(luc)', 'so_tien', 'pos_hoan_tien', `cach = '${cachHoan}'`, 'order_id', null),
  ];
  return { sql: phan.map((p) => p.sql).join('\n    UNION ALL '), args: phan.flatMap((p) => p.args) };
}

// DONVI-1c: `doc` = hàm đọc (mặc định cả quán; kính lọc hộ của ho/loc.js khi xem theo hộ) — công thức không đổi.
async function tienTheoSo(tu, den, cach, doc = chiDoc) {
  const { sql, args } = cauDongTienSo(cach, (cotNgay) => ({ sql: `${cotNgay} BETWEEN ? AND ?`, args: [tu, den] }));
  const theoLoai = Object.fromEntries((await doc(`SELECT loai, COALESCE(SUM(n), 0) AS n FROM (${sql}) GROUP BY loai`, args)).map((r) => [r.loai, so(r.n)]));
  const t = { ban: so(theoLoai.ban), thu_no: so(theoLoai.thu_no), nap_vi: so(theoLoai.nap_vi), tra_ra: so(theoLoai.tra_ra) };
  return { ...t, rong: t.ban + t.thu_no + t.nap_vi - t.tra_ra };
}

/** `ho` = null: cả quán (như cũ) · id hộ: tiền của hộ đó. Số không chia được theo hộ giữ CẢ QUÁN (màn ghi rõ): điểm, gift card, quán tặng, voucher giới thiệu đã
 *  phát, số dư bỏ khi xoá tài khoản. */
async function tongHop(tu, den, ho = null) {
  const doc = kinhHo(chiDoc, ho);
  // LAM-TRON-1: hạn nhận tiền thừa = hạn mã bill (Cài đặt › Nhân điểm từ mã bill, nhandiem_han_gio) — require lười: signup-codes là route.
  // Đọc qua chiDoc: câu được đếm vào bước + chịu hạn giờ của lượt như mọi câu đối soát.
  const hanLe = `+${(await require('../routes/signup-codes').docCauHinhNhanDiem(chiDoc)).hanGio} hours`, bayGio = getNow();
  const [tm, ck, nap, chi, diem, huy, vc] = await Promise.all([
    tienTheoSo(tu, den, 'cash', doc), tienTheoSo(tu, den, 'transfer', doc),
    doc(`SELECT COALESCE(SUM(amount), 0) AS n FROM pos_balance_transactions WHERE type = 'topup' AND DATE(created_at) BETWEEN ? AND ?`, [tu, den]),
    doc(`SELECT COALESCE(SUM(COALESCE(balance_amount, 0) + COALESCE(parent_balance_amount, 0)), 0) AS n FROM pos_orders WHERE status = 'completed' AND DATE(created_at) BETWEEN ? AND ?`, [tu, den]),
    doc(`SELECT COALESCE(SUM(CASE WHEN points > 0 THEN points END), 0) AS cong, COALESCE(-SUM(CASE WHEN points < 0 THEN points END), 0) AS tru,
      COALESCE(-SUM(CASE WHEN points < 0 AND type = 'redeem' THEN points END), 0) AS tru_doi_qua
      FROM pos_point_transactions WHERE type <> 'expire' AND DATE(created_at) BETWEEN ? AND ?`, [tu, den]),   // XOA-TK-1: điểm bỏ báo riêng (xoa_tk)
    // HUY-1 (F): "Huỷ đơn — hoàn vào tài khoản khách" = dòng hoàn ví của đơn huỷ có mã lý do (mọi ví, theo ngày ghi); "Hoàn tiền mặt khách lẻ"
    // HOAN-TIEN-2 (soát vòng 2): dòng ví 'refund' của khoản hoàn "vào tài khoản" có duyệt (đã ở dòng hoan_tien.vao_vi cùng ngày) trừ ra — đơn hoàn một phần
    // rồi huỷ không đếm khoản đó hai lần.
    doc(`SELECT (SELECT COALESCE(SUM(t.amount), 0) FROM pos_balance_transactions t JOIN pos_orders o ON o.id = t.order_id
        WHERE t.type = 'refund' AND o.status = 'cancelled' AND o.huy_ly_do_ma IS NOT NULL AND ${sqlKhongThu('o')} AND DATE(t.created_at) BETWEEN ? AND ?)
      - (SELECT COALESCE(SUM(h.so_tien), 0) FROM pos_hoan_tien h JOIN pos_orders o ON o.id = h.order_id WHERE h.cach = 'vao_vi' AND o.status = 'cancelled'
        AND o.huy_ly_do_ma IS NOT NULL AND ${sqlKhongThu('o')} AND DATE(h.luc) BETWEEN ? AND ?) AS tk,
      (SELECT COALESCE(SUM(so_tien), 0) FROM pos_hoan_tien_mat WHERE cach = 'tien_mat' AND DATE(luc) BETWEEN ? AND ?) AS tm,
      (SELECT COALESCE(SUM(so_tien), 0) FROM pos_hoan_tien_mat WHERE cach = 'chuyen_khoan' AND DATE(luc) BETWEEN ? AND ?) AS ck,
      -- HOAN-TIEN-2: "Hoàn tiền (có duyệt)" theo ngày duyệt, từng cách. Cùng câu (H2 khoá số câu).
      (SELECT json_object('tien_mat', COALESCE(SUM(CASE WHEN cach = 'tien_mat' THEN so_tien END), 0), 'chuyen_khoan', COALESCE(SUM(CASE WHEN cach = 'chuyen_khoan'
        THEN so_tien END), 0), 'vao_vi', COALESCE(SUM(CASE WHEN cach = 'vao_vi' THEN so_tien END), 0), 'so_khoan', COUNT(*))
        FROM pos_hoan_tien WHERE DATE(luc) BETWEEN ? AND ?) AS hoan_tien,
      -- DON-THU-2 (LUAT §5 — quy tắc đối soát): đơn thử TẠO trong kỳ — số đơn + tiền mặt / CK GHI TRÊN ĐƠN (cột tiền gồm cả thu nợ). Két bỏ phần bán theo ngày
      -- tạo, phần thu nợ theo NGÀY THU (tienTheoSo) → thu nợ rơi kỳ khác thì dòng này không khớp từng đồng với két của kỳ (màn ghi rõ). Cùng câu (H2 khoá số câu).
      thu.so_don, thu.tien_mat, thu.chuyen_khoan FROM (SELECT COUNT(*) AS so_don, COALESCE(SUM(cash_amount + COALESCE(lam_tron, 0) + COALESCE(tien_thoi, 0)), 0) AS tien_mat,
        COALESCE(SUM(transfer_amount), 0) AS chuyen_khoan FROM pos_orders o WHERE NOT (${sqlKhongThu('o')}) AND DATE(o.created_at) BETWEEN ? AND ?) thu`,
    [tu, den, tu, den, tu, den, tu, den, tu, den, tu, den]),
    // VOUCHER-2 Q19 (chủ quán 13.11): "Tiền voucher đã giảm" = số ghi lúc tiêu (pos_voucher_grants.so_tien_giam) của voucher giảm MÓN trên đơn còn
    // completed trong kỳ (đơn huỷ / hoàn đã trả voucher về; mã khuyến mãi chung không phải voucher); "Giảm phí giao" = cột giam_ship (voucher ship — quán
    // bù) của cùng các đơn đó. Voucher ship không cộng vào dòng đầu (khỏi đếm hai lần). Cùng cột nguồn (so_tien_giam,
    // giam_ship) với Báo cáo mã giảm nhưng KHÁC cách chia: reports.js by_voucher bỏ voucher gõ ở ô mã (nằm trong by_code) và GỒM voucher ship; ở đây
    // GỒM voucher ô mã và tách ship ra dòng riêng — hai màn không so từng dòng với nhau.
    doc(`SELECT (SELECT COALESCE(SUM(COALESCE(g.so_tien_giam, 0)), 0) FROM pos_voucher_grants g JOIN pos_orders o ON o.id = g.used_order_id
        LEFT JOIN pos_discount_codes d ON UPPER(d.code) = UPPER(g.code)
        WHERE o.status = 'completed' AND COALESCE(d.giam_ship, 0) = 0 AND DATE(o.created_at) BETWEEN ? AND ?) AS vc,
      (SELECT COALESCE(SUM(COALESCE(giam_ship, 0)), 0) FROM pos_orders WHERE status = 'completed' AND DATE(created_at) BETWEEN ? AND ?) AS ship,
      -- GIOI-THIEU-1 (D1): voucher giới thiệu (nguon 'gioi_thieu') phát trong kỳ; đã dùng = trên đơn còn completed trong kỳ (huỷ / hoàn đã trả voucher về) + Σ số
      -- giảm thật. Cùng câu với voucher (DOI-SOAT-1 H2 khoá số câu SQL của đối soát).
      (SELECT COUNT(*) FROM pos_voucher_grants WHERE nguon = 'gioi_thieu' AND DATE(granted_at) BETWEEN ? AND ?) AS gt_phat,
      (SELECT COUNT(*) FROM pos_voucher_grants g JOIN pos_orders o ON o.id = g.used_order_id WHERE g.nguon = 'gioi_thieu' AND o.status = 'completed'
        AND DATE(o.created_at) BETWEEN ? AND ?) AS gt_dung,
      (SELECT COALESCE(SUM(COALESCE(g.so_tien_giam, 0)), 0) FROM pos_voucher_grants g JOIN pos_orders o ON o.id = g.used_order_id WHERE g.nguon = 'gioi_thieu'
        AND o.status = 'completed' AND DATE(o.created_at) BETWEEN ? AND ?) AS gt_giam,
      -- XOA-TK-1 (B4): "Số dư khách bỏ khi xoá tài khoản" = Σ dòng sổ ví 'xoa_tai_khoan' của kỳ (theo SỔ) — KHÔNG vào két / Thực thu / CẦN XEM; số
      -- khách, điểm, gói, giá trị gói còn lại từ nhật ký xoá (pos_xoa_tai_khoan, bước 046). Cùng câu với voucher (H2 khoá số câu).
      (SELECT COALESCE(-SUM(amount), 0) FROM main.pos_balance_transactions WHERE type = 'xoa_tai_khoan' AND DATE(created_at) BETWEEN ? AND ?) AS xoa_so_du,
      (SELECT COUNT(*) FROM pos_xoa_tai_khoan WHERE DATE(luc) BETWEEN ? AND ?) AS xoa_khach,
      (SELECT COALESCE(SUM(diem_bo), 0) FROM pos_xoa_tai_khoan WHERE DATE(luc) BETWEEN ? AND ?) AS xoa_diem,
      (SELECT COALESCE(SUM(so_goi), 0) FROM pos_xoa_tai_khoan WHERE DATE(luc) BETWEEN ? AND ?) AS xoa_goi,
      (SELECT COALESCE(SUM(gia_tri_goi), 0) FROM pos_xoa_tai_khoan WHERE DATE(luc) BETWEEN ? AND ?) AS xoa_gia_tri_goi,
      -- GIAM-DOT-1: tiền giảm theo từng đợt (tên lúc bán) của đơn còn completed trong kỳ = Σ (giá gốc − giá đợt) × số lượng; đơn huỷ không tính.
      -- Cùng câu với voucher (H2 khoá số câu) — json_group_array gom nhiều đợt vào một ô.
      (SELECT json_group_array(json_object('dot_id', dot_id, 'ten', ten, 'so_tien', so_tien, 'so_dong', so_dong)) FROM (
        SELECT oi.dot_id, oi.ten_dot AS ten, SUM(ROUND((oi.unit_price - oi.dot_unit_price) * oi.quantity)) AS so_tien, COUNT(*) AS so_dong
        FROM pos_order_items oi JOIN pos_orders o ON o.id = oi.order_id WHERE oi.dot_unit_price IS NOT NULL AND o.status = 'completed'
          AND DATE(o.created_at) BETWEEN ? AND ? GROUP BY oi.dot_id, oi.ten_dot ORDER BY MIN(oi.id))) AS dot,
      -- CT-1b (NT6): mỗi chương trình đặc biệt một dòng — đơn còn completed tạo trong kỳ: số đơn, đã miễn, đã giảm (sổ pos_don_ct, tên lúc bán); đơn huỷ không tính.
      -- Cùng câu (H2 khoá số câu).
      (SELECT json_group_array(json_object('chuong_trinh_id', chuong_trinh_id, 'ten', ten, 'so_don', so_don, 'tien_mien', tien_mien, 'tien_giam', tien_giam)) FROM (
        SELECT d.chuong_trinh_id, d.ten_ct AS ten, COUNT(*) AS so_don, SUM(d.tien_mien) AS tien_mien, SUM(d.tien_giam) AS tien_giam FROM pos_don_ct d
        JOIN pos_orders o ON o.id = d.order_id WHERE o.status = 'completed' AND DATE(o.created_at) BETWEEN ? AND ?
        GROUP BY d.chuong_trinh_id, d.ten_ct ORDER BY MIN(d.id))) AS ct,
      -- COMBO-1a: mỗi combo một dòng — đơn còn completed tạo trong kỳ: số combo bán, tiền combo (giá bán + chênh, trước MỌI giảm: hạng, mã, voucher) theo sổ pos_don_combo (tên
      -- lúc bán); đơn huỷ không tính. Cùng câu (H2 khoá số câu).
      (SELECT json_group_array(json_object('chuong_trinh_id', chuong_trinh_id, 'ten', ten, 'so_combo', so_combo, 'tien', tien)) FROM (
        SELECT c.chuong_trinh_id, c.ten, SUM(c.so_luong) AS so_combo, SUM((c.gia + c.chenh) * c.so_luong) AS tien FROM pos_don_combo c
        JOIN pos_orders o ON o.id = c.order_id WHERE o.status = 'completed' AND DATE(o.created_at) BETWEEN ? AND ?
        GROUP BY c.chuong_trinh_id, c.ten ORDER BY MIN(c.id))) AS combo,
      -- KENH-1a: "Đơn sàn (sàn trả sau)" — đơn sàn còn completed tạo trong kỳ, theo kênh: số đơn, tổng (khách trả sàn), dự kiến về. KHÔNG vào két (cột tiền
      -- mặt / CK của đơn sàn = 0). Cùng câu với voucher (H2 khoá số câu).
      (SELECT json_group_array(json_object('kenh_id', kenh_id, 'ten', ten, 'so_don', so_don, 'tong', tong, 'du_kien_ve', ve)) FROM (
        SELECT k.id AS kenh_id, k.ten, COUNT(*) AS so_don, SUM(o.total) AS tong, SUM(dk.du_kien_ve) AS ve FROM pos_don_kenh dk
        JOIN pos_orders o ON o.id = dk.order_id JOIN pos_kenh k ON k.id = dk.kenh_id WHERE o.status = 'completed' AND DATE(o.created_at) BETWEEN ? AND ?
        GROUP BY k.id, k.ten ORDER BY MIN(k.thu_tu), k.id)) AS san,
      -- DIEM-HESO-3: "Điểm nhờ hệ số / đợt (ước)" — đơn còn completed tạo trong kỳ CÓ dòng cộng điểm: Σ giá dòng × số lượng × (hệ số − 1) và số đơn; điểm ước
      -- = phần thêm ÷ tiền mỗi điểm (ước: chưa trừ giảm giá / gói của đơn). Cùng câu (H2 khoá số câu).
      (SELECT json_object('so_don', COUNT(DISTINCT o.id), 'tien_them', COALESCE(SUM(COALESCE(oi.dot_unit_price, oi.unit_price, 0) * oi.quantity * (oi.tich_diem - 1)), 0),
        'moi_diem', (SELECT value FROM pos_settings WHERE key = 'loyalty_earn_per_amount'))
        FROM pos_order_items oi JOIN pos_orders o ON o.id = oi.order_id WHERE oi.tich_diem > 1 AND o.status = 'completed' AND DATE(o.created_at) BETWEEN ? AND ?
          AND EXISTS (SELECT 1 FROM pos_point_transactions p WHERE p.order_id = o.id AND p.type = 'earn')) AS diem_he_so,
      -- LAM-TRON-1: làm tròn tiền mặt của đơn tạo trong kỳ (két đã gồm — tienTheoSo). ± của đơn còn completed (đơn thử là đơn cancelled — đã ra
      -- ngoài); quán bớt (tròn xuống); tiền lẻ vào ví; tiền thừa chờ nhận (còn hạn) / hết hạn (quá nhandiem_han_gio kể từ lúc bán — thành làm tròn của quán) / đã nhận. Cùng câu (H2).
      (SELECT COALESCE(SUM(lam_tron), 0) FROM pos_orders o WHERE o.status = 'completed' AND DATE(o.created_at) BETWEEN ? AND ?) AS lt_tong,
      (SELECT COALESCE(-SUM(lam_tron), 0) FROM pos_orders o WHERE lam_tron < 0 AND o.status = 'completed' AND DATE(o.created_at) BETWEEN ? AND ?) AS lt_bot,
      (SELECT COALESCE(SUM(lam_tron), 0) FROM pos_orders WHERE tien_le_trang_thai = 'vao_vi' AND DATE(created_at) BETWEEN ? AND ?) AS lt_vi,
      (SELECT COALESCE(SUM(lam_tron), 0) FROM pos_orders WHERE tien_le_trang_thai = 'da_nhan' AND DATE(created_at) BETWEEN ? AND ?) AS lt_nhan,
      -- LAM-TRON-1b: chỉ đơn còn completed (đơn duyệt hoàn không còn "chờ nhận" — X9); còn hạn khi hết hạn ≥ bây giờ — CÙNG vị từ cửa nhận (maBill.conHanMa).
      (SELECT COALESCE(SUM(lam_tron), 0) FROM pos_orders WHERE tien_le_trang_thai = 'cho' AND status = 'completed' AND DATE(created_at) BETWEEN ? AND ?
        AND strftime('%Y-%m-%dT%H:%M:%S', created_at, ?) >= ?) AS lt_cho,
      (SELECT COALESCE(SUM(lam_tron), 0) FROM pos_orders WHERE tien_le_trang_thai = 'cho' AND status = 'completed' AND DATE(created_at) BETWEEN ? AND ?
        AND strftime('%Y-%m-%dT%H:%M:%S', created_at, ?) < ?) AS lt_het,
      -- TIEN-THUA-2: "Không đủ tiền trả lại" — tiền khách để lại ở két (két đã gồm — tienTheoSo) của đơn tạo trong kỳ: vào ví · chờ nhận (còn hạn ghi theo đơn) ·
      -- hết hạn (thành của quán) · đã nhận qua mã. Chờ / hết hạn chỉ đơn còn completed (huỷ / hoàn đã đóng 'huy'). Hạn so chuỗi giờ VN (cùng dạng getNow). Cùng câu (H2).
      (SELECT COALESCE(SUM(tien_thoi), 0) FROM pos_orders WHERE tien_thoi_trang_thai = 'vao_vi' AND DATE(created_at) BETWEEN ? AND ?) AS tt_vi,
      (SELECT COALESCE(SUM(tien_thoi), 0) FROM pos_orders WHERE tien_thoi_trang_thai = 'da_nhan' AND DATE(created_at) BETWEEN ? AND ?) AS tt_nhan,
      (SELECT COALESCE(SUM(tien_thoi), 0) FROM pos_orders WHERE tien_thoi_trang_thai = 'cho' AND status = 'completed' AND DATE(created_at) BETWEEN ? AND ?
        AND tien_thoi_het_han >= ?) AS tt_cho,
      (SELECT COALESCE(SUM(tien_thoi), 0) FROM pos_orders WHERE tien_thoi_trang_thai = 'cho' AND status = 'completed' AND DATE(created_at) BETWEEN ? AND ?
        AND tien_thoi_het_han < ?) AS tt_het,
      -- đã đóng (huỷ / hoàn / đơn thử: 'huy', hoặc còn 'cho' mà đơn không còn completed) — MÃ THÔI NHẬN; tiền đi theo đường đóng: huỷ trả khách tiền mặt
      -- cả X, đơn thử thu hồi khỏi ví, hoàn có duyệt hoàn số nhân viên chọn (≤ trần) — phần X không hoàn Ở LẠI KÉT (xem dòng hoàn tiền). Năm dòng KHÉP KÍN:
      -- vào ví + đã nhận + chờ + hết hạn + đã đóng = Σ tien_thoi của đơn tạo trong kỳ (bài thử T7c).
      (SELECT COALESCE(SUM(tien_thoi), 0) FROM pos_orders WHERE (tien_thoi_trang_thai = 'huy' OR (tien_thoi_trang_thai = 'cho' AND status <> 'completed'))
        AND DATE(created_at) BETWEEN ? AND ?) AS tt_dong,
      -- TANG-TAY-1 (chủ quán Q7): "Quán tặng" — nhật ký tặng tay (pos_yeu_cau loại tang_tay đã duyệt, theo NGÀY DUYỆT) là MỘT nguồn cho số lần, điểm, voucher
      -- và danh sách (dọn đơn thử xoá sổ điểm / voucher theo SĐT nhưng giữ nhật ký — đếm từ ba nguồn sẽ tự lệch). Cùng câu (H2 khoá số câu).
      (SELECT json_object('so_lan', COUNT(*), 'diem', COALESCE(SUM(CASE WHEN json_extract(du_lieu, '$.kieu') = 'diem' THEN json_extract(du_lieu, '$.so_diem') END), 0),
        'so_voucher', COUNT(CASE WHEN json_extract(du_lieu, '$.kieu') = 'voucher' THEN 1 END))
        FROM pos_yeu_cau WHERE loai = 'tang_tay' AND trang_thai = 'duyet' AND DATE(xu_ly_luc) BETWEEN ? AND ?) AS qt,
      (SELECT json_group_array(json_object('luc', xu_ly_luc, 'khach', khach_sdt, 'kieu', json_extract(du_lieu, '$.kieu'), 'so_diem', json_extract(du_lieu, '$.so_diem'),
        'ten_mau', json_extract(du_lieu, '$.ten_mau'), 'nguoi_lam', nguoi_xin, 'nguoi_duyet', nguoi_xu_ly, 'ly_do', ly_do)) FROM (SELECT * FROM pos_yeu_cau
        WHERE loai = 'tang_tay' AND trang_thai = 'duyet' AND DATE(xu_ly_luc) BETWEEN ? AND ? ORDER BY xu_ly_luc, id LIMIT ${TRAN_DONG})) AS qt_ds`,
    [...Array.from({ length: 19 }, () => [tu, den]).flat(), tu, den, hanLe, bayGio, tu, den, hanLe, bayGio,
      tu, den, tu, den, tu, den, bayGio, tu, den, bayGio, tu, den,   // TIEN-THUA-2: tt_vi · tt_nhan · tt_cho · tt_het · tt_dong
      tu, den, tu, den]),
  ]);
  return { tien_mat: tm, chuyen_khoan: ck, vi: { nap: so(nap[0].n), chi: so(chi[0].n) }, diem: { cong: so(diem[0].cong), tru: so(diem[0].tru),
      tru_huy: so(diem[0].tru) - so(diem[0].tru_doi_qua), tru_doi_qua: so(diem[0].tru_doi_qua) },   // DOISOAT-XULY-1: tách ô trừ — đổi quà ('redeem') / còn lại (huỷ, hoàn đơn); tổng không đổi
    hoan_tien: (({ tien_mat: a, chuyen_khoan: b, vao_vi: c, so_khoan: d }) => ({ tien_mat: so(a), chuyen_khoan: so(b), vao_vi: so(c), so_khoan: so(d) }))(JSON.parse(huy[0].hoan_tien)),   // HOAN-TIEN-2
    huy_don: { hoan_tai_khoan: so(huy[0].tk), hoan_tien_mat: so(huy[0].tm), hoan_chuyen_khoan: so(huy[0].ck), don_thu: { so_don: so(huy[0].so_don), tien_mat: so(huy[0].tien_mat), chuyen_khoan: so(huy[0].chuyen_khoan) } }, voucher: { da_giam: so(vc[0].vc), giam_phi_giao: so(vc[0].ship) },
    gioi_thieu: { da_phat: so(vc[0].gt_phat), da_dung: so(vc[0].gt_dung), tien_giam: so(vc[0].gt_giam) },
    giao: await doiSoatGiao(doc, tu, den), gift_card: await giftCard.soLieu(tu, den, chiDoc),
    xoa_tk: { so_du_bo: so(vc[0].xoa_so_du), so_khach: so(vc[0].xoa_khach), diem_bo: so(vc[0].xoa_diem), so_goi: so(vc[0].xoa_goi), gia_tri_goi: so(vc[0].xoa_gia_tri_goi) },
    dot: JSON.parse(vc[0].dot || '[]').map((d) => ({ dot_id: d.dot_id, ten: d.ten, so_tien: so(d.so_tien), so_dong: so(d.so_dong) })),   // GIAM-DOT-1
    ct: JSON.parse(vc[0].ct || '[]').map((d) => ({ chuong_trinh_id: d.chuong_trinh_id, ten: d.ten, so_don: so(d.so_don), tien_mien: so(d.tien_mien),
      tien_giam: so(d.tien_giam) })),   // CT-1b
    combo: JSON.parse(vc[0].combo || '[]').map((d) => ({ chuong_trinh_id: d.chuong_trinh_id, ten: d.ten, so_combo: so(d.so_combo), tien: so(d.tien) })),   // COMBO-1a
    don_san: JSON.parse(vc[0].san || '[]').map((d) => ({ kenh_id: d.kenh_id, ten: d.ten, so_don: so(d.so_don), tong: so(d.tong), du_kien_ve: so(d.du_kien_ve) })),   // KENH-1a
    diem_he_so: (({ so_don: a, tien_them: b, moi_diem: c }) => ({ so_don: so(a), tien_them: Math.round(so(b)),   // DIEM-HESO-3
      diem_uoc: so(c) > 0 ? Math.floor(Math.round(so(b)) / so(c)) : 0 }))(JSON.parse(vc[0].diem_he_so)),
    lam_tron: { tong: so(vc[0].lt_tong), quan_bot: so(vc[0].lt_bot), vao_vi: so(vc[0].lt_vi), cho: so(vc[0].lt_cho), het_han: so(vc[0].lt_het), da_nhan: so(vc[0].lt_nhan) },   // LAM-TRON-1
    tien_thoi: { vao_vi: so(vc[0].tt_vi), cho: so(vc[0].tt_cho), da_nhan: so(vc[0].tt_nhan), het_han: so(vc[0].tt_het),
      da_dong: so(vc[0].tt_dong) },   // TIEN-THUA-2
    quan_tang: (({ so_lan: a, diem: b, so_voucher: c }) => ({ so_lan: so(a), diem: so(b), so_voucher: so(c),   // TANG-TAY-1
      ds: JSON.parse(vc[0].qt_ds || '[]').map((d) => ({ ...d, so_diem: d.so_diem == null ? null : so(d.so_diem) })) }))(JSON.parse(vc[0].qt)) };
}

// ─── NAP-1 — sổ sách tiền nạp (Báo cáo): nạp KHÔNG là doanh thu; thưởng nạp là khoản giảm khi khách tiêu ───
// tien_vao: tiền thật vào két / tài khoản quán trong kỳ (cùng số với két, tienTheoSo), "trong đó tiền nạp" = cột tiền của đơn nạp + nạp tay.
// ban_hang: tổng bán (đơn còn completed, không nạp) − thưởng nạp đã dùng (−Σ thưởng các dòng ví gắn đơn: trừ khi trả, cộng lại khi hoàn / đền)
//   − quà chào mừng đã dùng (VI-QUA-1: −Σ quà cùng các dòng) = doanh thu thật.
// giu_ho: số quán đang giữ hộ khách tới hết ngày `den` (Σ sổ ví danh sách trắng) tách tiền nạp / thưởng nạp.
/** Tiền khách trả TRƯỚC: `nap` = cột tiền của đơn nạp (bỏ gift) + nạp tay (cùng vị từ két), `gift` = đơn bán gift card. Không `dang` → một dòng cả khoảng;
 *  có `dang` (mẫu strftime — hằng của nơi gọi) → mỗi kỳ một dòng { ky, nap, gift } (tab Thuế). */
async function tienNap(doc, tu, den, dang = null) {
  const cot = (c) => (dang ? `strftime('${dang}', ${c}) AS ky, ` : ''), nhom = dang ? ' GROUP BY ky' : '';
  const [don, tay] = await Promise.all([
    doc(`SELECT ${cot('o.created_at')}COALESCE(SUM(COALESCE(o.cash_amount, 0) + COALESCE(o.transfer_amount, 0)), 0) AS n,
      COALESCE(SUM(CASE WHEN ${sqlDonGift('o')} THEN COALESCE(o.cash_amount, 0) + COALESCE(o.transfer_amount, 0) ELSE 0 END), 0) AS gift FROM pos_orders o
      WHERE ${sqlDonNap('o')} AND DATE(o.created_at) BETWEEN ? AND ?${nhom}`, [tu, den]),   // QUA-TANG-1: đơn gift nằm trong dải nạp → tách cột `gift`
    doc(`SELECT ${cot('created_at')}COALESCE(SUM(amount), 0) AS n FROM pos_balance_transactions WHERE type = 'topup' AND order_id IS NULL
      AND COALESCE(payment_method, 'cash') IN ('cash', 'transfer') AND DATE(created_at) BETWEEN ? AND ?${nhom}`, [tu, den]),   // cùng vị từ két
  ]);
  const theo = new Map();
  const cong = (r, nap, gift) => { const g = theo.get(r.ky) || { ky: r.ky, nap: 0, gift: 0 }; g.nap += nap; g.gift += gift; theo.set(r.ky, g); };
  for (const r of don) cong(r, so(r.n) - so(r.gift), so(r.gift));
  for (const r of tay) cong(r, so(r.n), 0);
  return [...theo.values()];
}

/** `ho` = id hộ → tiền vào / bán hàng của hộ đó; giu_ho luôn là số CẢ QUÁN (ví khách dùng được ở cả hai hộ). */
async function soSach(tu, den, ho = null) {
  const doc = kinhHo(chiDoc, ho);
  if (!ngayHopLe(tu) || !ngayHopLe(den) || tu > den) throw loiDS(400, 'DOI_SOAT_KY_SAI', 'Ngày không đúng dạng YYYY-MM-DD (từ ≤ đến)');
  const loai = require('../routes/wallets').LOAI_TINH_VAO_VI;
  // VI-QUA-1 (C1): quà đã hết hạn tới cuối ngày `den` (không quá bây giờ) mà SỔ tới hết `den` chưa có dòng qua_het_han → bớt khỏi giữ hộ. Tính TỪ SỔ
  // theo mốc `den` (Σ phần quà các dòng ≤ den của ví có hạn ≤ mốc — mỗi SĐT một lần quà nên hạn của ví là hạn của quà đó), KHÔNG từ pos_wallets.qua hôm
  // nay: xem lại kỳ cũ sau khi ví đã chốt hết hạn vẫn ra cùng số (soát vòng 1). CHỈ ĐỌC, không quét ghi.
  const mocHet = [den + 'T23:59:59', getNow()].sort()[0];
  const [tm, ck, [nap], ban, thuong, giu, hetChuaGhi] = await Promise.all([
    tienTheoSo(tu, den, 'cash', doc), tienTheoSo(tu, den, 'transfer', doc), tienNap(doc, tu, den),
    // HOAN-TIEN-2 Q13 cách B: đơn hoàn tiền có duyệt vẫn ở ngày bán; "Hoàn trả" theo NGÀY HOÀN cùng câu (không thêm câu)
    doc(`SELECT COALESCE(SUM(o.total), 0) AS n, COALESCE(SUM(COALESCE(o.san_tra, 0)), 0) AS san,
        (SELECT COALESCE(SUM(h.so_tien), 0) FROM ${SQL_HOAN_TRA} AND DATE(h.luc) BETWEEN ? AND ?) AS hoan
      FROM pos_orders o WHERE ${sqlTinhDoanhThu('o')} AND NOT ${sqlDonNap('o')} AND DATE(o.created_at) BETWEEN ? AND ?`, [tu, den, tu, den]),
    doc(`SELECT COALESCE(-SUM(thuong), 0) AS n, COALESCE(-SUM(qua), 0) AS qua FROM pos_balance_transactions WHERE order_id IS NOT NULL
      AND type IN ('purchase', 'refund', 'compensation') AND DATE(created_at) BETWEEN ? AND ?`, [tu, den]),
    chiDoc(`SELECT COALESCE(SUM(amount), 0) AS tong, COALESCE(SUM(thuong), 0) AS thuong, COALESCE(SUM(qua), 0) AS qua FROM pos_balance_transactions
      WHERE type IN (${loai.map(() => '?').join(', ')}) AND DATE(created_at) <= ?`, [...loai, den]),
    chiDoc(`SELECT COALESCE(SUM(t.qua), 0) AS n FROM pos_balance_transactions t JOIN pos_wallets w ON w.phone = t.customer_phone
      WHERE ${sqlQuaHetHan('w.')} AND t.qua <> 0 AND t.type IN (${loai.map(() => '?').join(', ')}) AND DATE(t.created_at) <= ?`, [mocHet, ...loai, den]),
  ]);
  const tongBan = so(ban[0].n), daDung = so(thuong[0].n), quaDung = so(thuong[0].qua), het = so(hetChuaGhi[0].n), hoanTra = so(ban[0].hoan);
  const tong = so(giu[0].tong) - het, th = so(giu[0].thuong), qua = so(giu[0].qua) - het;
  return {
    tu, den,
    tien_vao: { tien_mat: tm.rong, chuyen_khoan: ck.rong, trong_do_nap: nap.nap, trong_do_gift: nap.gift },
    // KENH-1a: trong_do_san = phần tổng bán do sàn thu hộ (trả sau — chưa vào két / tài khoản quán); doanh thu thật không đổi công thức
    ban_hang: { tong_ban: tongBan, trong_do_san: so(ban[0].san), thuong_nap_da_dung: daDung, qua_chao_mung_da_dung: quaDung, hoan_tra: hoanTra,
      doanh_thu_that: tongBan - daDung - quaDung - hoanTra },
    giu_ho: { tong, tien_nap: tong - th - qua, thuong_nap: th, qua_chao_mung: qua },
  };
}

// ─── Két của một ngày: sổ = để lại của ngày CÓ ghi gần nhất trước đó + tiền mặt vào − ra các ngày sau đó tới hết ngày này ───
async function soKet(ngay) {
  const lichSu = await chiDoc('SELECT * FROM pos_doi_soat_ghi WHERE loai = ? AND ky = ? ORDER BY id DESC', ['ket', ngay]);
  const moc = (await chiDoc(`SELECT g.ky, g.de_lai FROM pos_doi_soat_ghi g WHERE g.loai = 'ket' AND g.ky < ?
    AND g.id = (SELECT MAX(x.id) FROM pos_doi_soat_ghi x WHERE x.loai = 'ket' AND x.ky = g.ky) ORDER BY g.ky DESC LIMIT 1`, [ngay]))[0] || null;
  const soTheoSo = moc ? so(moc.de_lai) + (await tienTheoSo(addDaysToDateString(moc.ky, 1), ngay, 'cash')).rong : null;
  const dem = lichSu[0] || null;
  const chenh = dem && soTheoSo !== null ? so(dem.so_tien) - soTheoSo : null;
  const trangThai = !dem ? 'chua_dem' : soTheoSo === null ? 'chua_co_moc' : chenh === 0 ? 'khop' : 'lech';
  return {
    ky: ngay, trang_thai: trangThai, so_dem: dem ? so(dem.so_tien) : null, de_lai: dem ? so(dem.de_lai) : null,
    nguoi: dem?.nguoi || null, luc: dem?.luc || null, moc: moc ? { ky: moc.ky, de_lai: so(moc.de_lai) } : null,
    so_theo_so: soTheoSo, chenh, lich_su: lichSu,
  };
}

// DONVI-1b: két của ngày. Quán chưa có hai khay (chưa hộ ≥ 2 nào mở két) → { ket: soKet } y như trước. Có → `ket` = khay hộ ĐANG bán,
// `ket_ho` = mọi khay của ngày (hộ ≥ 2 chỉ từ ngày mở két), `khay_rut` = khay đã rút, chờ đếm.
async function ketNgay(ngay) {
  const moc = await ketHo.mocHaiKhay(chiDoc);
  if (!moc) return { ket: await soKet(ngay) };
  const now = getNow(), q = { query: chiDoc };
  const ds = await hoDuLieu.dsHo(q), dangBan = await hoDuLieu.hoLuc(q, now);
  const coKhay = await ketHo.hoCoKhay(chiDoc, ngay);
  const cacKhay = [];
  for (const h of ds) {
    if (!coKhay.has(h.id)) continue;
    cacKhay.push({ ho: h.id, ten_ho: hoDuLieu.tenHo(ds, h.id), dang_ban: h.id === dangBan, ...await ketHo.ketHo(chiDoc, { ho: h.id, ky: ngay, moc }) });
  }
  const rut = (await ketHo.khayRut(chiDoc, { dangBan, now, moc })).map((k) => ({ ...k, ten_ho: hoDuLieu.tenHo(ds, k.ho) }));
  return { ket: cacKhay.find((k) => k.dang_ban) || cacKhay[0], ket_ho: cacKhay, khay_rut: rut };
}

// ─── Ngày của dòng lệch: bảng KHOA theo từng bất biến: [mẫu chữ mô tả, phạm vi, hàm tra ngày THEO LÔ | null] ───
// phạm vi 'ky' = lọc theo kỳ; 'toan_so' = chạy cả sổ. Hàm tra = null → dòng GỘP không có khoá (loại dòng lạ): luôn đỏ, không ngày.
// Tra theo LÔ: mỗi bất biến một câu cho mỗi 400 khoá (không một câu mỗi dòng — dữ liệu cũ nhiều lệch vẫn nhanh). sql trả cột k, d.
const lo = (sql) => async (khoa, q) => {
  const m = new Map();
  for (let i = 0; i < khoa.length; i += 400) {
    const phan = khoa.slice(i, i + 400);
    for (const r of await q(sql(phan.map(() => '?').join(',')), phan)) m.set(String(r.k), r.d);
  }
  return m;
};
// Đơn: tạo, huỷ, nhật ký (thu / đổi cách trả), dòng ví (hoàn / đền / thu nợ), dòng điểm — lấy cái MỚI NHẤT.
const donMoiNhat = lo((ph) => `SELECT o.code AS k, MAX(o.created_at, COALESCE(o.cancelled_at, ''),
    COALESCE((SELECT MAX(luc) FROM pos_order_log WHERE order_id = o.id), ''),
    COALESCE((SELECT MAX(created_at) FROM pos_balance_transactions WHERE order_id = o.id), ''),
    COALESCE((SELECT MAX(created_at) FROM pos_point_transactions WHERE order_id = o.id), '')) AS d
  FROM pos_orders o WHERE o.code IN (${ph})`);
const viMoiNhat = lo((ph) => `SELECT customer_phone AS k, MAX(created_at) AS d FROM pos_balance_transactions WHERE customer_phone IN (${ph}) GROUP BY customer_phone`);
const KHOA = {
  // LAM-TRON-1b: lần dùng mới nhất, cả nhập qua App (nhap_luc) — khối CASE cũ giữ nguyên (neo đột biến VS-DS-I1-MIN của viec/DOI-SOAT-1)
  I1: [[/^mã (\S+) đã dùng trên đơn/, 'ky', lo((ph) => `SELECT k, NULLIF(MAX(COALESCE(d, ''), COALESCE(n, '')), '') AS d FROM (SELECT code AS k, nhap_luc AS n,
    CASE WHEN claimed_at IS NULL THEN diem_nhan_luc
    WHEN diem_nhan_luc IS NULL THEN claimed_at ELSE MAX(claimed_at, diem_nhan_luc) END AS d FROM pos_signup_codes WHERE code IN (${ph}))`)]],
  I2: [[/^mã (\S+) mồ côi/, 'toan_so', lo((ph) => `SELECT code AS k, issued_at AS d FROM pos_signup_codes WHERE code IN (${ph})`)]],
  I3: [[/^đơn (\S+): /, 'ky', donMoiNhat]],
  I4: [[/^ví (\S+): số dư/, 'toan_so', viMoiNhat]],
  I5: [[/^loại dòng ví lạ/, 'toan_so', null]],
  I6: [[/^đơn (\S+): đã ghi/, 'ky', donMoiNhat]],
  I8: [[/^đơn (\S+): /, 'ky', donMoiNhat], [/^dòng đổi điểm #(\d+)/, 'ky', lo((ph) => `SELECT id AS k, created_at AS d FROM pos_point_transactions WHERE id IN (${ph})`)],
    [/^loại dòng điểm lạ/, 'toan_so', null]],
  I9: [[/^đơn (\S+?): /, 'ky', donMoiNhat]],
  I11: [[/^đơn #(\d+), ví/, 'ky', lo((ph) => `SELECT order_id AS k, MAX(created_at) AS d FROM pos_balance_transactions WHERE order_id IN (${ph}) GROUP BY order_id`)]],
  I12: [[/^quà #(\d+) mã/, 'ky', lo((ph) => `SELECT id AS k, granted_at AS d FROM pos_voucher_grants WHERE id IN (${ph})`)]],
  I13: [[/^mã (\S+): đã dùng/, 'toan_so', lo((ph) => `SELECT d.code AS k, COALESCE((SELECT MAX(o.created_at) FROM pos_orders o
    WHERE UPPER(o.discount_code) = UPPER(d.code)), d.created_at) AS d FROM pos_discount_codes d WHERE d.code IN (${ph})`)]],
  // Gói: tạo, đơn lấy từ gói, huỷ đơn mua — KHÔNG lấy updated_at (route GET Báo cáo → Gói SP ghi lại cột này bằng giờ UTC mỗi lần mở).
  I14: [[/^gói #(\d+)/, 'ky', lo((ph) => `SELECT cp.id AS k, MAX(cp.created_at,
    COALESCE((SELECT MAX(x.created_at) FROM pos_orders x WHERE x.customer_package_id = cp.id), ''),
    COALESCE((SELECT m.cancelled_at FROM pos_orders m WHERE m.id = cp.order_id), '')) AS d FROM pos_customer_packages cp WHERE cp.id IN (${ph})`)],
    [/^đơn mua gói (\S+) lấy ngay/, 'ky', donMoiNhat], [/^đơn (\S+) trỏ gói/, 'ky', donMoiNhat]],
  I15: [[/^đơn mua thẻ (\S+): /, 'ky', donMoiNhat],
    [/^dòng mua thẻ #(\d+)/, 'ky', lo((ph) => `SELECT id AS k, purchased_at AS d FROM pos_membership_purchases WHERE id IN (${ph})`)]],
  I16: [[/^đơn (\S+): nhật ký đổi/, 'ky', donMoiNhat]],
  I17: [[/^yêu cầu hoàn #(\d+)/, 'ky', lo((ph) => `SELECT id AS k, COALESCE(processed_at, requested_at) AS d FROM pos_refund_requests WHERE id IN (${ph})`)]],
  I18: [[/^ví (\S+): tổng nạp/, 'toan_so', viMoiNhat]],
  I19: [[/^đơn (\S+): khách nhận lại/, 'ky', donMoiNhat]],
  I20: [[/^đơn (\S+): /, 'ky', donMoiNhat]],
  I21: [[/^đơn (\S+): /, 'ky', donMoiNhat]],   // LAM-TRON-1
  I22: [[/^đơn (\S+): /, 'ky', donMoiNhat]],
  I23: [[/^đơn (\S+): /, 'ky', donMoiNhat],   // CT-1b
    [/^sổ chương trình #(\d+)/, 'ky', lo((ph) => `SELECT id AS k, luc AS d FROM pos_don_ct WHERE id IN (${ph})`)]],
};

// Gắn ngày cho cả danh sách lệch của một bất biến: khớp mẫu, gom khoá theo hàm tra, tra một lượt mỗi hàm.
async function phanLoai(ten, dsLech, q) {
  const khop = dsLech.map((moTa) => {
    for (const [mau, phamVi, tra] of KHOA[ten] || []) {
      const m = mau.exec(moTa);
      if (m) return { moTa, phamVi, tra, khoa: m[1] };
    }
    return { moTa, phamVi: 'ky' };   // không khoá nào khớp → không rõ ngày
  });
  const ngay = new Map();
  for (const tra of new Set(khop.map((x) => x.tra).filter(Boolean))) {
    ngay.set(tra, await tra([...new Set(khop.filter((x) => x.tra === tra).map((x) => x.khoa))], q));
  }
  return khop.map((x) => ({ moTa: x.moTa, phamVi: x.phamVi, gop: x.tra === null, ngay: x.tra ? ngay.get(x.tra).get(x.khoa) ?? null : null }));
}

// ─── D1: SĐT có ≥ 2 dòng nhận mã bill (claimed_phone) / nhận điểm (diem_nhan_phone) — dấu vết đua (P20c) ───
async function phepD1(q) {
  const chiLanDau = ((await q("SELECT value FROM pos_settings WHERE key = 'nhandiem_chi_lan_dau'"))[0]?.value ?? '1') !== '0';
  const ds = await q(`SELECT 'claimed_phone' AS cot, claimed_phone AS sdt, COUNT(*) AS n, MAX(claimed_at) AS ngay, GROUP_CONCAT(code) AS ma
      FROM pos_signup_codes WHERE claimed_phone IS NOT NULL GROUP BY claimed_phone HAVING COUNT(*) > 1
    UNION ALL
    SELECT 'diem_nhan_phone', diem_nhan_phone, COUNT(*), MAX(diem_nhan_luc), GROUP_CONCAT(code)
      FROM pos_signup_codes WHERE diem_nhan_phone IS NOT NULL GROUP BY diem_nhan_phone HAVING COUNT(*) > 1`);
  return ds.map((r) => ({
    mo_ta: `SĐT ${r.sdt}: ${r.n} dòng ${r.cot} (mã ${r.ma})` + (r.cot === 'diem_nhan_phone' && !chiLanDau ? ' — cài đặt đang cho nhận nhiều lần' : ''),
    ngay: r.ngay || null, canXem: r.cot === 'diem_nhan_phone' && !chiLanDau,
  }));
}

// ─── DEN: đền TIỀN cho khách lẻ (đơn không SĐT — damages.js chỉ ghi ví khi đơn có SĐT). Quán không đền tiền cho khách lẻ (làm lại ly /
// tặng món — chủ quán chốt 19.10) nên két không tính khoản này; sổ có thì liệt kê CẦN XEM. created_at ghi bằng getNow (GIO-VN-1); dòng CŨ
// dạng dấu cách là UTC (datetime('now') cũ, bước 012 chưa đổi được) → +7 giờ.
async function phepDenLe(q) {
  const ds = await q(`SELECT id, order_code, refund_amount, CASE WHEN created_at LIKE '%T%' THEN created_at ELSE DATETIME(created_at, '+7 hours') END AS ngay FROM pos_damage_logs
    WHERE refund_amount > 0 AND COALESCE(customer_phone, '') = ''`);
  return ds.map((r) => ({ mo_ta: `đơn ${r.order_code}: đền ${tien(r.refund_amount)} cho khách lẻ không SĐT (sự cố #${r.id}) — két không tính`,
    ngay: r.ngay || null, canXem: true }));
}

// ─── CK (P3, SEPAY-1, TINGEE-1): tiền về payOS / SePay / Tingee mà KHÔNG tạo đơn (lệch tiền, về sau hết hạn / huỷ, chốt lỗi) → ĐỎ — chủ quán hoàn hoặc nạp vào tài khoản khách.
// Báo không thuộc phiên nào (vd payOS thử URL, khách sửa nội dung CK SePay) và một khoản báo qua hai cổng (đơn đã có, KHÔNG hoàn — hoặc phiên App mà máy không tự cộng ví, Q6 B) → CẦN XEM. Nguồn suy từ khoá (SePay 'sepay:<id giao dịch>', Tingee 'tingee:<mã giao dịch>' / 'tingee:ho<n>:<mã giao dịch>' (CONG-HO-1) — congCuaKhoa). `luc` ghi bằng getNow (giờ VN).
// CK-NOIDUNG-1: 'vao_vi' (tiền về muộn của đơn App đã tự cộng vào ví khách — Q1b) → CẦN XEM. Tiền về muộn của phiên QUẦY mà sau đó đã xác nhận
// tay (đơn đã tạo, đúng số tiền — Q1a) → CẦN XEM; còn chưa xác nhận → ĐỎ kèm `xac_nhan_tay` = mã phiên (màn Đối soát hiện nút cho người có quyền).
// DOISOAT-XULY-1: mỗi dòng báo (cả dòng `tay:<phiên>`) kèm `su_kien` = mã báo (nút "Đã xử lý" của chủ quán). Dòng mới nhất của sổ pos_tien_ve_xu_ly
// là 'xu_ly' → `xu_ly` { cach, cach_ten, ghi_chu, nguoi, luc } (xepDong xếp vào nhóm da_xu_ly, không còn ĐỎ), bỏ `xac_nhan_tay`; là 'mo_lai' → về
// nhóm cũ, mô tả nối "mở lại bởi …". Dòng "ghi tiền vượt" (theo phiên, không theo một báo) không có nút (chủ quán Q5).
const LY_DO_MUON = ['tiền về sau khi QR hết hạn', 'phiên đang huy lúc tiền về', 'phiên đang cho lúc tiền về'];
async function phepTienVe(q) {
  const ds = await q(`SELECT s.id, s.khoa, s.ma_payos, s.so_tien, s.ket_qua, s.ly_do, s.luc, p.id AS phien_id, p.trang_thai AS p_tt, p.nguon AS p_nguon,
      p.con_lai AS p_con_lai, p.order_id AS p_don, EXISTS (SELECT 1 FROM pos_don_app a WHERE a.phien_id = p.id) AS p_app,
      x.hanh_dong AS x_hd, x.cach AS x_cach, x.ghi_chu AS x_ghi_chu, x.nguoi AS x_nguoi, x.luc AS x_luc
    FROM pos_payos_su_kien s LEFT JOIN pos_phien_thanh_toan p ON p.ma_payos = s.ma_payos AND p.cach = 'payos'
      LEFT JOIN pos_tien_ve_xu_ly x ON x.id = ${SQL_MOI_NHAT}
    WHERE s.ket_qua IN ${LOAI_BAO}`);
  const nguon = (r) => { const c = congCuaKhoa(r.khoa);
    return c === 'payos' ? `payOS mã ${r.ma_payos}` : `${TEN_CONG[c]} giao dịch ${String(r.khoa).slice(c.length + 1)}, mã ${r.ma_payos ?? '—'}`; };
  // Lưới chặn cộng ví hai lần (soát vòng 2, LUAT §5): mỗi khoản thật được MỖI cổng báo đúng một lần → số lần GHI TIỀN của phiên (dòng khop = đơn,
  // vao_vi = cộng ví) không bao giờ vượt số báo tiền vào của cổng báo nhiều nhất (cùng loại dòng với congKiaDaBao, thanh-toan.js; 'sepay:%' / 'tingee:%' = congCuaKhoa).
  const VAO = "s.ket_qua NOT IN ('that_bai', 'khong_phien') AND COALESCE(s.ly_do, '') NOT LIKE ?";
  const vuot = await q(`SELECT p.id AS phien_id, s.ma_payos, MAX(s.luc) AS luc, SUM(s.ket_qua IN ('khop', 'vao_vi')) AS ghi,
      SUM(s.khoa LIKE 'sepay:%' AND ${VAO}) AS sepay, SUM(s.khoa LIKE 'tingee:%' AND ${VAO}) AS tingee,
      SUM(s.khoa NOT LIKE 'sepay:%' AND s.khoa NOT LIKE 'tingee:%' AND ${VAO}) AS payos
    FROM pos_payos_su_kien s JOIN pos_phien_thanh_toan p ON p.ma_payos = s.ma_payos AND p.cach = 'payos'
    GROUP BY p.id, s.ma_payos HAVING ghi > MAX(sepay, tingee, payos)`, Array(3).fill(LY_DO_TK_KHAC + '%'));
  return [...vuot.map((r) => ({ ngay: r.luc || null, canXem: false,
    mo_ta: `phiên #${r.phien_id} (mã ${r.ma_payos}): ghi tiền ${r.ghi} lần (đơn + cộng ví) vượt số khoản thật (payOS báo ${r.payos}, SePay báo ${r.sepay}, Tingee báo ${r.tingee})`
      + ' — kiểm ví khách, có thể đã cộng thừa' })), ...ds.map((r) => {
    const muon = r.ket_qua === 'chua_khop' && LY_DO_MUON.some((c) => String(r.ly_do || '').startsWith(c));
    const daTay = muon && r.p_tt === 'da_thu' && r.p_nguon === 'tay' && Number(r.so_tien) === Number(r.p_con_lai);
    const choTay = muon && !r.p_don && !r.p_app && ['cho', 'huy'].includes(r.p_tt);
    const xuLy = r.x_hd === 'xu_ly' ? { cach: r.x_cach, cach_ten: CACH_XU_LY[r.x_cach] || r.x_cach, ghi_chu: r.x_ghi_chu, nguoi: r.x_nguoi, luc: r.x_luc } : null;
    const moLai = r.x_hd === 'mo_lai' ? ` — mở lại bởi ${r.x_nguoi} lúc ${r.x_luc}: ${r.x_ghi_chu}` : '';
    return { ngay: r.luc || null, su_kien: Number(r.id), ...(xuLy ? { xu_ly: xuLy } : choTay ? { xac_nhan_tay: r.phien_id } : {}),
      canXem: r.ket_qua !== 'chua_khop' || daTay || [LY_DO_HAI_CONG, LY_DO_TK_KHAC].some((c) => String(r.ly_do || '').includes(c)),
      mo_ta: `${nguon(r)}: về ${tien(r.so_tien)} ` + (r.ket_qua === 'khong_phien' ? `không thuộc phiên nào${r.ly_do ? ` — ${r.ly_do}` : ''}`
        : r.ket_qua === 'vao_vi' ? r.ly_do : `chưa khớp đơn — ${r.ly_do}${daTay ? ' — đã xác nhận tay sau' : ''}`) + `${moLai} (báo #${r.id})` };
  })];
}

// ─── SO (CK-NOIDUNG-1): sổ số hoá đơn của KỲ NGÀY (chỉ liệt kê) — số không thành đơn kèm lý do (suy từ phiên lúc đọc: Render ngủ, không ghi lúc hết
// hạn), số thành đơn có mã giao dịch ngân hàng. Dòng ĐỎ "số trống không lý do" (không phiên, không đơn) do phepSoTrong sinh ở MỌI kỳ (KHOIPHUC-1b).
function lyDoSo(r, bayGio) {
  if (r.order_id) return null;
  if (!r.phien_id) return 'số trống không lý do';
  // Có báo tiền về cho phiên (chua_khop / vao_vi) → MỌI trạng thái nối "xem mục CK" (soát vòng 1: trước chỉ nhánh 'cho').
  const goc = r.p_tt === 'huy' ? 'huỷ trước khi trả' : r.p_tt === 'loi' ? (r.p_ly_do ? `lỗi: ${r.p_ly_do}` : 'cổng QR lỗi')
    : r.p_tt === 'cho' ? (r.p_het_han > bayGio ? 'đang chờ' : 'QR hết hạn, chưa nhận tiền') : `phiên ${r.p_tt}`;
  return goc + (r.ve_muon ? ' — có tiền về, xem mục CK' : '');
}
async function soHoaDonNgay(ngay, q) {
  const ds = await q(`SELECT h.kenh, h.so, h.phien_id, h.order_id, o.code AS ma_don, o.ma_gd, p.trang_thai AS p_tt, p.ly_do AS p_ly_do, p.het_han AS p_het_han,
      EXISTS (SELECT 1 FROM pos_payos_su_kien s WHERE s.ma_payos = p.ma_payos AND s.ket_qua IN ('chua_khop', 'vao_vi')) AS ve_muon
    FROM pos_so_hoa_don h LEFT JOIN pos_orders o ON o.id = h.order_id LEFT JOIN pos_phien_thanh_toan p ON p.id = h.phien_id
    WHERE h.ngay = ? AND (h.order_id IS NULL OR o.ma_gd IS NOT NULL) ORDER BY h.so`, [ngay]);
  const bayGio = getNow();
  return ds.map((r) => ({ so_hd: chuoiSoHd(r), phien_id: r.phien_id, ma_don: r.ma_don || null, ma_gd: r.ma_gd || null,
    trang_thai: r.order_id ? 'thanh_don' : r.p_tt === 'cho' && r.p_het_han > bayGio ? 'dang_cho' : 'huy', ly_do: lyDoSo(r, bayGio) }));
}

// ─── XNT (P3): đơn chuyển khoản XÁC NHẬN TAY (không có báo payOS) — luôn CẦN XEM, so với sao kê ngân hàng.
async function phepXacNhanTay(q) {
  const ds = await q(`SELECT p.id, p.con_lai, p.ly_do, p.nguoi_xac_nhan, p.luc_chot, o.code FROM pos_phien_thanh_toan p
    LEFT JOIN pos_orders o ON o.id = p.order_id WHERE p.nguon = 'tay' AND p.trang_thai = 'da_thu'`);
  return ds.map((r) => ({ ngay: r.luc_chot || null, canXem: true,
    mo_ta: `đơn ${r.code}: xác nhận tay chuyển khoản ${tien(r.con_lai)} bởi ${r.nguoi_xac_nhan} — ${r.ly_do} (phiên #${r.id})` }));
}

// ─── DC (TIEN-KHOA-2): tiền sửa TAY — điều chỉnh ví (sổ ví 'adjust': PIN chủ quán ở /adjust, hoặc CAN-DUYET-2 duyệt yêu cầu / quản lý gõ
// PIN duyệt — ghi chú sổ có "xin: <tên>, yêu cầu #n") và đổi cách trả của bill (nhật ký 'doi') — luôn CẦN XEM.
async function phepSuaTay(q) {
  // tuần tự: lechToanSo đọc bằng tx.query của giao dịch khôi phục (không song song trong giao dịch)
  const vi = await q("SELECT id, customer_phone, amount, notes, created_by, created_at FROM pos_balance_transactions WHERE type = 'adjust'");
  const doi = await q("SELECT l.id, l.noi_dung, l.nguoi, l.luc, o.code FROM pos_order_log l LEFT JOIN pos_orders o ON o.id = l.order_id WHERE l.loai = 'doi'");
  return [...vi.map((r) => ({ ngay: r.created_at || null, canXem: true,
    mo_ta: `ví ${r.customer_phone}: điều chỉnh tay ${so(r.amount) > 0 ? '+' : '-'}${tien(Math.abs(so(r.amount)))} bởi ${r.created_by} — ${r.notes} (sổ ví #${r.id})` })),
  ...doi.map((r) => ({ ngay: r.luc || null, canXem: true, mo_ta: `đơn ${r.code}: ${r.noi_dung} — bởi ${r.nguoi} (nhật ký #${r.id})` }))];
}

// ─── SO (KHOIPHUC-1b, chủ quán Q1 b): số hoá đơn trống không lý do (không phiên, không đơn — cùng điều kiện lyDoSo) ở MỌI ngày; kỳ lọc theo
// ngày của số. Trước chỉ đọc ở kỳ ngày → khôi phục (toàn sổ) không thấy.
async function phepSoTrong(q) {
  const ds = await q('SELECT kenh, so, ngay FROM pos_so_hoa_don WHERE phien_id IS NULL AND order_id IS NULL ORDER BY ngay, so');
  return ds.map((r) => ({ ngay: r.ngay, canXem: false, mo_ta: `số hoá đơn ${chuoiSoHd(r)} ngày ${r.ngay}: số trống không lý do (không phiên, không đơn)` }));
}

// KHOIPHUC-1b: MỘT danh sách phép thêm cho màn Đối soát (chayLuot, lọc kỳ) và kiểm sổ của khôi phục (lechToanSo, toàn sổ) — thêm phép ĐỎ mới thì
// thêm Ở ĐÂY, khôi phục tự chặn theo. KET (két, kỳ ngày) và SAN (sàn, kỳ tuần) so theo kỳ, không ở đây: không chặn khôi phục (chủ quán Q1 b).
const PHEP_THEM = [['D1', phepD1], ['DEN', phepDenLe], ['CK', phepTienVe], ['XNT', phepXacNhanTay], ['DC', phepSuaTay], ['SO', phepSoTrong]];
async function chayPhepThem(q, xep, them, boc = (ten, f) => f()) {
  for (const [ten, phep] of PHEP_THEM) {
    await boc(ten, async () => {
      for (const d of await phep(q)) {
        const x = xep(ten, d.mo_ta, d.ngay, 'ky', false, d.canXem, !!d.xu_ly);   // DOISOAT-XULY-1: đã xử lý → da_xu_ly ở MỌI nơi (màn + khôi phục)
        if (!x) continue;
        for (const t of ['su_kien', 'xu_ly', 'xac_nhan_tay']) if (d[t] !== undefined) x.dong[t] = d[t];
        them(x.nhom, x.dong);
      }
    });
  }
}

// D2 = I8 cho đơn mua thẻ / gói / lấy từ gói: chỉ gắn nhãn (không viết phép mới — I8 đã tính điểm theo tiền thật, DIEM-THAT-1)
async function ganNhanD2(dong) {
  const ma = [...new Set(Object.values(dong).flat().filter((l) => l.bat_bien === 'I8').map((l) => /^đơn (\S+): /.exec(l.mo_ta)?.[1]).filter(Boolean))];
  for (let i = 0; i < ma.length; i += 400) {
    const phan = ma.slice(i, i + 400);
    const the = new Set((await chiDoc(`SELECT o.code FROM pos_orders o WHERE o.code IN (${phan.map(() => '?').join(',')})
      AND (o.customer_package_id IS NOT NULL OR EXISTS (SELECT 1 FROM pos_order_items oi WHERE oi.order_id = o.id AND oi.product_id < 0)
        OR EXISTS (SELECT 1 FROM pos_customer_packages cp WHERE cp.order_id = o.id))`, phan)).map((r) => r.code));
    for (const l of Object.values(dong).flat()) {
      if (l.bat_bien === 'I8') { const c = /^đơn (\S+): /.exec(l.mo_ta)?.[1]; if (c && the.has(c)) l.nhan = 'D2'; }
    }
  }
}

/** `theoHo` (màn Đối soát): quán đã có hộ thứ hai → phần TIỀN là của hộ đang bán; bất biến vẫn chạy CẢ quán, dòng lệch ghi rõ hộ. */
async function chayDoiSoat({ kieu, ngay, tinHieu, theoHo = false } = {}, boBatBien = batBien()) {
  const ky = tinhKy(kieu, ngay);
  const l = { buoc: '', cau: 0, het: Date.now() + HAN.LUOT_DOI_SOAT_MS, tinHieu };
  console.log(`[DOISOAT] bat_dau ${kieu} ${ky.tu}`);
  return luotDS.run(l, () => chayLuot(l, kieu, ky, boBatBien, theoHo));
}

// Xếp MỘT dòng lệch vào nhóm do / can_xem / cu / da_xu_ly. ky = { tu, den } lọc theo kỳ (màn Đối soát); ky = null: toàn sổ (khôi phục sổ tiền).
// daXuLy (DOISOAT-XULY-1): dòng chủ quán đã đánh dấu xử lý → nhóm da_xu_ly, KHÔNG BAO GIỜ đỏ — MỘT vị từ cho mọi nơi đọc nhóm ĐỎ (chủ quán chốt).
function xepDong(ten, moTa, ngayDong, phamVi, gop, canXemTen, ky, daXuLy = false) {
  const n10 = ngayDong ? String(ngayDong).slice(0, 10) : null;
  const troi = !gop && !n10;   // không rõ ngày: ĐỎ ở mọi kỳ
  if (ky && !gop && phamVi === 'ky' && n10 && (n10 < ky.tu || n10 > ky.den)) return null;
  const apDung = AP_DUNG_TU[ten];
  const nhom = daXuLy ? 'da_xu_ly' : n10 && apDung && n10 < apDung ? 'cu' : !troi && canXemTen ? 'can_xem' : 'do';
  return { nhom, dong: { bat_bien: ten, mo_ta: moTa, ngay: n10, pham_vi: gop || phamVi === 'toan_so' ? 'toan_so' : 'ky' } };
}

/**
 * KHOIPHUC-1 (chủ quán Q1 = b): mọi bất biến (trừ BO_QUA, như màn Đối soát) trên TOÀN SỔ, đọc qua `doc` (khôi phục: tx.query — thấy dữ liệu chưa
 * commit), mỗi câu qua kiemChiDoc; xếp nhóm bằng CÙNG phanLoai + xepDong của màn Đối soát. KHOIPHUC-1b: thêm CÙNG danh sách PHEP_THEM của màn
 * (chayPhepThem — D1, DEN, CK, XNT, DC, SO), không lọc kỳ. Chạy tuần tự (trong giao dịch, không song song).
 */
async function lechToanSo(doc, boBatBien = batBien()) {
  const q = (sql, args = []) => { kiemChiDoc(sql); return doc(sql, args); };
  const nhom = { do: [], can_xem: [], cu: [], da_xu_ly: [] };
  for (const ten of Object.keys(boBatBien)) {
    if (BO_QUA[ten]) continue;
    for (const p of await phanLoai(ten, await boBatBien[ten](q, { thuc: true }), q)) {
      const x = xepDong(ten, p.moTa, p.ngay, p.phamVi, p.gop, CAN_XEM.has(ten), null);
      nhom[x.nhom].push(x.dong);
    }
  }
  await chayPhepThem(q, (ten, moTa, ngay, phamVi, gop, canXem, daXuLy) => xepDong(ten, moTa, ngay, phamVi, gop, canXem, null, daXuLy), (n, d) => nhom[n].push(d));
  return nhom;
}

async function chayLuot(l, kieu, ky, boBatBien, theoHo) {
  const t0 = Date.now();
  const ctx = { thuc: true };
  const bangBB = [];
  const dong = { do: [], can_xem: [], cu: [], da_xu_ly: [] };
  const dem = { do: 0, can_xem: 0, cu: 0, da_xu_ly: 0 };
  const them = (nhom, x) => { dem[nhom]++; if (dong[nhom].length < TRAN_DONG) dong[nhom].push(x); };
  const xep = (ten, moTa, ngayDong, phamVi, gop, canXemTen, daXuLy) => xepDong(ten, moTa, ngayDong, phamVi, gop, canXemTen, ky, daXuLy);
  for (const ten of Object.keys(boBatBien)) {
    if (BO_QUA[ten]) { bangBB.push({ ten, trang_thai: 'bo', ly_do: BO_QUA[ten] }); continue; }
    await buoc(l, ten, async () => {
      const dsLech = await boBatBien[ten](chiDoc, ctx);
      const toanSo = (KHOA[ten] || []).length > 0 && KHOA[ten].every(([, phamVi]) => phamVi === 'toan_so');
      bangBB.push({ ten, pham_vi: toanSo ? 'toan_so' : 'ky', trang_thai: RUT_GON.has(ten) ? 'rut_gon' : 'day_du' });
      for (const p of await phanLoai(ten, dsLech, chiDoc)) {
        const x = xep(ten, p.moTa, p.ngay, p.phamVi, p.gop, CAN_XEM.has(ten));
        if (x) them(x.nhom, x.dong);
      }
    });
  }
  await chayPhepThem(chiDoc, xep, them, (ten, f) => buoc(l, ten, async () => { bangBB.push({ ten, pham_vi: 'ky', trang_thai: 'day_du' }); await f(); }));
  await buoc(l, 'D2', () => ganNhanD2(dong));

  const ho = theoHo ? await buoc(l, 'ho', () => hoDangXem({ query: chiDoc })) : null;   // TRONG lượt: kho treo thì có hạn giờ, khách bỏ thì dừng
  const kq = { ket_qua: 'XANH', kieu, ...ky, hom_nay: getToday(), bat_bien: bangBB, tien: await buoc(l, 'tongHop', () => tongHop(ky.tu, ky.den, ho && ho.id)) };
  if (kieu === 'ngay') {
    kq.so_hd = await buoc(l, 'soHoaDonNgay', () => soHoaDonNgay(ky.tu, chiDoc));
    Object.assign(kq, await buoc(l, 'soKet', () => ketNgay(ky.tu)));
    // DONVI-1b: mỗi khay, mỗi ca đếm lệch một dòng (khay một hộ: một dòng như trước, không tên hộ)
    const lech = (k, ten, cuaHo = {}) => them('do', { bat_bien: 'KET', ngay: ky.tu, pham_vi: 'ky', ...cuaHo,
      mo_ta: `Két ${ten}${ky.tu}: đếm ${tien(k.so_dem)}, sổ ${tien(k.so_theo_so)}, lệch ${k.chenh > 0 ? '+' : '-'}${tien(Math.abs(k.chenh))}` });
    if (kq.ket_ho) for (const h of kq.ket_ho) for (const c of h.cac_ca.filter((x) => x.trang_thai === 'lech')) lech(c, `${h.ten_ho} ${c.luc.slice(11, 16)} `, ho ? { ho: { id: h.ho, ten: h.ten_ho } } : {});
    else if (kq.ket.trang_thai === 'lech') lech(kq.ket, '');
  }
  if (kieu === 'tuan') {
    // KENH-1b: tiền sàn chuyển về của tuần — đọc CHUNG bước sao_ke (danh sách bước của tuần không đổi). Một câu đọc dòng mới nhất mỗi kênh (cùng hàm
    // của báo cáo kênh); dự kiến về = tien.don_san (đơn sàn hoàn tất của tuần). Kênh có số chuyển mà không đơn vẫn hiện. Lệch > 1.000đ → dòng ĐỎ (Q2).
    const [sk, chuyen] = await buoc(l, 'sao_ke', () => Promise.all([
      chiDoc('SELECT * FROM pos_doi_soat_ghi WHERE loai = ? AND ky = ? ORDER BY id DESC LIMIT 1', ['sao_ke', ky.tu]),
      kenhDuLieu.chuyenTrongKhoang({ query: chiDoc }, ky.tu, ky.tu, null)]));
    kq.sao_ke = sk[0] || null;
    // DONVI-1c: sàn chuyển MỘT khoản cho cả quán → so với dự kiến về của cả quán, không phải của riêng hộ đang xem
    kq.san_tuan = sanTuan(ho ? await buoc(l, 'san_ca_quan', () => donSanCaQuan(ky)) : kq.tien.don_san, chuyen);
    for (const s of kq.san_tuan.filter((x) => x.do)) {
      them('do', { bat_bien: 'SAN', ngay: ky.tu, pham_vi: 'ky',
        mo_ta: `Sàn ${s.ten} tuần ${ky.tu}: chuyển ${tien(s.da_chuyen)}, dự kiến về ${tien(s.du_kien_ve)}, lệch ${s.lech > 0 ? '+' : s.lech < 0 ? '-' : ''}${tien(Math.abs(s.lech))}` });
    }
  }
  if (kieu === 'thang') kq.nhac_kho = NHAC_KHO;
  if (ho) { await buoc(l, 'gan_ho', () => ganHo(Object.values(dong).flat())); kq.ho = ho; }
  kq.do = dong.do; kq.can_xem = dong.can_xem; kq.cu = dong.cu; kq.da_xu_ly = dong.da_xu_ly;
  kq.cach_xu_ly = CACH_XU_LY;
  kq.so_luong = dem;
  kq.ket_qua = dem.do > 0 ? 'DO' : 'XANH';
  console.log(`[DOISOAT] ${kieu} ${ky.tu} · ${Date.now() - t0}ms · ${l.cau} câu`);   // GIAO-3 D4: đo trên Render thật (F-LOI-1); câu của RIÊNG lượt này
  return kq;
}

/** Đơn sàn hoàn tất của kỳ, cả quán, theo kênh (cùng vị từ vaoTien của báo cáo kênh). */
async function donSanCaQuan(ky) {
  const theo = new Map();
  for (const d of (await kenhDuLieu.donBaoCao({ query: chiDoc }, ky.tu, ky.den, null)).filter(kenhTinh.vaoTien)) {
    const g = theo.get(d.kenh_id) || { kenh_id: d.kenh_id, ten: d.ten, thu_tu: so(d.thu_tu), du_kien_ve: 0 };
    g.du_kien_ve += so(d.du_kien_ve);
    theo.set(d.kenh_id, g);
  }
  return [...theo.values()].sort((a, b) => a.thu_tu - b.thu_tu || a.kenh_id - b.kenh_id);
}

// DONVI-1c: dòng lệch của đơn nào → hộ của đơn đó. Khoá đọc từ mô tả (và mã báo tiền về `su_kien`), tra theo lô. Dòng nhắc nhiều đơn khác hộ → ghi cả hai tên.
// Dòng về khách / điểm / mã giảm không thuộc đơn nào → không ghi hộ (màn hiện "cả quán").
const HO_CUA_KHOA = [
  // sổ ví xét TRƯỚC: mô tả của nó kèm ghi chú người gõ, có thể nhắc mã đơn của hộ kia
  [(x) => x.mo_ta.matchAll(/sổ ví #(\d+)/g), `SELECT t.id AS k, ${hoVi('t.')} AS d FROM pos_balance_transactions t WHERE t.id`],
  [(x) => x.mo_ta.matchAll(/đơn (?:mua gói |mua thẻ )?([A-Z][A-Z0-9]*-[\w-]+)/g), 'SELECT code AS k, ho_id AS d FROM pos_orders WHERE code'],
  [(x) => x.mo_ta.matchAll(/đơn #(\d+)/g), 'SELECT id AS k, ho_id AS d FROM pos_orders WHERE id'],
  [(x) => x.mo_ta.matchAll(/gói #(\d+)/g), 'SELECT cp.id AS k, o.ho_id AS d FROM pos_customer_packages cp LEFT JOIN pos_orders o ON o.id = cp.order_id WHERE cp.id'],
  [(x) => x.mo_ta.matchAll(/phiên #(\d+)/g), 'SELECT id AS k, ho_id AS d FROM pos_phien_thanh_toan WHERE id'],
  [(x) => (x.su_kien ? [[null, String(x.su_kien)]] : []), "SELECT s.id AS k, p.ho_id AS d FROM pos_payos_su_kien s JOIN pos_phien_thanh_toan p ON p.ma_payos = s.ma_payos AND p.cach = 'payos' WHERE s.id"],
  // Tingee không thuộc phiên nào: khoá báo ghi hộ có khoá ký tin (tingee.docBao); tin không có mã giao dịch ('tin-la') không ghi hộ → không gán
  [(x) => (x.su_kien ? [[null, String(x.su_kien)]] : []), `SELECT id AS k, CASE WHEN khoa LIKE 'tingee:ho%:%' THEN CAST(SUBSTR(khoa, 10) AS INTEGER) ELSE 1 END AS d
    FROM pos_payos_su_kien WHERE khoa LIKE 'tingee:%' AND khoa NOT LIKE 'tingee:tin-la:%' AND id`],
];
async function ganHo(dong) {
  const ds = await hoDuLieu.dsHo({ query: chiDoc });
  let con = dong.filter((x) => !x.ho);
  for (const [lay, sql] of HO_CUA_KHOA) {
    const khoa = new Map(con.map((x) => [x, [...lay(x)].map((m) => m[1])]).filter(([, k]) => k.length));
    if (!khoa.size) continue;
    const ho = await lo((ph) => `${sql} IN (${ph})`)([...new Set([...khoa.values()].flat())], chiDoc);
    for (const [x, k] of khoa) {
      const id = [...new Set(k.filter((m) => ho.has(m)).map((m) => Number(ho.get(m)) || 1))].sort((a, b) => a - b);
      if (id.length) x.ho = { id: id.length === 1 ? id[0] : null, ten: id.map((n) => hoDuLieu.tenHo(ds, n)).join(' + ') };
    }
    con = con.filter((x) => !x.ho);
  }
}

// KENH-1b: tiền sàn chuyển về của một tuần — HỢP kênh có đơn sàn (donSan = tongHop().don_san) và kênh có số chuyển (dòng mới nhất). Hàm lệch chung kenh/tinh.
function sanTuan(donSan, chuyen) {
  const ds = new Map((donSan || []).map((d) => [d.kenh_id, { kenh_id: d.kenh_id, ten: d.ten, du_kien_ve: so(d.du_kien_ve) }]));
  for (const c of chuyen) if (!ds.has(c.kenh_id)) ds.set(c.kenh_id, { kenh_id: c.kenh_id, ten: c.ten, du_kien_ve: 0 });
  return [...ds.values()].map((d) => {
    const c = chuyen.find((x) => x.kenh_id === d.kenh_id);
    return c ? { ...d, da_chuyen: so(c.so_tien), ...kenhTinh.lechSan(c.so_tien, d.du_kien_ve), chua_ghi: false } : { ...d, da_chuyen: null, lech: null, do: false, chua_ghi: true };
  });
}

// ─── Ghi: kiểm đầu vào, rồi THÊM một dòng (không bao giờ sửa dòng cũ) ───
function kiemTraGhi(b = {}) {
  if (!['ket', 'sao_ke'].includes(b.loai)) throw loiDS(400, 'DOI_SOAT_LOAI_SAI', 'Loại ghi chỉ nhận ket hoặc sao_ke');
  const ghiChu = typeof b.ghi_chu === 'string' ? b.ghi_chu.trim().slice(0, 200) : null;
  if (!ngayHopLe(b.ky) || String(b.ky) > getToday()) throw loiDS(400, 'DOI_SOAT_KY_SAI', 'Ngày không đúng dạng YYYY-MM-DD hoặc ở tương lai');
  if (b.loai === 'sao_ke') {
    if (thuTrongTuan(b.ky) !== 1) throw loiDS(400, 'DOI_SOAT_KY_SAI', 'Sao kê ghi theo tuần: ngày phải là THỨ 2 của tuần');
    if (b.da_so !== 0 && b.da_so !== 1) throw loiDS(400, 'DOI_SOAT_DA_SO_SAI', 'Đã so sao kê chỉ nhận 0 hoặc 1');
    return { loai: 'sao_ke', ky: b.ky, so_tien: null, de_lai: null, da_so: b.da_so, ghi_chu: ghiChu };
  }
  const nguyen = (v) => Number.isInteger(v) && v >= 0 && v <= TRAN_KET;
  if (!nguyen(b.so_tien) || !nguyen(b.de_lai)) throw loiDS(400, 'DOI_SOAT_SO_TIEN_SAI', `Số tiền phải là số nguyên đồng từ 0 đến ${TRAN_KET.toLocaleString('vi-VN')}`);
  if (b.de_lai > b.so_tien) throw loiDS(400, 'DOI_SOAT_DE_LAI_SAI', 'Tiền để lại cho mai không được lớn hơn tiền đếm cuối ngày');
  if (![undefined, null, 'sua', 'moi'].includes(b.lan_dem)) throw loiDS(400, 'LAN_DEM_SAI', 'Chọn "Sửa số vừa đếm" hoặc "Đếm lần mới"');
  return { loai: 'ket', ky: b.ky, so_tien: b.so_tien, de_lai: b.de_lai, da_so: null, ghi_chu: ghiChu };
}

// <ghi-moi>
// DONVI-1b: quán hai khay — số vào ĐÚNG khay màn đang hiện (`khay`), không suy từ hộ đang bán: quầy đổi hộ trong lúc nhân viên đang đếm thì số vẫn của khay đó.
// Quán một khay → NULL như trước.
// DONVI-1c: `lan_dem` = nút người đếm bấm. 'sua' phải nói đang sửa lần nào (sua_lan) và lần đó còn là lần đếm mới nhất của khay trong ngày — điều kiện nằm
// NGAY trong câu ghi: hai người cùng sửa thì một người ghi được. Ngày của thời một khay không dùng lựa chọn (mỗi ngày một số, lần cuối thay lần trước như cũ).
async function ghiMoi(b, nguoi) {
  const d = kiemTraGhi(b);
  let ho = null, lanDem = null;
  const moc = d.loai === 'ket' ? await ketHo.mocHaiKhay(db.query) : null;
  if (moc) {
    ho = b.khay;
    if (!Number.isInteger(ho)) throw loiDS(409, 'KHAY_CHUA_RO', 'Quán đang dùng hai khay két — tải lại màn Đối soát rồi nhập số vào đúng khay');
    if (!(await ketHo.hoCoKhay(db.query, d.ky)).has(ho)) throw loiDS(409, 'KHAY_KHONG_CO', 'Hộ này chưa có khay két trong ngày đó — tải lại màn Đối soát');
    if (!ketHo.laMotKhay(d.ky, moc)) lanDem = b.lan_dem || null;
  }
  const sua = lanDem === 'sua';
  const kq = await db.run(`INSERT INTO pos_doi_soat_ghi (loai, ky, so_tien, de_lai, da_so, ghi_chu, nguoi, luc, ho_id, lan_dem) SELECT ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
    ${sua ? `WHERE ? = (SELECT MAX(id) FROM pos_doi_soat_ghi WHERE loai = 'ket' AND ky = ? AND ${hoDong()} = ?)` : ''}`,
    [d.loai, d.ky, d.so_tien, d.de_lai, d.da_so, d.ghi_chu, nguoi, getNow(), ho, lanDem, ...(sua ? [Number(b.sua_lan) || 0, d.ky, ho] : [])]);
  if (kq.changes !== 1) throw loiDS(409, 'LAN_DEM_DA_KHAC', 'Lần đếm này đã có số mới hơn — tải lại màn Đối soát rồi chọn lại');
  return Number(kq.lastInsertRowid);
}
// </ghi-moi>

module.exports = { chayDoiSoat, ganHo, ghiMoi, ketNgay, HAN, kiemTraGhi, tinhKy, tienTheoSo, cauDongTienSo, tongHop, soSach, tienNap, lechToanSo, AP_DUNG_TU, TRAN_KET, get BAT_BIEN() { return batBien(); } };
