/**
 * KHO-SUA-LOAT-1 C3 / D1 / E2 — hộp "Xem lại & lưu" DÙNG CHUNG cho bảng sửa loạt, thẻ nguyên liệu và màn Nhà cung cấp: danh sách "<tên> · <ô>: cũ → mới"
 * + ô Lý do (bắt buộc; chip nhanh điền chữ, gõ thêm được). Nút Lưu mờ tới khi có lý do. Máy chủ vẫn tự kiểm lý do (ghiNguyenLieu.sua).
 * Props: tieuDe · dong = [{ ten, nhan, cu, moi }] · loi (chữ báo của lần lưu trước — vd 409) · dang · onLuu(lyDo) · onThoi.
 */
import { useState } from 'react';

export const LY_DO_NHANH = ['Nhà cung cấp đổi giá', 'Đổi nhà cung cấp', 'Sửa nhập nhầm', 'Xếp lại nhóm'];
export const LY_DO_TOI_DA = 200;   // cùng số máy chủ (ghiNguyenLieu.LY_DO_TOI_DA)

export default function HopLyDo({ tieuDe = 'Xem lại thay đổi', dong, loi = '', dang = false, onLuu, onThoi }) {
  const [lyDo, setLyDo] = useState('');
  return (
    <div className="kho-hop-nen" role="presentation" onClick={dang ? undefined : onThoi}>
      <div className="kho-hop kho-hop-ly-do" role="dialog" aria-modal="true" aria-label={tieuDe} onClick={(e) => e.stopPropagation()}>
        <h4>{tieuDe}</h4>
        <ul className="kho-ds-doi">
          {dong.map((d, i) => <li key={i}><b>{d.ten}</b> · {d.nhan}: <span className="kho-cu">{d.cu}</span> → <b>{d.moi}</b></li>)}
        </ul>
        <label className="kho-nho" htmlFor="kho-ly-do">Lý do (bắt buộc)</label>
        <div className="kho-chip-hang" role="group" aria-label="Lý do nhanh">
          {LY_DO_NHANH.map((c) => <button key={c} type="button" className="kho-chip" aria-pressed={lyDo === c} onClick={() => setLyDo(c)}>{c}</button>)}
        </div>
        <input id="kho-ly-do" className="input kho-o-go" value={lyDo} maxLength={LY_DO_TOI_DA} placeholder="Gõ lý do…" onChange={(e) => setLyDo(e.target.value)}
          style={{ width: '100%' }} />
        {loi && <div className="kho-loi" role="alert">{loi}</div>}
        <div className="kho-hang" style={{ justifyContent: 'flex-end', marginTop: '0.75rem' }}>
          <button type="button" className="btn btn-outline" disabled={dang} onClick={onThoi}>Quay lại</button>
          <button type="button" className="btn btn-primary" disabled={dang || !lyDo.trim()} onClick={() => onLuu(lyDo.trim())}>{dang ? 'Đang lưu…' : 'Lưu'}</button>
        </div>
      </div>
    </div>
  );
}
