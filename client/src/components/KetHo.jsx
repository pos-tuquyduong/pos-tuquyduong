/**
 * DONVI-1b — thẻ két của Đối soát ngày khi quán có HAI khay (máy chủ trả ket_ho): mỗi hộ một khối số riêng, khay đã rút thì "Chờ đếm" kèm số máy tính và ô
 * nhập ngay tại chỗ (không phải đổi hộ mới đếm được). Số nào cũng do máy chủ tính (server/ho/ket.js) — màn không cộng trừ. Quán một khay: thẻ két cũ trong
 * DoiSoat.jsx, không đi qua đây.
 */
import { useState } from 'react';
import { baoLoi } from './thongBaoKho.js';
import { tenDai } from '../utils/tenHo';

const KHONG_SO = 'Nhập số nguyên đồng, không dấu chấm / phẩy.';
const gio = (luc) => String(luc || '').slice(11, 16);

const TRONG = { so_tien: '', de_lai: '' };

/** Hai ô "đếm được" + "để lại" của MỘT khay. `luu(so_tien, de_lai, sua)` → true khi ghi được (ô trống lại — bấm Lưu lần nữa không ghi lặp).
 *  DONVI-1c: khay đã có lần đếm trong ngày (`lanTruoc`) → người đếm nói rõ đang sửa số gõ nhầm hay vừa đếm lại; máy không đoán. */
function NhapDem({ nhan, dangGhi, luu, soNguyen, lanTruoc, dong }) {
  const [o, setO] = useState(TRONG);
  const bam = async (sua) => {
    const soTien = soNguyen(o.so_tien), deLai = soNguyen(o.de_lai);
    if (soTien === null || deLai === null) { baoLoi('Chưa ghi số két được', KHONG_SO); return; }
    if (await luu(soTien, deLai, sua)) setO(TRONG);
  };
  const oSo = (truong, chu) => (
    <input className="input" style={{ width: '12rem' }} inputMode="numeric" placeholder={chu} aria-label={`${chu} — ${nhan}`} value={o[truong]} onChange={(e) => setO({ ...o, [truong]: e.target.value })} />
  );
  return (
    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.5rem' }}>
      {oSo('so_tien', 'Tiền đếm được')}{oSo('de_lai', 'Để lại trong khay')}
      {!lanTruoc ? <button className="btn btn-primary" disabled={dangGhi} onClick={() => bam(false)}>{dangGhi ? 'Đang lưu…' : 'Lưu số két'}</button> : (
        <>
          <button className="btn btn-outline" disabled={dangGhi} onClick={() => bam(true)}>{dangGhi ? 'Đang lưu…' : 'Sửa số vừa đếm'}</button>
          <button className="btn btn-primary" disabled={dangGhi} onClick={() => bam(false)}>{dangGhi ? 'Đang lưu…' : 'Đếm lần mới'}</button>
          <div style={{ flexBasis: '100%', fontSize: '0.85rem', color: 'var(--phu)' }}>
            Lần đếm lúc {gio(lanTruoc.luc)} ({dong(lanTruoc.so_tien)}) gõ nhầm, gõ lại đúng số của lúc đó → <b>Sửa số vừa đếm</b>. Vừa đếm lại tiền trong khay → <b>Đếm lần mới</b>.
          </div>
        </>
      )}
    </div>
  );
}

export default function KetHo({ kq, KET, dong, soNguyen, duocGhi, dangGhi, ghi }) {
  const homNay = kq.tu === kq.hom_nay;
  const DA_GHI = 'Đã ghi số két — dòng mới, dòng cũ vẫn còn trong lịch sử';
  return kq.ket_ho.map((k) => {
    const rut = homNay ? (kq.khay_rut || []).find((x) => x.ho === k.ho) : null;   // khay đang rút: chỉ có nghĩa ở hôm nay
    const daDemTruoc = rut && !rut.cho_dem && !k.cac_ca.length;
    const [chu, mau] = rut?.cho_dem ? ['chờ đếm', 'var(--vang-dam)'] : daDemTruoc ? ['đã đếm lần trước', 'var(--phu)'] : KET[k.trang_thai] || [k.trang_thai];
    return (
      <div key={k.ho} className="card mb-1" data-khay={k.ho}>
        <b>Khay {tenDai(k.ten_ho)} · {kq.tu}: <span style={{ color: mau }}>{chu}</span></b>{k.dang_ban && homNay && <span style={{ color: 'var(--phu)' }}> · đang bán</span>}
        <div>Tiền mặt vào − ra trong ngày: <b>{dong(k.tien_mat)}</b></div>
        {rut?.cho_dem && rut.ket_may !== null && <div>Máy tính lúc rút khay {gio(rut.tu_luc)}: <b>{dong(rut.ket_may)}</b></div>}
        {rut?.cho_dem && rut.so_hien_tai !== null && rut.so_hien_tai !== rut.ket_may && (
          <div>Trong khay bây giờ phải có <b>{dong(rut.so_hien_tai)}</b> (có thu / hoàn của hộ này {rut.ket_may !== null ? 'sau lúc rút' : 'sau lần đếm'})</div>
        )}
        {daDemTruoc && <div>Từ lần đếm trước không có tiền vào / ra — trong khay phải có <b>{dong(rut.so_hien_tai)}</b>, không cần đếm lại</div>}
        {k.cac_ca.map((c) => (
          <div key={c.luc} style={c.trang_thai === 'lech' ? { color: 'var(--do)', fontWeight: 600 } : undefined}>
            {gio(c.luc)} đếm {dong(c.so_dem)}{c.so_theo_so !== null && <> · sổ {dong(c.so_theo_so)} · chênh {dong(c.chenh)}</>} · để lại {dong(c.de_lai)} · {c.nguoi}
          </div>
        ))}
        {k.sau_dem !== null && !rut && <div>Đếm xong còn tiền vào / ra — trong khay phải có <b>{dong(k.sau_dem)}</b>, cuối buổi đếm lại</div>}
        {!k.cac_ca.length && !rut && k.so_theo_so !== null && (
          <div>Sổ két = {k.moc.mo_ket ? 'tiền đầu két' : `để lại ${k.moc.ky}`} ({dong(k.moc.de_lai)}) + tiền mặt vào / ra đến hết ngày = <b>{dong(k.so_theo_so)}</b></div>
        )}
        {duocGhi && (k.dang_ban || rut || !homNay) && (
          <NhapDem key={kq.tu} nhan={k.ten_ho} dangGhi={dangGhi} soNguyen={soNguyen} dong={dong} lanTruoc={k.mot_khay === false ? k.lich_su[0] : null}
            luu={(soTien, deLai, sua) => ghi({ loai: 'ket', ky: kq.tu, khay: k.ho, so_tien: soTien, de_lai: deLai,
              ...(k.mot_khay === false ? (sua ? { lan_dem: 'sua', sua_lan: k.lich_su[0].id } : { lan_dem: 'moi' }) : {}) }, DA_GHI)} />
        )}
        {k.lich_su.length > k.cac_ca.length && (
          <div style={{ fontSize: '0.85rem', marginTop: '0.5rem' }}>
            Lịch sử: {k.lich_su.map((h) => `${gio(h.luc)} ${h.nguoi}: ${dong(h.so_tien)} / để lại ${dong(h.de_lai)}`).join(' · ')}
          </div>
        )}
      </div>
    );
  });
}
