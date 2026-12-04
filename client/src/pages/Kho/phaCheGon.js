/**
 * PHA-CHE-GON-1 — phần TÍNH THUẦN của màn Kho › Pha chế (bài thử thu_PHACHEGON1 gọi thật). Không quy tắc nghiệp vụ mới: số cần làm / tối đa / mẻ do máy chủ
 * tính (GET /kho/pha-che); ở đây chỉ XẾP nhóm, NHÂN lượng theo số đang nhập và nêu tên thứ thiếu — chỉ để HIỆN, máy chủ vẫn tự chặn (409) khi ghi phiếu.
 * `chon` = { san_pham_id: chuỗi ô nhập } (món nồi: số NỒI); thiếu khoá / rỗng / không phải số dương = 0 = không làm.
 */
import { boDau, raHien } from './chung';

export const SAI_SO = 1e-9;
/** Món nồi: ô nhập là số nồi → số phần gửi máy chủ = nồi × mỗi mẻ ra. */
export const soGuiCua = (m, n) => (m.me_ra ? n * m.me_ra : n);
export const toiDaNhap = (m) => (m.toi_da == null ? null : m.me_ra ? Math.floor(m.toi_da / m.me_ra + SAI_SO) : m.toi_da);
export const donVi = (m) => (m.me_ra ? 'nồi' : 'phần');
/** Số đang nhập của món: dương → số đó, còn lại (rỗng, 0, âm, chữ) → 0. */
export const soDang = (chon, m) => { const n = Number(chon[m.san_pham_id]); return n > 0 ? n : 0; };

/** Mở màn: tự điền số cần làm (món nồi làm tròn LÊN số nồi); món chưa có công thức không điền. */
export const tuDien = (mon) => Object.fromEntries(mon.filter((m) => m.can_lam > 0 && m.co_cong_thuc)
  .map((m) => [m.san_pham_id, String(m.me_ra ? Math.ceil(m.can_lam / m.me_ra) : m.can_lam)]));

/** Ba nhóm: canLam (có công thức, định mức > 0, cần làm > 0 HOẶC đang nhập > 0, xếp cần làm giảm dần) · daDu (còn lại của món đủ điều kiện) ·
 *  chuaLam [{ m, lyDo: 'cong_thuc' | 'muc' }] (chưa công thức, hoặc chưa đặt mức cần giữ). Mỗi món đúng một nhóm. */
export function chiaNhom(mon, chon) {
  const r = { canLam: [], daDu: [], chuaLam: [] };
  for (const m of mon) {
    if (!m.co_cong_thuc) r.chuaLam.push({ m, lyDo: 'cong_thuc' });
    else if (!(m.dinh_muc > 0)) r.chuaLam.push({ m, lyDo: 'muc' });
    else if (m.can_lam > 0 || soDang(chon, m) > 0) r.canLam.push(m);
    else r.daDu.push(m);
  }
  r.canLam.sort((a, b) => b.can_lam - a.can_lam);
  return r;
}

/** Món gửi phiếu xuất: chỉ số > 0 — số 0 không gửi. */
export const monGui = (mon, chon) => mon.map((m) => ({ m, n: soDang(chon, m), so_phan: soGuiCua(m, soDang(chon, m)) })).filter((x) => x.n > 0);

/** Tên các nguyên liệu mà `n` (nồi / phần) của món này vượt tồn — kho: Map khoa → { ten, ton }. Chỉ để hiện. */
export const tenThieu = (m, n, kho) => {
  const sp = soGuiCua(m, n);
  return sp > 0 ? m.mot_phan.filter((d) => d.luong * sp > Number(kho.get(d.khoa)?.ton ?? 0) + SAI_SO).map((d) => kho.get(d.khoa)?.ten || d.khoa) : [];
};

const gon = (x) => Number(x.toFixed(6));   // bỏ đuôi lỗi số thực (0,06 / 0,001 …)

/** Bảng nguyên liệu của `n` (nồi / phần) — n = 0 thì cho 1 phần. Số theo đơn vị HIỆN. → { so_phan, tieuDe, dong: [{ ten, can, co, don_vi, thieu }] } */
export function bangNhan(m, n, kho) {
  const soPhan = n > 0 ? soGuiCua(m, n) : 1;
  const dong = m.mot_phan.map((d) => {
    const k = kho.get(d.khoa);
    return { ten: k?.ten || d.khoa, can: gon(raHien(d.luong * soPhan, k?.he_so_doi)), co: gon(raHien(Number(k?.ton ?? 0), k?.he_so_doi)), don_vi: k?.don_vi || '',
      thieu: d.luong * soPhan > Number(k?.ton ?? 0) + SAI_SO };
  });
  const noi = m.me_ra && n > 0 ? `${n} nồi = ` : '';
  const me = m.me_ra ? ` (1 nồi ra ${m.me_ra} phần${m.me_ghi ? ` · ${m.me_ghi}` : ''})` : '';   // ghi chú mẻ của chủ quán (vd "đun 30 phút") không mất
  return { so_phan: soPhan, tieuDe: `Nguyên liệu cho ${noi}${soPhan} phần${me}`, dong };
}

/** Sổ cách pha: lọc theo tên (bỏ dấu, không phân biệt hoa thường, khớp ở bất cứ đâu trong tên). Ô tìm trống → đủ. */
export const locSo = (ds, tu) => {
  const t = boDau(tu).trim();
  return t ? ds.filter((m) => boDau(m.ten).includes(t)) : ds;
};
