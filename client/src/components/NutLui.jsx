/**
 * GIAO-DIEN-5 A1 — nút ← chung của màn con (màn KHÔNG nằm trong menu chính): đứng bên trái tiêu đề, cao ≥ 44 px.
 * Dùng: <NutLui den="/quan-ly" ten="Quản lý" />. Điện thoại chỉ còn mũi tên (chữ ẩn bằng CSS, aria-label giữ nguyên).
 * Đi về đâu: nếu màn đứng ngay trước CHÍNH LÀ đích → lùi một bước lịch sử (giữ cuộn, bộ lọc của màn trước); không thì đi thẳng tới đích
 * (mở bằng đường dẫn, tải lại trang, hoặc trước đó là một thẻ khác) — nhãn "← Quản lý" luôn đúng với nơi tới.
 */
import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { coChuaLuu } from './thayDoiKho.js';
import { hoiBo } from '../utils/chuaLuu';
import HopHoi from '../pages/Kho/HopHoi';

let duongTruoc = null;   // đường dẫn + ?query của màn đứng ngay trước màn hiện tại — Layout ghi, NutLui đọc lúc bấm

const boGachCuoi = (d) => { const s = String(d ?? '').split('?')[0]; return s.length > 1 ? s.replace(/\/+$/, '') : s; };   // bỏ ?query: Đơn hàng lọc theo mã › Hoàn tiền › ← vẫn lùi về đúng đơn đã lọc

/** -1 = lùi một bước; chuỗi = đi tới đường dẫn đó. Hàm thuần (bài thử dựng thật). `veTruoc` (DT-LUI-1): màn mở từ nơi nào cũng được (ngăn Thêm) → có màn trước là lùi, không có (mở bằng đường dẫn / tải lại) mới đi tới `den`. */
export const quyetDinhLui = (truoc, den, veTruoc = false) => (truoc && (veTruoc || boGachCuoi(truoc) === boGachCuoi(den)) ? -1 : den);

/** Layout gọi MỘT lần: ghi lại đường dẫn của màn trước mỗi khi đổi màn. */
export function useGhiDuongTruoc() {
  const { pathname, search } = useLocation();   // cả search: đổi thẻ ?the= bằng Link cùng đường dẫn vẫn là đổi màn
  const hienTai = useRef(null);
  useEffect(() => { duongTruoc = hienTai.current; hienTai.current = pathname + search; }, [pathname, search]);
}

export default function NutLui({ den, ten, veTruoc = false, chiDienThoai = false }) {   // chiDienThoai: máy tính đã có lối ở thanh trái → chỉ hiện ở ≤ 768 px
  const navigate = useNavigate();
  const [hoi, setHoi] = useState(null);   // QUAN-TT-1: còn thay đổi chưa lưu (sổ thayDoiKho) → hỏi trong màn trước khi đi
  const ve = () => navigate(quyetDinhLui(duongTruoc, den, veTruoc));   // navigate(-1) hoặc navigate('/đích')
  return (
    <>
    <button type="button" className={`nut-lui${chiDienThoai ? ' nut-lui-dt' : ''}`} onClick={() => (coChuaLuu() ? setHoi(hoiBo(ve)) : ve())} aria-label={`Quay lại ${ten}`}>
      <ArrowLeft size={20} aria-hidden="true" />
      <span className="nut-lui-chu">{ten}</span>
    </button>
    <HopHoi hoi={hoi} onO={() => setHoi(null)} />
    </>
  );
}
