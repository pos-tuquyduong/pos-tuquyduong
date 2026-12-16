// GIO-O-1: ô chọn giờ (input type=time) đủ rộng để hiện cả "SA / CH" khi trình duyệt dùng kiểu 12 giờ.
// Chạy: node cong_cu/thu_GIOO1.js [--goc <thư mục>] — in "n đạt · m hỏng" + "SỐ CA: n", thoát 1 nếu có ca hỏng.
// --goc: đọc client/src/index.css + client/dist/assets/*.css từ thư mục khác (dot_bien.py dùng bản sao đã đột biến).
const fs = require('fs');
const path = require('path');
const iGoc = process.argv.indexOf('--goc');
const goc = iGoc > 0 ? path.resolve(process.argv[iGoc + 1]) : path.join(__dirname, '..');
let dat = 0, hong = 0;
const ca = (ten, ok) => { ok ? dat++ : hong++; console.log(`  ${ok ? '✓' : '✗'} ${ten}`); };

// Tìm luật input[type=time] { ... min-width: Xem ... } trong một chuỗi CSS → số em lớn nhất, hoặc 0.
function minWidthEm(css) {
  let max = 0;
  const re = /input\[type=["']?time["']?\]\s*\{([^}]*)\}/g;
  let m;
  while ((m = re.exec(css))) {
    const w = /min-width\s*:\s*([\d.]+)em/.exec(m[1]);
    if (w) max = Math.max(max, parseFloat(w[1]));
  }
  return max;
}

const src = fs.readFileSync(path.join(goc, 'client/src/index.css'), 'utf8');
ca('G1 client/src/index.css có luật input[type=time] { min-width ≥ 9em }', minWidthEm(src) >= 9);

const thuMucAsset = path.join(goc, 'client/dist/assets');
const cssDist = fs.readdirSync(thuMucAsset).filter((f) => f.endsWith('.css')).map((f) => fs.readFileSync(path.join(thuMucAsset, f), 'utf8')).join('\n');
ca('G2 client/dist (bản quầy đang chạy) cũng có luật đó — đã build lại', minWidthEm(cssDist) >= 9);

// G3: hàm đo không nhận nhầm — luật không có min-width hoặc min-width nhỏ thì phải ra < 9
ca('G3 tự kiểm hàm đo: min-width 6em → không đạt', minWidthEm('input[type=time]{min-width:6em}') < 9);
ca('G4 tự kiểm hàm đo: chỉ có width → không đạt', minWidthEm('input[type=time]{width:110px}') < 9);

console.log(`  ${dat} đạt · ${hong} hỏng`);
console.log(`SỐ CA: ${dat + hong}`);
process.exit(hong ? 1 : 0);
