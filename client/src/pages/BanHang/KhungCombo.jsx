/**
 * COMBO-1b — khung chọn combo: mỗi ô một hàng nút (mặc định chọn sẵn), dưới món đã chọn là topping của CHÍNH món đó, mua kèm, ghi chú, số lượng.
 * Mở lại từ dòng giỏ để sửa / xoá (có `dong`). Dòng nền xanh lấy số từ POST /orders/tinh-thu của RIÊNG combo này — màn không tự tính tiền.
 * COMBO-1d: `kenh` = { bang, ten } khi bán trên sàn — combo truyền vào đã ở giá sàn; dòng nền xanh cộng từ bảng giá máy chủ dựng, không hỏi tinh-thu (giá quầy).
 */
import { useEffect, useMemo, useState } from 'react';
import { ordersApi } from '../../utils/api';
import { kiemTraThem, loiTinhGia, thanTinhThu, toppingMoi, tpCanTrongGio } from './tinh';
import { cauComboKenh, dongKenh } from './kenh';   // COMBO-1d
import { cauTinhCombo, chonMacDinh, chonMonO, cungMon, khoaChonCombo, luaChonO, nhanLuaChon, phanTrongCombo, thieuMon } from './combo';
import { LuoiTopping, TOPPING_PHAN_MAC_DINH, tonCua, toppingCua } from './KhungChonMon';

const vnd = (n) => (Number(n) || 0).toLocaleString('vi-VN') + 'đ';
const CHUA_BAN = 'Chưa bán được';
const DO_TRE_HOI_MS = 200;   // gom các lần chạm liên tiếp thành một lần hỏi máy chủ

export default function KhungCombo({ combo, dong, sp, gio, khach, hang, giaMon, giaTopping, noi, kenh, onLuu, onXoa, onMuaKem, onDong }) {
  const [chon, setChon] = useState(() => (dong?.chon.length === combo.o.length ? dong.chon : chonMacDinh(combo)));
  const [ghiChu, setGhiChu] = useState(dong?.note || '');
  const [sl, setSl] = useState(dong?.quantity || 1);
  const [bao, setBao] = useState('');
  const [gia, setGia] = useState({ khoa: '', kq: null, loi: '' });

  const theoId = useMemo(() => new Map(sp.map((p) => [p.id, p])), [sp]);
  const dsTopping = sp.filter((p) => p.la_topping);
  const dongMoi = { combo_id: combo.id, combo, product_name: combo.ten, unit_price: combo.gia, quantity: sl, note: ghiChu.replace(/\s+/g, ' ').trim(), topping: [], chon };

  // Hỏi máy chủ giá của riêng combo (khách đang chọn → % hạng). Ghi chú không đổi giá nên không nằm trong khoá.
  const khoa = kenh ? '' : JSON.stringify(thanTinhThu([{ ...dongMoi, note: '' }], khach, ''));
  useEffect(() => {
    if (!khoa) return undefined;
    let huy = false;
    const h = setTimeout(() => {
      ordersApi.tinhThu(JSON.parse(khoa)).then((kq) => { if (!huy) setGia({ khoa, kq, loi: '' }); }, (e) => { if (!huy) setGia({ khoa, kq: null, loi: loiTinhGia(e) }); });
    }, DO_TRE_HOI_MS);
    return () => { huy = true; clearTimeout(h); };
  }, [khoa]);
  const dungKhoa = gia.khoa === khoa;
  const cau = kenh ? cauComboKenh(kenh.bang, dongMoi) : dungKhoa ? cauTinhCombo(gia.kq, combo.cong_hang ? combo.hang_pt?.[hang?.tier_id] : 0) : '';

  // Tồn: món / topping của khung này + các dòng KHÁC trong giỏ không vượt số còn (máy chủ vẫn kiểm lại khi thu).
  const con = (p) => tonCua(p) - tpCanTrongGio(gio, p.id, dong?.key);
  const khoaMon = (id) => { const p = theoId.get(id); return !p ? '' : p.chua_cong_thuc ? CHUA_BAN : con(p) <= 0 ? 'Hết' : ''; };   // chữ trên nút khoá | ''
  const thieu = (ds, n) => thieuMon(ds, n, theoId, con);
  // tang = thêm topping / thêm số lượng: vượt tồn thì không nhận; đổi món / bớt: vẫn nhận, chỉ báo thiếu (bấm Thêm vào giỏ mới chặn)
  const dat = (ds, n, tang = false) => { const l = thieu(ds, n); setBao(l); if (!(l && tang)) { setChon(ds); setSl(n); } };
  const thayO = (i, x) => chon.map((c) => (c.o === i ? x : c));
  const toiDa = (p) => Number(p?.topping_toi_da_phan) || TOPPING_PHAN_MAC_DINH;
  const them = (x, t) => {
    const cu = x.topping.find((y) => y.product_id === t.id);
    if ((cu?.so_phan || 0) >= toiDa(theoId.get(x.product_id))) { setBao(`Tối đa ${toiDa(theoId.get(x.product_id))} phần mỗi topping`); return; }
    dat(thayO(x.o, { ...x, topping: cu ? x.topping.map((y) => (y === cu ? { ...y, so_phan: y.so_phan + 1 } : y)) : [...x.topping, { ...toppingMoi(t), dot: null }] }), sl, true);
  };
  const bot = (x, t) => dat(thayO(x.o, { ...x, topping: x.topping.map((y) => (y.product_id === t.id ? { ...y, so_phan: y.so_phan - 1 } : y)).filter((y) => y.so_phan > 0) }), sl);
  const muaKem = combo.mua_kem.map((id) => theoId.get(id)).filter(Boolean);
  // COMBO-1d: dòng sàn đã ✎ sửa giá — chỉ đổi số lượng / ghi chú thì giữ giá sửa; đổi món / topping thì về giá sàn
  const giuGiaSua = kenh && dong?.gia_sua != null && khoaChonCombo(dong) === khoaChonCombo(dongMoi) ? { gia_sua: dong.gia_sua, sua_boi: dong.sua_boi } : {};
  const luu = () => { const l = thieu(chon, sl); if (l) setBao(l); else onLuu({ ...dongMoi, ...giuGiaSua }); };

  return (
    <div className="bh-lop" onClick={onDong}>
      <div className={`bh-khung bh-khung-combo${noi ? ' bh-noi' : ''}`} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <h3 style={{ margin: 0 }}>{combo.ten}</h3>
          <button className="bh-nut-nho" onClick={onDong} aria-label="Đóng">✕</button>
        </div>
        {combo.o.map((o, i) => {
          const x = chon.find((c) => c.o === i), mon = theoId.get(x.product_id);
          return (
            <div key={i} className="bh-o-combo">
              <div><b>{o.ten}</b>{!o.doi.length && <span className="bh-ghi-chu-ngu"> (cố định)</span>}</div>
              <div className="bh-chip-hang">
                {luaChonO(o).map((d) => {
                  const dangChon = cungMon(x, d), het = dangChon ? '' : khoaMon(d.mon);
                  return (
                    <button key={`${d.mon}|${d.co || ''}`} className={`bh-chip bh-chip-combo${dangChon ? ' bh-chon' : ''}`} disabled={!!het} aria-pressed={dangChon}
                      onClick={() => { if (!dangChon) dat(thayO(i, chonMonO(i, d)), sl); }}>
                      {d.ten}<small>{het || nhanLuaChon(d)}</small>
                    </button>
                  );
                })}
              </div>
              <LuoiTopping tps={toppingCua(mon, dsTopping)} toiDa={toiDa(mon)} cua={x.ten} con={con} giaHang={giaTopping} onThem={(t) => them(x, t)} onBot={(t) => bot(x, t)}
                phanCua={(t) => x.topping.find((y) => y.product_id === t.id)?.so_phan || 0} dangDung={(t) => phanTrongCombo(chon, t.id) * sl} />
            </div>
          );
        })}
        <div className="bh-kq-combo" role="status">{cau || (kenh ? `Combo không còn bán trên ${kenh.ten}` : (dungKhoa && gia.loi) || 'Đang hỏi máy chủ giá…')}</div>
        {muaKem.length > 0 && (
          <div>
            <div className="bh-muc-nho">Mua kèm · giá {kenh ? kenh.ten : 'thường'} như món lẻ</div>
            <div className="bh-chip-hang">
              {muaKem.map((p) => {
                const daCo = gio.filter((m) => m.product_id === p.id).reduce((s, m) => s + m.quantity, 0);
                const loi = kiemTraThem(p, tpCanTrongGio(gio, p.id));   // cùng phép với chạm món — khoá nút luôn, lời báo của trang nằm dưới khung này
                return (
                  <button key={p.id} className="bh-chip bh-chip-combo" disabled={!!loi} title={loi || undefined} onClick={() => onMuaKem(p)}>
                    ＋ {p.name}<small>{loi ? khoaMon(p.id) || CHUA_BAN : vnd(giaMon(p))}{daCo > 0 && ` · trong giỏ ${daCo}`}</small>
                  </button>
                );
              })}
            </div>
          </div>
        )}
        <input type="text" value={ghiChu} onChange={(e) => setGhiChu(e.target.value)} placeholder="Ghi chú cho combo" maxLength={200} />
        {bao && <div className="bh-ghi-chu-ngu" style={{ color: 'var(--bh-do)' }}>{bao}</div>}
        <div className="bh-so-ly">
          <button onClick={() => dat(chon, Math.max(1, sl - 1))} aria-label="Bớt một combo">−</button>
          <b>{sl}</b>
          <button onClick={() => dat(chon, sl + 1, true)} aria-label="Thêm một combo">+</button>
        </div>
        <button className="bh-nut" onClick={luu}>{dong ? 'Lưu' : 'Thêm vào giỏ'}{kenh ? ` · ${vnd(dongKenh(kenh.bang, { ...dongMoi, ...giuGiaSua }).tien)}` : dungKhoa && gia.kq ? ` · ${vnd(gia.kq.total)}` : ''}</button>
        {dong && <button className="bh-nut bh-phu" onClick={onXoa}>Xoá khỏi giỏ</button>}
      </div>
    </div>
  );
}
