/**
 * BAN-SAO-1 · trang Tổng duyệt: gom kết quả của bản sao (kịch bản trình duyệt, tự thử, khớp tiền, một ngày bán) thành MỘT tệp HTML tự chứa
 * (ảnh JPEG nhúng base64) + ket_qua.json cùng thư mục.
 *
 * Kết quả = { luc, giay, che_do, hat, muc: [{ id, nhom, ten, tong?, buoc: [{ ten, dat, lyDo?, anh?, so?, lech: [dòng ✗] }] }] }
 *   nhom: 'kich_ban' (bản sao — mỗi bước cần ảnh, mỗi kịch bản cần số) · 'tu_thu' · 'khop' · 'mot_ngay'
 *   Bước ĐỎ khi !dat hoặc có dòng lệch trọng tài. So với lần trước (--so-voi): theo chữ, chỉ bỏ số đơn "#123" (số tiền giữ nguyên).
 */
const fs = require('fs');
const path = require('path');

const thoat = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const boThoat = (s) => String(s ?? '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&');
const chuan = (s) => String(s ?? '').replace(/#\d+/g, '#');
const laDo = (x) => (x.buoc ? x.buoc.some(laDo) : !x.dat || (x.lech || []).length > 0);
const buocDo = (ten, lyDo) => ({ ten, dat: false, lyDo, anh: '', so: 0, lech: [] });

/** Bằng chứng: bước kịch bản không ảnh → ĐỎ; kịch bản không có phép so số nào → thêm bước ĐỎ. */
function kiemBangChung(kq) {
  for (const m of kq.muc) {
    if (m.nhom !== 'kich_ban') continue;
    for (const b of m.buoc) {
      if (!b.anh) Object.assign(b, { dat: false, lyDo: [b.lyDo, 'thiếu bằng chứng: không có ảnh'].filter(Boolean).join(' · ') });
    }
    if (!m.buoc.some((b) => (b.so || 0) > 0)) m.buoc.push(buocDo('bằng chứng số', 'thiếu bằng chứng: không có số nào được so (trọng tài / máy chủ)'));
  }
  return kq;
}

/** Đánh dấu mỗi chỗ đỏ là MỚI hay như lần trước, so với ket_qua.json của một lần chạy trước. */
function soVoi(kq, cu) {
  kq.co_moc = true;
  for (const m of kq.muc) {
    const mc = (cu.muc || []).find((x) => x.id === m.id);
    const dongCu = new Set((mc ? mc.buoc : []).flatMap((b) => (b.lech || []).map(chuan)));
    const loiCu = new Set((mc ? mc.buoc : []).filter((b) => !b.dat).map((b) => `${chuan(b.ten)}|${chuan(b.lyDo)}`));
    for (const b of m.buoc) {
      b.dongCu = (b.lech || []).map((l) => dongCu.has(chuan(l)));
      if (!b.dat) b.loiMoi = !loiCu.has(`${chuan(b.ten)}|${chuan(b.lyDo)}`);
    }
  }
  return kq;
}

/** Đếm: tình huống, tình huống đỏ, chỗ đỏ (mỗi dòng lệch / mỗi bước hỏng là một chỗ) MỚI / như lần trước. */
function demDo(kq) {
  const d = { tinhHuong: kq.muc.length, mucDo: kq.muc.filter(laDo).length, cho: 0, moi: 0, cu: 0 };
  for (const m of kq.muc) {
    for (const b of m.buoc) {
      const cho = [...(b.lech || []).map((_, i) => b.dongCu?.[i]), ...(b.dat ? [] : [b.loiMoi === undefined ? undefined : !b.loiMoi])];
      for (const c of cho) { d.cho++; if (c === true) d.cu++; else if (c === false) d.moi++; }
    }
  }
  return d;
}

/** 2–3 câu lời thường ở đầu trang. */
function tomTat(kq) {
  const d = demDo(kq);
  const dau = `Chạy ${d.tinhHuong} tình huống trong ${Math.round(kq.giay || 0)} giây`;
  const ngay = kq.muc.filter((m) => m.nhom === 'mot_ngay' && m.tong).map((m) => ` ${m.ten}: ${m.tong}.`).join('');
  if (!d.mucDo) return `${dau}: không tình huống nào đỏ.${ngay}`;
  const so = kq.co_moc ? `${d.moi} chỗ ĐỎ MỚI, ${d.cu} chỗ như lần trước` : `${d.cho} chỗ đỏ — chưa có mốc so sánh (chạy không có --so-voi), mỗi chỗ đỏ cần xem`;
  return `${dau}: ${d.mucDo} tình huống đỏ — ${so}.${ngay}`;
}

const nhanDong = (kq, c) => (!kq.co_moc ? '' : c ? ' <span class="cu">như lần trước</span>' : ' <span class="moi">MỚI</span>');

/** Viết tong_duyet.html + ket_qua.json. nen(đường dẫn tuyệt đối) → 'data:image/jpeg;base64,…' (chay.js nén bằng trình duyệt). */
async function vietTrang(ra, kq, nen) {
  fs.writeFileSync(path.join(ra, 'ket_qua.json'), JSON.stringify(kq, null, 1));
  const khoi = [];
  for (const m of kq.muc) {
    const hinh = [];
    for (const b of m.buoc) {
      let anh = '';
      if (b.anh) {
        try { anh = `<img loading="lazy" src="${await nen(path.join(ra, b.anh))}">`; } catch { anh = '<p class="do">(ảnh không đọc được)</p>'; }
      }
      const lech = (b.lech || []).map((l, i) => `<li>${thoat(l)}${nhanDong(kq, b.dongCu?.[i])}</li>`).join('');
      const loi = b.dat ? '' : ` ✗ <b>${thoat(b.lyDo)}</b>${b.loiMoi === undefined ? '' : nhanDong(kq, !b.loiMoi)}`;
      hinh.push(`<figure class="${laDo(b) ? 'hong' : 'dat'}"><figcaption>${thoat(b.ten)}${laDo(b) ? '' : ' ✓'}${loi}${b.so ? ` <small>· ${b.so} phép so số</small>` : ''}</figcaption>${lech ? `<ul>${lech}</ul>` : ''}${anh}</figure>`);
    }
    khoi.push(`<section><h2 class="${laDo(m) ? 'do' : 'xanh'}">${laDo(m) ? '✗' : '✓'} ${thoat(m.ten)}</h2>${m.tong ? `<p class="tong">${thoat(m.tong)}</p>` : ''}${hinh.join('')}</section>`);
  }
  const d = demDo(kq);
  const tieuDe = `Tổng duyệt — ${d.mucDo ? `${d.mucDo} / ${d.tinhHuong} tình huống ĐỎ` : `${d.tinhHuong} tình huống XANH`}`;
  fs.writeFileSync(path.join(ra, 'tong_duyet.html'), `<!DOCTYPE html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${thoat(tieuDe)}</title>
<style>body{font-family:system-ui,sans-serif;margin:12px;background:#f8fafc;color:#0f172a}h1{margin:0 0 6px;font-size:22px}.xanh{color:#15803d}.do{color:#b91c1c}
.dau{font-size:17px;max-width:900px}.phu{color:#475569;font-size:13px}section{display:flex;flex-wrap:wrap;gap:10px;margin:18px 0;align-items:flex-start}
section h2{width:100%;margin:4px 0 0;font-size:18px}.tong{width:100%;margin:0;font-family:monospace}
figure{margin:0;width:300px;background:#fff;border:2px solid #cbd5e1;border-radius:8px;padding:6px}figure.hong{border-color:#dc2626;background:#fef2f2}
figcaption{font-size:13px;margin-bottom:4px}figure img{width:100%;border:1px solid #e2e8f0}ul{margin:4px 0;padding-left:16px;font-size:12px;font-family:monospace}
.moi{background:#dc2626;color:#fff;border-radius:4px;padding:0 4px;font-weight:700}.cu{background:#e2e8f0;border-radius:4px;padding:0 4px}</style>
<h1 class="${d.mucDo ? 'do' : 'xanh'}">${thoat(tieuDe)}</h1>
<p class="dau">${thoat(tomTat(kq))}</p>
<p class="phu">Lúc ${thoat(kq.luc)} · chế độ ${thoat(kq.che_do || '')} · hạt ${thoat(kq.hat ?? '')} · số của tự thử so với số tính tay + máy chủ (không qua trọng tài); kịch bản bản sao và khớp tiền so với trọng tài KHOP-TIEN-1.</p>
${khoi.join('\n')}
</html>`);
}

/** Đọc index.html của tự thử (cong_cu/tu_thu/bao_cao.js) → các mục. tienTo = thư mục con của tự thử trong thư mục Tổng duyệt. */
function docTuThu(html, tienTo) {
  const muc = [];
  for (const s of String(html).split('<section>').slice(1)) {
    const h = /<h2 class="\w+">(.*?) · (\w+)<\/h2>/.exec(s);
    if (!h) continue;
    const kb = boThoat(h[1]);
    const buoc = [];
    for (const f of s.split('<figure ').slice(1)) {
      const cap = /<figcaption>\d+\. ([\s\S]*?)<\/figcaption>/.exec(f);
      if (!cap) continue;
      const anh = /<a href="([^"]*)">/.exec(f);
      const hong = / ✗ <b>([\s\S]*)<\/b>$/.exec(cap[1]);
      buoc.push({ ten: boThoat(hong ? cap[1].slice(0, hong.index) : cap[1].replace(/ ✓$/, '')), dat: !hong, lyDo: hong ? boThoat(hong[1]) : undefined,
        anh: anh ? `${tienTo}/${boThoat(anh[1])}` : '', lech: [] });
    }
    muc.push({ id: `${tienTo}:${kb}[${h[2]}]`, nhom: 'tu_thu', ten: `Tự thử · ${kb} · ${h[2]}`, buoc });
  }
  return muc.length ? muc : [{ id: `${tienTo}:?`, nhom: 'tu_thu', ten: 'Tự thử các màn', buoc: [buocDo('đọc báo cáo', 'không đọc được báo cáo tự thử (index.html rỗng / hỏng — bộ tự thử sập?)')] }];
}

/** Đọc đầu ra của cong_cu/khop/chay.js → một mục: mỗi đơn / bất biến có dòng ✗ là một bước đỏ; dòng tổng ở m.tong. */
function docKhop(ra, dau) {
  const dong = String(ra).split('\n').map((l) => l.trim());
  const tong = dong.find((l) => /^Khớp tiền: \d+ đơn · \d+ phép · \d+ chỗ hỏng/.test(l));
  const m = { ...dau, tong: tong || '', so: tong ? Number(/(\d+) phép/.exec(tong)[1]) : 0, buoc: [] };
  for (const l of dong.filter((x) => x.startsWith('✗ '))) {
    const ten = l.slice(2).split(' · ')[0];
    let b = m.buoc.find((x) => x.ten === ten);
    if (!b) m.buoc.push((b = { ten, dat: true, anh: '', so: 0, lech: [] }));
    b.lech.push(l);
  }
  if (!tong) m.buoc.push(buocDo('dòng tổng', `không có dòng tổng "Khớp tiền: …" (bộ khớp tiền sập?) · ${dong.filter(Boolean).slice(-2).join(' · ').slice(0, 300)}`));
  else if (!m.buoc.length) {
    const h = Number(/(\d+) chỗ hỏng/.exec(tong)[1]);
    m.buoc.push(h ? buocDo(tong, `dòng tổng báo ${h} chỗ hỏng mà không đọc được dòng ✗ nào`) : { ten: tong, dat: true, anh: '', so: m.so, lech: [] });
  }
  return m;
}

module.exports = { kiemBangChung, soVoi, demDo, tomTat, vietTrang, docTuThu, docKhop, laDo, thoat };
