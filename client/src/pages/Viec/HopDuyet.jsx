/**
 * VIEC-DUYET-1 A2 — hộp Cần duyệt (chủ quán / quản lý): MỘT chỗ gom mọi yêu cầu xin quyết. Hôm nay: xin in / in lại gift card (pos_yeu_cau) và phiếu kho chờ duyệt
 * (đọc qua máy chủ; nút "Duyệt" đi ĐÚNG đường duyệt phiếu kho có sẵn POST /kho/phieu/:id/duyet — không chép luật). "Đã xử lý hôm nay" bên dưới.
 * Duyệt gift: chủ quán gõ PIN chủ quán, quản lý gõ PIN duyệt 6 số của mình (QUYEN-THEM-1 — thay mật khẩu đăng nhập của Q1) → máy chủ tạo lệnh cho TRẠM IN ở quầy; mã đầy đủ không về máy này.
 * Ai bấm trước thắng: người sau nhận lời máy chủ ("Hà đã duyệt lúc …") và hộp tải lại. Nút chỉ hiện theo cờ duoc_duyet máy chủ trả (máy chủ kiểm lại MỖI lần).
 * HUY-LIEN-2 B6: loại huy_hoan_ngoai_may — "Huỷ đơn ORD-… · khách · hoàn <cách> <số máy chủ tính>"; Duyệt = máy chủ huỷ đơn bằng hàm huỷ của quầy. Đơn đã
 * đổi bước → yêu cầu "Hết hiệu lực" (lời máy chủ), đơn giữ nguyên.
 * CAN-DUYET-2: chỉnh ví · cấp / thu hồi Kim Cương · huỷ gift card — thẻ vẽ `mo_ta` máy chủ trả; duyệt = máy chủ làm việc thật (dữ liệu đổi từ lúc xin → báo,
 * yêu cầu vẫn chờ: bấm Từ chối rồi nhân viên xin lại).
 * HOAN-TIEN-2b: loại hoan_tien — thẻ TheHoan (số TK khách CHỈ khi máy chủ gửi, chỉ ở thẻ chờ); duyệt xong máy chủ trả `hoan` → thanh "vừa duyệt" có nút
 * In phiếu chi (tiền mặt) / Gắn ảnh biên lai (chuyển khoản) của chính khoản đó (components/KhoanHoan.jsx).
 * QUYEN-THEM-2 (chủ quán chốt 26.12): Duyệt phiếu kho mở hộp PIN dùng chung (Kho/HoiPinDuyet — như duyệt huỷ đơn); thẻ phiếu kho + xin huỷ đơn gửi đích danh
 * ghi "<người gửi> nhờ bạn duyệt" (hoặc "… nhờ <người được chọn> duyệt" khi chủ quán xem) — tên hiển thị máy chủ trả (ten_gui / ten_chon).
 */
import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, X, FileText } from 'lucide-react';
import { viecApi } from '../../utils/api';
import { baoXong, baoLoiTu, lyDoLoi } from '../../components/thongBaoKho.js';
import LoiO from '../../components/LoiO';
import HoiPin from '../../components/HoiPin';
import { XemAnh, kiemViec } from './GiaoViec';
import { NutKhoan } from '../../components/KhoanHoan';   // HOAN-TIEN-2b
import HoiPinDuyet from '../Kho/HoiPinDuyet';   // QUYEN-THEM-2 F2A

const NHIP_MS = 20000;
const gio = (luc) => (luc ? `${luc.slice(11, 16)} ${luc.slice(8, 10)}/${luc.slice(5, 7)}` : '');
const TEN_PHIEU = { DH: 'Đơn đặt hàng', PN: 'Phiếu nhận hàng', PS: 'Phiếu xử lý phát sinh', KK: 'Phiếu kiểm kê' };   // cùng tên XemPhieu.jsx
const KET_QUA = { duyet: ['Đã duyệt', '#15803d'], tu_choi: ['Từ chối', '#b91c1c'], het_han: ['Hết hạn', '#92400e'], het_hieu_luc: ['Hết hiệu lực', '#92400e'] };
const HUY = 'huy_hoan_ngoai_may';
const HOAN = 'hoan_tien';   // HOAN-TIEN-2b
const tien = (n) => Number(n || 0).toLocaleString('vi-VN') + 'đ';
const CACH_HOAN = { tien_mat: 'tiền mặt (từ két)', chuyen_khoan: 'chuyển khoản (từ tài khoản quán)' };
/** Tên đối tượng của yêu cầu: đơn (huỷ) hoặc phiếu gift card. */
const tenDoiTuong = (y) => (y.loai === HUY ? `huỷ đơn ${y.ma_cuoi}` : `gift card ••••${y.ma_cuoi}`);
/** Tên ngắn của một yêu cầu: gift in → "in lại gift card ••••4821"; loại khác → lời máy chủ (mo_ta: "Chỉnh ví 09… (An): +10.000đ"). */
const tenYc = (y) => (y.loai === HUY ? `huỷ đơn ${y.ma_cuoi}` : y.loai === 'in_gift' ? `${y.ten_loai.toLowerCase()} ••••${y.ma_cuoi}` : y.mo_ta || y.ten_loai);

/** QUYEN-THEM-2 F2B: dòng "ai nhờ ai duyệt" của yêu cầu / phiếu GỬI ĐÍCH DANH (`nguoi_duyet_chon`) — gửi người xem → "<gửi> nhờ bạn duyệt", gửi người khác
 *  (chủ quán xem) → "<gửi> nhờ <người được chọn> duyệt"; không chọn ai (dữ liệu cũ) → null (thẻ giữ dòng cũ). Thuần — bài thử gọi thẳng. */
export const dongNho = (x, nguoi) => (x.nguoi_duyet_chon ? `${x.ten_gui} nhờ ${x.nguoi_duyet_chon === nguoi ? 'bạn' : x.ten_chon} duyệt` : null);

/** Thẻ chờ của yêu cầu hoàn tiền: số tiền · cách · đơn (mo_ta máy chủ) · người xin · lý do · số TK khách (chuyển khoản — chỉ khi máy chủ gửi). */
export function TheHoan({ y }) {
  const tk = y.du_lieu?.tai_khoan;
  return (
    <>
      <div className="viec-the-dau"><b>{y.mo_ta}</b></div>
      <div className="viec-phu">{y.nguoi_xin} xin lúc {gio(y.xin_luc)} · chờ {y.cho_phut} phút{y.khach_sdt ? ` · khách ${y.khach_sdt}` : ' · khách lẻ'}</div>
      {tk && <div>Số TK khách: <b>{tk}</b></div>}
      {y.ly_do && <div>Lý do: {y.ly_do}</div>}
    </>
  );
}

/** Ô xác nhận duyệt — CÙNG hộp PIN với mọi chỗ (components/HoiPin): chủ quán PIN chủ quán · quản lý PIN duyệt 6 số (QUYEN-THEM-1; chưa đặt thì đặt ngay
 *  trong ô rồi duyệt tiếp). Lỗi PIN báo dưới ô, ô vẫn mở — lỗi khác thì đóng ô, hộp tải lại. */
function HoiXacNhan({ y, laChu, xong, dong, daHoan }) {
  const duyet = async (gt) => {
    const r = await viecApi.duyet(y.id, laChu ? { pin: gt } : { pin_duyet: gt });
    if (y.loai === HOAN && r.hoan) daHoan(r.hoan);
    baoXong(y.loai === HUY ? `Đã huỷ đơn ${y.ma_cuoi} — ghi hoàn ${tien((r.hoan?.tien_mat || 0) + (r.hoan?.chuyen_khoan || 0))} ${CACH_HOAN[y.cach_hoan] || ''}`
      : y.loai === 'huy_ho_khac' ? `Đã duyệt: ${tenYc(y)}${r.hoan?.tien_mat > 0 ? ` — trả khách ${tien(r.hoan.tien_mat)} tiền mặt, lấy từ khay của hộ đó` : ''}`   // DONVI-1b
      : y.loai === 'in_gift' ? `Đã duyệt — trạm in ở quầy sẽ in phiếu ••••${y.ma_cuoi}` : `Đã duyệt: ${tenYc(y)}`);
    xong();
  };
  return <HoiPin mo matKhau={!laChu} ten="duyệt" tieuDe={`Duyệt ${tenYc(y)} — ${laChu ? 'gõ PIN chủ quán' : 'gõ PIN duyệt của bạn'}`}
    chay={duyet} loiKhac={(e) => { baoLoiTu('duyệt', e); xong(); }} dong={dong} />;
}

/** Lệnh trạm của lượt duyệt — lệnh gift lỗi KHÔNG hiện ở Trạm in (tờ mang mã), người duyệt thấy ở đây. */
const LENH = { cho: '· chờ máy in', loi: '· máy in lỗi — nhân viên xin in lại', da_in: '· đã in' };

export default function HopDuyet({ vaiTro, nguoi }) {
  const navigate = useNavigate();
  const [hop, setHop] = useState(null);
  const [loiTai, setLoiTai] = useState('');
  const [hoi, setHoi] = useState(null);   // yêu cầu đang hỏi PIN chủ quán / PIN duyệt
  const [hoiPhieu, setHoiPhieu] = useState(null);   // QUYEN-THEM-2 F2A: phiếu kho đang hỏi PIN
  const [dang, setDang] = useState(false);
  const [xemAnh, setXemAnh] = useState(null);   // GIAO-VIEC-1: ảnh việc chờ kiểm
  const [vuaHoan, setVuaHoan] = useState(null);   // HOAN-TIEN-2b: khoản hoàn vừa duyệt (r.hoan) — người duyệt được gắn ảnh (cùng vị từ máy chủ)

  const tai = useCallback(async () => {
    try { setHop(await viecApi.hop()); setLoiTai(''); } catch (e) { setLoiTai(lyDoLoi(e)); }
  }, []);
  useEffect(() => {
    tai();
    const h = setInterval(tai, NHIP_MS);
    return () => clearInterval(h);
  }, [tai]);

  const lam = async (viec, chu, ten) => {
    if (dang) return;
    setDang(true);
    try { await viec(); baoXong(chu); } catch (e) { baoLoiTu(ten, e); } finally { setDang(false); tai(); }
  };
  const tuChoi = (y) => {
    const lyDo = (window.prompt(`Lý do từ chối ${tenYc(y)}?`) || '').trim();
    if (lyDo) lam(() => viecApi.tuChoi(y.id, lyDo), 'Đã từ chối', 'từ chối');
  };

  if (!hop) return <div><LoiO loi={loiTai && `Chưa tải được hộp Cần duyệt: ${loiTai}`} />{!loiTai && <div className="viec-phu">Đang tải…</div>}</div>;
  const viecKiem = hop.viec_kiem || [];
  const trong = !hop.cho.length && !hop.phieu_kho.length && !viecKiem.length;
  return (
    <div style={{ display: 'grid', gap: 10 }}>
      <LoiO loi={loiTai && `Chưa tải lại được: ${loiTai}`} />
      {trong && <div className="viec-phu">Không có yêu cầu nào đang chờ.</div>}
      {vuaHoan && (
        <div className="viec-the" style={{ background: '#f0fdf4' }}>
          <div className="viec-the-dau"><b>Vừa duyệt hoàn {tien(vuaHoan.so_tien)}</b></div>
          <div className="viec-the-nut">
            <NutKhoan h={vuaHoan} />
            <button className="btn btn-outline" onClick={() => setVuaHoan(null)}>Xong</button>
          </div>
        </div>
      )}
      {hop.cho.map((y) => (
        <div key={'y' + y.id} className="viec-the">
          {y.loai === HOAN ? <TheHoan y={y} /> : y.loai === HUY ? <>
            <div className="viec-the-dau"><b>Huỷ đơn {y.ma_cuoi}</b><span className="viec-phu">{y.ten_khach || 'khách'} · chưa có tài khoản</span></div>
            <div>Đã hoàn cho khách: <b>{tien(y.so_tien)}</b> {CACH_HOAN[y.cach_hoan] || ''}{y.do_da_pha ? ` · đồ đã pha: ${y.do_da_pha === 'bo_di' ? 'bỏ đi' : 'dùng cho đơn khác'}` : ''}</div>
            <div className="viec-phu">{dongNho(y, nguoi) ? <><b>{dongNho(y, nguoi)}</b> · xin</> : `${y.nguoi_xin} xin`} lúc {gio(y.xin_luc)} · chờ {y.cho_phut} phút · còn {y.con_phut} phút</div>
          </> : <>
            <div className="viec-the-dau">
              {y.loai === 'in_gift' ? <b>{y.the_lan_in > 0 ? 'In lại' : 'In'} phiếu gift card ••••{y.ma_cuoi}</b> : <b>{y.mo_ta}</b>}
              {y.loai === 'in_gift' && y.the_lan_in > 0 && <span className="viec-phu">lần {y.the_lan_in + 1}</span>}
            </div>
            <div className="viec-phu">{y.nguoi_xin} xin lúc {gio(y.xin_luc)} · chờ {y.cho_phut} phút{y.khach_sdt ? ` · khách ${y.khach_sdt}` : ' · khách lẻ'}</div>
          </>}
          {y.ly_do && y.loai !== HOAN && <div>Lý do: {y.ly_do}</div>}
          {y.loai === 'huy_gift' && <div className="viec-phu">Tiền KHÔNG tự hoàn: duyệt xong thì hoàn tay cho khách và ghi Đối soát.</div>}
          {y.duoc_duyet
            ? <div className="viec-the-nut">
                <button className="btn btn-primary" disabled={dang} onClick={() => setHoi(y)}><Check size={16} /> Duyệt</button>
                <button className="btn btn-outline" disabled={dang} onClick={() => tuChoi(y)}><X size={16} /> Từ chối</button>
              </div>
            : <div className="viec-phu">Bạn không duyệt yêu cầu này (yêu cầu của chính bạn, hoặc loại chỉ chủ quán duyệt).</div>}
        </div>
      ))}
      {hop.phieu_kho.map((p) => (
        <div key={'p' + p.id} className="viec-the">
          <div className="viec-the-dau"><b>{TEN_PHIEU[p.loai] || `Phiếu ${p.loai}`} {p.so_phieu}</b>{p.can_chu_quan && <span className="viec-phu">vượt hạn mức — chủ quán duyệt</span>}</div>
          <div className="viec-phu">{dongNho(p, nguoi) ? <><b>{dongNho(p, nguoi)}</b> · tạo</> : `${p.nguoi_tao} tạo`} lúc {gio(p.tao_luc)} · chờ {p.cho_phut} phút{p.ghi_chu ? ` · ${p.ghi_chu}` : ''}</div>
          <div className="viec-the-nut">
            <button className="btn btn-outline" onClick={() => navigate(`/kho?muc=phieu&phieu=${p.id}`, { state: { tu: 'Việc' } })}><FileText size={16} /> Mở phiếu</button>
            {p.duoc_duyet && <button className="btn btn-primary" disabled={dang} onClick={() => setHoiPhieu(p)}><Check size={16} /> Duyệt</button>}
          </div>
        </div>
      ))}
      {viecKiem.map((v) => (   /* GIAO-VIEC-1 G3: việc cần kiểm lại — Đạt / Làm lại (lý do) */
        <div key={'v' + v.id} className="viec-the">
          <div className="viec-the-dau"><b>Kiểm việc: {v.ten}</b></div>
          <div className="viec-phu">{v.nguoi_xong} báo xong lúc {gio(v.xong_luc)} · {v.nguoi_giao} giao</div>
          <div className="viec-the-nut">
            {v.co_anh === 1 && <button className="btn btn-outline" onClick={() => setXemAnh(v.id)}>Xem ảnh</button>}
            {v.duoc_kiem ? <>
              <button className="btn btn-primary" disabled={dang} onClick={() => kiemViec(v, true, tai)}><Check size={16} /> Đạt</button>
              <button className="btn btn-outline" disabled={dang} onClick={() => kiemViec(v, false, tai)}><X size={16} /> Làm lại</button>
            </> : <span className="viec-phu">Bạn đã làm việc này — nhờ người khác kiểm.</span>}
          </div>
        </div>
      ))}
      {xemAnh && <XemAnh id={xemAnh} dong={() => setXemAnh(null)} />}
      {hop.da_xu_ly.length > 0 && <b style={{ marginTop: 8 }}>Đã xử lý hôm nay</b>}
      {hop.da_xu_ly.map((y) => {
        const [nhan, mau] = KET_QUA[y.trang_thai] || [y.trang_thai, '#475569'];
        return (
          <div key={'x' + y.id} className="viec-phu" style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <span style={{ color: mau, fontWeight: 600 }}>{nhan}</span>
            <span>{y.loai === HUY ? tenDoiTuong(y) : y.loai === 'in_gift' ? `gift card ••••${y.ma_cuoi}${y.lan_in ? ` · lần ${y.lan_in}` : ''}` : y.mo_ta} · {y.nguoi_xin} xin · {y.nguoi_xu_ly || 'hết giờ chờ'} {gio(y.xu_ly_luc)}{y.ly_do_tu_choi ? ` · ${y.ly_do_tu_choi}` : ''}</span>
            {y.lenh && <span style={{ color: y.lenh === 'loi' ? '#b91c1c' : '#475569', fontWeight: y.lenh === 'loi' ? 600 : 400 }}>{LENH[y.lenh]}</span>}
          </div>
        );
      })}
      {hoi && <HoiXacNhan y={hoi} laChu={vaiTro === 'owner'} xong={tai} dong={() => setHoi(null)}
        daHoan={(h) => setVuaHoan({ ...h, duoc_anh: true, co_anh: false })} />}
      {hoiPhieu && <HoiPinDuyet phieu={hoiPhieu} laChu={vaiTro === 'owner'} xong={tai} dong={() => setHoiPhieu(null)} />}
    </div>
  );
}
