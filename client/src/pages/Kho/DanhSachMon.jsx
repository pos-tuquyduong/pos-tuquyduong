/**
 * KHO-MON-1 A1 · A2 · C4 · D2 — danh sách món theo NHÓM MÓN (= tab quầy / App, pos_nhom_mon, đúng thứ tự); "Chưa xếp nhóm" cuối.
 * Ngay trong danh sách: "+ Nhóm mới", bút chì (đổi tên · Hiện ở quầy · Hiện trên App · xoá nhóm rỗng), ↑ ↓ thứ tự nhóm (route NHOM-MON-1), "Sắp thứ tự" món trong nhóm (/thu-tu-mon).
 * GON-MENU-1 B5: nút "Xoá nhóm" ở bút chì. XOA-MON-1: không mờ nữa — nhóm còn món (chưa xoá, kể cả ẩn) → hỏi "Xoá nhóm và N món" (DELETE …?kem_mon=1, máy chủ
 * xoá mềm mọi món + nhóm trong MỘT giao dịch); cuối trang ngăn "Món đã xoá (N)" + Khôi phục (XoaMon.jsx).
 * GON-MENU-2: đây là chỗ DUY NHẤT quản lý nhóm món (bảng Nhóm món ở "Giá bán" đã bỏ). Bút chì của nhóm Topping cố định chỉ mở "Số phần tối đa mỗi topping / ly" (không đổi tên / xoá /
 * công tắc); dòng "Khách thấy trên App: …" (chủ / quản lý) ở đầu danh sách = kết quả thật của /products/nhom/xem-truoc. B6: trong "Sắp thứ tự" có
 * nút "Xếp theo bán chạy (30 ngày)" — máy chủ đếm số phần, màn xếp (xepBanChay) rồi lưu bằng CÙNG đường PUT /products/nhom-thu-tu.
 * Chip "Chưa sẵn sàng bán N" = đúng danh sách + số máy chủ trả (/kho/mon-chua-san — cùng vị từ quầy chặn bán), không xét lại ở màn.
 * ANH-THE-1 A7: hộp sửa nhóm có ô ảnh nhóm (chỉ chủ quán đổi) — ảnh đọc từ GET /products/nhom (`/kho` không kèm ảnh), dùng ở tab nhóm màn Bán hàng.
 */
import { useEffect, useMemo, useState } from 'react';
import { Check, Pencil, TriangleAlert } from 'lucide-react';
import { api, anhTheApi } from '../../utils/api';
import { useChuaLuu } from '../../components/ThanhLuu';   // rời màn khi đang gõ dở → được hỏi
import { useAuth } from '../../contexts/AuthContext';
import { baoXong, baoLoiTu } from '../../components/thongBaoKho.js';
import AnhMon, { OAnhThe, OAnhCoDinh } from '../BanHang/AnhMon';
import ToppingToiDa from '../CaiDat/ToppingToiDa';
import { boDau, monNhom, soMonNhom, xepBanChay } from './chung';
import { MonDaXoa } from './XoaMon';   // XOA-MON-1

const KIEU = { pha_tai_cho: 'Pha khi có đơn', lam_san: 'Làm sẵn' };   // không có trong bảng = chưa định lượng
// Giá NULL = chưa có giá; giá 0 thật (hàng tặng) hợp lệ. MỘT vị từ cho cả số đếm lẫn lọc.
const chuaCoGia = (p) => !!p.is_active && p.price === null;

export default function DanhSachMon({ dl, quanLy, onMo, onThem, tai }) {
  const { hasPermission, user } = useAuth();
  const duocSua = hasPermission('sua_mon_gia');   // QUYEN-RA-1 L5: mọi nút sửa món / nhóm / thứ tự — máy chủ kiểm quyền này lần nữa
  const [chuaSan, setChuaSan] = useState({ ids: new Set(), so: 0 });
  useEffect(() => {
    api.get('/kho/mon-chua-san').then((r) => setChuaSan({ ids: new Set(r.mon.map((m) => m.san_pham_id)), so: r.so })).catch((e) => baoLoiTu('tải món chưa sẵn sàng', e));
  }, [dl]);
  const [xem, setXem] = useState(null);   // GON-MENU-2: đúng danh sách khách thấy trên App (CÙNG hàm menuApp ở máy chủ), tải lại mỗi khi dl đổi (bật / tắt hiện App, đổi tên, thứ tự); null = chưa tải xong → không vẽ dòng (không bịa "chưa có món nào")
  useEffect(() => {
    quanLy && api.get('/products/nhom/xem-truoc').then((r) => setXem(r.data || [])).catch((e) => { setXem(null); baoLoiTu('tải nhóm khách thấy trên App', e); });   // tải hỏng → không vẽ dòng (không để số cũ nói sai)
  }, [dl, quanLy]);
  const [anhNhom, setAnhNhom] = useState({});   // ANH-THE-1: mã nhóm → đường dẫn ảnh (cùng biểu thức BanHangMoi); tải hỏng → ô hiện hình ly
  useEffect(() => {
    api.get('/products/nhom').then((r) => setAnhNhom(Object.fromEntries((r.data || []).filter((g) => g.anh).map((g) => [g.ma, g.anh])))).catch((e) => baoLoiTu('tải ảnh nhóm', e));
  }, [dl]);
  const nhomTrenApp = [...new Map((xem || []).map((x) => [x.nhom, x])).values()].sort((a, b) => a.nhom_thu_tu - b.nhom_thu_tu);
  const [tim, setTim] = useState('');
  const [loc, setLoc] = useState(null);   // null | 'gia' | 'san'
  const [sapXep, setSapXep] = useState(false);
  const [dem, setDem] = useState({});   // B6: { mã nhóm: số phần 30 ngày } sau khi bấm Xếp theo bán chạy — chỉ hiện khi đang sắp
  const [nhap, setNhap] = useState(null);   // { ma: null (nhóm mới) | mã nhóm, ten }
  const [dang, setDang] = useState(false);
  useChuaLuu('kho-nhom-mon', !dang && !!nhap && nhap.ten !== (nhap.ma === null ? '' : dl.nhom_mon.find((n) => n.ma === nhap.ma)?.ten ?? ''));
  const nhom = dl.nhom_mon;

  const theoNhom = useMemo(() => {
    const t = boDau(tim.trim());
    const co = new Set(nhom.map((n) => n.ma));
    const hop = (p) => (!t || boDau(p.name).includes(t)) && (loc !== 'gia' || chuaCoGia(p)) && (loc !== 'san' || chuaSan.ids.has(p.id));
    return [...nhom, { ma: null, ten: 'Chưa xếp nhóm' }]
      .map((n) => ({ ...n, mon: dl.san_pham.filter((p) => (n.ma ? p.category === n.ma : !co.has(p.category)) && hop(p)) }))
      .filter((n) => n.mon.length || (n.ma && !t && !loc));
  }, [dl, nhom, tim, loc, chuaSan]);

  const lam = async (viec, loiBao, viecLoi, giuMo) => {   // giuMo: bật / tắt công tắc xong KHÔNG đóng bút chì
    if (dang) return;
    setDang(true);
    try { await viec(); baoXong(loiBao); if (!giuMo) setNhap(null); await tai(); } catch (e) { baoLoiTu(viecLoi, e); } finally { setDang(false); }
  };
  const nhomSua = nhap?.ma ? nhom.find((g) => g.ma === nhap.ma) : null;
  const oAnhNhom = nhomSua && <OAnhThe api={anhTheApi} loai="nhom" ma={nhomSua.ma} anh={anhNhom[nhomSua.ma] ?? null} ten={nhomSua.ten} laChu={user?.role === 'owner'}
    onDoi={(a) => setAnhNhom((m) => ({ ...m, [nhomSua.ma]: a }))} layTep={api.taiTep} />;   // ANH-THE-1: ô ảnh nhóm — MỘT chỗ cho hộp sửa nhóm thường và nhóm cố định
  // GON-MENU-2: CÙNG route NHOM-MON-1 mà bảng Nhóm món cũ (NhomGiaBan) từng gọi — không route mới
  const batQuay = (bat) => lam(() => api.put(`/products/nhom/${nhap.ma}`, { hien_quay: bat ? 1 : 0 }), bat ? 'Đã hiện nhóm ở quầy' : 'Đã ẩn nhóm ở quầy', 'đổi hiện ở quầy', true);
  const batApp = (bat) => lam(() => api.put(`/products/nhom/${nhap.ma}`, { hien_app: bat ? 1 : 0 }), bat ? 'Đã hiện nhóm trên App' : 'Đã ẩn nhóm trên App', 'đổi hiện trên App', true);
  const luuNhom = () => (nhap.ma
    ? lam(() => api.put(`/products/nhom/${nhap.ma}`, { ten: nhap.ten }), 'Đã đổi tên nhóm', 'đổi tên nhóm')
    : lam(() => api.post('/products/nhom', { ten: nhap.ten }), `Đã thêm nhóm ${nhap.ten}`, 'thêm nhóm'));
  const datThuTuNhom = (ma) => api.put('/products/nhom-thu-tu', { ma });   // MỘT đường lưu thứ tự nhóm (một giao dịch ở máy chủ) cho ↑ ↓ và cho xếp theo bán chạy
  const doiNhom = (i, d) => {
    const ma = nhom.map((n) => n.ma);
    [ma[i], ma[i + d]] = [ma[i + d], ma[i]];
    return lam(() => datThuTuNhom(ma), 'Đã đổi thứ tự nhóm', 'đổi thứ tự nhóm');
  };
  const xepBan = () => lam(async () => {
    const r = await api.get('/products/nhom/ban-chay');
    const d = Object.fromEntries(r.data.map((x) => [x.ma, x.so_phan]));
    await datThuTuNhom(xepBanChay(nhom, d));
    setDem(d);   // chỉ hiện số phần khi thứ tự đã đổi thật
  }, 'Đã xếp nhóm theo bán chạy 30 ngày — vẫn đổi tay được bằng ↑ ↓', 'xếp nhóm theo bán chạy');
  const con = nhap?.ma ? soMonNhom(dl, nhap.ma) : 0;   // B5: số món (kể cả ẩn) của nhóm đang sửa
  const xoaNhom = () => lam(() => api.delete(`/products/nhom/${nhap.ma}`), 'Đã xoá nhóm', 'xoá nhóm');   // bước 2 sau khi bấm "Xoá nhóm" (hỏi lại ngay trong màn, không window.confirm)
  const xoaKemMon = () => lam(() => api.delete(`/products/nhom/${nhap.ma}?kem_mon=1`), `Đã xoá nhóm và ${con} món — khôi phục món ở "Món đã xoá"`, 'xoá nhóm kèm món');   // XOA-MON-1
  const doiMon = (n, i, d) => {   // gửi ĐỦ mọi món của nhóm (cả món ẩn) theo thứ tự mới — máy chủ kiểm đủ
    const id = dl.san_pham.filter((p) => p.category === n.ma).map((p) => p.id);
    const a = id.indexOf(n.mon[i].id), b = id.indexOf(n.mon[i + d].id);
    [id[a], id[b]] = [id[b], id[a]];
    return lam(() => api.put(`/products/nhom/${n.ma}/thu-tu-mon`, { id }), 'Đã đổi thứ tự món', 'đổi thứ tự món');
  };
  const soGia = dl.san_pham.filter(chuaCoGia).length;
  const chip = (ma, nhan) => (
    <button type="button" className="kho-chip" aria-pressed={loc === ma} onClick={() => setLoc(loc === ma ? null : ma)}>
      {loc === ma && <><Check className="ic" size="1em" />{' '}</>}{nhan}
    </button>
  );

  return (
    <div>
      {(chuaSan.so > 0 || soGia > 0) && (
        <div className="kho-canh">
          <span><TriangleAlert className="ic" size="1em" /> Cần xem:</span>
          {chuaSan.so > 0 && chip('san', `Chưa sẵn sàng bán ${chuaSan.so}`)}
          {soGia > 0 && chip('gia', `${soGia} món chưa có giá`)}
        </div>
      )}
      {quanLy && xem && <p className="kho-nho">Khách thấy trên App: {nhomTrenApp.length ? nhomTrenApp.map((n) => `${n.nhom_ten} (${xem.filter((x) => x.nhom === n.nhom).length})`).join(' · ') : 'chưa có món nào'}</p>}
      <div className="kho-hang">
        <input className="input" placeholder="Tìm món" value={tim} onChange={(e) => setTim(e.target.value)} />
        {duocSua && <button className="btn btn-primary" onClick={onThem}>+ Thêm món</button>}
        {duocSua && <button className="btn btn-outline" onClick={() => setNhap({ ma: null, ten: '' })}>+ Nhóm mới</button>}
        {duocSua && <button className="kho-chip" aria-pressed={sapXep} onClick={() => { setSapXep(!sapXep); setDem({}); }}>{sapXep ? 'Xong sắp xếp' : 'Sắp thứ tự'}</button>}
        {sapXep && duocSua && <button className="btn btn-outline" disabled={dang} onClick={xepBan}>Xếp theo bán chạy (30 ngày)</button>}
      </div>
      {quanLy && <OAnhCoDinh api={anhTheApi} ma="tat_ca" ten="Tất cả" laChu={user?.role === 'owner'} layTep={api.taiTep} />}{/* ANH-APP-1: ô "Tất cả" đứng đầu hàng tab nhóm */}
      {nhap?.coDinh && (
        <div style={{ marginTop: '0.5rem' }}>
          {nhomSua && <div className="kho-nho" style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '0.5rem 0' }}>
            Ảnh nhóm {nhomSua.ten} — hiện ở thanh nhóm màn Bán hàng và trên web {oAnhNhom}</div>}{/* ANH-APP-1 (A1): nhóm cố định (Topping) cũng gắn được ảnh — trước đây khối này không có ô ảnh */}
          <ToppingToiDa />
          <button className="btn btn-outline" onClick={() => setNhap(null)}>Đóng</button>
        </div>
      )}
      {nhap && !nhap.coDinh && (
        <div className="kho-hang" style={{ marginTop: '0.5rem' }}>
          <input className="input" autoFocus maxLength={40} placeholder={nhap.ma ? 'Tên nhóm' : 'Tên nhóm mới — thành một tab ở quầy và App'} value={nhap.ten}
            onChange={(e) => setNhap({ ...nhap, ten: e.target.value })} onKeyDown={(e) => { if (e.key === 'Enter' && nhap.ten.trim()) luuNhom(); }} />
          <button className="btn btn-primary" disabled={dang || !nhap.ten.trim()} onClick={luuNhom}>{dang ? 'Đang lưu…' : 'Lưu nhóm'}</button>
          <button className="btn btn-outline" onClick={() => setNhap(null)}>Huỷ</button>
          {nhap.ma && !nhap.xoa && !nhomSua?.goc && <button className="btn btn-outline" disabled={dang} onClick={() => setNhap({ ...nhap, xoa: true })}>Xoá nhóm</button>}
          {nhap.ma && nhap.xoa && con === 0 && <>
            <span className="kho-nho">Xoá hẳn nhóm này?</span>
            <button className="btn btn-primary" disabled={dang} onClick={xoaNhom}>Xoá hẳn</button>
            <button className="btn btn-outline" onClick={() => setNhap({ ...nhap, xoa: false })}>Thôi</button>
          </>}
          {nhap.ma && nhap.xoa && con > 0 && <>
            <span className="kho-thieu">Nhóm còn {con} món: {monNhom(dl, nhap.ma).map((p) => p.name).join(', ')}</span>
            <button className="btn btn-primary" disabled={dang} onClick={xoaKemMon}>Xoá nhóm và {con} món</button>
            <button className="btn btn-outline" onClick={() => setNhap({ ...nhap, xoa: false })}>Thôi</button>
          </>}
          {oAnhNhom}
          {nhomSua && <>
            <label className="kho-nho"><input type="checkbox" checked={!!nhomSua.hien_quay} disabled={!duocSua || dang} onChange={(e) => batQuay(e.target.checked)} /> Hiện ở quầy</label>
            <label className="kho-nho"><input type="checkbox" checked={!!nhomSua.hien_app} disabled={!duocSua || dang} onChange={(e) => batApp(e.target.checked)} /> Hiện trên App</label>
          </>}
        </div>
      )}
      {theoNhom.map((n) => {
        const i = nhom.findIndex((g) => g.ma === n.ma);
        return (
          <div key={n.ma ?? 'chua'}>
            <div className="kho-nhom-dau">
              <h3 className="card-title">{n.ten}</h3>
              {n.co_dinh && <span className="kho-nho">nhóm cố định</span>}
              {n.ma && (duocSua || (quanLy && n.co_dinh)) && <button className="btn btn-sm btn-outline kho-sap-nut" aria-label={`Sửa nhóm ${n.ten}`} onClick={() => setNhap({ ma: n.ma, ten: n.ten, coDinh: !!n.co_dinh })}><Pencil size={14} /></button>}
              {sapXep && dem[n.ma] != null && <span className="kho-nho">{dem[n.ma]} phần</span>}
              {duocSua && sapXep && n.ma && <>
                <button className="btn btn-sm btn-outline kho-sap-nut" aria-label="Nhóm lên" disabled={dang || i <= 0} onClick={() => doiNhom(i, -1)}>↑</button>
                <button className="btn btn-sm btn-outline kho-sap-nut" aria-label="Nhóm xuống" disabled={dang || i >= nhom.length - 1} onClick={() => doiNhom(i, 1)}>↓</button>
              </>}
            </div>
            {!n.mon.length && <p className="kho-nho">Chưa có món — mở một món, chọn nhóm này.</p>}
            <div className="kho-luoi">
              {n.mon.map((p, j) => (
                <div key={p.id} className={`kho-the ${p.is_active ? '' : 'ngung'}`} onClick={() => !sapXep && onMo(p.id)}>
                  <div className="kho-hang" style={{ alignItems: 'center', flexWrap: 'nowrap' }}>
                    <AnhMon anh={p.anh} ten={p.name} nhom={p.category} kich={36} />
                    <b style={{ flex: 1, minWidth: 0 }}>{p.name}{!p.is_active && ' · ẩn'}</b>
                    {sapXep && n.ma && <>
                      <button className="btn btn-sm btn-outline kho-sap-nut" aria-label="Món lên" disabled={dang || j === 0 || !!tim || !!loc} onClick={() => doiMon(n, j, -1)}>↑</button>
                      <button className="btn btn-sm btn-outline kho-sap-nut" aria-label="Món xuống" disabled={dang || j === n.mon.length - 1 || !!tim || !!loc} onClick={() => doiMon(n, j, 1)}>↓</button>
                    </>}
                  </div>
                  <div className="kho-nho">
                    {p.la_topping ? 'Topping' : KIEU[p.kieu] || 'Chưa định lượng'} · {p.cong_thuc.length ? `${p.cong_thuc.length} nguyên liệu` : <span className="kho-thieu">chưa có công thức</span>}
                    {chuaCoGia(p) && <span className="kho-thieu"> · chưa có giá</span>}
                    {chuaSan.ids.has(p.id) && <span className="kho-thieu"> · chưa bán được</span>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}
      {quanLy && duocSua && <MonDaXoa ds={dl.da_xoa} tai={tai} />}
    </div>
  );
}
