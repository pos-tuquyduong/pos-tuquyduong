/**
 * HOAN-TIEN-2b — các khoản đã hoàn của một đơn (chi tiết đơn) + nút của MỘT khoản (chi tiết đơn · thanh "vừa duyệt" ở Cần duyệt).
 * Tiền mặt → In phiếu chi (máy chủ ghi lần in TRƯỚC, tờ sau có "IN LẠI · LẦN n"). Chuyển khoản → Gắn / Xem ảnh biên lai, CHỈ khi máy chủ trả
 * `duoc_anh` (cùng vị từ máy chủ dùng để gắn / xem — server/hoan/duLieu.js duocAnh). Không bao giờ vẽ số tài khoản khách.
 */
import { useRef, useState } from 'react';
import { api, hoanApi } from '../utils/api';
import { TEN_CACH, tien, inPhieuChi } from '../utils/hoanTien.js';
import { baoXong, baoLoiTu } from './thongBaoKho.js';
import { taiLieuIn, inQuaIframe } from './InPhieu';
import { XemAnh } from '../pages/Viec/GiaoViec';

const KIEU_PHIEU = `<style>.pc{width:76mm;font:12px Arial,sans-serif;color:#000}.pc h1,.pc h2{text-align:center;margin:1mm 0}.pc h1{font-size:16px}
.pc h2{font-size:13px}.il{text-align:center;font-weight:bold;border:1px solid #000;margin:1mm 0}.d{display:flex;justify-content:space-between;gap:2mm}
.tien{font-size:20px;font-weight:bold;text-align:center;margin:2mm 0}.ky{display:flex;justify-content:space-around;text-align:center;margin-top:4mm}</style>`;

const tenQuan = () => api.get('/settings').then((r) => r?.data?.store_name || '').catch(() => '');   // tên quán hỏng → vẫn in phiếu
const inRa = (than) => inQuaIframe(taiLieuIn('Phiếu chi', KIEU_PHIEU + than, '80mm'));

export function NutKhoan({ h }) {
  const [dang, setDang] = useState(false);
  const [daGan, setDaGan] = useState(false);
  const [xem, setXem] = useState(false);
  const oTep = useRef(null);
  const khoa = useRef(false);   // bấm đúp trước khi vẽ lại: lần sau không gọi máy chủ (không ghi thêm lần in)
  const lam = (viec) => async (...a) => {
    if (khoa.current) return;
    khoa.current = true; setDang(true);
    try { await viec(...a); } finally { khoa.current = false; setDang(false); }
  };
  const inPhieu = lam(async () => {
    try { await inPhieuChi(hoanApi.inPhieu, h.id, await tenQuan(), inRa); } catch (e) { baoLoiTu('in phiếu chi', e); }
  });
  const ganAnh = lam(async (e) => {
    const tep = e.target.files?.[0];
    e.target.value = '';
    if (!tep) return;
    try {
      const { thuNhoAnh, ANH_VIEC } = await import('../pages/Kho/anh');
      const khoi = await thuNhoAnh(tep, ANH_VIEC);
      if (!khoi) throw new Error('Máy không thu nhỏ được ảnh này — chọn ảnh khác');
      await hoanApi.ganAnh(h.id, khoi);
      setDaGan(true);
      baoXong('Đã gắn ảnh biên lai');
    } catch (loi) { baoLoiTu('gắn ảnh biên lai', loi); }
  });
  if (h.cach === 'tien_mat') return <button className="btn btn-sm btn-outline" disabled={dang} onClick={inPhieu}>🖨 In phiếu chi</button>;
  if (h.cach !== 'chuyen_khoan' || !h.duoc_anh) return null;
  if (h.co_anh || daGan) {
    return (
      <>
        <button className="btn btn-sm btn-outline" onClick={() => setXem(true)}>Xem ảnh</button>
        {xem && <XemAnh id={h.id} lay={hoanApi.anh} ten="Ảnh biên lai chuyển khoản" dong={() => setXem(false)} />}
      </>
    );
  }
  return (
    <>
      <button className="btn btn-sm btn-outline" disabled={dang} onClick={() => oTep.current?.click()}>📷 Gắn ảnh biên lai</button>
      <input ref={oTep} type="file" accept="image/*" hidden onChange={ganAnh} />
    </>
  );
}

export function DaHoan({ du }) {
  if (!du?.da_hoan?.length) return null;
  return (
    <div style={{ marginTop: 12 }}>
      <div style={{ fontWeight: 600, marginBottom: 4 }}>Đã hoàn</div>
      {du.da_hoan.map((h) => (
        <div key={h.id} style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', padding: '4px 0', borderTop: '1px solid var(--vien, #eee)' }}>
          <span style={{ flex: 1 }}>{`${h.luc.slice(11, 16)} ${h.luc.slice(8, 10)}/${h.luc.slice(5, 7)} · ${TEN_CACH[h.cach] || h.cach} · ${tien(h.so_tien)} · duyệt: ${h.nguoi}`}</span>
          <NutKhoan h={h} />
        </div>
      ))}
    </div>
  );
}
