/**
 * KHO-DON-VI-2 B2 / lời dặn chủ quán 05.12 11:18 — ô lượng DÙNG CHUNG của Kho: ô chữ (gõ "1,5kg", "1.500", "2l"), dòng xem trước "→ máy ghi 1.500 g"
 * (lỗi → chữ đỏ, màn chứa ô tự khoá nút Lưu bằng docSoLuong), rời ô → ô hiện lại số đã hiểu ("10.000 g"; ô có chip chỉ hiện số). onChange(chữ, kết quả đọc).
 * nl = dòng có don_vi_luu / don_vi_hien / he_so_doi hoặc don_vi_chon; macDinh = chip đang chọn (không chip → đơn vị hiện).
 */
import { docSoLuong, hienLai, soViet, dvHienCua } from '../utils/soLuong.js';
import LoiO from './LoiO';

export default function OSoLuong({ value, onChange, nl, macDinh, xemTruoc = true, className = 'input kho-hep', ...khac }) {
  const k = docSoLuong(value, nl, macDinh);
  return (
    <span className="kho-o-so-luong">
      <input {...khac} className={className} type="text" inputMode="decimal" autoComplete="off" value={value ?? ''} aria-invalid={!!k.loi}
        onChange={(e) => onChange(e.target.value, docSoLuong(e.target.value, nl, macDinh))}
        onBlur={() => { const t = hienLai(value, nl, macDinh); if (t !== value) onChange(t, k); }} />
      {k.loi ? <LoiO loi={k.loi} /> : xemTruoc && k.so_hien != null && <span className="kho-nho kho-xem-truoc">→ máy ghi {soViet(k.so_hien)} {dvHienCua(nl)}</span>}
    </span>
  );
}
