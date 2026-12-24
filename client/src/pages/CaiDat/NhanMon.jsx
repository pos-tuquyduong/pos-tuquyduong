/**
 * NHAN-MON-1 — Cài đặt quán › Nhãn món (ANH-O-2: thẻ riêng /settings?the=nhanMon; chỉ chủ quán ghi; máy chủ kiểm quyền). Khuôn phần danh sách của NhuCau.jsx:
 * ↑ ↓ thứ tự · chip xem trước · tên (≤ 20 ký tự) · màu (bộ màu có tên của máy chủ) · số món đang gắn · Ẩn/Hiện · Xoá (hỏi ngay trong màn, nói số món sẽ bị
 * gỡ, gợi ý Ẩn). Sửa tên / màu / thứ tự / ẩn hiện → "Lưu danh sách" (MỘT yêu cầu); Xoá ghi ngay (đường riêng). Tích nhãn cho món: trang món ›
 * "Mô tả hiển thị trên web" (FormThongTinMon). Quầy thấy nhãn mới khi màn Bán hàng tải lại menu.
 * ANH-O-2: nhãn có mã cố định (ma_he_thong) có ô ảnh nhóm (OAnhThe loại "o" — ảnh hiện ở Menu App), thêm ô "Nhiều ưu đãi nhất" và ô số ngày nhãn "Mới" (dời từ thẻ App khách hàng).
 * Ô ảnh chỉ vẽ cho mã mà máy chủ báo có ô (khoá của o_co_dinh) — mã lạ không có đường tải thì không vẽ nút.
 */
import { useEffect, useRef, useState } from 'react';
import { ArrowUp, ArrowDown, Plus, Trash2 } from 'lucide-react';
import { api, nhuCauApi, anhTheApi } from '../../utils/api';   // nhãn món: nhuCauApi.nhan / luuNhan / xoaNhan · ảnh ô: anhTheApi.oCoDinh
import { useAuth } from '../../contexts/AuthContext';
import { baoXong, baoLoiTu, lyDoLoi } from '../../components/thongBaoKho.js';
import { OAnhThe } from '../BanHang/AnhMon';   // ANH-O-2: cùng ô ảnh như "Ảnh ô …" ở màn món (ANH-APP-1)

const TEN_TOI_DA = 20;   // cùng số máy chủ (server/utils/nhanMon.js TEN_TOI_DA)
const MAU_MOI = 'do';
const SO_NGAY_MAC_DINH = '7';   // nhãn "Mới" khi chưa cài — cùng số máy chủ (server/utils/nhuCau.js SO_NGAY_MAC_DINH)
const gon = (ds) => JSON.stringify(ds.map((r) => [r.id, r.ten.trim(), r.mau, Number(r.hien)]));
const khoa = (ds) => ds.map((r) => ({ ...r, k: r.id }));   // k = khoá dòng (dòng mới chưa có id)

export default function NhanMon() {
  const { user } = useAuth();
  const [anhO, setAnhO] = useState({});     // ANH-O-2: { <mã ô cố định>: đường dẫn | null } — khoá = ô máy chủ có
  const [soNgay, setSoNgay] = useState(null);   // chuỗi số ngày nhãn "Mới" — null = chưa tải (lỗi tải → không vẽ ô, không hiện "7" sai)
  const [ds, setDs] = useState(null);       // danh sách đang sửa
  const [goc, setGoc] = useState(null);     // danh sách đã lưu
  const [mau, setMau] = useState([]);       // [{ ma, ten, nen, chu }]
  const [toiDa, setToiDa] = useState(null); // số nhãn tối đa mỗi món — máy chủ trả (TOI_DA_NHAN_MON), không viết cứng
  const [hoiXoa, setHoiXoa] = useState(null);
  const [dang, setDang] = useState(false);
  const [loiTai, setLoiTai] = useState('');
  const dem = useRef(0);

  const chu = user?.role === 'owner';   // QUYEN-THEM-1: quản lý được trao qt_hoa_don chỉ thấy ô số ngày nhãn "Mới"; danh sách nhãn + ảnh nhóm vẫn chỉ chủ quán
  useEffect(() => {
    if (!chu) { setDs([]); setGoc([]); } else nhuCauApi.nhan().then((r) => { const d = khoa(r.nhan || []); setDs(d); setGoc(d); setMau(r.mau || []); setToiDa(r.toi_da); })
      .catch((e) => { setLoiTai(lyDoLoi(e)); baoLoiTu('tải danh sách nhãn món', e); });
    if (chu) anhTheApi.oCoDinh().then(setAnhO, (e) => baoLoiTu('tải ảnh nhóm', e));   // lỗi → không vẽ ô ảnh (danh sách nhãn vẫn dùng được)
    api.get('/settings/so_ngay_mon_moi').then((r) => setSoNgay(String(r.data?.value ?? SO_NGAY_MAC_DINH)))
      .catch((e) => (e.status === 404 ? setSoNgay(SO_NGAY_MAC_DINH) : baoLoiTu('tải số ngày nhãn "Mới"', e)));
  }, []);

  if (!ds) return loiTai ? <p style={{ color: 'var(--do)' }}>Chưa tải được danh sách nhãn món: {loiTai}</p> : null;

  const viec = async (ten, lam) => {   // một thao tác ghi: khoá mọi ô trong lúc chờ; lỗi thì báo, KHÔNG đổi gì trên màn
    if (dang) return;
    setDang(true);
    try { await lam(); } catch (e) { baoLoiTu(ten, e); } finally { setDang(false); }
  };
  const suaDong = (k, them) => setDs(ds.map((r) => (r.k === k ? { ...r, ...them } : r)));
  const doiCho = (i, j) => { if (j < 0 || j >= ds.length) return; const d = [...ds]; [d[i], d[j]] = [d[j], d[i]]; setDs(d); };
  const veMau = (ma) => mau.find((m) => m.ma === ma) || {};
  const dsDoi = gon(ds) !== gon(goc);
  const tenSai = ds.some((r) => !r.ten.trim());

  const luuSoNgay = async () => {
    try { await api.put('/settings', { settings: { so_ngay_mon_moi: soNgay.trim() } }); baoXong(soNgay.trim() === '0' ? 'Đã tắt nhãn "Mới"' : `Món tạo trong ${soNgay.trim()} ngày có nhãn "Mới"`); }
    catch (e) { baoLoiTu('lưu số ngày nhãn "Mới"', e); }
  };
  const laChu = user?.role === 'owner';
  const coO = (ma) => Object.prototype.hasOwnProperty.call(anhO, ma);   // không dùng Object.hasOwn (Safari < 15.4 — luật R8 của GIAODIEN-4)
  const oAnh = (ma, ten) => coO(ma) && (
    <OAnhThe api={anhTheApi} loai="o" ma={ma} anh={anhO[ma]} ten={ten} laChu={laChu} onDoi={(a) => setAnhO((d) => ({ ...d, [ma]: a }))} layTep={api.taiTep} />);

  const luuDs = () => viec('lưu danh sách nhãn món', async () => {
    const r = await nhuCauApi.luuNhan(ds.map(({ id, ten, mau: m, hien }) => ({ id: id ?? null, ten: ten.trim(), mau: m, hien: Number(hien) })));
    const d = khoa(r.nhan || []);
    setDs(d); setGoc(d);
    baoXong('Đã lưu danh sách nhãn món');
  });
  const xacNhanXoa = (r) => viec('xoá nhãn món', async () => {
    const kq = await nhuCauApi.xoaNhan(r.id);
    const bo = (d) => d.filter((x) => x.id !== r.id);
    setDs(bo(ds)); setGoc(bo(goc)); setHoiXoa(null);
    baoXong(`Đã xoá nhãn "${r.ten}" — gỡ khỏi ${kq.so_mon} món`);
  });

  return (
    <div style={{ marginTop: '1.5rem' }}>
      <div className="card-title" style={{ marginBottom: '0.5rem' }}>Nhãn món (hiện ở màn Bán hàng, App và web)</div>
      <p style={{ color: 'var(--phu)', fontSize: 13, margin: '0 0 0.5rem' }}>
        Tích nhãn cho từng món ở trang món › "Mô tả hiển thị trên web" (mỗi món tối đa {toiDa} nhãn). Nhãn "Mới" tự gắn cho món mới tạo theo số ngày cài ở ô dưới đây. Ảnh nhóm ở mỗi nhãn hiện trên Menu App.
      </p>
      {soNgay !== null && (
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', margin: '0 0 0.75rem' }}>
          <span>Nhãn <b>&quot;Mới&quot;</b> ở App cho món tạo trong</span>
          <input className="form-input" type="number" min={0} max={365} step={1} style={{ width: 90 }} data-viec="so-ngay" value={soNgay}
            aria-label="Số ngày nhãn Mới" onChange={(e) => setSoNgay(e.target.value)} />
          <span>ngày (0 = tắt)</span>
          <button type="button" className="btn btn-primary" data-viec="luu-so-ngay" disabled={!/^\d+$/.test(soNgay.trim())} onClick={luuSoNgay}>Lưu</button>
        </div>
      )}
      {chu && <>
      {ds.map((r, i) => {
        const m = veMau(r.mau);
        return (
          <div key={r.k}>
            <div className="nc-dong" data-dong-nhan={r.id ?? ''}>
              <button type="button" className="btn btn-outline nc-nho" data-viec="len" disabled={dang || i === 0} onClick={() => doiCho(i, i - 1)} aria-label="Lên"><ArrowUp size={14} /></button>
              <button type="button" className="btn btn-outline nc-nho" data-viec="xuong" disabled={dang || i === ds.length - 1} onClick={() => doiCho(i, i + 1)} aria-label="Xuống"><ArrowDown size={14} /></button>
              <span style={{ background: m.nen, color: m.chu, borderRadius: 999, padding: '0 8px', fontSize: 12, fontWeight: 700, whiteSpace: 'nowrap', opacity: Number(r.hien) ? 1 : 0.45 }}>
                {r.ten.trim() || '…'}</span>
              {r.ma_he_thong && oAnh(r.ma_he_thong, `nhóm ${r.ten.trim()}`)}
              <input className="form-input nc-o-ten" data-viec="ten" disabled={dang} value={r.ten} maxLength={TEN_TOI_DA} placeholder="Tên nhãn" aria-label="Tên nhãn"
                onChange={(e) => suaDong(r.k, { ten: e.target.value })} />
              <select className="form-input" style={{ width: 'auto' }} data-viec="mau" disabled={dang} value={r.mau} aria-label="Màu nhãn" onChange={(e) => suaDong(r.k, { mau: e.target.value })}>
                {mau.map((x) => <option key={x.ma} value={x.ma}>{x.ten}</option>)}
              </select>
              <span className="nc-so-mon">{r.id ? <>{r.so_mon || 0} món đang gắn</> : 'Chưa lưu'}{r.ma_he_thong === 'moi' ? ' · tự gắn món mới' : ''}</span>
              <button type="button" className="btn btn-outline" data-viec="an-hien" disabled={dang} onClick={() => suaDong(r.k, { hien: Number(r.hien) ? 0 : 1 })}>{Number(r.hien) ? 'Ẩn' : 'Hiện'}</button>
              <button type="button" className="btn btn-outline" data-viec="xoa" disabled={dang} aria-label={`Xoá ${r.ten}`}
                onClick={() => (r.id ? setHoiXoa(r.k) : setDs(ds.filter((x) => x.k !== r.k)))}><Trash2 size={14} /></button>
            </div>
            {hoiXoa === r.k && (
              <div className="nc-hoi" data-viec="hoi-xoa">
                Xoá nhãn &quot;{r.ten}&quot;? Đang gắn ở {r.so_mon || 0} món — xoá sẽ gỡ khỏi cả {r.so_mon || 0} món, không lấy lại được.{r.ma_he_thong ? ' Ảnh nhóm đã tải cho nhãn này cũng bị xoá theo.' : ''}
                {Number(r.hien) ? ' Muốn tạm không hiện thì chọn Ẩn.' : ''}
                <div style={{ display: 'flex', gap: 8, marginTop: 6, flexWrap: 'wrap' }}>
                  {!!Number(r.hien) && <button type="button" className="btn btn-outline" data-viec="an-thay-xoa" disabled={dang} onClick={() => { suaDong(r.k, { hien: 0 }); setHoiXoa(null); }}>Ẩn thay vì xoá</button>}
                  <button type="button" className="btn btn-danger" data-viec="xac-nhan-xoa" disabled={dang} onClick={() => xacNhanXoa(r)}>Xoá hẳn</button>
                  <button type="button" className="btn btn-outline" onClick={() => setHoiXoa(null)}>Thôi</button>
                </div>
              </div>
            )}
          </div>
        );
      })}
      {coO('uu_dai') && (
        <div className="kho-nho" style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '0.75rem 0 0' }}>
          Ảnh nhóm Nhiều ưu đãi nhất — hiện ở thanh nhóm Menu App {oAnh('uu_dai', 'nhóm Nhiều ưu đãi nhất')}
        </div>
      )}
      <div style={{ display: 'flex', gap: 8, marginTop: 8, alignItems: 'center', flexWrap: 'wrap' }}>
        <button type="button" className="btn btn-outline" data-viec="them" disabled={dang} onClick={() => setDs([...ds, { id: null, ten: '', mau: MAU_MOI, hien: 1, so_mon: 0, k: `moi-${++dem.current}` }])}>
          <Plus size={14} /> Thêm nhãn
        </button>
        <button type="button" className="btn btn-primary" data-viec="luu-ds" disabled={dang || !dsDoi || tenSai} onClick={luuDs}>Lưu danh sách</button>
        {dsDoi && <span className="nc-phu">{tenSai ? 'Còn dòng chưa có tên' : 'Có thay đổi chưa lưu'}</span>}
      </div>
      </>}
    </div>
  );
}
