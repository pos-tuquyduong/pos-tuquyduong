/**
 * P3 — phiên thanh toán ở quầy (JWT nhân viên) + webhook payOS / SePay / Tingee (công khai, chỉ tin chữ ký — SEPAY-1, TINGEE-1).
 * Không đường nào cho nhân viên tự đánh dấu "đã thu chuyển khoản": phiên payos (QR tự xác nhận: payOS, SePay hoặc Tingee) chỉ chốt bằng webhook đúng chữ ký, phiên payos / ck_tay
 * chốt tay CHỈ qua xac-nhan-tay (quyền xac_nhan_ck_tay, có lý do). Mọi lối chốt đi qua MỘT chotPhien (utils/giuCho.js).
 */
const express = require('express');
const crypto = require('crypto');
const { query, queryOne, run } = require('../database');
const { hoCuaPhien } = require('../ho/tinh');   // DONVI-1a: tiền vào ví thay đơn — hộ của phiên
const { dsHo, tenHo } = require('../ho/duLieu');   // CONG-HO-1: tên hộ trong lý do "tiền vào tài khoản khác"
const { authenticate, checkPermission } = require('../middleware/auth');
const { getNow, chuoiSoHd, cheSdt } = require('../utils/helpers');   // cheSdt: SĐT trên màn QR quầy che giữa (một hàm chung, KH-THEM-TT-1)
const { chanKhoa } = require('../khoa_khach/duLieu');   // KHOA-KH-1: khách đang khoá — chặn việc khách đứng ở quầy
const { loiGhi, ghiVi, trongGiaoDich } = require('./wallets');
const { taoPhien, chotPhien, tomPhien, tienMatThu } = require('../utils/giuCho');
const LOI_KHO = ['HET_HANG', 'THIEU_NGUYEN_LIEU', 'CHUA_CO_CONG_THUC'];   // KHO-3a: mã chặn bán theo kho (kho/banHang.js)

// KHO-3a B3c — MỘT vị từ "dòng hoàn của phiên" (soát vòng 3): vào ví HOẶC yêu cầu HOÀN TIỀN TAY (khách không ví), của đường TAY (khoá `tay:<phiên>`)
// hoặc đường CỔNG (cùng ma_payos). Hỏi "đường KIA đã hoàn chưa": tay hỏi → xét dòng cổng; cổng hỏi → CHỈ xét dòng tay (khách chuyển hai lần thật qua
// cổng thì cả hai vẫn vào ví — K5; hai CỔNG khác nhau cùng báo do congKiaDaBao chặn, ở cả nhánh có lẫn không SĐT). Đường GHI gọi nó TRONG giao dịch ghi
// (BEGIN IMMEDIATE xếp hàng hai đường); GET /phien/:id chỉ đọc để hiện màn QR.
const HOAN_TIEN_TAY = 'HOÀN TIỀN TAY';
const KHONG_HOAN_LAI = 'đã có yêu cầu hoàn — KHÔNG hoàn lần hai';
const dongHoanCua = (q, p) => q.query(`SELECT khoa, ket_qua FROM pos_payos_su_kien WHERE (khoa = ? OR (ma_payos IS NOT NULL AND ma_payos = ?))
  AND (ket_qua = 'vao_vi' OR (ket_qua = 'chua_khop' AND ly_do LIKE ?))`, [`tay:${p.id}`, p.ma_payos ?? null, `%${HOAN_TIEN_TAY}%`]);
const laDongTay = (d) => String(d.khoa).startsWith('tay:');
const daHoanDuongKia = async (q, p, tuTay) => (await dongHoanCua(q, p)).some((d) => laDongTay(d) !== tuTay);

/** KHO-3a B3c — xác nhận tay hỏng vì kho: { vao_vi: số } | { hoan_tay: số } | { da_hoan: true }. Một lần: khoá dòng báo `tay:<phiên>` (ON CONFLICT DO NOTHING);
 *  đường cổng đã hoàn (daHoanDuongKia) → dòng `tay:` chua_khop KHONG_HOAN_LAI, không cộng, không thêm yêu cầu hoàn. */
async function hoanTayHetHang(p, mon, nguoi) {
  const soTien = Number(p.con_lai) || 0;
  const lyDo = `Hết hàng: ${mon || 'món'} — xác nhận tay, không tạo được đơn`;
  return trongGiaoDich(async (tx) => {
    // Đóng phiên CÙNG giao dịch (soát bảo mật): đã hoàn thì không xác nhận tay lại được thành đơn (chotPhien kiểu muộn chỉ nhận 'cho' / 'huy').
    await tx.run("UPDATE pos_phien_thanh_toan SET trang_thai = 'loi', ly_do = ? WHERE id = ? AND trang_thai IN ('cho', 'huy', 'loi')",
      [`HET_HANG: ${mon || 'món'}`, p.id]);
    const ghi = (ketQua, chu) => tx.run(CAU_GHI, [`tay:${p.id}`, p.ma_payos ?? null, soTien, ketQua, chu, JSON.stringify({ phien: p.id, nguoi }), getNow()]);
    if (await daHoanDuongKia(tx, p, true)) {
      await ghi('chua_khop', `${lyDo} — cổng ${KHONG_HOAN_LAI} — đối chiếu sao kê`);
      return { da_hoan: true };
    }
    if (!p.phone) {
      await ghi('chua_khop', `${lyDo} — khách chưa có tài khoản: ${HOAN_TIEN_TAY} ${soTien}`);
      return { hoan_tay: soTien };
    }
    if ((await ghi('vao_vi', `${lyDo} — ${LY_DO_VAO_VI} ${p.phone} (phiên #${p.id})`)).changes !== 1) return { da_hoan: true };
    await ghiVi(tx, { phone: p.phone, loai: 'topup', soTien, cachTra: 'transfer', nguoi, luc: getNow(), cot: 'total_topup', soCot: soTien, ho: hoCuaPhien(p),   // DONVI-1a: tiền đã vào TK hộ của phiên
      ghiChu: `Hết hàng ${mon || ''} — hoàn tiền chuyển khoản phiên #${p.id} (xác nhận tay)` });
    return { vao_vi: soTien };
  });
}
const { datPin, xoaPin } = require('../utils/pinKhach');
const payos = require('../utils/payos');
const sepay = require('../utils/sepay');
const tingee = require('../utils/tingee');
const { LY_DO_HAI_CONG, LY_DO_TK_KHAC, LY_DO_VAO_VI, congCuaKhoa, TEN_CONG } = require('../utils/congQr');
const { phienDaXuLy } = require('../utils/tienVeDaXuLy');   // DOISOAT-XULY-1 Q3

const router = express.Router();
const webhook = express.Router();
const tra = (res, kq) => res.status(kq.status).json(kq.body);
const loi = (res, status, code, error) => res.status(status).json({ error, code });
const LY_DO_TOI_THIEU = 3;   // ký tự — cùng mức với điều chỉnh số dư (wallets.js /adjust)
const lyDoHopLe = (x) => typeof x === 'string' && x.trim().length >= LY_DO_TOI_THIEU;
const docPhien = (id) => queryOne('SELECT * FROM pos_phien_thanh_toan WHERE id = ?', [id]);
// Phiên của đơn App (KH-MUA-1 nối qua pos_don_app.phien_id) — quầy KHÔNG xác nhận tay tạo lại đơn App khi tiền về muộn (chủ quán Q1b 05.11);
// tiền về muộn: đơn chỉ thẻ / chỉ nạp máy tự chốt (KH-NAP-1), đơn khác vào tài khoản khách (xuLyTienVe).
// KH-NAP-1: thân phiên chỉ có thẻ hạng hoặc gói nạp (không đồ uống, không gói trả trước) — vị từ tiền về muộn vẫn chốt đơn.
const chiTheNap = (x) => { const d = JSON.parse(x.than || '{}'); return !d.items?.length && !d.package_buy && (!!d.membership_buy || d.goi_nap_id != null || !!d.gift_card); };   // QUA-TANG-1: chỉ-gift như chỉ-nạp
const laPhienApp = async (id) => !!(await queryOne('SELECT 1 AS co FROM pos_don_app WHERE phien_id = ?', [id]));
const soHdCuaPhien = async (id) => {
  const s = await queryOne('SELECT kenh, so FROM pos_so_hoa_don WHERE phien_id = ?', [id]);
  return s ? chuoiSoHd(s) : `phiên #${id}`;
};

router.post('/phien', authenticate, async (req, res) => {
  try {
    tra(res, await taoPhien(req.body || {}, req.user.username));
  } catch (err) {
    loiGhi(res, err);
  }
});

router.get('/phien/:id', authenticate, async (req, res) => {
  try {
    const p = await docPhien(req.params.id);
    if (!p) return loi(res, 404, 'KHONG_THAY_PHIEN', 'Không tìm thấy phiên thanh toán');
    const o = p.order_id ? await queryOne('SELECT id, code FROM pos_orders WHERE id = ?', [p.order_id]) : null;
    const tom = tomPhien(p, o);
    if (tom.het_hang) {   // KHO-3a B3c (vòng 4): màn QR quầy nói theo dòng hoàn THẬT (cùng vị từ dongHoanCua), số tiền + SĐT che giữa như Đơn App
      const ds = await dongHoanCua({ query }, p);
      tom.het_hang = { ...tom.het_hang, vao_vi: ds.some((d) => d.ket_qua === 'vao_vi'), hoan_tay: ds.some((d) => d.ket_qua === 'chua_khop'),
        so_tien: Number(p.con_lai) || 0, sdt: p.phone ? cheSdt(p.phone) : null };
    }
    res.json({ success: true, phien: tom });
  } catch (err) {
    loiGhi(res, err);
  }
});

// Quầy chốt phiên tiền mặt (đủ tiền khách đưa) hoặc phiên trả đủ bằng tài khoản. Phiên payos / ck_tay KHÔNG chốt ở đây.
router.post('/phien/:id/chot', authenticate, async (req, res) => {
  try {
    const p = await docPhien(req.params.id);
    if (!p) return loi(res, 404, 'KHONG_THAY_PHIEN', 'Không tìm thấy phiên thanh toán');
    if (p.cach !== 'tien_mat' && p.cach !== 'tai_khoan') {
      return loi(res, 400, 'PHIEN_KHONG_CHOT_TAY', 'Phiên chuyển khoản chỉ chốt khi tiền về (hoặc chủ quán / quản lý xác nhận tay)');
    }
    const khachDua = (req.body || {}).cash_received;
    // TIEN-THUA-2: bấm "không đủ tiền trả lại" → đơn không làm tròn; đủ / dư theo số CHÍNH XÁC do taoDon xét (xetTienThoi) — bỏ cổng số đã tròn
    const giuTienThoi = (req.body || {}).giu_tien_thoi === true;
    if (!giuTienThoi && p.cach === 'tien_mat' && khachDua != null && !(Number(khachDua) >= tienMatThu(p))) {   // LAM-TRON-1: đủ theo số đã tròn
      return loi(res, 400, 'TIEN_KHACH_DUA_THIEU', 'Tiền khách đưa chưa đủ');
    }
    tra(res, await chotPhien(p, p.cach, { khachDua, giuTienThoi, nguoi: req.user.username, lapLai: true }));   // KET-NOI-1 B2: gửi lại lệnh chốt → đơn đã ghi
  } catch (err) {
    loiGhi(res, err);
  }
});

router.post('/phien/:id/huy', authenticate, async (req, res) => {
  try {
    const r = await run("UPDATE pos_phien_thanh_toan SET trang_thai = 'huy', luc_chot = ? WHERE id = ? AND trang_thai = 'cho'", [getNow(), req.params.id]);
    if (r.changes !== 1) return loi(res, 409, 'PHIEN_DA_CHOT', 'Phiên đã chốt hoặc đã huỷ');
    res.json({ success: true });
  } catch (err) {
    loiGhi(res, err);
  }
});

router.post('/phien/:id/xac-nhan-tay', authenticate, checkPermission('xac_nhan_ck_tay'), async (req, res) => {
  try {
    const lyDo = (req.body || {}).ly_do;
    if (!lyDoHopLe(lyDo)) return loi(res, 400, 'CAN_LY_DO', `Nhập lý do xác nhận tay (tối thiểu ${LY_DO_TOI_THIEU} ký tự)`);
    const p = await docPhien(req.params.id);
    if (!p) return loi(res, 404, 'KHONG_THAY_PHIEN', 'Không tìm thấy phiên thanh toán');
    if (p.cach !== 'payos' && p.cach !== 'ck_tay') return loi(res, 400, 'PHIEN_KHONG_PHAI_CK', 'Chỉ xác nhận tay phiên chuyển khoản');
    // Q1a (chủ quán 05.11): tiền về sau khi QR hết hạn / đã huỷ → phiên QUẦY xác nhận tay được (đơn nhận lại số đã giữ); phiên App thì không.
    const muon = !p.order_id && (p.trang_thai === 'huy' || (p.trang_thai === 'cho' && p.het_han <= getNow()));
    if (muon && await laPhienApp(p.id)) {
      return loi(res, 409, 'PHIEN_APP_KHONG_TAO_LAI', 'Đơn App đã huỷ / hết hạn — không tạo lại đơn bằng tay; tiền về muộn máy tự xử lý (đơn chỉ thẻ / chỉ nạp tự chốt, đơn khác cộng vào tài khoản khách)');
    }
    // DOISOAT-XULY-1 Q3: báo tiền về của phiên đã "Đã xử lý" ở Đối soát (vd đã trả lại khách) → không tạo đơn; muốn tạo thì Mở lại trước.
    // Kiểm TRONG giao dịch chốt (LUAT §5 — đánh dấu xen giữa cũng bị bắt; huỷ cả giao dịch, không đơn). Câu chốt phiên chạy TRƯỚC phần trừ kho
    // (giuCho vaoGiaoDich) nên hết hàng cũng không tới nhánh hoàn tay (bài thử A12d · đối chứng A12e).
    let chanGiua = false;
    const kq = await chotPhien(p, 'tay', { nguoi: req.user.username, lyDo: lyDo.trim(), muon, suKien: async (tx) => {
      if (await phienDaXuLy(p.ma_payos, tx)) { chanGiua = true; throw new Error('DOISOAT-XULY-1: tiền về vừa được đánh dấu xử lý — huỷ chốt'); }
    } });
    if (chanGiua) return loi(res, 409, 'TIEN_VE_DA_XU_LY', 'Tiền về của phiên này đã được đánh dấu xử lý ở Đối soát — Mở lại trước khi tạo đơn');
    // KHO-3a B3c: xác nhận tay = tiền ĐÃ về. Không tạo được đơn vì kho → hoàn ĐÚNG số tiền vào ví khách một lần (khoá dòng báo `tay:<phiên>`),
    // khách không có ví → dòng chua_khop "HOÀN TIỀN TAY" (Đối soát CẦN XEM). Cùng mã kho (LOI_KHO) với nhánh tiền về qua cổng (xuLyTienVe).
    if (kq.status === 400 && LOI_KHO.includes(kq.body?.code)) kq.body = { ...kq.body, hoan: await hoanTayHetHang(p, kq.body.mon, req.user.username) };
    tra(res, kq);
  } catch (err) {
    loiGhi(res, err);
  }
});

// PIN ở quầy: CHỈ đặt lần đầu (khách gõ 2 lần). Đổi PIN ở App KH; quên PIN → xoá (owner / manager) rồi đặt lại.
router.post('/pin', authenticate, async (req, res) => {
  try {
    const b = req.body || {};
    if (await chanKhoa(res, b.phone)) return;
    const kq = await datPin(b.phone, b.pin, b.pin_lai, { lanDau: true, viec: 'dat_quay', nguoi: req.user.username });
    if (kq.loi) return loi(res, ...kq.loi);
    res.json({ success: true });
  } catch (err) {
    loiGhi(res, err);
  }
});

router.post('/pin/xoa', authenticate, checkPermission('xoa_pin_khach'), async (req, res) => {
  try {
    const b = req.body || {};
    if (!lyDoHopLe(b.ly_do)) return loi(res, 400, 'CAN_LY_DO', `Nhập lý do xoá PIN (tối thiểu ${LY_DO_TOI_THIEU} ký tự)`);
    const kq = await xoaPin(b.phone, b.ly_do.trim(), req.user.username);
    if (kq.loi) return loi(res, ...kq.loi);
    res.json({ success: true });
  } catch (err) {
    loiGhi(res, err);
  }
});

// ── Webhook tiền về: payOS + SePay + Tingee (công khai, chỉ tin chữ ký) ────
// Sai chữ ký → 4xx, không ghi gì. Đúng chữ ký → MỖI báo một dòng pos_payos_su_kien (khoa UNIQUE: báo lặp dừng ở đó) và trả 200
// {"success": true} (payOS, SePay coi là đã nhận, thôi gửi lại; Tingee đổi thành {"code":"00"}) — trừ khi máy chủ lỗi giữa chừng (5xx) hoặc kho bận (409 KHO_BAN): chưa ghi gì,
// để cổng báo lại. MỘT hàm xuLyTienVe cho mọi cổng (SEPAY-1): khoá, khớp phiên, chua_khop, chốt.
const DANG_GIO = /^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}:\d{2}$/;
const CAU_GHI = `INSERT INTO pos_payos_su_kien (khoa, ma_payos, so_tien, ket_qua, ly_do, du_lieu, luc) VALUES (?, ?, ?, ?, ?, ?, ?)
  ON CONFLICT(khoa) DO NOTHING`;
// "Hai cổng" ở đường vào ví (Q6 B, chủ quán 06.11): một khoản báo qua HAI cổng (payOS, SePay, Tingee) mang hai khoá khác nhau, và hai cổng không giữ cùng
// thứ tự (gửi lại sau khi Render ngủ) — máy không phân biệt chắc "bản sao" với "khoản thật thứ hai". Nên phiên đã có báo tiền vào từ CỔNG KIA
// (khop, chua_khop, vao_vi — trừ báo thất bại / không thuộc phiên / tiền vào tài khoản khác) thì KHÔNG tự cộng ví: ghi CẦN XEM, chủ quán đối
// chiếu sao kê, cộng tay. Ví không bao giờ cộng thừa. Một cổng (cấu hình QUYET_DINH 01.11) không bao giờ chạm vế này. tx: đọc TRONG giao dịch ghi —
// ở vaoVi là câu đọc đầu; ở chốt muộn (KH-NAP-1) là sau câu ghi phiên + dòng báo của chính cổng này (dòng đó bị loại theo cổng) — hai báo tới cùng lúc
// thì báo sau thấy dòng của báo trước. `{ query }` (ngoài giao dịch) chỉ là báo sớm cho vị từ muonChot.
async function congKiaDaBao(tx, t) {
  const ds = await tx.query(`SELECT khoa FROM pos_payos_su_kien WHERE ma_payos = ? AND ket_qua NOT IN ('that_bai', 'khong_phien')
    AND COALESCE(ly_do, '') NOT LIKE ?`, [t.ma, LY_DO_TK_KHAC + '%']);
  return ds.some((d) => congCuaKhoa(d.khoa) !== t.nguon);
}

/** t: { khoa, noiDung (nội dung số hoá đơn đã chuẩn hoá — SePay, Tingee) | ma (mã phiên | null), soTien, luc (giờ VN của giao dịch), maGd (mã giao dịch
 *  ngân hàng), duLieu, nguon ('payos' | 'sepay' | 'tingee'), boQua (lý do ghi khong_phien ngay), khongPhien (lý do khi mã không thuộc phiên),
 *  thatBai (lý do ghi that_bai), tkKhac (số tài khoản nhận sai — SePay, Tingee), ho (hộ có tài khoản nhận tiền — Tingee; không có = hộ 1) }. */
async function xuLyTienVe(res, t) {
  const p = t.boQua ? null
    : t.noiDung ? await queryOne("SELECT * FROM pos_phien_thanh_toan WHERE noi_dung = ? AND cach = 'payos' ORDER BY id DESC LIMIT 1", [t.noiDung])
      : t.ma ? await queryOne("SELECT * FROM pos_phien_thanh_toan WHERE ma_payos = ? AND cach = 'payos'", [t.ma]) : null;
  if (p) t.ma = p.ma_payos;   // cột pos_payos_su_kien.ma_payos giữ nghĩa cũ (= mã phiên) cho daBao, đơn App, Đối soát
  const thamSo = (ketQua, lyDo) => [t.khoa, t.ma, t.soTien, ketQua, lyDo, JSON.stringify(t.duLieu), getNow()];
  const ghi = async (ketQua, lyDo) => { await run(CAU_GHI, thamSo(ketQua, lyDo)); res.json({ success: true }); };
  if (!p) return ghi('khong_phien', t.boQua || t.khongPhien);
  if (t.tkKhac) return ghi('chua_khop', `${LY_DO_TK_KHAC} ${t.tkKhac}`);
  // CONG-HO-1: tiền vào tài khoản hộ A cho phiên của hộ B → KHÔNG chốt, không vào ví (chủ quán 26.12 luật 4). Một vế cho MỌI cổng, trước mọi nhánh chốt /
  // chốt muộn / vào ví / hoàn hết hàng. Hộ của tin: Tingee đặt t.ho (docBao); payOS / SePay chỉ có tài khoản hộ 1. Cụm LY_DO_TK_KHAC → Đối soát CẦN XEM.
  const hoTien = t.ho ?? 1, hoPhien = hoCuaPhien(p);
  if (hoTien !== hoPhien) {
    const ds = await dsHo({ query });
    return ghi('chua_khop', `${LY_DO_TK_KHAC} (tài khoản của ${tenHo(ds, hoTien)}, phiên của ${tenHo(ds, hoPhien)})`);
  }
  if (t.thatBai) return ghi('that_bai', t.thatBai);
  const luc = DANG_GIO.test(String(t.luc || '')) ? String(t.luc).replace(' ', 'T') : getNow();
  // Q1b + chủ quán 05.11 lượt 2: phiên App đã huỷ / hết hạn, HOẶC 'loi' (không tạo được đơn — vd hết hàng lúc tiền về đúng hạn), tiền về →
  // KHÔNG tạo đơn (trừ đơn chỉ thẻ / chỉ nạp về đúng số — KH-NAP-1 muonChot dưới); số tiền thật đã về cộng vào tài khoản khách của phiên. MỘT vị từ (vaoViDuoc), MỘT hàm ghi (vaoVi): dòng báo + dòng ví cùng
  // MỘT giao dịch, chỉ cộng khi dòng báo mới được ghi (changes 1) — báo lặp / hai báo cùng lúc cộng đúng một lần. Phiên QUẦY chỉ vào đây khi chốt hỏng
  // vì KHO và phiên có SĐT (KHO-3a B3c, nhánh loiKho dưới).
  const laApp = !!p.phone && t.soTien > 0 && await laPhienApp(p.id);
  const vaoViDuoc = (x) => ['huy', 'loi'].includes(x.trang_thai) || (x.trang_thai === 'cho' && (luc > x.het_han || x.het_han <= getNow()));
  const vaoVi = async (x) => {
    const soHd = await soHdCuaPhien(x.id), maGd = t.maGd || '—';
    const dau = x.trang_thai === 'loi' ? `không tạo được đơn (${x.ly_do || 'lỗi'})` : `tiền về muộn${x.ly_do ? `, không tạo được đơn (${x.ly_do})` : ''}`;
    await trongGiaoDich(async (tx) => {
      // Cổng kia đã báo tiền cho phiên (congKiaDaBao — câu đọc ĐẦU giao dịch ghi) → chua_khop + LY_DO_HAI_CONG (CẦN XEM), KHÔNG cộng.
      if (await congKiaDaBao(tx, t)) {
        await tx.run(CAU_GHI, thamSo('chua_khop', `${dau} — có thể ${LY_DO_HAI_CONG} (cổng kia đã báo tiền cho ${soHd}) · mã GD ${maGd}: máy KHÔNG tự cộng`
          + ` — đối chiếu sao kê, khoản chưa cộng thì cộng tay vào tài khoản ${x.phone}`));
        return;
      }
      // KHO-3a (soát bảo mật + vòng 3): đường tay đã hoàn khoản này lúc hết hàng (daHoanDuongKia) → KHÔNG cộng lần hai, CẦN XEM.
      if (await daHoanDuongKia(tx, x, false)) {
        await tx.run(CAU_GHI, thamSo('chua_khop', `${dau} — xác nhận tay ${KHONG_HOAN_LAI} (${soHd}) · mã GD ${maGd} — đối chiếu sao kê`));
        return;
      }
      const ins = await tx.run(CAU_GHI, thamSo('vao_vi', `${dau} — ${LY_DO_VAO_VI} ${x.phone} (${soHd}) · mã GD ${maGd}`));
      if (ins.changes !== 1) return;
      await ghiVi(tx, { phone: x.phone, loai: 'topup', soTien: t.soTien, cachTra: 'transfer', nguoi: t.nguon, luc: getNow(), cot: 'total_topup', soCot: t.soTien, ho: hoCuaPhien(x),
        ghiChu: (x.trang_thai === 'loi' ? `Không tạo được đơn ${soHd} (${x.ly_do || 'lỗi'})`
          : `Tiền về muộn ${soHd} (đơn App đã huỷ / hết hạn${x.ly_do ? `; không tạo được đơn: ${x.ly_do}` : ''})`) + ` · mã GD ${maGd}` });
    });
    return res.json({ success: true });
  };
  // KH-NAP-1 (chủ quán 14.11): đơn App CHỈ thẻ / CHỈ nạp, tiền về ĐÚNG số sau khi QR hết hạn / đơn đã huỷ → chốt đơn y như đúng hạn, qua CHÍNH lời gọi
  // chotPhien dưới (kiểu muộn — cùng cờ với xác nhận tay quầy). Không chốt được (gói tắt, hạng cao hơn, giá đổi…) → nhánh chốt hỏng cũ: ghi lý do vào
  // phiên rồi vào ví. Khoá chống trùng = câu ghi phiên của chotPhien; cổng kia đã báo → không chốt (vào nhánh vaoVi cũ, chua_khop cần xem).
  // Phiên 'loi' không cần loại riêng: chotPhien kiểu muộn chỉ nhận 'cho' / 'huy' → trả PHIEN_DA_CHOT → vào ví như cũ.
  // Báo ĐÃ GHI (cùng khoá — cổng gửi lại) không bao giờ chốt: chốt muộn hỏng không khoá phiên (giuCho.js), lần đầu đã vào ví → gửi lại sau khi gỡ nguyên
  // nhân (gói bật lại) mà chốt là cộng hai lần (soát vòng 1). Hai báo cùng khoá tới cùng lúc: câu ghi phiên của chotPhien chỉ cho một bên.
  const muonChot = laApp && vaoViDuoc(p) && t.soTien === p.con_lai && chiTheNap(p) && !(await congKiaDaBao({ query }, t))
    && !(await queryOne('SELECT 1 AS co FROM pos_payos_su_kien WHERE khoa = ?', [t.khoa]));
  if (laApp && vaoViDuoc(p) && !muonChot) return vaoVi(p);
  const lyDo = t.soTien !== p.con_lai ? `lệch tiền: về ${t.soTien}, phải thu ${p.con_lai}`
    : luc > p.het_han && !muonChot ? 'tiền về sau khi QR hết hạn' : null;
  if (lyDo) return ghi('chua_khop', lyDo);
  const kq = await chotPhien(p, t.nguon, { muon: muonChot, maGd: t.maGd,
    suKien: async (tx) => {
      const r = await tx.run(CAU_GHI, thamSo('khop', muonChot ? 'tiền về muộn — máy tự chốt đơn chỉ thẻ / chỉ nạp' : null));
      // Soát vòng 2: phép kiểm khoá của muonChot nằm NGOÀI giao dịch — bản sao cùng khoá ghi dòng báo xen giữa (vd đã vào ví) thì dòng này không ghi được:
      // ném → taoDon huỷ cả giao dịch chốt (không đơn), cổng nhận 5xx gửi lại → lần sau thấy khoá, vào nhánh vaoVi (ON CONFLICT, không ghi thêm).
      // Soát vòng 3: vế "cổng kia đã báo" cũng đọc lại TRONG giao dịch (cổng kia ghi xen giữa → cần xem, không chốt) — mọi vế chặn của muonChot.
      if (muonChot && (r.changes !== 1 || await congKiaDaBao(tx, t))) throw new Error('KH-NAP-1: báo cùng khoá / cổng kia ghi giữa chừng — không chốt muộn');
    } });
  if (kq.status === 200) return res.json({ success: true });
  if (kq.status >= 500 || kq.body?.code === 'KHO_BAN') return tra(res, kq);
  if (muonChot) {   // chốt muộn không đánh dấu 'loi' (giuCho.js) → giữ lý do trên phiên cho câu báo khách + quầy; không đổi trạng thái
    await run("UPDATE pos_phien_thanh_toan SET ly_do = ? WHERE id = ? AND trang_thai IN ('cho', 'huy')",
      [String(kq.body?.code || kq.body?.error || 'lỗi').slice(0, 200), p.id]);
  }
  // Chốt hỏng: chotPhien vừa đổi phiên App sang 'loi' (đơn hỏng), hoặc phiên vừa bị huỷ / hết hạn giữa chừng → đọc lại, cùng vị từ, vào ví.
  // KHO-3a B3c (lưới an toàn): hỏng vì KHO (hàng đã giữ mà mất trước khi tiền về) → phiên QUẦY có SĐT khách cũng vào ví (cùng hàm, một lần);
  // không SĐT (khách vãng lai, không ví) → chua_khop "HOÀN TIỀN TAY" (Đối soát CẦN XEM) + màn QR quầy báo lỗi của phiên; đường tay đã hoàn
  // (daHoanDuongKia, đọc + ghi cùng giao dịch) → KHONG_HOAN_LAI, không thêm yêu cầu hoàn thứ hai.
  const loiKho = LOI_KHO.includes(kq.body?.code) && t.soTien > 0;
  const moi = laApp || loiKho ? await docPhien(p.id) : null;
  if (moi && moi.phone && vaoViDuoc(moi)) return vaoVi(moi);
  if (loiKho && moi && !moi.phone) {
    await trongGiaoDich(async (tx) => tx.run(CAU_GHI, thamSo('chua_khop', await congKiaDaBao(tx, t)
      ? `Hết hàng: ${kq.body.mon || 'món'} — có thể ${LY_DO_HAI_CONG} (cổng kia đã báo tiền cho phiên #${moi.id}): ${KHONG_HOAN_LAI} — đối chiếu sao kê`
      : await daHoanDuongKia(tx, moi, false)
        ? `Hết hàng: ${kq.body.mon || 'món'} — xác nhận tay ${KHONG_HOAN_LAI}`
        : `Hết hàng: ${kq.body.mon || 'món'} — khách chưa có tài khoản: ${HOAN_TIEN_TAY} ${t.soTien}`)));
    return res.json({ success: true });
  }
  const sau = kq.body?.code === 'PHIEN_DA_CHOT' ? await queryOne('SELECT trang_thai, nguon, nguoi_xac_nhan, order_id FROM pos_phien_thanh_toan WHERE id = ?', [p.id]) : null;
  // "Hai cổng" chỉ khi phiên do CỔNG KIA chốt và cổng này CHƯA báo gì cho phiên — cổng này báo lần nữa là khách chuyển thêm thật (phải hoàn).
  const daBao = sau ? (await query('SELECT khoa FROM pos_payos_su_kien WHERE ma_payos = ?', [t.ma])).some((x) => congCuaKhoa(x.khoa) === t.nguon) : false;
  return ghi('chua_khop', !sau ? `không tạo được đơn: ${kq.body?.code || kq.body?.error}`
    : sau.nguon === 'tay' ? `đã xác nhận tay trước (${sau.nguoi_xac_nhan}, đơn #${sau.order_id}) — tiền về đúng số: đối chiếu, KHÔNG hoàn`
      : sau.trang_thai === 'da_thu' && TEN_CONG[sau.nguon] && sau.nguon !== t.nguon && !daBao
        ? `đã chốt bằng báo ${TEN_CONG[sau.nguon]} (đơn #${sau.order_id}) — ${LY_DO_HAI_CONG}: đối chiếu sao kê, KHÔNG hoàn`
        : `phiên đang ${sau.trang_thai} lúc tiền về`);
}

webhook.post('/', async (req, res) => {
  try {
    const b = req.body || {};
    if (!payos.kiemChuKy(b.data, b.signature)) return loi(res, 400, 'CHU_KY_SAI', 'Chữ ký không hợp lệ');
    const d = b.data;
    await xuLyTienVe(res, { khoa: `${d.orderCode}:${d.reference ?? ''}`, ma: Number(d.orderCode) || null, soTien: Number(d.amount) || 0,
      luc: d.transactionDateTime, maGd: String(d.reference ?? '').trim() || null, duLieu: d, nguon: 'payos', khongPhien: 'Mã đơn payOS không thuộc phiên nào',
      thatBai: b.code !== '00' || d.code !== '00' ? `payOS báo ${d.code}` : null });
  } catch (err) {
    loiGhi(res, err);
  }
});

// SePay: thân THÔ (index.js gắn express.raw cho riêng đường này trước express.json) — chữ ký tính trên đúng từng byte gửi tới.
const webhookSepay = express.Router();
webhookSepay.post('/', async (req, res) => {
  try {
    if (!sepay.kiemBao(req.headers, req.body)) return res.status(401).json({ success: false, error: 'Chữ ký không hợp lệ', code: 'CHU_KY_SAI' });
    let b;
    try { b = JSON.parse(req.body.toString('utf8')); } catch { b = null; }
    if (!b || typeof b !== 'object' || b.id == null) return res.status(400).json({ success: false, error: 'Thân báo không hợp lệ', code: 'BAO_KHONG_HOP_LE' });
    const d = sepay.docBao(b);
    await xuLyTienVe(res, { ...d, duLieu: { ...b, accumulated: undefined }, nguon: 'sepay',   // không lưu số dư tài khoản quán
      boQua: !d.vao ? 'SePay báo tiền ra' : !d.noiDung && !d.ma ? 'không có mã TQD trong nội dung' : null,
      khongPhien: `mã ${d.noiDung || 'TQD' + d.ma} không thuộc phiên nào` });
  } catch (err) {
    loiGhi(res, err);
  }
});

// TINGEE-1: thân THÔ (index.js gắn express.raw riêng đường này). Trả lời theo viec/TINGEE-1/tai_lieu_tingee.md mục 3: 200 + {"code":"00"} khi
// ghi nhận, {"code":"02"} khi báo lặp (khoá đã có dòng), sai chữ ký 401 + {"code":"09"}. Kho bận / lỗi máy chủ: 409 / 500 với code khác "00" /
// "02" → Tingee gửi lại. CONG-HO-1: MỘT địa chỉ cho mọi hộ — hộ của tin nhận ra bằng khoá ký + số nhận (tingee.js). Tin không có transactionCode (tài liệu không nói tin "Kiểm tra kết nối" của Portal có mã hay không — có thể là nó, hoặc dạng lạ) → một dòng khong_phien (khoá = băm thân), "00".
const webhookTingee = express.Router();
const DA_NHAN_TINGEE = { code: '00', message: 'Success' };
webhookTingee.post('/', async (req, res) => {
  try {
    const ky = tingee.kiemBao(req.headers, req.body);   // CONG-HO-1: khoá của MỌI hộ; ky.hoKy = hộ có khoá vừa khớp
    if (!ky) return res.status(401).json({ error: 'Chữ ký không hợp lệ', code: '09' });
    if (ky.cach === 'gon') console.warn('Tingee: chữ ký khớp trên bản JSON gọn, không khớp thân thô');
    let b;
    try { b = JSON.parse(req.body.toString('utf8')); } catch { b = null; }
    if (!b || typeof b !== 'object' || Array.isArray(b)) return res.status(400).json({ error: 'Thân báo không hợp lệ', code: 'BAO_KHONG_HOP_LE' });
    const d = tingee.docBao(b, ky.hoKy);
    if (!d.maGd) d.khoa = 'tingee:tin-la:' + crypto.createHash('sha256').update(req.body).digest('hex').slice(0, 24);
    if (await queryOne('SELECT 1 AS co FROM pos_payos_su_kien WHERE khoa = ?', [d.khoa])) return res.json({ code: '02', message: 'Đã ghi nhận trước đó' });
    const json = res.json.bind(res);
    res.json = (x) => json(x?.success === true ? DA_NHAN_TINGEE : x);
    await xuLyTienVe(res, { ...d, duLieu: { ...b, clientId: undefined }, nguon: 'tingee',   // không lưu Client ID
      boQua: !d.maGd ? 'Tingee: tin không có mã giao dịch (có thể là tin thử kết nối / dạng lạ)' : !d.vao ? 'Tingee báo tiền ra'
        : !d.noiDung && !d.ma ? 'không có mã TQD trong nội dung' : null,
      khongPhien: `mã ${d.noiDung || 'TQD' + d.ma} không thuộc phiên nào` });
  } catch (err) {
    loiGhi(res, err);
  }
});

module.exports = router;
module.exports.webhook = webhook;
module.exports.webhookSepay = webhookSepay;
module.exports.webhookTingee = webhookTingee;
