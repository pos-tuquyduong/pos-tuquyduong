/**
 * HAO-HUT-1 — hao hụt cho phép khi kiểm kê tối (chủ quán 29–30.11). Hàm nhận `csdl` = module database hoặc giao dịch.
 * - % cho phép ba cấp: nguyên liệu → nhóm nguyên liệu → mặc định chung (khoá Cài đặt kho_hao_hut_mac_dinh, chưa cài = tinh.HAO_HUT_MAC_DINH).
 *   Trống / giá trị lạ ở một cấp = theo cấp trên. Chỉ chủ quán đổi (duongHaoHut.js); quản lý xem.
 * - "Đã dùng" của kỳ = lượng nguyên liệu RA theo sổ từ lần kiểm kê tối trước (mốc ghi trong ảnh chốt) tới mốc lần này: dòng bán ('ban') + xuất pha
 *   chế / làm sẵn ('xuat') của phiếu đã duyệt hoặc chờ duyệt (Q4 — như tồn để kiểm). KHÔNG tính phát sinh, dòng kiểm kê / bàn giao / chỉnh tay,
 *   nhận hàng, phiếu huỷ. Phiếu kỳ trước bị huỷ / sửa trong kỳ này (hàng về kho) → trừ ra (sửa phiếu = huỷ cũ + phiếu mới — duLieu.suaPhieu).
 * - Ảnh chốt kiểm kê tối: mỗi dòng nguyên liệu ghi thêm moc, da_dung, phan_tram, vuot, trong_muc, gia (đ / đơn vị lưu LÚC KIỂM — chủ quán 30.11).
 * - Bảng Hao hụt đọc CHỈ ảnh các lần chốt kiểm kê tối; tiền = Σ(−lệch × giá trong ảnh), làm tròn MỘT lần mỗi nguyên liệu.
 */
const tinh = require('./tinh');
const { addDaysToDateString } = require('../utils/helpers');

const KHOA_MAC_DINH = 'kho_hao_hut_mac_dinh';
const LOAI_DUNG = "('ban', 'xuat')";
const KHOANG_NHANH = [7, 30];   // nút 7 ngày / 30 ngày của bảng
const SO_NGAY_TOI_DA = 366;
const MAU_NGAY = /^\d{4}-\d{2}-\d{2}$/;
const loi = (http, code, error) => ({ loi: [http, { error, code }] });
const gon = (x) => Number(Number(x).toFixed(3));
const phay = (x) => String(Number(Number(x).toFixed(1))).replace('.', ',');

/** % gửi lên: số / chuỗi số 0–100 → số; null / '' → null (theo cấp trên); còn lại → undefined (sai). */
function docPhanTram(x) {
  if (x === null || x === '') return null;
  if (typeof x !== 'number' && !(typeof x === 'string' && /^\s*\d+(\.\d+)?\s*$/.test(x))) return undefined;
  const n = Number(x);
  return Number.isFinite(n) && n >= 0 && n <= 100 ? n : undefined;
}
const hopLe = (x) => (x == null ? null : docPhanTram(x) ?? null);   // đọc CSDL phòng thủ (khoá ghi được qua PUT /settings chung): lạ = theo cấp trên

async function docMacDinh(csdl) {
  const cai = hopLe((await csdl.queryOne('SELECT value FROM pos_settings WHERE key = ?', [KHOA_MAC_DINH]))?.value);
  return { cai, ap: cai ?? tinh.HAO_HUT_MAC_DINH };
}

/** Map nguyên liệu id → { rieng, phan_tram, theo } — thứ tự áp: nguyên liệu → nhóm → mặc định. */
async function bangPhanTram(csdl) {
  const md = (await docMacDinh(csdl)).ap;
  const ds = await csdl.query(`SELECT l.id, l.hao_hut_cho_phep AS rieng, n.hao_hut_cho_phep AS nhom FROM kho_nguyen_lieu l
    LEFT JOIN kho_nhom_nguyen_lieu n ON n.id = l.nhom_id`);
  return new Map(ds.map((r) => {
    const rieng = hopLe(r.rieng);
    const nhom = hopLe(r.nhom);
    return [Number(r.id), rieng != null ? { rieng, phan_tram: rieng, theo: 'nguyen_lieu' }
      : nhom != null ? { rieng, phan_tram: nhom, theo: 'nhom' } : { rieng, phan_tram: md, theo: 'mac_dinh' }];
  }));
}

/** Lần kiểm kê tối gần nhất → { moc, luc }: mốc ghi trong ảnh; chốt cũ (trước HAO-HUT-1) → phiếu lớn nhất tạo tới giờ chốt; chưa kiểm → { 0, null }. */
async function mocTruoc(csdl) {
  const c = await csdl.queryOne("SELECT anh, luc FROM kho_chot WHERE che_do = 'kiemke' ORDER BY id DESC LIMIT 1");
  if (!c) return { moc: 0, luc: null };
  let anh = []; try { anh = JSON.parse(c.anh) || []; } catch { /* ảnh hỏng: theo giờ */ }
  const co = anh.find((a) => Number.isInteger(a?.moc));
  if (co) return { moc: co.moc, luc: c.luc };
  return { moc: Number((await csdl.queryOne('SELECT COALESCE(MAX(id), 0) AS n FROM kho_phieu WHERE tao_luc <= ?', [c.luc])).n), luc: c.luc };
}

/** Map nguyên liệu id → lượng đã dùng trong kỳ (truoc.moc, moc]; phiếu kỳ trước huỷ SAU lần chốt trước → trừ; không âm.
 *  Không cần cận trên giờ huỷ: phiếu huỷ sau lúc màn mở đã bị kiemKe.gocCua trả 409 KHO_TON_DOI. */
async function daDungKy(csdl, truoc, moc) {
  const dung = new Map();
  const cong = (ds, dau) => ds.forEach((r) => dung.set(Number(r.id), (dung.get(Number(r.id)) || 0) + dau * Number(r.n)));
  const cau = (dk) => `SELECT d.nguyen_lieu_id AS id, -SUM(d.so_luong) AS n FROM kho_phieu_dong d JOIN kho_phieu p ON p.id = d.phieu_id
    WHERE d.nguyen_lieu_id IS NOT NULL AND d.loai IN ${LOAI_DUNG} AND ${dk} GROUP BY d.nguyen_lieu_id`;   // đơn đặt hàng (DH) chỉ có dòng 'dat'
  cong(await csdl.query(cau("p.trang_thai IN ('da_duyet', 'cho_duyet') AND p.id > ? AND p.id <= ?"), [truoc.moc, moc]), 1);
  if (truoc.luc) cong(await csdl.query(cau("p.trang_thai = 'huy' AND p.id <= ? AND p.huy_luc > ?"), [truoc.moc, truoc.luc]), -1);
  for (const [id, n] of dung) dung.set(id, Math.max(0, n));
  return dung;
}

/** Một lần đọc cho lần chốt kiểm kê tối (moc = mốc màn đã kiểm ở kiemKe.kiemMoc). */
async function choKiemKe(csdl, moc) {
  const gia = new Map((await csdl.query('SELECT id, gia_nhap FROM kho_nguyen_lieu')).map((r) => [Number(r.id), r.gia_nhap == null ? null : Number(r.gia_nhap)]));
  return { moc, phanTram: await bangPhanTram(csdl), daDung: await daDungKy(csdl, await mocTruoc(csdl), moc), gia };
}

/** Dòng NGUYÊN LIỆU của kiểm kê tối → trường thêm vào ảnh chốt. */
function danhGia(hh, id, lech) {
  const daDung = hh.daDung.get(id) || 0;
  const phanTram = hh.phanTram.get(id).phan_tram;   // bangPhanTram phủ MỌI nguyên liệu (cùng giao dịch)
  const vuot = tinh.haoHutQuaNguong({ daDung, lech, phanTram });
  return { moc: hh.moc, da_dung: gon(daDung), phan_tram: phanTram, vuot, trong_muc: !vuot && Math.abs(lech) > tinh.SAI_SO, gia: hh.gia.get(id) ?? null };
}

/** Chữ diễn biến (d = dòng kiểm có d.hh): vượt → " (thiếu 3,1% đã dùng / cho phép 3%)"; trong mức → "NL A 24 / 24 g cho phép" (đơn vị hiện). */
const lyDoVuot = (d) => (d.hh.da_dung <= tinh.SAI_SO ? ' (không dùng mà lệch)'
  : ` (${d.lech < 0 ? 'thiếu' : 'dư'} ${phay((Math.abs(d.lech) / d.hh.da_dung) * 100)}% đã dùng / cho phép ${phay(d.hh.phan_tram)}%)`);
const chuTrongMuc = (d) => {
  const he = Number(d.m.he_so_doi) || 1;
  return `${d.ten} ${d.lech > 0 ? 'dư ' : ''}${gon(Math.abs(d.lech) / he)} / ${gon((d.hh.da_dung * d.hh.phan_tram) / 100 / he)} ${d.m.don_vi} cho phép`;
};

/** GET cài đặt cho màn Cài đặt kho: mặc định (đã cài / đang áp), % từng nhóm, % riêng + đang áp từng nguyên liệu. */
async function docCaiDat(csdl) {
  const md = await docMacDinh(csdl);
  const nhom = await csdl.query('SELECT id, ten, hao_hut_cho_phep FROM kho_nhom_nguyen_lieu ORDER BY thu_tu, ten');
  return { mac_dinh: md.cai, mac_dinh_ap: md.ap, mac_dinh_goc: tinh.HAO_HUT_MAC_DINH, nhom: nhom.map((n) => ({ id: Number(n.id), ten: n.ten, phan_tram: hopLe(n.hao_hut_cho_phep) })),
    nguyen_lieu: [...(await bangPhanTram(csdl))].map(([id, x]) => ({ id, rieng: x.rieng, dang_ap: x.phan_tram, theo: x.theo })) };
}

/** PUT (chủ quán): { mac_dinh?, nhom?: [{ id, phan_tram }], nguyen_lieu?: [{ id, phan_tram }] } — kiểm HẾT rồi mới ghi; null = theo cấp trên. */
async function luuPhanTram(tx, b, luc) {
  const ds = (khoa) => (b[khoa] === undefined ? [] : Array.isArray(b[khoa]) ? b[khoa] : null);
  const nhom = ds('nhom');
  const nguyenLieu = ds('nguyen_lieu');
  const md = 'mac_dinh' in b ? docPhanTram(b.mac_dinh) : null;
  if (!nhom || !nguyenLieu || md === undefined
    || [...nhom, ...nguyenLieu].some((x) => !(Number.isInteger(Number(x?.id)) && Number(x.id) > 0) || docPhanTram(x?.phan_tram) === undefined)) {
    return loi(400, 'CAI_DAT_KHONG_HOP_LE', 'Hao hụt cho phép là số từ 0 đến 100 (để trống = theo cấp trên)');
  }
  if ('mac_dinh' in b) {
    if (md == null) await tx.run('DELETE FROM pos_settings WHERE key = ?', [KHOA_MAC_DINH]);
    else {
      await tx.run('INSERT INTO pos_settings (key, value, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at',
        [KHOA_MAC_DINH, String(md), luc]);
    }
  }
  for (const [bang, dong, ten] of [['kho_nhom_nguyen_lieu', nhom, 'nhóm nguyên liệu'], ['kho_nguyen_lieu', nguyenLieu, 'nguyên liệu']]) {
    for (const x of dong) {
      if (!(await tx.run(`UPDATE ${bang} SET hao_hut_cho_phep = ? WHERE id = ?`, [docPhanTram(x.phan_tram), Number(x.id)])).changes) {
        return loi(404, 'KHONG_THAY', `Không thấy ${ten}`);
      }
    }
  }
  return {};
}

/** Khoảng ngày của bảng: so_ngay 7 / 30 (tới hôm nay, giờ VN) hoặc tu + den (YYYY-MM-DD, tu ≤ den, ≤ 366 ngày). Sai → null. */
function khoangNgay(q, homNay) {
  if (q.so_ngay !== undefined) {
    const n = KHOANG_NHANH.find((x) => String(x) === String(q.so_ngay));
    return n ? { tu: addDaysToDateString(homNay, 1 - n), den: homNay } : null;
  }
  const { tu, den } = q;
  if (!MAU_NGAY.test(String(tu)) || !MAU_NGAY.test(String(den)) || addDaysToDateString(tu, 0) !== tu || addDaysToDateString(den, 0) !== den) return null;
  return tu <= den && addDaysToDateString(tu, SO_NGAY_TOI_DA) > den ? { tu, den } : null;
}

/** Bảng Hao hụt: mỗi nguyên liệu có trong ảnh các lần chốt kiểm kê tối của khoảng — đã dùng · hao hụt (thiếu dương, dư âm; đơn vị hiện) · % · tiền. */
async function docBang(csdl, { tu, den }) {
  const nl = new Map((await csdl.query('SELECT id, ten, don_vi_luu, don_vi_hien, he_so_doi, gia_nhap FROM kho_nguyen_lieu')).map((r) => [Number(r.id), r]));
  const theo = new Map();
  for (const c of await csdl.query("SELECT anh FROM kho_chot WHERE che_do = 'kiemke' AND ngay >= ? AND ngay <= ? ORDER BY id", [tu, den])) {
    let anh = []; try { anh = JSON.parse(c.anh) || []; } catch { /* ảnh hỏng: bỏ lần chốt này */ }
    for (const a of anh) {
      const n = nl.get(Number(a.nguyen_lieu_id));
      if (!n) continue;
      if (!theo.has(n.id)) theo.set(n.id, { n, lech: 0, daDung: 0, thieuDaDung: false, tien: 0, chuaGia: false, giaHienTai: false, vuot: 0 });
      const x = theo.get(n.id);
      const lech = Number(a.lech) || 0;
      x.lech += lech;
      if (a.da_dung == null) x.thieuDaDung = true; else x.daDung += Number(a.da_dung);
      if (a.vuot === true) x.vuot++;
      if (Math.abs(lech) <= tinh.SAI_SO) continue;
      const gia = 'gia' in a ? a.gia : n.gia_nhap;   // chốt cũ chưa ghi giá → giá nhập hiện tại (chủ quán 30.11), có cờ
      if (!('gia' in a)) x.giaHienTai = true;
      if (gia == null) x.chuaGia = true; else x.tien += -lech * Number(gia);
    }
  }
  const dong = [...theo.values()].map((x) => {
    const he = Number(x.n.he_so_doi) || 1;
    return { nguyen_lieu_id: Number(x.n.id), ten: x.n.ten, don_vi: x.n.don_vi_hien || x.n.don_vi_luu, da_dung: x.thieuDaDung ? null : gon(x.daDung / he),
      hao_hut: gon(-x.lech / he), phan_tram: x.thieuDaDung || x.daDung <= tinh.SAI_SO ? null : (-x.lech / x.daDung) * 100,
      tien: x.chuaGia ? null : Math.round(x.tien), chua_co_gia: x.chuaGia, gia_hien_tai: x.giaHienTai, so_lan_vuot: x.vuot };
  }).sort((a, b) => a.ten.localeCompare(b.ten, 'vi'));
  return { tu, den, nguyen_lieu: dong, tong_tien: dong.reduce((t, d) => t + (d.tien ?? 0), 0), so_chua_gia: dong.filter((d) => d.chua_co_gia).length };
}

module.exports = { KHOA_MAC_DINH, bangPhanTram, mocTruoc, choKiemKe, danhGia, lyDoVuot, chuTrongMuc, docCaiDat, luuPhanTram, khoangNgay, docBang };
