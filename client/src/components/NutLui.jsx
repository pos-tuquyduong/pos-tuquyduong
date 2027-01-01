/**
 * GIAO-DIEN-5 A1 — nút ← chung của màn con (màn KHÔNG nằm trong menu chính): đứng bên trái tiêu đề, cao ≥ 44 px.
 * Dùng: <NutLui den="/quan-ly" ten="Cài đặt" />. Điện thoại chỉ còn mũi tên (chữ ẩn bằng CSS, aria-label giữ nguyên).
 * Đi về đâu: nếu màn đứng ngay trước CHÍNH LÀ đích → lùi một bước lịch sử (giữ cuộn, bộ lọc của màn trước); không thì đi thẳng tới đích
 * (mở bằng đường dẫn, tải lại trang, hoặc trước đó là một thẻ khác) — nhãn "← Cài đặt" luôn đúng với nơi tới. Đi thẳng tới đích thì THẾ CHỖ màn đang mở
 * (KHO-GON-3): bấm ← tiếp không quay ngược lại màn vừa rời.
 */
import { useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { diHoacHoi } from '../utils/chuaLuu';   // QUAN-TT-1: còn thay đổi chưa lưu → hộp hỏi chung của Layout

let duongTruoc = null;   // đường dẫn + ?query của màn đứng ngay trước màn hiện tại — Layout ghi, NutLui đọc lúc bấm

const boGachCuoi = (d) => { const s = String(d ?? '').split('?')[0]; return s.length > 1 ? s.replace(/\/+$/, '') : s; };   // bỏ ?query: Đơn hàng lọc theo mã › Hoàn tiền › ← vẫn lùi về đúng đơn đã lọc

/** -1 = lùi một bước; chuỗi = đi tới đường dẫn đó. Hàm thuần (bài thử dựng thật). `veTruoc` (DT-LUI-1): màn mở từ nơi nào cũng được (ngăn Thêm) → có màn trước là lùi, không có (mở bằng đường dẫn / tải lại) mới đi tới `den`. */
export const quyetDinhLui = (truoc, den, veTruoc = false) => (truoc && (veTruoc || boGachCuoi(truoc) === boGachCuoi(den)) ? -1 : den);

/** Layout gọi MỘT lần: ghi lại đường dẫn của màn trước mỗi khi đổi màn. */
export function useGhiDuongTruoc() {
  const { pathname, search } = useLocation();   // cả search: đổi thẻ ?the= bằng Link cùng đường dẫn vẫn là đổi màn
  const hienTai = useRef(null);
  // window.history.state.idx (react-router ghi, tải lại trang vẫn còn): 0 = màn đầu tiên — không có gì để lùi về, kể cả khi vừa đổi màn bằng thế chỗ.
  // Vừa tải lại trang giữa chừng: có màn trước nhưng không biết là màn nào → '?' (chỉ nút veTruoc lùi, nút có đích cố định vẫn đi thẳng tới đích).
  useEffect(() => { const idx = window.history?.state?.idx; duongTruoc = idx > 0 ? hienTai.current ?? '?' : null; hienTai.current = pathname + search; }, [pathname, search]);
}

/** Hàm lùi một bước, cùng luật với nút ← — cho màn tự lùi sau khi làm xong việc (lưu, xoá, chốt). */
export function useLui(den, veTruoc = false) {
  const navigate = useNavigate();
  const { key } = useLocation();
  const daLui = useRef(null);   // đã lùi từ màn này rồi: bấm hai lần liền tay không lùi hai lớp
  useEffect(() => { daLui.current = null; }, [key]);   // bấm Tiến quay lại đúng màn vừa rời (key như trước) → ← lại dùng được
  return () => {
    if (daLui.current === key) return;
    daLui.current = key;
    navigate(quyetDinhLui(duongTruoc, den, veTruoc), { replace: true });   // navigate(-1) bỏ qua replace; navigate('/đích') thế chỗ màn đang mở
  };
}

export default function NutLui({ den, ten, veTruoc = false, chiDienThoai = false, lui = null }) {   // lui: màn đang ở bước 2, 3… của cùng một việc → ← về bước trước, không rời màn. chiDienThoai: máy tính đã có lối ở thanh trái → chỉ hiện ở ≤ 768 px
  const ve = useLui(den, veTruoc);
  return (
    <button type="button" className={`nut-lui${chiDienThoai ? ' nut-lui-dt' : ''}`} onClick={() => (lui ? lui() : diHoacHoi(ve))} aria-label={`Quay lại ${ten}`}>
      <ArrowLeft size={20} aria-hidden="true" />
      <span className="nut-lui-chu">{ten}</span>
    </button>
  );
}
