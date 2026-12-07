/**
 * NHU-CAU-1 — biểu tượng của một nhu cầu: ảnh riêng (anh) nếu có, không thì một trong 9 hình vẽ sẵn.
 * BIEU_TUONG = đúng bộ mã của App khách (máy chủ giữ cùng danh sách ở server/utils/nhuCau.js — cong_cu/thu_NHUCAU1.js so hai nguồn).
 */
export const BIEU_TUONG = ['moon', 'blossom', 'flame', 'sun', 'swirl', 'drop', 'leaf', 'heart', 'tea'];

const NET = {
  moon: <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />,
  blossom: <><circle cx="12" cy="12" r="2.5" /><path d="M12 9.5C10 6 10 3.5 12 3c2 .5 2 3 0 6.5zM14.4 11.2c3.3-2.2 5.8-2.6 6.4-.7-.1 2-2.7 2.5-6.4.7zM13.5 14.1c2.1 3.4 2.4 5.8.6 6.5-2-.1-2.5-2.6-.6-6.5zM10.5 14.1c-1.9 3.9-4.4 4.4-5.1 2.6.2-1.9 2.7-3 5.1-2.6zM9.6 11.2C5.9 13 3.3 12.5 3.2 10.5c.6-1.9 3.1-1.5 6.4.7z" /></>,
  flame: <path d="M12 21c-3.9 0-6.5-2.6-6.5-6.2 0-3.4 2.6-5.6 3.6-8.8 1.6 1.3 2.4 3 2.4 4.6 1-.8 1.6-2.2 1.6-3.6 2.8 2 5.4 4.9 5.4 7.8C18.5 18.4 15.9 21 12 21z" />,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>,
  swirl: <path d="M12 12a2 2 0 1 1 2-2c0 3-2.5 5-5 5a5 5 0 0 1-5-5 7 7 0 0 1 7-7 8 8 0 0 1 8 8 9 9 0 0 1-9 9" />,
  drop: <path d="M12 3s6 6.4 6 11a6 6 0 0 1-12 0c0-4.6 6-11 6-11z" />,
  leaf: <><path d="M5 19c0-8 5-14 15-14 0 10-6 15-14 15" /><path d="M5 19l8-8" /></>,
  heart: <path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z" />,
  tea: <><path d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V9z" /><path d="M17 10.5h1.5a2.5 2.5 0 0 1 0 5H16.5M8 3.5c-.8.8-.8 2 0 2.8M12 3.5c-.8.8-.8 2 0 2.8" /></>,
};

/** icon: một mã trong BIEU_TUONG; anh: đường ảnh riêng (ưu tiên). co = cỡ điểm ảnh. */
export default function BieuTuongNhuCau({ icon, anh, co = 24 }) {
  if (anh) return <img src={anh} alt="" width={co} height={co} style={{ borderRadius: '50%', objectFit: 'cover', display: 'block' }} />;
  return (
    <svg width={co} height={co} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {NET[icon] || <circle cx="12" cy="12" r="8" />}
    </svg>
  );
}
