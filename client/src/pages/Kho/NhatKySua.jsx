/**
 * KHO-SUA-LOAT-1 D2 / E2 — "Nhật ký sửa" của một nguyên liệu (trong thẻ, dưới lịch sử lô) hoặc một nhà cung cấp: mới nhất trên, mỗi lượt
 * "<người> · dd.mm hh:mm · Lý do: …" + từng dòng "<ô>: cũ → mới". Máy chủ trả 20 lượt / lần + mốc `truoc` cho "Xem thêm"; nhân viên không nhận dòng giá.
 * Props: duong = '/kho/nguyen-lieu/<id>' hoặc '/kho/nha-cung-cap/<id>' · lamMoi (đổi → tải lại từ đầu).
 */
import { useEffect, useState } from 'react';
import { api } from '../../utils/api';

const luc = (x) => (x ? `${x.slice(8, 10)}.${x.slice(5, 7)} ${x.slice(11, 16)}` : '');

export default function NhatKySua({ duong, lamMoi = 0 }) {
  const [ds, setDs] = useState([]);
  const [truoc, setTruoc] = useState(null);
  const [loi, setLoi] = useState('');
  const tai = (moc) => api.get(`${duong}/nhat-ky${moc ? `?truoc=${encodeURIComponent(moc)}` : ''}`)
    .then((r) => { setDs((cu) => (moc ? [...cu, ...r.luot] : r.luot)); setTruoc(r.truoc); setLoi(''); })
    .catch((e) => setLoi(e.message));
  useEffect(() => { tai(null); }, [duong, lamMoi]);   // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="kho-nhat-ky">
      <h4 className="kho-muc">Nhật ký sửa</h4>
      {loi && <div className="kho-loi">{loi}</div>}
      {!loi && !ds.length && <p className="kho-nho">Chưa ai sửa.</p>}
      {ds.map((l) => (
        <div key={l.ma_luot} className="kho-lo">
          <div className="kho-nho"><b>{l.nguoi}</b> · {luc(l.luc)} · Lý do: {l.ly_do}</div>
          {l.dong.map((d, i) => <div key={i} className="kho-nho">{d.nhan}: <span className="kho-cu">{d.cu}</span> → <b>{d.moi}</b></div>)}
        </div>
      ))}
      {truoc && <button type="button" className="btn btn-sm btn-outline" onClick={() => tai(truoc)}>Xem thêm</button>}
    </div>
  );
}
