/**
 * KHO-2a — xem / duyệt / in một phiếu xuất. A tổng cần lấy (ô ☐) · B định lượng từng công thức ngay dưới tên món (cả mẻ + 1 phần) ·
 * C kết quả (✓ một chạm / sửa số + ghi chú; vàng khi lệch quá ngưỡng; "tự chốt" khi qua ngày). Mọi số do máy chủ trả — ở đây chỉ hiện.
 * In: POST /in đếm lần (lần ≥ 2 in "IN LẠI · LẦN n") rồi window.print(); máy in lỗi không đụng sổ. Phiếu chờ duyệt tự làm mới 15 s.
 * KHO-2b: DH / PN / PS hiện bảng dòng (BangDong) thay cho A/B/C; đơn vượt hạn mức chỉ chủ quán thấy nút Duyệt; chủ quán sửa số từng dòng.
 * KHO-GON-2: dòng gói (thành phần làm sẵn — san_pham_id) trong A/B; món đun nồi "× n nồi" + "1 nồi = … → ra n phần"; chỗ ký Người pha / Quản lý;
 * phiếu nhận: ảnh hoá đơn (đọc qua api.get → data:, ai xem được phiếu thì xem được ảnh), "＋ Ảnh hoá đơn" cho người nhận / chủ / quản lý (≤ 3).
 * KHO-IN-2: giấy in do ToInPhieu vẽ (đầu phiếu, bảng cột, ô ký có tên) — chỉ lúc in, qua portal vào body; màn xem phiếu không đổi.
 */
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check } from 'lucide-react';
import { api } from '../../utils/api';
import { useChuaLuu } from '../../components/ThanhLuu';   // rời màn khi đang gõ dở → được hỏi
import { baoXong, baoLoiTu } from '../../components/thongBaoKho.js';   // BAO-1a
import { so, soGon, tien, gio, TRANG_THAI, TEN_SU_CO, SU_CO_KHONG_SUA } from './chung';
import { themBanDau, chuDaDung, thanSua } from './suaPhieu';   // KHO-2c: hàm thuần, có bài thử
import { thuNhoAnh, guiAnhPhieu, ANH_HOA_DON, SO_ANH_HOA_DON, kb } from './anh';
import { docInPhieuKho, thuTuNutIn } from '../../utils/inPhieu';
import { duyetDuocPhieu } from './guiPhieu';   // QUYEN-THEM-2: phiếu gửi đích danh một người duyệt
import HoiPinDuyet from './HoiPinDuyet';   // QUYEN-THEM-2 F2A (chủ quán 26.12): Duyệt hỏi PIN — cùng hộp với thẻ Việc › Cần duyệt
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
const motNoi = (m) => `1 nồi = ${m.nguyen_lieu.map((n) => `${so(n.mot_phan_hien * m.me_ra)} ${n.don_vi || ''} ${n.ten}`).join(' + ')}${m.me_ghi ? ` ${m.me_ghi}` : ''} → ra ${so(m.me_ra)} phần`;

// ── KHO-IN-2: tờ in (chủ quán 23.12: 1B mỗi liên một tờ A5 · 2A giá CHỈ phiếu nhận · 3A bố cục như demo) ──
// Lúc in, mọi con khác của body ẩn hẳn (không chỉ visibility) → phần màn không còn đẩy ra trang trắng thừa.
const AN_KHAC = '@media print { body > :not(.kho-to-in) { display: none !important; } }';
const TEN_PX = 'Phiếu xuất pha chế';
const NHAN_LIEN = ['LIÊN 1 · GIAO', 'LIÊN 2 · LƯU'];
// Ô ký: [vai, trường tên in sẵn của phiếu] — trường rỗng = người chưa biết, để trống cho ký tay.
// Phiếu tự duyệt: nguoi_duyet = người lập. Chủ / quản lý tự duyệt (máy chủ báo duyet_quan_ly) → in tên như mẫu; NHÂN VIÊN tự duyệt (phiếu nhận, kiểm kê,
// phát sinh lúc bán, quyền xuất không duyệt) → ô Quản lý trống ký tay, không in tên nhân viên như thể quản lý đã ký (tenKy)
const KY = {
  PN: [['Người giao'], ['Người nhận', 'nguoi_tao'], ['Quản lý / chủ quán', 'nguoi_duyet']],
  PX: [['Người lấy hàng'], ['Người pha'], ['Quản lý', 'nguoi_duyet']],
  chung: [['Người lập', 'nguoi_tao'], ['Người nhận / dùng'], ['Quản lý / chủ quán', 'nguoi_duyet']],
};
const ngay = (luc) => (luc ? `${luc.slice(8, 10)}/${luc.slice(5, 7)}/${luc.slice(0, 4)}` : '');
/** Hạn in giấy: hạn lô = giờ nhận / làm + N ngày, giữ giờ, máy so tới giây → in cả GIỜ; hạn gõ theo ngày (lưu 23:59:59) chỉ in ngày. */
const hanIn = (luc) => (luc ? `${/T(?!23:59:59)\d\d:\d\d/.test(luc) ? luc.slice(11, 16) + ' ' : ''}${ngay(luc)}` : '');
const O_TICK = <td className="c"><span className="kho-o">☐</span></td>;

/** Bảng dòng DH / PN / PS / KK. Cột Lô / Hạn chỉ khi có dữ liệu. Giá: CHỈ PN và chỉ khi máy chủ gửi tổng (người xem được giá — nhân viên bị gỡ). */
function BangIn({ dl }) {
  const p = dl.phieu;
  const coLo = dl.dong.some((d) => d.so_lo != null), coHan = dl.dong.some((d) => d.han_dung);
  const coGia = p.loai === 'PN' && p.tong_thanh_tien !== undefined;
  return (
    <table>
      <thead><tr>{p.loai === 'DH' && <th className="c" />}<th className="c">#</th><th className="t">Nguyên liệu</th>{coLo && <th>Lô</th>}{coHan && <th>Hạn dùng</th>}<th className="s">Số lượng</th>
        {coGia && <><th className="s">Đơn giá</th><th className="s">Thành tiền</th></>}</tr></thead>
      <tbody>
        {dl.dong.map((d, i) => (
          <tr key={d.id}>{p.loai === 'DH' && O_TICK}<td className="c">{i + 1}</td><td>{d.ten}{d.ngoai_don && ' · ngoài đơn'}</td>
            {coLo && <td className="n">{d.so_lo != null && `Lô ${d.so_lo}`}</td>}{coHan && <td className="n">{hanIn(d.han_dung)}</td>}
            <td className="s">{d.loai === 'kiem_ke' && (d.tang ? '+' : '−')}{luong(d)}</td>
            {coGia && <><td className="s">{d.don_gia == null ? '—' : `${tien(d.don_gia)}/${d.don_vi_gia}`}</td><td className="s">{tien(d.thanh_tien)}</td></>}</tr>
        ))}
        {coGia && <tr><td className="s" colSpan={4 + coLo + coHan}><b>Tổng</b></td><td className="s"><b>{tien(p.tong_thanh_tien)}</b></td></tr>}
      </tbody>
    </table>
  );
}

/** PX: A tổng cần lấy (ô ☐) · B định lượng từng món (bảng con) · C kết quả ghi tay. */
function PhanPX({ dl }) {
  const loCua = (n) => (n.lo || []).map((l) => l.so_lo).filter((x) => x != null).sort((a, b) => a - b);   // lô đã trừ (sau duyệt)
  const coLo = dl.tong.some((n) => loCua(n).length);
  return (
    <>
      <h4 className="kho-to-muc">A · Tổng cần lấy</h4>
      <table><thead><tr><th className="c" /><th className="c">#</th><th className="t">Nguyên liệu</th>{coLo && <th>Lô</th>}<th className="s">Cần lấy</th></tr></thead>
        <tbody>{dl.tong.map((n, i) => <tr key={khoaDong(n)}>{O_TICK}<td className="c">{i + 1}</td><td>{n.ten}</td>
          {coLo && <td className="n">{loCua(n).length ? `Lô ${loCua(n).join(', ')}` : ''}</td>}<td className="s">{luong(n)}</td></tr>)}</tbody></table>
      <h4 className="kho-to-muc">B · Định lượng từng công thức</h4>
      {dl.theo_mon.map((m) => (
        <div key={m.san_pham_id} className="kho-to-mon">
          <b>{m.ten} — {m.so_noi ? `${m.so_noi} nồi · ` : ''}{so(m.so_phan)} phần</b>{m.han_dung && ` · hạn ${hanIn(m.han_dung)}`}
          {m.me_ra && <div>{motNoi(m)}</div>}
          <table><thead><tr><th className="t">Nguyên liệu</th><th className="s">1 phần</th><th className="s">Cả mẻ</th></tr></thead>
            <tbody>{m.nguyen_lieu.map((n) => <tr key={khoaDong(n)}><td>{n.ten}</td><td className="s">{so(n.mot_phan_hien)} {n.don_vi}</td><td className="s">{luong(n)}</td></tr>)}</tbody></table>
        </div>
      ))}
      <h4 className="kho-to-muc">C · Kết quả</h4>
      <table><thead><tr><th className="t">Món</th><th className="s">Chuẩn</th><th>Thực ra</th></tr></thead>
        <tbody>{dl.theo_mon.map((m) => <tr key={m.san_pham_id}><td>{m.ten}</td><td className="s">{so(m.so_phan)} phần</td><td>________</td></tr>)}</tbody></table>
    </>
  );
}

/** Tờ in: `ban` liên (Cài đặt in phiếu), khổ a5 | a4 — mỗi liên một tờ ở mọi khổ (chủ quán chốt 23.12: thiết kế cho A5, không ghép liên). Tên quán từ Cài đặt thông tin quán. */
export function ToInPhieu({ dl, caiDat, kho, ban }) {
  const p = dl.phieu;
  const ten = (p.loai === 'PX' ? TEN_PX : TEN_LOAI[p.loai] || '').toLocaleUpperCase('vi');
  const tenKy = (truong) => (truong === 'nguoi_duyet' && p.nguoi_duyet === p.nguoi_tao && !p.duyet_quan_ly ? '' : (truong && p[truong]) || '');
  const ttin = [['Người lập', `${p.nguoi_tao} · ${gio(p.tao_luc)}`], p.nguoi_duyet && ['Duyệt', `${p.nguoi_duyet} · ${gio(p.duyet_luc)}`],
    p.su_co && ['Loại', TEN_SU_CO[p.su_co]], p.ly_do && ['Lý do', p.ly_do], p.ghi_chu && ['Ghi chú', p.ghi_chu]].filter(Boolean);
  return (
    <div className={`kho-to-in ${kho}`}>
      {Array.from({ length: ban }, (_, i) => (
        <div key={i} className="kho-lien">
          <div className="kho-to-dau">
            <div>{caiDat.store_name && <b>{caiDat.store_name}</b>}{caiDat.store_address && <small>{caiDat.store_address}</small>}</div>
            <div className="kho-to-ten"><b>{ten}</b><small>Số: {p.so_phieu} · {p.tao_luc && `${p.tao_luc.slice(11, 16)} ${ngay(p.tao_luc)}`}</small>
              {ban > 1 && <span className="kho-to-nhan">{NHAN_LIEN[i] || `LIÊN ${i + 1}`}</span>}</div>
          </div>
          {p.so_lan_in >= 2 && <div className="kho-in-lai">IN LẠI · LẦN {p.so_lan_in}</div>}
          <div className="kho-to-ttin">{ttin.map(([a, b]) => <div key={a}><b>{a}:</b> {b}</div>)}</div>
          {p.loai === 'PX' ? <PhanPX dl={dl} /> : <BangIn dl={dl} />}
          <div className="kho-to-ky">
            {(KY[p.loai] || KY.chung).map(([vai, truong]) => (
              <div key={vai}><i>(ký, ghi rõ họ tên)</i><div className="kho-to-cho" /><b>{vai}</b><span>{tenKy(truong)}</span></div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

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
function BangDong({ dl }) {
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
      {dl.con_lai && (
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

/** `mau` (IN-THU-1): phiếu mẫu có sẵn (utils/inPhieu.js PHIEU_MAU) — không tải, không gọi POST /in (không đếm lần in), chỉ có nút In thử. */
/** Ô lượng lúc vừa bấm Sửa — cũng là mốc để biết đã đổi gì chưa. */
const suaBanDau = (dl) => (dl.phieu.loai === 'PX' ? Object.fromEntries(dl.theo_mon.map((m) => [m.san_pham_id, String(m.so_phan)])) : Object.fromEntries(dl.dong.map((d) => [d.id, soGon(d.luong_hien)])));

export default function XemPhieu({ id, vaiTro, duyetDuoc = true, tenDangNhap, moPhieu, mau }) {
  const [dl, setDl] = useState(null);
  const [loi, setLoi] = useState('');
  const [dangGhi, setDangGhi] = useState(false);
  const [kho, setKho] = useState(null);   // khổ đang in: a5 | a4
  const [caiDat, setCaiDat] = useState({});   // khổ + số bản mặc định (in_phieu_*); không tải được → mặc định A5, 1 bản
  const [nhap, setNhap] = useState({});   // san_pham_id → { so_thuc, ghi_chu } đang sửa
  const [sua, setSua] = useState(null);   // chủ quán sửa: san_pham_id → số phần
  const [them, setThem] = useState(null);   // KHO-2c: sửa phiếu nhận — { ghi_chu, [dòng id]: { gia, han } }
  const [hoiPin, setHoiPin] = useState(false);   // QUYEN-THEM-2 F2A: đang hỏi PIN duyệt phiếu

  const tai = () => (mau ? Promise.resolve(setDl(mau)) : api.get(`/kho/phieu/${id}`).then(setDl).catch((e) => setLoi(e.message)));
  useEffect(() => { setDl(null); setSua(null); setNhap({}); setHoiPin(false); tai(); }, [id]);   // KHO-2c: đổi phiếu (vd "Thay cho phiếu cũ") → đóng ô sửa, ô kết quả đang gõ + ô PIN của phiếu trước
  useEffect(() => { api.get('/settings').then((r) => setCaiDat(r.data || {})).catch(() => {}); }, []);
  useEffect(() => {
    if (dl?.phieu.trang_thai !== 'cho_duyet') return undefined;
    const t = setInterval(tai, LAM_MOI_MS);
    return () => clearInterval(t);
  }, [dl?.phieu.trang_thai, id]);
  useEffect(() => {
    if (!kho) return undefined;
    const kieu = document.createElement('style');
    kieu.textContent = KHO_IN[kho] + AN_KHAC;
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
    if (r?.phieu) { setSua(null); moPhieu(r.phieu.id, true); }
  };
  const inRa = async (k) => { if (await ghi(() => api.post(`/kho/phieu/${id}/in`))) setKho(k); };
  const ketQua = (m, than) => ghi(async () => {
    const r = await api.post(`/kho/phieu/${id}/ket-qua`, { san_pham_id: m.san_pham_id, ...than });
    setNhap((n) => { const moi = { ...n }; delete moi[m.san_pham_id]; return moi; });
    return r;
  }, 'lưu kết quả', 'Đã lưu kết quả');

  const mac = docInPhieuKho(caiDat, dl?.phieu.loai);
  useChuaLuu('kho-phieu', !mau && !dangGhi && (Object.keys(nhap).length > 0
    || (!!sua && !!dl && (JSON.stringify(sua) !== JSON.stringify(suaBanDau(dl)) || (!!them && JSON.stringify(them) !== JSON.stringify(themBanDau(dl)))))));
  if (!dl) return <div>{loi ? <div className="kho-loi">{loi}</div> : 'Đang tải…'}</div>;
  const p = dl.phieu;
  const quanLy = vaiTro === 'owner' || vaiTro === 'manager';
  const chuQuan = vaiTro === 'owner';
  const nguoiXem = { username: tenDangNhap, role: vaiTro };
  const daDuyet = p.trang_thai === 'da_duyet';
  const laPX = p.loai === 'PX';

  const noiDung = (
    <>
        <h3 className="card-title">{p.so_phieu} · {TRANG_THAI[p.trang_thai]}</h3>
        <div className="kho-nho">
          Tạo: {p.nguoi_tao} · {gio(p.tao_luc)}{p.nguoi_duyet && ` — Duyệt: ${p.nguoi_duyet} · ${gio(p.duyet_luc)}`}
          {p.nguoi_huy && ` — ${p.thay_bang_id ? 'Sửa' : p.nguoi_duyet ? 'Huỷ' : 'Từ chối / huỷ'}: ${p.nguoi_huy} · ${gio(p.huy_luc)}`}
        </div>
        {p.ly_do && <div className="kho-nho">Lý do: {p.ly_do}</div>}
        {p.thay_cho_id && <div className="kho-nho kho-khong-in"><button className="kho-lien-ket" onClick={() => moPhieu(p.thay_cho_id)}>Thay cho phiếu cũ</button></div>}
        {p.thay_bang_id && <div className="kho-canh kho-khong-in">Phiếu đã được sửa — <button onClick={() => moPhieu(p.thay_bang_id)}>xem phiếu thay</button></div>}

        {!laPX && <BangDong dl={dl} />}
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
            {m.me_ra && <div className="kho-nho">{motNoi(m)}</div>}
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
              {k?.trang_thai === 'da_dien' && <span><Check className="ic" size="1em" /> {so(k.so_thuc ?? m.so_phan)}{k.ghi_chu && ` · ${k.ghi_chu}`}{k.nguoi && ` · ${k.nguoi} ${gio(k.luc)}`}{k.lech && ' · lệch quá ngưỡng'}</span>}
              {k?.trang_thai === 'tu_chot' && <span className="kho-nho">tự chốt (đúng chuẩn)</span>}
              {k?.trang_thai === 'cho_dien' && !n && (
                <span className="kho-hang" style={{ margin: 0 }}>
                  <button className="btn btn-sm btn-primary" disabled={dangGhi} onClick={() => ketQua(m, {})}><Check className="ic" size="1em" /> Đúng chuẩn</button>
                  <button className="btn btn-sm btn-outline" onClick={() => setNhap({ ...nhap, [m.san_pham_id]: { so_thuc: String(m.so_phan), ghi_chu: '' } })}>Khác</button>
                </span>
              )}
              {n && (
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
    </>
  );

  return (
    <div>
      <div>{noiDung}</div>
      {kho && createPortal(<ToInPhieu dl={dl} caiDat={caiDat} kho={kho} ban={mac.ban} />, document.body)}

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
              <span className="kho-nho">{chuDaDung(dl, d)}</span></div>
          ))}
          {them && <div className="kho-dong"><span style={{ flex: 1 }}>Ghi chú (số hoá đơn)</span>
            <input className="input" value={them.ghi_chu} onChange={(e) => setThem({ ...them, ghi_chu: e.target.value })} /></div>}
          {dl.theo_mon.map((m) => (
            <div key={m.san_pham_id} className="kho-dong"><span style={{ flex: 1 }}>{m.ten}</span>
              <input className="input" type="number" min="0" step="any" style={{ maxWidth: '6rem' }} value={sua[m.san_pham_id]}
                onChange={(e) => setSua({ ...sua, [m.san_pham_id]: e.target.value })} /> phần<span className="kho-nho">{chuDaDung(dl, m)}</span></div>
          ))}
          <div className="kho-hang"><button className="btn btn-primary" disabled={dangGhi} onClick={luuSua}>Lưu thành phiếu mới</button>
            <button className="btn btn-outline" onClick={() => setSua(null)}>Thôi</button></div>
        </div>
      )}
      <div className="kho-hang kho-khong-in" style={{ marginTop: '1rem' }}>
        {p.trang_thai === 'cho_duyet' && !quanLy && <span className="kho-thieu">Chờ {p.nguoi_duyet_chon || 'quản lý'} duyệt — màn tự làm mới</span>}
        {p.trang_thai === 'cho_duyet' && quanLy && !duyetDuoc && <span className="kho-thieu">Chờ chủ quán duyệt — màn tự làm mới</span>}   {/* VIEC-DUYET-1 A-CQ: Cài đặt việc "Chỉ chủ quán" */}
        {p.trang_thai === 'cho_duyet' && quanLy && duyetDuoc && !duyetDuocPhieu(p, nguoiXem) && (   // QUYEN-THEM-2: gửi người khác → không nút, máy chủ cũng chặn 403
          <span className="kho-thieu">Chờ {p.nguoi_duyet_chon} duyệt — màn tự làm mới</span>)}
        {p.trang_thai === 'cho_duyet' && quanLy && duyetDuoc && duyetDuocPhieu(p, nguoiXem) && p.nguoi_tao !== tenDangNhap && (!p.can_chu_quan || chuQuan) && (
          <>
            <button className="btn btn-primary" disabled={dangGhi} onClick={() => setHoiPin(true)}>Duyệt</button>
            <button className="btn btn-outline" disabled={dangGhi} onClick={tuChoi}>Từ chối</button>
            {hoiPin && <HoiPinDuyet phieu={p} laChu={chuQuan} xong={(r) => (r?.phieu ? setDl(r) : tai())} dong={() => setHoiPin(false)} />}
          </>
        )}
        {daDuyet && thuTuNutIn(mac.kho).map((k, i) => (
          <button key={k} className={`btn ${i === 0 ? 'btn-primary' : 'btn-outline'}`} disabled={dangGhi} onClick={() => (mau ? setKho(k) : inRa(k))}>{(mau ? NHAN_NUT_THU : NHAN_NUT_IN)[k]}{i === 0 && ` · mặc định${mac.ban > 1 ? ` · ${mac.ban} bản` : ''}`}</button>
        ))}
        {chuQuan && !mau && ['cho_duyet', 'da_duyet'].includes(p.trang_thai) && !SU_CO_KHONG_SUA.includes(p.su_co) && !sua && (   // KHO-3a: phiếu bán chỉ đổi theo đơn · LAM-LAI-1: phiếu làm lại
          <>
            {(laPX || daDuyet) && <button className="btn btn-outline" onClick={() => { setThem(p.loai === 'PN' ? themBanDau(dl) : null);
              setSua(suaBanDau(dl)); }}>Sửa</button>}
            {dl.phan_da_dung?.length ? <span className="kho-thieu">Đã dùng {dl.phan_da_dung.map((x) => `${x.luong_hien} ${x.don_vi} ${x.ten}`).join(', ')} — không huỷ được{p.loai === 'KK' ? '' : ', chỉ sửa số được'}</span>
              : <button className="btn btn-outline" disabled={dangGhi} onClick={huy}>Huỷ phiếu</button>}
          </>
        )}
      </div>
    </div>
  );
}
