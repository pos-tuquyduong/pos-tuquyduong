/**
 * P17 — nói chuyện với máy in qua dây mạng (cổng 9100), CHỈ gọi ra ngoài (không mở cổng nào).
 *   Máy bill  Xprinter XP-Q80BS: ESC/POS — ảnh 1-bit `GS v 0`, cắt giấy `GS V` sau MỖI liên; trạng thái `DLE EOT 1..4`.
 *   Máy tem   Xprinter Q361U:    TSPL    — `SIZE / GAP / CLS / BITMAP / PRINT`; trạng thái `ESC !?`.
 * Ảnh vào: { rong, cao, bits } — bits là Buffer, mỗi hàng rong/8 byte, bit 1 = chấm ĐEN (client/src/pages/TramIn/VeTrang.jsx dựng).
 * Hàm dựng byte + đọc trạng thái là hàm thuần: tram_in/thu_tram.js gọi thẳng.
 */
const net = require('net');

const CONG = 9100;
const CHO_MS = 4000;                 // máy không trả lời trong ngần này → mất kết nối
const HANG_MOI_KHOI = 256;           // GS v 0 chia khối 256 hàng (máy nhiệt bộ nhớ nhỏ)
const TSPL_BIT_DEN = 0;              // TSPL: bit 0 = in chấm đen (ngược ESC/POS) — CHƯA thử trên Q361U thật, sai thì tem ra âm bản
const CHAM_MOI_MM = 8;               // 203 dpi ≈ 8 chấm / mm — cùng số với client/src/pages/TramIn/VeTrang.jsx (tem = khổ cài × 8 chấm)
const KHE_TEM_MAC_DINH_MM = 2;        // ảnh tem không mang `khe` → khe 2 mm

// ─── ESC/POS ─────────────────────────────────────────────────────────────
/** Một liên bill: khởi động máy + ảnh + đẩy giấy + cắt. */
function escposLien(anh) {
  const moiHang = Math.ceil(anh.rong / 8);
  const phan = [Buffer.from([0x1b, 0x40])];                     // ESC @
  for (let y = 0; y < anh.cao; y += HANG_MOI_KHOI) {
    const h = Math.min(HANG_MOI_KHOI, anh.cao - y);
    phan.push(Buffer.from([0x1d, 0x76, 0x30, 0x00, moiHang & 0xff, moiHang >> 8, h & 0xff, h >> 8]));   // GS v 0 m xL xH yL yH
    phan.push(anh.bits.subarray(y * moiHang, (y + h) * moiHang));
  }
  phan.push(Buffer.from([0x1b, 0x64, 0x03]));                   // ESC d 3: đẩy 3 dòng
  phan.push(Buffer.from([0x1d, 0x56, 0x42, 0x00]));             // GS V B 0: đẩy tới dao rồi cắt
  return Buffer.concat(phan);
}
/** Cả lệnh bill / phiếu pha chế: mỗi tờ một lần cắt. */
const escposLenh = (dsAnh) => Buffer.concat(dsAnh.map(escposLien));

/** Câu hỏi trạng thái: DLE EOT 2 (ngoại tuyến vì đâu), 3 (lỗi), 4 (cảm biến giấy). Mỗi câu một byte trả lời. */
const ESCPOS_HOI = Buffer.from([0x10, 0x04, 0x02, 0x10, 0x04, 0x03, 0x10, 0x04, 0x04]);
/** [n2, n3, n4] → trạng thái máy (cùng bộ chữ TT_MAY của server/utils/hangDoiIn.js). */
function escposTrangThai(b) {
  if (!b || b.length < 3) return 'mat_ket_noi';
  const [n2, n3, n4] = b;
  if (n4 & 0x60) return 'het_giay';
  if (n2 & 0x04) return 'nap_mo';
  if (n3 & 0x08) return 'ket_giay';                            // dao cắt kẹt
  if ((n2 & 0x20) || (n3 & 0x60)) return 'loi';
  return 'san_sang';
}

// ─── TSPL ────────────────────────────────────────────────────────────────
/** Một tem: ảnh đúng cỡ tem (khổ cài × 8 chấm, mặc định 400 × 240). SIZE suy từ chính số chấm; GAP lấy từ `anh.khe` (mm, 0 hợp lệ). */
function tsplTem(anh) {
  const moiHang = Math.ceil(anh.rong / 8);
  const du = Buffer.from(anh.bits);
  if (TSPL_BIT_DEN === 0) for (let i = 0; i < du.length; i++) du[i] = ~du[i] & 0xff;
  return Buffer.concat([
    Buffer.from(`SIZE ${anh.rong / CHAM_MOI_MM} mm,${anh.cao / CHAM_MOI_MM} mm\r\nGAP ${anh.khe ?? KHE_TEM_MAC_DINH_MM} mm,0 mm\r\nDIRECTION 1\r\nCLS\r\nBITMAP 0,0,${moiHang},${anh.cao},0,`, 'ascii'),
    du,
    Buffer.from('\r\nPRINT 1,1\r\n', 'ascii'),
  ]);
}
const tsplLenh = (dsAnh) => Buffer.concat(dsAnh.map(tsplTem));
/**
 * TRAM-GON-1 — "Học lại khổ tem": đặt khổ đang cài (SIZE / GAP, mm) rồi lệnh học khe — máy kéo giấy qua cảm biến, tự đo chiều dài tem và khe
 * (Xprinter Q361U dùng bộ lệnh TSPL). Không CLS / PRINT.
 * TRAM-HOC-2 — máy thật bỏ qua GAPDETECT không tham số → nhiều CÁCH, chọn theo DANH SÁCH TRẮNG (máy chủ chỉ gửi TÊN cách, không bao giờ gửi chuỗi lệnh;
 * cùng danh sách + thứ tự "Cách 1, 2, 3" với server/utils/hangDoiIn.js và client/src/utils/tramIn.js). Tên lạ / thiếu → cách đầu.
 *   gapdetect_so  GAPDETECT x,y — x = chiều dài tem, y = khe, tính bằng điểm (203 dpi = 8 điểm / mm, làm tròn): máy đo quanh số ước lượng này
 *   gapdetect     GAPDETECT     — không tham số, máy tự đo (như TRAM-GON-1)
 *   autodetect    AUTODETECT    — máy tự dò loại giấy rồi đo
 * Lệnh theo phiếu TRAM-HOC-2 (sổ TSPL/TSPL2 của TSC CHƯA đọc được từ máy mây — viec/TRAM-HOC-2/trang_thai.md › Phát hiện).
 */
const LENH_HOC_KHO = {
  gapdetect_so: (kho) => `GAPDETECT ${Math.round(kho.cao * CHAM_MOI_MM)},${Math.round(kho.khe * CHAM_MOI_MM)}`,
  gapdetect: () => 'GAPDETECT',
  autodetect: () => 'AUTODETECT',
};
const CACH_HOC_KHO = Object.keys(LENH_HOC_KHO);
function tsplHocKho(kho, cach) {
  const lenh = LENH_HOC_KHO[CACH_HOC_KHO.includes(cach) ? cach : CACH_HOC_KHO[0]](kho);
  return Buffer.from(`SIZE ${kho.rong} mm,${kho.cao} mm\r\nGAP ${kho.khe} mm,0 mm\r\n${lenh}\r\n`, 'ascii');
}
const TSPL_HOI = Buffer.from([0x1b, 0x21, 0x3f]);              // ESC !?
function tsplTrangThai(b) {
  if (!b || b.length < 1) return 'mat_ket_noi';
  const n = b[0];
  if (n & 0x04) return 'het_giay';
  if (n & 0x41) return 'nap_mo';                               // đầu in / nắp mở
  if (n & 0x02) return 'ket_giay';
  if (n & 0x98) return 'loi';                                  // hết ruy băng / tạm dừng / lỗi khác
  return 'san_sang';                                           // 0x20 = đang in: vẫn nhận lệnh
}

// ─── Mạng ────────────────────────────────────────────────────────────────
/** Gửi `du` tới máy, đọc đủ `soByte` byte trả lời (0 = không chờ trả lời). Lỗi / quá giờ → null. */
function noi(ip, du, soByte, cong = CONG) {
  return new Promise((xong) => {
    const nhan = [];
    let n = 0;
    let het = false;
    const s = net.createConnection({ host: ip, port: cong });
    const ket = (kq) => { if (het) return; het = true; clearTimeout(h); s.destroy(); xong(kq); };
    const h = setTimeout(() => ket(null), CHO_MS);
    s.on('error', () => ket(null));
    s.on('data', (d) => { nhan.push(d); n += d.length; if (n >= soByte) ket(Buffer.concat(nhan).subarray(0, soByte)); });
    s.on('connect', () => s.write(du, () => { if (!soByte) s.end(() => ket(Buffer.alloc(0))); }));
  });
}

const LOAI_MAY = { bill: 'escpos', pc: 'escpos', tem: 'tspl' };
/** Trạng thái một máy theo loại cửa (bill / tem / pc). */
async function hoiTrangThai(may, ip, cong = CONG) {
  if (!ip) return 'mat_ket_noi';
  if (LOAI_MAY[may] === 'tspl') return tsplTrangThai(await noi(ip, TSPL_HOI, 1, cong));
  return escposTrangThai(await noi(ip, ESCPOS_HOI, 3, cong));
}
/** In: gửi byte đã dựng. true = đã giao hết byte cho máy. */
async function gui(may, ip, dsAnh, cong = CONG) {
  if (!ip) return false;
  const du = LOAI_MAY[may] === 'tspl' ? tsplLenh(dsAnh) : escposLenh(dsAnh);
  return (await noi(ip, du, 0, cong)) !== null;
}

module.exports = { CONG, TSPL_BIT_DEN, escposLien, escposLenh, escposTrangThai, ESCPOS_HOI, tsplTem, tsplLenh, CACH_HOC_KHO, tsplHocKho, tsplTrangThai, TSPL_HOI,
  hoiTrangThai, gui, noi };
