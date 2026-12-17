/**
 * MANKHACH-2a — mục ẢNH / VIDEO trong danh sách trang lúc rảnh của màn khách (khoá man_khach_trang, xử lý ở utils/manKhach.js).
 * Hàm thuần, không đụng CSDL; dùng ở HAI chỗ: kiểm lúc lưu (kiemMuc) và dựng lúc đọc (maYoutube).
 * - Mục ảnh: `ma` = số ảnh trong kho ảnh chung (loại 'mk', utils/anhThe.js); `anh` = đường dẫn lúc tải, CHỈ để quầy hiện hình nhỏ
 *   (màn khách luôn nhận đường dẫn máy chủ dựng lại từ kho, nên ảnh bị thay / xoá thì màn khách theo ngay).
 * - Mục video: `link` YouTube — luật link dùng lại linkYoutube của thongTinMon.js (MỘT quy tắc, không chép danh sách tên miền); màn khách
 *   chỉ nhận MÃ 11 ký tự, tự dựng khung nhúng từ mã → không có đường nào gài địa chỉ lạ vào khung.
 * - Video luôn tắt tiếng (chủ quán 16.12): máy chủ không có trường nào để bật tiếng.
 */
const { linkYoutube } = require('./thongTinMon');
const { DO_DAI_PHIEN_BAN } = require('./anhMon');

const LOAI_PHAT = ['anh', 'video'];
const TOI_DA_MUC_PHAT = 20;                      // chủ quán 16.12: tối đa 20 ảnh + video trong danh sách (trần 12 trang loại cũ đếm riêng)
const GOC_ANH = '/api/pos/man-khach/muc';        // đường dẫn gốc của ảnh màn khách — anhThe.js (loại mk) và bài kiểm đều lấy từ đây
const MA_VIDEO = /^(?!videoseries$)[A-Za-z0-9_-]{11}$/;   // 'videoseries' = chỗ giữ của danh sách phát YouTube, không phải mã một video

const laSoDuong = (n) => Number.isInteger(n) && n >= 1;

/** Link YouTube (watch?v= · youtu.be · shorts · embed · live) → mã video 11 ký tự, hoặc null. */
function maYoutube(link) {
  if (typeof link !== 'string') return null;
  const href = linkYoutube(link.trim());
  if (!href) return null;
  const u = new URL(href);
  let ma;
  if (u.hostname === 'youtu.be') ma = u.pathname.split('/')[1];
  else if (u.pathname === '/watch') ma = u.searchParams.get('v');
  else ma = (u.pathname.match(/^\/(?:shorts|embed|live)\/([^/]+)$/) || [])[1];
  return MA_VIDEO.test(ma || '') ? ma : null;
}

/** Kiểm MỘT mục ảnh / video của danh sách trang → câu lỗi tiếng Việt hoặc null. */
function kiemMuc(t) {
  if (t.loai === 'anh') {
    if (t.ma !== undefined && !laSoDuong(t.ma)) return 'Mã ảnh của mục ảnh không hợp lệ';
    if (t.bat && t.ma === undefined) return 'Mục ảnh đang bật phải kèm ảnh đã tải lên';
    if (t.anh !== undefined && !(laSoDuong(t.ma) && typeof t.anh === 'string' && new RegExp(`^${GOC_ANH}/anh/${t.ma}/[0-9a-f]{${DO_DAI_PHIEN_BAN}}$`).test(t.anh))) return 'Đường dẫn ảnh của mục ảnh không hợp lệ';
    return null;
  }
  if (t.link === undefined || t.link === null || t.link === '') return t.bat ? 'Mục video đang bật phải có link YouTube' : null;
  return maYoutube(t.link) ? null : 'Link video phải là link YouTube hợp lệ (youtube.com hoặc youtu.be)';
}

module.exports = { LOAI_PHAT, TOI_DA_MUC_PHAT, GOC_ANH, maYoutube, kiemMuc };
