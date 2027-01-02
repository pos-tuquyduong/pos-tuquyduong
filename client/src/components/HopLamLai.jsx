/**
 * LAM-LAI-1 — hộp "↻ Làm lại" của chi tiết đơn (📦 Đơn). Hành vi chép bản mẫu ban_mau_pos.html khungLamLai (bản vẽ đã chốt):
 * tích ly · −/+ số ly (≤ số ly còn) · lý do mỗi món (Khác: ghi rõ, ≤ 80) → "🖨 In phiếu làm lại". Máy chủ trả 409 VUOT_HAN_MUC → hộp đổi sang
 * "Gửi quản lý duyệt" + chọn người duyệt. Không thu thêm tiền: hộp không gửi / không hiện số tiền nào.
 * Trạm in bật → máy chủ xếp lệnh (không in ở đây). Trạm chưa bật → POST /kho/lam-lai/:id/in (máy chủ đếm lần in, chọn loại tờ theo Cài đặt in)
 * → in qua trình duyệt (dungBoIn — cùng tờ trạm vẽ; lần sau ghi "IN LẠI · LẦN n"). Gửi xong hộp đóng (in trình duyệt: đóng sau khi in).
 */
import { useEffect, useRef, useState } from 'react';
import { lamLaiApi } from '../utils/api';
import { dungBoIn } from '../utils/inPhieu';
import { VungTrang, taiLieuIn, inQuaIframe } from './InPhieu';
import { baoXong, baoLoi, lyDoLoi } from './thongBaoKho.js';
import { LY_DO_LAM_LAI, GHI_CHU_TOI_DA, TEN_TRANG_THAI, conLamLai, doiTich, doiSoLy, chonHopLe, thanGui, coNutIn } from '../utils/lamLai';

const nut = (chu, bam, chon = false, tat = false) => (
  <button key={chu} type="button" className="btn btn-outline" onClick={bam} disabled={tat}
    style={{ padding: '4px 10px', fontSize: 13, ...(chon ? { background: '#ffedd5', borderColor: '#ea580c' } : {}) }}>{chu}</button>
);

export default function HopLamLai({ order, dong: dongHop }) {
  const [du, setDu] = useState(null);         // GET /kho/lam-lai/don/:id
  const [loiTai, setLoiTai] = useState('');
  const [chon, setChon] = useState({});
  const [vuot, setVuot] = useState(false);     // máy chủ báo vượt hạn mức → chế độ gửi duyệt
  const [nguoiDuyet, setNguoiDuyet] = useState('');
  const [dang, setDang] = useState(false);
  const [loi, setLoi] = useState('');
  const [inTo, setInTo] = useState(null);     // { viec[] } đang chờ vẽ để in trình duyệt
  const vung = useRef({});
  const dongSauIn = useRef(false);   // gửi xong khi trạm chưa bật: in xong mới đóng hộp (VungTrang nằm trong hộp)
  const dangIn = useRef(false);      // một lần In đang chạy (gọi máy chủ → in xong): bấm thêm không ghi thêm lần in

  const tai = () => lamLaiApi.docDon(order.id).then((r) => { setDu(r); setNguoiDuyet((c) => c || r.nguoi_duyet?.[0]?.username || ''); })
    .catch((e) => setLoiTai(lyDoLoi(e)));
  useEffect(() => { tai(); }, [order.id]);   // eslint-disable-line react-hooks/exhaustive-deps

  // vẽ xong VungTrang (ẩn) → mỗi loại một hộp in; lỗi máy in không đụng lượt đã ghi (CLAUDE.md §5.2)
  useEffect(() => {
    if (!inTo) return;
    (async () => {
      const hong = [];
      for (const v of inTo.viec) {
        try { await inQuaIframe(taiLieuIn(`Làm lại ${order.code}`, vung.current[v.loai]?.innerHTML || '', v.kho)); } catch (e) { hong.push(lyDoLoi(e)); }
      }
      if (hong.length) baoLoi('Chưa in được phiếu làm lại (lượt đã ghi, kho đã trừ) — mở lại Làm lại, bấm In ở dòng lượt', hong.join('; '));
      setInTo(null);
      dangIn.current = false;
      if (dongSauIn.current) dongHop();
    })();
  }, [inTo, order.code]);   // eslint-disable-line react-hooks/exhaustive-deps

  // máy chủ ghi lần in từng loại tờ (Cài đặt in) → lần 2 trở đi là "IN LẠI · LẦN n" (luật 4), cả lượt vừa được duyệt
  const inLuot = async (id) => {
    if (dangIn.current) return;
    dangIn.current = true;
    try {
      const k = await lamLaiApi.toIn(id);
      if (k.tram) {   // trạm bật mà lượt chưa có lệnh → máy chủ xếp lệnh cho trạm, không in ở đây
        baoXong(k.khong_to ? 'Cài đặt in đang tắt cả phiếu pha chế lẫn tem — không có tờ nào để in' : 'Đã gửi tờ làm lại tới trạm in');
        tai();
      } else {
        const d = k.du_lieu;
        const viec = (k.to || []).flatMap((t) => dungBoIn(d.order, d.settings || {}, { nhomTheoMa: d.nhom || {}, loai: [t.loai], inLai: t.in_lai, lan: t.in_lai ? t.lan : null, kem: d.hoa_don?.tem }));
        if (viec.length) { setInTo({ viec }); return; }
        baoXong('Cài đặt in đang tắt cả phiếu pha chế lẫn tem — không có tờ nào để in');
      }
    } catch (e) { baoLoi('Chưa lấy được phiếu làm lại', lyDoLoi(e)); }
    dangIn.current = false;
    if (dongSauIn.current) dongHop();
  };

  const gui = async () => {
    if (!chonHopLe(chon) || dang) return;
    if (dangIn.current) { setLoi('Đang in tờ làm lại trước — in xong rồi bấm lại'); return; }   // gửi lúc đang in: lượt mới không được in
    setDang(true); setLoi('');
    try {
      const r = await lamLaiApi.tao(thanGui(order.id, chon, vuot ? nguoiDuyet : null));
      setChon({});   // nút khoá ngay — bấm lần hai không ghi / in thêm
      if (r.lam_lai?.trang_thai === 'cho_duyet') {
        const ten = du.nguoi_duyet.find((n) => n.username === nguoiDuyet)?.ten || nguoiDuyet;
        baoXong(`Đã gửi ${ten} duyệt làm lại — duyệt xong mới in`);
      } else {
        if (r.khong_to) baoXong(`Đã làm lại ${order.code} — Cài đặt in đang tắt cả phiếu pha chế lẫn tem, không in tờ nào`);
        else baoXong(r.tram ? `Đã gửi phiếu làm lại ${order.code} tới trạm in` : `Đang in phiếu làm lại ${order.code}`);
        if (!r.tram && !r.khong_to) { dongSauIn.current = true; inLuot(r.lam_lai.id); return; }
      }
      dongHop();
    } catch (e) {
      if (e.code === 'VUOT_HAN_MUC') setVuot(true);
      else setLoi(lyDoLoi(e));
      if (e.code === 'VUOT_SO_LY') tai();
    } finally { setDang(false); }
  };

  const duoc = chonHopLe(chon) && (!vuot || !!nguoiDuyet);
  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100, padding: '1rem' }}
      onClick={dongHop}>
      <div onClick={(e) => e.stopPropagation()} style={{ background: '#fff7ed', borderRadius: 12, width: '100%', maxWidth: 460, padding: '1rem', maxHeight: '90vh', overflow: 'auto' }}>
        <div style={{ fontWeight: 800, color: '#9a3412', marginBottom: 8 }}>↻ Làm lại {order.code} — tích ly cần làm lại, chọn lý do</div>
        {loiTai && <div style={{ color: '#b91c1c', fontSize: 14 }}>{loiTai}</div>}
        {du && !du.don.lam_lai_duoc && <div style={{ fontSize: 14 }}>Đơn đã huỷ / hoàn, hoặc đơn App chưa "Nhận" — chưa làm lại được.</div>}
        {du?.don.lam_lai_duoc && du.dong.map((d) => {
          const c = chon[d.dong_id];
          const con = conLamLai(d);
          return (
            <div key={d.dong_id} style={{ borderTop: '1px solid #fed7aa', padding: '6px 0' }}>
              <label style={{ display: 'flex', gap: 6, alignItems: 'center', fontSize: 14, color: con > 0 ? undefined : 'var(--phu)' }}>
                <input type="checkbox" checked={!!c} disabled={!c && con <= 0} onChange={() => setChon((x) => doiTich(x, d))} />
                <b>{d.ten}</b> ×{d.so_ly}{d.trong_combo ? <small> · trong combo</small> : null}{d.da_lam_lai ? <small> · đã làm lại {d.da_lam_lai}</small> : null}
              </label>
              {d.topping.length > 0 && <div style={{ marginLeft: 22, fontSize: 12, color: 'var(--phu)' }}>{d.topping.map((t) => `+ ${t}`).join(' · ')}</div>}
              {c && (
                <div style={{ marginLeft: 22 }}>
                  <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginTop: 5 }}>
                    {nut('−', () => setChon((x) => doiSoLy(x, d, -1)))}<b>{c.so_ly} ly</b>{nut('+', () => setChon((x) => doiSoLy(x, d, 1)))}
                  </div>
                  <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginTop: 5 }}>
                    {LY_DO_LAM_LAI.map(([ma, nhan]) => nut(nhan, () => setChon((x) => ({ ...x, [d.dong_id]: { ...x[d.dong_id], ly_do: ma } })), c.ly_do === ma))}
                  </div>
                  {c.ly_do === 'khac' && (
                    <input className="input" placeholder="Ghi rõ lý do (bắt buộc)" maxLength={GHI_CHU_TOI_DA} value={c.ghi_chu} style={{ width: '100%', marginTop: 5, boxSizing: 'border-box' }}
                      onChange={(e) => { const v = e.target.value; setChon((x) => ({ ...x, [d.dong_id]: { ...x[d.dong_id], ghi_chu: v } })); }} />
                  )}
                </div>
              )}
            </div>
          );
        })}
        <div style={{ fontSize: 12, color: '#7c2d12', margin: '7px 0' }}>Không thu thêm tiền · tiền và điểm của đơn không đổi · trừ kho như bán, ghi vào hao hụt.</div>
        {vuot && (
          <div style={{ fontSize: 13, background: '#fef2f2', color: '#991b1b', borderRadius: 8, padding: '6px 8px', marginBottom: 6 }}>
            Vượt hạn mức dùng nội bộ hôm nay — cần quản lý duyệt. Duyệt xong mới in.
            <label style={{ display: 'block', marginTop: 6, color: 'inherit' }}>Người duyệt{' '}
              <select value={nguoiDuyet} onChange={(e) => setNguoiDuyet(e.target.value)}>
                {(du?.nguoi_duyet || []).map((n) => <option key={n.username} value={n.username}>{n.ten || n.username}</option>)}
              </select>
            </label>
          </div>
        )}
        {loi && <div style={{ fontSize: 13, color: '#b91c1c', marginBottom: 6 }}>{loi}</div>}
        <div style={{ display: 'flex', gap: 6 }}>
          <button type="button" className="btn btn-outline" style={{ flex: 1 }} onClick={dongHop}>Thôi</button>
          {du?.don.lam_lai_duoc && (
            <button type="button" className="btn btn-primary" style={{ flex: 1.4, background: '#ea580c' }} disabled={!duoc || dang} onClick={gui}>
              {dang ? 'Đang gửi…' : vuot ? 'Gửi quản lý duyệt' : '🖨 In phiếu làm lại'}
            </button>
          )}
        </div>
        {du?.luot.length > 0 && (
          <div style={{ marginTop: 10, fontSize: 13 }}>
            <div style={{ fontWeight: 700 }}>Các lần làm lại của đơn</div>
            {du.luot.map((l) => (
              <div key={l.id} style={{ display: 'flex', gap: 6, alignItems: 'center', borderTop: '1px solid #fed7aa', padding: '4px 0' }}>
                <span style={{ flex: 1 }}>{l.luc.slice(11, 16)} · {l.nguoi} · {l.so_ly} ly · {TEN_TRANG_THAI[l.trang_thai] || l.trang_thai}</span>
                {/* khoá khi đang gửi lượt mới: lượt mới in ngay sau đó, bấm In lượt cũ lúc này sẽ chặn mất lần in của lượt mới */}
                {coNutIn(l, du.tram) && nut('In', () => inLuot(l.id), false, dang)}
              </div>
            ))}
          </div>
        )}
        <div style={{ position: 'absolute', left: -10000, top: 0 }} aria-hidden="true">
          {(inTo?.viec || []).map((v) => <VungTrang key={v.loai} viec={v} cha={(el) => { vung.current[v.loai] = el; }} />)}
        </div>
      </div>
    </div>
  );
}
