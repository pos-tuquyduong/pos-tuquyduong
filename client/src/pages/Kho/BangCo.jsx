/**
 * CO-LY-1 — khối "Cỡ ly" của màn sửa món (chỉ vẽ; dữ liệu đi theo nút Lưu chung của SanPham.jsx — PUT /kho/mon/:id `co`, máy chủ kiểm ở utils/coLy.js).
 *  - Công tắc "Món này bán nhiều cỡ" → bảng cỡ: cỡ gốc luôn bán, giá = giá bán của món, hệ số 1; cỡ khác tick để bán, giá riêng, hệ số nguyên liệu.
 *  - Hệ số nguyên liệu CHỈ chủ quán sửa (đổi lượng trừ kho — như công thức); nhân viên có quyền giá thấy số, không sửa. Danh sách cỡ ở Cài đặt › Cỡ ly.
 */
const vnd = (n) => (Number(n) || 0).toLocaleString('vi-VN') + 'đ';

export default function BangCo({ f, doi, dsCo = [], chuQuan, duocSua }) {
  const goc = dsCo.find((c) => c.goc);
  const khac = dsCo.filter((c) => !c.goc && (c.hien || f.co.some((x) => x.ma === c.ma)));   // cỡ đã ẩn mà món còn dùng → vẫn hiện để bỏ tick
  if (!goc || !khac.length) return null;   // quán chỉ có một cỡ
  const dong = (ma) => f.co.find((x) => x.ma === ma);
  const lat = (c) => doi((x) => ({ co: x.co.some((y) => y.ma === c.ma) ? x.co.filter((y) => y.ma !== c.ma)
    : [...x.co, { ma: c.ma, gia: '', he_so: String(c.he_so_mac_dinh) }] }));
  const sua = (ma, truong, v) => doi((x) => ({ co: x.co.map((y) => (y.ma === ma ? { ...y, [truong]: v } : y)) }));
  return (
    <div className="card" style={{ padding: '1rem', marginBottom: '0.75rem' }}>
      <h3 className="card-title">Cỡ ly</h3>
      <label className="kho-cong-tac">
        <input type="checkbox" checked={f.co_nhieu} disabled={!duocSua} onChange={(e) => doi({ co_nhieu: e.target.checked })} />
        <span><b>Món này bán nhiều cỡ</b><small>Quầy có nút từng cỡ trên thẻ món, App cho khách chọn cỡ. Tắt = một giá như cũ</small></span>
      </label>
      {f.co_nhieu && (
        <table className="kho-bang-co" style={{ width: '100%', borderCollapse: 'collapse', marginTop: '0.5rem' }}>
          <thead><tr><th style={{ textAlign: 'left' }}>Cỡ</th><th style={{ textAlign: 'left' }}>Giá</th><th style={{ textAlign: 'left' }}>Hệ số nguyên liệu</th></tr></thead>
          <tbody>
            <tr>
              <td><label><input type="checkbox" checked disabled /> {goc.ten} ({goc.ten_ngan})</label></td>
              <td>{f.price === '' ? '—' : vnd(f.price)}<div className="kho-nho">= giá bán</div></td>
              <td>1</td>
            </tr>
            {khac.map((c) => {
              const d = dong(c.ma);
              return (
                <tr key={c.ma}>
                  <td><label><input type="checkbox" checked={!!d} disabled={!duocSua} onChange={() => lat(c)} /> {c.ten} ({c.ten_ngan}){!c.hien && ' · đã ẩn'}</label></td>
                  <td>{d && <input className="input" style={{ width: '100%' }} type="number" min="1000" step="1000" inputMode="numeric" value={d.gia} disabled={!duocSua}
                    aria-label={`Giá cỡ ${c.ten}`} onChange={(e) => sua(c.ma, 'gia', e.target.value)} />}</td>
                  <td>{d && (chuQuan
                    ? <input className="input" style={{ width: '100%' }} type="number" min="0.01" step="0.01" inputMode="decimal" value={d.he_so}
                      aria-label={`Hệ số cỡ ${c.ten}`} onChange={(e) => sua(c.ma, 'he_so', e.target.value)} />
                    : d.he_so)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
      {f.co_nhieu && !f.co.length && <div className="kho-loi">Tick ít nhất một cỡ ngoài {goc.ten} — không thì món vẫn bán một cỡ</div>}
      {f.co_nhieu && f.co.some((c) => !(Number(c.gia) > 0)) && <div className="kho-loi">Nhập giá cho từng cỡ đã tick</div>}
    </div>
  );
}
