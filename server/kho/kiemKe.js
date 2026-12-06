/**
 * KHO-GON-1 — kiểm kê tối (đếm MÙ — chủ quán 26.11 Q1), nhận bàn giao sáng (so với số tối qua chốt), chỉnh tồn tay. MỘT hàm điều chỉnh cho cả ba:
 * phiếu KK đã duyệt ngay (cộng → lô mới; trừ → lô FEFO kể cả lô quá hạn, khuôn phatSinh.js), không lệch → không phiếu.
 * Tồn đổi giữa lúc mở và lúc lưu (C5): màn mở nhận `moc` = id phiếu lớn nhất + `moc_luc` = giờ đọc. Lúc lưu, máy chủ TỰ tính
 *   gốc = tồn để kiểm hiện tại − Σ dòng phiếu (đã duyệt + chờ duyệt, xem dưới) có id > moc (= tồn lúc màn mở; không tin số màn gửi),
 *   điều chỉnh = số đếm − gốc. Ly bán xen giữa (phiếu mới) không tạo lệch giả.
 *   Có phiếu KK id > moc (người khác vừa kiểm / chỉnh) → 409 KHO_DA_KIEM — hai người cùng chốt không trừ hai lần.
 *   Phiếu CHỜ DUYỆT (pha chế / nhận hàng / phát sinh của nhân viên) tính NHƯ ĐÃ GHI (chủ quán 26.11 Q4): hàng đó đã có thật lúc đếm — duyệt
 *   sau không cộng đôi; bị từ chối sau lần chốt → viec.canhBaoSauChot ghi dòng cam. Vì vậy chỉ HUỶ / TỪ CHỐI phiếu cũ sau lúc mở mới đổi gốc → 409.
 *   So giờ bằng `>=` (cùng giây với lúc đọc thì thà 409 thừa). Kết quả pha chế (ghiKetQua chèn dòng vào PX CŨ) cũng làm gốc đổi — chấp nhận.
 * Kiểm kê tối (đếm mù — Q5): dòng lệch KHÔNG bắt ghi chú (lỗi nêu tên dòng lệch = cho nhân viên dò số máy); lệch chưa giải thích → dòng cam cho
 *   chủ / quản lý. Phản hồi cho nhân viên chỉ "đã chốt" (duong.js). Bàn giao sáng (đã thấy số) vẫn bắt ghi chú dòng lệch.
 * HAO-HUT-1: kiểm kê tối, dòng NGUYÊN LIỆU lệch trong mức hao hụt cho phép (% lượng đã dùng — haoHut.js) → ghi "hao hụt trong mức", KHÔNG dòng cam;
 *   tồn vẫn chỉnh về số đếm. Thành phẩm và bàn giao báo như cũ.
 */
const tinh = require('./tinh');
const duLieu = require('./duLieu');
const viec = require('./viec');
const quyCach = require('./quyCach');   // KHO-DON-VI-1
const haoHut = require('./haoHut');   // HAO-HUT-1

const loi = (http, code, error) => ({ loi: [http, { error, code }] });
const LO_FEFO = 'han_dung IS NULL, han_dung, id';
const MAU_LUC = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/;
const gon = (x) => Number(Number(x).toFixed(3));
const cotCua = (m) => (m.nguyen_lieu_id ? 'nguyen_lieu_id' : 'san_pham_id');
const maCua = (m) => Number(m.nguyen_lieu_id || m.san_pham_id);
const khoaCua = (m) => `${cotCua(m)}:${maCua(m)}`;
/** Tồn để KIỂM = Σ dòng phiếu đã duyệt (thành phẩm: dòng có lô — tồn thành phẩm = Σ lô) + Σ dòng phiếu CHỜ DUYỆT (Q4). `them` = điều kiện thêm (vd id > moc). */
const tongDong = async (csdl, m, them = '', args = []) => Number((await csdl.queryOne(`SELECT COALESCE(SUM(d.so_luong), 0) AS n FROM kho_phieu_dong d
  JOIN kho_phieu p ON p.id = d.phieu_id WHERE d.${cotCua(m)} = ? AND ((${duLieu.DA_DUYET}${m.san_pham_id ? ' AND d.lo_id IS NOT NULL' : ''})
  OR (p.trang_thai = 'cho_duyet' AND p.loai <> 'DH')) ${them}`, [maCua(m), ...args])).n);

/** Thứ được kiểm hằng ngày: nguyên liệu đang dùng có tick + món làm sẵn chưa xoá. MỘT vị từ cho danh sách và cho dòng gửi lên (KHO_DONG_LA). */
async function dsDuocKiem(csdl) {
  const nl = await csdl.query('SELECT id, ten, don_vi_luu, don_vi_hien, he_so_doi FROM kho_nguyen_lieu WHERE kiem_hang_ngay = 1 AND dang_dung = 1 ORDER BY ten');
  const sp = await csdl.query(`SELECT p.id, p.name AS ten FROM kho_san_pham s JOIN pos_products p ON p.id = s.pos_product_id WHERE s.kieu = 'lam_san'
    AND COALESCE(p.da_xoa, 0) = 0 ORDER BY p.sort_order, p.name`);   // XOA-MON-1 Q1: món đã xoá không vào kiểm kê hằng ngày (Tồn kho vẫn hiện lô còn)
  return [...sp.map((p) => ({ san_pham_id: Number(p.id), ten: p.ten, don_vi: 'phần', he_so_doi: 1 })),
    ...nl.map((n) => ({ nguyen_lieu_id: Number(n.id), ten: n.ten, don_vi: n.don_vi_hien || n.don_vi_luu, he_so_doi: n.he_so_doi || 1 }))];
}

/** Lần chốt kiểm kê gần nhất: { theo: Map khoá → dòng ảnh, ghi_chu_chung, luc } hoặc null. */
async function chotGanNhat(csdl) {
  const c = await csdl.queryOne("SELECT * FROM kho_chot WHERE che_do = 'kiemke' ORDER BY id DESC LIMIT 1");
  if (!c) return null;
  let anh = []; try { anh = JSON.parse(c.anh) || []; } catch { /* ảnh hỏng: coi như chưa chốt từng thứ */ }
  return { theo: new Map(anh.map((a) => [khoaCua(a), a])), ghi_chu_chung: c.ghi_chu_chung, luc: c.luc };
}

const docMoc = async (csdl) => Number((await csdl.queryOne('SELECT COALESCE(MAX(id), 0) AS n FROM kho_phieu')).n);

/** Màn kiểm: kiểm kê → KHÔNG số nào (đếm mù); bàn giao → "Chốt" tối qua (chưa có → số máy, cờ). Thành phẩm chỉ khi còn lô. */
async function docDanhSach(csdl, cheDo, luc) {
  const moc = await docMoc(csdl);
  const chot = cheDo === 'bangiao' ? await chotGanNhat(csdl) : null;
  const dong = [];
  for (const m of await dsDuocKiem(csdl)) {
    const ton = await tongDong(csdl, m);
    const c = chot?.theo.get(khoaCua(m));
    if (m.san_pham_id && ton <= tinh.SAI_SO && !(c?.chot > tinh.SAI_SO)) continue;   // thành phẩm hết lô (bàn giao: trừ khi tối qua chốt còn)
    if (cheDo !== 'bangiao') { dong.push(m); continue; }
    dong.push({ ...m, chot: gon(c ? c.chot : ton), may: gon(ton), chua_co_chot: !c });   // sáng THẤY số: chốt + máy (bán / đổi sau chốt → màn báo)
  }
  return { che_do: cheDo, moc, moc_luc: luc, dong, ...(cheDo === 'bangiao' && { chua_co_chot: !chot, ca_truoc_dan: chot?.ghi_chu_chung ?? null, chot_luc: chot?.luc ?? null }) };
}

/** moc / moc_luc do màn gửi lại: số nguyên 0…id lớn nhất, giờ đúng dạng và không ở tương lai. */
async function kiemMoc(tx, moc, mocLuc, luc) {
  const m = Number(moc);
  if (moc == null || moc === '' || !Number.isInteger(m) || m < 0 || m > await docMoc(tx) || !MAU_LUC.test(String(mocLuc)) || mocLuc > luc) {
    return loi(400, 'KHO_MOC_SAI', 'Màn kiểm đã cũ hoặc hỏng — tải lại');
  }
  if (await tx.queryOne("SELECT 1 FROM kho_phieu WHERE loai = 'KK' AND id > ? LIMIT 1", [m])) return loi(409, 'KHO_DA_KIEM', 'Vừa có người kiểm / chỉnh tồn — tải lại');
  return { moc: m };
}

/** Gốc (tồn lúc màn mở) + tồn hiện tại của một thứ; huỷ / từ chối phiếu cũ sau lúc mở → { loi } (duyệt phiếu chờ không đổi tồn để kiểm). */
async function gocCua(tx, m, moc, mocLuc) {
  const doi = await tx.queryOne(`SELECT 1 FROM kho_phieu p WHERE p.id <= ? AND p.huy_luc >= ?
    AND EXISTS (SELECT 1 FROM kho_phieu_dong d WHERE d.phieu_id = p.id AND d.${cotCua(m)} = ?) LIMIT 1`, [moc, mocLuc, maCua(m)]);
  if (doi) return loi(409, 'KHO_TON_DOI', 'Tồn vừa đổi (huỷ đơn / từ chối phiếu) — tải lại rồi kiểm lại');
  const hien = await tongDong(tx, m);
  return { hien, goc: hien - await tongDong(tx, m, 'AND p.id > ?', [moc]) };
}

/** Số đếm: '' / null → undefined (để trống); không phải số → NaN. */
const docSo = (x) => (x === '' || x == null ? undefined : Number(x));

/** Lô còn THẬT để trừ: còn lại theo sổ đã duyệt − phần các phiếu CHỜ duyệt đã giữ trên lô (vd phát sinh "hết hạn" chọn sẵn lô — Q10: lô đó coi như đã ra). */
async function loConThat(tx, m) {
  const giu = new Map((await tx.query(`SELECT d.lo_id, SUM(d.so_luong) AS n FROM kho_phieu_dong d JOIN kho_phieu p ON p.id = d.phieu_id
    WHERE p.trang_thai = 'cho_duyet' AND p.loai <> 'DH' AND d.lo_id IS NOT NULL AND d.${cotCua(m)} = ? GROUP BY d.lo_id`, [maCua(m)])).map((x) => [Number(x.lo_id), Number(x.n)]));
  return (await duLieu.conLaiTheoLo(tx, `l.${cotCua(m)} = ?`, [maCua(m)], LO_FEFO))
    .map((l) => ({ ...l, con: Number(l.con) + (giu.get(Number(l.id)) || 0) })).filter((l) => l.con > tinh.SAI_SO);
}

/** Ghi MỘT phiếu KK cho các dòng điều chỉnh [{ m, dc, ghiChu }] (dc ≠ 0) — phiếu tạo khi có dòng đầu tiên (phần thiếu trừ hết vào phiếu chờ → không
 *  phiếu KK rỗng). Trả { id } (id null = không có dòng) hoặc { loi }. */
async function ghiKK(tx, ds, { nguoi, luc, ghiChu = null, lyDo = null, maGui = null }) {
  let id = null;
  const ghi = async (m, loId, so, donGia, gc) => {
    if (id == null) id = await duLieu.themPhieu(tx, { loai: 'KK', tuDuyet: true, nguoi, luc, ghiChu, lyDo, maGui });
    await tx.run(`INSERT INTO kho_phieu_dong (phieu_id, ${cotCua(m)}, lo_id, so_luong, don_gia, ghi_chu, loai, nguoi, luc)
      VALUES (?, ?, ?, ?, ?, ?, 'kiem_ke', ?, ?)`, [id, maCua(m), loId, so, donGia, gc, nguoi, luc]);
  };
  for (const { m, dc, ghiChu: gc } of ds) {
    const nl = m.nguyen_lieu_id ? await tx.queryOne('SELECT han_ngay, gia_nhap FROM kho_nguyen_lieu WHERE id = ?', [maCua(m)]) : null;
    if (dc > 0) {
      const han = nl ? nl.han_ngay : (await tx.queryOne('SELECT han_ngay FROM kho_san_pham WHERE pos_product_id = ?', [maCua(m)]))?.han_ngay;
      const gia = nl ? nl.gia_nhap : (await tx.queryOne('SELECT gia_von FROM kho_lo WHERE san_pham_id = ? ORDER BY id DESC LIMIT 1', [maCua(m)]))?.gia_von;
      if (id == null) id = await duLieu.themPhieu(tx, { loai: 'KK', tuDuyet: true, nguoi, luc, ghiChu, lyDo, maGui });
      const lo = await tx.run(`INSERT INTO kho_lo (${cotCua(m)}, so_luong, han_dung, gia_von, phieu_id, tao_luc) VALUES (?, ?, ?, ?, ?, ?)`,
        [maCua(m), dc, duLieu.hanLo(luc, han), gia ?? null, id, luc]);
      await ghi(m, Number(lo.lastInsertRowid), dc, gia ?? null, gc);
      continue;
    }
    let thieuLo = 0;
    for (const x of tinh.chiaTheoLo([{ khoa: 0, luong: -dc }], await loConThat(tx, m))) {
      if (x.lo_id == null && m.san_pham_id) { thieuLo += x.luong; continue; }
      await ghi(m, x.lo_id, -x.luong, nl ? nl.gia_nhap ?? null : null, gc);
    }
    if (thieuLo > tinh.SAI_SO && (await giamPhieuCho(tx, m, thieuLo, { nguoi, luc })) > tinh.SAI_SO) {
      return loi(409, 'KHO_TON_DOI', 'Thành phẩm không còn đủ lô — tải lại');
    }
  }
  return { id };
}

/**
 * Q8 (chủ quán 27.11, cách a): phần thiếu của thành phẩm vượt số lô = phần của phiếu pha chế CHỜ duyệt (chưa có lô — tongDong đã tính nó, Q4) →
 * trừ vào CHÍNH phiếu chờ: giảm số phần dòng thành phẩm (mới nhất trước), ly_do "kiểm kê: đếm thiếu n", dòng cam. Dòng xuất nguyên liệu GIỮ nguyên
 * (đã dùng thật — hao hụt). Trả phần thiếu chưa trừ được (> 0 → chỗ gọi 409).
 */
async function giamPhieuCho(tx, m, thieu, { nguoi, luc }) {
  const ds = await tx.query(`SELECT d.id, d.so_luong, p.id AS phieu_id, p.so_phieu, p.ly_do FROM kho_phieu_dong d JOIN kho_phieu p ON p.id = d.phieu_id
    WHERE p.trang_thai = 'cho_duyet' AND p.loai = 'PX' AND d.loai = 'thanh_pham' AND d.san_pham_id = ? AND d.so_luong > 0 ORDER BY p.id DESC, d.id DESC`, [maCua(m)]);
  let con = thieu;
  for (const d of ds) {
    if (con <= tinh.SAI_SO) break;
    const bot = Math.min(con, Number(d.so_luong));
    const kq = await tx.run("UPDATE kho_phieu_dong SET so_luong = so_luong - ? WHERE id = ? AND so_luong >= ? - 1e-9", [bot, d.id, bot]);
    if (!kq.changes) continue;
    const lyDo = `${tinh.LY_DO_KIEM_KE} ${gon(bot)}`;
    await tx.run("UPDATE kho_phieu SET ly_do = ? WHERE id = ? AND trang_thai = 'cho_duyet'", [d.ly_do ? `${d.ly_do} · ${lyDo}` : lyDo, d.phieu_id]);
    await viec.ghiDienBien(tx, { luc, loai: 'giam_phieu_cho', nguoi, chuY: true, phieuId: Number(d.phieu_id),
      chiTiet: `${d.so_phieu}: ${m.ten || ''} ${gon(d.so_luong)} → ${gon(Number(d.so_luong) - bot)} phần (${lyDo}) — nguyên liệu giữ theo phiếu gốc` });
    con -= bot;
  }
  return con;
}

const moTaDong = (d) => `${d.ten} ${gon(d.goc)}→${gon(d.chot)} (${d.ghi_chu || 'chưa giải thích'})`;

/** Lưu kiểm kê / bàn giao. dongVao = [{ nguyen_lieu_id | san_pham_id, thuc, ghi_chu }]. */
async function luuKiem(tx, { cheDo, moc, mocLuc, dongVao, ghiChuChung, nguoi, luc, maGui }) {
  if (maGui) {
    const co = await tx.queryOne('SELECT id, phieu_id, anh, che_do, nguoi FROM kho_chot WHERE ma_gui = ?', [maGui]);
    // mã của lần khác chế độ / người khác → không trả ảnh (soát bảo mật: gửi lại mã kiểm kê với che_do bangiao lộ số đếm mù)
    if (co && (co.che_do !== cheDo || co.nguoi !== nguoi)) return loi(409, 'MA_GUI_TRUNG', 'Mã lần bấm đã dùng — tải lại màn');
    if (co) {   // bấm lại cùng mã (mất mạng sau khi đã ghi) → CÙNG dạng với lần ghi đầu (màn dùng chung nhánh vẽ)
      let anh = []; try { anh = JSON.parse(co.anh) || []; } catch { /* ảnh hỏng */ }
      return { chot_id: Number(co.id), phieu_id: co.phieu_id == null ? null : Number(co.phieu_id), lech: anh.filter((a) => Math.abs(a.lech) > tinh.SAI_SO), anh, da_co: true };
    }
  }
  if (!Array.isArray(dongVao)) return loi(400, 'DONG_SAI', 'Danh sách dòng kiểm sai');
  const duoc = new Map((await dsDuocKiem(tx)).map((m) => [khoaCua(m), m]));
  const vao = new Map();
  const doiSo = await quyCach.boDoi(tx, dongVao, (d) => Number(d?.nguyen_lieu_id) || null, 'thuc');   // KHO-DON-VI-1: ô trống kèm don_vi vẫn là ô trống
  for (const d of dongVao) {
    const m = { nguyen_lieu_id: Number(d?.nguyen_lieu_id) || null, san_pham_id: Number(d?.nguyen_lieu_id) ? null : Number(d?.san_pham_id) || null };
    if (!duoc.has(khoaCua(m)) || vao.has(khoaCua(m))) return loi(400, 'KHO_DONG_LA', 'Có dòng không thuộc danh sách kiểm (hoặc gửi trùng) — tải lại');
    const s = doiSo(d);
    if (s.loi) return s;
    vao.set(khoaCua(m), { thuc: docSo(s.so), ghi_chu: String(d.ghi_chu ?? '').trim() || null });
  }
  const mc = await kiemMoc(tx, moc, mocLuc, luc);
  if (mc.loi) return mc;
  const chot = cheDo === 'bangiao' ? await chotGanNhat(tx) : null;
  const ds = [];
  for (const [khoa, m] of duoc) {
    const g = await gocCua(tx, m, mc.moc, mocLuc);
    if (g.loi) return g;
    const v = vao.get(khoa);
    const soChot = cheDo === 'bangiao' ? (chot?.theo.get(khoa)?.chot ?? g.goc) : null;
    if (m.san_pham_id && g.goc <= tinh.SAI_SO && !v && !(soChot > tinh.SAI_SO)) continue;   // cùng điều kiện với docDanhSach: không có trên màn
    // bàn giao: ô trống = "đúng số chốt" CHỈ khi máy cũng bằng chốt; máy ≠ chốt (bán / đổi sau chốt) → phải gõ số thật (không kéo tồn về số chốt = hàng ảo)
    const trongDuoc = cheDo === 'bangiao' && Math.abs(soChot - g.goc) <= tinh.SAI_SO;
    const thuc = v?.thuc ?? (trongDuoc ? soChot : undefined);
    if (thuc === undefined || Number.isNaN(thuc)) {
      return loi(400, 'KHO_THIEU_SO', cheDo === 'bangiao' ? `Máy khác số chốt — gõ số đếm thật: ${m.ten}` : `Chưa gõ số đếm: ${m.ten} — kiểm kê phải gõ đủ mọi dòng`);
    }
    if (thuc < 0 || !Number.isFinite(thuc)) return loi(400, 'KHO_SO_AM', `Số đếm phải ≥ 0: ${m.ten}`);
    ds.push({ m, ten: m.ten, goc: g.goc, hien: g.hien, thuc, dc: thuc - g.goc, lech: cheDo === 'bangiao' ? thuc - soChot : thuc - g.goc, ghi_chu: v?.ghi_chu ?? null });
  }
  for (const d of ds) {
    if (d.hien + d.dc < -tinh.SAI_SO) return loi(409, 'KHO_TON_DOI', `Tồn vừa đổi (${d.ten} vừa bán) — tải lại rồi kiểm lại`);
    if (cheDo === 'bangiao' && (Math.abs(d.dc) > tinh.SAI_SO || Math.abs(d.lech) > tinh.SAI_SO) && !d.ghi_chu) {
      return loi(400, 'KHO_THIEU_GHI_CHU', `Dòng lệch phải ghi chú: ${d.ten}`);
    }
  }
  // HAO-HUT-1: CHỈ kiểm kê tối, CHỈ nguyên liệu — chấm lệch theo % lượng đã dùng (tồn / phiếu KK không đổi; thành phẩm + bàn giao báo như cũ)
  const hh = cheDo === 'kiemke' ? await haoHut.choKiemKe(tx, mc.moc) : null;
  for (const d of ds) if (hh && d.m.nguyen_lieu_id) d.hh = haoHut.danhGia(hh, maCua(d.m), d.lech);
  const doi = ds.filter((d) => Math.abs(d.dc) > tinh.SAI_SO);
  let phieuId = null;
  if (doi.length) {
    const r = await ghiKK(tx, doi.map((d) => ({ m: d.m, dc: d.dc, ghiChu: d.ghi_chu })), { nguoi, luc, maGui,
      ghiChu: cheDo === 'bangiao' ? 'Nhận bàn giao' : 'Kiểm kê cuối ngày' });
    if (r.loi) return r;
    phieuId = r.id;
  }
  const anh = ds.map((d) => ({ [cotCua(d.m)]: maCua(d.m), ten: d.ten, chot: gon(d.hien + d.dc), thuc: gon(d.thuc), goc: gon(d.goc), lech: gon(d.lech), ghi_chu: d.ghi_chu, ...d.hh }));
  const kq = await tx.run('INSERT INTO kho_chot (che_do, ngay, luc, nguoi, phieu_id, ghi_chu_chung, anh, ma_gui) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    [cheDo, luc.slice(0, 10), luc, nguoi, phieuId, String(ghiChuChung ?? '').trim() || null, JSON.stringify(anh), maGui]);
  const lech = anh.filter((a) => Math.abs(a.lech) > tinh.SAI_SO);
  const bao = ds.filter((d) => Math.abs(d.lech) > tinh.SAI_SO && !d.hh?.trong_muc);   // HAO-HUT-1: hao hụt trong mức không báo
  const trongMuc = ds.filter((d) => d.hh?.trong_muc);
  await viec.tuXong(tx, { loai: cheDo, nguoi, luc });
  const moTa = cheDo === 'bangiao' ? (lech.length ? `Lệch so với chốt: ${lech.map((a) => `${a.ten} chốt ${gon(a.thuc - a.lech)} → thực ${a.thuc}${a.ghi_chu ? ` (${a.ghi_chu})` : ''}`).join('; ')}` : 'Nhận ca — đúng hết')
    : `${anh.length} thứ · ${bao.length} lệch${bao.length ? ': ' + bao.map((d) => moTaDong({ ...d, chot: d.hien + d.dc }) + (d.hh ? haoHut.lyDoVuot(d) : '')).join('; ') : ''}`
      + (trongMuc.length ? ` · hao hụt trong mức: ${trongMuc.map(haoHut.chuTrongMuc).join('; ')}` : '');
  await viec.ghiDienBien(tx, { luc, loai: cheDo === 'bangiao' ? 'nhan_ca' : 'kiem_ke', nguoi, chuY: bao.length > 0, phieuId,
    chiTiet: moTa + (String(ghiChuChung ?? '').trim() ? ` · dặn: ${String(ghiChuChung).trim()}` : '') });
  return { chot_id: Number(kq.lastInsertRowid), phieu_id: phieuId, lech, anh };
}

/** Chỉnh tồn tay một thứ về số đang có thật (quyền kiểm ở đường). */
async function chinhTay(tx, { than, nguoi, luc, maGui, lyDo }) {
  const m = { nguyen_lieu_id: Number(than.nguyen_lieu_id) || null, san_pham_id: Number(than.nguyen_lieu_id) ? null : Number(than.san_pham_id) || null };
  if (maGui) {   // bấm hai lần cùng mã → trả lần đã ghi
    const co = await tx.queryOne("SELECT id FROM kho_phieu WHERE ma_gui = ? AND loai = 'KK'", [maGui]);
    if (co) return { phieu_id: Number(co.id), da_co: true };
  }
  const s = (await quyCach.boDoi(tx, [than], () => m.nguyen_lieu_id, 'thuc'))(than);   // KHO-DON-VI-1
  if (s.loi) return s;
  const thuc = docSo(s.so);
  if (thuc === undefined || !Number.isFinite(thuc) || thuc < 0) return loi(400, 'KHO_SO_AM', 'Số đang có thật phải là số ≥ 0');
  const co = m.nguyen_lieu_id ? await tx.queryOne('SELECT ten FROM kho_nguyen_lieu WHERE id = ?', [m.nguyen_lieu_id])
    : m.san_pham_id ? await tx.queryOne("SELECT p.name AS ten FROM kho_san_pham s JOIN pos_products p ON p.id = s.pos_product_id WHERE s.pos_product_id = ? AND s.kieu = 'lam_san'", [m.san_pham_id]) : null;
  if (!co) return loi(404, 'KHONG_THAY', 'Không thấy nguyên liệu / thành phẩm làm sẵn');
  const mc = await kiemMoc(tx, than.moc, than.moc_luc, luc);
  if (mc.loi) return mc;
  const g = await gocCua(tx, m, mc.moc, than.moc_luc);
  if (g.loi) return g;
  const dc = thuc - g.goc;
  if (g.hien + dc < -tinh.SAI_SO) return loi(409, 'KHO_TON_DOI', 'Tồn vừa đổi — tải lại');
  const khongDoi = Math.abs(dc) <= tinh.SAI_SO;
  let phieuId = null;
  if (!khongDoi) {
    const r = await ghiKK(tx, [{ m: { ...m, ten: co.ten }, dc, ghiChu: lyDo }], { nguoi, luc, lyDo, maGui, ghiChu: 'Chỉnh tồn tay' });
    if (r.loi) return r;
    phieuId = r.id;
    await viec.ghiDienBien(tx, { luc, loai: 'chinh_tay', nguoi, chuY: true, phieuId, chiTiet: `${co.ten} ${gon(g.goc)} → ${gon(thuc)} (${lyDo})` });
  }
  // Q13b + Q14: LUÔN để MỘT dấu vết theo món (như kiểm kê / bàn giao) — đổi lô, chỉ trừ phiếu chờ, trộn hay không đổi — để khoá kết quả pha chế theo món + giờ
  await tx.run("INSERT INTO kho_chot (che_do, ngay, luc, nguoi, phieu_id, ghi_chu_chung, anh) VALUES ('chinhtay', ?, ?, ?, ?, ?, ?)", [luc.slice(0, 10), luc, nguoi, phieuId, lyDo,
    JSON.stringify([{ [cotCua(m)]: maCua(m), ten: co.ten, chot: gon(g.hien + dc), thuc: gon(thuc), goc: gon(g.goc), lech: gon(dc), ghi_chu: lyDo }])]);
  return khongDoi ? { phieu_id: null, khong_doi: true } : { phieu_id: phieuId };   // Q11: không đổi → màn báo "Không có gì thay đổi"
}

/**
 * KHO-SUA-LOAT-2 — chỉnh tồn tay NHIỀU nguyên liệu một lượt (bảng sửa loạt; quyền + lý do kiểm ở đường). chinhTay để nguyên; cùng gocCua / ghiKK:
 * mốc kiểm MỘT lần cho cả lượt, MỘT phiếu KK (chỉ dòng chênh), MỘT Diễn biến, MỘT kho_chot (ảnh mọi dòng gửi — Q14). Lỗi dòng kèm `id`.
 * maGui dò cả kho_phieu lẫn kho_chot (hai bảng đều UNIQUE): lượt đã ghi (cùng người) → { da_co }; mã của việc khác → 409.
 */
async function chinhTayLoat(tx, { dong, moc, mocLuc, nguoi, luc, maGui, lyDo }) {
  const coId = (r, id) => ({ loi: [r.loi[0], { ...r.loi[1], id }] });
  if (maGui) {
    const c = await tx.queryOne('SELECT phieu_id, che_do, nguoi FROM kho_chot WHERE ma_gui = ?', [maGui]);
    if (c && c.che_do === 'chinhtay' && c.nguoi === nguoi) return { phieu_id: c.phieu_id == null ? null : Number(c.phieu_id), da_co: true };
    if (c || await tx.queryOne('SELECT 1 FROM kho_phieu WHERE ma_gui = ?', [maGui])) return loi(409, 'MA_GUI_TRUNG', 'Mã lần bấm đã dùng — tải lại màn');
  }
  if (!Array.isArray(dong) || !dong.length) return loi(400, 'DONG_SAI', 'Danh sách chỉnh tồn sai');
  const doiSo = await quyCach.boDoi(tx, dong, (d) => Number(d?.nguyen_lieu_id) || null, 'thuc');
  const ds = [];
  for (const d of dong) {
    const id = Number(d?.nguyen_lieu_id) || null;
    if (!id || ds.some((x) => x.m.nguyen_lieu_id === id)) return coId(loi(400, 'DONG_SAI', 'Có dòng không phải nguyên liệu (hoặc gửi trùng) — tải lại'), id);
    const s = doiSo(d);
    if (s.loi) return coId(s, id);
    const thuc = docSo(s.so);
    const co = await tx.queryOne('SELECT ten FROM kho_nguyen_lieu WHERE id = ?', [id]);
    if (thuc === undefined || !Number.isFinite(thuc) || thuc < 0) return coId(loi(400, 'KHO_SO_AM', `Số đang có thật phải là số ≥ 0${co ? ': ' + co.ten : ''}`), id);
    if (!co) return coId(loi(404, 'KHONG_THAY', 'Không thấy nguyên liệu'), id);
    ds.push({ m: { nguyen_lieu_id: id, san_pham_id: null, ten: co.ten }, thuc });
  }
  const mc = await kiemMoc(tx, moc, mocLuc, luc);
  if (mc.loi) return mc;
  for (const d of ds) {
    const g = await gocCua(tx, d.m, mc.moc, mocLuc);
    if (g.loi) return coId(g, d.m.nguyen_lieu_id);
    Object.assign(d, { goc: g.goc, hien: g.hien, dc: d.thuc - g.goc });
    if (g.hien + d.dc < -tinh.SAI_SO) return coId(loi(409, 'KHO_TON_DOI', `Tồn vừa đổi (${d.m.ten}) — tải lại`), d.m.nguyen_lieu_id);
  }
  const doi = ds.filter((d) => Math.abs(d.dc) > tinh.SAI_SO);
  let phieuId = null;
  if (doi.length) {
    const r = await ghiKK(tx, doi.map((d) => ({ m: d.m, dc: d.dc, ghiChu: lyDo })), { nguoi, luc, lyDo, maGui, ghiChu: 'Chỉnh tồn tay' });
    if (r.loi) return r;
    phieuId = r.id;
    await viec.ghiDienBien(tx, { luc, loai: 'chinh_tay', nguoi, chuY: true, phieuId,
      chiTiet: `${doi.length} nguyên liệu: ${doi.map((d) => `${d.m.ten} ${gon(d.goc)} → ${gon(d.thuc)}`).join('; ')} (${lyDo})` });
  }
  await tx.run("INSERT INTO kho_chot (che_do, ngay, luc, nguoi, phieu_id, ghi_chu_chung, anh, ma_gui) VALUES ('chinhtay', ?, ?, ?, ?, ?, ?, ?)", [luc.slice(0, 10), luc,
    nguoi, phieuId, lyDo, JSON.stringify(ds.map((d) => ({ nguyen_lieu_id: d.m.nguyen_lieu_id, ten: d.m.ten, chot: gon(d.hien + d.dc), thuc: gon(d.thuc), goc: gon(d.goc),
      lech: gon(d.dc), ghi_chu: lyDo }))), maGui]);
  return { phieu_id: phieuId, so_chinh: doi.length };
}

/** Q11: số máy chủ DÙNG khi chỉnh tay (gồm phiếu chờ — Q4) cho những thứ đang có phiếu chờ: [{ nguyen_lieu_id | san_pham_id, ton, cho }]. */
async function tonKiemCoCho(csdl) {
  const ra = [];
  for (const x of await csdl.query(`SELECT DISTINCT d.nguyen_lieu_id, d.san_pham_id FROM kho_phieu_dong d JOIN kho_phieu p ON p.id = d.phieu_id
    WHERE p.trang_thai = 'cho_duyet' AND p.loai <> 'DH'`)) {
    const m = { nguyen_lieu_id: x.nguyen_lieu_id == null ? null : Number(x.nguyen_lieu_id), san_pham_id: x.nguyen_lieu_id == null ? Number(x.san_pham_id) : null };
    const ton = await tongDong(csdl, m);
    ra.push({ [cotCua(m)]: maCua(m), ton: gon(ton), cho: gon(ton - await tongDong(csdl, m, "AND p.trang_thai <> 'cho_duyet'")) });
  }
  return ra;
}

module.exports = { docDanhSach, docMoc, luuKiem, chinhTay, chinhTayLoat, tonKiemCoCho };
