/**
 * BH-3 — dòng chỉ đọc dưới ô giá của món: "Giá theo hạng: Vàng 33.250đ · Kim Cương 31.500đ" (món nhiều cỡ: mỗi cỡ một dòng).
 * Số do MÁY CHỦ tính (GET /products/:id/gia-hang → giaCacHang, cùng hàm với App KH) — ở đây chỉ ghép chữ, KHÔNG chép công thức giá hạng.
 * Đọc món ĐÃ LƯU; `dl` đổi (sau Lưu) → hỏi lại. Món mới (chưa có id) / không hạng nào đang bật → không vẽ gì.
 */
import { useEffect, useState } from 'react';
import { api } from '../../utils/api';
import { tien } from './chung';

const chuHang = (ds) => ds.map((h) => `${h.ten} ${tien(h.gia)}`).join(' · ');

export default function GiaTheoHang({ spId, dl, coDoi = false }) {
  const [kq, setKq] = useState(null);
  const [loi, setLoi] = useState(false);
  useEffect(() => {
    if (!spId) return undefined;
    let con = true;
    api.get(`/products/${spId}/gia-hang`).then((r) => { if (con) { setKq(r); setLoi(false); } }).catch(() => { if (con) { setKq(null); setLoi(true); } });
    return () => { con = false; };
  }, [spId, dl]);
  if (!spId) return null;
  if (loi) return <div className="kho-nho">Chưa tải được giá theo hạng</div>;
  if (!kq?.hang?.length) return null;
  const dong = kq.co ? kq.co.map((c) => ({ nhan: ` · ${c.ten_ngan}`, ds: c.hang })) : [{ nhan: '', ds: kq.hang }];
  return (
    <div className="kho-nho" style={{ margin: '0.4rem 0' }}>
      {dong.map((d) => <div key={d.nhan}>Giá theo hạng{d.nhan}: {chuHang(d.ds)}</div>)}
      {coDoi && <div>(đang sửa giá — bấm Lưu để cập nhật)</div>}
    </div>
  );
}
