/**
 * KHO-THE-1 A3 / A4 — khối "Nhập" của thẻ nguyên liệu (dùng cho "+ Nhập" của thẻ đang có VÀ "Đang có sẵn" khi thêm mới): số · đơn vị (chip) · giá THEO
 * đơn vị đang chọn (vd đ / gói) · hạn (số ngày → hiện ra ngày) · nhà cung cấp. Dòng xem trước "→ máy ghi 1.000 g · 120.000 đ/kg" chỉ để nhìn — gửi đi
 * là số + đơn vị đã gõ (dongNhap), MÁY CHỦ tự đổi số và giá về đơn vị lưu (không tin số màn đã đổi). Khối chỉ vẽ ô; nút Lưu do màn chứa nó giữ.
 */
import ChonDonVi from './ChonDonVi';
import ChonCo from './ChonCo';
import { so, tien, giaKhiDoiDonVi } from './chung';
import { congNgay } from '../../utils/ngayVN';   // giờ VN: chỉ ngayVN.js đụng Date

/** Thẻ đang có: điền sẵn theo lô trước (máy chủ gửi lo_truoc); đơn vị lô trước không còn → đơn vị hiện. */
export const oNhapMoi = (ds, truoc) => ({ so: '', dv: (truoc && ds.some((d) => d.don_vi === truoc.don_vi) ? truoc.don_vi : ds[0]?.don_vi) || '',
  gia: truoc?.don_gia == null ? '' : String(truoc.don_gia), han: truoc?.han_ngay == null ? '' : String(truoc.han_ngay), ncc: truoc?.nha_cung_cap_id ?? null });
/** Ô đã gõ → dòng gửi máy chủ (số + đơn vị đã gõ; giá theo CHÍNH đơn vị đó). */
export const dongNhap = (f) => ({ so: f.so, don_vi: f.dv, ...(f.gia !== '' && { gia: Number(f.gia), don_vi_gia: f.dv }), ...(f.han !== '' && { han_ngay: Number(f.han) }) });
export const nhapHopLe = (f, ds) => Number(f.so) > 0 && ds.some((d) => d.don_vi === f.dv) && (f.gia === '' || Number(f.gia) >= 0)
  && (f.han === '' || (Number.isInteger(Number(f.han)) && Number(f.han) >= 1));
const ddmm = (ngay) => `${ngay.slice(8, 10)}.${ngay.slice(5, 7)}`;

export default function KhoiNhapLo({ f, doi, ds, donViLuu, homNay, nccDs, themDuoc, nguyenLieuId, onThemNcc, onThemDv }) {
  const d = ds.find((x) => x.don_vi === f.dv);
  const hien = ds[0];
  const luu = d && Number(f.so) > 0 ? Number(f.so) * d.so_luu : null;
  return (
    <div className="kho-khoi-nhap">
      <div className="kho-dong">
        <input className="input kho-hep" type="number" min="0" step="any" inputMode="decimal" aria-label="Số nhập" placeholder="Số" value={f.so} onChange={(e) => doi({ so: e.target.value })} />
        <ChonDonVi ds={ds} value={f.dv} onChange={(v) => doi({ dv: v, gia: giaKhiDoiDonVi(f.gia, ds, f.dv, v) })} themDuoc={themDuoc} nguyenLieuId={nguyenLieuId}
          onThem={onThemDv && ((x) => { onThemDv(x); doi({ dv: x.don_vi, gia: giaKhiDoiDonVi(f.gia, [...ds, x], f.dv, x.don_vi) }); })} />
      </div>
      <div className="kho-dong">
        <label className="kho-nho">Giá <input className="input kho-hep" type="number" min="0" step="1" inputMode="numeric" aria-label={`Giá đồng mỗi ${f.dv}`}
          value={f.gia} onChange={(e) => doi({ gia: e.target.value })} /> đ/{f.dv || '…'}</label>
        <label className="kho-nho">Hạn <input className="input kho-hep" type="number" min="1" step="1" inputMode="numeric" aria-label="Hạn dùng (số ngày)" value={f.han}
          onChange={(e) => doi({ han: e.target.value })} /> ngày{homNay && Number(f.han) >= 1 && Number.isInteger(Number(f.han)) && ` → ${ddmm(congNgay(homNay, Number(f.han)))}`}</label>
      </div>
      {luu != null && hien && (
        <div className="kho-nho">→ máy ghi {so(luu / hien.so_luu)} {hien.don_vi}{f.gia !== '' && d && ` · ${tien(Math.round(Number(f.gia) / d.so_luu))}/${donViLuu}`}</div>
      )}
      <div className="kho-nho" style={{ marginTop: '0.4rem' }}>Nhà cung cấp</div>
      <ChonCo ds={nccDs} value={f.ncc} onChange={(v) => doi({ ncc: v })} duong="nha-cung-cap" nhan="Nhà cung cấp" themDuoc={themDuoc} onThem={onThemNcc} />
    </div>
  );
}
