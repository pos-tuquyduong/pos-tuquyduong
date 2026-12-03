/**
 * KHO-1 — Nguyên liệu: tìm (gõ không dấu vẫn ra), sắp xếp, tab theo nhóm; quản lý nhóm + nhà cung cấp. Chỉ chủ / quản lý vào màn này.
 * KHO-GON-2 D1/D3: chạm một nguyên liệu → thẻ nguyên liệu (moThe).
 * KHO-THE-1: thêm / sửa / ngừng dùng / xoá / quy cách / ảnh đều ở THẺ (A1 "+ Thêm" mở thẻ ở chế độ mới — bỏ form 10 ô); sắp xếp dùng chung với Tồn kho
 * (SAP_XEP_NL — cần tồn + lô nên tải thêm /kho/ton), nhớ theo máy.
 * KHO-SUA-LOAT-1: nút "✎ Sửa hàng loạt" (chỉ người máy chủ cho sửa — duoc_sua) → bảng SuaLoat thay lưới thẻ, bộ lọc nhóm + ô tìm dùng tiếp; khối
 * "Nhà cung cấp" dời sang tab riêng Kho › Thiết lập › Nhà cung cấp (NhaCungCap.jsx) — ở đây chỉ còn Nhóm nguyên liệu.
 * KHO-SUA-LOAT-2: giữ quyền chỉnh tay + số máy chủ dùng + mốc của /kho/ton (kiem) cho cột "Đang có" của bảng; bấm "Tên" ở bảng → tenChieu (A→Z / Z→A),
 * chọn ở ô sắp xếp thì bỏ.
 */
import { useEffect, useMemo, useState } from 'react';
import { Pencil } from 'lucide-react';
import { api } from '../../utils/api';
import { baoXong, baoLoiTu } from '../../components/thongBaoKho.js';   // BAO-1a
import ThanhLui from './ThanhLui';   // KHO-MON-1 D3: nút lui ở trên
import SuaLoat from './SuaLoat';   // KHO-SUA-LOAT-1
import { AnhNho } from './AnhNguyenLieu';
import { boDau, so, SAP_XEP_NL, TEN_SAP_XEP_NL, docSapXep, ghiSapXep, sapTheoTen } from './chung';

const KHOA_SAP_XEP = 'kho_sx_nl';

export default function NguyenLieu({ moThe, lamMoi = 0 }) {
  const [dl, setDl] = useState({ nguyen_lieu: [], nhom: [], nha_cung_cap: [] });
  const [ton, setTon] = useState(new Map());
  const [kiem, setKiem] = useState({});
  const [loi, setLoi] = useState('');
  const [tim, setTim] = useState('');
  const [sapXep, setSapXep] = useState(() => docSapXep(KHOA_SAP_XEP, 'ten'));
  const [tab, setTab] = useState('tat_ca');
  const [danhMuc, setDanhMuc] = useState(false);
  const [suaLoat, setSuaLoat] = useState(false);
  const [tenChieu, setTenChieu] = useState(null);

  const tai = () => Promise.all([api.get('/kho/nguyen-lieu'), api.get('/kho/ton')])
    .then(([n, t]) => { setDl(n); setTon(new Map(t.nguyen_lieu.map((x) => [x.id, x]))); setKiem({ duoc_chinh_tay: t.duoc_chinh_tay, ton_kiem: t.ton_kiem, moc: t.moc, moc_luc: t.moc_luc }); }).catch((e) => setLoi(e.message));
  useEffect(() => { tai(); }, [lamMoi]);   // KHO-GON-2 D3: tải lại khi đóng thẻ nguyên liệu (giữ bộ lọc, ô tìm)

  const ds = useMemo(() => {
    const t = boDau(tim.trim());
    const loc = dl.nguyen_lieu.map((n) => ({ ...n, ton: ton.get(n.id)?.ton ?? 0, ton_hien: ton.get(n.id)?.ton_hien, lo: ton.get(n.id)?.lo || [], anh: ton.get(n.id)?.anh ?? null }))
      .filter((n) => tab === 'tat_ca' || n.nhom_id === tab)
      .filter((n) => !t || boDau(n.ten).includes(t));
    return suaLoat && tenChieu ? sapTheoTen(loc, tenChieu) : loc.sort(SAP_XEP_NL[sapXep]);
  }, [dl, ton, tim, tab, sapXep, suaLoat, tenChieu]);
  const doiSapXep = (v) => { setSapXep(v); ghiSapXep(KHOA_SAP_XEP, v); setTenChieu(null); };
  const bamTen = () => setTenChieu((c) => ((c ?? (sapXep === 'ten' ? 'az' : null)) === 'az' ? 'za' : 'az'));

  if (danhMuc) return <DanhMuc dl={dl} tai={tai} dong={() => setDanhMuc(false)} />;
  return (
    <div>
      {loi && <div className="kho-loi">{loi}</div>}
      <div className="kho-hang">
        <input className="input" placeholder="Tìm nguyên liệu (gõ không dấu được)" value={tim} onChange={(e) => setTim(e.target.value)} />
        <select className="input" style={{ flex: 0, minWidth: '9rem' }} aria-label="Sắp xếp" value={sapXep} onChange={(e) => doiSapXep(e.target.value)}>
          {Object.entries(TEN_SAP_XEP_NL).map(([ma, ten]) => <option key={ma} value={ma}>{ten}</option>)}
        </select>
        {!suaLoat && <button className="btn btn-primary" onClick={() => moThe('moi', 'Thêm nguyên liệu')}>+ Thêm</button>}
        {!suaLoat && dl.duoc_sua && <button className="btn btn-outline" onClick={() => setSuaLoat(true)}><Pencil className="ic" size="1em" /> Sửa hàng loạt</button>}
        {!suaLoat && <button className="btn btn-outline" onClick={() => setDanhMuc(true)}>Nhóm nguyên liệu</button>}
      </div>
      <div className="kho-tabs">
        {[{ id: 'tat_ca', ten: 'Tất cả' }, ...dl.nhom].map((n) => (
          <button key={n.id} className={`kho-tab ${tab === n.id ? 'on' : ''}`} onClick={() => setTab(n.id)}>{n.ten}</button>
        ))}
      </div>
      {suaLoat && <SuaLoat dl={dl} ds={ds} ton={ton} kiem={kiem} tenChieu={tenChieu} bamTen={bamTen} thoat={() => { setSuaLoat(false); setTenChieu(null); }} taiLai={tai} />}
      {!suaLoat && <div className="kho-luoi">
        {ds.map((n) => (
          <div key={n.id} className={`kho-the ${n.dang_dung ? '' : 'ngung'}`} onClick={() => moThe(n.id, n.ten)}>
            <div className="kho-hang" style={{ alignItems: 'center', flexWrap: 'nowrap', margin: 0 }}>
              <AnhNho id={n.id} anh={n.anh} />
              <b>{n.ten}{!n.dang_dung && ' · ngừng dùng'}</b>
            </div>
            <div className="kho-nho">{n.nhom_ten || 'Chưa có nhóm'} · đơn vị {n.don_vi_hien || n.don_vi_luu}{n.nha_cung_cap_ten && ` · ${n.nha_cung_cap_ten}`}</div>
            <div className="kho-nho">Đang có {so(n.ton_hien)} {n.don_vi_hien || n.don_vi_luu}{n.lo.length > 0 && ` · ${n.lo.length} lô`}</div>
          </div>
        ))}
      </div>}
      {!ds.length && <p className="text-gray">Không có nguyên liệu nào khớp.</p>}
    </div>
  );
}

/** Nhóm nguyên liệu: sửa tên tại chỗ, thêm mới (nhà cung cấp: tab riêng — KHO-SUA-LOAT-1 E0). */
function DanhMuc({ dl, tai, dong }) {
  const [moi, setMoi] = useState({ nhom: '' });
  const [dangGhi, setDangGhi] = useState(false);
  const ghi = async (duong, id, than) => {
    setDangGhi(true);
    try {
      const r = id ? await api.put(`/kho/${duong}/${id}`, than) : await api.post(`/kho/${duong}`, than);
      baoXong(id ? 'Đã lưu thay đổi' : r.da_co ? 'Tên này đã có — dùng dòng có sẵn' : 'Đã thêm mới');   // KHO-THE-1 B3/B4: trùng không dấu → dòng có sẵn
      tai(); return true;
    } catch (e) { baoLoiTu('lưu', e); return false; } finally { setDangGhi(false); }
  };
  const khoi = (duong, tieuDe, ds) => (
    <div className="card" style={{ padding: '1rem', marginBottom: '1rem' }}>
      <h3 className="card-title">{tieuDe}</h3>
      {ds.map((x) => (
        <div key={x.id} className="kho-dong">
          <input className="input" defaultValue={x.ten} onBlur={(e) => e.target.value !== x.ten && ghi(duong, x.id, { ...x, ten: e.target.value })} />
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
      <ThanhLui ten="Nguyên liệu" duong="Kho › Thiết lập › Nguyên liệu › Nhóm nguyên liệu" onLui={dong} />
      {khoi('nhom', 'Nhóm nguyên liệu', dl.nhom)}
    </div>
  );
}
