// AM-THANH-1 — Quản lý › Âm thanh: chủ quán tải vài tiếng ngắn lên (máy chủ giữ trong CSDL), gán cho từng VIỆC ở quầy, nghe thử. Thay thẻ "Chuông đơn App" cũ
// (CaiDatChuong.jsx, KH-MUA-1): việc "Đơn App mới" vẫn lưu đúng 3 khoá don_app_chuong_* nên cài đặt đang có không mất. Danh sách việc, tiếng có sẵn và giới hạn
// (100 KB · 12 tiếng · 6 giây · tên 40) do MÁY CHỦ trả ở GET /am-thanh — màn không chép lại số nào. Khoá cài đặt cũng lấy từ đó (khoa_bat / khoa_tieng / khoa_am_luong).
// Tiếng KHÔNG nằm trong file sao lưu Excel (xem màn Sao lưu): mất thì tải lại.
import { useState, useEffect, useRef } from 'react';
import { Save, Play, Trash2, Upload, Bell } from 'lucide-react';
import { api } from '../../utils/api';
import { keuChuong, AM_LUONG_MAC_DINH } from '../../components/DonAppNoi';
import { baoXong, baoLoi, baoLoiTu, lyDoLoi } from '../../components/thongBaoKho.js';
import LoiO from '../../components/LoiO';

// Hai lỗi, hai câu, mỗi câu một chỗ — cùng khuôn với server/utils/amThanh.js (loiQuaLon / loiQuaDai); số lấy từ `gioi_han` máy chủ trả, không số cứng.
const loiQuaDai = (gioiHan) => `Tiếng dài quá — cắt còn dưới ${gioiHan.thoi_luong_ms / 1000 - 1} giây rồi tải lại`;   // máy nhận tới giới hạn, câu nói thấp hơn 1 giây để chừa biên
const loiQuaLon = (kichThuoc, gioiHan) => `Tệp nặng ${Math.ceil(kichThuoc / 1024)} KB, tối đa ${gioiHan.byte / 1024} KB — tệp .wav thường nặng, hãy dùng .mp3 hoặc .m4a (ghi âm trên iPhone ra .m4a là vừa)`;

/** Kiểm dung lượng: trả câu báo, hoặc '' nếu vừa. Tách riêng để chonTep kiểm ngay (chưa đọc cả tệp vào bộ nhớ) mà không dựng câu thứ hai. */
const kiemByte = (kichThuoc, gioiHan) => (kichThuoc > gioiHan.byte ? loiQuaLon(kichThuoc, gioiHan) : '');

/** Kiểm TRƯỚC khi gửi (máy chủ kiểm lại): trả câu báo, hoặc '' nếu được gửi. Thời lượng không đọc được (NaN / null) → không gửi. */
export function kiemTepTruocKhiGui(kichThuoc, thoiLuongMs, gioiHan) {
  const nang = kiemByte(kichThuoc, gioiHan);
  if (nang) return nang;
  if (!Number.isFinite(thoiLuongMs)) return 'Máy này không đọc được tiếng đó — chọn tệp mp3, m4a, wav hoặc ogg khác';
  if (thoiLuongMs > gioiHan.thoi_luong_ms) return loiQuaDai(gioiHan);
  return '';
}

/** Đọc thời lượng (ms) bằng chính bộ giải mã của máy; không giải mã được → NaN (máy này cũng sẽ không phát được tiếng đó). */
async function docThoiLuong(byte) {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    const ac = new AC();
    try {
      const dem = await new Promise((ok, loi) => { const p = ac.decodeAudioData(byte, ok, loi); if (p && p.then) p.then(ok, loi); });
      return Math.round(dem.duration * 1000);
    } finally { ac.close(); }
  } catch { return NaN; }
}

/** Cắt tên theo KÝ TỰ (máy chủ đếm `[...ten]`) — `.slice` thô cắt giữa cặp emoji làm encodeURIComponent ném URIError. */
export const catTen = (ten, toiDa) => [...ten].slice(0, toiDa).join('');

/** Trộn nháp với danh sách máy chủ vừa tải: việc ĐANG sửa dở (nháp khác bản chụp lần tải TRƯỚC) giữ nguyên; việc chưa chạm lấy giá trị máy chủ MỚI
 *  (nháp chưa chạm chỉ là bản chép cũ — giữ nó rồi bấm Lưu sẽ ghi đè thay đổi của người khác). gocCu = { ma: {bat, tieng, am_luong} } của lần tải trước. */
export function tronNhap(nhapCu, viecMoi, gocCu) {
  const bang = (x) => x && `${x.bat}|${x.tieng}|${x.am_luong}`;
  return Object.fromEntries(viecMoi.map((v) => {
    const moi = { bat: v.bat, tieng: v.tieng, am_luong: v.am_luong };
    const nhap = nhapCu[v.ma];
    return [v.ma, nhap && gocCu && bang(nhap) !== bang(gocCu[v.ma]) ? nhap : moi];
  }));
}

const giay = (ms) => `${(ms / 1000).toFixed(1).replace('.', ',')} giây`;
const dungLuong = (b) => `${Math.max(1, Math.round(b / 1024))} KB`;

export default function AmThanh() {
  const [du, setDu] = useState(null);          // { co_san, tieng, viec, gioi_han } — nguyên văn từ máy chủ
  const [nhap, setNhap] = useState({});        // ma việc → { bat, tieng, am_luong } đang sửa (chưa lưu)
  const [taiLoi, setTaiLoi] = useState(false);
  const [dang, setDang] = useState('');        // 'tai' | 'luu' | ''
  const [loi, setLoi] = useState('');          // chữ đỏ dưới nút Lưu (BAO-1b, như thẻ chuông cũ)
  const oTep = useRef(null);
  const goc = useRef(null);                // bản chụp việc của lần tải trước (để biết nháp nào đang sửa dở)

  const tai = async () => {
    try {
      const d = (await api.get('/am-thanh')).data;
      setDu(d); setTaiLoi(false);
      // tải lại sau khi tải lên / xoá / lưu KHÔNG ghi đè chỗ đang sửa chưa Lưu (tronNhap)
      const cu = goc.current;
      setNhap((n) => tronNhap(n, d.viec, cu));
      goc.current = Object.fromEntries(d.viec.map((v) => [v.ma, { bat: v.bat, tieng: v.tieng, am_luong: v.am_luong }]));
    } catch (e) { setTaiLoi(true); baoLoiTu('tải danh sách tiếng báo', e); }
  };
  useEffect(() => { tai(); }, []);   // eslint-disable-line react-hooks/exhaustive-deps -- chỉ nạp một lần khi mở màn

  if (!du) {
    return taiLoi
      ? <div><div className="card-title" style={{ margin: '0 0 0.5rem' }}>Chưa tải được tiếng báo</div><button className="btn btn-outline" onClick={tai}>Thử lại</button></div>
      : <div className="card-title" style={{ margin: 0 }}>Đang tải…</div>;
  }

  const duongCua = (tieng) => du.tieng.find((t) => `tai:${t.id}` === tieng)?.duong;
  const nghe = (tieng, amLuong) => keuChuong(tieng, amLuong, duongCua(tieng));

  const chonTep = async (e) => {
    const tep = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!tep) return;
    setDang('tai');
    try {
      const nang = kiemByte(tep.size, du.gioi_han);   // byte trước: tệp vượt dung lượng thì không đọc vào bộ nhớ
      if (nang) { baoLoi(nang); return; }
      const ms = await docThoiLuong(await tep.arrayBuffer());
      const sai = kiemTepTruocKhiGui(tep.size, ms, du.gioi_han);
      if (sai) { baoLoi(sai); return; }
      const ten = catTen(tep.name.replace(/\.[^.]+$/, '').trim(), du.gioi_han.ten) || 'Tiếng mới';
      await api.request(`/am-thanh?ten=${encodeURIComponent(ten)}&thoi_luong_ms=${ms}`, { method: 'POST', headers: { 'Content-Type': 'application/octet-stream' }, body: tep });
      baoXong(`Đã tải tiếng "${ten}"`);
      await tai();
    } catch (err) { baoLoiTu('tải tiếng lên', err); }
    finally { setDang(''); }
  };

  const xoa = async (t) => {
    if (!window.confirm(`Xoá tiếng "${t.ten}"? Việc nào đang dùng tiếng này sẽ về Ding.`)) return;
    try {
      const r = await api.delete(`/am-thanh/${t.id}`);
      const ve = (r.ve_ding || []).map((v) => v.ten);
      setNhap((n) => Object.fromEntries(Object.entries(n).map(([ma, x]) => [ma, x.tieng === `tai:${t.id}` ? { ...x, tieng: 'ding' } : x])));   // nháp đang trỏ tiếng vừa xoá → Ding (giống máy chủ)
      baoXong(ve.length ? `Đã xoá "${t.ten}". Các việc về Ding: ${ve.join(', ')}` : `Đã xoá "${t.ten}"`);
      await tai();
    } catch (err) { baoLoiTu('xoá tiếng', err); }
  };

  const coDoi = du.viec.some((v) => { const n = nhap[v.ma]; return n && (n.bat !== v.bat || n.tieng !== v.tieng || n.am_luong !== v.am_luong); });
  const luu = async () => {
    setDang('luu'); setLoi('');
    try {
      const settings = {};
      for (const v of du.viec) {
        const n = nhap[v.ma];
        settings[v.khoa_bat] = n.bat ? '1' : '0';
        settings[v.khoa_tieng] = n.tieng;
        settings[v.khoa_am_luong] = String(n.am_luong);
      }
      await api.put('/settings', { settings });
      baoXong('Đã lưu tiếng báo');
      await tai();
    } catch (err) { setLoi(lyDoLoi(err)); baoLoiTu('lưu tiếng báo', err); }
    finally { setDang(''); }
  };
  const sua = (ma, phan) => setNhap((n) => ({ ...n, [ma]: { ...n[ma], ...phan } }));
  const day = du.tieng.length >= du.gioi_han.so_tieng;

  return (
    <div>
      <div className="card-title" style={{ margin: '0 0 0.5rem' }}><Bell className="ic" size="1em" /> Tiếng của quán</div>
      <p style={{ color: 'var(--phu)', fontSize: 13, margin: '0 0 0.75rem' }}>
        Tải tiếng ngắn (mp3, m4a, wav, ogg) — mỗi tiếng tối đa {du.gioi_han.thoi_luong_ms / 1000} giây và {du.gioi_han.byte / 1024} KB, được {du.gioi_han.so_tieng} tiếng.
        Tiếng không nằm trong tệp Tải tất cả, Google Drive cất riêng (xem Cài đặt › Sao lưu).
      </p>
      {du.tieng.length === 0 && <div style={{ color: 'var(--phu)', fontSize: 13, marginBottom: 8 }}>Chưa có tiếng nào tải lên — các việc đang dùng 3 tiếng có sẵn.</div>}
      {du.tieng.map((t) => (
        <div key={t.id} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 0', borderBottom: '1px solid var(--vien)', flexWrap: 'wrap' }}>
          <b style={{ flex: '1 1 140px' }}>{t.ten}</b>
          <span style={{ color: 'var(--phu)', fontSize: 13 }}>{giay(t.thoi_luong_ms)} · {dungLuong(t.kich_thuoc)}</span>
          <button className="btn btn-outline" onClick={() => nghe(`tai:${t.id}`, AM_LUONG_MAC_DINH)} title="Nghe thử"><Play size={14} /> Nghe thử</button>
          <button className="btn btn-outline" onClick={() => xoa(t)} title="Xoá"><Trash2 size={14} /> Xoá</button>
        </div>
      ))}
      <input ref={oTep} type="file" accept="audio/*,.mp3,.m4a,.aac,.wav,.ogg,.opus" onChange={chonTep} style={{ display: 'none' }} />
      <button className="btn btn-outline" style={{ marginTop: 8 }} disabled={dang !== '' || day} onClick={() => oTep.current && oTep.current.click()}>
        <Upload size={14} /> {dang === 'tai' ? 'Đang tải…' : '+ Tải tiếng lên'}
      </button>
      {day && <div style={{ color: 'var(--vang-dam)', fontSize: 13, marginTop: 4 }}>Đã đủ {du.gioi_han.so_tieng} tiếng — xoá bớt một tiếng rồi tải thêm.</div>}

      <div className="card-title" style={{ margin: '1.5rem 0 0.5rem', borderTop: '1px solid var(--vien)', paddingTop: '1rem' }}>Việc nào kêu tiếng nào</div>
      <p style={{ color: 'var(--phu)', fontSize: 13, margin: '0 0 0.75rem' }}>
        Mỗi việc kêu một lần mỗi sự kiện. "Đơn App mới" chỉ kêu ở máy bật "Máy ở quán" (màn Đơn App).
      </p>
      {du.viec.map((v) => {
        const n = nhap[v.ma] || { bat: v.bat, tieng: v.tieng, am_luong: v.am_luong };
        return (
          <div key={v.ma} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '8px 0', borderBottom: '1px solid var(--vien)', flexWrap: 'wrap' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 6, flex: '1 1 200px', fontWeight: 600 }}>
              <input type="checkbox" checked={n.bat} onChange={(e) => sua(v.ma, { bat: e.target.checked })} /> {v.ten}
            </label>
            <select className="input" style={{ width: 190 }} value={n.tieng} onChange={(e) => sua(v.ma, { tieng: e.target.value })}>
              {du.co_san.map((c) => <option key={c.ma} value={c.ma}>{c.ten}</option>)}
              {du.tieng.map((t) => <option key={t.id} value={`tai:${t.id}`}>{t.ten}</option>)}
            </select>
            <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              Âm lượng <input type="range" min="0" max="100" step="5" value={n.am_luong} onChange={(e) => sua(v.ma, { am_luong: Number(e.target.value) })} /> {n.am_luong}
            </label>
            <button className="btn btn-outline" onClick={() => nghe(n.tieng, n.am_luong)}><Play size={14} /> Thử</button>
          </div>
        );
      })}
      <button className="btn btn-primary" style={{ marginTop: 12 }} onClick={luu} disabled={dang !== '' || !coDoi}>
        <Save size={16} /> {dang === 'luu' ? 'Đang lưu…' : 'Lưu'}
      </button>
      <LoiO loi={loi} />
    </div>
  );
}
