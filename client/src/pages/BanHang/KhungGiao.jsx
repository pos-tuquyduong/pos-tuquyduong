/**
 * GIAO-1 — khung "Mang đi / tại quán | Giao hàng · Ahamove" trong giỏ (đặc tả 24.10 mục 15). Máy chủ hỏi Ahamove; màn hình KHÔNG gửi số phí:
 * chỉ gửi mã báo phí (`ma_bao_phi`) + người nhận. Ô địa chỉ theo cách máy chủ báo (cai-dat → ahamove.goi_y):
 *   cách 1 — gợi ý Ahamove: gõ → chọn một gợi ý (không nhận chữ tự do);
 *   cách 2 — chưa có khoá gợi ý: gõ chữ → "Tính phí" → máy hiện "Cách quán X km · phí" → nhân viên bấm "Đúng địa chỉ" mới gắn phí
 *   (GIAO-LOI-1: bỏ dòng lặp chữ địa chỉ Ahamove trả — khoảng cách mới là thứ để đối chiếu).
 * SO-DIA-CHI-1 ("Từ dùng chung", chủ quán 08.12): khách có sổ địa chỉ → hàng chip; chọn một → điền chữ + phường + ghi chú cho shipper (ghi chú sửa
 *   được cho riêng đơn, sổ không đổi), "Tính phí" gửi `dia_chi_id` (máy chủ ghép chuỗi từ sổ, mã vị trí ĐẦU). Thứ tự: dòng vị trí (khoá, chỉ xem) →
 *   Số nhà, ngõ / ngách, tên đường → Phường / Xã (CHỈ khi không có vị trí) → Ghi chú cho shipper. Sửa chữ / phường của địa chỉ đã chọn = gõ tay
 *   (đường cũ). Mã vị trí KHÔNG BAO GIỜ hiện làm chữ (diaChiHien); sau "Tính phí" ô chữ giữ nguyên chữ nhân viên gõ.
 * Chưa gắn phí thì khối thu tiền ẩn (BanHangMoi).
 */
import { useEffect, useRef, useState } from 'react';
import { giaoHangApi, soDiaChiApi } from '../../utils/api';
import { BIEU_TUONG, CHU_TOI_THIEU, VI_TRI_CHU, XEM_BAN_DO, diaChiHien, ngheSoDoi } from '../../utils/diaChi';
import '../../components/theKhach.css';   // .dc-chips / .dc-khoa dùng chung với thẻ khách

const vnd = (n) => (Number(n) || 0).toLocaleString('vi-VN') + 'đ';
const DO_TRE_GOI_Y_MS = 350;

export default function KhungGiao({ bat, onBat, giao, onGiao, khach }) {
  const [ahamove, setAhamove] = useState(null);           // { da_cai, goi_y }
  const [ten, setTen] = useState('');
  const [sdt, setSdt] = useState('');
  const [ghiChu, setGhiChu] = useState('');
  const [chu, setChu] = useState('');
  const [phuong, setPhuong] = useState('');
  const [so, setSo] = useState([]);                       // sổ địa chỉ của khách (cửa quầy — không mã vị trí)
  const [dc, setDc] = useState(null);                     // địa chỉ của sổ đang chọn | null = gõ tay
  const [goiY, setGoiY] = useState([]);
  const [chon, setChon] = useState(null);                 // gợi ý đã chọn { ma, dia_chi }
  const [cho, setCho] = useState(null);                   // báo phí chờ xác nhận (cách 2)
  const [dangTinh, setDangTinh] = useState(false);
  const [loi, setLoi] = useState('');
  const luot = useRef(0);
  const [lanTai, setLanTai] = useState(0);              // thẻ khách sửa sổ → tải lại
  const daGo = useRef(false);                            // nhân viên đã chọn chip / gõ → sổ về sau KHÔNG tự chọn đè (soát lần 2)
  const dcRef = useRef(null);                            // địa chỉ đang chọn, đọc được trong lời hứa tải sổ
  const suaGc = useRef(false);                           // nhân viên sửa ghi chú cho RIÊNG đơn → sổ đổi không ghi đè (soát lần 3)

  useEffect(() => {
    if (bat && !ahamove) giaoHangApi.caiDat().then((r) => setAhamove(r.ahamove)).catch((e) => setLoi(e.message || 'Không tải được cài đặt giao'));
  }, [bat, ahamove]);
  useEffect(() => { if (bat && khach) { setTen((t) => t || khach.name || ''); setSdt((s) => s || khach.phone || ''); } }, [bat, khach]);
  // Sổ địa chỉ của khách: tải khi bật giao + mỗi lần thẻ khách (cùng khách) sửa sổ. Bật giao lại / đổi khách = làm mới (cờ đặt lại). Địa chỉ mặc định
  // chỉ tự chọn khi nhân viên CHƯA chọn / gõ gì; đang chọn một địa chỉ mà sổ đổi chính địa chỉ đó → capNhatDc.
  useEffect(() => { daGo.current = false; suaGc.current = false; dcRef.current = null; setSo([]); setDc(null); }, [bat, khach?.phone]);
  useEffect(() => ngheSoDoi((s) => { if (s === khach?.phone) setLanTai((n) => n + 1); }), [khach?.phone]);
  useEffect(() => {
    if (!bat || !khach?.phone) return undefined;
    let con = true;
    soDiaChiApi.ds(khach.phone).then((r) => {
      if (!con) return;
      const ds = r.data || [];
      setSo(ds);
      const dang = dcRef.current && ds.find((d) => d.id === dcRef.current.id);
      if (dang) capNhatDc(dang);
      else if (!daGo.current) { const md = ds.find((d) => d.mac_dinh); if (md) chonSo(md, false); }
    }).catch((e) => { if (con && e?.code !== 'KHACH_KHONG_TON_TAI') setLoi(`Chưa tải được sổ địa chỉ — vẫn gõ tay được (${e.message || 'lỗi mạng'})`); });
    return () => { con = false; };
  }, [bat, khach?.phone, lanTai]);   // eslint-disable-line react-hooks/exhaustive-deps -- chỉ theo khách + lần tải
  // Người nhận / ghi chú đổi sau khi đã gắn phí → cập nhật thân gửi (không đổi phí, không hỏi lại máy chủ)
  useEffect(() => {
    if (giao && (giao.ten !== ten || giao.sdt !== sdt || giao.ghi_chu !== ghiChu)) onGiao({ ...giao, ten, sdt, ghi_chu: ghiChu });
  }, [ten, sdt, ghiChu]);   // eslint-disable-line react-hooks/exhaustive-deps -- chỉ theo ô nhập

  const goTay = (dc ? '' : [chu.trim(), phuong.trim()].filter(Boolean).join(', '));
  useEffect(() => {
    if (!ahamove?.goi_y || dc || chon || chu.trim().length < 2) { setGoiY([]); return undefined; }
    const l = ++luot.current;
    const h = setTimeout(() => {
      giaoHangApi.diaChi(chu.trim()).then((r) => { if (luot.current === l) setGoiY(r.goi_y || []); }).catch(() => {});
    }, DO_TRE_GOI_Y_MS);
    return () => clearTimeout(h);
  }, [chu, chon, ahamove, dc]);

  const gan = (r) => { setCho(null); onGiao({ ma_bao_phi: r.ma_bao_phi, phi: r.phi, km: r.km, dia_chi: r.dia_chi, ten, sdt, ghi_chu: ghiChu }); };
  const boPhi = () => { setCho(null); if (giao) onGiao(null); };
  function chonSo(d, tay = true) {
    if (tay) daGo.current = true;
    suaGc.current = false;
    dcRef.current = d; setDc(d); setChu(d ? diaChiHien(d.chu) : ''); setPhuong(d?.phuong || ''); setGhiChu(d?.ghi_chu || ''); setChon(null); boPhi();
  }
  // Sổ đổi CHÍNH địa chỉ đang chọn (thẻ khách sửa): chữ / phường đổi → điền lại + bỏ phí (phí tính theo chuỗi cũ); ghi chú chỉ theo sổ khi nhân viên
  // chưa sửa cho riêng đơn; chỉ đổi ghi chú / tên → phí giữ.
  function capNhatDc(d) {
    const doiCho = d.chu !== dcRef.current.chu || d.phuong !== dcRef.current.phuong;
    dcRef.current = d; setDc(d);
    if (doiCho) { setChu(diaChiHien(d.chu)); setPhuong(d.phuong || ''); boPhi(); }
    if (!suaGc.current) setGhiChu(d.ghi_chu || '');
  }
  const goTayLai = () => { daGo.current = true; dcRef.current = null; setDc(null); };
  const doiChu = (v) => { setChu(v); goTayLai(); setChon(null); boPhi(); };          // sửa chữ của địa chỉ đã chọn = gõ tay
  const doiPhuong = (v) => { setPhuong(v); goTayLai(); boPhi(); };
  const tinhPhi = async () => {
    setLoi(''); setDangTinh(true);
    try {
      const r = await giaoHangApi.baoPhi(dc ? { dia_chi_id: dc.id } : ahamove?.goi_y ? { ma_goi_y: chon?.ma } : { dia_chi: goTay });
      if (r.can_xac_nhan) setCho(r); else gan(r);   // ô chữ giữ chữ nhân viên gõ — chuỗi máy chủ (mã ĐẦU) không hiện lại
    } catch (e) { setLoi(e.message || 'Không tính được phí'); }
    finally { setDangTinh(false); }
  };
  const tat = () => { onBat(false); onGiao(null); setCho(null); };
  const duTinh = dc ? true : ahamove?.goi_y ? !!chon : goTay.length >= CHU_TOI_THIEU;

  return (
    <div className="bh-chan-gio">
      <div className="bh-to" style={{ padding: '0 0.9rem' }}>
        <button className={`bh-nut ${bat ? 'bh-phu' : ''}`} onClick={tat}>Mang đi / tại quán</button>
        <button className={`bh-nut ${bat ? '' : 'bh-phu'}`} onClick={() => onBat(true)}>Giao hàng · Ahamove</button>
      </div>
      {bat && (
        <div className="bh-giao">
          {ahamove && !ahamove.da_cai && <div className="bh-loi-nho">Chưa cài Ahamove — báo chủ quán (Cài đặt → Giao hàng)</div>}
          <input value={sdt} onChange={(e) => setSdt(e.target.value.replace(/[^\d]/g, '').slice(0, 11))} placeholder="SĐT người nhận" inputMode="tel" />
          <input value={ten} onChange={(e) => setTen(e.target.value.slice(0, 100))} placeholder="Tên người nhận" />
          {so.length > 0 && (
            <div className="dc-chips">
              {so.map((d) => <button key={d.id} type="button" className={`chip ${dc?.id === d.id ? 'on' : ''}`} onClick={() => chonSo(d)}>{BIEU_TUONG[d.ten] || '📍'} {d.ten}</button>)}
              <button type="button" className={`chip ${dc ? '' : 'on'}`} onClick={() => chonSo(null)}>＋ Địa chỉ khác</button>
            </div>
          )}
          {dc?.co_vi_tri && (
            <div className="dc-khoa">📍 {VI_TRI_CHU}{dc.ban_do && <> · <a className="dc-bd" href={dc.ban_do} target="_blank" rel="noreferrer">{XEM_BAN_DO}</a></>}</div>
          )}
          <div style={{ position: 'relative' }}>
            <input value={chon ? diaChiHien(chon.dia_chi) : chu} onChange={(e) => doiChu(e.target.value.slice(0, 200))} aria-label="Số nhà, ngõ / ngách, tên đường"
              placeholder={ahamove?.goi_y && !dc ? 'Gõ địa chỉ rồi chọn trong gợi ý Ahamove' : 'Số nhà, ngõ / ngách, tên đường'} />
            {goiY.length > 0 && (
              <div className="bh-goi-y">
                {goiY.map((g) => <button key={g.ma} onClick={() => { setChon(g); setGoiY([]); if (giao) onGiao(null); }}>{diaChiHien(g.dia_chi)}</button>)}
              </div>
            )}
          </div>
          {!dc?.co_vi_tri && !ahamove?.goi_y && (
            <input value={phuong} onChange={(e) => doiPhuong(e.target.value.slice(0, 60))} aria-label="Phường / Xã" placeholder="Phường / Xã" />
          )}
          <input value={ghiChu} onChange={(e) => { daGo.current = true; suaGc.current = true; setGhiChu(e.target.value.slice(0, 300)); }} aria-label="Ghi chú cho shipper" placeholder="Ghi chú cho shipper — VD: Toà B tầng 5, gọi trước khi tới" />
          {loi && <div className="bh-loi-nho">{loi}</div>}
          {cho && (
            <div className="bh-bao bh-thieu">
              Cách quán <b>{cho.km} km</b> · {vnd(cho.phi)}
              <div className="bh-to" style={{ marginTop: 6 }}>
                <button className="bh-nut bh-xanh" onClick={() => gan(cho)}>Đúng địa chỉ</button>
                <button className="bh-nut bh-phu" onClick={() => setCho(null)}>Sửa lại</button>
              </div>
            </div>
          )}
          {giao ? (
            <div className="bh-tien-dong"><span>Phí giao Ahamove · {giao.km} km</span><span><b>{vnd(giao.phi)}</b> <button className="bh-nut-nho" onClick={() => onGiao(null)}>Tính lại</button></span></div>
          ) : !cho && (
            <button className="bh-nut bh-lon" disabled={dangTinh || !ahamove?.da_cai || !duTinh} onClick={tinhPhi}>
              {dangTinh ? 'Đang hỏi Ahamove…' : 'Tính phí'}
            </button>
          )}
          {!giao && <div className="bh-ghi-chu-ngu">Tính phí xong mới thu tiền được. Phí giao là dòng riêng — không giảm hạng, không áp mã, không tích điểm.</div>}
        </div>
      )}
    </div>
  );
}
