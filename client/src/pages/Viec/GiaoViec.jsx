/**
 * GIAO-VIEC-1 G1–G3 — tab "Việc": danh sách việc được giao (máy chủ đã lọc theo quyền xem của người đăng nhập), nhóm QUÁ HẠN · ĐANG CHỜ LÀM · XONG,
 * ô vuông báo xong (việc cần ảnh mở camera / chọn ảnh — thu nhỏ ở máy, Kho/anh.js), Đạt / Làm lại cho người giao, nút tròn (+) góc dưới phải CHỈ chủ quán +
 * quản lý mở tờ giao một màn. Giờ xong, tên người xong, hạn "Trong 1 giờ" do MÁY CHỦ ghi / tính — màn chỉ gửi lựa chọn.
 */
import { useCallback, useEffect, useState } from 'react';
import { Plus, Camera, Image as ImageIcon, Check, RotateCcw } from 'lucide-react';
import { viecApi } from '../../utils/api';
import { baoXong, baoLoiTu, lyDoLoi } from '../../components/thongBaoKho.js';
import LoiO from '../../components/LoiO';
import { hienNutThem, nhomViec, locViec, thamCa, TEN_AI_XEM, TEN_CA, THU } from './tinhGiao';

const NHAN = { tim: ['#6d28d9', '#ede9fe'], xanh: ['#0369a1', '#e0f2fe'], vang: ['#92400e', '#fef3c7'], do: ['#b91c1c', '#fee2e2'] };
const Nhan = ({ mau, children }) => <span style={{ color: NHAN[mau][0], background: NHAN[mau][1], borderRadius: 6, padding: '1px 6px', fontSize: 12 }}>{children}</span>;
const gio = (luc) => (luc ? `${luc.slice(11, 16)} ${luc.slice(8, 10)}/${luc.slice(5, 7)}` : '');
const MOI = { ten: '', ghi_chu: '', giao: 'tat_ca', nguoi_nhan: '', han: 'khong', gio: '', ngay: '', can_anh: false, can_kiem: false, ai_xem: 'ql', lap: 'khong', thu: [] };

/** Ảnh xem trong khung nổi (máy chủ kiểm quyền xem MỖI lần). */
export function XemAnh({ id, dong, lay = viecApi.anhGiao, ten = 'Ảnh khi xong việc' }) {   // HOAN-TIEN-2b: ảnh biên lai hoàn dùng lại (lay = hoanApi.anh)
  const [anh, setAnh] = useState(null);
  const [loi, setLoi] = useState('');
  useEffect(() => { lay(id).then((r) => setAnh(r.anh)).catch((e) => setLoi(lyDoLoi(e))); }, [id, lay]);
  return (
    <div className="hoi-pin-nen" role="dialog" aria-modal="true" aria-label={ten} onClick={dong}>
      <div className="hoi-pin" style={{ maxWidth: 520 }}>
        {anh ? <img src={anh} alt={ten} style={{ maxWidth: '100%', borderRadius: 8 }} /> : <LoiO loi={loi} />}
        {!anh && !loi && <div className="viec-phu">Đang tải ảnh…</div>}
        <div style={{ textAlign: 'right', marginTop: 8 }}><button className="btn btn-outline" onClick={dong}>Đóng</button></div>
      </div>
    </div>
  );
}

/** Đạt / Làm lại (lý do) — dùng ở danh sách và hộp Cần duyệt. */
export async function kiemViec(v, dat, xong) {
  const lyDo = dat ? '' : (window.prompt(`Làm lại "${v.ten}" — lý do?`) || '').trim();
  if (!dat && !lyDo) return;
  try { await viecApi.kiemGiao(v.id, dat, lyDo); baoXong(dat ? 'Đã kiểm: Đạt' : 'Đã gửi lại cho người làm'); } catch (e) { baoLoiTu('kiểm việc', e); } finally { xong(); }
}

function ToGiao({ nguoi, dong, xong }) {
  const [f, setF] = useState(MOI);
  const [loi, setLoi] = useState('');
  const [dang, setDang] = useState(false);
  const d = (phan) => setF((x) => ({ ...x, ...phan }));
  const gui = async (ev) => {
    ev.preventDefault();
    setDang(true); setLoi('');
    try {
      await viecApi.taoGiao({ ten: f.ten, ghi_chu: f.ghi_chu, giao: f.giao, nguoi_nhan: f.giao === 'nguoi' ? f.nguoi_nhan : undefined, can_anh: f.can_anh,
        can_kiem: f.can_kiem, ai_xem: f.ai_xem, han: { kieu: f.han, gio: f.gio, ngay: f.ngay }, lap: { kieu: f.lap, thu: f.thu } });
      baoXong('Đã giao việc'); dong(); xong();
    } catch (e) { setLoi(lyDoLoi(e)); } finally { setDang(false); }
  };
  const giaoGt = f.giao === 'nguoi' ? `u:${f.nguoi_nhan}` : f.giao;
  return (
    <div className="hoi-pin-nen" role="dialog" aria-modal="true" aria-label="Giao việc">
      <form className="hoi-pin" style={{ maxWidth: 480, display: 'grid', gap: 8 }} onSubmit={gui}>
        <b>Giao việc</b>
        <input className="input" autoFocus placeholder="Việc gì?" maxLength={120} value={f.ten} onChange={(e) => d({ ten: e.target.value })} />
        <input className="input" placeholder="Ghi chú (tuỳ chọn)" maxLength={300} value={f.ghi_chu} onChange={(e) => d({ ghi_chu: e.target.value })} />
        <label>Giao cho{' '}
          <select className="form-input" value={giaoGt} onChange={(e) => (e.target.value.startsWith('u:') ? d({ giao: 'nguoi', nguoi_nhan: e.target.value.slice(2) }) : d({ giao: e.target.value }))}>
            {Object.entries(TEN_CA).map(([m, t]) => <option key={m} value={m}>{t}</option>)}
            {nguoi.map((n) => <option key={n.username} value={`u:${n.username}`}>{n.ten || n.username}</option>)}
          </select>
        </label>
        <label>Hạn{' '}
          <select className="form-input" value={f.han} onChange={(e) => d({ han: e.target.value })}>
            <option value="khong">Không hạn</option><option value="mot_gio">Trong 1 giờ</option><option value="truoc">Trước giờ…</option>
            <option value="cuoi_ca">Cuối ca (giờ đóng cửa)</option><option value="ngay">Chọn ngày…</option>
          </select>
          {f.han === 'ngay' && <input className="form-input" type="date" value={f.ngay} onChange={(e) => d({ ngay: e.target.value })} />}
          {(f.han === 'truoc' || f.han === 'ngay') && <input className="form-input" type="time" value={f.gio} onChange={(e) => d({ gio: e.target.value })} />}
        </label>
        <label><input type="checkbox" checked={f.can_anh} onChange={(e) => d({ can_anh: e.target.checked })} /> 📷 Khi xong cần ảnh</label>
        <label><input type="checkbox" checked={f.can_kiem} onChange={(e) => d({ can_kiem: e.target.checked })} /> Cần kiểm lại (xong → Cần duyệt: Đạt / Làm lại)</label>
        <label>Ai xem được{' '}
          <select className="form-input" value={f.ai_xem} onChange={(e) => d({ ai_xem: e.target.value })}>
            {Object.entries(TEN_AI_XEM).map(([m, t]) => <option key={m} value={m}>{t}</option>)}
          </select>
        </label>
        <label>Lặp lại{' '}
          <select className="form-input" value={f.lap} onChange={(e) => d({ lap: e.target.value })}>
            <option value="khong">Không</option><option value="ngay">Hằng ngày</option><option value="thu">Theo thứ</option>
          </select>
        </label>
        {f.lap === 'thu' && (
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {THU.map(([so, ten]) => (
              <label key={so}><input type="checkbox" checked={f.thu.includes(so)}
                onChange={(e) => d({ thu: e.target.checked ? [...f.thu, so] : f.thu.filter((x) => x !== so) })} /> {ten}</label>
            ))}
          </div>
        )}
        <LoiO loi={loi} />
        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
          <button type="button" className="btn btn-outline" disabled={dang} onClick={dong}>Thôi</button>
          <button type="submit" className="btn btn-primary" disabled={dang || !f.ten.trim()}>{dang ? 'Đang giao…' : 'Giao'}</button>
        </div>
      </form>
    </div>
  );
}

export default function GiaoViec({ vaiTro, nguoi: toi }) {
  const [dl, setDl] = useState(null);
  const [loi, setLoi] = useState('');
  const [loc, setLoc] = useState('tat_ca');
  const [nguoi, setNguoi] = useState([]);
  const [moTo, setMoTo] = useState(false);
  const [xemAnh, setXemAnh] = useState(null);
  const [dang, setDang] = useState(false);
  const quanLy = hienNutThem(vaiTro);

  const tai = useCallback(async () => {
    try { setDl(await viecApi.giao(thamCa())); setLoi(''); } catch (e) { setLoi(lyDoLoi(e)); }
  }, []);
  useEffect(() => { tai(); }, [tai]);
  useEffect(() => { if (quanLy) viecApi.nguoiNhan().then((r) => setNguoi(r.nguoi || [])).catch(() => {}); }, [quanLy]);   // lỗi: tờ giao vẫn giao được theo ca

  const baoXongViec = async (v, tep) => {
    setDang(true);
    try {
      let khoi = null;
      if (tep) {
        const { thuNhoAnh, ANH_VIEC } = await import('../Kho/anh');
        khoi = await thuNhoAnh(tep, ANH_VIEC);
        if (!khoi) throw new Error('Máy không thu nhỏ được ảnh này — chọn ảnh khác');
      }
      await viecApi.xongGiao(v.id, khoi, thamCa());
      baoXong(v.can_kiem ? 'Đã báo xong — chờ người giao kiểm' : 'Đã báo xong');
    } catch (e) { baoLoiTu('báo xong', e); } finally { setDang(false); tai(); }
  };
  const ngungLap = async (v) => {
    if (!window.confirm(`Ngừng lặp lại "${v.ten}"? (việc hôm nay giữ nguyên)`)) return;
    try { await viecApi.ngungLap(v.id); baoXong('Đã ngừng lặp lại'); } catch (e) { baoLoiTu('ngừng lặp', e); } finally { tai(); }
  };

  if (!dl) return <div><LoiO loi={loi && `Chưa tải được việc: ${loi}`} />{!loi && <div className="viec-phu">Đang tải…</div>}</div>;
  const [kieu, gt] = loc.split(':');
  const nhom = nhomViec(locViec(dl.viec, { kieu, gia_tri: gt }, toi));
  const dongViec = (v) => (
    <div key={v.id} className="viec-the" style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
      {v.la_nguoi_lam && !v.xong_luc && (v.can_anh
        ? <label className="btn btn-outline" aria-label={`Báo xong ${v.ten} (cần ảnh)`} style={{ padding: '4px 8px' }}><Camera size={18} />
            <input type="file" accept="image/*" capture="environment" hidden disabled={dang} onChange={(e) => { const t = e.target.files?.[0]; e.target.value = ''; if (t) baoXongViec(v, t); }} /></label>
        : <input type="checkbox" aria-label={`Báo xong ${v.ten}`} disabled={dang} style={{ width: 22, height: 22 }} onChange={() => baoXongViec(v)} />)}
      {v.xong_luc && <Check size={20} color="#15803d" />}
      <div style={{ flex: 1, display: 'grid', gap: 3 }}>
        <b style={{ color: v.qua_han ? '#b91c1c' : undefined }}>{v.ten}</b>
        {v.ghi_chu && <span className="viec-phu">{v.ghi_chu}</span>}
        <span style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
          <Nhan mau="tim">{TEN_AI_XEM[v.ai_xem] || TEN_AI_XEM.ql}</Nhan>
          {v.can_anh === 1 && <Nhan mau="xanh">📷 cần ảnh</Nhan>}
          {v.han_luc && <Nhan mau={v.qua_han ? 'do' : 'vang'}>{v.qua_han ? 'quá hạn ' : 'hạn '}{gio(v.han_luc)}</Nhan>}
          {v.lap && <Nhan mau="xanh">lặp lại</Nhan>}
        </span>
        <span className="viec-phu">{v.nguoi_giao} giao cho {v.nguoi_nhan || TEN_CA[v.giao] || v.giao}
          {v.xong_luc && ` · xong ${gio(v.xong_luc)} bởi ${v.nguoi_xong}`}
          {v.kiem_tt === 'cho' && ' · chờ kiểm'}{v.kiem_tt === 'dat' && ` · Đạt (${v.nguoi_kiem})`}</span>
        {v.kiem_tt === 'lam_lai' && !v.xong_luc && <span style={{ color: '#b91c1c' }}>Làm lại: {v.ly_do_lam_lai} ({v.nguoi_kiem})</span>}
      </div>
      <div style={{ display: 'grid', gap: 4 }}>
        {v.co_anh === 1 && <button className="btn btn-sm btn-outline" onClick={() => setXemAnh(v.id)}><ImageIcon size={14} /> Ảnh</button>}
        {v.duoc_kiem && <button className="btn btn-sm btn-primary" onClick={() => kiemViec(v, true, tai)}>Đạt</button>}
        {v.duoc_kiem && <button className="btn btn-sm btn-outline" onClick={() => kiemViec(v, false, tai)}><RotateCcw size={14} /> Làm lại</button>}
        {v.duoc_ngung_lap && <button className="btn btn-sm btn-outline" onClick={() => ngungLap(v)}>Ngừng lặp</button>}
      </div>
    </div>
  );
  const phan = (ten, ds, mau) => ds.length > 0 && <><b style={{ color: mau, marginTop: 6 }}>{ten} ({ds.length})</b>{ds.map(dongViec)}</>;
  return (
    <div style={{ display: 'grid', gap: 8, paddingBottom: 80 }}>
      <LoiO loi={loi && `Chưa tải lại được: ${loi}`} />
      {quanLy && (
        <select className="form-input" style={{ maxWidth: 260 }} aria-label="Lọc việc" value={loc} onChange={(e) => setLoc(e.target.value)}>
          <option value="tat_ca">Tất cả</option><option value="toi_giao">Tôi giao</option>
          {Object.entries(TEN_CA).map(([m, t]) => <option key={m} value={`ca:${m}`}>{t}</option>)}
          {nguoi.map((n) => <option key={n.username} value={`nguoi:${n.username}`}>{n.ten || n.username}</option>)}
        </select>
      )}
      {!nhom.qua.length && !nhom.cho.length && !nhom.xong.length && <div className="viec-phu">Chưa có việc nào.</div>}
      {phan('QUÁ HẠN', nhom.qua, '#b91c1c')}
      {phan('ĐANG CHỜ LÀM', nhom.cho, undefined)}
      {phan('XONG HÔM NAY', nhom.xong, '#15803d')}
      {quanLy && <button className="nut-tron-them" aria-label="Giao việc" onClick={() => setMoTo(true)}><Plus size={28} /></button>}
      {moTo && <ToGiao nguoi={nguoi} dong={() => setMoTo(false)} xong={tai} />}
      {xemAnh && <XemAnh id={xemAnh} dong={() => setXemAnh(null)} />}
    </div>
  );
}
