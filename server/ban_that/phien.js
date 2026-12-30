/**
 * BAN-THAT-1 — phiên test: bật = chép kho thật ra một tệp SQLite trên đĩa tạm; tắt = bỏ tệp. Kho thật chỉ nhận một dòng ở pos_phien_test.
 * Trạng thái giữ trong bộ nhớ (Render chạy một tiến trình), sổ ở kho thật để máy chủ khởi động lại thì phiên còn mở — bản sao dựng lại từ đầu.
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const { query, run, moKhoTep } = require('../database');
const { getNow } = require('../utils/helpers');
const { docTheoMoc } = require('../utils/saoLuuNen');
const { voiThat } = require('./nguCanh');

const TIEN_TO = 'tqd_kho_test_';
const CHU_THU = 'ĐƠN THỬ';
const HEN_TOI_DA_GIO = 24 * 7;
const LO_CHEN = 50;                 // dòng một lượt ghi vào bản sao
// Bảng không chép nội dung: máy nhận tin của khách / nhân viên (không có thì không gửi nhầm cho ai được), sổ phiên test
const KHONG_CHEP = new Set(['tb_thiet_bi', 'nv_tb_may', 'pos_phien_test']);
const boQuaBang = (t) => /^(sqlite_|_sao_luu_|libsql_|_litestream)/.test(t);

let dangTat = null;   // lượt tắt đang chạy
let dangBat = false;  // một lượt bật một lúc
let dang = null;   // { id, bat_luc, bat_boi, hen_tat, trang_thai: 'dung' | 'san_sang', kho: { db, duong } }

function xoaTep(duong) { for (const d of ['', '-journal', '-wal', '-shm']) { try { fs.rmSync(duong + d, { force: true }); } catch (e) { console.warn('[test] chưa xoá được tệp tạm:', e.code); } } }
const q = (db) => async (sql, args = []) => (await db.execute({ sql, args })).rows.map((r) => ({ ...r }));

/** Chép cấu trúc + dòng của mọi bảng từ kho thật sang `db` (kho tệp mới tinh). */
async function chepKho(db) {
  const moi = q(db);
  for (const p of ['PRAGMA foreign_keys = OFF', 'PRAGMA synchronous = OFF']) await moi(p);
  const muc = await query("SELECT type, name, tbl_name, sql FROM sqlite_master WHERE sql IS NOT NULL ORDER BY CASE type WHEN 'table' THEN 0 WHEN 'index' THEN 1 ELSE 2 END, rowid");
  const bang = muc.filter((m) => m.type === 'table' && !boQuaBang(m.name));
  for (const b of bang) await moi(b.sql);
  for (const b of bang) {
    if (KHONG_CHEP.has(b.name)) continue;
    for await (const trang of docTheoMoc(query, { name: `"${b.name}"`, key: '' })) {
      const cot = Object.keys(trang[0]);
      const cau = `INSERT INTO "${b.name}" (${cot.map((c) => `"${c}"`).join(', ')}) VALUES (${cot.map(() => '?').join(', ')})`;
      for (let i = 0; i < trang.length; i += LO_CHEN) await db.batch(trang.slice(i, i + LO_CHEN).map((d) => ({ sql: cau, args: cot.map((c) => d[c]) })), 'write');
    }
  }
  // Số tự tăng tiếp nối đúng kho thật (dòng cuối đã xoá thì số vẫn không dùng lại)
  for (const s of await query('SELECT name, seq FROM sqlite_sequence')) {
    if (bang.some((b) => b.name === s.name) && !(await db.execute({ sql: 'UPDATE sqlite_sequence SET seq = ? WHERE name = ?', args: [s.seq, s.name] })).rowsAffected) {
      await moi('INSERT INTO sqlite_sequence (name, seq) VALUES (?, ?)', [s.name, s.seq]);
    }
  }
  for (const m of muc) if (m.type !== 'table' && !boQuaBang(m.tbl_name)) await moi(m.sql);
}

/** Sửa RIÊNG bản sao: việc đang dở của đơn thật không chạy lại trong bản sao; tờ in mang chữ ĐƠN THỬ. */
async function donBanSao(db) {
  const moi = q(db);
  await moi("UPDATE pos_lenh_in SET trang_thai = 'bo' WHERE trang_thai IN ('cho', 'dang_in')");
  await moi('UPDATE pos_tram_in SET tam_dung_app = 1');
  await moi("UPDATE pos_phien_thanh_toan SET trang_thai = 'huy' WHERE trang_thai = 'cho'");
  const cu = Object.fromEntries((await moi("SELECT key, value FROM pos_settings WHERE key IN ('store_name', 'invoice_chu_ten_quan', 'invoice_chu_tem_dau')")).map((r) => [r.key, r.value]));
  const ten = String(cu.invoice_chu_ten_quan || cu.store_name || '').trim();
  const dat = { store_name: `${CHU_THU} · ${String(cu.store_name || '').trim()}`, invoice_chu_ten_quan: `${CHU_THU} · ${ten}`, invoice_chu_tem_dau: [CHU_THU, String(cu.invoice_chu_tem_dau || '').trim()].filter(Boolean).join(' · ') };
  for (const [k, v] of Object.entries(dat)) await moi('INSERT INTO pos_settings (key, value, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value', [k, v, getNow()]);
  await moi('PRAGMA foreign_keys = ON');
}

async function dungBanSao(p) {
  const duong = path.join(os.tmpdir(), `${TIEN_TO}${process.pid}_${p.id}_${Date.now()}.db`);
  fs.writeFileSync(duong, '', { mode: 0o600 });   // bản sao chứa cả kho khách: chỉ tiến trình này đọc được (như tệp sao lưu)
  const kho = moKhoTep(duong);
  try {
    await chepKho(kho.db);
    await donBanSao(kho.db);
  } catch (e) {
    boKho(kho);
    throw e;
  }
  if (dang !== p) { boKho(kho); return; }   // đã tắt trong lúc đang chép
  p.kho = kho;
  p.trang_thai = 'san_sang';
}
function boKho(kho) { try { kho.db.close(); } catch { /* đã đóng */ } xoaTep(kho.duong); }

/** Mở một phiên đã có dòng trong sổ và dựng bản sao ở nền; hỏng thì tự tắt phiên, quầy về kho thật. */
function moPhien(dong) {
  const p = { id: Number(dong.id), bat_luc: dong.bat_luc, bat_boi: dong.bat_boi, hen_tat: dong.hen_tat || null, trang_thai: 'dung', kho: null };
  dang = p;
  p.xong = voiThat(() => dungBanSao(p)).catch(async (e) => {
    console.error('[test] không dựng được bản sao:', e.message);
    if (dang === p) { dang = null; dongSoToiKhiDuoc(p.id, 'không dựng được bản sao'); }   // quầy về kho thật NGAY; sổ đóng sau, không thì lần khởi động tới phiên sống lại
  });
  return p;
}

/** id = null: mọi dòng còn mở. */
const dongSo = (nguoi, lyDo, id = null) => voiThat(() => run('UPDATE pos_phien_test SET tat_luc = ?, tat_boi = ?, ly_do = ? WHERE tat_luc IS NULL AND (? IS NULL OR id = ?)', [getNow(), nguoi, lyDo, id, id]));
const NHIP_DONG_SO_MS = 5000;
function dongSoToiKhiDuoc(id, lyDo) {
  dongSo('hệ thống', lyDo, id).catch((e) => {
    console.error('[test] chưa đóng được sổ, thử lại:', e.message);
    setTimeout(dongSoToiKhiDuoc, NHIP_DONG_SO_MS, id, lyDo).unref();
  });
}

/** Phiên đang mở, hoặc null. Đã qua giờ hẹn = null ngay; đóng sổ hỏng (kho rớt) thì lần hỏi sau đóng lại. */
function phienNay() {
  if (!dang?.hen_tat || dang.hen_tat > getNow()) return dang;
  if (!dangTat) tat('hẹn giờ', 'tới giờ hẹn').catch((e) => console.error('[test] tắt theo giờ:', e.message));
  return null;
}

const loi = (status, code, error) => ({ loi: { status, code, error } });

/** Số mã QR quầy (đơn thật) đang chờ khách quét — tiền về trong lúc trang ở bản test thì quầy không thấy. */
const soQrCho = async () => Number((await voiThat(() => query(`SELECT COUNT(*) AS n FROM pos_phien_thanh_toan p WHERE p.trang_thai = 'cho' AND p.cach = 'payos' AND p.het_han > ?
  AND NOT EXISTS (SELECT 1 FROM pos_don_app d WHERE d.phien_id = p.id)`, [getNow()])))[0].n);

/** henTat: 'YYYY-MM-DDTHH:mm' giờ Việt Nam, hoặc rỗng = không hẹn. */
async function bat(nguoi, henTat) {
  if (dangBat) return loi(409, 'DANG_TEST_ROI', 'Quầy đang bật test rồi');
  dangBat = true;
  try { return await batThat(nguoi, henTat); } finally { dangBat = false; }
}
async function batThat(nguoi, henTat) {
  if (phienNay()) return loi(409, 'DANG_TEST_ROI', 'Quầy đang test rồi');
  const now = getNow();
  let hen = null;
  if (henTat) {
    const m = /^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2})(:\d{2})?$/.exec(String(henTat));
    const ms = m && Date.parse(m[1] + ':00Z');
    if (!ms) return loi(400, 'GIO_HEN_SAI', 'Giờ tự tắt không hợp lệ');
    hen = m[1] + ':00';
    if (hen <= now) return loi(400, 'GIO_HEN_SAI', 'Giờ tự tắt phải sau bây giờ');
    if (ms - Date.parse(now + 'Z') > HEN_TOI_DA_GIO * 3600000) return loi(400, 'GIO_HEN_SAI', `Hẹn tối đa ${HEN_TOI_DA_GIO / 24} ngày`);
  }
  if (await soQrCho()) {
    return loi(409, 'DANG_CHO_QR', 'Quầy đang chờ khách quét mã QR. Thu xong hoặc huỷ bill đó rồi bật test');   // tiền về giữa lúc test thì quầy không thấy
  }
  await tat('hệ thống', 'sổ còn sót');   // bộ nhớ trống mà sổ còn dòng mở (lần trước đóng hỏng)
  let id;
  try { id = (await voiThat(() => run('INSERT INTO pos_phien_test (bat_luc, bat_boi, hen_tat) VALUES (?, ?, ?)', [now, nguoi, hen]))).lastInsertRowid; }
  catch (e) { if (/UNIQUE/i.test(e.message)) return loi(409, 'DANG_TEST_ROI', 'Quầy đang test rồi'); throw e; }
  return { phien: moPhien({ id, bat_luc: now, bat_boi: nguoi, hen_tat: hen }) };
}

/** Tắt: đóng sổ XONG mới bỏ bản sao — đóng hỏng (kho rớt) thì phiên còn nguyên và người bấm thấy lỗi, bấm lại được. Bấm hai lần không sao. */
function tat(nguoi, lyDo = null) {
  if (dangTat) return dangTat;
  const p = dang;
  dangTat = (async () => {
    await dongSo(nguoi, lyDo);
    if (dang === p) dang = null;
    if (p?.kho) boKho(p.kho);
    return { da_tat: !!p };
  })().finally(() => { dangTat = null; });
  return dangTat;
}

/** Gọi sau khi kho thật sẵn sàng (chưa phiên nào chạy): dọn tệp tạm cũ, mở lại phiên còn dở. */
async function khoiDong() {
  try {
    for (const f of fs.readdirSync(os.tmpdir())) if (f.startsWith(TIEN_TO)) xoaTep(path.join(os.tmpdir(), f));
    const cu = (await query('SELECT * FROM pos_phien_test WHERE tat_luc IS NULL'))[0];
    if (cu) moPhien(cu);
  } catch (e) { console.error('[test] không mở lại được phiên test:', e.message); }   // bước nâng cấp 136 hỏng, kho chập chờn…: quầy vẫn mở (như mọi bước nâng cấp)
  return phienNay();
}

module.exports = { phienNay, soQrCho, bat, tat, khoiDong, CHU_THU, TIEN_TO, KHONG_CHEP };
