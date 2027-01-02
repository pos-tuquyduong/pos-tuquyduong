/**
 * P17 — trang vẽ của trạm in (/tram-in/ve, NGOÀI đăng nhập). Trạm (tram_in/ve.js) mở trang này trong Edge chạy ẩn rồi gọi:
 *   await window.veTrang.ve(lenh)        → [{ x, y, w, h, rong, cao }]  vùng từng tờ trên trang + số chấm máy in (rong; cao: tem cố định)
 *   await window.veTrang.mot(png, rong, cao) → { rong, cao, bits }      ảnh chụp một tờ → ảnh 1-bit (bit 1 = chấm ĐEN, mỗi hàng rong/8 byte, base64)
 * `lenh` = đúng một lệnh POST /api/pos/in/may/nhan trả về (có du_lieu: order + hoa_don + settings + nhom).
 *
 * Trang KHÔNG gọi máy chủ: dữ liệu do trạm bơm vào. Vẽ bằng ĐÚNG các mẫu đường in qua trình duyệt dùng — bill: HoaDonTo + taiLieuBill
 * (components/InvoicePrint.jsx), số bản theo Cài đặt in; tem / phiếu pha chế: dungBoIn + VungTrang + taiLieuIn (components/InPhieu.jsx).
 * Mẫu đã duyệt không đổi. "IN LẠI · LẦN n" = soLanInLai (utils/hoaDon.js) trên hoaDonCuaLenh (utils/tramIn.js): số lần in chốt lúc tạo lệnh,
 * nên bill và tem của một lượt cùng số, và bằng số đường trình duyệt in lượt đó.
 */
import { useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import { HoaDonTo } from '../../components/InvoicePreview';
import { VungTrang, taiLieuIn } from '../../components/InPhieu';
import { taiLieuBill, PAPER_SIZES } from '../../components/InvoicePrint';
import { dungBoIn, docBoIn } from '../../utils/inPhieu';
import { danhSachTo, soLanInLai } from '../../utils/hoaDon';
import { hoaDonCuaLenh } from '../../utils/tramIn';
import { toGiftCard } from '../../components/phieuGiftCard';   // VIEC-DUYET-1: tờ gift card in lại đã duyệt — CÙNG mẫu đường trình duyệt

const CHU_IN_THU = 'IN THỬ — KHÔNG PHẢI ĐƠN';   // IN-THU-1: lệnh thử (du_lieu.thu) — chữ ở đầu tờ; tem cao cố định nên dùng dòng `dau` có sẵn
const CHAM = { bill: 576, phieu80: 576, phieu58: 384 };   // 203 dpi: giấy 80 mm in được 72 mm = 576 chấm
const CHAM_MOI_MM = 8;             // 203 dpi ≈ 8 chấm / mm: tem = khổ cài (Cài đặt hoá đơn) × 8 — tram_in/may_in.js suy lại SIZE từ số chấm này
const NGUONG_DEN = 160;            // độ sáng < ngưỡng → chấm đen
const RONG_KHUNG = 420;            // khung vẽ (px) đủ rộng cho bill 80 mm

/** Vẽ một phần tử React thành HTML tĩnh (đồng bộ, không cần react-dom/server). */
function html(phanTu) {
  const cho = document.createElement('div');
  const goc = createRoot(cho);
  flushSync(() => goc.render(phanTu));
  const kq = cho.innerHTML;
  goc.unmount();
  return kq;
}

/** HTML các tờ của lệnh + tài liệu in. Trả { taiLieu, chon, rong, cao } — chon = bộ chọn các tờ trong tài liệu. */
export function dungTaiLieu(lenh) {
  const d = lenh.du_lieu || {};
  const st = d.settings || {};
  const ma = d.order?.code || '';
  if (lenh.loai === 'gift') {   // VIEC-DUYET-1: du_lieu = { gift, ten_quan }; gift.lan_in = lần in máy chủ chốt lúc tạo lệnh (≥ 2 → "IN LẠI · LẦN n")
    const g = d.gift ? toGiftCard(d.gift, d.ten_quan || 'Tứ Quý Đường') : '';
    return { taiLieu: taiLieuIn('Gift card', g, '80mm'), chon: '.trang', rong: CHAM.bill, cao: null };
  }
  const thu = d.thu === true;
  const khung = thu ? `<div style="text-align:center;font:bold 14px Arial;border:2px solid #000;padding:2px;margin:2px">${CHU_IN_THU}</div>` : '';
  const hd = hoaDonCuaLenh(lenh);   // in lại: "LẦN n" theo số chốt lúc tạo lệnh — mọi tờ của một lượt cùng số
  if (lenh.loai === 'bill') {
    const soTo = Math.min(2, Math.max(1, Number(lenh.so_lien) || 1));
    const cacTo = hd ? danhSachTo(hd, st, { inLai: !!lenh.in_lai, soTo }) : [];
    const motBan = cacTo.map((to) => `<div class="lien">${khung}${html(<HoaDonTo to={to} size="80mm" logo={st.store_logo || ''} />)}</div>`).join('');
    const than = motBan.repeat(docBoIn(st).bill.ban);   // số bản bill × các liên — như đường trình duyệt (InvoicePrint inBill)
    return { taiLieu: taiLieuBill(`Hóa đơn ${ma}`, than, PAPER_SIZES['80mm']), chon: '.lien', rong: CHAM.bill, cao: null };
  }
  const viec = dungBoIn(d.order, st, { nhomTheoMa: d.nhom || {}, loai: [lenh.loai], inLai: !!lenh.in_lai, lan: lenh.in_lai ? soLanInLai(hd) : null, kem: hd?.tem })[0];
  if (!viec) return { taiLieu: taiLieuIn(ma, '', '80mm'), chon: '.trang', rong: CHAM.bill, cao: null };   // không có món cần in → 0 tờ
  if (thu) viec.trang.forEach((t) => { if (lenh.loai === 'tem') t.dau = CHU_IN_THU; else t.ma = CHU_IN_THU; });   // tem: dòng đầu · phiếu pha chế: dòng mã tờ
  if (lenh.loai === 'tem' && lenh.to_so > 0) {
    // in lại một ly: giữ mọi bản của đúng ly đó (cùng cách lọc với components/InvoicePrint.jsx)
    const motBan = viec.trang.length / Math.max(1, Number(docBoIn(st).tem.ban) || 1);   // trang = tem từng ly × số bản
    viec.trang = viec.trang.filter((_, i) => (i % motBan) + 1 === lenh.to_so);
  }
  const than = html(<VungTrang viec={viec} cha={() => {}} />);
  if (lenh.loai === 'tem') {
    const khoTem = docBoIn(st).tem;   // khổ cài đặt đi cùng lệnh (du_lieu.settings) — cùng số với đường in qua trình duyệt
    return { taiLieu: taiLieuIn(`Tem ${ma}`, than, viec.kho), chon: '.trang', rong: khoTem.rong * CHAM_MOI_MM, cao: khoTem.cao * CHAM_MOI_MM, khe: khoTem.khe };
  }
  return { taiLieu: taiLieuIn(`Phiếu pha chế ${ma}`, than, viec.kho), chon: '.trang', rong: viec.kho === '58mm' ? CHAM.phieu58 : CHAM.phieu80, cao: null };
}

/** Ghi tài liệu vào khung cùng nguồn, chờ ảnh, trả vùng từng tờ (toạ độ trên trang chính). */
async function ve(lenh) {
  document.querySelectorAll('iframe.ve').forEach((f) => f.remove());
  const { taiLieu, chon, rong, cao, khe } = dungTaiLieu(lenh);
  const f = document.createElement('iframe');
  f.className = 've';
  f.style.cssText = `position:absolute;left:0;top:0;width:${RONG_KHUNG}px;height:20000px;border:0;background:#fff`;
  document.body.appendChild(f);
  const w = f.contentWindow;
  w.document.open();
  w.document.write(taiLieu);
  w.document.close();
  await Promise.all(Array.from(w.document.images).map((i) => (i.complete ? null : new Promise((r) => { i.onload = r; i.onerror = r; }))));
  if (w.document.fonts?.ready) await w.document.fonts.ready;
  return Array.from(w.document.querySelectorAll(chon)).map((el) => {
    const r = el.getBoundingClientRect();
    return { x: r.left, y: r.top, w: r.width, h: r.height, rong, cao, khe };
  });
}

/** Ảnh chụp (PNG base64) → ảnh 1-bit đúng `rong` chấm (cao: giữ tỉ lệ, hoặc ép đúng `cao` cho tem). */
async function mot(png, rong, cao = null) {
  const anh = new Image();
  await new Promise((xong, loi) => { anh.onload = xong; anh.onerror = () => loi(new Error('ANH_HONG')); anh.src = `data:image/png;base64,${png}`; });
  const c = cao || Math.max(1, Math.round((anh.height * rong) / anh.width));
  const cv = document.createElement('canvas');
  cv.width = rong;
  cv.height = c;
  const g = cv.getContext('2d');
  g.fillStyle = '#fff';
  g.fillRect(0, 0, rong, c);
  g.drawImage(anh, 0, 0, rong, c);
  const px = g.getImageData(0, 0, rong, c).data;
  const moiHang = Math.ceil(rong / 8);
  const bits = new Uint8Array(moiHang * c);
  for (let y = 0; y < c; y++) {
    for (let x = 0; x < rong; x++) {
      const i = (y * rong + x) * 4;
      const sang = (px[i] * 299 + px[i + 1] * 587 + px[i + 2] * 114) / 1000;
      if (sang < NGUONG_DEN && px[i + 3] > 0) bits[y * moiHang + (x >> 3)] |= 0x80 >> (x & 7);
    }
  }
  let s = '';
  for (let i = 0; i < bits.length; i += 0x8000) s += String.fromCharCode(...bits.subarray(i, i + 0x8000));
  return { rong, cao: c, bits: btoa(s) };
}

export default function VeTrang() {
  useEffect(() => {
    window.veTrang = { ve, mot };
    document.title = 'Trạm in — trang vẽ';
    return () => { delete window.veTrang; };
  }, []);
  return null;
}
