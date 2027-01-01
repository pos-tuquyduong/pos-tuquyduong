/**
 * KHO-GON-3 (gộp TonKho + NguyenLieu cũ) — MỘT danh sách nguyên liệu cho mọi vai trò: mỗi thứ một dòng (tên, nhóm, hạn gần nhất, số đang có), chạm → thẻ nguyên liệu
 * (Nhập, Xuất, Chỉnh tồn, sửa, ảnh — KHO-THE-1). Lọc Sắp hết / Gần hết hạn / từng nhóm, ô tìm gõ không dấu, sắp xếp nhớ theo máy. Cờ thiếu / hạn do máy chủ tính.
 * Chủ / quản lý thêm: "+ Thêm", "Sửa cả loạt" (SuaLoat — chỉ người máy chủ cho sửa: duoc_sua), "Nhóm nguyên liệu". Hai màn đó là lớp `man` trên đường dẫn (index.jsx).
 * KHO-SUA-LOAT-2: bảng sửa cần quyền chỉnh tay + số máy chủ dùng + mốc của /kho/ton (kiem); bấm "Tên" ở bảng → tenChieu (A→Z / Z→A), chọn ở ô sắp xếp thì bỏ.
 */
import { useEffect, useMemo, useState } from 'react';
import { ChevronRight, Pencil } from 'lucide-react';
import { api } from '../../utils/api';
import { useChuaLuu } from '../../components/ThanhLuu';   // rời màn khi đang gõ dở → được hỏi
import { baoXong, baoLoiTu } from '../../components/thongBaoKho.js';   // BAO-1a
import SuaLoat from './SuaLoat';   // KHO-SUA-LOAT-1
import { AnhNho } from './AnhNguyenLieu';
import { boDau, so, sapHet, canHan, SAP_XEP_NL, TEN_SAP_XEP_NL, docSapXep, ghiSapXep, sapTheoTen } from './chung';

const KHOA_SAP_XEP = 'kho_sx_ton';
const TAT_CA = 'tat_ca';
const LOC = { het: sapHet, han: (n) => !!canHan(n.lo) };
const CHU_HAN = { sap_het: 'sắp hết hạn', qua_han: 'quá hạn' };
const ddmm = (luc) => `${luc.slice(8, 10)}/${luc.slice(5, 7)}`;
const DL_TRONG = { nguyen_lieu: [], nhom: [], nha_cung_cap: [] };

/** Dòng phụ dưới tên: nhóm · hạn gần nhất (đỏ khi sắp / quá hạn). */
function DongPhu({ n }) {
  const han = (n.lo || []).find((l) => l.han_dung), xau = canHan(n.lo);
  return <small>{[!n.dang_dung && 'Ngừng dùng', n.nhom_ten || 'Chưa xếp nhóm'].filter(Boolean).join(' · ')}{han && ` · hạn ${ddmm(han.han_dung)}`}{xau && <span className="kho-am"> · {CHU_HAN[xau]}</span>}</small>;
}

export default function NguyenLieu({ quanLy, man, moMan, lui, moThe, lamMoi = 0 }) {
  const [ton, setTon] = useState(null);
  const [dl, setDl] = useState(DL_TRONG);   // chủ / quản lý: dữ liệu để sửa
  const [loi, setLoi] = useState('');
  const [tim, setTim] = useState('');
  const [sapXep, setSapXep] = useState(() => docSapXep(KHOA_SAP_XEP, 'ten'));
  const [loc, setLoc] = useState(TAT_CA);   // TAT_CA | 'het' | 'han' | id nhóm
  const [tenChieu, setTenChieu] = useState(null);

  const tai = () => Promise.all([api.get('/kho/ton'), quanLy ? api.get('/kho/nguyen-lieu') : DL_TRONG]).then(([t, n]) => { setTon(t); setDl(n); setLoi(''); }).catch((e) => setLoi(e.message));
  useEffect(() => { tai(); }, [lamMoi]);   // eslint-disable-line react-hooks/exhaustive-deps

  const kiem = useMemo(() => ({ duoc_chinh_tay: ton?.duoc_chinh_tay, ton_kiem: ton?.ton_kiem, moc: ton?.moc, moc_luc: ton?.moc_luc }), [ton]);   // KHO-SUA-LOAT-2: quyền chỉnh tay + số máy chủ dùng + mốc
  const suaLoat = man === 'loat' && dl.duoc_sua;
  const tonTheo = useMemo(() => new Map((ton?.nguyen_lieu || []).map((n) => [n.id, n])), [ton]);
  const ds = useMemo(() => {
    const t = boDau(tim.trim());
    const nguon = suaLoat ? dl.nguyen_lieu.map((n) => ({ ...tonTheo.get(n.id), ...n, ton: tonTheo.get(n.id)?.ton ?? 0, lo: tonTheo.get(n.id)?.lo || [] })) : [...(ton?.nguyen_lieu || [])];
    const r = nguon.filter((n) => loc === TAT_CA || (LOC[loc] ? LOC[loc](n) : n.nhom_id === loc)).filter((n) => !t || boDau(n.ten).includes(t));
    if (suaLoat && tenChieu) return sapTheoTen(r, tenChieu);
    return r.sort((a, b) => (Number(b.dang_dung) - Number(a.dang_dung)) || SAP_XEP_NL[sapXep](a, b));   // thứ ngừng dùng xuống cuối
  }, [ton, dl, tonTheo, tim, loc, sapXep, suaLoat, tenChieu]);
  const doiSapXep = (v) => { setSapXep(v); ghiSapXep(KHOA_SAP_XEP, v); setTenChieu(null); };
  const bamTen = () => setTenChieu((c) => ((c ?? (sapXep === 'ten' ? 'az' : null)) === 'az' ? 'za' : 'az'));

  if (!ton) return loi ? <div className="kho-loi">{loi}</div> : <p>Đang tải…</p>;
  if (man === 'nhom') return <NhomNguyenLieu ds={dl.nhom} tai={tai} />;
  const dem = (ma) => ton.nguyen_lieu.filter(LOC[ma]).length;
  const chip = [[TAT_CA, 'Tất cả'], ['het', 'Sắp hết', dem('het')], ['han', 'Gần hết hạn', dem('han')], ...ton.nhom_nguyen_lieu.map((n) => [n.id, n.ten])];
  return (
    <div>
      {loi && <div className="kho-loi">{loi}</div>}
      <div className="kho-hang">
        <input className="input" type="search" placeholder="Tìm nguyên liệu" aria-label="Tìm nguyên liệu" value={tim} onChange={(e) => setTim(e.target.value)} />
        <select className="input kho-o-sap-xep" aria-label="Sắp xếp" value={sapXep} onChange={(e) => doiSapXep(e.target.value)}>
          {Object.entries(TEN_SAP_XEP_NL).map(([ma, ten]) => <option key={ma} value={ma}>{ten}</option>)}
        </select>
        {quanLy && !suaLoat && <button className="btn btn-primary" onClick={() => moThe('moi')}>+ Thêm</button>}
        {quanLy && !suaLoat && dl.duoc_sua && <button className="btn btn-outline" onClick={() => { setTenChieu(null); moMan('loat'); }}><Pencil className="ic" size="1em" /> Sửa cả loạt</button>}
      </div>
      <div className="kho-tabs">
        {chip.map(([ma, ten, n]) => (
          <button key={ma} className={`kho-tab ${loc === ma ? 'on' : ''}`} aria-pressed={loc === ma} onClick={() => setLoc(ma)}>{ten}{n > 0 && <span className="kho-huy-hieu">{n}</span>}</button>
        ))}
      </div>
      {suaLoat && <SuaLoat dl={dl} ds={ds} ton={tonTheo} kiem={kiem} tenChieu={tenChieu} bamTen={bamTen} thoat={lui} taiLai={tai} />}
      {!suaLoat && ds.length > 0 && <div className="card kho-ds">
        {ds.map((n) => (
          <button key={n.id} type="button" className={`kho-ds-dong ${n.dang_dung ? '' : 'ngung'}`} onClick={() => moThe(n.id, n.ten)}>
            <AnhNho id={n.id} anh={n.anh} />
            <span className="kho-ds-ten"><b>{n.ten}</b><DongPhu n={n} /></span>
            <span className={`kho-ds-so ${sapHet(n) ? 'kho-am' : ''}`}>{so(n.ton_hien)} {n.don_vi_hien || n.don_vi_luu}</span>
            <ChevronRight className="ql-chevron" size={16} aria-hidden="true" />
          </button>
        ))}
      </div>}
      {!ds.length && <p className="text-gray">Không có nguyên liệu nào khớp.</p>}
      {quanLy && !suaLoat && <button className="btn btn-outline" style={{ marginTop: '0.75rem' }} onClick={() => moMan('nhom')}>Nhóm nguyên liệu</button>}
    </div>
  );
}

/** Nhóm nguyên liệu: sửa tên tại chỗ, thêm mới. */
function NhomNguyenLieu({ ds, tai }) {
  const [moi, setMoi] = useState('');
  const [dangGhi, setDangGhi] = useState(false);
  useChuaLuu('kho-nhom-nl', !dangGhi && moi !== '');
  const ghi = async (id, than) => {
    setDangGhi(true);
    try {
      const r = id ? await api.put(`/kho/nhom/${id}`, than) : await api.post('/kho/nhom', than);
      baoXong(id ? 'Đã lưu thay đổi' : r.da_co ? 'Tên này đã có — dùng dòng có sẵn' : 'Đã thêm mới');   // KHO-THE-1 B3/B4: trùng không dấu → dòng có sẵn
      tai(); return true;
    } catch (e) { baoLoiTu('lưu', e); return false; } finally { setDangGhi(false); }
  };
  return (
    <div className="card" style={{ padding: '1rem' }}>
      {ds.map((x) => (
        <div key={x.id} className="kho-dong">
          <input className="input" aria-label={`Tên nhóm ${x.ten}`} defaultValue={x.ten} onBlur={(e) => e.target.value !== x.ten && ghi(x.id, { ...x, ten: e.target.value })} />
        </div>
      ))}
      <div className="kho-dong">
        <input className="input" placeholder="Thêm nhóm mới…" value={moi} onChange={(e) => setMoi(e.target.value)} />
        <button className="btn btn-outline" disabled={dangGhi || !moi.trim()} onClick={async () => { if (await ghi(null, { ten: moi })) setMoi(''); }}>{dangGhi ? 'Đang lưu…' : 'Thêm'}</button>
      </div>
    </div>
  );
}
