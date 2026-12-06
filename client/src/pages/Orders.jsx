/**
 * Orders.jsx - Quản lý đơn hàng
 * Tính năng:
 * - Xem danh sách đơn hàng theo ngày
 * - Click xem chi tiết đơn (popup)
 * - In hóa đơn từ chi tiết
 * - Xác nhận thanh toán nợ (TM/CK)
 * - Sort theo các cột
 * - Filter theo trạng thái thanh toán
 * - Xóa hẳn đơn (Owner only) · Huỷ đơn ở chi tiết đơn (HUY-1: quản lý trong ngày, chủ quán mọi ngày)
 */
import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ordersApi, productsApi } from '../utils/api';
import { getLogo } from '../utils/logoCache';
import { Eye, Printer, X, Check, Banknote, Trash2, ChevronUp, ChevronDown, ChevronsUpDown, AlertTriangle, Receipt, Landmark, Wallet, Clock, NotebookPen, CreditCard, ClipboardList, ShoppingCart, CalendarDays, Package, Gift } from 'lucide-react';
import TieuDeMan from '../components/TieuDeMan';   // GIAO-DIEN-4
import InvoicePrint from '../components/InvoicePrint';
import HopHuyDon, { hienNutHuy } from '../components/HopHuyDon';   // HUY-1
import GiftCardKhach from '../components/GiftCardKhach';   // QUA-TANG-1: in lại phiếu gift card của đơn (khách lẻ mất phiếu)
import { baoXong, baoLoi, baoLoiTu } from '../components/thongBaoKho.js';   // BAO-1a
import { useAuth } from '../contexts/AuthContext';
import { ngayVN, khoangNgay, docGioVN, hienNgay, hienGio, hienNgayGio } from '../utils/ngayVN';

const ID_NAP_TU = -2000000;   // QUAY-UI-1 D: dòng nạp có product_id ≤ số này (cùng dải máy chủ utils/viKhach.js)
const laDonNap = (don) => (don?.items || []).some((i) => Number(i.product_id) <= ID_NAP_TU);
const ID_GIFT_TU = -3000000;   // QUA-TANG-1: dòng gift card có product_id < số này (dải con của dải nạp — utils/viKhach.js)
const laDonGift = (don) => (don?.items || []).some((i) => Number(i.product_id) < ID_GIFT_TU);

export default function Orders() {
  const { user, hasPermission } = useAuth();
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const today = ngayVN();
  // GOI-2 (Q5.4): /orders?code=<mã đơn>&ngay=<YYYY-MM-DD> (từ Báo cáo → Gói SP) — điền sẵn ô tìm và mở đúng NGÀY của đơn (màn chỉ tải đơn theo ngày).
  const [searchParams] = useSearchParams();
  const ngayMo = searchParams.get('ngay') || today;
  const [datePreset, setDatePreset] = useState(searchParams.get('ngay') ? 'custom' : 'today');
  const [dateFrom, setDateFrom] = useState(ngayMo);
  const [dateTo, setDateTo] = useState(ngayMo);
  
  // State cho popup
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const [showPayDebtModal, setShowPayDebtModal] = useState(false);
  const [invoiceSettings, setInvoiceSettings] = useState({});
  
  // State cho xác nhận thanh toán nợ
  const [submitting, setSubmitting] = useState(false);

  // State cho sort
  const [sortField, setSortField] = useState('created_at');
  const [sortDir, setSortDir] = useState('desc'); // 'asc' | 'desc'

  // State cho filter
  const [filterStatus, setFilterStatus] = useState('all'); // 'all' | 'paid' | 'pending' | 'partial' | 'cancelled'
  const [searchCode, setSearchCode] = useState(searchParams.get('code') || ''); // Tìm theo mã đơn (GOI-2: điền sẵn từ ?code=)
  const [filterProduct, setFilterProduct] = useState(''); // Lọc theo SP
  const [productsList, setProductsList] = useState([]);

  // State cho tab sự cố
  const [activeTab, setActiveTab] = useState('orders'); // 'orders' | 'damages'
  const [damages, setDamages] = useState([]);
  const [loadingDamages, setLoadingDamages] = useState(false);
  
  // State cho modal xử lý sự cố
  const [showDamageModal, setShowDamageModal] = useState(false);
  const [damageForm, setDamageForm] = useState({
    order_id: null, items: [], product_code: '', quantity: 1,
    reason: 'damaged', reason_note: '', action: 'refund', refund_amount: 0
  });
  const [submittingDamage, setSubmittingDamage] = useState(false);

  // State cho modal xóa/hủy
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteOrder, setDeleteOrder] = useState(null);
  const [huyDon, setHuyDon] = useState(null);   // HUY-1: đơn đang mở hộp Huỷ đơn
  const [deleting, setDeleting] = useState(false);

  // Tính from/to từ preset
  const applyPreset = (preset) => {
    setDatePreset(preset);
    if (preset === 'custom') return; // user picks manually
    const [tu, toi] = khoangNgay(preset);   // GIO-VN-1: ranh ngày / tháng theo giờ VN, không theo giờ điện thoại
    setDateFrom(tu); setDateTo(toi);
  };

  useEffect(() => { loadOrders(); }, [dateFrom, dateTo]);
  useEffect(() => { loadInvoiceSettings(); }, []);

  useEffect(() => { loadProducts(); }, []);
  useEffect(() => { if (activeTab === 'damages') loadDamages(); }, [activeTab]);

  const loadProducts = async () => {
    try {
      const data = await productsApi.list();
      setProductsList(data || []);
    } catch (err) { console.error('Load products error:', err); }
  };

  const loadDamages = async () => {
    setLoadingDamages(true);
    try {
      const token = localStorage.getItem('pos_token');
      const res = await fetch('/api/pos/damages', { headers: { 'Authorization': `Bearer ${token}` } });
      const data = await res.json();
      if (data.success) setDamages(data.logs || []);
    } catch (err) { console.error('Load damages error:', err); }
    finally { setLoadingDamages(false); }
  };

  const loadOrders = async () => {
    setLoading(true);
    try {
      const params = {};
      if (dateFrom === dateTo) {
        params.date = dateFrom; // 1 ngày → dùng date param (nhanh hơn)
      } else {
        params.from = dateFrom;
        params.to = dateTo;
      }
      params.limit = 500; // Cho phép load nhiều hơn khi xem khoảng thời gian
      const data = await ordersApi.list(params);
      setOrders(data.orders || []);
      setStats(data.todayStats || {});
    } catch (err) {
      console.error(err);
      baoLoiTu('tải danh sách đơn', err);
    } finally {
      setLoading(false);
    }
  };

  const loadInvoiceSettings = async () => {
    // Logo từ shared helper (cache-first + fallback API)
    const logo = await getLogo();
    if (logo) setInvoiceSettings(prev => ({ ...prev, store_logo: logo }));

    // Settings từ API (không có logo, nhẹ)
    try {
      const token = localStorage.getItem('pos_token');
      const res = await fetch('/api/pos/settings', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) setInvoiceSettings(prev => ({ ...prev, ...data.data }));
    } catch (err) {
      console.error('Load settings error:', err);
    }
  };

  // === SORT & FILTER ===
  const handleSort = (field) => {
    if (sortField === field) {
      setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDir('desc');
    }
  };

  const getSortIcon = (field) => {
    if (sortField !== field) return <ChevronsUpDown size={14} style={{ opacity: 0.4 }} />;
    return sortDir === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />;
  };

  // Sort & filter orders
  const getFilteredAndSortedOrders = () => {
    let result = [...orders];
    
    // Search theo mã đơn
    if (searchCode.trim()) {
      const search = searchCode.trim().toLowerCase();
      result = result.filter(o => 
        (o.code || '').toLowerCase().includes(search) ||
        (o.customer_phone || '').includes(search) ||
        (o.customer_name || '').toLowerCase().includes(search)
      );
    }
    
    // Filter theo trạng thái
    if (filterStatus !== 'all') {
      if (filterStatus === 'cancelled') {
        result = result.filter(o => o.status === 'cancelled');
      } else {
        result = result.filter(o => o.payment_status === filterStatus && o.status !== 'cancelled');
      }
    }

    // Filter theo sản phẩm
    if (filterProduct) {
      result = result.filter(o => (o.items || []).some(item => item.product_code === filterProduct));
    }

    // Sort
    result.sort((a, b) => {
      let valA, valB;
      switch (sortField) {
        case 'code':
          valA = a.code || '';
          valB = b.code || '';
          break;
        case 'customer_name':
          valA = a.customer_name || '';
          valB = b.customer_name || '';
          break;
        case 'total':
          valA = a.total || 0;
          valB = b.total || 0;
          break;
        case 'payment_status':
          valA = a.payment_status || '';
          valB = b.payment_status || '';
          break;
        case 'created_at':
        default:
          valA = docGioVN(a.created_at).getTime();
          valB = docGioVN(b.created_at).getTime();
      }
      
      if (typeof valA === 'string') {
        return sortDir === 'asc' ? valA.localeCompare(valB) : valB.localeCompare(valA);
      }
      return sortDir === 'asc' ? valA - valB : valB - valA;
    });

    return result;
  };

  // === XÓA / HỦY ĐƠN ===
  const handleOpenDeleteModal = (order, e) => {
    e.stopPropagation();
    setDeleteOrder(order);
    setShowDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    if (!deleteOrder) return;

    // Double confirm cho xóa hẳn
    const confirmed = window.confirm(
      `XÓA VĨNH VIỄN đơn #${deleteOrder.code}?\n\nHành động này KHÔNG THỂ hoàn tác!`
    );
    if (!confirmed) return;

    setDeleting(true);
    try {
      await ordersApi.delete(deleteOrder.id);
      setShowDeleteModal(false);
      baoXong(`Đã xóa đơn ${deleteOrder.code}`);
      setDeleteOrder(null);
      loadOrders(); // Reload
    } catch (err) {
      baoLoiTu('xóa đơn', err);
    } finally {
      setDeleting(false);
    }
  };

  const formatPrice = (p) => (p || 0).toLocaleString() + 'đ';
  const formatTime = (d) => hienGio(d, { hour: '2-digit', minute: '2-digit' });
  const formatDateShort = (d) => hienNgay(d, { day: '2-digit', month: '2-digit' });
  const isMultiDay = dateFrom !== dateTo;
  const formatDateTime = (d) => hienNgayGio(d);

  // === DAMAGE HANDLING ===
  const DAMAGE_REASONS = {
    'damaged': 'Hỏng khi vận chuyển', 'wrong_product': 'Giao sai sản phẩm',
    'rejected': 'Khách từ chối nhận', 'quality': 'Chất lượng không đạt', 'other': 'Lý do khác'
  };
  const DAMAGE_ACTIONS = { 'refund': 'Hoàn tiền', 'none': 'Chỉ ghi nhận' };
  const NHAN_XU_LY_CU = { ...DAMAGE_ACTIONS, 'return_stock': 'Hoàn kho (cũ)' };   // dòng báo hỏng cũ còn 'return_stock' (máy chủ KHO-3a đã bỏ): chỉ để HIỆN nhãn, không chọn được nữa

  // P26c (Q2): gợi ý số đền theo giá khách ĐÃ TRẢ một ly (flash / hạng); đơn có giảm cấp đơn thì máy chủ báo số tối đa.
  // TOPPING-1 (Q7): báo sự cố theo LY — `gia_ly` = giá một ly gồm topping của ly đó; dòng topping trong ly không chọn riêng (máy chủ chặn TOPPING_BAO_THEO_LY).
  const giaDaTra = (it) => it?.gia_ly ?? (it?.flash_unit_price || it?.tier_unit_price || it?.unit_price || 0);

  const openDamageModal = (order) => {
    const ds = order.items || [];
    const ly = ds.filter((i) => i.dong_cha_id == null).map((i) => ({ ...i, gia_ly: Math.round(giaDaTra(i)
      + ds.filter((c) => c.dong_cha_id != null && Number(c.dong_cha_id) === Number(i.id)).reduce((s, c) => s + giaDaTra(c) * c.quantity / Math.max(1, i.quantity), 0)) }));
    const firstItem = ly[0];
    setDamageForm({
      order_id: order.id, order_code: order.code, items: ly,
      product_code: firstItem?.product_code || '', quantity: 1, max_qty: firstItem?.quantity || 1,
      reason: 'damaged', reason_note: '', action: 'refund', 
      refund_amount: giaDaTra(firstItem)
    });
    setShowDamageModal(true);
  };

  const submitDamage = async () => {
    if (!damageForm.product_code || !damageForm.quantity || !damageForm.action) {
      baoLoi('Chưa gửi được', 'Chọn sản phẩm, số lượng và cách xử lý rồi gửi lại.'); return;
    }
    setSubmittingDamage(true);
    try {
      const token = localStorage.getItem('pos_token');
      const res = await fetch('/api/pos/damages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({
          order_id: damageForm.order_id, product_code: damageForm.product_code,
          quantity: damageForm.quantity, reason: damageForm.reason,
          reason_note: damageForm.reason_note, action: damageForm.action,
          refund_amount: damageForm.action === 'refund' ? damageForm.refund_amount : 0,
          return_to_stock: damageForm.action === 'return_stock'
        })
      });
      const data = await res.json();
      if (data.success) {
        baoXong(data.message || `Đã ghi nhận hàng hỏng của đơn ${damageForm.order_code}`);
        setShowDamageModal(false);
        setShowDetailModal(false);
      } else baoLoiTu('ghi nhận hàng hỏng', data);
    } catch (err) { baoLoiTu('ghi nhận hàng hỏng', err); }
    finally { setSubmittingDamage(false); }
  };

  const getStatusBadge = (status) => {
    const styles = {
      completed: { bg: 'var(--luc-nhat)', color: 'var(--luc)', text: 'Hoàn thành' },
      cancelled: { bg: 'var(--do-nhat)', color: 'var(--do)', text: 'Đã hủy' },
      refund_pending: { bg: 'var(--vang-nhat)', color: 'var(--vang-dam)', text: 'Chờ hoàn tiền' },
      refunded: { bg: 'var(--lam-nhat)', color: 'var(--lam)', text: 'Đã hoàn tiền' }
    };
    const s = styles[status] || { bg: 'var(--kem)', color: 'var(--phu)', text: status };
    return (
      <span style={{ 
        background: s.bg, color: s.color, 
        padding: '2px 8px', borderRadius: '4px', fontSize: '0.8rem' 
      }}>
        {s.text}
      </span>
    );
  };

  const getPaymentStatusBadge = (status) => {
    const styles = {
      paid: { bg: 'var(--luc-nhat)', color: 'var(--luc)', text: 'Đã TT' },
      pending: { bg: 'var(--vang-nhat)', color: 'var(--vang-dam)', text: 'Chưa TT' },
      partial: { bg: 'var(--lam-nhat)', color: 'var(--lam)', text: 'TT một phần' }
    };
    const s = styles[status] || { bg: 'var(--kem)', color: 'var(--phu)', text: status || 'N/A' };
    return (
      <span style={{ 
        background: s.bg, color: s.color, 
        padding: '2px 8px', borderRadius: '4px', fontSize: '0.8rem' 
      }}>
        {s.text}
      </span>
    );
  };

  const getPaymentIcon = (method) => {
    switch(method) {
      case 'cash': return <Banknote className="ic" size="1em" />;
      case 'transfer': return <Landmark className="ic" size="1em" />;
      case 'balance': return <Wallet className="ic" size="1em" />;
      case 'cho_thu': return <Clock className="ic" size="1em" />;   // POS-CHUATHU-v1: cho khach tra tai quay
      case 'debt': return <NotebookPen className="ic" size="1em" />;
      default: return <CreditCard className="ic" size="1em" />;
    }
  };

  const handleViewDetail = async (order) => {
    try {
      const token = localStorage.getItem('pos_token');
      const res = await fetch(`/api/pos/orders/${order.id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      setSelectedOrder(data);
      setShowDetailModal(true);
    } catch (err) {
      console.error('Load order detail error:', err);
      setSelectedOrder(order);
      setShowDetailModal(true);
    }
  };

  const handlePrintInvoice = async () => {
    // Fetch địa chỉ & số dư khách hàng (nếu có) để hiển thị trên hóa đơn
    if (selectedOrder?.customer_phone) {
      try {
        const token = localStorage.getItem('pos_token');
        const res = await fetch(`/api/pos/v2/customers/${selectedOrder.customer_phone}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
          const custData = await res.json();
          setSelectedOrder(prev => ({
            ...prev,
            customer_address: custData.address || '',
            customer_balance: custData.balance || 0,
            customer_type: custData.customer_type || '',
            customer_note: custData.discount_note || '',
          }));
        }
      } catch (err) {
        console.warn('Fetch customer address error:', err);
      }
    }
    setShowDetailModal(false);
    setShowInvoiceModal(true);
  };

  const openPayDebtModal = () => {
    setShowDetailModal(false);
    setShowPayDebtModal(true);
  };

  // Xác nhận thanh toán nợ
  const handleConfirmPayDebt = async () => {
    if (!selectedOrder) return;
    
    setSubmitting(true);
    try {
      await ordersApi.payDebt(selectedOrder.id, { payment_method: 'cash', amount: selectedOrder.debt_amount });
      baoXong(`Đã thu tiền đơn ${selectedOrder.code}`);
      setShowPayDebtModal(false);
      setSelectedOrder(null);
      loadOrders();
    } catch (err) {
      console.error('Pay debt error:', err);
      if (err?.code === 'MAT_KET_NOI') baoLoi('Chưa xác nhận thanh toán được', 'Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.');
      else baoLoiTu('xác nhận thanh toán', err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <header className="page-header">
        <TieuDeMan icon={Receipt} ten="Đơn hàng" />
        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', alignItems: 'center' }}>
          {[
            { key: 'today', label: 'Hôm nay' },
            { key: 'yesterday', label: 'Hôm qua' },
            { key: '7days', label: '7 ngày' },
            { key: 'thisMonth', label: 'Tháng này' },
            { key: 'lastMonth', label: 'Tháng trước' },
            { key: 'custom', label: 'Tùy chọn' },
          ].map(p => (
            <button
              key={p.key}
              onClick={() => applyPreset(p.key)}
              className={`btn ${datePreset === p.key ? 'btn-primary' : 'btn-outline'}`}
              style={{ fontSize: '0.8rem', padding: '0.35rem 0.65rem' }}
            >{p.label}</button>
          ))}
        </div>
      </header>

      {/* Custom date range */}
      {datePreset === 'custom' && (
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', padding: '0.5rem 1rem', background: 'var(--kem)', borderBottom: '1px solid var(--dat-nhat)', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--do)', fontWeight: 500 }}>Từ</span>
          <input type="date" className="input" style={{ width: 'auto' }} value={dateFrom} onChange={e => setDateFrom(e.target.value)} />
          <span style={{ fontSize: '0.85rem', color: 'var(--do)', fontWeight: 500 }}>đến</span>
          <input type="date" className="input" style={{ width: 'auto' }} value={dateTo} onChange={e => setDateTo(e.target.value)} />
        </div>
      )}

      {/* Tab Switcher */}
      <div style={{ display: 'flex', borderBottom: '2px solid var(--vien)', marginBottom: '1rem' }}>
        {[
          { key: 'orders', label: <><ClipboardList className="ic" size="1em" /> Đơn hàng</> },
          { key: 'damages', label: <><AlertTriangle className="ic" size="1em" /> Lịch sử sự cố</> }
        ].map(tab => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key)} style={{
            padding: '0.75rem 1.5rem', background: 'none', border: 'none',
            borderBottom: activeTab === tab.key ? '2px solid var(--lam)' : '2px solid transparent',
            marginBottom: '-2px', color: activeTab === tab.key ? 'var(--lam)' : 'var(--phu)',
            fontWeight: activeTab === tab.key ? '600' : '400', cursor: 'pointer', fontSize: '1rem'
          }}>{tab.label}</button>
        ))}
      </div>
      
      {/* TAB: ĐƠN HÀNG */}
      {activeTab === 'orders' && (
      <div className="page-content">
        {/* Stats */}
        <div className="grid grid-3 mb-2">
          <div className="stat-card">
            <div className="stat-label">Tổng đơn</div>
            <div className="stat-value">{stats.order_count || 0}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Doanh thu</div>
            <div className="stat-value text-success">{formatPrice(stats.total_revenue)}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Chờ thanh toán</div>
            <div className="stat-value text-warning">
              {orders.filter(o => o.payment_status === 'pending' || o.payment_status === 'partial').length}
            </div>
          </div>
        </div>

        {/* Filter Buttons */}
        <div style={{ marginBottom: '1rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          {[
            { key: 'all', label: 'Tất cả', count: orders.length },
            { key: 'paid', label: <><Check className="ic" size="1em" /> Đã TT</>, count: orders.filter(o => o.payment_status === 'paid' && o.status !== 'cancelled').length },
            { key: 'pending', label: 'Chưa TT', count: orders.filter(o => o.payment_status === 'pending' && o.status !== 'cancelled').length },
            { key: 'partial', label: 'Nợ', count: orders.filter(o => o.payment_status === 'partial' && o.status !== 'cancelled').length },
            { key: 'cancelled', label: 'Đã hủy', count: orders.filter(o => o.status === 'cancelled').length }
          ].map(f => (
            <button
              key={f.key}
              onClick={() => setFilterStatus(f.key)}
              style={{
                padding: '0.4rem 0.8rem',
                borderRadius: '16px',
                border: filterStatus === f.key ? 'none' : '1px solid var(--vien)',
                background: filterStatus === f.key ? 'var(--lam)' : 'white',
                color: filterStatus === f.key ? 'white' : 'var(--chu)',
                cursor: 'pointer',
                fontSize: '0.85rem',
                fontWeight: filterStatus === f.key ? '600' : '400'
              }}
            >
              {f.label} ({f.count})
            </button>
          ))}
        </div>

        {/* Search Box + Product Filter */}
        <div style={{ marginBottom: '1rem', display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <input type="text" placeholder="Tìm mã đơn, SĐT, tên..." value={searchCode}
            onChange={(e) => setSearchCode(e.target.value)}
            style={{ padding: '0.6rem 1rem', borderRadius: '8px', border: '1px solid var(--vien)', fontSize: '0.95rem', maxWidth: '250px' }}
          />
          <select value={filterProduct} onChange={(e) => setFilterProduct(e.target.value)}
            style={{ padding: '0.6rem 1rem', borderRadius: '8px', border: '1px solid var(--vien)', fontSize: '0.95rem', background: 'white' }}>
            <option value="">Tất cả SP</option>
            {productsList.map(p => <option key={p.code || p.unique_id} value={p.code}>{p.code} - {p.name}</option>)}
          </select>
          {(searchCode || filterProduct) && (
            <button onClick={() => { setSearchCode(''); setFilterProduct(''); }}
              style={{ padding: '0.5rem 0.8rem', borderRadius: '6px', border: '1px solid var(--vien)', background: 'white', cursor: 'pointer' }}>
              <X className="ic" size="1em" /> Xóa lọc
            </button>
          )}
        </div>

        {/* Orders Table */}
        <div className="card">
          {loading ? (
            <div className="loading">Đang tải...</div>
          ) : orders.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--phu)' }}>
              Không có đơn hàng nào trong khoảng thời gian này
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table className="table">
                <thead>
                  <tr>
                    <th 
                      onClick={() => handleSort('code')} 
                      style={{ cursor: 'pointer', userSelect: 'none' }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        Mã đơn {getSortIcon('code')}
                      </div>
                    </th>
                    <th 
                      onClick={() => handleSort('created_at')} 
                      style={{ cursor: 'pointer', userSelect: 'none' }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        {isMultiDay ? 'Ngày' : 'Giờ'} {getSortIcon('created_at')}
                      </div>
                    </th>
                    <th 
                      onClick={() => handleSort('customer_name')} 
                      style={{ cursor: 'pointer', userSelect: 'none' }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        Khách hàng {getSortIcon('customer_name')}
                      </div>
                    </th>
                    <th 
                      onClick={() => handleSort('total')} 
                      style={{ textAlign: 'right', cursor: 'pointer', userSelect: 'none' }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '4px' }}>
                        Tổng tiền {getSortIcon('total')}
                      </div>
                    </th>
                    <th style={{ textAlign: 'center' }}>Thanh toán</th>
                    <th 
                      onClick={() => handleSort('payment_status')} 
                      style={{ textAlign: 'center', cursor: 'pointer', userSelect: 'none' }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
                        TT Nợ {getSortIcon('payment_status')}
                      </div>
                    </th>
                    <th style={{ textAlign: 'center' }}>Trạng thái</th>
                    <th style={{ width: user?.role === 'owner' ? '100px' : '60px', textAlign: 'center' }}></th>
                  </tr>
                </thead>
                <tbody>
                  {getFilteredAndSortedOrders().map(o => (
                    <tr 
                      key={o.id} 
                      style={{ cursor: 'pointer' }}
                      onClick={() => handleViewDetail(o)}
                    >
                      <td><strong>{o.code}</strong></td>
                      <td>{isMultiDay ? <><span style={{ fontSize: '0.75rem', color: 'var(--phu)' }}>{formatDateShort(o.created_at)}</span> {formatTime(o.created_at)}</> : formatTime(o.created_at)}</td>
                      <td>
                        <div>{o.customer_name || 'Khách lẻ'}</div>
                        {o.customer_phone && (
                          <div style={{ fontSize: '0.8rem', color: 'var(--phu)' }}>{o.customer_phone}</div>
                        )}
                      </td>
                      <td style={{ textAlign: 'right', fontWeight: 'bold' }}>
                        {formatPrice(o.total)}
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <span title={o.payment_method}>{getPaymentIcon(o.payment_method)}</span>
                        {o.debt_amount > 0 && (
                          <div style={{ fontSize: '0.75rem', color: 'var(--vang-dam)' }}>
                            Nợ: {formatPrice(o.debt_amount)}
                          </div>
                        )}
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        {getPaymentStatusBadge(o.payment_status)}
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        {getStatusBadge(o.status)}
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <div style={{ display: 'flex', gap: '4px', justifyContent: 'center' }}>
                          <button
                            onClick={(e) => { e.stopPropagation(); handleViewDetail(o); }}
                            style={{
                              background: 'var(--lam)',
                              color: 'white',
                              border: 'none',
                              borderRadius: '4px',
                              padding: '6px 8px',
                              cursor: 'pointer'
                            }}
                            title="Xem chi tiết"
                          >
                            <Eye size={16} />
                          </button>
                          {user?.role === 'owner' && (
                            <button
                              onClick={(e) => handleOpenDeleteModal(o, e)}
                              style={{
                                background: 'var(--do)',
                                color: 'white',
                                border: 'none',
                                borderRadius: '4px',
                                padding: '6px 8px',
                                cursor: 'pointer'
                              }}
                              title="Xóa hẳn đơn"
                            >
                              <Trash2 size={16} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
      )}

      {/* TAB: LỊCH SỬ SỰ CỐ */}
      {activeTab === 'damages' && (
        <div className="page-content">
          <div className="card">
            <h3 style={{ marginBottom: '1rem' }}><ClipboardList className="ic" size="1em" /> Lịch sử xử lý sự cố</h3>
            {loadingDamages ? <div className="loading">Đang tải...</div> 
            : damages.length === 0 ? <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--phu)' }}>Chưa có sự cố nào</div>
            : (
              <div style={{ overflowX: 'auto' }}>
                <table className="table">
                  <thead><tr><th>Ngày</th><th>Đơn</th><th>SP</th><th>SL</th><th>Lý do</th><th>Xử lý</th><th>Hoàn tiền</th><th>Người XL</th></tr></thead>
                  <tbody>
                    {damages.map(d => (
                      <tr key={d.id}>
                        <td>{hienNgay(d.created_at)}</td>
                        <td><strong>{d.order_code}</strong></td>
                        <td>{d.product_code}</td>
                        <td>{d.quantity}</td>
                        <td>{DAMAGE_REASONS[d.reason] || d.reason}</td>
                        <td>{NHAN_XU_LY_CU[d.action] || d.action}</td>
                        <td>{d.refund_amount > 0 ? formatPrice(d.refund_amount) : '-'}</td>
                        <td>{d.processed_by_name}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════════════════ */}
      {/* Modal Chi tiết đơn hàng */}
      {/* ═══════════════════════════════════════════════════════════════════════════ */}
      {showDetailModal && selectedOrder && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '1rem'
        }}>
          <div style={{
            background: 'white',
            borderRadius: '12px',
            width: '100%',
            maxWidth: '600px',
            maxHeight: '90vh',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column'
          }}>
            {/* Header */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '1rem 1.5rem',
              borderBottom: '1px solid var(--vien)',
              background: 'var(--kem)'
            }}>
              <h2 style={{ margin: 0, fontSize: '1.25rem' }}>
                <Package className="ic" size="1em" /> Đơn hàng #{selectedOrder.code}
              </h2>
              <button
                onClick={() => setShowDetailModal(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px' }}
              >
                <X size={24} />
              </button>
            </div>

            {/* Content - Scrollable */}
            <div style={{ flex: 1, overflow: 'auto', padding: '1.5rem' }}>
              {/* Thông tin chung */}
              <div style={{ 
                background: 'var(--kem)', 
                borderRadius: '8px', 
                padding: '1rem',
                marginBottom: '1rem'
              }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                  <div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--phu)' }}>Thời gian</div>
                    <div style={{ fontWeight: '500' }}>{formatDateTime(selectedOrder.created_at)}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--phu)' }}>Trạng thái</div>
                    <div>{getStatusBadge(selectedOrder.status)}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--phu)' }}>Khách hàng</div>
                    <div style={{ fontWeight: '500' }}>{selectedOrder.customer_name || 'Khách lẻ'}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--phu)' }}>SĐT</div>
                    <div>{selectedOrder.customer_phone || '-'}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--phu)' }}>Nhân viên</div>
                    <div>{selectedOrder.created_by || '-'}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--phu)' }}>TT Thanh toán</div>
                    <div>{getPaymentStatusBadge(selectedOrder.payment_status)}</div>
                  </div>
                </div>
              </div>

              {/* Sản phẩm */}
              <div style={{ marginBottom: '1rem' }}>
                <h3 style={{ fontSize: '1rem', marginBottom: '0.5rem', marginTop: 0 }}><ShoppingCart className="ic" size="1em" /> Sản phẩm</h3>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid var(--vien)' }}>
                      <th style={{ textAlign: 'left', padding: '8px 4px' }}>Sản phẩm</th>
                      <th style={{ textAlign: 'center', padding: '8px 4px', width: '50px' }}>SL</th>
                      <th style={{ textAlign: 'right', padding: '8px 4px', width: '90px' }}>Đơn giá</th>
                      <th style={{ textAlign: 'right', padding: '8px 4px', width: '100px' }}>Thành tiền</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(selectedOrder.items || []).map((item, idx) => (
                      <tr key={idx} style={{ borderBottom: '1px solid var(--kem)' }}>
                        <td style={{ padding: '8px 4px' }}>
                          {item.dong_cha_id != null
                            ? <div style={{ paddingLeft: '0.75rem', fontSize: '0.85rem', color: 'var(--phu)' }}>+ {item.product_name}</div>   /* TOPPING-1: topping dưới ly */
                            : <><div style={{ fontWeight: '500' }}>{item.product_code}</div>
                              <div style={{ fontSize: '0.8rem', color: 'var(--phu)' }}>{item.product_name}</div></>}
                        </td>
                        <td style={{ textAlign: 'center', padding: '8px 4px' }}>{item.quantity}</td>
                        <td style={{ textAlign: 'right', padding: '8px 4px' }}>{formatPrice(item.unit_price)}</td>
                        <td style={{ textAlign: 'right', padding: '8px 4px', fontWeight: '500' }}>
                          {formatPrice(item.total_price || item.unit_price * item.quantity)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {laDonGift(selectedOrder) && (   // QUA-TANG-1 (chủ quán Q4): in lại phiếu cho thẻ CHƯA nhập — tờ in lại có "IN LẠI · LẦN n"
                <div style={{ marginBottom: '1rem' }}>
                  <h3 style={{ fontSize: '1rem', marginBottom: '0.5rem', marginTop: 0 }}><Gift className="ic" size="1em" /> Gift card của đơn</h3>
                  <GiftCardKhach orderId={selectedOrder.id} />
                </div>
              )}

              {/* Thanh toán */}
              <div style={{ 
                background: 'var(--luc-nhat)', 
                borderRadius: '8px', 
                padding: '1rem'
              }}>
                <h3 style={{ fontSize: '1rem', marginBottom: '0.75rem', marginTop: 0 }}><Wallet className="ic" size="1em" /> Thanh toán</h3>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                  <span>Tạm tính:</span>
                  <span>{formatPrice(selectedOrder.subtotal)}</span>
                </div>
                
                {selectedOrder.discount > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px', color: 'var(--do)' }}>
                    <span>Giảm giá:</span>
                    <span>-{formatPrice(selectedOrder.discount)}</span>
                  </div>
                )}
                
                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  fontWeight: 'bold',
                  fontSize: '1.1rem',
                  borderTop: '2px solid var(--luc-nhat)',
                  paddingTop: '8px',
                  marginTop: '8px',
                  marginBottom: '12px'
                }}>
                  <span>Tổng cộng:</span>
                  <span style={{ color: 'var(--luc)' }}>{formatPrice(selectedOrder.total)}</span>
                </div>

                {/* Chi tiết thanh toán */}
                <div style={{ borderTop: '1px dashed var(--vien)', paddingTop: '12px' }}>
                  {selectedOrder.balance_amount > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                      <span><Wallet className="ic" size="1em" /> Trừ số dư:</span>
                      <span>{formatPrice(selectedOrder.balance_amount)}</span>
                    </div>
                  )}
                  
                  {selectedOrder.cash_amount > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                      <span><Banknote className="ic" size="1em" /> Tiền mặt:</span>
                      <span>{formatPrice(selectedOrder.cash_amount)}</span>
                    </div>
                  )}
                  
                  {selectedOrder.transfer_amount > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                      <span><Landmark className="ic" size="1em" /> Chuyển khoản:</span>
                      <span>{formatPrice(selectedOrder.transfer_amount)}</span>
                    </div>
                  )}
                  {selectedOrder.ma_gd && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px', fontSize: '0.85em', color: 'var(--phu)' }}>
                      <span>Mã GD ngân hàng:</span>
                      <span>{selectedOrder.ma_gd}</span>
                    </div>
                  )}
                  
                  {selectedOrder.debt_amount > 0 && (
                    <div style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      marginBottom: '4px',
                      padding: '8px',
                      background: 'var(--vang-nhat)',
                      borderRadius: '6px',
                      color: 'var(--vang-dam)',
                      fontWeight: 'bold'
                    }}>
                      <span><NotebookPen className="ic" size="1em" /> Còn nợ:</span>
                      <span>{formatPrice(selectedOrder.debt_amount)}</span>
                    </div>
                  )}
                  
                  {selectedOrder.due_date && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px', fontSize: '0.9rem' }}>
                      <span><CalendarDays className="ic" size="1em" /> Hạn thanh toán:</span>
                      <span>{hienNgay(selectedOrder.due_date)}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Ghi chú */}
              {selectedOrder.notes && (
                <div style={{ 
                  marginTop: '1rem', 
                  padding: '0.75rem', 
                  background: 'var(--vang-nhat)', 
                  borderRadius: '8px',
                  fontSize: '0.9rem'
                }}>
                  <strong><NotebookPen className="ic" size="1em" /> Ghi chú:</strong> {selectedOrder.notes}
                </div>
              )}
            </div>

            {/* Footer */}
            <div style={{
              display: 'flex',
              gap: '0.5rem',
              padding: '1rem 1.5rem',
              borderTop: '1px solid var(--vien)',
              background: 'var(--kem)',
              flexWrap: 'wrap'
            }}>
              <button
                onClick={() => setShowDetailModal(false)}
                style={{
                  flex: 1,
                  minWidth: '100px',
                  padding: '0.75rem',
                  background: 'var(--kem)',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontWeight: 'bold'
                }}
              >
                Đóng
              </button>
              
              {/* Nút xác nhận thanh toán nợ - chỉ hiện khi còn nợ */}
              {selectedOrder.debt_amount > 0 && selectedOrder.payment_status !== 'paid' && (
                <button
                  onClick={openPayDebtModal}
                  style={{
                    flex: 1,
                    minWidth: '140px',
                    padding: '0.75rem',
                    background: 'var(--vang)',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontWeight: 'bold',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.5rem'
                  }}
                >
                  <Check size={18} />
                  Xác nhận TT
                </button>
              )}
              
              {/* Nút xử lý sự cố — chủ quán / quản lý CÓ quyền manage_orders (QUYEN-RA-1 L6: cùng cổng POST /damages) */}
              {selectedOrder.status !== 'cancelled' && !laDonNap(selectedOrder) && (user?.role === 'owner' || user?.role === 'manager') && hasPermission('manage_orders') && (
                <button onClick={() => openDamageModal(selectedOrder)} style={{
                  flex: 1, minWidth: '120px', padding: '0.75rem',
                  background: 'var(--vang-nhat)', color: 'var(--vang-dam)', border: '1px solid var(--vang)',
                  borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem'
                }}>
                  <AlertTriangle size={18} /> Xử lý sự cố
                </button>
              )}

              {/* HUY-1 (A, B): huỷ cả đơn — luật hiện nút một chỗ (hienNutHuy); máy chủ kiểm lại */}
              {selectedOrder.status === 'completed' && !laDonNap(selectedOrder) && hienNutHuy(user, hasPermission, selectedOrder.created_at) && (
                <button onClick={() => setHuyDon(selectedOrder)} style={{
                  flex: 1, minWidth: '120px', padding: '0.75rem',
                  background: 'var(--do-nhat)', color: 'var(--do)', border: '1px solid var(--do-nhat)',
                  borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem'
                }}>
                  <X size={18} /> Huỷ đơn
                </button>
              )}
              
              <button
                onClick={handlePrintInvoice}
                style={{
                  flex: 1,
                  minWidth: '120px',
                  padding: '0.75rem',
                  background: 'var(--lam)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontWeight: 'bold',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem'
                }}
              >
                <Printer size={18} />
                In lại
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════════════════ */}
      {/* Modal Xác nhận thanh toán nợ */}
      {/* ═══════════════════════════════════════════════════════════════════════════ */}
      {showPayDebtModal && selectedOrder && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1100,
          padding: '1rem'
        }}>
          <div style={{
            background: 'white',
            borderRadius: '12px',
            width: '100%',
            maxWidth: '400px',
            overflow: 'hidden'
          }}>
            {/* Header */}
            <div style={{
              padding: '1rem 1.5rem',
              borderBottom: '1px solid var(--vien)',
              background: 'var(--vang)',
              color: 'white'
            }}>
              <h2 style={{ margin: 0, fontSize: '1.1rem' }}>
                <Check className="ic" size="1em" /> Xác nhận thanh toán nợ
              </h2>
            </div>

            {/* Content */}
            <div style={{ padding: '1.5rem' }}>
              <div style={{ 
                background: 'var(--kem)', 
                borderRadius: '8px', 
                padding: '1rem',
                marginBottom: '1rem',
                textAlign: 'center'
              }}>
                <div style={{ fontSize: '0.9rem', color: 'var(--phu)', marginBottom: '4px' }}>
                  Đơn hàng #{selectedOrder.code}
                </div>
                <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--vang-dam)' }}>
                  {formatPrice(selectedOrder.debt_amount)}
                </div>
                <div style={{ fontSize: '0.85rem', color: 'var(--phu)', marginTop: '4px' }}>
                  Khách: {selectedOrder.customer_name || 'Khách lẻ'}
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1rem', border: '2px solid var(--luc)',
                background: 'var(--luc-nhat)', borderRadius: '8px', fontWeight: 'bold' }}>
                <Banknote size={24} color="var(--luc)" /> Thu tiền mặt
              </div>
              {/* TIEN-KHOA-2: thu nợ chỉ tiền mặt — máy chủ trả 400 THU_NO_CK_PHAI_QR cho chuyển khoản */}
              <div style={{ fontSize: '0.85rem', color: 'var(--phu)', marginTop: '0.5rem' }}>Thu nợ chuyển khoản phải qua QR — tạm thu tiền mặt</div>
            </div>

            {/* Footer */}
            <div style={{
              display: 'flex',
              gap: '0.75rem',
              padding: '1rem 1.5rem',
              borderTop: '1px solid var(--vien)',
              background: 'var(--kem)'
            }}>
              <button
                onClick={() => { setShowPayDebtModal(false); setShowDetailModal(true); }}
                disabled={submitting}
                style={{
                  flex: 1,
                  padding: '0.75rem',
                  background: 'var(--kem)',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontWeight: 'bold'
                }}
              >
                Hủy
              </button>
              <button
                onClick={handleConfirmPayDebt}
                disabled={submitting}
                style={{
                  flex: 2,
                  padding: '0.75rem',
                  background: 'var(--luc)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: submitting ? 'not-allowed' : 'pointer',
                  fontWeight: 'bold',
                  opacity: submitting ? 0.7 : 1
                }}
              >
                {submitting ? 'Đang xử lý...' : <><Check className="ic" size="1em" /> Xác nhận đã thanh toán</>}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal In hóa đơn */}
      {/* ═══════════════════════════════════════════════════════════════════════════ */}
      {/* Modal Xóa hẳn đơn hàng (Owner only) */}
      {/* ═══════════════════════════════════════════════════════════════════════════ */}
      {showDeleteModal && deleteOrder && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem' }}
          onClick={() => setShowDeleteModal(false)}>
          <div onClick={e => e.stopPropagation()} style={{ background: 'white', borderRadius: '12px', width: '100%', maxWidth: '450px', maxHeight: '90vh', overflow: 'auto' }}>
            <div style={{ padding: '1rem', borderBottom: '1px solid var(--vien)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0 }}><Trash2 className="ic" size="1em" /> Xử lý đơn hàng #{deleteOrder.code}</h3>
              <button onClick={() => setShowDeleteModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.5rem' }}>×</button>
            </div>
            
            <div style={{ padding: '1rem' }}>
              {/* HUY-1: hộp này chỉ còn XOÁ HẲN (owner, K5 không đổi). Huỷ đơn có lý do + hoàn tiền: chi tiết đơn → "Huỷ đơn" (HopHuyDon). */}
              <div style={{ marginBottom: '1rem', padding: '0.75rem', border: '2px solid var(--do)', borderRadius: '8px', background: 'var(--do-nhat)' }}>
                <div style={{ fontWeight: '600' }}><Trash2 className="ic" size="1em" /> Xóa hẳn (không khôi phục)</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--phu)' }}>Xóa vĩnh viễn khỏi hệ thống. Muốn huỷ đơn (giữ lịch sử, hoàn tiền cho khách):
                  mở chi tiết đơn → "Huỷ đơn".</div>
              </div>

              {/* Thông báo hoàn tiền/kho */}
              <div style={{ 
                background: 'var(--vang-nhat)', 
                padding: '0.75rem', 
                borderRadius: '8px',
                marginBottom: '1rem'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                  <AlertTriangle size={16} color="var(--vang-dam)" />
                  <strong style={{ color: 'var(--vang-dam)' }}>Sẽ thực hiện:</strong>
                </div>
                <ul style={{ margin: 0, paddingLeft: '1.5rem', fontSize: '0.9rem' }}>
                  {deleteOrder.balance_amount > 0 && (
                    <li>Hoàn <strong>{formatPrice(deleteOrder.balance_amount)}</strong> số dư cho {deleteOrder.customer_name}</li>
                  )}
                  <li>Trả lại kho (các món trong đơn)</li>
                </ul>
              </div>

              {/* Buttons */}
              <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                <button 
                  onClick={() => setShowDeleteModal(false)}
                  disabled={deleting}
                  style={{ padding: '0.75rem 1.5rem', background: 'var(--kem)', border: 'none', borderRadius: '8px', cursor: 'pointer' }}
                >
                  Đóng
                </button>
                <button 
                  style={{ padding: '0.75rem 1.5rem', background: 'var(--do)', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}
                  onClick={handleConfirmDelete}
                  disabled={deleting}
                >
                  {deleting ? 'Đang xử lý...' : <><Trash2 className="ic" size="1em" /> Xóa hẳn</>}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {huyDon && (
        <HopHuyDon don={{ id: huyDon.id, code: huyDon.code, ten_khach: huyDon.customer_name, co_tai_khoan: !!huyDon.customer_phone }}
          dong={() => setHuyDon(null)}
          xong={() => { setHuyDon(null); setShowDetailModal(false); setSelectedOrder(null); loadOrders(); }} />
      )}

      {showInvoiceModal && selectedOrder && (
        <InvoicePrint
          order={selectedOrder}
          settings={invoiceSettings}
          inLai
          onClose={() => setShowInvoiceModal(false)}
          onPrintComplete={() => {
            setShowInvoiceModal(false);
            loadOrders();
          }}
        />
      )}

      {/* Modal Xử lý sự cố */}
      {showDamageModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', 
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem' }}>
          <div style={{ background: 'white', borderRadius: '12px', width: '100%', maxWidth: '450px', maxHeight: '90vh', overflow: 'auto' }}>
            <div style={{ padding: '1rem', borderBottom: '1px solid var(--vien)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0 }}><AlertTriangle className="ic" size="1em" /> Xử lý sự cố - {damageForm.order_code}</h3>
              <button onClick={() => setShowDamageModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.5rem' }}>×</button>
            </div>
            <div style={{ padding: '1rem' }}>
              {/* Chọn SP */}
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Sản phẩm *</label>
                <select value={damageForm.product_code} onChange={(e) => {
                  const item = damageForm.items?.find(i => i.product_code === e.target.value);
                  setDamageForm({ ...damageForm, product_code: e.target.value, max_qty: item?.quantity || 1, 
                    quantity: 1, refund_amount: giaDaTra(item) });
                }} style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--vien)' }}>
                  {(damageForm.items || []).map(item => (
                    <option key={item.product_code} value={item.product_code}>{item.product_code} - {item.product_name} (SL: {item.quantity})</option>
                  ))}
                </select>
              </div>
              {/* Số lượng */}
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Số lượng * (tối đa {damageForm.max_qty})</label>
                <input type="number" min="1" max={damageForm.max_qty} value={damageForm.quantity}
                  onChange={(e) => {
                    const qty = Math.min(parseInt(e.target.value) || 1, damageForm.max_qty);
                    const item = damageForm.items?.find(i => i.product_code === damageForm.product_code);
                    setDamageForm({ ...damageForm, quantity: qty, refund_amount: giaDaTra(item) * qty });
                  }} style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--vien)' }} />
              </div>
              {/* Lý do */}
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Lý do *</label>
                <select value={damageForm.reason} onChange={(e) => setDamageForm({ ...damageForm, reason: e.target.value })}
                  style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--vien)' }}>
                  {Object.entries(DAMAGE_REASONS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </div>
              {/* Phương án */}
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Phương án xử lý *</label>
                <select value={damageForm.action} onChange={(e) => setDamageForm({ ...damageForm, action: e.target.value })}
                  style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--vien)' }}>
                  {Object.entries(DAMAGE_ACTIONS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </div>
              {/* Số tiền hoàn */}
              {damageForm.action === 'refund' && (
                <div style={{ marginBottom: '1rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Số tiền hoàn</label>
                  <input type="number" min="1" value={damageForm.refund_amount}
                    onChange={(e) => setDamageForm({ ...damageForm, refund_amount: parseInt(e.target.value) || 0 })}
                    style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--vien)' }} />
                </div>
              )}
              {/* Ghi chú */}
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Ghi chú</label>
                <textarea value={damageForm.reason_note} onChange={(e) => setDamageForm({ ...damageForm, reason_note: e.target.value })}
                  rows={2} placeholder="Mô tả thêm..." style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--vien)', resize: 'vertical' }} />
              </div>
              {/* Buttons */}
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button onClick={() => setShowDamageModal(false)} style={{ flex: 1, padding: '0.75rem', background: 'var(--kem)', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>Hủy</button>
                <button onClick={submitDamage} disabled={submittingDamage} style={{ flex: 1, padding: '0.75rem', background: 'var(--vang)', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>
                  {submittingDamage ? 'Đang xử lý...' : 'Xác nhận'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
