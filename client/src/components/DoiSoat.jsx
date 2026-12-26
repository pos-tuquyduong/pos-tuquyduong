// DoiSoat.jsx — tab "Đối soát" trong Báo cáo (DOI-SOAT-1). Chỉ BÁO: máy chủ chạy các bất biến sổ sách trên dữ liệu thật (chỉ đọc);
// màn này không tự tính tiền, không sửa số nào. Chỉ có hai thứ được ghi: tiền két đếm cuối ngày và đánh dấu đã so sao kê tuần
// (mỗi lần ghi là THÊM một dòng mới ở máy chủ, không ghi đè).
// CK-NOIDUNG-1 (chủ quán Q1a 05.11): dòng CK "tiền về muộn" của phiên QUẦY có nút "Xác nhận tay → tạo đơn" (quyền xac_nhan_ck_tay + lý do) —
// gọi ĐÚNG cửa xác nhận tay của quầy; máy chủ tự tính lại giá, trừ lại ví, đơn nhận lại số hoá đơn đã giữ. Màn này vẫn không sửa số nào.
// DOISOAT-XULY-1: dòng tiền về không tạo được đơn (có su_kien) có nút "Đã xử lý" / "Mở lại" cho người có quyền Chỉnh số dư + PIN chủ quán —
// CHỈ ghi nhận (cách + ghi chú), không đụng tiền; dòng đã xử lý sang nhóm ĐÃ XỬ LÝ (xám). Danh sách cách do máy chủ trả (kq.cach_xu_ly).
import { useState, useEffect, useRef } from 'react';
import { ClipboardList, Gift } from 'lucide-react';
import KetHo from './KetHo';   // DONVI-1b
import { SoCuaHo, caQuan } from './NhanHo';   // DONVI-1c: tiền của hộ đang bán; số không chia được ghi "(cả quán)"
import { useDoiHo } from './hoQuay';
import { tenDai } from '../utils/tenHo';
import { api, thanhToanApi, viecApi } from '../utils/api';
import { useAuth } from '../contexts/AuthContext';
import { baoXong, baoLoi, baoLoiTu } from './thongBaoKho.js';   // BAO-1a
import { dongDot, dongDiemHeSo, dongCt } from './doiSoatDot.js';   // GIAM-DOT-1 · DIEM-HESO-3 · CT-1b
import { dinhDangSo } from '../utils/hoaDon';   // LOI-NHO-1 C: số điểm "1.250"
import { dongDonSan, dongSanTuan } from './doiSoatSan.js';   // KENH-1a: dòng "Đơn sàn" (sàn trả sau, không vào két)
import KhoiHaoHut from './KhoiHaoHut.jsx';   // LAM-LAI-1: khối Hao hụt (làm lại ly · phát sinh · kiểm kê)
import { DongPhiGiaoThu, DongDonThuKet } from './DonThu.jsx';   // DON-THU-2: dòng riêng "Phí giao đơn thử" + đơn thử bỏ khỏi két
import { DongHoanTien } from './BaoCaoHoan.jsx';   // HOAN-TIEN-2b

const HAN_DOI_SOAT_MS = 60000;   // GIAO-3 D3: quá chừng này thôi chờ — báo người dùng bấm lại / chọn kỳ ngắn hơn (không treo "Đang đối soát…")
const KIEU = [['ngay', 'Ngày'], ['tuan', 'Tuần'], ['thang', 'Tháng']];
const NHOM = [
  ['do', 'LỆCH — cần xử lý', 'var(--do)'],
  ['can_xem', 'CẦN XEM — so với trạng thái hiện tại nên có thể oan', 'var(--vang-dam)'],
  ['cu', 'LỆCH CŨ (trước bản vá) — không làm kết quả đỏ', 'var(--vang-dam)'],
  ['da_xu_ly', 'ĐÃ XỬ LÝ — chủ quán đã đánh dấu, không làm kết quả đỏ', 'var(--phu)'],
];
// GIAO-DIEN-4b: mỗi trạng thái két = [chữ, màu] — bỏ chấm 🟡🟢🔴 mà không mất tín hiệu màu
const KET = { chua_dem: ['chưa đếm két', 'var(--vang-dam)'], chua_co_moc: ['chưa có số để lại của ngày trước để so', 'var(--vang-dam)'], khop: ['khớp', 'var(--luc)'], lech: ['LỆCH', 'var(--do)'] };
const dong = (n) => (Number(n) || 0).toLocaleString('vi-VN') + 'đ';
const soNguyen = (v) => (/^\s*\d+\s*$/.test(String(v)) ? Number(String(v).trim()) : null);
/** DOISOAT-XULY-1: thân gửi cửa /reports/doi-soat/xu-ly từ hàng nhập đang mở (mở lại không gửi cách). */
export const thanXuLy = (xl) => ({ su_kien_id: xl.su_kien, hanh_dong: xl.hanh_dong, cach: xl.hanh_dong === 'xu_ly' ? xl.cach : undefined, ghi_chu: xl.ghi_chu, pin: xl.pin });

/** VIEC-DUYET-1 A5: sổ in lại gift card trong kỳ (mọi thẻ — kể cả khách lẻ không có hồ sơ) — chỉ ••••4 cuối, không đụng tiền. Tải khi mở. */
function SoInKy({ tu, den, phu }) {
  const [ds, setDs] = useState(null);
  const tai = async (ev) => {
    if (!ev.currentTarget.open || ds) return;
    try { setDs((await viecApi.soIn({ tu, den })).data || []); } catch (e) { baoLoiTu('tải sổ in gift card', e); }
  };
  return (
    <details className="card mb-1" onToggle={tai}>
      <summary><Gift className="ic" size="1em" /> Sổ in lại gift card trong kỳ{phu}{ds ? ` (${ds.length})` : ''}</summary>
      <div style={{ fontSize: '0.85rem' }}>
        {ds && ds.length === 0 && <div>Không có lượt xin in / in lại nào.</div>}
        {(ds || []).map((y) => (
          <div key={y.id}>{y.xin_luc.slice(0, 16).replace('T', ' ')} · ••••{y.ma_cuoi}{y.lan_in ? ` · lần ${y.lan_in}` : ''} · {y.ly_do} · {y.khach_sdt || 'khách lẻ'}
            {y.ly_do_ma !== 'chu_in_thang' && ` · ${y.nguoi_xin} xin`} · {y.trang_thai === 'cho' ? 'đang chờ' : y.trang_thai === 'het_han' ? 'hết hạn' : `${y.nguoi_xu_ly} ${y.trang_thai === 'duyet' ? 'duyệt' : 'từ chối'}`}</div>
        ))}
      </div>
    </details>
  );
}

export default function DoiSoat() {
  const { hasPermission, user } = useAuth();
  const duocGhi = hasPermission('view_reports');   // máy chủ kiểm quyền thật; đây chỉ ẩn nút
  const duocXuLy = hasPermission('adjust_balance');   // DOISOAT-XULY-1 Q1: nút Đã xử lý / Mở lại (máy chủ kiểm quyền + PIN chủ quán)
  const [kieu, setKieu] = useState('ngay');
  const [ngay, setNgay] = useState('');
  const [kq, setKq] = useState(null);
  const [dangChay, datDangChay] = useState(false);
  const [dangGhi, setDangGhi] = useState(false);   // đang ghi sổ: khoá 3 nút ghi, tránh bấm đúp ra hai dòng
  const [loi, setLoi] = useState('');
  const [ket, setKet] = useState({ so_tien: '', de_lai: '' });
  const [saoKe, setSaoKe] = useState({ da_so: false, ghi_chu: '' });
  const [xl, setXl] = useState(null);   // hàng nhập "Đã xử lý" / "Mở lại" đang mở: { su_kien, hanh_dong, cach, ghi_chu, pin }

  const luot = useRef(0);   // chỉ câu trả lời của lượt MỚI NHẤT được vẽ (đổi kỳ / đổi hộ khi lượt cũ còn chạy)
  const kyO = useRef('');   // kỳ của số đang nằm trong ô nhập (két, sao kê)
  const chay = async (k = kieu, n = ngay, giuO = false) => {
    const l = ++luot.current;
    const setDangChay = (v) => { if (l === luot.current) datDangChay(v); };   // lượt cũ xong / hỏng không mở lại nút của lượt mới
    setDangChay(true); setLoi('');
    try {
      const r = await api.get(`/reports/doi-soat?kieu=${k}${n ? '&ngay=' + n : ''}`, { han: HAN_DOI_SOAT_MS });
      if (l !== luot.current) return;
      setKq(r);
      if (!n) setNgay(r.hom_nay);
      const ky = `${r.kieu}|${r.tu}`;
      if (giuO && ky === kyO.current) return;   // cùng kỳ: chữ đang gõ còn nguyên; sang kỳ khác: ô theo số đã lưu của kỳ đó
      kyO.current = ky;
      setKet({ so_tien: r.ket?.so_dem ?? '', de_lai: r.ket?.de_lai ?? '' });
      setSaoKe({ da_so: r.sao_ke?.da_so === 1, ghi_chu: r.sao_ke?.ghi_chu || '' });
    } catch (e) {
      if (l === luot.current) setLoi(e.code === 'QUA_HAN' ? 'Đối soát quá lâu — thử lại hoặc chọn kỳ ngắn hơn' : e.message || 'Không đối soát được');
    } finally {
      setDangChay(false);
    }
  };
  useEffect(() => { chay('ngay', ''); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);
  const doiHo = useDoiHo();
  useEffect(() => { if (doiHo) chay(kieu, ngay, true); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [doiHo]);   // DONVI-1c: quầy sang hộ khác → đọc lại, giữ ô đang gõ

  const ghi = async (body, viec, url = '/reports/doi-soat/ghi') => {
    if (dangGhi) return false;
    setDangGhi(true);
    try {
      await api.post(url, body);
      baoXong(viec);
      await chay(kieu, ngay);
      return true;
    } catch (e) {
      baoLoiTu('ghi đối soát', e);
      return false;
    } finally {
      setDangGhi(false);
    }
  };
  const luuKet = () => {
    const soTien = soNguyen(ket.so_tien), deLai = soNguyen(ket.de_lai);
    if (soTien === null || deLai === null) { baoLoi('Chưa ghi số két được', 'Nhập số nguyên đồng, không dấu chấm / phẩy.'); return; }
    ghi({ loai: 'ket', ky: kq.tu, so_tien: soTien, de_lai: deLai }, 'Đã ghi số két — dòng mới, dòng cũ vẫn còn trong lịch sử');
  };
  const xacNhanTay = async (phienId) => {
    const lyDo = window.prompt('Lý do xác nhận tay (đã thấy tiền trong sao kê…):', '');
    if (lyDo == null || dangGhi) return;
    setDangGhi(true);
    try {
      await thanhToanApi.xacNhanTay(phienId, lyDo.trim());
      baoXong('Đã xác nhận tay — đơn đã tạo, nhận lại số hoá đơn đã giữ');
      await chay(kieu, ngay);
    } catch (e) {
      baoLoiTu('xác nhận tay', e);
    } finally {
      setDangGhi(false);
    }
  };
  const luuXuLy = async () => {
    const xong = await ghi(thanXuLy(xl), xl.hanh_dong === 'xu_ly' ? 'Đã đánh dấu xử lý — tiền gốc không đổi' : 'Đã mở lại dòng', '/reports/doi-soat/xu-ly');
    if (xong) setXl(null);
  };
  const luuSaoKe = () => ghi({ loai: 'sao_ke', ky: kq.tu, da_so: saoKe.da_so ? 1 : 0, ghi_chu: saoKe.ghi_chu }, 'Đã ghi đánh dấu sao kê');

  const t = kq?.tien;
  const cq = caQuan(kq?.ho);
  const theoSo = (c, ten) => c && (
    <div className="card mb-1">
      <b>{ten} theo sổ: {dong(c.rong)}</b>
      <div style={{ fontSize: '0.85rem', color: 'var(--phu)' }}>
        bán {dong(c.ban)} + thu nợ {dong(c.thu_no)} + nạp ví {dong(c.nap_vi)} − trả ra {dong(c.tra_ra)}
      </div>
    </div>
  );

  return (
    <>
      <div className="card mb-1">
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
          {KIEU.map(([k, ten]) => (
            <button key={k} className={`btn ${kieu === k ? 'btn-primary' : 'btn-outline'}`} onClick={() => { setKieu(k); chay(k, ngay); }}>{ten}</button>
          ))}
          <input type="date" className="input" style={{ width: 'auto' }} value={ngay} onChange={(e) => setNgay(e.target.value)} />
          <button className="btn btn-primary" disabled={dangChay} onClick={() => chay()}>{dangChay ? 'Đang đối soát…' : 'Đối soát'}</button>
        </div>
        {kq && <div style={{ marginTop: '0.5rem', fontSize: '0.85rem' }}>Kỳ: {kq.tu === kq.den ? kq.tu : `${kq.tu} → ${kq.den}`} (giờ Việt Nam)</div>}
        <SoCuaHo ho={kq?.ho} />
      </div>

      {loi && <div className="card mb-1" style={{ color: 'var(--do)' }}>{loi}</div>}

      {kq && (
        <>
          <div className="card mb-1" style={{ borderLeft: `6px solid ${kq.ket_qua === 'XANH' ? 'var(--luc)' : 'var(--do)'}` }}>
            <b style={{ fontSize: '1.2rem', color: kq.ket_qua === 'XANH' ? 'var(--luc)' : 'var(--do)' }}>
              {kq.ket_qua === 'XANH' ? 'XANH — sổ sách khớp' : `ĐỎ — ${kq.so_luong.do} chỗ lệch`}
            </b>
            <div style={{ fontSize: '0.85rem', color: 'var(--phu)' }}>
              {kq.ho && 'Kiểm sổ của cả quán — dòng lệch ghi rõ của hộ nào. '}Chỉ báo, không tự sửa số. Cần xem {kq.so_luong.can_xem} · lệch cũ {kq.so_luong.cu} · đã xử lý {kq.so_luong.da_xu_ly || 0}.
            </div>
          </div>

          {NHOM.map(([nhom, tieuDe, mau]) => kq[nhom]?.length > 0 && (
            <div className="card mb-1" key={nhom}>
              <b style={{ color: mau }}>{tieuDe} ({kq.so_luong[nhom]})</b>
              <div className="table-responsive">
                <table className="table table-sm">
                  <tbody>
                    {kq[nhom].map((l, i) => (
                      <tr key={i}>
                        <td>{l.bat_bien}{l.nhan ? ` · ${l.nhan}` : ''}</td>
                        <td>{l.mo_ta}{kq.ho && <small className="nhan-ho">{l.ho ? (l.ho.id ? tenDai(l.ho.ten) : l.ho.ten) : 'cả quán'}</small>}
                          {l.xac_nhan_tay && hasPermission('xac_nhan_ck_tay') && (
                            <button className="btn btn-outline btn-sm" style={{ marginLeft: '0.5rem' }} disabled={dangGhi} onClick={() => xacNhanTay(l.xac_nhan_tay)}>Xác nhận tay → tạo đơn</button>
                          )}
                          {l.su_kien && duocXuLy && (
                            <button className="btn btn-outline btn-sm" style={{ marginLeft: '0.5rem' }} disabled={dangGhi}
                              onClick={() => setXl({ su_kien: l.su_kien, hanh_dong: l.xu_ly ? 'mo_lai' : 'xu_ly', cach: '', ghi_chu: '', pin: '' })}>{l.xu_ly ? 'Mở lại' : 'Đã xử lý'}</button>
                          )}
                          {l.xu_ly && (
                            <div style={{ fontSize: '0.85rem', color: 'var(--phu)' }}>Đã xử lý bởi {l.xu_ly.nguoi} lúc {l.xu_ly.luc?.replace('T', ' ')} — {l.xu_ly.cach_ten} — {l.xu_ly.ghi_chu}</div>
                          )}
                          {xl && xl.su_kien === l.su_kien && (
                            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.5rem' }}>
                              {xl.hanh_dong === 'xu_ly' && (
                                <select className="input" style={{ width: 'auto' }} value={xl.cach} onChange={(e) => setXl({ ...xl, cach: e.target.value })}>
                                  <option value="">— Cách đã xử lý —</option>
                                  {Object.entries(kq.cach_xu_ly || {}).map(([ma, ten]) => <option key={ma} value={ma}>{ten}</option>)}
                                </select>
                              )}
                              <input className="input" style={{ width: '16rem' }} maxLength={200} placeholder={xl.hanh_dong === 'xu_ly' ? 'Ghi chú (đã trả khách thế nào…)' : 'Lý do mở lại'}
                                value={xl.ghi_chu} onChange={(e) => setXl({ ...xl, ghi_chu: e.target.value })} />
                              <input className="input" style={{ width: '9rem' }} type="password" placeholder="PIN chủ quán" inputMode="numeric" autoComplete="off"
                                value={xl.pin} onChange={(e) => setXl({ ...xl, pin: e.target.value })} />
                              <button className="btn btn-primary btn-sm" disabled={dangGhi} onClick={luuXuLy}>{dangGhi ? 'Đang lưu…' : 'Ghi'}</button>
                              <button className="btn btn-outline btn-sm" disabled={dangGhi} onClick={() => setXl(null)}>Thôi</button>
                            </div>
                          )}
                        </td>
                        <td>{l.pham_vi === 'toan_so' ? 'toàn sổ' : l.ngay || 'không rõ ngày'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {kq.so_luong[nhom] > kq[nhom].length && <div style={{ fontSize: '0.85rem' }}>… còn {kq.so_luong[nhom] - kq[nhom].length} dòng nữa</div>}
            </div>
          ))}

          {kieu === 'ngay' && kq.so_hd?.length > 0 && (
            <div className="card mb-1">
              <b>Số hoá đơn huỷ / chuyển khoản ngày {kq.tu}{cq}</b>
              <div className="table-responsive">
                <table className="table table-sm">
                  <tbody>
                    {kq.so_hd.map((x) => (
                      <tr key={x.so_hd}>
                        <td><b>{x.so_hd}</b></td>
                        <td>{x.ly_do || `đơn ${x.ma_don}`}</td>
                        <td>{x.ma_gd ? `Mã GD ${x.ma_gd}` : ''}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {kieu === 'ngay' && kq.ket_ho && <KetHo kq={kq} KET={KET} dong={dong} soNguyen={soNguyen} duocGhi={duocGhi} dangGhi={dangGhi} ghi={ghi} />}   {/* DONVI-1b: hai khay */}
          {kieu === 'ngay' && kq.ket && !kq.ket_ho && (
            <div className="card mb-1">
              <b>Két ngày {kq.tu}: <span style={{ color: (KET[kq.ket.trang_thai] || [])[1] }}>{(KET[kq.ket.trang_thai] || [])[0]}</span></b>
              {theoSo(t?.tien_mat, 'Tiền mặt')}
              {kq.ket.so_theo_so !== null && (
                <div>Sổ két = để lại {kq.ket.moc.ky} ({dong(kq.ket.moc.de_lai)}) + tiền mặt vào/ra đến hết ngày = <b>{dong(kq.ket.so_theo_so)}</b>
                  {kq.ket.so_dem !== null && <> · đếm {dong(kq.ket.so_dem)} · chênh {dong(kq.ket.chenh)}</>}</div>
              )}
              {duocGhi && (
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.5rem' }}>
                  <input className="input" style={{ width: '12rem' }} inputMode="numeric" placeholder="Tiền đếm cuối ngày" value={ket.so_tien} onChange={(e) => setKet({ ...ket, so_tien: e.target.value })} />
                  <input className="input" style={{ width: '12rem' }} inputMode="numeric" placeholder="Để lại cho mai" value={ket.de_lai} onChange={(e) => setKet({ ...ket, de_lai: e.target.value })} />
                  <button className="btn btn-primary" disabled={dangGhi} onClick={luuKet}>{dangGhi ? 'Đang lưu…' : 'Lưu số két'}</button>
                </div>
              )}
              {kq.ket.nguoi && <div style={{ fontSize: '0.85rem' }}>Lần ghi cuối: {kq.ket.nguoi} lúc {kq.ket.luc?.replace('T', ' ')}</div>}
              {kq.ket.lich_su.length > 1 && (
                <div style={{ fontSize: '0.85rem', marginTop: '0.5rem' }}>
                  Lịch sử: {kq.ket.lich_su.map((h) => `${h.luc?.slice(11, 16)} ${h.nguoi}: ${dong(h.so_tien)} / để lại ${dong(h.de_lai)}`).join(' · ')}
                </div>
              )}
            </div>
          )}

          {kieu === 'tuan' && (
            <div className="card mb-1">
              {theoSo(t?.chuyen_khoan, 'Chuyển khoản')}
              <div style={{ fontSize: '0.85rem' }}>So với sao kê ngân hàng của tuần này (người so, khoảng 5 phút). {kq.sao_ke?.da_so === 1 ? '' : 'Chưa so sao kê.'}</div>
              {duocGhi && (
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center', marginTop: '0.5rem' }}>
                  <label><input type="checkbox" checked={saoKe.da_so} onChange={(e) => setSaoKe({ ...saoKe, da_so: e.target.checked })} /> Đã so sao kê{cq}</label>
                  <input className="input" style={{ width: '16rem' }} placeholder="Ghi chú" maxLength={200} value={saoKe.ghi_chu} onChange={(e) => setSaoKe({ ...saoKe, ghi_chu: e.target.value })} />
                  <button className="btn btn-primary" disabled={dangGhi} onClick={luuSaoKe}>{dangGhi ? 'Đang lưu…' : 'Lưu'}</button>
                </div>
              )}
              {kq.sao_ke && <div style={{ fontSize: '0.85rem' }}>Lần ghi cuối: {kq.sao_ke.nguoi} lúc {kq.sao_ke.luc?.replace('T', ' ')}</div>}
            </div>
          )}

          {kieu === 'thang' && t && (
            <div className="card mb-1">
              {theoSo(t.tien_mat, 'Tiền mặt')}
              {theoSo(t.chuyen_khoan, 'Chuyển khoản')}
              <div>Ví: nạp {dong(t.vi.nap)} · khách dùng mua hàng {dong(t.vi.chi)}</div>
              <div>Điểm{cq}: cộng {(t.diem.cong || 0).toLocaleString('vi-VN')} · trừ {(t.diem.tru || 0).toLocaleString('vi-VN')}, trong đó:</div>
              <div style={{ paddingLeft: '1rem' }}>trừ do huỷ / hoàn đơn {(t.diem.tru_huy || 0).toLocaleString('vi-VN')}</div>
              <div style={{ paddingLeft: '1rem' }}>trừ do đổi quà {(t.diem.tru_doi_qua || 0).toLocaleString('vi-VN')}</div>
              <div style={{ marginTop: '0.5rem' }}><ClipboardList className="ic" size="1em" /> {kq.nhac_kho}</div>
            </div>
          )}

          {(t?.huy_don?.hoan_tai_khoan > 0 || t?.huy_don?.hoan_tien_mat > 0 || t?.huy_don?.hoan_chuyen_khoan > 0) && (
            <div className="card mb-1">   {/* HUY-1 (F) + HUY-LIEN-2: số máy chủ tính — "trả ra" tiền mặt / chuyển khoản ở trên đã trừ hai khoản hoàn dưới */}
              <div>Huỷ đơn — hoàn vào tài khoản khách: <b>{dong(t.huy_don.hoan_tai_khoan)}</b></div>
              <div>Hoàn tiền mặt (khách lẻ + hoàn ngoài máy): <b>{dong(t.huy_don.hoan_tien_mat)}</b> (đã tính vào "trả ra" của tiền mặt)</div>
              {t.huy_don.hoan_chuyen_khoan > 0 && <div>Hoàn ngoài máy — chuyển khoản: <b>{dong(t.huy_don.hoan_chuyen_khoan)}</b> (đã tính vào "trả ra" của chuyển khoản)</div>}
            </div>
          )}

          <DongHoanTien h={t?.hoan_tien} />   {/* HOAN-TIEN-2b: hoàn tiền có duyệt — ba cách, theo ngày hoàn */}

          <DongDonThuKet huy={t?.huy_don} />

          {t?.xoa_tk?.so_khach > 0 && (
            <div className="card mb-1">   {/* XOA-TK-1 (B4): số máy chủ tính — KHÔNG vào két / Thực thu (tiền đã thu từ trước, khách bỏ lại) */}
              <div>Số dư khách bỏ khi xoá tài khoản{cq}: <b>{dong(t.xoa_tk.so_du_bo)}</b> · {t.xoa_tk.so_khach} khách · {(t.xoa_tk.diem_bo || 0).toLocaleString('vi-VN')} điểm bỏ</div>
              {t.xoa_tk.so_goi > 0 && <div>Gói trả trước bỏ: {t.xoa_tk.so_goi} gói · giá trị còn lại {dong(t.xoa_tk.gia_tri_goi)}</div>}
            </div>
          )}

          {t?.voucher && (
            <div className="card mb-1">   {/* VOUCHER-2 Q19 (chủ quán 13.11): số máy chủ tính — voucher trên đơn còn hoàn tất của kỳ */}
              <div>Tiền voucher đã giảm: <b>{dong(t.voucher.da_giam)}</b></div>
              <div>Giảm phí giao: <b>{dong(t.voucher.giam_phi_giao)}</b> (voucher giao hàng — quán bù)</div>
              {t.gioi_thieu && <div>Voucher giới thiệu: đã phát{cq} <b>{t.gioi_thieu.da_phat}</b> · đã dùng <b>{t.gioi_thieu.da_dung}</b> (giảm {dong(t.gioi_thieu.tien_giam)})</div>}   {/* GIOI-THIEU-1 (D1) */}
            </div>
          )}

          {t?.lam_tron && (t.lam_tron.tong || t.lam_tron.quan_bot || t.lam_tron.vao_vi || t.lam_tron.cho || t.lam_tron.het_han || t.lam_tron.da_nhan) ? (
            <div className="card mb-1">   {/* LAM-TRON-1: số máy chủ tính (doiSoat.tongHop) — làm tròn đã nằm trong "bán" tiền mặt ở trên */}
              <b>Làm tròn tiền mặt</b>
              <div>Chênh do làm tròn đã tính vào két (đơn còn hoàn tất, cộng trừ bù nhau): <b>{dong(t.lam_tron.tong)}</b> · quán bớt cho khách vãng lai {dong(t.lam_tron.quan_bot)}</div>
              <div>Tiền lẻ vào ví khách: {dong(t.lam_tron.vao_vi)} · tiền thừa khách đã nhận vào ví: {dong(t.lam_tron.da_nhan)}</div>
              <div>Tiền thừa chờ khách nhận: <b>{dong(t.lam_tron.cho)}</b> · hết hạn (thành của quán): {dong(t.lam_tron.het_han)}</div>
            </div>
          ) : null}

          {t?.tien_thoi && (t.tien_thoi.vao_vi || t.tien_thoi.cho || t.tien_thoi.da_nhan || t.tien_thoi.het_han || t.tien_thoi.da_dong) ? (
            <div className="card mb-1">   {/* TIEN-THUA-2: số máy chủ tính (doiSoat.tongHop) — tiền khách để lại đã nằm trong "bán" tiền mặt ở trên (két = tiền khách đưa) */}
              <b>Không đủ tiền trả lại</b>
              <div>Khách để lại, đã vào tài khoản khách: <b>{dong(t.tien_thoi.vao_vi)}</b> · khách lẻ đã nhận qua mã bill: {dong(t.tien_thoi.da_nhan)}</div>
              <div>Khách lẻ chờ nhận: <b>{dong(t.tien_thoi.cho)}</b> · hết hạn (thành của quán): {dong(t.tien_thoi.het_han)}</div>
              <div>Đã đóng do huỷ / hoàn / đơn thử (mã thôi nhận — tiền đi theo dòng huỷ / hoàn tiền): {dong(t.tien_thoi.da_dong || 0)}</div>
            </div>
          ) : null}

          {t?.quan_tang?.so_lan > 0 && (
            <div className="card mb-1">   {/* TANG-TAY-1 (Q7): số máy chủ tính từ nhật ký tặng đã duyệt — KHÔNG vào két / Thực thu (không có tiền) */}
              <b>Quán tặng{cq}</b>
              <div>{t.quan_tang.so_lan} lần · <b>{(t.quan_tang.diem || 0).toLocaleString('vi-VN')}</b> điểm · {t.quan_tang.so_voucher} voucher</div>
              {t.quan_tang.ds.map((d, i) => (
                <div key={i} className="text-sm" style={{ color: 'var(--phu)' }}>
                  {d.luc?.slice(5, 16).replace('T', ' ')} · {d.khach} · {d.kieu === 'voucher' ? `voucher ${d.ten_mau || ''}` : `${dinhDangSo(d.so_diem)} điểm`} · {d.nguoi_lam}
                  {d.nguoi_duyet && d.nguoi_duyet !== d.nguoi_lam ? ` (duyệt: ${d.nguoi_duyet})` : ''} · {d.ly_do}
                </div>
              ))}
              {t.quan_tang.ds.length < t.quan_tang.so_lan && <div className="text-sm" style={{ color: 'var(--phu)' }}>… còn {t.quan_tang.so_lan - t.quan_tang.ds.length} lần (chọn kỳ ngắn hơn để xem hết)</div>}
            </div>
          )}

          {dongDot(t?.dot).length > 0 && (
            <div className="card mb-1">   {/* GIAM-DOT-1: tiền giảm theo từng đợt — đơn còn hoàn tất của kỳ, tên đợt lúc bán */}
              <b>Giảm theo đợt</b>
              {dongDot(t.dot).map((s) => <div key={s}>{s}</div>)}
            </div>
          )}

          {dongCt(t?.ct).length > 0 && (
            <div className="card mb-1">   {/* CT-1b: mỗi chương trình đặc biệt một dòng — đơn còn hoàn tất của kỳ, tên lúc bán */}
              <b>Chương trình đặc biệt</b>
              {dongCt(t.ct).map((s) => <div key={s}>{s}</div>)}
            </div>
          )}

          {dongDiemHeSo(t?.diem_he_so) && (
            <div className="card mb-1">{dongDiemHeSo(t.diem_he_so)}</div>   /* DIEM-HESO-3: ước — chưa trừ giảm giá / gói của đơn */
          )}

          {dongDonSan(t?.don_san).length > 0 && (
            <div className="card mb-1">   {/* KENH-1a: đơn sàn còn hoàn tất của kỳ — tiền sàn thu hộ, trả sau, KHÔNG nằm trong két / chuyển khoản ở trên */}
              <b>Đơn sàn (sàn trả sau — không vào két)</b>
              {dongDonSan(t.don_san).map((s) => <div key={s}>{s}</div>)}
            </div>
          )}

          {dongSanTuan(kq.san_tuan).length > 0 && (
            <div className="card mb-1">   {/* KENH-1b: tiền sàn chuyển về của tuần — ghi số ở Báo cáo › Kênh bán; lệch > 1.000đ đỏ */}
              <b>Sàn chuyển về (tuần){cq}</b>
              {dongSanTuan(kq.san_tuan).map((s) => <div key={s.chu} style={s.do ? { color: 'var(--do)', fontWeight: 600 } : undefined}>{s.chu}</div>)}
            </div>
          )}

          {t?.giao?.so_don > 0 && (
            <div className="card mb-1">   {/* GIAO-1 (K): tiền ship Ahamove của kỳ */}
              <b>Giao hàng Ahamove · {t.giao.so_don} đơn</b>
              <div>Phí ship khách trả {dong(t.giao.phi_khach)} · phí Ahamove thật {dong(t.giao.phi_that)}</div>
              <div>Quán bù {dong(t.giao.quan_bu)} · quán dư {dong(t.giao.quan_du)} · phí huỷ chuyến (quán chịu) {dong(t.giao.phi_huy)}{t.giao.phi_huy_chua_ro > 0 && ` · ${t.giao.phi_huy_chua_ro} chuyến chưa rõ phí huỷ (máy đọc lại khi mở màn Giao hàng)`}</div>
              {t.giao.ma_aha?.so_don > 0 && (
                <div>Mã giảm phí Ahamove · {t.giao.ma_aha.so_don} đơn: khách được giảm {dong(t.giao.ma_aha.giam_khach)} · quán được Ahamove giảm {dong(t.giao.ma_aha.quan_duoc_giam)} · quán bù mã {dong(t.giao.ma_aha.quan_bu_ma)} (đã nằm trong "quán bù")</div>
              )}
              {t.giao.don_huy.length > 0 && (
                <div style={{ fontSize: '0.85rem' }}>Đơn giao huỷ: {t.giao.don_huy.map((d) => `${d.code}${d.do_da_pha === 'bo_di' ? ' (đồ bỏ đi — ghi hàng hỏng)' : d.do_da_pha === 'dung_lai' ? ' (đồ dùng lại)' : ''}${d.phi_huy ? ` · phí huỷ ${dong(d.phi_huy)}` : ''}`).join(' · ')}</div>
              )}
              <DongPhiGiaoThu giao={t.giao} />
            </div>
          )}

          {t?.gift_card && (t.gift_card.ban.so_the + t.gift_card.da_nhap.so_the + t.gift_card.chua_nhap.so_the + t.gift_card.het_han.so_the + t.gift_card.da_huy.so_the > 0) && (
            <div className="card mb-1">   {/* QUA-TANG-1 · M4: gift card của kỳ — số do máy chủ tính (utils/giftCard.js soLieu) */}
              <b><Gift className="ic" size="1em" /> Gift card{cq}</b>
              <div>Chưa nhập đầu kỳ: {t.gift_card.dau_ky.so_the} thẻ · {dong(t.gift_card.dau_ky.vao_tk)} vào tài khoản</div>
              <div>Bán: {t.gift_card.ban.so_the} thẻ · tiền thu <b>{dong(t.gift_card.ban.khach_tra)}</b> · vào tài khoản {dong(t.gift_card.ban.vao_tk)}</div>
              <div>Đã nhập (tiền vào tài khoản khách): {t.gift_card.da_nhap.so_the} thẻ · {dong(t.gift_card.da_nhap.vao_tk)}</div>
              <div>Chưa nhập — quán còn nợ: {t.gift_card.chua_nhap.so_the} thẻ · <b>{dong(t.gift_card.chua_nhap.vao_tk)}</b> vào tài khoản (khách đã trả {dong(t.gift_card.chua_nhap.khach_tra)})</div>
              <div>Hết hạn không nhập: {t.gift_card.het_han.so_the} thẻ · {dong(t.gift_card.het_han.vao_tk)}</div>
              <div>Đã huỷ (tiền phải hoàn tay): {t.gift_card.da_huy.so_the} thẻ · <b>{dong(t.gift_card.da_huy.khach_tra)}</b></div>
              {(() => {   // soát vòng 1: đối chiếu với nguồn KHÁC bảng thẻ — tiền thật của đơn gift, sổ ví loại gift_card
                const g = t.gift_card, d = g.doi_chieu;   // phép so do máy chủ tính (giftCard.soLieu khop_*) — màn chỉ hiện
                const ds = [[`Tiền đơn gift thu ${dong(d.tien_don)} = bán ${dong(g.ban.khach_tra)}`, d.khop_tien],
                  [`Sổ ví "Gift card" ${dong(d.vi_nhap)} = đã nhập ${dong(g.da_nhap.vao_tk)}`, d.khop_vi],
                  [`Đầu kỳ + bán − nhập − hết hạn − huỷ = ${dong(d.cuoi_tinh)} = chưa nhập cuối kỳ ${dong(g.chua_nhap.vao_tk)}`, d.khop_phuong_trinh]];
                return ds.map(([chu, khop]) => <div key={chu} style={{ fontSize: '0.85rem', color: khop ? 'var(--luc)' : 'var(--do)', fontWeight: khop ? 400 : 700 }}>{khop ? 'Khớp:' : 'LỆCH:'} {chu}</div>);
              })()}
            </div>
          )}

          {(user?.role === 'owner' || user?.role === 'manager') && kq.tu && kq.den && <SoInKy key={`${kq.tu}|${kq.den}`} tu={kq.tu} den={kq.den} phu={cq} />}
          {kq.tu && kq.den && <KhoiHaoHut key={`hh|${kq.tu}|${kq.den}`} tu={kq.tu} den={kq.den} phu={cq} />}

          <details className="card mb-1">
            <summary>Các phép đã chạy ({kq.bat_bien.length})</summary>
            <div style={{ fontSize: '0.85rem' }}>
              {kq.bat_bien.map((b) => (
                <div key={b.ten}>{b.ten} — {b.pham_vi === 'toan_so' ? 'toàn sổ' : 'theo kỳ'}
                  {b.trang_thai === 'rut_gon' && ' · bản rút gọn (không có số quầy tự đếm)'}
                  {b.trang_thai === 'bo' && ` · KHÔNG chạy: ${b.ly_do}`}</div>
              ))}
            </div>
          </details>
        </>
      )}
    </>
  );
}
