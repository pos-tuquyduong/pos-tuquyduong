/**
 * VIEC-DUYET-1 A4 — Cài đặt việc. Mỗi loại một dòng: Ai duyệt (Quản lý hoặc chủ quán / Chỉ chủ quán) · Âm thanh (Chuông / Nhẹ / Gấp / Tắt + ▶ nghe thử) ·
 * "để biết" · "Im lặng ngoài giờ mở cửa" · số phút hết hạn. CHỈ chủ quán sửa; đổi phần duyệt (ai duyệt, phút…) hỏi PIN chủ quán, chỉ đổi âm thanh thì
 * lưu thẳng — cùng luật màn Âm thanh (quyền manage_settings, không PIN); quản lý xem.
 * Âm thanh KHÔNG có cài đặt thứ hai: đọc / ghi đúng các khoá của màn Âm thanh (GET /am-thanh trả khoa_bat · khoa_tieng — AM-THANH-1), nên "Đơn App mới"
 * và "Việc được giao" (không duyệt) chỉ có dòng âm thanh. Danh sách loại, mặc định và giới hạn số phút do MÁY CHỦ trả — màn không chép số nào.
 * CAN-DUYET-2: loại có `khoaAiDuyet` (Kim Cương — chỉ chủ quán) khoá ô "Ai duyệt" và không có ô "để biết"; ba loại ví / hạng / huỷ gift dùng chung MỘT tiếng.
 */
import { useEffect, useState } from 'react';
import { useChuaLuu } from '../../components/ThanhLuu';
import { Play, Save } from 'lucide-react';
import { api, viecApi } from '../../utils/api';
import { keuChuong } from '../../components/DonAppNoi';
import { baoXong, baoLoiTu, lyDoLoi } from '../../components/thongBaoKho.js';
import HoiPin from '../../components/HoiPin';
import LoiO from '../../components/LoiO';
import { laMayChung, datMayChung } from './tinhGiao';

const TIENG = [['chuong', 'Chuông'], ['ding', 'Nhẹ'], ['bip', 'Gấp (3 tiếng)']];
const AM_KHONG_DUYET = ['don_app'];   // dòng chỉ có âm thanh (viec_moi = tiếng của loại giao_viec — GIAO-VIEC-1)
/** Giá trị ô Âm thanh của một việc: 'tat' khi tắt; tiếng tải lên giữ nguyên mã tai:<id>. */
const oAm = (v) => (v.bat ? v.tieng : 'tat');

export default function CaiDatViec({ laChu: laChuTong, pinDuyet = false }) {
  const [du, setDu] = useState(null);       // { cai_dat, loai, gioi_han } máy chủ
  const [am, setAm] = useState([]);         // việc âm thanh (GET /am-thanh)
  const [nhap, setNhap] = useState({});     // loại → { ai_duyet, de_biet, im_ngoai_gio, het_han_phut }
  const [nhapAm, setNhapAm] = useState({}); // mã việc âm thanh → 'chuong' | 'ding' | 'bip' | 'tat' | 'tai:<id>'
  const [loi, setLoi] = useState('');
  const [hoiPin, setHoiPin] = useState(false);
  const [mayChung, setMayChung] = useState(laMayChung);   // GIAO-VIEC-1 G4: cờ lưu trên MÁY NÀY (không phải cài đặt chung)

  const tai = async () => {
    try {
      const [c, a] = await Promise.all([viecApi.caiDat(), api.get('/am-thanh')]);
      setDu(c); setNhap(c.cai_dat); setAm(a.data.viec); setNhapAm(Object.fromEntries(a.data.viec.map((v) => [v.ma, oAm(v)]))); setLoi('');
    } catch (e) { setLoi(lyDoLoi(e)); }
  };
  useEffect(() => { tai(); }, []);

  const doiCai = () => Object.fromEntries(Object.entries(nhap).filter(([l, c]) => JSON.stringify(c) !== JSON.stringify(du.cai_dat[l])));
  useChuaLuu('viec-cai-dat', !!du && (Object.keys(doiCai()).length > 0 || am.some((v) => nhapAm[v.ma] !== oAm(v))));
  if (!du) return <LoiO loi={loi && `Chưa tải được Cài đặt việc: ${loi}`} />;
  const viecAm = (ma) => am.find((v) => v.ma === ma);
  const sua = (loai, phan) => setNhap((n) => ({ ...n, [loai]: { ...n[loai], ...phan } }));
  const nghe = (ma) => { const g = nhapAm[ma]; const v = viecAm(ma); if (g && g !== 'tat') keuChuong(g, v?.am_luong, g.startsWith('tai:') ? v?.duong : undefined); };

  const luu = async (pin) => {
    const cai = doiCai();
    const settings = {};
    for (const v of am) {
      const g = nhapAm[v.ma];
      if (g === oAm(v)) continue;
      settings[v.khoa_bat] = g === 'tat' ? '0' : '1';
      if (g !== 'tat') settings[v.khoa_tieng] = g;
    }
    if (Object.keys(cai).length) await viecApi.luuCaiDat(cai, pin);
    if (Object.keys(settings).length) await api.put('/settings', { settings });
    baoXong('Đã lưu Cài đặt việc');
    await tai();
  };

  const oTieng = (ma) => {
    const v = viecAm(ma);
    if (!v) return null;
    const g = nhapAm[ma];
    return (
      <span style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}>
        <select className="form-input" disabled={!laChuTong} value={g} onChange={(e) => setNhapAm((n) => ({ ...n, [ma]: e.target.value }))}>
          {TIENG.map(([m, t]) => <option key={m} value={m}>{t}</option>)}
          {String(g).startsWith('tai:') && <option value={g}>Tiếng tải lên (màn Âm thanh)</option>}
          <option value="tat">Tắt</option>
        </select>
        <button type="button" className="btn btn-outline" aria-label="Nghe thử" disabled={g === 'tat'} onClick={() => nghe(ma)}><Play size={14} /></button>
      </span>
    );
  };

  return (
    <div style={{ display: 'grid', gap: 12 }}>
      {Object.entries(du.loai).map(([ma, l]) => {
        const c = nhap[ma] || {};
        const khoaTien = pinDuyet && !!l.tien;   // QUYEN-THEM-1: việc có tiền chỉ chủ quán sửa (máy chủ chặn 403 CHI_CHU_QUAN)
        const laChu = laChuTong && !khoaTien;    // ô của DÒNG này sửa được
        return (
          <div key={ma} className="viec-the">
            <b>{l.ten}</b>{khoaTien && <span className="viec-phu"> · việc có tiền — chỉ chủ quán sửa</span>}
            {!l.khongDuyet && <label>Ai duyệt{' '}
              <select className="form-input" disabled={!laChu || !!l.khoaAiDuyet} value={c.ai_duyet} onChange={(e) => sua(ma, { ai_duyet: e.target.value })}>
                <option value="ql">Quản lý hoặc chủ quán</option>
                <option value="chu">Chỉ chủ quán</option>
              </select>
            </label>}
            <div>Âm thanh {oTieng(l.am)}</div>
            {ma !== 'phieu_kho' && !l.khoaAiDuyet && (
              <label><input type="checkbox" disabled={!laChu} checked={c.de_biet === 1} onChange={(e) => sua(ma, { de_biet: e.target.checked ? 1 : 0 })} />
                {' '}Quản lý duyệt xong thì chủ quán vẫn nhận thông báo để biết</label>
            )}
            <label><input type="checkbox" disabled={!laChu} checked={c.im_ngoai_gio === 1} onChange={(e) => sua(ma, { im_ngoai_gio: e.target.checked ? 1 : 0 })} />
              {' '}Im lặng ngoài giờ mở cửa (chỉ hiện số)</label>
            {l.macDinh.het_han_phut != null && (
              <label>{l.khongDuyet ? 'Nhắc trước hạn' : 'Yêu cầu tự hết hạn sau'}{' '}
                <input className="form-input" type="number" style={{ width: 90 }} disabled={!laChu} min={du.gioi_han.min} max={du.gioi_han.max} value={c.het_han_phut ?? ''}
                  onChange={(e) => sua(ma, { het_han_phut: Number.parseInt(e.target.value, 10) || 0 })} /> phút</label>
            )}
          </div>
        );
      })}
      {AM_KHONG_DUYET.filter(viecAm).map((ma) => (
        <div key={ma} className="viec-the"><b>{viecAm(ma).ten}</b><div className="viec-phu">Không cần duyệt.</div><div>Âm thanh {oTieng(ma)}</div></div>
      ))}
      <div className="viec-the">
        <b>Máy này</b>
        <label><input type="checkbox" checked={mayChung} onChange={(e) => { datMayChung(e.target.checked); setMayChung(e.target.checked); }} />
          {' '}Máy dùng chung ở quầy — nhắc việc chỉ hiện số + thẻ nhỏ, KHÔNG kêu (lưu trên máy này)</label>
        {du.giu && <div className="viec-phu">Ảnh khi xong việc giữ {du.giu.anh_ngay} ngày rồi tự xoá (dòng việc ở lại) · dòng việc giao giữ {du.giu.dong_thang} tháng.</div>}
      </div>
      <LoiO loi={loi} />
      {laChuTong && <div><button className="btn btn-primary" onClick={() => (Object.keys(doiCai()).length ? setHoiPin(true)
        : luu().catch((e) => { setLoi(lyDoLoi(e)); baoLoiTu('lưu Cài đặt việc', e); }))}><Save size={16} /> Lưu</button></div>}
      <HoiPin mo={hoiPin} matKhau={pinDuyet} tieuDe={`Lưu Cài đặt việc — gõ ${pinDuyet ? 'PIN duyệt của bạn' : 'PIN chủ quán'}`} ten="lưu Cài đặt việc" chay={luu}
        loiKhac={(e) => { setLoi(lyDoLoi(e)); baoLoiTu('lưu Cài đặt việc', e); }} dong={() => setHoiPin(false)} />
    </div>
  );
}
