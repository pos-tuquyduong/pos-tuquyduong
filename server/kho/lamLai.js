/**
 * LAM-LAI-1 — làm lại ly hỏng (pha nhầm · làm đổ · khách đổi ý · khác). Không thu thêm tiền: KHÔNG một câu ghi nào vào đơn, điểm, ví, gói.
 * - Một lượt = kho_lam_lai + dòng kho_lam_lai_dong (cột chụp: xoá đơn không mất dòng Đối soát). Bấm hai lần: chongTrung.motLan ở đường.
 * - Trừ kho bằng CHÍNH banHang.truKhoDon (phiếu PS 'lam_lai', không gắn đơn — huỷ đơn không trả phần đã làm lại; công tắc "Bán không kiểm kho" bật →
 *   không phiếu, bo_qua_kho = 1). Thiếu hàng → đúng mã của bán; món / topping nay không bán → 409 MON_KHONG_CON_BAN (lúc tạo VÀ lúc duyệt — monKhongBan).
 * - Giá vốn lượt đếm vào hạn mức dùng nội bộ CHUNG (phatSinh.daDungHanMuc). Vượt (thiếu giá = vượt) → không người duyệt: 409 VUOT_HAN_MUC; có → lượt
 *   cho_duyet + yêu cầu 'lam_lai' (người gửi chọn người duyệt — pos_yeu_cau.nguoi_duyet_chon; danh sách = viec/duLieu.nguoiDuyetChon). Chủ quán không qua hạn mức.
 * - Trần số ly mỗi dòng chặn NGAY trong câu ghi (Σ lượt còn giữ + số ly mới ≤ số ly dòng) — hai người cùng bấm chỉ một lượt qua.
 * - In: trạm bật → lệnh 'pha_che' + 'tem' to_so = −id lượt (hangDoiIn.themLenhLamLai); trạm chưa bật → màn in trình duyệt bằng duLieuLamLai.
 * Nhân viên KHÔNG nhận giá vốn (đường trả qua tinh.boGia không áp ở đây: docDon / tao không trả số tiền nào).
 */
const tinh = require('./tinh');
const duLieu = require('./duLieu');
const banHang = require('./banHang');
const phatSinh = require('./phatSinh');
const viec = require('./viec');
const H = require('../utils/hangDoiIn');
const viecTinh = require('../viec/tinh');
const { ghiNhatKy } = require('../utils/nhatKyDon');

const LY_DO = { pha_nham: 'Pha nhầm', lam_do: 'Làm đổ', doi_y: 'Khách đổi ý', khac: 'Khác' };
const GHI_CHU_TOI_DA = 80;
const SU_CO = 'lam_lai';
/** Phiếu bán của đơn huỷ mà đồ đã pha bỏ đi (banHang.huyPhieuBan ghi đuôi ghi chú) — MỘT vị từ cho khối Hao hụt và cửa đọc Chi Mai (bảng phiếu bí danh p). */
const SQL_DO_PHA_BO = "p.ghi_chu LIKE '%hao hụt: huỷ đơn%'";
const LOAI_VIEC = 'lam_lai';
const DON_HONG = ['cancelled', 'refunded'];
const huy = (status, code, error) => ({ huy: true, status, body: { error, code } });
const { duocLam } = require('../utils/quyenThem');   // QUYEN-THEM-1: "Làm lại ly vượt hạn mức không cần duyệt"
const V = () => require('../viec/duLieu');   // nạp muộn: viec/duLieu nạp file này

/** Thân POST → { dong: [{ dong_id, so_ly, ly_do, ghi_chu }] } | { loi: [status, code, error] }. Không đọc CSDL. */
function kiemThan(b) {
  const vao = Array.isArray(b?.dong) ? b.dong : [];
  if (!vao.length) return { loi: [400, 'DONG_SAI', 'Tích ít nhất một món'] };
  const dong = [];
  for (const d of vao) {
    const x = { dong_id: Number(d?.dong_id), so_ly: Number(d?.so_ly), ly_do: d?.ly_do, ghi_chu: String(d?.ghi_chu ?? '').replace(/\s+/g, ' ').trim().slice(0, GHI_CHU_TOI_DA) || null };
    if (!(Number.isInteger(x.dong_id) && x.dong_id > 0) || !(Number.isInteger(x.so_ly) && x.so_ly >= 1)) return { loi: [400, 'DONG_SAI', 'Món hoặc số ly không hợp lệ'] };
    if (!LY_DO[x.ly_do]) return { loi: [400, 'THIEU_LY_DO', 'Chọn lý do cho từng món'] };
    if (x.ly_do === 'khac' && !x.ghi_chu) return { loi: [400, 'THIEU_GHI_CHU', 'Lý do "Khác" cần ghi rõ'] };
    dong.push(x);
  }
  if (new Set(dong.map((d) => d.dong_id)).size !== dong.length) return { loi: [400, 'DONG_SAI', 'Mỗi món một dòng'] };
  return { dong };
}

/** Đơn App chưa "Nhận" (Đang làm) — chưa pha gì để làm lại. */
const appChuaNhan = async (csdl, orderId) => !!(await csdl.queryOne(`SELECT 1 AS c FROM pos_don_app a JOIN pos_phien_thanh_toan p ON p.id = a.phien_id
  WHERE p.order_id = ? AND a.tien_trinh_quay = '' LIMIT 1`, [orderId]));

const daLamTheoDong = async (csdl, orderId, luc) => new Map((await csdl.query(`SELECT d.dong_id, SUM(d.so_ly) AS n FROM kho_lam_lai_dong d
  JOIN kho_lam_lai l ON l.id = d.lam_lai_id WHERE l.don_hang_id = ? AND ${duLieu.LAM_LAI_CON_GIU} GROUP BY d.dong_id`, [orderId, luc]))
  .map((r) => [Number(r.dong_id), Number(r.n)]));

/** GET hộp làm lại: dòng gốc của đơn (tên, cỡ, topping, số ly, đã làm lại), các lượt của đơn, người duyệt. KHÔNG giá vốn / hạn mức. */
async function docDon(csdl, orderId, { nguoi, luc }) {
  const o = await csdl.queryOne('SELECT id, code, status FROM pos_orders WHERE id = ?', [orderId]);
  if (!o) return { loi: [404, 'KHONG_THAY_DON', 'Không thấy đơn'] };
  const items = await csdl.query('SELECT id, product_id, product_name, quantity, co_ten, dong_cha_id, combo_so FROM pos_order_items WHERE order_id = ? ORDER BY id', [orderId]);
  const da = await daLamTheoDong(csdl, orderId, luc);
  // lượt chờ duyệt: trạng thái THẬT của yêu cầu (hết hạn / hết hiệu lực chưa ai ghi vào lượt — vị từ LAM_LAI_CON_GIU đã không còn giữ số ly)
  const luot = await csdl.query(`SELECT l.id, CASE WHEN l.trang_thai <> 'cho_duyet' THEN l.trang_thai WHEN ${duLieu.LAM_LAI_CON_GIU} THEN 'cho_duyet' ELSE 'het_han' END
    AS trang_thai, l.nguoi, l.luc, l.nguoi_duyet, (SELECT SUM(so_ly) FROM kho_lam_lai_dong WHERE lam_lai_id = l.id) AS so_ly,
    NOT EXISTS (SELECT 1 FROM pos_lenh_in WHERE order_id = l.don_hang_id AND to_so = -l.id) AS chua_in
    FROM kho_lam_lai l WHERE l.don_hang_id = ? ORDER BY l.id`, [luc, orderId]);
  return {
    don: { id: Number(o.id), code: o.code, status: o.status, lam_lai_duoc: !DON_HONG.includes(o.status) && !(await appChuaNhan(csdl, orderId)) },
    dong: items.filter((i) => i.dong_cha_id == null && Number(i.product_id) > 0).map((i) => ({ dong_id: Number(i.id), ten: i.product_name, co_ten: i.co_ten || null,
      so_ly: Number(i.quantity), da_lam_lai: da.get(Number(i.id)) || 0, ...(i.combo_so != null ? { trong_combo: true } : {}),   // COMBO-1b: hộp ghi nhãn "trong combo"
     
      topping: items.filter((c) => Number(c.dong_cha_id) === Number(i.id)).map((c) => c.product_name) })),
    luot: luot.map((l) => ({ ...l, id: Number(l.id), so_ly: Number(l.so_ly || 0), chua_in: !!Number(l.chua_in) })),   // chua_in: chưa lệnh in nào (trạm / trình duyệt)
    nguoi_duyet: await V().nguoiDuyetChon(csdl, LOAI_VIEC, nguoi),
    tram: !!(await csdl.queryOne('SELECT ma_bam FROM pos_tram_in WHERE id = 1'))?.ma_bam,   // trạm chưa bật → hộp có nút In (trình duyệt) ở dòng lượt
  };
}

/** MỘT công thức ly làm lại (kho — itemsCua — và tờ in — hangDoiIn.duLieuLamLai): mỗi dòng { dong_id, so_ly } → dòng gốc của đơn với số ly làm lại
 *  + mỗi dòng topping con theo tỉ lệ (SL con / SL cha × số ly). Giữ nguyên các cột của dòng đơn; dòng gốc không còn → bỏ. */
const lyLamLai = (dong, items) => dong.flatMap((d) => {
  const cha = items.find((i) => Number(i.id) === Number(d.dong_id));
  return cha ? [{ ...cha, quantity: Number(d.so_ly) }, ...items.filter((c) => Number(c.dong_cha_id) === Number(cha.id))
    .map((c) => ({ ...c, quantity: (Number(c.quantity) / Number(cha.quantity)) * Number(d.so_ly) }))] : [];
});
/** Ly làm lại → items cho kho (cùng dạng orderItems của đường bán): món, số lượng, cỡ của dòng gốc. */
const itemsCua = (dong, items) => lyLamLai(dong, items).map((i) => ({ product_id: i.product_id, quantity: i.quantity, ...(i.dong_cha_id == null ? { co_ma: i.co_ma } : {}) }));
/** Món / topping của các ly nay không còn bán → lời báo | null. MỘT phép cho lúc TẠO và lúc DUYỆT (món bị tắt / xoá trong lúc chờ duyệt). */
const monKhongBan = (ctx, dong, items) => {
  const mat = itemsCua(dong, items).find((i) => !banHang.timMon(ctx.mon, i));
  return mat ? `Món nay không còn bán: ${items.find((i) => Number(i.product_id) === Number(mat.product_id))?.product_name || '#' + mat.product_id}` : null;
};

/**
 * POST một lượt (TRONG giao dịch của motLan). user = req.user. → { status, body } | { huy, status, body }.
 */
async function tao(tx, { orderId, dong, nguoiDuyet, user, luc }) {
  const o = await tx.queryOne('SELECT id, code, status FROM pos_orders WHERE id = ?', [orderId]);
  if (!o) return huy(404, 'KHONG_THAY_DON', 'Không thấy đơn');
  if (DON_HONG.includes(o.status)) return huy(409, 'DON_DA_HUY', 'Đơn đã huỷ / hoàn — không làm lại');
  if (await appChuaNhan(tx, orderId)) return huy(409, 'CHUA_NHAN', 'Đơn App chưa "Nhận" — chưa pha gì để làm lại');
  const items = await tx.query('SELECT * FROM pos_order_items WHERE order_id = ? ORDER BY id', [orderId]);
  if (dong.some((d) => !items.some((i) => Number(i.id) === d.dong_id && i.dong_cha_id == null && Number(i.product_id) > 0))) {
    return huy(400, 'DONG_SAI', 'Món không thuộc đơn này');
  }
  const ctx = await banHang.docKhaNang(tx, { bayGio: luc });
  const mat = monKhongBan(ctx, dong, items);
  if (mat) return huy(409, 'MON_KHONG_CON_BAN', mat);
  // thiếu hàng chặn NGAY như đường bán (Q4: trừ món "bán khi thiếu"; công tắc "Bán không kiểm kho" bật → không chặn), TRƯỚC hạn mức: thành phẩm hết lô
  // không thành "thiếu giá → vượt hạn mức", không có lượt chờ duyệt giữ số ly + hạn mức cho thứ không làm được
  const thieu = await banHang.kiemDuHang(tx, itemsCua(dong, items).map((i) => ({ product_id: i.product_id, quantity: i.quantity, co: i.co_ma })),
    { bayGio: luc, theoCongTac: true, ctx });
  if (thieu) return huy(thieu.status, thieu.body.code, thieu.body.error);
  const giaDong = [];
  for (const d of dong) giaDong.push(await banHang.giaVonCua(tx, itemsCua([d], items), ctx, luc));
  const tong = giaDong.some((g) => g == null) ? null : giaDong.reduce((t, g) => t + g, 0);   // lượt = Σ dòng: Đối soát theo lý do / người cộng đúng tổng
  const vuot = !duocLam(user, 'qt_lam_lai') && !tinh.trongHanMuc(tong == null ? null : tong + await phatSinh.daDungHanMuc(tx, user.username, luc.slice(0, 10), luc),
    await duLieu.docHanMuc(tx, duLieu.KHOA_HAN_MUC_NOI_BO));
  if (vuot && !nguoiDuyet) return huy(409, 'VUOT_HAN_MUC', 'Vượt hạn mức dùng nội bộ hôm nay — gửi quản lý duyệt');
  const duyet = vuot ? await V().timNguoiDuyetChon(tx, LOAI_VIEC, user.username, nguoiDuyet) : null;
  if (vuot && !duyet) return huy(400, 'NGUOI_DUYET_SAI', 'Chọn người duyệt trong danh sách');
  const id = Number((await tx.run(`INSERT INTO kho_lam_lai (don_hang_id, ma_don, trang_thai, gia_von, nguoi, luc) VALUES (?, ?, ?, ?, ?, ?)`,
    [orderId, o.code, vuot ? 'cho_duyet' : 'da_lam', tong, user.username, luc])).lastInsertRowid);
  for (const [k, d] of dong.entries()) {
    // trần số ly trong CHÍNH câu ghi: Σ lượt khác còn giữ + số ly này ≤ số ly dòng
    const r = await tx.run(`INSERT INTO kho_lam_lai_dong (lam_lai_id, dong_id, ten_mon, co_ten, so_ly, ly_do, ghi_chu, gia_von)
      SELECT ?, i.id, i.product_name, i.co_ten, ?, ?, ?, ? FROM pos_order_items i WHERE i.id = ? AND i.order_id = ?
        AND (SELECT COALESCE(SUM(d.so_ly), 0) FROM kho_lam_lai_dong d JOIN kho_lam_lai l ON l.id = d.lam_lai_id WHERE d.dong_id = i.id AND l.id <> ?
          AND ${duLieu.LAM_LAI_CON_GIU}) + ? <= i.quantity`,
    [id, d.so_ly, d.ly_do, d.ghi_chu, giaDong[k], d.dong_id, orderId, id, luc, d.so_ly]);
    if (r.changes !== 1) return huy(409, 'VUOT_SO_LY', 'Số ly làm lại vượt số ly của món (đã làm lại trước đó) — tải lại');
  }
  const soLy = dong.reduce((t, d) => t + d.so_ly, 0);
  // nhật ký đơn một dòng (bản mẫu DAC_TA §4) — trong giao dịch: lượt và dòng nhật ký cùng thành / cùng huỷ
  await ghiNhatKy(orderId, SU_CO, vuot ? `Gửi duyệt làm lại ${soLy} ly · chờ ${duyet.ten || nguoiDuyet} duyệt` : `Làm lại ${soLy} ly`, user.username, { lam_lai_id: id }, tx);
  if (!vuot) {
    const r = await thucHien(tx, id, { nguoi: user.username, luc, ctx });
    return r.loi ? huy(r.loi[0], r.loi[1], r.loi[2]) : { status: 200, body: { success: true, ...r } };
  }
  const cd = (await V().docCaiDat(tx))[LOAI_VIEC];
  const moTa = dong.map((d) => `${d.so_ly} × ${items.find((i) => Number(i.id) === d.dong_id).product_name} (${d.ly_do === 'khac' ? d.ghi_chu : LY_DO[d.ly_do]})`).join(', ');
  const y = await tx.run(`INSERT INTO pos_yeu_cau (loai, doi_tuong_id, ma_cuoi, ly_do_ma, ly_do, nguoi_xin, xin_luc, het_han, du_lieu, nguoi_duyet_chon)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [LOAI_VIEC, id, o.code, LOAI_VIEC, moTa.slice(0, 240), user.username, luc, viecTinh.congPhut(luc, cd.het_han_phut),
    JSON.stringify({ ma_don: o.code, so_ly: soLy }), nguoiDuyet]);
  return { status: 200, body: { success: true, lam_lai: { id, trang_thai: 'cho_duyet' }, yeu_cau_id: Number(y.lastInsertRowid) } };
}

/** Làm lượt `id` (vừa tạo trong hạn mức, hoặc lúc DUYỆT — cùng giao dịch câu chốt): trừ kho, diễn biến kho, lệnh in. → { lam_lai, tram } | { loi }. */
async function thucHien(tx, id, { nguoi, luc, ctx = null }) {
  const l = await tx.queryOne('SELECT * FROM kho_lam_lai WHERE id = ?', [id]);
  const o = await tx.queryOne('SELECT status FROM pos_orders WHERE id = ?', [l.don_hang_id]);
  if (!o || DON_HONG.includes(o.status)) return { loi: [409, 'DON_DA_HUY', 'Đơn đã huỷ / hoàn / xoá — không làm lại'] };
  const items = await tx.query('SELECT * FROM pos_order_items WHERE order_id = ? ORDER BY id', [l.don_hang_id]);
  const dong = (await tx.query('SELECT dong_id, so_ly FROM kho_lam_lai_dong WHERE lam_lai_id = ?', [id])).map((d) => ({ dong_id: Number(d.dong_id), so_ly: Number(d.so_ly) }));
  // lúc DUYỆT (tự đọc ngữ cảnh): món tắt trong lúc chờ → không trừ thiếu mà vẫn in. Làm thẳng: ctx của tao (cùng giao dịch) — không đọc lại
  const mat = monKhongBan(ctx || await banHang.docKhaNang(tx, { bayGio: luc }), dong, items);
  if (mat) return { loi: [409, 'MON_KHONG_CON_BAN', mat] };
  const kho = await banHang.truKhoDon(tx, { orderId: l.don_hang_id, items: itemsCua(dong, items), nguoi: l.nguoi, luc, suCo: SU_CO, donHangId: null, loaiDong: 'phat_sinh',
    ghiChu: `Làm lại đơn ${l.ma_don} · lượt #${id}`, giaLo: true });
  if (kho.loi) return { loi: [kho.loi.status, kho.loi.body.code, kho.loi.body.error] };
  if (kho.id) await viec.sauTaoPhieu(tx, kho.id, l.nguoi, luc);
  await tx.run(`UPDATE kho_lam_lai SET trang_thai = 'da_lam', phieu_id = ?, bo_qua_kho = ?, nguoi_duyet = ?, duyet_luc = ? WHERE id = ?`,
    [kho.id || null, kho.bo_qua_kho ? 1 : 0, l.trang_thai === 'cho_duyet' ? nguoi : null, l.trang_thai === 'cho_duyet' ? luc : null, id]);
  const tram = await H.themLenhLamLai(tx, { orderId: Number(l.don_hang_id), id, nguoi });
  // Cài đặt in tắt cả phiếu pha chế lẫn tem → không tờ nào: quầy báo rõ thay vì "đã gửi tới trạm" / hộp in rỗng
  return { lam_lai: { id, trang_thai: 'da_lam', bo_qua_kho: !!kho.bo_qua_kho }, tram, khong_to: !(await H.loaiLamLai(tx)).length };
}

/** Khối Hao hụt của Đối soát [tu, den] (YYYY-MM-DD, giờ VN). Làm lại: lượt đã làm (cột chụp); phát sinh khác; đồ đã pha bỏ đi của đơn huỷ; kiểm kê. */
async function doiSoat(csdl, { tu, den }) {
  const ds = await csdl.query(`SELECT l.id, l.ma_don, l.nguoi, l.luc, d.ten_mon, d.co_ten, d.so_ly, d.ly_do, d.ghi_chu, d.gia_von
    FROM kho_lam_lai l JOIN kho_lam_lai_dong d ON d.lam_lai_id = l.id WHERE l.trang_thai = 'da_lam' AND substr(l.luc, 1, 10) BETWEEN ? AND ? ORDER BY l.luc, d.id`, [tu, den]);
  const gom = (khoa) => [...ds.reduce((m, d) => {
    const g = m.get(d[khoa]) || { [khoa]: d[khoa], so_ly: 0, gia_von: 0, chua_gia: 0 };
    g.so_ly += Number(d.so_ly); if (d.gia_von == null) g.chua_gia += 1; else g.gia_von += Number(d.gia_von);
    return m.set(d[khoa], g);
  }, new Map()).values()];
  const ps = await csdl.query(`SELECT p.su_co, COUNT(DISTINCT p.id) AS so_phieu, SUM(ABS(d.so_luong) * d.don_gia) AS gia_von, SUM(d.don_gia IS NULL) AS chua_gia
    FROM kho_phieu p JOIN kho_phieu_dong d ON d.phieu_id = p.id WHERE p.loai = 'PS' AND p.trang_thai = 'da_duyet' AND p.su_co NOT IN (?, ?) AND p.su_co <> ? AND d.loai = 'phat_sinh'
    AND substr(p.duyet_luc, 1, 10) BETWEEN ? AND ? GROUP BY p.su_co ORDER BY p.su_co`, [banHang.SU_CO_BAN, SU_CO, tinh.SU_CO_CHI_MAI, tu, den]);   // DOC-BAO-CAO-1: Xuất sang Chi Mai không là hao hụt
  const bo = await csdl.queryOne(`SELECT COUNT(DISTINCT p.id) AS so_don, SUM(ABS(d.so_luong) * d.don_gia) AS gia_von, SUM(d.don_gia IS NULL) AS chua_gia
    FROM kho_phieu p JOIN kho_phieu_dong d ON d.phieu_id = p.id WHERE p.su_co = ? AND p.trang_thai = 'da_duyet' AND ${SQL_DO_PHA_BO}
    AND substr(p.tao_luc, 1, 10) BETWEEN ? AND ?`, [banHang.SU_CO_BAN, tu, den]);
  const tong = gom('ly_do');
  return {
    lam_lai: { so_ly: tong.reduce((t, g) => t + g.so_ly, 0), gia_von: tong.reduce((t, g) => t + g.gia_von, 0), chua_gia: tong.reduce((t, g) => t + g.chua_gia, 0),
      theo_ly_do: tong, theo_nguoi: gom('nguoi'), dong: ds.slice(0, 500).map((d) => ({ ...d, id: Number(d.id), so_ly: Number(d.so_ly) })) },
    phat_sinh: ps.map((p) => ({ su_co: p.su_co, so_phieu: Number(p.so_phieu), gia_von: Math.round(Number(p.gia_von || 0)), chua_gia: Number(p.chua_gia || 0) })),
    do_da_pha_bo: { so_don: Number(bo?.so_don || 0), gia_von: Math.round(Number(bo?.gia_von || 0)), chua_gia: Number(bo?.chua_gia || 0) },
    kiem_ke: await require('./haoHut').docBang(csdl, { tu, den }),
  };
}

module.exports = { lyLamLai, LY_DO, LOAI_VIEC, SU_CO, SQL_DO_PHA_BO, kiemThan, docDon, tao, thucHien, doiSoat };
