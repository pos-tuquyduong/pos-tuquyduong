/**
 * POS — tab Khách (KHACH-TQ-1, chủ quán duyệt bản vẽ 26.12: viec/KHACH-TQ-1/ban_duyet.html).
 * Trái: ô tìm + tổng quan + sáu ô + danh sách tải từng trang (Khach/DanhSach.jsx). Phải: màn một khách — ví · điểm · voucher, ghi chú, bốn nút
 * (Bán hàng · Nạp tiền sang màn Bán hàng với khách chọn sẵn; Tặng; Đổi quà), đơn gần đây, "Việc khác" gom phần còn lại.
 * Danh sách không có tiền ví với người không xem báo cáo: mở khách nào thì đọc riêng khách đó (customersV2Api.get).
 * Máy tính (≥ 1024px): hai cột. Hẹp: danh sách → chi tiết TOÀN MÀN có "← Khách hàng"; Back trình duyệt về danh sách (?khach=<SĐT>).
 * /customers?phone=<SĐT> (GOI-1) mở thẳng khách đó. KHACH-CK-1: không còn chiết khấu riêng từng khách.
 */

import { useState, useEffect, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { api, customersV2Api, registrationsApi, hangApi, ordersApi } from '../utils/api';
import { hienNgayGio } from '../utils/ngayVN';
import { dinhDangTien, dinhDangSo } from '../utils/hoaDon';   // LOI-NHO-1 C: số tiền "107.750đ" / số điểm "1.250" (không theo ngôn ngữ máy)
import { useAuth } from '../contexts/AuthContext';
import CapHang from '../components/CapHang';   // HANG-1: cấp hạng (chủ quán + PIN) + nhật ký hạng
import MaDangNhapApp from '../components/MaDangNhapApp';
import XoaMatKhauApp from '../components/XoaMatKhauApp';   // MATKHAU-1: xoá mật khẩu App (chủ quán / quản lý)
import HoSoKhach from '../components/HoSoKhach';   // HO-SO-2: email, giới tính, thông tin xuất hoá đơn (ẩn tới khi chủ quán bật)
import TheKhach from '../components/TheKhach';   // SO-DIA-CHI-1: sổ địa chỉ (chỉ phần địa chỉ)
import { XUNG_HO } from '../components/TheKhach';
import { sdtChe } from '../components/TheKhach';
import { chuanSdtQuay } from '../utils/maApp';   // QUAY-UI-1 C: cùng cách chuẩn hoá SĐT với quầy
import ViKhach from '../components/ViKhach';   // GIAO-DIEN-1 C: khu Ví (thay màn Số dư cũ)
import GiftCardKhach from '../components/GiftCardKhach';   // QUA-TANG-1 · M3: nhập mã gift card + quà đã mua
import { baoXong, baoLoi, baoLoiTu } from '../components/thongBaoKho.js';   // BAO-1a
import { Plus, X, Users, Search, MessageCircle, Pencil, ShoppingCart, Wallet, Gift, Star, ChevronDown, ChevronRight } from 'lucide-react';
import TieuDeMan from '../components/TieuDeMan';   // GIAO-DIEN-4
import DoiQua from '../components/DoiQua';   // DOI-DIEM-1: đổi quà ở quầy (khách nhập PIN) + quà chờ nhận
import TangKhach from '../components/TangKhach';   // TANG-TAY-1: tặng điểm / voucher tay (có lý do)
import FaceIdKhach from '../components/FaceIdKhach';   // FACEID-1: máy khách đang bật Face ID / vân tay + Gỡ (PIN chủ quán)
import KhoaKhach from '../components/KhoaKhach';   // KHOA-KH-1: khoá / đình chỉ / mở / xoá tài khoản khách (chỉ chủ quán + PIN)
import ThuLai from '../components/ThuLai';
import DanhSach from './Khach/DanhSach';
import SoanTin from './Khach/SoanTin';
import { ngayTruoc } from './Khach/tinh';
import './Khach/khach.css';

// Màn rộng (≥ 1024px) vẽ hai cột; hẹp thì danh sách → chi tiết toàn màn.
function useRong(truyVan) {
  const [rong, setRong] = useState(() => !!(typeof window !== 'undefined' && window.matchMedia && window.matchMedia(truyVan).matches));
  useEffect(() => {
    if (!window.matchMedia) return undefined;
    const m = window.matchMedia(truyVan);
    const doi = () => setRong(m.matches);
    m.addEventListener('change', doi); doi();
    return () => m.removeEventListener('change', doi);
  }, [truyVan]);
  return rong;
}

const ddmm = (iso) => (iso ? `${String(iso).slice(8, 10)}/${String(iso).slice(5, 7)}` : '');
const nhanDon = { cancelled: 'Đã huỷ', refunded: 'Đã hoàn' };
const HINH_NUT = { ban: ShoppingCart, nap: Wallet, tang: Gift, qua: Star };   // bốn nút của màn một khách
const SO_DON_DAU = 3;   // đơn hiện sẵn; bấm "Xem thêm đơn" ra đủ số đã tải

// XOA-TK-1 (B5a): khách đã tự xoá tài khoản trên App — chỉ chủ quán. Nhật ký không có SĐT / tên (đơn cũ hiện "Khách đã xoá #id").
function KhachDaXoa() {
  const [mo, setMo] = useState(false);
  const [ds, setDs] = useState(null);
  const bam = async () => {
    setMo(!mo);
    if (ds) return;
    try { setDs((await customersV2Api.daXoa()).data || []); } catch (e) { setMo(false); baoLoiTu('tải danh sách khách đã xoá', e); }
  };
  return (
    <div style={{ marginTop: '0.75rem' }}>
      <button type="button" className="btn btn-outline" onClick={bam}>🗑️ Khách đã tự xoá tài khoản</button>
      {mo && ds && (ds.length === 0 ? <div className="text-sm text-gray" style={{ marginTop: 6 }}>Chưa có khách nào tự xoá tài khoản.</div>
        : ds.map((x) => (
          <div key={x.khach_id} className="text-sm" style={{ padding: '0.4rem 0', borderBottom: '1px solid #f1f5f9' }}>
            <b>Khách đã xoá #{x.khach_id}</b> · {hienNgayGio(x.luc)} · số dư bỏ {Number(x.so_du_bo).toLocaleString('vi-VN')}đ · {dinhDangSo(x.diem_bo)} điểm · {x.so_voucher} voucher
            · {x.so_goi} gói · {x.so_the} thẻ
          </div>
        )))}
    </div>
  );
}

export default function Customers() {
  const { hasPermission, user } = useAuth();
  const [search, setSearch] = useState('');
  const [lanTai, setLanTai] = useState(0);   // tăng = danh sách + sáu ô đọc lại
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    phone: '', name: '', notes: '',
    parent_phone: '',
    relationship: '',
    requested_product: 'Nước ép',
    requested_cycles: 1
  });
  const [submitting, setSubmitting] = useState(false);
  const [khachTrung, setKhachTrung] = useState(null);   // QUAY-UI-1 C: khách đã có ngay khi gõ đủ SĐT (máy chủ vẫn chặn 409 khi lưu)

  // Modal chi tiết khách hàng (ghi chú POS)
  const rong = useRong('(min-width: 1024px)');
  const dieuHuong = useNavigate();
  const daDayUrl = useRef(false);   // đã đẩy ?khach= vào lịch sử → nút "← Khách hàng" lùi một bước thay vì thêm mục mới
  const [lanGoMay, setLanGoMay] = useState(0);   // FACEID-1: vừa gỡ máy ở nút Xoá mật khẩu → khối Face ID tải lại
  const cuon = useRef(0);   // hẹp: chỗ đang đứng ở danh sách trước khi mở khách
  const [panel, setPanel] = useState(null);   // null | 'ghi_chu' | 'voucher' | 'tang' | 'qua'
  const [viec, setViec] = useState(null);   // mục đang mở trong "Việc khác"
  const [hetDon, setHetDon] = useState(false);
  const [soan, setSoan] = useState(false);
  const [loiDoc, setLoiDoc] = useState(null);
  const [donGan, setDonGan] = useState({ dang: false, ds: [], loi: '' });
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  // CT-1a: ngày sinh nhập MỘT lần (trống → nhân viên nào cũng nhập); đã có → chỉ người có quyền sua_ngay_sinh sửa, bắt lý do
  const [ngaySinh, setNgaySinh] = useState({ gia: '', lyDo: '', sua: false, loi: '', dangLuu: false });

  // LOY-2: đổi quà tại quầy (dùng chung API mà app KH sẽ gọi)
  const [vouchers, setVouchers] = useState([]);

  // === TIER-1c / HANG-1: hạng thành viên hiện tại (hạng CAO NHẤT còn hạn). Mua thẻ qua màn Bán hàng; chủ quán cấp hạng "chỉ cấp" ở CapHang ===
  const [membershipStatus, setMembershipStatus] = useState(null);

  const loadMembershipStatus = async (phone) => {
    try {
      const result = await hangApi.trangThai(phone);
      if (result.success && dangTai.current === phone) setMembershipStatus(result.data);
    } catch (err) {
      console.error('Load membership status error:', err);
    }
  };
  const [detailForm, setDetailForm] = useState({
    discount_note: '',
  });

  // Đọc MỘT khách (ví, điểm, người thân…). Mở từ link chưa có số lần ghé → lấy thêm dòng của khách đó ở danh sách. Khách đã đổi thì câu trả bị bỏ.
  const docKhach = async (dong) => {
    const sdt = dong.phone;
    setLoiDoc(null);
    try {
      const [du, ghe] = await Promise.all([customersV2Api.get(sdt),
        dong.so_ghe === undefined ? api.get(`/khach/ds?q=${encodeURIComponent(sdt)}`).then((r) => r.khach.find((k) => k.phone === sdt), () => null) : dong]);
      if (dangTai.current === sdt) setSelectedCustomer({ ...du, so_ghe: ghe?.so_ghe, ghe_cuoi: ghe?.ghe_cuoi });
    } catch (e) {
      if (dangTai.current !== sdt) return;
      if (e.status !== 404) { setLoiDoc(e); baoLoiTu('mở khách', e); return; }
      setSelectedCustomer(null);
      setSearchParams({}, { replace: true });
      baoLoi(`Không tìm thấy khách ${sdt}`, 'Số này chưa có trong danh sách khách.');
    }
  };

  // Vừa sửa / tặng / đổi gì đó: đọc lại khách đang xem + danh sách
  const lamMoiKhach = () => {
    setLanTai((n) => n + 1);
    if (selectedCustomer) docKhach(selectedCustomer);
  };

  // QUAY-UI-1 C: gõ đủ SĐT → tự tra (cửa đọc khách sẵn có); đã có khách → báo + mờ nút Lưu. Câu trả về muộn của số cũ bị bỏ.
  useEffect(() => {
    const sdtChuan = chuanSdtQuay(formData.phone);
    setKhachTrung(null);
    if (!showModal || !sdtChuan) return undefined;
    let huy = false;
    customersV2Api.search(sdtChuan)
      .then((r) => { if (!huy) setKhachTrung((r.results || []).find((c) => c.phone === sdtChuan) || null); })
      .catch(() => {});   // tra hỏng: không chặn — máy chủ vẫn chặn khi lưu
    return () => { huy = true; };
  }, [formData.phone, showModal]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      await registrationsApi.create({
        phone: formData.phone,
        name: formData.name,
        notes: formData.notes,
        parent_phone: formData.parent_phone || null,
        relationship: formData.relationship || null,
        requested_product: formData.requested_product,
        requested_cycles: formData.requested_cycles
      });
      // LAM-TRON-1b: bỏ ô "mã trên bill" — ưu đãi khách mới qua mã bill đã tắt; khách tự nhập mã bill trong App (điểm + tiền thừa).
      baoXong(`Đã thêm khách ${formData.name || formData.phone}.`);
      setShowModal(false);
      setFormData({
        phone: '', name: '', notes: '',
        parent_phone: '',
        relationship: '',
        requested_product: 'Nước ép',
        requested_cycles: 1
      });
      setLanTai((n) => n + 1);
    } catch (err) {
      baoLoiTu('thêm khách', err);
    } finally {
      setSubmitting(false);
    }
  };

  // Chọn một khách: dọn trạng thái chi tiết, nạp hạng + đơn gần đây + voucher. Câu trả về muộn của khách cũ bị bỏ (dangTai).
  const dangTai = useRef(null);
  const chonKhach = (customer) => {
    dangTai.current = customer.phone;
    setSelectedCustomer(customer);
    docKhach(customer);
    setPanel(null);
    setViec(null);
    setHetDon(false);
    setSoan(false);
    setMembershipStatus(null);
    setVouchers([]);
    setDonGan({ dang: true, ds: [], loi: '' });
    setNgaySinh({ gia: '', lyDo: '', sua: false, loi: '', dangLuu: false });
    loadMembershipStatus(customer.phone);
    const sdt = customer.phone;
    ordersApi.list({ customer_phone: sdt, limit: 10 })
      .then((r) => { if (dangTai.current === sdt) setDonGan({ dang: false, ds: r.orders || [], loi: '' }); })
      .catch((e) => { if (dangTai.current === sdt) setDonGan({ dang: false, ds: [], loi: e.message || 'Không tải được đơn' }); });
    taiVoucher(sdt);
  };
  // Hẹp: mở chi tiết = đẩy ?khach=<SĐT> vào lịch sử để nút Back của trình duyệt về danh sách
  const moKhach = (customer) => {
    if (!rong) cuon.current = window.scrollY;
    chonKhach(customer);
    if (!rong) { daDayUrl.current = true; setSearchParams({ khach: customer.phone }); }
  };
  const dongChiTiet = () => {
    if (daDayUrl.current) { daDayUrl.current = false; dieuHuong(-1); return; }
    dangTai.current = null;
    setSelectedCustomer(null);
    if (searchParams.get('khach')) setSearchParams({}, { replace: true });
  };

  // GOI-1 (Q4): /customers?phone=<SĐT> (bấm tên khách ở Báo cáo → Gói SP) — mở đúng khách đó, MỘT lần: xoá tham số ngay.
  const [searchParams, setSearchParams] = useSearchParams();
  const sdtMo = searchParams.get('phone');
  const khachUrl = searchParams.get('khach');
  useEffect(() => {
    if (!sdtMo) return;
    setSearchParams(!rong ? { khach: sdtMo } : {}, { replace: true });
    chonKhach({ phone: sdtMo });
  }, [sdtMo]);
  // Back / Forward trình duyệt trên màn hẹp: ?khach= mất → về danh sách; ?khach= có mà chưa mở đúng khách đó → mở
  useEffect(() => {
    if (sdtMo) return;
    if (!khachUrl) { if (!rong && selectedCustomer) { dangTai.current = null; setSelectedCustomer(null); } return; }
    if (selectedCustomer?.phone !== khachUrl) chonKhach({ phone: khachUrl });
  }, [khachUrl]);
  // Hẹp: mở khách thì lên đầu màn, quay lại thì về đúng chỗ đang xem trong danh sách
  const dangMo = !rong && !!selectedCustomer;
  const daMo = useRef(false);
  useEffect(() => {
    if (dangMo) { daMo.current = true; window.scrollTo(0, 0); } else if (daMo.current) { daMo.current = false; requestAnimationFrame(() => window.scrollTo(0, cuon.current)); }
  }, [dangMo]);

  // Ví voucher của khách (ô Voucher). Chỉ để xem: lỗi tải thì hiện "chưa có". Câu trả về muộn của khách cũ bị bỏ (dangTai).
  const taiVoucher = (sdt) => api.get(`/loyalty/vouchers/${encodeURIComponent(sdt)}`)
    .then((v) => { if (dangTai.current === sdt) setVouchers(v.data || []); })
    .catch(() => {});
  // DOI-DIEM-1: đổi quà xong → điểm hiển thị + ví voucher theo số máy chủ trả
  const sauDoiQua = (diemCon) => {
    const sdt = selectedCustomer?.phone;
    if (!sdt) return;
    if (diemCon !== undefined) setSelectedCustomer((prev) => (prev?.phone === sdt ? { ...prev, points: diemCon } : prev));
    taiVoucher(sdt);
  };

  // Lưu thông tin (ghi chú khách + địa chỉ)
  const handleSaveDetail = async () => {
    if (!selectedCustomer) return;
    
    setSubmitting(true);
    
    try {
      // Cập nhật ghi chú khách (cửa /discount — KHACH-CK-1: chỉ còn ghi chú, máy chủ từ chối mức > 0)
      await customersV2Api.updateDiscount(selectedCustomer.phone, {
        discount_note: detailForm.discount_note
      });

      // SO-DIA-CHI-1: địa chỉ sửa ở thẻ khách (▾ Địa chỉ — sổ địa chỉ), không còn ô một dòng ở đây
      
      baoXong(`Đã cập nhật thông tin cho ${selectedCustomer.name || selectedCustomer.phone}`);
      setPanel(null);
      lamMoiKhach();
    } catch (err) {
      baoLoiTu('cập nhật thông tin khách', err);
    } finally {
      setSubmitting(false);
    }
  };

  const luuNgaySinh = async () => {
    const daCo = !!selectedCustomer.ngay_sinh;
    setNgaySinh((n) => ({ ...n, loi: '', dangLuu: true }));
    try {
      const r = await customersV2Api.datNgaySinh(selectedCustomer.phone, ngaySinh.gia, daCo ? ngaySinh.lyDo : undefined);
      setSelectedCustomer((c) => ({ ...c, ngay_sinh: r.ngay_sinh }));
      setNgaySinh({ gia: '', lyDo: '', sua: false, loi: '', dangLuu: false });
      baoXong(`Đã lưu ngày sinh của ${selectedCustomer.name || selectedCustomer.phone}`);
      lamMoiKhach();
    } catch (err) {
      setNgaySinh((n) => ({ ...n, loi: err.message || 'Không lưu được ngày sinh', dangLuu: false }));
    }
  };

  const relationships = [
    { value: '', label: '-- Chọn quan hệ --' },
    { value: 'con', label: 'Con' },
    { value: 'bố', label: 'Bố' },
    { value: 'mẹ', label: 'Mẹ' },
    { value: 'vợ', label: 'Vợ' },
    { value: 'chồng', label: 'Chồng' },
    { value: 'anh/chị/em', label: 'Anh/Chị/Em' },
    { value: 'bạn bè', label: 'Bạn bè' },
    { value: 'khác', label: 'Khác' }
  ];

  const formatMoney = dinhDangTien;

  const kh = selectedCustomer;
  const hang = membershipStatus || kh?.membership || null;
  const coHang = !!hang && !!hang.tier_name && hang.status !== 'none';
  const chuHang = !coHang ? '—' : hang.tier_name;
  const phuHang = !coHang ? '' : hang.status === 'expired' ? `hết hạn ${ddmm(hang.expires_at)}`.trim()
    : hang.vo_han ? 'Không thời hạn' : hang.expires_at ? `hết hạn ${ddmm(hang.expires_at)}` : `còn ${hang.days_remaining} ngày`;
  const hetHang = hang?.status === 'expired';
  const du = kh?.points != null;   // đã đọc xong khách này (dòng danh sách không có điểm, ngày sinh, người thân)
  const nhanO = { fontSize: 13, color: 'var(--phu)' };
  const nut4 = (ma, ten, bam, lop) => {
    const Hinh = HINH_NUT[ma];
    return <button type="button" className={lop} onClick={bam}><Hinh size={23} />{ten}</button>;
  };
  const nutPanel = (ma, ten) => nut4(ma, ten, () => setPanel(panel === ma ? null : ma), panel === ma ? 'on' : undefined);
  const sangBanHang = (nhom) => dieuHuong('/', { state: { khach: kh.phone, ...(nhom ? { nhom } : {}) } });   // BanHangMoi đọc state, chọn sẵn khách
  const mucViec = (ma, ten, phu, than) => (
    <>
      <button type="button" className="kq-viec" aria-expanded={viec === ma} onClick={() => setViec(viec === ma ? null : ma)}>
        <span>{ten} {phu && <small>· {phu}</small>}</span><ChevronRight size={18} />
      </button>
      {viec === ma && <div>{than()}</div>}
    </>
  );

  const thongTin = () => (
    <>
      {kh.id && <HoSoKhach key={'hs-' + kh.phone} sdt={kh.phone} coQuyenSua={hasPermission('sua_khach')} />}
      {/* CT-1a: ngày sinh — nhập MỘT lần; KHÔNG lưu số căn cước */}
      <div className="form-group">
        <label className="form-label">🎂 Ngày sinh (nhập một lần)</label>
        {selectedCustomer.ngay_sinh && !ngaySinh.sua ? (
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <b>{selectedCustomer.ngay_sinh.split('-').reverse().join('/')}</b>
            {hasPermission('sua_ngay_sinh')
              ? <button type="button" className="btn btn-outline" onClick={() => setNgaySinh((n) => ({ ...n, sua: true, gia: selectedCustomer.ngay_sinh }))}>Sửa</button>
              : <span style={{ fontSize: 12, color: '#6b7280' }}>Cần quyền "Sửa ngày sinh đã nhập"</span>}
          </div>
        ) : (
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <input type="date" className="input" style={{ flex: '0 1 170px' }} value={ngaySinh.gia} onChange={(e) => setNgaySinh((n) => ({ ...n, gia: e.target.value }))} />
            {selectedCustomer.ngay_sinh && (
              <input type="text" className="input" style={{ flex: '1 1 200px' }} maxLength={200} placeholder="Lý do sửa (bắt buộc)" value={ngaySinh.lyDo}
                onChange={(e) => setNgaySinh((n) => ({ ...n, lyDo: e.target.value }))} />
            )}
            <button type="button" className="btn btn-primary" onClick={luuNgaySinh}
              disabled={ngaySinh.dangLuu || !ngaySinh.gia || (!!selectedCustomer.ngay_sinh && !ngaySinh.lyDo.trim())}>
              {ngaySinh.dangLuu ? 'Đang lưu…' : 'Lưu ngày sinh'}
            </button>
            {ngaySinh.sua && <button type="button" className="btn btn-outline" onClick={() => setNgaySinh((n) => ({ ...n, sua: false, loi: '' }))}>Bỏ</button>}
          </div>
        )}
        {ngaySinh.loi && <div style={{ color: '#b91c1c', fontSize: 13, marginTop: 4 }}>{ngaySinh.loi}</div>}
        {!selectedCustomer.ngay_sinh && <div style={{ fontSize: 12, color: '#6b7280', marginTop: 4 }}>Khách chưa có ngày sinh. Nhập theo căn cước khách đưa xem — POS không lưu số căn cước.</div>}
      </div>
      {kh.relationship && kh.parent_name && (
        <div style={{ marginTop: '8px', padding: '8px', background: '#f3e8ff', borderRadius: '6px', fontSize: '0.85rem' }}>
          {kh.relationship} của <strong>{kh.parent_name}</strong>
        </div>
      )}
    </>
  );

  const chiTiet = () => (
    <div className="card kq-the">
      {!rong && <button type="button" className="btn btn-outline kq-ve" onClick={dongChiTiet}>← Khách hàng</button>}
      <div className="kq-dauk">
        <div>
          <h2>{XUNG_HO[kh.xung_ho] && `${XUNG_HO[kh.xung_ho]} `}{kh.name || (du ? 'Chưa có tên' : 'Đang mở…')}{coHang && <i className="kq-hang">{chuHang}{hetHang && ' (hết hạn)'}</i>}{kh.khoa && <i className="kq-khoa">🔒 đang khoá</i>}</h2>
          <div className="phu">{sdtChe(kh.phone)}{kh.so_ghe > 0 ? ` · ghé ${kh.so_ghe} lần, gần nhất ${ngayTruoc(kh.ghe_cuoi)}` : kh.so_ghe === 0 && ' · chưa ghé lần nào'}</div>
        </div>
        {kh.id && hasPermission('gui_thong_bao_khach') && <button type="button" className="btn btn-outline" onClick={() => setSoan(true)}><MessageCircle size={18} /> Nhắn tin</button>}
      </div>
      {loiDoc && <ThuLai loi={loiDoc} onThuLai={() => docKhach(kh)} />}

      <div className="kq-b3">
        <div><div style={nhanO}>Ví</div><b>{du ? formatMoney(kh.balance) : '…'}</b></div>
        <div><div style={nhanO}>Điểm</div>{du ? <b>{dinhDangSo(kh.points)}</b> : <b>…</b>}</div>
        <button type="button" className={panel === 'voucher' ? 'on' : undefined} onClick={() => setPanel(panel === 'voucher' ? null : 'voucher')}><div style={nhanO}>Voucher</div><b>{vouchers.length}</b></button>
      </div>
      {panel === 'voucher' && (
        <div className="kq-pan" style={{ marginTop: 10 }}>
          {vouchers.length === 0 ? <div className="text-gray">Chưa có voucher nào chưa dùng.</div>
            : vouchers.map((v) => <div key={v.id}><b>{v.code}</b> · {v.reward_name || '—'} · hạn {v.expires_at || '—'}</div>)}
        </div>
      )}

      <button type="button" className="kq-gchu" disabled={!du} onClick={() => { setDetailForm({ discount_note: kh.discount_note || '' }); setPanel(panel === 'ghi_chu' ? null : 'ghi_chu'); }}>
        <span>{kh.discount_note || 'Thêm ghi chú (in trên hoá đơn)'}</span><Pencil size={18} />
      </button>
      {panel === 'ghi_chu' && (
        <div className="kq-pan">
          <input type="text" className="input" aria-label="Ghi chú khách" value={detailForm.discount_note} onChange={(e) => setDetailForm({ discount_note: e.target.value })} placeholder="Ví dụ: ít ngọt, không đá" />
          {hasPermission('sua_khach') && <button type="button" className="btn btn-primary" onClick={handleSaveDetail} disabled={submitting}>{submitting ? 'Đang lưu...' : 'Lưu ghi chú'}</button>}
        </div>
      )}
      {kh.notes && <div className="text-gray" style={{ marginBottom: 10 }}>Ghi chú: {kh.notes}</div>}

      <div className="kq-v4">
        {nut4('ban', 'Bán hàng', () => sangBanHang(), 'chinh')}
        {nut4('nap', 'Nạp tiền', () => sangBanHang('nap'))}
        {kh.id && kh.phone && nutPanel('tang', 'Tặng')}
        {nutPanel('qua', 'Đổi quà')}
      </div>
      {panel === 'tang' && kh.id && kh.phone && <TangKhach key={'tang-' + kh.phone} khach={kh} onDoi={lamMoiKhach} />}
      <DoiQua key={'qua-' + kh.phone} sdt={kh.phone} onDoi={sauDoiQua} moNgoai={panel === 'qua'} />   {/* DOI-DIEM-1 B4: quà chờ nhận hiện ngay ở hồ sơ */}

      <div className="kq-muc">Đơn gần đây</div>
      {donGan.dang ? <div className="loading">Đang tải...</div>
        : donGan.loi ? <div className="alert alert-danger">Chưa tải được đơn: {donGan.loi}</div>
        : donGan.ds.length === 0 ? <div className="text-gray">Chưa có đơn nào.</div>
        : donGan.ds.slice(0, hetDon ? undefined : SO_DON_DAU).map((d) => (
          <div key={d.id} className="kq-dg">
            <span>{d.mon_tom || d.code}<small>{hienNgayGio(d.created_at, { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}{d.mon_tom ? ` · ${d.code}` : ''}{nhanDon[d.status] ? ` · ${nhanDon[d.status]}` : ''}</small></span>
            <b>{formatMoney(d.total)}</b>
          </div>
        ))}
      {!hetDon && donGan.ds.length > SO_DON_DAU && <button type="button" className="btn btn-outline" style={{ width: '100%' }} onClick={() => setHetDon(true)}>Xem thêm đơn</button>}

      {du && (
        <details key={'viec-' + kh.phone}>
          <summary>Việc khác <ChevronDown size={18} /></summary>
          {mucViec('dia_chi', 'Địa chỉ giao hàng', '', () => <TheKhach key={'the-' + kh.phone} khach={kh} chiDiaChi />)}
          {mucViec('thong_tin', 'Thông tin khách', 'ngày sinh, email', thongTin)}
          {mucViec('vi', 'Lịch sử ví', 'điều chỉnh ví', () => <ViKhach khach={kh} onDoi={lamMoiKhach} />)}
          {mucViec('gift', 'Gift card', '', () => <GiftCardKhach key={'gift-' + kh.phone} phone={kh.phone} onDaNhap={lamMoiKhach} />)}
          {mucViec('app', 'Đăng nhập App', 'cấp mã, xoá mật khẩu, Face ID', () => (
            <>
              <MaDangNhapApp key={selectedCustomer.phone} sdt={selectedCustomer.phone} />
              {hasPermission('xoa_pin_khach') && <XoaMatKhauApp key={'mk-' + selectedCustomer.phone} sdt={selectedCustomer.phone} id={kh.id} khiGo={() => setLanGoMay((n) => n + 1)} />}
              {kh.id && <FaceIdKhach key={`fd-${kh.id}-${lanGoMay}`} id={kh.id} />}
            </>
          ))}
          {mucViec('hang', 'Hạng thành viên', coHang ? `${chuHang}, ${phuHang}` : 'cấp, thu hồi', () => (
            <CapHang sdt={kh.phone} coQuyen={hasPermission('cap_hang')} onDoi={() => { loadMembershipStatus(kh.phone); setLanTai((n) => n + 1); }} />
          ))}
          {user?.role === 'owner' && kh.id && mucViec('khoa', 'Khoá tài khoản', 'chỉ chủ quán', () => (
            <KhoaKhach key={'khoa-' + kh.id} id={kh.id} onDoi={(daXoa) => { if (daXoa) { setLanTai((n) => n + 1); dongChiTiet(); } else lamMoiKhach(); }} />
          ))}
        </details>
      )}
    </div>
  );

  return (
    <>
      <header className="page-header">
        <TieuDeMan icon={Users} ten="Khách hàng" />
      </header>

      <div className="page-content">
        <div className="kq">
          <div hidden={dangMo}>   {/* hẹp: đang mở khách thì ẩn, không gỡ — quay lại còn nguyên ô đang chọn và chỗ đang xem */}
            <div className="kq-tim">
              <label><Search size={18} />
                <input type="text" className="input" placeholder="Tên hoặc SĐT" aria-label="Tìm khách" autoComplete="off" value={search} onChange={(e) => setSearch(e.target.value)} />
              </label>
              <button className="btn btn-primary" onClick={() => setShowModal(true)}><Plus size={18} /> Thêm khách</button>
            </div>
            <DanhSach tim={search} chon={kh?.phone} onMo={moKhach} onThem={(phone) => { setFormData((f) => ({ ...f, phone })); setShowModal(true); }} lanTai={lanTai} />
            {hasPermission('qt_xoa_tk_khach') && <KhachDaXoa />}   {/* QUYEN-THEM-1: cùng mã với máy chủ GET /v2/customers/da-xoa */}
          </div>
          {kh ? chiTiet() : rong && <div className="card text-gray" style={{ padding: '2rem', textAlign: 'center' }}>Chọn một khách ở bên trái</div>}
        </div>
      </div>
      {soan && kh?.id && <SoanTin key={kh.id} ma="mot" guiCho={`khach_${kh.id}`} khach={kh} dong={() => setSoan(false)} />}

      {/* Add Customer Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">Thêm khách hàng mới</div>
              <button className="btn btn-outline" onClick={() => setShowModal(false)}>
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">SĐT *</label>
                  <input
                    type="text"
                    className="input"
                    value={formData.phone}
                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                    placeholder="0901234567"
                    required
                  />
                  {khachTrung && <div className="alert alert-danger" style={{ marginTop: 6 }}>Khách đã có: {khachTrung.name} — tìm khách ở màn Bán hàng</div>}
                </div>

                <div className="form-group">
                  <label className="form-label">Tên KH *</label>
                  <input
                    type="text"
                    className="input"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    placeholder="Nguyễn Thị A"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Ghi chú</label>
                  <input
                    type="text"
                    className="input"
                    value={formData.notes}
                    onChange={(e) => setFormData({...formData, notes: e.target.value})}
                    placeholder="Ghi chú thêm..."
                  />
                </div>

                <div className="grid grid-2 gap-1">
                  <div className="form-group">
                    <label className="form-label">Sản phẩm</label>
                    <select
                      className="select"
                      value={formData.requested_product}
                      onChange={(e) => setFormData({...formData, requested_product: e.target.value})}
                    >
                      <option value="Nước ép">Nước ép</option>
                      <option value="Trà">Trà</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Số chu kỳ</label>
                    <input
                      type="number"
                      className="input"
                      value={formData.requested_cycles}
                      onChange={(e) => setFormData({...formData, requested_cycles: parseInt(e.target.value) || 1})}
                      min="1"
                    />
                  </div>
                </div>

                {/* Khách phụ (mua hộ) */}
                <div style={{ 
                  marginTop: '1rem', 
                  padding: '1rem', 
                  background: '#f8fafc', 
                  borderRadius: '8px' 
                }}>
                  <div className="form-label" style={{ marginBottom: '0.75rem' }}>
                    👥 Là người nhận của khách khác (tùy chọn)
                  </div>
                  <div className="form-group">
                    <label className="form-label">SĐT khách chính</label>
                    <input
                      type="text"
                      className="input"
                      value={formData.parent_phone}
                      onChange={(e) => setFormData({...formData, parent_phone: e.target.value})}
                      placeholder="SĐT người thanh toán"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Quan hệ</label>
                    <select
                      className="select"
                      value={formData.relationship}
                      onChange={(e) => setFormData({...formData, relationship: e.target.value})}
                    >
                      {relationships.map(r => (
                        <option key={r.value} value={r.value}>{r.label}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>
                  Hủy
                </button>
                <button type="submit" className="btn btn-primary" disabled={submitting || !!khachTrung}>
                  {submitting ? 'Đang lưu...' : 'Lưu khách hàng'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
