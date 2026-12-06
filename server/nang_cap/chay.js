/**
 * KHO-1 — bộ chạy NÂNG CẤP DỮ LIỆU đánh số (LUAT_XAY_APP §3). Bước = file `NNN_<ten>.js` cùng thư mục, xuất `chay(tx, { themCot })`.
 *
 * An toàn (chủ quán 28.10): mỗi bước MỘT giao dịch; câu ĐẦU của giao dịch là INSERT pos_nang_cap (khoá chính = số bước) → hai máy chủ
 * khởi động cùng lúc thì máy sau đụng khoá, huỷ cả giao dịch, bỏ qua bước — không chạy đôi, không nửa chừng. BUOC-KHOA-1: khoá là SỐ nên
 * hai tệp cùng số thì tệp sau bị bỏ qua im lặng → TRƯỚC mọi câu ghi, kiemSoBuoc (bộ kiểm cũng gọi) chặn tệp trùng số / sai mẫu; số đã ghi
 * với TÊN KHÁC tệp hiện tại → hỏng "đánh số lại" thay vì bỏ qua (cùng tên mới bỏ qua). Bước hỏng → rollback,
 * DỪNG (không chạy bước sau), trả { hong: '<NNN_ten>: <lỗi>' }; database.js giữ lại để đường kho trả 503 — quầy vẫn mở.
 * Bước chỉ THÊM (bảng / cột / chỉ mục) và viết lặp lại được; thêm cột vào bảng có sẵn PHẢI qua themCot (tự chép bảng sao lưu trước).
 * Bước đổi DỮ LIỆU (từ 004) chép bảng sang _sao_luu_<NNN>_<bang> trước khi UPDATE, cùng khuôn themCot; không DELETE / DROP.
 * Nhận hàm giao dịch từ database.js (không require nó — tránh vòng nạp; bài thử chạy được trên thư mục bước giả).
 * HOÃN (KHACH-APP-1, chủ quán 07.11): bước cần dữ liệu ngoài (SX) xuất thêm `truoc()` — gọi NGOÀI giao dịch (giao dịch Turso không được
 * mở trong lúc chờ mạng) và chỉ khi bước chưa chạy; bước TỰ trả `{ hoan: '<lý do>' }` → không ghi gì, không pos_nang_cap, KHÔNG hỏng
 * (kho không 503), sang bước sau, lần khởi động sau chạy lại; trả `{ du_lieu }` → `chay(tx, ctx, du_lieu)`. Bước dùng truoc phải độc lập
 * với bước sau nó. truoc / chay NÉM lỗi → hỏng như cũ (rollback, dừng, hong).
 */
const fs = require('fs');
const path = require('path');
const { getNow } = require('../utils/helpers');
const { laTrungKhoa } = require('../kho/tinh');

const MAU_BUOC = /^(\d{3})_[a-z0-9_]+\.js$/;

/** Thêm cột nếu chưa có. Bảng đang có dòng → chép sang _sao_luu_<NNN>_<bang> TRƯỚC khi ALTER (một lần). */
async function themCot(tx, so, bang, dinhNghia) {
  const cot = dinhNghia.trim().split(/\s+/)[0];
  if ((await tx.query(`PRAGMA table_info(${bang})`)).some((c) => c.name === cot)) return;
  const dong = await tx.queryOne(`SELECT COUNT(*) AS n FROM ${bang}`);
  if (Number(dong.n) > 0) await tx.run(`CREATE TABLE IF NOT EXISTS _sao_luu_${so}_${bang} AS SELECT * FROM ${bang}`);
  await tx.run(`ALTER TABLE ${bang} ADD COLUMN ${dinhNghia}`);
}

/** BUOC-KHOA-1: tên tệp của thư mục bước → câu lỗi ([] = ổn). Tệp .js (trừ chay.js) sai MAU_BUOC không bao giờ chạy; hai tệp cùng 3 số đầu
 *  thì chỉ một chạy. Bộ kiểm (kiem_tra_truoc_khi_giao.js) và chayNangCap cùng gọi hàm này. */
function kiemSoBuoc(danhSachTep) {
  const loi = [];
  const theoSo = new Map();
  for (const tep of [...danhSachTep].sort()) {
    if (!/\.js$/i.test(tep) || tep === 'chay.js') continue;
    if (!MAU_BUOC.test(tep)) { loi.push(`tên sai mẫu NNN_ten.js: ${tep}`); continue; }
    theoSo.set(tep.slice(0, 3), [...(theoSo.get(tep.slice(0, 3)) || []), tep]);
  }
  for (const [so, tep] of theoSo) if (tep.length > 1) loi.push(`trùng số ${so}: ${tep.join(', ')}`);
  return loi;
}

async function chayNangCap({ beginTransaction, query }, thuMuc = __dirname) {
  const dsTep = fs.readdirSync(thuMuc);
  const loiTen = kiemSoBuoc(dsTep);
  if (loiTen.length) return { hong: loiTen.join(' · ') };
  await query('CREATE TABLE IF NOT EXISTS pos_nang_cap (so INTEGER PRIMARY KEY, ten TEXT NOT NULL, luc TEXT NOT NULL)');
  // Tên đã ghi của mọi số — đọc MỘT lần; số chưa có trong bản đọc (máy kia vừa ghi) thì đọc lại đúng số đó.
  const daGhi = new Map((await query('SELECT so, ten FROM pos_nang_cap')).map((d) => [Number(d.so), d.ten]));
  /** Số đã có dòng: cùng tên → 'bo_qua'; tên khác → câu lỗi (A4); chưa có → null. */
  const soDaChay = async (so, ten) => {
    const cu = daGhi.has(Number(so)) ? daGhi.get(Number(so)) : (await query('SELECT ten FROM pos_nang_cap WHERE so = ?', [Number(so)]))[0]?.ten;
    if (cu === undefined) return null;
    return cu === ten ? 'bo_qua' : `bước ${so} đã chạy là ${cu}, tệp hiện là ${ten} — đánh số lại`;
  };
  for (const tep of dsTep.filter((f) => MAU_BUOC.test(f)).sort()) {
    const ten = tep.slice(0, -3);
    const so = tep.slice(0, 3);
    const buoc = require(path.join(thuMuc, tep));
    // DON-DEP-1 A3: bước đã ghi lúc đọc đầu → quyết ngay từ `daGhi` (cùng tên bỏ qua, tên khác hỏng), KHÔNG mở giao dịch chỉ để bị khoá chính từ chối
    // (mỗi lần khởi động: MỖI bước đã ghi tốn một INSERT + một ROLLBACK). Bước chưa có trong `daGhi` đi tiếp như cũ — máy kia vừa ghi thì INSERT vẫn đụng khoá bên dưới.
    if (daGhi.has(Number(so))) {
      const da = await soDaChay(so, ten);
      if (da !== 'bo_qua') return { hong: da };
      continue;
    }
    let duLieu;
    if (buoc.truoc) {
      const da = await soDaChay(so, ten);
      if (da && da !== 'bo_qua') return { hong: da };
      if (da) continue;
      try { duLieu = await buoc.truoc(); } catch (e) { return { hong: `${ten}: ${e.message}` }; }
      if (duLieu && duLieu.hoan) { console.warn(`⏸ NÂNG CẤP ${ten} HOÃN — ${duLieu.hoan} (lần khởi động sau chạy lại)`); continue; }
      duLieu = duLieu && duLieu.du_lieu;
    }
    const tx = await beginTransaction();
    try {
      try {
        await tx.run('INSERT INTO pos_nang_cap (so, ten, luc) VALUES (?, ?, ?)', [Number(so), ten, getNow()]);
      } catch (e) {
        if (!laTrungKhoa(e)) throw e;
        await tx.rollback();
        const da = await soDaChay(so, ten);
        if (da && da !== 'bo_qua') return { hong: da };
        continue;   // bước đã chạy cùng tên (hoặc máy khác vừa chạy) — bỏ qua
      }
      await buoc.chay(tx, { themCot: (bang, dinhNghia) => themCot(tx, so, bang, dinhNghia) }, duLieu);
      await tx.commit();
    } catch (e) {
      await tx.rollback();
      return { hong: `${ten}: ${e.message}` };
    }
  }
  return { hong: null };
}

module.exports = { chayNangCap, kiemSoBuoc };
