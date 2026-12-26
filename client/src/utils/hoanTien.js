/**
 * HOAN-TIEN-2b — phép THUẦN của màn quầy hoàn tiền (chỉ import luật mã thuần maGhi.js — bài thử cong_cu/thu_HOANTIEN2b.js nạp thẳng).
 * Màn KHÔNG tính tiền / trần hoàn: số "tối đa", cách được chọn, người duyệt đều do máy chủ trả (server/hoan/duLieu.js docDon); máy chủ kiểm lại mọi thứ.
 */
import { boMaGhi } from './maGhi.js';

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

/** Form hộp mới; `maMoi` cho mã lượt bấm (CHONG-TRUNG-1) — hộp đưa vào maTreo.lay: mã còn treo của đơn, không thì mã mới (soMaTreo). */
export const formMoi = (du, maMoi) => ({ so: '', ly_do: '', cach: du.cach[0], so_tk: '', ngan_hang: '', ten_tk: '',
  nguoi_duyet: du.nguoi_duyet?.[0]?.username || '', pin: '', ma_gui: maMoi() });

/** Ô còn thiếu → lời; đủ → null. KHÔNG so với trần — máy chủ quyết (VUOT_TRAN). Dạng số tài khoản cũng do máy chủ kiểm. */
export function thieuGi(f, du, laChu) {
  if (!docSoTien(f.so)) return 'Gõ số tiền hoàn (vd 25.000)';
  if (!f.ly_do.trim()) return 'Ghi lý do hoàn';
  if (f.cach === 'chuyen_khoan' && !f.so_tk.trim()) return 'Gõ số tài khoản của khách';
  if (f.cach === 'chuyen_khoan' && !f.ngan_hang.trim()) return 'Gõ tên ngân hàng của khách';
  if (laChu && !f.pin) return laChu === 'pin_duyet' ? 'Gõ PIN duyệt của bạn' : 'Gõ PIN chủ quán';
  if (!laChu && !f.nguoi_duyet) return 'Chọn người duyệt';
  return null;
}

/** laChu: false = gửi duyệt · true / 'pin' = chủ quán làm thẳng (PIN chủ quán) · 'pin_duyet' = quản lý được trao "Hoàn tiền làm thẳng" (PIN duyệt — QUYEN-THEM-1). */
export function thanXin(f, orderId, laChu) {
  return { order_id: orderId, so_tien: docSoTien(f.so), cach: f.cach, ly_do: f.ly_do, ma_gui: f.ma_gui,
    ...(f.cach === 'chuyen_khoan' ? { tai_khoan: { so_tk: f.so_tk, ngan_hang: f.ngan_hang, ten: f.ten_tk } } : {}),
    ...(laChu === 'pin_duyet' ? { pin_duyet: f.pin } : laChu ? { pin: f.pin } : { nguoi_duyet: f.nguoi_duyet }) };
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
 * Mã lượt bấm còn TREO theo ĐƠN (khuôn api.ghiTien — CHONG-TRUNG-1), ở sổ `kho` ({ doc, luu } — màn truyền sổ phiên của api.js: còn sau F5 / hộp bị gỡ
 * giữa chừng). `truoc`: ĐÁNH DẤU treo TRƯỚC khi gửi (→ mã này đã treo từ trước chưa). `sau`: bỏ / giữ theo CHÍNH luật của ghiTien (maGhi.js boMaGhi).
 * Hộp mở lại của đơn đó dùng LẠI mã (`lay`).
 */
export function soMaTreo(kho) {
  const k = 'hoan:';
  const dat = (id, ma) => { const { [k + id]: _, ...con } = kho.doc(); kho.luu(ma ? { ...con, [k + id]: { ma, chuaRo: true } } : con); };
  return {
    lay: (id, maMoi) => kho.doc()[k + id]?.ma || maMoi(),
    truoc: (id, ma) => { const cu = kho.doc()[k + id]?.ma === ma; dat(id, ma); return cu; },
    sau: (id, ma, loi, cu) => { if (boMaGhi(loi, cu)) dat(id, null); },
  };
}

/** Lượt gửi hộp hoàn → việc của hộp: bo_qua · da_dung (409 — lần trước ĐÃ ghi: đóng hộp, tải lại) · loi · trung (máy chủ: ĐÃ ghi từ lần bấm trước,
 *  không ghi thêm — CHONG-TRUNG-1 Câu 4 B: câu vàng, KHÔNG báo "Đã hoàn", hộp mở, lần bấm sau mã MỚI) · xong. */
export const xetTraLoi = (r) => (r.boQua ? 'bo_qua' : r.loi?.code === 'KHOA_GUI_DA_DUNG' ? 'da_dung' : r.loi ? 'loi' : r.kq?.trung ? 'trung' : 'xong');
/** Chỉ chỗ xem lần trước: tab Cần duyệt nhân viên không mở được (Viec/index.jsx tabDau), yêu cầu chỉ hiện cho người duyệt được chọn + chủ quán (viec/duLieu.js CHON). */
export const XEM_DA_HOAN = 'Xem mục "Đã hoàn" của đơn — yêu cầu chưa duyệt chỉ người duyệt được chọn và chủ quán thấy (Việc › Cần duyệt)';

/** Gửi hộp hoàn: một lượt một lúc (motLuot) với thân thanXin. */
export const taoGui = (goi) => motLuot((f, orderId, laChu) => goi(thanXin(f, orderId, laChu)));

/** MỘT lần bấm gửi của hộp hoàn — CẢ trình tự (bài thử gọi thật): đánh dấu mã treo TRƯỚC → gửi → bỏ / giữ mã → việc của hộp. h = việc của màn (setState,
 *  báo, đóng…); h.cauDaGhi = câu `trung` chung của api.js (CHONG-TRUNG-1 Câu 4 B); h.taiLai = đọc lại khoản / trần của đơn. */
export async function bamGui(h, f, du, order, laChu) {
  if (thieuGi(f, du, laChu)) return;
  h.dang(true); h.loi(''); h.vang('');
  const cu = h.maTreo.truoc(order.id, f.ma_gui);
  const r = await h.gui(f, order.id, laChu);
  const viec = xetTraLoi(r);
  if (viec === 'bo_qua') return;   // lần bấm trước chưa xong — giữ nguyên trạng thái khoá
  h.maTreo.sau(order.id, f.ma_gui, r.loi, cu);
  h.dang(false);
  if (viec === 'da_dung') { h.baoLoi('Lần hoàn trước của đơn này ĐÃ ghi', XEM_DA_HOAN); return h.dong(); }
  if (viec === 'loi') return h.loi(h.lyDoLoi(r.loi));
  if (viec === 'trung') { h.maGui(h.maMoi()); h.taiLai(); return h.vang(await h.cauDaGhi(null, `${XEM_DA_HOAN}. Hoàn THÊM thì bấm lần nữa.`)); }
  const x = r.kq.hoan;
  if (x) h.baoXong(`Đã hoàn ${tien(x.so_tien)} ${(TEN_CACH[x.cach] || '').toLowerCase()} — đơn ${order.code}${x.cach === 'tien_mat' ? `${du.ho_khac ? ` · lấy tiền từ khay ${du.ho_khac.ten}` : ''} · bấm "In phiếu chi" ở dòng khoản` : ''}`);
  else h.baoXong(`Đã gửi ${du.nguoi_duyet.find((n) => n.username === f.nguoi_duyet)?.ten || f.nguoi_duyet} duyệt hoàn ${tien(docSoTien(f.so))} — duyệt xong tiền mới ra`);
  h.xong();
}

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
