/**
 * DiscountCodes.jsx - Quản lý mã chiết khấu
 * Phase B: CRUD mã chiết khấu
 */

import { useState, useEffect } from 'react';
import { discountCodesApi } from '../utils/api';
import { dinhDangTien } from '../utils/hoaDon';   // LOI-NHO-1 C: số tiền một kiểu "107.750đ" (không theo ngôn ngữ máy)
import { ngayVN, hienNgay } from '../utils/ngayVN';
import { baoXong, baoLoi, baoLoiTu } from '../components/thongBaoKho.js';   // BAO-1a
import { 
  Plus, Edit2, Trash2, Search, X, Check, 
  Percent, DollarSign, Calendar, Tag, Copy, CheckCircle, Ticket
} from 'lucide-react';
import TieuDeMan from '../components/TieuDeMan';   // GIAO-DIEN-4
import NutLui from '../components/NutLui';   // GIAO-DIEN-5

// GIO-VN-1: hạn mã so theo NGÀY giờ VN trên cột thật valid_from / valid_to (GET /discount-codes trả SELECT * pos_discount_codes) — cùng cách
// máy chủ (discount-codes.js: getToday() so valid_from / valid_to), không theo đồng hồ điện thoại.
const hetHan = (c) => !!c.valid_to && String(c.valid_to).slice(0, 10) < ngayVN();
const chuaBatDau = (c) => !!c.valid_from && String(c.valid_from).slice(0, 10) > ngayVN();

export default function DiscountCodes() {
  const [codes, setCodes] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Filter
  const [filter, setFilter] = useState('all'); // all, active, expired, used
  const [search, setSearch] = useState('');
  
  // Modal
  const [showModal, setShowModal] = useState(false);
  const [editingCode, setEditingCode] = useState(null);
  const [formData, setFormData] = useState({
    code: '',
    description: '',
    discount_type: 'percent',
    discount_value: 0,
    min_order_amount: 0,
    max_discount_amount: null,
    usage_limit: null,
    start_date: '',
    end_date: '',
    is_active: true,
    hien_app: false
  });
  const [submitting, setSubmitting] = useState(false);
  const [dangXuLy, setDangXuLy] = useState(false);   // BAO-1a D: đang bật / tắt / xóa một mã → khóa các nút, không bấm hai lần

  // Copy feedback
  const [copiedCode, setCopiedCode] = useState(null);

  useEffect(() => {
    loadCodes();
  }, []);

  const loadCodes = async () => {
    setLoading(true);
    try {
      const result = await discountCodesApi.list();
      // BUG-FIX (09.08.2026): server GET /discount-codes trả thẳng mảng (không bọc {data:...}),
      // nhưng chỗ này lại đọc result.data — luôn ra undefined → danh sách hiện trống dù DB có
      // dữ liệu thật. Đây là lỗi có sẵn từ trước, không liên quan gì tới claim/Bước 5.
      setCodes(Array.isArray(result) ? result : (result?.data || []));
    } catch (err) {
      console.error('Lỗi tải danh sách mã chiết khấu:', err?.message || err);
      baoLoiTu('tải danh sách mã chiết khấu', err);
    } finally {
      setLoading(false);
    }
  };

  // Filter codes
  const filteredCodes = codes.filter(code => {
    // Search
    if (search) {
      const s = search.toLowerCase();
      if (!code.code.toLowerCase().includes(s) && 
          !(code.description || '').toLowerCase().includes(s)) {
        return false;
      }
    }
    
    // Status filter
    const isExpired = hetHan(code);
    const isNotStarted = chuaBatDau(code);
    const isUsedUp = code.usage_limit && code.used_count >= code.usage_limit;
    
    if (filter === 'active') {
      return code.is_active && !isExpired && !isNotStarted && !isUsedUp;
    }
    if (filter === 'expired') {
      return isExpired || isUsedUp;
    }
    if (filter === 'inactive') {
      return !code.is_active;
    }
    
    return true;
  });

  // Generate random code
  const generateCode = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = 'TQD';
    for (let i = 0; i < 5; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setFormData({ ...formData, code: result });
  };

  // Copy code
  const copyCode = (code) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  // Open modal for create/edit
  const openModal = (code = null) => {
    if (code) {
      setEditingCode(code);
      setFormData({
        code: code.code,
        description: code.notes || '', // BUG-FIX (08.08.2026): DB dùng cột `notes`, không phải `description` — map đúng khi tải để sửa
        discount_type: code.discount_type,
        discount_value: code.discount_value,
        min_order_amount: code.min_order || 0, // BUG-FIX: DB dùng `min_order`
        max_discount_amount: code.max_discount || null, // BUG-FIX: DB dùng `max_discount`
        usage_limit: code.usage_limit || null,
        start_date: code.valid_from ? code.valid_from.slice(0, 10) : '', // BUG-FIX: DB dùng `valid_from`
        end_date: code.valid_to ? code.valid_to.slice(0, 10) : '', // BUG-FIX: DB dùng `valid_to`
        is_active: code.is_active,
        hien_app: !!code.hien_app   // THONG-BAO-KM-2: mã săn sale hiện trên App
      });
    } else {
      setEditingCode(null);
      setFormData({
        code: '',
        description: '',
        discount_type: 'percent',
        discount_value: 0,
        min_order_amount: 0,
        max_discount_amount: null,
        usage_limit: null,
        start_date: '',
        end_date: '',
        is_active: true,
        hien_app: false
      });
    }
    setShowModal(true);
  };

  // Submit form
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.code.trim()) {
      baoLoi('Chưa lưu được mã', 'Vui lòng nhập mã chiết khấu.');
      return;
    }
    if (formData.discount_value <= 0) {
      baoLoi('Chưa lưu được mã', 'Giá trị chiết khấu phải lớn hơn 0.');
      return;
    }
    if (formData.discount_type === 'percent' && formData.discount_value > 100) {
      baoLoi('Chưa lưu được mã', 'Chiết khấu % không được lớn hơn 100.');
      return;
    }

    setSubmitting(true);

    try {
      // BUG-FIX (08.08.2026): trước đây gửi thẳng `...formData` — tên trường client
      // (description/min_order_amount/max_discount_amount/start_date/end_date) không khớp
      // tên cột server mong đợi (notes/min_order/max_discount/valid_from/valid_to), nên
      // 4 trường này ÂM THẦM KHÔNG ĐƯỢC LƯU bấy lâu nay. Map đúng tên ở đây, KHÔNG đổi tên
      // state/JSX phía trên để giảm rủi ro gõ nhầm chỗ khác trong file.
      const data = {
        code: formData.code.toUpperCase().trim(),
        notes: formData.description,
        discount_type: formData.discount_type,
        discount_value: formData.discount_value,
        min_order: formData.min_order_amount || 0,
        max_discount: formData.max_discount_amount || null,
        usage_limit: formData.usage_limit || null,
        valid_from: formData.start_date || null,
        valid_to: formData.end_date || null,
        is_active: formData.is_active,
        hien_app: formData.hien_app   // THONG-BAO-KM-2: máy chủ chặn mã riêng của khách / mã có dấu cách, chữ có dấu
      };

      if (editingCode) {
        await discountCodesApi.update(editingCode.id, data);
        baoXong(`Đã cập nhật mã ${data.code}`);
      } else {
        await discountCodesApi.create(data);
        baoXong(`Đã tạo mã ${data.code}`);
      }

      setShowModal(false);
      loadCodes();
    } catch (err) {
      baoLoiTu('lưu mã chiết khấu', err);
    } finally {
      setSubmitting(false);
    }
  };

  // Toggle active
  const toggleActive = async (code) => {
    if (dangXuLy) return;
    setDangXuLy(true);
    try {
      await discountCodesApi.update(code.id, { is_active: !code.is_active });
      baoXong(`Đã ${code.is_active ? 'tắt' : 'bật'} mã ${code.code}`);
      loadCodes();
    } catch (err) {
      baoLoiTu(code.is_active ? 'tắt mã' : 'bật mã', err);
    } finally {
      setDangXuLy(false);
    }
  };

  // Delete code
  const deleteCode = async (code) => {
    if (!confirm(`Xóa mã "${code.code}"?`)) return;
    if (dangXuLy) return;
    setDangXuLy(true);
    try {
      await discountCodesApi.delete(code.id);
      baoXong(`Đã xóa mã ${code.code}`);
      loadCodes();
    } catch (err) {
      baoLoiTu('xóa mã', err);
    } finally {
      setDangXuLy(false);
    }
  };

  const formatPrice = dinhDangTien;
  
  const formatDate = (dateStr) => {
    if (!dateStr) return '-';
    return hienNgay(dateStr);
  };

  // Get status badge
  const getStatusBadge = (code) => {
    if (!code.is_active) {
      return <span className="badge badge-secondary">Tắt</span>;
    }
    if (hetHan(code)) {
      return <span className="badge badge-danger">Hết hạn</span>;
    }
    if (chuaBatDau(code)) {
      return <span className="badge badge-warning">Chưa bắt đầu</span>;
    }
    if (code.usage_limit && code.used_count >= code.usage_limit) {
      return <span className="badge badge-danger">Đã dùng hết</span>;
    }
    return <span className="badge badge-success">Hoạt động</span>;
  };

  if (loading) {
    return <div className="loading">Đang tải...</div>;
  }

  return (
    <>
      <header className="page-header">
        <div className="tieu-de-hang"><NutLui den="/quan-ly" ten="Cài đặt" /><TieuDeMan icon={Ticket} ten="Mã giảm giá" /></div>
        <button className="btn btn-primary" onClick={() => openModal()}>
          <Plus size={18} /> Tạo mã
        </button>
      </header>

      <div className="page-content">
        {/* Stats */}
        <div className="grid grid-4 mb-2">
          <div className="stat-card" onClick={() => setFilter('all')} style={{ cursor: 'pointer', opacity: filter === 'all' ? 1 : 0.7 }}>
            <div className="stat-label">Tổng số mã</div>
            <div className="stat-value">{codes.length}</div>
          </div>
          <div className="stat-card" onClick={() => setFilter('active')} style={{ cursor: 'pointer', opacity: filter === 'active' ? 1 : 0.7 }}>
            <div className="stat-label">Đang hoạt động</div>
            <div className="stat-value text-success">
              {codes.filter(c => {
                const isUsedUp = c.usage_limit && c.used_count >= c.usage_limit;
                return c.is_active && !hetHan(c) && !isUsedUp;
              }).length}
            </div>
          </div>
          <div className="stat-card" onClick={() => setFilter('expired')} style={{ cursor: 'pointer', opacity: filter === 'expired' ? 1 : 0.7 }}>
            <div className="stat-label">Hết hạn/Dùng hết</div>
            <div className="stat-value text-danger">
              {codes.filter(c => {
                const isUsedUp = c.usage_limit && c.used_count >= c.usage_limit;
                return hetHan(c) || isUsedUp;
              }).length}
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Tổng lượt dùng</div>
            <div className="stat-value text-primary">
              {codes.reduce((sum, c) => sum + (c.used_count || 0), 0)}
            </div>
          </div>
        </div>

        {/* Search */}
        <div className="card mb-1">
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
            <div style={{ position: 'relative', flex: 1, minWidth: '200px' }}>
              <Search size={18} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--phu)' }} />
              <input
                type="text"
                className="input"
                placeholder="Tìm mã..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{ paddingLeft: '2.5rem' }}
              />
            </div>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              {['all', 'active', 'expired', 'inactive'].map(f => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`btn btn-sm ${filter === f ? 'btn-primary' : 'btn-outline'}`}
                >
                  {f === 'all' ? 'Tất cả' : f === 'active' ? 'Hoạt động' : f === 'expired' ? 'Hết hạn' : 'Đã tắt'}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="card">
          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>Mã</th>
                  <th>Mô tả</th>
                  <th>Giảm giá</th>
                  <th>Điều kiện</th>
                  <th>Thời hạn</th>
                  <th>Đã dùng</th>
                  <th>Trạng thái</th>
                  <th style={{ width: '120px' }}>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {filteredCodes.length === 0 ? (
                  <tr>
                    <td colSpan="8" style={{ textAlign: 'center', padding: '2rem', color: 'var(--phu)' }}>
                      Không có mã chiết khấu nào
                    </td>
                  </tr>
                ) : (
                  filteredCodes.map(code => (
                    <tr key={code.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <code style={{ 
                            background: 'var(--kem)', 
                            padding: '0.25rem 0.5rem', 
                            borderRadius: '4px',
                            fontWeight: 'bold',
                            color: 'var(--lam)'
                          }}>
                            {code.code}
                          </code>
                          {!!code.hien_app && <span className="badge badge-info" title="Hiện trên App (mã săn sale)">App</span>}
                          <button 
                            onClick={() => copyCode(code.code)}
                            style={{ 
                              background: 'none', 
                              border: 'none', 
                              cursor: 'pointer',
                              padding: '0.25rem',
                              color: copiedCode === code.code ? 'var(--luc)' : 'var(--phu)'
                            }}
                            title="Copy mã"
                          >
                            {copiedCode === code.code ? <CheckCircle size={14} /> : <Copy size={14} />}
                          </button>
                        </div>
                      </td>
                      <td style={{ maxWidth: '150px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {code.description || '-'}
                      </td>
                      <td>
                        <span style={{ 
                          display: 'inline-flex', 
                          alignItems: 'center', 
                          gap: '0.25rem',
                          fontWeight: 'bold',
                          color: 'var(--do)'
                        }}>
                          {code.discount_type === 'percent' ? (
                            <><Percent size={14} /> {code.discount_value}%</>
                          ) : (
                            <>{formatPrice(code.discount_value)}</>
                          )}
                        </span>
                        {code.max_discount_amount && (
                          <div style={{ fontSize: '0.75rem', color: 'var(--phu)' }}>
                            Tối đa: {formatPrice(code.max_discount_amount)}
                          </div>
                        )}
                      </td>
                      <td>
                        {code.min_order_amount > 0 ? (
                          <span style={{ fontSize: '0.85rem' }}>
                            Đơn từ {formatPrice(code.min_order_amount)}
                          </span>
                        ) : (
                          <span style={{ color: 'var(--phu)' }}>Không</span>
                        )}
                      </td>
                      <td style={{ fontSize: '0.85rem' }}>
                        {code.valid_from || code.valid_to ? (
                          <>
                            {formatDate(code.valid_from)} - {formatDate(code.valid_to)}
                          </>
                        ) : (
                          <span style={{ color: 'var(--phu)' }}>Không giới hạn</span>
                        )}
                      </td>
                      <td>
                        <span style={{ fontWeight: 'bold' }}>{code.used_count || 0}</span>
                        {code.usage_limit && (
                          <span style={{ color: 'var(--phu)' }}>/{code.usage_limit}</span>
                        )}
                      </td>
                      <td>{getStatusBadge(code)}</td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <button
                            onClick={() => toggleActive(code)}
                            disabled={dangXuLy}
                            className={`btn btn-sm ${code.is_active ? 'btn-warning' : 'btn-success'}`}
                            title={code.is_active ? 'Tắt' : 'Bật'}
                          >
                            {code.is_active ? <X size={14} /> : <Check size={14} />}
                          </button>
                          <button
                            onClick={() => openModal(code)}
                            className="btn btn-sm btn-outline"
                            title="Sửa"
                          >
                            <Edit2 size={14} />
                          </button>
                          <button
                            onClick={() => deleteCode(code)}
                            disabled={dangXuLy}
                            className="btn btn-sm btn-danger"
                            title="Xóa"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Modal Create/Edit */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: '500px' }}>
            <div className="modal-header">
              <h3>{editingCode ? 'Sửa mã chiết khấu' : 'Tạo mã chiết khấu mới'}</h3>
              <button onClick={() => setShowModal(false)} className="btn-close">
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                {/* Code */}
                <div className="form-group">
                  <label>Mã chiết khấu *</label>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <input
                      type="text"
                      className="input"
                      value={formData.code}
                      onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                      placeholder="VD: SALE50"
                      style={{ flex: 1 }}
                      disabled={!!editingCode}
                    />
                    {!editingCode && (
                      <button type="button" onClick={generateCode} className="btn btn-outline">
                        Tạo ngẫu nhiên
                      </button>
                    )}
                  </div>
                </div>

                {/* Description */}
                <div className="form-group">
                  <label>Mô tả</label>
                  <input
                    type="text"
                    className="input"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="VD: Giảm 10% cho khách mới"
                  />
                </div>

                {/* Discount Type & Value */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="form-group">
                    <label>Loại chiết khấu *</label>
                    <select
                      className="input"
                      value={formData.discount_type}
                      onChange={(e) => setFormData({ ...formData, discount_type: e.target.value })}
                    >
                      <option value="percent">Phần trăm (%)</option>
                      <option value="fixed">Số tiền cố định (đ)</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Giá trị *</label>
                    <input
                      type="number"
                      className="input"
                      value={formData.discount_value}
                      onChange={(e) => setFormData({ ...formData, discount_value: parseInt(e.target.value) || 0 })}
                      placeholder={formData.discount_type === 'percent' ? 'VD: 10' : 'VD: 50000'}
                    />
                  </div>
                </div>

                {/* Min order & Max discount */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="form-group">
                    <label>Đơn tối thiểu</label>
                    <input
                      type="number"
                      className="input"
                      value={formData.min_order_amount || ''}
                      onChange={(e) => setFormData({ ...formData, min_order_amount: parseInt(e.target.value) || 0 })}
                      placeholder="0 = không giới hạn"
                    />
                  </div>
                  {formData.discount_type === 'percent' && (
                    <div className="form-group">
                      <label>Giảm tối đa (đ)</label>
                      <input
                        type="number"
                        className="input"
                        value={formData.max_discount_amount || ''}
                        onChange={(e) => setFormData({ ...formData, max_discount_amount: parseInt(e.target.value) || null })}
                        placeholder="Không giới hạn"
                      />
                    </div>
                  )}
                </div>

                {/* Usage limit */}
                <div className="form-group">
                  <label>Giới hạn lượt dùng</label>
                  <input
                    type="number"
                    className="input"
                    value={formData.usage_limit || ''}
                    onChange={(e) => setFormData({ ...formData, usage_limit: parseInt(e.target.value) || null })}
                    placeholder="Không giới hạn"
                  />
                  {editingCode && editingCode.used_count > 0 && (
                    <small style={{ color: 'var(--phu)' }}>Đã dùng: {editingCode.used_count} lượt</small>
                  )}
                </div>

                {/* Date range */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="form-group">
                    <label>Ngày bắt đầu</label>
                    <input
                      type="date"
                      className="input"
                      value={formData.start_date}
                      onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Ngày kết thúc</label>
                    <input
                      type="date"
                      className="input"
                      value={formData.end_date}
                      onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                    />
                  </div>
                </div>

                {/* Active */}
                <div className="form-group">
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={formData.is_active}
                      onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                    />
                    Kích hoạt ngay
                  </label>
                </div>

                {/* THONG-BAO-KM-2: mã săn sale */}
                <div className="form-group">
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={formData.hien_app}
                      onChange={(e) => setFormData({ ...formData, hien_app: e.target.checked })}
                    />
                    Hiện trên App (mã săn sale)
                  </label>
                  <div style={{ fontSize: '0.8rem', color: 'var(--phu)' }}>
                    Khách thấy mã ở mục Ưu đãi của App khi mã còn bật, còn hạn, còn lượt. Mã chỉ gồm chữ không dấu, số, "_" và "-".
                  </div>
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" onClick={() => setShowModal(false)} className="btn btn-outline">
                  Hủy
                </button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Đang xử lý...' : editingCode ? 'Cập nhật' : 'Tạo mã'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
