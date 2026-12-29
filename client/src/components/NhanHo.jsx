/**
 * DONVI-1c — chữ ghi rõ số đang xem là của AI. `ho` = { id, ten } máy chủ gửi kèm câu trả lời (chỉ khi quán có từ hai hộ) → quán một hộ không hiện gì.
 */
import { tenDai } from '../utils/tenHo';

/** Dòng "Số của HỘ KINH DOANH …" trên đầu một báo cáo. */
export const SoCuaHo = ({ ho }) => (ho ? <div className="so-cua-ho">Số của <b>{tenDai(ho.ten)}</b></div> : null);

/** Chữ gắn cạnh số KHÔNG chia được theo hộ. */
export const caQuan = (ho) => (ho ? ' (cả quán)' : '');
