/**
 * GIẢ LẬP QUẦY (TU-CHAY-4) — 22 bất biến sổ sách (LAM-TRON-1 thêm I21, KENH-1b thêm I22, CT-1b thêm I23). SQL CHỈ ĐỌC trên kho tạm.
 *
 * Mỗi hàm I<n>(q, ctx) trả mảng chuỗi mô tả dòng lệch — rỗng = đạt. Mô tả phải
 * ỔN ĐỊNH (có mã đơn, số tiền) vì chay.js chỉ in lần đầu một lệch xuất hiện.
 * Câu SQL viết từ schema THẬT (database.js) và code thật — xem ke_hoach.md mục 3.
 *
 * I8 MÔ TẢ LUẬT ĐIỂM HIỆN TẠI (P22-23, chủ quán chốt 02.10 + 13.10.2026): điểm CHỈ khi
 * đơn đã thu đủ (payment_status 'paid'); đơn giảm Flash 0 điểm, kể cả nhận bằng mã bill;
 * đơn đã huỷ: tổng điểm của đơn (earn + dòng trừ) = 0 (P24 — huỷ / xoá ghi dòng 'adjust' gắn đơn; dòng 'adjust' CÓ order_id
 * dành RIÊNG cho việc trừ điểm theo đơn: huỷ / xoá (P24) và tiền của đơn trả vào tài khoản — duyệt hoàn, đền bù, kết thúc gói có hoàn (NAP-1 —
 * chủ quán 06.11: đơn chưa huỷ giữ điểm = điểm − ceil(điểm × TỔNG sổ ví 'refund' + 'compensation' của đơn / tiền tính điểm)); việc khác đừng dùng lẫn). Dữ liệu cũ chỉ được tha ở Đối soát thật (ctx.thuc): đơn chưa thu có điểm theo
 * luật trước, tạo trước DIEM_KHI_THU_TU; đơn huỷ trước HUY_TRU_DIEM_TU giữ điểm theo trạng thái tiền lúc huỷ HOẶC đã về 0.
 * NAP-1 (đổi DIEM-THAT-1): điểm gốc = floor(tiền tính điểm / per), tiền tính điểm = max(0, round(min(tiền mặt + CK + ví + ví mẹ, total) − phí giao));
 * đơn NẠP (dòng hàng product_id ≤ −2000000) đúng luật = 0 điểm. Công thức RIÊNG, không gọi server/utils/diemThat.js (trọng tài không dùng chung
 * lỗi với code). Đối soát thật: đơn tạo trước DIEM_VI_TU nhận thêm luật DIEM-THAT-1 (không tính ví), trước DIEM_THAT_TU nhận cả total/per.
 */

// Chép wallets.js (không require). Bộ kiểm nhóm S so khớp hai bản — sửa một bên là đỏ. VI-QUA-1: hai loại quà chào mừng. XOA-TK-1: xoa_tai_khoan.
// LAM-TRON-1: tien_le (phần lẻ làm tròn tiền mặt vào ví lúc bán), tien_thua (nhận qua mã bill — 1b).
const LOAI_TINH_VAO_VI = ['topup', 'purchase', 'refund', 'adjust', 'compensation', 'qua_chao_mung', 'qua_het_han', 'gift_card', 'xoa_tai_khoan', 'tien_le', 'tien_thua'];
// P22-23: ngày đầu luật "thu đủ mới có điểm" chạy trọn = ngày gộp + 1 (khuôn AP_DUNG_TU của doiSoat.js). Chat sửa đúng ngày lúc duyệt PR.
const DIEM_KHI_THU_TU = '2026-10-23';
// P24: ngày đầu "huỷ đơn trừ điểm" chạy trọn (ghi tạm — chat sửa đúng ngày gộp + 1 lúc duyệt PR).
const HUY_TRU_DIEM_TU = '2026-10-26';
// DIEM-THAT-1: ngày đầu "điểm chỉ trên tiền khách trả thật" chạy trọn (ghi tạm — chat sửa đúng ngày gộp + 1 lúc duyệt PR).
const DIEM_THAT_TU = '2026-10-27';
// NAP-1: ngày đầu "trả bằng ví có điểm" chạy trọn (ghi tạm — chat sửa đúng ngày gộp + 1 lúc duyệt PR).
const DIEM_VI_TU = '2026-11-08';
const THE_TU = -1000000;   // DIEM-MON-1: dòng thẻ hạng product_id ≤ THE_TU, dòng gói trả trước giữa THE_TU và 0 (chép server/utils/diemThat.js ID_THE_TU)
const NAP_TU = -2000000;   // dòng hàng gói nạp: product_id ≤ NAP_TU (chép server/utils/viKhach.js ID_NAP_TU — trọng tài không require server)
const IN = (ds) => ds.map((t) => `'${t}'`).join(', ');
const so = (x) => Number(x || 0);
const tien = (x) => so(x).toLocaleString('vi-VN') + 'đ';
// Dòng hoàn KHÔNG phải tiền đã chi từ ví (I11, I18): phần tiền mặt / CK đưa vào ví — đơn mua gói (P26c) và huỷ đơn (HUY-1, wallets.js ghiHoan).
const NGOAI_VI = "('hoan_goi', 'huy_tien_mat', 'huy_ck')";
// HOAN-TIEN-2: cấu trúc kho cho I8 + I19 đọc MỘT câu mỗi lượt, giữ trong ctx (dùng chung giữa các bất biến của một lượt — Đối soát H2 khoá
// số câu SQL). qua: bước 061 (pos_orders.qua_amount) · tron: bước 090 (pos_orders.lam_tron) · hoan: bước 093 (sổ pos_hoan_tien).
async function cauTruc(q, ctx = {}) {
  if (!ctx.cauTrucKho) {
    const r = (await q(`SELECT SUM(name = 'pos_orders' AND sql LIKE '%qua_amount%') AS qua, SUM(name = 'pos_orders' AND sql LIKE '%lam_tron%') AS tron,
      SUM(name = 'pos_hoan_tien') AS hoan FROM sqlite_master WHERE type = 'table'`))[0] || {};
    ctx.cauTrucKho = { qua: so(r.qua) > 0, tron: so(r.tron) > 0, hoan: so(r.hoan) > 0 };
  }
  return ctx.cauTrucKho;
}

const BAT_BIEN = {
  // I1 — mã bill chỉ dùng trên đơn đã thu, chưa huỷ. Huỷ/hoàn SAU lúc dùng là hợp lệ (>= vì getNow theo giây).
  // Nhánh 'refunded': KB13 (P26b) phủ — dùng mã rồi hoàn qua yêu cầu + duyệt. Đổi nhánh này thành false → KB13 → I1 lệch
  // (viec/P26b/dot_bien.py chạy thử). KB12 KHÔNG phủ (không dùng mã).
  // HOAN-TIEN-2 (Q9): đơn hoàn hết qua sổ hoàn có duyệt (pos_hoan_tien) → lúc hoàn = khoản hoàn CUỐI (khoản đưa đơn sang 'refunded'). Không có lúc hoàn
  // nào (NULL) là LỆCH — trước đây String(null) = 'null' lớn hơn mọi ngày nên phép so lặng lẽ cho qua.
  async I1(q, ctx = {}) {
    const { hoan: coHoan } = await cauTruc(q, ctx);
    const lucMoi = coHoan ? '(SELECT MAX(h.luc) FROM pos_hoan_tien h WHERE h.order_id = o.id)' : 'NULL';
    const ds = await q(`SELECT s.code, o.code AS don, o.status, o.payment_status, o.cancelled_at,
        MIN(COALESCE(s.claimed_at, '9999'), COALESCE(s.diem_nhan_luc, '9999'), COALESCE(s.nhap_luc, '9999')) AS luc_dung,
        COALESCE((SELECT MAX(r.processed_at) FROM pos_refund_requests r WHERE r.order_id = o.id AND r.status = 'approved'), ${lucMoi}) AS luc_hoan
      FROM pos_signup_codes s JOIN pos_orders o ON o.id = s.order_id
      WHERE s.claimed_at IS NOT NULL OR s.diem_nhan_luc IS NOT NULL OR s.nhap_luc IS NOT NULL`);
    return ds.filter((r) => !(r.payment_status === 'paid' && (r.status === 'completed'
      || (r.status === 'cancelled' && String(r.cancelled_at) >= String(r.luc_dung))
      || (r.status === 'refunded' && r.luc_hoan != null && String(r.luc_hoan) >= String(r.luc_dung)))))
      .map((r) => `mã ${r.code} đã dùng trên đơn ${r.don} (${r.status} · ${r.payment_status})`);
  },
  // I2 — không có mã bill CHƯA dùng mồ côi (không gắn đơn, hoặc đơn không còn). P26c (H5): xoá đơn giữ mã ĐÃ dùng làm vết.
  async I2(q) {
    const ds = await q(`SELECT s.code, s.order_id FROM pos_signup_codes s LEFT JOIN pos_orders o ON o.id = s.order_id
      WHERE o.id IS NULL AND s.claimed_at IS NULL AND s.diem_nhan_luc IS NULL AND s.nhap_luc IS NULL`);
    return ds.map((r) => `mã ${r.code} mồ côi (order_id ${r.order_id})`);
  },
  // I3 — không có đơn ở trạng thái lạ; trạng thái tiền khớp số nợ.
  async I3(q) {
    const ds = await q(`SELECT code, status, payment_status, debt_amount FROM pos_orders
      WHERE COALESCE(payment_status, '') NOT IN ('paid', 'partial', 'pending')
         OR COALESCE(status, '') NOT IN ('completed', 'cancelled', 'refunded')
         OR (payment_status = 'paid' AND COALESCE(debt_amount, 0) <> 0)
         OR (payment_status IN ('partial', 'pending') AND COALESCE(debt_amount, 0) <= 0)`);
    return ds.map((r) => `đơn ${r.code}: ${r.status} · ${r.payment_status} · nợ ${tien(r.debt_amount)}`);
  },
  // I4 — số dư ví = tổng các dòng sổ thuộc danh sách trắng. NAP-1: ngăn thưởng ví = tổng phần thưởng của cùng các dòng, 0 ≤ thưởng ≤ số dư
  // (tiền nạp = số dư − thưởng không âm). Mô tả luôn mở đầu "ví <sđt>: số dư" (khoá ngày KHOA.I4 của doiSoat.js).
  async I4(q) {
    // VI-QUA-1: kho đã chạy bước 061 → ngăn quà ví = tổng phần quà của cùng các dòng, 0 ≤ quà ≤ số dư − thưởng (tiền nạp không âm).
    const coQua = so((await q(`SELECT COUNT(*) AS n FROM sqlite_master WHERE type = 'table' AND name = 'pos_wallets' AND sql LIKE '%qua_het_han%'`))[0]?.n);
    const ds = await q(`SELECT p.phone, w.balance, w.thuong, ${coQua ? 'w.qua' : '0'} AS qua,
        ${coQua ? `(SELECT COALESCE(SUM(t.qua), 0) FROM pos_balance_transactions t
          WHERE t.customer_phone = p.phone AND t.type IN (${IN(LOAI_TINH_VAO_VI)}))` : '0'} AS qua_so,
        (SELECT COALESCE(SUM(t.amount), 0) FROM pos_balance_transactions t
          WHERE t.customer_phone = p.phone AND t.type IN (${IN(LOAI_TINH_VAO_VI)})) AS so_sach,
        (SELECT COALESCE(SUM(t.thuong), 0) FROM pos_balance_transactions t
          WHERE t.customer_phone = p.phone AND t.type IN (${IN(LOAI_TINH_VAO_VI)})) AS thuong_so
      FROM (SELECT phone FROM pos_wallets UNION
            SELECT customer_phone FROM pos_balance_transactions WHERE type IN (${IN(LOAI_TINH_VAO_VI)})) p
      LEFT JOIN pos_wallets w ON w.phone = p.phone`);
    return ds.flatMap((r) => {
      const l = [];
      if (Math.abs(so(r.balance) - so(r.so_sach)) > 0.5) l.push(`ví ${r.phone}: số dư ${tien(r.balance)} ≠ sổ ${tien(r.so_sach)}, lệch ${tien(so(r.balance) - so(r.so_sach))}`);
      if (Math.abs(so(r.thuong) - so(r.thuong_so)) > 0.5 || so(r.thuong) < 0 || so(r.thuong) > so(r.balance) + 0.5) {
        l.push(`ví ${r.phone}: số dư ${tien(r.balance)}, thưởng nạp ${tien(r.thuong)} (sổ ${tien(r.thuong_so)}) — thưởng phải = sổ và trong 0…số dư`);
      }
      if (Math.abs(so(r.qua) - so(r.qua_so)) > 0.5 || so(r.qua) < 0 || so(r.qua) > so(r.balance) - so(r.thuong) + 0.5) {
        l.push(`ví ${r.phone}: số dư ${tien(r.balance)}, quà chào mừng ${tien(r.qua)} (sổ ${tien(r.qua_so)}) — quà phải = sổ và trong 0…số dư − thưởng`);
      }
      return l;
    });
  },
  // I5 — không có loại dòng ví lạ. debt_payment là loại đã biết, KHÔNG tính vào ví (wallets.js:236).
  async I5(q) {
    const ds = await q(`SELECT type, COUNT(*) AS n FROM pos_balance_transactions
      WHERE type NOT IN (${IN([...LOAI_TINH_VAO_VI, 'debt_payment'])}) GROUP BY type`);
    return ds.map((r) => `loại dòng ví lạ "${r.type}": ${r.n} dòng`);
  },
  // I6 — mỗi đơn thu đúng một lần: tiền mặt + CK + ví + ví mẹ + nợ còn lại + tiền sàn thu hộ (san_tra — đơn sàn KENH-1a; đơn quầy 0 / NULL)
  // = tổng đơn (±1đ như orders.js POST /: `Math.abs(paymentSum - total) > 1`). Luật riêng của đơn sàn (cột quầy = 0, san_tra = tổng…) canh ở I22.
  async I6(q) {
    const ds = await q(`SELECT code, total, COALESCE(cash_amount, 0) + COALESCE(transfer_amount, 0) + COALESCE(balance_amount, 0)
      + COALESCE(parent_balance_amount, 0) + COALESCE(debt_amount, 0) + COALESCE(san_tra, 0) AS da_ghi FROM pos_orders`);
    return ds.filter((r) => Math.abs(so(r.da_ghi) - so(r.total)) > 1)
      .map((r) => `đơn ${r.code}: đã ghi ${tien(r.da_ghi)} ≠ tổng ${tien(r.total)}, lệch ${tien(so(r.da_ghi) - so(r.total))}`);
  },
  // I7 — KHO-3a: bán trừ kho POS (SX đã ngắt). Mỗi đơn có món thật (product_id > 0) ↔ ĐÚNG MỘT phiếu bán (PS su_co 'ban_hang', don_hang_id).
  // Đơn còn hiệu lực: phiếu da_duyet; đơn huỷ: phiếu huy — trừ "đồ đã pha bỏ đi" (da_duyet + ghi_chu hao hụt); phiếu của đơn đã xoá: huy.
  // Món làm sẵn: phiếu bán trừ ĐÚNG Σ SL của món trong đơn. Không lô thành phẩm nào âm (lưới B3c: không bao giờ ghi âm thành phẩm).
  async I7(q) {
    const lech = [];
    const don = await q('SELECT o.id, o.code, o.status FROM pos_orders o WHERE EXISTS (SELECT 1 FROM pos_order_items i WHERE i.order_id = o.id AND i.product_id > 0)');
    const phieu = await q("SELECT id, don_hang_id, trang_thai, ghi_chu FROM kho_phieu WHERE su_co = 'ban_hang'");
    const theoDon = new Map();
    for (const p of phieu) theoDon.set(so(p.don_hang_id), [...(theoDon.get(so(p.don_hang_id)) || []), p]);
    for (const d of don) {
      const ds = theoDon.get(so(d.id)) || [];
      if (ds.length !== 1) { lech.push(`đơn ${d.code}: ${ds.length} phiếu bán (phải đúng 1)`); continue; }
      const can = d.status === 'cancelled' && !/hao hụt/.test(ds[0].ghi_chu || '') ? 'huy' : 'da_duyet';
      if (ds[0].trang_thai !== can) lech.push(`đơn ${d.code} (${d.status}): phiếu bán ${ds[0].trang_thai}, phải ${can}`);
    }
    const coDon = new Set(don.map((d) => so(d.id)));
    for (const p of phieu) if (!coDon.has(so(p.don_hang_id)) && p.trang_thai !== 'huy') lech.push(`phiếu bán #${p.id} của đơn #${p.don_hang_id} không còn — vẫn ${p.trang_thai}`);
    const sai = await q(`SELECT o.code, i.product_id, SUM(i.quantity) AS sl, (SELECT -COALESCE(SUM(d.so_luong), 0) FROM kho_phieu_dong d
        JOIN kho_phieu p ON p.id = d.phieu_id WHERE p.don_hang_id = o.id AND p.su_co = 'ban_hang' AND d.san_pham_id = i.product_id) AS tru
      FROM pos_orders o JOIN pos_order_items i ON i.order_id = o.id JOIN kho_san_pham s ON s.pos_product_id = i.product_id AND s.kieu = 'lam_san'
      GROUP BY o.id, i.product_id`);
    for (const r of sai) if (Math.abs(so(r.sl) - so(r.tru)) > 1e-9) lech.push(`đơn ${r.code}: món #${r.product_id} bán ${so(r.sl)}, phiếu bán trừ ${so(r.tru)}`);
    const lo = await q(`SELECT l.id, (SELECT COALESCE(SUM(d.so_luong), 0) FROM kho_phieu_dong d JOIN kho_phieu p ON p.id = d.phieu_id
      WHERE d.lo_id = l.id AND p.trang_thai = 'da_duyet' AND p.loai <> 'DH') AS con FROM kho_lo l WHERE l.san_pham_id IS NOT NULL`);
    for (const l of lo) if (so(l.con) < -1e-9) lech.push(`lô thành phẩm #${l.id} âm ${so(l.con)}`);
    return lech;
  },
  // I8 — điểm mỗi đơn đúng luật HIỆN TẠI. g = floor(tiền thật/per) (DIEM-THAT-1; luật cũ gCu = floor(total/per)), k = hệ số. Có điểm lúc bán / lúc thu đủ (orders.js tinhDiemDon):
  // tích điểm bật, có SĐT, total > 0, không Flash, ĐÃ THU ĐỦ. Nhận điểm mã bill (signup-codes.js nhanDiemMaBill): Flash → 0;
  // g + round(g×(k−1)) nếu đơn đã có điểm, round(g×k) nếu chưa. ctx.thuc + đơn tạo trước DIEM_KHI_THU_TU: khớp luật cũ (không xét
  // thu đủ, không xét Flash khi nhận mã) cũng đạt. Giả lập (không ctx.thuc) tạo đơn bằng giờ thật → luôn luật mới.
  async I8(q, ctx = {}) {
    const cfg = Object.fromEntries((await q(`SELECT key, value FROM pos_settings
      WHERE key IN ('loyalty_enabled', 'loyalty_earn_per_amount', 'nhandiem_he_so')`)).map((r) => [r.key, r.value]));
    const per = Number(cfg.loyalty_earn_per_amount);
    const k = Number(cfg.nhandiem_he_so) >= 1 ? Number(cfg.nhandiem_he_so) : 2;
    // NAP-1: đơn nạp nhận theo dòng hàng. Kho không có bảng pos_order_items (kho dữ liệu tay của thu_gia_lap.js) thì không thể có đơn nạp → 0.
    const coMon = so((await q("SELECT COUNT(*) AS n FROM sqlite_master WHERE type = 'table' AND name = 'pos_order_items'"))[0]?.n);
    const napSql = coMon ? `o.id IN (SELECT order_id FROM pos_order_items WHERE product_id <= ${NAP_TU})` : '0';
    // Cùng lý do: kho dữ liệu tay không có sổ ví → không đơn nào có tiền trả vào tài khoản (hoan = 0).
    const coSo = so((await q("SELECT COUNT(*) AS n FROM sqlite_master WHERE type = 'table' AND name = 'pos_balance_transactions'"))[0]?.n);
    // DIEM-MON-1: kho đã chạy bước 024 (pos_orders có tien_hang_diem — cùng bước thêm pos_order_items.tich_diem) → đọc phần tiền tích điểm đã
    // lưu, cờ dòng gói và tiền đền của món tắt. Kho dữ liệu tay (không cột) → như trước.
    // LAM-TRON-1b: CÙNG câu dò bước 095 (pos_signup_codes.nhap_kq) — không thêm câu SQL (DOI-SOAT-1 H2 canh số câu).
    const ctMon = (await q(`SELECT SUM(name = 'pos_orders' AND sql LIKE '%tien_hang_diem%') AS md, SUM(name = 'pos_signup_codes' AND sql LIKE '%nhap_kq%') AS nk,
        SUM(name = 'pos_order_items' AND sql LIKE '%gia_ct%') AS gc,
        SUM(name = 'pos_order_items' AND sql LIKE '%combo_so%') AS cb FROM sqlite_master WHERE type = 'table'`))[0] || {};   // CT-1b: + bước 102 (gia_ct), COMBO-1c: + bước 130 (combo_so), cùng câu
    const coMonDiem = so(ctMon.md);
    // VI-QUA-1 (B5): kho đã chạy bước 061 (pos_orders.qua_amount + sổ ví cột qua) → phần trả bằng quà không có điểm, phần quà trả lại không trừ điểm.
    // HOAN-TIEN-2: kho đã chạy bước 093 (sổ pos_hoan_tien) → khoản hoàn tiền mặt / CK có duyệt là tiền trả lại không gắn dòng (như duyệt hoàn cũ); 'vao_vi' đã ở sổ ví.
    const { qua: coQuaCot, hoan: coHoanNgoai } = await cauTruc(q, ctx);
    const coQua = coSo && coQuaCot;
    const truQua = coQua ? ' - qua' : '';
    // LAM-TRON-1b: kho đã chạy bước 095 (pos_signup_codes.nhap_kq) → mã nhận qua cửa App mới lưu hệ số đã dùng (1 khi SĐT đã nhận lần đầu / nhân điểm tắt). Chỉ
    // mã nhận ĐIỂM qua cửa mới (diem > 0) — mã nhận điểm cửa cũ rồi nhập tiền thừa qua cửa mới (diem 0) vẫn theo k.
    const coNhap = so(ctMon.nk);
    const hsNhap = coNhap ? ", MAX(CASE WHEN nhap_luc IS NOT NULL AND json_extract(nhap_kq, '$.diem') > 0 THEN json_extract(nhap_kq, '$.he_so') END) AS hs" : ', NULL AS hs';
    // Soát vòng 2: gộp sổ hoàn MỘT lần rồi JOIN (DOI-SOAT-1: không câu lồng theo order_id). `ngoai` = tiền mặt / CK (không ở sổ ví); `duyet` = mọi khoản
    // hoàn có duyệt, CẢ 'vao_vi' — cả 3 cách trừ điểm không âm (hoan/duLieu.js thucHien → truDiemHoan khongAm) → phần dung sai dưới tính trên `duyet`.
    const ngoai = coHoanNgoai ? 'COALESCE(hd.ngoai, 0)' : '0';
    const noiHoan = coHoanNgoai ? `LEFT JOIN (SELECT order_id, SUM(CASE WHEN cach <> 'vao_vi' THEN so_tien ELSE 0 END) AS ngoai, SUM(so_tien) AS duyet
        FROM pos_hoan_tien GROUP BY order_id) hd ON hd.order_id = o.id` : '';
    const cotMonDiem = coMonDiem ? 'o.tien_hang_diem AS thd, gi.goi_bat, COALESCE(dn.den_tat, 0) AS den_tat, COALESCE(dn.den_them, 0) AS den_them, COALESCE(hl.n, 0) AS hs_la'
      : 'NULL AS thd, NULL AS goi_bat, 0 AS den_tat, 0 AS den_them, 0 AS hs_la';
    // DIEM-HESO-2 (soát 1 — quy tắc đối soát của hệ số): cờ dòng chỉ được NULL / 0 / 1 … HE_SO_DIEM_TRAN bước 0,5 (DIEM-HESO-3) và tiền hàng tính điểm đã
    // lưu không vượt HE_SO_DIEM_TRAN × tiền hàng — sai thì báo lệch ngay cả khi bảng điểm khớp tien_hang_diem (I8 dưới tin số đã lưu). Trần chép riêng (trọng tài).
    const HE_SO_DIEM_TRAN = 10;
    // DIEM-HESO-2/3: dòng đơn bật mang hệ số lúc bán trong tich_diem (1,5 … 10). Đền gắn mã món → phần nhân thêm = round(đền của mã × Σ giá × (hệ số − 1) / Σ giá)
    // trên dòng ly mang mã đó + topping của ly (giá = flash || hạng || giá chương trình || giá). Chép riêng (trọng tài), không gọi diemThat.js. Đơn cũ (cờ ≤ 1) → 0.
    // CT-1b: + giá chương trình (gia_ct — 0 của món miễn giữ nguyên, không NULLIF), cùng thứ tự với giaHang.giaDong.
    const giaDong = `COALESCE(NULLIF(i.flash_unit_price, 0), NULLIF(i.tier_unit_price, 0), ${so(ctMon.gc) ? 'i.gia_ct, ' : ''}i.unit_price, 0) * i.quantity`;
    // COMBO-1c: tiền đền của mã chia theo giá dòng ly / topping — phần dòng TẮT (den_tat) = round(đền × Σ giá dòng tắt / Σ giá), như phần nhân thêm; trước đây tính cả
    // hoặc không theo cờ dòng ly → báo oan ly có topping khác cờ. Món trong combo không đền riêng → chỉ dòng LẺ (kho chưa có cột combo_so → mọi dòng là lẻ).
    const noiMonDiem = coMonDiem ? `LEFT JOIN (SELECT order_id, MIN(COALESCE(tich_diem, 1)) AS goi_bat FROM pos_order_items
        WHERE product_id < 0 AND product_id > ${THE_TU} GROUP BY order_id) gi ON gi.order_id = o.id
      LEFT JOIN (SELECT l.order_id, SUM(CASE WHEN m.tong > 0 THEN ROUND(1.0 * l.n * m.tat / m.tong) WHEN m.co_tat THEN l.n ELSE 0 END) AS den_tat,
          SUM(CASE WHEN m.tong > 0 THEN ROUND(1.0 * l.n * m.them / m.tong) ELSE 0 END) AS den_them
        FROM (SELECT order_id, product_code, SUM(refund_amount) AS n FROM pos_damage_logs WHERE action = 'refund' GROUP BY order_id, product_code) l
        JOIN (SELECT ly.order_id, ly.product_code, SUM(${giaDong}) AS tong, SUM(CASE WHEN i.tich_diem = 0 THEN ${giaDong} ELSE 0 END) AS tat, MAX(COALESCE(i.tich_diem, 1) = 0) AS co_tat,
            SUM(CASE WHEN i.tich_diem > 1 THEN ${giaDong} * (i.tich_diem - 1) ELSE 0 END) AS them
          FROM pos_order_items ly JOIN pos_order_items i ON i.order_id = ly.order_id AND (i.id = ly.id OR i.dong_cha_id = ly.id)
          WHERE ly.dong_cha_id IS NULL${so(ctMon.cb) ? ' AND ly.combo_so IS NULL' : ''} GROUP BY ly.order_id, ly.product_code) m ON m.order_id = l.order_id AND m.product_code = l.product_code
        GROUP BY l.order_id) dn ON dn.order_id = o.id
      LEFT JOIN (SELECT order_id, COUNT(*) AS n FROM pos_order_items WHERE tich_diem IS NOT NULL
        AND tich_diem <> 0 AND (tich_diem < 1 OR tich_diem > ${HE_SO_DIEM_TRAN} OR tich_diem * 2 <> CAST(tich_diem * 2 AS INTEGER)) GROUP BY order_id) hl ON hl.order_id = o.id` : '';
    // DOI-SOAT-1: gộp trước rồi JOIN (không câu lồng theo order_id — pos_signup_codes.order_id không chỉ mục: 20.000 đơn mất 12 s).
    const ds = await q(`SELECT o.code, o.total, o.cash_amount, o.transfer_amount, o.shipping_fee, o.balance_amount, o.parent_balance_amount, o.customer_phone, COALESCE(o.flash_discount, 0) AS flash, o.payment_status, o.created_at,
        o.status, o.cancelled_at, ${napSql} AS nap, ${coQua ? 'COALESCE(o.qua_amount, 0)' : '0'} AS qua,
        COALESCE(t.diem, 0) AS diem, COALESCE(s.n, 0) AS da_nhan, s.hs AS hs_nhap, COALESCE(h.hoan, 0) + ${ngoai} AS hoan, COALESCE(h.hoan_r, 0) + ${ngoai} AS hoan_r, ${cotMonDiem},
        ${coHoanNgoai ? 'COALESCE(hd.duyet, 0)' : '0'} AS hoan_duyet
      FROM pos_orders o
      ${noiHoan}
      LEFT JOIN (SELECT order_id, SUM(points) AS diem FROM pos_point_transactions GROUP BY order_id) t ON t.order_id = o.id
      LEFT JOIN (SELECT order_id, COUNT(*) AS n${hsNhap} FROM pos_signup_codes WHERE diem_nhan_luc IS NOT NULL GROUP BY order_id) s ON s.order_id = o.id
      ${coSo ? `LEFT JOIN (SELECT order_id, SUM(amount${truQua}) AS hoan, SUM(CASE WHEN type = 'refund' THEN amount${truQua} ELSE 0 END) AS hoan_r
        FROM pos_balance_transactions WHERE type IN ('refund', 'compensation') GROUP BY order_id) h ON h.order_id = o.id`
    : 'LEFT JOIN (SELECT NULL AS order_id, 0 AS hoan, 0 AS hoan_r) h ON 0'}
      ${noiMonDiem}`);
    const lech = ds.flatMap((r) => {
      const vi = so(r.balance_amount) + so(r.parent_balance_amount) - so(r.qua);   // VI-QUA-1: phần quà không là tiền khách trả
      const traDon = Math.max(0, Math.round(Math.min(so(r.cash_amount) + so(r.transfer_amount) + vi, so(r.total)) - so(r.shipping_fee)));
      // DIEM-MON-1: tiền trả × phần tiền hàng của dòng bật đã lưu lúc bán / tiền hàng; NULL = đơn cũ.
      const hang = so(r.total) - so(r.shipping_fee);
      const tienDiem = r.thd == null ? traDon : hang > 0 ? Math.round((traDon * so(r.thd)) / hang) : 0;
      const g = Math.floor(tienDiem / per);
      const gThat = Math.floor(Math.max(0, Math.round(Math.min(so(r.cash_amount) + so(r.transfer_amount), so(r.total) - vi) - so(r.shipping_fee))) / per);
      const gCu = Math.floor(so(r.total) / per);
      const diemDung = (luatCu, goc) => {
        const coDiem = cfg.loyalty_enabled === 'true' && !!r.customer_phone && so(r.total) > 0 && so(r.flash) === 0 && goc > 0
          && (luatCu || r.payment_status === 'paid');
        if (!so(r.da_nhan)) return coDiem ? goc : 0;
        if (!luatCu && so(r.flash) > 0) return 0;
        // LAM-TRON-1b: cửa App mới — hệ số đã lưu CHỈ được là 1 hoặc k (lệch khác → NaN → báo lệch).
        const kk = r.hs_nhap == null ? k : [1, k].includes(Number(r.hs_nhap)) ? Number(r.hs_nhap) : NaN;
        return coDiem ? goc + Math.round(goc * (kk - 1)) : Math.round(goc * kk);
      };
      // Huỷ trước mốc (hoặc dữ liệu cũ không cancelled_at): ngày gộp lẫn hai luật → nhận cả "giữ điểm" (cũ) lẫn tổng 0 (P24).
      const huyCu = ctx.thuc && r.status === 'cancelled' && (r.cancelled_at == null || String(r.cancelled_at) < HUY_TRU_DIEM_TU);
      const dungBan = (r.status === 'cancelled' && !huyCu) || so(r.nap) ? 0 : diemDung(false, g);   // NAP-1: đơn nạp 0 điểm
      // NAP-1 (chủ quán 06.11): đơn CHƯA HUỶ có tiền trả vào tài khoản (duyệt hoàn, đền bù, kết thúc gói có hoàn — sổ ví 'refund' +
      // 'compensation' của đơn, cộng dồn) giữ điểm phần còn lại: trừ ceil(điểm × tổng tiền trả / tiền tính điểm), không quá điểm. Đơn huỷ: về 0
      // ở trên. Chép riêng (trọng tài), không gọi diemThat.js. DIEM-MON-1 (CÁCH 2): đền món tắt / hoàn gói tắt không trừ; đền món bật / hoàn gói bật
      // tính đủ; 'refund' của đơn không gói (duyệt hoàn) quy theo PHẦN CÒN LẠI sau đền (Q4 = a: × (tiền tính điểm − đền bật) / (tiền trả − đền)).
      const den = so(r.hoan) - so(r.hoan_r);
      const coGoi = r.goi_bat != null;
      const denBat = den - Math.min(den, so(r.den_tat)) + so(r.den_them);   // DIEM-HESO-2: đền món bật theo hệ số lúc bán
      // Soát vòng 2: tiền hoàn quy đổi là phân số tu / mau — ceil bằng số nguyên lớn, không qua số thực.
      const N = (x) => BigInt(Number.isFinite(x) ? Math.round(x) : 0);   // chặn NaN / Infinity (cài đặt điểm 0 / rỗng) → không sập (soát vòng 3)
      const conTra = traDon - den, mau = !coGoi && conTra > 0 ? conTra : 1;
      const tu = N(denBat + (coGoi && so(r.goi_bat) !== 0 ? so(r.hoan_r) : 0)) * N(mau)
        + (!coGoi && conTra > 0 ? N(so(r.hoan_r)) * N(Math.max(0, tienDiem - denBat)) : 0n);
      const tuDiem = N(dungBan) * tu, mauDiem = N(tienDiem) * N(mau);
      const truHoan = r.status !== 'cancelled' && dungBan > 0 && tu > 0n && tienDiem > 0
        ? Math.min(dungBan, Number((tuDiem + mauDiem - 1n) / mauDiem)) : 0;
      const dung = dungBan - truHoan;
      if (so(r.hs_la) > 0) return [`đơn ${r.code}: ${so(r.hs_la)} dòng có hệ số điểm ngoài 0 / 1 … ${HE_SO_DIEM_TRAN} bước 0,5`];
      if (r.thd != null && so(r.thd) > HE_SO_DIEM_TRAN * Math.max(0, hang)) return [`đơn ${r.code}: tiền tính điểm ${so(r.thd)} vượt ×${HE_SO_DIEM_TRAN} tiền hàng ${hang}`];
      if (so(r.diem) === dung || (huyCu && so(r.diem) === 0)) return [];
      // HOAN-TIEN-2 (DIEMHOAN-1): khoản hoàn có duyệt — CẢ 3 cách, đều đã nằm trong hoan_r (tiền mặt / CK cộng ở câu SQL, vào tài khoản ở sổ ví) — trừ
      // điểm KHÔNG ÂM: khách đã tiêu điểm thì chỉ trừ tới số đang có → điểm đơn được nằm giữa "trừ đủ" (dung) và "chưa trừ phần hoàn có duyệt" (bỏ phần đó
      // khỏi tu — không gắn dòng nên chỉ vế sau của tu đổi)
      if (so(r.hoan_duyet) > 0 && so(r.diem) > dung) {
        const tuKhong = tu - (!coGoi && conTra > 0 ? N(so(r.hoan_duyet)) * N(Math.max(0, tienDiem - denBat)) : 0n);
        const truKhong = r.status !== 'cancelled' && dungBan > 0 && tuKhong > 0n && tienDiem > 0
          ? Math.min(dungBan, Number((N(dungBan) * tuKhong + mauDiem - 1n) / mauDiem)) : 0;
        if (so(r.diem) <= dungBan - truKhong) return [];
      }
      const cu = ctx.thuc && (huyCu || r.status !== 'cancelled');
      if (cu && String(r.created_at) < DIEM_VI_TU && so(r.diem) === diemDung(false, gThat)) return [];   // NAP-1: luật DIEM-THAT-1 (ví 0 điểm)
      if (cu && String(r.created_at) < DIEM_THAT_TU && so(r.diem) === diemDung(false, gCu)) return [];   // DIEM-THAT-1: luật P22-23
      if (cu && String(r.created_at) < DIEM_KHI_THU_TU && so(r.diem) === diemDung(true, gCu)) return [];
      return [`đơn ${r.code}: ${so(r.diem)} điểm, đúng luật là ${dung}`];
    });
    // LUOI-1 B1 — vế ĐỔI ĐIỂM (utils/doiQua.js doiQua — DOI-DIEM-1): mỗi dòng 'redeem' có đúng một quà trỏ tới (point_tx_id) và trừ đúng
    // points_cost của quà; không có loại dòng điểm lạ. ĐIỂM HẾT HẠN: số dư = SUM các dòng còn hạn (BALANCE_SQL, utils/diemKhach.js), dòng
    // redeem không có hạn (trừ vĩnh viễn) — vế này soát TỪNG DÒNG, KHÔNG so số dư với tích − đổi (đổi xong mà phần tích hết hạn
    // thì số dư âm là đúng luật hiện tại). Ca điểm hết hạn rồi đổi: CHƯA KIỂM (giả lập chạy trong một ngày, không dòng nào hết hạn).
    // DOI-DIEM-1: quà HIỆN VẬT không có voucher — quà trỏ tới là phiếu pos_doi_qua (loai hien_vat), giá = điểm ghi trên phiếu lúc đổi.
    // Kho chưa có bảng phiếu (bước 050 bỏ qua khi chưa có kho quà; kho giả lập dựng tay) → không phiếu nào: redeem chỉ theo voucher, mọi dòng hoan_qua LỆCH.
    const coPhieu = so((await q("SELECT COUNT(*) AS n FROM sqlite_master WHERE type = 'table' AND name = 'pos_doi_qua'"))[0]?.n) > 0;
    const doi = await q(`SELECT t.id, t.customer_phone, t.points,
        (SELECT COUNT(*) FROM pos_voucher_grants g WHERE g.point_tx_id = t.id)
          ${coPhieu ? "+ (SELECT COUNT(*) FROM pos_doi_qua d WHERE d.point_tx_id = t.id AND d.loai = 'hien_vat')" : ''} AS so_qua,
        COALESCE((SELECT r.points_cost FROM pos_voucher_grants g JOIN pos_reward_catalog r ON r.id = g.reward_id WHERE g.point_tx_id = t.id),
          ${coPhieu ? "(SELECT d.diem FROM pos_doi_qua d WHERE d.point_tx_id = t.id AND d.loai = 'hien_vat')" : 'NULL'}) AS gia,
        ${coPhieu ? "(SELECT d.customer_phone FROM pos_doi_qua d WHERE d.point_tx_id = t.id AND d.loai = 'hien_vat')" : 'NULL'} AS sdt_phieu
      FROM pos_point_transactions t WHERE t.type = 'redeem'`);
    for (const r of doi) {
      // Không quà trỏ tới thì gia = null → so() = 0 → điểm ≠ 0 vẫn lệch; vế `r.gia != null &&` thừa (soát vòng 3 lỗi 2), đã bỏ.
      // Vế số quà vẫn cần: dòng đổi 0 điểm không quà thì chỉ vế này bắt (ca tay riêng).
      // Vế SĐT (soát vòng 3): phiếu hiện vật phải cùng SĐT với dòng điểm — vế voucher I12 đã so (sdt_tx).
      if (so(r.so_qua) !== 1 || so(r.points) !== -so(r.gia) || (r.sdt_phieu != null && String(r.sdt_phieu) !== String(r.customer_phone))) {
        lech.push(`dòng đổi điểm #${r.id} (${r.customer_phone}): ${so(r.points)} điểm, ${so(r.so_qua)} quà trỏ tới, quà giá ${so(r.gia)} điểm`
          + (r.sdt_phieu != null && String(r.sdt_phieu) !== String(r.customer_phone) ? `, phiếu của ${r.sdt_phieu}` : ''));
      }
    }
    // DOI-DIEM-1 B5: dòng 'hoan_qua' (hoàn điểm quà quá hạn) hợp lệ khi ĐÚNG một phiếu pos_doi_qua trỏ tới (hoan_point_tx_id), cộng đúng điểm phiếu
    // và cùng SĐT với phiếu (soát vòng 3).
    const hoan = await q(coPhieu ? `SELECT t.id, t.customer_phone, t.points, (SELECT COUNT(*) FROM pos_doi_qua d WHERE d.hoan_point_tx_id = t.id) AS so_phieu,
        (SELECT d.diem FROM pos_doi_qua d WHERE d.hoan_point_tx_id = t.id) AS diem,
        (SELECT d.customer_phone FROM pos_doi_qua d WHERE d.hoan_point_tx_id = t.id) AS sdt_phieu
      FROM pos_point_transactions t WHERE t.type = 'hoan_qua'`
      : "SELECT id, customer_phone, points, 0 AS so_phieu, NULL AS diem, NULL AS sdt_phieu FROM pos_point_transactions WHERE type = 'hoan_qua'");
    for (const r of hoan) {
      if (so(r.so_phieu) !== 1 || so(r.points) !== so(r.diem) || String(r.sdt_phieu) !== String(r.customer_phone)) {
        lech.push(`dòng hoan_qua #${r.id} (${r.customer_phone}): +${so(r.points)} điểm, ${so(r.so_phieu)} phiếu quà trỏ tới, phiếu ${so(r.diem)} điểm`
          + `, phiếu của ${r.sdt_phieu ?? 'không ai'}`);
      }
    }
    const la = await q(`SELECT type, COUNT(*) AS n FROM pos_point_transactions WHERE COALESCE(type, '') NOT IN ('earn', 'redeem', 'hoan_qua')
      AND NOT (COALESCE(type, '') = 'adjust' AND order_id IS NOT NULL)
      AND NOT (COALESCE(type, '') = 'quan_tang' AND order_id IS NULL AND points > 0)   -- TANG-TAY-1: điểm quán tặng tay — không gắn đơn, chỉ dương
      AND NOT (COALESCE(type, '') = 'expire' AND customer_phone LIKE 'XOA-%') GROUP BY type`);   // XOA-TK-1: điểm bỏ khi khách tự xoá tài khoản   // P24 + NAP-1: 'adjust' gắn đơn = trừ điểm do huỷ / xoá / duyệt hoàn / đền bù / kết thúc gói
    return lech.concat(la.map((r) => `loại dòng điểm lạ "${r.type}": ${r.n} dòng`));
  },
  // I9 — mỗi thao tác tiền có đúng một dòng nhật ký đơn (nhatKyDon.js): 'thu' khớp sổ phía quầy (số dòng + số tiền),
  // 'doi' khớp số lần đổi; đơn có SĐT thì mỗi dòng 'thu' có đúng một dòng sổ debt_payment (orders.js:1303).
  async I9(q, ctx) {
    const log = await q('SELECT order_id, loai, chi_tiet FROM pos_order_log');
    const don = new Map((await q('SELECT id, code, customer_phone FROM pos_orders')).map((r) => [Number(r.id), r]));
    const no = new Map((await q(`SELECT order_id, COUNT(*) AS n FROM pos_balance_transactions
      WHERE type = 'debt_payment' GROUP BY order_id`)).map((r) => [Number(r.order_id), so(r.n)]));
    // DOI-SOAT-1: ctx.thuc = chạy trên dữ liệu THẬT (không có "số quầy tự đếm") — bỏ vế so nhật ký với số quầy, giữ vế debt_payment.
    const ids = new Set([...(ctx.thuc ? [] : [...ctx.soQuay.thu.keys(), ...ctx.soQuay.doi.keys()]), ...log.map((l) => Number(l.order_id)), ...no.keys()]);
    const lech = [];
    for (const id of ids) {
      const ma = don.get(id)?.code || `#${id}`;
      const thu = log.filter((l) => Number(l.order_id) === id && l.loai === 'thu');
      const soLog = thu.map((l) => { try { return JSON.parse(l.chi_tiet).so_tien; } catch { return NaN; } });
      const quay = ctx.thuc ? soLog : ctx.soQuay.thu.get(id) || [];
      const tong = (a) => a.reduce((s, x) => s + so(x), 0);
      const tongLog = tong(soLog);
      if (thu.length !== quay.length || tongLog !== tong(quay)) {
        lech.push(`đơn ${ma}: nhật ký 'thu' ${thu.length} dòng ${tien(tongLog)}, quầy thu ${quay.length} lần ${tien(tong(quay))}`);
      }
      const doi = log.filter((l) => Number(l.order_id) === id && l.loai === 'doi').length;
      if (!ctx.thuc && doi !== (ctx.soQuay.doi.get(id) || 0)) lech.push(`đơn ${ma}: nhật ký 'doi' ${doi} dòng, quầy đổi ${ctx.soQuay.doi.get(id) || 0} lần`);
      if (don.get(id)?.customer_phone && (no.get(id) || 0) !== thu.length) {
        lech.push(`đơn ${ma}: ${no.get(id) || 0} dòng sổ debt_payment, ${thu.length} dòng nhật ký 'thu'`);
      }
    }
    return lech;
  },
  // I11 (P26b, Q9) — theo TỪNG ví (ví khách + ví mẹ): mỗi ví, theo một order_id, tổng refund ≤ phần ví đó đã trả cho đơn.
  // HUY-1 (Q2): huỷ đơn hoàn cả tiền mặt / CK vào ví — dòng cách 'huy_tien_mat' / 'huy_ck' cùng loại với 'hoan_goi' (NGOAI_VI).
  // P26c (H2 = 1B): hoàn đơn MUA gói đưa cả phần tiền mặt / CK vào ví khách — phần VƯỢT số đã trả bằng ví ghi dòng riêng cách
  // 'hoan_goi' và KHÔNG tính ở đây (phần ví vẫn canh như mọi đơn); I19 canh theo cả đơn (đơn còn). Đơn mua gói đã XOÁ: dòng 'hoan_goi'
  // không còn gì để đối chiếu — CHƯA KIỂM (P26c Phát hiện 6).
  // Đọc theo SỔ nên đơn đã xoá vẫn soát. Đền bù báo hỏng ('compensation') không tính: nó đền cả đơn trả tiền mặt.
  // (I10 gộp mọi ví đã bỏ ở HOC-2b, chủ quán chốt 2a: với số tiền đồng NGUYÊN — mọi kịch bản giả lập gửi số nguyên — tổng các
  // ví lệch > 0,5 ⇒ có một ví lệch ≥ 1 ⇒ I11 lệch, nên I10 ⊂ I11. Tiền lẻ < 1đ chia nhiều ví thì I10 thấy mà I11 không.)
  async I11(q) {
    const ds = await q(`SELECT order_id, customer_phone,
        SUM(CASE WHEN type = 'refund' AND COALESCE(payment_method, '') NOT IN ${NGOAI_VI} THEN amount ELSE 0 END) AS hoan,
        -SUM(CASE WHEN type = 'purchase' THEN amount ELSE 0 END) AS tra
      FROM pos_balance_transactions WHERE order_id IS NOT NULL GROUP BY order_id, customer_phone`);
    return ds.filter((r) => so(r.hoan) > so(r.tra) + 0.5)
      .map((r) => `đơn #${r.order_id}, ví ${r.customer_phone}: hoàn ${tien(r.hoan)} > ví này đã trả ${tien(r.tra)}`);
  },
  // ── LUOI-1: lưới tiền/kho cho 4 lỗ NẶNG của AUDIT-1 (AU-G1/G2/G3) + AU-G4 ──
  // I12 (AU-G1) — mỗi quà đã đổi trỏ đúng dòng 'redeem' cùng SĐT trừ đúng giá quà; mã đẻ ra có loại / trị giá / trần giảm = quà
  // (utils/voucherCode.js mauTuQua + phatVoucher), dùng 1 lần. Hạn mã (valid_to) KHÔNG soát (tính từ ngày đổi — CHƯA KIỂM).
  // So với quà HIỆN TẠI: chủ sửa quà sau khi đổi thì đỏ (không kịch bản nào sửa quà).
  // Trần giảm + loại %: phía MÁY CHỦ CHƯA PHỦ (KB19 chỉ có quà cố định không trần — mauTuQua bỏ trần / viết cứng 'fixed'
  // vẫn xanh); vế trần thử bằng dữ liệu tay ±1 (soát vòng 3 lỗi 1, 4). Việc chia giả lập 2 lượt thêm quà % có trần.
  // VOUCHER-2 (Q5, chủ quán 11.11): phép trên GIỮ NGUYÊN cho grant nguồn 'doi_diem' (mặc định cột — mọi grant cũ / chèn tay không nguồn vẫn soát
  // như cũ). Grant nguồn khác (phatVoucher: khách mới, giới thiệu…) không có dòng điểm → soát: đúng 1 mã, dùng tối đa 1, KHÔNG trỏ dòng điểm nào.
  // Kho không có cột nguon (giả lập tay thu_gia_lap) → y như trước.
  async I12(q) {
    const coNguon = (await q("SELECT name FROM pragma_table_info('pos_voucher_grants') WHERE name = 'nguon'")).length > 0;
    const ds = await q(`SELECT g.id, g.code, g.customer_phone AS sdt, t.type, t.customer_phone AS sdt_tx, t.points, ${coNguon ? 'g.nguon' : "'doi_diem'"} AS nguon, g.point_tx_id,
        r.points_cost, r.discount_type AS loai_qua, r.discount_value AS tri_gia_qua, r.max_discount AS tran_qua,
        (SELECT x.max_discount FROM pos_discount_codes x WHERE x.code = g.code ORDER BY x.rowid LIMIT 1) AS tran,
        (SELECT x.discount_type FROM pos_discount_codes x WHERE x.code = g.code ORDER BY x.rowid LIMIT 1) AS discount_type,
        (SELECT x.discount_value FROM pos_discount_codes x WHERE x.code = g.code ORDER BY x.rowid LIMIT 1) AS discount_value,
        (SELECT x.usage_limit FROM pos_discount_codes x WHERE x.code = g.code ORDER BY x.rowid LIMIT 1) AS usage_limit,
        (SELECT COUNT(*) FROM pos_discount_codes x WHERE x.code = g.code) AS so_ma
      FROM pos_voucher_grants g LEFT JOIN pos_point_transactions t ON t.id = g.point_tx_id
      LEFT JOIN pos_reward_catalog r ON r.id = g.reward_id`);
    const khac = ds.filter((r) => (r.nguon || 'doi_diem') !== 'doi_diem');
    return [...khac.filter((r) => r.point_tx_id != null || so(r.so_ma) !== 1 || so(r.usage_limit) !== 1)
      .map((r) => `voucher #${r.id} mã ${r.code} (nguồn ${r.nguon}): ${so(r.so_ma)} mã, dùng tối đa ${r.usage_limit}, dòng điểm ${r.point_tx_id ?? 'không'}`),
    ...ds.filter((r) => !khac.includes(r)).filter((r) => r.type !== 'redeem' || r.sdt_tx !== r.sdt || so(r.points) !== -so(r.points_cost) || so(r.so_ma) !== 1
      || r.discount_type !== r.loai_qua || so(r.discount_value) !== so(r.tri_gia_qua) || so(r.tran) !== so(r.tran_qua) || so(r.usage_limit) !== 1)
      .map((r) => `quà #${r.id} mã ${r.code}: dòng điểm ${r.type} ${so(r.points)} (giá ${so(r.points_cost)}), ${so(r.so_ma)} mã `
        + `${r.discount_type} ${so(r.discount_value)} (quà ${r.loai_qua} ${so(r.tri_gia_qua)}), trần ${so(r.tran)} (quà ${so(r.tran_qua)}), dùng tối đa ${r.usage_limit}`)];
  },
  // I13 (AU-G2) — used_count ≤ usage_limit; used_count = số đơn CÒN HIỆU LỰC (completed) ĐÃ ÁP mã + số lần /increment-usage trả
  // 200 (sổ quầy). P26c (H7 = 4A): huỷ / xoá / duyệt hoàn đơn đã áp mã TRẢ lượt (tienDaTra.js traLuotMa). "Đã áp" = mã trên đơn VÀ
  // loại + trị giá chiết khấu của đơn = của mã: máy chủ lưu discount_code cả khi mã KHÔNG được áp (orders.js:450), lúc đó loại/trị
  // giá lấy từ hồ sơ khách (orders.js:504–520) hoặc trống. Giới hạn: hồ sơ khách trùng đúng loại + trị giá của mã gõ mà không áp;
  // xoá đơn đã áp mã làm mất dòng đơn (không kịch bản nào làm hai việc này). So với loại / trị giá mã HIỆN TẠI: chủ sửa mã đã
  // dùng (PUT /discount-codes/:id) thì đỏ oan — không kịch bản nào sửa mã; kịch bản sau thêm việc đó phải đổi phép này.
  // VOUCHER-2: đơn dùng voucher trong danh sách (không ở ô mã) ghi qua grant `used_order_id` — "đơn đã áp" cộng thêm số grant của mã gắn đơn
  // completed mà discount_code của đơn KHÁC mã (đơn ghi mã ở ô mã đã đếm ở vế đầu). Kho không có bảng grant (giả lập tay) → y như trước.
  async I13(q, ctx) {
    const coGrant = (await q("SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'pos_voucher_grants'")).length > 0;
    const ds = await q(`SELECT d.code, d.usage_limit, d.used_count,
        (SELECT COUNT(*) FROM pos_orders o WHERE o.status = 'completed' AND UPPER(o.discount_code) = UPPER(d.code) AND o.discount_type = d.discount_type
          AND o.discount_value = d.discount_value)${coGrant ? ` + (SELECT COUNT(*) FROM pos_voucher_grants g JOIN pos_orders o ON o.id = g.used_order_id
          WHERE UPPER(g.code) = UPPER(d.code) AND o.status = 'completed' AND UPPER(COALESCE(o.discount_code, '')) <> UPPER(d.code))` : ''} AS so_don
      FROM pos_discount_codes d`);
    return ds.flatMap((r) => {
      const tay = ctx.thuc ? 0 : ctx.soQuay.tangMa.get(String(r.code).toUpperCase()) || 0;   // DOI-SOAT-1: dữ liệu thật không biết lần tăng tay → chỉ canh used_count ≥ số đơn đã áp
      const sai = (so(r.usage_limit) > 0 && so(r.used_count) > so(r.usage_limit))
        || (ctx.thuc ? so(r.used_count) < so(r.so_don) : so(r.used_count) !== so(r.so_don) + tay);
      return sai ? [`mã ${r.code}: đã dùng ${so(r.used_count)}/${so(r.usage_limit)}, đơn đã áp ${so(r.so_don)} + quầy tăng tay ${tay}`] : [];
    });
  },
  // I14 (AU-G3) — gói: lượt đã giao ≤ tổng; gói chưa huỷ: lượt = món lấy-từ-gói (product_id > 0, giá 0 — như orders.js:1382)
  // của đơn KHÔNG huỷ trỏ tới gói + lần /deliver trả 200 (sổ quầy); gói của đơn mua đã huỷ / đã xoá không còn dùng được;
  // đơn chỉ trỏ gói còn tồn tại; đơn mua gói có lấy ngay trỏ đúng gói đầu của chính nó (orders.js:985).
  async I14(q, ctx) {
    const goi = await q(`SELECT cp.id, cp.status, cp.total_qty, cp.delivered_qty, cp.order_id, o.id AS co_don, o.status AS tt_don,
        (SELECT COALESCE(SUM(oi.quantity), 0) FROM pos_orders x JOIN pos_order_items oi ON oi.order_id = x.id
          WHERE x.customer_package_id = cp.id AND x.status <> 'cancelled' AND oi.product_id > 0 AND COALESCE(oi.unit_price, 0) = 0) AS da_lay
      FROM pos_customer_packages cp LEFT JOIN pos_orders o ON o.id = cp.order_id`);
    const lech = [];
    for (const g of goi) {
      const tay = ctx.thuc ? 0 : ctx.soQuay.giaoGoi.get(Number(g.id)) || 0;   // DOI-SOAT-1: dữ liệu thật → chỉ canh đã giao ≥ đơn lấy từ gói
      if (so(g.delivered_qty) > so(g.total_qty)) lech.push(`gói #${g.id}: đã giao ${so(g.delivered_qty)} > tổng ${so(g.total_qty)}`);
      if (g.status !== 'cancelled' && (ctx.thuc ? so(g.delivered_qty) < so(g.da_lay) : so(g.delivered_qty) !== so(g.da_lay) + tay)) {
        lech.push(`gói #${g.id}: đã giao ${so(g.delivered_qty)}, đơn lấy từ gói ${so(g.da_lay)} + quầy giao tay ${tay}`);
      }
      if (g.order_id != null && (g.co_don == null || g.tt_don === 'cancelled') && g.status !== 'cancelled') {
        lech.push(`gói #${g.id} (${g.status}) của đơn mua #${g.order_id} ${g.co_don == null ? 'đã xoá' : 'đã huỷ'} vẫn dùng được`);
      }
    }
    const tro = await q(`SELECT o.code, o.customer_package_id FROM pos_orders o
      LEFT JOIN pos_customer_packages cp ON cp.id = o.customer_package_id WHERE o.customer_package_id IS NOT NULL AND cp.id IS NULL`);
    const mua = await q(`SELECT o.code, o.customer_package_id, (SELECT MIN(cp.id) FROM pos_customer_packages cp WHERE cp.order_id = o.id) AS goi_dau
      FROM pos_orders o WHERE EXISTS (SELECT 1 FROM pos_customer_packages cp WHERE cp.order_id = o.id)
        AND EXISTS (SELECT 1 FROM pos_order_items oi WHERE oi.order_id = o.id AND oi.product_id > 0 AND COALESCE(oi.unit_price, 0) = 0)`);
    return lech.concat(tro.map((r) => `đơn ${r.code} trỏ gói #${r.customer_package_id} không còn`),
      mua.filter((r) => so(r.customer_package_id) !== so(r.goi_dau))
        .map((r) => `đơn mua gói ${r.code} lấy ngay: trỏ gói #${r.customer_package_id}, gói của chính nó #${r.goi_dau}`));
  },
  // I15 (AU-G3) — thẻ hội viên: đơn không huỷ có món thẻ (−2000000 < product_id ≤ −1000000; dải nạp NAP-1 ở dưới) và có SĐT ⇒ đúng một dòng mua
  // thẻ cùng order_id; mỗi dòng MUA thẻ (có order_id) ⇒ đơn còn và không huỷ. Dòng cấp / thu hồi hạng (HANG-1) luôn order_id NULL — không xét.
  async I15(q) {
    const thieu = await q(`SELECT o.code, (SELECT COUNT(*) FROM pos_membership_purchases m WHERE m.order_id = o.id) AS n
      FROM pos_orders o WHERE o.status <> 'cancelled' AND COALESCE(o.customer_phone, '') <> ''
        AND EXISTS (SELECT 1 FROM pos_order_items oi WHERE oi.order_id = o.id AND oi.product_id <= -1000000 AND oi.product_id > ${NAP_TU})`);   // NAP-1: dải nạp không phải thẻ
    const thua = await q(`SELECT m.id, m.order_id, o.status FROM pos_membership_purchases m LEFT JOIN pos_orders o ON o.id = m.order_id
      WHERE m.order_id IS NOT NULL AND (o.id IS NULL OR o.status = 'cancelled')`);
    return thieu.filter((r) => so(r.n) !== 1).map((r) => `đơn mua thẻ ${r.code}: ${so(r.n)} dòng mua thẻ`)
      .concat(thua.map((r) => `dòng mua thẻ #${r.id} của đơn #${r.order_id} ${r.status ? 'đã huỷ' : 'không còn'}`));
  },
  // I16 (AU-G4) — đổi cách trả (don-mo-rong.js:107–160): dòng nhật ký 'doi' CUỐI của đơn khớp tiền đang ghi trên đơn: tổng
  // = so_tien, cột của cách KIA = 0 (đổi sai cách thì cột kia còn tiền — không cần so riêng tên cách).
  async I16(q) {
    const ds = await q(`SELECT o.code, o.cash_amount, o.transfer_amount, l.chi_tiet FROM pos_order_log l JOIN pos_orders o ON o.id = l.order_id
      WHERE l.loai = 'doi' AND l.id = (SELECT MAX(x.id) FROM pos_order_log x WHERE x.order_id = l.order_id AND x.loai = 'doi')`);
    return ds.flatMap((r) => {
      let ct = {};
      try { ct = JSON.parse(r.chi_tiet) || {}; } catch { /* hỏng = lệch */ }
      const dung = so(ct.so_tien) === so(r.cash_amount) + so(r.transfer_amount)
        && so(ct.sang === 'cash' ? r.transfer_amount : r.cash_amount) === 0;
      return dung ? [] : [`đơn ${r.code}: nhật ký đổi sang ${ct.sang} ${so(ct.so_tien)}, đơn ghi tiền mặt ${so(r.cash_amount)} · CK ${so(r.transfer_amount)}`];
    });
  },
  // I17 (AU-G4) — yêu cầu hoàn đã duyệt gắn đúng dòng sổ ví (refunds.js:159–161): loại refund, cùng đơn, cùng SĐT, đúng số tiền.
  async I17(q) {
    const ds = await q(`SELECT r.id, r.order_id, r.customer_phone, r.refund_amount, t.id AS tid, t.type, t.order_id AS t_don,
        t.customer_phone AS t_sdt, t.amount FROM pos_refund_requests r LEFT JOIN pos_balance_transactions t ON t.id = r.balance_transaction_id
      WHERE r.status = 'approved'`);
    // Không gắn dòng sổ thì t.type = NULL ≠ 'refund' → lệch; vế `r.tid == null ||` thừa (soát vòng 3 lỗi 2), đã bỏ.
    return ds.filter((r) => r.type !== 'refund' || so(r.t_don) !== so(r.order_id) || r.t_sdt !== r.customer_phone
      || Math.abs(so(r.amount) - so(r.refund_amount)) > 0.5)
      .map((r) => `yêu cầu hoàn #${r.id} (đơn #${r.order_id}): gắn dòng sổ ${r.tid == null ? '(không có)' : `#${r.tid} ${r.type} ${so(r.amount)}`}, hoàn ${so(r.refund_amount)}`);
  },
  // ── P26c ──
  // I18 (C3) — cột tổng của ví khớp sổ: total_topup = nạp + điều chỉnh dương; total_spent = mua − hoàn + điều chỉnh âm (ghiVi `cot`,
  // dòng hoàn 'hoan_goi' — phần tiền mặt / CK của đơn mua gói vào ví, H2 — không tính: nó chưa từng là tiền chi từ ví;
  // wallets.js:118/:150/:189, orders.js tạo / huỷ / xoá, refunds.js duyệt). Đền bù không tính. Dữ liệu production trước P26c sẽ lệch
  // (duyệt hoàn cũ không giảm total_spent) — DOI-SOAT-1 cần mốc ngày.
  async I18(q) {
    const ds = await q(`SELECT w.phone, w.total_topup, w.total_spent,
        (SELECT COALESCE(SUM(CASE WHEN t.type = 'topup' OR (t.type = 'adjust' AND t.amount > 0) THEN t.amount ELSE 0 END), 0)
          FROM pos_balance_transactions t WHERE t.customer_phone = w.phone) AS nap,
        (SELECT COALESCE(SUM(CASE WHEN t.type = 'purchase' OR (t.type = 'refund' AND COALESCE(t.payment_method, '') NOT IN ${NGOAI_VI})
          OR (t.type = 'adjust' AND t.amount < 0) THEN -t.amount ELSE 0 END), 0)
          FROM pos_balance_transactions t WHERE t.customer_phone = w.phone) AS tieu
      FROM pos_wallets w`);
    return ds.filter((r) => Math.abs(so(r.total_topup) - so(r.nap)) > 0.5 || Math.abs(so(r.total_spent) - so(r.tieu)) > 0.5)
      .map((r) => `ví ${r.phone}: tổng nạp ${tien(r.total_topup)} (sổ ${tien(r.nap)}), tổng chi ${tien(r.total_spent)} (sổ ${tien(r.tieu)})`);
  },
  // I19 (B5, Q4, H2, H4) — mỗi đơn CÒN: tổng khách nhận lại (hoàn + đền, mọi ví) ≤ số khách đã trả (tổng − nợ còn lại).
  // HOAN-TIEN-2: + khoản hoàn tiền mặt / CK có duyệt (pos_hoan_tien — 'vao_vi' đã ở sổ ví); đã trả gồm phần làm tròn khách thật đưa (LAM-TRON-1: tròn lên mà
  // phần lẻ chưa vào ví / chưa nhận thì khách đã đưa thêm phần đó; tròn xuống thì đưa ít hơn).
  async I19(q, ctx = {}) {
    const { hoan: coHoan, tron: coTron } = await cauTruc(q, ctx);
    const ds = await q(`SELECT o.code, o.total - COALESCE(o.debt_amount, 0) AS da_tra,
        ${coTron ? "CASE WHEN COALESCE(o.lam_tron, 0) > 0 AND o.tien_le_trang_thai IN ('vao_vi', 'da_nhan') THEN 0 ELSE COALESCE(o.lam_tron, 0) END" : '0'} AS tron,
        (SELECT COALESCE(SUM(t.amount), 0) FROM pos_balance_transactions t WHERE t.order_id = o.id AND t.type IN ('refund', 'compensation'))
          ${coHoan ? "+ (SELECT COALESCE(SUM(h.so_tien), 0) FROM pos_hoan_tien h WHERE h.order_id = o.id AND h.cach <> 'vao_vi')" : ''} AS nhan
      FROM pos_orders o`);
    for (const r of ds) r.da_tra = so(r.da_tra) + so(r.tron);
    return ds.filter((r) => so(r.nhan) > so(r.da_tra) + 0.5)
      .map((r) => `đơn ${r.code}: khách nhận lại ${tien(r.nhan)} > đã trả ${tien(r.da_tra)}`);
  },
  // I20 (VOUCHER-3, chủ quán 10.12) — voucher từng đơn CÒN (chưa huỷ, chưa hoàn) khớp cột tiền của đơn (orders.js: so_tien_giam ghi lúc tiêu; discount = mã + flash
  // + hạng + voucher món; giam_ship = voucher ship). Σ voucher ship = giam_ship. Không mã chung (discount_code rỗng hoặc là voucher của chính đơn — ô mã
  // cũ): discount − flash − hạng = Σ voucher món (BẰNG); có mã chung: phần còn lại ≥ Σ voucher món. Số ghi âm / lẻ là lệch. Đơn có voucher ghi NULL
  // (trước VOUCHER-2) không xét. Đơn không voucher mà có giam_ship → lệch.
  async I20(q) {
    // CT-1b: o.* — đọc giam_ct khi có cột (kho dữ liệu tay chưa chạy bước 102 → undefined = 0), không thêm câu dò cột (DOISOAT-1 H2 đếm số câu).
    const ds = await q(`SELECT o.*,
        COUNT(g.id) AS n, SUM(CASE WHEN g.id IS NOT NULL AND g.so_tien_giam IS NULL THEN 1 ELSE 0 END) AS n_null,
        COALESCE(SUM(CASE WHEN COALESCE(d.giam_ship, 0) <> 0 THEN g.so_tien_giam ELSE 0 END), 0) AS ship,
        COALESCE(SUM(CASE WHEN COALESCE(d.giam_ship, 0) = 0 THEN g.so_tien_giam ELSE 0 END), 0) AS mon,
        SUM(CASE WHEN g.so_tien_giam < 0 OR g.so_tien_giam <> ROUND(g.so_tien_giam) THEN 1 ELSE 0 END) AS n_sai,
        SUM(CASE WHEN UPPER(g.code) = UPPER(COALESCE(o.discount_code, '')) THEN 1 ELSE 0 END) AS o_ma
      FROM pos_orders o LEFT JOIN pos_voucher_grants g ON g.used_order_id = o.id LEFT JOIN pos_discount_codes d ON UPPER(d.code) = UPPER(g.code)
      WHERE o.status NOT IN ('cancelled', 'refunded') GROUP BY o.id`);   // soát vòng 2: duyệt hoàn (refunds.js đổi 'refunded' + traLuotMa) gỡ used_order_id
                                                                          // của voucher (tienDaTra.js) mà giữ giam_ship → xét đơn 'refunded' là báo lệch oan
    return ds.flatMap((r) => {
      if (!so(r.n)) return so(r.giam_ship) > 0 ? [`đơn ${r.code}: giảm phí giao ${tien(r.giam_ship)} không có voucher ship`] : [];
      if (so(r.n_null)) return [];
      const lech = [];
      if (so(r.n_sai)) lech.push(`đơn ${r.code}: ${so(r.n_sai)} voucher ghi số giảm âm / lẻ`);
      if (Math.abs(so(r.ship) - so(r.giam_ship)) > 0.5) lech.push(`đơn ${r.code}: voucher ship ${tien(r.ship)} ≠ giảm phí giao ${tien(r.giam_ship)}`);
      const con = so(r.discount) - so(r.flash_discount) - so(r.tier_discount) - so(r.giam_ct) - so(r.giam_dot);   // CT-1b: tiền chương trình; KHOP-TIEN-2b: tiền đợt giảm giá — đều nằm trong cột discount
      const cau = `giảm ${tien(r.discount)} − flash ${tien(r.flash_discount)} − hạng ${tien(r.tier_discount)}${so(r.giam_ct) ? ` − chương trình ${tien(r.giam_ct)}` : ''}${so(r.giam_dot) ? ` − đợt ${tien(r.giam_dot)}` : ''}`;
      if (!r.discount_code || so(r.o_ma)) {
        if (Math.abs(con - so(r.mon)) > 0.5) lech.push(`đơn ${r.code}: ${cau} ≠ voucher món ${tien(r.mon)} (không mã chung)`);
      } else if (so(r.mon) > con + 0.5) lech.push(`đơn ${r.code}: voucher món ${tien(r.mon)} > ${cau} (có mã chung ${r.discount_code})`);
      return lech;
    });
  },
  // I21 (LAM-TRON-1, chủ quán 16.12) — làm tròn tiền mặt của mỗi đơn: |lam_tron| ≤ 999đ; Σ dòng ví lẻ của đơn ('tien_le' lúc bán / thu hồi đơn thử,
  // 'tien_thua' nhận qua mã bill) = lam_tron khi trạng thái 'vao_vi' / 'da_nhan', = 0 với mọi trạng thái khác ('cho', 'huy' — đơn thử: dòng + và dòng −
  // bù nhau, tròn xuống, tròn sẵn, đơn cũ NULL). Huỷ đơn có tài khoản giữ 'vao_vi' (phần lẻ để nguyên trong ví — X4).
  async I21(q) {
    const ds = await q(`SELECT o.code, o.lam_tron, o.tien_le_trang_thai AS tt,
        (SELECT COALESCE(SUM(t.amount), 0) FROM pos_balance_transactions t WHERE t.order_id = o.id AND t.type IN ('tien_le', 'tien_thua')) AS vi
      FROM pos_orders o WHERE o.lam_tron IS NOT NULL
        OR EXISTS (SELECT 1 FROM pos_balance_transactions t WHERE t.order_id = o.id AND t.type IN ('tien_le', 'tien_thua'))`);
    return ds.flatMap((r) => {
      const lt = so(r.lam_tron), phai = r.tt === 'vao_vi' || r.tt === 'da_nhan' ? lt : 0;
      const lech = [];
      if (Math.abs(lt) > 999) lech.push(`đơn ${r.code}: làm tròn ${tien(lt)} vượt ±999đ`);
      if (Math.abs(so(r.vi) - phai) > 0.5) lech.push(`đơn ${r.code}: dòng ví lẻ ${tien(r.vi)} ≠ ${tien(phai)} (trạng thái ${r.tt || 'trống'}, làm tròn ${tien(lt)})`);
      return lech;
    });
  },
  // I22 (KENH-1b) — đơn sàn (có dòng pos_don_kenh — không đọc payment_method, như server/kenh/duLieu.js laDonKenh). MỘT câu cố định.
  // (a) đơn sàn: tiền mặt = CK = ví = ví mẹ = nợ = 0, san_tra = tổng, không SĐT khách; (b) tổng = tổng giá kênh − giảm quán chịu;
  // (c) dự kiến về = tổng − phí − thuế — (b)(c) số nguyên tất định → so BẰNG; (d) đơn KHÔNG sàn: san_tra = 0 và không lý do huỷ "Sàn huỷ"
  // (mã 'san_huy' — LY_DO_SAN_HUY ở server/routes/orders.js); (e) đơn sàn không dòng sổ ví gắn đơn, không dòng hoàn tiền mặt / CK (sàn giữ tiền).
  async I22(q) {
    const ds = await q(`SELECT o.code, o.total, o.customer_phone, o.huy_ly_do_ma, COALESCE(o.san_tra, 0) AS san_tra, COALESCE(o.cash_amount, 0) AS tm,
        COALESCE(o.transfer_amount, 0) AS ck, COALESCE(o.balance_amount, 0) AS vi, COALESCE(o.parent_balance_amount, 0) AS vi_me, COALESCE(o.debt_amount, 0) AS no,
        dk.id AS dk_id, dk.tong_gia_kenh, dk.giam_quan, dk.phi, dk.thue, dk.du_kien_ve,
        CASE WHEN dk.id IS NULL THEN 0 ELSE (SELECT COUNT(*) FROM pos_balance_transactions b WHERE b.order_id = o.id) END AS n_vi,
        CASE WHEN dk.id IS NULL THEN 0 ELSE (SELECT COUNT(*) FROM pos_hoan_tien_mat h WHERE h.order_id = o.id) END AS n_hoan
      FROM pos_orders o LEFT JOIN pos_don_kenh dk ON dk.order_id = o.id
      WHERE dk.id IS NOT NULL OR COALESCE(o.san_tra, 0) <> 0 OR o.huy_ly_do_ma = 'san_huy'`);
    return ds.flatMap((r) => {
      const d = `đơn ${r.code}: `;
      if (r.dk_id == null) {
        return [...(so(r.san_tra) !== 0 ? [`${d}không phải đơn sàn mà ghi tiền sàn thu hộ ${tien(r.san_tra)}`] : []),
          ...(r.huy_ly_do_ma === 'san_huy' ? [`${d}lý do "Sàn huỷ" trên đơn không phải đơn sàn`] : [])];
      }
      const lech = [];
      if ([r.tm, r.ck, r.vi, r.vi_me, r.no].some((x) => so(x) !== 0)) {
        lech.push(`${d}đơn sàn ghi tiền quầy (tiền mặt ${tien(r.tm)} · CK ${tien(r.ck)} · ví ${tien(r.vi)} · ví mẹ ${tien(r.vi_me)} · nợ ${tien(r.no)})`);
      }
      if (so(r.san_tra) !== so(r.total)) lech.push(`${d}đơn sàn san_tra ${tien(r.san_tra)} ≠ tổng ${tien(r.total)}`);
      if (String(r.customer_phone ?? '').trim() !== '') lech.push(`${d}đơn sàn gắn SĐT khách ${r.customer_phone}`);
      if (so(r.total) !== so(r.tong_gia_kenh) - so(r.giam_quan)) {
        lech.push(`${d}tổng ${tien(r.total)} ≠ tổng giá kênh ${tien(r.tong_gia_kenh)} − giảm quán chịu ${tien(r.giam_quan)}`);
      }
      if (so(r.du_kien_ve) !== so(r.total) - so(r.phi) - so(r.thue)) {
        lech.push(`${d}dự kiến về ${tien(r.du_kien_ve)} ≠ tổng ${tien(r.total)} − phí ${tien(r.phi)} − thuế ${tien(r.thue)}`);
      }
      if (so(r.n_vi)) lech.push(`${d}đơn sàn có ${so(r.n_vi)} dòng sổ ví gắn đơn (sàn giữ tiền — không hoàn)`);
      if (so(r.n_hoan)) lech.push(`${d}đơn sàn có ${so(r.n_hoan)} dòng hoàn tiền mặt / CK (sàn giữ tiền — không hoàn)`);
      return lech;
    });
  },

  // CT-1b — đơn chương trình đặc biệt (sổ pos_don_ct + giá dòng gia_ct): (a) đơn có dòng gia_ct thì có ĐÚNG một dòng sổ và ngược lại; (b) giảm theo giá dòng
  // Σ (giá gốc − giá chương trình) × số lượng = giam_ct của đơn = tiền miễn + tiền giảm của sổ (số nguyên tất định → so BẰNG); (c) chương trình tắt tích điểm
  // → tien_hang_diem = 0 và không dòng cộng điểm; (d) dòng sổ mồ côi (đơn đã xoá mà sổ còn — lượt bị giữ oan khi nối lại theo mã đơn).
  async I23(q) {
    const ds = await q(`SELECT o.code, o.giam_ct, o.tien_hang_diem, d.id AS d_id, d.tien_mien, d.tien_giam, d.tich_diem,
        (SELECT COALESCE(SUM((oi.unit_price - oi.gia_ct) * oi.quantity), 0) FROM pos_order_items oi WHERE oi.order_id = o.id AND oi.gia_ct IS NOT NULL) AS giam_dong,
        (SELECT COUNT(*) FROM pos_order_items oi WHERE oi.order_id = o.id AND oi.gia_ct IS NOT NULL) AS n_dong,
        (SELECT COUNT(*) FROM pos_point_transactions p WHERE p.order_id = o.id AND p.type = 'earn') AS n_diem
      FROM pos_orders o LEFT JOIN pos_don_ct d ON d.order_id = o.id
      WHERE d.id IS NOT NULL OR EXISTS (SELECT 1 FROM pos_order_items oi WHERE oi.order_id = o.id AND oi.gia_ct IS NOT NULL)`);
    const lech = ds.flatMap((r) => {
      const d = `đơn ${r.code}: `;
      if (r.d_id == null) return [`${d}có ${so(r.n_dong)} dòng giá chương trình mà không có dòng sổ chương trình`];
      const ra = [];
      if (!so(r.n_dong)) ra.push(`${d}có dòng sổ chương trình mà không dòng nào mang giá chương trình`);
      if (so(r.giam_dong) !== so(r.giam_ct) || so(r.giam_ct) !== so(r.tien_mien) + so(r.tien_giam)) {
        ra.push(`${d}giảm theo giá dòng ${tien(r.giam_dong)} · giam_ct ${tien(r.giam_ct)} · sổ miễn ${tien(r.tien_mien)} + giảm ${tien(r.tien_giam)} không khớp`);
      }
      if (!so(r.tich_diem) && (so(r.tien_hang_diem) !== 0 || so(r.n_diem) > 0)) {
        ra.push(`${d}chương trình tắt tích điểm mà tiền hàng tính điểm ${tien(r.tien_hang_diem)}, ${so(r.n_diem)} dòng cộng điểm`);
      }
      return ra;
    });
    const moCoi = await q('SELECT d.id, d.order_id FROM pos_don_ct d LEFT JOIN pos_orders o ON o.id = d.order_id WHERE o.id IS NULL');
    return [...lech, ...moCoi.map((r) => `sổ chương trình #${r.id}: đơn #${r.order_id} không còn`)];
  },
};

module.exports = { BAT_BIEN, LOAI_TINH_VAO_VI, DIEM_KHI_THU_TU, HUY_TRU_DIEM_TU, DIEM_THAT_TU, DIEM_VI_TU };
