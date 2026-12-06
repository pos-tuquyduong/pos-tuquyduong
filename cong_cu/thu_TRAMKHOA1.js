#!/usr/bin/env node
/**
 * THỬ TRAM-KHOA-1 — trạm Windows đọc được khoá đã lưu (khay.ps1) + báo rõ lý do khi không đọc được.
 *
 *  Chạy ở GỐC kho POS:   node cong_cu/thu_TRAMKHOA1.js
 *  Bản đột biến:         node cong_cu/thu_TRAMKHOA1.js --goc <thư mục có tram_in/>   (viec/TRAM-KHOA-1/dot_bien.py dùng)
 *
 *  [K] tĩnh: PowerShell KHÔNG chạy được trên Linux (và DPAPI chỉ có trên Windows) → khay.ps1 + cai_tram_in.cmd chỉ DÒ CHUỖI, mỗi ca có đột biến
 *      trong viec/TRAM-KHOA-1/dot_bien.py (K3: phép dò chuỗi không có đột biến thì không chứng minh gì). CHƯA KIỂM: chạy thật trên Windows (A4, chủ quán).
 *  [R] chạy thật tram_in.js (node) với khoá qua stdin: khoá rỗng / sai mẫu → thoát 3 + trang_thai.json có lý do; khoá có CRLF / khoảng trắng → vẫn nhận.
 *  Không đụng mạng thật (POS giả = cổng đóng), kho, máy chủ.
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');

const iG = process.argv.indexOf('--goc');
const GOC = iG > 0 ? path.resolve(process.argv[iG + 1]) : path.join(__dirname, '..');

let dat = 0;
let hong = 0;
function ca(ten, dung, chiTiet) {
  if (dung) { dat++; return; }
  hong++;
  console.log(`  ✗ ${ten}${chiTiet === undefined ? '' : ' — ' + JSON.stringify(chiTiet)}`);
}
const docBuf = (t) => fs.readFileSync(path.join(GOC, 'tram_in', t));
const doc = (t) => docBuf(t).toString('utf8');
const ngu = (ms) => new Promise((r) => setTimeout(r, ms));
/** Thân hàm PowerShell `function <ten> { … }` (khuôn tệp: dòng đóng `}` nằm sát lề trái). Không có → ''. */
const thanHam = (src, ten) => new RegExp(`function ${ten.replace(/-/g, '\\-')}(?:\\([^)]*\\))? \\{[\\s\\S]*?\\n\\}`).exec(src)?.[0] || '';
const viTri = (src, mau) => { const i = typeof mau === 'string' ? src.indexOf(mau) : src.search(mau); return i < 0 ? Infinity : i; };

const LOI_RONG = 'Khoa tram rong - xoa khoa.txt roi cai lai';
const LOI_MAU = 'Khoa tram sai mau (co khoang trang hoac dai hon 200 ky tu) - xoa khoa.txt roi cai lai';

/** Chạy tram_in.js THẬT: khoá qua stdin, POS = cổng đóng. Trả { thoat (mã | null nếu còn chạy), tt (trang_thai.json) }; dừng tiến trình khi xong. */
async function chayTram(stdin, choDen) {
  const thuMuc = fs.mkdtempSync(path.join(os.tmpdir(), 'thu_tramkhoa_'));
  const p = spawn(process.execPath, [path.join(GOC, 'tram_in', 'tram_in.js'), 'http://127.0.0.1:1', thuMuc], { stdio: ['pipe', 'ignore', 'pipe'] });
  let thoat = null;
  let loi = '';
  p.stderr.on('data', (d) => { loi += d; });
  p.on('exit', (c) => { thoat = c; });
  p.stdin.end(stdin);
  const docTT = () => { try { return JSON.parse(fs.readFileSync(path.join(thuMuc, 'trang_thai.json'), 'utf8')); } catch { return {}; } };
  const bd = Date.now();
  while (!choDen(thoat, docTT()) && Date.now() - bd < 10000) await ngu(50);
  const kq = { thoat, tt: docTT(), loi };
  p.kill('SIGKILL');
  fs.rmSync(thuMuc, { recursive: true, force: true });
  return kq;
}

async function main() {
  // Dò chuỗi chỉ trên MÃ: bỏ dòng chú thích (# / rem) và đuôi " # …" — chú thích chứa đúng chữ cần dò không được làm bài xanh oan (soát vòng 1, K3).
  const khayTho = doc('khay.ps1');
  const khay = khayTho.replace(/^[ \t]*#.*$/gm, '').replace(/[ \t]#[^\n']*$/gm, '');
  const cmd = doc('cai_tram_in.cmd').replace(/^rem .*$/gim, '');
  const nodeJs = doc('tram_in.js');
  console.log('[K] Tĩnh: khay.ps1 + cai_tram_in.cmd (PowerShell không chạy được ở đây — CHƯA KIỂM chạy thật)');

  const docKhoa = thanHam(khay, 'Doc-Khoa');
  const moTram = thanHam(khay, 'Mo-Tram');
  const baoLoi = thanHam(khay, 'Bao-KhoaLoi');
  const dungTram = thanHam(khay, 'Dung-Tram');
  ca('K0 khay.ps1 có đủ các hàm Doc-Khoa · Mo-Tram · Bao-KhoaLoi · Dung-Tram', !!(docKhoa && moTram && baoLoi && dungTram), [!!docKhoa, !!moTram, !!baoLoi, !!dungTram]);

  // A1 — đọc chịu CRLF / khoảng trắng cuối tệp (chủ quán đo trên máy thật 05.12: bỏ Trim thì ConvertTo-SecureString ném "Input string was not in a correct format")
  ca('K1 Doc-Khoa: ".Trim() | ConvertTo-SecureString -ErrorAction Stop" (khoá có CRLF / khoảng trắng cuối vẫn giải được; lỗi giải mã là lỗi bắt được)', /\.Trim\(\) \| ConvertTo-SecureString -ErrorAction Stop/.test(docKhoa));
  // Khoá dán thừa dấu cách: node cắt (tram_in.js .trim()) rồi mới kiểm mẫu → khay phải cắt TRƯỚC khi kiểm mẫu, nếu không chặn oan luồng cũ vẫn chạy (soát vòng 1, K5)
  ca('K13 Doc-Khoa cắt khoảng trắng của khoá SAU khi giải mã và TRƯỚC khi kiểm mẫu (cùng việc node làm)',
    viTri(docKhoa, '$khoa = $khoa.Trim()') < viTri(docKhoa, '$khoa -notmatch'), docKhoa.slice(0, 300));
  // soát vòng 2 (K3): mỗi dòng / giá trị trả về / chỗ ghi của hàm dùng chung cần ca "đúng thứ tự + đúng đích", không chỉ "chuỗi có mặt"
  ca('K17 Doc-Khoa đọc ĐÚNG tệp khoa.txt (cùng tên bộ cài ghi)', /\$tep = Join-Path \$Thu 'khoa\.txt'/.test(docKhoa) && /Join-Path \$d 'khoa\.txt'/.test(cmd));
  ca('K18 Mo-Tram trả $p (tiến trình node) và Bao-KhoaLoi không lẫn đầu ra (New-Item | Out-Null) — nếu không $Tram hỏng, Dung-Tram / hẹn giờ sai',
    /\n  return \$p\n\}$/.test(moTram) && /New-Item[^\n]*\| Out-Null/.test(baoLoi), [moTram.slice(-40), baoLoi]);
  ca('K19 thân Doc-Khoa không in / ghi gì ra ngoài (Write-Host · Write-Output · Out-File · Set-Content · Add-Content · echo) — khoá không lộ ra màn hình bộ cài hay tệp',
    !/Write-Host|Write-Output|Write-Error|Out-File|Set-Content|Add-Content|\becho\b/i.test(docKhoa), docKhoa);
  ca('K20 không đổi cách mã hoá (phiếu KHÔNG làm): khay.ps1 không dùng -AsPlainText / -Key / -SecureKey', !/-AsPlainText|-SecureKey|ConvertTo-SecureString[^\n]*-Key\b/.test(khay) && !/-AsPlainText|-SecureKey|-Key\b/.test(cmd));
  // soát vòng 3 (K3): thứ tự trong tệp script (hàm / biến phải có TRƯỚC chỗ gọi), cờ của lệnh con, danh sách TRẮNG cho thân Doc-Khoa
  ca('K4b lệnh đọc lại chạy khay.ps1 bằng "-NoProfile -ExecutionPolicy Bypass -File" (tiến trình con không thừa kế Bypass; Windows 10 mặc định chặn .ps1)',
    /& powershell\.exe -NoProfile -ExecutionPolicy Bypass -File \(Join-Path \$d 'khay\.ps1'\) -KiemKhoa;/.test(cmd));
  ca('K6b Doc-Khoa được định nghĩa TRƯỚC khối if ($KiemKhoa) (nếu không -KiemKhoa luôn thoát 1 và bộ cài không bao giờ xong)',
    viTri(khay, 'function Doc-Khoa') < viTri(khay, 'if ($KiemKhoa)'));
  const iMoDau = viTri(khay, '$Tram = Mo-Tram');
  ca('K15b $Du · $TepTT · Bao-KhoaLoi · Mo-Tram được định nghĩa TRƯỚC lần gọi Mo-Tram đầu tiên',
    viTri(khay, '$Du = Join-Path') < iMoDau && viTri(khay, '$TepTT = Join-Path') < iMoDau && viTri(khay, 'function Bao-KhoaLoi') < iMoDau && viTri(khay, 'function Mo-Tram') < iMoDau, iMoDau);
  ca('K7d Bao-KhoaLoi: đúng chữ ký "($ly)", tạo ĐÚNG thư mục $Du, ghi JSON qua ConvertTo-Json -Compress (ô hẹn giờ đọc được; không thì biểu tượng đỏ không bao giờ hiện)',
    /^function Bao-KhoaLoi\(\$ly\) \{/.test(baoLoi) && /New-Item -ItemType Directory -Force -Path \$Du \| Out-Null/.test(baoLoi) && /\$o \| ConvertTo-Json -Compress \| Set-Content -Path \$TepTT/.test(baoLoi), baoLoi);
  ca('K9b Dung-Tram chỉ tắt tiến trình CÒN CHẠY: "$script:Tram -and -not $script:Tram.HasExited"', /\$script:Tram -and -not \$script:Tram\.HasExited/.test(dungTram), dungTram);
  // danh sách trắng: các dòng chứa $khoa trong thân Doc-Khoa chỉ có đúng 4 dạng này — dòng trần / Write-Warning / [Console] / Tee-Object… đều làm số dòng lệch
  const dongKhoaTrongHam = docKhoa.split('\n').map((d) => d.trim()).filter((d) => /\$khoa\b/.test(d));
  const dangDuocPhep = [
    (d) => d === '$khoa = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($an))',
    (d) => d === '$khoa = $khoa.Trim()',
    (d) => d.startsWith("if ($khoa -notmatch '^\\S{1,200}$') { throw '") && d.endsWith("' }"),
    (d) => d === 'return $khoa',
  ];
  ca('K19b trong thân Doc-Khoa, các dòng có $khoa là ĐÚNG bốn dòng (gán từ DPAPI · Trim · kiểm mẫu · return) theo thứ tự — không dòng nào khác nhắc tới khoá',
    dongKhoaTrongHam.length === 4 && dangDuocPhep.every((f, i) => f(dongKhoaTrongHam[i])), dongKhoaTrongHam);
  ca('K14 Doc-Khoa trả đúng $khoa (không phải bản mã, không để trống)', /\n  return \$khoa\n\}$/.test(docKhoa), docKhoa.slice(-120));
  ca('K15 trạng thái ghi đúng du_lieu/trang_thai.json (cùng tệp node và ô hẹn giờ đọc)', /\$TepTT = Join-Path \$Du 'trang_thai\.json'/.test(khay)
    && /\$Du = Join-Path \$Thu 'du_lieu'/.test(khay));
  ca('K16 hẹn giờ vẫn bật lại node tự tắt ngang (chỉ khi $Tram khác null — khoá lỗi thì không lặp)', /if \(\$script:Tram\.HasExited\) \{ \$script:Tram = Mo-Tram \}/.test(khay));
  ca('K2 khay.ps1 chỉ giải khoá MỘT chỗ (trong Doc-Khoa), không còn đọc trần "Get-Content … -Raw | ConvertTo-SecureString"',
    (khay.match(/ConvertTo-SecureString/g) || []).length === 1 && /ConvertTo-SecureString/.test(docKhoa) && !/Get-Content[^\n]*-Raw\s*\|\s*ConvertTo-SecureString/.test(khay));
  ca('K3 bộ cài ghi khoa.txt KHÔNG kèm xuống dòng cuối (Set-Content … -NoNewline)', /ConvertFrom-SecureString \$k \| Set-Content[^;}\n]*-NoNewline/.test(cmd));

  // A1b — bộ cài đọc lại bằng CHÍNH hàm của khay (một vị từ — K4)
  const iLuu = viTri(cmd, 'ConvertFrom-SecureString');
  const iKiem = viTri(cmd, /khay\.ps1'\) -KiemKhoa/);
  const iLoiTat = viTri(cmd, 'CreateShortcut');
  ca('K4 bộ cài gọi "khay.ps1 -KiemKhoa" SAU dòng lưu khoá và TRƯỚC lối tắt Startup / chạy khay; nằm NGOÀI khối "nếu chưa có khoa.txt" (tệp đã có cũng được đọc lại)',
    iLuu < iKiem && iKiem < iLoiTat && /-NoNewline \};" \^\s*\n\s*"& powershell\.exe[^\n]*-KiemKhoa/.test(cmd), [iLuu, iKiem, iLoiTat]);
  const doanKiem = cmd.slice(iKiem, iLoiTat);
  ca('K5 đọc lại hỏng ($LASTEXITCODE ≠ 0) → xoá khoa.txt + báo "CAI KHONG THANH CONG - khoa khong doc lai duoc" + throw (cmd thoát ≠ 0, không báo Xong)',
    /if \(\$LASTEXITCODE -ne 0\) \{ Remove-Item/.test(doanKiem) && /Remove-Item \(Join-Path \$d 'khoa\.txt'\)/.test(doanKiem)
    && doanKiem.includes('CAI KHONG THANH CONG - khoa khong doc lai duoc') && /throw /.test(doanKiem), doanKiem.slice(0, 200));
  const khoiKiem = /if \(\$KiemKhoa\) \{[\s\S]*?\n\}/.exec(khay)?.[0] || '';
  ca('K6 khay.ps1 -KiemKhoa: tham số ở đầu tệp, đi qua Doc-Khoa, lỗi → exit 1, được → exit 0, và nằm TRƯỚC khi nạp WinForms',
    /^(#[^\n]*\n)*param\(\[switch\]\$KiemKhoa\)/.test(khayTho) && /try \{ \[void\]\(Doc-Khoa\) \} catch \{ Write-Host \$_\.Exception\.Message ; exit 1 \}\s*\n\s*exit 0\s*\n\}$/.test(khoiKiem)
    && viTri(khay, 'if ($KiemKhoa)') < viTri(khay, 'Add-Type'), khoiKiem);

  // A2 — lý do bằng lời thường vào trang_thai.json, biểu tượng đỏ, KHÔNG khởi động node với khoá rỗng
  ca('K7a Doc-Khoa nêu lý do từng trường hợp: tệp thiếu · tệp rỗng · DPAPI không giải được · khoá rỗng / sai mẫu',
    /if \(-not \(Test-Path \$tep\)\) \{ throw 'Khong thay tep khoa\.txt/.test(docKhoa)
    && /if \(-not \$raw -or -not \$raw\.Trim\(\)\) \{ throw 'Tep khoa\.txt rong/.test(docKhoa) && /\} catch \{ throw 'Khong giai ma duoc khoa\.txt/.test(docKhoa)
    && /if \(\$khoa -notmatch '\^\\S\{1,200\}\$'\) \{ throw '/.test(docKhoa), docKhoa.slice(0, 200));
  ca('K7b Mo-Tram: Doc-Khoa hỏng → Bao-KhoaLoi + return $null TRƯỚC khi khởi động node (không bao giờ đưa khoá rỗng vào node)',
    /try \{ \$khoa = Doc-Khoa \} catch \{ Bao-KhoaLoi \$_\.Exception\.Message ; return \$null \}/.test(moTram) && viTri(moTram, 'Doc-Khoa') < viTri(moTram, 'Process]::Start'), moTram.slice(0, 200));
  ca('K7c Bao-KhoaLoi ghi du_lieu/trang_thai.json: tram "chua_co_khoa" + loi_cuoi = lý do',
    /luc = \(Get-Date\)/.test(baoLoi) && /tram = 'chua_co_khoa'/.test(baoLoi) && /loi_cuoi = \$ly/.test(baoLoi) && /Set-Content[^\n]*\$TepTT/.test(baoLoi), baoLoi.slice(0, 200));
  ca('K8 ô hẹn giờ: tram "chua_co_khoa" → biểu tượng ĐỎ + chữ "Khoa tram loi - xoa khoa.txt roi cai lai"',
    /\$tt\.tram -eq 'chua_co_khoa'\) \{ \$icon = \$Do ; \$chu = 'Khoa tram loi - xoa khoa\.txt roi cai lai' \}/.test(khay));
  ca('K9 Dung-Tram chịu $Tram null (Mo-Tram có thể không mở được): menu "Khoi dong lai tram" không ném lỗi', /\$script:Tram -and /.test(dungTram), dungTram);

  // không lộ khoá
  const ngoaiDoc = khay.replace(docKhoa, '');
  const dongKhoa = ngoaiDoc.split('\n').filter((d) => /\$khoa\b/.test(d)).map((d) => d.trim());
  ca('K10a ngoài Doc-Khoa, $khoa chỉ có đúng 2 dòng: nhận từ Doc-Khoa + WriteLine vào stdin node (không in / ghi tệp / đưa vào lý do)',
    dongKhoa.length === 2 && /^try \{ \$khoa = Doc-Khoa \}/.test(dongKhoa[0]) && /^\$p\.StandardInput\.WriteLine\(\$khoa\)$/.test(dongKhoa[1]), dongKhoa);
  ca('K10b mọi lý do (throw) là chuỗi cố định — không nối biến nào', docKhoa.split('\n').filter((d) => /\bthrow\b/.test(d)).every((d) => !/\$/.test(d.replace(/-notmatch '[^']*'/, '').replace(/^\s*if \(.*?\) \{ throw/, 'throw'))),
    docKhoa.split('\n').filter((d) => /\bthrow\b/.test(d)));

  // một vị từ: mẫu khoá hợp lệ giống hệt ở PowerShell và ở node
  const mauPs = /-notmatch '([^']*)'/.exec(docKhoa)?.[1];
  const mauNode = /\/(\^\\S\{1,\d+\}\$)\/\.test\(khoa\)/.exec(nodeJs)?.[1];
  ca('K12 mẫu khoá hợp lệ ở Doc-Khoa (PowerShell) = mẫu ở tram_in.js (node) — một vị từ', !!mauPs && mauPs === mauNode, [mauPs, mauNode]);

  ca('K11a khay.ps1 chỉ chữ ASCII', docBuf('khay.ps1').every((b) => b < 128));
  ca('K11b cai_tram_in.cmd chỉ chữ ASCII', docBuf('cai_tram_in.cmd').every((b) => b < 128));

  console.log('[R] Chạy thật tram_in.js: khoá qua stdin');
  const roi = (thoat) => thoat !== null;
  const bat = [
    ['R1 stdin rỗng', '', LOI_RONG], ['R2 chỉ xuống dòng', '\n', LOI_RONG], ['R3 toàn khoảng trắng + CRLF', '   \r\n', LOI_RONG],
    ['R4 khoá có khoảng trắng giữa', 'zz9 qq7\n', LOI_MAU], ['R5 khoá 201 ký tự', `${'x'.repeat(201)}\n`, LOI_MAU],
  ];
  for (const [ten, vao, loiDung] of bat) {
    const r = await chayTram(vao, roi);
    ca(`${ten} → thoát 3, tram "chua_co_khoa", loi_cuoi = lời cố định (không chỉ im lặng)`, r.thoat === 3 && r.tt.tram === 'chua_co_khoa' && r.tt.loi_cuoi === loiDung && !!r.tt.luc,
      { thoat: r.thoat, tt: r.tt });
    ca(`${ten}: không lộ khoá ra trạng thái / stderr`, !JSON.stringify(r.tt).includes(vao.trim() || '\u0000') && !r.loi.includes(vao.trim() || '\u0000'));
  }
  // luồng hợp lệ (K5): khoá có CRLF / khoảng trắng bao quanh / đúng 200 ký tự vẫn được nhận → trạm chạy, POS đóng → "mat_mang"
  const nhan = (thoat, tt) => tt.tram === 'mat_mang' || thoat !== null;
  for (const [ten, vao] of [['R6 khoá có CRLF cuối', 'tram_dung_thu\r\n'], ['R7 khoá có khoảng trắng bao quanh + CRLF', '  tram_dung_thu  \r\n'], ['R8 khoá đúng 200 ký tự (biên trên)', `${'x'.repeat(200)}\n`]]) {
    const r = await chayTram(vao, nhan);
    ca(`${ten} → trạm nhận khoá (không báo chua_co_khoa), chạy tiếp`, r.thoat === null && r.tt.tram === 'mat_mang' && r.tt.loi_cuoi === null, { thoat: r.thoat, tt: r.tt });
  }
}

main().catch((e) => { console.log(`  ✗ Bài thử sập: ${e.stack}`); hong++; }).finally(() => {
  console.log(`\n${dat} đạt · ${hong} hỏng`);
  process.exit(hong ? 1 : 0);
});
