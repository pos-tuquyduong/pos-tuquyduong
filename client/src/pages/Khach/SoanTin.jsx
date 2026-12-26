/**
 * KHACH-TQ-1 — MỘT ngăn soạn cho cả nhóm lẫn một khách. Máy đặt lời gọi đúng tên từng người (máy chủ: thong_bao/loiGoi.js), người gửi chỉ viết phần sau.
 * Gửi trong App đi đúng đường gửi chung POST /thong-bao/tin (công tắc, giờ yên lặng, trần mỗi khách, sổ gửi). Nhắn Zalo: chép lời nhắn rồi mở Zalo của
 * MÁY ĐANG BẤM — POS không gửi gì tới Zalo, không biết tin đã đi hay chưa nên không ghi "đã gửi".
 * props: ma (khoá MAU_TIN) · guiCho (nhóm máy chủ, 'khach_<id>') · khach ({ phone, name }, chỉ khi nhắn một người) · dsGui (chữ sau số) · dong()
 */
import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { api } from '../../utils/api';
import { hienNgayGio } from '../../utils/ngayVN';
import { baoXong, baoLoiTu, lyDoLoi } from '../../components/thongBaoKho.js';
import LoiO from '../../components/LoiO';
import ThuLai from '../../components/ThuLai';
import { MAU_TIN, nhanZalo } from './tinh';

const TIN_MOT_CHIEU = 'Tin trong App là một chiều. Muốn khách trả lời thì dùng Zalo.';

/** Vì sao một khách không nhận được tin trong App (số máy chủ đếm) — null = nhận được. */
function vanMot(tt) {
  if (!tt.bat) return 'Quán đang tắt Thông báo cho khách nên nhắn qua Zalo.';
  if (tt.so_nhan) return null;
  if (tt.tat_uu_dai) return 'Khách đang không nhận Ưu đãi trong App nên nhắn qua Zalo.';   // khách tự tắt, hoặc chưa mở lại App từ lúc quán bật lại công tắc
  if (tt.du_tran) return 'Hôm nay khách đã nhận đủ tin của quán nên nhắn qua Zalo.';
  return 'Khách này chưa có App nên nhắn qua Zalo.';
}

export default function SoanTin({ ma, guiCho, khach, dsGui = 'khách', dong }) {
  const [tt, setTt] = useState(null);        // GET /thong-bao/tin-ten
  const [loiTai, setLoiTai] = useState(null);
  const [mau, setMau] = useState(0);
  const [chu, setChu] = useState(MAU_TIN[ma][0][1]);
  const [xem, setXem] = useState(0);
  const [dang, setDang] = useState(false);
  const [loi, setLoi] = useState('');
  const [tuChep, setTuChep] = useState(null);   // chép không được → { duong }: hiện lời nhắn để tự chép
  const khoa = useRef(false);                   // hai cú bấm sát nhau chỉ một lệnh đi

  const tai = () => { setLoiTai(null); api.get(`/thong-bao/tin-ten?gui_cho=${encodeURIComponent(guiCho)}`).then(setTt).catch(setLoiTai); };
  useEffect(tai, [guiCho]);

  const goi = tt?.goi?.[xem % (tt.goi.length || 1)] || '';
  const loiNhan = `${goi} ${chu.trim()}`;

  const gui = async (henLuc) => {
    setLoi('');
    try {
      const r = await api.post('/thong-bao/tin', { loai: 'tin_quan', tieu_de: tt.tieu_de, noi_dung: `${tt.dau_cho} ${chu.trim()}`, mo: 'trang_chu', gui_cho: guiCho, ...(henLuc ? { hen_luc: henLuc } : {}) });
      baoXong(r.trung ? r.canh_bao[0].chu
        : henLuc ? `Đã hẹn gửi lúc ${hienNgayGio(r.tin.hen_luc)}` : khach ? `Đang gửi vào App của ${khach.name || khach.phone}` : `Đang gửi ${tt.so_nhan} tin, mỗi khách một tin mang tên mình`);
      dong();
    } catch (e) {
      if (e.code === 'GIO_YEN_LANG' && e.goi_y && window.confirm(`${e.message}\nHẹn gửi lúc ${hienNgayGio(e.goi_y)}?`)) return gui(e.goi_y);
      setLoi(lyDoLoi(e)); baoLoiTu('gửi tin', e);
    }
    return undefined;
  };
  const bamGui = async () => {
    if (khoa.current) return;
    if (!khach && !window.confirm(`Gửi ${tt.so_nhan} tin, mỗi khách một tin mang tên mình?`)) return;
    khoa.current = true; setDang(true);
    try { await gui(); } finally { khoa.current = false; setDang(false); }
  };
  const bamZalo = async () => {
    const r = await nhanZalo({ loi: loiNhan, sdt: khach.phone, chep: (c) => navigator.clipboard.writeText(c),
      mo: (d) => { if (!window.open(d, '_blank')) window.location.href = d; } });   // cửa sổ mới bị chặn (iPhone) → mở ngay trên trang này
    if (r.chep) { baoXong('Đã chép lời nhắn, dán vào Zalo'); setTuChep(null); } else setTuChep(r);
  };

  const van = tt && khach ? vanMot(tt) : null;
  const trongApp = tt && !van;
  const du = !!tt && !!chu.trim() && !dang;
  return (
    <div className="modal-overlay kq-nen" onClick={dong}>
      <div className="kq-ngan" role="dialog" aria-modal="true" aria-label="Nhắn tin" onClick={(e) => e.stopPropagation()}>
        <div className="kq-hd">
          <h2>{khach ? `Nhắn ${khach.name || khach.phone}` : `Nhắn ${tt ? tt.so_khach : ''} ${dsGui}`}</h2>
          <button type="button" className="btn btn-outline" onClick={dong} aria-label="Đóng"><X size={18} /></button>
        </div>
        {loiTai ? <ThuLai loi={loiTai} onThuLai={tai} /> : !tt ? <div className="loading">Đang tải…</div> : (
          <>
            <div className="kq-mau">
              {MAU_TIN[ma].map(([ten, loiMau], i) => (
                <button key={ten} type="button" className={`btn btn-outline${mau === i ? ' on' : ''}`} aria-pressed={mau === i} onClick={() => { setMau(i); setChu(loiMau); }}>{ten}</button>
              ))}
            </div>
            <label className="kq-goi"><b>{khach ? goi : tt.dau_cho}</b>
              <textarea value={chu} maxLength={tt.loi_toi_da} aria-label="Lời nhắn" onChange={(e) => setChu(e.target.value.replace(/[\r\n]+/g, ' '))} /></label>   {/* tin một dòng: máy chủ không nhận xuống dòng */}
            {(khach || tt.so_nhan > 0) && (
              <div className="kq-tb">
                <div><span>{goi.replace(/ ơi,$/, '')} sẽ thấy</span>{tt.goi.length > 1 && <button type="button" onClick={() => setXem(xem + 1)}>Xem khách khác</button>}</div>
                <p><b>{tt.tieu_de}</b>{loiNhan}</p>
              </div>
            )}
            <LoiO loi={loi} />
            {khach ? (
              <>
                <div className={trongApp ? 'kq-hai' : 'kq-mot'}>
                  {trongApp && <button type="button" className="btn btn-primary" disabled={!du} onClick={bamGui}>{dang ? 'Đang gửi…' : 'Gửi trong App'}</button>}
                  <button type="button" className={`btn ${trongApp ? 'btn-outline' : 'btn-primary'}`} disabled={!du} onClick={bamZalo}>Nhắn Zalo</button>
                </div>
                <p>Tin đi từ Zalo đang đăng nhập trên máy này.</p>
                {tuChep && (
                  <div className="kq-chep">
                    Máy này không cho chép tự động. Bạn giữ tay vào lời nhắn dưới đây để chép, rồi mở Zalo và dán.
                    <textarea readOnly value={loiNhan} aria-label="Lời nhắn để chép" onFocus={(e) => e.target.select()} />
                    <a className="btn btn-outline" href={tuChep.duong} target="_blank" rel="noreferrer">Mở Zalo</a>
                  </div>
                )}
                <p>{van || TIN_MOT_CHIEU}</p>
              </>
            ) : !tt.bat ? <p>Quán đang tắt Thông báo cho khách. Bật ở màn Thông báo cho khách rồi gửi.</p> : (
              <>
                <p>{tt.so_nhan} khách có App sẽ nhận, mỗi người một tin mang tên mình.
                  {tt.chua_app > 0 && ` ${tt.chua_app} khách chưa có App: mở từng khách để nhắn Zalo.`}
                  {tt.tat_uu_dai > 0 && ` ${tt.tat_uu_dai} khách đang không nhận Ưu đãi trong App nên không gửi.`}
                  {tt.du_tran > 0 && ` ${tt.du_tran} khách hôm nay đã nhận đủ tin.`}</p>
                <button type="button" className="btn btn-primary" disabled={!du || !tt.so_nhan} onClick={bamGui}>{dang ? 'Đang gửi…' : `Gửi ${tt.so_nhan} tin`}</button>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
