#!/usr/bin/env node
/**
 * TU-THU-1 (soát vòng 2) — bài thử phép "bài nạp gia_lap/chay.js chạy với môi trường sạch MT_SACH" của kiem_tra_truoc_khi_giao.js.
 * Cắt hàm thieuMtSach THẬT giữa hai mốc `// MT-SACH-KHOA: bat` / `het` (cùng cách thu_gia_lap.js cắt chayBaiThat), chạy trên nguồn
 * thật và nguồn giả. Chạy ở gốc kho (hoặc bản sao đột biến): `node viec/TU-THU-1/thu_khoa_mt.js`. Dòng tổng: "x đạt · y hỏng".
 */
const fs = require('fs');
const os = require('os');
const path = require('path');

const GOC = process.cwd();
const kt = fs.readFileSync(path.join(GOC, 'kiem_tra_truoc_khi_giao.js'), 'utf8');
const m = kt.match(/\/\/ MT-SACH-KHOA: bat\n([\s\S]*?)\/\/ MT-SACH-KHOA: het/);
const thieuMtSach = m ? new Function('fs', 'path', m[1] + '\nreturn thieuMtSach;')(fs, path) : null;

// kho giả: ba bài — nạp gia_lap, nạp tu_thu (gián tiếp), không nạp gì
const gia = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_khoa_mt_'));
process.on('exit', () => fs.rmSync(gia, { recursive: true, force: true }));
fs.mkdirSync(path.join(gia, 'cong_cu', 'x'), { recursive: true });
fs.writeFileSync(path.join(gia, 'cong_cu/x/nap_gl.js'), "const { main } = require(path.join(GOC, 'cong_cu', 'gia_lap', 'chay.js'));\n");
fs.writeFileSync(path.join(gia, 'cong_cu/x/nap_tt.js'), "const { laNoiBo } = require('../tu_thu/chay');\n");
fs.writeFileSync(path.join(gia, 'cong_cu/x/khong.js'), "const bc = require('./bao_cao');\n");

let dat = 0, hong = 0;
function ca(ma, ten, mong, that) {
  const ok = JSON.stringify(mong) === JSON.stringify(that);
  if (ok) dat++; else hong++;
  console.log(`  ${ok ? '✓' : '✗'} ${ma} ${ten}${ok ? '' : ` — mong ${JSON.stringify(mong)}, thật ${JSON.stringify(that)}`}`);
}
const thu = (nguon) => (thieuMtSach ? thieuMtSach(nguon, gia) : ['(không cắt được hàm thieuMtSach giữa hai mốc)']);

console.log('Phép MT_SACH của kiem_tra_truoc_khi_giao.js (hàm thật, cắt giữa hai mốc)');
ca('M1', 'nguồn THẬT của kiem_tra_truoc_khi_giao.js, kho thật → không thiếu chỗ nào',
  [], thieuMtSach ? thieuMtSach(kt, GOC) : ['(không cắt được)']);
ca('M2', "gọi thẳng chayBaiThat('<bài nạp gia_lap>') không MT_SACH → THIẾU", ['cong_cu/x/nap_gl.js'],
  thu("chayBaiThat('cong_cu/x/nap_gl.js');\n"));
ca('M3', 'bài nạp gia_lap trong MẢNG của vòng for → THIẾU (đường gọi phổ biến nhất của bộ kiểm)', ['cong_cu/x/nap_gl.js'],
  thu("for (const bai of ['cong_cu/x/khong.js', 'cong_cu/x/nap_gl.js']) chayBaiThat(bai, MT_SACH);\n"));
ca('M4', 'bài nạp tu_thu/chay (gián tiếp gia_lap) với env khác MT_SACH → THIẾU', ['cong_cu/x/nap_tt.js'],
  thu("chayBaiThat('cong_cu/x/nap_tt.js', {});\n"));
ca('M5', 'tên gần giống MT_SACHX → THIẾU', ['cong_cu/x/nap_gl.js'], thu("chayBaiThat('cong_cu/x/nap_gl.js', MT_SACHX);\n"));
ca('M6', 'K5: bài nạp gia_lap ĐÚNG dạng + bài không nạp gì gọi không env → không chặn', [],
  thu("chayBaiThat('cong_cu/x/nap_gl.js', MT_SACH, 120000, true);\nchayBaiThat('cong_cu/x/khong.js');\nfor (const b of ['cong_cu/x/khong.js']) chayBaiThat(b);\n"));
console.log(`${dat} đạt · ${hong} hỏng`);
process.exit(hong ? 1 : 0);
