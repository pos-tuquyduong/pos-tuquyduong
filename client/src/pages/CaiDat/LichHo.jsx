// LICH-HO-2 — màn gọn của lịch chuyển hộ, CHỈ khi quán có đúng hai hộ đang dùng (HoKinhDoanh.jsx chọn bằng docLichGon). Bản đã duyệt:
// viec/LICH-HO-2/ban_duyet.html. Một khung giờ của hộ thứ hai + bảy nút thứ + ngày cụ thể (thắng lịch theo thứ); giờ còn lại là hộ 1.
// Sửa gì cũng chỉ nằm trên màn tới khi bấm "Lưu lịch" (hỏi PIN ở HoKinhDoanh.jsx). `luu(lich)`, `doiNgay(idHo)` do màn cha làm.
import { useState } from 'react';
import { Plus, Repeat, Save, Trash2 } from 'lucide-react';
import { ngayVN } from '../../utils/ngayVN';
import { TEN_THU, tenNgan, gomThu, cauNgay, ghiLichGon, loiLich, loiNgay } from '../../utils/lichHo';

const PHU = { color: 'var(--phu)', fontSize: 14.5 };
const HAI_COT = { display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: 10 };
const O_GIO = { display: 'block', width: '100%', minWidth: 0, minHeight: 50, fontSize: 17, marginTop: 4, padding: '10px 6px', color: 'var(--chu)' };
const nutChon = (bat) => ({ minHeight: 48, minWidth: 0, borderRadius: 10, border: `1.5px solid ${bat ? 'var(--primary)' : 'var(--vien)'}`, padding: '0 4px', fontSize: 15, fontWeight: 600,
  background: bat ? 'var(--primary)' : 'var(--trang)', color: bat ? 'var(--trang)' : 'var(--chu)' });

/** Câu dưới tên hộ đang bán: vì sao đang là hộ này, tới lúc nào thì đổi. */
function cauDangBan({ theo, den }, ho1, ho2) {
  const gio = String(den || '').slice(11, 16);
  if (theo === 'doi_tay') return `Bạn vừa đổi tay, ${gio === '00:00' ? 'hết ngày' : `tới ${gio}`} tự về lịch`;
  return theo === 'lich' ? `Theo lịch, tới ${gio} tự về ${ho1}` : `Ngoài giờ của ${ho2}`;
}

function HaiGio({ o, sua, khoa, them = '' }) {
  return (
    <div style={HAI_COT}>
      {[['tu', 'Từ'], ['den', 'Đến']].map(([t, nhan]) => (
        <label key={t} style={PHU}>{nhan}
          <input className="input" type="time" style={O_GIO} value={o[t]} disabled={khoa} aria-label={nhan + them} onChange={(e) => sua({ [t]: e.target.value })} />
        </label>
      ))}
    </div>
  );
}

export default function LichHo({ gon, dangBan, duocSua, luu, doiNgay }) {
  const { ho1, ho2 } = gon;
  const [l, setL] = useState(gon);
  const [them, setThem] = useState(null);   // null = đóng; { ngay, nghi, tu, den } = ngày cụ thể đang chọn
  const [loiThem, setLoiThem] = useState('');
  const t1 = tenNgan(ho1), t2 = tenNgan(ho2);
  const sua = (o) => setL((x) => ({ ...x, ...o }));
  const [dang, kia] = Number(dangBan.ho) === ho2.id ? [ho2, ho1] : [ho1, ho2];   // hộ đang bán · hộ nút "Đổi ngay" chuyển sang
  const loi = loiLich(l);
  const coDoi = JSON.stringify(ghiLichGon(l)) !== JSON.stringify(ghiLichGon(gon));
  const bamThu = (t) => sua({ thu: l.thu.includes(t) ? l.thu.filter((x) => x !== t) : [...l.thu, t].sort() });
  const suaThem = (o) => { setThem((x) => ({ ...x, ...o })); setLoiThem(''); };
  const themNgay = () => {
    const k = them.nghi ? { ngay: them.ngay, nghi: true } : { ngay: them.ngay, tu: them.tu, den: them.den, ho: ho2.id };
    const sai = loiNgay(k, l.ngay, ngayVN());
    setLoiThem(sai);
    if (sai) return;
    sua({ ngay: [...l.ngay, k].sort((a, b) => (a.ngay < b.ngay ? -1 : 1)) });
    setThem(null);
  };

  return (
    <div>
      <div style={{ background: 'var(--kem)', borderRadius: 12, padding: 12, display: 'grid', gap: 3 }}>
        <small style={{ color: 'var(--phu)', fontSize: 14 }}>Đang bán bằng</small>
        <b style={{ fontSize: 19, color: 'var(--do-dam)' }}>{dang.ten_ho_kd || tenNgan(dang)}</b>
        <span style={{ color: 'var(--phu)', fontSize: 14 }}>{cauDangBan(dangBan, t1, t2)}</span>
        <button className="btn btn-outline" style={{ marginTop: 8, justifyContent: 'center' }} onClick={() => doiNgay(kia.id)}><Repeat size={14} /> Đổi ngay sang {tenNgan(kia)}</button>
      </div>

      <h3 style={{ margin: '18px 0 10px', fontSize: 17 }}>Lịch bán bằng {t2}</h3>
      <HaiGio o={l} sua={sua} khoa={!duocSua} />
      <div style={{ ...PHU, margin: '14px 0 6px' }}>Những ngày</div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: 5 }}>
        {TEN_THU.map((ten, i) => (
          <button key={ten} type="button" disabled={!duocSua} aria-pressed={l.thu.includes(i + 1)} style={nutChon(l.thu.includes(i + 1))} onClick={() => bamThu(i + 1)}>{ten}</button>
        ))}
      </div>
      <p role="status" style={{ background: 'var(--vang-nhat)', borderRadius: 10, padding: '11px 12px', margin: '14px 0 12px', fontSize: 15.5, lineHeight: 1.5 }}>
        {loi || (l.thu.length
          ? <><b>{gomThu(l.thu)}</b>, từ <b>{l.tu}</b> đến <b>{l.den}</b> bán bằng <b>{t2}</b>. Giờ còn lại bán bằng <b>{t1}</b>.</>
          : l.ngay.some((k) => !k.nghi) ? <>Chưa chọn thứ nào: chỉ bán bằng <b>{t2}</b> vào ngày cụ thể ghi dưới đây. Giờ còn lại bán bằng <b>{t1}</b>.</>
            : <>Chưa chọn ngày nào: lúc nào cũng bán bằng <b>{t1}</b>.</>)}
      </p>

      {(l.ngay.length > 0 || duocSua) && <div style={{ ...PHU, margin: '14px 0 6px' }}>Ngày cụ thể (thay lịch trên)</div>}
      {l.ngay.map((k) => (
        <div key={k.ngay} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, padding: '6px 0', borderBottom: '1px solid var(--vien)' }}>
          <span>{cauNgay(k, (id) => (id === ho2.id ? t2 : t1))}</span>
          {duocSua && <button className="btn btn-outline" aria-label={`Bỏ ngày ${k.ngay}`} onClick={() => sua({ ngay: l.ngay.filter((x) => x !== k) })}><Trash2 size={14} /> Bỏ</button>}
        </div>
      ))}
      {duocSua && !them && (
        <button className="btn btn-outline" style={{ marginTop: 8 }} onClick={() => { setThem({ ngay: '', nghi: false, tu: l.tu, den: l.den }); setLoiThem(''); }}><Plus size={14} /> Thêm ngày cụ thể</button>
      )}
      {them && (
        <div style={{ marginTop: 8, padding: 8, border: '1px solid var(--vien)', borderRadius: 10, display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 10 }}>
          <label style={PHU}>Ngày
            <input className="input" type="date" style={O_GIO} value={them.ngay} min={ngayVN()} aria-label="Ngày cụ thể" onChange={(e) => suaThem({ ngay: e.target.value })} />
          </label>
          <div style={HAI_COT}>
            {[[false, `Bán bằng ${t2}`], [true, `Cả ngày bán bằng ${t1}`]].map(([nghi, nhan]) => (
              <button key={nhan} type="button" aria-pressed={them.nghi === nghi} style={nutChon(them.nghi === nghi)} onClick={() => suaThem({ nghi })}>{nhan}</button>
            ))}
          </div>
          {!them.nghi && <HaiGio o={them} sua={suaThem} them=" (ngày cụ thể)" />}
          {loiThem && <div role="alert" style={{ color: 'var(--do)', fontSize: 14.5 }}>{loiThem}</div>}
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-primary" onClick={themNgay}>Thêm ngày này</button>
            <button className="btn btn-outline" onClick={() => setThem(null)}>Huỷ</button>
          </div>
        </div>
      )}

      {duocSua && (
        <div style={{ display: 'grid', gap: 6, margin: '14px 0 18px', textAlign: 'center' }}>
          <button className="btn btn-primary" style={{ justifyContent: 'center' }} disabled={!!loi || !!them} onClick={() => luu(ghiLichGon(l))}><Save size={16} /> Lưu lịch</button>
          {(them || coDoi) && <span style={PHU}>{them ? 'Thêm hoặc huỷ ngày đang chọn rồi mới lưu.' : 'Có thay đổi chưa lưu.'}</span>}
        </div>
      )}
    </div>
  );
}
