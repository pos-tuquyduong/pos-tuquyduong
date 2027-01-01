/**
 * KHO-2a — Pha chế: "Cho hôm nay" / "Cho ngày mai"; mỗi món làm sẵn: định mức · đang có (thành phẩm còn hạn) · cần làm (máy chủ tính).
 * KHO-GON-2: lọc nhóm · − [số] + · món đun nồi (me_ra) nhập theo NỒI, gửi số phần = nồi × mẻ · chân dính đáy "Thiếu: …" (máy chủ gửi định lượng — chỉ để HIỆN)
 * + nút "Xem phiếu & in" khoá khi thiếu / vượt. Máy chủ vẫn tự chặn (409 THIEU_NGUYEN_LIEU / KHONG_DU_TON). Nút khoá khi đang gửi + ma_gui.
 * PHA-CHE-GON-1 (chủ quán duyệt demo 04.12): món xếp theo VIỆC CẦN LÀM — Cần làm (thẻ lưới) · Đã đủ (gập, "Vẫn làm thêm") · Chưa làm được (lý do + nút tới
 * tab sửa, chỉ quản lý); bỏ ô tick (số > 0 = làm, 0 = không làm); hộp "Công thức & cách pha" nhân theo số đang nhập; nút thứ ba "Sổ cách pha" (tra cứu mọi món
 * có cách pha, không chân dính đáy). Phần tính ở phaCheGon.js (bài thử gọi thật); máy chủ KHÔNG đổi.
 * Ở đây viết hàm trả JSX (không tách component con) để bài thử duyệt cây được.
 */
import { useEffect, useMemo, useState } from 'react';
import { api } from '../../utils/api';
import { baoXong, baoLoiTu } from '../../components/thongBaoKho.js';   // BAO-1a
import { so, maGuiMoi, raHien, THU } from './chung';
import { useGuiPhieu } from './guiPhieu';   // QUYEN-THEM-2: phiếu chờ duyệt → hỏi gửi ai duyệt
import { HopCachPha } from '../../components/CachPha';
import { useCachPha } from '../../components/useCachPha';   // HUONG-DAN-PHA-1
import { useChuaLuu } from '../../components/ThanhLuu';   // rời màn khi đang gõ dở → được hỏi
import { SAI_SO, soDang, donVi, soGuiCua, tuDien, chiaNhom, monGui, tenThieu, bangNhan, locSo } from './phaCheGon';

export default function PhaChe({ moPhieu, moTab = () => {}, quanLy = false }) {
  const [ngay, setNgay] = useState('hom_nay');
  const [soMo, setSoMo] = useState(false);   // đang ở "Sổ cách pha"
  const [dl, setDl] = useState(null);
  const [chon, setChon] = useState({});   // san_pham_id → chuỗi ô nhập (món nồi = số nồi); thiếu / 0 = không làm
  const [nhom, setNhom] = useState('tat_ca');
  const [moId, setMoId] = useState(null);   // món pha chế đang mở hộp "Công thức & cách pha"
  const [moCachPha, setMoCachPha] = useState(null);   // món trong Sổ đang mở hộp
  const [tim, setTim] = useState('');
  const [loi, setLoi] = useState('');
  const [dangGui, setDangGui] = useState(false);
  const [maGui, setMaGui] = useState(maGuiMoi);
  const { guiPhieu, hopChon } = useGuiPhieu();
  const cachPha = useCachPha();

  useEffect(() => {
    setLoi('');
    api.get(`/kho/pha-che?ngay=${ngay}`).then((r) => {
      setDl(r);
      setChon(tuDien(r.mon));
      setMaGui(maGuiMoi());
    }).catch((e) => setLoi(e.message));
  }, [ngay]);

  const kho = useMemo(() => new Map((dl?.kho || []).map((k) => [k.khoa, k])), [dl]);
  const mon = dl?.mon || [];
  const gui = monGui(mon, chon);
  useChuaLuu('kho-pha-che', !dangGui && !!dl && JSON.stringify(chon) !== JSON.stringify(tuDien(mon)));   // số máy điền sẵn chưa ai sửa → không hỏi
  // Tổng cần theo từng thứ của mọi món đang làm → thứ nào vượt tồn
  const can = new Map();
  for (const { m, so_phan: sp } of gui) for (const d of m.mot_phan) can.set(d.khoa, (can.get(d.khoa) || 0) + d.luong * sp);
  const thieu = [...can].filter(([k, c]) => c > Number(kho.get(k)?.ton ?? 0) + SAI_SO).map(([k, c]) => ({ ...kho.get(k), can: c }));
  const oSai = Object.values(chon).some((v) => v !== '' && !(Number(v) >= 0));   // chữ / số âm: không gửi được
  const hien = (k, x) => `${so(raHien(x, k?.he_so_doi))} ${k?.don_vi || ''}`;

  const datSo = (m, v) => setChon((c) => ({ ...c, [m.san_pham_id]: v }));
  const buoc = (m, d) => datSo(m, String(Math.max(0, (Number(chon[m.san_pham_id]) || 0) + d)));
  const xuat = async () => {
    setDangGui(true);
    try {
      const r = await guiPhieu('/kho/phieu-xuat', { mon: gui.map((x) => ({ san_pham_id: x.m.san_pham_id, so_phan: x.so_phan })), ma_gui: maGui },
        'Phiếu xuất pha chế cần duyệt — gửi ai duyệt?');
      if (!r) { setDangGui(false); return; }   // bấm Huỷ ở hộp chọn — chưa ghi gì
      baoXong('Đã ghi phiếu xuất pha chế');
      moPhieu(r.phieu.id);
    } catch (e) { baoLoiTu('ghi phiếu xuất pha chế', e); setDangGui(false); }
  };

  const nhomCo = (dl?.nhom || []).filter((n) => mon.some((m) => m.nhom_id === Number(n.id)));
  const g = chiaNhom(mon.filter((m) => nhom === 'tat_ca' || m.nhom_id === nhom), chon);
  const khoa = dangGui || !gui.length || oSai || thieu.length > 0;   // thiếu gộp mọi món → một món vượt kho cũng nằm trong thieu
  const nutHop = (m, chu) => <button type="button" className="btn btn-outline kho-pc-nut" onClick={() => setMoId(m.san_pham_id)}>{chu}</button>;

  const the = (m) => {
    const n = soDang(chon, m);
    const ten = tenThieu(m, n, kho);
    const nhan = (dl.nhom || []).find((x) => Number(x.id) === m.nhom_id)?.ten;
    const phanTram = m.dinh_muc > 0 ? Math.min(100, Math.round((m.dang_co / m.dinh_muc) * 100)) : 0;
    return (
      <div key={m.san_pham_id} data-mon={m.san_pham_id} className={`kho-the kho-pc-the ${ten.length ? 'kho-am' : ''}`}>
        <div className="kho-pc-dau"><span className="kho-pc-ten">{m.ten}</span>{nhan && <span className="kho-pc-nhan">{nhan}</span>}</div>
        <div className="kho-pc-can">{m.can_lam > 0 ? <>Cần làm <strong>{so(m.can_lam)}</strong> phần</> : 'Đã đủ'}</div>
        <div className="kho-pc-thanh"><span style={{ width: `${phanTram}%` }} /></div>
        <div className="kho-nho">Đang có {so(m.dang_co)} / Mức cần giữ {so(m.dinh_muc)}</div>
        {ten.length > 0
          ? <div className="kho-pc-kho kho-am">Thiếu {ten.join(', ')} — kho chỉ đủ làm {so(m.toi_da)} phần</div>
          : m.toi_da === 0
            ? <div className="kho-pc-kho kho-am">Kho chưa đủ làm phần nào</div>
            : m.toi_da > 0 && <div className="kho-pc-kho kho-pc-du">Kho đủ làm tối đa {so(m.toi_da)} phần</div>}
        <div className="kho-dong kho-pc-so-dong">
          <span className="kho-so-nhap">
            <button type="button" className="btn btn-outline kho-nut-so" aria-label="Bớt" onClick={() => buoc(m, -1)}>−</button>
            <input className="input kho-o-so" type="number" min="0" step="any" inputMode="decimal" value={chon[m.san_pham_id] ?? '0'} aria-label={`Số ${donVi(m)} ${m.ten}`}
              onChange={(e) => datSo(m, e.target.value)} />
            <button type="button" className="btn btn-outline kho-nut-so" aria-label="Thêm" onClick={() => buoc(m, 1)}>+</button>
          </span>
          <span className="kho-nho">{donVi(m)}{m.me_ra ? ` = ${so(soGuiCua(m, n))} phần` : ''}</span>
        </div>
        {nutHop(m, 'Công thức & cách pha')}
      </div>
    );
  };
  const hangDu = (m) => (
    <div key={m.san_pham_id} data-mon={m.san_pham_id} className="kho-the kho-pc-hang">
      <span className="kho-pc-ten">{m.ten}</span>
      <span className="kho-nho">có {so(m.dang_co)}/{so(m.dinh_muc)}</span>
      <button type="button" className="btn btn-outline kho-pc-nut" onClick={() => datSo(m, '1')}>Vẫn làm thêm</button>
      {nutHop(m, 'Cách pha')}
    </div>
  );
  const hangChua = ({ m, lyDo }) => (
    <div key={m.san_pham_id} data-mon={m.san_pham_id} className="kho-the kho-pc-hang">
      <span className="kho-pc-ten">{m.ten}</span>
      <span className="kho-thieu">{lyDo === 'cong_thuc' ? 'Chưa có công thức' : 'Chưa đặt mức cần giữ'}</span>
      {quanLy && <button type="button" className="btn btn-outline kho-pc-nut" onClick={() => moTab(lyDo === 'cong_thuc' ? 'sp' : 'dm')}>{lyDo === 'cong_thuc' ? 'Thêm công thức →' : 'Đặt mức →'}</button>}
    </div>
  );

  const monHop = moId != null ? mon.find((m) => m.san_pham_id === moId) : null;
  const hop = monHop
    ? <HopCachPha mon={cachPha.theoId(monHop.san_pham_id) || { ten: monHop.ten, buoc: [] }} bang={bangNhan(monHop, soDang(chon, monHop), kho)} dong={() => setMoId(null)} />
    : moCachPha && <HopCachPha mon={moCachPha} dong={() => setMoCachPha(null)} />;
  const dsSo = locSo(cachPha.ds, tim);

  return (
    <div className="kho-pha-che">
      {hopChon}
      <div className="kho-hang">
        <button className={`btn ${!soMo && ngay === 'hom_nay' ? 'btn-primary' : 'btn-outline'}`} onClick={() => { setSoMo(false); setNgay('hom_nay'); }}>Cho hôm nay</button>
        <button className={`btn ${!soMo && ngay === 'ngay_mai' ? 'btn-primary' : 'btn-outline'}`} onClick={() => { setSoMo(false); setNgay('ngay_mai'); }}>Cho ngày mai</button>
        <button className={`btn ${soMo ? 'btn-primary' : 'btn-outline'}`} onClick={() => setSoMo(true)}>Sổ cách pha</button>
        {dl && !soMo && <span className="kho-nho">{THU[dl.thu]} · {dl.ngay.split('-').reverse().join('/')}</span>}
      </div>
      {loi && <div className="kho-loi">{loi}</div>}
      {soMo ? (
        <div>
          <input className="input" aria-label="Tìm món" placeholder="Tìm món theo tên…" value={tim} onChange={(e) => setTim(e.target.value)} />
          {!dsSo.length && <p className="text-gray">{cachPha.ds.length ? 'Không thấy món nào khớp.' : 'Chưa món nào có cách pha — thêm ở Kho › Món & công thức.'}</p>}
          <div className="kho-pc-luoi">
            {dsSo.map((m) => (
              <button type="button" key={m.id} data-so={m.id} className="kho-the kho-pc-the kho-pc-so" onClick={() => setMoCachPha(m)}>
                <span className="kho-pc-ten">{m.ten}</span><span className="kho-nho">{m.buoc.length} bước</span>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <>
          <div className="kho-nho" style={{ marginBottom: '0.5rem' }}>Món pha tại chỗ (vd Cà phê đen) không cần pha trước — chỉ cần Nhận hàng nguyên liệu. Cách pha xem ở "Sổ cách pha".</div>
          {nhomCo.length > 1 && (
            <div className="kho-tabs">
              <button className={`kho-tab ${nhom === 'tat_ca' ? 'on' : ''}`} onClick={() => setNhom('tat_ca')}>Tất cả</button>
              {nhomCo.map((n) => <button key={n.id} className={`kho-tab ${nhom === Number(n.id) ? 'on' : ''}`} onClick={() => setNhom(Number(n.id))}>{n.ten}</button>)}
            </div>
          )}
          {dl && !mon.length && <p className="text-gray">Chưa có món làm sẵn — đặt kiểu "Làm sẵn" ở Sản phẩm & công thức.</p>}
          {dl && (
            <>
              <section className="kho-pc-nhom" data-nhom="can_lam">
                <h3 className="kho-pc-tieu">Cần làm ({g.canLam.length})</h3>
                {g.canLam.length ? <div className="kho-pc-luoi">{g.canLam.map(the)}</div> : <p className="kho-nho">Chưa món nào cần làm.</p>}
              </section>
              {g.daDu.length > 0 && (
                <details className="kho-pc-nhom" data-nhom="da_du">
                  <summary className="kho-pc-tieu">Đã đủ ({g.daDu.length})</summary>
                  <div className="kho-pc-ds">{g.daDu.map(hangDu)}</div>
                </details>
              )}
              {g.chuaLam.length > 0 && (
                <details className="kho-pc-nhom" data-nhom="chua_lam" open>
                  <summary className="kho-pc-tieu">Chưa làm được ({g.chuaLam.length})</summary>
                  <div className="kho-pc-ds">{g.chuaLam.map(hangChua)}</div>
                </details>
              )}
            </>
          )}
          <div className="kho-chan">
            {thieu.length > 0 && <div className="kho-thieu">Thiếu: {thieu.map((t) => `${t.ten} (cần ${hien(t, t.can)}, có ${hien(t, t.ton)})`).join(' · ')}</div>}
            <button className="btn btn-primary kho-nut-lon" disabled={khoa} onClick={xuat}>
              {dangGui ? 'Đang gửi…' : `Xem phiếu & in (${gui.length} món · ${so(gui.reduce((t, x) => t + x.so_phan, 0))} phần)`}
            </button>
          </div>
        </>
      )}
      {hop}
    </div>
  );
}
