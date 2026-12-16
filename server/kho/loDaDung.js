/**
 * KHO-2c — phiếu có lô đã bị dùng bớt (luật chủ quán 31.10, QUYET_DINH_CHU_QUAN.md mục Kho): VẪN sửa được, còn lại = số mới − phần đã dùng, số mới
 * không nhỏ hơn phần đã dùng; lô đã dùng thì KHÔNG huỷ được phiếu (Q1: mọi phiếu có lô — nhận, làm thành phẩm, kiểm kê). Sổ chỉ thêm: sửa = huỷ phiếu
 * cũ + phiếu mới, rồi phiếu mới THÊM dòng 'chuyen_lo' (+ phần đã dùng ở lô cũ → lô cũ về 0; − phần đó ở lô mới cùng nguyên liệu / món, hạn gần trước).
 * Dòng chuyển không có giá (không vào tiền); giá vốn các lần xuất đã ghi giữ nguyên (Q3).
 */
const tinh = require('./tinh');

// Phiếu CHỜ duyệt đã giữ sẵn lô (phát sinh "hết hạn" chọn lô) cũng là đã dùng — cùng quan niệm với kiemKe.loConThat.
const TINH_DUNG = "p.trang_thai IN ('da_duyet', 'cho_duyet') AND p.loai <> 'DH'";
const khoaCua = (x) => (x.nguyen_lieu_id != null ? `nl:${x.nguyen_lieu_id}` : `sp:${x.san_pham_id}`);

/** Lô của CHUỖI phiếu (phiếu + mọi phiếu nó thay — duLieu.chuoiDon; lô = kho_lo.phieu_id) mà phiếu KHÁC đã dùng: [{ lo_id, phieu_id, khoa, luong > 0 }].
 *  Phiếu tổ tiên đã huỷ nên dòng chuyển của chúng không tính — lần sửa nào cũng gom lại đủ từ lô gốc. */
async function phanDaDung(csdl, phieuId) {
  const chuoi = await require('./duLieu').chuoiDon(csdl, phieuId);   // muộn: duLieu.js dùng file này
  return (await csdl.query(`SELECT * FROM (SELECT l.id AS lo_id, l.phieu_id, l.nguyen_lieu_id, l.san_pham_id, -(SELECT COALESCE(SUM(d.so_luong), 0)
    FROM kho_phieu_dong d JOIN kho_phieu p ON p.id = d.phieu_id WHERE d.lo_id = l.id AND d.phieu_id <> ? AND ${TINH_DUNG}) AS luong
    FROM kho_lo l WHERE l.phieu_id IN (${chuoi.map(() => '?').join(', ')})) WHERE luong > ? ORDER BY lo_id`, [phieuId, ...chuoi, tinh.SAI_SO]))
    .map((r) => ({ lo_id: Number(r.lo_id), phieu_id: Number(r.phieu_id), khoa: khoaCua(r), luong: Number(r.luong) }));
}

/** Một khoa + lượng (đơn vị lưu) → { nguyen_lieu_id, san_pham_id, ten, don_vi, luong, luong_hien } cho màn và lời báo. */
async function moTa(csdl, khoa, luong) {
  const [loai, so] = khoa.split(':');
  const id = Number(so);
  if (loai === 'sp') return { nguyen_lieu_id: null, san_pham_id: id, ten: (await require('./duLieu').tenSanPham(csdl, [id]))[0], don_vi: 'phần', luong, luong_hien: Number(luong.toFixed(3)) };
  const n = await csdl.queryOne('SELECT ten, don_vi_luu, don_vi_hien, he_so_doi FROM kho_nguyen_lieu WHERE id = ?', [id]);
  return { nguyen_lieu_id: id, san_pham_id: null, ten: n?.ten, don_vi: n?.don_vi_hien || n?.don_vi_luu, luong, luong_hien: Number(tinh.doiDonVi(luong, n?.he_so_doi || 1).toFixed(3)) };
}

/** Màn xem phiếu: phần đã dùng gom theo nguyên liệu / món (rỗng = lô chưa ai dùng — lô không chặn huỷ). CÙNG hàm với phép chặn huỷ và phép chuyển khi sửa. */
async function tomTat(csdl, phieuId) {
  const gop = new Map();
  for (const d of await phanDaDung(csdl, phieuId)) gop.set(d.khoa, (gop.get(d.khoa) || 0) + d.luong);
  return Promise.all([...gop].map(([khoa, luong]) => moTa(csdl, khoa, luong)));
}

/** Sửa phiếu: SAU khi tạo phiếu mới (lô mới đã có) — thêm dòng chuyển vào phiếu mới. Số mới < phần đã dùng → { loi } 409 (giao dịch rollback, phiếu cũ còn). */
async function chuyenPhanDaDung(tx, cuId, moiId, { nguoi, luc }) {
  const daDung = await phanDaDung(tx, cuId);
  if (!daDung.length) return {};
  const loMoi = (await tx.query('SELECT id, nguyen_lieu_id, san_pham_id, so_luong FROM kho_lo WHERE phieu_id = ? ORDER BY han_dung IS NULL, han_dung, id', [moiId]))
    .map((l) => ({ id: Number(l.id), khoa: khoaCua(l), con: Number(l.so_luong) }));
  const kq = tinh.chiaPhanDaDung(daDung, loMoi);
  if (kq.thieu) {
    const m = await moTa(tx, kq.thieu.khoa, kq.thieu.luong);
    return { loi: [409, { error: `Đã dùng ${m.luong_hien} ${m.don_vi} ${m.ten} — số mới phải từ ${m.luong_hien} ${m.don_vi} trở lên`, code: 'DUOI_PHAN_DA_DUNG' }] };
  }
  for (const d of kq.dong) {
    const [loai, id] = d.khoa.split(':');
    await tx.run(`INSERT INTO kho_phieu_dong (phieu_id, ${loai === 'nl' ? 'nguyen_lieu_id' : 'san_pham_id'}, lo_id, so_luong, loai, nguoi, luc)
      VALUES (?, ?, ?, ?, 'chuyen_lo', ?, ?)`, [moiId, Number(id), d.lo_id, d.luong, nguoi, luc]);
  }
  return {};
}

module.exports = { phanDaDung, tomTat, chuyenPhanDaDung };
