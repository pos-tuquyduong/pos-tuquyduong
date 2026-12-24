/**
 * P17 — màn Trạm in (/tram-in). Mọi người bán hàng: xem lệnh in (lỗi ở trên cùng — GIỮ tới khi lệnh in lại in xong), in lại,
 * "In bằng máy này" khi trạm tắt, tạm dừng / in tiếp đơn App. Chủ quán: tạo / thu hồi khoá trạm (PIN), chế độ 2 / 3 máy, địa chỉ máy in,
 * tải bộ cài. Máy chủ kiểm quyền từng cửa (server/routes/in.js) — màn này chỉ ẩn nút cho gọn.
 */
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, ordersApi, inTramApi } from '../../utils/api';
import { useAuth } from '../../contexts/AuthContext';
import NutLui from '../../components/NutLui';   // DT-LUI-1
import HoiPin from '../../components/HoiPin';   // QUYEN-THEM-1 luật 8: quản lý chưa có PIN duyệt → đặt ngay
import { getLogo } from '../../utils/logoCache';
import InvoicePrint from '../../components/InvoicePrint';
import { baoXong, baoLoi, lyDoLoi } from '../../components/thongBaoKho.js';
import { dangInLai, lenhDaIn, lyCuaLenh, lenhChoCuaDon, donChoIn, TEN_NGAN } from '../../utils/tramIn';
import { docBoIn } from '../../utils/inPhieu';
import { MacMayIn, gopIpKhiLuu } from './MayInMac';
import { DaXong } from './DaXong';   // TRAM-GON-1
import { HocKhoCach } from './HocKhoCach';   // TRAM-HOC-2
import NutTamDungTram from './NutTamDungTram';   // TAM-DUNG-BH-2

const NHIP_MS = 5000;
const TEN_LOAI = { bill: 'Bill', tem: 'Tem', pha_che: 'Phiếu pha chế' };   // loại tờ — mỗi loại một nút In thử
const TEN_TO = { ...TEN_LOAI, hoc_kho: TEN_NGAN.hoc_kho };   // TRAM-GON-1: tên mọi loại lệnh hiện ở danh sách (học khổ không có nút In thử riêng)
const TEN_TT = { cho: 'Chờ in', dang_in: 'Đang in', loi: 'LỖI', da_in: 'Đã in', in_tay: 'In bằng máy quầy', bo: 'Đã in lại / bỏ' };
const TEN_LOI = { het_giay: 'hết giấy', ket_giay: 'kẹt giấy', nap_mo: 'nắp mở', loi: 'máy báo lỗi', mat_ket_noi: 'mất kết nối', MAT_KET_NOI: 'trạm mất kết nối khi đang in', DON_DA_XOA: 'đơn đã xoá', THU_QUA_HAN: 'tờ in thử chờ quá lâu — đã bỏ, bấm In thử lại' };
const TEN_MAY = { bill: 'Máy bill', tem: 'Máy tem', pc: 'Máy phiếu pha chế' };
const MAU_TT = { loi: '#dc2626', cho: '#ca8a04', dang_in: '#2563eb' };

const o = { border: '1px solid #e2e8f0', borderRadius: 10, padding: 12, marginBottom: 12, background: '#fff' };
const nut = (mau = '#3b82f6') => ({ border: 'none', borderRadius: 8, padding: '8px 14px', fontWeight: 700, cursor: 'pointer', background: mau, color: '#fff' });

export default function TramIn() {
  const { user, hasPermission } = useAuth();
  const chuQuan = hasPermission('qt_may_in');   // QUYEN-THEM-1: chủ quán hoặc quản lý được trao "Cài đặt máy in, trạm in" (máy chủ in.js cùng mã)
  const [ds, setDs] = useState([]);
  const [tt, setTt] = useState(null);
  const [ban, setBan] = useState(false);
  const [inMay, setInMay] = useState(null);   // { order, settings, loai, inLai, ly, cho } → InvoicePrint qua trình duyệt
  const [moCach, setMoCach] = useState(false);   // TRAM-HOC-2: dòng gập "Thử cách khác"
  const [hoiXong, setHoiXong] = useState(null);   // { orderId, code, cho, daIn } → hỏi "đã ra giấy chưa" trước khi đánh dấu

  const tai = useCallback(async () => {
    try {
      const r = await inTramApi.ds();
      setDs(r.lenh || []);
      setTt(r.tom_tat || null);
    } catch (e) { baoLoi('Không tải được danh sách lệnh in', lyDoLoi(e)); }
  }, []);
  useEffect(() => {
    tai();
    const h = setInterval(tai, NHIP_MS);
    return () => clearInterval(h);
  }, [tai]);

  const lam = async (viec, xong) => {
    if (ban) return;
    setBan(true);
    try { await viec(); if (xong) baoXong(xong); } catch (e) { baoLoi('Chưa làm được', lyDoLoi(e)); }
    setBan(false);
    tai();
  };

  // B3: trạm tắt / máy lỗi → in đơn bằng máy này: mở hộp in với ĐÚNG các tờ + ly của lệnh chờ / lỗi (lệnh in lại hoặc lỗi → có "IN LẠI · LẦN n").
  // Hộp in xong → HỎI "đã ra giấy đủ chưa" (trình duyệt không phân biệt in và huỷ) → mới đánh dấu in_tay ĐÚNG các lệnh đã in (lenhDaIn).
  // Đóng hộp in / huỷ / bỏ chọn tờ → lệnh vẫn chờ trạm (lệnh in không bao giờ mất).
  const inBangMayNay = (orderId) => lam(async () => {
    const cho = lenhChoCuaDon(ds, orderId);   // LAM-LAI-1: không gồm lệnh làm lại (tờ riêng — chờ trạm)
    const [order, st, logo] = await Promise.all([ordersApi.get(orderId), api.get('/settings'), getLogo()]);
    setInMay({ order, settings: { ...(st.data || {}), ...(logo ? { store_logo: logo } : {}) }, cho,
      loai: [...new Set(cho.map((l) => l.loai))], inLai: cho.some((l) => l.in_lai || l.trang_thai === 'loi'), ly: lyCuaLenh(cho) });
  });
  const danhDauDaIn = () => lam(async () => {
    const ids = lenhDaIn(hoiXong.cho, hoiXong.daIn);
    if (!ids.length) { baoXong('Không có lệnh nào trùng với tờ đã in — các lệnh vẫn chờ trạm'); return; }
    const r = await inTramApi.inTay(hoiXong.orderId, ids);
    if (r.so_lenh < ids.length) baoLoi('Trạm đã nhận in một phần đơn này trong lúc bạn in bằng máy này — xem kẻo có hai bản', hoiXong.code);
    else baoXong(`Đã đánh dấu ${r.so_lenh} lệnh in bằng máy này`);
  }).finally(() => { setHoiXong(null); setInMay(null); });

  const loi = ds.filter((l) => l.trang_thai === 'loi');
  const dangMo = ds.filter((l) => l.trang_thai === 'cho' || l.trang_thai === 'dang_in');
  const xong = ds.filter((l) => !['loi', 'cho', 'dang_in'].includes(l.trang_thai));
  const donCho = donChoIn(ds).filter((l) => l.nguon !== 'thu');   // lệnh thử: không có đơn để in bằng máy này

  const dong = (l) => (
    <tr key={l.id} style={{ borderTop: '1px solid #f1f5f9' }}>
      <td>{l.nguon === 'thu' ? <b style={{ color: '#0f766e' }}>In thử</b> : (l.code || `#${l.order_id}`)}{l.nguon === 'app' && <b style={{ color: '#7c3aed' }}> · App</b>}</td>
      <td>{TEN_TO[l.loai]}{l.loai === 'tem' && l.to_so > 0 ? ` ly ${l.to_so}` : ''}{l.to_so < 0 ? ' · Làm lại' : ''}{l.loai === 'bill' && l.so_lien > 1 ? ` ×${l.so_lien}` : ''}{l.in_lai ? ' · in lại' : ''}</td>
      <td style={{ color: MAU_TT[l.trang_thai] || '#64748b', fontWeight: 700 }}>{TEN_TT[l.trang_thai] || l.trang_thai}{l.ma_loi ? ` — ${TEN_LOI[l.ma_loi] || l.ma_loi}` : ''}{dangInLai(l) ? ' · đang in lại' : ''}</td>
      <td style={{ fontSize: 12, color: '#64748b' }}>{(l.xong_luc || l.tao_luc || '').slice(11, 16)} {l.xu_ly_boi || l.tao_boi}</td>
      <td style={{ textAlign: 'right' }}>
        {tt?.bat && ['loi', 'da_in', 'in_tay'].includes(l.trang_thai) && !dangInLai(l) && (
          <button style={nut(l.trang_thai === 'loi' ? '#dc2626' : '#64748b')} disabled={ban}
            onClick={() => lam(() => inTramApi.inLai(l.id), `Đã gửi in lại ${TEN_TO[l.loai].toLowerCase()} ${l.code || ''}`)}>In lại</button>
        )}
      </td>
    </tr>
  );
  const bang = (dsLenh) => (
    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}><tbody>{dsLenh.map(dong)}</tbody></table>
  );

  if (tt && !tt.bat && !chuQuan && !ds.some((l) => ['cho', 'loi'].includes(l.trang_thai))) {
    return <div style={{ padding: 16 }}><div className="tieu-de-hang" style={{ marginBottom: 12 }}><NutLui den="/" ten="màn trước" veTruoc /></div><div style={o}>Quán chưa bật trạm in — bấm In ở màn Bán hàng sẽ in qua trình duyệt như cũ.</div></div>;
  }

  return (
    <div style={{ padding: 16, maxWidth: 900, margin: '0 auto' }}>
      <div className="tieu-de-hang"><NutLui den="/" ten="màn trước" veTruoc /><h2 style={{ margin: 0 }}>Trạm in</h2></div>

      {tt?.bat && (
        <div style={o}>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
            <b style={{ color: tt.tram_song ? '#15803d' : '#ca8a04' }}>{tt.tram_song ? '● Trạm đang chạy' : '● Trạm đang tắt'}</b>
            {Object.entries(tt.may || {}).map(([k, v]) => (
              <span key={k} style={{ color: v === 'san_sang' ? '#15803d' : '#dc2626' }}>{TEN_MAY[k] || k}: {v === 'san_sang' ? 'sẵn sàng' : TEN_LOI[v] || v}</span>
            ))}
            {tt.bao_luc && <span style={{ fontSize: 12, color: '#64748b' }}>báo lúc {tt.bao_luc.slice(11, 19)}</span>}
          </div>
          <div style={{ marginTop: 10, display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            <NutTamDungTram dung={!!tt.tam_dung_app} soCho={tt.so_app_cho} ban={ban} lam={lam} />   {/* TAM-DUNG-BH-2: một nút hai dòng như Bán hàng */}
          </div>
        </div>
      )}

      {tt?.bat && (
        <div style={o}>
          <b>In thử</b> <span style={{ fontSize: 13, color: '#64748b' }}>— ra tờ mẫu "IN THỬ — KHÔNG PHẢI ĐƠN" để thử máy; không tạo đơn, không tính tiền</span>
          <div style={{ marginTop: 8, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {Object.keys(TEN_LOAI).map((loai) => (
              <button key={loai} style={nut('#0f766e')} disabled={ban}
                onClick={() => lam(() => inTramApi.thu(loai), `Đã gửi in thử ${TEN_LOAI[loai].toLowerCase()}`)}>In thử {TEN_LOAI[loai].toLowerCase()}</button>
            ))}
          </div>
          {/* TRAM-GON-1: học khe máy tem — chỉ khi người bấm; trạm cũ (chưa báo hỗ trợ) → nút mờ */}
          <div style={{ marginTop: 10, display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
            <button style={{ ...nut('#0f766e'), opacity: tt.hoc_kho ? 1 : 0.5 }} disabled={ban || !tt.hoc_kho}
              onClick={() => lam(() => inTramApi.thu('hoc_kho'), 'Đã gửi lệnh học khổ tem — máy tem sẽ chạy vài tem trắng')}>Học lại khổ tem</button>
            <span style={{ fontSize: 13, color: '#64748b', flex: '1 1 220px' }}>Dùng khi thay cuộn tem, hoặc tem in lệch / chạy thừa tem trắng. Máy sẽ chạy ra vài tem trắng — xé bỏ.</span>
          </div>
          {!tt.hoc_kho && <div style={{ fontSize: 13, color: '#ca8a04', marginTop: 4 }}>Cần cài lại trạm in để dùng nút này (Trạm in › Cài đặt trạm in › tải bộ cài)</div>}
          <HocKhoCach hien={tt.hoc_kho_cach} mo={moCach} doiMo={() => setMoCach(!moCach)} ban={ban}
            gui={(c) => lam(() => inTramApi.hocKho(c.cach), `Đã gửi ${c.ten} — nhìn máy tem`)} />
        </div>
      )}

      {loi.length > 0 && <div style={{ ...o, borderColor: '#dc2626' }}>
        <b style={{ color: '#dc2626' }}>Lệnh in lỗi — sửa máy (giấy, nắp, dây) rồi bấm "In lại". Máy không tự in lại.</b>{bang(loi)}
      </div>}

      {donCho.length > 0 && (
        <div style={o}>
          <b>Đơn đang chờ in</b>
          {!tt?.tram_song && <div style={{ color: '#ca8a04', fontSize: 13 }}>{tt?.bat ? 'Trạm đang tắt — bật lại sẽ tự in. Gấp thì bấm "In bằng máy này".' : 'Trạm in đã tắt hẳn (khoá đã thu hồi) — các đơn này phải bấm "In bằng máy này".'}</div>}
          {donCho.map((l) => (
            <div key={l.order_id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 0' }}>
              <span>{l.code || `#${l.order_id}`}{l.nguon === 'app' ? ' · App' : ''}</span>
              <button style={{ ...nut(), background: 'var(--success)' }} disabled={ban} onClick={() => inBangMayNay(l.order_id)}>In bằng máy này</button>
            </div>
          ))}
        </div>
      )}

      {dangMo.length > 0 && <div style={o}><b>Đang chờ / đang in</b>{bang(dangMo)}</div>}
      {xong.length > 0 && <div style={o}><b>Đã xong gần đây</b><DaXong xong={xong} dong={dong} /></div>}
      {tt?.bat && !ds.length && <div style={o}>Chưa có lệnh in nào.</div>}

      {chuQuan && <CaiTram tai={tai} tenPin={user?.role === 'owner' ? 'PIN chủ quán' : 'PIN duyệt của bạn'} />}

      {inMay && !hoiXong && (
        <InvoicePrint order={inMay.order} settings={inMay.settings} epTrinhDuyet inLai={inMay.inLai} chiLoai={inMay.loai} chiLy={inMay.ly}
          onClose={() => setInMay(null)}
          onPrintComplete={(_ma, _kho, daIn) => setHoiXong({ orderId: inMay.order.id, code: inMay.order.code, cho: inMay.cho, daIn })} />
      )}
      {hoiXong && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ ...o, maxWidth: 420 }}>
            <b>Máy này đã in xong đơn {hoiXong.code}?</b>
            <div style={{ fontSize: 13, color: '#64748b', margin: '6px 0 12px' }}>Bấm "Đã ra giấy đủ" thì trạm sẽ KHÔNG in các tờ này nữa. Huỷ in / giấy chưa ra → để trạm in.</div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button style={nut('#15803d')} disabled={ban} onClick={danhDauDaIn}>Đã ra giấy đủ</button>
              <button style={nut('#64748b')} disabled={ban} onClick={() => { setHoiXong(null); setInMay(null); }}>Chưa — để trạm in</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/** Phần của chủ quán: khoá trạm (hiện đúng một lần), chế độ máy, địa chỉ máy in, bộ cài. */
function CaiTram({ tai, tenPin = 'PIN chủ quán' }) {   // tenPin: quản lý được trao gõ PIN duyệt của mình (QUYEN-THEM-1 Q3)
  const [t, setT] = useState(null);
  const [pin, setPin] = useState('');
  const [khoaMoi, setKhoaMoi] = useState('');
  const [cheDo, setCheDo] = useState(2);
  const [ip, setIp] = useState({});
  const [goc, setGoc] = useState({});   // IP lúc tải — ô nào chủ quán không sửa thì khi Lưu lấy IP mới nhất (trạm có thể vừa tự đổi, TRAM-MAC-1)
  const [khoTem, setKhoTem] = useState(null);   // chỉ xem: khổ tem sửa ở Cài đặt hoá đơn (một dữ liệu một chỗ sửa)
  const [ban, setBan] = useState(false);
  const [canDat, setCanDat] = useState(false);   // máy chủ trả CAN_DAT_PIN_DUYET → mở hộp đặt PIN duyệt lần đầu

  const doc = useCallback(async () => {
    try {
      const r = await inTramApi.tram();
      setT(r.data);
      setCheDo(r.data.che_do);
      setIp(r.data.ip || {});
      setGoc(r.data.ip || {});
    } catch (e) { baoLoi('Không tải được cài đặt trạm in', lyDoLoi(e)); }
    try { setKhoTem(docBoIn((await api.get('/settings')).data || {}).tem); } catch (e) { console.warn('Không đọc được khổ tem để hiện:', e); }
  }, []);
  useEffect(() => { doc(); }, [doc]);

  const lam = async (viec, xong) => {
    if (ban) return;
    setBan(true);
    try { await viec(); if (xong) baoXong(xong); } catch (e) { if (e?.code === 'CAN_DAT_PIN_DUYET') setCanDat(true); else baoLoi('Chưa làm được', lyDoLoi(e)); }
    setBan(false);
    doc();
    tai();
  };
  if (!t) return null;
  const oIp = (k, nhan) => (
    <label style={{ display: 'block', marginTop: 6 }}>{nhan}{' '}
      <input value={ip[k] || ''} placeholder="192.168.1.87" inputMode="decimal" style={{ padding: 6, width: 160 }}
        onChange={(e) => setIp((x) => ({ ...x, [k]: e.target.value.trim() }))} />
      <MacMayIn m={t.mac?.[k]} />
    </label>
  );

  return (
    <div style={{ ...o, borderColor: '#94a3b8' }}>
      <b>Cài đặt trạm in (chủ quán)</b>
      <div style={{ marginTop: 8 }}>
        Chế độ:{' '}
        <label><input type="radio" checked={cheDo === 2} onChange={() => setCheDo(2)} /> 2 máy (bill + tem)</label>{' '}
        <label><input type="radio" checked={cheDo === 3} onChange={() => setCheDo(3)} /> 3 máy (thêm máy phiếu pha chế)</label>
      </div>
      {cheDo === 2 && <div style={{ marginTop: 6, fontSize: 14 }}>Phiếu pha chế in ra máy bill</div>}
      {oIp('bill', 'Địa chỉ máy bill:')}
      {oIp('tem', 'Địa chỉ máy tem:')}
      {cheDo === 3 && oIp('pc', 'Địa chỉ máy phiếu pha chế:')}
      {khoTem && <div style={{ marginTop: 8, fontSize: 14 }}>Khổ tem: {khoTem.rong} × {khoTem.cao} mm · sửa ở <Link to="/invoice-settings">Cài đặt hoá đơn</Link></div>}
      <button style={{ ...nut(), marginTop: 8 }} disabled={ban} onClick={() => lam(async () => {
        await inTramApi.luuTram(cheDo, gopIpKhiLuu(ip, goc, (await inTramApi.tram()).data.ip || {}));
      }, 'Đã lưu cài đặt máy in')}>Lưu</button>

      <div style={{ marginTop: 14, borderTop: '1px solid #e2e8f0', paddingTop: 10 }}>
        <div>{t.co_khoa ? `Trạm đã có khoá (tạo ${String(t.tao_luc || '').slice(0, 16).replace('T', ' ')} bởi ${t.tao_boi || '?'})` : 'Chưa có khoá trạm — trạm in chưa bật.'}</div>
        <input type="password" inputMode="numeric" autoComplete="off" aria-label={tenPin} placeholder={tenPin} value={pin}
          onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))} style={{ padding: 6, width: 140, marginTop: 6 }} />{' '}
        <button style={nut('#15803d')} disabled={ban || !pin} onClick={() => lam(async () => {
          const r = await inTramApi.taoKhoa(pin);
          setKhoaMoi(r.khoa);
          setPin('');
        }, t.co_khoa ? 'Đã tạo khoá mới — khoá cũ hết dùng' : 'Đã tạo khoá trạm')}>{t.co_khoa ? 'Tạo khoá mới' : 'Tạo khoá trạm'}</button>{' '}
        {t.co_khoa && <button style={nut('#dc2626')} disabled={ban || !pin} onClick={() => lam(async () => {
          await inTramApi.thuHoiKhoa(pin);
          setPin('');
          setKhoaMoi('');
        }, 'Đã thu hồi khoá — trạm ngừng in, quầy in qua trình duyệt')}>Thu hồi khoá</button>}
        <HoiPin mo={canDat} matKhau datNgay tieuDe="Đặt PIN duyệt" ten="đặt PIN duyệt" dong={() => setCanDat(false)}
          chay={async (p) => { setPin(p); baoXong('Đã đặt PIN duyệt — bấm lại nút vừa bấm'); }}
          loiKhac={(e) => baoLoi('Chưa đặt được PIN duyệt', lyDoLoi(e))} />
        {khoaMoi && (
          <div style={{ marginTop: 8, padding: 8, background: '#fef9c3', borderRadius: 8 }}>
            Khoá trạm (chỉ hiện MỘT lần — dán vào máy tính trạm khi bộ cài hỏi):
            <div style={{ fontFamily: 'monospace', wordBreak: 'break-all', userSelect: 'all', fontWeight: 700 }}>{khoaMoi}</div>
          </div>
        )}
      </div>
      <div style={{ marginTop: 14, borderTop: '1px solid #e2e8f0', paddingTop: 10 }}>
        <button style={nut('#64748b')} disabled={ban} onClick={() => lam(() => inTramApi.taiBoCai())}>Tải bộ cài trạm in (Windows)</button>
        <div style={{ fontSize: 13, color: '#64748b', marginTop: 4 }}>Chép tệp vào máy tính Windows ở quầy, bấm đúp để cài. Bộ cài hỏi khoá trạm một lần.</div>
      </div>
    </div>
  );
}
