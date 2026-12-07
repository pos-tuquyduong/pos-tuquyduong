/**
 * HUONG-DAN-PHA-1 — ô "Cách pha" của màn sửa món (ngay dưới công thức): nhiều dòng, mỗi dòng một bước. Chỉ vẽ; dữ liệu đi theo nút Lưu chung của SanPham.jsx.
 * Ai vào được màn này đều gõ được (quyền do máy chủ kiểm: cổng sửa món, 403 → thông báo đỏ). Giới hạn (số bước, ký tự mỗi bước) máy chủ trả ở `gioiHan`.
 */
import { buocCuaO } from './chung';

export default function KhoiCachPha({ f, doi, gioiHan }) {
  const buoc = buocCuaO(f.cach_pha);
  const { buoc_toi_da: toiDa, dai_toi_da: dai } = gioiHan || {};
  const quaNhieu = toiDa != null && buoc.length > toiDa;
  const quaDai = dai != null && buoc.some((b) => [...b].length > dai);
  return (
    <div className="card" style={{ padding: '1rem', marginBottom: '0.75rem' }} id="kho-o-cach-pha">
      <h3 className="card-title">Cách pha — chỉ nhân viên thấy</h3>
      <textarea className="input" rows={Math.min(10, Math.max(4, buoc.length + 1))} value={f.cach_pha} onChange={(e) => doi({ cach_pha: e.target.value })}
        aria-label="Cách pha" placeholder={'Mỗi dòng một bước, ví dụ:\nCho đá vào ly\nĐổ 150 ml trà'} />
      <div className={quaNhieu || quaDai ? 'kho-thieu' : 'kho-nho'}>
        {buoc.length}/{toiDa ?? '—'} bước{quaNhieu ? ' — quá nhiều bước' : ''}{quaDai ? ` — có bước dài quá ${dai} ký tự` : ''}
        {' · '}nhân viên xem nhanh ở màn Bán hàng, Đơn App và Pha chế
      </div>
    </div>
  );
}
