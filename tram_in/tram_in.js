/**
 * P17 — chương trình trạm in (chạy ẩn trên máy Windows ở quầy, khay.ps1 khởi động).
 *   node tram_in.js <địa chỉ POS> <thư mục dữ liệu>     — khoá trạm đọc từ dòng đầu của stdin (khay.ps1 giải DPAPI rồi đưa vào).
 *   Cờ CHỈ cho bài thử (tram_in/thu_tram.js, cong_cu/thu_TRAMMAC1.js): --cong-may=<cổng> --edge=<đường dẫn trình duyệt> --khong-hop-cat
 *   --arp=<tệp bảng ARP thay `arp -a`> --mang=<tệp cidr mạng của máy thay os.networkInterfaces()>
 * Vòng lặp: hỏi trạng thái từng máy in (mất kết nối mà đã học MAC → dò lại theo MAC, tim_may.js — TRAM-MAC-1) → POST /api/pos/in/may/nhan
 * (báo trạng thái + cặp IP / MAC máy in + nhận MỘT lệnh) → vẽ (ve.js) → in (may_in.js)
 * → POST /may/xong/:id. CHỈ gọi ra ngoài, không mở cổng nào. In lỗi → báo lỗi, KHÔNG tự in lại (luật 5 bản mẫu).
 * Trạng thái cho khay: <thư mục dữ liệu>/trang_thai.json.
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const M = require('./may_in');
const T = require('./tim_may');
const V = require('./ve');

const NHIP_TOI_DA_GIAY = 15;          // A3: báo trạng thái ít nhất 15 giây một lần
const NHIP_MAC_DINH_GIAY = 5;
const CHO_POS_MS = 15000;              // một lần gọi POS chờ tối đa chừng này
const CHO_SAU_IN_MS = 1500;           // in xong chờ chút rồi hỏi lại máy (hết giấy giữa chừng)
// Báo kết quả một lệnh: thử tối đa BAO_XONG_SO_LAN lần, cách nhau BAO_XONG_CHO_MS — xấu nhất 3 × 15 s + 2 × 2 s = 49 s. Máy chủ chờ một lệnh
// "đang in" 120 s (DANG_IN_TOI_DA_GIAY) → vẽ + in còn 71 s; thời gian vẽ thật CHƯA ĐO (giới hạn cứng của ve.js lớn hơn). Quá giờ thì máy chủ đã
// chuyển lệnh thành LỖI dù giấy có thể đã ra (người xem máy rồi mới bấm In lại — không tự in lại); lần báo sau nhận 409 — dừng.
const BAO_XONG_SO_LAN = 3;
const BAO_XONG_CHO_MS = 2000;
const DOC_ARP_MS = 60000;              // máy in đang trả lời: đọc ARP (học MAC / phát hiện máy khác ở IP đó) không dày hơn
// TRAM-GON-1: loại lệnh mới trạm này hiểu — báo mỗi lượt hỏi việc; POS chỉ giao lệnh học khổ khi thấy chữ này.
// TRAM-HOC-2: 'hoc_kho_cach' = hiểu du_lieu.cach của lệnh học khổ (may_in.js CACH_HOC_KHO) — POS chỉ gửi cách cho trạm báo chữ này.
const HO_TRO = ['hoc_kho', 'hoc_kho_cach'];

const [pos, thuMuc] = [String(process.argv[2] || '').replace(/\/+$/, ''), process.argv[3]];
const co = (ten) => process.argv.slice(4).find((a) => a.startsWith(`--${ten}=`))?.slice(ten.length + 3);
const CONG_MAY = Number(co('cong-may')) || M.CONG;
const TUY_EDGE = { exe: co('edge') || null, khongHopCat: process.argv.includes('--khong-hop-cat') };
const TEP_ARP = co('arp');
const TEP_MANG = co('mang');
if (!/^https?:\/\/[^\s/]+$/.test(pos) || !thuMuc) {
  console.error('Cách chạy: node tram_in.js <https://địa-chỉ-POS> <thư mục dữ liệu>  (khoá trạm qua stdin)');
  process.exit(2);
}
fs.mkdirSync(thuMuc, { recursive: true });

let khoa = '';
let cauHinh = { che_do: 2, ip: {}, nhip_giay: NHIP_MAC_DINH_GIAY };
let trinhDuyet = null;
const trangThai = { luc: null, tram: 'khoi_dong', may: {}, loi_cuoi: null };

const ghiTrangThai = (them) => {
  Object.assign(trangThai, them, { luc: new Date().toISOString() });
  try { fs.writeFileSync(path.join(thuMuc, 'trang_thai.json'), JSON.stringify(trangThai)); } catch { /* khay chỉ để xem */ }
};
const nhipMs = () => Math.min(NHIP_TOI_DA_GIAY, Math.max(1, Number(cauHinh.nhip_giay) || NHIP_MAC_DINH_GIAY)) * 1000;
const ngu = (ms) => new Promise((r) => setTimeout(r, ms));

async function goiPos(duong, than) {
  const ac = new AbortController();
  const h = setTimeout(() => ac.abort(), CHO_POS_MS);
  try {
    const r = await fetch(`${pos}/api/pos/in${duong}`, {
      method: 'POST', signal: ac.signal,
      headers: { Authorization: `Tram ${khoa}`, 'Content-Type': 'application/json' }, body: JSON.stringify(than),
    });
    const j = await r.json().catch(() => ({}));
    return { ma: r.status, j };
  } catch {
    return { ma: 0, j: {} };
  } finally { clearTimeout(h); }
}

const cacMay = () => (Number(cauHinh.che_do) === 3 ? ['bill', 'tem', 'pc'] : ['bill', 'tem']);
const docArp = () => T.docArp(TEP_ARP);
const mangMay = () => (TEP_MANG ? (fs.existsSync(TEP_MANG) ? fs.readFileSync(TEP_MANG, 'utf8').split(/\s+/).filter(Boolean) : [])
  : T.mangNoiBo(os.networkInterfaces()));
const theoMay = {};   // máy → { mat: số lượt mất liên tiếp ở IP đang lưu, doLuc: lần dò cuối }
let kyMang = null;
let docArpLuc = -Infinity;

/**
 * Hỏi trạng thái + cặp IP / MAC để báo POS (dia_chi: CHỈ máy in của trạm, `tu` = IP POS đang lưu — POS so trước khi ghi).
 * Mất kết nối đủ lượt mà đã học MAC → dò dải mạng của máy (T.nenDo), thấy → báo IP mới; máy đó VẪN báo mất trong lượt này (POS có thể từ chối IP mới
 * — chưa nhận thì không được giao lệnh vào IP cũ). POS nhận → cau_hinh mang IP mới, motVong hỏi lại NGAY.
 * Trạm mới bật / máy đổi mạng: bộ đếm bắt đầu ở MAT_LIEN_TIEP − 1 → lượt mất đầu tiên dò luôn (A3); đổi mạng đặt lại khung DO_LAI_MS.
 */
async function hoiMay() {
  const may = {};
  const dia_chi = {};
  const mang = mangMay();
  const doiMang = mang.join() !== kyMang;
  kyMang = mang.join();
  await Promise.all(cacMay().map(async (k) => { may[k] = await M.hoiTrangThai(k, cauHinh.ip?.[k], CONG_MAY); }));
  const canDo = [];
  for (const k of cacMay()) {
    if (!cauHinh.ip?.[k]) continue;
    const s = (theoMay[k] ||= { mat: T.MAT_LIEN_TIEP - 1, doLuc: -Infinity });
    if (doiMang) { s.mat = Math.max(s.mat, T.MAT_LIEN_TIEP - 1); s.doLuc = -Infinity; }
    s.mat = may[k] === 'mat_ket_noi' ? s.mat + 1 : 0;
    if (!T.nenDo({ coMac: cauHinh.mac?.[k], mat: s.mat, doLuc: s.doLuc, bayGio: Date.now() })) continue;
    s.doLuc = Date.now();
    canDo.push(k);
  }
  const thay = canDo.length ? await T.timTheoMac(canDo.map((k) => cauHinh.mac[k]),
    { mang, cong: CONG_MAY, docArp, uuTien: canDo.map((k) => cauHinh.ip[k]) }) : new Map();
  for (const k of canDo) {
    const moi = thay.get(cauHinh.mac[k]);
    if (!moi) continue;
    dia_chi[k] = { ip: moi, mac: cauHinh.mac[k], tu: cauHinh.ip[k] };
  }
  const traLoi = cacMay().filter((k) => cauHinh.ip?.[k] && may[k] !== 'mat_ket_noi' && !dia_chi[k]);
  if (traLoi.length && Date.now() - docArpLuc >= DOC_ARP_MS) {
    docArpLuc = Date.now();
    const bang = await docArp();
    for (const k of traLoi) if (bang.has(cauHinh.ip[k])) dia_chi[k] = { ip: cauHinh.ip[k], mac: bang.get(cauHinh.ip[k]), tu: cauHinh.ip[k] };
  }
  return { may, dia_chi };
}

async function inLenh(lenh) {
  const ip = cauHinh.ip?.[lenh.may];
  try {
    if (lenh.loai === 'hoc_kho') {   // TRAM-GON-1: lệnh TSPL học khe cho máy tem — không vẽ, không mở trình duyệt
      if (!ip || (await M.noi(ip, M.tsplHocKho(lenh.du_lieu.kho, lenh.du_lieu.cach), 0, CONG_MAY)) === null) return { ok: false, ma_loi: 'mat_ket_noi' };
    } else {
      if (!trinhDuyet || !trinhDuyet.song()) trinhDuyet = await V.moTrinhDuyet(pos, thuMuc, TUY_EDGE);
      const dsAnh = await trinhDuyet.ve(lenh);
      if (dsAnh.length && !(await M.gui(lenh.may, ip, dsAnh, CONG_MAY))) return { ok: false, ma_loi: 'mat_ket_noi' };
    }
    await ngu(CHO_SAU_IN_MS);
    const sau = await M.hoiTrangThai(lenh.may, ip, CONG_MAY);
    return sau === 'san_sang' ? { ok: true } : { ok: false, ma_loi: sau };
  } catch (e) {
    ghiTrangThai({ loi_cuoi: String(e.message).slice(0, 200) });
    if (trinhDuyet) { trinhDuyet.dong(); trinhDuyet = null; }
    return { ok: false, ma_loi: 'VE_LOI' };
  }
}

/** Một vòng. true = vừa in một lệnh hoặc vừa báo IP mới của máy in (hỏi tiếp ngay, không chờ nhịp); false = chờ nhịp. */
async function motVong() {
  const { may, dia_chi } = await hoiMay();
  const r = await goiPos('/may/nhan', { may, dia_chi, ho_tro: HO_TRO });
  if (r.ma === 401) { ghiTrangThai({ tram: 'khoa_sai', may }); return false; }
  if (r.ma !== 200) { ghiTrangThai({ tram: 'mat_mang', may }); return false; }
  if (r.j.cau_hinh) cauHinh = r.j.cau_hinh;
  ghiTrangThai({ tram: 'chay', may });
  const lenh = r.j.lenh;
  if (!lenh) return Object.values(dia_chi).some((d) => d.ip !== d.tu);   // vừa báo IP mới → hỏi lại ngay ở IP POS trả về
  const kq = await inLenh(lenh);
  // Báo kết quả: mạng chập / máy chủ lỗi (0, 5xx) → gọi lại vài lần (an toàn: máy chủ chỉ ghi khi lệnh còn "đang in"). Vẫn hỏng → lệnh quá giờ
  // thành LỖI ở máy chủ (DANG_IN_TOI_DA_GIAY), nhân viên quyết in lại — không bao giờ tự in lại.
  for (let lan = 1; lan <= BAO_XONG_SO_LAN; lan++) {
    const r = await goiPos(`/may/xong/${lenh.id}`, kq);
    if (r.ma !== 0 && r.ma < 500) break;
    if (lan < BAO_XONG_SO_LAN) await ngu(BAO_XONG_CHO_MS);
  }
  return true;
}

async function chay() {
  for (;;) {
    let hoiNgay = false;
    try { hoiNgay = await motVong(); } catch (e) { ghiTrangThai({ loi_cuoi: String(e.message).slice(0, 200) }); }
    if (!hoiNgay) await ngu(nhipMs());
  }
}

// Trạm tắt kiểu nào (khay tắt / khởi động lại, giết thẳng) trình duyệt ẩn cũng tự thoát vì ống điều khiển đóng — tram_in/thu_tram.js E9, E10
// đo; đột biến thêm lệnh tắt trình duyệt khi thoát không đổi kết quả (viec/P17 trang_thai.md). Khay vẫn tắt cả cây tiến trình (taskkill /T).
let vao = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (d) => { vao += d; });
process.stdin.on('end', () => {
  khoa = vao.split(/\r?\n/)[0].trim();
  // Lý do bằng lời thường (ASCII như khay), KHÔNG chứa khoá: khay đọc trang_thai.json hiện biểu tượng đỏ.
  const loiKhoa = !khoa ? 'Khoa tram rong' : !/^\S{1,200}$/.test(khoa) ? 'Khoa tram sai mau (co khoang trang hoac dai hon 200 ky tu)' : null;
  if (loiKhoa) { ghiTrangThai({ tram: 'chua_co_khoa', loi_cuoi: `${loiKhoa} - xoa khoa.txt roi cai lai` }); process.exit(3); }
  chay();
});
