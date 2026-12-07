/**
 * KHO-1 — màn Quản lý kho. Quyền kiểm ở máy chủ; ở đây chỉ ẩn tab không dùng được.
 * KHO-2a: tab đầu Pha chế (mọi vai trò) · Tồn kho · Phiếu (huy hiệu số phiếu chờ duyệt cho chủ / quản lý — MỘT vòng hỏi 30 s cho cả huy hiệu
 * và khung Chờ duyệt) · Định mức. Mở một phiếu → XemPhieu thay cho nội dung tab.
 * KHO-2b: việc hay dùng lên trước (Nhận hàng, Phát sinh), ít dùng sau (Đặt hàng). Huy hiệu gồm cả DH / PN / PS — quản lý không đếm đơn vượt hạn
 * mức (can_chu_quan: chỉ chủ quán duyệt được).
 * KHO-MON-1 D1: HAI TẦNG — hàng chính là việc hằng ngày (TAB_CHINH); nút bánh răng "Thiết lập" (chủ / quản lý) ĐỔI SANG hàng TAB_THIET_LAP (GON-MENU-2: mỗi lúc chỉ một hàng; "← Việc hằng ngày" quay ra). tab đếm món chưa bán được thành chip
 * trong danh sách món; tab nhập danh mục từ hệ SX bỏ (chủ quán 29.11). Đổi tab khi màn đang có thay đổi chưa lưu (thayDoiKho) → hộp hỏi trong màn.
 * KHO-GON-1: "Làm" của Việc hôm nay mở Pha chế hoặc màn Kiểm kê / Nhận bàn giao (kk / bg — không có nút tab riêng); tab "Cài đặt kho" (chủ / quản lý).
 * VIEC-DUYET-1 A1: tab "Việc hôm nay" (+ huy hiệu diễn biến chưa xem) DỜI sang mục Việc (/viec?tab=hom-nay); /kho?muc=viec cũ chuyển sang đó.
 * KHO-GON-2 D3: thẻ nguyên liệu mở từ Tồn kho / Nguyên liệu / dải dưới ngưỡng của Việc hôm nay — ngăn xếp màn `ngan` (thẻ › Nhận hàng …), nút "← màn
 * trước" + dòng đường dẫn; nội dung tab KHÔNG tháo ra khi mở thẻ HOẶC mở phiếu (ẩn bằng display) → quay lại giữ bộ lọc, ô tìm; vị trí cuộn của cửa sổ
 * nhớ lúc mở, trả lại lúc đóng (trang cuộn theo cửa sổ — ẩn danh sách làm trang ngắn lại). Đóng phiếu / thẻ → `lanDong` tăng: màn ghi phiếu (Pha chế,
 * Nhận hàng, Phát sinh, Đặt hàng) dựng lại mới (số mới, mã lần bấm mới), Danh sách phiếu / Tồn kho / Nguyên liệu / Việc hôm nay tải lại số mà GIỮ bộ lọc.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { Package, Settings } from 'lucide-react';   // GON-MENU-2: bánh răng = icon lucide (luật GIAO-DIEN-4b: không emoji / ký hiệu trong mã Kho)
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { duongKhoCu } from '../QuanLy/menu';   // VIEC-DUYET-1: Việc hôm nay dời sang mục Việc — dấu trang cũ /kho?muc=viec chuyển
import TieuDeMan from '../../components/TieuDeMan';   // GIAO-DIEN-4b
import { coChuaLuu } from '../../components/thayDoiKho.js';   // KHO-MON-1: hỏi trước khi bỏ thay đổi chưa lưu
import { useAuth } from '../../contexts/AuthContext';
import { api, viecApi } from '../../utils/api';
import PhaChe from './PhaChe';
import TonKho from './TonKho';
import DsPhieu from './DsPhieu';
import XemPhieu from './XemPhieu';
import DinhMuc from './DinhMuc';
import NguyenLieu from './NguyenLieu';
import NhaCungCap from './NhaCungCap';   // KHO-SUA-LOAT-1 E0
import SanPham from './SanPham';
import NhanHang from './NhanHang';
import PhatSinh from './PhatSinh';
import DatHang from './DatHang';
import KiemKe from './KiemKe';
import CaiDatKho from './CaiDatKho';
import HaoHut from './HaoHut';   // HAO-HUT-1
import TheNguyenLieu, { TEN_MAN } from './TheNguyenLieu';   // KHO-GON-2
import ThanhLui from './ThanhLui';   // KHO-MON-1 D3
import NutLui from '../../components/NutLui';   // DT-LUI-1: ← ra khỏi Kho (điện thoại)
import HopHoi from './HopHoi';
import BanKhongKiemKho, { DaiBanKhongKiem } from '../CaiDat/BanKhongKiemKho';   // BAN-THU-1: dải vàng + công tắc (chỉ chủ quán có nút)
import NhomGiaBan from '../CaiDat/NhomGiaBan';   // GON-MENU-1: thành phần dùng chung — Settings không còn bản nào
import './kho.css';
import './inPhieuKho.css';

const HOI_CHO_DUYET_MS = 30000;
const TAB_CHINH = [   // VIEC-DUYET-1 A1: tab "Việc hôm nay" (KHO-GON-1) dời sang mục Việc (/viec?tab=hom-nay) — Pha chế lên đầu
  { ma: 'pc', ten: 'Pha chế' },
  { ma: 'ton', ten: 'Tồn kho' },
  { ma: 'nh', ten: 'Nhận hàng' },
  { ma: 'ps', ten: 'Phát sinh' },
  { ma: 'dh', ten: 'Đặt hàng' },
  { ma: 'phieu', ten: 'Phiếu' },
];
const TAB_THIET_LAP = [
  { ma: 'sp', ten: 'Món & công thức' },
  { ma: 'nhomgia', ten: 'Giá bán', quyen: 'sua_mon_gia' },   // GON-MENU-1: dời từ Cài đặt › Giá bán & nhóm món; GON-MENU-2: đổi tên (nhóm món nằm ở Món & công thức), mã giữ cho dấu trang cũ
  { ma: 'nl', ten: 'Nguyên liệu' },
  { ma: 'ncc', ten: 'Nhà cung cấp' },   // KHO-SUA-LOAT-1 E0: ngay sau Nguyên liệu
  { ma: 'dm', ten: 'Định mức' },
  { ma: 'haohut', ten: 'Hao hụt' },   // HAO-HUT-1 (chủ / quản lý — chỉ hiện trong Thiết lập)
  { ma: 'caidat', ten: 'Cài đặt kho' },
];
const laThietLap = (ma) => TAB_THIET_LAP.some((t) => t.ma === ma);

export default function Kho() {
  const { user, hasPermission } = useAuth();
  const vaiTro = user?.role;
  const quanLy = vaiTro === 'owner' || vaiTro === 'manager';
<<<<<<< HEAD
  const duoc = (t) => !t.quyen || hasPermission(t.quyen);   // tab Thiết lập đòi thêm quyền riêng (Giá bán: manage_settings như thẻ cũ)
  // GON-MENU-1: /kho?muc=<mã tab> mở thẳng tab đó (lối tắt của Quản lý, dấu trang cũ của thẻ Cài đặt đã dời); mã lạ / không đủ quyền → Pha chế
=======
  const duoc = (t) => !t.quyen || hasPermission(t.quyen);   // tab Thiết lập đòi thêm quyền riêng (Giá bán: sua_mon_gia — QUYEN-RA-1)
  // GON-MENU-1: /kho?muc=<mã tab> mở thẳng tab đó (lối tắt của Quản lý, dấu trang cũ của thẻ Cài đặt đã dời); mã lạ / không đủ quyền → Việc hôm nay
>>>>>>> origin/main
  const [timKiem] = useSearchParams();
  // VIEC-DUYET-1: kk / bg (Kiểm kê · Nhận bàn giao) mở từ nút "Làm" của Việc hôm nay ở mục Việc — màn không có nút tab riêng
  const hopLe = (ma) => TAB_CHINH.some((t) => t.ma === ma) || ma === 'kk' || ma === 'bg' || (quanLy && TAB_THIET_LAP.some((t) => t.ma === ma && duoc(t)));
  const [tab, setTab] = useState(() => (hopLe(timKiem.get('muc')) ? timKiem.get('muc') : 'pc'));
  const navigate = useNavigate();
  const veViec = () => navigate('/viec?tab=hom-nay');
  const [hoi, setHoi] = useState(null);   // KHO-MON-1: hộp hỏi khi đổi tab lúc còn thay đổi chưa lưu
  const theId = Number(timKiem.get('the'));   // VIEC-DUYET-1: thẻ nguyên liệu / phiếu mở từ mục Việc (/kho?the=<id>&ten= · /kho?muc=phieu&phieu=<id>)
  const phieuId = Number(timKiem.get('phieu'));
  const [phieuMo, setPhieuMo] = useState(() => (Number.isInteger(phieuId) && phieuId > 0 ? phieuId : null));
  const [choDuyet, setChoDuyet] = useState([]);
  const [ngan, setNgan] = useState(() => (Number.isInteger(theId) && theId > 0 ? [{ man: 'the', id: theId, ten: timKiem.get('ten') || 'Nguyên liệu' }] : []));   // KHO-GON-2 D3: [{ man: 'the', id, ten }, { man: 'nhan' | 'xuat' | 'chinh', ten }?]
  const [lanDong, setLanDong] = useState(0);   // tăng khi đóng phiếu / thẻ → màn ghi phiếu dựng lại, danh sách tải lại (giữ bộ lọc)
  const cuon = useRef(0);   // vị trí cuộn cửa sổ lúc mở phiếu / thẻ từ danh sách

  // VIEC-DUYET-1 (Q9): Cài đặt việc "Phiếu kho → Chỉ chủ quán" → quản lý không thấy nút Duyệt / số phiếu chờ — CÙNG vị từ máy chủ (viec/tinh.js duocDuyet)
  const [qlDuyet, setQlDuyet] = useState(true);
  useEffect(() => {
    if (vaiTro === 'manager') viecApi.caiDat().then((c) => setQlDuyet(c.cai_dat?.phieu_kho?.ai_duyet !== 'chu')).catch(() => {});
  }, [vaiTro]);
  const duyetDuoc = vaiTro === 'owner' || (vaiTro === 'manager' && qlDuyet);
  const taiChoDuyet = useCallback(() => {
    if (!duyetDuoc) { setChoDuyet([]); return; }
    api.get('/kho/phieu?trang_thai=cho_duyet').then((r) => setChoDuyet(r.phieu.filter((p) => vaiTro === 'owner' || !p.can_chu_quan))).catch(() => {});
  }, [duyetDuoc, vaiTro]);
  useEffect(() => {
    taiChoDuyet();
    const t = setInterval(taiChoDuyet, HOI_CHO_DUYET_MS);
    return () => clearInterval(t);
  }, [taiChoDuyet]);

  const dangMo = !!(phieuMo || ngan.length);
  const nhoCuon = () => { if (!dangMo) cuon.current = window.scrollY; };
  useEffect(() => {
    if (dangMo) window.scrollTo(0, 0);
    else requestAnimationFrame(() => window.scrollTo(0, cuon.current));
  }, [dangMo]);
  const dongPhieu = () => { setPhieuMo(null); taiChoDuyet(); setLanDong((n) => n + 1); };
  const moPhieuTuDs = (id) => { nhoCuon(); setPhieuMo(id); };
  // KHO-THE-1: khoi 'nhap' → thẻ mở sẵn khối nhập; 'xuat' → thẻ + màn xuất (nút trên dòng Tồn kho); id 'moi' → thẻ ở chế độ thêm mới
  const moThe = (id, ten, khoi = null) => {
    nhoCuon();
    setNgan(khoi === 'xuat' ? [{ man: 'the', id, ten }, { man: 'xuat', ten: TEN_MAN.xuat }] : [{ man: 'the', id, ten, khoi }]);
  };
  const luiNgan = () => { if (ngan.length === 1) setLanDong((n) => n + 1); setNgan(ngan.slice(0, -1)); };
  const tenTab = [...TAB_CHINH, ...TAB_THIET_LAP].find((t) => t.ma === tab)?.ten || 'Kho';
  const dinh = ngan[ngan.length - 1];
  const doiTab = (ma) => (ma !== tab && coChuaLuu()   // hàng nút tab chỉ hiện khi KHÔNG mở thẻ / phiếu
    ? setHoi({ tieuDe: 'Chưa lưu thay đổi', loi: 'Màn này còn thay đổi chưa lưu. Chuyển sang mục khác thì các thay đổi sẽ mất.', dongY: 'Bỏ thay đổi, chuyển', onDongY: () => setTab(ma) })
    : setTab(ma));
  const nutTab = (t) => (
    <button key={t.ma} className={`kho-tab ${tab === t.ma ? 'on' : ''}`} onClick={() => doiTab(t.ma)}>
      {t.ten}{t.ma === 'phieu' && choDuyet.length > 0 && <span className="kho-huy-hieu">{choDuyet.length}</span>}
    </button>
  );

  const cu = duongKhoCu(timKiem.get('muc'));
  if (cu) return <Navigate to={cu} replace />;
  return (
    <div>
      <header className="page-header">
        <div className="tieu-de-hang"><NutLui den="/" ten="màn trước" veTruoc chiDienThoai /><TieuDeMan icon={Package} ten="Quản lý kho" /></div>
      </header>
      <div className="page-content">
        <DaiBanKhongKiem />
        {!phieuMo && !ngan.length && (
          quanLy && laThietLap(tab)
            ? <div className="kho-tabs">
                <button className="kho-tab" onClick={() => doiTab('pc')}>← Việc hằng ngày</button>
                {TAB_THIET_LAP.filter(duoc).map(nutTab)}
              </div>
            : <div className="kho-tabs">
                {TAB_CHINH.map(nutTab)}
                {quanLy && <button className="kho-tab" onClick={() => doiTab('sp')}><Settings className="ic" size="1em" /> Thiết lập</button>}
              </div>
        )}
        {phieuMo && <XemPhieu id={phieuMo} vaiTro={vaiTro} duyetDuoc={duyetDuoc} tenDangNhap={user?.username} moPhieu={setPhieuMo} dong={dongPhieu} />}
        {!phieuMo && dinh && (
          <div>
            <ThanhLui ten={ngan.length > 1 ? ngan[ngan.length - 2].ten : tenTab} duong={[tenTab, ...ngan.map((n) => n.ten)].join(' › ')} onLui={luiNgan} />
            <TheNguyenLieu id={ngan[0].id} man={dinh.man === 'the' ? null : dinh.man} moMan={(man, ten) => setNgan([ngan[0], { man, ten }])} veThe={() => setNgan([ngan[0]])}
              vaiTro={vaiTro} khoi={ngan[0].khoi} onTao={(id, ten) => setNgan([{ man: 'the', id, ten }])} dong={() => { setLanDong((x) => x + 1); setNgan([]); }} />
          </div>
        )}
        <div style={{ display: ngan.length || phieuMo ? 'none' : undefined }}>
<<<<<<< HEAD
        {(tab === 'kk' || tab === 'bg') && <KiemKe key={tab} cheDo={tab === 'kk' ? 'kiemke' : 'bangiao'} xong={veViec} />}
=======
        {tab === 'viec' && <ViecHomNay vaiTro={vaiTro} moTab={setTab} doiSoMoi={setSoMoi} moThe={moThe} lamMoi={lanDong} />}
        {(tab === 'kk' || tab === 'bg') && <KiemKe key={tab} cheDo={tab === 'kk' ? 'kiemke' : 'bangiao'} xong={() => setTab('viec')} />}
        {tab === 'caidat' && quanLy && <BanKhongKiemKho chuQuan={vaiTro === 'owner'} />}
>>>>>>> origin/main
        {tab === 'caidat' && quanLy && <CaiDatKho vaiTro={vaiTro} />}
        {tab === 'haohut' && quanLy && <HaoHut />}
        {tab === 'pc' && <PhaChe key={lanDong} moPhieu={moPhieuTuDs} moTab={doiTab} quanLy={quanLy} />}   {/* PHA-CHE-GON-1: "Đặt mức →" / "Thêm công thức →" (chỉ quản lý) */}
        {tab === 'nh' && <NhanHang key={lanDong} moPhieu={moPhieuTuDs} quanLy={quanLy} />}
        {tab === 'ps' && <PhatSinh key={lanDong} moPhieu={moPhieuTuDs} quanLy={quanLy} />}
        {tab === 'dh' && <DatHang key={lanDong} moPhieu={moPhieuTuDs} />}
        {tab === 'ton' && <TonKho moThe={moThe} lamMoi={lanDong} />}
        {tab === 'phieu' && <DsPhieu choDuyet={quanLy ? choDuyet : []} moPhieu={moPhieuTuDs} lamMoi={lanDong} />}
        {tab === 'nl' && quanLy && <NguyenLieu vaiTro={vaiTro} moThe={moThe} lamMoi={lanDong} />}
        {tab === 'ncc' && quanLy && <NhaCungCap />}
        {tab === 'sp' && quanLy && <SanPham vaiTro={vaiTro} hasPermission={hasPermission} />}
        {tab === 'nhomgia' && quanLy && <NhomGiaBan />}
        {tab === 'dm' && quanLy && <DinhMuc vaiTro={vaiTro} hasPermission={hasPermission} />}
        </div>
      </div>
      <HopHoi hoi={hoi} onO={() => setHoi(null)} />
    </div>
  );
}
