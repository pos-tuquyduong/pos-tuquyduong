// DONVI-1a — khối "Hộ kinh doanh". Chủ quán: Cài đặt › PIN chủ quán › Cài đặt riêng (chủ quán 26.12); quản lý được trao quyền: Cài đặt › Thông tin quán.
// - Hộ 1 = hộp Thông tin quán (sửa ở đó). Hộ 2… thêm / sửa / tắt — CHỈ chủ quán + PIN (Q5).
// - "Lịch chuyển hộ theo giờ" LUÔN hiện (chủ quán 26.12: "chưa thấy cài đặt lịch chuyển"); chưa đủ 2 hộ đang dùng thì nói cần gì, từ 2 hộ thì đặt được giờ. "Từ" tính, "Đến" không tính: 12:00 đúng là hộ của khung sau (Q1). "Từ" của dòng sau
//   tự lấy "Đến" của dòng trên (khung nối liền). Ngoài mọi khung → hộ mặc định (Q2).
// - "Đổi hộ ngay" (Q3, Q4): có hạn tới hết khung đang chạy, tự về lịch — hỏi PIN chủ quán. Không đặt ở màn Bán hàng (bản vẽ đã chốt).
// - LICH-HO-2: đúng hai hộ đang dùng và lịch gọn được → màn gọn LichHo.jsx (thứ trong tuần + ngày cụ thể). Ba hộ trở lên, hoặc lịch màn gọn không diễn
//   tả được → màn nhiều khung ở đây; khung kèm thứ và dòng ngày cụ thể được giữ nguyên khi lưu.
// Máy chủ kiểm mọi giá trị (sai → 400, hiện nguyên lời báo) — màn chỉ gợi ý.
import { useEffect, useState } from 'react';
import { Building2, Plus, Save, Pencil, Power, Clock, Repeat, Trash2 } from 'lucide-react';
import { hoApi } from '../../utils/api';
import { useAuth } from '../../contexts/AuthContext';
import { baoXong, baoLoi, baoLoiTu, lyDoLoi } from '../../components/thongBaoKho.js';
import LoiO from '../../components/LoiO';
import HoiPin from '../../components/HoiPin';
import { O_QUAN } from '../../utils/thongTinQuan';
import { docLichGon, tenNgan, gomThu, cauNgay, themKhungTuan, suaKhungTuan } from '../../utils/lichHo';
import LichHo from './LichHo';
import { MauVaKet, CongTacBill, NhatKyDoiHo } from './TuyChinhHo';   // DONVI-1b
import { guiNhip } from '../../components/hoQuay';
import { tenDai } from '../../utils/tenHo';

const O_HO = [O_QUAN.find((o) => o.truong === 'ten_ho_kd'), { truong: 'dia_chi', nhan: 'Địa chỉ' }, ...O_QUAN.filter((o) => o.phapLy && o.truong !== 'ten_ho_kd')];
const TRONG = Object.fromEntries(O_HO.map((o) => [o.truong, '']));
const gioPhut = (luc) => String(luc || '').slice(11, 16);
const THEO = { lich: 'theo lịch', doi_tay: 'đổi tay', mac_dinh: 'ngoài lịch — hộ mặc định' };

export default function HoKinhDoanh() {
  const { user, hasPermission } = useAuth();
  const laChu = user?.role === 'owner';
  const duocSua = hasPermission('qt_ho_kenh');   // QUYEN-THEM-1: chủ quán hoặc quản lý được trao qt_ho_kenh (máy chủ cùng mã)
  const tenPin = laChu ? 'PIN chủ quán' : 'PIN duyệt của bạn';   // quản lý được trao gõ PIN duyệt của mình (Q3)
  const [d, setD] = useState(null);   // { ho, lich, mac_dinh, doi_tay, dang_ban }
  const [loi, setLoi] = useState('');
  const [form, setForm] = useState(null);   // null = đóng; { id?, ...ô }
  const [lich, setLich] = useState([]);
  const [macDinh, setMacDinh] = useState(1);
  const [hoDoi, setHoDoi] = useState('');
  const [hoiPin, setHoiPin] = useState(null);   // { tieuDe, ten, viec(pin) }

  const tai = async () => {
    try {
      const r = await hoApi.tai();
      setD(r); setLich(r.lich || []); setMacDinh(r.mac_dinh || 1); setLoi('');
    } catch (e) { setLoi(`Chưa tải được hộ kinh doanh: ${lyDoLoi(e)}`); baoLoiTu('tải hộ kinh doanh', e); }
  };
  useEffect(() => { tai(); }, []);
  if (!d) return <div className="card" style={{ marginTop: '1rem' }}><LoiO loi={loi} /></div>;

  const dangDung = d.ho.filter((h) => h.dang_dung);
  const tenHo = (id) => { const h = d.ho.find((x) => x.id === Number(id)); return h ? `Hộ ${h.id} · ${h.ten_ho_kd || '(chưa đặt tên)'}` : `Hộ ${id}`; };
  const gon = docLichGon(d);   // null = giữ màn nhiều khung
  const tenGon = (h) => `Hộ ${h.id} · ${h.ten_ho_kd ? tenNgan(h) : '(chưa đặt tên)'}`;   // ô chọn trên điện thoại hẹp: bỏ chữ "Hộ kinh doanh" đứng đầu
  const pin = (tieuDe, ten, viec, chiPinChu = false) => setHoiPin({ tieuDe: `${tieuDe} — gõ ${chiPinChu ? 'PIN chủ quán' : tenPin}`, ten, viec, duyet: !laChu && !chiPinChu });

  const luuHo = () => pin('Lưu hộ kinh doanh', 'lưu hộ kinh doanh', async (p) => {
    const than = { ...Object.fromEntries(O_HO.map((o) => [o.truong, form[o.truong] ?? ''])), pin: p };
    if (form.id) await hoApi.sua(form.id, than); else await hoApi.them(than);
    baoXong(`Đã lưu ${form.ten_ho_kd}`); setForm(null); await tai();
  });
  const batTat = (h) => pin(`${h.dang_dung ? 'Tắt' : 'Bật'} ${tenHo(h.id)}`, `${h.dang_dung ? 'tắt' : 'bật'} hộ`, async (p) => {
    await hoApi.sua(h.id, { dang_dung: !h.dang_dung, pin: p }); baoXong(`Đã ${h.dang_dung ? 'tắt' : 'bật'} ${tenHo(h.id)}`); guiNhip(); await tai();
  });
  // Dòng sau tự lấy "Từ" = "Đến" của dòng trên (khung nối liền — Q1).
  const suaKhung = (i, truong, v) => setLich((ds) => suaKhungTuan(ds, i, truong, v));
  const themKhung = () => setLich((ds) => themKhungTuan(ds, dangDung[0]?.id || 1));
  const luuLich = (ds, md) => pin('Lưu lịch chuyển hộ', 'lưu lịch chuyển hộ', async (p) => {
    await hoApi.luuLich({ lich: ds.map((k) => (k.nghi ? k : { ...k, ho: Number(k.ho) })), mac_dinh: Number(md), pin: p }); baoXong('Đã lưu lịch chuyển hộ'); await tai();
  });
  // DONVI-1b (Q3): đổi ngay không chờ giỏ — hỏi lại máy chủ lúc bấm xem quầy nào đang có giỏ dở, nói trước khi gõ PIN.
  const doiNgay = async (ho) => {
    let gioDo = false;
    try { gioDo = (await hoApi.tai()).co_gio_do; } catch (e) { baoLoiTu('xem giỏ ở quầy', e); return; }
    if (gioDo && !window.confirm(`Quầy đang có giỏ dở — đơn đó sẽ tính cho ${tenDai(d.ho.find((h) => h.id === Number(ho))?.ten_ho_kd)}. Vẫn đổi ngay?`)) return;
    hoiDoi(ho);
  };
  const hoiDoi = (ho) => pin(`Đổi sang ${tenHo(ho)} ngay`, 'đổi hộ', async (p) => {
    const r = await hoApi.doiTay({ ho: Number(ho), pin: p });
    guiNhip();   // màu + dải đổi ngay ở máy này
    if (r.canh_bao) baoLoi('Hộ này chưa nhận được chuyển khoản', r.canh_bao);
    baoXong(`Đang bán bằng ${tenHo(ho)} tới ${gioPhut(r.doi_tay?.het_luc)} — sau đó tự về lịch`); setHoDoi(''); await tai();
  }, true);   // "Đổi hộ ngay" (ô manage_settings) vẫn PIN chủ quán — không phải chỗ quyền thêm

  return (
    <div className="card" style={{ marginTop: '1rem' }}>
      <div className="card-title" style={{ marginBottom: '0.5rem' }}><Building2 className="ic" size="1em" /> Hộ kinh doanh</div>
      {gon ? <LichHo key={JSON.stringify([gon.ho2.id, d.lich])} gon={gon} dangBan={d.dang_ban} duocSua={duocSua} luu={(ds) => luuLich(ds, 1)} doiNgay={doiNgay} />
        : <div style={{ padding: '0.5rem 0.75rem', background: 'var(--kem)', borderRadius: 8, marginBottom: '0.75rem' }}>
        Đang bán: <b>{tenHo(d.dang_ban?.ho)}</b> ({THEO[d.dang_ban?.theo] || ''}{d.dang_ban?.den ? ` tới ${gioPhut(d.dang_ban.den)}` : ''})
        {dangDung.length > 1 && (
          <div style={{ display: 'flex', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
            <select className="input" style={{ maxWidth: 280 }} value={hoDoi} onChange={(e) => setHoDoi(e.target.value)} aria-label="Đổi sang hộ">
              <option value="">— chọn hộ để đổi ngay —</option>
              {dangDung.map((h) => <option key={h.id} value={h.id}>{tenGon(h)}</option>)}
            </select>
            <button className="btn btn-outline" disabled={!hoDoi} onClick={() => doiNgay(hoDoi)}><Repeat size={14} /> Đổi hộ ngay</button>
          </div>
        )}
      </div>}
      <LoiO loi={loi} />
      {d.ho.map((h) => (<div key={h.id} style={{ borderTop: '1px solid var(--vien)', opacity: h.dang_dung ? 1 : 0.5 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '0.5rem 0' }}>
          <div style={{ flex: 1 }}>
            <b>{tenHo(h.id)}</b>{!h.dang_dung && ' · đang tắt'}
            <div style={{ fontSize: 13, color: 'var(--phu)' }}>{h.id === 1 ? 'Sửa ở Cài đặt › Thông tin quán' : [h.ma_so_thue && `MST ${h.ma_so_thue}`, h.dia_chi].filter(Boolean).join(' · ')}</div>
            {dangDung.length > 1 && h.dang_dung && !h.co_cong && h.id !== 1 && <div role="alert" style={{ fontSize: 13, color: 'var(--do)' }}>Hộ này chưa có cổng nhận chuyển khoản — trong giờ hộ này khách App không chuyển khoản được. Lịch chỉ đặt được sau khi cài tài khoản nhận.</div>}
          </div>
          {duocSua && h.id !== 1 && <button className="btn btn-outline" onClick={() => setForm({ ...TRONG, ...h })}><Pencil size={14} /> Sửa</button>}
          {duocSua && h.id !== 1 && <button className="btn btn-outline" onClick={() => batTat(h)}><Power size={14} /> {h.dang_dung ? 'Tắt' : 'Bật'}</button>}
        </div>
        {dangDung.length > 1 && h.dang_dung && <MauVaKet key={`${h.tong}${h.tien_dau_ket}`} h={h} cacTong={d.cac_tong || []} duocSua={duocSua} pin={pin} tai={tai} />}
      </div>))}
      <CongTacBill d={d} duocSua={duocSua} pin={pin} tai={tai} />
      {dangDung.length > 1 && <NhatKyDoiHo ds={d.ho} />}
      {duocSua && !form && <button className="btn btn-outline" style={{ marginTop: '0.5rem' }} onClick={() => setForm({ ...TRONG })}><Plus size={16} /> Thêm hộ kinh doanh</button>}
      {form && (
        <div style={{ marginTop: '0.75rem', padding: '0.75rem', border: '1px solid var(--vien)', borderRadius: 8, display: 'grid', gap: 8, maxWidth: 480 }}>
          {O_HO.map((o) => (
            <label key={o.truong}>{o.nhan}<input className="input" value={form[o.truong] ?? ''} onChange={(e) => setForm((f) => ({ ...f, [o.truong]: e.target.value }))} /></label>
          ))}
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-primary" onClick={luuHo}><Save size={16} /> Lưu</button>
            <button className="btn btn-outline" onClick={() => setForm(null)}>Huỷ</button>
          </div>
        </div>
      )}
      {!gon && <div style={{ marginTop: '1rem' }}>
        <div style={{ fontWeight: 700, marginBottom: 4 }}><Clock className="ic" size="1em" /> Lịch chuyển hộ theo giờ</div>
        <p style={{ color: 'var(--phu)', fontSize: 13, margin: '0 0 0.5rem' }}>
          {dangDung.length < 2 ? 'Thêm hộ thứ hai ở trên thì đặt được giờ nào bán bằng hộ nào.'
            : 'Máy tự chuyển hộ đúng giờ. Ngoài các giờ này bán bằng hộ mặc định.'}
        </p>
        {dangDung.length > 1 && (<>
          {!lich.length && <p style={{ margin: '0 0 0.5rem' }}>Chưa đặt giờ chuyển nào.</p>}
          {lich.map((k, i) => (k.ngay ? (
            <div key={k.ngay} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, padding: '6px 0' }}>
              <span>{cauNgay(k, (id) => tenNgan(d.ho.find((h) => h.id === Number(id)) || { id }), macDinh)}</span>
              {duocSua && <button className="btn btn-outline" aria-label={`Bỏ ngày ${k.ngay}`} onClick={() => setLich((ds) => ds.filter((x) => x !== k))}><Trash2 size={14} /></button>}
            </div>
          ) : (
            <div key={i} style={{ background: 'var(--kem)', borderRadius: 8, padding: 10, marginBottom: 8, display: 'grid', gap: 8 }}>
              {k.thu && <b>{gomThu(k.thu)}</b>}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: 4, alignItems: 'center' }}>
                <input className="input" type="time" style={{ minWidth: 0, padding: '0.5rem 0 0.5rem 0.5rem' }} value={k.tu} disabled={!duocSua || i > 0} onChange={(e) => suaKhung(i, 'tu', e.target.value)} aria-label={`Từ (khung ${i + 1})`} />
                <span>–</span>
                <input className="input" type="time" style={{ minWidth: 0, padding: '0.5rem 0 0.5rem 0.5rem' }} value={k.den} disabled={!duocSua} onChange={(e) => suaKhung(i, 'den', e.target.value)} aria-label={`Đến (khung ${i + 1})`} />
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <select className="input" style={{ flex: 1, minWidth: 0 }} value={k.ho} disabled={!duocSua} onChange={(e) => suaKhung(i, 'ho', e.target.value)} aria-label={`Hộ (khung ${i + 1})`}>
                  {dangDung.map((h) => <option key={h.id} value={h.id}>{tenGon(h)}</option>)}
                </select>
                {duocSua && <button className="btn btn-outline" aria-label={`Bỏ khung ${i + 1}`} onClick={() => setLich((ds) => ds.filter((_, j) => j !== i))}><Trash2 size={14} /></button>}
              </div>
            </div>
          )))}
          <label style={{ display: 'block', margin: '0.5rem 0' }}>Hộ mặc định (ngoài các giờ trên){' '}
            <select className="input" style={{ maxWidth: 240 }} value={macDinh} disabled={!duocSua} onChange={(e) => setMacDinh(e.target.value)}>
              {dangDung.map((h) => <option key={h.id} value={h.id}>{tenGon(h)}</option>)}
            </select>
          </label>
          {duocSua && (
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn btn-outline" onClick={themKhung}><Plus size={14} /> Thêm giờ chuyển</button>
              <button className="btn btn-primary" onClick={() => luuLich(lich, macDinh)}><Save size={16} /> Lưu lịch</button>
            </div>
          )}
        </>)}
      </div>}
      <HoiPin mo={!!hoiPin} matKhau={!!hoiPin?.duyet} tieuDe={hoiPin?.tieuDe} ten={hoiPin?.ten} chay={(p) => hoiPin.viec(p)}
        loiKhac={(e) => { setLoi(lyDoLoi(e)); baoLoiTu(hoiPin.ten, e); }} dong={() => setHoiPin(null)} />
    </div>
  );
}
