// DOC-BAO-CAO-1 — thẻ "Kết nối Chi Mai" trong Cài đặt riêng (khuôn KhoaSaoLuuPos.jsx). Máy chủ app Chi Mai đọc số của quán bằng MỘT khoá chỉ đọc `cmk_`.
// Tạo / thu hồi hỏi PIN chủ quán; khoá hiện ĐÚNG MỘT lần sau khi tạo (máy chủ chỉ giữ băm) — không lưu ở đâu trong trình duyệt.
// Nhật ký đọc + danh sách loại dữ liệu lấy từ máy chủ (CÙNG danh sách cửa với router và hợp đồng HOP_DONG_CHI_MAI.md).
import { useState } from 'react';
import { Copy, KeyRound, Ban, Link2 } from 'lucide-react';
import api from '../../utils/api';
import { hienNgayGio } from '../../utils/ngayVN';
import { baoXong, baoLoiTu } from '../../components/thongBaoKho.js';
import HoiPin from '../../components/HoiPin';

const KHOA = '/cai-dat-rieng/chimai/khoa';

export default function KetNoiChiMai({ the, capNhat }) {
  const tt = the.trang_thai;
  const [khoaMoi, setKhoaMoi] = useState('');   // khoá vừa tạo — chỉ giữ trong thẻ này; đóng hộp là mất
  const [hoiThay, setHoiThay] = useState(false);   // đã có khoá: hỏi lại trước khi thay
  const [hoiPin, setHoiPin] = useState(null);   // null = đóng; { tieuDe, ten, viec(pin) }

  const tao = () => { setHoiThay(false); setHoiPin({ tieuDe: 'Tạo khoá Linh Mai — gõ PIN chủ quán', ten: 'tạo khoá Linh Mai',
    viec: async (pin) => { const r = await api.post(KHOA, { pin }); setKhoaMoi(r.khoa); baoXong('Đã tạo khoá Linh Mai — chép ngay, khoá chỉ hiện một lần'); await capNhat(pin); } }); };
  const thuHoi = () => setHoiPin({ tieuDe: 'Thu hồi khoá Linh Mai — gõ PIN chủ quán', ten: 'thu hồi khoá Linh Mai',
    viec: async (pin) => { await api.post(`${KHOA}/thu-hoi`, { pin }); setKhoaMoi(''); baoXong('Đã thu hồi khoá — app Linh Mai hết đọc được số'); await capNhat(pin); } });
  const chep = async () => {
    try { await navigator.clipboard.writeText(khoaMoi); baoXong('Đã chép khoá'); } catch (e) { baoLoiTu('chép khoá (hãy bôi đen rồi chép tay)', e); }
  };
  const o = { padding: '4px 6px', borderBottom: '1px solid var(--vien)', textAlign: 'left', fontSize: 13 };

  return (
    <div style={{ padding: '1rem', background: 'var(--kem)', borderRadius: 8 }}>
      <div className="card-title" style={{ marginBottom: '0.5rem' }}><Link2 className="ic" size="1em" /> Kết nối Linh Mai</div>
      <p style={{ color: 'var(--phu)', fontSize: 13, margin: '0 0 0.75rem' }}>
        App Linh Mai lấy số của quán (bán, tiêu hao, nhận hàng, ví…) khi người dùng bấm "Lấy số", bằng một khoá chỉ đọc. Khoá không sửa được gì và không mở được chỗ nào khác.
      </p>
      <div style={{ marginBottom: '0.75rem' }}>
        <b>{tt.co_khoa ? 'Có khoá' : 'Chưa có khoá'}</b>{tt.co_khoa && ` — tạo lúc ${hienNgayGio(tt.tao_luc)}${tt.tao_boi ? ` bởi ${tt.tao_boi}` : ''}`}
      </div>
      {khoaMoi && (
        <div style={{ padding: '0.75rem', background: 'var(--vang-nhat)', border: '1px solid var(--vang)', borderRadius: 8, marginBottom: '0.75rem' }}>
          <b>Khoá mới — chép ngay, đóng hộp này là không xem lại được:</b>
          <div style={{ fontFamily: 'monospace', wordBreak: 'break-all', margin: '0.5rem 0' }}>{khoaMoi}</div>
          <div style={{ fontSize: 13, marginBottom: '0.5rem' }}>Dán vào phần cài đặt máy chủ của app Linh Mai. Không gửi khoá qua chat / Zalo.</div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-primary" onClick={chep}><Copy size={14} /> Chép</button>
            <button className="btn btn-outline" onClick={() => setKhoaMoi('')}>Đóng</button>
          </div>
        </div>
      )}
      {hoiThay && (
        <div style={{ padding: '0.6rem', background: 'var(--do-nhat)', borderRadius: 8, marginBottom: '0.75rem' }}>
          Khoá cũ sẽ ngừng dùng ngay — nhớ dán khoá mới vào app Linh Mai, không thì Linh Mai không lấy được số.
          <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
            <button className="btn btn-primary" onClick={tao}>Vẫn tạo khoá mới</button>
            <button className="btn btn-outline" onClick={() => setHoiThay(false)}>Thôi</button>
          </div>
        </div>
      )}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button className="btn btn-primary" onClick={() => (tt.co_khoa ? setHoiThay(true) : tao())}><KeyRound size={14} /> Tạo khoá</button>
        {tt.co_khoa && <button className="btn btn-outline" onClick={thuHoi}><Ban size={14} /> Thu hồi</button>}
      </div>

      <div style={{ fontWeight: 600, margin: '1rem 0 0.25rem' }}>Nhật ký đọc gần nhất</div>
      {the.nhat_ky.length ? (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ borderCollapse: 'collapse', width: '100%' }}>
            <thead><tr><th style={o}>Lúc</th><th style={o}>Dữ liệu</th><th style={o}>Ngày</th><th style={o}>Số dòng</th><th style={o}>Máy (IP)</th></tr></thead>
            <tbody>
              {the.nhat_ky.map((d, i) => (
                <tr key={i}>
                  <td style={o}>{hienNgayGio(d.luc)}</td><td style={o}>{d.cua}{d.trang > 1 ? ` · trang ${d.trang}` : ''}</td>
                  <td style={o}>{d.tu ? `${d.tu} → ${d.den}` : '—'}</td><td style={o}>{d.so_dong}</td><td style={o}>{d.ip || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <div style={{ fontSize: 13, color: 'var(--phu)' }}>Linh Mai chưa đọc lần nào.</div>}

      <div style={{ fontWeight: 600, margin: '1rem 0 0.25rem' }}>Loại dữ liệu Linh Mai đọc được</div>
      <ul style={{ margin: 0, paddingLeft: '1.2rem', fontSize: 13 }}>
        {the.loai_du_lieu.map((d) => <li key={d.cua}>{d.ten}</li>)}
      </ul>
      <div style={{ fontSize: 12, color: 'var(--phu)', marginTop: 4 }}>Không có số điện thoại, tên khách, từng đơn hay giá vốn bán (chỉ phiếu nhận hàng có giá nhập).</div>

      <HoiPin mo={!!hoiPin} tieuDe={hoiPin?.tieuDe} chay={(p) => hoiPin.viec(p)} ten={hoiPin?.ten} loiKhac={(e) => baoLoiTu(hoiPin.ten, e)} dong={() => setHoiPin(null)} />
    </div>
  );
}
