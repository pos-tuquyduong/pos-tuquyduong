/** KHACH-TQ-1 — một dòng tổng quan tuần này so cùng lúc tuần trước; bấm mới mở 6 tuần và ba con số. Mọi số do GET /khach/tong-quan trả. */
import { useState } from 'react';
import { ChevronDown, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { dinhDangTien } from '../../utils/hoaDon';
import { cauTuan, chuPhanTram } from './tinh';

const HINH = { len: TrendingUp, xuong: TrendingDown };
const CAO = 78;   // px của cột cao nhất

export default function TongQuan({ so }) {
  const [mo, setMo] = useState(false);
  const [dam, nho] = cauTuan(so.tuan);
  const Hinh = HINH[so.tuan.chieu] || Minus;
  const lon = Math.max(...so.tuan.cot.map((c) => c.khach));
  return (
    <>
      <button type="button" className="kq-tq" aria-expanded={mo} onClick={() => setMo(!mo)}>
        <Hinh className="kq-mt" size={28} /><span><b>{dam}</b><small>{nho}</small></span><ChevronDown size={20} />
      </button>
      {mo && (
        <div className="card kq-bd">
          {lon > 0 && (
            <>
              <div className="kq-cot">
                {so.tuan.cot.map((c) => {
                  const [, m, d] = c.dau.split('-');
                  return (
                    <div key={c.dau} aria-label={`Tuần từ ${Number(d)}/${Number(m)}: ${c.khach} khách, ${c.moi} khách mới`}>
                      <b>{c.khach}</b>
                      <i className="moi" style={{ height: (c.moi / lon) * CAO }} />
                      <i style={{ height: ((c.khach - c.moi) / lon) * CAO }} />
                      {Number(d)}/{Number(m)}
                    </div>
                  );
                })}
              </div>
              <div className="kq-cg"><span><i className="moi" />Khách mới</span><span><i />Khách quay lại</span></div>
            </>
          )}
          <p>Khách mới có quay lại <b>{chuPhanTram(so.quay_lai)}</b></p>
          <p>Đơn có số điện thoại <b>{chuPhanTram(so.co_sdt)}</b></p>
          {so.tong_vi !== undefined && <p>Tiền khách đang gửi quán <b>{dinhDangTien(so.tong_vi)}</b></p>}
        </div>
      )}
    </>
  );
}
