/**
 * InvoicePrint.jsx - Component in hóa đơn
 * Phase A: Hệ thống hóa đơn cơ bản
 * 
 * FIX:
 * - Sửa chữ bị nhảy ra ngoài (overflow)
 * - Hiển thị chi tiết thanh toán (TM, CK, Số dư, Nợ)
 * - Checkbox TM/CK cho đơn ghi nợ
 * 
 * Props:
 * - order: Object chứa thông tin đơn hàng
 * - settings: Object chứa cài đặt hóa đơn từ pos_settings
 * - paperSize: '58mm' | '80mm' (default từ settings; giá trị lạ / A5 / A4 cũ → 80mm — KH-QUAY-2)
 * - onClose: Function đóng modal
 * - onPrintComplete: Function callback sau khi in xong
 * - inLai: true → in lại từ màn Đơn hàng (bill + tem + phiếu đều mang dòng "IN LẠI")
 * - nhomTheoMa: bảng mã món → nhóm nếu nơi gọi đã có; không có thì tự tải
 * - epTrinhDuyet: true → in qua trình duyệt kể cả khi trạm in đang bật (nút "In bằng máy này" ở màn Trạm in — P17 B3)
 * - chiLoai: mảng loại tờ chọn sẵn (thay cờ bật của cài đặt) — "In bằng máy này" chỉ in đúng các tờ đang chờ
 * - chiLy: mảng ly in tem (in lại) — các ly khác bỏ sẵn; onPrintComplete(code, kho, { loai, lyBo }) báo đúng tờ + ly đã in
 *
 * HD-1: bill vẽ từ GET /api/pos/hoa-don/:id (một cửa dữ liệu, cùng số lúc mua và lúc in lại) — 2 tờ GIAO KHÁCH / LƯU QUẦY
 * (cài đặt `invoice_so_to`). Cửa lỗi / đơn không có id → rơi về bố cục cũ (InvoicePreview), việc in không bị chặn.
 *
 * P16: ngoài bill còn tem cốc + phiếu pha chế; loại nào in, mấy bản: cài đặt `invoice_print_set`
 * (utils/inPhieu.js). Bấm In → lần lượt từng loại, mỗi loại một hộp in.
 *
 * P17: trạm in đang bật (GET /in/tom-tat → bat) → bấm In GỬI LỆNH vào hàng đợi (POST /in/lenh), trạm in thẳng ra máy; không mở
 * hộp in. Chưa bật / không hỏi được trạm / epTrinhDuyet → in qua trình duyệt như cũ (Cấm bỏ đường này). In lại: chọn từng ly để in tem.
 *
 * LƯU TRỮ:
 * - Hóa đơn được log vào bảng pos_invoice_logs khi in
 * - invoice_number được lưu vào pos_orders
 */

import { useState, useRef, useMemo, useEffect } from 'react';
import { X, Printer } from 'lucide-react';
import InvoicePreview, { HoaDonTo } from './InvoicePreview';
import { VungTrang, useNhomTheoMa, taiLieuIn, inQuaIframe } from './InPhieu';
import { LOAI_IN, NHAN_LOAI, docBoIn, dungBoIn, khoHoaDon } from '../utils/inPhieu';
import { danhSachTo, gomCombo, sanSangIn, soLanInLai, tenTrongCombo } from '../utils/hoaDon';
import { thanGuiTram, lyBoTuChiLy } from '../utils/tramIn';
import { api, inTramApi, fetchCoHan } from '../utils/api';   // HAN-CHO-1: fetchCoHan = fetch có hạn chờ
import { hienNgayGio } from '../utils/ngayVN';
import { baoXong, baoLoi, lyDoLoi } from './thongBaoKho.js';   // BAO-1a

// ═══════════════════════════════════════════════════════════════════════════
// PAPER SIZE CONFIG - Chuẩn kích thước thực tế
// ═══════════════════════════════════════════════════════════════════════════
export const PAPER_SIZES = {
  '58mm': { 
    width: '58mm',
    minWidth: '180px',
    maxWidth: '220px',
    name: '58mm (Nhiệt nhỏ)', 
    fontSize: '9px',
    padding: '6px',
    productColWidth: '45%'
  },
  '80mm': { 
    width: '80mm',
    minWidth: '260px',
    maxWidth: '302px',
    name: '80mm (Nhiệt)', 
    fontSize: '10px',
    padding: '10px',
    productColWidth: '48%'
  }
};

/** COMBO-1b: các dòng của tờ DỰ PHÒNG — combo một dòng (tên + số lượng + giá một combo), món bên trong là dòng `con` không ghi tiền. Đơn không combo: y dòng gốc. */
export function dongDuPhong(order) {
  const laTopping = (x) => x.cha != null || x.dong_cha_id != null;
  return gomCombo(order.items, order.combo).flatMap(({ cb, ds }) => {
    if (!cb) return ds.map(([x]) => x);
    const chinh = ds.map(([x]) => x).filter((x) => !laTopping(x));
    const sl = cb.so_luong ?? chinh[0].quantity;
    const mot = (gia) => chinh.reduce((s, x) => s + gia(x) * x.quantity, 0) / sl;
    const goc = mot((x) => x.unit_price), tra = mot((x) => x.tier_unit_price ?? x.unit_price);
    let thu = 0;
    return [{ product_name: cb.ten, quantity: sl, unit_price: goc, tier_unit_price: tra < goc ? tra : null, note: chinh.map((x) => x.note ?? x.notes).filter(Boolean).join(', ') },
      ...ds.map(([x]) => (laTopping(x) ? x : { ...x, con: true, note: '', notes: '', product_name: `· ${tenTrongCombo(x.product_name, cb, thu++)}` }))];
  });
}

/** Tài liệu in của bill: `than` = các tờ (innerHTML), `paper` = một dòng PAPER_SIZES. P17: in qua trình duyệt và trang vẽ của trạm
 *  (pages/TramIn/VeTrang.jsx) cùng gọi hàm này — một mẫu bill, một chỗ. */
export function taiLieuBill(tieuDe, than, paper) {
  return `
        <!DOCTYPE html>
        <html>
        <head>
          <title>${tieuDe}</title>
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { 
              font-family: Arial, sans-serif; 
              font-size: ${paper.fontSize};
              width: ${paper.width};
              max-width: ${paper.width};
              margin: 0 auto;
              padding: ${paper.padding};
            }
            .invoice { 
              width: 100%; 
              overflow-wrap: break-word;
              word-wrap: break-word;
              word-break: break-word;
            }
            img { max-width: 100%; height: auto; }
            .text-center { text-align: center; }
            .text-right { text-align: right; }
            .bold { font-weight: bold; }
            .mb-1 { margin-bottom: 8px; }
            .mb-2 { margin-bottom: 16px; }
            .border-b { border-bottom: 1px dashed #ccc; padding-bottom: 8px; margin-bottom: 8px; }
            .border-t { border-top: 1px dashed #ccc; padding-top: 8px; margin-top: 8px; }
            .flex { display: flex; justify-content: space-between; }
            .logo { max-width: 80px; max-height: 80px; margin: 0 auto 8px; display: block; }
            .store-name { font-size: 1.3em; font-weight: bold; }
            .invoice-number { font-size: 1.1em; }
            table { 
              width: 100%; 
              border-collapse: collapse; 
              table-layout: fixed;
            }
            th, td { 
              padding: 4px 2px; 
              text-align: left; 
              overflow: hidden;
              text-overflow: ellipsis;
              vertical-align: top;
            }
            th:last-child, td:last-child { text-align: right; }
            .total-row { font-size: 1.2em; font-weight: bold; }
            .debt-box {
              background: #fff3cd;
              border: 1px solid #ffc107;
              padding: 8px;
              margin-top: 8px;
              border-radius: 4px;
            }
            @media print {
              body { 
                width: ${paper.width}; 
                max-width: ${paper.width};
                padding: ${paper.padding};
              }
              @page { 
                size: ${paper.width} auto; 
                margin: 2mm; 
              }
            }
          </style>
        </head>
        <body>
          ${than}
        </body>
        </html>
      `;
}

// ═══════════════════════════════════════════════════════════════════════════
// HELPER FUNCTIONS
// ═══════════════════════════════════════════════════════════════════════════
const formatPrice = (price) => {
  if (!price && price !== 0) return '0đ';
  return price.toLocaleString('vi-VN') + 'đ';
};

const formatDateTime = (dateStr) => hienNgayGio(dateStr || new Date());   // GIO-VN-1: in theo giờ VN (chưa có giờ đơn → lúc in, đồng hồ máy)

// ═══════════════════════════════════════════════════════════════════════════
// MAIN COMPONENT
// ═══════════════════════════════════════════════════════════════════════════
export default function InvoicePrint({ 
  order, 
  settings = {}, 
  paperSize: initialPaperSize,
  successInfo,
  inLai = false,
  nhomTheoMa: nhomBietSan,
  epTrinhDuyet = false,
  chiLoai,
  chiLy,
  onClose,
  onPrintComplete
}) {
  const boIn = useMemo(() => docBoIn(settings), [settings]);
  const [paperSize, setPaperSize] = useState(khoHoaDon(initialPaperSize || boIn.bill.kho));
  const [printing, setPrinting] = useState(false);
  const [invoiceNumber, setInvoiceNumber] = useState(order.invoice_number || '');
  const [chon, setChon] = useState(() => Object.fromEntries(LOAI_IN.map((l) => [l, chiLoai ? chiLoai.includes(l) : boIn[l].bat])));
  const [xem, setXem] = useState('bill');
  const [hd, setHd] = useState(null);          // HD-1: dữ liệu hoá đơn từ máy chủ
  const [hdLoi, setHdLoi] = useState(false);
  const printRef = useRef(null);
  const vungRef = useRef({});
  const daTuMo = useRef(false);
  const { nhomTheoMa, sanSang } = useNhomTheoMa(nhomBietSan);
  // P17: undefined = đang hỏi trạm · null = in qua trình duyệt · object = tóm tắt trạm (bat → gửi lệnh)
  const [tram, setTram] = useState(epTrinhDuyet ? null : undefined);
  const [lyBo, setLyBo] = useState(() => new Set());   // in lại: các ly (1..n) KHÔNG in tem
  const lanInLai = inLai ? soLanInLai(hd) : null;   // MỘT công thức "LẦN n" cho mọi tờ, mọi đường (utils/hoaDon.js)
  const tatCa = useMemo(
    () => dungBoIn(order, settings, { nhomTheoMa, loai: LOAI_IN, inLai, lan: lanInLai, kem: hd?.tem }),   // TEM-LY-2: tên gọi + cách nhận do máy chủ dựng
    [order, settings, nhomTheoMa, inLai, lanInLai, hd],
  );
  const temGoc = tatCa.find((v) => v.loai === 'tem');
  const soTemBan = Math.max(1, Number(boIn.tem.ban) || 1);
  const soTemMotBan = temGoc ? temGoc.trang.length / soTemBan : 0;   // trang = tem từng ly × số bản (dungBoIn)
  const viec = tatCa.filter((v) => chon[v.loai]).map((v) => (v.loai === 'tem' && lyBo.size && soTemMotBan
    ? { ...v, trang: v.trang.filter((_, i) => !lyBo.has((i % soTemMotBan) + 1)) } : v)).filter((v) => v.trang.length);
  const dungTram = !!tram?.bat && !!order?.id;
  useEffect(() => { if (chiLy) setLyBo(lyBoTuChiLy(chiLy, soTemMotBan)); }, [chiLy, soTemMotBan]);

  useEffect(() => {
    if (epTrinhDuyet) return undefined;
    let huy = false;
    inTramApi.tomTat()
      .then((r) => { if (!huy) setTram(r); })
      .catch(() => { if (!huy) setTram(null); });   // không hỏi được trạm → in qua trình duyệt như cũ
    return () => { huy = true; };
  }, [epTrinhDuyet]);

  useEffect(() => {
    if (!order?.id) return undefined;
    let huy = false;
    api.get(`/hoa-don/${order.id}`)
      .then((r) => { if (!huy) setHd(r.hoa_don); })
      .catch((e) => { console.warn('Không tải được dữ liệu hoá đơn (dùng bố cục cũ):', e); if (!huy) setHdLoi(true); });
    return () => { huy = true; };
  }, [order?.id]);
  const cacTo = useMemo(() => (hd ? danhSachTo(hd, settings, { inLai }) : null), [hd, settings, inLai]);
  const sanSangDeIn = sanSangIn({ sanSang, coId: !!order?.id, hd, hdLoi });   // nút In và tự mở in dùng chung: in sớm sẽ ra bố cục cũ

  // Get paper config (for print sizing)
  const paper = PAPER_SIZES[paperSize];

  // Parse invoice_config từ settings (cùng format với InvoiceSettings/InvoicePreview)
  const invoiceConfig = useMemo(() => {
    // Default config nếu chưa cài đặt
    const defaults = {
      show: {
        logo: true, store_name: true, slogan: true, address: true, phone: true, email: false,
        invoice_number: true, order_code: true, datetime: true, staff: true, qr_code: true,
        customer_name: true, customer_phone: true, customer_address: true, customer_balance: true,
        customer_type: false, customer_note: false,
        col_stt: true, col_product_code: false, col_unit: false, col_price: true,
        discount_detail: true, shipping_fee: true, amount_words: false, payment_checkbox: true,
        sig_seller: true, sig_shipper: true, sig_customer: true,
        thank_you: true, policy: true
      },
      text: {
        store_name: settings.store_name || 'TỨ QUÝ ĐƯỜNG',
        slogan: settings.store_slogan || '',
        address: settings.store_address || '',
        phone: settings.store_phone || '',
        email: settings.store_email || '',
        thank_you: settings.invoice_thank_you || 'Cảm ơn quý khách!',
        policy: settings.invoice_policy || ''
      },
      align: { header: 'center', order_info: 'justify', customer: 'left', totals: 'right', signatures: 'justify', footer: 'center' }
    };

    try {
      if (settings.invoice_config) {
        const saved = JSON.parse(settings.invoice_config);
        // Merge: defaults ← saved (đảm bảo field mới không bị undefined)
        return {
          ...defaults,
          ...saved,
          show: { ...defaults.show, ...(saved.show || {}) },
          text: { ...defaults.text, ...(saved.text || {}) },
          align: { ...defaults.align, ...(saved.align || {}) }
        };
      }
    } catch (e) {
      console.warn('Không parse được invoice_config đã lưu (dữ liệu hỏng, dùng mặc định):', e);
    }
    return defaults;
  }, [settings]);

  // Map order data sang format InvoicePreview
  const orderData = useMemo(() => ({
    invoice_number: invoiceNumber || order.invoice_number || '',
    order_code: order.code,
    datetime: formatDateTime(order.created_at),
    staff: order.created_by,
    customer: {
      name: order.customer_name || 'Khách lẻ',
      phone: order.customer_phone || '',
      address: order.customer_address || '',
      balance: order.customer_balance || 0,
      type: order.customer_type || '',
      note: order.customer_note || '',
      tier: order.customer_tier || null,
    },
    items: dongDuPhong(order).map(item => ({
      code: item.product_code,
      ...(item.con ? { con: true } : {}),   // COMBO-1b: món trong combo — không ghi tiền
      name: item.cha != null || item.dong_cha_id != null ? `+ ${item.product_name}` : item.product_name,   // TOPPING-1: dòng topping dưới ly (bản in dự phòng)
      unit: item.unit || '',
      qty: item.quantity,
      price: item.unit_price,
      total: (item.unit_price || 0) * (item.quantity || 0),
      note: item.note ?? item.notes ?? '',
      flash_price: item.flash_unit_price ?? null,
      tier_price: item.tier_unit_price ?? item.gia_ct ?? null,   // CT-1c: đơn chương trình — giá đã trả (0 = món miễn)
      la_ct: item.gia_ct != null && item.tier_unit_price == null,
      signup_price: item.signup_unit_price ?? null,
    })),
    subtotal: order.subtotal || 0,
    discount: order.discount || 0,
    flash_discount: order.flash_discount || 0,
    tier_discount: order.tier_discount || 0,
    giam_ct: order.giam_ct || 0,   // CT-1c
    giam_dot: order.giam_dot || 0,   // GIAM-DOT-1: giá dòng (tier_price) đã gồm đợt — tiền hàng / chiết khấu trừ phần này
    discount_type: order.discount_type,
    discount_value: order.discount_value,
    discount_code: order.discount_code,
    shipping: order.shipping_fee || 0,
    total: order.total || 0,
    payment_method: order.payment_method,
    kenh: order.kenh || null,   // KENH-1b: nhãn "🛍 Sàn <kênh>" ở bản in dự phòng
    cash_amount: order.cash_amount,   // LAM-TRON-1: tiền mặt thật thu = cash_amount + lam_tron (dòng làm tròn của tờ dự phòng)
    lam_tron: order.lam_tron,
    tien_le_trang_thai: order.tien_le_trang_thai,   // vao_vi → dòng "Tiền lẻ cộng vào ví" (cùng chữ tờ HD-1)
    cash_received: order.cash_received,
    change_amount: order.change_amount,
    debt_amount: order.debt_amount,
    balance_amount: order.balance_amount,
    signup_code: order.signup_code || null,
    signup_nhan: order.signup_nhan || null,   // POS-NHANDIEM-UI-v1
    signup_loi: order.signup_loi || null,
  }), [order, invoiceNumber]);

  // ═══════════════════════════════════════════════════════════════════════════
  // GET NEXT INVOICE NUMBER
  // ═══════════════════════════════════════════════════════════════════════════
  const getNextInvoiceNumber = async () => {
    if (invoiceNumber) return invoiceNumber;
    
    try {
      const token = localStorage.getItem('pos_token');
      const res = await fetchCoHan('/api/pos/settings/invoice/next-number', {
        headers: { 'Authorization': 'Bearer ' + token }
      });
      const data = await res.json();
      if (data.success) {
        setInvoiceNumber(data.data.invoiceNumber);
        return data.data.invoiceNumber;
      }
    } catch (err) {
      console.error('Get invoice number error:', err);
    }
    return '';
  };

  // ═══════════════════════════════════════════════════════════════════════════
  // PRINT FUNCTION
  // ═══════════════════════════════════════════════════════════════════════════
  const inBill = async (viecBill) => {
      // Lấy số hóa đơn mới nếu chưa có
      const invNumber = await getNextInvoiceNumber();
      
      // Log in hóa đơn vào database — lỗi log KHÔNG được chặn việc in (và các loại in sau bill)
      try {
        const token = localStorage.getItem('pos_token');
        await fetchCoHan('/api/pos/settings/invoice/log', {
          method: 'POST',
          headers: {
            'Authorization': 'Bearer ' + token,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            order_id: order.id,
            order_code: order.code,
            invoice_number: invNumber,
            paper_size: paperSize,
            print_type: 'print'
          })
        });
      } catch (err) {
        console.warn('Không ghi được log in hóa đơn (vẫn in):', err);
      }

      // Dựng tài liệu in (iframe ẩn: không dính chặn popup khi in nhiều loại liên tiếp)
      const banner = viecBill.inLai && !cacTo   // bố cục mới tự mang dòng "IN LẠI · LẦN n"
        ? '<div style="text-align:center;font-weight:bold;border:2px solid #000;padding:2px;margin-bottom:6px">IN LẠI</div>' : '';
      const thanBill = viecBill.trang.map((_, i) =>
        `<div${i < viecBill.trang.length - 1 ? ' style="page-break-after:always"' : ''}>${banner}${printRef.current.innerHTML}</div>`).join('');
      await inQuaIframe(taiLieuBill(`Hóa đơn ${order.code}`, thanBill, paper));
  };

  // P17: trạm đang bật → một lệnh cho mỗi loại đã chọn (tem in lại: từng ly đã chọn). Trạm tự đánh số hoá đơn + ghi sổ in khi in xong bill.
  // Gửi lỗi → lệnh KHÔNG vào hàng: hộp in chuyển sang in qua trình duyệt, bấm In lần nữa là in bằng máy này.
  const guiTram = async () => {
    try {
      await inTramApi.gui(thanGuiTram({ orderId: order.id, loai: viec.map((v) => v.loai), soLien: cacTo?.length, soLy: soTemMotBan, lyBo, inLai }));
    } catch (err) {
      setTram(null);
      baoLoi('Chưa gửi được lệnh tới trạm in (đơn đã lưu, không bị ảnh hưởng) — bấm In lần nữa để in bằng máy này', lyDoLoi(err));
      return false;
    }
    baoXong(`Đã gửi ${inLai ? 'lệnh in lại' : 'lệnh in'} ${order.code} tới trạm in`);
    return true;
  };

  // In theo bộ đã chọn: bill → tem → phiếu pha chế, mỗi loại một hộp in. In hỏng KHÔNG đụng tới đơn (đã lưu từ trước).
  const handlePrint = async () => {
    if (!printRef.current) return;   // modal đã đóng (tự mở in chạy trễ)
    setPrinting(true);
    if (dungTram) {
      const ok = await guiTram();
      setPrinting(false);
      if (ok && onPrintComplete) onPrintComplete(order.code, paperSize, { loai: viec.map((v) => v.loai), lyBo });
      return;
    }

    // Mỗi loại một lần thử riêng: loại này hỏng thì các loại sau vẫn in; báo lỗi một lần ở cuối
    const loi = [];
    for (const v of viec) {
      try {
        if (v.loai === 'bill') {
          await inBill(v);
        } else {
          const than = vungRef.current[v.loai]?.innerHTML;
          if (than) await inQuaIframe(taiLieuIn(`${NHAN_LOAI[v.loai]} ${order.code}`, than, v.kho));
        }
      } catch (err) {
        console.error('Print error:', v.loai, err);
        loi.push(`${NHAN_LOAI[v.loai]}: ${lyDoLoi(err)}`);
      }
    }
    if (loi.length) baoLoi('Chưa in được (đơn đã lưu, không bị ảnh hưởng)', loi.join('; '));
    setPrinting(false);

    if (!loi.length) baoXong(inLai ? `Đã gửi lệnh in lại hóa đơn ${order.code}` : `Đã gửi lệnh in hóa đơn ${order.code}`);   // trình duyệt không phân biệt in và huỷ ở hộp in → chỉ nói đã gửi lệnh
    if (!loi.length && onPrintComplete) {
      onPrintComplete(order.code, paperSize, { loai: viec.map((v) => v.loai), lyBo });
    }
  };

  // "Tự mở in sau thanh toán": đúng một lần, sau khi tem/phiếu đã vẽ (cần bảng nhóm món) — chỉ ở màn thanh toán, không phải In lại
  useEffect(() => {
    if (!successInfo || inLai || !boIn.tu_mo || !sanSangDeIn || tram === undefined || daTuMo.current || !viec.length) return;   // P17: chờ biết trạm bật hay không
    daTuMo.current = true;
    setTimeout(handlePrint, 0);   // chờ React vẽ xong vùng tem / phiếu
  });

  // ═══════════════════════════════════════════════════════════════════════════
  // RENDER
  // ═══════════════════════════════════════════════════════════════════════════
  return (
    <div style={{
      position: 'fixed',
      top: 0, left: 0, right: 0, bottom: 0,
      background: 'rgba(0,0,0,0.6)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1100,
      padding: '1rem'
    }}>
      <div style={{
        background: 'white',
        borderRadius: '12px',
        width: '95%',
        maxWidth: '450px',
        maxHeight: '90vh',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)'
      }}>
        {/* Header */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '1rem 1.5rem',
          borderBottom: '1px solid #e2e8f0',
          background: successInfo ? '#22c55e' : '#f8fafc'
        }}>
          <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem', color: successInfo ? 'white' : 'inherit' }}>
            {successInfo ? '✅ Thanh toán thành công!' : '🧾 Xem trước hóa đơn'}
          </h3>
          <button 
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: '0.25rem',
              color: successInfo ? 'white' : '#64748b'
            }}
          >
            <X size={24} />
          </button>
        </div>

        {/* Success Info: Tiền thối, số dư */}
        {successInfo && (
          <div style={{
            padding: '0.75rem 1.5rem',
            background: '#f0fdf4',
            borderBottom: '1px solid #bbf7d0',
            display: 'flex',
            justifyContent: 'center',
            gap: '1.5rem',
            flexWrap: 'wrap',
            fontSize: '0.95rem'
          }}>
            <span><strong>Đơn:</strong> {order.code}</span>
            {successInfo.paymentMethod === 'cash' && successInfo.change > 0 && (
              <span style={{ color: '#16a34a', fontWeight: 'bold', fontSize: '1.05rem' }}>
                💰 Tiền thối: {formatPrice(successInfo.change)}
              </span>
            )}
            {successInfo.balanceUsed > 0 && successInfo.balanceAfter !== undefined && (
              <span>Dư còn: <strong>{formatPrice(successInfo.balanceAfter)}</strong></span>
            )}
            {successInfo.debtAmount > 0 && (
              <span style={{ color: '#ea580c' }}>Ghi nợ: <strong>{formatPrice(successInfo.debtAmount)}</strong></span>
            )}
          </div>
        )}

        {/* P16: chọn loại sẽ in (tích) + loại đang xem trước (bấm tên) */}
        <div style={{ padding: '0.5rem 1.5rem', borderBottom: '1px solid #e2e8f0', display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
          {inLai && <b style={{ color: '#dc2626' }}>IN LẠI</b>}
          {dungTram && <b style={{ color: '#15803d' }}>→ Trạm in</b>}
          {LOAI_IN.map((l) => {
            const v = tatCa.find((x) => x.loai === l);
            return (
              <label key={l} style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', padding: '0.3rem 0.6rem', borderRadius: '6px', background: xem === l ? '#dbeafe' : '#f1f5f9', opacity: v ? 1 : 0.5 }}>
                <input type="checkbox" disabled={!v} checked={!!v && !!chon[l]} onChange={() => setChon((c) => ({ ...c, [l]: !c[l] }))} />
                <button type="button" onClick={() => setXem(l)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontWeight: xem === l ? 'bold' : 'normal' }}>
                  {NHAN_LOAI[l]}{v ? ` ×${v.trang.length}` : ' (không có món)'}
                </button>
              </label>
            );
          })}
        </div>

        {/* Paper Size Selector */}
        {xem === 'bill' && <div style={{
          padding: '0.75rem 1.5rem',
          borderBottom: '1px solid #e2e8f0',
          display: 'flex',
          gap: '0.5rem',
          flexWrap: 'wrap'
        }}>
          {Object.entries(PAPER_SIZES).map(([key, config]) => (
            <button
              key={key}
              onClick={() => setPaperSize(key)}
              style={{
                padding: '0.5rem 0.75rem',
                background: paperSize === key ? '#3b82f6' : '#f1f5f9',
                color: paperSize === key ? 'white' : '#333',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '0.85rem',
                fontWeight: paperSize === key ? 'bold' : 'normal'
              }}
            >
              {config.name}
            </button>
          ))}
        </div>}

        {/* Invoice Preview - dùng InvoicePreview (cùng component với Cài đặt HĐ) */}
        <div style={{
          flex: 1,
          overflow: 'auto',
          padding: '1rem',
          background: '#e5e7eb',
          display: 'flex',
          justifyContent: 'center'
        }}>
          <div style={{ display: xem === 'bill' ? 'block' : 'none' }}>
            <div ref={printRef}>
              {cacTo ? cacTo.map((to, i) => (
                <div key={to.lien} style={i < cacTo.length - 1 ? { pageBreakAfter: 'always' } : undefined}>
                  <HoaDonTo to={to} size={paperSize} logo={settings.store_logo || ''} />
                </div>
              )) : (
                <InvoicePreview
                  config={invoiceConfig}
                  size={paperSize}
                  logo={settings.store_logo || ''}
                  orderData={orderData}
                />
              )}
            </div>
          </div>
          {tatCa.filter((v) => v.loai !== 'bill').map((v) => (
            <div key={v.loai} style={{ display: xem === v.loai ? 'block' : 'none', zoom: 2, boxShadow: '0 0 4px #888' }}>
              <VungTrang viec={v} cha={(el) => { vungRef.current[v.loai] = el; }} />
            </div>
          ))}
          {xem !== 'bill' && !tatCa.some((v) => v.loai === xem) && <p>Đơn này không có món cần {NHAN_LOAI[xem].toLowerCase()}.</p>}
        </div>

        {/* P17 B4b: in lại tem — chọn từng ly */}
        {inLai && chon.tem && soTemMotBan > 1 && (
          <div style={{ padding: '0.5rem 1.5rem', borderTop: '1px solid #e2e8f0', display: 'flex', gap: '0.4rem', flexWrap: 'wrap', alignItems: 'center', fontSize: '0.85rem' }}>
            <span>Tem ly:</span>
            {Array.from({ length: soTemMotBan }, (_, i) => i + 1).map((k) => (
              <label key={k} style={{ display: 'flex', alignItems: 'center', gap: '0.2rem', padding: '0.2rem 0.5rem', borderRadius: '6px', background: '#f1f5f9' }}>
                <input type="checkbox" checked={!lyBo.has(k)}
                  onChange={() => setLyBo((b) => { const m = new Set(b); if (m.has(k)) m.delete(k); else m.add(k); return m; })} />
                {temGoc.trang[k - 1]?.ten ? `${k}. ${temGoc.trang[k - 1].ten}` : `Ly ${k}`}
              </label>
            ))}
            {soTemBan > 1 && <span>(×{soTemBan} bản)</span>}
          </div>
        )}

        {/* Footer Buttons */}
        <div style={{
          display: 'flex',
          gap: '0.75rem',
          padding: '1rem 1.5rem',
          borderTop: '1px solid #e2e8f0',
          background: '#f8fafc'
        }}>
          <button
            onClick={onClose}
            style={{
              flex: 1,
              padding: '0.875rem',
              background: successInfo ? '#3b82f6' : '#f1f5f9',
              color: successInfo ? 'white' : '#333',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: 'bold',
              fontSize: '0.95rem'
            }}
          >
            {successInfo ? '➕ Đơn mới' : 'Đóng'}
          </button>
          <button
            onClick={handlePrint}
            disabled={printing || !sanSangDeIn || tram === undefined || !viec.length}   // chờ bảng nhóm món: in sớm sẽ bỏ qua nhóm đã tắt
            style={{
              flex: 2,
              padding: '0.875rem',
              background: successInfo ? '#22c55e' : '#3b82f6',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: printing ? 'not-allowed' : 'pointer',
              fontWeight: 'bold',
              fontSize: '0.95rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              opacity: printing ? 0.7 : 1
            }}
          >
            <Printer size={18} />
            {printing ? 'Đang xử lý...' : `🖨 ${inLai ? 'In lại' : 'In'}${dungTram ? ' qua trạm' : ''}${viec.length ? '' : ' (chưa chọn loại)'}`}
          </button>
        </div>
      </div>
    </div>
  );
}
