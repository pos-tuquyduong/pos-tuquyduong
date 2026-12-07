/**
 * CHUONG-KEO-1 — nút 🔔 nổi (điện thoại) kéo đi được: chạm giữ rồi kéo, thả ra hít mép trái / phải gần nhất, nhớ chỗ trên máy này (localStorage).
 * Phép tính thuần, không React — bài thử cong_cu/thu_CHUONGKEO1.js. Không gửi gì lên máy chủ.
 * Hai lớp kẹp: ở đây kẹp trong màn [0, cao − nút]; CSS (index.css `.chuong-noi[data-phia]`) kẹp thêm tai thỏ + thanh dưới + thanh Xem giỏ bằng env()
 * mà JS không đọc được, và tự kẹp lại khi xoay màn / đổi cỡ cửa sổ.
 */
export const NGUONG_KEO = 8;   // px: dời ít hơn = chạm (mở sổ như cũ), từ 8 trở lên = kéo
export const CO_NUT = 44;      // px: cỡ nút nổi (index.css `.chuong-noi .chuong-nut`)
export const KHOA_VI_TRI = 'pos_chuong_vi_tri';

export const laKeo = (dx, dy) => Math.hypot(dx, dy) >= NGUONG_KEO;

/** Thả nút ở (trai, tren): phía theo TÂM nút, giữ độ cao đã thả, kẹp trong màn. */
export function thaNut(trai, tren, rong, cao) {
  return { phia: trai + CO_NUT / 2 < rong / 2 ? 'trai' : 'phai', y: Math.round(Math.min(Math.max(tren, 0), Math.max(cao - CO_NUT, 0))) };
}

/** Chỗ đã lưu trên máy; chưa có / dữ liệu lạ / localStorage lỗi → null (chỗ mặc định như trước). */
export function docViTri() {
  try {
    const v = JSON.parse(globalThis.localStorage.getItem(KHOA_VI_TRI));
    return v && (v.phia === 'trai' || v.phia === 'phai') && Number.isFinite(v.y) && v.y >= 0 ? { phia: v.phia, y: v.y } : null;
  } catch { return null; }
}

export function ghiViTri(vt) {
  try { globalThis.localStorage.setItem(KHOA_VI_TRI, JSON.stringify(vt)); } catch { /* đầy / chế độ riêng tư: vẫn kéo được, chỉ không nhớ */ }
}

/** Một lượt chạm trên nút: xuong / di / tha nối vào 4 sự kiện pointer; boBam(e) gọi đầu onClick — true = cú click này do lượt KÉO vừa rồi sinh ra, bỏ nó.
 *  Chỉ click từ con trỏ thật (e.detail ≥ 1) mới bị bỏ: kéo bằng ngón tay thì trình duyệt thường KHÔNG phát click, dấu kéo còn lại — `.click()` của nút "+n"
 *  (bamChuongDangHien) và phím Enter có detail 0, vẫn mở sổ (ra-soát vòng 1).
 *  doiDangKeo({ trai, tren }) lúc nút đi theo tay, null khi thả; doiViTri({ phia, y }) khi thả một lượt kéo. */
export function taoKeo(doiDangKeo, doiViTri) {
  let l = null;
  return {
    xuong(e) {
      if (e.button > 0) return;
      const r = e.currentTarget.getBoundingClientRect();
      l = { x: e.clientX, y: e.clientY, trai: r.left, tren: r.top, dx: 0, dy: 0, keo: false, xong: false };
      e.currentTarget.setPointerCapture?.(e.pointerId);
    },
    di(e) {
      if (!l || l.xong) return;
      l.dx = e.clientX - l.x; l.dy = e.clientY - l.y;
      l.keo = l.keo || laKeo(l.dx, l.dy);
      if (l.keo) doiDangKeo({ trai: l.trai + l.dx, tren: l.tren + l.dy });
    },
    tha() {
      if (!l || l.xong) return;
      l.xong = true;
      if (!l.keo) return;
      doiDangKeo(null);
      const v = thaNut(l.trai + l.dx, l.tren + l.dy, globalThis.innerWidth, globalThis.innerHeight);
      ghiViTri(v); doiViTri(v);
    },
    boBam(e) { const keo = !!l?.keo && e.detail > 0; l = null; return keo; },
  };
}

/** Thuộc tính khung nút: đang kéo → theo tay; đã kéo → mép + độ cao (CSS kẹp); chưa kéo → không gì (chỗ như trước). */
export function kieuNut(vt, dangKeo) {
  if (dangKeo) return { style: { top: dangKeo.tren, left: dangKeo.trai, right: 'auto' } };
  return vt ? { 'data-phia': vt.phia, style: { '--chuong-y': `${vt.y}px` } } : {};
}
