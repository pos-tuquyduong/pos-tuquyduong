#!/usr/bin/env node
/**
 * KHO-SUA-LOAT-1 F4 — chụp màn bằng Chromium (Playwright có sẵn ở máy) + kiểm HÀNH VI thật của bảng sửa loạt (ca S23b của kế hoạch): máy chủ THẬT
 * (server/index.js) trên kho TẠM (khuôn viec/KHO-THE-1/chup_f4.js — ketNoiKho trỏ file tạm, khoá ký phiên giả), dữ liệu dựng qua API thật.
 * Chụp ở 390 / 820 / 1.280 px: bảng sửa loạt (đang sửa) · hộp xem lại · thẻ có "Nhật ký sửa" · màn Nhà cung cấp · "Ai được làm gì" nhóm Kho; đo tràn
 * ngang (scrollWidth − clientWidth). Ở 390 px kiểm thêm: Lưu mờ khi chưa có lý do / bấm chip thì bật · người khác vừa sửa → 409, dòng tô đỏ, ô đang sửa
 * CÒN · bấm thoát bảng khi còn ô chưa lưu → hộp hỏi · "Bỏ hết" trả ô + tick về như lúc mở · dữ liệu cũ có khoảng trắng thừa không chạm thì không gửi (thẻ, màn NCC)
 * · Tồn kho hiện ngưỡng theo đơn vị hiện. Sai một kiểm hành vi → thoát 1. Không đụng data/, Turso. Chạy ở GỐC kho:
 *     node viec/KHO-SUA-LOAT-1/chup_f4.js <thư mục ra ảnh>
 */
const fs = require('fs');
const os = require('os');
const path = require('path');

const GOC = path.join(__dirname, '..', '..');
const RA = path.resolve(process.argv[2] || path.join(os.tmpdir(), 'chup_khosualoat1'));
const THU = fs.mkdtempSync(path.join(os.tmpdir(), 'chup_khosualoat1_'));
const FILE_KHO = path.join(THU, 'kho.db');
const CONG = 3998;
fs.mkdirSync(RA, { recursive: true });

const duongKN = require.resolve(path.join(GOC, 'server', 'ketNoiKho.js'));
require.cache[duongKN] = { id: duongKN, filename: duongKN, loaded: true,
  exports: { laMayThu: () => true, cauHinhTurso: () => ({ laMayThu: true, cauHinh: { url: 'file:' + FILE_KHO } }), diaChiSX: () => '', FILE_THU: FILE_KHO } };
process.env.JWT_SECRET = 'chup_khosualoat1_' + Date.now();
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
  const nhom2 = await goi('POST', '/kho/nhom', { ten: 'Rau củ quả' });
  const lo = await goi('POST', '/kho/nha-cung-cap', { ten: 'Lãn Ông', sdt: '0901234567' });
  const cho = await goi('POST', '/kho/nha-cung-cap', { ten: 'Chợ Mơ' });
  const nl = {};
  for (const [ten, n, c, gia] of [['Táo đỏ', nhom, lo, 180000], ['Kỷ tử', nhom, lo, 240000], ['Cà rốt', nhom2, cho, 22000], ['Cần tây', nhom2, cho, 35000],
    ['Táo tươi loại to nhập khẩu', nhom2, cho, 45000]]) {
    nl[ten] = (await goi('POST', '/kho/nguyen-lieu', { ten, don_vi: 'g', nhom_id: n.id, nha_cung_cap_id: c.id,
      nhap: { so: 1000, don_vi: 'g', gia, don_vi_gia: 'kg', han_ngay: 30, nha_cung_cap_id: c.id, ma_gui: 'c-' + ten } })).id;
  }
  const s1 = await goi('PUT', `/kho/nguyen-lieu/${nl['Táo đỏ']}`, { thay_doi: { gia_nhap: { cu: 180000, moi: 189000 } }, ly_do: 'Nhà cung cấp đổi giá' });
  await goi('PUT', `/kho/nguyen-lieu/${nl['Táo đỏ']}`, { thay_doi: { nhom_id: { cu: nhom.id, moi: nhom2.id } }, ly_do: 'Xếp lại nhóm' });
  await goi('PUT', `/kho/nha-cung-cap/${cho.id}`, { thay_doi: { sdt: { cu: null, moi: '0987654321' } }, ly_do: 'Đổi số' });
  await goi('POST', '/kho/nha-cung-cap', { ten: 'Số cũ thừa dấu cách', sdt: '0901 ' });   // dữ liệu cũ: SĐT ghi thô có dấu cách cuối
  // vòng soát 3: nguyên liệu tên cũ có khoảng trắng thừa (dữ liệu cũ — ghi thẳng CSDL, API gọn tên) + ngưỡng Táo đỏ 2 kg để Tồn kho hiện "dưới tối thiểu"
  const gung = (await goi('POST', '/kho/nguyen-lieu', { ten: 'Gừng', don_vi: 'g', nhom_id: nhom2.id })).id;
  await require(path.join(GOC, 'server', 'database.js')).run("UPDATE kho_nguyen_lieu SET ten = 'Gừng  ' WHERE id = ?", [gung]);
  await goi('PUT', `/kho/nguyen-lieu/${nl['Táo đỏ']}`, { thay_doi: { ton_toi_thieu: { cu: null, moi: 2 } }, ly_do: 'Đặt ngưỡng' });
  log(`dữ liệu: sửa giá ${s1.status}`);

  const { chromium } = require('playwright');
  const tr = await chromium.launch();
  const kq = [];
  const hv = [];
  for (const rong of [390, 820, 1280]) {
    const pg = await tr.newPage({ viewport: { width: rong, height: 900 }, deviceScaleFactor: 1 });
    await pg.addInitScript((t) => localStorage.setItem('pos_token', t), ma);
    const chup = async (ten) => {
      await pg.waitForTimeout(700);
      const t = await pg.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      await pg.screenshot({ path: path.join(RA, `${ten}_${rong}.png`), fullPage: true });
      kq.push(`${ten} ${rong} px: tràn ngang ${t} px`);
    };
    const thietLap = async (tab) => {
      await pg.goto(`${MC}/kho`);
      await pg.getByRole('button', { name: 'Thiết lập', exact: true }).click();
      await pg.getByRole('button', { name: tab, exact: true }).click();
    };
    await thietLap('Nguyên liệu');
    await pg.getByRole('button', { name: 'Sửa hàng loạt' }).click();
    await pg.getByLabel('Chọn Kỷ tử').check();
    await pg.getByLabel('Chọn Cà rốt').check();
    await pg.getByLabel('Phần trăm').fill('5');
    await pg.getByRole('button', { name: 'Áp', exact: true }).click();
    await pg.getByLabel('Hạn dùng (ngày) Cần tây').fill('7');
    await chup('bang_sua');
    if (rong === 390) {
      const giaKy = await pg.getByLabel('Giá hiện hành Kỷ tử').inputValue();
      hv.push([`Áp +5%: Kỷ tử 240.000 → ${giaKy} (đúng 252000)`, giaKy === '252000']);
      await pg.getByRole('button', { name: 'Bỏ hết' }).click();
      const boHet = [await pg.getByLabel('Giá hiện hành Kỷ tử').inputValue(), await pg.getByText('Chưa sửa ô nào').count(), await pg.getByLabel('Chọn Kỷ tử').isChecked()];
      hv.push([`Bỏ hết: Kỷ tử về ${boHet[0]} (đúng 240000) · "Chưa sửa ô nào" ${boHet[1]} · tick Kỷ tử ${boHet[2]} (đúng false)`, boHet[0] === '240000' && boHet[1] === 1 && !boHet[2]]);
      await pg.getByLabel('Chọn Kỷ tử').check();
      await pg.getByLabel('Chọn Cà rốt').check();
      await pg.getByRole('button', { name: 'Áp', exact: true }).click();
      await pg.getByLabel('Hạn dùng (ngày) Cần tây').fill('7');
    }
    await pg.getByRole('button', { name: 'Xem lại & lưu' }).click();
    const nutLuu = pg.getByRole('dialog').getByRole('button', { name: 'Lưu', exact: true });
    const moTruoc = await nutLuu.isDisabled();
    await pg.getByRole('button', { name: 'Nhà cung cấp đổi giá', exact: true }).click();
    const moSau = await nutLuu.isDisabled();
    await chup('hop_xem_lai');
    if (rong === 390) {
      hv.push([`Lưu mờ khi chưa có lý do: ${moTruoc} · bấm chip → mờ: ${moSau} (đúng: true · false)`, moTruoc === true && moSau === false]);
      // người khác vừa sửa Cà rốt → Lưu phải ra 409, dòng tô đỏ, ô đang sửa còn
      await goi('PUT', `/kho/nguyen-lieu/${nl['Cà rốt']}`, { thay_doi: { gia_nhap: { cu: 22000, moi: 25000 } }, ly_do: 'người khác' });
      await nutLuu.click();
      await pg.waitForTimeout(800);
      const doDo = await pg.locator('tr.loi').count();
      const conO = await pg.getByLabel('Hạn dùng (ngày) Cần tây').inputValue();
      const nutTai = await pg.getByRole('button', { name: 'Tải lại để thấy số mới' }).count();
      hv.push([`409 người khác vừa sửa: dòng tô đỏ ${doDo} (đúng 1) · ô Hạn Cần tây còn "${conO}" (đúng 7) · có nút tải lại: ${nutTai}`, doDo === 1 && conO === '7' && nutTai === 1]);
      await chup('bao_409');
      await pg.getByRole('button', { name: 'Xong (thoát bảng)' }).click();
      const hoi = await pg.getByRole('dialog', { name: 'Chưa lưu thay đổi' }).count();
      hv.push([`thoát bảng khi còn ô chưa lưu → hộp hỏi: ${hoi} (đúng 1)`, hoi === 1]);
      const sw = await pg.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
      hv.push([`390 px scrollWidth ${sw[0]} / bề rộng ${sw[1]}`, sw[0] === sw[1]]);
      await pg.getByRole('button', { name: 'Ở lại' }).click();
    } else {
      await nutLuu.click();
      await pg.waitForTimeout(800);
    }
    await pg.goto(`${MC}/kho`);
    await pg.getByRole('button', { name: 'Tồn kho', exact: true }).click();
    if (rong === 390) {   // vòng soát 3: Tồn kho vẽ ngưỡng theo đơn vị HIỆN (Táo đỏ ngưỡng 2 kg → "2.000 g")
      await pg.waitForTimeout(600);
      const nguongTon = await pg.getByText(/dưới tối thiểu 2\.000 g/).count();
      hv.push([`Tồn kho: Táo đỏ ngưỡng 2 kg hiện "dưới tối thiểu 2.000 g": ${nguongTon} (đúng ≥ 1)`, nguongTon >= 1]);
      // vòng soát 3: thẻ — tên cũ "Gừng  " không chạm, chỉ đổi nhóm → hộp xem lại CHỈ một dòng Nhóm
      await pg.getByText('Gừng', { exact: true }).first().click();
      await pg.getByRole('button', { name: 'Sửa nguyên liệu' }).click();
      await pg.getByRole('group', { name: 'Nhóm' }).getByRole('button', { name: 'Dược liệu', exact: true }).click();
      await pg.getByRole('button', { name: 'Lưu', exact: true }).first().click();
      const dongThe = await pg.getByRole('dialog').locator('li').allTextContents();
      hv.push([`thẻ tên cũ "Gừng  ", chỉ đổi nhóm → hộp xem lại ${dongThe.length} dòng: ${dongThe.join(' | ')} (đúng 1 dòng Nhóm)`, dongThe.length === 1 && /Nhóm/.test(dongThe[0])]);
      await pg.getByRole('dialog').getByRole('button', { name: 'Quay lại' }).click();
      await pg.goto(`${MC}/kho`);
      await pg.getByRole('button', { name: 'Tồn kho', exact: true }).click();
    }
    await pg.getByText('Táo đỏ', { exact: true }).first().click();
    await pg.getByText('Nhật ký sửa').scrollIntoViewIfNeeded();
    await chup('the_nhat_ky');
    await thietLap('Nhà cung cấp');
    if (rong === 390) {   // vòng soát 2: chỉ sửa Ghi chú của NCC có SĐT cũ "0901 " → hộp xem lại CHỈ một dòng (không gửi kèm SĐT không chạm)
      const the = pg.locator('.kho-the', { hasText: 'Số cũ thừa dấu cách' });
      await the.getByRole('button', { name: 'Sửa', exact: true }).click();
      await pg.getByLabel('Ghi chú', { exact: true }).fill('giao sáng');
      await pg.getByRole('button', { name: 'Lưu', exact: true }).first().click();
      const dongXem = await pg.getByRole('dialog').locator('li').allTextContents();
      hv.push([`NCC SĐT cũ "0901 ", chỉ sửa ghi chú → hộp xem lại ${dongXem.length} dòng: ${dongXem.join(' | ')} (đúng 1 dòng Ghi chú)`, dongXem.length === 1 && /Ghi chú/.test(dongXem[0])]);
      await pg.getByRole('button', { name: 'Quay lại' }).click();
      await thietLap('Nhà cung cấp');
    }
    await pg.getByRole('button', { name: 'Nhật ký' }).last().click();
    await chup('nha_cung_cap');
    await pg.goto(`${MC}/settings?the=permissions`);
    await chup('ai_duoc_lam_gi');
    await pg.close();
  }
  await tr.close();
  log(hv.map(([chu, dung]) => `${dung ? '✓' : '✗'} ${chu}`).join('\n'));
  log(kq.join('\n'));
  log(`ảnh: ${RA}`);
  fs.rmSync(THU, { recursive: true, force: true });
  process.exit(kq.some((x) => !/tràn ngang 0 px$/.test(x)) || hv.some(([, dung]) => !dung) ? 1 : 0);   // vòng soát 1: kiểm hành vi cũng là phép, không chỉ in
}
main().catch((e) => { console.error('LỖI', e.message); fs.rmSync(THU, { recursive: true, force: true }); process.exit(2); });
