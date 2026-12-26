/**
 * DONVI-1b (chủ quán Q6 26.12) — làm đơn của hộ KHÔNG đang bán (huỷ · xoá · đền · hoàn ví · kết thúc gói): máy chủ trả 409 DON_HO_KHAC kèm
 * ho_khac { ten, duoc_lam, xac_nhan }. Người có quyền → ô PIN ghi rõ đơn của hộ nào, gõ xong gửi lại CHÍNH việc đó kèm PIN. Không có quyền → lỗi trả về nơi gọi
 * (hộp Huỷ đơn mở phần gửi duyệt đích danh; chỗ khác hiện lời máy chủ). Màn không tự đoán hộ — máy chủ kiểm mỗi lần.
 */
import { useState } from 'react';
import { tenDai } from '../utils/tenHo';
import HoiPin from './HoiPin';

export const laHoKhac = (e) => e?.code === 'DON_HO_KHAC' && !!e.ho_khac;

/** Nhắc lấy tiền mặt đúng khay — chỉ khi việc vừa làm có ra tiền mặt. */
export const nhacKhay = (ten, tienMat) => (ten && tienMat > 0 ? ` · lấy tiền từ khay ${tenDai(ten)}` : '');

/** → { chay(viec), oPin }. `viec(them)` gọi máy chủ với `them` = {} rồi { pin } | { pin_duyet }; kết quả kèm `ten_ho_khac` khi đơn thuộc hộ khác. */
export function useDonHoKhac(ten = 'làm') {
  const [hoi, setHoi] = useState(null);   // { tenHo, laChu, viec, xong, hong }
  const laChu = !!hoi?.laChu;             // máy chủ nói người này gõ PIN chủ quán hay PIN duyệt
  const chay = async (viec) => {
    try { return await viec({}); } catch (e) {
      if (!laHoKhac(e) || !e.ho_khac.duoc_lam) throw e;
      return new Promise((xong, hong) => { setHoi({ tenHo: e.ho_khac.ten, laChu: e.ho_khac.xac_nhan === 'pin', viec, xong, hong }); });
    }
  };
  const oPin = (
    <HoiPin mo={!!hoi} matKhau={!laChu} ten={ten} tieuDe={hoi && `Đơn của ${tenDai(hoi.tenHo)} — gõ ${laChu ? 'PIN chủ quán' : 'PIN duyệt của bạn'} để ${ten}`}
      chay={async (pin) => hoi.xong({ ...(await hoi.viec(laChu ? { pin } : { pin_duyet: pin })), ten_ho_khac: hoi.tenHo })}
      loiKhac={(e) => hoi.hong(e)}
      dong={() => {   // bấm Huỷ → nơi gọi thôi chờ; đóng vì xong / vì lỗi thì lời hứa đã có kết quả hoặc có ngay sau lệnh này
        const { hong } = hoi;
        setHoi(null);
        setTimeout(() => hong(new Error('Chưa làm gì — bạn đã đóng ô PIN')));
      }} />
  );
  return { chay, oPin };
}
