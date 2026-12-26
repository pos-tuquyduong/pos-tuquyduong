/**
 * InvoicePreview.jsx - Component preview hóa đơn realtime
 * Hiển thị hóa đơn theo config và size được chọn
 */
import { useMemo } from 'react';
import { qrSvg } from '../utils/veQr';
import { tienDuPhong, nhomMa } from '../utils/hoaDon';   // GIAM-DOT-1: tiền hàng / chiết khấu — một hàm, có bài thử
import { diaChiHien } from '../utils/diaChi';   // SO-DIA-CHI-1: không in mã vị trí làm chữ

// Sample data for preview
const SAMPLE_DATA = {
  invoice_number: '00001/2026',
  order_code: 'DH-230126-001',
  datetime: '23/01/2026 11:30',
  staff: 'Nhân viên A',
  customer: {
    name: 'Nguyễn Văn A',
    phone: '0901234567',
    address: '123 Nguyễn Trãi, Thanh Xuân, Hà Nội',
    balance: 150000,
    type: 'VIP',
    note: 'Giao buổi sáng'
  },
  items: [
    { code: 'HTS01', name: 'Hồng Tân Sinh', unit: 'Túi', qty: 2, price: 25000, total: 50000 },
    { code: 'LTK01', name: 'Lục Tân Khí', unit: 'Túi', qty: 1, price: 30000, total: 30000 },
    { code: 'TQD01', name: 'Trà Tứ Quý', unit: 'Hộp', qty: 1, price: 45000, total: 45000 }
  ],
  subtotal: 125000,
  discount: 12500,
  discount_type: 'percent',  // 'percent' | 'fixed' | null
  discount_value: 10,        // Giá trị: 10 (%) hoặc 50000 (đ)
  discount_code: null,       // Mã code nếu có
  shipping: 15000,
  total: 127500,
  // Payment info (hiển thị section thanh toán trên hóa đơn)
  payment_method: 'cash',
  cash_received: 200000,
  change_amount: 72500,
  balance_amount: 0,
  debt_amount: 0,
  signup_code: null  // Bước 3: mã ưu đãi khách mới, null = không hiện khối này (mẫu xem trước không cần bịa mã)
};

// Number to Vietnamese words
const numberToWords = (num) => {
  if (num === 0) return 'Không đồng';
  
  const units = ['', 'nghìn', 'triệu', 'tỷ'];
  const digits = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín'];
  
  const readThreeDigits = (n) => {
    let str = '';
    const hundreds = Math.floor(n / 100);
    const tens = Math.floor((n % 100) / 10);
    const ones = n % 10;
    
    if (hundreds > 0) str += digits[hundreds] + ' trăm ';
    if (tens > 1) str += digits[tens] + ' mươi ';
    else if (tens === 1) str += 'mười ';
    else if (tens === 0 && hundreds > 0 && ones > 0) str += 'lẻ ';
    
    if (ones > 0) {
      if (tens > 1 && ones === 1) str += 'mốt';
      else if (tens >= 1 && ones === 5) str += 'lăm';
      else str += digits[ones];
    }
    
    return str.trim();
  };
  
  let result = '';
  let unitIndex = 0;
  
  while (num > 0) {
    const chunk = num % 1000;
    if (chunk > 0) {
      result = readThreeDigits(chunk) + ' ' + units[unitIndex] + ' ' + result;
    }
    num = Math.floor(num / 1000);
    unitIndex++;
  }
  
  return result.trim().replace(/\s+/g, ' ') + ' đồng';
};

// Format currency
const formatCurrency = (num) => {
  return new Intl.NumberFormat('vi-VN').format(num);
};

export default function InvoicePreview({ config, size = '80mm', logo = '', orderData = null }) {
  // Dùng orderData thật nếu có, nếu không dùng SAMPLE_DATA (cho preview trong settings)
  const data = orderData || SAMPLE_DATA;
  // Compute styles based on size
  const styles = useMemo(() => {
    const baseStyles = {
      '58mm': {
        width: '58mm',
        padding: '3mm',
        fontSize: '8px',
        lineHeight: '1.3',
        logoSize: '30px',
        qrSize: '25px',
        titleSize: '10px',
        borderStyle: 'dashed'
      },
      '80mm': {
        width: '80mm',
        padding: '4mm',
        fontSize: '9px',
        lineHeight: '1.4',
        logoSize: '40px',
        qrSize: '35px',
        titleSize: '12px',
        borderStyle: 'dashed'
      }
    };
    return baseStyles[size] || baseStyles['80mm'];
  }, [size]);

  // Get alignment style
  const getAlign = (section) => {
    const align = config.align?.[section] || 'left';
    if (align === 'justify') return 'space-between';
    return align;
  };

  return (
    <div 
      className="invoice-preview-wrapper"
      style={{
        width: styles.width,
        padding: styles.padding,
        fontSize: styles.fontSize,
        lineHeight: styles.lineHeight,
        background: 'white',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        fontFamily: 'Arial, sans-serif',
        color: '#1a1a1a'
      }}
    >
      {/* ═══════════════════════════════════════════════════════════════════════════
          HEADER
      ═══════════════════════════════════════════════════════════════════════════ */}
      <div 
        className="invoice-header"
        style={{ 
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: '2mm',
          marginBottom: '2mm'
        }}
      >
      <div style={{ flex: 1, textAlign: getAlign('header') }}>
        {/* Thermal: Logo + Name + QR inline */}
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: config.align?.header === 'center' ? 'center' : 'space-between',
            gap: '2mm'
          }}>
            {config.show?.logo && (
              <div style={{ width: styles.logoSize, height: styles.logoSize, flexShrink: 0 }}>
                {logo ? (
                  <img src={logo} alt="Logo" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                ) : (
                  <div style={{ 
                    width: '100%', height: '100%', 
                    background: '#f0f0f0', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    fontSize: '6px',
                    color: '#999',
                    borderRadius: '2px'
                  }}>LOGO</div>
                )}
              </div>
            )}
            
            <div style={{ flex: 1, textAlign: 'center' }}>
              {config.show?.store_name && (
                <div style={{ fontWeight: 'bold', fontSize: styles.titleSize }}>
                  {config.text?.store_name || 'TỨ QUÝ ĐƯỜNG'}
                </div>
              )}
              {config.show?.slogan && config.text?.slogan && (
                <div style={{ fontSize: '7px', fontStyle: 'italic', color: '#666' }}>
                  "{config.text.slogan}"
                </div>
              )}
              {config.show?.address && config.text?.address && (
                <div style={{ fontSize: '7px', color: '#444' }}>{config.text.address}</div>
              )}
              {config.show?.phone && (
                <div style={{ fontSize: '8px' }}>{config.text?.phone || '024 2245 5565'}</div>
              )}
            </div>

            {config.show?.qr_code && (
              <div style={{ 
                width: styles.qrSize, 
                height: styles.qrSize, 
                background: '#f0f0f0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '5px',
                flexShrink: 0
              }}>QR</div>
            )}
          </div>
      </div>

      {config.show?.order_code && (
        <div style={{
          flexShrink: 0,
          background: '#f5f0e8',
          borderRadius: '4px',
          padding: '2px 6px',
          fontSize: '13px',
          fontWeight: 'bold',
          color: '#8b3a1a'
        }}>
          #{(data.order_code || '').split('-').pop()}
        </div>
      )}
      </div>

      {/* Divider */}
      <div style={{ 
        borderTop: `1px ${styles.borderStyle} #999`, 
        margin: '2mm 0' 
      }} />

      {/* ═══════════════════════════════════════════════════════════════════════════
          INVOICE TITLE
      ═══════════════════════════════════════════════════════════════════════════ */}
      <div style={{ 
        textAlign: 'center', 
        fontWeight: 'bold', 
        fontSize: '11px',
        margin: '2mm 0'
      }}>
        HÓA ĐƠN BÁN HÀNG
      </div>

      {/* ═══════════════════════════════════════════════════════════════════════════
          ORDER INFO
      ═══════════════════════════════════════════════════════════════════════════ */}
      <div style={{ 
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: getAlign('order_info'),
        gap: '1mm 3mm',
        marginBottom: '2mm',
        fontSize: '0.9em'
      }}>
        {config.show?.invoice_number && (
          <span>Số HĐ: <strong>{data.invoice_number}</strong></span>
        )}
        {config.show?.datetime && (
          <span>{data.datetime}</span>
        )}
        {config.show?.staff && (
          <span>NV: {data.staff}</span>
        )}
      </div>

      {/* Divider */}
      <div style={{ borderTop: `1px ${styles.borderStyle} #ccc`, margin: '2mm 0' }} />

      {/* ═══════════════════════════════════════════════════════════════════════════
          CUSTOMER INFO
      ═══════════════════════════════════════════════════════════════════════════ */}
      {(config.show?.customer_name || config.show?.customer_phone || config.show?.customer_address) && (
        <div style={{ 
          textAlign: getAlign('customer'),
          marginBottom: '2mm',
          fontSize: '0.95em'
        }}>
          {config.show?.customer_name && (
            <div>
              <strong>KH:</strong> {data.customer.name}
              {data.customer.tier && (
                <span style={{
                  marginLeft: '6px',
                  fontSize: '0.8em',
                  fontWeight: 'bold',
                  padding: '1px 7px',
                  borderRadius: '4px',
                  background: '#efe6fb',
                  color: '#5b3ea3'
                }}>{data.customer.tier}</span>
              )}
            </div>
          )}
          {config.show?.customer_phone && (
            <div><strong>SĐT:</strong> {data.customer.phone}</div>
          )}
          {config.show?.customer_address && (
            <div><strong>Địa chỉ:</strong> {diaChiHien(data.customer.address)}</div>
          )}
          {config.show?.customer_balance && (
            <div><strong>Số dư TK:</strong> {formatCurrency(data.customer.balance)}</div>
          )}
          {config.show?.customer_type && (
            <div><strong>Hạng Thành viên:</strong> {data.customer.type}</div>
          )}
          {config.show?.customer_note && data.customer.note && (
            <div><strong>Ghi chú:</strong> {data.customer.note}</div>
          )}
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════════════════
          PRODUCTS TABLE
      ═══════════════════════════════════════════════════════════════════════════ */}
      <table style={{ 
        width: '100%', 
        borderCollapse: 'collapse',
        fontSize: '8px',
        marginBottom: '2mm'
      }}>
        <thead>
          <tr style={{ borderBottom: '1px solid #999' }}>
            {config.show?.col_stt && <th style={{ padding: '1mm', textAlign: 'center', width: '8%' }}>STT</th>}
            {config.show?.col_product_code && <th style={{ padding: '1mm', textAlign: 'left', width: '15%' }}>Mã</th>}
            <th style={{ padding: '1mm', textAlign: 'left' }}>Sản phẩm</th>
            {config.show?.col_unit && <th style={{ padding: '1mm', textAlign: 'center', width: '10%' }}>ĐVT</th>}
            <th style={{ padding: '1mm', textAlign: 'center', width: '10%' }}>SL</th>
            {config.show?.col_price && <th style={{ padding: '1mm', textAlign: 'right', width: '18%' }}>Giá</th>}
            <th style={{ padding: '1mm', textAlign: 'right', width: '20%' }}>T.Tiền</th>
          </tr>
        </thead>
        <tbody>
          {data.items.map((item, idx) => {
            // Flash và giảm hạng KHÔNG BAO GIỜ cùng áp cho 1 món (đúng luật đã chốt: đơn dính
            // Flash thì hạng không cộng thêm) — nên tối đa chỉ 1 trong 2 có giá trị, ưu tiên hiện
            // đúng cái nào server đã tính (không cần "chọn", chỉ cần đọc đúng field có giá trị).
            const hasFlash = item.flash_price != null && item.flash_price !== item.price;
            const hasTier = !hasFlash && item.tier_price != null && item.tier_price !== item.price;
            // Bước 5: ưu đãi khách mới CHỈ giảm giá ĐÚNG 1 ĐƠN VỊ của món, khác hẳn flash/tier
            // (giảm mọi đơn vị trong dòng) — không được dùng chung công thức realPrice*qty,
            // nếu không sẽ hiện giảm nhầm cho TOÀN BỘ số lượng.
            const hasSignup = !hasFlash && !hasTier && item.signup_price != null && item.signup_price !== item.price;
            const hasDiscount = !item.con && (hasFlash || hasTier || hasSignup);   // COMBO-1b: món trong combo không ghi giá riêng
            const realPrice = hasFlash ? item.flash_price : hasTier ? item.tier_price : hasSignup ? item.signup_price : item.price;
            // Công thức đúng cho cả 2 trường hợp: flash/tier (giảm mọi đơn vị) dùng realPrice*qty
            // như cũ; signup (giảm đúng 1 đơn vị) = (qty-1) đơn vị giá gốc + 1 đơn vị đã giảm.
            const realTotal = hasSignup
              ? (item.price * Math.max(0, item.qty - 1)) + realPrice
              : realPrice * item.qty;
            return (
              <tr key={idx} style={{ borderBottom: '1px dashed #ddd' }}>
                {config.show?.col_stt && <td style={{ padding: '1mm', textAlign: 'center', verticalAlign: 'top' }}>{idx + 1}</td>}
                {config.show?.col_product_code && <td style={{ padding: '1mm', verticalAlign: 'top' }}>{item.code}</td>}
                <td style={{ padding: '1mm' }}>
                  <div style={item.con ? { paddingLeft: '2mm' } : { fontSize: '1.5em', fontWeight: 'bold' }}>{item.name}</div>
                  {item.note && (
                    <div style={{
                      display: 'inline-block',
                      fontSize: '1.1em',
                      fontWeight: 'bold',
                      color: '#0f6e56',
                      background: '#e1f5ee',
                      padding: '1px 7px',
                      borderRadius: '5px',
                      marginTop: '0.5mm'
                    }}>{item.note}</div>
                  )}
                  {!item.con && hasFlash && (
                    <div style={{ fontSize: '0.75em', color: '#a32d2d', fontWeight: 'bold', marginTop: '0.5mm' }}>⚡ Giờ vàng</div>
                  )}
                  {!item.con && hasTier && (
                    <div style={{ fontSize: '0.75em', color: '#5b3ea3', fontWeight: 'bold', marginTop: '0.5mm' }}>
                      {item.la_ct ? '🎓 Giá chương trình' : <>🎖️ Khách hàng {data.customer?.tier || 'hội viên'}</>}
                    </div>
                  )}
                </td>
                {config.show?.col_unit && <td style={{ padding: '1mm', textAlign: 'center', verticalAlign: 'top' }}>{item.unit}</td>}
                <td style={{ padding: '1mm', textAlign: 'center', verticalAlign: 'top' }}>{item.qty}</td>
                {config.show?.col_price && (
                  <td style={{ padding: '1mm', textAlign: 'right', verticalAlign: 'top' }}>
                    {hasDiscount && (
                      <div style={{ fontSize: '0.75em', color: '#999', textDecoration: 'line-through' }}>{formatCurrency(item.price)}</div>
                    )}
                    {!item.con && formatCurrency(realPrice)}
                  </td>
                )}
                <td style={{ padding: '1mm', textAlign: 'right', verticalAlign: 'top' }}>{!item.con && formatCurrency(realTotal)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {/* ═══════════════════════════════════════════════════════════════════════════
          TOTALS
      ═══════════════════════════════════════════════════════════════════════════ */}
      <div style={{ 
        textAlign: getAlign('totals'),
        borderTop: '1px solid #999',
        paddingTop: '2mm',
        marginBottom: '2mm'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1mm' }}>
          <span>Tiền hàng:</span>
          <span>{formatCurrency(tienDuPhong(data).tienHang)}</span>
        </div>

        {config.show?.discount_detail && tienDuPhong(data).chietKhau > 0 && (
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1mm', color: '#059669' }}>
            <span>Chiết khấu
              {data.discount_code ? ` (${data.discount_code})` : 
               data.discount_type === 'percent' ? ` (${data.discount_value}%)` : ''}:
            </span>
            <span>-{formatCurrency(tienDuPhong(data).chietKhau)}</span>
          </div>
        )}
        
        {config.show?.shipping_fee && data.shipping > 0 && (
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1mm' }}>
            <span>Phí giao hàng:</span>
            <span>{formatCurrency(data.shipping)}</span>
          </div>
        )}
        
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          fontWeight: 'bold',
          fontSize: '10px',
          borderTop: '1px dashed #999',
          paddingTop: '2mm',
          marginTop: '2mm'
        }}>
          <span>TỔNG CỘNG:</span>
          <span>{formatCurrency(data.total)}</span>
        </div>

        {config.show?.amount_words && (
          <div style={{ 
            fontStyle: 'italic', 
            fontSize: '0.85em', 
            marginTop: '1mm',
            textAlign: 'left'
          }}>
            ({numberToWords(data.total)})
          </div>
        )}
      </div>

      {/* ═══════════════════════════════════════════════════════════════════════════
          PAYMENT DETAILS - Chi tiết thanh toán thực tế
      ═══════════════════════════════════════════════════════════════════════════ */}
      {data.payment_method && (
        <div style={{ 
          marginBottom: '2mm',
          fontSize: '0.9em'
        }}>
          {/* Phương thức thanh toán */}
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1mm' }}>
            <span>Thanh toán:</span>
            <span style={{ fontWeight: '500' }}>
              {data.payment_method === 'cash' ? '💵 Tiền mặt' :
               data.payment_method === 'transfer' ? '🏦 Chuyển khoản' :
               data.payment_method === 'balance' ? '💰 Số dư' :
               data.payment_method === 'debt' ? '📝 Ghi nợ' :
               data.payment_method === 'cho_thu' ? '🧾 Chưa thu' :
               data.payment_method === 'combined' ? '🔀 Kết hợp' :
               data.payment_method === 'san' ? `🛍 Sàn${data.kenh?.ten ? ' ' + data.kenh.ten : ''}` : data.payment_method}{/* KENH-1b: nhãn đơn sàn (không tính tiền) */}
            </span>
          </div>

          {/* Trừ số dư */}
          {data.balance_amount > 0 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1mm', color: '#2563eb' }}>
              <span>  Trừ số dư:</span>
              <span>{formatCurrency(data.balance_amount)}</span>
            </div>
          )}

          {/* LAM-TRON-1: tiền mặt làm tròn (±) — tiền mặt thật thu = cash_amount + lam_tron (tờ HD-1 có đủ dòng; đây là tờ dự phòng) */}
          {Number(data.lam_tron) ? (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1mm' }}>
                <span>  Làm tròn (tiền mặt):</span>
                <span>{Number(data.lam_tron) > 0 ? '+' : '−'}{formatCurrency(Math.abs(Number(data.lam_tron)))}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1mm', fontWeight: '600' }}>
                <span>  Tiền mặt thu:</span>
                <span>{formatCurrency(Number(data.cash_amount) + Number(data.lam_tron))}</span>
              </div>
              {data.tien_le_trang_thai === 'vao_vi' && (
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1mm' }}>
                  <span>  Tiền lẻ cộng vào ví:</span>
                  <span>+{formatCurrency(Number(data.lam_tron))}</span>
                </div>
              )}
            </>
          ) : null}

          {/* Tiền mặt khách đưa + tiền thối */}
          {data.payment_method === 'cash' && data.cash_received > 0 && (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1mm' }}>
                <span>  Tiền khách đưa:</span>
                <span>{formatCurrency(data.cash_received)}</span>
              </div>
              {data.change_amount > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1mm', fontWeight: '600' }}>
                  <span>  Tiền thối:</span>
                  <span>{formatCurrency(data.change_amount)}</span>
                </div>
              )}
            </>
          )}

          {/* Ghi nợ */}
          {data.debt_amount > 0 && (
            <div style={{ 
              display: 'flex', justifyContent: 'space-between', marginBottom: '1mm',
              color: '#ea580c', fontWeight: '600'
            }}>
              {/* POS-CHUATHU-v1: cùng một dòng tiền, hai ý nghĩa khác nhau.
                  Đưa cho khách đang đứng chờ tờ bill ghi "Ghi nợ" là sai. */}
              <span>  {data.payment_method === 'cho_thu' ? 'CHƯA THU:' : 'Ghi nợ:'}</span>
              <span>{formatCurrency(data.debt_amount)}</span>
            </div>
          )}
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════════════════
          PAYMENT CHECKBOX
      ═══════════════════════════════════════════════════════════════════════════ */}
      {config.show?.payment_checkbox && (
        <div style={{ 
          display: 'flex', 
          gap: '4mm', 
          marginBottom: '2mm',
          fontSize: '0.9em'
        }}>
          <span>Xác nhận TT:</span>
          <label style={{ display: 'flex', alignItems: 'center', gap: '1mm' }}>
            <span style={{ 
              width: '10px', 
              height: '10px', 
              border: '1px solid #333',
              display: 'inline-block'
            }} />
            <span>TM</span>
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: '1mm' }}>
            <span style={{ 
              width: '10px', 
              height: '10px', 
              border: '1px solid #333',
              display: 'inline-block'
            }} />
            <span>CK</span>
          </label>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════════════════
          SIGNATURES
      ═══════════════════════════════════════════════════════════════════════════ */}
      {(config.show?.sig_seller || config.show?.sig_shipper || config.show?.sig_customer) && (
        <>
          <div style={{ borderTop: `1px ${styles.borderStyle} #ccc`, margin: '2mm 0' }} />
          
          <div style={{ 
            display: 'flex', 
            justifyContent: getAlign('signatures'),
            gap: '3mm',
            textAlign: 'center',
            fontSize: '0.85em'
          }}>
            {config.show?.sig_seller && (
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: '500', marginBottom: '1mm' }}>NV Bán hàng</div>
                <div style={{ 
                  height: '12mm', 
                  borderBottom: '1px dotted #999',
                  marginBottom: '1mm'
                }} />
                <div style={{ fontSize: '0.8em', color: '#666' }}>(Ký, ghi rõ họ tên)</div>
              </div>
            )}
            
            {config.show?.sig_shipper && (
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: '500', marginBottom: '1mm' }}>NV Giao hàng</div>
                <div style={{ 
                  height: '12mm', 
                  borderBottom: '1px dotted #999',
                  marginBottom: '1mm'
                }} />
                <div style={{ fontSize: '0.8em', color: '#666' }}>(Ký, ghi rõ họ tên)</div>
              </div>
            )}
            
            {config.show?.sig_customer && (
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: '500', marginBottom: '1mm' }}>Khách hàng</div>
                <div style={{ 
                  height: '12mm', 
                  borderBottom: '1px dotted #999',
                  marginBottom: '1mm'
                }} />
                <div style={{ fontSize: '0.8em', color: '#666' }}>(Ký, ghi rõ họ tên)</div>
              </div>
            )}
          </div>
        </>
      )}

      {/* ═══════════════════════════════════════════════════════════════════════════
          BƯỚC 3 (08.08.2026): MÃ ƯU ĐÃI KHÁCH MỚI — chỉ hiện khi đơn có mã (server quyết định
          có sinh mã hay không, xem orders.js). Không có config bật/tắt riêng ở đây vì việc
          bật/tắt tính năng nằm ở phía server (Bước sau sẽ có cờ bật/tắt trong Cài đặt).
      ═══════════════════════════════════════════════════════════════════════════ */}
      {/* LAM-TRON-1b: ô mã CHỈ khi máy chủ gửi chữ ô (signup_nhan) — cùng vị từ bill chính (hoaDon.js dungMaNhanDiem); không có gì để nhận thì không ô */}
      {data.signup_code && data.signup_nhan && (
        <>
          <div style={{ borderTop: `1px dashed #ccc`, margin: '2mm 0' }} />
          <div style={{ textAlign: 'center', fontSize: '0.9em' }}>
            <div style={{ color: '#666', marginBottom: '1mm' }}>{data.signup_nhan}</div>
            <div style={{ fontWeight: 'bold', fontSize: '1.3em', letterSpacing: '2px', marginBottom: '1mm' }}>
              {nhomMa(data.signup_code)}{/* LAM-TRON-1b: mã 8 số in 2 nhóm "4821 7730" */}
            </div>
            {/* POS-NHANDIEM-UI-v1: chu do MAY CHU dung san (orders.js) roi gui kem
                ma. Bill chi in, khong tu tinh — doi chuong trinh thi sua MOT cho.
                LAM-TRON-1b: khong co chu (don khong diem, khong tien thua) thi KHONG in
                cau nao — uu dai khach moi da tat, cau du phong cu se hua sai. */}
            {data.signup_loi && <div style={{ color: '#666', fontSize: '0.85em' }}>{data.signup_loi}</div>}
          </div>
        </>
      )}

      {/* ═══════════════════════════════════════════════════════════════════════════
          FOOTER
      ═══════════════════════════════════════════════════════════════════════════ */}
      {(config.show?.thank_you || config.show?.policy) && (
        <>
          <div style={{ borderTop: `1px ${styles.borderStyle} #ccc`, margin: '2mm 0' }} />
          
          <div style={{ textAlign: getAlign('footer'), fontSize: '0.9em' }}>
            {config.show?.thank_you && config.text?.thank_you && (
              <div style={{ fontWeight: '500', marginBottom: '1mm' }}>
                {config.text.thank_you}
              </div>
            )}
            {config.show?.policy && config.text?.policy && (
              <div style={{ color: '#666', fontSize: '0.85em' }}>
                {config.text.policy}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// HD-1 — MỘT TỜ hoá đơn bố cục mới. `to` = kết quả utils/hoaDon.js dungHoaDon (đã dựng đủ chữ + số); file này chỉ VẼ.
// Máy in nhiệt lệnh thô (P17, sau) dùng `mon[].chu_giam` thay cho gạch ngang.
// ═══════════════════════════════════════════════════════════════════════════
const CO_TO = {
  '58mm': { w: '58mm', chu: 9, qr: 64, bill: 30 },
  '80mm': { w: '80mm', chu: 11, qr: 84, bill: 40 },
};
const hang = { display: 'flex', justifyContent: 'space-between', gap: 8 };
const tieuDe = { ...hang, fontSize: '0.85em', fontWeight: 700, color: '#444', borderTop: '1px dashed #888', paddingTop: 4, marginTop: 6 };

export function HoaDonTo({ to, size = '80mm', logo = '' }) {
  const co = CO_TO[size] || CO_TO['80mm'];
  const svg = useMemo(() => (to?.dau?.qr ? qrSvg(to.dau.qr) : ''), [to?.dau?.qr]);
  if (!to) return null;
  const { dau } = to;
  return (
    <div className="hoa-don-to" style={{ width: co.w, maxWidth: '100%', boxSizing: 'border-box', padding: '2mm', background: '#fff', color: '#000', fontFamily: 'Arial, sans-serif', fontSize: co.chu, lineHeight: 1.3, overflowWrap: 'anywhere' }}>
      {to.in_lai && <div style={{ textAlign: 'center', fontWeight: 700, border: '2px solid #000', padding: 2, marginBottom: 6 }}>{to.in_lai}</div>}
      {to.canh_bao && <div style={{ textAlign: 'center', fontWeight: 700, border: '2px solid #000', padding: 2, marginBottom: 6 }}>{to.canh_bao}</div>}
      <div style={{ textAlign: 'center' }}>
        {logo && <img src={logo} alt="" style={{ maxWidth: 70, maxHeight: 70, display: 'block', margin: '0 auto 4px' }} />}
        <div style={{ fontSize: '1.3em', fontWeight: 700 }}>{dau.ten_quan}</div>
        {dau.dia_chi && <div style={{ fontSize: '0.9em' }}>{dau.dia_chi}</div>}
        {dau.dong_ho && <div style={{ fontSize: '0.9em', overflowWrap: 'anywhere' }}>{dau.dong_ho}</div>}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, margin: '6px 0' }}>
        <div>
          <div style={{ fontSize: '0.85em' }}>{dau.chu_so_bill}</div>
          <div style={{ fontSize: co.bill, fontWeight: 900, lineHeight: 1 }}>{dau.so_bill}</div>
          {to.nhan && <div style={{ display: 'inline-block', border: '2px solid #000', padding: '1px 6px', fontWeight: 700, marginTop: 4 }}>{to.nhan}</div>}
        </div>
        {to.kenh ? <div style={{ border: '2px solid #000', padding: '2px 6px', fontWeight: 900, fontSize: '1.15em', whiteSpace: 'nowrap' }}>{to.kenh.o_so}</div>   /* KENH-1a: ô số đóng khung góc phải (Q6) */
          : svg && (
          <div style={{ textAlign: 'center', width: co.qr }}>
            <div style={{ width: co.qr, height: co.qr }} dangerouslySetInnerHTML={{ __html: svg }} />
            {dau.chu_qr && <div style={{ fontSize: '0.7em' }}>{dau.chu_qr}</div>}
          </div>
        )}
      </div>
      <div style={{ borderBottom: '1px dashed #888', paddingBottom: 4, marginBottom: 4 }}>
        <div>{dau.gio}{dau.nhan_vien && <> · {dau.nhan_nv ? `${dau.nhan_nv}: ` : ''}{dau.nhan_vien}</>}</div>
        <div>{dau.nhan_khach ? `${dau.nhan_khach}: ` : ''}<b>{dau.khach}</b></div>
        {dau.giao && <div><b>{dau.giao}</b></div>}
        {dau.giao_ve && <div>{dau.giao_ve}</div>}
        {dau.giao_gc && <div>{dau.giao_gc}</div>}
        {dau.ct_o && <div style={{ border: '1px solid #000', padding: '1px 4px', margin: '3px 0', textAlign: 'center', fontWeight: 700 }}>{dau.ct_o}</div>}{/* CT-1c */}
        {dau.ct_da_xem && <div style={{ fontSize: '0.9em' }}>{dau.ct_da_xem}</div>}
      </div>
      {to.mon.map((m, i) => (
        <div key={i} style={{ marginBottom: 3 }}>
          {m.tieu_de && <div style={{ fontWeight: 700, margin: '4px 0 2px' }}>{m.tieu_de}</div>}{/* CT-1c: đầu mỗi phần của đơn chương trình */}
          <div style={hang}>
            <span style={m.con ? { paddingLeft: m.topping ? 20 : 12, fontWeight: m.khong_diem ? 700 : undefined } : m.topping ? { paddingLeft: 12 } : undefined}>{m.topping || m.khong_diem ? m.ten : m.con ? `· ${m.ten}` : `${m.sl} x ${m.ten}`}</span>{/* TOPPING-1 · COMBO-1b: con = món trong combo, không ghi tiền */}
            <span style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
              {m.tien_goc && <s style={{ color: '#666', marginRight: 4 }}>{m.tien_goc}</s>}
              <b>{m.tien}</b>
            </span>
          </div>
          {m.ghi_chu && <div style={{ paddingLeft: 12, fontStyle: 'italic', whiteSpace: 'pre-line' }}>— {m.ghi_chu}</div>}
        </div>
      ))}
      <div style={{ borderTop: '1px dashed #888', paddingTop: 4, marginTop: 4 }}>
        {to.tien.map((d) => (
          <div key={d.khoa} style={d.dam ? { ...hang, fontWeight: 700, fontSize: '1.2em', borderTop: '1px solid #000', paddingTop: 3, marginTop: 3 } : hang}><span>{d.ten}</span><span>{d.tien}</span></div>
        ))}
      </div>
      {to.thanh_toan.map((d) => (d.khoa === 'tieu_de_tt'
        ? <div key={d.khoa} style={tieuDe}><span>{d.ten}</span></div>
        : <div key={d.khoa} style={hang}><span>{d.ten}</span><span>{d.tien}</span></div>))}
      {to.diem.map((d) => (d.khoa === 'tieu_de_diem'
        ? <div key={d.khoa} style={tieuDe}><span>{d.ten}</span></div>
        : <div key={d.khoa} style={d.dam ? { ...hang, fontWeight: 700 } : hang}><span>{d.ten}</span><span>{d.tien}</span></div>))}
      {to.kenh?.noi_bo && (   // KENH-1a: bill nội bộ (tờ lưu đơn sàn) — không đưa khách
        <div style={{ borderTop: '1px dashed #888', paddingTop: 4, marginTop: 4 }}>
          {to.kenh.noi_bo.map((d) => <div key={d.khoa} style={d.dam ? { ...hang, fontWeight: 900 } : hang}><span>{d.ten}</span><span>{d.tien}</span></div>)}
        </div>
      )}
      {to.kenh && !to.kenh.noi_bo && svg && (   // KENH-1a: bill túi — QR trang App xuống chân (ô số chiếm góc phải)
        <div style={{ textAlign: 'center', marginTop: 6 }}>
          <div style={{ width: co.qr, height: co.qr, margin: '0 auto' }} dangerouslySetInnerHTML={{ __html: svg }} />
          <div style={{ fontSize: '0.75em' }}>Quét để tải App Tứ Quý Đường, tạo tài khoản nhận quà chào mừng</div>
        </div>
      )}
      {to.ma_diem && (
        <div style={{ border: '1px dashed #000', padding: 4, marginTop: 6, textAlign: 'center' }}>
          <div style={{ fontWeight: 700 }}>{to.ma_diem.chu}</div>
          <div style={{ fontFamily: 'monospace', fontSize: '1.3em', letterSpacing: 1 }}>{to.ma_diem.ma}</div>
          {to.ma_diem.han && <div style={{ fontSize: '0.85em' }}>{to.ma_diem.han}</div>}
        </div>
      )}
      {to.chan.length > 0 && (
        <div style={{ textAlign: 'center', marginTop: 8 }}>
          {to.chan.map((c) => <div key={c.khoa} style={{ whiteSpace: 'pre-line' }}>{c.chu}</div>)}
        </div>
      )}
    </div>
  );
}
