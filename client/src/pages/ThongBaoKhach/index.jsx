/**
 * THONG-BAO-KM-1 bước 2 — màn "Thông báo cho khách" (/thong-bao, Quản lý › Khuyến mãi; quyền gui_thong_bao_khach — máy chủ kiểm).
 * Khối: Người nhận (đếm khách) · Soạn tin · Gợi ý hôm nay (THONG-BAO-KM-2) · Sắp gửi (Sửa — quản lý trở lên, chủ quán 10.12 câu 12 · Huỷ) ·
 * Đã gửi ("Gửi lại tin này", Báo cáo) · Tự động (Giờ vàng tự báo: bật / tắt, sửa chữ — quản lý trở lên).
 * Mọi số luật lấy từ GET /thong-bao/khoi-tao; màn không viết cứng số nào.
 */
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, Plus, Pencil, Ban, RotateCcw, BarChart2, Lightbulb } from 'lucide-react';
import TieuDeMan from '../../components/TieuDeMan';
import NutLui from '../../components/NutLui';
import LoiO from '../../components/LoiO';
import { api } from '../../utils/api';
import { hienNgayGio } from '../../utils/ngayVN';
import { baoXong, baoLoiTu, lyDoLoi } from '../../components/thongBaoKho.js';
import SoanTin from './SoanTin';
import { tenNhom, tenMo, trangThaiTin, tuTin } from './tinh';

const PHU = { color: 'var(--phu)', fontSize: 13 };
const DONG = { borderTop: '1px solid var(--vien)', padding: '0.6rem 0', display: 'flex', gap: 8, alignItems: 'flex-start', flexWrap: 'wrap' };

/** Báo cáo một tin (GET /thong-bao/tin/:id/bao-cao) — số tính ở máy chủ. */
function BaoCaoTin({ id }) {
  const [bc, setBc] = useState(null);
  const [loi, setLoi] = useState('');
  useEffect(() => { api.get(`/thong-bao/tin/${id}/bao-cao`).then(setBc).catch((e) => { setLoi(lyDoLoi(e)); baoLoiTu('tải báo cáo tin', e); }); }, [id]);
  if (loi) return <LoiO loi={`Chưa tải được báo cáo: ${loi}`} />;
  if (!bc) return <div style={PHU}>Đang tải báo cáo…</div>;
  const nt = (ten, x) => `${ten} ${x.ok}/${x.may} máy · ${x.mo} lượt mở`;
  return (
    <div style={{ ...PHU, width: '100%', paddingLeft: 8, borderLeft: '3px solid var(--vien)' }} data-viec="bao-cao">
      <div>Gửi tới <b>{bc.may.tong}</b> máy · tới được <b>{bc.may.ok}</b> · lỗi {bc.may.loi} · máy đã gỡ App {bc.may.go}</div>
      <div>Mở từ màn khoá <b>{bc.mo.day}</b>{bc.mo.phan_tram !== null && <> (<b>{bc.mo.phan_tram}%</b> máy tới được)</>} · mở từ hộp tin {bc.mo.hop}</div>
      <div>{nt('iPhone', bc.nen_tang.ios)} · {nt('Android', bc.nen_tang.android)} · {nt('Trình duyệt', bc.nen_tang.web)}</div>
      <div>{bc.khach.day} khách nhận trên màn khoá · {bc.khach.hop} khách chỉ vào hộp tin{bc.khach.lo_gio > 0 && ` · ${bc.khach.lo_gio} khách không gửi (dừng giữa chừng)`}</div>
    </div>
  );
}

/** Một luật tự động: công tắc + chữ mẫu (PUT /thong-bao/luat/:ma). */
function LuatTuDong({ l, duocSua, tai }) {
  const [sua, setSua] = useState(null);   // null | { tieu_de, noi_dung }
  const luu = async (than) => {
    try { await api.put(`/thong-bao/luat/${l.ma}`, than); baoXong('Đã lưu'); setSua(null); } catch (e) { baoLoiTu('lưu tin tự động', e); }
    tai();
  };
  return (
    <div style={DONG} data-viec="tu-dong">
      <div style={{ flex: 1, minWidth: 200, overflowWrap: 'anywhere' }}>
        <b>{l.ten}</b> — {l.bat ? 'đang BẬT' : 'đang tắt'}
        <div style={PHU}>"{l.tieu_de}" — {l.noi_dung}</div>
        <div style={PHU}>Tính vào số tin / ngày của khách; trong giờ yên lặng chỉ vào hộp tin. Thẻ điền tự động: {l.the.map((t) => `{${t}}`).join(' ')}</div>
        {sua && (
          <div style={{ display: 'grid', gap: 6, marginTop: 6 }}>
            <input className="form-input" value={sua.tieu_de} onChange={(e) => setSua({ ...sua, tieu_de: e.target.value })} aria-label="Tiêu đề tin tự động" />
            <input className="form-input" value={sua.noi_dung} onChange={(e) => setSua({ ...sua, noi_dung: e.target.value })} aria-label="Nội dung tin tự động" />
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="button" className="btn btn-primary" onClick={() => luu({ tieu_de: sua.tieu_de, noi_dung: sua.noi_dung })}>Lưu chữ</button>
              <button type="button" className="btn btn-outline" onClick={() => setSua(null)}>Thôi</button>
            </div>
          </div>
        )}
      </div>
      {duocSua && <button type="button" className="btn btn-outline" data-viec="bat-tat" onClick={() => luu({ bat: !l.bat })}>{l.bat ? 'Tắt' : 'Bật'}</button>}
      {duocSua && !sua && <button type="button" className="btn btn-outline" onClick={() => setSua({ tieu_de: l.tieu_de, noi_dung: l.noi_dung })}><Pencil size={14} /> Sửa chữ</button>}
    </div>
  );
}

export default function ThongBaoKhach() {
  const [kt, setKt] = useState(null);
  const [nn, setNn] = useState(null);
  const [ds, setDs] = useState({ sap_gui: [], da_gui: [] });
  const [soan, setSoan] = useState(null);   // null | { ban, suaId? } — ban null = bước chọn loại
  const [taiLoi, setTaiLoi] = useState('');
  const [goiY, setGoiY] = useState([]);
  const [moBc, setMoBc] = useState(null);   // id tin đang mở báo cáo

  const tai = async () => {
    try {
      const [k, n, t] = await Promise.all([api.get('/thong-bao/khoi-tao'), api.get('/thong-bao/nguoi-nhan'), api.get('/thong-bao/tin')]);
      setKt(k); setNn(n); setDs(t); setTaiLoi('');
    } catch (e) { setTaiLoi(lyDoLoi(e)); baoLoiTu('tải màn thông báo', e); }
    // gợi ý riêng một lượt: lỗi gợi ý không làm hỏng cả màn
    api.get('/thong-bao/goi-y').then((r) => setGoiY(r.goi_y || [])).catch((e) => { setGoiY([]); baoLoiTu('tải gợi ý hôm nay', e); });
  };
  useEffect(() => { tai(); }, []);

  const huy = async (t) => {
    if (!window.confirm(`Huỷ tin "${t.tieu_de}"? Khách sẽ không nhận tin này.`)) return;
    try { await api.post(`/thong-bao/tin/${t.id}/huy`, {}); baoXong('Đã huỷ tin'); } catch (e) { baoLoiTu('huỷ tin', e); }
    tai();
  };
  const moSoan = (s) => { setSoan(s); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const nhom = (t) => tenNhom(t.gui_cho, kt && kt.nhom_khach);

  return (
    <div>
      <div className="tieu-de-hang"><NutLui den="/quan-ly" ten="Quản lý" /><TieuDeMan icon={Bell} ten="Thông báo cho khách" phu="Tin ưu đãi, món mới… tới điện thoại khách đã bật nhận tin" /></div>
      <LoiO loi={taiLoi && `Chưa tải được: ${taiLoi}`} />
      {kt && !kt.cai_dat.bat && (
        <div style={{ padding: '0.6rem 0.75rem', background: 'var(--vang-nhat)', border: '1px solid var(--vang)', borderRadius: 8, marginBottom: 12 }}>
          Công tắc <b>"Gửi thông báo cho khách"</b> đang TẮT — tin tới giờ sẽ không gửi (ghi "Lỡ giờ").{kt.la_chu_quan && <> Bật ở <Link to="/settings?the=appKh">Cài đặt › App khách hàng</Link>.</>}
        </div>
      )}
      {nn && (
        <div className="card" style={{ marginBottom: 12 }} data-viec="nguoi-nhan">
          <div className="card-title" style={{ marginBottom: 6 }}>Người nhận</div>
          <div><b>{nn.uu_dai}</b> khách bật "Ưu đãi &amp; tin mới" · <b>{nn.don_hang}</b> khách bật tin Đơn hàng</div>
          <div style={PHU}>iPhone {nn.ios} · Android {nn.android} · trình duyệt {nn.web} · {nn.tat_uu_dai_30} khách tắt ưu đãi trong 30 ngày qua</div>
        </div>
      )}
      {kt && (soan
        ? <SoanTin key={soan.suaId || 'moi'} kt={kt} ban={soan.ban} suaId={soan.suaId} dong={() => setSoan(null)} xong={() => { setSoan(null); tai(); }} />
        : <button type="button" className="btn btn-primary" style={{ marginBottom: 12 }} data-viec="soan" onClick={() => moSoan({ ban: null })}><Plus size={16} /> Soạn tin mới</button>)}

      {goiY.length > 0 && (
        <div className="card" style={{ marginBottom: 12 }}>
          <div className="card-title" style={{ marginBottom: 6 }}><Lightbulb size={16} /> Gợi ý hôm nay</div>
          {goiY.map((g) => (
            <div key={`${g.ma}-${g.tin.mo}-${g.tin.gui_cho}`} style={DONG} data-viec="goi-y">
              <div style={{ flex: 1, minWidth: 200, overflowWrap: 'anywhere' }}>
                <b>{g.ten}</b>{g.so_khach ? ` — ${g.so_khach} khách` : ''}
                <div style={PHU}>"{g.tin.tieu_de}" — {g.tin.noi_dung} · {nhom(g.tin)} · mở {tenMo(g.tin.mo)}</div>
                {g.loi && <div style={{ color: 'var(--vang-dam)', fontSize: 13 }}>Cần sửa trước khi gửi: {g.loi}</div>}
              </div>
              <button type="button" className="btn btn-outline" onClick={() => moSoan({ ban: tuTin(g.tin, false) })}><Pencil size={14} /> Soạn</button>
            </div>
          ))}
        </div>
      )}

      <div className="card" style={{ marginBottom: 12 }}>
        <div className="card-title" style={{ marginBottom: 6 }}>Sắp gửi</div>
        {ds.sap_gui.length === 0 && <div style={PHU}>Chưa có tin hẹn nào.</div>}
        {ds.sap_gui.map((t) => (
          <div key={t.id} style={DONG} data-viec="tin-hen">
            <div style={{ flex: 1, minWidth: 200, overflowWrap: 'anywhere' }}>
              <b>{t.tieu_de}</b> — {t.noi_dung}
              <div style={PHU}>Gửi lúc {hienNgayGio(t.hen_luc)} · {nhom(t)} · mở {tenMo(t.mo)}{t.het_han && ` · hết hạn ${hienNgayGio(t.het_han)}`}</div>
              <div style={PHU}>Tạo bởi {t.tao_boi}{t.sua_boi && ` · sửa bởi ${t.sua_boi} lúc ${hienNgayGio(t.sua_luc)}`}</div>
            </div>
            {kt?.duoc_sua && <button type="button" className="btn btn-outline" data-viec="sua" onClick={() => moSoan({ ban: tuTin(t, true), suaId: t.id })}><Pencil size={14} /> Sửa</button>}
            <button type="button" className="btn btn-outline" data-viec="huy" onClick={() => huy(t)}><Ban size={14} /> Huỷ</button>
          </div>
        ))}
      </div>

      <div className="card" style={{ marginBottom: 12 }}>
        <div className="card-title" style={{ marginBottom: 6 }}>Đã gửi</div>
        {ds.da_gui.length === 0 && <div style={PHU}>Chưa gửi tin nào.</div>}
        {ds.da_gui.map((t) => (
          <div key={t.id} style={DONG}>
            <div style={{ flex: 1, minWidth: 200, overflowWrap: 'anywhere' }}>
              <b>{t.tieu_de}</b> — {t.noi_dung}
              <div style={PHU}>{trangThaiTin(t)} · {hienNgayGio(t.bat_dau_luc || t.hen_luc)} · {nhom(t)}{t.tao_boi === 'tu_dong' && ' · tin tự động'}</div>
              <div style={PHU}>Tới {t.so_ok}/{t.so_may} máy · {t.so_mo} lượt mở</div>
            </div>
            <button type="button" className="btn btn-outline" data-viec="xem-bao-cao" onClick={() => setMoBc(moBc === t.id ? null : t.id)}><BarChart2 size={14} /> Báo cáo</button>
            <button type="button" className="btn btn-outline" data-viec="gui-lai" onClick={() => moSoan({ ban: tuTin(t, false) })}><RotateCcw size={14} /> Gửi lại tin này</button>
            {moBc === t.id && <BaoCaoTin id={t.id} />}
          </div>
        ))}
      </div>

      <div className="card">
        <div className="card-title" style={{ marginBottom: 6 }}>Tự động</div>
        <div style={DONG}>
          <div style={{ flex: 1 }}><b>Đơn đã sẵn sàng</b><div style={PHU}>Quầy bấm "Xong" đơn App khách tự đến lấy → khách nhận tin. Theo công tắc "Gửi thông báo cho khách".</div></div>
          {kt?.la_chu_quan && <Link className="btn btn-outline" to="/settings?the=appKh">Cài đặt</Link>}
        </div>
        {kt && (kt.tu_dong || []).map((l) => <LuatTuDong key={l.ma} l={l} duocSua={kt.duoc_sua} tai={tai} />)}
      </div>
    </div>
  );
}
