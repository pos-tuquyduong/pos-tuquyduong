/** KHO-2a — hàm hiển thị dùng chung của màn Kho (không có quy tắc nghiệp vụ: máy chủ tính hết). */
import { dinhDangSo } from '../../utils/hoaDon.js';   // LOI-NHO-1 C: số điểm "1.250"
import { docSoLuong, soViet, oHien } from '../../utils/soLuong.js';   // KHO-DON-VI-2: một chỗ đọc chữ gõ ở ô lượng
/** Ô lượng của một dòng → { so_luu | loi } (nguyên liệu theo đơn vị của nó; món làm sẵn không đơn vị, he 1). */
export const docDong = (d, nlTheo) => docSoLuong(d.so, d.loai === 'nl' ? nlTheo.get(Number(d.id)) || {} : {});
export const coLoiCongThuc = (dong, nlTheo) => dong.some((d) => !!docDong(d, nlTheo).loi);
export const boDau = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
export const so = (x) => (x == null ? '—' : Number(Number(x).toFixed(3)).toLocaleString('vi-VN'));
/** KHO-GON-2 D5: số gọn cho Ô NHẬP (không dấu nghìn — ô number đọc được): bỏ đuôi lỗi số thực (4.199999999999999 → '4.2') theo 15 CHỮ SỐ CÓ NGHĨA,
 *  KHÔNG cắt số chữ số thập phân — 1/30 giữ 0.0333333333333333, 0.0004 giữ 0.0004 (soát vòng 1: cắt 3 chữ số làm đổi lượng công thức khi bấm Sửa → Lưu). */
export const soGon = (x) => (x == null || x === '' ? '' : String(Number(Number(x).toPrecision(15))));
/** KHO-MON-1 C6: lượng hiện cho người đọc. KHO-DON-VI-2 A1: MỌI màn hiện đúng đơn vị HIỆN (g / ml) — không còn tự đổi lên kg / lít khi ≥ 1.000. */
export const hienLuong = (x, dv) => `${so(x)} ${dv || ''}`.trim();
export const tien = (x) => (x == null ? '—' : Number(x).toLocaleString('vi-VN') + 'đ');
/** '2026-11-07T06:00:00' → '06:00 07/11' (chuỗi giờ VN của máy chủ, không đổi múi giờ). */
export const gio = (luc) => (luc ? `${luc.slice(11, 16)} ${luc.slice(8, 10)}/${luc.slice(5, 7)}` : '—');
/** Mã mỗi lần mở màn xác nhận — bấm "Xuất kho nguyên liệu" hai lần máy chủ trả cùng một phiếu. */
export const maGuiMoi = () => (window.crypto?.randomUUID ? window.crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`);
export const TRANG_THAI = { nhap: 'Nháp', cho_duyet: 'Chờ duyệt', da_duyet: 'Đã duyệt', huy: 'Đã huỷ' };
export const THU = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
/** KHO-2b: lượng gõ theo đơn vị HIỆN → đơn vị LƯU gửi máy chủ (1 đơn vị hiện = he_so_doi đơn vị lưu) và ngược lại. */
export const veLuu = (x, heSo) => Number(x) * (heSo || 1);
export const raHien = (x, heSo) => Number(x) / (heSo || 1);
/** KHO-DON-VI-1: ô chọn đơn vị — ds = don_vi_chon máy chủ gửi [{ don_vi, so_luu (số đơn vị lưu của 1 đơn vị), goi? }]. Các hàm dưới chỉ để HIỆN xem trước;
 *  màn gửi { so, don_vi } và MÁY CHỦ tự đổi lại (không gửi số đã đổi). Không có ds (máy chủ cũ / thành phẩm) → gửi số đơn vị lưu như cũ. */
export const dvMacDinh = (ds) => (ds && ds.length ? ds[0].don_vi : '');
export const luuTheo = (ds, x, dv) => { const d = (ds || []).find((y) => y.don_vi === dv); return d ? Number(x) * d.so_luu : NaN; };
/** KHO-DON-VI-2: x là CHỮ gõ ("1,5kg", "1.500") hoặc số — đọc qua docSoLuong (gõ kèm đơn vị thì đơn vị gõ thắng chip). Lỗi / rỗng → NaN. */
const docO = (n, x, dv) => docSoLuong(typeof x === 'number' ? soViet(x) : x, n, n.don_vi_chon && n.don_vi_chon.length ? dv : undefined);
export const luuCua = (n, x, dv) => { const k = docO(n, x, dv); return k.loi || k.so_luu == null ? NaN : k.so_luu; };
export const dongSo = (n, x, dv, cot) => { const k = docO(n, x, dv); return n.don_vi_chon && n.don_vi_chon.length ? { so: k.so, don_vi: k.don_vi } : { [cot]: k.so_luu }; };
export const soSanh = (moi, cu, dv) => (Math.abs(moi - cu) <= 1e-9 ? '(không đổi)' : `(${moi > cu ? 'nhiều' : 'ít'} hơn ${so(Math.abs(moi - cu))} ${dv})`);
export const doiGan = (ds, soLuu, dvHien) => { const d = (ds || []).find((y) => !y.goi && y.don_vi !== dvHien); return d ? ` = ${so(soLuu / d.so_luu)} ${d.don_vi}` : ''; };
export const SU_CO = { hong: 'Hỏng', do_vo: 'Đổ vỡ', het_han: 'Hết hạn', noi_bo: 'Dùng nội bộ', khac: 'Khác', chi_mai: 'Xuất sang Linh Mai' };   // DOC-BAO-CAO-1: chi_mai như phiếu xuất (chỉ nguyên liệu, không vào hao hụt)
// KHO-3a: nhãn để ĐỌC — thêm phiếu bán (máy ghi khi bán; không có trong danh sách chọn của màn Phát sinh)
export const TEN_SU_CO = { ...SU_CO, ban_hang: 'Bán hàng', lam_lai: 'Làm lại' };   // LAM-LAI-1: nhãn ĐỌC (phiếu máy chủ ghi) — không vào SU_CO (danh sách chọn)
/** Phiếu máy chủ không cho sửa / huỷ ở Kho (server/kho/duLieu.huyPhieu: 409 PHIEU_BAN_HANG · PHIEU_LAM_LAI) — màn ẩn nút theo CÙNG danh sách. */
export const SU_CO_KHONG_SUA = ['ban_hang', 'lam_lai'];

// ── KHO-MON-1: màn sửa món (SanPham.jsx) — hàm thuần, bài thử thu_KHOMON1 gọi thật ──
export const DON_VI_MON_MOI = 'ly';
/** Nhóm Topping = nhóm cố định — máy chủ đánh dấu co_dinh trong nhom_mon (utils/topping.js MA_NHOM_CO_DINH), màn không chép mã nhóm. */
export const laNhomTopping = (dl, ma) => !!dl.nhom_mon.find((n) => n.ma === ma)?.co_dinh;
/** DIEM-HESO-2/3: các mức hệ số điểm của ô chọn — ×1 … ×10 bước 0,5, cùng trần HE_SO_DIEM_TOI_DA ở máy chủ (utils/diemThat.js; máy chủ kiểm, ô chỉ để chọn). */
const HE_SO_DIEM_TOI_DA = 10;
export const HE_SO_DIEM = Array.from({ length: (HE_SO_DIEM_TOI_DA - 1) * 2 + 1 }, (_, i) => 1 + i / 2);
/** DIEM-HESO-3: hệ số viết kiểu Việt (1,5). */
export const chuHeSo = (n) => String(n).replace('.', ',');
/** DIEM-HESO-3: dòng tính sẵn dưới ô hệ số — "1 ly 45.000đ × 2 ÷ 10.000đ = 9 điểm" (làm tròn xuống, tính bằng số nguyên: hệ số bậc 0,5 → nhân 2).
 *  per = tiền mỗi điểm (Cài đặt › Điểm); thiếu giá / thiếu cài đặt → '' (không vẽ). Số ước cho một món — đơn thật còn trừ giảm giá / gói. */
export const dongTinhDiem = (gia, heSo, per, donVi) => {
  const g = Number(gia), k = Number(heSo), p = Number(per);
  if (!(g > 0) || !(k > 0) || !(p > 0)) return '';
  const tien = (n) => n.toLocaleString('vi-VN') + 'đ';
  return `1 ${donVi || 'phần'} ${tien(g)} × ${chuHeSo(k)} ÷ ${tien(p)} = ${dinhDangSo(Math.floor((g * Math.round(k * 2)) / (p * 2)))} điểm`;
};

/** KHO-MON-1 — dữ liệu món → giá trị các ô của màn sửa (cũng là ảnh chụp để so "có thay đổi"). */
export function oCua(sp, dl) {
  const laTp = laNhomTopping(dl, sp?.category);
  // Dữ liệu cũ: id trong danh sách mà món đó KHÔNG CÒN là topping → rơi ngay lúc nạp (cùng vị từ quầy / máy chủ: la_topping) — người dùng không có chip
  // để bỏ tick id đó (soát lần 2). Topping còn là topping nhưng đã ẩn thì giữ — hiện chip "· đã ẩn" để bỏ tick.
  const dsLaTopping = new Set(dl.san_pham.filter((p) => p.la_topping).map((p) => p.id));
  const tpHopLe = laTp ? [] : (sp?.topping_cho_mon || []).filter((id) => dsLaTopping.has(id));
  return {
    name: sp?.name ?? '', category: sp?.category ?? (dl.nhom_mon.find((n) => !n.co_dinh)?.ma || ''), price: sp?.price == null ? '' : String(sp.price), unit: sp?.unit || DON_VI_MON_MOI,
    is_active: sp ? Number(sp.is_active) === 1 : true,
    khong_vao_ct: Number(sp?.khong_vao_ct) === 1,   // CT-1b (P6 A): món mới mặc định tắt
    // KHO-THE-1 C3: món mới mặc định Pha khi có đơn
    kieu: sp ? sp.kieu ?? 'chua_dinh_luong' : 'pha_tai_cho', han_ngay: sp?.han_ngay == null ? '' : String(sp.han_ngay), me_ra: sp?.me_ra == null ? '' : String(sp.me_ra),
    me_ghi: sp?.me_ghi ?? '', cho_ban_thieu: Number(sp?.cho_ban_thieu) === 1,
    // KHO-DON-VI-2 B4: lượng dạng Việt kèm đơn vị hiện ("1,234 g" — "1.234" sẽ bị đọc là 1234; cùng dạng ô hiện lại khi rời ô → không "thay đổi" oan)
    dong: (sp?.cong_thuc || []).map((d) => (d.nguyen_lieu_id ? { loai: 'nl', id: d.nguyen_lieu_id, so: oHien(soGon(d.luong_hien), d) } : { loai: 'sp', id: d.thanh_phan_id, so: soViet(d.luong) })),
    co_tp: tpHopLe.length > 0, topping: tpHopLe,
    co_nhieu: (sp?.co || []).length > 0, co: (sp?.co || []).map((c) => ({ ma: c.ma, gia: String(c.gia), he_so: String(c.he_so) })),   // CO-LY-1: cỡ khác cỡ gốc
    ghi_chu_nhanh: sp?.ghi_chu_nhanh || [],
    he_so_diem: Number(sp?.he_so_diem) || 1,   // DIEM-HESO-2/3: ×1 … ×10 bước 0,5 (máy chủ kiểm); món cũ / món mới = 1
    cach_pha: (sp?.cach_pha || []).join('\n'),   // HUONG-DAN-PHA-1: ô nhiều dòng, mỗi dòng một bước
    ban_rieng: sp?.gia_ban_rieng != null, gia_ban_rieng: sp?.gia_ban_rieng == null ? '' : String(sp.gia_ban_rieng),
    mon_duoc_them: sp ? dl.san_pham.filter((p) => !p.la_topping && (p.topping_cho_mon || []).includes(sp.id)).map((p) => p.id) : [],
  };
}

/** HUONG-DAN-PHA-1: ô nhiều dòng → danh sách bước gửi máy chủ (bỏ khoảng trắng, bỏ dòng trống). Máy chủ kiểm giới hạn. */
export const buocCuaO = (chu) => String(chu ?? '').split('\n').map((s) => s.trim()).filter(Boolean);

/** KHO-THE-1 C3: chuyển món CHƯA định lượng vào nhóm Topping → Pha khi có đơn; món đã có cách làm / nhóm thường giữ nguyên. */
export const kieuSauDoiNhom = (dl, ma, kieu) => (laNhomTopping(dl, ma) && kieu === 'chua_dinh_luong' ? 'pha_tai_cho' : kieu);

/** KHO-THE-1 A4 (vòng soát 1): giá và đơn vị là MỘT cặp — đổi chip đơn vị ở khối nhập thì giá đổi theo (60.000 đ/gói → 120.000 đ/kg khi gói = 500 g),
 *  để số trong ô luôn đúng nghĩa với đơn vị đang chọn. Chỉ để màn hiện — máy chủ vẫn tự quy đổi khi ghi. Ô trống / đơn vị lạ → giữ nguyên. */
export const giaKhiDoiDonVi = (gia, ds, cu, moi) => {
  const a = (ds || []).find((d) => d.don_vi === cu), b = (ds || []).find((d) => d.don_vi === moi);
  return gia === '' || gia == null || !a || !b || !(Number(gia) >= 0) ? gia : String(Math.round((Number(gia) * b.so_luu) / a.so_luu));
};
/** KHO-THE-1 A1 (vòng soát 2): đổi CHIP đơn vị định lượng khi thêm nguyên liệu (g → ml / cái) — giá đang gõ không còn nghĩa với đơn vị mới → ô giá TRỐNG. */
export const nhapKhiDoiChip = (n, dv) => ({ ...n, dv, gia: '' });

/** KHO-THE-1 C4: thêm món kèm ảnh — POST /kho/mon ĐÚNG một lần rồi tải ảnh qua đường ảnh có sẵn. Ảnh lỗi → món vẫn đã tạo: trả { id, loiAnh },
 *  KHÔNG gửi lại POST (không tạo món hai lần). khoi = Blob ảnh đã thu nhỏ (null = không ảnh). */
export async function luuMonKemAnh(api, than, khoi) {
  const r = await api.post('/kho/mon', than);
  if (!khoi) return { id: r.id };
  try {
    await api.request(`/products/${r.id}/anh`, { method: 'PUT', headers: { 'Content-Type': khoi.type }, body: khoi });
    return { id: r.id };
  } catch (loiAnh) { return { id: r.id, loiAnh }; }
}

/** KHO-THE-1 D2: sắp xếp nguyên liệu MỘT chỗ cho danh sách Nguyên liệu (và bảng sửa cả loạt). Dòng cần `ten`, `ton`, `nhom_ten`, `lo` [{ han_dung, tao_luc }] (lô còn). */
const hanGan = (n) => (n.lo || []).map((l) => l.han_dung).filter(Boolean).sort()[0] || '9';
const nhapMoi = (n) => (n.lo || []).map((l) => l.tao_luc || '').sort().pop() || '';
const theoTen = (a, b) => String(a.ten).localeCompare(String(b.ten), 'vi');
export const SAP_XEP_NL = {
  ten: theoTen,
  ton: (a, b) => Number(a.ton) - Number(b.ton),
  han: (a, b) => hanGan(a).localeCompare(hanGan(b)) || theoTen(a, b),
  nhap: (a, b) => nhapMoi(b).localeCompare(nhapMoi(a)) || theoTen(a, b),
  nhom: (a, b) => String(a.nhom_ten || '').localeCompare(String(b.nhom_ten || ''), 'vi') || theoTen(a, b),
};
/** KHO-GON-3: nguyên liệu đang dùng mà dưới ngưỡng / âm — cùng phép đếm "thứ sắp hết" của máy chủ (server/kho/tomTat.js). */
export const sapHet = (n) => !!n.dang_dung && !!(n.duoi_toi_thieu || n.am);
/** Cờ hạn xấu nhất trong các lô còn hàng (máy chủ gắn): 'qua_han' | 'sap_het' | null. */
export const canHan = (lo) => ['qua_han', 'sap_het'].find((h) => (lo || []).some((l) => l.han === h)) || null;
export const TEN_SAP_XEP_NL = { ten: 'Theo tên', ton: 'Tồn ít trước', han: 'Hạn gần trước', nhap: 'Nhập gần nhất', nhom: 'Theo nhóm' };
/** Nhớ lựa chọn sắp xếp theo MÁY (localStorage bọc try/catch — trình duyệt chặn / riêng tư thì dùng mặc định, không vỡ). */
export const docSapXep = (khoa, macDinh) => {
  try { const v = localStorage.getItem(khoa); return v && SAP_XEP_NL[v] ? v : macDinh; } catch { return macDinh; }
};
export const ghiSapXep = (khoa, v) => { try { localStorage.setItem(khoa, v); } catch { /* không nhớ được — bỏ qua */ } };

/** KHO-THE-1 C1 (vòng soát 3): cho "+ Tạo nguyên liệu mới" khi KHÔNG có nguyên liệu nào trùng tên KHỚP ĐÚNG (không dấu, không hoa, gộp khoảng trắng) — có
 *  "Sữa đặc" vẫn tạo được "Sữa". So chuỗi con là việc của danh sách gợi ý, không phải của phép cho tạo. */
const khoaTen = (x) => boDau(String(x || '')).trim().replace(/\s+/g, ' ');
export const choTaoNL = (ten, ds) => !!khoaTen(ten) && !(ds || []).some((n) => khoaTen(n.ten) === khoaTen(ten));

// ── GON-MENU-1 B5 · B6 — nhóm món (DanhSachMon.jsx), hàm thuần, bài thử thu_GONMENU1 gọi thật ──
/** Món của một nhóm, KỂ CẢ món ẩn (dl.san_pham = mọi món CHƯA XOÁ — XOA-MON-1) — cùng điều kiện câu xoá DELETE /products/nhom/:ma ("không còn món chưa xoá"). */
export const monNhom = (dl, ma) => dl.san_pham.filter((p) => p.category === ma);
export const soMonNhom = (dl, ma) => monNhom(dl, ma).length;
/**
 * B6 — thứ tự mã nhóm sau "Xếp theo bán chạy (30 ngày)": nhóm có bán xếp số phần nhiều trước (hoà → giữ thứ tự cũ); nhóm 0 phần giữ thứ tự cũ ở sau;
 * nhóm cố định (Topping) luôn cuối. `nhom` = [{ ma, co_dinh }] theo thứ tự hiện tại; `dem` = { mã: số phần } do máy chủ đếm (thiếu = 0).
 */
export function xepBanChay(nhom, dem) {
  const so = (g) => Number(dem[g.ma]) || 0;
  const thuong = nhom.filter((g) => !g.co_dinh);
  const ban = thuong.filter((g) => so(g) > 0).sort((a, b) => so(b) - so(a));   // sort ổn định: hoà giữ thứ tự cũ
  return [...ban, ...thuong.filter((g) => so(g) <= 0), ...nhom.filter((g) => g.co_dinh)].map((g) => g.ma);
}

/** KHO-SUA-LOAT-1 C2 (chủ quán chốt 02.12): "Áp ±x %" cho giá các dòng đã tick — làm tròn theo BẬC: giá mới < MOC_LAM_TRON → tới LAM_TRON_GIA_NHO,
 *  từ MOC_LAM_TRON trở lên → tới LAM_TRON_GIA. Làm tròn xong ra 0 hoặc bằng giá cũ → GIỮ giá cũ (ô không tô vàng). Chỉ đổi ô trên màn — máy chủ kiểm lại khi lưu. */
/** KHO-SUA-LOAT-1 (vòng soát 2–3): "ô này đã đổi?" của MỌI màn sửa (thẻ, bảng sửa loạt, Nhà cung cấp) — so chữ THÔ người dùng gõ với chữ đang có; dữ liệu cũ có
 *  khoảng trắng thừa mà không chạm (hoặc gõ lại y hệt) thì KHÔNG gửi, không sinh nhật ký. Máy chủ vẫn tự chuẩn hoá giá trị gửi lên. */
export const daDoiChu = (go, tho) => String(go ?? '') !== String(tho ?? '');

export const LAM_TRON_GIA = 1000;
export const LAM_TRON_GIA_NHO = 100;
export const MOC_LAM_TRON = 10000;
export function apPhanTram(gia, phanTram) {
  const g = Number(gia);
  if (gia == null || gia === '' || !Number.isFinite(g) || !Number.isFinite(Number(phanTram))) return gia;
  const tho = (g * (100 + Number(phanTram))) / 100;
  const bac = tho < MOC_LAM_TRON ? LAM_TRON_GIA_NHO : LAM_TRON_GIA;
  const moi = Math.round(tho / bac) * bac;
  return moi > 0 && moi !== g ? moi : g;
}

// ── KHO-SUA-LOAT-2 — cột "Đang có" sửa được · chọn tất cả · sắp theo tên (hàm thuần, bài thử thu_KHOSUALOAT2 gọi thật) ──
/** Q11: số máy chủ DÙNG để tính chênh khi chỉnh tay (đơn vị HIỆN) — có phiếu chờ thì ton_kiem (đơn vị lưu → hiện), không thì tồn đang hiện. MỘT hàm cho
 *  khối "Chỉnh tồn tay" và bảng sửa loạt. kiem = phản hồi GET /kho/ton (ton_kiem); t = { id | san_pham_id, he_so_doi, ton_hien | ton }. */
export const mayGhi = (kiem, t) => {
  const k = (kiem?.ton_kiem || []).find((x) => (t.id ? x.nguyen_lieu_id === t.id : x.san_pham_id === t.san_pham_id));
  const he = t.he_so_doi || 1;
  return k ? { so: k.ton / he, cho: k.cho / he } : { so: t.ton_hien ?? t.ton, cho: 0 };
};
/** Ô "Đang có" đã đổi? Trống / gõ đúng số máy (so SỐ, không so chữ — "800.0" = 800, "1,5kg" = 1500 g) → không. Chữ lỗi → đổi (màn khoá nút). */
export const daDoiTon = (go, may, n = {}) => {
  if (String(go ?? '').trim() === '') return false;
  const k = docSoLuong(go, n);
  return !!k.loi || !(Math.abs(k.so_hien - Number(may)) <= 1e-9);
};
/** Thân MỘT lần lưu bảng sửa loạt: không có dòng "Đang có" → đúng thân KHO-SUA-LOAT-1; có → kèm chinh_ton + mốc lúc đọc tồn (C5) + mã chống bấm đôi. */
export const thanLuu = (thayDoi, chinhTon, lyDo, kiem, maGui) => (chinhTon.length
  ? { thay_doi: thayDoi, ly_do: lyDo, chinh_ton: chinhTon, moc: kiem.moc, moc_luc: kiem.moc_luc, ma_gui: maGui } : { thay_doi: thayDoi, ly_do: lyDo });
/** Ô "Chọn tất cả": trạng thái theo các dòng ĐANG HIỆN (dòng bị lọc ẩn không tính). */
export const trangThaiChon = (dsHien, chon) => {
  const n = dsHien.filter((x) => chon.has(x.id)).length;
  return n && n === dsHien.length ? 'het' : n ? 'mot_phan' : 'khong';
};
/** Bấm ô "Chọn tất cả": đang tick hết → bỏ CHỈ dòng đang hiện; còn lại → tick mọi dòng đang hiện. Dòng ẩn giữ nguyên. */
export const chonTatCa = (dsHien, chon) => {
  const t = new Set(chon);
  const het = trangThaiChon(dsHien, chon) === 'het';
  for (const x of dsHien) if (het) t.delete(x.id); else t.add(x.id);
  return t;
};
/** Bấm chữ "Tên": 'az' A→Z / 'za' Z→A, so tiếng Việt như SAP_XEP_NL.ten. Trả mảng mới. */
export const sapTheoTen = (ds, chieu) => [...ds].sort((a, b) => (chieu === 'za' ? -1 : 1) * theoTen(a, b));

// ── ANH-TAI-1: tải ảnh món về máy — ANH-XEM-1 dời lên utils/anh.js (mọi màn dùng chung), xuất lại ở đây cho chỗ nhập cũ ──
export { TRE_THU_HOI_MS, tenTepAnh, luuAnhVe } from '../../utils/anh.js';
