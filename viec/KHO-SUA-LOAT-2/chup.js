#!/usr/bin/env node
/**
 * KHO-SUA-LOAT-2 D2 — chụp màn bằng Chromium (Playwright có sẵn ở máy) + kiểm HÀNH VI thật của bảng sửa loạt: máy chủ THẬT (server/index.js) trên kho
 * TẠM (khuôn viec/KHO-SUA-LOAT-1/chup_f4.js — ketNoiKho trỏ file tạm, khoá ký phiên giả), dữ liệu dựng qua API thật.
 * Chụp ở 390 / 820 / 1.280 px: bảng sửa (ô "Đang có" đã gõ, ô chọn tất cả một phần, "Tên ▼") · hộp xem lại; đo tràn ngang. Ở 390 px kiểm thêm:
 * chọn tất cả ở nhóm Rau củ quả chỉ tick rau củ quả (dòng ẩn không bị tick) · dấu "–" khi một phần · bấm lại bỏ hết · gõ "Đang có" → ô vàng · bấm "Tên"
 * Z→A / A→Z, ô đang gõ còn · chọn ô sắp xếp → mất mũi tên · lưu 2 dòng một lý do → tồn mới + Diễn biến · tồn đổi (huỷ phiếu) → 409, dòng đỏ, ô giữ.
 * Sai một kiểm → thoát 1. Không đụng data/, Turso. Chạy ở GỐC kho:
 *     node viec/KHO-SUA-LOAT-2/chup.js <thư mục ra ảnh>
 */
const fs = require('fs');
const os = require('os');
const path = require('path');

const GOC = path.join(__dirname, '..', '..');
const RA = path.resolve(process.argv[2] || path.join(os.tmpdir(), 'chup_khosualoat2'));
const THU = fs.mkdtempSync(path.join(os.tmpdir(), 'chup_khosualoat2_'));
const FILE_KHO = path.join(THU, 'kho.db');
const CONG = 3997;
fs.mkdirSync(RA, { recursive: true });

const duongKN = require.resolve(path.join(GOC, 'server', 'ketNoiKho.js'));
require.cache[duongKN] = { id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO } };
process.env.JWT_SECRET = 'chup_khosualoat2_' + Date.now();
process.env.PORT = String(CONG);
process.env.NODE_ENV = 'production';

async function main() {
  const log = console.log;
  console.log = () => {};
  require(path.join(GOC, 'server', 'index.js'));
  const MC = `http://localhost:${CONG}`;
  let dn = null;
  for (let i = 0; i < 60 && !dn?.token; i++) {
    await new Promise((ok) => setTimeout(ok, 500));
    dn = await fetch(`${MC}/api/pos/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'admin', password: 'admin123' }) }).then((r) => r.json()).catch(() => null);
  }
  console.log = log;
  const ma = dn.token;
  const goi = async (m, u, b) => { const r = await fetch(`${MC}/api/pos${u}`, { method: m, headers: { Authorization: 'Bearer ' + ma, 'Content-Type': 'application/json' },
    body: b ? JSON.stringify(b) : undefined }); return { ...(await r.json().catch(() => ({}))), status: r.status }; };
  const nhom = await goi('POST', '/kho/nhom', { ten: 'Dược liệu' });
  const rau = await goi('POST', '/kho/nhom', { ten: 'Rau củ quả' });
  const nl = {};
  for (const [ten, n, so] of [['Táo đỏ', nhom, 3000], ['Kỷ tử', nhom, 500], ['Cà rốt', rau, 2000], ['Cần tây', rau, 1500], ['Gừng', rau, 800]]) {
    nl[ten] = await goi('POST', '/kho/nguyen-lieu', { ten, don_vi: 'g', nhom_id: n.id, nhap: { so, don_vi: 'g', gia: 100000, don_vi_gia: 'kg', ma_gui: 'c-' + ten } });
  }
  const tonCua = async (ten) => (await goi('GET', '/kho/ton')).nguyen_lieu.find((x) => x.id === nl[ten].id)?.ton_hien;

  const { chromium } = require('playwright');
  const tr = await chromium.launch();
  const kq = [];
  const hv = [];
  hv.push = function (...a) { log('  … ' + a.map(([c, d]) => `${d ? '✓' : '✗'} ${c}`).join(' ')); return Array.prototype.push.apply(this, a); };   // in ngay: kịch bản dừng giữa chừng vẫn thấy bước đã qua
  for (const rong of [390, 820, 1280]) {
    const pg = await tr.newPage({ viewport: { width: rong, height: 900 }, deviceScaleFactor: 1 });
    await pg.addInitScript((t) => localStorage.setItem('pos_token', t), ma);
    const chup = async (ten) => {
      await pg.waitForTimeout(600);
      const t = await pg.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      await pg.screenshot({ path: path.join(RA, `${ten}_${rong}.png`), fullPage: true });
      kq.push(`${ten} ${rong} px: tràn ngang ${t} px`);
    };
    await pg.goto(`${MC}/kho`);
    await pg.getByRole('button', { name: 'Thiết lập', exact: true }).click();
    await pg.getByRole('button', { name: 'Nguyên liệu', exact: true }).click();
    await pg.getByRole('button', { name: 'Sửa hàng loạt' }).click();
    const tatCa = pg.getByLabel('Chọn tất cả dòng đang hiện');
    const tenDau = async () => (await pg.locator('tbody tr').first().getByRole('textbox').first().inputValue());
    if (rong === 390) {
      await pg.getByRole('button', { name: 'Rau củ quả', exact: true }).click();
      await tatCa.check();
      const tick = [await pg.getByLabel('Chọn Cà rốt').isChecked(), await pg.getByLabel('Chọn Cần tây').isChecked(), await pg.getByLabel('Chọn Gừng').isChecked()];
      await pg.getByRole('button', { name: 'Tất cả', exact: true }).click();
      const an = [await pg.getByLabel('Chọn Táo đỏ').isChecked(), await pg.getByLabel('Chọn Kỷ tử').isChecked()];
      const motPhan = await tatCa.evaluate((e) => e.indeterminate);
      hv.push([`chọn tất cả ở Rau củ quả: rau ${tick} (đúng true×3) · Dược liệu (ẩn lúc bấm) ${an} (đúng false×2) · ở Tất cả hiện "–" ${motPhan}`,
        tick.every(Boolean) && !an.some(Boolean) && motPhan === true]);
      await tatCa.click();
      const het = await pg.getByLabel('Chọn Táo đỏ').isChecked();
      await tatCa.click();
      const bo = await Promise.all(['Táo đỏ', 'Cà rốt'].map((t) => pg.getByLabel(`Chọn ${t}`).isChecked()));
      hv.push([`bấm khi một phần → tick hết (Táo đỏ ${het}); bấm lại → bỏ hết ${bo}`, het === true && !bo.some(Boolean)]);
      await pg.getByRole('button', { name: 'Tên', exact: true }).click();
      const za = await tenDau();
      await pg.getByLabel('Đang có Kỷ tử').fill('400');
      await pg.getByRole('button', { name: 'Tên ▼' }).click();
      const az = await tenDau();
      const conO = await pg.getByLabel('Đang có Kỷ tử').inputValue();
      hv.push([`bấm Tên: Z→A dòng đầu "${za}" (đúng Táo đỏ) · bấm lại A→Z "${az}" (đúng Cà rốt) · ô đang gõ Kỷ tử còn "${conO}"`, za === 'Táo đỏ' && az === 'Cà rốt' && conO === '400']);
      await pg.getByLabel('Sắp xếp').selectOption('ton');
      const muiTen = await pg.getByRole('button', { name: /Tên [▲▼]/ }).count();
      hv.push([`chọn ô sắp xếp → mất mũi tên: ${muiTen} (đúng 0)`, muiTen === 0]);
      await pg.getByRole('button', { name: 'Bỏ hết' }).click();
    }
    await pg.getByRole('button', { name: /^Tên/ }).click();   // ảnh có mũi tên
    await pg.getByLabel('Đang có Táo đỏ').fill(rong === 390 ? '2500' : String(2000 + rong / 10));   // mỗi cỡ màn một số (cỡ trước đã lưu số của nó)
    await pg.getByLabel('Đang có Kỷ tử').fill(rong === 390 ? '450' : String(300 + rong / 10));
    await pg.getByLabel('Chọn Cà rốt').check();
    if (rong === 390) {
      const vang = await pg.getByLabel('Đang có Táo đỏ').evaluate((e) => e.classList.contains('doi'));
      hv.push([`ô "Đang có" đã gõ tô vàng: ${vang}`, vang]);
    }
    await chup('bang_sua');
    await pg.getByRole('button', { name: 'Xem lại & lưu' }).click();
    await pg.getByLabel('Lý do (bắt buộc)').fill('Kiểm kê đầu kỳ');
    await chup('hop_xem_lai');
    const dong = await pg.getByRole('dialog').locator('li').allTextContents();
    if (rong === 390) {
      hv.push([`hộp xem lại: ${dong.join(' | ')} (đúng 2 dòng "Đang có")`, dong.length === 2 && dong.every((d) => /Đang có/.test(d)) && dong.some((d) => /3\.000 g → .*2\.500 g/.test(d))]);
      await pg.getByRole('dialog').getByRole('button', { name: 'Lưu', exact: true }).click();
      await pg.waitForTimeout(900);
      const tA = await tonCua('Táo đỏ'), tK = await tonCua('Kỷ tử');
      const db = await goi('GET', '/kho/dien-bien');
      const dbCt = JSON.stringify(db).includes('2 nguyên liệu: Táo đỏ 3 → 2.5; Kỷ tử 0.5 → 0.45 (Kiểm kê đầu kỳ)');
      hv.push([`lưu: Táo đỏ ${tA} g (đúng 2500) · Kỷ tử ${tK} g (đúng 450) · Diễn biến dòng chỉnh tay ${dbCt}`, Math.abs(tA - 2500) < 1e-6 && Math.abs(tK - 450) < 1e-6 && dbCt]);
      // tồn đổi giữa chừng: gõ Cần tây, rồi huỷ phiếu nhận của nó → 409 KHO_TON_DOI, dòng đỏ, ô còn
      await pg.getByLabel('Đang có Cần tây').fill('1200');
      await goi('POST', `/kho/phieu/${nl['Cần tây'].phieu_id}/huy`, { ly_do: 'nhập nhầm' });
      await pg.getByRole('button', { name: 'Xem lại & lưu' }).click();
      await pg.getByLabel('Lý do (bắt buộc)').fill('Kiểm kê đầu kỳ');
      await pg.getByRole('dialog').getByRole('button', { name: 'Lưu', exact: true }).click();
      await pg.waitForTimeout(900);
      const doDo = await pg.locator('tr.loi').count();
      const conC = await pg.getByLabel('Đang có Cần tây').inputValue();
      const nutTai = await pg.getByRole('button', { name: 'Tải lại để thấy số mới' }).count();
      hv.push([`409 tồn đổi: dòng đỏ ${doDo} (đúng 1) · ô Cần tây còn "${conC}" (đúng 1200) · nút tải lại ${nutTai}`, doDo === 1 && conC === '1200' && nutTai === 1]);
      await chup('bao_409');
    }
    await pg.close();
  }
  await tr.close();
  log(hv.map(([chu, dung]) => `${dung ? '✓' : '✗'} ${chu}`).join('\n'));
  log(kq.join('\n'));
  log(`ảnh: ${RA}`);
  fs.rmSync(THU, { recursive: true, force: true });
  process.exit(kq.some((x) => !/tràn ngang 0 px$/.test(x)) || hv.some(([, dung]) => !dung) ? 1 : 0);
}
main().catch((e) => { console.error('LỖI', e.message); fs.rmSync(THU, { recursive: true, force: true }); process.exit(2); });
