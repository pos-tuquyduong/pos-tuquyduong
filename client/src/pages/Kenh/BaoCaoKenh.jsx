// KENH-1b — Báo cáo › Kênh bán: báo cáo từng sàn theo ngày / tuần / tháng (máy chủ tính: GET /kenh/bao-cao) — số đơn, đơn huỷ, tổng giá kênh,
// giảm quán chịu, phí, thuế, DỰ KIẾN VỀ; tuần / tháng thêm "sàn đã chuyển" + lệch (đỏ khi lệch quá 1.000đ — máy chủ quyết `do`).
// Ô "Sàn đã chuyển" CHỈ ở chế độ tuần, CHỈ ở màn này (một việc một chỗ — Đối soát chỉ hiện). Sổ chỉ thêm: gõ lại = thêm dòng, số mới nhất là số dùng.
// Ô tiền đọc bằng soDong của đơn sàn (nhận "83.765" / "83,765") — cùng hàm với ô giá / giảm quán của đơn sàn và ô Giá riêng (docGiaRieng).
import { useEffect, useRef, useState } from 'react';
import { Store } from 'lucide-react';
import { kenhApi } from '../../utils/api';
import { baoXong, baoLoiTu, lyDoLoi } from '../../components/thongBaoKho.js';
import LoiO from '../../components/LoiO';
import { ngayVN } from '../../utils/ngayVN';
import { soDong } from '../BanHang/kenh';
import { SoCuaHo, caQuan } from '../../components/NhanHo';   // DONVI-1c: đơn sàn của hộ đang bán; tiền sàn chuyển là của cả quán
import { useDoiHo } from '../../components/hoQuay';

const vnd = (n) => (Number(n) || 0).toLocaleString('vi-VN') + 'đ';
const coDau = (n) => `${n > 0 ? '+' : n < 0 ? '-' : ''}${vnd(Math.abs(n))}`;
const NHOM = [['ngay', 'Ngày'], ['tuan', 'Tuần'], ['thang', 'Tháng']];
const tenKy = (d, nhom) => (nhom === 'ngay' ? d.ky_tu : nhom === 'tuan' ? `${d.ky_tu} → ${d.ky_den}` : d.ky_tu.slice(0, 7));

export default function BaoCaoKenh() {
  const [kq, setKq] = useState(null);   // câu trả lời GET /kenh/bao-cao (giữ là useState(null) ĐẦU TIÊN — bài thử vẽ màn đưa dữ liệu vào đây)
  const [nhom, setNhom] = useState('tuan');
  const [tu, setTu] = useState(ngayVN());
  const [den, setDen] = useState(ngayVN());
  const [kenhLoc, setKenhLoc] = useState('');
  const [dsKenh, setDsKenh] = useState([]);
  const [loi, setLoi] = useState('');
  const [go, setGo] = useState({});        // `${ky_tu}|${kenh_id}` → { so, ghiChu }
  const [loiO, setLoiO] = useState({});
  const [dangGhi, setDangGhi] = useState('');
  const doiHo = useDoiHo();

  const luot = useRef(0);   // chỉ câu trả lời của lượt MỚI NHẤT được vẽ (đổi kỳ / đổi hộ khi lượt cũ còn chạy)
  const tai = async () => {
    const l = ++luot.current;
    try {
      const r = await kenhApi.baoCao({ nhom, tu, den, kenh_id: kenhLoc });
      if (l === luot.current) { setKq(r); setLoi(''); }
    } catch (e) { if (l === luot.current) { setLoi(lyDoLoi(e)); baoLoiTu('tải báo cáo kênh', e); } }
  };
  useEffect(() => { tai(); }, [nhom, tu, den, kenhLoc, doiHo]);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { kenhApi.dsBat().then((r) => setDsKenh(r.data || [])).catch((e) => baoLoiTu('tải danh sách kênh', e)); }, []);   // lỗi không nuốt im lặng — báo cáo vẫn chạy (lọc kênh để trống)

  const homNay = ngayVN();
  const luu = async (d) => {
    const khoa = `${d.ky_tu}|${d.kenh_id}`;
    const o = go[khoa] || {};
    const so = String(o.so ?? '').trim() === '' ? null : soDong(o.so);
    if (so === null) { setLoiO({ ...loiO, [khoa]: 'Gõ số tiền sàn đã chuyển, số đồng nguyên (vd 83.765)' }); return; }
    setLoiO({ ...loiO, [khoa]: '' });
    setDangGhi(khoa);
    try {
      const r = await kenhApi.ghiChuyen({ kenh_id: d.kenh_id, tuan_tu: d.ky_tu, so_tien: so, ghi_chu: String(o.ghiChu || '').trim() || null });
      baoXong(`Đã ghi ${d.ten} tuần ${d.ky_tu}: sàn chuyển ${vnd(so)} · lệch ${coDau(r.lech)}`);
      setGo({ ...go, [khoa]: {} });
      await tai();
    } catch (e) {
      setLoiO({ ...loiO, [khoa]: lyDoLoi(e) });
      baoLoiTu('ghi số sàn chuyển', e);
    } finally { setDangGhi(''); }
  };

  const nhomKq = kq?.nhom || nhom;
  const coChuyen = nhomKq !== 'ngay';
  const kenhChon = [...new Map([...dsKenh.map((x) => [x.id, x.ten]), ...(kq?.dong || []).map((d) => [d.kenh_id, d.ten])])];
  return (
    <div className="card">
      <div className="card-title"><Store className="ic" size="1em" /> Báo cáo kênh bán</div>
      <SoCuaHo ho={kq?.ho} />
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center', marginBottom: '0.75rem' }}>
        {NHOM.map(([ma, ten]) => (
          <button key={ma} className={`btn ${nhom === ma ? 'btn-primary' : 'btn-outline'}`} onClick={() => setNhom(ma)}>{ten}</button>
        ))}
        <input type="date" className="input" style={{ width: 'auto' }} value={tu} onChange={(e) => setTu(e.target.value)} aria-label="Từ ngày" />
        <span>→</span>
        <input type="date" className="input" style={{ width: 'auto' }} value={den} onChange={(e) => setDen(e.target.value)} aria-label="Đến ngày" />
        <select className="input" style={{ width: 'auto' }} value={kenhLoc} onChange={(e) => setKenhLoc(e.target.value)} aria-label="Lọc kênh">
          <option value="">Mọi kênh</option>
          {kenhChon.map(([id, ten]) => <option key={id} value={id}>{ten}</option>)}
        </select>
      </div>
      {loi && <div className="loi-o" role="alert">{loi}</div>}
      {kq && !(kq.dong || []).length && <div className="text-muted">Không có đơn sàn hay số sàn chuyển trong khoảng này.</div>}
      {kq && (kq.dong || []).length > 0 && (
        <div style={{ overflowX: 'auto' }}>
          <table className="table">
            <thead>
              <tr>
                <th>Kỳ</th><th>Kênh</th><th>Số đơn</th><th>Đơn huỷ</th><th>Tổng giá kênh</th><th>Giảm quán chịu</th><th>Phí</th><th>Thuế</th><th>Dự kiến về</th>
                {coChuyen && <><th>Sàn đã chuyển{caQuan(kq.ho)}</th><th>Lệch{caQuan(kq.ho)}</th></>}
                <th>Sửa giá</th>
                {nhomKq === 'tuan' && <th>Ghi số sàn chuyển</th>}
              </tr>
            </thead>
            <tbody>
              {kq.dong.map((d) => {
                const khoa = `${d.ky_tu}|${d.kenh_id}`;
                const o = go[khoa] || {};
                return (
                  <tr key={khoa}>
                    <td>{tenKy(d, nhomKq)}</td>
                    <td><span style={{ color: d.mau || undefined, fontWeight: 700 }}>{d.ten}</span></td>
                    <td>{d.so_don}</td>
                    <td>{d.so_huy}</td>
                    <td>{vnd(d.tong_gia_kenh)}</td>
                    <td>{vnd(d.giam_quan)}</td>
                    <td>{vnd(d.phi)}</td>
                    <td>{vnd(d.thue)}</td>
                    <td><b>{vnd(d.du_kien_ve)}</b></td>
                    {coChuyen && (d.chua_ghi
                      ? <><td className="text-muted">chưa ghi</td><td className="text-muted">—</td></>
                      : <><td>{vnd(d.da_chuyen)}{d.ve_ca_quan !== undefined && <small className="text-muted" style={{ display: 'block' }}>dự kiến về cả quán: {vnd(d.ve_ca_quan)}</small>}</td>
                        <td className={d.do ? 'kenh-lech-do' : undefined} style={d.do ? { color: '#b91c1c', fontWeight: 700 } : undefined}>{coDau(d.lech)}</td></>)}
                    <td>{d.sua_gia?.so_dong > 0 ? `Đã sửa giá: ${d.sua_gia.so_dong} dòng · chênh ${vnd(d.sua_gia.chenh)}` : '—'}</td>
                    {nhomKq === 'tuan' && (
                      <td>
                        {d.ky_tu <= homNay ? (
                          <div style={{ display: 'flex', gap: '0.25rem', flexWrap: 'wrap' }}>
                            <input className="input" inputMode="numeric" style={{ width: '8rem' }} placeholder="Sàn đã chuyển" value={o.so ?? ''}
                              onChange={(e) => setGo({ ...go, [khoa]: { ...o, so: e.target.value } })} />
                            <input className="input" style={{ width: '8rem' }} placeholder="Ghi chú" maxLength={200} value={o.ghiChu ?? ''}
                              onChange={(e) => setGo({ ...go, [khoa]: { ...o, ghiChu: e.target.value } })} />
                            <button className="btn btn-primary" disabled={dangGhi === khoa} onClick={() => luu(d)}>Lưu</button>
                            <LoiO loi={loiO[khoa]} />
                          </div>
                        ) : <span className="text-muted">tuần chưa tới</span>}
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {coChuyen && kq && <div className="text-muted" style={{ marginTop: '0.5rem' }}>Lệch = sàn đã chuyển − dự kiến về; đỏ khi lệch quá {vnd(kq.lech_to_do)}. {nhomKq === 'thang' ? 'Tháng: "Dự kiến về" = đơn tạo trong tháng; "Đã chuyển" và "Lệch" = các tuần BẮT ĐẦU trong tháng, lệch tính theo dự kiến về CỦA TỪNG TUẦN (tuần cuối có thể vắt sang tháng sau) — hai cột có thể khác nhau mà không lệch; tháng đỏ khi có tuần đỏ.' : 'Gõ lại số của tuần = thêm dòng mới, máy dùng số mới nhất.'}</div>}
    </div>
  );
}
