/**
 * KHO-THE-1 E1 — ảnh nhận diện nguyên liệu (không bắt buộc). Máy chủ trả `anh` = phiên bản (null = chưa có); byte lấy qua GET /kho/nguyen-lieu/:id/anh
 * (cần đăng nhập — không gắn thẳng <img src>), nhớ theo id + phiên bản (đổi ảnh = phiên bản mới, tự tải lại).
 *  - AnhNho: ảnh nhỏ cạnh tên ở danh sách / đầu thẻ (mọi vai trò xem). ANH-XEM-1: có `xem` (tên nguyên liệu) → bấm = xem to (đầu thẻ);
 *    danh sách KHÔNG truyền — bấm cả thẻ vẫn là mở thẻ.
 *  - KhoiAnh: chọn / chụp → thu nhỏ ở máy (ANH_NGUYEN_LIEU, thuNhoAnh dùng chung) → gửi; Xoá ảnh. Chưa có id (thêm mới) → giữ ảnh, onGiu(blob) — màn gửi sau Lưu.
 */
import { useEffect, useState } from 'react';
import { api } from '../../utils/api';
import { baoXong, baoLoiTu } from '../../components/thongBaoKho.js';
import { thuNhoAnh, guiAnhNguyenLieu, ANH_NGUYEN_LIEU, kb } from './anh';
import { BamXemAnh, NutTaiAnh } from '../../components/XemAnh';   // ANH-XEM-1: ảnh là data URL → tải về không cần gọi lại máy chủ

const NHO = new Map();   // "id:phiên bản" → data URL

function useAnh(id, anh) {
  const khoa = `${id}:${anh}`;
  const [url, setUrl] = useState(NHO.get(khoa) || null);
  useEffect(() => {
    if (!id || !anh) { setUrl(null); return undefined; }
    if (NHO.has(khoa)) { setUrl(NHO.get(khoa)); return undefined; }
    let con = true;
    api.get(`/kho/nguyen-lieu/${id}/anh`).then((r) => { const u = `data:${r.kieu};base64,${r.du_lieu}`; NHO.set(khoa, u); if (con) setUrl(u); })
      .catch(() => { /* không có ảnh / mạng — chỉ là ảnh nhận diện, bỏ qua */ });
    return () => { con = false; };
  }, [id, anh, khoa]);
  return url;
}

export function AnhNho({ id, anh, co = 36, xem }) {
  const url = useAnh(id, anh);
  if (!url) return null;
  const hinh = <img src={url} alt="" width={co} height={co} className="kho-anh-nl" style={{ width: co, height: co }} />;
  return xem ? <BamXemAnh anh={url} ten={`Ảnh ${xem}`} tenTep={xem}>{hinh}</BamXemAnh> : hinh;
}

export function KhoiAnh({ id, anh, ten, suaDuoc, onDoi, onGiu, giu }) {
  const daCo = useAnh(id, anh);
  const [dang, setDang] = useState(false);
  const [xem, setXem] = useState(null);   // ảnh đang giữ (thêm mới)
  const url = id ? daCo : xem;
  const chon = async (e) => {
    const tep = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!tep || dang) return;
    setDang(true);
    try {
      const khoi = await thuNhoAnh(tep, ANH_NGUYEN_LIEU);
      if (!khoi) throw new Error('Máy này không thu nhỏ được ảnh — thử ảnh khác');
      if (!id) { setXem(URL.createObjectURL(khoi)); onGiu(khoi); return; }
      const r = await guiAnhNguyenLieu(id, khoi);
      baoXong(`Đã lưu ảnh (${kb(r.co)})`);
      onDoi();
    } catch (err) { baoLoiTu('lưu ảnh', err); } finally { setDang(false); }
  };
  const xoa = async () => {
    if (dang) return;
    if (!id) { setXem(null); onGiu(null); return; }
    setDang(true);
    try { await api.delete(`/kho/nguyen-lieu/${id}/anh`); baoXong('Đã xoá ảnh'); onDoi(); } catch (err) { baoLoiTu('xoá ảnh', err); } finally { setDang(false); }
  };
  return (
    <div className="kho-hang" style={{ alignItems: 'center' }}>
      <BamXemAnh anh={url} ten={`Ảnh ${ten || 'nguyên liệu'}`} tenTep={ten}><span className="kho-o-anh">{url ? <img src={url} alt="" width={64} height={64} /> : <span className="kho-nho">Chưa có ảnh</span>}</span></BamXemAnh>
      {suaDuoc && <label className="btn btn-outline">{dang ? 'Đang lưu…' : url ? 'Đổi ảnh' : 'Chọn / chụp ảnh'}
        <input type="file" disabled={dang} accept="image/*" onChange={chon} style={{ display: 'none' }} /></label>}
      {suaDuoc && (url || giu) && <button type="button" className="btn btn-outline" disabled={dang} onClick={xoa}>Xoá ảnh</button>}
      {id && <NutTaiAnh anh={url} tenTep={ten} />}
    </div>
  );
}
