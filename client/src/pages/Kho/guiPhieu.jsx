/**
 * QUYEN-THEM-2 (chủ quán duyệt 24.12) — gửi phiếu kho có thể CHỜ DUYỆT, MỘT chỗ cho bốn màn (Pha chế · Đặt hàng · Phát sinh · thẻ nguyên liệu › Xuất / hao hụt).
 * Gửi kèm `hoi_nguoi_duyet: 1`: phiếu chờ duyệt mà có hơn một người duyệt được → máy chủ trả 409 CAN_CHON_NGUOI_DUYET, CHƯA ghi gì → hiện hộp "Gửi ai duyệt"
 * (HopGuiDuyet dùng chung) → gửi lại CÙNG thân (cùng ma_gui) kèm `nguoi_duyet`. Phiếu tự duyệt / một người duyệt → máy chủ ghi luôn, không hỏi.
 * Máy chủ tự kiểm người chọn (sai → 400 NGUOI_DUYET_SAI) và tự quyết ai duyệt được — màn chỉ hiển thị.
 */
import { useState } from 'react';
import { api } from '../../utils/api';
import HopGuiDuyet from '../../components/HopGuiDuyet';

/** → { guiPhieu(duong, than, tieuDe) → Promise<kết quả máy chủ | null (người gửi bấm Huỷ ở hộp chọn — chưa ghi gì)>, hopChon (vẽ trong màn) } */
export function useGuiPhieu() {
  const [hoi, setHoi] = useState(null);
  const guiPhieu = (duong, than, tieuDe) => new Promise((ok, loi) => {
    api.post(duong, { ...than, hoi_nguoi_duyet: 1 }).then(ok, (e) => {
      if (e?.code !== 'CAN_CHON_NGUOI_DUYET') { loi(e); return; }
      setHoi({ tieuDe, gui: async (n) => ok(await api.post(duong, { ...than, nguoi_duyet: n })), dong: () => { setHoi(null); ok(null); } });
    });
  });
  const hopChon = hoi && <HopGuiDuyet loai="phieu_kho" tieuDe={hoi.tieuDe} gui={hoi.gui} dong={hoi.dong} />;
  return { guiPhieu, hopChon };
}

/** Người xem duyệt / từ chối được phiếu chờ này? — CÙNG vị từ máy chủ (viec/tinh.js CHON): không gửi ai · gửi đúng người xem · chủ quán. Chỉ để giấu nút. */
export const duyetDuocPhieu = (p, user) => !p?.nguoi_duyet_chon || p.nguoi_duyet_chon === user?.username || user?.role === 'owner';
