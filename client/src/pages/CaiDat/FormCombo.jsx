// COMBO-1b — phần "Món trong combo" của form Chương trình: các ô (món mặc định + món được đổi kèm tiền chênh), cách giảm, mua kèm.
// Không tính tiền đơn: chỉ quy "giảm % / giảm số tiền" về MỘT giá combo lúc nhập (comboForm.js) — máy chủ kiểm và giữ giá đó.
import { Plus, X } from 'lucide-react';
import LoiO from '../../components/LoiO';
import { CACH_GIAM, DOI_TOI_DA, MUA_KEM_TOI_DA, O_TOI_DA, khoaMon, oMoi } from './comboForm.js';

const vnd = (n) => (Number(n) || 0).toLocaleString('vi-VN') + 'đ';
const mucCon = { fontSize: 13, color: 'var(--phu)', margin: '6px 0 2px' };
const nut44 = { minHeight: 44, minWidth: 44 };

/** Ô chọn món: `ds` = lựa chọn được phép; `dang` = món đang chọn mà không còn trong danh sách bán → vẫn hiện, ghi rõ. */
function ChonMon({ nhan, ds, giaTri, theoKhoa, onChon, chuTrong }) {
  const ma = khoaMon(giaTri);
  return (
    <select className="input" style={{ minHeight: 44 }} aria-label={nhan} value={ma} onChange={(e) => onChon(theoKhoa.get(e.target.value))}>
      <option value="" disabled={!!ma}>{chuTrong}</option>
      {ma && !theoKhoa.has(ma) && <option value={ma}>Món #{giaTri.mon} (đã ngừng bán)</option>}
      {ds.map((m) => <option key={m.khoa} value={m.khoa}>{m.ten} · {vnd(m.gia)}</option>)}
    </select>
  );
}

export default function FormCombo({ form, sua, mon, dsMon, theoKhoa, goc, gia, loiO }) {
  const suaO = (i, doi) => sua('o', form.o.map((x, k) => (k === i ? { ...x, ...doi } : x)));
  const tenMon = (d) => theoKhoa.get(khoaMon(d))?.ten || `Món #${d.mon} (đã ngừng bán)`;
  const tenMuaKem = (id) => dsMon.find((p) => p.id === id)?.name || `Món #${id} (đã ngừng bán)`;
  return (
    <>
      <div style={{ fontWeight: 500, margin: '12px 0 4px' }}>Món trong combo</div>
      {form.o.map((x, i) => {
        const daCo = new Set([x.mac_dinh, ...x.doi].filter(Boolean).map(khoaMon));
        return (
          <div key={i} data-o-combo={i} style={{ border: '1px solid var(--vien)', borderRadius: 8, padding: 10, marginBottom: 8 }}>
            <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end' }}>
              <label style={{ flex: 1 }}>Tên ô<input className="input" style={{ minHeight: 44 }} maxLength={40} value={x.ten} onChange={(e) => suaO(i, { ten: e.target.value })} /></label>
              {form.o.length > 1 && <button type="button" className="btn btn-outline" style={nut44} aria-label={`Bỏ ô ${x.ten}`} onClick={() => sua('o', form.o.filter((_, k) => k !== i))}><X size={14} /> Bỏ ô</button>}
            </div>
            <div style={mucCon}>Món mặc định</div>
            <ChonMon nhan={`Món mặc định của ô ${x.ten}`} ds={mon} giaTri={x.mac_dinh} theoKhoa={theoKhoa} chuTrong="— Chọn món —"
              onChon={(m) => suaO(i, { mac_dinh: { mon: m.mon, co: m.co }, doi: x.doi.filter((d) => khoaMon(d) !== m.khoa) })} />
            <div style={mucCon}>Món được đổi · tiền chênh (0 = miễn phí)</div>
            {!x.doi.length && <div style={{ fontSize: 13, color: 'var(--phu)' }}>Không thêm món nào = ô này cố định, khách không đổi được.</div>}
            {x.doi.map((d) => (
              <div key={khoaMon(d)} style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 4 }}>
                <span style={{ flex: 1 }}>{tenMon(d)}</span>
                <input type="number" className="input" style={{ width: 110, minHeight: 44 }} min={0} step={1000} aria-label={`Tiền chênh ${tenMon(d)}`} value={d.chenh}
                  onChange={(e) => suaO(i, { doi: x.doi.map((y) => (y === d ? { ...y, chenh: e.target.value } : y)) })} />đ
                <button type="button" className="btn btn-outline" style={nut44} aria-label={`Bỏ món đổi ${tenMon(d)}`} onClick={() => suaO(i, { doi: x.doi.filter((y) => y !== d) })}><X size={14} /></button>
              </div>
            ))}
            {x.doi.length < DOI_TOI_DA && <ChonMon nhan={`Thêm món được đổi vào ô ${x.ten}`} ds={mon.filter((m) => !daCo.has(m.khoa))} giaTri={null} theoKhoa={theoKhoa} chuTrong="＋ Thêm món được đổi…"
              onChon={(m) => suaO(i, { doi: [...x.doi, { mon: m.mon, co: m.co, chenh: 0 }] })} />}
            <LoiO loi={loiO?.o === i && loiO.loi} />
          </div>
        );
      })}
      {form.o.length < O_TOI_DA && <button type="button" className="btn btn-outline" style={{ minHeight: 44 }} onClick={() => sua('o', [...form.o, oMoi(form.o.length + 1)])}><Plus size={14} /> Thêm ô</button>}

      <div style={{ fontWeight: 500, margin: '12px 0 4px' }}>Giảm thế nào (tính trên bộ món mặc định)</div>
      <div className="kho-chip-hang" role="group" aria-label="Cách giảm">
        {Object.entries(CACH_GIAM).map(([k, t]) => <button key={k} type="button" className="kho-chip" style={{ minHeight: 44 }} aria-pressed={form.cach === k} onClick={() => { if (k !== form.cach) { sua('cach', k); sua('so_giam', ''); } }}>{t}</button>)}
      </div>
      {form.cach === 'gia'
        ? <label style={{ display: 'block', marginTop: 6 }}>Giá combo (đồng)<input type="number" className="input" style={{ minHeight: 44 }} min={1} step={1000} value={form.gia ?? ''} onChange={(e) => sua('gia', e.target.value)} /></label>
        : <label style={{ display: 'block', marginTop: 6 }}>{form.cach === 'pt' ? 'Giảm bao nhiêu %' : 'Giảm bao nhiêu đồng'}
          <input type="number" className="input" style={{ minHeight: 44 }} min={0} max={form.cach === 'pt' ? 100 : undefined} value={form.so_giam} onChange={(e) => sua('so_giam', e.target.value)} /></label>}
      <div role="status" style={{ background: 'var(--luc-nhat)', borderRadius: 8, padding: '8px 10px', margin: '6px 0' }}>
        Bộ mặc định: gốc {goc == null ? '… (chọn đủ món mặc định)' : vnd(goc)} → combo <b>{gia == null ? '…' : vnd(gia)}</b></div>
      <div style={{ fontSize: 13, color: 'var(--phu)' }}>Đổi giá món sau này không tự đổi giá combo — muốn đổi thì vào đây sửa.</div>

      <div style={{ fontWeight: 500, margin: '12px 0 4px' }}>Mua kèm (không bắt buộc)</div>
      <div style={{ fontSize: 13, color: 'var(--phu)' }}>Gợi ý khi bán combo, tính giá thường như món lẻ. Tối đa {MUA_KEM_TOI_DA} món.</div>
      <div className="kho-chip-hang" style={{ margin: '4px 0' }}>
        {form.mua_kem.map((id) => <button key={id} type="button" className="kho-chip" style={{ minHeight: 44 }} aria-label={`Bỏ mua kèm ${tenMuaKem(id)}`} onClick={() => sua('mua_kem', form.mua_kem.filter((y) => y !== id))}>{tenMuaKem(id)} <X size={14} /></button>)}
      </div>
      {form.mua_kem.length < MUA_KEM_TOI_DA && (
        <select className="input" style={{ minHeight: 44 }} aria-label="Thêm món mua kèm" value="" onChange={(e) => sua('mua_kem', [...form.mua_kem, Number(e.target.value)])}>
          <option value="" disabled>＋ Thêm món mua kèm…</option>
          {dsMon.filter((p) => Number(p.price) > 0 && !form.mua_kem.includes(p.id)).map((p) => <option key={p.id} value={p.id}>{p.name} · {vnd(p.price)}</option>)}
        </select>
      )}
    </>
  );
}
