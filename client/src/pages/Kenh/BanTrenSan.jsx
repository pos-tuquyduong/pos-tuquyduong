// COMBO-1d — mục "Bán trên sàn" (Cài đặt): MỘT danh sách món + combo, chạm một dòng thì mở ra các sàn (chủ quán 27.12 18:28: "vào mục đó rồi chọn món rồi set các giá cho sàn").
// Mỗi sàn đang bật một dòng: ô tick bán + MỘT ô giá. Ô giá trống = máy tự tính (giá quầy + % của sàn, hiện mờ trong ô); gõ số = giá riêng.
// Sửa bao nhiêu món cũng được, bấm Lưu MỘT lần (thanh Lưu cuối màn), gõ PIN MỘT lần. Đây là chỗ DUY NHẤT sửa giá sàn.
import { useMemo, useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { kenhApi } from '../../utils/api';
import { baoXong, baoLoiTu, lyDoLoi } from '../../components/thongBaoKho.js';
import LoiO from '../../components/LoiO';
import HoiPin from '../../components/HoiPin';
import ThanhLuu from '../../components/ThanhLuu';
import { docGiaRieng, dsBanSan, giaSanTuTinh, phanTram } from '../BanHang/kenh';

const nghin = (n) => Number(n).toLocaleString('vi-VN');
const chuGia = (g) => (g == null ? '' : nghin(g));
const boDau = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase();

/** Một sàn của món theo chữ ĐANG gõ (chưa lưu) → { ban, go, gia hiện ở dòng tóm tắt }. */
export function dangGo(d, x, s = {}) {
  const ban = s.ban ?? x.ban, go = s.go ?? chuGia(x.gia_rieng), r = docGiaRieng(go);
  return { ban, go, gia: ban && !r.loi ? r.gia ?? giaSanTuTinh(d.quay, x.cong_pn) : null };
}

/** Các dòng đang sửa khác số máy chủ giữ → thân gửi [{ loai, id, san }] (chỉ sàn có đổi), hoặc { loi } khi có ô giá gõ sai. sua: { 'mon:7': { kenh_id: { ban?, go? } } }. */
export function thanLuu(ds, sua) {
  const ra = [];
  for (const d of ds) {
    const san = [];
    for (const x of d.san) {
      const s = sua[d.khoa]?.[x.kenh_id];
      if (!s) continue;
      const { ban, go } = dangGo(d, x, s);
      if (ban === x.ban && go === chuGia(x.gia_rieng)) continue;
      const { gia, loi } = docGiaRieng(go);
      if (loi) return { loi: `${d.ten}, ${x.ten}: ${loi}` };
      if (ban !== x.ban || gia !== x.gia_rieng) san.push({ kenh_id: x.kenh_id, ban, gia });
    }
    if (san.length) ra.push({ loai: d.loai, id: d.id, san });
  }
  return { ds: ra };
}

/** Phần mở ra của một món / combo: mỗi sàn một dòng. */
export function KhoiSan({ d, sua, doi, duocSua }) {
  return (
    <div className="ban-san-khoi">
      {d.san.map((x) => {
        const { ban, go } = dangGo(d, x, sua?.[x.kenh_id]), tuTinh = giaSanTuTinh(d.quay, x.cong_pn);
        return (
          <div key={x.kenh_id} className="ban-san-dong">
            <label className="ban-san-tick"><input type="checkbox" checked={ban} disabled={!duocSua} onChange={(e) => doi(x.kenh_id, { ban: e.target.checked })} />
              <b style={{ color: ban ? x.mau : 'var(--phu)' }}>{x.ten}</b></label>
            {ban
              ? <span className="ban-san-gia"><input className="input" inputMode="numeric" aria-label={`Giá ${d.ten} trên ${x.ten}`} disabled={!duocSua} placeholder={chuGia(tuTinh)} value={go}
                onChange={(e) => doi(x.kenh_id, { go: e.target.value })} />đ
                <small>{go.trim() ? `giá riêng (tự tính ${chuGia(tuTinh)}đ)` : `tự tính +${phanTram(x.cong_pn)}`}</small></span>
              : <small>không bán</small>}
          </div>
        );
      })}
      <small>Xoá trống ô giá thì máy tự tính.{d.co ? ' Ô giá là của cỡ thường, cỡ khác máy tự tính theo %.' : ''}{d.tat ? ' Chương trình đang tắt nên combo này chưa bán ở đâu cả.' : ''}</small>
    </div>
  );
}

export default function BanTrenSan({ kenh, mon, duocSua, laChu, tai }) {
  const [sua, setSua] = useState({});
  const [mo, setMo] = useState(null);
  const [tim, setTim] = useState('');
  const [hoiPin, setHoiPin] = useState(null);   // thân đang chờ PIN
  const [loi, setLoi] = useState('');
  const ds = useMemo(() => dsBanSan(kenh, mon), [kenh, mon]);
  const than = thanLuu(ds, sua), coDoi = !!than.loi || than.ds.length > 0;
  const hien = ds.filter((d) => boDau(d.ten).includes(boDau(tim.trim())));
  const doi = (khoa) => (kenhId, gt) => { setLoi(''); setSua((s) => ({ ...s, [khoa]: { ...s[khoa], [kenhId]: { ...s[khoa]?.[kenhId], ...gt } } })); };
  const bamLuu = () => { setLoi(than.loi || ''); if (!than.loi) setHoiPin(than.ds); };
  const luu = async (pin) => { await kenhApi.luuBanSan({ ds: hoiPin, pin }); baoXong(`Đã lưu ${hoiPin.length} món / combo`); await tai(); setSua({}); };
  if (!ds.some((d) => d.san.length)) return <p className="ban-san-goi">Chưa bật sàn nào. Mở "Sàn và phí" ở dưới, bấm Bật ở sàn bạn đang bán.</p>;
  return (
    <div className="ban-san">
      <input className="input" type="search" placeholder="Tìm món, combo" aria-label="Tìm món, combo" value={tim} onChange={(e) => setTim(e.target.value)} />
      {!duocSua && <p className="ban-san-goi">Bạn chỉ xem được. Chủ quán mới đổi được giá trên sàn.</p>}
      {hien.map((d) => {
        const doiRoi = than.loi ? !!sua[d.khoa] : than.ds.some((x) => `${x.loai}:${x.id}` === d.khoa);
        return (
          <div key={d.khoa} className="ban-san-mon">
            <button type="button" aria-expanded={mo === d.khoa} onClick={() => setMo(mo === d.khoa ? null : d.khoa)}>
              {mo === d.khoa ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
              <span className="ban-san-ten"><b>{d.loai === 'combo' && !/^combo/i.test(d.ten) ? `Combo ${d.ten}` : d.ten}</b><small>quầy {nghin(d.quay)}đ{doiRoi ? ' · chưa lưu' : ''}</small></span>
              <span className="ban-san-tom">{d.san.map((x) => { const g = dangGo(d, x, sua[d.khoa]?.[x.kenh_id]); return <small key={x.kenh_id} style={{ color: g.ban ? x.mau : 'var(--phu)' }}>{x.ten} {g.ban ? <b>{g.gia == null ? '?' : nghin(g.gia)}</b> : 'không bán'}</small>; })}</span>
            </button>
            {mo === d.khoa && <KhoiSan d={d} sua={sua[d.khoa]} doi={doi(d.khoa)} duocSua={duocSua} />}
          </div>
        );
      })}
      {!hien.length && <p className="ban-san-goi">Không thấy món nào tên như vậy.</p>}
      <LoiO loi={loi} />
      <ThanhLuu id="ban-tren-san" coDoi={coDoi} dangLuu={false} onLuu={bamLuu} onBo={() => { setSua({}); setLoi(''); }} />
      <HoiPin mo={!!hoiPin} matKhau={!laChu} tieuDe={`Lưu giá trên sàn — gõ ${laChu ? 'PIN chủ quán' : 'PIN duyệt của bạn'}`} ten="lưu giá trên sàn" chay={luu}
        loiKhac={(e) => { setLoi(lyDoLoi(e)); baoLoiTu('lưu giá trên sàn', e); }} dong={() => setHoiPin(null)} />
    </div>
  );
}
