// COMBO-1d (chủ quán 27.12: "thao tác tập trung, càng ít chỗ càng tốt") — phần "Bán trên sàn" nằm NGAY trong form món (Kho) và form combo (Chương trình).
// Mỗi sàn đang bật một dòng: ô tick bán + MỘT ô giá. Ô giá trống = máy tự tính (giá quầy + % của sàn, hiện mờ trong ô); gõ số = giá riêng.
// useBanSan giữ dữ liệu + việc lưu; form gọi bs.luu(id, pin) sau khi lưu món / combo — người dùng chỉ bấm Lưu một lần (máy hỏi PIN khi phần sàn có đổi).
import { useEffect, useState } from 'react';
import { kenhApi } from '../../utils/api';
import { baoLoiTu, lyDoLoi } from '../../components/thongBaoKho.js';
import LoiO from '../../components/LoiO';
import HoiPin from '../../components/HoiPin';
import { docGiaRieng, giaSanTuTinh, phanTram } from '../BanHang/kenh';

const nghin = (n) => Number(n).toLocaleString('vi-VN');
const oGo = (x) => ({ ...x, go: x.gia_rieng == null ? '' : nghin(x.gia_rieng) });

/** loai: 'mon' | 'combo' · id: số, 0 = đang tạo mới, null = form đang đóng. */
export function useBanSan(loai, id) {
  const [san, setSan] = useState([]);
  const [goc, setGoc] = useState([]);
  const [loi, setLoi] = useState('');
  const nhan = (ds) => { const x = (ds || []).map(oGo); setSan(x); setGoc(x); setLoi(''); };
  useEffect(() => {
    nhan([]);
    if (id == null) return undefined;
    let con = true;
    kenhApi.banSan(loai, id).then((r) => con && nhan(r?.san)).catch((e) => { if (con) { setLoi(`Chưa tải được phần bán trên sàn: ${lyDoLoi(e)}`); baoLoiTu('tải phần bán trên sàn', e); } });
    return () => { con = false; };
  }, [loai, id]);
  const doi = (kenhId, gt) => setSan((ds) => ds.map((x) => (x.kenh_id === kenhId ? { ...x, ...gt } : x)));
  const daDoi = san.filter((x) => { const g = goc.find((y) => y.kenh_id === x.kenh_id); return x.ban !== g?.ban || x.go !== g?.go; });
  /** Ô giá gõ sai → câu lỗi (form không lưu). */
  const kiem = () => { const sai = daDoi.map((x) => ({ x, r: docGiaRieng(x.go) })).find((y) => y.r.loi); const c = sai ? `${sai.x.ten}: ${sai.r.loi}` : ''; setLoi(c); return c; };
  const luu = async (idLuu, pin) => { const r = await kenhApi.luuBanSan(loai, idLuu, { san: daDoi.map((x) => ({ kenh_id: x.kenh_id, ban: x.ban, gia: docGiaRieng(x.go).gia })), pin }); nhan(r.san); };
  return { san, doi, loi, kiem, luu, coDoi: daDoi.length > 0, bo: () => { setSan(goc); setLoi(''); } };
}

/** duocSua: quyền qt_ho_kenh (chủ quán, hoặc quản lý được trao) — máy chủ kiểm lại. Màn không tự gọi useAuth: form truyền xuống. */
export default function BanTrenSan({ bs, giaQuay, coKhac, duocSua }) {
  return (
    <div className="ban-san" role="group" aria-label="Bán trên sàn">
      <b>Bán trên sàn</b>
      {!bs.san.length && !bs.loi && <div className="kho-nho">Chưa bật sàn nào. Bật ở Cài đặt › Kênh bán.</div>}
      {bs.san.map((x) => {
        const tuTinh = giaSanTuTinh(giaQuay, x.cong_pn);
        return (
          <div key={x.kenh_id} className="ban-san-dong">
            <label className="ban-san-tick"><input type="checkbox" checked={x.ban} disabled={!duocSua} onChange={(e) => bs.doi(x.kenh_id, { ban: e.target.checked })} />
              <b style={{ color: x.ban ? x.mau : 'var(--phu)' }}>{x.ten}</b></label>
            {x.ban
              ? <span className="ban-san-gia"><input className="input" inputMode="numeric" aria-label={`Giá trên ${x.ten}`} disabled={!duocSua} placeholder={tuTinh ? nghin(tuTinh) : 'tự tính'} value={x.go}
                onChange={(e) => bs.doi(x.kenh_id, { go: e.target.value })} />đ
                <small className="kho-nho">{x.go.trim() ? `giá riêng${tuTinh ? ` (tự tính ${nghin(tuTinh)}đ)` : ''}` : `tự tính +${phanTram(x.cong_pn)}`}</small></span>
              : <span className="kho-nho">không bán</span>}
          </div>
        );
      })}
      {!!bs.san.length && <div className="kho-nho">Xoá trống ô giá thì máy tự tính.{coKhac ? ` ${coKhac}` : ''}{!duocSua ? ' Chỉ chủ quán đổi được phần này.' : ''}</div>}
      <LoiO loi={bs.loi} />
    </div>
  );
}

/** Hộp PIN cho nút Lưu của form khi phần sàn có đổi. `chay(pin)` = lưu món / combo rồi bs.luu(id, pin). */
export function PinBanSan({ mo, chay, dong, laChu }) {
  return <HoiPin mo={mo} matKhau={!laChu} tieuDe={`Lưu giá trên sàn — gõ ${laChu ? 'PIN chủ quán' : 'PIN duyệt của bạn'}`} ten="lưu giá trên sàn" chay={chay} loiKhac={(e) => baoLoiTu('lưu giá trên sàn', e)} dong={dong} />;
}
