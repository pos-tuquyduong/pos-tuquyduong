/**
 * KHO-THE-1 A3 / A4 — khối "Nhập" của thẻ nguyên liệu (dùng cho "+ Nhập" của thẻ đang có VÀ "Đang có sẵn" khi thêm mới): số · đơn vị (chip) · giá THEO
 * đơn vị đang chọn (vd đ / gói) · hạn (số ngày → hiện ra ngày) · nhà cung cấp. Dòng xem trước "→ máy ghi 1.000 g · 120.000 đ/kg" chỉ để nhìn — gửi đi
 * là số + đơn vị đã gõ (dongNhap), MÁY CHỦ tự đổi số và giá về đơn vị lưu (không tin số màn đã đổi). Khối chỉ vẽ ô; nút Lưu do màn chứa nó giữ.
 * KHO-DON-VI-2 B3: ô số là ô lượng chung (OSoLuong) — gõ "1,5", "1kg" (đơn vị gõ thắng, chip + giá đổi theo); dongNhap gửi SỐ đã đọc.
 */
import ChonDonVi from './ChonDonVi';
import ChonCo from './ChonCo';
import { so, tien, giaKhiDoiDonVi } from './chung';
import { congNgay } from '../../utils/ngayVN';   // giờ VN: chỉ ngayVN.js đụng Date
import OSoLuong from '../../components/OSoLuong';
import { docSoLuong, chipTheoGo, ghiChuSo } from '../../utils/soLuong.js';

/** Thẻ đang có: điền sẵn theo lô trước (máy chủ gửi lo_truoc); đơn vị lô trước không còn → đơn vị hiện. */
export const oNhapMoi = (ds, truoc) => ({ so: '', dv: (truoc && ds.some((d) => d.don_vi === truoc.don_vi) ? truoc.don_vi : ds[0]?.don_vi) || '',
  gia: truoc?.don_gia == null ? '' : String(truoc.don_gia), han: truoc?.han_ngay == null ? '' : String(truoc.han_ngay), ncc: truoc?.nha_cung_cap_id ?? null });
const docNhap = (f, ds) => docSoLuong(f.so, { don_vi_chon: ds }, f.dv);
/** Ô đã gõ → dòng gửi máy chủ (số đã đọc + đơn vị; giá theo CHIP — chip luôn theo đơn vị gõ). */
export const dongNhap = (f, ds) => { const k = docNhap(f, ds);
  return { so: k.so, don_vi: k.don_vi, ...(f.gia !== '' && { gia: Number(f.gia), don_vi_gia: f.dv }), ...(f.han !== '' && { han_ngay: Number(f.han) }) }; };
export const nhapHopLe = (f, ds) => { const k = docNhap(f, ds); return k.so > 0 && k.don_vi === f.dv && ds.some((d) => d.don_vi === f.dv) && (f.gia === '' || Number(f.gia) >= 0)
  && (f.han === '' || (Number.isInteger(Number(f.han)) && Number(f.han) >= 1)); };
const ddmm = (ngay) => `${ngay.slice(8, 10)}.${ngay.slice(5, 7)}`;

export default function KhoiNhapLo({ f, doi, ds, donViLuu, homNay, nccDs, themDuoc, nguyenLieuId, onThemNcc, onThemDv }) {
  const d = ds.find((x) => x.don_vi === f.dv);
  const hien = ds[0];
  const k = docNhap(f, ds);
  const luu = d && k.so > 0 ? k.so_luu : null;
  return (
    <div className="kho-khoi-nhap">
      <div className="kho-dong">
        <OSoLuong aria-label="Số nhập" placeholder="Số" nl={{ don_vi_chon: ds }} macDinh={f.dv} xemTruoc={false} value={f.so}
          onChange={(v, kq) => { const dv = chipTheoGo(kq, f.dv); doi({ so: v, ...(dv !== f.dv && { dv, gia: giaKhiDoiDonVi(f.gia, ds, f.dv, dv) }) }); }} />
        <ChonDonVi ds={ds} value={f.dv} onChange={(v) => doi({ dv: v, gia: giaKhiDoiDonVi(f.gia, ds, f.dv, v) })} themDuoc={themDuoc} nguyenLieuId={nguyenLieuId}
          onThem={onThemDv && ((x) => { onThemDv(x); doi({ dv: x.don_vi, gia: giaKhiDoiDonVi(f.gia, [...ds, x], f.dv, x.don_vi) }); })} />
      </div>
      <p className="kho-ghi-chu-so">{ghiChuSo(true)}</p>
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
