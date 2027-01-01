/**
 * Vòng chạy của màn khách: hỏi trạng thái theo nhịp (nhanh khi đang thu, chậm khi rảnh), hỏi nội dung rảnh mỗi phút.
 * Mất mạng → GIỮ NGUYÊN màn đang hiện (chỉ hiện chấm vàng sau vài lần hỏng), có mạng lại tự nối. Mỗi vòng là MỘT setTimeout, trạng thái
 * chỉ giữ bản mới nhất — chạy cả ngày không đầy bộ nhớ. Màn khách không tính tiền: mọi số lấy nguyên từ máy chủ.
 */
import { datBan } from '../../utils/banMoi';
import { useEffect, useRef, useState } from 'react';
import { manKhachApi } from '../../utils/api';
import ManThu, { ManCamOn } from './ManThu';
import ManChonVoucher from './ManChonVoucher';
import TrangRanh from './TrangRanh';

const NHIP_THU_MS = 1500;       // đang thu / vừa thu: ≤ 2 giây từ lúc quầy mở QR tới lúc màn khách hiện
const NHIP_RANH_MS = 2000;       // cũng ≤ 2 giây: QR vừa mở phải lên màn khách trong ≤ 2 giây dù đang rảnh
const NHIP_LOI_MS = 5000;
const NHIP_NOI_DUNG_MS = 60000;
const SO_LAN_LOI_BAO = 3;       // hỏng liên tiếp bấy nhiêu lần mới báo "mất kết nối"
const MA_MAT_QUYEN = ['KHOA_THU_HOI', 'KHOA_KHONG_HOP_LE'];
const BAO_GIAY_MS = 3000;       // QUET-2: dải vàng khi chạm bị từ chối

export default function ManChay({ khoa, onMatQuyen }) {
  const [tt, setTt] = useState(null);          // { ...trạng thái, nhanLuc } — bản mới nhất
  const [nd, setNd] = useState(null);          // nội dung lúc rảnh
  const [soLoi, setSoLoi] = useState(0);
  const matQuyen = useRef(onMatQuyen);
  matQuyen.current = onMatQuyen;
  const hoiNgay = useRef(() => {});
  const [dang, setDang] = useState(null);      // QUET-2: thẻ đang chờ máy chủ trả lời
  const [bao, setBao] = useState('');
  const cham = async (id) => {
    if (dang) return;
    setDang(id);
    try { await manKhachApi.chonVoucher(khoa, id); } catch (e) {
      if (MA_MAT_QUYEN.includes(e.code)) { matQuyen.current(); return; }
      setBao(e.message || 'Chưa đổi được — nhờ nhân viên'); setTimeout(() => setBao(''), BAO_GIAY_MS);
    }
    setDang(null); hoiNgay.current();          // lấy ngay bản mới (món, dòng giảm do máy chủ tính lại)
  };
  // MANKHACH-2c: khách bấm Xác nhận / Huỷ trên bàn phím PIN — máy chủ giữ một lần cho quầy; lỗi (lượt đã đổi, chạm nhanh) → dải vàng
  const guiPin = async (than) => {
    try { await manKhachApi.guiPin(khoa, than); } catch (e) {
      if (MA_MAT_QUYEN.includes(e.code)) { matQuyen.current(); return; }
      setBao(e.message || 'Chưa gửi được — nhờ nhân viên'); setTimeout(() => setBao(''), BAO_GIAY_MS);
    }
    hoiNgay.current();
  };

  useEffect(() => {
    let dung = false, h;
    const vong = async () => {
      let cho = NHIP_LOI_MS;
      try {
        const r = await manKhachApi.trangThai(khoa);
        if (dung) return;
        setTt({ ...r, nhanLuc: performance.now() }); setSoLoi(0);
        datBan('man-khach', r.che_do !== 'ranh');   // BAN-MOI-1: đang phục vụ khách thì không tự tải lại
        cho = r.che_do === 'ranh' ? NHIP_RANH_MS : NHIP_THU_MS;
      } catch (e) {
        if (dung) return;
        if (MA_MAT_QUYEN.includes(e.code)) { matQuyen.current(); return; }
        setSoLoi((n) => n + 1);
      }
      h = setTimeout(vong, cho);
    };
    vong();
    hoiNgay.current = () => { if (!dung) { clearTimeout(h); vong(); } };
    return () => { dung = true; clearTimeout(h); datBan('man-khach', false); };
  }, [khoa]);

  useEffect(() => {
    let dung = false, h;
    const vong = async () => {
      try {
        const r = await manKhachApi.noiDung(khoa);
        if (!dung) setNd(r);
      } catch (e) {
        if (!dung && MA_MAT_QUYEN.includes(e.code)) { matQuyen.current(); return; }
      }
      if (!dung) h = setTimeout(vong, NHIP_NOI_DUNG_MS);
    };
    vong();
    return () => { dung = true; clearTimeout(h); };
  }, [khoa]);

  return (
    <>
      {nd?.dang_test && <div className="mk-vang">Quầy đang tập huấn — chưa thu tiền thật</div>}
      {soLoi >= SO_LAN_LOI_BAO && <div className="mk-vang">Mất kết nối — đang thử lại</div>}
      {tt?.che_do === 'thu' && bao && <div className="mk-vang">{bao}</div>}
      {tt?.che_do === 'thu' && <ManThu thu={tt.thu} nhanLuc={tt.nhanLuc} onGuiPin={guiPin} />}
      {tt?.che_do === 'chon_voucher' && <ManChonVoucher cv={tt.chon_voucher} nd={nd} onCham={cham} dang={dang} bao={bao} />}
      {tt?.che_do === 'cam_on' && <ManCamOn c={tt.cam_on} />}
      {(!tt || tt.che_do === 'ranh') && <TrangRanh nd={nd} />}
    </>
  );
}
