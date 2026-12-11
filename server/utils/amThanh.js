/**
 * AM-THANH-1 — tiếng báo ở quầy: hằng số, danh sách việc, kiểm kiểu tệp theo BYTE ĐẦU, kiểm cài đặt. MỘT chỗ cho cả route lẫn settings.js.
 * Tiếng tải lên nằm trong bảng pos_am_thanh (bước 044), phát qua GET /api/pos/am-thanh/:id/:phienBan (khuôn ảnh món, utils/anhMon.js).
 * Việc "Đơn App mới" giữ nguyên 3 khoá cũ don_app_chuong_* (KH-MUA-1) — chủ quán đã cài thì không mất.
 */

const GIOI_HAN_AM_THANH = 100 * 1024;               // byte / tệp — quá → 413 AM_THANH_QUA_LON (bộ đọc thân chặn, một chỗ)
const SO_TIENG_TOI_DA = 12;                         // tiếng tải lên tối đa của cả quán
const THOI_LUONG_TOI_DA_MS = 6000;                  // máy đọc thời lượng rồi báo; máy chủ chỉ giữ số ghi nhận, không giải mã
const TEN_TOI_DA = 40;                              // ký tự
const DO_DAI_PHIEN_BAN = 12;                        // ký tự đầu của băm SHA-256 nội dung
const CACHE_AM_THANH = 'public, max-age=31536000, immutable';   // đường dẫn đã mang phiên bản → nhớ lâu an toàn
const AM_LUONG_MAC_DINH = 70;

// Hai lỗi, hai câu, MỖI câu một chỗ (AM-THANH-SUA-1). Quầy dựng cùng khuôn từ `gioi_han` máy chủ trả (client/src/pages/CaiDat/AmThanh.jsx).
const GIAY_DE_CAT = THOI_LUONG_TOI_DA_MS / 1000 - 1;   // máy nhận tới 6 giây, câu báo nói "dưới 5" để chừa biên cho người cắt tiếng
/** 413 (tệp vượt dung lượng). Máy chủ chưa đọc hết thân nên không biết số byte của tệp (quầy biết, nói số KB của tệp). */
const loiQuaLon = () => `Tệp nặng quá, tối đa ${GIOI_HAN_AM_THANH / 1024} KB — hãy dùng .mp3 hoặc .m4a`;
/** 400 (tiếng vượt thời lượng). */
const loiQuaDai = () => `Tiếng dài quá — cắt còn dưới ${GIAY_DE_CAT} giây rồi tải lại`;

// Hộp ftyp là của MỌI tệp ISO-BMFF (cả ảnh HEIC / AVIF, video) — chỉ nhận nhãn của tiếng / mp4 thường; nhãn ảnh (heic, avif, mif1…) bị từ chối.
const NHAN_MP4_AM_THANH = ['M4A ', 'M4B ', 'M4P ', 'f4a ', 'mp41', 'mp42', 'isom', 'iso2', 'iso3', 'iso4', 'iso5', 'iso6', 'dash',
  '3gp1', '3gp2', '3gp4', '3gp5', '3gp6', '3g2a', '3g2b', '3g2c'];   // iso3–iso6: mp4 phân mảnh / máy ghi âm Android; 3gp / 3g2: ghi âm điện thoại
const TIENG_CO_SAN = [['ding', 'Ding'], ['chuong', 'Chuông hai tiếng'], ['bip', 'Bíp ba lần']];
const KHOANG_TAI_LEN = /^tai:[1-9]\d{0,8}$/;        // giá trị khoá *_tieng khi gán tiếng tải lên: tai:<id>

// Việc ở quầy có thể kêu. tienTo = tiền tố 3 khoá cài đặt: <tienTo>_bat · _tieng · _am_luong. Thêm việc = thêm một dòng ở đây (màn tự vẽ theo).
const VIEC = [
  { ma: 'don_app', ten: 'Đơn App mới', tienTo: 'don_app_chuong', batMacDinh: true },        // khoá cũ KH-MUA-1 — hôm nay đang kêu
  { ma: 'ck_ve', ten: 'Tiền chuyển khoản đã về', tienTo: 'am_thanh_ck_ve', batMacDinh: false },   // hôm nay không kêu → mặc định tắt
  { ma: 'in_loi', ten: 'Máy in báo lỗi', tienTo: 'am_thanh_in_loi', batMacDinh: true },   // P17: hết giấy / kẹt / mất kết nối — B2
  // VIEC-DUYET-1 (tab ⑦): tiếng theo loại việc — Chuông = 'chuong', Nhẹ = 'ding', Gấp (3 tiếng) = 'bip', Tắt = _bat 0. Mã khớp server/viec/tinh.js LOAI.am
  { ma: 'duyet_gift', ten: 'Cần duyệt: in lại gift card', tienTo: 'am_thanh_duyet_gift', batMacDinh: true, tiengMacDinh: 'chuong' },
  { ma: 'duyet_kho', ten: 'Cần duyệt: phiếu kho', tienTo: 'am_thanh_duyet_kho', batMacDinh: true },
  { ma: 'duyet_tien', ten: 'Cần duyệt: ví, hạng, huỷ gift card', tienTo: 'am_thanh_duyet_tien', batMacDinh: true },   // CAN-DUYET-2 (Q7): một tiếng chung ba loại
  { ma: 'duyet_huy', ten: 'Cần duyệt: huỷ đơn giao khách chưa tài khoản', tienTo: 'am_thanh_duyet_huy', batMacDinh: true, tiengMacDinh: 'chuong' },   // HUY-LIEN-2 B6
  { ma: 'viec_moi', ten: 'Việc được giao', tienTo: 'am_thanh_viec_moi', batMacDinh: true },
];
const khoaCuaViec = (v) => ({ khoa_bat: `${v.tienTo}_bat`, khoa_tieng: `${v.tienTo}_tieng`, khoa_am_luong: `${v.tienTo}_am_luong` });

/** Kiểu tệp theo BYTE ĐẦU (bỏ qua tên / Content-Type khách khai): mp3 · m4a · aac · wav · ogg. Không nhận ra → null. */
function loaiAmThanh(buf) {
  if (!Buffer.isBuffer(buf) || buf.length < 12) return null;
  const chu = (a, b) => buf.toString('latin1', a, b);
  if (chu(0, 4) === 'RIFF' && chu(8, 12) === 'WAVE') return 'audio/wav';
  if (chu(0, 4) === 'OggS') return 'audio/ogg';
  if (chu(4, 8) === 'ftyp' && NHAN_MP4_AM_THANH.includes(chu(8, 12))) return 'audio/mp4';
  if (chu(0, 3) === 'ID3') return 'audio/mpeg';
  if (buf[0] === 0xFF) {
    if ((buf[1] & 0xF6) === 0xF0) return 'audio/aac';   // ADTS: 12 bit đồng bộ + lớp 00
    // khung MPEG: 11 bit đồng bộ, phiên bản ≠ 01 (cấm), lớp ≠ 00 (cấm), chỉ số bitrate ≠ 1111 (cấm), tần số lấy mẫu ≠ 11 (cấm)
    if ((buf[1] & 0xE0) === 0xE0 && ((buf[1] >> 3) & 3) !== 1 && ((buf[1] >> 1) & 3) !== 0 && (buf[2] >> 4) !== 0xF && ((buf[2] >> 2) & 3) !== 3) return 'audio/mpeg';
  }
  return null;
}

const tiengHopLe = (v) => TIENG_CO_SAN.some(([ma]) => ma === v) || KHOANG_TAI_LEN.test(String(v));

/** Cài đặt gửi lên có khoá việc nào sai → trả tên khoá đó; không sai → null (sai một khoá thì không ghi khoá nào). */
function khoaAmThanhSai(settings) {
  for (const v of VIEC) {
    const { khoa_bat: bat, khoa_tieng: tieng, khoa_am_luong: amLuong } = khoaCuaViec(v);
    if (bat in settings && !['0', '1'].includes(String(settings[bat]))) return bat;
    if (tieng in settings && !tiengHopLe(settings[tieng])) return tieng;
    if (amLuong in settings && !(/^\d{1,3}$/.test(String(settings[amLuong])) && Number(settings[amLuong]) <= 100)) return amLuong;
  }
  return null;
}

module.exports = {
  GIOI_HAN_AM_THANH, SO_TIENG_TOI_DA, THOI_LUONG_TOI_DA_MS, TEN_TOI_DA, DO_DAI_PHIEN_BAN, CACHE_AM_THANH, AM_LUONG_MAC_DINH,
  TIENG_CO_SAN, VIEC, khoaCuaViec, loaiAmThanh, khoaAmThanhSai, loiQuaLon, loiQuaDai,
};
