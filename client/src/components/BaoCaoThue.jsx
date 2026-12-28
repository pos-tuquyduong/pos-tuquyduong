/**
 * DONVI-1c — Báo cáo › Thuế: doanh thu tính thuế từng tháng của hộ ĐANG bán, luỹ kế năm so ngưỡng, tiền nhận trước, nút xuất sổ doanh thu (Excel).
 * Mọi số, phần trăm, mức nhắc do máy chủ tính (GET /reports/thue — server/ho/thue.js); màn chỉ hiện. Ngưỡng do chủ quán xác nhận với kế toán.
 */
import { useEffect, useState } from 'react';
import { FileSpreadsheet } from 'lucide-react';
import { reportsApi } from '../utils/api';
import { ngayVN } from '../utils/ngayVN';
import { tenDai } from '../utils/tenHo';
import { baoLoiTu } from './thongBaoKho.js';
import { useDoiHo } from './hoQuay';

const vnd = (n) => `${Number(n) < 0 ? '−' : ''}${Math.abs(Number(n) || 0).toLocaleString('vi-VN')}đ`;
const tru = (n) => vnd(-Number(n || 0));
const tenThang = (t) => `${t.slice(5)}/${t.slice(0, 4)}`;
const COT = [['Doanh thu tính thuế', (t) => <b>{vnd(t.doanh_thu)}</b>], ['Tiền mặt', (t) => vnd(t.tien_mat)], ['Chuyển khoản', (t) => vnd(t.chuyen_khoan)], ['Trừ tài khoản khách', (t) => vnd(t.tru_tai_khoan)],
  ['Sàn thu hộ', (t) => vnd(t.san)], ['Còn nợ', (t) => vnd(t.con_no)], ['Hoàn trả', (t) => tru(t.hoan_tra)], ['Trong đó bán gói trả trước', (t) => vnd(t.trong_do_goi)],
  ['Nhận trước: nạp ví', (t) => vnd(t.nhan_truoc.nap)], ['Nhận trước: gift card', (t) => vnd(t.nhan_truoc.gift)]];
const NHAC = { sap_toi: ['var(--vang-dam)', (d) => `Đã tới ${d.nhac_tu} % ngưỡng doanh thu năm — hỏi kế toán việc cần chuẩn bị`], vuot: ['var(--do)', () => 'Đã vượt ngưỡng doanh thu năm — hỏi kế toán ngay'] };

export default function BaoCaoThue() {
  const homNay = ngayVN(), thangNay = homNay.slice(0, 7), namNay = Number(homNay.slice(0, 4));
  const [nam, setNam] = useState(namNay);
  const [thang, setThang] = useState(thangNay);
  const [d, setD] = useState(null);
  const [loi, setLoi] = useState('');
  const [dangXuat, setDangXuat] = useState(false);
  const doiHo = useDoiHo();

  useEffect(() => {
    let con = true;
    reportsApi.thue(nam).then((r) => { if (con) { setD(r); setLoi(''); } }).catch((e) => { if (con) { setD(null); setLoi(e.message || 'Không tải được số thuế'); } });
    return () => { con = false; };
  }, [nam, doiHo]);

  const xuat = async () => {
    setDangXuat(true);
    try { await reportsApi.xuatThue(thang); } catch (e) { baoLoiTu('xuất sổ doanh thu', e); } finally { setDangXuat(false); }
  };
  if (loi) return <div className="card" style={{ color: 'var(--do)' }}>{loi}</div>;
  if (!d) return <div className="loading">Đang tải...</div>;
  const ds = d.thang.filter((t) => t.thang <= thangNay).reverse();
  const nhac = NHAC[d.muc], mau = nhac ? nhac[0] : 'var(--luc)';
  return (
    <>
      <div className="card mb-1">
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <b>{tenDai(d.ho.ten)}</b>{d.ho.ma_so_thue && <span className="text-muted">MST {d.ho.ma_so_thue}</span>}
          <select className="input" style={{ width: 'auto', marginLeft: 'auto' }} aria-label="Năm" value={nam} onChange={(e) => { setNam(Number(e.target.value)); setThang(Number(e.target.value) === namNay ? thangNay : `${e.target.value}-12`); }}>
            {[namNay, namNay - 1].map((n) => <option key={n} value={n}>Năm {n}</option>)}
          </select>
        </div>
        <div style={{ marginTop: '0.75rem' }}>Doanh thu tính thuế từ đầu năm {d.nam}</div>
        <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{vnd(d.tong.doanh_thu)}</div>
        <div role="progressbar" aria-label="So với ngưỡng doanh thu năm" aria-valuemin={0} aria-valuemax={100} aria-valuenow={d.phan_tram} style={{ height: 12, borderRadius: 6, background: 'var(--kem)', border: '1px solid var(--vien)', overflow: 'hidden', margin: '0.4rem 0' }}>
          <div style={{ width: `${Math.min(100, d.phan_tram)}%`, height: '100%', background: mau }} />
        </div>
        <div>{String(d.phan_tram).replace('.', ',')} % của ngưỡng {vnd(d.nguong)}</div>
        {nhac && <div role="alert" style={{ color: mau, fontWeight: 700, marginTop: '0.25rem' }}>{nhac[1](d)}</div>}
        <div className="text-muted" style={{ fontSize: '0.85rem', marginTop: '0.4rem' }}>Ngưỡng theo {d.can_cu} — chủ quán xác nhận với kế toán. Doanh thu của các hộ không bù trừ cho nhau.</div>
        <div style={{ marginTop: '0.4rem' }}>Hoá đơn điện tử: chưa dùng</div>
      </div>

      <div className="card mb-1" style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
        <select className="input" style={{ width: 'auto' }} aria-label="Tháng xuất sổ" value={thang} onChange={(e) => setThang(e.target.value)}>
          {ds.map((t) => <option key={t.thang} value={t.thang}>Tháng {tenThang(t.thang)}</option>)}
        </select>
        <button className="btn btn-primary" disabled={dangXuat} onClick={xuat}><FileSpreadsheet className="ic" size="1em" /> {dangXuat ? 'Đang xuất…' : 'Xuất sổ doanh thu (Excel)'}</button>
      </div>

      <div className="card">
        <div style={{ overflowX: 'auto' }}>
          <table className="table" style={{ whiteSpace: 'nowrap' }}>
            <thead><tr><th>Tháng</th>{COT.map(([ten]) => <th key={ten}>{ten}</th>)}</tr></thead>
            <tbody>
              {ds.map((t) => <tr key={t.thang}><td>{tenThang(t.thang)}</td>{COT.map(([ten, ve]) => <td key={ten}>{ve(t)}</td>)}</tr>)}
              <tr style={{ fontWeight: 700 }}><td>Cả năm</td>{COT.map(([ten, ve]) => <td key={ten}>{ve(d.tong)}</td>)}</tr>
            </tbody>
          </table>
        </div>
        <div className="text-muted" style={{ fontSize: '0.85rem', marginTop: '0.5rem' }}>
          Doanh thu tính thuế = tiền mặt + chuyển khoản + trừ tài khoản khách + sàn thu hộ + còn nợ − hoàn trả (hoàn trừ ở tháng hoàn). Nạp ví và gift card là tiền nhận trước, chưa phải doanh thu — tính vào tháng khách dùng để mua hàng (cột trừ tài khoản khách gồm cả phần trả bằng tiền thưởng nạp, quà chào mừng — tách riêng ở tab Sổ sách). Gói trả trước tính vào tháng bán gói.
        </div>
        <div style={{ marginTop: '0.4rem' }}>Đang giữ trong ví khách (cả quán): <b>{vnd(d.giu_ho_ca_quan)}</b></div>
      </div>
    </>
  );
}
