// NAP-1 — thẻ Báo cáo "Sổ sách": ba ô cho chủ quán đọc tiền nạp đúng nghĩa. Số do máy chủ tính (GET /reports/so-sach), màn chỉ hiện.
//   1. Tiền thật vào quán (khớp két / sao kê) — trong đó tiền nạp.   2. Bán hàng − Thưởng nạp đã dùng = doanh thu thật (nạp không là doanh thu).
//   3. Quán đang giữ hộ khách tới cuối kỳ — tách tiền nạp / thưởng nạp / quà chào mừng còn hạn.
//   VI-QUA-1: quà chào mừng đã dùng trừ khỏi doanh thu thật như thưởng nạp (quà không phải tiền khách trả).
//   HOAN-TIEN-2b: khoản hoàn có duyệt trừ ở ngày hoàn (máy chủ đã trừ trong doanh_thu_that — màn chỉ hiện dòng).
import { useEffect, useState } from 'react';
import { Banknote, Receipt, Landmark } from 'lucide-react';
import { reportsApi } from '../utils/api';
import { ngayVN } from '../utils/ngayVN';
import { SoCuaHo, caQuan } from './NhanHo';   // DONVI-1c
import { useDoiHo } from './hoQuay';

const vnd = (n) => (Number(n) || 0).toLocaleString('vi-VN') + 'đ';
const Dong = ({ ten, so, dam, phu }) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.35rem 0', fontWeight: dam ? 700 : 400, color: phu ? 'var(--phu)' : undefined }}>
    <span>{ten}</span><span>{so}</span>
  </div>
);

/** Ba ô sổ sách — số máy chủ trả (kq của GET /reports/so-sach); export để bài thử vẽ thật (cong_cu/thu_HOANTIEN2b.js). */
export function BangSoSach({ kq }) {
  return (
    <>
    <SoCuaHo ho={kq.ho} />
    <div style={{ display: 'grid', gap: '0.75rem', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))' }}>
      <div className="card">
        <div className="card-title"><Banknote className="ic" size="1em" /> Tiền thật đã vào quán</div>
        <Dong ten="Tiền mặt (két)" so={vnd(kq.tien_vao.tien_mat)} />
        <Dong ten="Chuyển khoản (sao kê)" so={vnd(kq.tien_vao.chuyen_khoan)} />
        <Dong ten="Trong đó tiền nạp" so={vnd(kq.tien_vao.trong_do_nap)} phu />
        <Dong ten="Trong đó bán gift card" so={vnd(kq.tien_vao.trong_do_gift)} phu />
      </div>
      <div className="card">
        <div className="card-title"><Receipt className="ic" size="1em" /> Bán được bao nhiêu</div>
        <Dong ten="Tổng bán (không gồm nạp, gift card)" so={vnd(kq.ban_hang.tong_ban)} />
        <Dong ten="Trong đó sàn thu hộ (trả sau)" so={vnd(kq.ban_hang.trong_do_san)} phu />   {/* KENH-1a: phần tổng bán sàn giữ — chưa vào két / tài khoản */}
        <Dong ten="Thưởng nạp đã dùng" so={'−' + vnd(kq.ban_hang.thuong_nap_da_dung)} />
        <Dong ten="Quà chào mừng đã dùng" so={'−' + vnd(kq.ban_hang.qua_chao_mung_da_dung)} />
        <Dong ten="Hoàn trả (theo ngày hoàn)" so={'−' + vnd(kq.ban_hang.hoan_tra)} />   {/* HOAN-TIEN-2b: khoản hoàn có duyệt, trừ ở NGÀY HOÀN (Q13 cách B) */}
        <Dong ten="Doanh thu thật" so={vnd(kq.ban_hang.doanh_thu_that)} dam />
      </div>
      <div className="card">
        <div className="card-title"><Landmark className="ic" size="1em" /> Quán đang giữ hộ khách (cuối {kq.den}){caQuan(kq.ho)}</div>
        <Dong ten="Tiền nạp (gồm gift card đã nhập)" so={vnd(kq.giu_ho.tien_nap)} />
        <Dong ten="Thưởng nạp" so={vnd(kq.giu_ho.thuong_nap)} />
        <Dong ten="Quà chào mừng còn hạn" so={vnd(kq.giu_ho.qua_chao_mung)} />
        <Dong ten="Tổng số dư khách" so={vnd(kq.giu_ho.tong)} dam />
      </div>
    </div>
    </>
  );
}

export default function SoSach() {
  const [ky, setKy] = useState({ tu: ngayVN(), den: ngayVN() });
  const [kq, setKq] = useState(null);
  const [loi, setLoi] = useState('');
  const doiHo = useDoiHo();

  useEffect(() => {
    let con = true;
    setLoi('');
    reportsApi.soSach(ky.tu, ky.den).then((r) => { if (con) setKq(r); }).catch((e) => { if (con) { setKq(null); setLoi(e.message || 'Không tải được sổ sách'); } });
    return () => { con = false; };
  }, [ky, doiHo]);

  return (
    <>
      <div className="card mb-1" style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
        <span>Từ</span><input type="date" className="input" style={{ width: 'auto' }} value={ky.tu} onChange={(e) => setKy((k) => ({ ...k, tu: e.target.value }))} />
        <span>đến</span><input type="date" className="input" style={{ width: 'auto' }} value={ky.den} onChange={(e) => setKy((k) => ({ ...k, den: e.target.value }))} />
      </div>
      {loi && <div className="card mb-1" style={{ color: 'var(--do)' }}>{loi}</div>}
      {kq && <BangSoSach kq={kq} />}
    </>
  );
}
