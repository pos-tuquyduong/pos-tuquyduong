/**
 * KHO-SUA-LOAT-1 E0–E2 — Kho › Nhà cung cấp (dời khối "Nhà cung cấp" khỏi màn Nguyên liệu). Mỗi nhà cung cấp: Tên · SĐT · Ghi chú · số nguyên
 * liệu hay mua · số lô đã nhập · Đang dùng / Ngừng dùng. "＋ Thêm" (tên bắt buộc, SĐT tuỳ chọn) KHÔNG hỏi lý do. Sửa / ngừng dùng / xoá qua hộp lý do
 * (HopLyDo) → ghiNguyenLieu.sua / .xoa ở máy chủ (cùng quyền kho_sua_nguyen_lieu, nhật ký đối tượng nha_cung_cap). Xoá chỉ khi chưa nguyên liệu nào hay mua và
 * chưa phiếu nào (nhận / đặt / đã huỷ) — nút "Xoá hẳn" hiện theo cờ xoa_duoc máy chủ tính bằng CÙNG câu chặn (ghiNguyenLieu.NCC_CHUA_DUNG).
 */
import { useEffect, useState } from 'react';
import { api } from '../../utils/api';
import { useChuaLuu } from '../../components/ThanhLuu';   // rời màn khi đang gõ dở → được hỏi
import { baoXong, baoLoiTu } from '../../components/thongBaoKho.js';
import HopLyDo from './HopLyDo';
import NhatKySua from './NhatKySua';
import { daDoiChu } from './chung';

const O = [['ten', 'Tên'], ['sdt', 'SĐT'], ['ghi_chu', 'Ghi chú']];
const chu = (x) => (x == null || x === '' ? '(trống)' : x);

const oNcc = (c) => ({ id: c.id, ten: c.ten, sdt: c.sdt || '', ghi_chu: c.ghi_chu || '' });

export default function NhaCungCap() {
  const [dl, setDl] = useState(null);
  const [loi, setLoi] = useState('');
  const [moi, setMoi] = useState({ ten: '', sdt: '' });
  const [sua, setSua] = useState(null);   // { id, ten, sdt, ghi_chu } đang sửa
  const [mo, setMo] = useState(null);   // id đang mở nhật ký
  const [hop, setHop] = useState(null);
  const [dang, setDang] = useState(false);
  const [lan, setLan] = useState(0);
  const tai = () => api.get('/kho/nha-cung-cap').then((r) => { setDl(r); setLan((x) => x + 1); }).catch((e) => setLoi(e.message));
  useEffect(() => { tai(); }, []);
  useChuaLuu('kho-ncc', !dang && ((!!sua && JSON.stringify(sua) !== JSON.stringify(oNcc(dl.nha_cung_cap.find((c) => c.id === sua.id) || {}))) || moi.ten !== '' || moi.sdt !== ''));
  if (!dl) return loi ? <div className="kho-loi">{loi}</div> : <p>Đang tải…</p>;

  const lam = async (viec, tin) => {
    if (dang) return false;
    setDang(true);
    try { await viec(); baoXong(tin); setHop(null); await tai(); return true; } catch (e) { baoLoiTu('lưu nhà cung cấp', e); setHop((h) => h && { ...h, loi: e.message }); return false; }
    finally { setDang(false); }
  };
  const them = async () => {
    setDang(true);
    try {
      const r = await api.post('/kho/nha-cung-cap', { ten: moi.ten, sdt: moi.sdt.trim() || null });
      baoXong(r.da_co ? 'Tên này đã có — dùng dòng có sẵn' : `Đã thêm ${moi.ten.trim()}`);
      setMoi({ ten: '', sdt: '' }); await tai();
    } catch (e) { baoLoiTu('thêm nhà cung cấp', e); } finally { setDang(false); }
  };
  const gui = (c, thayDoi, dong, tin) => setHop({ tieuDe: `Sửa ${c.ten}`, dong,
    lam: (lyDo) => lam(() => api.put(`/kho/nha-cung-cap/${c.id}`, { thay_doi: thayDoi, ly_do: lyDo }), tin).then((ok) => ok && setSua(null)) });
  const luuSua = (c) => {
    const t = {}, d = [];
    for (const [k, nhan] of O) {
      const cu = c[k] || null, m = String(sua[k] ?? '').trim() || null;
      // "đã đổi?" so chữ THÔ người dùng gõ — SĐT cũ "0901 " không bị gửi khi không chạm
      if (daDoiChu(sua[k], c[k])) { t[k] = { cu, moi: m }; d.push({ ten: c.ten, nhan, cu: chu(cu), moi: chu(m) }); }
    }
    return d.length ? gui(c, t, d, `Đã lưu ${c.ten}`) : setSua(null);
  };
  const doiDung = (c) => gui(c, { dang_dung: { cu: c.dang_dung ? 1 : 0, moi: c.dang_dung ? 0 : 1 } },
    [{ ten: c.ten, nhan: 'Đang dùng', cu: c.dang_dung ? 'Đang dùng' : 'Ngừng dùng', moi: c.dang_dung ? 'Ngừng dùng' : 'Đang dùng' }], c.dang_dung ? `Đã ngừng dùng ${c.ten}` : `Đã dùng lại ${c.ten}`);
  const xoa = (c) => setHop({ tieuDe: `Xoá hẳn ${c.ten}?`, dong: [{ ten: c.ten, nhan: 'Xoá', cu: c.ten, moi: 'Xoá hẳn' }],
    lam: (lyDo) => lam(() => api.delete(`/kho/nha-cung-cap/${c.id}`, { ly_do: lyDo }), `Đã xoá ${c.ten}`) });

  return (
    <div>
      {loi && <div className="kho-loi">{loi}</div>}
      <div className="kho-hang">
        <input className="input kho-o-go" placeholder="Tên nhà cung cấp mới" value={moi.ten} onChange={(e) => setMoi({ ...moi, ten: e.target.value })} />
        <input className="input kho-o-go" placeholder="SĐT (không bắt buộc)" inputMode="tel" value={moi.sdt} onChange={(e) => setMoi({ ...moi, sdt: e.target.value })} />
        <button className="btn btn-primary" disabled={dang || !moi.ten.trim()} onClick={them}>＋ Thêm</button>
      </div>
      {!dl.nha_cung_cap.length && <p className="kho-nho">Chưa có nhà cung cấp nào.</p>}
      {dl.nha_cung_cap.map((c) => (
        <div key={c.id} className={`kho-the ${c.dang_dung ? '' : 'ngung'}`} style={{ cursor: 'default', marginBottom: '0.6rem' }}>
          {sua?.id === c.id ? (
            <div>
              {O.map(([k, nhan]) => <input key={k} className="input kho-o-go" aria-label={nhan} placeholder={nhan} value={sua[k] ?? ''} style={{ width: '100%', marginBottom: '0.4rem' }}
                onChange={(e) => setSua({ ...sua, [k]: e.target.value })} />)}
              <div className="kho-hang">
                <button className="btn btn-primary" disabled={dang || !String(sua.ten).trim()} onClick={() => luuSua(c)}>Lưu</button>
                <button className="btn btn-outline" onClick={() => setSua(null)}>Thôi</button>
              </div>
            </div>
          ) : (
            <>
              <b>{c.ten}{!c.dang_dung && ' · ngừng dùng'}</b>
              <div className="kho-nho">{[c.sdt, c.ghi_chu].filter(Boolean).join(' · ') || 'Chưa có SĐT'}</div>
              <div className="kho-nho">Hay mua {c.so_nguyen_lieu} nguyên liệu · đã nhập {c.so_lo} lô</div>
              <div className="kho-hang" style={{ marginTop: '0.4rem', marginBottom: 0 }}>
                {dl.duoc_sua && <button className="btn btn-sm btn-outline" onClick={() => setSua(oNcc(c))}>Sửa</button>}
                {dl.duoc_sua && <button className="btn btn-sm btn-outline" disabled={dang} onClick={() => doiDung(c)}>{c.dang_dung ? 'Ngừng dùng' : 'Dùng lại'}</button>}
                {dl.duoc_sua && c.xoa_duoc && <button className="btn btn-sm btn-outline" disabled={dang} onClick={() => xoa(c)}>Xoá hẳn</button>}
                <button className="btn btn-sm btn-outline" onClick={() => setMo(mo === c.id ? null : c.id)}>{mo === c.id ? 'Ẩn nhật ký' : 'Nhật ký'}</button>
              </div>
            </>
          )}
          {mo === c.id && <NhatKySua duong={`/kho/nha-cung-cap/${c.id}`} lamMoi={lan} />}
        </div>
      ))}
      {hop && <HopLyDo tieuDe={hop.tieuDe} dong={hop.dong} loi={hop.loi} dang={dang} onLuu={hop.lam} onThoi={() => setHop(null)} />}
    </div>
  );
}
