/**
 * LAM-LAI-1 (HAO-HUT-DS-1 gộp) — khối "Hao hụt" của Đối soát: làm lại ly (theo lý do · theo người · từng ly), phát sinh khác, đồ đã pha bỏ đi của
 * đơn huỷ, hao hụt kiểm kê. Máy chủ tính hết (GET /reports/doi-soat/hao-hut — server/kho/lamLai.js doiSoat); màn chỉ hiện. Tải khi mở.
 */
import { useState } from 'react';
import { reportsApi } from '../utils/api';
import { baoLoiTu } from './thongBaoKho.js';
import { LY_DO_LAM_LAI } from '../utils/lamLai';
import { TEN_SU_CO } from '../pages/Kho/chung.js';

const dong = (n) => (Number(n) || 0).toLocaleString('vi-VN') + 'đ';
const TEN_LY_DO = Object.fromEntries(LY_DO_LAM_LAI);
const tien = (g, chua) => `${dong(g)}${chua ? ` · ${chua} dòng chưa có giá` : ''}`;

export default function KhoiHaoHut({ tu, den, phu = '' }) {   // phu = chữ " (cả quán)" khi hai hộ (DONVI-1c)
  const [d, setD] = useState(null);
  const tai = async (ev) => {
    if (!ev.currentTarget.open || d) return;
    try { setD(await reportsApi.haoHut(tu, den)); } catch (e) { baoLoiTu('tải khối Hao hụt', e); }
  };
  const ll = d?.lam_lai;
  return (
    <details className="card mb-1" onToggle={tai}>
      <summary>Hao hụt trong kỳ{phu}{ll ? ` — làm lại ${ll.so_ly} ly · ${dong(ll.gia_von)}` : ''}</summary>
      {d && (
        <div style={{ fontSize: '0.85rem' }}>
          <b>Làm lại ly (không thu tiền): {ll.so_ly} ly · giá vốn {tien(ll.gia_von, ll.chua_gia)}</b>
          {ll.theo_ly_do.map((g) => <div key={g.ly_do}>· {TEN_LY_DO[g.ly_do] || g.ly_do}: {g.so_ly} ly · {tien(g.gia_von, g.chua_gia)}</div>)}
          <div style={{ marginTop: 4 }}>Theo người:</div>
          {ll.theo_nguoi.map((g) => <div key={g.nguoi}>· {g.nguoi}: {g.so_ly} ly · {tien(g.gia_von, g.chua_gia)}</div>)}
          {ll.dong.length > 0 && (
            <details style={{ marginTop: 4 }}>
              <summary>Từng ly ({ll.dong.length})</summary>
              {ll.dong.map((x, i) => (
                <div key={i}>{x.luc.slice(0, 16).replace('T', ' ')} · đơn {x.ma_don} · {x.so_ly} × {x.ten_mon}{x.co_ten ? ` (${x.co_ten})` : ''} ·{' '}
                  {x.ly_do === 'khac' ? x.ghi_chu : TEN_LY_DO[x.ly_do]} · {x.nguoi} · {x.gia_von == null ? 'chưa có giá' : dong(x.gia_von)}</div>
              ))}
            </details>
          )}
          <div style={{ marginTop: 6 }}><b>Phát sinh khác</b>{d.phat_sinh.length ? '' : ': không có'}</div>
          {d.phat_sinh.map((p) => <div key={p.su_co}>· {TEN_SU_CO[p.su_co] || p.su_co}: {p.so_phieu} phiếu · {tien(p.gia_von, p.chua_gia)}</div>)}
          <div style={{ marginTop: 6 }}><b>Đồ đã pha bỏ đi (đơn huỷ)</b>: {d.do_da_pha_bo.so_don} đơn · {tien(d.do_da_pha_bo.gia_von, d.do_da_pha_bo.chua_gia)}</div>
          <div style={{ marginTop: 6 }}><b>Kiểm kê</b>: hao hụt {dong(d.kiem_ke.tong_tien)}{d.kiem_ke.so_chua_gia ? ` · ${d.kiem_ke.so_chua_gia} nguyên liệu chưa có giá` : ''}</div>
          {d.kiem_ke.nguyen_lieu.filter((n) => Math.abs(n.hao_hut) > 0).map((n) => (
            <div key={n.nguyen_lieu_id}>· {n.ten}: {n.hao_hut} {n.don_vi}{n.tien == null ? '' : ` · ${dong(n.tien)}`}</div>
          ))}
        </div>
      )}
    </details>
  );
}
