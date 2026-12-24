// THONG-BAO-KM-1 bước 2 — tấm soạn tin 2 bước: (1) "Muốn báo gì" — loại tin từ máy chủ; (2) chữ + xem trước màn khoá, chỗ mở, gửi cho ai (đếm khách),
// khi nào, hạn ưu đãi, gửi thử (CHỈ chủ quán — chủ quán 10.12 câu 1). Dùng cho Soạn mới, "Gửi lại tin này" và Sửa tin hẹn (suaId — PUT /tin/:id).
// Mọi số luật lấy từ `kt` (GET /thong-bao/khoi-tao); máy chủ kiểm lại hết.
import { useEffect, useState } from 'react';
import { Send, Clock, X, Smartphone } from 'lucide-react';
import { api } from '../../utils/api';
import { hienNgayGio } from '../../utils/ngayVN';
import { baoXong, baoLoiTu, lyDoLoi } from '../../components/thongBaoKho.js';
import LoiO from '../../components/LoiO';
import { MO_CHON, tachMo, ghepMo, chonMaTin, thieuMaTrongChu, moThieuMa, ghepNhom, tachNhom, soMacDinh, conLai, theConTrong, tuLoai, thanTin } from './tinh';

const O = { display: 'grid', gap: 4, marginBottom: 10 };
const PHU = { color: 'var(--phu)', fontSize: 12 };

export default function SoanTin({ kt, ban, suaId, dong, xong }) {
  const [f, setF] = useState(ban);   // null = đang ở bước 1 (chọn loại)
  const [henGio, setHenGio] = useState(!!(ban && ban.hen));
  const [dem, setDem] = useState(null);
  const [mon, setMon] = useState(null);   // món trên App (khi chọn "Một món") — cùng danh sách màn Xem trước App
  const [sdtThu, setSdtThu] = useState(kt.sdt_quan || '');
  const [dang, setDang] = useState(false);
  const [loi, setLoi] = useState('');
  const doi = (k, v) => setF((x) => ({ ...x, [k]: v }));
  // THONG-BAO-KM-2: chọn mã săn sale → mở đúng mã đó, {ma} / mã cũ trong chữ đổi theo; chữ lệch mã thì chặn gửi (thieuMaTrongChu, máy chủ kiểm lại)
  const chonMa = (ma) => setF((x) => chonMaTin(x, ma));

  const mo = f ? tachMo(f.mo) : null;
  const { ma: maNhom, so: soNhom } = tachNhom(f ? f.gui_cho : '');
  const nhomChon = kt.nhom_khach.find((n) => n.ma === maNhom);
  const guiCho = ghepNhom(nhomChon, soNhom);   // '' = chưa chọn xong (số ngày trống / sai)

  useEffect(() => {
    if (!guiCho) { setDem(null); return undefined; }
    const t = setTimeout(() => {
      api.get(`/thong-bao/dem?gui_cho=${encodeURIComponent(guiCho)}`).then(setDem).catch((e) => { setDem(null); baoLoiTu('đếm khách của nhóm', e); });
    }, 300);
    return () => clearTimeout(t);
  }, [guiCho]);
  const canMon = !!mo && mo.kieu === 'mon' && mon === null;
  useEffect(() => {
    if (canMon) api.get('/products/nhom/xem-truoc').then((r) => setMon(r.data || [])).catch((e) => { setMon([]); baoLoiTu('tải món trên App', e); });
  }, [canMon]);

  if (!f) {
    return (
      <div className="card" style={{ marginBottom: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: 8 }}>
          <b style={{ flex: 1 }}>Muốn báo gì?</b>
          <button type="button" className="btn btn-outline" onClick={dong} aria-label="Đóng"><X size={16} /></button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 8 }}>
          {kt.loai.map((l) => (
            <button type="button" key={l.ma} className="btn btn-outline" data-viec="chon-loai" onClick={() => setF(tuLoai(l))} style={{ justifyContent: 'flex-start' }}>
              <span aria-hidden="true">{l.bieu_tuong}</span> {l.ten}
            </button>
          ))}
        </div>
      </div>
    );
  }

  const conTieuDe = conLai(f.tieu_de, kt.gioi_han.tieu_de), conNoiDung = conLai(f.noi_dung, kt.gioi_han.noi_dung);
  const the = theConTrong(f.tieu_de, f.noi_dung);
  const chuDu = conTieuDe >= 0 && conNoiDung >= 0 && !!f.tieu_de.trim() && !!f.noi_dung.trim() && the.length === 0 && !moThieuMa(mo) && !thieuMaTrongChu(f);
  const du = chuDu && !!guiCho && (!henGio || !!f.hen);

  const gui = async (henLuc) => {
    setDang(true); setLoi('');
    try {
      const r = await (suaId ? api.put(`/thong-bao/tin/${suaId}`, thanTin({ ...f, gui_cho: guiCho }, henLuc)) : api.post('/thong-bao/tin', thanTin({ ...f, gui_cho: guiCho }, henLuc)));
      const canh = (r.canh_bao || []).map((c) => c.chu).join(' · ');
      baoXong(`${suaId ? 'Đã lưu tin' : henLuc ? 'Đã hẹn' : 'Đã gửi đi'} — gửi lúc ${hienNgayGio(r.tin.hen_luc)}${canh ? ` · Lưu ý: ${canh}` : ''}`);
      setDang(false);
      return xong();
    } catch (e) {
      setDang(false);
      if (e.code === 'GIO_YEN_LANG' && e.goi_y && window.confirm(`${e.message}\nHẹn lúc ${hienNgayGio(e.goi_y)}?`)) return gui(e.goi_y);
      setLoi(lyDoLoi(e)); return baoLoiTu(suaId ? 'sửa tin' : 'gửi tin', e);
    }
  };
  const guiThu = async () => {
    setDang(true); setLoi('');
    try {
      const r = await api.post('/thong-bao/gui-thu', { loai: f.loai, tieu_de: f.tieu_de, noi_dung: f.noi_dung, mo: f.mo, sdt: sdtThu.trim() });
      baoXong(`Đã gửi thử tới ${r.so_ok}/${r.so_may} máy của số ${sdtThu.trim() || kt.sdt_quan}`);
    } catch (e) { setLoi(lyDoLoi(e)); baoLoiTu('gửi thử', e); }
    setDang(false);
  };

  return (
    <div className="card" style={{ marginBottom: 12, maxWidth: 640 }}>
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: 8 }}>
        <b style={{ flex: 1 }}>{suaId ? 'Sửa tin hẹn' : 'Soạn tin'}</b>
        <button type="button" className="btn btn-outline" onClick={dong} aria-label="Đóng"><X size={16} /></button>
      </div>
      <div aria-label="Xem trước màn khoá" style={{ background: 'var(--nen-phu, #f3f3f3)', borderRadius: 12, padding: '10px 12px', marginBottom: 12, overflowWrap: 'anywhere' }}>
        <div style={PHU}><Smartphone size={12} /> Màn khoá điện thoại khách</div>
        <b>{f.tieu_de || 'Tiêu đề'}</b>
        <div>{f.noi_dung || 'Nội dung'}</div>
      </div>
      <label style={O}>Tiêu đề <span style={{ ...PHU, color: conTieuDe < 0 ? 'var(--do)' : PHU.color }}>còn {conTieuDe} ký tự</span>
        <input className="form-input" value={f.tieu_de} onChange={(e) => doi('tieu_de', e.target.value)} data-viec="tieu-de" />
      </label>
      <label style={O}>Nội dung <span style={{ ...PHU, color: conNoiDung < 0 ? 'var(--do)' : PHU.color }}>còn {conNoiDung} ký tự</span>
        <input className="form-input" value={f.noi_dung} onChange={(e) => doi('noi_dung', e.target.value)} data-viec="noi-dung" />
      </label>
      {the.length > 0 && <div style={{ color: 'var(--vang-dam)', fontSize: 13, marginBottom: 8 }}>Thay {the.join(', ')} bằng chữ thật trước khi gửi.</div>}
      {thieuMaTrongChu(f) && <div style={{ color: 'var(--vang-dam)', fontSize: 13, marginBottom: 8 }}>Ghi mã {mo.ma} trong tiêu đề hoặc nội dung trước khi gửi.</div>}
      <label style={O}>Chạm vào tin thì mở
        <select className="form-input" value={mo.kieu === 'ct' ? f.mo : mo.kieu} onChange={(e) => doi('mo', ghepMo({ kieu: e.target.value, ma: '' }))}>
          {mo.kieu === 'ct' && <option value={f.mo}>{f.mo}</option>}
          {MO_CHON.map((m) => <option key={m.ma} value={m.ma}>{m.ten}</option>)}
        </select>
      </label>
      {mo.kieu === 'mon' && (
        <label style={O}>Món
          <select className="form-input" value={mo.ma} onChange={(e) => doi('mo', ghepMo({ kieu: 'mon', ma: e.target.value }))}>
            <option value="">— chọn món —</option>
            {(mon || []).map((m) => <option key={m.ma} value={m.ma}>{m.ten}</option>)}
          </select>
        </label>
      )}
      {mo.kieu === 'ma' && (
        <label style={O}>Mã săn sale (mã đang bật "Hiện trên App")
          <select className="form-input" value={mo.ma} data-viec="chon-ma" onChange={(e) => chonMa(e.target.value)}>
            <option value="">— chọn mã —</option>
            {mo.ma && !(kt.ma_san_sale || []).some((m) => m.ma === mo.ma) && <option value={mo.ma}>{mo.ma} (không còn hiện)</option>}
            {(kt.ma_san_sale || []).map((m) => <option key={m.ma} value={m.ma}>{m.ma} — {m.mo_ta}</option>)}
          </select>
          {!(kt.ma_san_sale || []).length && <span style={PHU}>Chưa có mã nào bật "Hiện trên App" — bật ở màn Mã giảm giá.</span>}
        </label>
      )}
      <label style={O}>Gửi cho
        <select className="form-input" value={maNhom} data-viec="nhom"
          onChange={(e) => { const n = kt.nhom_khach.find((x) => x.ma === e.target.value); doi('gui_cho', ghepNhom(n, soMacDinh(n))); }}>
          {kt.nhom_khach.map((n) => <option key={n.ma} value={n.ma}>{n.ten}</option>)}
        </select>
      </label>
      {nhomChon?.tham_so?.kieu === 'hang' && (
        <select className="form-input" style={{ marginBottom: 10 }} value={soNhom} onChange={(e) => doi('gui_cho', ghepNhom(nhomChon, e.target.value))} aria-label="Hạng">
          {nhomChon.tham_so.lua_chon.map((h) => <option key={h.id} value={String(h.id)}>{h.ten}</option>)}
        </select>
      )}
      {nhomChon?.tham_so?.kieu === 'so_ngay' && (
        <label style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap', marginBottom: 10 }}>Chưa ghé từ
          <input className="form-input" type="number" style={{ width: 90 }} min={nhomChon.tham_so.min} max={nhomChon.tham_so.max} value={soNhom}
            onChange={(e) => doi('gui_cho', `${nhomChon.ma}:${e.target.value.trim()}`)} /> ngày trở lên
        </label>
      )}
      {dem && guiCho && (
        <div style={{ fontSize: 13, marginBottom: 10 }} data-viec="dem">
          <b>{dem.so_khach}</b> khách · <b>{dem.so_day}</b> khách nhận trên màn khoá{dem.so_du_tran > 0 && <> · {dem.so_du_tran} khách đã đủ {kt.cai_dat.toi_da_ngay} tin hôm nay (chỉ vào hộp tin)</>}
        </div>
      )}
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 8 }}>
        <label><input type="radio" checked={!henGio} onChange={() => setHenGio(false)} /> Gửi ngay</label>
        <label><input type="radio" checked={henGio} onChange={() => setHenGio(true)} /> Hẹn giờ</label>
      </div>
      {henGio && <input className="form-input" type="datetime-local" style={{ marginBottom: 6 }} value={f.hen} onChange={(e) => doi('hen', e.target.value)} aria-label="Giờ gửi" />}
      <div style={{ ...PHU, marginBottom: 10 }}>
        {kt.cai_dat.bo_gio_yen ? 'Gửi được mọi giờ (đã bỏ giới hạn giờ gửi).' : `Không gửi từ ${kt.cai_dat.gio_yen_tu} đến ${kt.cai_dat.gio_yen_den} — tin hẹn rơi vào giờ này tự chờ tới ${kt.cai_dat.gio_yen_den}.`}
        {' '}Mỗi khách nhận tối đa {kt.cai_dat.toi_da_ngay} tin / ngày trên màn khoá.
      </div>
      <label style={O}>Ưu đãi hết lúc (không bắt buộc — quá giờ này tin chưa gửi sẽ không gửi nữa)
        <input className="form-input" type="datetime-local" value={f.het_han} onChange={(e) => doi('het_han', e.target.value)} />
      </label>
      <div style={{ borderTop: '1px solid var(--vien)', paddingTop: 10, marginTop: 6, display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
        {kt.la_chu_quan && <>   {/* QUYEN-THEM-1: cờ máy chủ = duocLam(qt_thong_bao) — không có quyền thì ẩn hẳn (luật 5) */}
        <input className="form-input" style={{ width: 150 }} value={sdtThu} onChange={(e) => setSdtThu(e.target.value)} aria-label="Gửi thử tới SĐT" />
        <button type="button" className="btn btn-outline" data-viec="gui-thu" disabled={dang || !chuDu} onClick={guiThu}>Gửi thử</button>
        </>}
      </div>
      <LoiO loi={loi} />
      <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
        <button type="button" className="btn btn-primary" data-viec="gui" disabled={dang || !du} onClick={() => gui(henGio ? f.hen : '')}>
          {henGio ? <Clock size={16} /> : <Send size={16} />} {dang ? 'Đang gửi…' : suaId ? 'Lưu sửa' : henGio ? 'Hẹn giờ' : 'Gửi'}
        </button>
        <button type="button" className="btn btn-outline" onClick={dong}>Thôi</button>
      </div>
    </div>
  );
}
