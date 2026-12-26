// DOI-DIEM-1 — hồ sơ khách: "Quà chờ nhận" (luôn hiện khi có — B4) + nút đổi điểm lấy quà ở quầy (voucher hoặc quà hiện vật).
// Khách TỰ nhập PIN (ManPin — cùng bàn phím màn Bán hàng); khách chưa có PIN → đặt PIN lần đầu rồi đổi luôn. Máy chủ kiểm PIN, điểm, số quà còn
// (utils/doiQua.js — cùng hàm với App) — màn chỉ gửi yêu cầu. ma_bam sinh MỘT lần mỗi lần bấm Đổi: gửi lại / bấm đôi → máy chủ trả DA_DOI_ROI, không trừ hai lần.
import { useState, useEffect } from 'react';
import { api, thanhToanApi } from '../utils/api';
import ManPin from '../pages/BanHang/ManPin';
import { baoXong, baoLoiTu } from './thongBaoKho.js';
import ThuLai from './ThuLai';   // HAN-CHO-1
import { dinhDangSo } from '../utils/hoaDon';   // LOI-NHO-1 C: số điểm "1.250"

const LOI_O_MAN_PIN = ['PIN_SAI', 'PIN_DANG_KHOA', 'PIN_KHONG_HOP_LE'];   // lỗi PIN: giữ màn PIN, hiện lời máy chủ
const taoMaBam = () => (window.crypto?.randomUUID ? window.crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`);

/** moNgoai (KHACH-TQ-1): nơi gọi có nút riêng → true / false mở / đóng kho quà, nút ở đây ẩn. Không truyền = tự có nút như trước. */
export default function DoiQua({ sdt, onDoi, moNgoai }) {
  const [moTrong, setMo] = useState(false);
  const mo = moNgoai ?? moTrong;
  const [ds, setDs] = useState(null);                 // { diem, data, da_doi, doi_qua_bat } từ GET /loyalty/qua/:phone
  const [chon, setChon] = useState(null);             // { qua, maBam, kieu: 'nhap' | 'dat', loi }
  const [dangGui, setDangGui] = useState(false);
  const [ketQua, setKetQua] = useState(null);
  const [loiTai, setLoiTai] = useState(null);

  const tai = async () => {
    setLoiTai(null);
    try {
      const r = await api.get(`/loyalty/qua/${encodeURIComponent(sdt)}`);
      setDs(r);
      if (r.doi_qua_bat === false) setMo(false);   // DOI-QUA-TAT-1: tắt giữa chừng → đóng kho quà
    } catch (e) {
      setLoiTai(e);
      baoLoiTu('tải kho quà', e);
    }
  };
  useEffect(() => { tai(); }, [sdt]);   // mở hồ sơ → tải luôn để "Quà chờ nhận" hiện ngay
  useEffect(() => { if (moNgoai) { setKetQua(null); tai(); } }, [moNgoai]);
  const moDong = () => {
    if (mo) { setMo(false); return; }
    setMo(true); setKetQua(null); tai();
  };

  const gui = async (pin) => {
    if (!chon || dangGui) return;
    setDangGui(true);
    try {
      const r = await api.post('/loyalty/doi-qua', { phone: sdt, reward_id: chon.qua.id, pin, ma_bam: chon.maBam }, { thuLai: 'co_ma' });
      setKetQua(r.data);
      setChon(null);
      baoXong(`Đã đổi "${r.data.ten}" cho khách ${sdt}. Còn ${dinhDangSo(r.data.diem_con)} điểm`);
      onDoi?.(r.data.diem_con);
      await tai();
    } catch (e) {
      if (e.code === 'CHUA_CO_PIN') setChon((c) => c && { ...c, kieu: 'dat', loi: '' });
      else if (LOI_O_MAN_PIN.includes(e.code)) setChon((c) => c && { ...c, loi: e.message });
      else {
        setChon(null);
        if (e.code === 'DA_DOI_ROI') { baoXong('Lượt đổi này đã ghi rồi — xem Quà chờ nhận / ví voucher'); onDoi?.(); await tai(); }
        else { baoLoiTu('đổi quà', e); await tai(); }
      }
    } finally {
      setDangGui(false);
    }
  };
  // Khách chưa có PIN: đặt PIN lần đầu ở quầy (như màn Bán hàng) rồi đổi bằng chính PIN đó.
  const datPinRoiDoi = async (pin, lai) => {
    setDangGui(true);
    try {
      await thanhToanApi.datPin(sdt, pin, lai);
    } catch (e) {
      if (e.code !== 'PIN_DA_CO') { setChon((c) => c && { ...c, kieu: 'dat', loi: e.message }); setDangGui(false); return; }
    }
    setDangGui(false);
    await gui(pin);
  };

  const giao = async (phieu) => {
    if (dangGui) return;
    setDangGui(true);
    try {
      await api.post(`/loyalty/qua-da-doi/${phieu.id}/giao`, {});
      baoXong(`Đã giao "${phieu.ten}" (${phieu.ma}) cho khách ${sdt}`);
    } catch (e) {
      baoLoiTu('ghi đã giao quà', e);
    } finally {
      setDangGui(false);
      await tai();
    }
  };

  const tat = ds?.doi_qua_bat === false;   // DOI-QUA-TAT-1: quán tạm dừng đổi quà — chỉ chặn ĐỔI; Quà chờ nhận / Đã giao quà giữ nguyên
  const choNhan = (ds?.da_doi || []).filter((p) => p.trang_thai === 'cho_nhan');
  return (
    <>
      {choNhan.length > 0 && (
        <div style={{ marginBottom: 8, padding: 10, background: '#fff7ed', border: '1px solid #fed7aa', borderRadius: 8 }}>
          <div style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: 6 }}>🎁 Quà chờ nhận ({choNhan.length})</div>
          {choNhan.map((p) => (
            <div key={p.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '6px 0', borderTop: '1px solid #f3e8ff' }}>
              <div style={{ fontSize: '0.85rem' }}>🎁 {p.ten} <b style={{ marginLeft: 4 }}>{p.ma}</b><span style={{ color: '#64748b', marginLeft: 6 }}>· hạn {p.het_han}</span></div>
              <button className="btn btn-outline" style={{ padding: '4px 12px', fontSize: '0.78rem' }} disabled={dangGui} onClick={() => giao(p)}>Đã giao quà</button>
            </div>
          ))}
        </div>
      )}
      {moNgoai === undefined && <button className="btn btn-outline" style={{ marginBottom: 8 }} disabled={tat} onClick={moDong}>{tat ? '🎫 Đổi quà — quán đang tạm dừng đổi quà' : mo ? 'Đóng đổi quà' : '🎫 Đổi quà'}</button>}
      {moNgoai && tat && <div className="text-gray" style={{ marginBottom: 8 }}>Quán đang tạm dừng đổi quà</div>}
      {mo && !tat && (
        <div style={{ marginTop: 4, marginBottom: 8, padding: 10, background: '#faf5ff', border: '1px solid #e9d5ff', borderRadius: 8 }}>
          {ketQua && (
            <div style={{ padding: 10, background: '#dcfce7', border: '1px solid #86efac', borderRadius: 6, marginBottom: 10 }}>
              <div style={{ fontWeight: 700, fontSize: '1.05rem' }}>✅ {ketQua.loai === 'hien_vat' ? 'Phiếu quà' : 'Mã voucher'}: {ketQua.ma}</div>
              <div style={{ fontSize: '0.85rem', color: '#166534', marginTop: 2 }}>
                Đã đổi "{ketQua.ten}" · trừ {dinhDangSo(ketQua.diem_da_tru)} điểm · còn {dinhDangSo(ketQua.diem_con)} điểm · hạn {ketQua.het_han}
              </div>
              <div style={{ fontSize: '0.8rem', color: '#166534', marginTop: 4 }}>
                {ketQua.loai === 'hien_vat'
                  ? 'Đưa quà cho khách rồi bấm "Đã giao quà" ở mục Quà chờ nhận phía trên. Khách lấy sau cũng được — quá hạn chưa lấy thì máy tự hoàn điểm.'
                  : <>Đọc mã này cho khách. Dùng được <b>1 lần</b> — quá hạn chưa dùng thì máy tự hoàn điểm.</>}
              </div>
            </div>
          )}

          {!ds ? (loiTai ? <ThuLai loi={loiTai} onThuLai={tai} /> : <div style={{ fontSize: '0.8rem', color: '#9ca3af' }}>Đang tải…</div>) : (
            <>
              <div style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: 6 }}>Kho quà · khách có {dinhDangSo(ds.diem)} điểm</div>
              {ds.data.length === 0 ? (
                <div style={{ fontSize: '0.8rem', color: '#9ca3af' }}>Chưa có quà. Thêm ở Cài đặt → 🎫 Kho quà.</div>
              ) : ds.data.map((q) => (
                <div key={q.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '6px 0', borderTop: '1px solid #f3e8ff', opacity: q.du_diem ? 1 : 0.5 }}>
                  <div style={{ fontSize: '0.85rem' }}>
                    {q.loai === 'hien_vat' ? '🎁 ' : '🎫 '}{q.ten}
                    <span style={{ color: '#7c3aed', fontWeight: 600, marginLeft: 6 }}>{dinhDangSo(q.diem)} điểm</span>
                    {q.loai === 'hien_vat' && <span style={{ color: '#64748b', marginLeft: 6 }}>· còn {q.con}</span>}
                  </div>
                  <button className="btn btn-primary" style={{ padding: '4px 12px', fontSize: '0.78rem' }} disabled={!q.du_diem || dangGui}
                    title={q.du_diem ? '' : 'Khách chưa đủ điểm'}
                    onClick={() => setChon({ qua: q, maBam: taoMaBam(), kieu: 'nhap', loi: '' })}>
                    Đổi
                  </button>
                </div>
              ))}
            </>
          )}
        </div>
      )}

      {chon && (
        <ManPin tieuDe={`Đổi ${dinhDangSo(chon.qua.diem)} điểm lấy "${chon.qua.ten}"`} kieu={chon.kieu} loi={chon.loi} dangGui={dangGui}
          onXong={gui} onDat={datPinRoiDoi} onBo={() => setChon(null)} />
      )}
    </>
  );
}
