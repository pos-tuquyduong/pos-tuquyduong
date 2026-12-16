#!/usr/bin/env node
/**
 * THỬ HUY-LIEN-1 (đợt A) — hộp Huỷ đơn: gõ lý do khi CHƯA chọn ô nào → tự chọn "Khác", nút Huỷ đơn sáng ngay.
 * BÀI NÀY PHẢI ĐỎ TRƯỚC KHI VÁ (K3). Chạy ở GỐC kho POS:
 *     node cong_cu/thu_HUYLIEN1.js [--may-chu <thư mục server>]
 * --may-chu: chạy trên bản sao (đột biến, viec/HUY-LIEN-1/dot_bien.py) — đọc <may-chu>/../client/src.
 * Dựng HopHuyDon.jsx THẬT bằng esbuild; React thay bằng bộ chạy hook tối giản (rút từ thu_HANCHO1.js khungManHinh — kho không có jsdom);
 * ordersApi giả: trả 5 lý do như máy chủ (thu_HUY1.js C0) và GHI LẠI thân lệnh huỷ. Không máy chủ, không kho.
 */
const fs = require('fs');
const path = require('path');

const GOC = path.join(__dirname, '..');
const iMC = process.argv.indexOf('--may-chu');
const SRC = path.join(iMC > 0 ? path.resolve(process.argv[iMC + 1], '..') : GOC, 'client', 'src');
const FILE = path.join(SRC, 'components', 'HopHuyDon.jsx');

let dat = 0, hong = 0;
const k = (ten, dung, them = '') => {
  if (dung) { dat++; console.log(`  ✓ ${ten}`); } else { hong++; console.log(`  ✗ ${ten}${them ? '  — ' + them : ''}`); }
};
const ngu = (ms) => new Promise((r) => setTimeout(r, ms));
const LY_DO = [['pha_nham', 'Pha nhầm món'], ['bam_nham', 'Bấm nhầm'], ['het_nguyen_lieu', 'Hết nguyên liệu'], ['khach_doi_y', 'Khách đổi ý'], ['khac', 'Khác']];
const SANG = '#fee2e2';   // nền ô lý do đang chọn (HopHuyDon.jsx — cùng màu bản mẫu khungHuyDon)

// ─── bộ chạy hook tối giản ───
const FRAG = Symbol.for('hl1.frag');
let hien = null, hen = () => {};
const khac = (a, b) => !a || !b || a.length !== b.length || a.some((x, i) => !Object.is(x, b[i]));
const slot = (dau) => { const i = hien.i++; if (!(i in hien.s)) hien.s[i] = dau(); return hien.s[i]; };
const tao = (type, props, key) => ({ type, props: props || {}, key });
const R = { Fragment: FRAG, jsx: tao, jsxs: tao,
  useState(dau) { const s = slot(() => ({ v: typeof dau === 'function' ? dau() : dau })); s.set = s.set || ((x) => { const v = typeof x === 'function' ? x(s.v) : x; if (!Object.is(v, s.v)) { s.v = v; hen(); } }); return [s.v, s.set]; },
  useEffect(fn, deps) { const s = slot(() => ({})); if (!s.da || khac(s.deps, deps)) { s.da = true; s.deps = deps; s.fn = fn; hien.fx.push(s); } } };
R.default = R;
globalThis.__HL1_REACT = R;
globalThis.__HL1_GUI = [];
const VO = {
  react: 'module.exports = globalThis.__HL1_REACT;',
  api: `module.exports = { ordersApi: { lyDoHuy: async () => ({ data: ${JSON.stringify(LY_DO.map(([ma, nhan]) => ({ ma, nhan })))} }),
    cancel: async (id, body) => { globalThis.__HL1_GUI.push({ id, body }); return { hoan: {} }; } } };`,
  thongBao: 'const b = () => {}; module.exports = { baoXong: b, baoLoi: b, baoLoiTu: b };',
};
const vo = { name: 'hl1', setup(b) {
  b.onResolve({ filter: /^react(\/jsx-runtime|\/jsx-dev-runtime)?$/ }, () => ({ path: 'react', namespace: 'hl1' }));
  b.onResolve({ filter: /utils\/api$/ }, () => ({ path: 'api', namespace: 'hl1' }));
  b.onResolve({ filter: /thongBaoKho(\.js)?$/ }, () => ({ path: 'thongBao', namespace: 'hl1' }));
  b.onLoad({ filter: /.*/, namespace: 'hl1' }, (a) => ({ loader: 'js', contents: VO[a.path] }));
} };

async function napHop() {
  const esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
  const kq = await esbuild.build({ entryPoints: [FILE], bundle: true, write: false, format: 'cjs', platform: 'node', jsx: 'automatic',
    keepNames: true, logLevel: 'silent', define: { 'import.meta.env': '{}' }, plugins: [vo] });
  const m = { exports: {} };
  new Function('module', 'exports', 'require', kq.outputFiles[0].text)(m, m.exports, require);
  return m.exports.default;
}

function dung(Hop, donThem = {}) {
  const ds = new Map();
  let cay = null, dangVe = false, lai = false;
  const Goc = function Goc() { return tao(Hop, { don: { id: 7, code: 'ORD-THU', ten_khach: 'Khách thử', co_tai_khoan: true, ...donThem }, dong: () => {}, xong: () => {} }); };
  const veNut = (el, duong, gap) => {
    if (el == null || typeof el === 'boolean') return [];
    if (Array.isArray(el)) return el.flatMap((c, i) => veNut(c, `${duong}.${c?.key ?? i}`, gap));
    if (typeof el !== 'object') return [String(el)];
    const { type, props: p } = el;
    if (type === FRAG) return veNut(p.children, duong + '~', gap);
    if (typeof type === 'function') {
      const kh = `${duong}/${type.name}`;
      if (!ds.has(kh)) ds.set(kh, { s: [], fx: [] });
      const x = ds.get(kh); gap.add(kh);
      const truoc = hien; hien = x; x.i = 0;
      let r; try { r = type(p); } finally { hien = truoc; }
      return [{ type, props: p, con: veNut(r, kh, gap) }];
    }
    return [{ type, props: p, con: veNut(p.children, `${duong}>${type}`, gap) }];
  };
  const ve = () => {
    dangVe = true;
    try {
      for (let n = 0; n < 60; n++) {
        lai = false;
        const gap = new Set();
        cay = veNut(tao(Goc, {}), '', gap)[0];
        for (const [kh, x] of ds) {
          const fx = x.fx; x.fx = [];
          if (!gap.has(kh)) { ds.delete(kh); continue; }
          for (const s of fx) { const d = s.fn(); s.don = typeof d === 'function' ? d : null; }
        }
        if (!lai) break;
      }
    } finally { dangVe = false; }
  };
  hen = () => { lai = true; if (!dangVe) queueMicrotask(() => { if (lai && !dangVe) ve(); }); };
  ve();
  const tat = (n, kq = []) => { if (n && typeof n === 'object') { kq.push(n); n.con.forEach((c) => tat(c, kq)); } return kq; };
  const chu = (n) => (typeof n === 'string' ? n : n ? n.con.map(chu).join('') : '');
  const nut = (ten) => tat(cay).find((n) => n.type === 'button' && chu(n).trim() === ten);
  const o = () => tat(cay).find((n) => n.type === 'input');
  return {
    nut, o,
    sang: () => LY_DO.filter(([, nhan]) => nut(nhan)?.props.style?.background === SANG).map(([ma]) => ma),
    go: async (v) => { o().props.onChange({ target: { value: v } }); await ngu(5); },
    bam: async (ten) => { nut(ten).props.onClick(); await ngu(5); },
    nutHuyTat: () => !!nut('Huỷ đơn')?.props.disabled,
  };
}

async function moi(Hop, donThem) {
  globalThis.__HL1_GUI.length = 0;
  const h = dung(Hop, donThem);
  for (let i = 0; i < 100 && !h.nut('Khác'); i++) await ngu(5);   // chờ danh sách lý do (useEffect → lyDoHuy)
  return h;
}
const gui = () => JSON.stringify(globalThis.__HL1_GUI.map((x) => x.body));

async function main() {
  const Hop = await napHop();

  console.log('\n[A1] Gõ vào ô lý do khi CHƯA chọn ô nào → tự chọn "Khác", nút Huỷ đơn sáng');
  {
    const h = await moi(Hop);
    const ph = h.o()?.props.placeholder;
    k('H1 chưa chọn lý do → chữ gợi ý "Ghi lý do (gõ vào đây hoặc chọn ô trên)"', ph === 'Ghi lý do (gõ vào đây hoặc chọn ô trên)', `"${ph}"`);
  }
  {
    const h = await moi(Hop);
    const truoc = h.nutHuyTat();
    await h.go('đang test');
    const sang = h.sang(), tat = h.nutHuyTat();
    await h.bam('Huỷ đơn');
    k('H2a mở hộp: nút Huỷ đơn mờ, chưa ô nào sáng', truoc, `nút tắt=${truoc}`);
    k('H2b gõ "đang test" (không bấm ô nào) → đúng ô "Khác" sáng', JSON.stringify(sang) === '["khac"]', JSON.stringify(sang));
    k('H2c … và nút Huỷ đơn sáng ngay', !tat, `nút tắt=${tat}`);
    k('H2d bấm Huỷ đơn → gửi { ly_do_ma: "khac", ghi_them: "đang test" }', gui() === '[{"ly_do_ma":"khac","ghi_them":"đang test"}]', gui());
  }
  {
    const h = await moi(Hop);
    await h.bam('Bấm nhầm');
    await h.go('khách gọi lại');
    const sang = h.sang(), tat = h.nutHuyTat();
    await h.bam('Huỷ đơn');
    k('H3a đã chọn "Bấm nhầm" rồi gõ → vẫn "Bấm nhầm", KHÔNG đổi sang "Khác"', JSON.stringify(sang) === '["bam_nham"]', JSON.stringify(sang));
    k('H3b … nút sáng; gửi { ly_do_ma: "bam_nham", ghi_them: "khách gọi lại" }', !tat && gui() === '[{"ly_do_ma":"bam_nham","ghi_them":"khách gọi lại"}]', `tắt=${tat} ${gui()}`);
  }
  {
    const h = await moi(Hop);
    await h.go('   ');
    const sang = h.sang(), tat = h.nutHuyTat();
    await h.bam('Huỷ đơn');   // gọi thẳng onClick (bỏ qua disabled) — khoá vế "gửi được"
    k('H4a chỉ gõ khoảng trắng → KHÔNG tự chọn ô nào', sang.length === 0, JSON.stringify(sang));
    k('H4b … nút Huỷ đơn mờ', tat, `tắt=${tat}`);
    k('H4c … bấm thẳng (bỏ qua disabled) → KHÔNG gửi', gui() === '[]', gui());
  }
  {
    const h = await moi(Hop);
    await h.go('a');
    await h.go('');
    const sang = h.sang(), tat = h.nutHuyTat();
    const ph = h.o()?.props.placeholder;
    await h.bam('Huỷ đơn');
    k('H5a gõ đúng 1 ký tự (ngưỡng ≥ 1) → tự chọn "Khác"; rồi xoá hết chữ → vẫn giữ "Khác"', JSON.stringify(sang) === '["khac"]', JSON.stringify(sang));
    k('H5b … nút Huỷ đơn mờ lại (Khác bắt buộc ghi) + gợi ý "Ghi rõ lý do (bắt buộc)"', tat && ph === 'Ghi rõ lý do (bắt buộc)', `tắt=${tat} "${ph}"`);
    k('H5c … bấm thẳng (bỏ qua disabled) → KHÔNG gửi', gui() === '[]', gui());
  }

  console.log('\n[A2] Một vị từ cho "nút sáng" và "gửi được"');
  {
    const s = fs.readFileSync(FILE, 'utf8');
    // KENH-1a: vị từ được thêm ĐÚNG một vế đơn sàn "đã chọn đồ đã pha chưa" — vẫn MỘT vị từ cho nút và hàm gửi (hành vi khoá ở H9)
    const m = s.match(/const (\w+) = !!ma && \(ma !== 'khac' \|\| !!ghiThem\.trim\(\)\)(?: && \(!laSan \|\| !!doDaPha\))?;/g) || [];
    const ten = (m[0] || '').match(/const (\w+)/)?.[1] || '';
    const nutDung = new RegExp(`disabled=\\{!${ten} \\|\\| dangGui\\}`).test(s), guiDung = new RegExp(`if \\(!${ten} \\|\\| dangGui\\) return;`).test(s);
    k('H6 đúng MỘT vị từ "đủ lý do"; nút Huỷ đơn (disabled) và hàm gửi cùng dùng nó', m.length === 1 && nutDung && guiDung,
      `vị từ ${m.length} · nút ${nutDung} · gửi ${guiDung}`);
  }

  console.log('\n[K5] Luồng cũ vẫn chạy');
  {
    const h = await moi(Hop);
    await h.bam('Khác');
    await h.go('máy pha hỏng');
    await h.bam('Huỷ đơn');
    k('H7a bấm "Khác" trước rồi gõ → gửi { ly_do_ma: "khac", ghi_them: "máy pha hỏng" }', gui() === '[{"ly_do_ma":"khac","ghi_them":"máy pha hỏng"}]', gui());
  }
  {
    const h = await moi(Hop);
    await h.bam('Pha nhầm món');
    const tat = h.nutHuyTat();
    await h.bam('Huỷ đơn');
    k('H7b chọn "Pha nhầm món", không gõ → nút sáng; gửi { ly_do_ma: "pha_nham", ghi_them: "" }', !tat && gui() === '[{"ly_do_ma":"pha_nham","ghi_them":""}]', `tắt=${tat} ${gui()}`);
  }
  {
    // soát lần 3: gõ TỪNG PHÍM như máy thật — chuỗi giữa chừng có dấu cách ở cuối ("đang "); ô phải giữ nguyên, không cắt trắng khi gõ
    const h = await moi(Hop);
    for (const phim of 'đang t') await h.go((h.o()?.props.value ?? '') + phim);   // như máy thật: chữ mới = chữ ô ĐANG hiện + một phím
    const o = h.o()?.props.value;
    await h.bam('Huỷ đơn');
    k('H8 gõ từng phím "đang t" (không bấm ô nào) → ô giữ "đang t" (dấu cách giữa không mất); gửi { ly_do_ma: "khac", ghi_them: "đang t" }',
      o === 'đang t' && gui() === '[{"ly_do_ma":"khac","ghi_them":"đang t"}]', `ô="${o}" ${gui()}`);
  }

  console.log('\n[KENH-1a] Đơn sàn: thêm "Sàn huỷ" + bắt buộc chọn đồ đã pha chưa; đơn quầy không thấy "Sàn huỷ"');
  const KENH = { kenh: { ten: 'GrabFood', tien_to: 'GF', ma_san: 'GF-1' } };
  {
    const h = await moi(Hop, KENH);
    const coNut = !!h.nut('Sàn huỷ');
    if (coNut) await h.bam('Sàn huỷ');
    const tat = h.nutHuyTat();
    const b = h.nut('Huỷ đơn'); if (b) { b.props.onClick(); await ngu(5); }
    k('H9a đơn sàn: có ô "Sàn huỷ"; chọn nó mà CHƯA chọn đồ đã pha → nút Huỷ đơn mờ; bấm thẳng → KHÔNG gửi', coNut && tat && gui() === '[]', `có=${coNut} tắt=${tat} ${gui()}`);
    const chua = h.nut('Chưa pha — nguyên liệu về kho');
    if (chua) await h.bam('Chưa pha — nguyên liệu về kho');
    const tat2 = h.nutHuyTat();
    if (h.nut('Huỷ đơn')) await h.bam('Huỷ đơn');
    k('H9b … chọn "Chưa pha" → nút sáng; gửi { ly_do_ma: "san_huy", ghi_them: "", do_da_pha: "chua_pha" }', !!chua && !tat2
      && gui() === '[{"ly_do_ma":"san_huy","ghi_them":"","do_da_pha":"chua_pha"}]', `tắt=${tat2} ${gui()}`);
  }
  {
    const h = await moi(Hop);
    k('H9c đơn QUẦY: KHÔNG có ô "Sàn huỷ", không hỏi đồ đã pha chưa (y cũ)', !h.nut('Sàn huỷ') && !h.nut('Chưa pha — nguyên liệu về kho'));
  }

  console.log(`\nHUY-LIEN-1: ${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
}

main().catch((e) => { console.log(`✗ BÀI SẬP: ${e.stack}`); process.exit(2); });
