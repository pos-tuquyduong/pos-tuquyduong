// MANKHACH-1 (D) — thẻ Cài đặt "Màn khách": danh sách trang chạy lúc rảnh, địa chỉ QR App, hiện tên khách, các màn đã ghép + thu hồi.
// Lưu các khoá man_khach_* qua PUT /settings (máy chủ kiểm bằng utils/manKhach.kiemCaiDat — sai một khoá thì không ghi khoá nào).
// BAO-1b: báo qua thông báo chung; lỗi ô dưới ô; sửa mà chưa Lưu → thanh "Có thay đổi chưa lưu"; lưu xong nạp lại số máy chủ giữ.
// MANKHACH-2a: thêm dòng ẢNH (tải lên, chỉ chủ quán) và VIDEO (link YouTube, luôn tắt tiếng) vào CÙNG danh sách; ảnh bị bỏ khỏi danh sách thì xoá khỏi kho
// SAU KHI Lưu thành công. Chép trường theo từng loại ở manKhachDanhSach.js (lamSach) — không tự chép ở đây.
// MANKHACH-3 (demo bản 4, chủ quán 23.12): MỘT cột ≤ 720px, 5 mục theo thứ tự ① Lúc chọn món ② Lúc thu xong ③ Lúc rảnh ④ Chung ⑤ Máy đã ghép; thanh nhảy nhanh;
// nút Lưu luôn ở đáy; nút ≥ 44px. Mới: gợi ý ăn kèm (≤ 3 MÃ món, bảng chọn có ô tìm), tiêu đề gợi ý, thông điệp, "Hiện điểm", "QR nhận điểm".
import { useEffect, useRef, useState } from 'react';
import { Save, Plus, Trash2, ArrowUp, ArrowDown, Monitor, ImagePlus, Video, X } from 'lucide-react';
import { api, anhTheApi, manKhachApi, productsApi } from '../../utils/api';
import { baoXong, baoLoi, baoLoiTu, lyDoLoi } from '../../components/thongBaoKho.js';
import LoiO from '../../components/LoiO';
import ThanhLuu from '../../components/ThanhLuu';
import useThayDoi from '../../components/useThayDoi';
import { kiemGiay } from '../../components/kiemCaiDat.js';
import { useAuth } from '../../contexts/AuthContext';
import { kiemMuc, lamSach, maAnhBiXoa, GOI_Y_TOI_DA, themGoiY, boGoiY, doiChoGoiY, locMonChon, goiYKhongHien, tenGoiY } from './manKhachDanhSach';

const LOAI = { menu: 'Thực đơn (giá, hết hàng tự cập nhật)', flash: 'Giờ vàng (chỉ hiện khi đang chạy)', qr_app: 'QR tải App / tích điểm', chu: 'Chữ giới thiệu', anh: 'Ảnh (hiện trọn ảnh)', video: 'Video YouTube (luôn tắt tiếng)' };
const MAC_DINH = [{ loai: 'menu', bat: true, giay: 15 }, { loai: 'flash', bat: true, giay: 10 }, { loai: 'qr_app', bat: true, giay: 10 }];
const GIAY_MAC_DINH = 10;
const GIAY_VIDEO = 30;
const TIEU_DE_GOI_Y_MAC_DINH = 'Ăn kèm cho ngon?';   // cùng chữ máy chủ dùng khi ô trống (manKhach.js)
const TIEU_DE_TOI_DA = 80;
const THONG_DIEP_TOI_DA = 200;
const MUC = ['① Lúc chọn món', '② Lúc thu xong', '③ Lúc rảnh', '④ Chung', '⑤ Máy đã ghép'];
const docJson = (s) => { try { return JSON.parse(s); } catch { return undefined; } };
const vnd = (n) => (Number(n) || 0).toLocaleString('vi-VN') + 'đ';

export default function CaiDatManKhach() {
  const { user } = useAuth();
  const laChu = user?.role === 'owner';   // chỉ chủ quán tải / xoá ảnh (quản lý vẫn xếp, bật tắt, đổi giây, đổi link)
  const [trang, setTrang] = useState(MAC_DINH);
  const [diaChi, setDiaChi] = useState('');
  const [hienTen, setHienTen] = useState(false);
  const [choChon, setChoChon] = useState(true);   // QUET-2: cho khách tự chọn voucher trên màn khách (thiếu dòng = bật)
  const [goiY, setGoiY] = useState([]);           // MANKHACH-3: mã món gợi ý ăn kèm
  const [tieuDe, setTieuDe] = useState('');
  const [chuDuoiGoiY, setChuDuoiGoiY] = useState('');
  const [hienDiem, setHienDiem] = useState(true);  // thiếu dòng = bật
  const [qrCamOn, setQrCamOn] = useState(true);    // thiếu dòng = bật
  const [mon, setMon] = useState([]);             // menu quầy (GET /products) — tên / giá của mã gợi ý + bảng chọn
  const [moChon, setMoChon] = useState(false);
  const [tim, setTim] = useState('');
  const [may, setMay] = useState([]);
  const [taiLoi, setTaiLoi] = useState(false);   // chưa nạp được cài đặt → KHÔNG cho Lưu (Lưu ghi đè cả danh sách)
  const [dangLuu, setDangLuu] = useState(false);
  const [dangTaiAnh, setDangTaiAnh] = useState(false);   // MANKHACH-2a: đang tải một ảnh lên
  const [loiO, setLoiO] = useState({});   // tai / giay{i} / link{i} / anh{i} / diaChi / luu / may / mon → câu lỗi hiện dưới chỗ đó
  const [coDoi, chup] = useThayDoi({ trang, diaChi, hienTen, choChon, goiY, tieuDe, chuDuoiGoiY, hienDiem, qrCamOn });
  const daLuu = useRef([]);   // danh sách trang máy chủ đang giữ (lần nạp cuối) — để biết ảnh nào bị bỏ sau khi Lưu

  const tai = async () => {
    try {
      const s = (await api.get('/settings')).data || {};
      const ds = docJson(s.man_khach_trang);
      const trangMoi = Array.isArray(ds) ? ds : MAC_DINH;
      const moi = { trang: trangMoi, diaChi: s.man_khach_dia_chi_app || '', hienTen: s.man_khach_hien_ten === '1',
        choChon: s.man_khach_chon_voucher !== '0', goiY: Array.isArray(docJson(s.man_khach_goi_y)) ? docJson(s.man_khach_goi_y) : [],
        tieuDe: s.man_khach_goi_y_tieu_de || '', chuDuoiGoiY: s.man_khach_thong_diep || '', hienDiem: s.man_khach_hien_diem !== '0', qrCamOn: s.man_khach_qr_cam_on !== '0' };
      setTrang(moi.trang); setDiaChi(moi.diaChi); setHienTen(moi.hienTen); setChoChon(moi.choChon);
      setGoiY(moi.goiY); setTieuDe(moi.tieuDe); setChuDuoiGoiY(moi.chuDuoiGoiY); setHienDiem(moi.hienDiem); setQrCamOn(moi.qrCamOn);
      daLuu.current = trangMoi;
      chup(moi);
      setTaiLoi(false); setLoiO({});
    } catch (e) { setTaiLoi(true); setLoiO({ tai: lyDoLoi(e) }); baoLoiTu('tải cài đặt màn khách', e); }
    try { setMay((await manKhachApi.danhSachMay()).may || []); } catch (e) { setLoiO((l) => ({ ...l, may: lyDoLoi(e) })); baoLoiTu('tải danh sách màn đã ghép', e); }
    try { const r = await productsApi.list(); setMon(Array.isArray(r) ? r : r?.data || []); } catch (e) { setLoiO((l) => ({ ...l, mon: lyDoLoi(e) })); baoLoiTu('tải danh sách món', e); }
  };
  useEffect(() => { tai(); }, []);

  const sua = (i, truong, v) => setTrang((cu) => cu.map((t, j) => (j === i ? { ...t, [truong]: v } : t)));
  const doi = (i, d) => setTrang((cu) => { const j = i + d; if (j < 0 || j >= cu.length) return cu; const m = [...cu]; [m[i], m[j]] = [m[j], m[i]]; return m; });
  const them = (loai) => setTrang((cu) => [...cu, { loai, bat: true, giay: loai === 'video' ? GIAY_VIDEO : GIAY_MAC_DINH, ...(loai === 'video' ? { link: '' } : {}) }]);

  /** Chọn tệp ảnh: i = dòng cần ĐỔI ảnh; không có i = THÊM dòng ảnh mới ở cuối. Máy thu nhỏ rồi tải lên; dòng chỉ có hiệu lực sau khi Lưu. */
  const chonAnh = async (tep, i) => {
    if (!tep) return;
    setDangTaiAnh(true);
    try {
      const r = await anhTheApi.tai('mk', i === undefined || trang[i].ma == null ? 'moi' : trang[i].ma, tep, true);
      if (i === undefined) setTrang((cu) => [...cu, { loai: 'anh', bat: true, giay: GIAY_MAC_DINH, ma: r.ma, anh: r.anh }]);
      else setTrang((cu) => cu.map((t, j) => (j === i ? { ...t, ma: r.ma, anh: r.anh } : t)));
    } catch (e) { baoLoiTu('tải ảnh màn khách', e); }
    setDangTaiAnh(false);
  };

  const luu = async () => {
    if (taiLoi) return;   // cùng chốt với nút Lưu chính: chưa nạp được cài đặt thì KHÔNG ghi đè (thanh chưa lưu cũng gọi hàm này)
    const l = { ...kiemGiay(trang), ...kiemMuc(trang) };
    setLoiO(l);
    if (Object.keys(l).length) { baoLoi('Chưa lưu màn khách được', 'Sửa các ô báo đỏ rồi bấm Lưu lại.'); return; }
    setDangLuu(true);
    const bo = maAnhBiXoa(daLuu.current, trang);   // ảnh đã bị bỏ khỏi danh sách → dọn khỏi kho SAU khi Lưu xong (lỗi dọn không làm hỏng lần Lưu, nhưng KHÔNG im lặng)
    try {
      await api.put('/settings', { settings: { man_khach_trang: JSON.stringify(lamSach(trang)), man_khach_dia_chi_app: diaChi.trim(), man_khach_hien_ten: hienTen ? '1' : '0', man_khach_chon_voucher: choChon ? '1' : '0',
        man_khach_goi_y: JSON.stringify(goiY), man_khach_goi_y_tieu_de: tieuDe.trim(), man_khach_thong_diep: chuDuoiGoiY.trim(), man_khach_hien_diem: hienDiem ? '1' : '0', man_khach_qr_cam_on: qrCamOn ? '1' : '0' } });
      baoXong(`Đã lưu màn khách (${trang.filter((t) => t.bat).length} trang đang bật) — màn khách cập nhật trong khoảng một phút`);
      await tai();
      if (bo.length && laChu) {   // quản lý không xoá được ảnh trong kho (chỉ chủ quán) — không gọi để khỏi báo lỗi oan
        const kq = await Promise.allSettled(bo.map((ma) => anhTheApi.xoa('mk', ma)));
        const hong = kq.filter((r) => r.status === 'rejected' && r.reason?.status !== 404).length;
        if (hong) baoLoi(`Đã lưu, nhưng ${hong} ảnh cũ chưa xoá khỏi kho`, 'Không ảnh hưởng màn khách.');
      }
    } catch (e) { setLoiO({ luu: lyDoLoi(e) }); baoLoiTu('lưu màn khách', e); }
    setDangLuu(false);
  };
  const thuHoi = async (m) => {
    if (!window.confirm(`Thu hồi màn “${m.ten}”? Màn này sẽ phải nhập mã ghép mới.`)) return;
    setDangLuu(true);
    try { await manKhachApi.thuHoi(m.id); setMay((cu) => cu.filter((x) => x.id !== m.id)); baoXong(`Đã thu hồi màn “${m.ten}”`); } catch (e) { setLoiO((l) => ({ ...l, may: lyDoLoi(e) })); baoLoiTu('thu hồi màn', e); }
    setDangLuu(false);
  };

  const hang = { display: 'flex', alignItems: 'center', gap: 8, padding: '0.5rem 0', borderTop: '1px solid var(--vien)', flexWrap: 'wrap' };
  const the = { background: 'var(--giay)', border: '1px solid var(--vien)', borderRadius: 12, padding: '0.8rem 1rem', margin: '0 0 1rem', scrollMarginTop: 64 };
  const nut = { minHeight: 44, minWidth: 44 };   // nút bấm ≥ 44px trên máy tính bảng
  const chonTep = (i) => (e) => { const tep = e.target.files?.[0]; e.target.value = ''; chonAnh(tep, i); };
  const theoMa = new Map(mon.map((p) => [p.unique_id, p]));
  const dsChon = moChon ? locMonChon(mon, tim, goiY) : [];
  const congTac = (giaTri, doiGT, chu) => (
    <label style={{ ...hang, fontWeight: 500, minHeight: 44 }}>
      <input type="checkbox" checked={giaTri} onChange={(e) => doiGT(e.target.checked)} style={{ width: 22, height: 22 }} /> {chu}
    </label>
  );
  return (
    <div style={{ maxWidth: '720px', margin: '0 auto' }}>
      <div className="card-title" style={{ margin: '0 0 0.5rem' }}><Monitor className="ic" size="1em" /> Màn khách</div>
      <p style={{ color: 'var(--phu)', fontSize: 13, margin: '0 0 0.8rem' }}>
        Máy tính bảng quay về phía khách: lúc chọn món hiện giỏ + tổng; lúc thu hiện mã QR + món + tổng; lúc rảnh chạy vòng các trang. Ghép máy: mở trang <b>/man-khach</b> trên
        máy tính bảng, nhập mã ở nút “Màn khách” góc màn Bán hàng.
      </p>
      <nav className="mk-cd-nhay" style={{ display: 'flex', gap: 6, flexWrap: 'wrap', margin: '0 0 1rem' }}>
        {MUC.map((m, i) => <a key={i} href={`#mkcd-${i + 1}`} className="btn btn-outline" style={nut}>{m}</a>)}
      </nav>
      <LoiO loi={loiO.tai && `Chưa tải được cài đặt — tải lại trang trước khi sửa: ${loiO.tai}`} />

      <section id="mkcd-1" style={the}>
        <h3 style={{ margin: '0 0 0.5rem' }}>{MUC[0]}</h3>
        {congTac(hienTen, setHienTen, 'Chào tên + hạng khách lúc chọn món, và tên khách lúc thu (chỉ khi nhân viên đã chọn khách; không bao giờ hiện số điện thoại, số dư)')}
        {congTac(hienDiem, setHienDiem, 'Hiện điểm: “Đơn này bạn được N điểm” lúc chọn món (số máy chủ tính đúng như lúc ghi đơn; khách còn quà chào mừng thì không hiện) và điểm đã cộng lúc cảm ơn')}
        <div style={{ ...hang, flexDirection: 'column', alignItems: 'stretch' }}>
          <label style={{ fontWeight: 600 }}>Gợi ý ăn kèm (tối đa {GOI_Y_TOI_DA} món — chỉ để khách xem; món tắt bán / hết hàng tự ẩn)</label>
          <input className="input" maxLength={TIEU_DE_TOI_DA} placeholder={TIEU_DE_GOI_Y_MAC_DINH} value={tieuDe} onChange={(e) => setTieuDe(e.target.value)} aria-label="Tiêu đề gợi ý" style={nut} />
          {goiY.map((ma, i) => (
            <div key={ma} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <div style={{ flex: 1 }}>{tenGoiY(theoMa.get(ma), ma, mon.length > 0)} {theoMa.get(ma) && <span style={{ color: 'var(--phu)' }}>· {vnd(theoMa.get(ma).la_topping ? theoMa.get(ma).gia_ban_rieng : theoMa.get(ma).price)}</span>}
                {goiYKhongHien(theoMa.get(ma), mon.length > 0) && <span style={{ color: 'var(--phu)' }}> — đang không hiện trên màn khách (tắt bán / nhóm ẩn ở quầy)</span>}</div>
              <button className="btn btn-outline" style={nut} onClick={() => setGoiY((cu) => doiChoGoiY(cu, i, -1))} aria-label="Lên"><ArrowUp size={16} /></button>
              <button className="btn btn-outline" style={nut} onClick={() => setGoiY((cu) => doiChoGoiY(cu, i, 1))} aria-label="Xuống"><ArrowDown size={16} /></button>
              <button className="btn btn-outline" style={nut} onClick={() => setGoiY((cu) => boGoiY(cu, ma))} aria-label="Bỏ"><X size={16} /></button>
            </div>
          ))}
          {goiY.length < GOI_Y_TOI_DA && !moChon && (
            <button className="btn btn-outline" style={nut} onClick={() => { setMoChon(true); setTim(''); }}><Plus size={16} /> Thêm món (còn {GOI_Y_TOI_DA - goiY.length} chỗ)</button>
          )}
          {moChon && (
            <div style={{ border: '1px solid var(--vien)', borderRadius: 10, padding: 8 }}>
              <div style={{ display: 'flex', gap: 6 }}>
                <input className="input" style={{ flex: 1, ...nut }} placeholder="Tìm món…" value={tim} onChange={(e) => setTim(e.target.value)} autoFocus />
                <button className="btn btn-outline" style={nut} onClick={() => setMoChon(false)} aria-label="Đóng"><X size={16} /></button>
              </div>
              <div style={{ maxHeight: 260, overflowY: 'auto' }}>
                {dsChon.map((m) => (
                  <button key={m.key} className="btn btn-outline" style={{ ...nut, width: '100%', justifyContent: 'space-between', marginTop: 6 }}
                    onClick={() => { setGoiY((cu) => themGoiY(cu, m.key)); setMoChon(false); }}><span>{m.ten}</span><span>{vnd(m.gia)}</span></button>
                ))}
                {!dsChon.length && <div style={{ color: 'var(--phu)', padding: 8 }}>Không có món đang bán khớp ô tìm.</div>}
              </div>
            </div>
          )}
          <LoiO loi={loiO.mon} />
        </div>
        <div style={{ ...hang, flexDirection: 'column', alignItems: 'stretch' }}>
          <label style={{ fontWeight: 600 }}>Thông điệp dưới gợi ý (để trống = không hiện)</label>
          <textarea className="input" maxLength={THONG_DIEP_TOI_DA} rows={2} value={chuDuoiGoiY} onChange={(e) => setChuDuoiGoiY(e.target.value)} aria-label="Thông điệp" />
        </div>
      </section>

      <section id="mkcd-2" style={the}>
        <h3 style={{ margin: '0 0 0.5rem' }}>{MUC[1]}</h3>
        {congTac(qrCamOn, setQrCamOn, 'QR nhận điểm cho khách lẻ: màn cảm ơn hiện mã QR mở App kèm mã của đơn (tắt: chỉ hiện mã số). Đơn còn tiền thừa không bao giờ hiện mã')}
        <div style={{ ...hang, flexDirection: 'column', alignItems: 'stretch' }}>
          <label style={{ fontWeight: 600 }}>Địa chỉ App khách (QR nhận điểm lúc cảm ơn + trang “QR tải App” lúc rảnh)</label>
          <input className="input" maxLength={300} placeholder="https://…" value={diaChi} onChange={(e) => setDiaChi(e.target.value)} style={nut} />
        </div>
      </section>

      <section id="mkcd-3" style={the}>
        <h3 style={{ margin: '0 0 0.5rem' }}>{MUC[2]}</h3>
        <div style={{ fontWeight: 600 }}>Các trang lúc rảnh (chạy từ trên xuống, hết vòng quay lại đầu)</div>
        <div style={{ color: 'var(--phu)', fontSize: '0.9rem', margin: '0.25rem 0 0.5rem' }}>Áo dịp lễ: đổi ở App khách hàng (trang quản trị › Áo App). Màn khách tự mặc theo trong khoảng một phút.</div>
        {trang.map((t, i) => (
          <div key={i} style={hang}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 4, minWidth: 90, minHeight: 44 }}>
              <input type="checkbox" checked={!!t.bat} onChange={(e) => sua(i, 'bat', e.target.checked)} /> Bật
            </label>
            {t.loai === 'anh' && t.anh && <img src={t.anh} alt="" style={{ width: 64, height: 48, objectFit: 'contain', background: 'var(--kem)', borderRadius: 6 }} />}
            <div style={{ flex: '1 1 220px', fontWeight: 500 }}>{LOAI[t.loai] || t.loai}</div>
            <input type="number" className="input" style={{ width: 80, ...nut }} min={3} max={120} value={t.giay} onChange={(e) => sua(i, 'giay', e.target.value)} aria-label="Số giây" /> giây
            <div style={{ flexBasis: '100%' }}><LoiO loi={loiO[`giay${i}`]} /></div>
            <button className="btn btn-outline" style={nut} onClick={() => doi(i, -1)} disabled={dangTaiAnh} aria-label="Lên"><ArrowUp size={14} /></button>
            <button className="btn btn-outline" style={nut} onClick={() => doi(i, 1)} disabled={dangTaiAnh} aria-label="Xuống"><ArrowDown size={14} /></button>
            <button className="btn btn-outline" style={nut} onClick={() => setTrang((cu) => cu.filter((_, j) => j !== i))} disabled={dangTaiAnh} aria-label="Xoá"><Trash2 size={14} /></button>
            {(t.loai === 'chu' || t.loai === 'qr_app') && (
              <div style={{ flexBasis: '100%', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <input className="input" style={{ flex: '1 1 200px' }} maxLength={80} placeholder="Tiêu đề" value={t.tieu_de || ''} onChange={(e) => sua(i, 'tieu_de', e.target.value)} />
                <textarea className="input" style={{ flex: '2 1 300px' }} maxLength={500} rows={2} placeholder="Nội dung" value={t.noi_dung || ''} onChange={(e) => sua(i, 'noi_dung', e.target.value)} />
              </div>
            )}
            {t.loai === 'anh' && laChu && (
              <div style={{ flexBasis: '100%' }}>
                <label className="btn btn-outline" style={{ cursor: dangTaiAnh ? 'wait' : 'pointer', ...nut }}>
                  <ImagePlus size={14} /> {dangTaiAnh ? 'Đang tải…' : 'Đổi ảnh'}
                  <input type="file" accept="image/*" hidden disabled={dangTaiAnh} onChange={chonTep(i)} />
                </label>
                <div style={{ color: 'var(--phu)', fontSize: 12 }}>Ảnh mới thay ngay khi chọn (màn khách thấy luôn, không chờ bấm Lưu)</div>
                <LoiO loi={loiO[`anh${i}`]} />
              </div>
            )}
            {t.loai === 'anh' && !laChu && <LoiO loi={loiO[`anh${i}`]} />}
            {t.loai === 'video' && (
              <div style={{ flexBasis: '100%' }}>
                <input className="input" style={{ width: '100%' }} maxLength={300} placeholder="Dán link YouTube (https://youtu.be/… hoặc https://www.youtube.com/watch?v=…)" value={t.link || ''} onChange={(e) => sua(i, 'link', e.target.value)} aria-label="Link YouTube" />
                <div style={{ color: 'var(--phu)', fontSize: 12 }}>Luôn tắt tiếng · video dài hơn số giây thì cắt, ngắn hơn thì chạy lại từ đầu</div>
                <LoiO loi={loiO[`link${i}`]} />
              </div>
            )}
          </div>
        ))}
        <div style={{ ...hang, gap: 6 }}>
          <Plus size={14} />
          {['menu', 'flash', 'qr_app', 'chu'].map((l) => <button key={l} className="btn btn-outline" style={nut} onClick={() => them(l)}>{LOAI[l].split(' (')[0]}</button>)}
          {laChu && (
            <label className="btn btn-outline" style={{ cursor: dangTaiAnh ? 'wait' : 'pointer', ...nut }}>
              <ImagePlus size={14} /> {dangTaiAnh ? 'Đang tải…' : 'Ảnh'}
              <input type="file" accept="image/*" hidden disabled={dangTaiAnh} onChange={chonTep(undefined)} />
            </label>
          )}
          <button className="btn btn-outline" style={nut} onClick={() => them('video')}><Video size={14} /> Video</button>
        </div>
      </section>

      <section id="mkcd-4" style={the}>
        <h3 style={{ margin: '0 0 0.5rem' }}>{MUC[3]}</h3>
        {congTac(choChon, setChoChon, 'Cho khách tự chọn voucher trên màn khách (tắt: màn khách chỉ hiện voucher nhân viên đã áp)')}
      </section>

      <section id="mkcd-5" style={the}>
        <h3 style={{ margin: '0 0 0.5rem' }}>{MUC[4]}</h3>
        <LoiO loi={loiO.may} />
        {may.length === 0 && <div style={{ color: 'var(--phu)', padding: '0.5rem 0' }}>Chưa ghép màn nào.</div>}
        {may.map((m) => (
          <div key={m.id} style={hang}>
            <div style={{ flex: 1 }}>{m.ten} <span style={{ color: 'var(--phu)', fontSize: 12 }}>· ghép lúc {String(m.tao_luc).replace('T', ' ')}</span></div>
            <button className="btn btn-outline" style={nut} disabled={dangLuu} onClick={() => thuHoi(m)}>Thu hồi</button>
          </div>
        ))}
      </section>

      {!coDoi && (   /* có thay đổi chưa lưu → thanh ThanhLuu (dính đáy, BAO-1b) thay chỗ này — một nút Lưu ở đáy, không hai lớp chồng nhau */
        <div style={{ position: 'sticky', bottom: 0, background: 'var(--giay)', padding: '0.6rem 0', borderTop: '1px solid var(--vien)', zIndex: 2 }}>
          <button className="btn btn-primary" style={{ ...nut, width: '100%' }} onClick={luu} disabled={dangLuu || taiLoi}><Save size={16} /> {dangLuu ? 'Đang lưu…' : 'Lưu'}</button>
        </div>
      )}
      <LoiO loi={loiO.luu} />
      <ThanhLuu id="man-khach" coDoi={coDoi} dangLuu={dangLuu} onLuu={luu} onBo={tai} />
    </div>
  );
}
