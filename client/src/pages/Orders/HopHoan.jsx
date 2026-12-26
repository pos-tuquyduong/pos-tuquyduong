/**
 * HOAN-TIEN-2b — hộp "↩ Hoàn tiền" của chi tiết đơn (📦 Đơn). Số "tối đa", cách được chọn, người duyệt: máy chủ trả (GET /hoan/don/:id) — hộp KHÔNG tự
 * tính / chặn trần (máy chủ trả VUOT_TRAN, hộp hiện nguyên lời). Chủ quán gõ PIN → hoàn ngay; người khác chọn người duyệt → yêu cầu vào Cần duyệt.
 * Mã lượt bấm: mỗi lần mở hộp một mã, TRỪ khi lần gửi trước của đơn này chưa rõ đã ghi chưa — đánh dấu treo TRƯỚC khi gửi, ở sổ phiên (còn sau F5 /
 * hộp bị gỡ giữa chừng) → hộp mở lại dùng LẠI mã (soMaTreo). Máy chủ đã ghi: cùng thân → trả `trung` (câu vàng, không báo "Đã hoàn", lần bấm sau mã mới);
 * khác thân → 409 KHOA_GUI_DA_DUNG (đóng hộp, tải lại). Đang gửi: nút gửi, nút Thôi và nền đều khoá. Đóng hộp → nơi gọi tải lại khoản / trần (dongHoan).
 * Trình tự bấm gửi nằm ở hàm thuần bamGui (utils/hoanTien.js) — sửa ở đó, không viết lại ở đây.
 */
import { useState } from 'react';
import { hoanApi, khoMaGhi, cauDaGhi } from '../../utils/api';
import { TEN_CACH, tien, formMoi, thieuGi, taoGui, soMaTreo, bamGui } from '../../utils/hoanTien.js';
import { baoXong, baoLoi, lyDoLoi } from '../../components/thongBaoKho.js';
import { tenDai } from '../../utils/hoQuay';   // DONVI-1b
import HoiPin from '../../components/HoiPin';   // QUYEN-THEM-1 luật 8: chưa có PIN duyệt → đặt ngay trong hộp chung

const o = { width: '100%', boxSizing: 'border-box', marginTop: 6 };
const maTreo = soMaTreo(khoMaGhi);

/** Mã lời máy chủ KHÔNG vẽ ở chi tiết đơn: bill chưa thu (thu ở màn Bán hàng) · đơn đã huỷ / hoàn hết (ke_hoach §9.5: chỉ đơn ĐÃ THU mà tran 0). */
const KHONG_NOI = ['DON_CHUA_THU', 'DON_KHONG_HOAN_DUOC'];

/** Lời máy chủ khi đơn đã thu mà không hoàn được (đơn sàn, có gói, đơn nạp…). Còn hoàn được / không lời / mã trong KHONG_NOI → không vẽ. */
export function LyDoKhongHoan({ du }) {
  if (!du?.khong_hoan || KHONG_NOI.includes(du.khong_hoan.code)) return null;
  return <div style={{ fontSize: 13, color: 'var(--phu)', marginTop: 8 }}>Không hoàn tiền được: {du.khong_hoan.error}</div>;
}

export function KhungHoan({ du, laChu, f, dang, loi, vang, doi, gui, dong }) {
  const thieu = thieuGi(f, du, laChu);
  const khongAi = !laChu && !du.nguoi_duyet?.length;
  return (
    <div onClick={(e) => e.stopPropagation()} style={{ background: '#fff', borderRadius: 12, width: '100%', maxWidth: 440, padding: '1rem', maxHeight: '90vh', overflow: 'auto' }}>
      <div style={{ fontWeight: 800, marginBottom: 4 }}>↩ Hoàn tiền {du.ma_don}</div>
      <div style={{ fontSize: 13, color: 'var(--phu)' }}>Còn hoàn được tối đa {tien(du.tran)}</div>
      {du.ho_khac && <div style={{ fontSize: 14, fontWeight: 600, marginTop: 6 }}>Đơn của {tenDai(du.ho_khac.ten)}{f.cach === 'tien_mat' && ' — lấy tiền từ khay của hộ này'}</div>}
      <input className="input" style={o} inputMode="numeric" placeholder="Số tiền hoàn (vd 25.000)" value={f.so} onChange={(e) => doi('so', e.target.value)} />
      <input className="input" style={o} maxLength={200} placeholder="Lý do hoàn (bắt buộc)" value={f.ly_do} onChange={(e) => doi('ly_do', e.target.value)} />
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
        {du.cach.map((c) => (
          <button key={c} type="button" className={f.cach === c ? 'btn btn-primary' : 'btn btn-outline'} onClick={() => doi('cach', c)}>{TEN_CACH[c] || c}</button>
        ))}
      </div>
      {f.cach === 'chuyen_khoan' && (
        <>
          <input className="input" style={o} inputMode="numeric" placeholder="Số tài khoản khách" value={f.so_tk} onChange={(e) => doi('so_tk', e.target.value)} />
          <input className="input" style={o} placeholder="Ngân hàng" value={f.ngan_hang} onChange={(e) => doi('ngan_hang', e.target.value)} />
          <input className="input" style={o} placeholder="Tên chủ tài khoản (nếu có)" value={f.ten_tk} onChange={(e) => doi('ten_tk', e.target.value)} />
        </>
      )}
      {laChu ? (
        <input className="input" style={o} type="password" inputMode="numeric" autoComplete="off" aria-label={laChu === 'pin_duyet' ? 'PIN duyệt' : 'PIN chủ quán'}
          placeholder={laChu === 'pin_duyet' ? 'PIN duyệt của bạn (6 số)' : 'PIN chủ quán'} value={f.pin} onChange={(e) => doi('pin', e.target.value)} />
      ) : khongAi ? (
        <div style={{ fontSize: 13, color: '#b91c1c', marginTop: 8 }}>Không có ai duyệt được — báo chủ quán cài người duyệt (Cài đặt › Việc).</div>
      ) : (
        <label style={{ display: 'block', marginTop: 8, fontSize: 14 }}>Người duyệt{' '}
          <select id="nguoi-duyet-hoan" value={f.nguoi_duyet} onChange={(e) => doi('nguoi_duyet', e.target.value)}>
            {du.nguoi_duyet.map((n) => <option key={n.username} value={n.username}>{n.ten || n.username}</option>)}
          </select>
        </label>
      )}
      {thieu && <div style={{ fontSize: 12, color: 'var(--phu)', marginTop: 6 }}>{thieu}</div>}
      {loi && <div style={{ fontSize: 13, color: '#b91c1c', marginTop: 6 }}>{loi}</div>}
      {vang && <div style={{ fontSize: 13, color: '#92400e', background: '#fef3c7', padding: 6, borderRadius: 6, marginTop: 6 }}>{vang}</div>}
      <div style={{ display: 'flex', gap: 6, marginTop: 10 }}>
        <button type="button" className="btn btn-outline" style={{ flex: 1 }} disabled={dang} onClick={dong}>Thôi</button>
        <button type="button" id="nut-gui-hoan" className="btn btn-primary" style={{ flex: 1.4 }} disabled={dang || !!thieu || khongAi} onClick={gui}>
          {dang ? 'Đang gửi…' : laChu ? 'Hoàn ngay' : 'Gửi duyệt'}
        </button>
      </div>
    </div>
  );
}

/** Nền hộp: bấm ra ngoài = đóng, TRỪ khi đang gửi (không đóng hộp giữa lúc máy chủ đang ghi). */
export function NenHoan({ dang, dong, children }) {
  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100, padding: '1rem' }}
      onClick={dang ? undefined : dong}>{children}</div>
  );
}

/** order = đơn đang xem · du = dữ liệu hoàn của đơn (taiDuHoan) · xong() = gửi thành công (nơi gọi tải lại chi tiết đơn + đóng hộp) · taiLai() = đọc lại
 *  khoản / trần, hộp vẫn mở (máy chủ trả `trung`). */
export default function HopHoan({ order, du, laChu: chu, dong, xong, taiLai }) {
  const laChu = du.ho_khac && !du.ho_khac.duoc_lam ? false : chu;   // DONVI-1b: đơn của hộ khác mà không có quyền đó → chỉ gửi duyệt
  const [f, setF] = useState(() => formMoi(du, () => maTreo.lay(order.id, hoanApi.maMoi)));
  const [dang, setDang] = useState(false);
  const [loi, setLoi] = useState('');
  const [vang, setVang] = useState('');
  const [gui] = useState(() => taoGui(hoanApi.xin));
  const [canDat, setCanDat] = useState(false);   // máy chủ trả CAN_DAT_PIN_DUYET → mở hộp đặt PIN duyệt lần đầu
  const lyDo = (e) => { if (e?.code === 'CAN_DAT_PIN_DUYET') setCanDat(true); return lyDoLoi(e); };
  const doi = (k, v) => { setF((x) => ({ ...x, [k]: v })); setLoi(''); };
  const bam = () => bamGui({ gui, maTreo, maMoi: hoanApi.maMoi, cauDaGhi, baoXong, baoLoi, lyDoLoi: lyDo, dong, xong, taiLai, dang: setDang, loi: setLoi, vang: setVang,
    maGui: (ma) => setF((x) => ({ ...x, ma_gui: ma })) }, f, du, order, laChu);
  return (
    <>
      <NenHoan dang={dang} dong={dong}>
        <KhungHoan du={du} laChu={laChu} f={f} dang={dang} loi={loi} vang={vang} doi={doi} gui={bam} dong={dong} />
      </NenHoan>
      {/* ngoài NenHoan: bấm trong hộp đặt PIN không lan ra nền (nền bấm = đóng hộp hoàn) */}
      <HoiPin mo={canDat} matKhau datNgay tieuDe="Đặt PIN duyệt" ten="đặt PIN duyệt" dong={() => setCanDat(false)}
        chay={async (p) => { doi('pin', p); baoXong('Đã đặt PIN duyệt — bấm "Hoàn ngay" để hoàn'); }}
        loiKhac={(e) => baoLoi('Chưa đặt được PIN duyệt', lyDoLoi(e))} />
    </>
  );
}
