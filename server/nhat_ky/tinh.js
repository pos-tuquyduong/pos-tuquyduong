/**
 * NHAT-KY-1 — phép tính THUẦN của màn Nhật ký hoạt động (không đọc / ghi CSDL): nhóm lọc, chữ một dòng theo từng sổ nguồn, che bí mật (lớp hai),
 * con trỏ tải dần, ảnh chụp khách → tên ô đã đổi. Bài thử cong_cu/thu_NHATKY1.js gọi qua cửa thật.
 */
const { LOAI: LOAI_VIEC } = require('../viec/tinh');
const { TEN_CACH } = require('../hoan/tinh');
const { QUYEN_THEM } = require('../utils/quyenThem');

// Nhóm lọc trên màn (thứ tự = thứ tự trong ô chọn).
const NHOM = [
  ['cai_dat', 'Đổi cài đặt'], ['tai_khoan_nv', 'Tài khoản nhân viên'], ['quyen', 'Quyền'], ['ma_app', 'Cấp mã App'], ['tai_khoan_kh', 'Tài khoản khách'],
  ['sua_khach', 'Sửa thông tin khách'], ['hoan_tien', 'Hoàn tiền'], ['huy_don', 'Huỷ đơn'], ['vi_diem', 'Ví / điểm tay'], ['duyet', 'Duyệt / từ chối'],
  ['dang_nhap', 'Đăng nhập'],
].map(([ma, ten]) => ({ ma, ten }));
// Loại dòng của bảng pos_nhat_ky_hoat_dong (việc chưa có sổ riêng). Thêm việc mới = thêm một dòng ở đây (ke_hoach.md mục 4).
const LOAI = {
  sua_khach: { nhom: 'sua_khach', ten: 'Sửa thông tin khách' },
  dang_nhap: { nhom: 'dang_nhap', ten: 'Đăng nhập' },
};
const KHACH_APP = 'Khách (App)';
const KHONG_RO = '(không rõ người làm)';
const DA_DOI = 'đã đổi';
const CUA_TAI_KHOAN = ['nhan_vien', 'pin_chu_quan', 'mat_khau_cua_minh'];   // cửa nhật ký Cài đặt thuộc nhóm "Tài khoản nhân viên"
const TOI_DA_CHU = 160;

const rut = (s) => { const t = String(s); return t.length > TOI_DA_CHU ? t.slice(0, TOI_DA_CHU - 1) + '…' : t; };
const tien = (n) => `${Math.round(Number(n) || 0).toLocaleString('vi-VN')}đ`;
const ngayCua = (luc) => (typeof luc === 'string' && /^\d{4}-\d{2}-\d{2}/.test(luc) ? luc.slice(0, 10) : null);
/** Người làm: tài khoản nhân viên; "Khách (App)" khi khách tự làm trên App (app_kh, app_kh:<id>) hoặc sổ KHÔNG có cột người (chỉ khách tự làm);
 *  sổ CÓ cột người mà dòng để trống (dữ liệu cũ) → "không rõ" — hiện đúng như dữ liệu, không gán cho ai (LUAT 6.6). */
const tenNguoi = (ai, coCotNguoi = false) => (/^app_kh/.test(String(ai ?? '')) ? KHACH_APP : ai ? String(ai) : coCotNguoi ? KHONG_RO : KHACH_APP);

// Lớp hai (lớp một ở nhatKyCaiDat.js BI_MAT lúc ghi): dòng cũ / dòng ghi tay có khoá bí mật hay giá trị giống băm → không bao giờ hiện giá trị.
const KHOA_BI_MAT = /(^|_)(password|pass|pin|pin_bam|ma_bam|bam|khoa|khoa_bam|token|secret|mat_khau)(_|$)/i;
const GIONG_BAM = /^\$2[aby]?\$\d\d\$/;
const laBiMat = (khoa, kieu, ...giaTri) => kieu === 'bi_mat' || KHOA_BI_MAT.test(String(khoa || '')) || giaTri.some((v) => typeof v === 'string' && GIONG_BAM.test(v));
/** Chữ "cả dòng" của mục thêm / xoá ("tên: a · mật khẩu: $2a…") → bỏ phần nào có khoá / giá trị bí mật. */
const boPhanBiMat = (s) => String(s).split(' · ').filter((p) => { const i = p.indexOf(': '); return i < 0 || !laBiMat(p.slice(0, i), null, p.slice(i + 2)); }).join(' · ');

const doiKhach = (sdt, ten) => (sdt ? { kieu: 'khach', sdt: String(sdt), chu: ten ? `${ten} · ${sdt}` : String(sdt) } : null);
const doiDon = (ma, ngay) => (ma ? { kieu: 'don', ma: String(ma), ngay: ngayCua(ngay), chu: `Đơn ${ma}` } : null);
const doiChu = (chu) => (chu ? { kieu: 'chu', chu: String(chu) } : null);

// ─── Chữ một dòng theo từng sổ nguồn (r = dòng câu đọc của nguồn đó) → { nhom, viec, doi, chi_tiet } ───
const DUOI_DANG_BAT = / · đang bật$/;   // nhatKyCaiDat.tenMuc: "<tài khoản> · <nhãn cột is_active>"
function raCaiDat(r) {
  const nhom = CUA_TAI_KHOAN.includes(r.cua) ? 'tai_khoan_nv' : r.cua === 'quyen' ? 'quyen' : 'cai_dat';
  const biMat = laBiMat(r.khoa, r.kieu, r.cu, r.moi);
  let viec = r.man, chiTiet;
  if (r.khoa === '_tao') chiTiet = r.moi ? `thêm: ${boPhanBiMat(r.moi)}` : 'thêm';
  else if (r.khoa === '_xoa') chiTiet = r.cu ? `xoá: ${boPhanBiMat(r.cu)}` : 'xoá';
  else if (biMat) chiTiet = DA_DOI;
  else chiTiet = `${r.cu ?? '(trống)'} → ${r.moi ?? '(trống)'}`;
  let doi = doiChu(r.ten_muc);
  if (r.cua === 'nhan_vien' && r.khoa === 'is_active') {   // tên việc đã nói khoá / mở → bỏ "· đang bật" (nhãn cột) và "1 → 0" thô
    viec = String(r.moi) === '0' ? 'Khoá tài khoản nhân viên' : 'Mở khoá tài khoản nhân viên';
    doi = doiChu(String(r.ten_muc || '').replace(DUOI_DANG_BAT, ''));
    chiTiet = null;
  } else if (r.cua === 'nhan_vien' && r.khoa === '_tao') viec = 'Tạo tài khoản nhân viên';
  else if (r.cua === 'nhan_vien' && r.khoa === '_xoa') viec = 'Xoá tài khoản nhân viên';
  return { nhom, viec, doi, chi_tiet: chiTiet == null ? null : rut(chiTiet) };
}
const TEN_QUYEN = Object.fromEntries(QUYEN_THEM.map((q) => [q.ma, q.ten]));
function raQuyenThem(r) {
  if (r.quyen === 'pin_duyet') {
    return { nhom: 'quyen', viec: Number(r.bat) ? 'Tự đặt PIN duyệt' : 'Đặt lại PIN duyệt', doi: doiChu(r.username), chi_tiet: null };
  }
  return { nhom: 'quyen', viec: Number(r.bat) ? 'Trao ★ quyền thêm' : 'Thu ★ quyền thêm', doi: doiChu(r.username), chi_tiet: TEN_QUYEN[r.quyen] || r.quyen };
}
// OTP-QUAY-2: 'quay_chan' = người không có quyền xin mã cho số ĐÃ CÓ tài khoản, máy chủ từ chối (không có mã nào); vuot_yc_id = cấp quá giới hạn ngày nhờ lượt đã duyệt
const raCapMa = (r) => ({ nhom: 'ma_app', viec: r.nguon === 'quay_chan' ? 'Bị chặn: xin mã App cho số đã có tài khoản' : 'Cấp mã đăng nhập App ở quầy',
  doi: doiKhach(r.sdt), chi_tiet: r.vuot_yc_id ? 'Quá giới hạn ngày, đã được duyệt cấp thêm' : null });
const raXoaTk = (r) => ({ nhom: 'tai_khoan_kh', viec: 'Khách tự xoá tài khoản App', doi: doiChu(`Khách #${r.khach_id}`), chi_tiet: null });
// KHOA-KH-1 (pos_khoa_khach): khoá (den trống = tới khi mở) / đình chỉ (den = giờ tự mở, 00:00 ngày sau hạn) / mở / chủ quán xoá. Dòng xoá: khách đã ẩn danh → "Khách #id".
const VIEC_KHOA = { mo: 'Mở khoá tài khoản khách', xoa: 'Chủ quán xoá tài khoản khách' };
const raKhoaKh = (r) => {
  const den = typeof r.den === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(r.den) ? r.den : null;
  const viec = r.viec === 'khoa' ? (den ? 'Đình chỉ tài khoản khách' : 'Khoá tài khoản khách') : VIEC_KHOA[r.viec] || `Tài khoản khách: ${r.viec}`;
  const han = r.viec !== 'khoa' ? null : den ? `tự mở ${den.slice(11, 16)} ngày ${den.slice(8, 10)}/${den.slice(5, 7)}/${den.slice(0, 4)}` : 'tới khi mở';
  const lyDo = r.ly_do ? String(r.ly_do) : null;
  return { nhom: 'tai_khoan_kh', viec, doi: r.viec === 'xoa' ? doiChu(`Khách #${r.khach_id}`) : doiKhach(r.sdt, r.ten) || doiChu(`Khách #${r.khach_id}`),
    chi_tiet: [han, lyDo].filter(Boolean).length ? rut([han, lyDo].filter(Boolean).join(' · ')) : null };
};
const raXoaKhach = (r) => ({ nhom: 'tai_khoan_kh', viec: 'Xoá khách nhập nhầm', doi: doiKhach(r.sdt, r.ten), chi_tiet: r.ly_do ? rut(r.ly_do) : null });
const raHoanTien = (r) => ({ nhom: 'hoan_tien', viec: 'Hoàn tiền', doi: doiDon(r.ma_don, r.ngay_ban),
  chi_tiet: `${tien(r.so_tien)} · ${TEN_CACH[r.cach] || r.cach}${r.khach_sdt ? ` · khách ${r.khach_sdt}` : ''}` });
const raHoanVi = (r) => ({ nhom: 'hoan_tien', viec: r.status === 'approved' ? 'Duyệt hoàn tiền vào ví' : 'Từ chối hoàn tiền vào ví',
  doi: doiDon(r.code, r.ngay_don), chi_tiet: rut(`${tien(r.refund_amount)}${r.rejection_reason ? ` · ${r.rejection_reason}` : ''}`) });
const raHuyDon = (r) => ({ nhom: 'huy_don', viec: r.huy_ly_do_ma === 'don_thu' ? 'Đánh dấu đơn thử' : 'Huỷ đơn', doi: doiDon(r.code, r.created_at),
  chi_tiet: rut(`${tien(r.total)}${r.cancelled_reason ? ` · ${r.cancelled_reason}` : ''}`) });
const TEN_VI = { adjust: 'Chỉnh ví tay', topup: 'Nạp ví tay', compensation: 'Đền vào ví' };
const raVi = (r) => ({ nhom: 'vi_diem', viec: TEN_VI[r.type] || r.type, doi: doiKhach(r.customer_phone, r.customer_name),
  chi_tiet: rut(`${Number(r.amount) > 0 ? '+' : ''}${tien(r.amount)}${r.notes ? ` · ${r.notes}` : ''}`) });
function raYeuCau(r) {
  const ten = LOAI_VIEC[r.loai]?.ten || r.loai;
  const doi = r.khach_sdt ? doiKhach(r.khach_sdt) : { kieu: 'viec', chu: 'Cần duyệt' };
  if (r.loai === 'tang_tay' && r.trang_thai === 'duyet') {
    return { nhom: 'vi_diem', viec: ten, doi, chi_tiet: r.nguoi_xin && r.nguoi_xin !== r.nguoi_xu_ly ? `xin: ${r.nguoi_xin}` : null };
  }
  return { nhom: 'duyet', viec: `${r.trang_thai === 'duyet' ? 'Duyệt' : 'Từ chối'} · ${ten}`, doi,
    chi_tiet: rut(`xin: ${r.nguoi_xin}${r.ly_do_tu_choi ? ` · ${r.ly_do_tu_choi}` : ''}`) };
}
const TEN_PIN = { dat_quay: 'Đặt PIN khách ở quầy', dat_app: 'Khách đặt PIN trên App', xoa: 'Xoá PIN khách', xoa_mat_khau_app: 'Xoá mật khẩu App của khách',
  passkey_bat: 'Khách bật Face ID / vân tay', passkey_tat: 'Khách tắt Face ID / vân tay', passkey_go: 'Quán gỡ máy Face ID / vân tay' };   // FACEID-1 (ly_do = tên máy)
const raPin = (r) => ({ nhom: 'sua_khach', viec: TEN_PIN[r.viec] || `PIN khách · ${r.viec}`, doi: doiKhach(r.phone), chi_tiet: r.ly_do ? rut(r.ly_do) : null });
const raNgaySinh = (r) => ({ nhom: 'sua_khach', viec: 'Sửa ngày sinh khách', doi: doiKhach(r.phone), chi_tiet: null });   // KHÔNG hiện ngày cũ / mới
const raHoatDong = (r) => ({ nhom: LOAI[r.loai]?.nhom || 'sua_khach', viec: LOAI[r.loai]?.ten || r.loai, doi: doiKhach(r.khach_sdt),
  chi_tiet: r.chi_tiet ? rut(r.chi_tiet) : null });

// ─── Con trỏ tải dần: khoá sắp xếp (luc ↓, hang ↓, id ↓); hang = vị trí nguồn trong NGUON ───
const CON_TRO = /^([0-9][0-9T: -]{9,18})\|(\d{1,2})\|(\d{1,12})$/;
const docConTro = (s) => { const m = CON_TRO.exec(String(s || '')); return m ? { luc: m[1], hang: Number(m[2]), id: Number(m[3]) } : null; };
const ghiConTro = (d) => `${d.luc}|${d.hang}|${d.id}`;
/** Điều kiện "sau con trỏ" cho nguồn hạng h: h < H → luc <= L; h = H → luc < L hoặc (luc = L và id < I); h > H → luc < L. */
function dkConTro(ct, h, cotLuc, cotId) {
  if (h < ct.hang) return { sql: `${cotLuc} <= ?`, ts: [ct.luc] };
  if (h > ct.hang) return { sql: `${cotLuc} < ?`, ts: [ct.luc] };
  return { sql: `(${cotLuc} < ? OR (${cotLuc} = ? AND ${cotId} < ?))`, ts: [ct.luc, ct.luc, ct.id] };
}
const sapXep = (a, b) => (a.luc < b.luc ? 1 : a.luc > b.luc ? -1 : b.hang - a.hang || b.id - a.id);

// ─── Sửa thông tin khách: tên ô đã đổi (KHÔNG giá trị — chủ quán Q2) ───
const TEN_O = {
  name: 'tên', notes: 'ghi chú', parent_phone: 'SĐT người nhà', relationship: 'quan hệ', xung_ho: 'xưng hô', customer_type: 'loại khách',
  requested_product: 'sản phẩm đăng ký', requested_cycles: 'số chu kỳ đăng ký', discount_note: 'ghi chú khách', discount_type: 'chiết khấu riêng',
  discount_value: 'chiết khấu riêng', email: 'email', gioi_tinh: 'giới tính', address: 'địa chỉ',
};
/** Ảnh chụp { kh: dòng pos_customers, hd?: dòng hoá đơn } trước / sau → danh sách tên ô (không trùng). */
function tenODoi(truoc, sau) {
  const a = truoc?.kh || {}, b = sau?.kh || {};
  const ra = [];
  for (const [cot, ten] of Object.entries(TEN_O)) if (String(a[cot] ?? '') !== String(b[cot] ?? '') && !ra.includes(ten)) ra.push(ten);
  if ('hd' in (sau || {}) && JSON.stringify(truoc?.hd ?? null) !== JSON.stringify(sau.hd ?? null)) ra.push('thông tin xuất hoá đơn');
  return ra;
}

module.exports = {
  NHOM, LOAI, KHACH_APP, KHONG_RO, DA_DOI, CUA_TAI_KHOAN, tenNguoi, laBiMat,
  raCaiDat, raQuyenThem, raCapMa, raXoaTk, raKhoaKh, raXoaKhach, raHoanTien, raHoanVi, raHuyDon, raVi, raYeuCau, raPin, raNgaySinh, raHoatDong,
  docConTro, ghiConTro, dkConTro, sapXep, tenODoi,
};
