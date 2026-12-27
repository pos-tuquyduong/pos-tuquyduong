/**
 * HOAN-TIEN-2b — hoàn tiền có duyệt ở Báo cáo "Hôm nay" (thẻ Hoàn trả · Doanh thu thuần · danh sách khoản trong ngày) và Đối soát (dòng ba cách).
 * Số do máy chủ tính (server/routes/reports.js hoan_tra · doanh_thu_thuan; server/utils/doiSoat.js tien.hoan_tien) — màn chỉ hiện. Hoàn tính theo NGÀY HOÀN (Q13 cách B).
 */
import { TEN_CACH, tien } from '../utils/hoanTien.js';

const ngayThang = (ngay) => `${String(ngay).slice(8, 10)}/${String(ngay).slice(5, 7)}`;

export function TheHoanTra({ report }) {
  const h = report?.hoan_tra;
  if (!h) return null;
  const nhieuNgay = !!report.den && report.tu !== report.den;   // BAOCAO-KHOANG-1: xem nhiều ngày → dòng khoản hoàn ghi cả ngày hoàn
  return (
    <>
      <div className="grid grid-4 mb-2">
        <div className="stat-card"><div className="stat-label">Hoàn trả</div><div className="stat-value text-danger">{tien(-h.tong)}</div></div>
        <div className="stat-card"><div className="stat-label">Doanh thu thuần</div><div className="stat-value text-success">{tien(report.doanh_thu_thuan)}</div></div>
      </div>
      {h.dong.length > 0 && (
        <div className="card mb-2">
          <div className="card-title">Khoản hoàn {nhieuNgay ? 'trong khoảng xem' : 'trong ngày'} (trừ ở ngày hoàn, không sửa ngày bán)</div>
          {h.dong.map((d, i) => (
            <div key={i} style={{ padding: '0.25rem 0' }}>
              {`${d.ma_don} · bán ${ngayThang(d.ngay_ban)} · ${TEN_CACH[d.cach] || d.cach} · ${tien(d.so_tien)}`}
              <span style={{ color: 'var(--phu)' }}>{` · duyệt: ${d.nguoi} lúc ${String(d.luc).slice(11, 16)}${nhieuNgay ? ` ngày ${ngayThang(d.luc)}` : ''}`}</span>
            </div>
          ))}
        </div>
      )}
    </>
  );
}

export function DongHoanTien({ h }) {
  if (!(h?.so_khoan > 0)) return null;
  return (
    <div className="card mb-1">Hoàn tiền có duyệt ({h.so_khoan} khoản): tiền mặt <b>{tien(h.tien_mat)}</b> · chuyển khoản <b>{tien(h.chuyen_khoan)}</b> · vào tài khoản
      {' '}<b>{tien(h.vao_vi)}</b> (tiền mặt, chuyển khoản đã tính vào "trả ra")</div>
  );
}
