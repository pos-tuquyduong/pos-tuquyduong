/**
 * KHO-THE-1 — lô của nguyên liệu: số lô, lịch sử lô, điền sẵn theo lô trước, lô còn cho Tồn kho, giá nhập / hạn theo lô mới nhất (chủ quán 1A).
 * SỐ LÔ tính lúc đọc (không cột — khôi phục sao lưu cũ không làm số đếm lại): mỗi lô quy về LÔ GỐC (đi ngược thay_cho_id của phiếu tới phiếu gốc,
 * cùng nguyên liệu, cùng thứ tự dòng); lô gốc xếp theo id → 1, 2, 3 RIÊNG từng nguyên liệu. Lô gốc của phiếu đã huỷ vẫn giữ chỗ (huỷ / sửa một lô
 * không làm số các lô khác nhảy); lô của phiếu sửa mang số lô gốc. MỘT hàm soLo cho thẻ, Tồn kho, phiếu in và giá nhập.
 */
const tinh = require('./tinh');
const { DA_DUYET, dauHoi } = require('./duLieu');

const SO_LO_LICH_SU = 30;
const NGAY_MS = 86400000;
const soNgay = (han, tu) => Math.round((Date.parse(`${String(han).slice(0, 10)}T00:00:00Z`) - Date.parse(`${String(tu).slice(0, 10)}T00:00:00Z`)) / NGAY_MS);
const loc = (nlIds) => (nlIds ? ` AND l.nguyen_lieu_id IN (${dauHoi(nlIds)})` : '');

/** Map lo_id → số lô, cho lô nguyên liệu của nlIds (null = mọi nguyên liệu). */
async function soLo(csdl, nlIds = null) {
  if (nlIds && !nlIds.length) return new Map();
  const ds = await csdl.query(`SELECT l.id, l.nguyen_lieu_id, l.phieu_id, p.thay_cho_id FROM kho_lo l LEFT JOIN kho_phieu p ON p.id = l.phieu_id
    WHERE l.nguyen_lieu_id IS NOT NULL${loc(nlIds)} ORDER BY l.id`, nlIds || []);
  const theoPhieu = new Map();   // "nl:phiếu" → [lô theo thứ tự]
  const thayCho = new Map();
  for (const l of ds) {
    const kh = `${l.nguyen_lieu_id}:${l.phieu_id}`;
    theoPhieu.set(kh, [...(theoPhieu.get(kh) || []), Number(l.id)]);
    if (l.phieu_id != null) thayCho.set(Number(l.phieu_id), l.thay_cho_id == null ? null : Number(l.thay_cho_id));
  }
  const goc = new Map();
  for (const l of ds) {
    let id = Number(l.id), phieu = l.phieu_id == null ? null : Number(l.phieu_id);
    const k = theoPhieu.get(`${l.nguyen_lieu_id}:${l.phieu_id}`).indexOf(id);
    for (let cha = phieu == null ? null : thayCho.get(phieu); cha != null; cha = thayCho.get(cha)) {
      const loCha = theoPhieu.get(`${l.nguyen_lieu_id}:${cha}`)?.[k];
      if (loCha == null) break;
      id = loCha;
    }
    goc.set(Number(l.id), [Number(l.nguyen_lieu_id), id]);
  }
  const so = new Map();   // lô gốc → số
  const dem = new Map();
  for (const l of ds) {
    const [nl, g] = goc.get(Number(l.id));
    if (g === Number(l.id)) { dem.set(nl, (dem.get(nl) || 0) + 1); so.set(g, dem.get(nl)); }
  }
  return new Map(ds.map((l) => [Number(l.id), so.get(goc.get(Number(l.id))[1])]));
}

/** Lô nguyên liệu của phiếu NHẬN đã duyệt (cả hết hàng) — nguồn của "lô trước" và giá nhập theo lô mới nhất. */
const loNhan = (csdl, nlId) => csdl.query(`SELECT l.id, l.gia_von, l.han_dung, l.tao_luc, p.nha_cung_cap_id, d.so_go, d.don_vi_go FROM kho_lo l
  JOIN kho_phieu p ON p.id = l.phieu_id LEFT JOIN kho_phieu_dong d ON d.lo_id = l.id AND d.loai = 'nhap'
  WHERE l.nguyen_lieu_id = ? AND p.loai = 'PN' AND p.trang_thai = 'da_duyet'`, [nlId]);
const moiNhat = (ds, so, co) => ds.filter(co).sort((a, b) => so.get(Number(b.id)) - so.get(Number(a.id)) || b.id - a.id)[0];

/** 1A (chủ quán 01.12): giá nhập + hạn dùng (ngày) của nguyên liệu = theo lô nhận MỚI NHẤT có giá / có hạn (đổi quyết định 31.10). Gọi sau mỗi lần
 *  ghi lô nhận (nhapHang.ghiKhoNhan — nhận, sửa phiếu nhận, duyệt phiếu nhận cũ) và sau huỷ / sửa phiếu nhận cho nguyên liệu của phiếu cũ (duong.js
 *  capNhatGiaPhieu), cùng giao dịch. Không còn lô có giá → giữ số đang có (Phát hiện: chờ chủ quán chọn trống hay giữ). */
async function capNhatGiaHan(tx, nlIds) {
  for (const id of [...new Set(nlIds)]) {
    const ds = await loNhan(tx, id);
    const so = await soLo(tx, [id]);
    // B-THE-1 (chủ quán 01.12): lô 0 đ (hàng tặng / thử) không kéo giá về 0 — lô mới nhất CÓ GIÁ > 0; chỉ có lô 0 đ → 0 (không có gì để giữ)
    const gia = moiNhat(ds, so, (l) => Number(l.gia_von) > 0) || moiNhat(ds, so, (l) => l.gia_von != null);
    const han = moiNhat(ds, so, (l) => l.han_dung != null);
    const ngay = han ? tinh.soNgayNguyen(soNgay(han.han_dung, han.tao_luc)) : null;
    if (gia) await tx.run('UPDATE kho_nguyen_lieu SET gia_nhap = ? WHERE id = ?', [Number(gia.gia_von), id]);
    if (ngay) await tx.run('UPDATE kho_nguyen_lieu SET han_ngay = ? WHERE id = ?', [ngay, id]);
  }
}

/** Thẻ: lịch sử lô (mới nhất trên, ẩn lô của phiếu đã huỷ) + điền sẵn theo lô nhận trước. tru_cuoi bỏ dòng chuyển lô (KHO-2c — sửa phiếu, không phải lần dùng). nl = { id, he_so_doi, don_vi_hien, don_vi_luu }, qc = quy cách bật.
 *  Khoá giá dùng tên trong tinh.KHOA_GIA (gia_von, don_gia) → nhân viên được gỡ bằng boGia. */
async function lichSuLo(csdl, nl, qc) {
  const so = await soLo(csdl, [nl.id]);
  const ds = await csdl.query(`SELECT l.*, p.trang_thai, p.nguoi_tao, c.ten AS nha_cung_cap, d.so_go, d.don_vi_go,
    (SELECT COALESCE(SUM(x.so_luong), 0) FROM kho_phieu_dong x JOIN kho_phieu p ON p.id = x.phieu_id WHERE x.lo_id = l.id AND ${DA_DUYET}) AS con,
    (SELECT MAX(COALESCE(x.luc, p.tao_luc)) FROM kho_phieu_dong x JOIN kho_phieu p ON p.id = x.phieu_id WHERE x.lo_id = l.id AND x.so_luong < 0
      AND COALESCE(x.loai, '') <> 'chuyen_lo' AND ${DA_DUYET}) AS tru_cuoi
    FROM kho_lo l LEFT JOIN kho_phieu p ON p.id = l.phieu_id LEFT JOIN kho_nha_cung_cap c ON c.id = p.nha_cung_cap_id
    LEFT JOIN kho_phieu_dong d ON d.lo_id = l.id AND d.loai = 'nhap' WHERE l.nguyen_lieu_id = ? AND COALESCE(p.trang_thai, '') <> 'huy'`, [nl.id]);
  const hien = (x) => tinh.doiDonVi(Number(x), nl.he_so_doi || 1);
  const lich_su_lo = ds.map((l) => ({ id: Number(l.id), so_lo: so.get(Number(l.id)), tao_luc: l.tao_luc, so_luong: Number(l.so_luong), con: Number(l.con),
    so_luong_hien: hien(l.so_luong), con_hien: hien(l.con), so_go: l.so_go == null ? null : Number(l.so_go), don_vi_go: l.don_vi_go, gia_von: l.gia_von,
    han_dung: l.han_dung, nha_cung_cap: l.nha_cung_cap, nguoi: l.nguoi_tao, dung_het: Number(l.con) <= tinh.SAI_SO ? l.tru_cuoi : null }))
    .sort((a, b) => b.so_lo - a.so_lo || b.id - a.id).slice(0, SO_LO_LICH_SU);
  const truoc = moiNhat(await loNhan(csdl, nl.id), so, () => true);
  let lo_truoc = null;
  if (truoc) {
    const dv = truoc.don_vi_go || nl.don_vi_hien || nl.don_vi_luu;
    const he = tinh.heSoVeLuu(nl, dv, qc);
    lo_truoc = { don_vi: dv, don_gia: truoc.gia_von == null || he == null ? null : Math.round(Number(truoc.gia_von) * he),
      han_ngay: truoc.han_dung ? tinh.soNgayNguyen(soNgay(truoc.han_dung, truoc.tao_luc)) : null,
      nha_cung_cap_id: truoc.nha_cung_cap_id == null ? null : Number(truoc.nha_cung_cap_id) };
  }
  return { lich_su_lo, lo_truoc };
}

/** Tồn kho (D1): Map nguyên liệu → lô CÒN hàng [{ id, so_lo, con, con_hien, han_dung, han, tao_luc }] — cùng dạng `lo` của thành phẩm (sắp xếp hạn dùng chung). */
async function loCon(csdl, dsNL, bayGio, hanLo) {
  const so = await soLo(csdl);
  const he = new Map(dsNL.map((n) => [Number(n.id), n.he_so_doi || 1]));
  const ds = await csdl.query(`SELECT * FROM (SELECT l.id, l.nguyen_lieu_id, l.han_dung, l.tao_luc, (SELECT COALESCE(SUM(d.so_luong), 0) FROM kho_phieu_dong d
    JOIN kho_phieu p ON p.id = d.phieu_id WHERE d.lo_id = l.id AND ${DA_DUYET}) AS con FROM kho_lo l WHERE l.nguyen_lieu_id IS NOT NULL) WHERE con > 1e-9
    ORDER BY han_dung IS NULL, han_dung, id`);
  const moc = hanLo(bayGio, tinh.SAP_HET_HAN_NGAY);
  const ra = new Map();
  for (const l of ds) {
    const id = Number(l.nguyen_lieu_id);
    ra.set(id, [...(ra.get(id) || []), { id: Number(l.id), so_lo: so.get(Number(l.id)), con: Number(l.con), con_hien: tinh.doiDonVi(Number(l.con), he.get(id) || 1),
      han_dung: l.han_dung, han: tinh.trangThaiHan(l.han_dung, bayGio, moc), tao_luc: l.tao_luc }]);
  }
  return ra;
}

/** Phiếu xem / in (A5): gắn so_lo vào dòng nguyên liệu có lô. */
async function ganSoLo(csdl, dong) {
  const ids = [...new Set((dong || []).filter((d) => d.nguyen_lieu_id != null && d.lo_id != null).map((d) => Number(d.nguyen_lieu_id)))];
  const so = await soLo(csdl, ids);
  for (const d of dong || []) if (so.has(Number(d.lo_id)) && d.nguyen_lieu_id != null) d.so_lo = so.get(Number(d.lo_id));
  return dong;
}

module.exports = { soLo, capNhatGiaHan, lichSuLo, loCon, ganSoLo };
