/**
 * BAO-1a + TB-XEP-1 — kho thông báo (thuần JS, không React): mọi màn gọi baoXong / baoLoi / baoGoc, ThongBao.jsx vẽ. MỖI LOẠI MỘT CHỖ:
 *  · giữa dưới — báo thao tác vừa làm (baoXong xanh tự ẩn TG_TU_AN ms; baoLoi đỏ đứng tới khi ×). CHỈ MỘT: cái mới thay cái cũ.
 *  · góc phải trên — thẻ baoGoc (đơn App · ship · việc · duyệt): tối đa TOI_DA_THE thẻ hiện, dư thì "+n"; tự ẩn sau TG_THE_AN ms,
 *    RIÊNG loại LOAI_GIU (đơn App, cần duyệt) đứng tới khi bấm.
 *  · trên cùng — dải (trạm in, Ahamove, mất mạng): chỉ dải nặng nhất hiện, còn lại "(+n lỗi khác)".
 *  · 🔔 — sổ HÔM NAY (giờ VN) của thẻ góc + lỗi đỏ, lưu theo máy; cái đã ẩn vẫn xem lại được.
 */
import { ngayVN, hienGio } from '../utils/ngayVN.js';   // đuôi .js: bài thử nạp bằng Node ESM

export const TG_TU_AN = 4000;
export const TOI_DA = 1;   // giữa dưới: một cái
export const TG_THE_AN = 8000;
export const TOI_DA_THE = 3;
export const TOI_DA_SO = 50;   // sổ 🔔 giữ tối đa ngần này dòng mỗi ngày
export const LOAI_GOC = ['app', 'ship', 'viec', 'duyet'];
const LOAI_GIU = ['app', 'duyet'];   // đứng tới khi bấm
const KHOA_SO = 'thong_bao_lich_su';

let ds = [];
let dem = 0;
const nghe = new Set();
const hen = new Map();

// Báo cho màn vẽ ở lượt microtask kế tiếp: có màn gọi baoLoi từ trong hàm cập nhật state (setCart(...)) — báo ngay sẽ cập nhật ThongBao giữa lúc đang vẽ màn khác.
let dangHen = false;
const phat = () => {
  if (dangHen) return;
  dangHen = true;
  queueMicrotask(() => { dangHen = false; for (const f of nghe) f(); });
};

export function dangKy(f) { nghe.add(f); return () => nghe.delete(f); }
export function laySnapshot() { return ds; }

const docMay = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const ghiMay = (k, v) => { try { localStorage.setItem(k, v); } catch { /* trình duyệt chặn / đầy — sổ vẫn đúng trong bộ nhớ */ } };
let dongHo = () => new Date();
/** Chỉ cho bài thử: đồng hồ giả để dựng ngày VN ≠ ngày UTC. */
export function datDongHo(f) { dongHo = f; }

// ── giữa dưới ──
export function bo(id) {
  clearTimeout(hen.get(id)); hen.delete(id);
  ds = ds.filter((t) => t.id !== id);
  phat();
}

function them(loai, tieuDe, lyDo) {
  // Cùng một câu đang hiện thì không chất thêm (bấm liên tục "hết hàng" không đẩy các thông báo khác ra); xanh thì tính lại giờ ẩn.
  const trung = ds.find((t) => t.loai === loai && t.tieuDe === tieuDe && t.lyDo === (lyDo || ''));
  if (trung) {
    if (loai === 'xong') { clearTimeout(hen.get(trung.id)); hen.set(trung.id, setTimeout(() => bo(trung.id), TG_TU_AN)); }
    return trung.id;
  }
  const id = ++dem;
  // Chỗ giữa dưới chỉ có TOI_DA cái: cái mới thay cái cũ (lỗi đỏ bị thay vẫn xem lại được ở 🔔).
  for (const cu of ds) { clearTimeout(hen.get(cu.id)); hen.delete(cu.id); }
  ds = [{ id, loai, tieuDe, lyDo: lyDo || '' }].slice(0, TOI_DA);
  if (loai === 'xong') hen.set(id, setTimeout(() => bo(id), TG_TU_AN));
  if (loai === 'loi') ghiSo({ loai: 'loi', tieuDe, lyDo: lyDo || '' });
  phat();
  return id;
}

/** Báo xong: nói rõ đã làm gì, vd baoXong('Đã lưu khách Nguyễn Thị Hoa'). */
export const baoXong = (chu) => them('xong', String(chu ?? '').trim() || 'Đã xong');

/** Báo lỗi: tiêu đề = việc không làm được; lý do = câu máy chủ trả hoặc cách sửa. Không tự ẩn. */
export const baoLoi = (tieuDe, lyDo) => them('loi', tieuDe, lyDo);

const KY_THUAT = /^(HTTP \d+|Failed to fetch|NetworkError|TypeError|SyntaxError|Unexpected token|Load failed)|stack|at \w+ \(/i;

const CAU_CHUNG = 'Thử lại; vẫn lỗi thì báo chủ quán.';

/** Lý do cho người dùng: lấy câu máy chủ trả; trống hoặc chữ kỹ thuật → câu chung. */
export function lyDoLoi(err) {
  const s = String((err && (err.error || err.message)) || (typeof err === 'string' ? err : '') || '').trim();
  return !s || KY_THUAT.test(s) ? CAU_CHUNG : s;
}

/** Gọi ngắn khi bắt lỗi: baoLoiTu('lưu khách', err) → "Chưa lưu khách được" + lý do. */
export const baoLoiTu = (viec, err) => baoLoi(`Chưa ${viec} được`, lyDoLoi(err));

// ── 🔔 sổ hôm nay ──
const SO_RONG = [];
let so = { ngay: '', ds: [] };

/** Đọc lại sổ từ bộ nhớ máy (chữ rác / thiếu → rỗng, không ném). */
export function napLichSu() {
  try {
    const x = JSON.parse(docMay(KHOA_SO) || 'null');
    so = x && typeof x.ngay === 'string' && Array.isArray(x.ds) ? x : { ngay: '', ds: [] };
  } catch { so = { ngay: '', ds: [] }; }
  // id dòng sổ lấy từ bộ đếm `dem` (về 0 mỗi lần tải lại trang) mà sổ nạp lại mang id cũ → đặt bộ đếm LỚN HƠN mọi id đã nạp, không thì hai dòng trùng id (key React trùng).
  for (const x of so.ds) if (Number.isFinite(x?.id) && x.id > dem) dem = x.id;
  phat();
}
napLichSu();

/** Sổ HÔM NAY (giờ VN), mới nhất trên; sang ngày VN khác thì rỗng (không đọc giờ UTC / đồng hồ điện thoại trần). */
export const layLichSu = () => (so.ngay === ngayVN(dongHo()) ? so.ds : SO_RONG);
export const soChuaXem = () => layLichSu().filter((x) => !x.xem).length;

function ghiSo(m) {
  const hom = ngayVN(dongHo());
  const cu = so.ngay === hom ? so.ds : [];
  const gio = hienGio(dongHo(), { hour: '2-digit', minute: '2-digit' });
  so = { ngay: hom, ds: [{ id: ++dem, gio, xem: false, toi: '', lyDo: '', ...m }, ...cu].slice(0, TOI_DA_SO) };
  ghiMay(KHOA_SO, JSON.stringify(so));
}

export function danhDauDaXem() {
  if (!soChuaXem()) return;
  so = { ngay: so.ngay, ds: so.ds.map((x) => ({ ...x, xem: true })) };
  ghiMay(KHOA_SO, JSON.stringify(so));
  phat();
}

// ── góc phải trên: thẻ ──
let the = [];   // mới nhất đứng đầu; gồm cả thẻ dư (chưa tới lượt hiện)

export const layThe = () => the;
export const theHien = (ds_) => ({ hien: ds_.slice(0, TOI_DA_THE), them: Math.max(0, ds_.length - TOI_DA_THE) });

export function boThe(id) {
  clearTimeout(hen.get('the' + id)); hen.delete('the' + id);
  the = the.filter((t) => t.id !== id);
  phat();
}

// ── Bán hàng: KHÔNG thẻ nổi — cùng dữ liệu `the`, vẽ thành MỘT viên trong thanh tiêu đề (chủ quán chọn phương án c, 06.12) ──
const DUONG_BAN_HANG = '/';
/** MỘT vị từ cho "đang ở Bán hàng" — thẻ góc ẩn VÀ viên hiện đều hỏi hàm này (hai chỗ tự so chuỗi sẽ lệch nhau, K4). */
export const laManBanHang = (duong) => duong === DUONG_BAN_HANG;
/** Viên hiện cái quan trọng nhất: loại đứng-tới-khi-bấm (đơn App / cần duyệt) trước, không có thì cái mới nhất; `them` = số cái còn lại ("+n"). */
export function chonVien(cacThe) {
  if (!cacThe.length) return { the: null, them: 0 };
  return { the: cacThe.find((t) => LOAI_GIU.includes(t.loai)) || cacThe[0], them: cacThe.length - 1 };
}
/** Viên chỉ có khi CÓ chỗ gắn (hàng tiêu đề Bán hàng) VÀ có thông báo — createPortal(…, null) ném lỗi, làm sập cả Layout. */
export const coChoVien = (hang, chon) => Boolean(hang && chon);
/** Hàng tiêu đề mang `data-co-vien` khi có viên (điện thoại nhường chỗ chữ tiêu đề); trả hàm gỡ dấu. */
export function ganDauVien(hang, co) {
  if (!co || !hang) return undefined;
  hang.setAttribute('data-co-vien', '');
  return () => hang.removeAttribute('data-co-vien');
}
/** Bấm cái 🔔 đang HIỆN (máy tính: thanh trái; điện thoại: nút nổi) trong `dsNut` (các nút `.chuong-nut`); không cái nào hiện → không bấm. */
export function bamChuongDangHien(dsNut) {
  for (const e of dsNut) if (e.offsetParent !== null) { e.click(); return true; }
  return false;
}

/** Bấm một thẻ / một dòng 🔔: có đường dẫn thì mở đúng chỗ (dieuHuong = navigate của router). */
export function moToi(muc, dieuHuong) { if (muc?.toi) dieuHuong(muc.toi); }
/** Bấm thẻ góc: bỏ thẻ (thẻ đơn App đứng tới khi bấm) rồi mở đúng chỗ. */
export function moThe(t, dieuHuong) { boThe(t.id); moToi(t, dieuHuong); }

const henThe = (id) => { clearTimeout(hen.get('the' + id)); hen.set('the' + id, setTimeout(() => boThe(id), TG_THE_AN)); };

/** Thẻ góc phải: baoGoc({ loai: 'app' | 'ship' | 'viec' | 'duyet', tieuDe, toi?: đường dẫn mở khi bấm, giu?: true = đứng tới khi bấm }).
 *  Loại lạ / thiếu tiêu đề → null (không ném: nguồn báo hỏng không được làm hỏng màn). */
export function baoGoc({ loai, tieuDe, toi, giu } = {}) {
  const chu = String(tieuDe ?? '').trim();
  if (!LOAI_GOC.includes(loai) || !chu) return null;
  const giuMai = giu ?? LOAI_GIU.includes(loai);
  const trung = the.find((t) => t.loai === loai && t.tieuDe === chu);
  if (trung) { if (!giuMai) henThe(trung.id); return trung.id; }
  const id = ++dem;
  the = [{ id, loai, tieuDe: chu, toi: toi || '' }, ...the];
  if (!giuMai) henThe(id);
  ghiSo({ loai, tieuDe: chu, toi: toi || '' });
  phat();
  return id;
}

// ── trên cùng: dải ──
let dai = { ds: [], moHet: false };   // ds: [{ id, nang }] theo thứ tự đăng ký

export const layDai = () => dai;

export function datDai(id, nang) {
  const cu = dai.ds.find((d) => d.id === id);
  if (cu && cu.nang === nang) return;   // cùng mức: không đổi tham chiếu (tránh vòng vẽ lại)
  dai = { ...dai, ds: cu ? dai.ds.map((d) => (d.id === id ? { id, nang } : d)) : [...dai.ds, { id, nang }] };
  phat();
}

/** Đăng ký dải `id` mức `nang`; trả hàm gỡ (dùng thẳng làm kết quả của useEffect trong DaiTren — tách ra để bài thử chạy được mà không cần trình duyệt). */
export function dangKyDai(id, nang) { datDai(id, nang); return () => goDai(id); }

export function goDai(id) {
  if (!dai.ds.some((d) => d.id === id)) return;
  const con = dai.ds.filter((d) => d.id !== id);
  dai = { ds: con, moHet: dai.moHet && con.length > 1 };
  phat();
}

export function bamMoHet() { dai = { ...dai, moHet: !dai.moHet }; phat(); }

/** Dải `id` có hiện không? Chỉ dải nặng nhất (hoà → đăng ký trước); `them` = số dải còn lại, chỉ ghi ở dải đầu. Chưa đăng ký → hiện (vẽ một mình). */
export function chonDai(d, id) {
  const dau = d.ds.reduce((a, x) => (!a || x.nang > a.nang ? x : a), null);
  if (!d.ds.some((x) => x.id === id)) return { hien: true, dau: false, them: 0 };
  const laDau = dau.id === id;
  return { hien: laDau || d.moHet, dau: laDau, them: laDau ? d.ds.length - 1 : 0 };
}

// ── mất mạng: nhiều nguồn (trình duyệt báo offline; lần hỏi trạm in lỗi MAT_KET_NOI) — hết khi MỌI nguồn hết ──
const nguonMang = new Set();
let mat = false;
export const layMang = () => mat;
export function datMang(nguon, co) {
  if (co) nguonMang.add(nguon); else nguonMang.delete(nguon);
  if (mat === nguonMang.size > 0) return;
  mat = nguonMang.size > 0;
  phat();
}
