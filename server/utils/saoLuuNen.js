/**
 * SAOLUU-NHE-1 — sao lưu gọn: đọc bảng theo MỐC và ghi dần ra tệp chữ nén `.jsonl.gz` trên đĩa tạm (không dựng cả kho trong bộ nhớ của máy chủ quầy).
 * Dạng tệp (mỗi dòng một JSON): dòng đầu { dinh_dang, ban, loai: 'toan_bo' | 'anh', …meta } · mỗi trang một dòng { trang, bang, cot } rồi từng dòng dữ liệu
 * là mảng giá trị theo `cot` · dòng cuối { het: true, dong } — thiếu / lệch dòng cuối = tệp cụt, không nhận.
 * docTep trả đúng khuôn sổ Excel (SheetNames + Sheets) nên xem trước / khôi phục (khoiPhuc.js, backup.js) dùng CHUNG một đường cho cả hai dạng tệp.
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const zlib = require('zlib');
const crypto = require('crypto');
const { once } = require('events');
const { pipeline } = require('stream/promises');

const DINH_DANG = 'tqd-sao-luu';
const BAN = 1;
const DOC = { DAU: 5, TOI_DA: 200, NHE: 128 * 1024, NANG: 512 * 1024 };   // số dòng một lần đọc: bắt đầu ít, trang nhẹ thì gấp đôi, trang nặng (ảnh base64) thì giảm nửa
const GIAI_NEN_TOI_DA = 300 * 1024 * 1024;   // tệp giả nén quá sâu không được làm sập máy
// Máy chủ chết giữa lúc gửi thì tệp tạm (có dữ liệu khách) còn trên đĩa → lần khởi động sau dọn tệp của tiến trình không còn chạy. Dọn hỏng không được chặn quầy mở.
const TIEN_TO_TAM = 'tqd_sao_luu_';
const conSong = (pid) => { if (pid === process.pid) return false; try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } };
try {
  for (const f of fs.readdirSync(os.tmpdir())) if (f.startsWith(TIEN_TO_TAM) && !conSong(parseInt(f.slice(TIEN_TO_TAM.length), 10) || 0)) fs.rmSync(path.join(os.tmpdir(), f), { force: true });
} catch (e) { console.warn('[sao-luu] chưa dọn được tệp tạm cũ:', e.message); }
const loiTep = (error) => Object.assign(new Error(error), { status: 400, code: 'TEP_SAO_LUU_HONG' });

/** Mốc cuối (rowid) của mọi bảng ở MỘT câu: đơn bán chen giữa lúc đọc nằm ngoài mọi bảng, không thành dòng món thiếu đơn. → { <bảng>: số | null (trống) } */
async function mocCuoi(q, ds) {
  if (!ds.length) return {};
  return (await q(`SELECT ${ds.map((t) => `(SELECT MAX(rowid) FROM ${t.name}) AS "${t.name}"`).join(', ')}`))[0];
}

/** Đọc một bảng từng trang theo mốc rowid (không OFFSET). `moc` = mocCuoi: chỉ chặn trên ở bảng khoá `id` — bảng khoá chữ ghi bằng REPLACE đổi rowid, chặn là mất dòng. */
async function* docTheoMoc(q, t, moc = {}) {
  const tran = t.key === 'id' ? moc[t.name] : undefined;
  if (tran === null) return;
  // chỉ kéo các cột được xuất: cột bỏ có thể là ảnh nặng (biên lai hoàn tiền) — kéo về rồi mới bỏ vừa phí vừa làm trang nặng quá hạn đọc kho
  const cot = t.boCot ? (await q(`SELECT name FROM pragma_table_info('${t.name}')`)).map((c) => c.name).filter((c) => !t.boCot.includes(c)).map((c) => `"${c}"`).join(', ') : '*';
  let tu = null, n = DOC.DAU;
  for (;;) {
    const dk = [tu === null ? '' : 'rowid > ?', tran === undefined ? '' : 'rowid <= ?'].filter(Boolean).join(' AND ');
    const trang = await q(`SELECT rowid AS _moc, ${cot} FROM ${t.name}${dk ? ` WHERE ${dk}` : ''} ORDER BY rowid LIMIT ${n}`, [tu, tran].filter((x) => x !== null && x !== undefined));
    if (trang.length) tu = trang[trang.length - 1]._moc;
    const nang = JSON.stringify(trang).length, het = trang.length < n;
    for (const d of trang) delete d._moc;
    if (trang.length) yield trang;
    if (het) return;
    if (nang < DOC.NHE) n = Math.min(DOC.TOI_DA, n * 2); else if (nang > DOC.NANG) n = Math.max(1, n >> 1);
  }
}

/** Ghi một tệp: `trang` = dãy { trang, bang, dong: dãy (async) các mảng dòng }. → { tep, co, sha256, dong }. Hỏng giữa chừng → xoá tệp, ném. Nơi gọi xoá tệp khi gửi xong. */
async function ghiTep(loai, meta, dsTrang) {
  const tep = path.join(os.tmpdir(), `${TIEN_TO_TAM}${process.pid}_${crypto.randomUUID()}.gz`);
  const nen = zlib.createGzip(), bam = crypto.createHash('sha256');
  let co = 0, dong = 0;
  const xong = pipeline(nen, async function* (vao) { for await (const b of vao) { bam.update(b); co += b.length; yield b; } }, fs.createWriteStream(tep, { mode: 0o600, flags: 'wx' }));
  xong.catch(() => {});   // lỗi đĩa đọc lại ở `await xong` dưới
  const viet = async (chu) => { if (!nen.write(chu + '\n')) await Promise.race([once(nen, 'drain'), xong]); };
  try {
    await viet(JSON.stringify({ dinh_dang: DINH_DANG, ban: BAN, loai, ...meta }));
    for (const t of dsTrang) {
      let cot = null;
      for await (const ds of t.dong) {
        if (!cot) { cot = Object.keys(ds[0]); await viet(JSON.stringify({ trang: t.trang, bang: t.bang, cot })); }
        await viet(ds.map((d) => JSON.stringify(cot.map((c) => {
          if (d[c] !== null && typeof d[c] === 'object') throw new Error(`Cột nhị phân ${t.bang}.${c} chưa có cách sao lưu`);   // JSON hoá thành {} là mất dữ liệu im lặng
          return d[c] ?? null;
        }))).join('\n'));
        dong += ds.length;
      }
      if (!cot) await viet(JSON.stringify({ trang: t.trang, bang: t.bang, cot: [] }));
    }
    await viet(JSON.stringify({ het: true, dong }));
    nen.end();
    await xong;
    return { tep, co, sha256: bam.digest('hex'), dong };
  } catch (e) {
    nen.destroy(e);
    await xong.catch(() => {});
    await fs.promises.rm(tep, { force: true });
    throw e;
  }
}

const laTepNen = (buf) => buf.length > 2 && buf[0] === 0x1f && buf[1] === 0x8b;

/** Tệp nén → { loai, SheetNames, Sheets: { <trang>: { bang, dongSan } } } — dongSan là các dòng đã đọc, mang __rowNum__ như SheetJS (báo "dòng N hỏng"). */
function docTep(buf) {
  let b;
  try { b = zlib.gunzipSync(buf, { maxOutputLength: GIAI_NEN_TOI_DA }); } catch { throw loiTep('Tệp sao lưu hỏng hoặc tải chưa hết — tải lại tệp rồi thử lại'); }
  const wb = { loai: null, SheetNames: [], Sheets: Object.create(null) };
  let trang = null, cot = [], dem = 0, het = null, dau = null;
  try {
    for (let tu = 0; tu < b.length;) {
      let den = b.indexOf(10, tu); if (den < 0) den = b.length;
      const d = JSON.parse(b.toString('utf8', tu, den)); tu = den + 1;
      if (het) throw new Error('còn dòng sau dòng cuối');
      if (!dau) { dau = d; if (d?.dinh_dang !== DINH_DANG) break; continue; }
      if (Array.isArray(d)) {
        if (!trang || d.length !== cot.length) throw new Error('dòng lệch cột');
        const o = {}; for (let i = 0; i < cot.length; i++) o[cot[i]] = d[i];
        Object.defineProperty(o, '__rowNum__', { value: trang.length + 1, enumerable: false });
        trang.push(o); dem++;
      } else if (d.het) het = d;
      else {
        if (wb.Sheets[d.trang]) throw new Error('trùng trang');
        cot = d.cot; trang = []; wb.SheetNames.push(d.trang); wb.Sheets[d.trang] = { bang: d.bang, dongSan: trang };
      }
    }
  } catch { throw loiTep('Tệp sao lưu hỏng hoặc tải chưa hết — tải lại tệp rồi thử lại'); }
  if (dau?.dinh_dang !== DINH_DANG || dau.ban !== BAN || !['toan_bo', 'anh'].includes(dau.loai)) throw loiTep('Không phải tệp sao lưu của POS Tứ Quý Đường (hoặc tệp của bản mới hơn)');
  if (!het || het.dong !== dem) throw loiTep('Tệp sao lưu hỏng hoặc tải chưa hết — tải lại tệp rồi thử lại');
  const { dinh_dang, ban, loai, ...meta } = dau;
  wb.loai = loai;
  wb.SheetNames.push('_Metadata');
  wb.Sheets._Metadata = { dongSan: [meta] };
  return wb;
}

// ─── Ảnh, tiếng báo: gửi dần tấm mới ───
// Bảng ảnh không vào tệp toàn bộ. Thứ tự là một phần của mốc `sau` script Drive đang nhớ → bảng mới CHỈ thêm ở cuối. kho_anh_viec không có ở đây: ảnh việc
// tự dọn sau 30 ngày, mất không ảnh hưởng tiền (GIAO-VIEC-1).
const BANG_ANH = [
  { name: 'pos_anh_mon', label: 'Ảnh món', khoa: 'product_id', luc: 'sua_luc', co: 'co' },
  { name: 'kho_anh_phieu', label: 'Ảnh hoá đơn nhập', khoa: 'id', nhanDang: ['phieu_id', 'du_lieu'], luc: 'tao_luc', co: 'co' },
  { name: 'pos_am_thanh', label: 'Tiếng báo', khoa: 'id', nhanDang: ['ten', 'du_lieu'], luc: 'tao_luc', co: 'kich_thuoc' },
  { name: 'pos_anh_the', label: 'Ảnh thẻ, gói, nhóm', khoa: 'loai, ma', luc: 'sua_luc', co: 'co' },
  { name: 'pos_anh_the_them', label: 'Ảnh thẻ (thêm)', khoa: 'loai, ma', luc: 'sua_luc', co: 'co' },
];
const GOI_ANH = { SO: 60, BYTE: 8 * 1024 * 1024 };   // một lần gửi: tối đa 60 tấm hoặc ~8 MB (tấm đầu luôn đi)

/** Mốc `sau` = "<giờ>~<thứ tự bảng>~<rowid>"; rỗng = từ đầu; sai dạng → null. */
function docMoc(s) {
  if (s === undefined || s === '') return ['', -1, 0];
  const m = /^(\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d)~(\d{1,2})~(\d{1,15})$/.exec(String(s));
  return m ? [m[1], Number(m[2]), Number(m[3])] : null;
}

/** Các tấm sau `moc` và trước `truoc` (giờ đã qua hẳn — tấm ghi cùng giây với mốc không bị lỡ), cũ trước. → { chon: [{ b, r, luc }], con } */
async function anhSau(q, moc, truoc) {
  const co = new Set((await q("SELECT name FROM sqlite_master WHERE type = 'table'")).map((r) => r.name));
  const nhanh = BANG_ANH.map((t, b) => (co.has(t.name) ? `SELECT ${b} AS b, rowid AS r, ${t.luc} AS luc, ${t.co} AS co FROM ${t.name}` : '')).filter(Boolean);
  if (!nhanh.length) return { chon: [], con: false };
  const ds = await q(`SELECT * FROM (${nhanh.join(' UNION ALL ')}) WHERE luc < ? AND (luc, b, r) > (?, ?, ?) ORDER BY luc, b, r LIMIT ${GOI_ANH.SO + 1}`, [truoc, ...moc]);
  let n = 0, byte = 0;
  while (n < Math.min(ds.length, GOI_ANH.SO) && (n === 0 || byte + Number(ds[n].co) <= GOI_ANH.BYTE)) byte += Number(ds[n++].co);
  return { chon: ds.slice(0, n), con: ds.length > n };
}

/** Tệp nén của các tấm đã chọn; tấm bị xoá xen giữa thì bỏ qua. */
function ghiTepAnh(q, meta, chon) {
  const cua = (b) => (async function* () { for (const x of chon) if (x.b === b) { const d = await q(`SELECT * FROM ${BANG_ANH[b].name} WHERE rowid = ?`, [x.r]); if (d.length) yield d; } }());
  return ghiTep('anh', meta, [...new Set(chon.map((x) => x.b))].sort((a, b) => a - b).map((b) => ({ trang: BANG_ANH[b].label, bang: BANG_ANH[b].name, dong: cua(b) })));
}

/**
 * Chép tệp ảnh vào kho: thêm tấm còn thiếu; tấm đã có thì chỉ thay khi tấm trong tệp MỚI HƠN (chép các tệp đêm theo thứ tự nào cũng ra bộ ảnh cuối).
 * Bảng có `nhanDang` (số id tự tăng, dòng không bao giờ sửa): máy dựng lại đánh số từ 1 nên cùng id có thể là tấm KHÁC → so bằng nội dung, id đã có chủ thì cấp id mới.
 * Mỗi tấm một lệnh ghi riêng — không giữ khoá ghi suốt cả tệp trong lúc quầy đang bán; hỏng giữa chừng thì chép lại từ đầu, không sai gì.
 * → [{ sheet, table, label, tep, them }]
 */
async function chepAnh({ query, run }, wb) {
  const ra = [];
  for (const sheet of wb.SheetNames) {
    const bang = BANG_ANH.find((t) => t.name === wb.Sheets[sheet].bang), dong = wb.Sheets[sheet].dongSan;
    if (!bang || !dong.length) continue;
    const cotBang = new Set((await query(`SELECT name FROM pragma_table_info('${bang.name}')`)).map((c) => c.name)), cot = Object.keys(dong[0]).filter((c) => cotBang.has(c));
    if (![bang.luc, ...bang.khoa.split(', ')].every((c) => cot.includes(c)) || (bang.nhanDang || []).some((c) => !cot.includes(c))) throw loiTep(`Tệp ảnh thiếu cột ở trang "${sheet}"`);
    const chen = (cs) => `INSERT INTO ${bang.name} (${cs.map((c) => `"${c}"`).join(', ')}) VALUES (${cs.map(() => '?').join(', ')})`;
    const cau = `${chen(cot)}
      ON CONFLICT (${bang.khoa}) DO UPDATE SET ${cot.map((c) => `"${c}" = excluded."${c}"`).join(', ')} WHERE excluded.${bang.luc} > ${bang.name}.${bang.luc}`;
    let them = 0;
    for (const d of dong) {
      let cs = cot, sql = cau;
      if (bang.nhanDang) {
        const [r] = await query(`SELECT (SELECT COUNT(*) FROM ${bang.name} WHERE ${bang.nhanDang.map((c) => `"${c}" = ?`).join(' AND ')}) AS co, (SELECT COUNT(*) FROM ${bang.name} WHERE id = ?) AS trung_id`,
          [...bang.nhanDang.map((c) => d[c]), d.id]);
        if (Number(r.co)) continue;
        if (Number(r.trung_id)) cs = cot.filter((c) => c !== 'id');
        sql = chen(cs);
      }
      them += (await run(sql, cs.map((c) => d[c]))).changes;
    }
    ra.push({ sheet, table: bang.name, label: bang.label, tep: dong.length, them });
  }
  return ra;
}

module.exports = { mocCuoi, docTheoMoc, ghiTep, laTepNen, docTep, BANG_ANH, GOI_ANH, docMoc, anhSau, ghiTepAnh, chepAnh };
