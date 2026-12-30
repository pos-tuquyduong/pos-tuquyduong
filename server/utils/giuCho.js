/**
 * P3 — phiên thanh toán: GIỮ tiền tài khoản (khách / mẹ) cho một đơn đang lập, rồi CHỐT bằng ĐÚNG đường tạo đơn của quầy (taoDon).
 * - Tạo phiên: thân đơn lọc theo danh sách TRẮNG (mọi trường tiền do phiên quyết), tổng do taoDon chế độ "chỉ tính" ra; PIN của CHỦ
 *   tài khoản bị trừ (Q4); số dư + đang giữ đọc TRONG giao dịch ghi — hai quầy cùng giữ trên một ví thì quầy sau thấy phần đã giữ.
 * - Chốt (tiền mặt / tài khoản / QR payOS · SePay · Tingee / xác nhận tay): MỘT hàm chotPhien → MỘT cổng cho → da_thu (còn hạn) trong giao dịch tạo đơn.
 * - Hết hạn = tự nhả theo đồng hồ (Render ngủ, không hẹn giờ); huỷ / hết hạn không ghi dòng tiền nào.
 * - CK-NOIDUNG-1: phiên QR (cach 'payos') và MỌI phiên App giữ số hoá đơn NGAY trong giao dịch tạo phiên (helpers capSoHoaDon); cổng SePay
 *   và Tingee (NOI_DUNG_SO_HD) ghi nội dung TQD<MMM><DD> HD|APP<4 số>, cổng payOS giữ TQD<mã phiên> (≤ 9 ký tự). Đơn chốt từ phiên mang đúng số đã giữ.
 *   Xác nhận tay sau khi QR hết hạn / đã huỷ (chủ quán Q1a 05.11) và tiền QR về muộn của đơn App chỉ thẻ / chỉ nạp (KH-NAP-1, chủ quán 14.11 —
 *   thanh-toan.js xuLyTienVe): cờ `muon` CHỈ nới điều kiện thời gian của cổng, vẫn một câu ghi.
 */
const { dangTest, nemKhoa } = require('../ban_that/nguCanh');
const { query, queryOne, run } = require('../database');
const { getNow, normalizePhone, capSoHoaDon, noiDungCk } = require('./helpers');
const { trongGiaoDich, khaDungVi } = require('../routes/wallets');
const { taoDon } = require('../routes/orders');
const { ghiNhatKy, tien } = require('./nhatKyDon');
const { kiemPin } = require('./pinKhach');
const { loiTienThat, donKhongDungQua } = require('./viKhach');   // KH-NAP-1: đơn chỉ trả tiền thật (nạp / thẻ)
const { lamTronTienMat, donKhongLamTron } = require('./lamTron');   // LAM-TRON-1
const { congQr, coCongQr } = require('./congQr');   // SEPAY-1: cổng QR của phiên cach 'payos' (= QR tự xác nhận); CONG-HO-1: hộ nào đã có cổng
const { noiDungQr } = require('./chuKhach');   // CHU-KHACH-1: mẫu nội dung CK trong QR (khoá đọc ngược ở đó)
const { voucherDangGiu, CACH_GIU_VOUCHER, voucherDaDung } = require('./voucherCode');   // Q16: phiên chờ chuyển khoản giữ voucher
const { laTrungKhoa } = require('../kho/tinh');   // KET-NOI-1 B1: đụng khoá UNIQUE ma_gui (khuôn khiTrung của Kho)
const { MAU_MA_GUI } = require('./chongTrung');   // CHONG-TRUNG-1: MỘT mẫu mã lượt bấm cho phiên thanh toán và lệnh ghi tiền
const giaoHang = require('./giaoHang');   // GIAO-MA-1: phiên giữ mã giảm phí Ahamove
const { kiemDuHang } = require('../kho/banHang');   // KHO-3a B3b: giữ hàng = phiên 'cho' còn hạn (như ví, voucher)
const { hoLuc, dsHo, tenHo } = require('../ho/duLieu');   // DONVI-1a: hộ nhận tiền của phiên = hộ lúc TẠO phiên
const { hoCuaPhien } = require('../ho/tinh');
const { demLuot } = require('./chuongTrinh');   // CT-1b: phiên giữ lượt chương trình

const HAN_PHUT = 10;
const NOI_DUNG_TOI_DA = 9;   // cổng payOS (nội dung TQD<mã phiên>; SePay, Tingee dùng nội dung số hoá đơn, ≤ 16 ký tự) — payOS: nội dung CK ≤ 9 ký tự với tài khoản ngân hàng không liên kết (chủ quán chốt Q5) — dài hơn thì báo, không cắt
const CACH = ['payos', 'ck_tay', 'tien_mat', 'tai_khoan'];
const TRUONG_DON = ['customer_phone', 'customer_name', 'items', 'gift_card', 'discount_code', 'vouchers', 'discount_reason', 'notes', 'is_new_customer',   // VOUCHER-2: vouchers
  'shipping_fee', 'customer_package_id', 'package_buy', 'membership_buy', 'giao', 'goi_nap_id',   // GIAO-1: đơn giao trả QR / tài khoản / tiền mặt qua phiên
  'chuong_trinh_id', 'da_xem_giay_to'];   // CT-1b: đơn chương trình qua phiên (mức / % do máy chủ chụp vào ct_chup, không nằm trong thân)
const GIO = "strftime('%Y-%m-%dT%H:%M:%S', ?, ?)";
const loi = (status, code, error) => ({ status, body: { error, code } });
// res giả gom status + thân — gọi taoDon ngoài một yêu cầu HTTP của chính nó (webhook, tạo phiên).
const gomRes = () => ({ statusCode: 200, body: undefined, status(c) { this.statusCode = c; return this; }, json(b) { this.body = b; return this; } });

// KHO-3a B3c: phiên hỏng vì KHO (ly_do "<mã kho>: <món>") — chỉ nêu món; đã hoàn vào ví hay phải hoàn tay do GET /phien/:id tra dòng hoàn THẬT (thanh-toan.js).
const MAU_HET_HANG = /^(?:HET_HANG|THIEU_NGUYEN_LIEU|CHUA_CO_CONG_THUC): (.+)$/;
const hetHangCua = (p) => { const m = p.trang_thai === 'loi' && MAU_HET_HANG.exec(String(p.ly_do || '')); return m ? { mon: m[1] } : null; };
/** LAM-TRON-1: làm tròn phần tiền mặt của phiên tiền mặt — CÙNG hàm taoDonGoc ghi đơn (khách có SĐT → vào ví; nạp / gift không tròn). Phiên khác → 0. */
const lamTronPhien = (p) => (p.cach === 'tien_mat' && !donKhongLamTron(JSON.parse(p.than || '{}')) ? lamTronTienMat(p.con_lai, { vaoVi: !!p.phone }).lam_tron : 0);
/** Tiền mặt quầy thu thật của phiên = còn lại + làm tròn (chốt, màn khách). */
const tienMatThu = (p) => p.con_lai + lamTronPhien(p);
const tomPhien = (p, order = null) => ({
  id: p.id, cach: p.cach, trang_thai: p.trang_thai === 'cho' && p.het_han <= getNow() ? 'het_han' : p.trang_thai,
  tong: p.tong, giu_vi: p.giu_vi, giu_vi_me: p.giu_vi_me, con_lai: p.con_lai, lam_tron: lamTronPhien(p), het_han: p.het_han,
  noi_dung: p.noi_dung, qr: p.qr, checkout_url: p.checkout_url, order, het_hang: hetHangCua(p),
});

// ── KET-NOI-1 B1: mã lượt bấm (khuôn kho_phieu.ma_gui) ──
const LOI_QR = () => loi(502, 'PAYOS_LOI', 'Cổng QR không tạo được QR — thử lại, hoặc dùng QR tĩnh của quán');   // cùng câu dòng tạo QR hỏng bên dưới (Cấm: không sửa dòng đó)
/** Phiên đã tạo cho mã `maGui` (q: { queryOne } hoặc tx) → câu trả cho lần gửi lại; null = chưa có. Cùng mã mà thân / cách / người tạo khác,
 *  hoặc phiên đã giữ ví mà lần này không xin trừ tài khoản → 409 (không trả nhầm phiên). Phiên QR chưa có QR (lần đầu còn đang gọi cổng)
 *  → 503 DANG_XU_LY (quầy gửi lại); cổng QR đã hỏng → 502 PAYOS_LOI như lần đầu; phiên không còn chờ → 409 PHIEN_DA_CHOT. */
async function phienCuaMa(q, maGui, thanDon, cach, nguoi, truTK) {
  const p = await q.queryOne('SELECT * FROM pos_phien_thanh_toan WHERE ma_gui = ?', [maGui]);
  if (!p) return null;
  if (p.than !== thanDon || p.cach !== cach || p.nguoi_tao !== nguoi || (p.giu_vi > 0 && !truTK)) {
    return loi(409, 'KHOA_GUI_DA_DUNG', 'Mã lượt bấm đã dùng cho đơn khác — bấm thu lại');   // cùng mã với đơn App (donApp.js) — LUAT mục 2
  }
  const tt = tomPhien(p).trang_thai;
  if (tt === 'loi' && p.cach === 'payos') return LOI_QR();
  if (tt !== 'cho') return loi(409, 'PHIEN_DA_CHOT', 'Phiên thanh toán đã chốt, đã huỷ hoặc đã hết hạn');
  if (p.cach === 'payos' && !p.qr) return loi(503, 'DANG_XU_LY', 'Đang tạo mã QR — chờ vài giây');
  return { status: 200, body: { success: true, phien: tomPhien(p) } };
}

/** kenh: 'APP' CHỈ donApp.js truyền (tham số, không đọc từ thân yêu cầu — quầy không tự xưng kênh App). */
async function taoPhien(b, nguoi, { kenh = 'HD' } = {}) {
  if (b?.cach === 'payos' && dangTest()) nemKhoa('qr');   // BAN-THAT-1 lớp 2: SePay / Tingee tự dựng QR, không qua fetch nên lớp khoá fetch không thấy
  const { cach } = b;
  if (!CACH.includes(cach)) return loi(400, 'CACH_KHONG_HOP_LE', 'Cách trả phải là payos, ck_tay, tien_mat hoặc tai_khoan');
  const maGui = b.ma_gui ?? null;   // KET-NOI-1 B1: mã lượt bấm của quầy — không gửi = như cũ (đơn App tự dựng thân, không mang mã)
  if (maGui !== null && !(typeof maGui === 'string' && MAU_MA_GUI.test(maGui))) return loi(400, 'KHOA_GUI_SAI', 'Mã lượt bấm không hợp lệ');
  const cong = cach === 'payos' ? congQr() : null;
  // CONG-HO-1 (kế hoạch chủ quán duyệt 26.12): chặn sớm theo cổng của hộ 1 GIỮ NGUYÊN — hộ 1 y cũ, kể cả thứ tự trước kiểm PIN. Hộ 1 chưa cài thì
  // mọi hộ báo chưa cài (đóng an toàn). Hộ ≥ 2: thêm NT4 coCongQr(ho) bên dưới.
  if (cach === 'payos' && !cong?.daCauHinh()) return loi(503, 'PAYOS_CHUA_CAU_HINH', 'Chưa cài cổng QR chuyển khoản — dùng QR tĩnh của quán (xác nhận tay)');
  const goc = b.don && typeof b.don === 'object' ? b.don : {};
  const don = Object.fromEntries(TRUONG_DON.filter((x) => goc[x] !== undefined).map((x) => [x, goc[x]]));
  // NAP-1 + KH-NAP-1: gói nạp / thẻ hạng chỉ tiền mặt / QR — chặn ngay lúc giữ (không để phiên giữ ví rồi hỏng lúc chốt); taoDon chặn lần nữa khi chốt.
  const tienThat = loiTienThat(don);
  if (tienThat && (b.tru_tai_khoan || b.tru_tai_khoan_me || cach === 'tai_khoan')) return loi(400, tienThat.code, tienThat.error);
  const phone = normalizePhone(don.customer_phone), phoneMe = b.tru_tai_khoan_me ? normalizePhone(goc.parent_phone) : null;
  if ((b.tru_tai_khoan && !phone) || (b.tru_tai_khoan_me && !phoneMe)) return loi(400, 'CAN_KHACH', 'Trừ tài khoản cần chọn khách (và SĐT mẹ)');
  if (phoneMe && phoneMe === phone) return loi(400, 'ME_TRUNG_KHACH', 'SĐT mẹ trùng SĐT khách — trừ tài khoản của chính khách, không qua dòng tài khoản mẹ');   // giữ hai lần một ví
  if (phoneMe) don.parent_phone = phoneMe;
  const thanDon = JSON.stringify(don);
  // KET-NOI-1 B1 đường nhanh: gửi lại cùng mã → phiên đã có; không tính lại (phiên QR có voucher sẽ bị chính nó chặn VOUCHER_DANG_GIU), không kiểm PIN lại.
  const daCo = maGui && await phienCuaMa({ queryOne }, maGui, thanDon, cach, nguoi, !!b.tru_tai_khoan);
  if (daCo) return daCo;
  // GIOVANG-1 (soát v1): MỘT mốc cho giá phiên VÀ tao_luc — chốt tính lại theo tao_luc (đợt, Giờ vàng Q4, hạn voucher), mốc đọc SAU lần kiểm PIN
  // (bcrypt) thì giá báo khách lệch giá chốt khi Giờ vàng / ngày qua mốc giữa hai lần đọc giờ. Hạn QR (giây Unix gửi cổng) dựng TỪ CHÍNH `now`
  // (soát v2): cùng mốc với het_han của phiên — QR không sống quá phiên.
  const now = getNow();
  const hetGiay = Math.floor(Date.parse(now + '+07:00') / 1000) + HAN_PHUT * 60;
  const r = gomRes();
  const tinh = await taoDon({ body: don, user: { username: nguoi } }, r, { chiTinh: true, kenh: kenh === 'APP' ? 'app' : 'quay', taoLuc: now });   // GIAM-DOT-1: giá đợt theo kênh
  if (r.body !== undefined) return { status: r.statusCode, body: r.body };
  const tong = Math.round(tinh.total);
  // PIN kiểm NGOÀI giao dịch (bcrypt chậm — không giữ khoá ghi).
  for (const [co, sdt, pin] of [[b.tru_tai_khoan, phone, b.pin], [b.tru_tai_khoan_me, phoneMe, b.pin_me]]) {
    if (!co) continue;
    const kq = await kiemPin(sdt, pin);
    if (kq.loi) return loi(...kq.loi);
  }
  const ho = await hoLuc({ query }, now);
  // DONVI-1a (NT4) + CONG-HO-1: hộ chưa có tài khoản nhận chuyển khoản tự động (coCongQr — Tingee có biến riêng của hộ; payOS / SePay chỉ hộ 1) KHÔNG BAO GIỜ
  // ra QR (không rơi về tài khoản hộ 1). Chặn trước mọi lệnh ghi của phiên / giữ hàng (kiemPin ở trên đã có thể ghi bộ đếm PIN sai của khách — đúng như mọi lỗi sau PIN).
  if (cach === 'payos' && !coCongQr(ho)) {
    return loi(503, 'PAYOS_CHUA_CAU_HINH', `Hộ kinh doanh «${tenHo(await dsHo({ query }), ho)}» đang bán chưa cài tài khoản nhận chuyển khoản tự động — thu tiền mặt, hoặc khách quét QR tĩnh của hộ rồi xác nhận tay`);
  }
  const kq = await trongGiaoDich(async (tx) => {
    // KET-NOI-1 B1: câu ĐẦU của giao dịch ghi (khoá ghi độc quyền), TRƯỚC phép giữ ví / voucher — hai lần gửi cùng lúc: lần sau thấy phiên lần đầu.
    const daCoTx = maGui && await phienCuaMa(tx, maGui, thanDon, cach, nguoi, !!b.tru_tai_khoan);
    if (daCoTx) return { huy: true, ...daCoTx };
    // VI-QUA-1: cùng hàm khả dụng với quầy — bớt quà hết hạn / quà của đơn không được trả bằng quà (gói / thẻ / nạp).
    const khaDung = async (sdt) => Math.max(0, await khaDungVi(tx, sdt, { khongQua: donKhongDungQua(don) }));
    const giu = b.tru_tai_khoan ? Math.min(await khaDung(phone), tong) : 0;
    const giuMe = phoneMe ? Math.min(await khaDung(phoneMe), tong - giu) : 0;
    const conLai = tong - giu - giuMe;
    if (cach === 'tai_khoan' && conLai > 0) return { huy: true, ...loi(400, 'SO_DU_KHONG_DU', 'Tài khoản không đủ trả cả đơn') };
    if (cach !== 'tai_khoan' && conLai === 0) return { huy: true, ...loi(400, 'CACH_KHONG_KHOP', 'Tài khoản đã trả đủ — chọn trả đủ bằng tài khoản') };
    // Q16: phiên chờ chuyển khoản GIỮ voucher của thân phiên — đọc lại TRONG giao dịch ghi (đơn / phiên khác chen sau lúc tính): voucher vừa bị tiêu
    // hoặc phiên khác vừa giữ → không tạo phiên (khách không chuyển tiền cho một voucher không còn).
    if (CACH_GIU_VOUCHER.includes(cach)) {
      const ma = [...new Set([...(Array.isArray(don.vouchers) ? don.vouchers : []), don.discount_code].filter((c) => typeof c === 'string' && c.trim())
        .map((c) => c.trim().toUpperCase()))];
      // VOUCHER-3 (3): xét cả LƯỢT của mã (MỘT vị từ với lúc bán — voucherDaDung): mã vừa hết lượt mà ví còn 'available' cũng không giữ.
      const vc = ma.length ? await tx.query(`SELECT UPPER(g.code) AS code, g.status AS trang_thai, d.usage_limit, d.used_count FROM pos_voucher_grants g
        LEFT JOIN pos_discount_codes d ON UPPER(d.code) = UPPER(g.code) WHERE UPPER(g.code) IN (${ma.map(() => '?').join(', ')})`, ma) : [];
      const daTieu = vc.find(voucherDaDung);
      if (daTieu) return { huy: true, ...loi(400, 'VOUCHER_DA_DUNG', `Voucher ${daTieu.code}: vừa được dùng ở đơn khác`) };
      const giuKhac = await voucherDangGiu(tx, vc.map((g) => g.code));
      if (giuKhac.length) return { huy: true, ...loi(400, 'VOUCHER_DANG_GIU', `Voucher ${giuKhac[0]}: đang được giữ cho một thanh toán chuyển khoản chưa xong`) };
    }
    // KHO-3a B3b: đủ hàng mới giữ — đọc TRONG giao dịch ghi (khoá ghi): hai quầy / App tranh chai cuối thì bên sau thấy phiên bên trước đang giữ.
    // Phần giữ không có cột riêng: chính dòng phiên 'cho' còn hạn là phần giữ (kho/banHang.js); huỷ / hết hạn / lỗi / chốt = nhả.
    // CT-1b (Q9): phiên GIỮ lượt chương trình — đếm lại TRONG giao dịch ghi (đơn / phiên khác vừa lấy lượt cuối → không tạo phiên).
    const ct = tinh.ctChup;
    if (ct && phone && await demLuot(tx, ct, phone, now, 0) >= ct.gioi_han_so) {
      return { huy: true, ...loi(400, 'CT_HET_LUOT', `Khách đã dùng hết ${ct.gioi_han_so} lượt của chương trình trong kỳ`) };
    }
    const thieu = await kiemDuHang(tx, don.items, { bayGio: now, theoCongTac: true });   // BAN-THU-1: công tắc bật → không chặn
    if (thieu) return { huy: true, status: thieu.status, body: thieu.body };
    const ins = await tx.run(`INSERT INTO pos_phien_thanh_toan (than, tong, phone, giu_vi, phone_me, giu_vi_me, con_lai, cach, het_han, nguoi_tao, tao_luc, ma_gui, ho_id, ct_chup,
      combo_chup) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ${GIO}, ?, ?, ?, ?, ?, ?)`, [thanDon, tong, phone || null, giu, phoneMe, giuMe, conLai, cach, now, `+${HAN_PHUT} minutes`, nguoi, now, maGui, ho,
      ct ? JSON.stringify(ct) : null,   // CT-1b (Q8): bản chụp cài đặt chương trình lúc tạo phiên — chốt tính theo bản này
      tinh.comboChup ? JSON.stringify(tinh.comboChup) : null]);   // COMBO-1a: bản chụp các combo của đơn lúc tạo phiên — chốt + màn khách tính theo bản này
    const id = Number(ins.lastInsertRowid);
    // GIAO-MA-1: phiên GIỮ lượt mã Ahamove của đơn (số tiền phiên đã trừ mã) — hết lượt (người khác vừa giành) thì không tạo phiên, khách tính phí lại.
    if (tinh.chiTiet?.ma_aha_id && !(await giaoHang.giuMaChoPhien(tx, id, tinh.chiTiet.ma_aha_id, tinh.chiTiet.che_do_aha))) {
      return { huy: true, ...loi(409, 'MA_AHA_DA_HET', giaoHang.LOI_BAO_PHI.MA_AHA_DA_HET) };
    }
    const so = cach === 'payos' || kenh === 'APP' ? await capSoHoaDon(tx, { kenh: kenh === 'APP' ? 'APP' : 'HD', phienId: id, now }) : null;
    if (cach !== 'payos') return { id };
    const noiDung = cong.NOI_DUNG_SO_HD ? noiDungCk(so) : 'TQD' + id;
    if (!cong.NOI_DUNG_SO_HD && noiDung.length > NOI_DUNG_TOI_DA) return { huy: true, ...loi(409, 'MA_PHIEN_QUA_DAI', 'Mã phiên vượt 6 chữ số — nội dung chuyển khoản quá 9 ký tự, báo chủ quán') };
    await tx.run('UPDATE pos_phien_thanh_toan SET ma_payos = ?, noi_dung = ? WHERE id = ?', [id, noiDung, id]);
    return { id };
  }).catch(async (e) => {
    // KET-NOI-1 B1 (khiTrung): hai lần gửi cùng mã mà kho KHÔNG xếp hàng giao dịch (Turso CHƯA KIỂM) → lần sau đụng khoá UNIQUE → trả phiên lần đầu.
    const daCoTrung = maGui && laTrungKhoa(e) ? await phienCuaMa({ queryOne }, maGui, thanDon, cach, nguoi, !!b.tru_tai_khoan) : null;
    if (daCoTrung) return { huy: true, ...daCoTrung };
    throw e;
  });
  if (kq.huy) return { status: kq.status, body: kq.body };
  let phien = await queryOne('SELECT * FROM pos_phien_thanh_toan WHERE id = ?', [kq.id]);
  if (cach === 'payos') {
    try {
      // CHU-KHACH-1: QR QUẦY mang mẫu nội dung CK của quán (Cài đặt › Chữ gửi khách); noi_dung LƯU vẫn là chuỗi chuẩn → webhook so BẰNG như cũ.
      // Phiên App (kenh 'APP') giữ chuỗi chuẩn: QR đi ra /api/kh (qr.chuoi — hợp đồng v11 ghi `TQD<…> APP<4 số>`), phiếu đợt 1 không đổi /api/kh.
      // payOS (không NOI_DUNG_SO_HD) giữ TQD<id> — đối soát theo orderCode, mô tả tối đa 9 ký tự.
      // Đọc mẫu lỗi (kho chập chờn) → chuỗi chuẩn: chữ không được làm hỏng việc thu tiền.
      const qrNoiDung = cong.NOI_DUNG_SO_HD && kenh !== 'APP' ? await noiDungQr(phien.noi_dung).catch(() => phien.noi_dung) : phien.noi_dung;
      const link = await cong.taoQr({ id: phien.ma_payos, soTien: phien.con_lai, noiDung: qrNoiDung, hetGiay, ho: hoCuaPhien(phien) });   // CONG-HO-1: tài khoản hộ của phiên (payOS / SePay bỏ qua)
      await run('UPDATE pos_phien_thanh_toan SET qr = ?, checkout_url = ? WHERE id = ?', [link.qr, link.checkout_url, phien.id]);
      phien = { ...phien, ...link };
    } catch (e) {
      console.error('Cổng QR tạo QR lỗi:', e.message);
      await run("UPDATE pos_phien_thanh_toan SET trang_thai = 'loi' WHERE id = ? AND trang_thai = 'cho'", [phien.id]);   // nhả phần giữ
      return loi(502, 'PAYOS_LOI', 'Cổng QR không tạo được QR — thử lại, hoặc dùng QR tĩnh của quán');
    }
  }
  return { status: 200, body: { success: true, phien: tomPhien(phien) } };
}

/** Chốt phiên qua taoDon. nguon: tien_mat · tai_khoan · payos · sepay · tingee · tay. them: { khachDua, nguoi, lyDo, maGd (mã giao dịch ngân hàng),
 *  suKien(tx) — ghi trong giao dịch, muon (CHỈ route xác nhận tay — phiên quầy — và webhook tiền về muộn của đơn App chỉ thẻ / chỉ nạp đặt; cho chốt phiên 'cho' đã hết hạn
 *  hoặc 'huy') }. */
async function chotPhien(phien, nguon, them = {}) {
  // KET-NOI-1 B2: quầy gửi lại lệnh chốt mà CHÍNH lần chốt trước đã ghi xong → trả đơn đã ghi, không ghi gì. CHỈ route /chot đặt lapLai (route
  // chỉ nhận phiên tiền mặt / trả đủ tài khoản). Webhook, xác nhận tay (không lapLai) và phiên của ĐƠN APP (chốt ở donApp.js với nguon
  // 'tai_khoan' trùng quầy — soát vòng 1) lần hai vẫn 409 như cũ.
  if (them.lapLai === true && phien.trang_thai === 'da_thu'
    && !(await queryOne('SELECT 1 AS co FROM pos_don_app WHERE phien_id = ?', [phien.id]))) {
    return { status: 200, body: { success: true, order: await queryOne('SELECT id, code FROM pos_orders WHERE id = ?', [phien.order_id]), lap_lai: true } };
  }
  const muon = them.muon === true;
  // Báo sớm theo trạng thái vừa đọc (khỏi tính lại đơn); cổng THẬT là câu ghi cho → da_thu trong giao dịch (vaoGiaoDich).
  const conChot = muon ? ['cho', 'huy'].includes(phien.trang_thai) : phien.trang_thai === 'cho' && phien.het_han > getNow();
  if (!conChot) return loi(409, 'PHIEN_DA_CHOT', 'Phiên thanh toán đã chốt, đã huỷ hoặc đã hết hạn');
  const cachTra = phien.cach === 'tien_mat' ? 'cash' : phien.cach === 'tai_khoan' ? 'balance' : 'transfer';
  const thu = tienMatThu(phien);   // LAM-TRON-1: khách đưa / trả lại theo số ĐÃ tròn; cash_amount giữ số chưa tròn (taoDonGoc tự làm tròn lại)
  // TIEN-THUA-2: cờ "không đủ tiền trả lại" CHỈ từ lệnh chốt của quầy (them.giuTienThoi) — GHI ĐÈ cờ lén trong thân phiên; có cờ mà không gửi tiền
  // khách đưa → 0 (không lấy số đã tròn làm mặc định — taoDon từ chối TIEN_THOI_KHONG_CO).
  const giuTienThoi = them.giuTienThoi === true && cachTra === 'cash';
  const khachDua = cachTra === 'cash' ? Number(them.khachDua ?? (giuTienThoi ? 0 : thu)) : 0;
  const body = { ...JSON.parse(phien.than), payment_method: cachTra, balance_amount: phien.giu_vi, parent_balance_amount: phien.giu_vi_me,
    cash_amount: cachTra === 'cash' ? phien.con_lai : 0, transfer_amount: cachTra === 'transfer' ? phien.con_lai : 0,
    cash_received: khachDua, change_amount: cachTra === 'cash' ? khachDua - thu : 0, giu_tien_thoi: giuTienThoi };
  // GIAM-DOT-1: kênh của phiên = có dòng đơn App trỏ tới (donApp ghi phien_id TRƯỚC khi chốt) — không theo tên người chốt (nhân viên xác nhận tay đơn App).
  const kenh = (await queryOne('SELECT 1 AS co FROM pos_don_app WHERE phien_id = ?', [phien.id])) ? 'app' : 'quay';
  const r = gomRes();
  await taoDon({ body, user: { username: them.nguoi || phien.nguoi_tao } }, r, {
    id: phien.id,
    kenh,
    taoLuc: phien.tao_luc,   // Q16: hạn voucher xét theo ngày tạo phiên (giá phiên đã tính có voucher)
    hoId: hoCuaPhien(phien),   // DONVI-1a: hộ của phiên (lúc tạo), không tính lại theo giờ chốt
    ctChup: phien.ct_chup ? JSON.parse(phien.ct_chup) : null,   // CT-1b (Q8): chương trình theo bản chụp lúc tạo phiên
    comboChup: phien.combo_chup ? JSON.parse(phien.combo_chup) : null,   // COMBO-1a: combo theo bản chụp lúc tạo phiên
    muon,   // CT-1b (Q14): chốt muộn không chặn lượt (khách đã trả tiền) — kiemDonCt không chặn, câu ghi sổ có điều kiện không ghi được thì ghi lại bỏ điều kiện, đơn ghi nhật ký vượt lượt
    vaoGiaoDich: async (tx, now) => {
      const cong = await tx.run(`UPDATE pos_phien_thanh_toan SET trang_thai = 'da_thu', nguon = ?, ly_do = ?, nguoi_xac_nhan = ?, luc_chot = ?
        WHERE id = ? AND (trang_thai = 'cho' AND het_han > ? OR ? = 1 AND trang_thai IN ('cho', 'huy'))`,
      [nguon, them.lyDo || null, nguon === 'tay' ? them.nguoi : null, now, phien.id, now, muon ? 1 : 0]);
      if (cong.changes !== 1) return false;
      if (them.suKien) await them.suKien(tx);
      return true;
    },
    sauGhiDon: async (tx, orderId) => {
      await tx.run('UPDATE pos_phien_thanh_toan SET order_id = ? WHERE id = ?', [orderId, phien.id]);
      if (them.maGd) await tx.run('UPDATE pos_orders SET ma_gd = ? WHERE id = ?', [String(them.maGd).slice(0, 64), orderId]);
      if (nguon === 'tay') {
        await ghiNhatKy(orderId, 'xac_nhan_ck_tay', `Xác nhận tay chuyển khoản ${tien(phien.con_lai)}${muon ? ' (sau khi QR hết hạn / huỷ)' : ''} — ${them.lyDo}`,
          them.nguoi, { phien: phien.id, so_tien: phien.con_lai, ly_do: them.lyDo, muon }, tx);
      }
    },
  });
  // Chốt hỏng vì ĐƠN (giá / hàng / mã đổi — 4xx của taoDon, không phải cổng hay kho bận) → phiên 'loi': thôi giữ, không chốt lại được.
  // Chốt muộn hỏng (ví thiếu, giá đổi) KHÔNG khoá phiên: khách nạp thêm rồi xác nhận lại được.
  // TIEN-THUA-2: từ chối giữ tiền trả lại (vượt trần / không có / không áp) là lỗi CÁCH TRẢ, không phải lỗi đơn → phiên vẫn chốt lại được (trả tiền thường).
  const MA_KHONG_KHOA = ['PHIEN_DA_CHOT', 'KHO_BAN', 'TIEN_THOI_KHONG_CO', 'TIEN_THOI_VUOT_TRAN', 'TIEN_THOI_KHONG_AP'];
  if (!muon && r.statusCode >= 400 && r.statusCode < 500 && !MA_KHONG_KHOA.includes(r.body?.code)) {
    await run("UPDATE pos_phien_thanh_toan SET trang_thai = 'loi', ly_do = ? WHERE id = ? AND trang_thai = 'cho'",
      [String((r.body?.code || r.body?.error || '') + (r.body?.mon ? `: ${r.body.mon}` : '')).slice(0, 200), phien.id]);   // KHO-3a B3c: lỗi kho nêu tên món
  }
  return { status: r.statusCode, body: r.body };
}

module.exports = { taoPhien, chotPhien, tomPhien, tienMatThu, gomRes, HAN_PHUT };
