/**
 * QUYEN-THEM-1 luật 12 (Q11, vòng sửa 2) — hộp "Gửi ai duyệt" cho việc người phải XIN (Chỉnh ví tay · Huỷ gift card): chọn ĐÚNG MỘT người trong danh sách
 * máy chủ trả (phần chung chonNguoiDuyet.jsx); chỉ người đó + chủ quán thấy / duyệt. Chỉ MỘT người còn quyền → gửi thẳng, không vẽ hộp (vòng sửa 4).
 * `gui(username)` gửi thật, ném lỗi nếu hỏng (lỗi hiện dưới ô, hộp vẫn mở). Máy chủ kiểm lại người chọn (sai → 400 NGUOI_DUYET_SAI) — màn chỉ hiển thị.
 */
import { useState, useEffect } from 'react';
import { lyDoLoi } from './thongBaoKho.js';
import LoiO from './LoiO';
import { useNguoiDuyet, oChonNguoiDuyet, CHUA_CO_NGUOI } from './chonNguoiDuyet';

export default function HopGuiDuyet({ loai, tieuDe, gui, dong }) {
  const nd = useNguoiDuyet(loai);
  const [loi, setLoi] = useState('');
  const [dang, setDang] = useState(false);
  const guiDi = async (n) => {
    setDang(true); setLoi('');
    try { await gui(n); dong(); } catch (e) { setLoi(lyDoLoi(e)); } finally { setDang(false); }
  };
  const motNguoi = nd.ds?.length === 1 ? nd.ds[0].username : '';
  useEffect(() => { if (motNguoi) guiDi(motNguoi); }, [motNguoi]);   // một người còn quyền → chọn sẵn, không hỏi (phiếu luật 12)
  const xacNhan = async (ev) => {
    ev.preventDefault();
    if (!nd.nguoi) { setLoi(CHUA_CO_NGUOI); return; }
    await guiDi(nd.nguoi);
  };
  if (!nd.ds || (motNguoi && !loi)) return null;   // đang tải / đang gửi thẳng — gửi lỗi thì hiện hộp để bấm lại hoặc huỷ
  return (
    <div className="hoi-pin-nen" role="dialog" aria-modal="true" aria-label="Gửi ai duyệt">
      <form className="hoi-pin" onSubmit={xacNhan}>
        <div style={{ fontWeight: 700, marginBottom: 8 }}>{tieuDe}</div>
        {oChonNguoiDuyet(nd)}
        <LoiO loi={loi || nd.loiTai} />
        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 12 }}>
          <button type="button" className="btn btn-outline" disabled={dang} onClick={dong}>Huỷ</button>
          <button type="submit" className="btn btn-primary" disabled={dang}>{dang ? 'Đang gửi…' : 'Gửi yêu cầu'}</button>
        </div>
      </form>
    </div>
  );
}
