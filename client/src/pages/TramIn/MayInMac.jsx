/**
 * TRAM-MAC-1 — phần màn Trạm in về MAC máy in (cong_cu/thu_TRAMMAC1.js dựng tệp này thật và vẽ ra để thử).
 *   MacMayIn: dưới ô IP một máy — MAC đã học (chữ nhỏ, chỉ đọc), lần tự đổi IP gần nhất, cảnh báo máy KHÁC ở IP đã lưu. Không nút.
 *   gopIpKhiLuu: bấm Lưu — ô chủ quán đã sửa giữ giá trị sửa (sửa tay thắng); ô không sửa lấy IP mới nhất của POS (trạm có thể vừa tự đổi).
 */
const gio = (luc) => `${String(luc).slice(11, 16)} ${String(luc).slice(8, 10)}/${String(luc).slice(5, 7)}`;

export function MacMayIn({ m }) {
  if (!m?.mac) return null;
  return (
    <>
      <div style={{ fontSize: 12, color: 'var(--phu)' }}>MAC {m.mac}{m.doi ? ` · tự đổi ${m.doi.cu} → ${m.doi.moi} lúc ${gio(m.doi.luc)}` : ''}</div>
      {m.canh && <div style={{ fontSize: 12, color: 'var(--do)' }}>⚠ Máy khác (MAC {m.canh.mac}) đang ở {m.canh.ip} — thay máy in thì xoá ô, Lưu, nhập lại</div>}
    </>
  );
}

export const gopIpKhiLuu = (ip, goc, moi) => Object.fromEntries(['bill', 'tem', 'pc']
  .map((x) => [x, (ip[x] || '') !== (goc[x] || '') ? ip[x] : moi[x]]));
