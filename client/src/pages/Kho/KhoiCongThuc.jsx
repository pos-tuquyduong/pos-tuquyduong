/**
 * KHO-MON-1 C5 · C6 — khối công thức của màn sửa món (chỉ vẽ; dữ liệu đi theo nút Lưu chung của SanPham.jsx).
 *  - "Công thức cho 1 <bán theo>"; chip Pha khi có đơn / Làm sẵn theo lô (chưa chọn = chưa định lượng — quầy chưa bán được).
 *  - Dòng: tên · ô số (đơn vị hiện) · đơn vị · ✕. "+ Thêm nguyên liệu — gõ tên": nguyên liệu đang dùng + món làm sẵn (thành phần).
 *  - Tính nguyên liệu pha: [−] N [+] → máy chủ triển khai công thức ĐANG SỬA (POST …/trien-khai, cùng tinh.trienKhai) sau khi ngừng gõ — không tính ở màn.
 *  - Không phải chủ quán: mọi ô khoá (máy chủ cũng chặn — 403 CHI_CHU_QUAN).
 *  - KHO-THE-1 C1: gõ tên không thấy → "+ Tạo nguyên liệu mới '<tên>'" (chỉ chủ quán) → chip g · ml · cái → POST /kho/nguyen-lieu (đường thêm của thẻ) →
 *    taiNL (CHỈ danh sách nguyên liệu — phần món đang sửa không bị đặt lại) → thêm dòng công thức. Dòng được LƯU cùng món (máy chủ chỉ cho chủ quán).
 *    C3: khối làm sẵn (hạn, mẻ) + "cho bán khi thiếu" hiện khi `chiTiet` (màn món gập "Thêm chi tiết ▸").
 */
import { useEffect, useMemo, useState } from 'react';
import { X } from 'lucide-react';
import { api } from '../../utils/api';
import { baoXong, baoLoiTu } from '../../components/thongBaoKho.js';
import { boDau, hienLuong, choTaoNL, docDong, coLoiCongThuc } from './chung';
import OSoLuong from '../../components/OSoLuong';   // KHO-DON-VI-2 B3: "0,5" = 0,5 g; "1kg" = 1.000 g
import { ghiChuSo } from '../../utils/soLuong.js';

const CHO_TINH_MS = 400;   // ngừng gõ bấy lâu mới hỏi máy chủ
const SO_GOI_Y = 8;
const CHIP_TAO = ['g', 'ml', 'cái'];

/** Dòng đang sửa → dòng gửi máy chủ (lượng theo đơn vị LƯU). Dùng cho cả Lưu và Tính. Dòng gõ sai → coLoiCongThuc (màn món chặn Lưu). */
export const dongGui = (dong, nlTheo) => dong.flatMap((d) => { const luong = d.id ? docDong(d, nlTheo).so_luu : null;
  return luong > 0 ? [d.loai === 'nl' ? { nguyen_lieu_id: Number(d.id), luong } : { thanh_phan_id: Number(d.id), luong }] : []; });
export { coLoiCongThuc };   // định nghĩa ở chung.js (ghép KHO-TOPPING-HIEN-1: SanPham lấy từ chung — bài thử giả KhoiCongThuc không cần biết)

export default function KhoiCongThuc({ f, doi, chuQuan, nl, dsMon, monDaXoa = [], spId, banTheo, chiTiet = true, taiNL }) {
  const nlTheo = useMemo(() => new Map(nl.map((n) => [n.id, n])), [nl]);
  const monTheo = useMemo(() => new Map(dsMon.map((p) => [p.id, p])), [dsMon]);
  const daXoaTheo = useMemo(() => new Map(monDaXoa.map((p) => [p.id, p.name])), [monDaXoa]);   // XOA-MON-1: CHỈ tra tên thành phần đã xoá — ô gõ thêm vẫn lấy dsMon
  const [tim, setTim] = useState(null);   // null = đóng ô gõ tên
  const [soPhan, setSoPhan] = useState(1);
  const [tinh, setTinh] = useState({ ds: [], loi: '' });
  const [tao, setTao] = useState(null);   // C1: null | đơn vị đang chọn cho nguyên liệu mới
  const [dangTao, setDangTao] = useState(false);
  const gui = useMemo(() => dongGui(f.dong, nlTheo), [f.dong, nlTheo]);

  useEffect(() => {
    if (!gui.length) { setTinh({ ds: [], loi: '' }); return undefined; }
    const t = setTimeout(() => {
      api.post(`/kho/san-pham/${spId || 0}/trien-khai`, { so_phan: soPhan, cong_thuc: gui })
        .then((r) => setTinh({ ds: r.nguyen_lieu, loi: '' })).catch((e) => setTinh({ ds: [], loi: e.message }));
    }, CHO_TINH_MS);
    return () => clearTimeout(t);
  }, [gui, soPhan, spId]);

  const goiY = tim == null ? [] : [
    ...nl.filter((n) => n.dang_dung).map((n) => ({ loai: 'nl', id: n.id, ten: n.ten, dv: n.don_vi_hien || n.don_vi_luu })),
    ...dsMon.filter((p) => p.kieu === 'lam_san' && p.id !== spId).map((p) => ({ loai: 'sp', id: p.id, ten: p.name, dv: `${p.unit || 'phần'} (làm sẵn)` })),
  ].filter((x) => !f.dong.some((d) => d.loai === x.loai && Number(d.id) === x.id) && boDau(x.ten).includes(boDau(tim.trim()))).slice(0, SO_GOI_Y);
  const doiDong = (i, gt) => doi({ dong: f.dong.map((d, j) => (j === i ? { ...d, ...gt } : d)) });
  const taoNL = async () => {
    if (dangTao) return;
    setDangTao(true);
    const ten = tim.trim();
    try {
      const r = await api.post('/kho/nguyen-lieu', { ten, don_vi: tao });
      await taiNL();
      doi((x) => ({ dong: [...x.dong, { loai: 'nl', id: Number(r.id), so: '' }] }));   // hàm cập nhật: không ghi đè ô vừa sửa trong lúc chờ
      baoXong(`Đã tạo nguyên liệu ${ten}`);
      setTim(null); setTao(null);
    } catch (e) {
      baoLoiTu('tạo nguyên liệu', e.code === 'TEN_TRUNG' ? new Error(`Đã có nguyên liệu "${ten}" (có thể đang ngừng dùng) — bật lại ở Kho › Nguyên liệu`) : e);
    } finally { setDangTao(false); }
  };
  const kieuNut = (ma, ten) => (
    <button type="button" className="kho-chip" aria-pressed={f.kieu === ma} disabled={!chuQuan} onClick={() => doi({ kieu: ma })}>{ten}</button>
  );

  return (
    <div className="card kho-cong-thuc" id="kho-o-cong-thuc" style={{ padding: '1rem', marginBottom: '0.75rem' }}>
      <h3 className="card-title">Công thức cho 1 {banTheo || 'phần'}</h3>
      {!chuQuan && <p className="kho-nho">Công thức, cách làm, hạn dùng: chỉ chủ quán sửa.</p>}
      <div className="kho-chip-hang" role="group" aria-label="Cách làm" id="kho-o-cach-lam">
        {kieuNut('pha_tai_cho', 'Pha khi có đơn')}
        {kieuNut('lam_san', 'Làm sẵn theo lô')}
        {f.kieu === 'chua_dinh_luong' && <span className="kho-thieu">Chưa chọn cách làm — quầy chưa bán được</span>}
      </div>
      {f.dong.map((d, i) => {
        const n = d.loai === 'nl' ? nlTheo.get(Number(d.id)) : monTheo.get(Number(d.id));
        return (
          <div key={`${d.loai}:${d.id}`} className="kho-dong">
            <span style={{ flex: 1, minWidth: 0 }}>{d.loai === 'nl' ? n?.ten : n?.name ?? (daXoaTheo.has(Number(d.id)) ? `${daXoaTheo.get(Number(d.id))} (đã xoá)` : '')}</span>
            <OSoLuong className="input kho-o-so" aria-label={`Lượng ${d.loai === 'nl' ? n?.ten : n?.name}`} disabled={!chuQuan} nl={d.loai === 'nl' ? n || {} : {}} xemTruoc={d.loai === 'nl'}
              value={d.so} onChange={(v) => doiDong(i, { so: v })} />
            <span className="kho-nho" style={{ minWidth: '2.5rem' }}>{d.loai === 'nl' ? (n?.don_vi_hien || n?.don_vi_luu || '') : (n?.unit || 'phần')}</span>
            <button type="button" className="btn btn-sm btn-outline" aria-label="Bỏ dòng" disabled={!chuQuan} onClick={() => doi({ dong: f.dong.filter((_, j) => j !== i) })}><X className="ic" size="1em" /></button>
          </div>
        );
      })}
      {!f.dong.length ? <p className="kho-nho">Chưa có nguyên liệu.</p> : <p className="kho-ghi-chu-so">{ghiChuSo(false)}</p>}
      {chuQuan && (tim == null
        ? <button type="button" className="btn btn-sm btn-outline" onClick={() => setTim('')}>+ Thêm nguyên liệu — gõ tên</button>
        : (
          <div>
            <input className="input" autoFocus placeholder="Gõ tên nguyên liệu hoặc món làm sẵn" value={tim} onChange={(e) => { setTim(e.target.value); setTao(null); }} style={{ width: '100%' }} />
            <ul className="kho-goi-y">
              {goiY.map((x) => (
                <li key={`${x.loai}:${x.id}`}><button type="button" onClick={() => { doi({ dong: [...f.dong, { loai: x.loai, id: x.id, so: '' }] }); setTim(null); }}>
                  <span>{x.ten}</span><span className="kho-nho">{x.dv}</span></button></li>
              ))}
              {!goiY.length && !tim.trim() && <li className="kho-nho" style={{ padding: '0.5rem' }}>Gõ tên để tìm.</li>}
              {choTaoNL(tim, nl) && (tao == null
                ? <li><button type="button" onClick={() => setTao(CHIP_TAO[0])}><span>+ Tạo nguyên liệu mới "{tim.trim()}"</span></button></li>
                : <li className="kho-tao-nl">
                  <span className="kho-nho">Đơn vị của "{tim.trim()}":</span>
                  <span className="kho-chip-hang">{CHIP_TAO.map((c) => <button key={c} type="button" className="kho-chip" aria-pressed={tao === c} onClick={() => setTao(c)}>{c}</button>)}</span>
                  <button type="button" className="btn btn-sm btn-primary" disabled={dangTao} onClick={taoNL}>{dangTao ? 'Đang tạo…' : 'Tạo và thêm vào công thức'}</button>
                </li>)}
            </ul>
            <button type="button" className="btn btn-sm btn-outline" onClick={() => { setTim(null); setTao(null); }}>Đóng</button>
          </div>
        ))}
      {chiTiet && f.kieu === 'lam_san' && (
        <div className="kho-form" style={{ marginTop: '0.75rem' }}>
          <label>Hạn dùng thành phẩm (ngày)
            <input className="input" type="number" min="1" step="1" disabled={!chuQuan} value={f.han_ngay} onChange={(e) => doi({ han_ngay: e.target.value })} /></label>
          <label>Mỗi mẻ ra (số đơn vị — trống = không đun theo nồi)
            <input className="input" type="number" min="0" step="any" inputMode="decimal" disabled={!chuQuan} value={f.me_ra} onChange={(e) => doi({ me_ra: e.target.value })} /></label>
          <label>Ghi chú mẻ (vd "+ 5 L nước")
            <input className="input" maxLength={60} disabled={!chuQuan} value={f.me_ghi} onChange={(e) => doi({ me_ghi: e.target.value })} /></label>
        </div>
      )}
      {chiTiet && f.kieu === 'pha_tai_cho' && (
        <label className="kho-cong-tac">
          <input type="checkbox" disabled={!chuQuan} checked={f.cho_ban_thieu} onChange={(e) => doi({ cho_ban_thieu: e.target.checked })} />
          <span><b>Vẫn cho bán khi thiếu nguyên liệu</b><small>Vẫn bán, ghi âm kho, báo đỏ ở Kho › Nguyên liệu</small></span>
        </label>
      )}
      {gui.length > 0 && (
        <div style={{ marginTop: '0.9rem' }}>
          <div className="kho-hang" style={{ alignItems: 'center' }}>
            <b style={{ flex: 1 }}>Tính nguyên liệu pha</b>
            <span className="kho-so-nhap">
              <button type="button" className="btn btn-outline kho-nut-so" aria-label="Bớt" onClick={() => setSoPhan(Math.max(1, soPhan - 1))}>−</button>
              <input className="input kho-o-so" type="number" min="1" step="1" inputMode="numeric" value={soPhan} onChange={(e) => setSoPhan(Math.max(1, Math.floor(Number(e.target.value) || 1)))} />
              <button type="button" className="btn btn-outline kho-nut-so" aria-label="Thêm" onClick={() => setSoPhan(soPhan + 1)}>+</button>
            </span>
            <span>{banTheo || 'phần'}</span>
          </div>
          {tinh.loi && <div className="kho-loi">{tinh.loi}</div>}
          {tinh.ds.map((r) => (
            <div key={r.nguyen_lieu_id} className="kho-dong"><span style={{ flex: 1 }}>{r.ten}</span><b>{hienLuong(r.luong_hien, r.don_vi_hien || r.don_vi_luu)}</b></div>
          ))}
        </div>
      )}
    </div>
  );
}
