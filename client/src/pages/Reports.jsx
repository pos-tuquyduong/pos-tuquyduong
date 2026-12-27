// Reports.jsx - Phase B: Thêm báo cáo chiết khấu + shipping + Gói SP
import { useState, useEffect, useMemo, useRef, Fragment } from 'react';
import { Link, useSearchParams, useLocation } from 'react-router-dom';
import { api, reportsApi } from '../utils/api';
import { dinhDangTien } from '../utils/hoaDon';   // LOI-NHO-1 C: số tiền một kiểu "107.750đ" (không theo ngôn ngữ máy)
import DoiSoat from '../components/DoiSoat';
import SoSach from '../components/SoSach';   // NAP-1: sổ sách tiền nạp
import BaoCaoThue from '../components/BaoCaoThue';   // DONVI-1c
import { SoCuaHo } from '../components/NhanHo';
import { useDoiHo } from '../components/hoQuay';
import { TheHoanTra } from '../components/BaoCaoHoan';   // HOAN-TIEN-2b
import BaoCaoKenh from './Kenh/BaoCaoKenh';   // KENH-1b: báo cáo từng sàn + ghi tiền sàn chuyển
import { useAuth } from '../contexts/AuthContext';
import { ngayVN, hienNgay } from '../utils/ngayVN';
import { baoXong, baoLoiTu } from '../components/thongBaoKho.js';   // BAO-1a
import { Calendar, TrendingUp, TrendingDown, Truck, Percent, Tag, BarChart3, Package, ClipboardCheck, CreditCard, Wallet, Trophy, Ticket, Users, ShoppingBag, Clock, RefreshCw, Check, Ban, X } from 'lucide-react';
import TieuDeMan from '../components/TieuDeMan';   // GIAO-DIEN-4
import { useDonHoKhac } from '../components/DonHoKhac';   // DONVI-1b
import NutLui from '../components/NutLui';   // DT-LUI-1

/** SUA-TIEN-1 P2 (chủ quán duyệt 23.12) — các ô cách trả của báo cáo ngày, số máy chủ (reports.js COT_CACH_TRA); màn chỉ hiện. Tiền mặt = tiền mặt thật
 *  của các đơn (đã gồm làm tròn — dòng phụ khi khác 0 — và, từ TIEN-THUA-2 / chủ quán "BC: A+B" 25.12, tiền trả lại khách để lại tien_thoi: khi > 0 tách hai
 *  dòng nhỏ + câu công thức trừ nó ra); Trừ tài khoản = ví khách + ví người thân; Sàn (KENH-1b, trả sau) và Còn nợ chỉ hiện khi > 0. */
export function TheCachTra({ s, formatPrice }) {
  const so = (k) => Number(s?.[`${k}_revenue`] || 0);
  const lamTron = so('lam_tron');
  const deLai = so('tien_thoi');
  return (
    <>
      <div className="stat-card">
        <div className="stat-label">Tiền mặt</div>
        <div className="stat-value">{formatPrice(so('cash'))}</div>
        {deLai > 0 && <div className="text-muted" style={{ fontSize: '0.8rem' }}>gồm {formatPrice(so('cash') - deLai)} bán hàng</div>}
        {deLai > 0 && <div className="text-muted" style={{ fontSize: '0.8rem' }}>+ {formatPrice(deLai)} khách để lại tiền thối</div>}
        {lamTron !== 0 && <div className="text-muted" style={{ fontSize: '0.8rem' }}>gồm làm tròn {lamTron < 0 ? '−' : '+'}{formatPrice(Math.abs(lamTron))}</div>}
      </div>
      <div className="stat-card">
        <div className="stat-label">Chuyển khoản</div>
        <div className="stat-value">{formatPrice(so('transfer'))}</div>
      </div>
      <div className="stat-card">
        <div className="stat-label">Trừ tài khoản</div>
        <div className="stat-value">{formatPrice(so('balance'))}</div>
      </div>
      {so('san') > 0 && <div className="stat-card"><div className="stat-label">Sàn (trả sau)</div><div className="stat-value">{formatPrice(so('san'))}</div></div>}
      {so('debt') > 0 && <div className="stat-card"><div className="stat-label">Còn nợ</div><div className="stat-value">{formatPrice(so('debt'))}</div></div>}
      <div className="text-muted" style={{ gridColumn: '1 / -1', fontSize: '0.8rem' }}>{deLai > 0 ? '(Tiền mặt − tiền thối khách để lại)' : 'Tiền mặt'} + Chuyển khoản + Trừ tài khoản + Sàn + Còn nợ − Làm tròn = Doanh thu</div>
    </>
  );
}

export default function Reports() {
  const [report, setReport] = useState(null);
  const [discountReport, setDiscountReport] = useState(null);
  const [date, setDate] = useState(ngayVN());
  const [dateRange, setDateRange] = useState({
    from: ngayVN().slice(0, 8) + '01', // Đầu tháng
    to: ngayVN()
  });
  const [loading, setLoading] = useState(true);
  // GOI-1 (Q3): /reports?tab=packages&goi=<mã gói> mở thẳng tab Gói SP, lọc sẵn gói đó + "Đang giao" (khớp "🔒 N KH" ở Cài đặt).
  const [searchParams, setSearchParams] = useSearchParams();
  const { pathname } = useLocation();
  const goiLoc = Number(searchParams.get('goi')) || null;
  const { hasPermission } = useAuth();
  const [activeTab, setActiveTab] = useState(['packages', 'doisoat', 'kenh', 'thue'].includes(searchParams.get('tab')) ? searchParams.get('tab') : 'daily'); // daily, discount, packages, doisoat (GIAO-DIEN-2: nút Đối soát tiền ở Quản lý)

  // GOI-2 (Q1, Q2): máy chủ gom MỖI KHÁCH MỘT DÒNG (`theo-khach`) + lọc Đang dùng / Lâu chưa lấy / Đã xong; ?goi= (từ Cài đặt) và ?phone=
  // (từ chi tiết khách) lọc sẵn; tìm tên / SĐT tại màn. Gói: Đã xong (lấy đủ) · Đã kết thúc (chủ quán kết thúc, Q4).
  const sdtLoc = searchParams.get('phone') || null;
  const [pkgData, setPkgData] = useState([]);
  const [pkgHo, setPkgHo] = useState(null);   // DONVI-1c: hộ của danh sách gói đang xem (máy chủ gửi khi quán có từ hai hộ)
  const doiHo = useDoiHo();
  const [pkgFilter, setPkgFilter] = useState('dang_dung');
  const [pkgSearch, setPkgSearch] = useState('');
  const [pkgKhachOpen, setPkgKhachOpen] = useState({});
  const [pkgDetailOpen, setPkgDetailOpen] = useState({});
  const [pkgDeliveries, setPkgDeliveries] = useState({});
  const [ketThuc, setKetThuc] = useState(null);   // hộp "Kết thúc gói…": { cp, hoan, lyDo, duKien, loiDuKien, loi }

  useEffect(() => {
    if (activeTab === 'daily') {
      loadReport();
    } else if (activeTab === 'discount') {
      loadDiscountReport();
    } else if (activeTab === 'packages') {
      loadPackageData();
    }
  }, [date, dateRange, activeTab, pkgFilter, goiLoc, sdtLoc, doiHo]);

  // DONVI-1c: chỉ câu trả lời của lượt MỚI NHẤT được vẽ — quầy đổi hộ khi lượt cũ còn chạy thì số hộ cũ không đè lên
  const luot = useRef(0);
  const tai = async (doc, ve, baoHong) => {
    const l = ++luot.current;
    setLoading(true);
    try { const data = await doc(); if (l === luot.current) ve(data); }
    catch (err) { console.error(err); if (l === luot.current) baoHong(err); }
    finally { if (l === luot.current) setLoading(false); }
  };
  const loadReport = () => tai(() => reportsApi.daily(date), setReport, (e) => baoLoiTu('tải báo cáo ngày', e));

  const loadDiscountReport = () => tai(() => reportsApi.discounts({ from: dateRange.from, to: dateRange.to }), setDiscountReport, (e) => baoLoiTu('tải báo cáo chiết khấu', e));

  const loadPackageData = () => {
    const qs = new URLSearchParams({ loc: pkgFilter });
    if (goiLoc) qs.set('goi', goiLoc);
    if (sdtLoc) qs.set('phone', sdtLoc);
    return tai(() => api.get(`/packages/customer-packages/theo-khach?${qs}`), (data) => { if (data.success) { setPkgData(data.data); setPkgHo(data.ho || null); } },
      (e) => baoLoiTu('tải danh sách gói', e));
  };

  const loadDeliveries = async (cpId) => {
    if (pkgDeliveries[cpId]) return;
    try {
      const data = await api.get(`/packages/customer-packages/${cpId}/deliveries`);
      if (data.success) setPkgDeliveries(prev => ({ ...prev, [cpId]: data.data }));
    } catch (err) { console.error(err); }
  };

  // GOI-2 (Q4): "Kết thúc gói…" — hộp 2 lựa chọn + lý do. Số tiền hoàn do máy chủ tính, hiện TRƯỚC khi xác nhận và gửi lại để máy chủ
  // đối chiếu (có người lấy hàng giữa chừng → 409, hiện số mới, bắt chọn lại). Máy chủ chặn quyền, trạng thái, hai người cùng bấm.
  const taiDuKien = async (cp) => {
    try {
      const r = await api.get(`/packages/customer-packages/${cp}/hoan-du-kien`);
      setKetThuc(kt => kt?.cp === cp ? { ...kt, duKien: r.data, loiDuKien: '' } : kt);
    } catch (err) { setKetThuc(kt => kt?.cp === cp ? { ...kt, duKien: null, loiDuKien: err.message } : kt); }
  };
  const moKetThuc = (pkg) => { setKetThuc({ cp: pkg.id, hoan: null, lyDo: '', duKien: null, loiDuKien: '', loi: '' }); taiDuKien(pkg.id); };
  const { chay: chayHoKhac, oPin: oPinHoKhac } = useDonHoKhac('kết thúc gói');   // DONVI-1b: gói bán ở hộ khác → gõ PIN
  const [dangKetThuc, setDangKetThuc] = useState(false);   // BAO-1a D
  const xacNhanKetThuc = async () => {
    if (dangKetThuc) return;
    const kt = ketThuc;
    if (kt.hoan === null) return setKetThuc({ ...kt, loi: 'Chọn một trong hai cách xử lý' });
    if (!kt.lyDo.trim()) return setKetThuc({ ...kt, loi: 'Phải nhập lý do' });
    setDangKetThuc(true);
    try {
      await chayHoKhac((pin) => api.put(`/packages/customer-packages/${kt.cp}/cancel`, { reason: kt.lyDo.trim(), hoan: kt.hoan, so_tien: kt.hoan ? kt.duKien?.tong : undefined, ...pin }));
      baoXong(kt.hoan ? 'Đã kết thúc gói và hoàn tiền cho khách' : 'Đã kết thúc gói (không hoàn tiền)');
      setKetThuc(null);
      loadPackageData();
    } catch (err) {
      setKetThuc({ ...kt, loi: err.message, hoan: err.code === 'GOI_HOAN_DOI_SO' ? null : kt.hoan });
      if (err.code === 'GOI_HOAN_DOI_SO') taiDuKien(kt.cp);
    } finally {
      setDangKetThuc(false);
    }
  };

  const pkgStats = useMemo(() => ({
    kh: pkgData.length, goi: pkgData.reduce((s, p) => s + p.so_goi, 0), con: pkgData.reduce((s, p) => s + p.con_lai, 0), lau: pkgData.filter(p => p.lau).length,
  }), [pkgData]);

  // Tìm tên khách / SĐT trong danh sách máy chủ đã lọc.
  const pkgList = useMemo(() => {
    if (!pkgSearch) return pkgData;
    const s = pkgSearch.toLowerCase();
    return pkgData.filter(p => (p.customer_phone || '').includes(s) || (p.customer_name || '').toLowerCase().includes(s));
  }, [pkgData, pkgSearch]);
  const TRANG_THAI = { active: <><RefreshCw className="ic" size="1em" /> Đang dùng</>, completed: <><Check className="ic" size="1em" /> Đã xong</>, cancelled: <><Ban className="ic" size="1em" /> Đã kết thúc</> };

  const formatPrice = dinhDangTien;
  const fmtDate = (d) => hienNgay(d, { day: '2-digit', month: '2-digit', year: 'numeric' });

  return (
    <>
      <header className="page-header" style={{ flexWrap: 'wrap', gap: '0.5rem' }}>   {/* DONVI-1c: 7 tab — màn 1024 không đủ một hàng thì xuống dòng, không đè tiêu đề */}
        <div className="tieu-de-hang">{pathname === '/reports' && <NutLui den="/hom-nay" ten="màn trước" veTruoc />}<TieuDeMan icon={BarChart3} ten="Báo cáo" /></div>   {/* DT-LUI-1: /hom-nay nằm trên thanh dưới → không ←; /reports (mở từ link thẻ gói ở Cài đặt) có ← */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
          <button 
            className={`btn ${activeTab === 'daily' ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setActiveTab('daily')}
          >
            Hàng ngày
          </button>
          <button 
            className={`btn ${activeTab === 'discount' ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setActiveTab('discount')}
          >
            <Percent size={16} /> Chiết khấu
          </button>
          <button 
            className={`btn ${activeTab === 'packages' ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setActiveTab('packages')}
            style={{ background: activeTab === 'packages' ? 'var(--lam)' : undefined, borderColor: activeTab === 'packages' ? 'var(--lam)' : undefined }}
          >
            <Package className="ic" size="1em" /> Gói SP
          </button>
          <button
            className={`btn ${activeTab === 'doisoat' ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setActiveTab('doisoat')}
          >
            <ClipboardCheck className="ic" size="1em" /> Đối soát
          </button>
          <button
            className={`btn ${activeTab === 'sosach' ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setActiveTab('sosach')}
          >
            <CreditCard className="ic" size="1em" /> Sổ sách
          </button>
          <button
            className={`btn ${activeTab === 'kenh' ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setActiveTab('kenh')}
          >Kênh bán</button>
          <button className={`btn ${activeTab === 'thue' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setActiveTab('thue')}>Thuế</button>
        </div>
      </header>

      <div className="page-content">
        {/* Tab: Đối soát (DOI-SOAT-1) — chỉ báo, không tự sửa số */}
        {activeTab === 'doisoat' && <DoiSoat />}
        {activeTab === 'sosach' && <SoSach />}
        {activeTab === 'kenh' && <BaoCaoKenh />}
        {activeTab === 'thue' && <BaoCaoThue />}
        <SoCuaHo ho={{ daily: report?.ho, discount: discountReport?.ho, packages: pkgHo }[activeTab]} />   {/* DONVI-1c: tab khác tự ghi trong thẻ của mình */}

        {/* Tab: Báo cáo hàng ngày */}
        {activeTab === 'daily' && (
          <>
            <div className="card mb-1">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <Calendar size={18} />
                <input 
                  type="date" 
                  className="input" 
                  style={{ width: 'auto' }} 
                  value={date} 
                  onChange={e => setDate(e.target.value)} 
                />
              </div>
            </div>

            {loading ? (
              <div className="loading">Đang tải...</div>
            ) : (
              <>
                <div className="grid grid-4 mb-2">
                  <div className="stat-card">
                    <div className="stat-label">Tổng đơn</div>
                    <div className="stat-value">{report?.order_stats?.total_orders || 0}</div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-label">Doanh thu</div>
                    <div className="stat-value text-success">{formatPrice(report?.order_stats?.total_revenue)}</div>
                  </div>
                  <TheCachTra s={report?.order_stats} formatPrice={formatPrice} />
                </div>

                <TheHoanTra report={report} />   {/* HOAN-TIEN-2b: Hoàn trả theo ngày hoàn + Doanh thu thuần (số máy chủ) */}

                {/* Phase B: Thêm thống kê chiết khấu + shipping */}
                <div className="grid grid-4 mb-2">
                  <div className="stat-card">
                    <div className="stat-label" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      <TrendingDown size={14} color="var(--do)" /> Chiết khấu
                    </div>
                    <div className="stat-value text-danger">{formatPrice(report?.order_stats?.total_discount)}</div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-label" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      <Truck size={14} color="var(--vang)" /> Phí ship
                    </div>
                    <div className="stat-value text-warning">{formatPrice(report?.order_stats?.total_shipping)}</div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-label" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      <Tag size={14} color="var(--lam)" /> Đơn có mã CK
                    </div>
                    <div className="stat-value">{report?.order_stats?.orders_with_discount_code || 0}</div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-label" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      <TrendingUp size={14} color="var(--luc)" /> Thực thu
                    </div>
                    <div className="stat-value text-success">
                      {formatPrice(report?.thuc_thu)}
                    </div>
                    <div className="text-muted" style={{ fontSize: '0.75rem' }}>= tiền thật vào quán (gồm tiền khách nạp, đã trừ hoàn) — khớp tab Đối soát</div>
                  </div>
                </div>

                <div className="grid grid-2 gap-2">
                  <div className="card">
                    <div className="card-title"><Wallet className="ic" size="1em" /> Số dư</div>
                    <div>Tổng nạp: <strong className="text-success">{formatPrice(report?.balance_stats?.total_topup)}</strong></div>
                    <div>Tổng hoàn: <strong className="text-warning">{formatPrice(report?.balance_stats?.total_refund)}</strong></div>
                  </div>
                  <div className="card">
                    <div className="card-title"><Trophy className="ic" size="1em" /> Sản phẩm bán chạy</div>
                    {report?.top_products?.slice(0, 5).map(p => (
                      <div key={`${p.product_code}|${p.co_ma || ''}`} className="flex flex-between" style={{ padding: '0.25rem 0' }}>
                        <span>{p.product_name}{p.so_ly_combo > 0 && <small style={{ display: 'block', color: 'var(--phu)' }}>gồm {p.so_ly_combo} ly bán trong combo, tính theo phần chia</small>}</span>
                        <span className="font-bold">{p.total_quantity} {p.unit || 'phần'}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </>
        )}

        {/* Tab: Báo cáo chiết khấu */}
        {activeTab === 'discount' && (
          <>
            <div className="card mb-1">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                <Calendar size={18} />
                <input 
                  type="date" 
                  className="input" 
                  style={{ width: 'auto' }} 
                  value={dateRange.from} 
                  onChange={e => setDateRange({ ...dateRange, from: e.target.value })} 
                />
                <span>đến</span>
                <input 
                  type="date" 
                  className="input" 
                  style={{ width: 'auto' }} 
                  value={dateRange.to} 
                  onChange={e => setDateRange({ ...dateRange, to: e.target.value })} 
                />
              </div>
            </div>

            {loading ? (
              <div className="loading">Đang tải...</div>
            ) : (
              <>
                {/* Tổng quan */}
                <div className="grid grid-4 mb-2">
                  <div className="stat-card">
                    <div className="stat-label">Tổng đơn có CK</div>
                    <div className="stat-value">{discountReport?.summary?.total_orders_with_discount || 0}</div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-label">Tổng chiết khấu</div>
                    <div className="stat-value text-danger">{formatPrice(discountReport?.summary?.total_discount_amount)}</div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-label">Tổng phí ship</div>
                    <div className="stat-value text-warning">{formatPrice(discountReport?.summary?.total_shipping_fee)}</div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-label">CK trung bình/đơn</div>
                    <div className="stat-value">{formatPrice(discountReport?.summary?.avg_discount_per_order)}</div>
                  </div>
                </div>

                <div className="grid grid-2 gap-2">
                  {/* Thống kê theo mã CK */}
                  <div className="card">
                    <div className="card-title"><Ticket className="ic" size="1em" /> Thống kê theo mã chiết khấu</div>
                    {discountReport?.by_code?.length > 0 ? (
                      <div className="table-responsive">
                        <table className="table table-sm">
                          <thead>
                            <tr>
                              <th>Mã</th>
                              <th style={{ textAlign: 'right' }}>Lượt dùng</th>
                              <th style={{ textAlign: 'right' }}>Tổng CK</th>
                            </tr>
                          </thead>
                          <tbody>
                            {discountReport.by_code.map(item => (
                              <tr key={item.discount_code}>
                                <td>
                                  <code style={{ 
                                    background: 'var(--kem)', 
                                    padding: '0.125rem 0.375rem', 
                                    borderRadius: '4px',
                                    fontWeight: 'bold',
                                    color: 'var(--lam)'
                                  }}>
                                    {item.discount_code}
                                  </code>
                                </td>
                                <td style={{ textAlign: 'right' }}>{item.usage_count}</td>
                                <td style={{ textAlign: 'right', color: 'var(--do)' }}>{formatPrice(item.total_discount)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <div style={{ color: 'var(--phu)', textAlign: 'center', padding: '1rem' }}>
                        Chưa có đơn nào dùng mã chiết khấu
                      </div>
                    )}
                  </div>

                  {/* Thống kê theo ngày */}
                  <div className="card">
                    <div className="card-title"><Calendar className="ic" size="1em" /> Thống kê theo ngày</div>
                    {discountReport?.by_date?.length > 0 ? (
                      <div className="table-responsive" style={{ maxHeight: '300px', overflowY: 'auto' }}>
                        <table className="table table-sm">
                          <thead>
                            <tr>
                              <th>Ngày</th>
                              <th style={{ textAlign: 'right' }}>Đơn</th>
                              <th style={{ textAlign: 'right' }}>CK</th>
                              <th style={{ textAlign: 'right' }}>Ship</th>
                            </tr>
                          </thead>
                          <tbody>
                            {discountReport.by_date.map(item => (
                              <tr key={item.date}>
                                <td>{hienNgay(item.date)}</td>
                                <td style={{ textAlign: 'right' }}>{item.order_count}</td>
                                <td style={{ textAlign: 'right', color: 'var(--do)' }}>{formatPrice(item.total_discount)}</td>
                                <td style={{ textAlign: 'right', color: 'var(--vang-dam)' }}>{formatPrice(item.total_shipping)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <div style={{ color: 'var(--phu)', textAlign: 'center', padding: '1rem' }}>
                        Không có dữ liệu trong khoảng thời gian này
                      </div>
                    )}
                  </div>
                </div>
              </>
            )}
          </>
        )}

        {/* Tab: Gói sản phẩm */}
        {activeTab === 'packages' && (
          loading ? <div className="loading">Đang tải...</div> : (
            <>
              <div className="grid grid-4 mb-2">
                <div className="stat-card"><div className="stat-label"><Users className="ic" size="1em" /> Khách</div><div className="stat-value" style={{ color: 'var(--lam)' }}>{pkgStats.kh}</div></div>
                <div className="stat-card"><div className="stat-label"><Package className="ic" size="1em" /> Gói</div><div className="stat-value" style={{ color: 'var(--lam)' }}>{pkgStats.goi}</div></div>
                <div className="stat-card"><div className="stat-label"><ShoppingBag className="ic" size="1em" /> Còn lại</div><div className="stat-value text-success">{pkgStats.con} phần</div></div>
                <div className="stat-card"><div className="stat-label"><Clock className="ic" size="1em" /> Lâu chưa lấy</div><div className="stat-value" style={{ color: pkgStats.lau ? 'var(--vang-dam)' : 'var(--phu)' }}>{pkgStats.lau}</div></div>
              </div>

              <div className="card mb-1" style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
                <input value={pkgSearch} onChange={e => setPkgSearch(e.target.value)} placeholder="Tìm tên, SĐT..." className="input" style={{ flex: '1 1 180px', maxWidth: 240 }} />
                {[{ k: 'dang_dung', l: 'Đang dùng' }, { k: 'lau', l: <><Clock className="ic" size="1em" /> Lâu chưa lấy</> }, { k: 'xong', l: <><Check className="ic" size="1em" /> Đã xong / đã kết thúc</> }].map(f => (
                  <button key={f.k} onClick={() => setPkgFilter(f.k)} className={`btn ${pkgFilter === f.k ? 'btn-primary' : 'btn-outline'}`}
                    style={pkgFilter === f.k ? { background: 'var(--lam)', borderColor: 'var(--lam)' } : {}}>{f.l}</button>
                ))}
                {goiLoc && <button onClick={() => setSearchParams({ tab: 'packages' })} className="btn btn-outline">
                  Gói: {pkgData[0]?.goi[0]?.pkg_name || '#' + goiLoc} <X className="ic" size="1em" /></button>}
                {sdtLoc && <button onClick={() => setSearchParams({ tab: 'packages' })} className="btn btn-outline">
                  Khách: {pkgData[0]?.customer_name || sdtLoc} <X className="ic" size="1em" /></button>}
              </div>

              {pkgList.length === 0 ? <div className="card" style={{ textAlign: 'center', color: 'var(--phu)' }}>Không có khách nào</div> : (
                <div className="card" style={{ padding: 0, overflowX: 'auto' }}>
                  <table className="table">
                    <thead><tr><th>Khách</th><th>Số gói</th><th>Còn lại</th><th>Lần lấy gần nhất</th></tr></thead>
                    <tbody>
                      {pkgList.map(kh => {
                        const mo = pkgKhachOpen[kh.customer_phone];
                        return (
                          <Fragment key={kh.customer_phone}>
                            <tr onClick={() => setPkgKhachOpen(p => ({ ...p, [kh.customer_phone]: !mo }))} style={{ cursor: 'pointer', background: kh.lau ? 'var(--vang-nhat)' : undefined }}>
                              <td>
                                <Link to={`/customers?phone=${encodeURIComponent(kh.customer_phone)}`} onClick={e => e.stopPropagation()}><strong>{kh.customer_name || '—'}</strong></Link>
                                <div style={{ fontSize: '0.75rem', color: 'var(--phu)' }}>{kh.customer_phone}</div>
                              </td>
                              <td style={{ whiteSpace: 'nowrap' }}>{kh.so_goi} gói{kh.so_dang_dung !== kh.so_goi && <span style={{ fontSize: '0.75rem', color: 'var(--phu)' }}> · {kh.so_dang_dung} đang dùng</span>}</td>
                              <td style={{ color: 'var(--lam)', fontWeight: 700, whiteSpace: 'nowrap' }}>{kh.con_lai} phần</td>
                              <td>{kh.moc_lay ? fmtDate(kh.moc_lay) : '—'}
                                {kh.lau && <span style={{ color: 'var(--vang-dam)', fontWeight: 600, marginLeft: 6 }}><Clock className="ic" size="1em" /> {Math.floor(kh.ngay_chua_lay / 30)} tháng chưa lấy</span>}</td>
                            </tr>
                            {mo && <tr><td colSpan={4} style={{ background: 'var(--kem)', padding: '0.4rem 1rem', fontSize: '0.85rem' }}>
                              {kh.goi.map(pkg => {
                                const pct = pkg.total_qty > 0 ? Math.round((pkg.delivered_qty / pkg.total_qty) * 100) : 0;
                                const vuot = pct > 100;
                                const dO = pkgDetailOpen[pkg.id], dels = pkgDeliveries[pkg.id] || [];
                                const ngay = (t) => String(t).slice(0, 10);
                                return (
                                  <div key={pkg.id} style={{ borderBottom: '1px solid var(--vien)', padding: '0.35rem 0' }}>
                                    <div onClick={() => { setPkgDetailOpen(p => ({ ...p, [pkg.id]: !dO })); if (!dO) loadDeliveries(pkg.id); }}
                                      style={{ display: 'flex', gap: 12, alignItems: 'center', cursor: 'pointer', flexWrap: 'wrap' }}>
                                      <strong><Package className="ic" size="1em" /> {pkg.pkg_name}</strong>
                                      <span>mua <Link to={`/orders?code=${encodeURIComponent(pkg.order_code || '')}&ngay=${ngay(pkg.created_at)}`} onClick={e => e.stopPropagation()}>{fmtDate(pkg.created_at)}</Link></span>
                                      <span>{formatPrice(pkg.pkg_price)}</span>
                                      <span style={{ color: vuot ? 'var(--do)' : 'var(--lam)', fontWeight: 700, whiteSpace: 'nowrap' }}>{pkg.delivered_qty}/{pkg.total_qty} · {pct}%</span>
                                      <span>{pkg.last_delivery_at ? fmtDate(pkg.last_delivery_at) : 'chưa lấy'}</span>
                                      <span style={{ whiteSpace: 'nowrap' }}>{TRANG_THAI[pkg.status] || pkg.status}</span>
                                    </div>
                                    {dO && <div style={{ fontSize: '0.75rem', marginTop: 4, paddingLeft: 8 }}>
                                      {pkg.notes && <div style={{ color: 'var(--vang-dam)', whiteSpace: 'pre-line', marginBottom: 4 }}>{pkg.notes}</div>}
                                      {dels.length === 0 ? <div style={{ color: 'var(--phu)' }}>Chưa giao</div> : dels.map((d, j) => (
                                        <div key={j} style={{ display: 'flex', gap: 5, padding: '2px 0' }}>
                                          <span style={{ background: 'var(--lam-nhat)', color: 'var(--lam)', padding: '0 4px', borderRadius: 3, fontWeight: 700 }}>#{j + 1}</span>
                                          <Link to={`/orders?code=${encodeURIComponent(d.order_code)}&ngay=${ngay(d.created_at)}`}>{fmtDate(d.created_at)}</Link>
                                          <span style={{ flex: 1, color: 'var(--phu)' }}>{d.items}</span>
                                          <strong style={{ color: 'var(--lam)' }}>{d.total_qty}</strong>
                                        </div>
                                      ))}
                                      {hasPermission('refund_package') && pkg.status === 'active' && pkg.delivered_qty < pkg.total_qty && ketThuc?.cp !== pkg.id && (
                                        <button className="btn btn-outline" style={{ marginTop: 6, padding: '0.2rem 0.5rem', fontSize: '0.75rem', color: 'var(--do)' }}
                                          onClick={() => moKetThuc(pkg)}>Kết thúc gói…</button>
                                      )}
                                      {ketThuc?.cp === pkg.id && (
                                        <div style={{ marginTop: 6, padding: 8, background: 'var(--vang-nhat)', border: '1px solid var(--vang-nhat)', borderRadius: 6, fontSize: '0.8rem' }}>
                                          <div style={{ fontWeight: 700, color: 'var(--vang-dam)' }}>Kết thúc gói "{pkg.pkg_name}" — không mở lại được. Chọn một cách xử lý:</div>
                                          <label style={{ display: 'block', marginTop: 4 }}>
                                            <input type="radio" name="kt_hoan" checked={ketThuc.hoan === true} disabled={!ketThuc.duKien} onChange={() => setKetThuc({ ...ketThuc, hoan: true, loi: '' })} />
                                            {' '}Hoàn phần còn lại vào ví khách: <strong>{ketThuc.duKien ? formatPrice(ketThuc.duKien.tong) : (ketThuc.loiDuKien || 'đang tính…')}</strong>
                                          </label>
                                          <label style={{ display: 'block', marginTop: 4 }}>
                                            <input type="radio" name="kt_hoan" checked={ketThuc.hoan === false} onChange={() => setKetThuc({ ...ketThuc, hoan: false, loi: '' })} />
                                            {' '}Không hoàn tiền (khách bỏ, dùng thử, đã giao ngoài máy)
                                          </label>
                                          <input className="input" style={{ marginTop: 6, width: '100%' }} placeholder="Lý do (bắt buộc)" value={ketThuc.lyDo}
                                            onChange={e => setKetThuc({ ...ketThuc, lyDo: e.target.value, loi: '' })} />
                                          {ketThuc.loi && <div style={{ color: 'var(--do)', marginTop: 4, fontWeight: 600 }}>{ketThuc.loi}</div>}
                                          <div style={{ display: 'flex', gap: 6, marginTop: 6 }}>
                                            <button className="btn btn-primary" style={{ background: 'var(--do)', borderColor: 'var(--do)' }} onClick={xacNhanKetThuc} disabled={dangKetThuc}>{dangKetThuc ? 'Đang kết thúc…' : 'Xác nhận kết thúc'}</button>
                                            <button className="btn btn-outline" onClick={() => setKetThuc(null)}>Thôi</button>
                                          </div>
                                        </div>
                                      )}
                                    </div>}
                                  </div>
                                );
                              })}
                            </td></tr>}
                          </Fragment>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )
        )}
      </div>
      {oPinHoKhac}
    </>
  );
}
