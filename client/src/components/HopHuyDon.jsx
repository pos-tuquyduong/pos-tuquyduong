// HUY-1 (A, C — chủ quán 05.11; bản mẫu ban_mau_pos/ khungHuyDon): hộp "Huỷ đơn" — dựng một chỗ ở Orders.jsx, mở từ chi tiết đơn và từ hộp Xoá hẳn (DON-HOP-1).
// Huỷ CẢ đơn; lý do lấy từ máy chủ (GET /orders/ly-do-huy — một danh sách), "Khác" phải ghi thêm; nút khoá tới khi đủ.
// HUY-LIEN-1 (chủ quán 08.12; bản mẫu goGhiHuy): gõ lý do khi CHƯA chọn ô nào → tự chọn "Khác"; đã chọn ô khác thì chữ chỉ là ghi thêm.
// Máy chủ tự tính số hoàn (toàn bộ đã trả vào tài khoản khách; khách lẻ: trả tiền mặt từ két) và trả { hoan } — màn chỉ báo lại.
// Không hoàn tác 5 giây (tiền đã vào tài khoản khách / đã ra khỏi két).
// HUY-LIEN-2 (chủ quán duyệt 08.12, demo tab A/B): đơn giao — hộp mở ĐÚNG nhánh theo don.giao.cach_huy (máy chủ tính bằng giaoHang.cachHuyDon),
// lý do gõ MỘT lần dùng cho cả chuỗi. Máy chủ chặn kèm cach_huy mới (đơn vừa đổi bước) → hộp chuyển nhánh, GIỮ chữ đã gõ. Không tự gửi lại lệnh ghi (K7).
// B6 (chủ quán duyệt 10.12, demo tab C/D): nhánh hoan_ngoai_may mà người xem KHÔNG tự huỷ được → "Gửi duyệt" (mục Việc; QUYEN-THEM-2, chủ quán duyệt 24.12:
// chọn ĐÚNG MỘT người duyệt — ô "Gửi ai duyệt" dùng chung chonNguoiDuyet.jsx, mặc định chủ quán; bản mẫu khoiHoanNgoaiMay); đã có yêu cầu chờ →
// "Đã gửi, chờ duyệt (còn n phút)". Người tự huỷ được xác nhận theo máy chủ: chủ quán PIN, quản lý (Cài đặt việc cho phép) PIN duyệt của mình (QUYEN-THEM-1).
// DONVI-1b (Q6): đơn của hộ khác hộ đang bán — người được trao quyền gõ PIN (DonHoKhac.jsx) rồi huỷ như thường; người không có quyền → cùng ô "Gửi ai duyệt",
// loại huy_ho_khac. Hoàn tiền mặt → nhắc lấy từ khay của hộ ĐƠN.
import { useState, useEffect } from 'react';
import { ordersApi, giaoHangApi, viecApi } from '../utils/api';
import { baoXong, lyDoLoi } from './thongBaoKho.js';
import { ngayVN } from '../utils/ngayVN';
import HoiPin from './HoiPin';
import { useDonHoKhac, laHoKhac, nhacKhay } from './DonHoKhac';
import { tenDai } from '../utils/hoQuay';
import { useNguoiDuyet, oChonNguoiDuyet, tenNguoi } from './chonNguoiDuyet';

const tien = (n) => Number(n || 0).toLocaleString('vi-VN') + 'đ';
const DO_DA_PHA = [['dung_lai', 'Dùng đồ đã pha cho đơn khác'], ['bo_di', 'Bỏ đi']];
const DO_DA_PHA_SAN = [['chua_pha', 'Chưa pha — nguyên liệu về kho'], ['bo_di', 'Đã pha — bỏ đi (ghi hao hụt)']];   // KENH-1a: máy chủ nhận do_da_pha 'bo_di'
const LY_DO_SAN = { ma: 'san_huy', nhan: 'Sàn huỷ' };   // KENH-1a: CHỈ đơn sàn (máy chủ chặn mã này ở đơn khác)
const CACH_HOAN = [['tien_mat', 'Tiền mặt (từ két)'], ['chuyen_khoan', 'Chuyển khoản (từ tài khoản quán)']];
const chon = { background: '#fee2e2', borderColor: '#dc2626' };

/** Hiện nút "Huỷ đơn"? — CÙNG luật máy chủ (orders.js route huỷ): quyền cancel_order, đơn ngày trước chỉ chủ quán. Chỉ giấu nút; máy chủ kiểm lại. */
export const hienNutHuy = (user, hasPermission, ngayTao) => hasPermission('cancel_order')
  && (user?.role === 'owner' || String(ngayTao || '').slice(0, 10) === ngayVN());

/** Chữ lý do cho bước huỷ chuyến (máy chủ nhận chữ ≥ 3 ký tự) — cùng cách ghép docLyDoHuy (orders.js): nhãn · ghi thêm; "Khác" → chỉ ghi thêm. */
export const chuLyDo = (dsLyDo, ma, ghiThem) => {
  const them = String(ghiThem || '').trim();
  if (ma === 'khac') return them;
  const nhan = dsLyDo.find((l) => l.ma === ma)?.nhan || '';
  return them ? `${nhan} · ${them}` : nhan;
};

/** Chuỗi "Huỷ chuyến Ahamove + huỷ đơn": bước 1 CHỈ khi chưa huỷ chuyến; bước 1 xong mà bước 2 lỗi → { daHuyChuyen: true, loi } — bấm lại chỉ gọi bước 2. */
export async function huyTheoChuoi({ daHuyChuyen, huyChuyen, huyDon }) {
  let da = daHuyChuyen;
  try {
    if (!da) { await huyChuyen(); da = true; }
    return { daHuyChuyen: true, kq: await huyDon() };
  } catch (loi) {
    return { daHuyChuyen: da, loi };
  }
}


/** don = { id (pos_orders.id), code, ten_khach, co_tai_khoan, giao (khối giao của danh sách / chi tiết — có cach_huy), kenh (đơn sàn) }; dong() đóng hộp;
 *  xong() chạy sau khi huỷ được (tải lại danh sách); moSuCo(ghiChu) mở hộp Xử lý sự cố của đơn (null = người xem không có quyền). */
export default function HopHuyDon({ don, dong, xong, moSuCo = null }) {
  const [dsLyDo, setDsLyDo] = useState([]);
  const [ma, setMa] = useState(null);
  const [ghiThem, setGhiThem] = useState('');
  const [dangGui, setDangGui] = useState(false);
  const [cach, setCach] = useState(don.giao?.cach_huy || null);   // null = đơn không giao (hộp như HUY-1)
  const [doDaPha, setDoDaPha] = useState(null);
  const [cachHoan, setCachHoan] = useState(null);
  const [daHuyChuyen, setDaHuyChuyen] = useState(false);
  const [hoiPin, setHoiPin] = useState(false);
  const [hoiMatKhau, setHoiMatKhau] = useState(false);
  const [yeuCau, setYeuCau] = useState(don.giao?.cach_huy?.yeu_cau || null);   // B6: yêu cầu "Gửi duyệt" đang chờ của đơn
  const [loi, setLoi] = useState('');
  const [hoXin, setHoXin] = useState(null);   // DONVI-1b: tên hộ của đơn khi người bấm KHÔNG có quyền làm đơn hộ khác → chuyển sang gửi duyệt
  const { chay: chayHoKhac, oPin: oPinHoKhac } = useDonHoKhac('huỷ đơn');

  useEffect(() => {
    ordersApi.lyDoHuy().then((r) => setDsLyDo(r.data || [])).catch((e) => setLoi('Chưa tải được lý do huỷ: ' + lyDoLoi(e)));
  }, []);

  const laSan = !!don.kenh;   // KENH-1a: đơn sàn — thêm "Sàn huỷ" + hỏi đồ đã pha; sàn giữ tiền, quán không hoàn
  const dsHien = laSan ? [LY_DO_SAN, ...dsLyDo] : dsLyDo;
  const du = !!ma && (ma !== 'khac' || !!ghiThem.trim()) && (!laSan || !!doDaPha);
  const tenKhach = don.ten_khach || 'khách';
  const nhanh = cach?.cach || 'huy';
  const thanHuy = (them = {}) => ({ ly_do_ma: ma, ghi_them: ghiThem.trim(), ...them });

  const baoDaHuy = (r) => {
    const h = r?.hoan || {};
    baoXong(`Đã huỷ đơn ${don.code}` + (h.tai_khoan > 0 ? ` — đã hoàn ${tien(h.tai_khoan)} vào tài khoản ${tenKhach}` : '')
      + (h.tien_mat > 0 ? ` — trả khách ${tien(h.tien_mat)} tiền mặt từ két${nhacKhay(r?.ten_ho_khac, h.tien_mat)}` : '')
      + (h.chuyen_khoan > 0 ? ` — đã ghi hoàn ${tien(h.chuyen_khoan)} chuyển khoản ngoài máy` : ''));
    xong();
  };
  /** Lỗi máy chủ: kèm cach_huy (đơn vừa đổi bước) → sang nhánh đúng, chữ đã gõ giữ nguyên (state không đổi). Lời lỗi hiện TRONG hộp. */
  const nhanLoi = (e, truoc = '') => {
    if (e?.cach_huy) setCach(e.cach_huy);
    if (laHoKhac(e) && !e.ho_khac.duoc_lam) setHoXin(e.ho_khac.ten);
    setLoi(truoc + lyDoLoi(e));
  };
  const gui = async (them) => {
    if (!du || dangGui) return;
    setDangGui(true); setLoi('');
    try { baoDaHuy(await chayHoKhac((pin) => ordersApi.cancel(don.id, thanHuy({ ...them, ...pin })))); } catch (e) { nhanLoi(e); } finally { setDangGui(false); }
  };
  const huyChuoi = async () => {
    if (!du || !doDaPha || dangGui) return;
    setDangGui(true); setLoi('');
    const kq = await huyTheoChuoi({ daHuyChuyen, huyChuyen: () => giaoHangApi.huyChuyen(don.id, chuLyDo(dsLyDo, ma, ghiThem)),
      huyDon: () => chayHoKhac((pin) => ordersApi.cancel(don.id, thanHuy({ do_da_pha: doDaPha, ...pin }))) });
    setDaHuyChuyen(kq.daHuyChuyen);
    if (!kq.loi) baoDaHuy(kq.kq);
    else if (kq.daHuyChuyen) nhanLoi(kq.loi, 'Chuyến đã huỷ — bấm Huỷ đơn. ');
    else {   // huỷ chuyến không được (đang gọi xe, Ahamove từ chối, thẻ vừa đổi): hỏi lại cách huỷ hiện tại, không gửi lại
      setLoi(lyDoLoi(kq.loi));
      try { const r = await ordersApi.get(don.id); if (r?.giao?.cach_huy) setCach(r.giao.cach_huy); } catch { /* giữ nhánh cũ — lời lỗi đã hiện */ }
    }
    setDangGui(false);
  };

  const nut = (chu, bam, coChon, tat = false) => (
    <button key={chu} type="button" className="btn btn-outline" onClick={bam} disabled={tat || dangGui} style={coChon ? chon : undefined}>{chu}</button>);
  const nutDo = { flex: 1.4, background: '#dc2626', color: 'white' };
  const khongDuoc = cach && !cach.duoc && !['xu_ly_su_co', 'hoan_ngoai_may'].includes(nhanh);
  const xinDuyet = nhanh === 'hoan_ngoai_may' && !cach?.duoc;   // B6: không tự huỷ được → gửi duyệt
  const nd = useNguoiDuyet(yeuCau ? null : hoXin ? 'huy_ho_khac' : xinDuyet ? 'huy_hoan_ngoai_may' : null);   // QUYEN-THEM-2: chỉ tải khi tới nhánh gửi
  const duHoan = du && !!cachHoan && !(cach?.chon_do && !doDaPha);
  const thanHoan = (them) => thanHuy({ hoan_ngoai_may: cachHoan, ...(cach?.chon_do ? { do_da_pha: doDaPha } : {}), ...them });
  const duGui = nhanh === 'hoan_ngoai_may' ? duHoan : du && !(cach?.chon_do && !doDaPha);
  const guiDuyet = async () => {
    if (!duGui || !nd.ds || dangGui) return;
    setDangGui(true); setLoi('');
    try {
      const ai = nd.ds.find((n) => n.username === nd.nguoi);
      const than = nhanh === 'hoan_ngoai_may' ? thanHoan({}) : thanHuy(doDaPha ? { do_da_pha: doDaPha } : {});
      const r = await viecApi.xinHuy({ ...(hoXin ? { loai: 'huy_ho_khac' } : {}), order_id: don.id, ...than, nguoi_duyet: nd.nguoi || undefined });   // chưa chọn → không gửi, máy chủ chọn người đầu danh sách (chủ quán); danh sách rỗng → 400
      setYeuCau(r.yeu_cau || null);
      baoXong(`Đã gửi ${ai ? tenNguoi(ai) : 'người duyệt'} duyệt huỷ đơn ${don.code}`);
    } catch (e) { nhanLoi(e); } finally { setDangGui(false); }
  };
  const chonDo = cach?.chon_do && (hoXin || ['huy_chuyen_truoc', 'hoan_ngoai_may'].includes(nhanh)) && (
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
      <span style={{ fontSize: 13, alignSelf: 'center' }}>Đồ đã pha:</span>
      {DO_DA_PHA.map(([m, c]) => nut(c, () => setDoDaPha(m), doDaPha === m))}
    </div>);

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center',
      zIndex: 1100, padding: '1rem' }} onClick={dong}>
      <div onClick={(e) => e.stopPropagation()} style={{ background: 'white', borderRadius: 12, width: '100%', maxWidth: 440, padding: '1rem' }}>
        <div style={{ fontWeight: 800, color: '#991b1b', marginBottom: 8 }}>Huỷ đơn {don.code} — lý do (bắt buộc)</div>
        {khongDuoc ? (
          <div style={{ fontSize: 14, margin: '8px 0' }}>Huỷ đơn giao cần quản lý hoặc chủ quán.</div>
        ) : (
          <>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {dsHien.map((l) => nut(l.nhan, () => setMa(l.ma), ma === l.ma))}
            </div>
            <input className="input" style={{ width: '100%', marginTop: 8, boxSizing: 'border-box' }} value={ghiThem} maxLength={300}
              placeholder={!ma ? 'Ghi lý do (gõ vào đây hoặc chọn ô trên)' : ma === 'khac' ? 'Ghi rõ lý do (bắt buộc)' : 'Ghi thêm (không bắt buộc)'}
              onChange={(e) => { const v = e.target.value; setGhiThem(v); if (!ma && v.trim()) setMa('khac'); }} />
            {chonDo}
            {laSan && (
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
                <span style={{ fontSize: 13, alignSelf: 'center' }}>Đồ đã pha chưa?</span>
                {DO_DA_PHA_SAN.map(([m, c]) => nut(c, () => setDoDaPha(m), doDaPha === m))}
              </div>
            )}
            {nhanh === 'hoan_ngoai_may' && (
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
                <span style={{ fontSize: 13, alignSelf: 'center' }}>Đã hoàn cho khách bằng:</span>
                {CACH_HOAN.map(([m, c]) => nut(c, () => setCachHoan(m), cachHoan === m))}
              </div>
            )}
            <div style={{ fontSize: 13, color: '#7f1d1d', margin: '8px 0' }}>
              {laSan ? `Đơn ${don.kenh.ten}: sàn giữ tiền — quán không hoàn tiền, không trừ két. Đơn rời Đối soát / báo cáo. Không hoàn tác được.`
                : nhanh === 'xu_ly_su_co' ? <>Tài xế đã lấy hàng — đơn không huỷ được. Món có vấn đề → <b>Xử lý sự cố</b>.</>
                : xinDuyet ? 'Đơn giao khách chưa có tài khoản — cần người duyệt huỷ. Chọn cách đã hoàn cho khách, chọn người duyệt rồi bấm "Gửi duyệt"; lúc duyệt máy tự tính số hoàn = toàn bộ khách đã trả.'
                : nhanh === 'hoan_ngoai_may' ? 'Đơn giao khách chưa có tài khoản: máy tự tính số hoàn = toàn bộ khách đã trả, ghi vào sổ hoàn (Đối soát trừ đúng két / tài khoản quán); trả hàng về kho. Không hoàn tác được.'
                  : <>{nhanh === 'huy_chuyen_truoc' && 'Huỷ chuyến Ahamove (phí huỷ chuyến nếu có quán chịu) rồi huỷ đơn. '}
                    Huỷ cả đơn: {don.co_tai_khoan ? `hoàn toàn bộ số khách đã trả vào tài khoản ${tenKhach}` : 'trả khách số đã trả bằng tiền mặt từ két'};
                    trả hàng về kho. Không hoàn tác được.</>}
            </div>
            {hoXin && <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 8 }}>Đơn của {tenDai(hoXin)} — cần người được trao quyền duyệt.</div>}
            {(xinDuyet || hoXin) && !yeuCau && <div style={{ marginBottom: 8 }}>{oChonNguoiDuyet(nd)}</div>}
            {(xinDuyet || hoXin) && !yeuCau && nd.loiTai && <div style={{ fontSize: 13, color: '#b91c1c', marginTop: 4 }}>{nd.loiTai}</div>}
          </>
        )}
        {loi && <div style={{ fontSize: 13, color: '#b91c1c', margin: '0 0 8px' }}>{loi}</div>}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-outline" style={{ flex: 1 }} onClick={dong} disabled={dangGui}>
            {khongDuoc || nhanh === 'xu_ly_su_co' ? 'Đóng' : 'Không huỷ'}</button>
          {!khongDuoc && !hoXin && nhanh === 'huy' && (
            <button type="button" className="btn" style={nutDo} disabled={!du || dangGui} onClick={() => gui(laSan ? { do_da_pha: doDaPha } : {})}>{dangGui ? 'Đang huỷ…' : 'Huỷ đơn'}</button>
          )}
          {!khongDuoc && !hoXin && nhanh === 'chon_do_da_pha' && DO_DA_PHA.map(([m, c]) => (
            <button key={m} type="button" className="btn" style={nutDo} disabled={!du || dangGui} onClick={() => gui({ do_da_pha: m })}>{c}</button>
          ))}
          {!khongDuoc && !hoXin && nhanh === 'huy_chuyen_truoc' && (
            <button type="button" className="btn" style={nutDo} disabled={!du || !doDaPha || dangGui} onClick={huyChuoi}>
              {dangGui ? 'Đang huỷ…' : daHuyChuyen ? 'Huỷ đơn' : 'Huỷ chuyến Ahamove + huỷ đơn'}</button>
          )}
          {nhanh === 'xu_ly_su_co' && moSuCo && (
            <button type="button" className="btn" style={{ flex: 1.4, background: '#d97706', color: 'white' }} onClick={() => moSuCo(chuLyDo(dsLyDo, ma, ghiThem))}>
              Xử lý sự cố →</button>
          )}
          {nhanh === 'hoan_ngoai_may' && cach.duoc && !hoXin && (
            <button type="button" className="btn" style={nutDo} disabled={!duHoan || dangGui}
              onClick={() => (cach.xac_nhan === 'mat_khau' ? setHoiMatKhau(true) : setHoiPin(true))}>Huỷ — đã hoàn tiền ngoài máy</button>
          )}
          {(xinDuyet || hoXin) && (yeuCau
            ? <div style={{ flex: 1.4, fontSize: 14, fontWeight: 600, color: '#92400e', alignSelf: 'center' }}>Đã gửi, chờ duyệt (còn {yeuCau.con_phut ?? '?'} phút)</div>
            : <button type="button" className="btn" style={nutDo} disabled={!duGui || !nd.ds || dangGui} onClick={guiDuyet}>{dangGui ? 'Đang gửi…' : 'Gửi duyệt'}</button>)}
        </div>
        {/* trong khung (stopPropagation) — bấm ô PIN không lan ra lớp nền đóng hộp */}
        {oPinHoKhac}
        <HoiPin mo={hoiPin} tieuDe={`Huỷ đơn ${don.code} — đã hoàn tiền ngoài máy: nhập PIN chủ quán`} ten="huỷ đơn"
          chay={async (pin) => baoDaHuy(await ordersApi.cancel(don.id, thanHoan({ pin })))}
          loiKhac={(e) => nhanLoi(e)} dong={() => setHoiPin(false)} />
        {/* B6 + QUYEN-THEM-1: quản lý (Cài đặt việc "Quản lý hoặc chủ quán") xác nhận bằng PIN duyệt của mình — cùng hộp PIN với nút Duyệt của hộp Cần duyệt */}
        <HoiPin mo={hoiMatKhau} matKhau tieuDe={`Huỷ đơn ${don.code} — đã hoàn tiền ngoài máy: gõ PIN duyệt của bạn`} ten="huỷ đơn"
          chay={async (pinDuyet) => baoDaHuy(await ordersApi.cancel(don.id, thanHoan({ pin_duyet: pinDuyet })))}
          loiKhac={(e) => nhanLoi(e)} dong={() => setHoiMatKhau(false)} />
      </div>
    </div>
  );
}
