/**
 * KHO-MON-1 C1 — hộp hỏi TRONG màn (không window.confirm): tiêu đề, lời, nút đồng ý + nút ở lại. hoi = null thì không vẽ.
 * hoi = { tieuDe, loi, dongY, onDongY } ; onO = ở lại (đóng hộp).
 */
export default function HopHoi({ hoi, onO }) {
  if (!hoi) return null;
  return (
    <div className="kho-hop-nen" role="presentation" onClick={onO}>
      <div className="kho-hop" role="dialog" aria-modal="true" aria-label={hoi.tieuDe} onClick={(e) => e.stopPropagation()}>
        <h4>{hoi.tieuDe}</h4>
        <p>{hoi.loi}</p>
        <div className="kho-hang" style={{ justifyContent: 'flex-end' }}>
          <button type="button" className="btn btn-outline" onClick={onO}>Ở lại</button>
          <button type="button" className="btn btn-primary" onClick={() => { onO(); hoi.onDongY(); }}>{hoi.dongY}</button>
        </div>
      </div>
    </div>
  );
}
