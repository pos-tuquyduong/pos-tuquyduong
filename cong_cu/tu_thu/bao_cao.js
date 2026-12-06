/** Báo cáo HTML một trang của tự thử (TU-THU-1): dòng tổng, mỗi kịch bản một khối, mỗi bước một ảnh; bước hỏng tô đỏ + lý do. */
const fs = require('fs');
const path = require('path');

const thoat = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function vietBaoCao(ra, ketQua, { dat, tong, giay }) {
  const khoi = ketQua.map((k) => `<section><h2 class="${k.buoc.every((b) => b.dat) ? 'xanh' : 'do'}">${thoat(k.kb)} · ${k.khung}</h2>${k.buoc.map((b, i) => `
    <figure class="${b.dat ? 'dat' : 'hong'}"><figcaption>${i + 1}. ${thoat(b.ten)}${b.dat ? ' ✓' : ` ✗ <b>${thoat(b.lyDo)}</b>`}</figcaption>
    ${b.anh ? `<a href="${b.anh}"><img loading="lazy" src="${b.anh}"></a>` : ''}</figure>`).join('')}</section>`).join('\n');
  const tieuDe = `ĐẠT ${dat} / ${tong} bước · ${giay} s`;
  fs.writeFileSync(path.join(ra, 'index.html'), `<!DOCTYPE html><html lang="vi"><meta charset="utf-8"><title>Tự thử POS — ${tieuDe}</title>
<style>body{font-family:system-ui,sans-serif;margin:16px;background:#f8fafc}h1{margin:0 0 12px}.xanh{color:#15803d}.do{color:#b91c1c}
section{display:flex;flex-wrap:wrap;gap:10px;margin-bottom:24px}section h2{width:100%;margin:8px 0 0;font-size:18px}
figure{margin:0;width:260px;background:#fff;border:2px solid #cbd5e1;border-radius:8px;padding:6px}figure.hong{border-color:#dc2626;background:#fef2f2}
figcaption{font-size:13px;margin-bottom:4px}figure img{width:100%;border:1px solid #e2e8f0}</style>
<h1 class="${dat === tong ? 'xanh' : 'do'}">Tự thử POS — ${tieuDe}</h1>
${khoi}
</html>`);
}

module.exports = { vietBaoCao };
