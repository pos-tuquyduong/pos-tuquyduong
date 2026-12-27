// COMBO-1d — bảng điều khiển sàn (Cài đặt › Bán trên sàn; bản bấm thử chủ quán duyệt 27.12 20:40, C1 "Được", C2 "giữ hỏi PIN"): chọn sàn → nút bật / tắt + ba phần
// 1. Món (nhóm mở ra, đánh dấu món bán) · 2. Mức giá (một % cho cả sàn, hoặc gõ giá từng món) · 3. Báo cáo (BaoCaoSan). Đây là chỗ DUY NHẤT sửa món bán, giá và % của sàn.
// Sửa bao nhiêu sàn / món cũng được, bấm Lưu MỘT lần, PIN MỘT lần; bật sàn lưu luôn phần đang sửa. Máy chủ ghi cả lần lưu trong một giao dịch (POST /kenh/ban-san).
import { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { kenhApi } from '../../utils/api';
import { baoXong, baoLoiTu, lyDoLoi } from '../../components/thongBaoKho.js';
import LoiO from '../../components/LoiO';
import HoiPin from '../../components/HoiPin';
import ThanhLuu from '../../components/ThanhLuu';
import BaoCaoSan from './BaoCaoSan';
import { docGiaRieng, dsBanSan, giaSanTuTinh, gomNhomSan, raPn, veChu } from '../BanHang/kenh';

const nghin = (n) => Number(n).toLocaleString('vi-VN');
const chuGia = (g) => (g == null ? '' : nghin(g));
const PT_TOI_DA = 1000;   // 100% (phần nghìn) — cùng trần máy chủ

/** % đang gõ (chưa lưu) của một sàn → { chu, pn } — chữ sai / ngoài 0–100% → pn null. */
export function ptDang(k, go) {
  const chu = go ?? veChu(k.cong_pn), pn = raPn(chu);
  return { chu, pn: pn != null && pn >= 0 && pn <= PT_TOI_DA ? pn : null };
}
/** Một món / combo ở một sàn theo chữ ĐANG gõ (chưa lưu) → { ban, go, rieng (giá tự gõ, không theo %), gia sẽ bán }. pn = % đang gõ của sàn. */
export function dangGo(d, x, s = {}, pn = x.cong_pn) {
  const ban = s.ban ?? x.ban, go = s.go ?? chuGia(x.gia_rieng), r = docGiaRieng(go);
  return { ban, go, rieng: go !== '', gia: r.loi ? null : r.gia ?? (pn == null ? null : giaSanTuTinh(d.quay, pn)) };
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
/** % đang sửa khác số máy chủ giữ → { kenh: [{ id, cong_pn }] } | { loi }. */
export function kenhLuu(kenh, suaPt) {
  const ra = [];
  for (const k of kenh) {
    if (suaPt[k.id] === undefined) continue;
    const { pn } = ptDang(k, suaPt[k.id]);
    if (pn == null) return { loi: `${k.ten}: phần trăm từ 0 tới 100, tối đa một chữ số sau dấu phẩy (vd 25 hoặc 4,5)` };
    if (pn !== k.cong_pn) ra.push({ id: k.id, cong_pn: pn });
  }
  return { kenh: ra };
}
/** "Chọn món và giá giống <sàn kia>": chép tick + giá tự gõ ĐANG THẤY ở sàn `tu` sang sàn `sang` → sua mới. */
export function chepSan(ds, sua, tu, sang) {
  const ra = { ...sua };
  for (const d of ds) {
    const g = dangGo(d, d.san.find((x) => x.kenh_id === tu), sua[d.khoa]?.[tu]);
    ra[d.khoa] = { ...sua[d.khoa], [sang]: { ban: g.ban, go: g.go } };
  }
  return ra;
}

/** Phần 1: nhóm mở ra, đánh dấu món. nhom = gomNhomSan, xem(d) = dangGo của sàn đang chọn. */
export function ChonMon({ nhom, xem, mo, setMo, doi, duocSua }) {
  return nhom.map((n) => {
    const co = n.mon.filter((d) => xem(d).ban).length, het = co === n.mon.length;
    return (
      <div key={n.ma} className="ban-san-nhom">
        <div className="ban-san-nhom-dau">
          <label className="ban-san-o"><input type="checkbox" aria-label={`Chọn cả nhóm ${n.ten}`} checked={het} disabled={!duocSua} ref={(o) => { if (o) o.indeterminate = co > 0 && !het; }}
            onChange={() => { doi(n.mon, { ban: !het }); setMo({ ...mo, [n.ma]: true }); }} /></label>
          <button type="button" aria-expanded={!!mo[n.ma]} onClick={() => setMo({ ...mo, [n.ma]: !mo[n.ma] })}>
            <b>{n.ten}</b><small>{co}/{n.mon.length} món</small>{mo[n.ma] ? <ChevronUp size={18} /> : <ChevronDown size={18} />}</button>
        </div>
        {mo[n.ma] && n.mon.map((d) => (
          <label key={d.khoa} className="ban-san-mon"><input type="checkbox" checked={xem(d).ban} disabled={!duocSua} onChange={(e) => doi([d], { ban: e.target.checked })} />
            <span>{d.ten}{d.tat && <small> (chương trình đang tắt)</small>}</span><small>{nghin(d.quay)}đ</small></label>
        ))}
      </div>
    );
  });
}

/** Phần 2: một % cho cả sàn + ô giá từng món đã chọn. Ô chưa gõ hiện giá theo %; gõ vào = giá riêng; xoá trống = về theo %. */
export function MucGia({ ten, ds, xem, pt, doiPt, doi, duocSua }) {
  const [trong, setTrong] = useState(null);   // ô vừa xoá trống: để trống cho gõ tiếp, rời ô mới hiện lại giá theo %
  const buoc = (n) => doiPt(veChu(Math.min(PT_TOI_DA, Math.max(0, (pt.pn ?? 0) + n))));
  return (
    <>
      <div className="ban-san-pt">
        <span><b>Nhân % cho mọi món</b><small>gõ số hoặc bấm − +</small></span>
        <span className="ban-san-buoc">
          <button type="button" aria-label="Giảm 1%" disabled={!duocSua} onClick={() => buoc(-10)}>−</button>
          <input className="input" inputMode="decimal" aria-label={`Phần trăm cộng vào giá trên ${ten}`} disabled={!duocSua} value={pt.chu} onChange={(e) => doiPt(e.target.value.replace(/[^\d.,]/g, ''))} />%
          <button type="button" aria-label="Tăng 1%" disabled={!duocSua} onClick={() => buoc(10)}>+</button>
        </span>
      </div>
      {!ds.length && <p className="ban-san-trong">Chưa chọn món nào ở phần 1.</p>}
      {!!ds.length && <p className="ban-san-goi" style={{ padding: '0.6rem 0.75rem 0', margin: 0 }}>Chạm vào ô giá để tự gõ. Xoá trống thì giá theo %. Cỡ khác và topping luôn theo %.</p>}
      {ds.map((d) => {
        const g = xem(d);
        return (
          <div key={d.khoa} className="ban-san-gia">
            <span>{d.ten}<small>quầy {nghin(d.quay)}đ · {g.rieng ? <span className="tu-go">giá tự gõ</span> : `nhân ${pt.chu}%`}{d.co ? ' · cỡ thường' : ''}</small></span>
            <label className={`ban-san-tien${g.rieng ? ' tu-go' : ''}`}><input className="input" inputMode="numeric" aria-label={`Giá ${d.ten} trên ${ten}`} disabled={!duocSua}
              value={g.rieng ? g.go : trong === d.khoa ? '' : chuGia(g.gia)}
              onFocus={(e) => e.target.select()} onBlur={() => setTrong(null)}
              onChange={(e) => { const so = e.target.value.replace(/\D/g, ''); setTrong(so ? null : d.khoa); doi([d], { go: so ? nghin(so) : '' }); }} />đ</label>
            {g.rieng && duocSua && <button type="button" className="ban-san-link" onClick={() => doi([d], { go: '' })}>Trả về giá nhân {pt.chu}%</button>}
          </div>
        );
      })}
    </>
  );
}

export default function BanTrenSan({ kenh, mon, duocSua, laChu, xemBaoCao, tai }) {
  const [chon, setChon] = useState(() => (kenh.find((k) => k.bat) || kenh[0])?.id);
  const [tab, setTab] = useState('mon');
  const [mo, setMo] = useState({});
  const [sua, setSua] = useState({});
  const [suaPt, setSuaPt] = useState({});
  const [hoiPin, setHoiPin] = useState(null);   // { tieuDe, xong, giu (tắt sàn: giữ phần đang sửa), than } đang chờ PIN
  const [loi, setLoi] = useState('');
  const ds = useMemo(() => dsBanSan(kenh, mon), [kenh, mon]), nhom = useMemo(() => gomNhomSan(ds), [ds]);
  const k = kenh.find((x) => x.id === chon) || kenh[0];
  const phanMon = thanLuu(ds, sua), phanPt = kenhLuu(kenh, suaPt), than = { ...phanMon, ...phanPt, ...(phanMon.loi ? { loi: phanMon.loi } : {}) };
  const coDoi = !!than.loi || than.ds.length + than.kenh.length > 0;
  const pt = ptDang(k, suaPt[k.id]);
  const xem = (d) => dangGo(d, d.san.find((x) => x.kenh_id === k.id), sua[d.khoa]?.[k.id], pt.pn);
  const daChon = ds.filter((d) => xem(d).ban), kia = kenh.find((x) => x.bat && x.id !== k.id);
  const doi = (cac, gt) => { setLoi(''); setSua((s) => { const m = { ...s }; for (const d of cac) m[d.khoa] = { ...m[d.khoa], [k.id]: { ...m[d.khoa]?.[k.id], ...gt } }; return m; }); };
  const doiPt = (v) => { setLoi(''); setSuaPt((s) => ({ ...s, [k.id]: v })); };
  const giong = () => { setSua((s) => chepSan(ds, s, kia.id, k.id)); doiPt(ptDang(kia, suaPt[kia.id]).chu); };
  const bamLuu = () => { setLoi(than.loi || ''); if (!than.loi) setHoiPin({ tieuDe: 'Lưu món và giá trên sàn', xong: 'Đã lưu món và giá trên sàn', than }); };
  const gat = () => {
    if (k.bat) { setHoiPin({ tieuDe: `Tắt ${k.ten}`, xong: `Đã tắt ${k.ten}, không còn ở màn Bán hàng`, giu: true, than: { ds: [], kenh: [{ id: k.id, bat: 0 }] } }); return; }
    const l = than.loi || (daChon.length ? '' : `Chọn ít nhất một món rồi bật ${k.ten}`);
    setLoi(l); if (l) return;
    const khac = than.kenh.filter((x) => x.id !== k.id), nay = than.kenh.find((x) => x.id === k.id);
    setHoiPin({ tieuDe: `Bật ${k.ten}, bán ${daChon.length} món`, xong: `${k.ten} đã hiện ở màn Bán hàng`, than: { ds: than.ds, kenh: [...khac, { ...nay, id: k.id, bat: 1 }] } });
  };
  const luu = async (pin) => { await kenhApi.luuBanSan({ ...hoiPin.than, pin }); baoXong(hoiPin.xong); await tai(); if (!hoiPin.giu) { setSua({}); setSuaPt({}); } };
  const TAB = [['mon', `1. Món (${daChon.length})`], ['gia', '2. Mức giá'], ...(xemBaoCao ? [['bc', '3. Báo cáo']] : [])];
  return (
    <div className="ban-san">
      {!duocSua && <p className="ban-san-goi">Bạn chỉ xem được. Chủ quán mới đổi được món và giá trên sàn.</p>}
      <div className="ban-san-khung">
        <div className="ban-san-dau">
          <div className="ban-san-ds">{kenh.map((x) => <button key={x.id} type="button" style={{ '--mau-san': x.mau }} aria-pressed={x.id === k.id} onClick={() => { setChon(x.id); setLoi(''); }}>
            <b>{x.ten}</b><small>{x.bat ? 'đang bán' : 'đang tắt'}</small></button>)}</div>
          <div className="ban-san-bat"><span><b>{k.ten} {k.bat ? 'đang bật' : 'đang tắt'}</b><small>{k.bat ? 'Đang hiện ở màn Bán hàng' : 'Bật là hiện ở màn Bán hàng ngay'}</small></span>
            <button type="button" className="ban-san-gat" role="switch" aria-checked={!!k.bat} aria-label={`Bật tắt ${k.ten}`} disabled={!duocSua} onClick={gat} /></div>
          <LoiO loi={loi} />
        </div>
        <div className="ban-san-tab" role="tablist">{TAB.map(([ma, ten]) => <button key={ma} type="button" role="tab" aria-selected={tab === ma} onClick={() => setTab(ma)}>{ten}</button>)}</div>
        {tab === 'mon' && !k.bat && kia && duocSua && <div style={{ padding: '0.2rem 0.75rem' }}><button type="button" className="ban-san-link" onClick={giong}>Chọn món và giá giống {kia.ten}</button></div>}
        {tab === 'mon' && <ChonMon nhom={nhom} xem={xem} mo={mo} setMo={setMo} doi={doi} duocSua={duocSua} />}
        {tab === 'gia' && <MucGia key={k.id} ten={k.ten} ds={daChon} xem={xem} pt={pt} doiPt={doiPt} doi={doi} duocSua={duocSua} />}
        {tab === 'bc' && <BaoCaoSan key={k.id} kenh={k} />}
      </div>
      <ThanhLuu id="ban-tren-san" coDoi={coDoi} dangLuu={false} onLuu={bamLuu} onBo={() => { setSua({}); setSuaPt({}); setLoi(''); }} />
      <HoiPin mo={!!hoiPin} matKhau={!laChu} tieuDe={`${hoiPin?.tieuDe} — gõ ${laChu ? 'PIN chủ quán' : 'PIN duyệt của bạn'}`} ten="lưu phần bán trên sàn" chay={luu}
        loiKhac={(e) => { setLoi(lyDoLoi(e)); baoLoiTu('lưu phần bán trên sàn', e); }} dong={() => setHoiPin(null)} />
    </div>
  );
}
