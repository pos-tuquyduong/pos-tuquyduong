#!/usr/bin/env node
// cong.js — CỔNG PR vào main (TU-CHAY-3, THIET_KE B15). Chỉ node + git, không thư viện ngoài.
//
//   node tu_chay/cong.js tinh <thư mục kho PR> <base SHA> <head SHA> <nhánh>   # KHÔNG chạy code PR
//   node tu_chay/cong.js chay <thư mục kho PR> <base SHA> <head SHA> <nhánh>   # npm ci, bài thử trên gốc, lệnh kiểm (A13)
// Thoát 0 = ĐẠT; 1 = ĐỎ kèm lý do. Trên GitHub cổng chạy từ checkout của main (thư mục `goc`), nên
// cau_hinh.json và nguoi_gac.js đọc ở __dirname là bản BASE — PR không nới được luật cho chính nó.
// tinh: đọc mọi thứ của PR bằng git (cat-file / diff / log), không đọc file trên đĩa của PR.
// chay: đọc hết dữ liệu trước, rồi mới chạy code PR làm tiến trình con, môi trường bỏ GITHUB_* / ACTIONS_* / CLAUDE*.
// Bài thử: node tu_chay/thu_cong.js — tắt từng kiểm (tham số tat, CHỈ bài thử dùng) thì bài phải đỏ.
'use strict';
const fs = require('fs');
const path = require('path');
const os = require('os');
const { spawnSync } = require('child_process');
const gac = require(path.join(__dirname, 'nguoi_gac.js'));
const CH = JSON.parse(fs.readFileSync(path.join(__dirname, 'cau_hinh.json'), 'utf8'));
const CAI_LAI = 'chủ quán chạy bash tu_chay/cai_dat.sh trên nhánh việc';
// KHUNG-GIO-2 — trần MỘT lệnh A13 (giây). Đo chạy riêng máy mây 22.12: `--day-du` 1064 s, `npm test` 898 s → dư 69 %. Job cong-chay
// (cong_github.yml) = trần + 15 phút; thu_cong.js Q3 khoá cả hai. Quá trần thì lý do nói rõ (bộ kiểm chỉ in lúc xong → bị giết là rỗng).
const TRAN_LENH_A13_GIAY = 1800;
if (!Array.isArray(CH.ban_cai) || !CH.muc_gac || !Array.isArray(CH.thu_muc_bai_thu)) {
  throw new Error('tu_chay/cau_hinh.json (bản main) thiếu ban_cai / muc_gac / thu_muc_bai_thu');
}

const envCon = () => Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(GITHUB_|ACTIONS_|CLAUDE)/i.test(k)));
const chayLenh = (lenh, a, o = {}) => spawnSync(lenh, a, { encoding: 'utf8', maxBuffer: 1 << 28, env: envCon(), ...o });
function git(cwd, ...a) {
  const r = chayLenh('git', a, { cwd });
  if (r.status !== 0) throw new Error(`git ${a.join(' ')}: ${String(r.stderr).trim()}`);
  return r.stdout;
}
// blob — đo (TU-CHAY-6 A1): có file → status 0; file KHÔNG CÓ ở sha → status 128 (không phải 1) → null; git KHÔNG CHẠY ĐƯỢC (bị giết:
// status null + signal; không có git: error ENOENT) → NÉM rõ. Trả null ở nhánh này từng làm chỗ ghi bài thử vào cây gốc
// (writeFileSync) nhận null → "Received null" (TOC-DO-1 A1). Catch ở cuối file in một dòng ✗ với message này.
const blob = (cwd, sha, p) => {
  const r = spawnSync('git', ['cat-file', 'blob', `${sha}:${p}`], { cwd, maxBuffer: 1 << 28, env: envCon() });
  if (r.status === null || r.error) throw new Error(`git cat-file hỏng (${String(sha).slice(0, 7)}:${p}): ${r.error ? r.error.message : r.signal || String(r.stderr).trim()}`);
  return r.status === 0 ? r.stdout : null;
};
const duoi = (s, n = 20) => String(s).trim().split('\n').slice(-n).join('\n');
// CONG-IN-LOI-1: bộ kiểm in phép đỏ ở ĐẦU, phần đuôi chỉ có dòng ĐẾM → cổng đỏ mà không biết phép nào. Thêm các dòng ✗ nằm trước phần đuôi (≤ 30 dòng, ≤ 600 chữ một dòng).
const duoiKemDo = (s, n = 20) => { const d = String(s).trim().split('\n'); return [...d.slice(0, -n).filter((l) => /[✗✖]/.test(l)).slice(0, 30).map((l) => l.slice(0, 600)), ...d.slice(-n)].join('\n'); };
// Bài thử (chủ quán chốt Q1): file thu_*.js trong thu_muc_bai_thu hoặc tu_chay/
const laBaiThu = (p) => /^thu_[^/]*\.js$/.test(path.posix.basename(p))
  && (path.posix.dirname(p) === 'tu_chay' || CH.thu_muc_bai_thu.some((d) => p.startsWith(d)));
const CHO_HOSO = (ma) => [`viec/${ma}/ke_hoach.md`, `viec/${ma}/trang_thai.md`]; // = G3-HOSO của người gác
const laCode = (p) => !/\.md$/.test(p) && !p.startsWith('viec/') && !p.startsWith('.claude/') && p !== '.github/workflows/cong.yml';
function giaiNen(cwd, sha, dich, ...duong) { // git archive <sha> [đường dẫn…] | tar -x -C dich
  const a = spawnSync('git', ['archive', '--format=tar', sha, ...duong], { cwd, maxBuffer: 1 << 30, env: envCon() });
  fs.mkdirSync(dich, { recursive: true });
  return a.status === 0 && spawnSync('tar', ['-x', '-C', dich], { input: a.stdout }).status === 0;
}
function cacFile(goc, rel) { // mọi file dưới goc/rel, đường dẫn posix tương đối với goc
  const ra = [];
  (function di(d) {
    let ds = [];
    try { ds = fs.readdirSync(path.join(goc, d), { withFileTypes: true }); } catch { return; }
    for (const x of ds) if (x.isDirectory()) di(d + '/' + x.name); else ra.push(d + '/' + x.name);
  })(rel);
  return ra;
}
function mucMien(phieu) { // "## Bài thử đỏ" rồi dòng "không — <lý do>" (A5)
  const dong = phieu.normalize('NFC').split('\n');
  const i = dong.findIndex((d) => /^##\s+Bài thử đỏ\s*$/.test(d.trim()));
  const sau = i < 0 ? undefined : dong.slice(i + 1).find((d) => d.trim());
  const m = sau && /^\s*[-*]?\s*không\s*—\s*([^<\s].*)$/.exec(sau); // "<lý do>" của mẫu phiếu không tính
  return m ? m[1].trim() : null;
}
function mucBaiThuCu(phieu) { // HOC-1: "## Bài thử cũ sửa", mỗi dòng "- <đường dẫn thu_*.js> — <lý do>"; đường dẫn đọc như phamViTuChu
  const dong = phieu.normalize('NFC').split('\n');
  const i = dong.findIndex((d) => /^##\s+Bài thử cũ sửa\s*$/.test(d.trim()));
  const ra = [];
  for (let j = i + 1; i >= 0 && j < dong.length && !/^#/.test(dong[j]); j++) {
    if (!dong[j].trim() || dong[j].trim().startsWith('<')) continue;
    const m = /^\s*[-*]?\s*`?([^`\s]+)`?\s*—\s*([^<\s].*)?$/.exec(dong[j]);
    ra.push({ dong: dong[j].trim(), p: m ? m[1].replace(/^\.\//, '') : '', ly: m && m[2] ? m[2].trim() : '' });
  }
  return ra;
}
// TU-CHAY-10 A20: không có tiêu đề nào giống "Soát bảo mật" → null; tiêu đề giống mà sai dạng (hoa thường, ###, có đuôi) → { lech };
// hai tiêu đề trở lên → { lap: số tiêu đề } (chỉ được MỘT mục); đúng MỘT "## Soát bảo mật" → { dau: dòng không rỗng đầu tiên tới tiêu đề kế
// ('' = mục rỗng) }. Bắt RỘNG rồi đòi đúng dạng, đúng MỘT (soát vòng 1: đọc sát chữ thì tiêu đề lệch thành "không có mục"; vòng 2:
// lấy tiêu đề đầu thì mục "không" đứng trước che mục "có" — cả hai làm cổng mở cửa).
function mucBaoMat(phieu) {
  const dong = phieu.normalize('NFC').split('\n').map((d) => d.trim());
  const gan = dong.filter((d) => /^#+\s*soát\s*bảo\s*mật/iu.test(d));
  if (!gan.length) return null;
  if (gan.length > 1) return { lap: gan.length };
  if (!/^##\s+Soát bảo mật$/.test(gan[0])) return { lech: gan[0] };
  const i = dong.indexOf(gan[0]);
  for (let j = i + 1; j < dong.length && !/^#/.test(dong[j]); j++) if (dong[j]) return { dau: dong[j] };
  return { dau: '' };
}

function soCa(ra, chiCa = false) { // HOC-2 A16: số ca ở dòng tổng CUỐI mà bài thử in (bỏ mã màu) — ba dạng đang có trong kho; không có → null
  // TU-CHAY-5 C2 (chủ quán chốt Q5) — chiCa: chỉ phần SỐ CA: "x/B ca người gác … · C phép khác" → B (thêm luật người gác là thêm
  // phép); "N phép · M chỗ hỏng" không tách được số ca → null (không so). MỘT hàm cho A16 và C2 (soát vòng 3: bản chép làm rữa neo HOC-2).
  let n = null;
  for (const d of String(ra).replace(/\x1b\[[0-9;]*m/g, '').split('\n')) {
    let x;
    if ((x = /(\d+) đạt · (\d+) hỏng/.exec(d))) n = +x[1] + +x[2];
    else if ((x = /(\d+) phép · \d+ chỗ hỏng/.exec(d))) n = chiCa ? null : +x[1];
    else if ((x = /\d+\/(\d+) ca người gác[^·\n]*· (\d+) phép khác/.exec(d))) n = +x[1] + (chiCa ? 0 : +x[2]);
  }
  return n;
}

function cong({ cheDo, thuMuc, base, head, nhanh, tat = new Set(), tranA13 = TRAN_LENH_A13_GIAY }) {
  const lyDo = [], ghi = [];
  const bat = (ma) => !tat.has(ma);
  const doLy = (ma, s) => { if (bat(ma)) lyDo.push(`[${ma}] ${s}`); };
  const kq = () => ({ ok: lyDo.length === 0, lyDo, ghi });
  if (!['tinh', 'chay'].includes(cheDo)) throw new Error('chế độ phải là tinh hoặc chay');

  // A14 — nhánh, phiếu, Phạm vi (đọc từ head bằng git, không từ đĩa)
  const m = /^viec\/([A-Za-z0-9._-]+)$/.exec(nhanh || '');
  if (!m) { doLy('A14', `nhánh "${nhanh}" không có dạng viec/<MÃ>`); if (bat('A14')) return kq(); }
  const ma = m ? m[1] : '';
  const P_PHIEU = `viec/${ma}/phieu.md`;
  const bPhieu = blob(thuMuc, head, P_PHIEU);
  const phieu = bPhieu === null ? '' : bPhieu.toString('utf8');
  const phamVi = bPhieu === null ? null : gac.phamViTuChu(phieu);
  if (!phamVi) {
    doLy('A14', bPhieu === null ? `không có ${P_PHIEU} ở head` : `${P_PHIEU} thiếu mục "## Phạm vi"`);
    if (bat('A14')) return kq();
  }
  head = git(thuMuc, 'rev-parse', '--verify', head + '^{commit}').trim();
  const moc = git(thuMuc, 'merge-base', base, head).trim();
  const tach = git(thuMuc, 'diff', '--name-status', '-z', '--no-renames', moc, head).split('\0').filter(Boolean);
  const doi = [];
  for (let i = 0; i + 1 < tach.length; i += 2) doi.push({ st: tach[i], p: tach[i + 1] });
  const baoVe = [P_PHIEU, `viec/${ma}/bien_ban_soat.json`];
  const baiThu = doi.filter((f) => f.st !== 'D' && laBaiThu(f.p)).map((f) => f.p);
  const coCode = doi.some((f) => laCode(f.p));
  const mien = mucMien(phieu);
  if (mien && coCode) ghi.push('miễn bài thử đỏ (phiếu ## Bài thử đỏ): ' + mien);
  // A20 (TU-CHAY-10) — phiếu có "## Soát bảo mật": dòng đầu bắt đầu có / không (hoa thường như nhau); "có" → dòng "SOÁT BẢO MẬT: …"
  // CUỐI của trang_thai.md ở head phải là ĐẠT (skill bước 8b; lần soát sau thắng lần trước). Không có mục → không kiểm. Một chỗ cho tinh + chay.
  const baoMat = mucBaoMat(phieu);
  const coKhong = baoMat && 'dau' in baoMat ? /^[-*]?\s*(có|không)(?![\p{L}\p{N}])/iu.exec(baoMat.dau) : null;
  if (baoMat && baoMat.lap) doLy('A20', `${P_PHIEU}: có ${baoMat.lap} tiêu đề giống "Soát bảo mật" — chỉ được MỘT mục ## Soát bảo mật (kể cả dòng nằm trong chú thích / khối mã): xoá tiêu đề thừa`);
  else if (baoMat && baoMat.lech) doLy('A20', `${P_PHIEU}: tiêu đề "${baoMat.lech}" phải viết đúng "## Soát bảo mật" (một dòng riêng; có / không ghi ở dòng dưới)`);
  else if (baoMat && !coKhong) doLy('A20', `${P_PHIEU} ## Soát bảo mật: dòng đầu phải ghi "có — <lý do>" hoặc "không — <lý do>" (có hoặc không), đang là "${baoMat.dau}"`);
  else if (coKhong && coKhong[1].toLowerCase() === 'có') {
    const cuoi = [...String(blob(thuMuc, head, `viec/${ma}/trang_thai.md`) || '').normalize('NFC').matchAll(/^SOÁT BẢO MẬT:.*$/gm)].pop();
    if (!cuoi || !/^SOÁT BẢO MẬT: ĐẠT\s*$/u.test(cuoi[0])) {
      doLy('A20', `phiếu ghi Soát bảo mật: có mà dòng "SOÁT BẢO MẬT: …" cuối của viec/${ma}/trang_thai.md ${cuoi ? `là "${cuoi[0].trim()}"` : 'chưa có'} — cần "SOÁT BẢO MẬT: ĐẠT" (skill bước 8b)`);
    }
  }

  if (cheDo === 'tinh') {
    // A7/A4 — phiếu, biên bản soát chỉ đổi ở commit "PHIEU: <MÃ>", và commit đó chỉ đụng viec/<MÃ>/
    const dau = 'PHIEU: ' + ma;
    for (const d of git(thuMuc, 'log', '--format=%H%x09%s', `${moc}..${head}`, '--', ...baoVe).split('\n').filter(Boolean)) {
      const [sha, ...tt] = d.split('\t');
      const td = tt.join('\t');
      if (!td.startsWith(dau) || !/^([^A-Za-z0-9._-]|$)/.test(td.slice(dau.length))) {
        doLy('A7', `${baoVe.join(' / ')} đổi ở commit ${sha.slice(0, 7)} "${td}" — chỉ commit "PHIEU: ${ma}" của chủ quán được sửa phiếu`);
        continue;
      }
      const la = git(thuMuc, 'diff-tree', '--no-commit-id', '-r', '-z', '--name-only', '-m', sha).split('\0')
        .filter((p) => p && !p.startsWith(`viec/${ma}/`));
      if (la.length) doLy('A7', `commit ${sha.slice(0, 7)} "${td}" đổi cả file ngoài viec/${ma}/: ${la.join(', ')}`);
    }
    // A8 tĩnh — không chạy code PR: bản cài phải đúng byte nguồn của chính head; người gác + deny .claude/ còn nguyên
    if (blob(thuMuc, moc, 'tu_chay/cai_dat.js') !== null) {
      // chỉ FILE trực tiếp trong tu_chay/ (trình cài cũng chỉ chép file, bỏ thư mục con)
      const tep = git(thuMuc, 'ls-tree', '-z', `${head}:tu_chay`).split('\0').map((d) => /^\d+ blob \S+\t(.+)$/.exec(d))
        .filter(Boolean).map((m) => m[1]).filter((f) => !/^cai_dat\./.test(f));
      // Chuẩn là cấu hình của main (CH). PR (cau_hinh.json của head) chỉ được THÊM bản cài vào .claude/, và chỉ đổi
      // timeout của muc_gac — lệnh, matcher người gác giữ nguyên (vòng soát 3: PR bộ khung đổi cấu hình rồi cài → ĐẠT).
      const bCH = blob(thuMuc, head, 'tu_chay/cau_hinh.json'); // blob NGOÀI try: git hỏng phải ném ra, không bị nuốt (TU-CHAY-6 A1)
      let chH = {};
      if (bCH !== null) try { chH = JSON.parse(bCH) || {}; } catch {}
      const banCai = [...CH.ban_cai, ...(Array.isArray(chH.ban_cai) ? chH.ban_cai : []).filter((c) => Array.isArray(c) && c.length === 2
        && /^\.claude\/(?!settings\.json$)/.test(c[1]) && !CH.ban_cai.some((b) => b[1] === c[1]))];
      const g0 = CH.muc_gac.hooks[0], gH = chH.muc_gac;
      const mucDuoc = [CH.muc_gac];
      if (gH && gH.matcher === '*' && Array.isArray(gH.hooks) && gH.hooks.length === 1 && Object.keys(gH.hooks[0]).length === 3
        && gH.hooks[0].type === g0.type && gH.hooks[0].command === g0.command && Number.isInteger(gH.hooks[0].timeout)
        && gH.hooks[0].timeout > 0) mucDuoc.push(gH);
      const cap = [...banCai.map(([n, d]) => [`tu_chay/${n}`, d]), ...tep.map((f) => [`tu_chay/${f}`, `.claude/tu_chay/${f}`])];
      const lech = cap.filter(([n, d]) => { const a = blob(thuMuc, head, n), b = blob(thuMuc, head, d); return !a || !b || Buffer.compare(a, b) !== 0; })
        .map(([, d]) => d);
      const quan = new Set([...cap.map(([, d]) => d), '.claude/settings.json']);
      for (const { p } of doi) if (p.startsWith('.claude/') && !quan.has(p)) lech.push(`${p} (không do trình cài quản)`);
      const bS = blob(thuMuc, head, '.claude/settings.json'); // blob NGOÀI try (TU-CHAY-6 A1)
      let s = null;
      if (bS !== null) try { s = JSON.parse(bS); } catch {}
      const pre = s && s.hooks && Array.isArray(s.hooks.PreToolUse) ? s.hooks.PreToolUse : [];
      if (!pre.some((m) => mucDuoc.some((g) => JSON.stringify(m) === JSON.stringify(g)))) lech.push('.claude/settings.json: mất hook người gác (không có mục PreToolUse đúng muc_gac)');
      const deny = s && s.permissions && Array.isArray(s.permissions.deny) ? s.permissions.deny : [];
      for (const d of ['Edit(./.claude/**)', 'Edit(./.github/**)']) if (!deny.includes(d)) lech.push(`.claude/settings.json: thiếu deny ${d}`);
      for (const f of ['tu_chay/cai_dat.js', 'tu_chay/cai_dat.sh']) {
        if (blob(thuMuc, moc, f) !== null && blob(thuMuc, head, f) === null) lech.push(`PR xoá trình cài ${f}`);
      }
      if (lech.length) doLy('A8', `bản cài lệch nguồn: ${lech.slice(0, 6).join(', ')}${lech.length > 6 ? ', …' : ''} — ${CAI_LAI}`);
    }
    for (const { p } of doi) {
      if (p.startsWith('.claude/') || baoVe.includes(p) || CHO_HOSO(ma).includes(p)) continue; // .claude/: A8 ở trên + chế độ chay
      if (p.startsWith('.github/')) {
        if (p !== '.github/workflows/cong.yml') doLy('A9', `file \`${p}\` trong .github/ — chỉ .github/workflows/cong.yml (do cai_dat.sh cài) được đổi`);
        continue;
      }
      if (gac.khop(CH.file_cam, p, true)) { doLy('A10', `file cấm \`${p}\` (file_cam của cau_hinh.json bản main) — không PR nào được đổi`); continue; }
      const r = gac.xetPhamVi(p, phamVi || [], CH);
      if (r) {
        doLy('A6', r.ma === 'G-LUAT' ? `file luật \`${p}\` phải ghi ĐÚNG TÊN trong Phạm vi (glob chung không mở được file luật)`
          : `file \`${p}\` không có trong Phạm vi của phiếu`);
      }
    }
    if (coCode && !baiThu.length && !mien) doLy('A12', 'đổi code mà không có bài thử mới (thu_*.js), phiếu không có mục "## Bài thử đỏ" ghi "không — <lý do>"');
    // A17 (HOC-2) — mọi tên đột biến khai trong viec/<MÃ>/dot_bien.py (dòng mở đầu "('<tên>',") phải ghi trong trang_thai.md,
    // ranh giới không phải chữ / số / _ / - (M2 không khớp nhờ M20). Tên sinh bằng vòng lặp thì cổng không đọc được (MAU_PHIEU).
    const bDB = blob(thuMuc, head, `viec/${ma}/dot_bien.py`);
    const tenDB = bDB === null ? [] : [...bDB.toString('utf8').normalize('NFC').matchAll(/^\s*\(\s*'([^'\n]+)'\s*,/gm)].map((x) => x[1]);
    const tt = String(blob(thuMuc, head, `viec/${ma}/trang_thai.md`) || '').normalize('NFC');
    const chu = (c) => /[\p{L}\p{N}_-]/u.test(c || '');
    const coTen = (t) => { for (let i = tt.indexOf(t); i >= 0; i = tt.indexOf(t, i + 1)) if (!chu(tt[i - 1]) && !chu(tt[i + t.length])) return true; return false; };
    const thieuTen = tenDB.filter((t) => !coTen(t));
    if (thieuTen.length) doLy('A17', `tên đột biến trong viec/${ma}/dot_bien.py chưa ghi vào viec/${ma}/trang_thai.md: ${thieuTen.join(', ')}`);
    // A18 (HOC-2) — VÁ SAI bắt buộc: PR đổi server/ hoặc client/src/ (kể cả xoá) phải có ≥ 1 đột biến tên "VS-…" trong
    // viec/<MÃ>/dot_bien.py. Không áp khi phiếu miễn ## Bài thử đỏ (chủ quán chốt Q4) — không có chỗ vá nào để vá sai.
    const doiChay = doi.filter((f) => /^(server|client\/src)\//.test(f.p)).map((f) => f.p);
    if (doiChay.length && !mien && !tenDB.some((t) => t.startsWith('VS-'))) {
      doLy('A18', `PR đổi code chạy thật (${doiChay.slice(0, 3).join(', ')}${doiChay.length > 3 ? ', …' : ''}) mà ${bDB === null
        ? `không có viec/${ma}/dot_bien.py` : `viec/${ma}/dot_bien.py không có tên nào mở đầu VS-`} — cần ≥ 1 đột biến VS- (vá sai)`);
    }
    // A19 (TU-CHAY-5 C1) — PR đổi file ngoài viec/<MÃ>/ (trừ .claude/ và cong.yml: chủ quán cài SAU lần kiểm của máy) thì dòng CUỐI
    // "HEAD ĐÃ KIỂM: <SHA>" của trang_thai.md ở head: SHA khớp đúng một commit của PR, và không commit nào đổi code sau nó — theo đồ
    // thị (rev-list), không theo ngày: commit gộp main cũng tính. Dạng "<SHA cha> + commit này" (chat soát thay: đổi code và
    // trang_thai.md cùng commit): đúng MỘT commit C đổi code sau SHA, cha của C là SHA, và trang_thai.md ở C có dòng đó (cha
    // của C không thể chứa sẵn dòng ghi SHA của chính nó — soát vòng 2: vế "không có ở cha" là code chết, đã bỏ).
    const PS = ['--', '.', `:(exclude)viec/${ma}/`, ':(exclude).claude/', ':(exclude).github/workflows/cong.yml'];
    const doiCode = (tu) => git(thuMuc, 'rev-list', `${tu}..${head}`, ...PS).split('\n').filter(Boolean);
    if (doiCode(moc).length) {
      const dong = [...tt.matchAll(/^HEAD ĐÃ KIỂM: ([0-9a-f]{7,40})( \+ commit này)?$/gm)].pop();
      const khop = dong ? git(thuMuc, 'rev-list', `${moc}..${head}`).split('\n').filter((s) => s && s.startsWith(dong[1])) : [];
      const sau = khop.length === 1 ? doiCode(khop[0]) : [];
      const coDong = (sha) => String(blob(thuMuc, sha, `viec/${ma}/trang_thai.md`) || '').normalize('NFC').split('\n').includes(dong[0]);
      if (!dong) doLy('A19', `viec/${ma}/trang_thai.md thiếu dòng "HEAD ĐÃ KIỂM: <SHA>" — ghi SAU lần kiểm cuối, sau mọi sửa của bước 11 (skill bước 11.4)`);
      else if (khop.length !== 1) doLy('A19', `"${dong[0]}": SHA không thuộc PR (không khớp đúng một commit của ${moc.slice(0, 7)}..head)`);
      else if (!dong[2] && sau.length) {
        doLy('A19', `"${dong[0]}" cũ hơn commit ${sau[0].slice(0, 7)} đổi code — chạy lại bước kiểm rồi ghi lại dòng này`);
      } else if (dong[2] && !(sau.length === 1 && git(thuMuc, 'rev-parse', sau[0] + '^').trim() === khop[0]
        && coDong(sau[0]))) {
        doLy('A19', `"${dong[0]}": dạng "+ commit này" chỉ hợp lệ khi ĐÚNG MỘT commit đổi code sau ${dong[1]}, là con trực tiếp của nó, và chính commit đó thêm dòng này`);
      }
    }
    return kq();
  }

  // chay — cây phải đứng đúng head (đã đọc xong mọi dữ liệu ở trên)
  const dung = git(thuMuc, 'rev-parse', 'HEAD').trim();
  if (dung !== head) { doLy('A14', `thư mục PR đang đứng ở ${dung.slice(0, 7)}, không phải head ${head.slice(0, 7)}`); if (bat('A14')) return kq(); }
  const P_BC = `viec/${ma}/bang_chung_do.txt`;
  const bangChung = blob(thuMuc, head, P_BC); // A16: đọc ở head TRƯỚC khi chạy code PR
  // KHUNG-GIO-2 — `npm test` chạy gì (scripts ở head, đọc TRƯỚC khi chạy code PR); có pretest / posttest hay đọc hỏng → null (không bỏ trùng)
  const goiTest = (() => {
    try { const x = JSON.parse(blob(thuMuc, head, 'package.json')).scripts; return x.pretest || x.posttest ? null : x.test; } catch { return null; }
  })();
  const tam = fs.mkdtempSync(path.join(os.tmpdir(), 'cong_'));
  try {
    // A3/A8 — .claude/** và cong.yml phải đúng kết quả cai_dat.js (.claude/ của gốc + tu_chay/ của PR); PR xoá trình cài → ĐỎ
    for (const f of ['tu_chay/cai_dat.js', 'tu_chay/cai_dat.sh']) { // song song với A8 tĩnh
      if (blob(thuMuc, moc, f) !== null && blob(thuMuc, head, f) === null) doLy('A8', `PR xoá trình cài ${f} — ${CAI_LAI}`);
    }
    if (blob(thuMuc, head, 'tu_chay/cai_dat.js') !== null) {
      const cai = path.join(tam, 'cai');
      giaiNen(thuMuc, moc, cai, '.claude'); // gốc chưa có .claude/ thì bỏ qua
      giaiNen(thuMuc, head, cai, 'tu_chay');
      git(cai, 'init', '-q');
      const r = chayLenh(process.execPath, [path.join(cai, 'tu_chay', 'cai_dat.js')], { cwd: cai, timeout: 120000 });
      if (r.status !== 0) doLy('A8', `cai_dat.js của PR chạy hỏng: ${duoi(r.stdout + r.stderr, 5)}`);
      else {
        const coHead = git(thuMuc, 'ls-tree', '-r', '-z', '--name-only', head, '--', '.claude', '.github/workflows/cong.yml').split('\0');
        const coCai = [...cacFile(cai, '.claude'), ...cacFile(cai, '.github')].filter((p) => !/\.truoc_TUCHAY$/.test(p));
        const lech = [...new Set([...coHead.filter(Boolean), ...coCai])].sort().filter((p) => {
          const a = blob(thuMuc, head, p);
          let b = null;
          try { b = fs.readFileSync(path.join(cai, p)); } catch {}
          return !a || !b || Buffer.compare(a, b) !== 0;
        });
        if (lech.length) doLy('A8', `bản cài lệch kết quả cai_dat.js: ${lech.slice(0, 8).join(', ')}${lech.length > 8 ? ', …' : ''} — ${CAI_LAI}`);
      }
    }
    // npm ci TRƯỚC khi chạy bài thử trên gốc (soát 4.7)
    for (const d of ['.', 'client']) {
      if (!fs.existsSync(path.join(thuMuc, d, 'package-lock.json'))) continue;
      const r = chayLenh('npm', ['ci'], { cwd: path.join(thuMuc, d), timeout: 600000 });
      if (r.status !== 0) doLy('A13', `npm ci ở ${d} hỏng:\n${duoi(r.stdout + r.stderr)}`);
    }
    // HOC-1 — miễn A11 chỉ cho bài thử ĐÃ CÓ ở mốc và PR SỬA (M); mới, xoá, đổi tên (--no-renames: D + A) → dòng hỏng
    const mienCu = new Map();
    for (const { dong: d, p, ly } of mucBaiThuCu(phieu)) {
      const st = (doi.find((f) => f.p === p) || {}).st;
      const sai = !p || !ly ? 'thiếu đường dẫn hoặc lý do sau —' : !laBaiThu(p) ? 'không phải bài thử thu_*.js'
        : st === 'D' ? 'bài thử bị PR xoá hoặc đổi tên' : blob(thuMuc, moc, p) !== null ? ''
          : blob(thuMuc, head, p) === null ? 'không có trong kho' : 'bài thử mới không được miễn (file mới hoặc tên mới)';
      if (sai) ghi.push(`dòng hỏng ở ## Bài thử cũ sửa: "${d}" — ${sai}, không miễn`); else mienCu.set(p, ly);
    }
    // A11 — bài thử mới / sửa phải ĐỎ trên code gốc (git archive mốc + bài thử của head + node_modules vừa cài)
    let doHopLe = 0;
    const daMien = [], doGoc = [], daRa = new Map(), caGoc = new Map();
    baiThu.forEach((p, i) => {
      const goc = path.join(tam, 'goc' + i);
      // A1b (TU-CHAY-6): archive/tar hỏng → cây gốc RỖNG → bài thử đỏ trên cây rỗng bị tính "đỏ hợp lệ" → cổng ĐẠT oan. Mốc là commit thật nên thất bại nào cũng ném.
      if (!giaiNen(thuMuc, moc, goc)) throw new Error(`git archive ${moc.slice(0, 7)} hỏng — không dựng được cây gốc`);
      fs.mkdirSync(path.dirname(path.join(goc, p)), { recursive: true });
      fs.writeFileSync(path.join(goc, p), blob(thuMuc, head, p));
      for (const d of ['.', 'client']) {
        const nm = path.join(thuMuc, d, 'node_modules');
        if (fs.existsSync(nm) && fs.existsSync(path.join(goc, d)) && !fs.existsSync(path.join(goc, d, 'node_modules'))) {
          fs.symlinkSync(nm, path.join(goc, d, 'node_modules'));
        }
      }
      const r = chayLenh(process.execPath, [p], { cwd: goc, timeout: 300000 });
      caGoc.set(p, soCa(String(r.stdout) + String(r.stderr), true));
      const thieu = /Cannot find module '([^'./][^']*)'/.exec(String(r.stdout) + String(r.stderr));
      if (mienCu.has(p)) daMien.push(p); // (d) theo FILE ghi trong mục, xanh hay đỏ trên gốc (soát vòng 2)
      if (r.status === 0 && mienCu.has(p)) ghi.push(`miễn A11 (bài thử cũ sửa): ${p} — ${mienCu.get(p)}`); // không tính doHopLe: A12 giữ
      else if (r.status === 0) doLy('A11', `bài thử \`${p}\` XANH trên code gốc — bài thử vô giá trị (K3), phải đỏ trước khi vá`);
      else if (r.status === null) doLy('A11', `bài thử \`${p}\` quá giờ trên code gốc — không tính là đỏ`);
      else if (thieu) doLy('A11', `bài thử \`${p}\` không chạy được trên code gốc (thiếu thư viện '${thieu[1]}') — không tính là đỏ`);
      else { doHopLe++; doGoc.push(p); }
    });
    if (coCode && !mien && !doHopLe) doLy('A12', 'đổi code mà không có bài thử nào ĐỎ hợp lệ trên code gốc');
    // A13 — lệnh kiểm của cấu hình bản main, chạy trên code PR. KHUNG-GIO-2: `X --day-du` chạy lại TOÀN BỘ `X` rồi thêm phần chậm
    // (kiem_tra_truoc_khi_giao.js khoá: --day-du chỉ THÊM phép) → lệnh bài thử mà cấu hình có bản `--day-du` của nó thì không chạy trùng.
    const trung = (x) => CH.lenh_kiem_day_du.includes(`${x === 'npm test' ? goiTest : x} --day-du`);
    for (const x of CH.lenh_bai_thu.filter(trung)) ghi.push(`A13 bỏ chạy trùng \`${x}\` — bản --day-du của nó (lenh_kiem_day_du) chạy lại toàn bộ`);
    for (const l of [...CH.lenh_bai_thu.filter((x) => !trung(x)), ...CH.lenh_kiem_day_du]) {
      const t0 = Date.now();
      const r = chayLenh('bash', ['-c', l], { cwd: thuMuc, timeout: tranA13 * 1000 });
      ghi.push(`A13 \`${l}\`: ${Math.round((Date.now() - t0) / 1000)} s / trần ${tranA13} s`);
      if (r.error && r.error.code === 'ETIMEDOUT') doLy('A13', `\`${l}\` quá trần ${tranA13} s — bị dừng giữa chừng, bộ kiểm chưa kịp in kết quả`);
      else if (r.status !== 0) doLy('A13', `\`${l}\` đỏ:\n${duoiKemDo(r.stdout + r.stderr)}`);
    }
    // A11 — bài thử mới / sửa phải XANH trên code PR (vòng soát 1: file thu_*.js luôn đỏ không được làm cổng xanh).
    // Chạy SAU A13: bài thử ghi ra cây làm việc không làm đổi kết quả lệnh kiểm A13.
    for (const p of baiThu) {
      const h = chayLenh(process.execPath, [p], { cwd: thuMuc, timeout: 300000 });
      daRa.set(p, String(h.stdout) + String(h.stderr));
      if (h.status !== 0) doLy('A11', `bài thử \`${p}\` ĐỎ trên code PR (thoát ${h.status}) — bài thử phải xanh sau khi vá:\n${duoi(h.stdout + h.stderr, 5)}`);
    }
    // A16 (HOC-2) — bằng chứng đỏ khớp bài thử ở head: mỗi bài ĐỎ hợp lệ trên gốc có dòng "SỐ CA <bài>: <N>" trong
    // viec/<MÃ>/bang_chung_do.txt, N = số ca bài in ở dòng tổng khi chạy trên code PR. Thêm ca sau khi ghi bằng chứng → đỏ.
    if (!mien && doGoc.length) {
      const ghiCa = new Map();
      for (const d of String(bangChung || '').normalize('NFC').split('\n')) {
        const x = /^SỐ CA (\S+): (\d+)$/.exec(d.trim());
        if (x) ghiCa.set(x[1], Number(x[2]));
      }
      if (bangChung === null) doLy('A16', `không có ${P_BC} ở head — bài đỏ trên gốc: ${doGoc.join(', ')}`);
      else {
        for (const p of doGoc) {
          const n = soCa(daRa.get(p));
          if (!ghiCa.has(p)) doLy('A16', `${P_BC} thiếu dòng "SỐ CA ${p}: <N>"`);
          else if (n === null) doLy('A16', `bài thử \`${p}\` không in dòng tổng (… đạt · … hỏng | … phép · … chỗ hỏng | a/B ca người gác … · C phép khác) trên code PR`);
          else if (n !== ghiCa.get(p)) doLy('A16', `${P_BC} ghi "SỐ CA ${p}: ${ghiCa.get(p)}" ≠ ${n} ca ở head — N là số ca bài in khi chạy trên code đã vá: chạy lại bài, chép lại số đó`);
          // TU-CHAY-5 C2: CẢNH BÁO, không đỏ — bài đỏ trên gốc có thể dừng sớm (khi đó gốc thường không in dòng tổng: không so)
          const g = caGoc.get(p), h = soCa(daRa.get(p), true);
          if (g !== null && h !== null && g !== h) {
            ghi.push(`CẢNH BÁO A16: \`${p}\` chạy trên gốc in ${g} ca ≠ ${h} ca ở head — bài dừng sớm trên gốc thì bỏ qua; không thì xem lại bằng chứng đỏ (dạng "… phép · … chỗ hỏng" không tách được số ca nên không so)`);
          }
        }
      }
    }
    // HOC-1 (d): bài thử ghi trong mục miễn — BẢN GỐC (ở mốc) chạy trên code PR, đúng đường dẫn, phải XANH: PR không được thay bài cũ
    // bằng bản yếu hơn rồi làm hỏng thứ bản gốc canh. Ghi bản gốc tạm vào cây PR, chạy, trả lại bản head.
    for (const p of daMien) {
      const f = path.join(thuMuc, p);
      fs.writeFileSync(f, blob(thuMuc, moc, p));
      let g;
      try { g = chayLenh(process.execPath, [p], { cwd: thuMuc, timeout: 300000 }); } finally { fs.writeFileSync(f, blob(thuMuc, head, p)); }
      if (g.status !== 0) doLy('A11', `bài thử cũ được miễn nhưng bản gốc đỏ trên code PR: \`${p}\` (thoát ${g.status}):\n${duoi(g.stdout + g.stderr, 5)}`);
    }
  } finally {
    fs.rmSync(tam, { recursive: true, force: true });
  }
  return kq();
}

module.exports = { cong };
if (require.main === module) {
  const [cheDo, thuMuc, base, head, nhanh] = process.argv.slice(2);
  let k;
  try {
    if (!thuMuc || !base || !head) throw new Error('cách dùng: node tu_chay/cong.js tinh|chay <thư mục> <base> <head> <nhánh>');
    k = cong({ cheDo, thuMuc: path.resolve(thuMuc), base, head, nhanh });
  } catch (e) {
    k = { ok: false, lyDo: ['[CONG] cổng gặp lỗi bất ngờ — ĐỎ: ' + e.message], ghi: [] };
  }
  const ten = cheDo === 'chay' ? 'CHẠY' : 'TĨNH';
  for (const g of k.ghi) console.log('· ' + g);
  for (const l of k.lyDo) console.log('✗ ' + l);
  console.log(k.ok ? `✓ CỔNG ${ten} ĐẠT` : `✗ CỔNG ĐỎ (${ten}) — ${k.lyDo.length} lý do`);
  process.exit(k.ok ? 0 : 1);
}
