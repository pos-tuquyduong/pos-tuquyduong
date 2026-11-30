/**
 * KHO-1 — Nguyên liệu: tìm (gõ không dấu vẫn ra), sắp xếp, tab theo nhóm, ô "Thiếu thông tin"; thêm / sửa / ngừng dùng / xoá
 * (máy chủ chặn xoá nguyên liệu đang dùng); quản lý nhóm + nhà cung cấp. Nhân viên chỉ xem.
 * KHO-GON-2 D1/D3: chạm một nguyên liệu → thẻ nguyên liệu (moThe); chủ / quản lý sửa bằng nút "Sửa" trên thẻ của danh sách.
 */
import { useEffect, useMemo, useState } from 'react';
import { Check, TriangleAlert } from 'lucide-react';
import { api } from '../../utils/api';
import { baoXong, baoLoiTu } from '../../components/thongBaoKho.js';   // BAO-1a
import ThanhLui from './ThanhLui';   // KHO-MON-1 D3: nút lui ở trên
import { boDau, tien, soGon } from './chung';
const THIEU = { gia: ['giá', (n) => n.gia_nhap === null || n.gia_nhap === 0], han: ['hạn dùng', (n) => n.han_ngay == null], toi_thieu: ['tồn tối thiểu', (n) => n.ton_toi_thieu == null] };
// MỘT vị từ cho cả số trên nút lẫn danh sách khi bấm (nguyên liệu ngừng dùng không tính). Nhân viên không nhận gia_nhap (undefined) → không đếm.
const thieu_ = (ma, n) => !!n.dang_dung && THIEU[ma][1](n);
const SAP_XEP = {
  ten: (a, b) => a.ten.localeCompare(b.ten, 'vi'),
  nhom: (a, b) => String(a.nhom_ten || '').localeCompare(String(b.nhom_ten || ''), 'vi') || a.ten.localeCompare(b.ten, 'vi'),
  gia: (a, b) => (b.gia_nhap ?? -1) - (a.gia_nhap ?? -1),
  moi: (a, b) => b.id - a.id,
};
const MAU = { ten: '', nhom_id: '', nha_cung_cap_id: '', don_vi_luu: 'kg', don_vi_hien: 'g', he_so_doi: 0.001, gia_nhap: '', ton_toi_thieu: '', han_ngay: '', ghi_chu: '', dang_dung: 1 };

export default function NguyenLieu({ vaiTro, moThe, lamMoi = 0 }) {
  const suaDuoc = vaiTro === 'owner' || vaiTro === 'manager';
  const [dl, setDl] = useState({ nguyen_lieu: [], nhom: [], nha_cung_cap: [] });
  const [loi, setLoi] = useState('');
  const [dang, setDang] = useState(false);   // BAO-1a D: đang lưu / xoá → khóa nút, không bấm hai lần
  const [tim, setTim] = useState('');
  const [sapXep, setSapXep] = useState('ten');
  const [tab, setTab] = useState('tat_ca');
  const [thieu, setThieu] = useState(null);
  const [sua, setSua] = useState(null);
  const [danhMuc, setDanhMuc] = useState(false);

  const tai = () => api.get('/kho/nguyen-lieu').then(setDl).catch((e) => setLoi(e.message));
  useEffect(() => { tai(); }, [lamMoi]);   // KHO-GON-2 D3: tải lại khi đóng thẻ nguyên liệu (giữ bộ lọc, ô tìm)

  const ds = useMemo(() => {
    const t = boDau(tim.trim());
    return dl.nguyen_lieu
      .filter((n) => tab === 'tat_ca' || n.nhom_id === tab)
      .filter((n) => !thieu || thieu_(thieu, n))
      .filter((n) => !t || boDau(n.ten).includes(t))
      .sort(SAP_XEP[sapXep]);
  }, [dl, tim, tab, thieu, sapXep]);

  const luu = async (e) => {
    e.preventDefault();
    if (dang) return;
    setDang(true);
    try {
      if (sua.id) await api.put(`/kho/nguyen-lieu/${sua.id}`, sua); else await api.post('/kho/nguyen-lieu', sua);
      baoXong(`Đã lưu nguyên liệu ${sua.ten}`);
      setSua(null);
      tai();
    } catch (err) { baoLoiTu('lưu nguyên liệu', err); } finally { setDang(false); }
  };
  const xoa = async () => {
    if (!window.confirm(`Xoá hẳn "${sua.ten}"?`)) return;
    if (dang) return;
    setDang(true);
    try { await api.delete(`/kho/nguyen-lieu/${sua.id}`); baoXong(`Đã xoá nguyên liệu ${sua.ten}`); setSua(null); tai(); } catch (err) { baoLoiTu('xoá nguyên liệu', err); } finally { setDang(false); }
  };
  const o = (ten, nhan, kieu = 'text') => (
    <label>{nhan}<input className="input" type={kieu} value={sua[ten] ?? ''} onChange={(e) => setSua({ ...sua, [ten]: e.target.value })} /></label>
  );
  const chon = (ten, nhan, ds2) => (
    <label>{nhan}
      <select className="input" value={sua[ten] ?? ''} onChange={(e) => setSua({ ...sua, [ten]: e.target.value })}>
        <option value="">—</option>
        {ds2.map((x) => <option key={x.id} value={x.id}>{x.ten}</option>)}
      </select>
    </label>
  );

  if (danhMuc) return <DanhMuc dl={dl} tai={tai} dong={() => setDanhMuc(false)} />;

  if (sua) {
    return (
      <form onSubmit={luu} className="card" style={{ padding: '1rem' }}>
        <ThanhLui ten="Nguyên liệu" duong={`Kho › Thiết lập › Nguyên liệu › ${sua.id ? sua.ten : 'Thêm mới'}`} onLui={() => { setSua(null); setLoi(''); }} />
        <h3 className="card-title">{sua.id ? 'Sửa nguyên liệu' : 'Thêm nguyên liệu'}</h3>
        <div className="kho-form">
          {o('ten', 'Tên')}
          {chon('nhom_id', 'Nhóm', dl.nhom)}
          {chon('nha_cung_cap_id', 'Nhà cung cấp', dl.nha_cung_cap)}
          {o('gia_nhap', `Giá nhập (đ / ${sua.don_vi_luu || 'kg'})`, 'number')}
          {o('han_ngay', 'Hạn dùng (ngày)', 'number')}
          {o('ton_toi_thieu', `Tồn tối thiểu (${sua.don_vi_luu || 'kg'})`, 'number')}
          {o('don_vi_luu', 'Đơn vị lưu')}
          {o('don_vi_hien', 'Đơn vị hiện')}
          {o('he_so_doi', '1 đơn vị hiện = ? đơn vị lưu', 'number')}
          {o('ghi_chu', 'Ghi chú')}
        </div>
        {suaDuoc && sua.id && <QuyCach nl={dl.nguyen_lieu.find((n) => n.id === sua.id) || sua} ds={(dl.quy_cach || []).filter((q) => q.nguyen_lieu_id === sua.id)}
          ten={(dl.ten_quy_cach_them || {})[sua.id] || []} tai={tai} />}
        {loi && <div className="kho-loi">{loi}</div>}
        <div className="kho-hang" style={{ marginTop: '1rem' }}>
          <button className="btn btn-primary" type="submit" disabled={dang}>{dang ? 'Đang lưu…' : 'Lưu'}</button>
          <button className="btn btn-outline" type="button" onClick={() => { setSua(null); setLoi(''); }}>Huỷ</button>
          {sua.id && (
            <button className="btn btn-outline" type="button" onClick={() => setSua({ ...sua, dang_dung: sua.dang_dung ? 0 : 1 })}>
              {sua.dang_dung ? 'Ngừng dùng' : 'Dùng lại'} (bấm Lưu)
            </button>
          )}
          {sua.id && <button className="btn btn-outline" type="button" disabled={dang} onClick={xoa}>Xoá hẳn</button>}
        </div>
      </form>
    );
  }

  const demThieu = Object.fromEntries(Object.keys(THIEU).map((ma) => [ma, dl.nguyen_lieu.filter((n) => thieu_(ma, n)).length]));
  return (
    <div>
      {loi && <div className="kho-loi">{loi}</div>}
      {suaDuoc && Object.values(demThieu).some(Boolean) && (
        <div className="kho-canh">
          <span><TriangleAlert className="ic" size="1em" /> Thiếu thông tin:</span>
          {Object.entries(THIEU).map(([ma, [nhan]]) => demThieu[ma] > 0 && (
            <button key={ma} onClick={() => { setThieu(thieu === ma ? null : ma); setTab('tat_ca'); setTim(''); }}>{demThieu[ma]} thiếu {nhan}{thieu === ma && <>{' '}<Check className="ic" size="1em" /></>}</button>
          ))}
        </div>
      )}
      <div className="kho-hang">
        <input className="input" placeholder="Tìm nguyên liệu (gõ không dấu được)" value={tim} onChange={(e) => setTim(e.target.value)} />
        <select className="input" style={{ flex: 0, minWidth: '8rem' }} value={sapXep} onChange={(e) => setSapXep(e.target.value)}>
          <option value="ten">Theo tên</option><option value="nhom">Theo nhóm</option><option value="gia">Theo giá</option><option value="moi">Mới thêm</option>
        </select>
        {suaDuoc && <button className="btn btn-primary" onClick={() => setSua({ ...MAU })}>+ Thêm</button>}
        {suaDuoc && <button className="btn btn-outline" onClick={() => setDanhMuc(true)}>Nhóm & nhà cung cấp</button>}
      </div>
      <div className="kho-tabs">
        {[{ id: 'tat_ca', ten: 'Tất cả' }, ...dl.nhom].map((n) => (
          <button key={n.id} className={`kho-tab ${tab === n.id ? 'on' : ''}`} onClick={() => setTab(n.id)}>{n.ten}</button>
        ))}
      </div>
      <div className="kho-luoi">
        {ds.map((n) => (
          <div key={n.id} className={`kho-the ${n.dang_dung ? '' : 'ngung'}`} onClick={() => (moThe ? moThe(n.id, n.ten) : suaDuoc && setSua({ ...n }))}>
            <b>{n.ten}{!n.dang_dung && ' · ngừng dùng'}</b>
            {suaDuoc && moThe && <button className="btn btn-sm btn-outline" style={{ float: 'right' }} onClick={(e) => { e.stopPropagation(); setSua({ ...n }); }}>Sửa</button>}
            <div className="kho-nho">{n.nhom_ten || 'Chưa có nhóm'} · đơn vị {n.don_vi_hien || n.don_vi_luu}</div>
            <div className="kho-nho">
              {n.gia_nhap !== undefined && <>Giá {n.gia_nhap === null ? <span className="kho-thieu">chưa có</span> : `${tien(n.gia_nhap)}/${n.don_vi_luu}`}{' · '}</>}
              Hạn {n.han_ngay == null ? <span className="kho-thieu">?</span> : `${n.han_ngay} ngày`}
              {' · '}Tối thiểu {n.ton_toi_thieu == null ? <span className="kho-thieu">?</span> : `${n.ton_toi_thieu} ${n.don_vi_luu}`}
            </div>
          </div>
        ))}
      </div>
      {!ds.length && <p className="text-gray">Không có nguyên liệu nào khớp.</p>}
    </div>
  );
}

/** KHO-DON-VI-1 B3 — quy cách đóng gói của MỘT nguyên liệu: "1 gói = 500 g" (gõ theo đơn vị hiện — thùng cũng gõ theo gam, chủ quán 30.11); sửa số tại chỗ,
 *  tắt / bật, thêm. Máy chủ đổi về đơn vị lưu; tên chọn trong danh sách máy chủ gửi (ten_quy_cach). Chỉ chủ quán / quản lý thấy khối này. */
function QuyCach({ nl, ds, ten, tai }) {
  const [moi, setMoi] = useState({ don_vi: '', so: '' });
  const [dang, setDang] = useState(false);
  const dvHien = nl.don_vi_hien || nl.don_vi_luu;
  const ghi = async (lam, tin) => {
    if (dang) return false;
    setDang(true);
    try { await lam(); baoXong(tin); await tai(); return true; } catch (e) { baoLoiTu('lưu quy cách', e); return false; } finally { setDang(false); }
  };
  const tenChon = ten;   // máy chủ đã lọc: bỏ tên trùng đơn vị nguyên liệu (Trứng "quả") và tên đã có (cả cái đã tắt — bật lại dòng đó)
  const tenMoi = tenChon.includes(moi.don_vi) ? moi.don_vi : tenChon[0] || '';
  return (
    // khối nằm trong <form> sửa nguyên liệu: Enter ở ô quy cách KHÔNG gửi form nguyên liệu
    <div style={{ marginTop: '0.75rem' }} onKeyDown={(e) => { if (e.key === 'Enter') e.preventDefault(); }}>
      <h4 className="kho-muc">Quy cách đóng gói</h4>
      {ds.map((q) => (
        <div key={q.id} className="kho-dong">
          <span>1 {q.don_vi} =</span>
          <input key={`${q.id}-${q.so_luu}`} className="input kho-hep" type="number" min="0" step="any" inputMode="decimal" aria-label={`1 ${q.don_vi} bằng bao nhiêu ${dvHien}`} defaultValue={soGon(q.so_hien)}
            onBlur={async (e) => {   // máy chủ từ chối / ô trống → trả lại số đang lưu (không để ô hiện số sai)
              const o = e.target;
              if (Math.abs(Number(o.value) - q.so_hien) <= 1e-9) return;
              if (o.value === '' || !(await ghi(() => api.put(`/kho/quy-cach/${q.id}`, { so: o.value, so_don_vi: dvHien }), `Đã sửa quy cách ${q.don_vi}`))) o.value = soGon(q.so_hien);
            }} />
          <span style={{ flex: 1 }}>{dvHien}{!q.dang_dung && <span className="kho-nho"> · đã tắt</span>}</span>
          <button type="button" className="btn btn-sm btn-outline" disabled={dang} onClick={() => ghi(() => api.put(`/kho/quy-cach/${q.id}`, { dang_dung: q.dang_dung ? 0 : 1 }),
            `${q.dang_dung ? 'Đã tắt' : 'Đã bật'} quy cách ${q.don_vi}`)}>{q.dang_dung ? 'Tắt' : 'Bật'}</button>
        </div>
      ))}
      {tenChon.length > 0 && <div className="kho-dong">
        <span>1</span>
        <select className="input kho-chon-dv" aria-label="Tên quy cách" value={tenMoi} onChange={(e) => setMoi({ ...moi, don_vi: e.target.value })}>
          {tenChon.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
        <span>=</span>
        <input className="input kho-hep" type="number" min="0" step="any" inputMode="decimal" aria-label={`Số ${dvHien}`} value={moi.so} onChange={(e) => setMoi({ ...moi, so: e.target.value })} />
        <span>{dvHien}</span>
        <button type="button" className="btn btn-outline" disabled={dang || !(Number(moi.so) > 0)} onClick={async () => {
          if (await ghi(() => api.post('/kho/quy-cach', { nguyen_lieu_id: nl.id, don_vi: tenMoi, so: moi.so, so_don_vi: dvHien }), `Đã thêm quy cách ${tenMoi}`)) setMoi({ ...moi, so: '' });
        }}>Thêm</button>
      </div>}
    </div>
  );
}

/** Nhóm nguyên liệu + nhà cung cấp: sửa tên tại chỗ, thêm mới. */
function DanhMuc({ dl, tai, dong }) {
  const [moi, setMoi] = useState({ nhom: '', 'nha-cung-cap': '' });
  const [dangGhi, setDangGhi] = useState(false);
  const ghi = async (duong, id, than) => {
    setDangGhi(true);
    try { if (id) await api.put(`/kho/${duong}/${id}`, than); else await api.post(`/kho/${duong}`, than); baoXong(id ? 'Đã lưu thay đổi' : 'Đã thêm mới'); tai(); return true; } catch (e) { baoLoiTu('lưu', e); return false; } finally { setDangGhi(false); }
  };
  const khoi = (duong, tieuDe, ds) => (
    <div className="card" style={{ padding: '1rem', marginBottom: '1rem' }}>
      <h3 className="card-title">{tieuDe}</h3>
      {ds.map((x) => (
        <div key={x.id} className="kho-dong">
          <input className="input" defaultValue={x.ten} onBlur={(e) => e.target.value !== x.ten && ghi(duong, x.id, { ...x, ten: e.target.value })} />
          {duong === 'nha-cung-cap' && (
            <input className="input" placeholder="SĐT" defaultValue={x.sdt || ''} onBlur={(e) => e.target.value !== (x.sdt || '') && ghi(duong, x.id, { ...x, sdt: e.target.value })} />
          )}
        </div>
      ))}
      <div className="kho-dong">
        <input className="input" placeholder="Thêm mới…" value={moi[duong]} onChange={(e) => setMoi({ ...moi, [duong]: e.target.value })} />
        <button className="btn btn-outline" disabled={dangGhi} onClick={async () => { if (await ghi(duong, null, { ten: moi[duong] })) setMoi({ ...moi, [duong]: '' }); }}>{dangGhi ? 'Đang lưu…' : 'Thêm'}</button>
      </div>
    </div>
  );
  return (
    <div>
      <ThanhLui ten="Nguyên liệu" duong="Kho › Thiết lập › Nguyên liệu › Nhóm & nhà cung cấp" onLui={dong} />
      {khoi('nhom', 'Nhóm nguyên liệu', dl.nhom)}
      {khoi('nha-cung-cap', 'Nhà cung cấp', dl.nha_cung_cap)}
    </div>
  );
}
