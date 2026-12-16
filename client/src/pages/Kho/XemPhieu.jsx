/**
 * KHO-2a — xem / duyệt / in một phiếu xuất. A tổng cần lấy (ô ☐) · B định lượng từng công thức ngay dưới tên món (cả mẻ + 1 phần) ·
 * C kết quả (✓ một chạm / sửa số + ghi chú; vàng khi lệch quá ngưỡng; "tự chốt" khi qua ngày). Mọi số do máy chủ trả — ở đây chỉ hiện.
 * In: POST /in đếm lần (lần ≥ 2 in "IN LẠI · LẦN n") rồi window.print(); máy in lỗi không đụng sổ. Phiếu chờ duyệt tự làm mới 15 s.
 * KHO-2b: DH / PN / PS hiện bảng dòng (BangDong) thay cho A/B/C; đơn vượt hạn mức chỉ chủ quán thấy nút Duyệt; chủ quán sửa số từng dòng.
 * KHO-GON-2: dòng gói (thành phần làm sẵn — san_pham_id) trong A/B; món đun nồi "× n nồi" + "1 nồi = … → ra n phần"; chỗ ký Người pha / Quản lý;
 * phiếu nhận: ảnh hoá đơn (đọc qua api.get → data:, ai xem được phiếu thì xem được ảnh), "＋ Ảnh hoá đơn" cho người nhận / chủ / quản lý (≤ 3).
 */
import { useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import { api } from '../../utils/api';
import { baoXong, baoLoiTu } from '../../components/thongBaoKho.js';   // BAO-1a
import { so, soGon, tien, gio, TRANG_THAI, TEN_SU_CO, veLuu } from './chung';
import { thuNhoAnh, guiAnhPhieu, ANH_HOA_DON, SO_ANH_HOA_DON, kb } from './anh';
import { docInPhieuKho, thuTuNutIn } from '../../utils/inPhieu';
import ThanhLui from './ThanhLui';   // KHO-MON-1 D3
import ThuLai from '../../components/ThuLai';   // HAN-CHO-1
import { BamXemAnh, NutTaiAnh } from '../../components/XemAnh';   // ANH-XEM-1: xem to + tải về theo khuôn chung (bỏ lớp xem to riêng của Kho)
import './inPhieuKho.css';   // IN-THU-1: Cài đặt cũng vẽ phiếu này (In thử) — khuôn in nằm ở đây, không chỉ khi mở Kho

const LAM_MOI_MS = 15000;
// KHO-IN-1: khổ giấy theo tên khổ của KHO_PHIEU_KHO (utils/inPhieu.js); khổ mặc định của từng loại do Cài đặt in phiếu quyết định.
const KHO_IN = { a5: '@page { size: A5; margin: 8mm; }', a4: '@page { size: A4; margin: 12mm; }' };
const NHAN_NUT_IN = { a5: 'In A5', a4: 'In A4' };
const NHAN_NUT_THU = { a5: 'In thử A5', a4: 'In thử A4' };   // IN-THU-1
const luong = (n) => `${so(n.luong_hien)} ${n.don_vi || ''}`;
const TEN_LOAI = { DH: 'Đơn đặt hàng', PN: 'Phiếu nhận hàng', PS: 'Phiếu xử lý phát sinh', KK: 'Phiếu kiểm kê' };
const khoaDong = (n) => (n.nguyen_lieu_id != null ? `nl${n.nguyen_lieu_id}` : `sp${n.san_pham_id}`);

/** KHO-GON-2 B4: ảnh hoá đơn của phiếu nhận — đọc từng ảnh qua đường có kiểm quyền phiếu; chạm phóng to + Tải ảnh về (ANH-XEM-1); gắn thêm (thu nhỏ ở máy). */
function AnhHoaDon({ p, anh, duocGan, daDoi }) {
  const [src, setSrc] = useState({});
  const [hongAnh, setHongAnh] = useState({});   // HAN-CHO-1: ảnh tải hỏng / quá hạn → Thử lại (trước: nuốt lỗi, "Đang tải ảnh…" mãi)
  const [dang, setDang] = useState(false);
  const taiAnh = (id) => {
    setHongAnh((h) => ({ ...h, [id]: null }));
    api.get(`/kho/phieu/${p.id}/anh/${id}`).then((r) => setSrc((s) => ({ ...s, [id]: `data:${r.kieu};base64,${r.du_lieu}` })))
      .catch((e) => setHongAnh((h) => ({ ...h, [id]: e })));
  };
  useEffect(() => {
    for (const a of anh) if (!src[a.id]) taiAnh(a.id);
  }, [anh, p.id]);   // eslint-disable-line react-hooks/exhaustive-deps
  const them = async (e) => {
    const tep = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!tep || dang) return;
    setDang(true);
    try {
      const khoi = await thuNhoAnh(tep, ANH_HOA_DON);
      if (!khoi) throw new Error('Máy này không thu nhỏ được ảnh — thử ảnh khác');
      const r = await guiAnhPhieu(p.id, khoi);
      baoXong(`Đã gắn ảnh hoá đơn (${kb(r.anh.co)})`);
      daDoi();
    } catch (err) { baoLoiTu('gắn ảnh hoá đơn', err); } finally { setDang(false); }
  };
  if (!anh.length && !duocGan) return null;
  return (
    <div className="kho-khong-in">
      <h4 className="kho-muc">Ảnh hoá đơn ({anh.length}/{SO_ANH_HOA_DON})</h4>
      <div className="kho-anh-hd">
        {anh.map((a, i) => (src[a.id] ? <span key={a.id} className="kho-anh-hd-o"><BamXemAnh anh={src[a.id]} ten={`Ảnh hoá đơn ${p.so_phieu || ''} (${i + 1})`} tenTep={`hoa don ${p.so_phieu || p.id} ${i + 1}`}>
          <img src={src[a.id]} alt="Ảnh hoá đơn" /></BamXemAnh><NutTaiAnh anh={src[a.id]} tenTep={`hoa don ${p.so_phieu || p.id} ${i + 1}`} nho /></span>
          : hongAnh[a.id] ? <ThuLai key={a.id} loi={hongAnh[a.id]} onThuLai={() => taiAnh(a.id)} /> : <span key={a.id} className="kho-nho">Đang tải ảnh…</span>))}
        {duocGan && anh.length < SO_ANH_HOA_DON && (
          <label className="btn btn-outline">{dang ? 'Đang gửi…' : '＋ Ảnh hoá đơn'}
            <input type="file" accept="image/*" capture="environment" disabled={dang} onChange={them} style={{ display: 'none' }} /></label>
        )}
      </div>
    </div>
  );
}

/** KHO-2b: bảng dòng của DH / PN / PS — dòng lệch đơn / ngoài đơn tô vàng (cờ máy chủ); đơn đã duyệt kèm phần còn chờ nhận. */
function BangDong({ dl, kho }) {
  const p = dl.phieu;
  return (
    <>
      <div className="kho-nho">{TEN_LOAI[p.loai]}{p.su_co && ` · ${TEN_SU_CO[p.su_co]}`}{p.ghi_chu && ` · ${p.ghi_chu}`}
        {p.tong_uoc_tinh != null && <span className="kho-khong-in"> · ước tính {tien(p.tong_uoc_tinh)}</span>}</div>
      {p.can_chu_quan && <div className="kho-canh kho-khong-in">Vượt hạn mức đặt hàng — chỉ chủ quán duyệt</div>}
      {dl.dong.map((d) => (
        <div key={d.id} className={`kho-dong ${d.lech || d.ngoai_don ? 'kho-vang' : ''}`}>
          {p.loai === 'DH' && <span className="kho-o">☐</span>}
          <span style={{ flex: 1 }}>{d.ten}{d.so_lo && <span className="kho-nho"> · Lô số {d.so_lo}</span>}{d.ngoai_don && ' · ngoài đơn'}{d.han_dung && <span className="kho-nho"> · hạn {gio(d.han_dung)}</span>}</span>
          <b>{d.loai === 'kiem_ke' && (d.tang ? '+' : '−')}{luong(d)}</b>
          {d.don_gia != null && <span className="kho-nho kho-khong-in"> · {tien(d.don_gia)}</span>}
        </div>
      ))}
      {dl.con_lai && !kho && (
        <div className="kho-khong-in">
          <h4 className="kho-muc">Còn chờ nhận</h4>
          {dl.con_lai.every((d) => d.con_lai <= 1e-9) && <div className="kho-ok">Đã nhận đủ — đơn đóng</div>}
          {dl.con_lai.filter((d) => d.con_lai > 1e-9).map((d) => (
            <div key={d.nguyen_lieu_id} className="kho-dong"><span style={{ flex: 1 }}>{d.ten}</span><b>{so(d.con_lai_hien)} / {so(d.dat_hien)} {d.don_vi}</b></div>
          ))}
        </div>
      )}
    </>
  );
}

/** KHO-2c: sửa phiếu nhận — giá (đ / đơn vị hiện) và hạn (ngày) từng dòng, ghi chú phiếu; ô không đổi thì gửi nguyên số cũ. Giá đổi → gửi { gia, don_vi_gia },
 *  máy chủ đổi về đ / đơn vị lưu (quyCach.js — cùng đường màn Nhận hàng, KHO-THE-1 A4). */
const giaHien = (d) => (d.don_gia == null ? '' : String(Number((d.don_gia * (d.luong / d.luong_hien || 1)).toFixed(3))));   // chỉ để hiện
const ngayHan = (d) => String(d.han_dung || '').slice(0, 10);
const themBanDau = (dl) => ({ ghi_chu: dl.phieu.ghi_chu || '', ...Object.fromEntries(dl.dong.map((d) => [d.id, { gia: giaHien(d), han: ngayHan(d) }])) });
/** "đã dùng X" của dòng / món (máy chủ: phan_da_dung — cùng hàm với phép chặn huỷ). */
const daDungCua = (dl, d) => (dl.phan_da_dung || []).find((x) => (d.nguyen_lieu_id != null ? x.nguyen_lieu_id === d.nguyen_lieu_id : x.san_pham_id === d.san_pham_id));
const chuDaDung = (x) => x && <span className="kho-nho"> · đã dùng {x.luong_hien} {x.don_vi}</span>;

/** Thân sửa theo loại: số mới từng dòng (đơn vị hiện) → đúng dạng thân của đường tạo phiếu loại đó. */
function thanSua(dl, sua, them) {
  const p = dl.phieu;
  const dong = dl.dong.filter((d) => Number(sua[d.id]) > 0).map((d) => ({ ...d, moi: veLuu(sua[d.id], d.luong / d.luong_hien || 1) }));
  if (p.loai === 'DH') return { nguyen_lieu: dong.map((d) => ({ nguyen_lieu_id: d.nguyen_lieu_id, luong: d.moi })) };
  if (p.loai === 'PN') {
    return { ghi_chu: them.ghi_chu, dong: dong.map((d) => ({ nguyen_lieu_id: d.nguyen_lieu_id, luong: d.moi,
      ...(them[d.id].gia === giaHien(d) ? { don_gia: d.don_gia ?? null } : { gia: them[d.id].gia, don_vi_gia: d.don_vi }),
      han_dung: them[d.id].han === ngayHan(d) ? d.han_dung : them[d.id].han || null })) };
  }
  return { su_co: p.su_co, ghi_chu: p.ghi_chu, muc: dong.map((d) => (p.su_co === 'het_han' && d.lo_id ? { lo_id: d.lo_id, luong: d.moi }
    : d.nguyen_lieu_id ? { nguyen_lieu_id: d.nguyen_lieu_id, luong: d.moi, cho_mon_id: d.cho_mon_id } : { san_pham_id: d.san_pham_id, luong: d.moi })) };
}

/** `mau` (IN-THU-1): phiếu mẫu có sẵn (utils/inPhieu.js PHIEU_MAU) — không tải, không gọi POST /in (không đếm lần in), chỉ có nút In thử. */
export default function XemPhieu({ id, vaiTro, duyetDuoc = true, tenDangNhap, moPhieu, dong, mau }) {
  const [dl, setDl] = useState(null);
  const [loi, setLoi] = useState('');
  const [dangGhi, setDangGhi] = useState(false);
  const [kho, setKho] = useState(null);   // khổ đang in: a5 | a4
  const [caiDat, setCaiDat] = useState({});   // khổ + số bản mặc định (in_phieu_*); không tải được → mặc định A5, 1 bản
  const [nhap, setNhap] = useState({});   // san_pham_id → { so_thuc, ghi_chu } đang sửa
  const [sua, setSua] = useState(null);   // chủ quán sửa: san_pham_id → số phần
  const [them, setThem] = useState(null);   // KHO-2c: sửa phiếu nhận — { ghi_chu, [dòng id]: { gia, han } }

  const tai = () => (mau ? Promise.resolve(setDl(mau)) : api.get(`/kho/phieu/${id}`).then(setDl).catch((e) => setLoi(e.message)));
  useEffect(() => { setDl(null); tai(); }, [id]);
  useEffect(() => { api.get('/settings').then((r) => setCaiDat(r.data || {})).catch(() => {}); }, []);
  useEffect(() => {
    if (dl?.phieu.trang_thai !== 'cho_duyet') return undefined;
    const t = setInterval(tai, LAM_MOI_MS);
    return () => clearInterval(t);
  }, [dl?.phieu.trang_thai, id]);
  useEffect(() => {
    if (!kho) return undefined;
    const kieu = document.createElement('style');
    kieu.textContent = KHO_IN[kho];
    document.head.appendChild(kieu);
    const xong = () => setKho(null);
    window.addEventListener('afterprint', xong);
    window.print();
    return () => { window.removeEventListener('afterprint', xong); kieu.remove(); };
  }, [kho]);

  const ghi = async (lam, viec = 'in phiếu', tin) => {   // nút In gọi ghi() không kèm tên việc (bài thử KHOIN1 khoá đúng dạng gọi đó)
    setDangGhi(true);
    try { const r = await lam(); if (r?.phieu) setDl(r); if (tin) baoXong(tin); return r; } catch (e) { baoLoiTu(viec, e); return null; } finally { setDangGhi(false); }
  };
  const hoiLyDo = (cau) => { const l = window.prompt(cau); return l && l.trim() ? l.trim() : null; };
  const tuChoi = () => { const l = hoiLyDo('Lý do từ chối?'); if (l) ghi(() => api.post(`/kho/phieu/${id}/tu-choi`, { ly_do: l }), 'từ chối phiếu', 'Đã từ chối phiếu'); };
  const huy = () => { const l = hoiLyDo('Lý do huỷ phiếu?'); if (l) ghi(() => api.post(`/kho/phieu/${id}/huy`, { ly_do: l }), 'huỷ phiếu', 'Đã huỷ phiếu'); };
  const luuSua = async () => {
    const l = hoiLyDo('Lý do sửa phiếu?');
    if (!l) return;
    const than = dl.phieu.loai === 'PX' ? { mon: Object.entries(sua).map(([sp, sl]) => ({ san_pham_id: Number(sp), so_phan: Number(sl) })) } : thanSua(dl, sua, them);
    const r = await ghi(() => api.post(`/kho/phieu/${id}/sua`, { ly_do: l, ...than }), 'sửa phiếu', 'Đã sửa phiếu — phiếu mới thay phiếu cũ');
    if (r?.phieu) { setSua(null); moPhieu(r.phieu.id); }
  };
  const inRa = async (k) => { if (await ghi(() => api.post(`/kho/phieu/${id}/in`))) setKho(k); };
  const ketQua = (m, than) => ghi(async () => {
    const r = await api.post(`/kho/phieu/${id}/ket-qua`, { san_pham_id: m.san_pham_id, ...than });
    setNhap((n) => { const moi = { ...n }; delete moi[m.san_pham_id]; return moi; });
    return r;
  }, 'lưu kết quả', 'Đã lưu kết quả');

  const mac = docInPhieuKho(caiDat, dl?.phieu.loai);
  const lui = mau ? null : <ThanhLui ten="Phiếu" onLui={dong} />;   // KHO-MON-1 D3: nút lui ở TRÊN
  if (!dl) return <div>{lui}{loi ? <div className="kho-loi">{loi}</div> : 'Đang tải…'}</div>;
  const p = dl.phieu;
  const quanLy = vaiTro === 'owner' || vaiTro === 'manager';
  const chuQuan = vaiTro === 'owner';
  const daDuyet = p.trang_thai === 'da_duyet';
  const laPX = p.loai === 'PX';

  const noiDung = (
    <>
        <h3 className="card-title">{p.so_phieu} · {TRANG_THAI[p.trang_thai]}</h3>
        {p.so_lan_in >= 2 && kho && <div className="kho-in-lai">IN LẠI · LẦN {p.so_lan_in}</div>}
        <div className="kho-nho">
          Tạo: {p.nguoi_tao} · {gio(p.tao_luc)}{p.nguoi_duyet && ` — Duyệt: ${p.nguoi_duyet} · ${gio(p.duyet_luc)}`}
          {p.nguoi_huy && ` — ${p.thay_bang_id ? 'Sửa' : p.nguoi_duyet ? 'Huỷ' : 'Từ chối / huỷ'}: ${p.nguoi_huy} · ${gio(p.huy_luc)}`}
        </div>
        {p.ly_do && <div className="kho-nho">Lý do: {p.ly_do}</div>}
        {p.thay_cho_id && <div className="kho-nho kho-khong-in"><button className="kho-lien-ket" onClick={() => moPhieu(p.thay_cho_id)}>Thay cho phiếu cũ</button></div>}
        {p.thay_bang_id && <div className="kho-canh kho-khong-in">Phiếu đã được sửa — <button onClick={() => moPhieu(p.thay_bang_id)}>xem phiếu thay</button></div>}

        {!laPX && <BangDong dl={dl} kho={kho} />}
        {laPX && <h4 className="kho-muc">A · Tổng cần lấy</h4>}
        {dl.tong.map((n) => (
          <div key={khoaDong(n)} className={`kho-dong ${n.am ? 'kho-am' : ''}`}>
            <span className="kho-o">☐</span><span style={{ flex: 1 }}>{n.ten}</span><b>{luong(n)}</b>
            {n.am && <span className="kho-khong-in"> · tồn âm</span>}
            {n.don_gia != null && <span className="kho-nho kho-khong-in"> · {tien(n.don_gia)}</span>}
          </div>
        ))}

        {laPX && <h4 className="kho-muc">B · Định lượng từng công thức</h4>}
        {dl.theo_mon.map((m) => (
          <div key={m.san_pham_id} className="kho-mon">
            <b>{m.ten} — {m.so_noi ? `${m.so_noi} nồi · ` : ''}{so(m.so_phan)} phần</b>{m.han_dung && <span className="kho-nho"> · hạn {gio(m.han_dung)}</span>}
            {m.me_ra && <div className="kho-nho">1 nồi = {m.nguyen_lieu.map((n) => `${so(n.mot_phan_hien * m.me_ra)} ${n.don_vi || ''} ${n.ten}`).join(' + ')}
              {m.me_ghi ? ` ${m.me_ghi}` : ''} → ra {so(m.me_ra)} phần</div>}
            {m.gia_von != null && <span className="kho-nho kho-khong-in"> · giá vốn {tien(m.gia_von)}/phần</span>}
            {m.nguyen_lieu.map((n) => (
              <div key={khoaDong(n)} className="kho-dong"><span style={{ flex: 1 }}>{n.ten}</span><b>{luong(n)}</b>
                <span className="kho-nho"> · 1 phần {so(n.mot_phan_hien)} {n.don_vi}</span></div>
            ))}
          </div>
        ))}

        {daDuyet && laPX && <h4 className="kho-muc">C · Kết quả</h4>}
        {daDuyet && laPX && dl.theo_mon.map((m) => {
          const k = m.ket_qua;
          const n = nhap[m.san_pham_id];
          return (
            <div key={m.san_pham_id} className={`kho-dong ${k?.lech ? 'kho-lech' : ''}`}>
              <span style={{ flex: 1 }}>{m.ten} (chuẩn {so(m.so_phan)})</span>
              {kho && <span>Thực ra: ________</span>}
              {!kho && k?.trang_thai === 'da_dien' && <span><Check className="ic" size="1em" /> {so(k.so_thuc ?? m.so_phan)}{k.ghi_chu && ` · ${k.ghi_chu}`}{k.nguoi && ` · ${k.nguoi} ${gio(k.luc)}`}{k.lech && ' · lệch quá ngưỡng'}</span>}
              {!kho && k?.trang_thai === 'tu_chot' && <span className="kho-nho">tự chốt (đúng chuẩn)</span>}
              {!kho && k?.trang_thai === 'cho_dien' && !n && (
                <span className="kho-hang" style={{ margin: 0 }}>
                  <button className="btn btn-sm btn-primary" disabled={dangGhi} onClick={() => ketQua(m, {})}><Check className="ic" size="1em" /> Đúng chuẩn</button>
                  <button className="btn btn-sm btn-outline" onClick={() => setNhap({ ...nhap, [m.san_pham_id]: { so_thuc: String(m.so_phan), ghi_chu: '' } })}>Khác</button>
                </span>
              )}
              {!kho && n && (
                <span className="kho-hang" style={{ margin: 0 }}>
                  <input className="input" type="number" min="0" step="any" inputMode="decimal" style={{ maxWidth: '5rem' }} value={n.so_thuc}
                    onChange={(e) => setNhap({ ...nhap, [m.san_pham_id]: { ...n, so_thuc: e.target.value } })} />
                  <input className="input" placeholder="Ghi chú" value={n.ghi_chu} onChange={(e) => setNhap({ ...nhap, [m.san_pham_id]: { ...n, ghi_chu: e.target.value } })} />
                  <button className="btn btn-sm btn-primary" disabled={dangGhi || !(Number(n.so_thuc) >= 0) || n.so_thuc === ''} onClick={() => ketQua(m, n)}>Lưu</button>
                </span>
              )}
            </div>
          );
        })}
        {kho && <div className="kho-nho" style={{ marginTop: '0.6rem' }}>{laPX ? 'Người lấy hàng: ________ · Người pha: ________ · Quản lý: ________' : 'Người lập: ________ · Người nhận / duyệt: ________'}</div>}
    </>
  );

  return (
    <div>
      <div className="kho-khong-in">{lui}</div>
      <div className={`kho-in ${kho ? `kho-in-${kho}` : ''}`}>
        {Array.from({ length: kho ? mac.ban : 1 }, (_, i) => <div key={i} className="kho-ban">{noiDung}</div>)}
      </div>

      {p.loai === 'PN' && (
        <AnhHoaDon p={p} anh={dl.anh || []} daDoi={tai} duocGan={p.trang_thai !== 'huy' && (quanLy || p.nguoi_tao === tenDangNhap)} />
      )}
      {loi && <div className="kho-loi">{loi}</div>}
      {sua && (
        <div className="card kho-khong-in" style={{ padding: '0.75rem', marginTop: '0.75rem' }}>
          {!laPX && dl.dong.map((d) => (
            <div key={d.id} className="kho-dong"><span style={{ flex: 1 }}>{d.ten}</span>
              <input className="input kho-hep" type="number" min="0" step="any" value={sua[d.id]} onChange={(e) => setSua({ ...sua, [d.id]: e.target.value })} /> {d.don_vi}
              {them && <>
                <input className="input kho-hep" type="number" min="0" step="any" placeholder="giá" value={them[d.id].gia}
                  onChange={(e) => setThem({ ...them, [d.id]: { ...them[d.id], gia: e.target.value } })} /> đ/{d.don_vi}
                <input className="input" type="date" value={them[d.id].han} onChange={(e) => setThem({ ...them, [d.id]: { ...them[d.id], han: e.target.value } })} />
              </>}
              {chuDaDung(daDungCua(dl, d))}</div>
          ))}
          {them && <div className="kho-dong"><span style={{ flex: 1 }}>Ghi chú (số hoá đơn)</span>
            <input className="input" value={them.ghi_chu} onChange={(e) => setThem({ ...them, ghi_chu: e.target.value })} /></div>}
          {dl.theo_mon.map((m) => (
            <div key={m.san_pham_id} className="kho-dong"><span style={{ flex: 1 }}>{m.ten}</span>
              <input className="input" type="number" min="0" step="any" style={{ maxWidth: '6rem' }} value={sua[m.san_pham_id]}
                onChange={(e) => setSua({ ...sua, [m.san_pham_id]: e.target.value })} /> phần{chuDaDung(daDungCua(dl, m))}</div>
          ))}
          <div className="kho-hang"><button className="btn btn-primary" disabled={dangGhi} onClick={luuSua}>Lưu thành phiếu mới</button>
            <button className="btn btn-outline" onClick={() => setSua(null)}>Thôi</button></div>
        </div>
      )}
      <div className="kho-hang kho-khong-in" style={{ marginTop: '1rem' }}>
        {p.trang_thai === 'cho_duyet' && !quanLy && <span className="kho-thieu">Chờ quản lý duyệt — màn tự làm mới</span>}
        {p.trang_thai === 'cho_duyet' && quanLy && !duyetDuoc && <span className="kho-thieu">Chờ chủ quán duyệt — màn tự làm mới</span>}   {/* VIEC-DUYET-1 A-CQ: Cài đặt việc "Chỉ chủ quán" */}
        {p.trang_thai === 'cho_duyet' && quanLy && duyetDuoc && p.nguoi_tao !== tenDangNhap && (!p.can_chu_quan || chuQuan) && (
          <>
            <button className="btn btn-primary" disabled={dangGhi} onClick={() => ghi(() => api.post(`/kho/phieu/${id}/duyet`), 'duyệt phiếu', 'Đã duyệt phiếu')}>Duyệt</button>
            <button className="btn btn-outline" disabled={dangGhi} onClick={tuChoi}>Từ chối</button>
          </>
        )}
        {daDuyet && thuTuNutIn(mac.kho).map((k, i) => (
          <button key={k} className={`btn ${i === 0 ? 'btn-primary' : 'btn-outline'}`} disabled={dangGhi} onClick={() => (mau ? setKho(k) : inRa(k))}>{(mau ? NHAN_NUT_THU : NHAN_NUT_IN)[k]}{i === 0 && ` · mặc định${mac.ban > 1 ? ` · ${mac.ban} bản` : ''}`}</button>
        ))}
        {chuQuan && !mau && ['cho_duyet', 'da_duyet'].includes(p.trang_thai) && p.su_co !== 'ban_hang' && !sua && (   // KHO-3a: phiếu bán chỉ đổi theo đơn
          <>
            {(laPX || daDuyet) && <button className="btn btn-outline" onClick={() => { setThem(p.loai === 'PN' ? themBanDau(dl) : null);
              setSua(laPX ? Object.fromEntries(dl.theo_mon.map((m) => [m.san_pham_id, String(m.so_phan)])) : Object.fromEntries(dl.dong.map((d) => [d.id, soGon(d.luong_hien)]))); }}>Sửa</button>}
            {dl.phan_da_dung?.length ? <span className="kho-thieu">Đã dùng {dl.phan_da_dung.map((x) => `${x.luong_hien} ${x.don_vi} ${x.ten}`).join(', ')} — không huỷ được{p.loai === 'KK' ? '' : ', chỉ sửa số được'}</span>
              : <button className="btn btn-outline" disabled={dangGhi} onClick={huy}>Huỷ phiếu</button>}
          </>
        )}
      </div>
    </div>
  );
}
