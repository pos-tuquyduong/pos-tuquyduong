// Đo keo canvas của thuNhoAnh() trong Chromium thật (LOGO-TAI-1) — ghi kết quả ra stdout
const path = require('path');
const GOC = '/home/user/pos-tuquyduong';
const esbuild = require(path.join(GOC, 'client', 'node_modules', 'esbuild'));
const { chromium } = require('playwright');

(async () => {
  const kq = await esbuild.build({
    entryPoints: [path.join(GOC, 'client/src/utils/thuNhoAnh.js')], bundle: true, write: false, format: 'iife', globalName: 'TN', logLevel: 'silent',
  });
  const br = await chromium.launch();
  const page = await br.newPage();
  await page.setContent('<html><body></body></html>');
  await page.addScriptTag({ content: kq.outputFiles[0].text });
  const ra = await page.evaluate(async () => {
    const taoAnh = (w, h, ve, kieu) => new Promise((xong) => {
      const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
      ve(cv.getContext('2d'), w, h);
      cv.toBlob((b) => xong(new File([b], 'a.' + kieu.split('/')[1], { type: kieu })), kieu, 0.95);
    });
    const kichThuoc = async (blob) => { const bm = await createImageBitmap(blob); const r = [bm.width, bm.height]; bm.close(); return r; };
    const lamThu = async (ten, file) => {
      try {
        const r = await TN.thuNhoAnh(file);
        return { ten, goc: file.size, kieu: r.blob.type, byte: r.blob.size, cỡ: await kichThuoc(r.blob), dauDataUrl: r.dataUrl.slice(0, 22) };
      } catch (e) { return { ten, goc: file.size, loi: e.code || e.message }; }
    };
    const kq = [];
    // ảnh "chụp" 2000x1500, gradient + vài hình (đặc)
    kq.push(await lamThu('jpeg 2000x1500 đặc', await taoAnh(2000, 1500, (c, w, h) => { const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#c0392b'); g.addColorStop(1, '#f1c40f'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.beginPath(); c.arc(w / 2, h / 2, 400, 0, 7); c.fill(); }, 'image/jpeg')));
    // PNG nền trong suốt 800x600
    kq.push(await lamThu('png trong suốt 800x600', await taoAnh(800, 600, (c) => { c.clearRect(0, 0, 800, 600); c.fillStyle = '#c0392b'; c.beginPath(); c.arc(400, 300, 250, 0, 7); c.fill(); }, 'image/png')));
    // ảnh nhỏ 120x80 đặc → giữ cỡ
    kq.push(await lamThu('png đặc 120x80', await taoAnh(120, 80, (c) => { c.fillStyle = '#2c3e50'; c.fillRect(0, 0, 120, 80); }, 'image/png')));
    // nhiễu ngẫu nhiên 1200x1200 → quá chi tiết
    kq.push(await lamThu('nhiễu 1200x1200 (jpeg)', await taoAnh(1200, 1200, (c, w, h) => { const d = c.createImageData(w, h); for (let i = 0; i < d.data.length; i += 4) { d.data[i] = Math.random() * 255; d.data[i + 1] = Math.random() * 255; d.data[i + 2] = Math.random() * 255; d.data[i + 3] = 255; } c.putImageData(d, 0, 0); }, 'image/jpeg')));
    // HEIC giả + tệp hỏng
    kq.push(await lamThu('image/heic', new File([new Uint8Array(500)], 'a.heic', { type: 'image/heic' })));
    kq.push(await lamThu('png hỏng', new File([new Uint8Array(500)], 'a.png', { type: 'image/png' })));
    // taiLogo ghép thật: gui giả success
    const t = await TN.taiLogo(await taoAnh(800, 600, (c) => { c.fillStyle = '#16a085'; c.fillRect(0, 0, 800, 600); }, 'image/jpeg'), { gui: async (b) => ({ success: true, kieuGui: b.type, byteGui: b.size }) });
    kq.push({ ten: 'taiLogo + gui giả', ok: t.ok, dau: t.dataUrl && t.dataUrl.slice(0, 22) });
    return kq;
  });
  for (const r of ra) console.log(JSON.stringify(r));
  await br.close();
})().catch((e) => { console.log('SẬP', e.message); process.exit(1); });
