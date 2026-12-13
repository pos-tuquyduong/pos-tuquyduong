// ND-API-1 (Q-D) — thẻ Cài đặt "📱 App khách hàng", CHỈ chủ quán: khoá sao lưu CHỈ ĐỌC cho tác vụ đêm của App KH (chỉ gọi được tải tệp Xuất
// nội dung App, không sửa / không xem gì khác). Tạo / thu hồi hỏi PIN chủ quán; khoá hiện ĐÚNG MỘT lần sau khi tạo (máy chủ chỉ giữ băm).
// Ai được sửa nội dung App: tick ở Quản lý › Ai được làm gì, nhóm "App khách hàng".
// DOI-QUA-TAT-1: công tắc "Cho khách đổi điểm lấy quà (quầy và App)" (khoá doi_qua_bat; mặc định BẬT; máy chủ chỉ cho chủ quán đổi).
// HO-SO-2: công tắc "Hiện thông tin xuất hoá đơn" (mặc định tắt; máy chủ chỉ cho chủ quán đổi).
// DONG-Y-2: ô "Số phiên bản App bắt buộc (Chính sách riêng tư bản 3 = số 2) — 0 là tắt" (khoá dong_y_bat_buoc; máy chủ kiểm số + chỉ chủ quán).
import { useEffect, useState } from 'react';
import { Plus, Copy, Ban, Smartphone } from 'lucide-react';
import { api, ndKhoaApi, theViApi } from '../../utils/api';
import { hienNgayGio } from '../../utils/ngayVN';
import { baoXong, baoLoiTu, lyDoLoi } from '../../components/thongBaoKho.js';
import LoiO from '../../components/LoiO';
import HoiPin from '../../components/HoiPin';
import ThongBaoKhach from './ThongBaoKhach';   // THONG-BAO-1: công tắc + câu tin "Đơn đã sẵn sàng"
import NhuCau from './NhuCau';   // NHU-CAU-1: danh sách nhu cầu + bảng tick
import NhanMon from './NhanMon';   // NHAN-MON-1: danh sách nhãn món (Mới, Hot…)

const SO_NGAY_MAC_DINH = '7';   // NHU-CAU-1: nhãn "Mới" khi chưa cài — cùng số máy chủ (server/utils/nhuCau.js SO_NGAY_MAC_DINH)

export default function AppKhachHang() {
  const [ds, setDs] = useState([]);
  const [ten, setTen] = useState('Sao lưu đêm GitHub');
  const [khoaMoi, setKhoaMoi] = useState('');   // khoá vừa tạo — chỉ giữ trong màn này, rời thẻ là mất
  const [taiLoi, setTaiLoi] = useState('');
  const [hoiPin, setHoiPin] = useState(null);   // null = đóng; { tieuDe, ten, viec(pin) }
  const [hoaDon, setHoaDon] = useState(null);   // HO-SO-2: true / false — null = chưa tải
  const [doiQua, setDoiQua] = useState(null);   // DOI-QUA-TAT-1: true / false — null = chưa tải
  const [soNgay, setSoNgay] = useState(null);   // NHU-CAU-1: chuỗi số ngày nhãn "Mới" — null = chưa tải
  const [dongY, setDongY] = useState(null);   // DONG-Y-2: chuỗi số bản bắt buộc — null = chưa tải (lỗi tải → không vẽ ô, không hiện "0" sai)

  const tai = async () => {
    try { setDs((await ndKhoaApi.ds()).data || []); setTaiLoi(''); } catch (e) { setTaiLoi(lyDoLoi(e)); baoLoiTu('tải danh sách khoá sao lưu', e); }
  };
  useEffect(() => {
    tai();
    api.get('/settings/hoa_don_hien').then((r) => setHoaDon(r.data?.value === '1')).catch((e) => (e.status === 404 ? setHoaDon(false)   // chưa có dòng cài đặt = tắt (như hoaDonBat máy chủ)
      : baoLoiTu('tải công tắc xuất hoá đơn', e)));   // lỗi mạng / máy → ẩn công tắc, không vẽ "tắt" sai
    api.get('/settings/doi_qua_bat').then((r) => setDoiQua(r.data?.value !== '0')).catch((e) => (e.status === 404 ? setDoiQua(true)   // chưa có dòng = BẬT (như doiQuaBat máy chủ)
      : baoLoiTu('tải công tắc đổi điểm lấy quà', e)));   // lỗi mạng / máy → ẩn công tắc, không vẽ "bật" sai
    api.get('/settings/so_ngay_mon_moi').then((r) => setSoNgay(String(r.data?.value ?? SO_NGAY_MAC_DINH)))
      .catch((e) => (e.status === 404 ? setSoNgay(SO_NGAY_MAC_DINH) : baoLoiTu('tải số ngày nhãn "Mới"', e)));
    api.get('/settings/dong_y_bat_buoc').then((r) => setDongY(String(r.data?.value ?? '0')))
      .catch((e) => (e.status === 404 ? setDongY('0') : baoLoiTu('tải số bản bắt buộc đồng ý', e)));   // chưa có dòng = 0 = tắt (như canDongY máy chủ)
  }, []);
  const luuSoNgay = async () => {
    try { await api.put('/settings', { settings: { so_ngay_mon_moi: soNgay.trim() } }); baoXong(soNgay.trim() === '0' ? 'Đã tắt nhãn "Mới"' : `Món tạo trong ${soNgay.trim()} ngày có nhãn "Mới"`); }
    catch (e) { baoLoiTu('lưu số ngày nhãn "Mới"', e); }
  };
  const luuDongY = async () => {
    const v = dongY.trim();
    try { await api.put('/settings', { settings: { dong_y_bat_buoc: v } }); baoXong(v === '0' ? 'Đã tắt bắt buộc đồng ý chính sách' : `Khách cần đồng ý chính sách — số phiên bản App ${v}`); }
    catch (e) { baoLoiTu('lưu số bản bắt buộc đồng ý', e); }
  };
  const doiDoiQua = async (bat) => {
    try { await api.put('/settings', { settings: { doi_qua_bat: bat ? '1' : '0' } }); setDoiQua(bat); baoXong(bat ? 'Đã bật đổi điểm lấy quà' : 'Đã tạm dừng đổi điểm lấy quà'); }
    catch (e) { baoLoiTu('đổi công tắc đổi điểm lấy quà', e); }
  };
  const doiHoaDon = async (bat) => {
    try { await api.put('/settings', { settings: { hoa_don_hien: bat ? '1' : '0' } }); setHoaDon(bat); baoXong(bat ? 'Đã bật thông tin xuất hoá đơn' : 'Đã tắt thông tin xuất hoá đơn'); }
    catch (e) { baoLoiTu('đổi công tắc xuất hoá đơn', e); }
  };

  // WALLET-1: Thẻ Ví Apple — chứng chỉ do chủ quán cài ở Render (biến môi trường); ở đây chỉ xem "đã cài / chưa cài" và bật / tắt.
  const [theVi, setTheVi] = useState(null);   // { da_cai, bat } | null = chưa tải
  const [theViLoi, setTheViLoi] = useState('');
  const taiTheVi = async () => {
    try { const r = await theViApi.trangThai(); setTheVi({ da_cai: !!r.da_cai, bat: !!r.bat }); setTheViLoi(''); } catch (e) { setTheViLoi(lyDoLoi(e)); baoLoiTu('tải trạng thái thẻ Ví Apple', e); }
  };
  useEffect(() => { taiTheVi(); }, []);
  const doiTheVi = async () => {
    try { await theViApi.bat(!theVi.bat); baoXong(theVi.bat ? 'Đã tắt thẻ Ví Apple' : 'Đã bật thẻ Ví Apple'); await taiTheVi(); } catch (e) { baoLoiTu('đổi công tắc thẻ Ví Apple', e); }
  };

  const tao = () => setHoiPin({ tieuDe: 'Tạo khoá sao lưu — gõ PIN chủ quán', ten: 'tạo khoá sao lưu',
    viec: async (pin) => { const r = await ndKhoaApi.tao(ten.trim(), pin); setKhoaMoi(r.khoa); baoXong(`Đã tạo khoá "${ten.trim()}" — chép ngay, khoá chỉ hiện một lần`); await tai(); } });
  const thuHoi = (k) => setHoiPin({ tieuDe: `Thu hồi khoá "${k.ten}" — gõ PIN chủ quán`, ten: 'thu hồi khoá sao lưu',
    viec: async (pin) => { await ndKhoaApi.thuHoi(k.id, pin); baoXong(`Đã thu hồi khoá "${k.ten}" — tác vụ dùng khoá này hết tải được`); await tai(); } });
  const chep = async () => {
    try { await navigator.clipboard.writeText(khoaMoi); baoXong('Đã chép khoá'); } catch (e) { baoLoiTu('chép khoá (hãy bôi đen rồi chép tay)', e); }
  };

  return (
    <div>
      {doiQua !== null && (
        <label style={{ display: 'flex', gap: 8, alignItems: 'flex-start', marginBottom: '1rem' }}>
          <input type="checkbox" checked={doiQua} onChange={(e) => doiDoiQua(e.target.checked)} />
          <span><b>Cho khách đổi điểm lấy quà (quầy và App)</b>. Tắt: App không còn quà để đổi, quầy cũng không đổi được; quà khách đã đổi trước đó vẫn dùng như cũ. Điểm của khách không đổi.</span>
        </label>
      )}
      {hoaDon !== null && (
        <label style={{ display: 'flex', gap: 8, alignItems: 'flex-start', marginBottom: '1rem' }}>
          <input type="checkbox" checked={hoaDon} onChange={(e) => doiHoaDon(e.target.checked)} />
          <span><b>Hiện thông tin xuất hoá đơn</b> (tên đơn vị, mã số thuế, địa chỉ, email nhận) ở hồ sơ khách — quầy và App. Tắt: không ai thấy, App không gửi được.</span>
        </label>
      )}
      <div className="card-title" style={{ marginBottom: '0.5rem' }}><Smartphone className="ic" size="1em" /> App khách hàng — thẻ hội viên trong Ví Apple</div>
      <p style={{ color: 'var(--phu)', fontSize: 13, margin: '0 0 0.5rem' }}>
        Khách iPhone bấm "Thêm vào Ví Apple" trong App → thẻ chỉ có tên + mã QR thành viên (không điểm, không số dư, không SĐT). Cần chủ quán cài chứng chỉ Apple ở Render trước.
      </p>
      <LoiO loi={theViLoi && `Chưa tải được trạng thái thẻ Ví Apple: ${theViLoi}`} />
      {theVi && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: '1rem' }}>
          <div style={{ flex: 1 }}>
            <b>Thẻ Ví Apple: {theVi.da_cai ? 'đã cài' : 'chưa cài'}</b>
            <div style={{ fontSize: 13, color: 'var(--phu)' }}>Công tắc: {theVi.bat ? 'đang BẬT' : 'đang TẮT'}{!theVi.da_cai && ' — chưa cài chứng chỉ thì khách bấm sẽ báo quán chưa cài'}</div>
          </div>
          <button className="btn btn-outline" onClick={doiTheVi}>{theVi.bat ? 'Tắt' : 'Bật'}</button>
        </div>
      )}
      <div className="card-title" style={{ margin: '1rem 0 0.5rem', borderTop: '1px solid var(--vien)', paddingTop: '1rem' }}><Smartphone className="ic" size="1em" /> App khách hàng — khoá sao lưu nội dung</div>
      <p style={{ color: 'var(--phu)', fontSize: 13, margin: '0 0 0.75rem' }}>
        Khoá này cho tác vụ tự động của App mỗi đêm tải một bản sao nội dung App (chữ, ảnh, phiên bản) cất sang chỗ thứ hai. Khoá CHỈ tải được bản sao —
        không sửa, không xem gì khác. Ai được sửa nội dung App: Quản lý › Ai được làm gì, nhóm "App khách hàng".
      </p>
      <LoiO loi={taiLoi && `Chưa tải được danh sách khoá: ${taiLoi}`} />
      {khoaMoi && (
        <div style={{ padding: '0.75rem', background: 'var(--vang-nhat)', border: '1px solid var(--vang)', borderRadius: 8, marginBottom: '0.75rem' }}>
          <b>Khoá mới — chép ngay, rời thẻ này là không xem lại được:</b>
          <div style={{ fontFamily: 'monospace', wordBreak: 'break-all', margin: '0.5rem 0' }}>{khoaMoi}</div>
          <button className="btn btn-primary" onClick={chep}><Copy size={14} /> Chép khoá</button>
        </div>
      )}
      {ds.length === 0 && <div style={{ color: 'var(--phu)', padding: '0.5rem 0' }}>Chưa có khoá sao lưu nào.</div>}
      {ds.map((k) => (
        <div key={k.id} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '0.6rem 0', borderTop: '1px solid var(--vien)', opacity: k.thu_hoi_luc ? 0.5 : 1 }}>
          <div style={{ flex: 1 }}>
            <b>{k.ten}</b>{k.thu_hoi_luc && ` · đã thu hồi ${hienNgayGio(k.thu_hoi_luc)}`}
            <div style={{ fontSize: 13, color: 'var(--phu)' }}>Tạo {hienNgayGio(k.tao_luc)}{k.tao_boi ? ` bởi ${k.tao_boi}` : ''}</div>
          </div>
          {!k.thu_hoi_luc && <button className="btn btn-outline" onClick={() => thuHoi(k)}><Ban size={14} /> Thu hồi</button>}
        </div>
      ))}
      <div style={{ display: 'flex', gap: 8, marginTop: '0.75rem', maxWidth: 420 }}>
        <input className="form-input" value={ten} maxLength={60} onChange={(e) => setTen(e.target.value)} placeholder="Tên khoá" aria-label="Tên khoá" />
        <button className="btn btn-primary" disabled={!ten.trim()} onClick={tao}><Plus size={16} /> Tạo khoá</button>
      </div>
      {soNgay !== null && (
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', marginTop: '1.5rem' }}>
          <span>Nhãn <b>&quot;Mới&quot;</b> ở App cho món tạo trong</span>
          <input className="form-input" type="number" min={0} max={365} step={1} style={{ width: 90 }} data-viec="so-ngay" value={soNgay}
            aria-label="Số ngày nhãn Mới" onChange={(e) => setSoNgay(e.target.value)} />
          <span>ngày (0 = tắt)</span>
          <button type="button" className="btn btn-primary" data-viec="luu-so-ngay" disabled={!/^\d+$/.test(soNgay.trim())} onClick={luuSoNgay}>Lưu</button>
        </div>
      )}
      {dongY !== null && (
        <div style={{ marginTop: '1.5rem' }}>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <span>Số phiên bản App bắt buộc (Chính sách riêng tư bản 3 = số 2) — 0 là tắt</span>
            <input className="form-input" type="number" min={0} max={9999} step={1} style={{ width: 90 }} data-viec="dong-y-bat-buoc" value={dongY}
              aria-label="Số bản bắt buộc đồng ý" onChange={(e) => setDongY(e.target.value)} />
            <button type="button" className="btn btn-primary" data-viec="luu-dong-y" disabled={!/^\d{1,4}$/.test(dongY.trim())} onClick={luuDongY}>Lưu</button>
          </div>
          <p style={{ color: 'var(--phu)', fontSize: 13, margin: '0.5rem 0 0' }}>
            Gõ SỐ PHIÊN BẢN App đang hiện (hỏi App KH — Chính sách riêng tư bản 3 = số 2), không gõ số bản chính sách — gõ số lớn hơn số App có thì khách mới không đăng ký được. Khi bật: khách mới phải tích đồng ý
            mới tạo được tài khoản; khách cũ chưa đồng ý vẫn đăng nhập, xem bình thường, chỉ phải đồng ý trước khi Đặt đơn, nhận điểm, nhận mã bill, đổi quà
            hay nhập gift card trên App. Quầy không đổi gì.
          </p>
        </div>
      )}
      <NhanMon />
      <NhuCau />
      <HoiPin mo={!!hoiPin} tieuDe={hoiPin?.tieuDe} chay={(p) => hoiPin.viec(p)} ten={hoiPin?.ten} loiKhac={(e) => baoLoiTu(hoiPin.ten, e)} dong={() => setHoiPin(null)} />
      <ThongBaoKhach />
    </div>
  );
}
