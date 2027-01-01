/**
 * KHO-1 → KHO-GON-3 — màn Kho. Quyền kiểm ở máy chủ; ở đây chỉ ẩn mục không dùng được. /kho = danh sách bốn nhóm (TrangKho), mỗi mục một màn, MỘT mũi tên ở đầu màn.
 * Màn đang mở đọc từ đường dẫn (mucKho.docMan): mũi tên và nút quay lại của máy lùi đúng một bước, dấu trang cũ /kho?muc=… · ?the=… · ?muc=phieu&phieu=… vẫn mở đúng.
 * Số phiếu chờ duyệt: MỘT vòng hỏi 30 giây cho cả dòng "Phiếu kho" lẫn khung Chờ duyệt (KHO-2a) — quản lý không đếm đơn vượt hạn mức (can_chu_quan).
 * Mở phiếu / thẻ thì màn mục bên dưới KHÔNG tháo ra (ẩn bằng display) → quay lại giữ bộ lọc, ô tìm, chỗ cuộn (KHO-GON-2 D3). Đóng phiếu / thẻ → `lanDong` tăng: màn ghi phiếu
 * (Pha chế, Nhận hàng, Phát sinh, Đặt hàng) dựng lại mới (số mới, mã lần bấm mới), danh sách tải lại số mà giữ bộ lọc.
 * Việc hôm nay ở mục Việc (/viec?tab=hom-nay — VIEC-DUYET-1); /kho?muc=viec cũ chuyển sang đó.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { Warehouse } from 'lucide-react';
import { Navigate, useLocation, useNavigate, useNavigationType, useSearchParams } from 'react-router-dom';
import { duongKhoCu } from '../QuanLy/menu';
import TieuDeMan from '../../components/TieuDeMan';
import NutLui, { useLui } from '../../components/NutLui';
import { useAuth } from '../../contexts/AuthContext';
import { api, viecApi } from '../../utils/api';
import { diHoacHoi } from '../../utils/chuaLuu';
import { docMan, duongKho, quyenTrongKho } from './mucKho';
import TrangKho from './TrangKho';
import PhaChe from './PhaChe';
import NguyenLieu from './NguyenLieu';
import ThanhPham from './ThanhPham';
import DsPhieu from './DsPhieu';
import { duyetDuocPhieu } from './guiPhieu';   // QUYEN-THEM-2
import XemPhieu from './XemPhieu';
import DinhMuc from './DinhMuc';
import NhaCungCap from './NhaCungCap';   // KHO-SUA-LOAT-1 E0
import SanPham from './SanPham';
import NhanHang from './NhanHang';
import PhatSinh from './PhatSinh';
import DatHang from './DatHang';
import KiemKe from './KiemKe';
import HaoHut from './HaoHut';   // HAO-HUT-1
import ViecCoDinh from './ViecCoDinh';
import HaoHutChoPhep from './HaoHutChoPhep';
import KiemHangNgay from './KiemHangNgay';
import TheNguyenLieu from './TheNguyenLieu';   // KHO-GON-2
import InPhieu from '../CaiDat/InPhieu';
import BanKhongKiemKho, { DaiBanKhongKiem } from '../CaiDat/BanKhongKiemKho';   // BAN-THU-1: dải vàng + công tắc
import NhomGiaBan from '../CaiDat/NhomGiaBan';
import './kho.css';
import './inPhieuKho.css';

const HOI_CHO_DUYET_MS = 30000;

export default function Kho() {
  const { user, hasPermission } = useAuth();
  const vaiTro = user?.role;
  const tenMinh = user?.username;
  const quanLy = vaiTro === 'owner' || vaiTro === 'manager';
  const coQuyenKho = quyenTrongKho(quanLy, hasPermission);
  const [timKiem] = useSearchParams();
  const { search, state } = useLocation();
  const navigate = useNavigate();
  const kieuDi = useNavigationType();
  const { muc, phieu, the, man, mon, lop, ten, cha } = docMan((k) => timKiem.get(k), { coQuyenKho, quanLy });
  const [tenThe, setTenThe] = useState({});   // id nguyên liệu → tên máy chủ trả (đường dẫn có thể không kèm tên, hoặc vừa đổi tên)
  const tenCua = (i) => (the && i === lop.length - (man ? 2 : 1) && tenThe[the]) || lop[i].ten;
  const tieuDe = cha ? tenCua(lop.length - 1) : ten;
  const luiMot = useLui(cha?.duong || '/', true);
  /** Việc làm xong mới gọi (máy chủ trả chậm): người dùng đã tự sang màn khác thì thôi, không lùi / đổi màn lần nữa. */
  const dangO = useRef(null);
  useEffect(() => { dangO.current = search; return () => { dangO.current = null; }; }, [search]);
  const conO = () => dangO.current === search;
  const lui = () => { if (conO()) luiMot(); };

  const cuon = useRef({});   // ?query → chỗ cuộn lúc rời màn đó đi sâu vào
  const nhoCho = () => { cuon.current[search] = window.scrollY; };
  useEffect(() => {
    const y = kieuDi === 'POP' ? cuon.current[search] || 0 : 0;
    const h = requestAnimationFrame(() => window.scrollTo(0, y));
    return () => cancelAnimationFrame(h);
  }, [search]);   // eslint-disable-line react-hooks/exhaustive-deps
  /** Mở một lớp màn; thay = thế chỗ màn đang mở (vừa tạo xong, phiếu sửa thay phiếu cũ) — mũi tên không quay lại màn đã xong. */
  const di = (q, thay = false) => { if (!conO()) return; nhoCho(); navigate(duongKho(q), { replace: thay, state: thay ? state : { tu: tieuDe } }); };
  const diHoi = (q) => diHoacHoi(() => di(q));
  const moPhieu = (id, thay = false) => di({ muc, phieu: id }, thay);
  const moThe = (id, tenNL) => di({ muc, the: id, ten: tenNL });

  const [choDuyet, setChoDuyet] = useState([]);
  const [lanDong, setLanDong] = useState(0);
  // VIEC-DUYET-1 (Q9): Cài đặt việc "Phiếu kho → Chỉ chủ quán" → quản lý không thấy nút Duyệt / số phiếu chờ — CÙNG vị từ máy chủ (viec/tinh.js duocDuyet)
  const [qlDuyet, setQlDuyet] = useState(true);
  useEffect(() => {
    if (vaiTro === 'manager') viecApi.caiDat().then((c) => setQlDuyet(c.cai_dat?.phieu_kho?.ai_duyet !== 'chu')).catch(() => {});
  }, [vaiTro]);
  const duyetDuoc = vaiTro === 'owner' || (vaiTro === 'manager' && qlDuyet);
  const taiChoDuyet = useCallback(() => {
    if (!duyetDuoc) { setChoDuyet([]); return; }
    api.get('/kho/phieu?trang_thai=cho_duyet').then((r) => setChoDuyet(r.phieu.filter((p) => (vaiTro === 'owner' || !p.can_chu_quan)
      && duyetDuocPhieu(p, { username: tenMinh, role: vaiTro })))).catch(() => {});   // QUYEN-THEM-2: chỉ đếm phiếu gửi mình / không gửi ai
  }, [duyetDuoc, vaiTro, tenMinh]);
  useEffect(() => {
    taiChoDuyet();
    const t = setInterval(taiChoDuyet, HOI_CHO_DUYET_MS);
    return () => clearInterval(t);
  }, [taiChoDuyet]);

  const dangMo = !!(phieu || the);
  const [luiBuoc, setLuiBuoc] = useState(null);   // màn nhiều bước (Nhận hàng, Phát sinh) báo cách về bước trước — cùng một mũi tên
  const datLui = useCallback((f) => setLuiBuoc(() => f), []);
  const coBuoc = !dangMo && luiBuoc;
  const truocMo = useRef(false);
  useEffect(() => {
    if (truocMo.current && !dangMo) { setLanDong((n) => n + 1); taiChoDuyet(); }
    truocMo.current = dangMo;
  }, [dangMo]);   // eslint-disable-line react-hooks/exhaustive-deps

  const cu = duongKhoCu(timKiem.get('muc'));
  if (cu) return <Navigate to={cu} replace />;
  return (
    <div>
      <TrangKho hien={!cha} coQuyenKho={coQuyenKho} soChoDuyet={choDuyet.length} nhoCho={nhoCho} />
      {cha && <>
      <header className="page-header">
        <div className="tieu-de-hang"><NutLui den={cha.duong} ten={coBuoc ? 'Bước trước' : state?.tu || tenCua(lop.length - 2)} veTruoc lui={coBuoc} /><TieuDeMan icon={Warehouse} ten={tieuDe} /></div>
      </header>
      <div className="page-content">
        <DaiBanKhongKiem />
        {phieu && <XemPhieu id={phieu} vaiTro={vaiTro} duyetDuoc={duyetDuoc} tenDangNhap={tenMinh} moPhieu={moPhieu} />}
        {the && <TheNguyenLieu key={the} id={the} man={man} moMan={(m) => di({ muc, the, ten: tenThe[the] || ten, man: m })} veThe={lui} vaiTro={vaiTro}
          onTen={(t) => setTenThe((x) => (x[the] === t ? x : { ...x, [the]: t }))} onTao={(id, t) => di({ muc, the: id, ten: t }, true)} dong={lui} />}
        <div style={{ display: dangMo ? 'none' : undefined }}>
        {(muc === 'kk' || muc === 'bg') && <KiemKe key={muc} cheDo={muc === 'kk' ? 'kiemke' : 'bangiao'} xong={lui} />}
        {muc === 'pc' && <PhaChe key={lanDong} moPhieu={moPhieu} moTab={(m) => diHoi({ muc: m })} quanLy={quanLy} />}   {/* PHA-CHE-GON-1: "Đặt mức →" / "Thêm công thức →" (chỉ quản lý) */}
        {muc === 'nh' && <NhanHang key={lanDong} moPhieu={moPhieu} quanLy={quanLy} datLui={datLui} />}
        {muc === 'ps' && <PhatSinh key={lanDong} moPhieu={moPhieu} quanLy={quanLy} datLui={datLui} />}
        {muc === 'dh' && <DatHang key={lanDong} moPhieu={moPhieu} />}
        {muc === 'ton' && <NguyenLieu quanLy={quanLy} man={man} moMan={(m) => di({ muc, man: m })} lui={lui} moThe={moThe} lamMoi={lanDong} />}
        {muc === 'tp' && <ThanhPham />}
        {muc === 'phieu' && <DsPhieu choDuyet={quanLy ? choDuyet : []} moPhieu={moPhieu} lamMoi={lanDong} />}
        {muc === 'haohut' && <HaoHut />}
        {muc === 'sp' && <SanPham vaiTro={vaiTro} hasPermission={hasPermission} chon={mon} moMon={(id, thay) => di({ muc, mon: id }, thay)} dong={lui} />}
        {muc === 'nhomgia' && <NhomGiaBan />}
        {muc === 'dm' && <DinhMuc vaiTro={vaiTro} hasPermission={hasPermission} />}
        {muc === 'ncc' && <NhaCungCap />}
        {muc === 'vcd' && <ViecCoDinh vaiTro={vaiTro} />}
        {muc === 'hhcp' && <HaoHutChoPhep vaiTro={vaiTro} />}
        {muc === 'khn' && <KiemHangNgay />}
        {muc === 'inphieu' && <InPhieu />}
        {muc === 'bkk' && <BanKhongKiemKho />}
        </div>
      </div>
      </>}
    </div>
  );
}
