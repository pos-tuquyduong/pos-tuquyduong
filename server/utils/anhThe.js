/**
 * ANH-THE-1 — ảnh của gói Nạp tiền ('nap'), mệnh giá Gift card ('gift'), hạng thẻ ('hang'), nhóm món ('nhom'): MỘT bảng pos_anh_the (bước 071),
 * MỘT bộ luật ở đây, mỗi route sẵn có chỉ gọi `gan(...)` một dòng. Khuôn ảnh nhu cầu (NHU-CAU-1) + ảnh món (ANH-MON-1); hằng số / kiểm kiểu ở utils/anhMon.js.
 * - Ghi / xoá: CHỈ chủ quán (chi_chu_quan — không vai trò nào có, như thẻ App khách hàng). Không PIN: ảnh không đổi giá, tiền, luật bán.
 *   Bộ đọc thân đứng SAU xác thực + quyền (không quyền thì không đọc byte nào); quá GIOI_HAN_ANH → 413 (MỘT chỗ chặn). Kiểu theo BYTE ĐẦU thật.
 * - Đọc công khai: đường dẫn mang phiên bản (băm nội dung) → nhớ lâu; phiên bản lệch → 404; kho lỗi → loiMayChu (mất mạng → 503).
 * - Danh sách (kemAnh): MỘT câu chỉ cột loai, ma, phien_ban — KHÔNG đọc du_lieu. Kho ảnh hỏng → anh null, danh sách vẫn trả.
 * - 'nhom': URL mang MÃ nhóm (như mọi route nhóm), bảng lưu pos_nhom_mon.id; xoá nhóm gọi xoaTheoMa trong CÙNG giao dịch.
 * - ANH-APP-1: 'o' = các ô cố định (ba ô màn Bán hàng + ảnh 5 nhóm đặc biệt của Menu App — ANH-O-2) (URL mang mã có tên trong O_CO_DINH, bảng lưu số cố định); 'qua' = quà đổi điểm (pos_reward_catalog.id,
 *   xoá quà gọi xoaTheoMa trong CÙNG giao dịch). Hai loại này ở bảng pos_anh_the_them (bước 074 — CHECK của bảng 071 đóng 4 loại).
 * - MANKHACH-2a: 'mk' = ảnh trong danh sách phát của màn khách (bảng pos_anh_the_them, KHÔNG có dòng gốc): `moi` ở PUT = máy chủ cấp số kế tiếp,
 *   số đã có = thay ảnh; phản hồi PUT có thêm `ma`. Mục nào dùng ảnh nào do khoá man_khach_trang giữ (utils/danhSachPhat.js).
 */
const crypto = require('crypto');
const express = require('express');
const { authenticate, checkPermission, loiMayChu } = require('../middleware/auth');
const { getNow } = require('./helpers');
const { GIOI_HAN_ANH, DO_DAI_PHIEN_BAN, CACHE_ANH, loaiAnh } = require('./anhMon');
const { GOC_ANH: GOC_ANH_MK } = require('./danhSachPhat');
const nk = require('./nhatKyCaiDat');

const O_CO_DINH = {   // ANH-APP-1: ô Tất cả · Nạp tiền · Thẻ thành viên → số lưu trong bảng (KHÔNG đổi số đã dùng)
  tat_ca: 1, nap: 2, the: 3,
  ban_chay: 4, moi: 5, hot: 6, dac_biet: 7,   // ANH-O-2: ảnh nhóm của 4 nhãn món cố định (trùng `ma` nhãn — pos_nhan_mon.ma_he_thong)
  uu_dai: 8,                                  // ANH-O-2: nhóm "Nhiều ưu đãi nhất"
};
const BANG_071 = 'pos_anh_the';
const BANG_THEM = 'pos_anh_the_them';
/** goc = đường dẫn đầy đủ của router (khớp server/index.js); tien = phần thêm trước `/:ma/anh` trong router; tim = câu tìm id dòng gốc theo tham số URL; bang = bảng ảnh (thiếu = bảng 071). */
const LOAI = {
  nap: { goc: '/api/pos/goi-nap', tien: '', tim: (db, p) => /^\d+$/.test(p) && db.queryOne('SELECT id FROM pos_goi_nap WHERE id = ?', [Number(p)]) },
  gift: { goc: '/api/pos/gift-card/menh-gia', tien: '/menh-gia', tim: (db, p) => /^\d+$/.test(p) && db.queryOne('SELECT id FROM pos_gift_card_menh_gia WHERE id = ?', [Number(p)]) },
  hang: { goc: '/api/pos/tiers', tien: '', tim: (db, p) => /^\d+$/.test(p) && db.queryOne('SELECT id FROM pos_membership_tiers WHERE id = ?', [Number(p)]) },
  nhom: { goc: '/api/pos/products/nhom', tien: '/nhom', tim: (db, p) => db.queryOne('SELECT id FROM pos_nhom_mon WHERE ma = ?', [p]) },
  o: { goc: '/api/pos/products/o', tien: '/o', bang: BANG_THEM, tim: (db, p) => Object.hasOwn(O_CO_DINH, p) && { id: O_CO_DINH[p] } },
  qua: { goc: '/api/pos/rewards', tien: '', bang: BANG_THEM, tim: (db, p) => /^\d+$/.test(p) && db.queryOne('SELECT id FROM pos_reward_catalog WHERE id = ?', [Number(p)]) },
  mk: { goc: GOC_ANH_MK, tien: '/muc', bang: BANG_THEM, tim: async (db, p, pt) => {   // pt = PUT | DELETE: `moi` chỉ có nghĩa khi TẢI LÊN
    if (p === 'moi' && pt === 'PUT') return { id: Number((await db.queryOne("SELECT COALESCE(MAX(ma), 0) + 1 AS n FROM pos_anh_the_them WHERE loai = 'mk'")).n) };
    return /^\d{1,9}$/.test(p) && db.queryOne("SELECT ma AS id FROM pos_anh_the_them WHERE loai = 'mk' AND ma = ?", [Number(p)]);
  } },
  ct: { goc: '/api/pos/chuong-trinh', tien: '', bang: BANG_THEM, tim: (db, p) => /^\d+$/.test(p) && db.queryOne('SELECT id FROM pos_chuong_trinh WHERE id = ?', [Number(p)]) },   // CT-1b: ảnh chương trình
};
const bang = (loai) => LOAI[loai].bang || BANG_071;
// NHATKY-CAIDAT-1: ghi / xoá ảnh vào nhật ký Cài đặt ("đã đổi" / "đã xoá" — không byte), cùng giao dịch.
const MAN_ANH = { nap: 'Gói nạp tiền', gift: 'Gói nạp › Gift card', hang: 'Hạng thành viên', nhom: 'Kho › Nhóm món', o: 'Ảnh ô cố định (màn Bán hàng · Nhãn món)', qua: 'Kho quà', mk: 'Màn khách › Danh sách phát', ct: 'Chương trình' };
const nkAnh = (loai, id) => ({ cua: `anh_${loai}`, man: MAN_ANH[loai], chup: async (tx) => ({ [`${loai}:${id}`]: { ten: `Ảnh ${loai} #${id}`,
  cot: { phien_ban: (await tx.queryOne(`SELECT phien_ban FROM ${bang(loai)} WHERE loai = ? AND ma = ?`, [loai, Number(id)]))?.phien_ban ?? null } } }) });

const duongAnh = (loai, id, phienBan) => `${LOAI[loai].goc}/anh/${id}/${phienBan}`;
const khongCo = (res) => res.status(404).json({ error: 'Không có ảnh', code: 'ANH_KHONG_CO' });
const khongThay = (res) => res.status(404).json({ error: 'Không thấy mục này', code: 'KHONG_THAY' });

const docThan = express.raw({ type: () => true, limit: GIOI_HAN_ANH });
const nhanAnh = (req, res, next) => docThan(req, res, (e) => {
  if (!e) return next();
  if (e.type === 'entity.too.large') return res.status(413).json({ error: `Ảnh quá lớn (tối đa ${GIOI_HAN_ANH / 1024} KB) — chọn ảnh khác`, code: 'ANH_QUA_LON' });
  res.status(400).json({ error: 'Không đọc được ảnh', code: 'ANH_KHONG_HOP_LE' });
});

/** Gắn PUT / DELETE `<tien>/:ma/anh` và GET công khai `<tien>/anh/:id/:phienBan` vào router. db = { queryOne, run }; loiGhi = hàm trả lỗi ghi của route;
 *  truocXoa(id dòng gốc) → { status, body } | null — CT-1b: chương trình đang bật không được mất ảnh (CT_THIEU_ANH). */
function gan(router, loai, { db, loiGhi, truocXoa }) {
  const { tien, tim } = LOAI[loai];
  const B = bang(loai);
  const chuQuan = [authenticate, checkPermission('chi_chu_quan')];
  router.put(`${tien}/:ma/anh`, ...chuQuan, nhanAnh, async (req, res) => {
    const kieu = Buffer.isBuffer(req.body) ? loaiAnh(req.body) : null;   // kiểu THẬT theo byte đầu, bỏ qua Content-Type khai
    if (!kieu) return res.status(400).json({ error: 'Ảnh phải là JPEG, PNG hoặc WebP thật', code: 'ANH_KHONG_HOP_LE' });
    try {
      const goc = await tim(db, req.params.ma, 'PUT');
      if (!goc) return khongThay(res);
      const phienBan = crypto.createHash('sha256').update(req.body).digest('hex').slice(0, DO_DAI_PHIEN_BAN);
      await nk.ghi(req, nkAnh(loai, goc.id), (tx) => tx.run(`INSERT INTO ${B} (loai, ma, kieu, du_lieu, co, phien_ban, sua_luc) VALUES (?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(loai, ma) DO UPDATE SET kieu = excluded.kieu, du_lieu = excluded.du_lieu, co = excluded.co, phien_ban = excluded.phien_ban, sua_luc = excluded.sua_luc`,
      [loai, Number(goc.id), kieu, req.body.toString('base64'), req.body.length, phienBan, getNow()]));
      res.json({ success: true, anh: duongAnh(loai, goc.id, phienBan), co: req.body.length, ma: Number(goc.id) });
    } catch (err) { loiGhi(res, err); }
  });
  router.delete(`${tien}/:ma/anh`, ...chuQuan, async (req, res) => {   // chưa có ảnh cũng 200: lặp lại được
    try {
      const goc = await tim(db, req.params.ma, 'DELETE');
      if (!goc) return khongThay(res);
      const chan = truocXoa ? await truocXoa(Number(goc.id)) : null;
      if (chan) return res.status(chan.status).json(chan.body);
      await nk.ghi(req, nkAnh(loai, goc.id), (tx) => tx.run(`DELETE FROM ${B} WHERE loai = ? AND ma = ?`, [loai, Number(goc.id)]));
      res.json({ success: true });
    } catch (err) { loiGhi(res, err); }
  });
  router.get(`${tien}/anh/:id/:phienBan`, async (req, res) => {   // CÔNG KHAI — không lộ gì ngoài byte ảnh
    const { id, phienBan } = req.params;
    if (!/^\d+$/.test(id) || !/^[0-9a-f]+$/.test(phienBan)) return khongCo(res);
    try {
      const a = await db.queryOne(`SELECT kieu, du_lieu FROM ${B} WHERE loai = ? AND ma = ? AND phien_ban = ?`, [loai, Number(id), phienBan]);
      if (!a) return khongCo(res);
      res.set({ 'Content-Type': a.kieu, 'Cache-Control': CACHE_ANH, 'X-Content-Type-Options': 'nosniff' }).send(Buffer.from(a.du_lieu, 'base64'));
    } catch (err) { loiMayChu(res, err, 'đọc ảnh thẻ'); }
  });
}

/** Thêm `anh` (đường dẫn | null) vào từng dòng của danh sách; id dòng gốc = `x.id`. Một câu đọc cột nhỏ; kho ảnh hỏng → anh null + log. */
async function kemAnh(db, loai, ds) {
  let ban = new Map();
  try {
    ban = new Map((await db.query(`SELECT ma, phien_ban FROM ${bang(loai)} WHERE loai = ?`, [loai])).map((r) => [Number(r.ma), r.phien_ban]));
  } catch (e) { console.error('kemAnh (danh sách vẫn trả, không ảnh):', e.message); }
  return ds.map((x) => ({ ...x, anh: ban.has(Number(x.id)) ? duongAnh(loai, x.id, ban.get(Number(x.id))) : null }));
}

/** ANH-APP-1 + ANH-O-2: ảnh các ô cố định → { <mã trong O_CO_DINH>: đường dẫn | null } — quầy (GET /products/nhom) và App (/api/kh/menu) cùng gọi. */
async function anhOCoDinh(db) {
  const ds = await kemAnh(db, 'o', Object.entries(O_CO_DINH).map(([ma, id]) => ({ ma, id })));
  return Object.fromEntries(ds.map((x) => [x.ma, x.anh]));
}

/** Xoá ảnh của dòng gốc đã xoá (nhóm xoá cứng, quà ẩn) — gọi trong giao dịch xoá. */
const xoaTheoMa = (tx, loai, id) => tx.run(`DELETE FROM ${bang(loai)} WHERE loai = ? AND ma = ?`, [loai, Number(id)]);

module.exports = { gan, kemAnh, anhOCoDinh, xoaTheoMa, duongAnh, O_CO_DINH };
