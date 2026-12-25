// MANKHACH-2a — hàm thuần của thẻ Cài đặt › Màn khách (danh sách trang có ảnh / video). Máy chủ vẫn kiểm lại hết (utils/danhSachPhat.js);
// đây chỉ để báo đỏ ngay dưới ô trước khi Lưu, và để Lưu KHÔNG làm rơi trường của ảnh / video (lamSach chép đủ trường theo từng loại).
import { boDau } from '../QuanLy/menu.js';   // MANKHACH-3: tìm món không dấu — dùng lại hàm có sẵn

const MA_VIDEO = /^(?!videoseries$)[A-Za-z0-9_-]{11}$/;   // 'videoseries' = chỗ giữ của danh sách phát YouTube, không phải mã một video
const TEN_MIEN_YOUTUBE = ['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtu.be'];   // khớp thongTinMon.js (máy chủ)

/** Link YouTube (watch?v= · youtu.be · shorts · embed · live) → mã video 11 ký tự, hoặc null. Cùng luật máy chủ. */
export function maYoutube(link) {
  const s = String(link ?? '').trim();
  if (!s || /[\s\\]/.test(s)) return null;
  let u;
  try { u = new URL(s); } catch { return null; }
  if (u.protocol !== 'https:' || u.username || u.password || u.port || !TEN_MIEN_YOUTUBE.includes(u.hostname)) return null;
  let ma;
  if (u.hostname === 'youtu.be') ma = u.pathname.split('/')[1];
  else if (u.pathname === '/watch') ma = u.searchParams.get('v');
  else ma = (u.pathname.match(/^\/(?:shorts|embed|live)\/([^/]+)$/) || [])[1];
  return MA_VIDEO.test(ma || '') ? ma : null;
}

/** Danh sách đang sửa → danh sách gửi máy chủ: mỗi loại giữ ĐỦ và CHỈ các trường của nó. */
export function lamSach(trang) {
  return trang.map((t) => {
    const g = { loai: t.loai, bat: !!t.bat, giay: Number(t.giay) };
    if (t.loai === 'anh') return { ...g, ...(t.ma != null ? { ma: Number(t.ma) } : {}), ...(t.anh ? { anh: t.anh } : {}) };
    if (t.loai === 'video') return { ...g, link: String(t.link ?? '').trim() };
    return { ...g, ...(t.tieu_de ? { tieu_de: t.tieu_de } : {}), ...(t.noi_dung ? { noi_dung: t.noi_dung } : {}) };
  });
}

/** Danh sách đang sửa → { 'link<i>' | 'anh<i>': câu lỗi }. Rỗng = hợp lệ. */
export function kiemMuc(trang) {
  const l = {};
  trang.forEach((t, i) => {
    if (t.loai === 'video') {
      const link = String(t.link ?? '').trim();
      if (link ? !maYoutube(link) : t.bat) l[`link${i}`] = link ? 'Đây không phải link YouTube (youtube.com hoặc youtu.be)' : 'Dán link YouTube vào ô';
    } else if (t.loai === 'anh' && t.bat && !(Number(t.ma) >= 1)) l[`anh${i}`] = 'Chưa có ảnh — bấm Đổi ảnh để chọn';
  });
  return l;
}

const maAnh = (ds) => new Set(ds.filter((t) => t.loai === 'anh' && Number(t.ma) >= 1).map((t) => Number(t.ma)));

/** Ảnh có trong danh sách ĐÃ LƯU (`truoc`) mà danh sách vừa lưu (`sau`) không còn → xoá khỏi kho cho đỡ rác. */
export const maAnhBiXoa = (truoc, sau) => { const con = maAnh(sau); return [...maAnh(truoc)].filter((m) => !con.has(m)); };

// MANKHACH-3 — gợi ý ăn kèm (lưu MÃ món unique_id; máy chủ kiểm lại ≤ GOI_Y_TOI_DA, không trùng — manKhach.kiemCaiDat). Phép thuần cho bảng chọn.
export const GOI_Y_TOI_DA = 3;
/** Thêm mã vào cuối; trùng / đã đủ → giữ nguyên. */
export const themGoiY = (ds, ma) => (ds.includes(ma) || ds.length >= GOI_Y_TOI_DA ? ds : [...ds, ma]);
export const boGoiY = (ds, ma) => ds.filter((x) => x !== ma);
/** Đổi chỗ phần tử i với i + huong (−1 lên, 1 xuống); ra ngoài mép → giữ nguyên. */
export function doiChoGoiY(ds, i, huong) {
  const j = i + huong;
  if (i < 0 || i >= ds.length || j < 0 || j >= ds.length) return ds;
  const m = [...ds]; [m[i], m[j]] = [m[j], m[i]];
  return m;
}
/** Món màn khách hiện được — CÙNG luật máy chủ (manKhach.js layMenu trên products.js menuQuay): nhóm bật "hiện ở quầy" (layMenuQuay lọc
 * nhom_hien_quay === 1), đang bán, topping chỉ khi có giá bán riêng. GET /products (không lọc nhóm) mang sẵn nhom_hien_quay trên từng món. */
export const monHienDuoc = (p) => Number(p.nhom_hien_quay ?? 1) === 1 && !!p.sellable && (!p.la_topping || p.gia_ban_rieng > 0);
/** Dòng gợi ý đã lưu mà màn khách sẽ KHÔNG hiện (món mất khỏi thực đơn / không hiện được) — chỉ báo khi menu đã tải (`daTai`), tránh báo oan lúc đang tải. */
export const goiYKhongHien = (p, daTai) => !!daTai && !(p && monHienDuoc(p));
/** Tên dòng gợi ý đã lưu — CÙNG điều kiện "menu đã tải" với goiYKhongHien: chưa tải / tải lỗi → hiện mã món, KHÔNG báo "không còn" oan. */
export const tenGoiY = (p, ma, daTai) => (p ? p.name : daTai ? 'Món không còn trong thực đơn' : ma);
/** Món hiện được, chưa chọn, khớp ô tìm (không dấu) — danh sách của bảng chọn. */
export function locMonChon(dsMon, tim, daChon) {
  const q = boDau(tim);
  return (dsMon || []).filter((p) => monHienDuoc(p) && !daChon.includes(p.unique_id) && boDau(p.name).includes(q))
    .map((p) => ({ key: p.unique_id, ten: p.name, gia: p.la_topping ? p.gia_ban_rieng : p.price }));
}
