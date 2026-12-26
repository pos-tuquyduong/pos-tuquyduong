/**
 * Thu tiền (BH-2, QUAY-UI-1): ba nút chọn cách trả — Tiền mặt · Chuyển khoản · Trừ tài khoản. KHÔNG tự trừ tài khoản.
 * Chỉ khi bấm "Trừ tài khoản" mới hiện số dư có thể trừ (khách, mẹ), số sẽ trừ, phần còn lại (chọn tiền mặt / chuyển khoản) rồi bước PIN.
 * Tiền mặt = dãy tờ + bàn phím số có 000; chuyển khoản = QR payOS. Bán hàng không có công nợ; không trộn tiền mặt + chuyển khoản.
 * Màn chỉ chọn cách — máy chủ tính, giữ và chốt tiền (BanHangMoi → phiên). Nút thu CHỈ sáng khi có số máy chủ cho đúng giỏ này (`coSo`).
 * MANKHACH-2b: mỗi lần CHẠM nút thu báo bước cho màn khách qua `onBuocThu` (gọi trong hàm bấm — không useEffect: bài KET-NOI-1 dựng file này
 * với React tối giản chỉ có useState).
 */
import { useState } from 'react';
import { KHONG_TRU_GIFT, buocThuManKhach, conThieu, danhSachTo, duDuoc, lyDoKhongTru, nhanhNutThu, nutThuSang, phimTien, tienMatQuay, tienThoiQuay, traLai } from './tinh';

const vnd = (n) => (Number(n) || 0).toLocaleString('vi-VN') + 'đ';
const PHIM = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '000', '0', '⌫'];

// GIAO-DIEN-4 D4: hai icon vẽ tay (nét lấy từ mẫu chủ quán duyệt) — không kéo thư viện icon vào file này; bài thử KET-NOI-1 dựng file này với React tối giản.
const Ic = ({ children }) => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>;
const IconTien = () => <Ic><rect x="2.5" y="6" width="19" height="12" rx="2.5" /><circle cx="12" cy="12" r="2.6" /><path d="M6 9.5v5M18 9.5v5" /></Ic>;
const IconQr = () => <Ic><rect x="3.5" y="3.5" width="6.5" height="6.5" rx="1.5" /><rect x="14" y="3.5" width="6.5" height="6.5" rx="1.5" /><rect x="3.5" y="14" width="6.5" height="6.5" rx="1.5" /><path d="M14 14h2.5v2.5M20.5 14v6.5H14v-3" /></Ic>;

export default function ThuTien({ coSo, tong, phaiTra, khach, soDuDung, soDuMeDung, cachTra, onCachTra, cachConLai, onCachConLai, laNap, laThe, laGift, dungMe, onDungMe, dangGui, onThu, onBuocThu,
  tranTienThoi = 0, hanTienThoi = 0 }) {
  const [dua, setDua] = useState(0);
  const [moPhim, setMoPhim] = useState(false);
  const [xacNhanDua, setXacNhanDua] = useState(0);   // TIEN-THUA-2: chạm lần 1 ghi số khách đưa đang xác nhận; đổi số khách đưa → phải hỏi lại khách

  const lyDoMo = laGift ? KHONG_TRU_GIFT : lyDoKhongTru({ khach, laNap, laThe });
  const trongTK = cachTra === 'tai_khoan' && !lyDoMo;          // đang ở chế độ trừ tài khoản
  const cach = trongTK ? cachConLai : (cachTra === 'chuyen_khoan' ? 'chuyen_khoan' : 'tien_mat');   // cách trả phần tiền thật
  const coMe = (khach?.parent_balance || 0) > 0;
  const bao = (o) => onBuocThu?.(buocThuManKhach({ coSo, trongTK: soDuDung + soDuMeDung > 0, cach, dua, moPhim, ...o }));   // MANKHACH-2b: o = trạng thái SAU lần chạm; trừ TK = có số trừ thật (cùng vị từ buocConDung / thu())
  const bam = (p) => { setDua((n) => phimTien(n, p)); bao({ dua: phimTien(dua, p) }); };
  const tm = tienMatQuay(phaiTra, { vaoVi: !!khach?.phone, khongTron: laNap || laGift });   // LAM-TRON-1: tiền mặt thu thật (máy chủ tự tính lại khi chốt)
  const lt = tm - phaiTra;
  const sang = (c, d = 0) => nutThuSang({ coSo, dangGui, cach: c, phaiTra: c === 'tien_mat' ? tm : phaiTra, dua: d });
  const nhanh = nhanhNutThu({ coSo, phaiTra });   // KET-NOI-1 E1: chưa có số máy chủ → không vẽ nút thu (kể cả "Đơn 0đ")
  const chonCach = (c) => { setDua(0); setMoPhim(false); onCachTra(c); bao({ trongTK: c === 'tai_khoan' && !lyDoMo, cach: c, dua: 0, moPhim: false }); };
  const chonConLai = (c) => { setDua(0); setMoPhim(false); onCachConLai(c); bao({ cach: c, dua: 0, moPhim: false }); };
  // TIEN-THUA-2: quầy không đủ tiền trả lại — khách để lại X (≤ trần) vào tài khoản / nhận bằng mã bill. X theo số phải trả CHÍNH XÁC (đơn này không làm tròn);
  // không áp đơn nạp / gift card. Máy chủ tự tính lại và từ chối nếu sai.
  const thoi = tienThoiQuay({ dua, phaiTra, tran: tranTienThoi });
  const hienThoi = thoi.hien && !laNap && !laGift;
  const sangThoi = hienThoi && thoi.duoc && !dangGui && nutThuSang({ coSo, dangGui, cach: 'tien_mat', phaiTra, dua });
  const choXacNhan = xacNhanDua > 0 && xacNhanDua === dua;
  const chamThoi = () => {
    if (!sangThoi) return;
    if (!choXacNhan) { setXacNhanDua(dua); return; }
    setXacNhanDua(0);   // lần gửi này bị máy chủ từ chối (vd trần vừa đổi) thì lần chạm sau phải hỏi lại khách
    onThu({ cach: 'tien_mat', khachDua: dua, giuTienThoi: true });
  };

  return (
    <div className="bh-chan-gio">
      <div className="bh-to">
        <button className={`bh-nut bh-nut-ic ${cachTra === 'tien_mat' ? '' : 'bh-phu'}`} onClick={() => chonCach('tien_mat')}><IconTien />Tiền mặt</button>
        <button className={`bh-nut bh-nut-ic ${cachTra === 'chuyen_khoan' ? '' : 'bh-phu'}`} onClick={() => chonCach('chuyen_khoan')}><IconQr />Chuyển khoản</button>
        <button className={`bh-nut ${trongTK ? '' : 'bh-phu'}`} disabled={!!lyDoMo} onClick={() => chonCach('tai_khoan')}>Trừ tài khoản</button>
      </div>
      {lyDoMo && <div className="bh-ghi-chu-ngu" style={{ padding: '0 0.9rem' }}>Trừ tài khoản: {lyDoMo}</div>}

      {trongTK && (
        <>
          <div className="bh-tien-dong"><span>Tài khoản{khach?.name ? ` (${khach.name})` : ''} có thể trừ</span><span>{vnd(khach?.balance)}</span></div>
          {coMe && (
            <div className="bh-tien-dong">
              <span>Tài khoản mẹ{khach.parent_name ? ` (${khach.parent_name})` : ''} có thể trừ {vnd(khach.parent_balance)}</span>
              <span>{dungMe ? <button className="bh-nut-nho" onClick={() => onDungMe(false)}>Không dùng</button> : <button className="bh-nut-nho" onClick={() => onDungMe(true)}>Dùng</button>}</span>
            </div>
          )}
          <div className="bh-tien-dong"><span>Sẽ trừ tài khoản</span><span>−{vnd(soDuDung + soDuMeDung)}</span></div>
        </>
      )}
      <div className="bh-tien-dong bh-tong"><span>{trongTK ? 'Còn lại phải trả' : 'Phải trả'}</span><span>{coSo ? vnd(phaiTra) : 'Đang tính…'}</span></div>
      {coSo && cach === 'tien_mat' && lt !== 0 && nhanh !== 'het' && (
        <div className="bh-tien-dong bh-tong"><span>Tiền mặt</span><span>{vnd(tm)} <small>(làm tròn {lt > 0 ? '+' : '−'}{vnd(Math.abs(lt))}{lt > 0 ? (khach?.phone ? ' · vào ví khách' : ' · tiền thừa chờ nhận') : ''})</small></span></div>
      )}

      {nhanh === 'cho' ? null : nhanh === 'het' ? (
        <button className="bh-nut bh-xanh bh-lon" disabled={!sang('tai_khoan')} onClick={() => onThu({ cach: 'tai_khoan' })}>
          {soDuDung + soDuMeDung > 0 ? 'Trả đủ bằng tài khoản' : 'Đơn 0đ — hoàn tất'}
        </button>
      ) : (
        <>
          {trongTK && (
            <div className="bh-to">
              <button className={`bh-nut ${cachConLai === 'tien_mat' ? '' : 'bh-phu'}`} onClick={() => chonConLai('tien_mat')}>Còn lại: Tiền mặt</button>
              <button className={`bh-nut ${cachConLai === 'chuyen_khoan' ? '' : 'bh-phu'}`} onClick={() => chonConLai('chuyen_khoan')}>Còn lại: Chuyển khoản</button>
            </div>
          )}
          {cach === 'tien_mat' ? (
            <>
              <div className="bh-to">
                {danhSachTo(tm).map((t) => (
                  <button key={t.dua} className={`bh-nut bh-phu${dua === t.dua ? ' bh-chon' : ''}`} onClick={() => { setDua(t.dua); setMoPhim(false); bao({ dua: t.dua, moPhim: false }); }}>
                    {t.dungTien ? 'Đúng tiền' : vnd(t.dua)}
                    <small>{t.dungTien ? vnd(t.dua) : `trả lại ${vnd(t.traLai)}`}</small>
                  </button>
                ))}
                <button className="bh-nut bh-phu" onClick={() => { setDua(0); setMoPhim(true); bao({ dua: 0, moPhim: true }); }}>Số tiền khác…</button>
              </div>
              {moPhim && (
                <>
                  <div className="bh-so-lon">{vnd(dua)}</div>
                  <div className="bh-phim">{PHIM.map((p) => <button key={p} onClick={() => bam(p)}>{p}</button>)}</div>
                </>
              )}
              {dua > 0 && (
                <div className={`bh-bao ${duDuoc(tm, dua) ? 'bh-du' : 'bh-thieu'}`}>
                  {duDuoc(tm, dua) ? `Trả lại ${vnd(traLai(tm, dua))}` : `Còn thiếu ${vnd(conThieu(tm, dua))}`}
                </div>
              )}
              {hienThoi && (
                <button className={`bh-nut ${choXacNhan ? 'bh-chon' : 'bh-phu'}`} disabled={!sangThoi} onClick={chamThoi}>
                  {choXacNhan ? 'Khách đồng ý? Chạm lần nữa' : `Không đủ tiền trả lại · khách để lại ${vnd(thoi.x)}`}
                  <small>{!thoi.duoc
                    ? (tranTienThoi > 0 ? `quá ${vnd(tranTienThoi)} — trả bằng tiền mặt` : 'chưa tải được cài đặt')
                    : khach?.phone ? 'vào tài khoản khách' : `khách nhận bằng mã bill trong App${hanTienThoi > 0 ? ` (${hanTienThoi} ngày)` : ''}`}</small>
                </button>
              )}
              <button className="bh-nut bh-xanh bh-lon" disabled={dangGui || !duDuoc(tm, dua) || !sang('tien_mat', dua)} onClick={() => onThu({ cach: 'tien_mat', khachDua: dua })}>Đã nhận tiền</button>
            </>
          ) : (
            <button className="bh-nut bh-xanh bh-lon" disabled={!sang('chuyen_khoan')} onClick={() => onThu({ cach: 'chuyen_khoan' })}>Hiện mã QR · {vnd(phaiTra)}</button>
          )}
        </>
      )}
    </div>
  );
}
