/**
 * HOAN-TIEN-2b — phép THUẦN của màn quầy hoàn tiền (không import gì — bài thử cong_cu/thu_HOANTIEN2b.js nạp thẳng).
 * Màn KHÔNG tính tiền / trần hoàn: số "tối đa", cách được chọn, người duyệt đều do máy chủ trả (server/hoan/duLieu.js docDon); máy chủ kiểm lại mọi thứ.
 */
export const TEN_CACH = { tien_mat: 'Tiền mặt', chuyen_khoan: 'Chuyển khoản', vao_vi: 'Vào tài khoản' };

export const tien = (n) => `${Number(n) < 0 ? '−' : ''}${String(Math.abs(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, '.')}đ`;

/** "25.000" · "25.000đ" · "25 000" → 25000; số lẻ, chữ, 0, âm → null. */
export function docSoTien(s) {
  const t = String(s ?? '').replace(/[.\s]/g, '').replace(/đ$/i, '');
  return /^\d+$/.test(t) && Number(t) > 0 ? Number(t) : null;
}

/** Máy chủ không trả id đơn → gắn id vào kết quả: dữ liệu của đơn cũ (đang tải đơn mới) không mở nút cho đơn mới. */
export const taiDuHoan = (goi, orderId) => goi(orderId).then((r) => ({ ...r, id: orderId }));
export const coNutHoan = (du, orderId) => du?.id === orderId && du.tran > 0;

/** Một hộp = MỘT mã lượt bấm (CHONG-TRUNG-1): bấm lại sau lỗi mạng dùng cùng mã → máy chủ không ghi hai lần. */
export const formMoi = (du, maMoi) => ({ so: '', ly_do: '', cach: du.cach[0], so_tk: '', ngan_hang: '', ten_tk: '',
  nguoi_duyet: du.nguoi_duyet?.[0]?.username || '', pin: '', ma_gui: maMoi() });

/** Ô còn thiếu → lời; đủ → null. KHÔNG so với trần — máy chủ quyết (VUOT_TRAN). Dạng số tài khoản cũng do máy chủ kiểm. */
export function thieuGi(f, du, laChu) {
  if (!docSoTien(f.so)) return 'Gõ số tiền hoàn (vd 25.000)';
  if (!f.ly_do.trim()) return 'Ghi lý do hoàn';
  if (f.cach === 'chuyen_khoan' && !f.so_tk.trim()) return 'Gõ số tài khoản của khách';
  if (f.cach === 'chuyen_khoan' && !f.ngan_hang.trim()) return 'Gõ tên ngân hàng của khách';
  if (laChu && !f.pin) return 'Gõ PIN chủ quán';
  if (!laChu && !f.nguoi_duyet) return 'Chọn người duyệt';
  return null;
}

export function thanXin(f, orderId, laChu) {
  return { order_id: orderId, so_tien: docSoTien(f.so), cach: f.cach, ly_do: f.ly_do, ma_gui: f.ma_gui,
    ...(f.cach === 'chuyen_khoan' ? { tai_khoan: { so_tk: f.so_tk, ngan_hang: f.ngan_hang, ten: f.ten_tk } } : {}),
    ...(laChu ? { pin: f.pin } : { nguoi_duyet: f.nguoi_duyet }) };
}

/** Khoá THUẦN (không đợi React vẽ lại) cho mọi nút ghi máy chủ: gọi lần 2 khi lần 1 chưa xong → bỏ qua. → { kq } | { loi } | { boQua }. */
export function motLuot(lam) {
  let dang = false;
  return async (...a) => {
    if (dang) return { boQua: true };
    dang = true;
    try { return { kq: await lam(...a) }; } catch (loi) { return { loi }; } finally { dang = false; }
  };
}

/**
 * Mã lượt bấm còn TREO theo ĐƠN (khuôn api.ghiTien — CHONG-TRUNG-1): lần gửi chưa rõ đã ghi chưa (mất mạng, quá hạn, 5xx) → GIỮ mã; hộp mở lại của
 * đơn đó dùng LẠI mã này (máy chủ đã ghi → trả kết quả cũ, không ghi thêm; khác thân → 409 KHOA_GUI_DA_DUNG). Bỏ mã khi thành công, khi 409
 * KHOA_GUI_DA_DUNG, hoặc khi lần gửi ĐẦU của mã bị máy chủ từ chối 4xx (báo rõ chưa ghi). Lỗi 4xx của lần gửi LẠI không nói gì về lần trước → vẫn giữ.
 */
export function soMaTreo() {
  const treo = new Map();
  return {
    lay: (orderId, maMoi) => treo.get(orderId) || maMoi(),
    ghi: (orderId, ma, loi) => {
      const ro = !loi || loi.code === 'KHOA_GUI_DA_DUNG' || (treo.get(orderId) !== ma && loi.status >= 400 && loi.status < 500);
      if (ro) treo.delete(orderId); else treo.set(orderId, ma);
    },
  };
}
export const maTreo = soMaTreo();   // một sổ cho cả máy quầy (đóng hộp / đổi đơn / rời màn vẫn còn)

/** Gửi hộp hoàn: một lượt một lúc (motLuot) với thân thanXin. */
export const taoGui = (goi) => motLuot((f, orderId, laChu) => goi(thanXin(f, orderId, laChu)));

const thoat = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const gio = (luc) => (luc ? `${luc.slice(11, 16)} ${luc.slice(8, 10)}/${luc.slice(5, 7)}/${luc.slice(0, 4)}` : '');

/** Thân tờ phiếu chi 80 mm — p = phieu máy chủ trả (POST /hoan/:id/in): số lần in là của máy chủ. */
export function htmlPhieuChi(p, tenQuan) {
  const dong = (nhan, gt) => (gt ? `<div class="d"><span>${nhan}</span><b>${thoat(gt)}</b></div>` : '');
  return `<div class="pc"><h2>${thoat(tenQuan)}</h2><h1>PHIẾU CHI</h1>${p.in_lai ? `<p class="il">${thoat(p.in_lai)}</p>` : ''}
${dong('Đơn', p.ma_don)}${dong('Ngày bán', p.ngay_ban)}${dong('Khách', p.ten_khach)}
<div class="tien">${tien(p.so_tien)}</div><div class="d"><span>Cách</span><b>Tiền mặt</b></div>
${dong('Lý do', p.ly_do)}${dong('Người xin', p.nguoi_xin)}${dong('Người duyệt', p.nguoi_duyet)}${dong('Lúc hoàn', gio(p.luc))}${dong('In lúc', gio(p.in_luc))}
<div class="ky"><div>Khách nhận<br><br><br></div><div>Nhân viên chi<br><br><br></div></div></div>`;
}

/** Hỏi máy chủ TRƯỚC (ghi lần in, lấy "IN LẠI · LẦN n") rồi mới in; máy chủ từ chối → ném lỗi, không in. */
export async function inPhieuChi(goi, id, tenQuan, inRa) {
  const { phieu } = await goi(id);
  await inRa(htmlPhieuChi(phieu, tenQuan));
  return phieu;
}
